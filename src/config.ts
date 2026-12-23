import * as dotenv from 'dotenv';
import { addMocksToSchema } from '@graphql-tools/mock';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloServerPluginLandingPageDisabled } from '@apollo/server/plugin/disabled';

import { typeDefs } from './schema.js';
import { resolvers } from './resolver.js';
import { mocks } from './mocks.js';
import { loggerPlugin } from './plugins/logger.js';
import { Logger } from "pino";
import { KeyvAdapter } from '@apollo/utils.keyvadapter';
import { NoSchemaIntrospectionCustomRule, ValidationRule } from 'graphql';
import { generalConfig } from './config/generalConfig.js';
import { securityConfig } from './config/securityConfig.js';
import { depthLimitRule } from './utils/graphqlDepthLimit.js';
import { CacheRateLimitStore, rateLimitPlugin } from './plugins/rateLimit.js';

dotenv.config();

// Base Apollo server configuration
function baseConfig() {
  // TODO: Could never really get the GraphQL MockStore working the way we wanted
  //       so we aren't using this, but leaving here in case we come back to it someday
  if (['true', '1'].includes(process.env?.USE_MOCK_DATA?.toString()?.toLowerCase())) {
    return {
      schema: addMocksToSchema({
        schema: makeExecutableSchema({ typeDefs, resolvers }),
        mocks,
        preserveResolvers: true
      }),
    };
  }
  // Otherwise use the normal resolvers connected to our data sources
  return { typeDefs, resolvers };
}

// The validation rules that protect the server from abusive queries
export function validationRules(): ValidationRule[] {
  const rules: ValidationRule[] = [depthLimitRule(securityConfig.maxQueryDepth)];
  // Do not expose the schema in the production environment
  if (generalConfig.env === 'prd') {
    rules.push(NoSchemaIntrospectionCustomRule);
  }
  return rules;
}

// Standard Apollo server configuration regardless of whether we are using mock data or not
export function serverConfig(logger: Logger, httpServer, cache: KeyvAdapter) {
  return {
    ...baseConfig(),
    ...{
      validationRules: validationRules(),
      plugins: [
        // The LoggerPlugin is used by Apollo server to record events in the request/response
        // lifecycle as well as handling any GraphQL errors
        loggerPlugin(logger),
        ApolloServerPluginDrainHttpServer({ httpServer }),
        ...(securityConfig.rateLimit.enabled
          ? [rateLimitPlugin(logger, new CacheRateLimitStore(cache, logger))]
          : []),
        // If we are in production disable the default Explorer landing page
        process.env.NODE_ENV === 'production'
          ? ApolloServerPluginLandingPageDisabled()
          : ApolloServerPluginLandingPageLocalDefault()
      ],
    }
  };
}
