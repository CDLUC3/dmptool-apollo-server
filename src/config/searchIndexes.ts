// Search alias names in an environment's OpenSearch Serverless collection. Each environment has its
// own collection, so these names are the same everywhere.
export const SEARCH_ALIASES = {
  re3data: 're3data',
  affiliations: 'affiliations',
} as const;

export type SearchAlias = typeof SEARCH_ALIASES[keyof typeof SEARCH_ALIASES];
