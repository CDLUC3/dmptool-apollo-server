import {
  FragmentDefinitionNode,
  GraphQLError,
  GraphQLResolveInfo,
  Kind,
  OperationDefinitionNode,
  SelectionSetNode,
} from 'graphql';
import {
  ApolloServerPlugin,
  BaseContext,
  GraphQLRequestContextDidResolveOperation
} from '@apollo/server';
import { Store, getGraphQLRateLimiter } from 'graphql-rate-limit';
import { KeyvAdapter } from '@apollo/utils.keyvadapter';
import { Logger } from 'pino';
import { securityConfig } from '../config/securityConfig.js';
import { MyContext } from '../context.js';
import { JWTAccessToken } from "../types/general.js";

type Identity = Parameters<Store['setForIdentity']>[0];

export const RATE_LIMITED_ERROR_CODE = 'RATE_LIMITED';

/**
 * A rate limit store backed by the Redis cache so that limits are shared by every instance of
 * the server. If the cache is unavailable we fail open (the WAF is still in front of us).
 */
export class CacheRateLimitStore extends Store {
  constructor(
    private readonly cache: KeyvAdapter,
    private readonly logger: Logger
  ) {
    super();
  }

  /**
   * Generate a unique key for the rate limit store based on the caller's
   * identity and the field being accessed.
   *
   * @param param0
   * @param param0.contextIdentity The identity of the caller, which can be a
   * user ID or an IP address
   * @param param0.fieldIdentity The identity of the field being accessed,
   * which is the name of the root Query or Mutation field
   * @private
   */
  private key({ contextIdentity, fieldIdentity }: Identity): string {
    return `{rateLimit}:${contextIdentity}:${fieldIdentity}`;
  }

  /**
   * Get the timestamps of previous calls for a given identity from the cache.
   * If the cache is unavailable, return an empty array to fail open.
   *
   * @param identity The identity of the caller and the field being accessed
   * @returns An array of timestamps of previous calls for the given identity
   * @private
   */
  async getForIdentity(identity: Identity): Promise<readonly number[]> {
    try {
      const value = await this.cache.get(this.key(identity));
      return value ? JSON.parse(value) : [];
    } catch (err) {
      this.logger.error({ err }, 'Unable to read the rate limit cache');
      return [];
    }
  }

  /**
   * Set the timestamps of previous calls for a given identity in the cache.
   * If the cache is unavailable, do nothing to fail open.
   *
   * @param identity The identity of the caller and the field being accessed
   * @param timestamps An array of timestamps of previous calls for the given identity
   * @param windowMs The time window in milliseconds
   * @private
   */
  async setForIdentity(
    identity: Identity,
    timestamps: readonly number[],
    windowMs = 60000
  ): Promise<void> {
    try {
      await this.cache.set(
        this.key(identity),
        JSON.stringify(timestamps),
        { ttl: Math.ceil(windowMs / 1000) }
      );
    } catch (err) {
      this.logger.error({ err }, 'Unable to write to the rate limit cache');
    }
  }
}

/**
 * Get the names of the root fields in a GraphQL operation, including those in fragments.
 *
 * @param operation The GraphQL operation definition node
 * @param fragments A record of fragment definition nodes keyed by their names
 * @returns An array of root field names in the operation
 */
export const rootFieldNames = (
  operation: OperationDefinitionNode,
  fragments: Record<string, FragmentDefinitionNode>
): string[] => {
  const names: string[] = [];
  const walk = (selectionSet: SelectionSetNode | undefined, visiting: Set<string>) => {
    for (const selection of selectionSet?.selections ?? []) {
      if (selection.kind === Kind.FIELD) {
        // Aliases do not hide the real field, and `__typename` etc. are not rate limited
        if (!selection.name.value.startsWith('__')) names.push(selection.name.value);
      } else if (selection.kind === Kind.INLINE_FRAGMENT) {
        walk(selection.selectionSet, visiting);
      } else if (!visiting.has(selection.name.value)) {
        walk(fragments[selection.name.value]?.selectionSet, new Set(visiting).add(selection.name.value));
      }
    }
  };
  walk(operation.selectionSet, new Set());
  return names;
}

/**
 * Identify the caller by the user id in their token, falling back to the client IP address.
 * The load balancer appends the address of the client that connected to it to the end of the
 * `X-Forwarded-For` header, so we use the last entry to avoid trusting client supplied values.
 *
 * @param token The authentication token containing the user id
 * @param forwardedFor The `X-Forwarded-For` header value containing the client IP address
 * @returns A string identifying the caller, either as `user:<id>` or `ip:<address>`
 */
export const identifyCaller = (
  token: MyContext['token'],
  forwardedFor?: string
): string => {
  if (token?.id) return `user:${token.id}`;
  const ip = forwardedFor?.split(',').pop()?.trim();
  return `ip:${ip || 'unknown'}`;
}

/**
 * Apollo plugin that limits how often a caller may call each root Query and Mutation field.
 * Every occurrence of a field in an operation counts as a call, so aliasing a field many times
 * in one request does not get around the limit.
 *
 * @param logger The logger to use for logging rate limit events
 * @param store The rate limit store to use for tracking calls
 * @returns An Apollo server plugin that enforces rate limits on GraphQL operations
 */
export function rateLimitPlugin(logger: Logger, store: Store): ApolloServerPlugin<BaseContext> {
  const { window, maxQueries, maxMutations } = securityConfig.rateLimit;
  const limiter = getGraphQLRateLimiter({
    identifyContext: (ctx: { identity: string }) => ctx.identity,
    store,
    formatError: ({ fieldName }) => `You are calling '${fieldName}' too often. Please try again later.`,
  });

  return {
    async requestDidStart() {
      return {
        // Fires when the GraphQL operation has been parsed and validated, but
        // before it is executed. This is where we enforce rate limits.
        async didResolveOperation(requestContext: GraphQLRequestContextDidResolveOperation<unknown>): Promise<void> {
          const { operation, document, contextValue, request } = requestContext;
          if (!operation || operation.operation === 'subscription') return;

          // Build a map of fragment definitions so we can find the fields in the operation
          const fragments: Record<string, FragmentDefinitionNode> = {};
          for (const def of document.definitions) {
            if (def.kind === Kind.FRAGMENT_DEFINITION) fragments[def.name.value] = def;
          }

          // Identify the caller by user id or IP address, and determine the max
          // calls allowed for this operation
          const token: JWTAccessToken = (contextValue as MyContext)?.token ?? null;
          const identity: string = identifyCaller(token, request.http?.headers?.get('x-forwarded-for'));
          const max: number = operation.operation === 'mutation' ? maxMutations : maxQueries;

          // Check each root field in the operation against the rate limit, and
          // throw an error if any are exceeded
          for (const fieldName of rootFieldNames(operation, fragments)) {
            let message: string | undefined;
            try {
              message = await limiter(
                {
                  parent: undefined,
                  args: {},
                  context: { identity },
                  info: { fieldName } as GraphQLResolveInfo,
                },
                { max, window }
              );
            } catch (err) {
              logger.error({ err }, 'Unable to check the rate limit');
              continue;
            }

            if (message) {
              logger.warn(
                { identity, fieldName, operation: operation.operation },
                'Rate limit exceeded'
              );
              throw new GraphQLError(message, {
                extensions: {
                  code: RATE_LIMITED_ERROR_CODE,
                  http: { status: 429 },
                },
              });
            }
          }
        },
      };
    },
  };
}
