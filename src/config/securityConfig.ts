import { stringToInt } from "../utils/helpers.js";

// Safeguards that protect the GraphQL endpoint from abusive queries
/**
 * The `securityConfig` object contains configuration settings for security-related
 * features of the GraphQL API, including query depth limits and rate limiting.
 */
export const securityConfig = {
  // The maximum depth of a query (a root field is depth 1). The most deeply nested query in
  // the UI is currently 7 levels deep.
  maxQueryDepth: stringToInt(process.env.MAX_QUERY_DEPTH, 12),

  rateLimit: {
    enabled: !['false', '0'].includes(process.env.RATE_LIMIT_ENABLED?.toLowerCase() ?? ''),
    // Time window, in the format understood by the `ms` package (e.g. '1m', '30s')
    window: process.env.RATE_LIMIT_WINDOW || '1m',
    // Max calls to any single root Query field per caller within the window
    maxQueries: stringToInt(process.env.RATE_LIMIT_QUERY_MAX, 120),
    // Max calls to any single root Mutation field per caller within the window
    maxMutations: stringToInt(process.env.RATE_LIMIT_MUTATION_MAX, 60),
  },
}
