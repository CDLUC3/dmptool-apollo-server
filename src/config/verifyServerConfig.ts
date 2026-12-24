// Environment variables the API server needs. Checked once at startup (not on import), so scripts
// that only import a config module, such as the data sync, don't log errors for variables they
// never use.
const ALWAYS = [
  'NODE_ENV',
  'DOMAIN', 'APP_NAME', 'DEFAULT_AFFILIATION_URI', 'DMP_ID_SHOULDER', 'TOKEN_ISSUER',
  'TOKEN_AUDIENCES', 'ACCESS_TOKEN_NAME',
  'ORCID_CLIENT_ID', 'ORCID_CLIENT_SECRET', 'ORCID_API_BASE_URL', 'ORCID_AUTH_BASE_URL',
  'ORCID_API_PATH', 'ORCID_TOKEN_PATH', 'ORCID_SALT',
  'CACHE_HOST', 'CACHE_PORT',
  'HELPDESK_EMAIL_ADDRESS',
  'DMPHUB_AUTH_URL', 'DMPHUB_API_CLIENT_ID', 'DMPHUB_API_CLIENT_SECRET',
  'EZID_USERNAME', 'EZID_PASSWORD',
];

// Not needed against the local docker services
const DEPLOYED = [
  'SES_ENDPOINT', 'SES_ACCESS_ID', 'SES_ACCESS_SECRET', 'SES_BOUNCE_EMAIL_ADDRESS',
  'SES_BOUNCED_EMAIL_BUCKET', 'DYNAMO_TABLE_NAME',
  'OPENSEARCH_HOST', 'OPENSEARCH_PORT', 'OPENSEARCH_USE_SSL', 'OPENSEARCH_VERIFY_CERTS',
  'OPENSEARCH_AUTH_TYPE', 'OPENSEARCH_REGION', 'OPENSEARCH_SERVICE',
];

const PRODUCTION = ['MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD'];

/**
 * Log a FATAL ERROR line for each environment variable the server needs but doesn't have.
 * It logs and carries on rather than exiting, so a missing variable doesn't stop the server.
 */
export function verifyServerConfig(env: NodeJS.ProcessEnv = process.env): void {
  const required = [
    ...ALWAYS,
    ...(['development', 'test'].includes(env.NODE_ENV) ? [] : DEPLOYED),
    ...(env.NODE_ENV === 'production' ? PRODUCTION : []),
  ];
  for (const variable of required) {
    if (env[variable] === undefined) {
      console.log(Error(`FATAL ERROR: No ${variable} defined in the environment!`));
    }
  }
}
