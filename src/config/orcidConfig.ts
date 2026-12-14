import { verifyCriticalEnvVariable } from "../utils/helpers.js";

// Verify these critical variables on startup!
verifyCriticalEnvVariable('ORCID_CLIENT_ID');
verifyCriticalEnvVariable('ORCID_CLIENT_SECRET');
verifyCriticalEnvVariable('ORCID_API_BASE_URL');
verifyCriticalEnvVariable('ORCID_AUTH_BASE_URL');
verifyCriticalEnvVariable('ORCID_API_PATH');
verifyCriticalEnvVariable('ORCID_TOKEN_PATH');
verifyCriticalEnvVariable('ORCID_PEPPER_SECRET');

export const OrcidConfig = {
  clientId: process.env.ORCID_CLIENT_ID,
  clientSecret: process.env.ORCID_CLIENT_SECRET,
  pepperSecret: process.env.ORCID_PEPPER_SECRET,

  baseAuthUrl: process.env.ORCID_AUTH_BASE_URL ?? 'https://sandbox.orcid.org',
  tokenPath: process.env.ORCID_TOKEN_PATH ?? '/oauth/token',
  baseApiUrl: process.env.ORCID_API_BASE_URL ?? 'https://api.sandbox.orcid.org',
  apiPath: process.env.ORCID_API_PATH ?? '/v3.0/',

  readOnlyScope: process.env.ORCID_READ_ONLY_SCOPE ?? '/read-public',
  readLimitedScope: process.env.ORCID_READ_LIMITED_SCOPE ?? '/read-limited',
  updateScope: process.env.ORCID_UPDATE_SCOPE ?? '/activities/update'
}
