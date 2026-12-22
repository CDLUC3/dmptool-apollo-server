import type {
  OrcidTokens,
  OrcidPerson,
  OrcidEmployment,
  OrcidSchemaWork,
  OrcidSchemaPerson,
  OrcidSchemaEmail,
  OrcidSchemaContributor, OrcidSchemaEmployment
} from "../types/general.js";
export type { OrcidPerson } from "../types/general.js";
import { AugmentedRequest, RESTDataSource } from "@apollo/datasource-rest";
import { prepareObjectForLogs } from '../logger.js';
import { MyContext } from "../context.js";
import { isNullOrUndefined } from "../utils/helpers.js";
import { KeyvAdapter } from "@apollo/utils.keyvadapter";
import { OrcidConfig } from "../config/orcidConfig.js";
import { ExternalOauthConnection } from "../models/ExternalOauthConnection.js";
import { Plan } from "../models/Plan.js";
import { ProjectMember } from "../models/Member.js";
import { MemberRole } from "../models/MemberRole.js";

/**
 * An error class for ORCID API errors, including an optional HTTP status code.
 */
export class OrcidApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'OrcidApiError';
  }
}

/**
 * A class for handling ORCID API authorization and token management.
 */
export class Authorizer extends RESTDataSource {
  override baseURL: string = OrcidConfig.baseAuthUrl.endsWith('/')
    ? OrcidConfig.baseAuthUrl.slice(0, -1)
    : OrcidConfig.baseAuthUrl;

  public context: MyContext;
  public scope: string;
  public externalOauthConnection?: ExternalOauthConnection;
  public accessToken?: string;
  public refreshToken?: string;
  public expiry?: Date;

  /**
   * Creates a new instance of the Authorizer class with the specified scope.
   *
   * @param context - The Apollo context object
   * @param externalOauthConnection - The external OAuth connection for the user. Optional.
   * @param scope - The scope of the authorization request. Defaults to the
   * read-only scope defined in OrcidConfig.
   */
  constructor(
    context: MyContext,
    externalOauthConnection?: ExternalOauthConnection,
    scope?: string
  ) {
    super();
    this.context = context;
    this.scope = scope ?? OrcidConfig.readOnlyScope;
    this.externalOauthConnection = externalOauthConnection;
    this.accessToken = externalOauthConnection?.accessToken;
    this.refreshToken = externalOauthConnection?.refreshToken;
    this.expiry = externalOauthConnection?.expiresAt;
  }

  /**
   * Authenticate with the ORCID API to obtain an access token. This method will
   * log the authentication process and store the access token and its expiry time.
   *
   * @returns A promise that resolves when authentication is complete.
   * @throws {OrcidApiError} If the authentication request fails.
   */
  async authenticate(): Promise<void> {
    // If the user has a stored authorization tokens and the accessToken has expired
    if (this.hasExpired() && this.externalOauthConnection && this.externalOauthConnection.refreshToken) {
      this.context.logger.info('Refreshing external ORCID tokens for user');
      const refreshToken = this.externalOauthConnection.refreshToken;
      const newTokens: OrcidTokens = await this.refreshTokens(refreshToken);

      if (!newTokens || !newTokens.access_token || !newTokens.expires_in) {
        throw new OrcidApiError('ORCID token refresh failed');
      }

      if (this.externalOauthConnection) {
        // Update the external OAuth connection with the new tokens and expiry time
        this.context.logger.debug('Saving new ORCID tokens to external OAuth connection');
        this.externalOauthConnection.accessToken = newTokens.access_token;
        this.externalOauthConnection.refreshToken = newTokens.refresh_token;
        this.externalOauthConnection.expiresAt = new Date(Date.now() + newTokens.expires_in * 1000);
        const saved = await this.externalOauthConnection.updateTokens(this.context, 'OrcidAPI.authenticate');
        if (!saved) throw new OrcidApiError('Failed to save refreshed ORCID tokens');
        this.accessToken = newTokens.access_token;
        this.refreshToken = newTokens.refresh_token;
        this.expiry = this.externalOauthConnection.expiresAt;

      }
    } else if (!this.externalOauthConnection) {
      // Otherwise we want to do a public ORCID id lookup, so request an access
      // token using the client credentials flow
      this.context.logger.info(`Authenticating with ORCID API for scope: ${this.scope}`);
      const response = await this.post(OrcidConfig.tokenPath, {
        body: new URLSearchParams({
            client_id: OrcidConfig.clientId,
            client_secret: OrcidConfig.clientSecret,
            grant_type: 'client_credentials',
            scope: this.scope
        }).toString()
      }) as OrcidTokens;
      if (!response?.access_token || typeof response.expires_in !== 'number' || response.expires_in <= 0) {
        throw new OrcidApiError('ORCID returned an invalid client credentials token response');
      }

      // Update the in-memory access token and expiry time
      this.accessToken = response.access_token;
      this.expiry = new Date(Date.now() + response.expires_in * 1000);
    } else {
      throw new OrcidApiError('Stored ORCID access token expired and cannot be refreshed');
    }
  }

  /**
   * Request ORCID tokens from the token endpoint with the given parameters. This
   * is used when the access token is stale and a refresh token is available.
   *
   * @param parameters - The parameters to send in the token request.
   * @returns A promise that resolves to the ORCID tokens.
   * @throws {OrcidApiError} If the request fails or the response is invalid.
   * @private
   */
  private async requestTokens(parameters: Record<string, string>): Promise<OrcidTokens> {
    const data = await this.post(OrcidConfig.tokenPath, {
      body: new URLSearchParams({
        client_id: OrcidConfig.clientId,
        client_secret: OrcidConfig.clientSecret,
        ...parameters,
      })
    });
    if (
      typeof data !== 'object' || data === null ||
      !('access_token' in data) || typeof data.access_token !== 'string' || !data.access_token ||
      !('refresh_token' in data) || typeof data.refresh_token !== 'string' || !data.refresh_token ||
      !('token_type' in data) || typeof data.token_type !== 'string' || data.token_type.toLowerCase() !== 'bearer' ||
      !('expires_in' in data) || typeof data.expires_in !== 'number' || !Number.isFinite(data.expires_in) || data.expires_in <= 0 ||
      !('scope' in data) || typeof data.scope !== 'string' || !data.scope ||
      !('orcid' in data) || typeof data.orcid !== 'string' || !/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(data.orcid)
    ) {
      throw new OrcidApiError('ORCID returned an invalid token response');
    }
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      token_type: data.token_type,
      expires_in: data.expires_in,
      scope: data.scope,
      orcid: data.orcid,
    };
  }

  /**
   * Exchange an existing refresh token; the old access token is not revoked.
   *
   * @param refreshToken - The refresh token to exchange.
   * @returns A promise that resolves to the new ORCID tokens.
   * @throws {OrcidApiError} If the request fails or the response is invalid.
   */
  async refreshTokens(refreshToken: string): Promise<OrcidTokens> {
    if (!refreshToken) throw new OrcidApiError('ORCID refresh token is required');
    return this.requestTokens({ grant_type: 'refresh_token', refresh_token: refreshToken });
  }

  /**
   * Check if the current access token has expired based on the stored expiry time.
   *
   * @returns True if the token has expired or if no expiry time is set; otherwise, false.
   * @private
   */
  hasExpired() {
    if (!this.expiry) return true;
    return new Date() >= this.expiry;
  }

  /**
   * Override the willSendRequest method to set the content type
   *
   * @param _path - The path of the request being sent.
   * @param request - The request object that will be sent.
   */
  override willSendRequest(_path: string, request: AugmentedRequest): void {
    request.headers['content-type'] = 'application/x-www-form-urlencoded';
  }
}

/**
 * A data source for interacting with the ORCID API, including methods for retrieving
 * person and employment information, as well as adding works to a user's ORCID record.
 */
export class OrcidAPI extends RESTDataSource {
  override baseURL = `${OrcidConfig.baseApiUrl.replace(/\/$/, '')}/${OrcidConfig.apiPath.replace(/^\//, '').replace(/\/$/, '')}/`;

  private authorizer: Authorizer;

  /**
   * Creates a new instance of the OrcidAPI data source. Omitting the authorizer
   * will create a new Authorizer instance with the default read-only scope.
   *
   * @param options
   * @param options.cache - A KeyvAdapter instance for caching API responses.
   * @param options.context - The context object containing the request context.
   * @param options.externalOauthConnection - An optional external OAuth connection for ORCID.
   * @param options.scope - An optional scope for the ORCID API.
   */
  constructor(options: {
    cache: KeyvAdapter,
    context: MyContext,
    externalOauthConnection?: ExternalOauthConnection,
    scope?: string
  }) {
    super(options);

    this.authorizer = new Authorizer(
      options.context,
      options.externalOauthConnection,
      options.scope
    );
  }

  /**
   * Builds a URL for the ORCID record or work endpoint for a given ORCID iD.
   *
   * @param orcid - The ORCID iD of the user.
   * @param endpoint - The endpoint to access, either 'record' or 'work'.
   * @param putCode - An optional putCode for accessing a specific work or employment record.
   * @returns A URL to the ORCID record or work endpoint.
   * @throws {OrcidApiError} If the ORCID iD is invalid.
   * @private
   */
  private recordUrl(
    orcid: string,
    endpoint: 'record' | 'employment' | 'employments' | 'work' | 'works',
    putCode?: string
  ): string {
    const bareOrcid = orcid.replace('https://orcid.org/', '');
    if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(bareOrcid)) {
      throw new OrcidApiError('Invalid ORCID iD');
    }
    return putCode ? `${bareOrcid}/${endpoint}/${putCode}` : `${bareOrcid}/${endpoint}`;
  }

  /**
   * Override the willSendRequest method to add the authorization header and
   * content type for ORCID API requests.
   *
   * @param _path - The path of the request being sent.
   * @param request - The request object that will be sent.
   */
  override async willSendRequest(_path: string, request: AugmentedRequest) {
    // Check the current token's expiry. If it has expired re-authenticate
    if (!this.authorizer.accessToken || this.authorizer.hasExpired()) {
      await this.authorizer.authenticate();
    }
    request.headers['authorization'] = `Bearer ${this.authorizer.accessToken}`;
    request.headers['accept'] = 'application/vnd.orcid+json';
    request.headers['content-type'] = 'application/vnd.orcid+json';
  };

  /**
   * Fetch a person's information from the ORCID API using their ORCID iD.
   *
   * @param context - The Apollo context object
   * @param orcid - The ORCID iD of the person to retrieve.
   * @param reference - An optional reference string for logging purposes.
   * @returns A promise that resolves to an OrcidPerson object or null if not found.
   * @throws {OrcidApiError} If the request fails or the response is invalid.
   */
  async getPerson(
    context: MyContext,
    orcid: string,
    reference = 'OrcidAPI.getPerson'
  ): Promise<OrcidPerson | null> {
    try {
      // Remove leading slash from path if present
      const path = orcid.replace(/^\//, '');

      context.logger.debug(`${reference} calling OrcidAPI.getPerson: ${path}`);
      const response = await this.get(path);
      const jsonResponse = typeof response === 'string' ? JSON.parse(response) : response;

      const returnedOrcid = jsonResponse['orcid-identifier']?.path;
      const person = jsonResponse?.person;

      if (!isNullOrUndefined(returnedOrcid) && !isNullOrUndefined(person)
        && (returnedOrcid === orcid || returnedOrcid.endsWith(`/${orcid}`))) {
        const name: OrcidSchemaPerson = person?.name;
        const email: OrcidSchemaEmail = person?.emails?.email?.find((e: OrcidSchemaEmail) => {
          return e.primary === true && e.verified === true
        });

        return {
          orcid,
          givenName: name['given-names']?.value,
          surName: name['family-name']?.value,
          email: email?.email,
          employment: await this.getEmployment(context, orcid, reference)
        }
      }

      context.logger.error(
        prepareObjectForLogs({ orcid, response: jsonResponse, errs: response?.errors }),
        'Error retrieving Person from OrcidAPI'
      );
      return null;
    } catch (err) {
      // Handle 404 responses gracefully - person not found in ORCID
      if (err?.extensions?.response?.status === 404) {
        context.logger.debug(`ORCID ${orcid} not found in ORCID API (404)`);
        return null;
      }

      context.logger.error(prepareObjectForLogs({ orcid, err }), 'Error calling OrcidAPI getPerson');
      throw (err);
    }
  }

  /**
   * Fetch employment information for a given ORCID iD from the ORCID API.
   *
   * @param context - The Apollo context object
   * @param orcid - The ORCID iD of the person whose employment information is to be retrieved.
   * @param reference - An optional reference string for logging purposes.
   * @returns A promise that resolves to an OrcidEmployment object or null if not found.
   * @throws {OrcidApiError} If the request fails or the response is invalid.
   */
  async getEmployment(
    context: MyContext,
    orcid: string,
    reference = 'OrcidAPI.getEmployment'
  ): Promise<OrcidEmployment | null> {
    try {
      const path: string = this.recordUrl(orcid, 'employments');

      context.logger.debug(`${reference} calling OrcidAPI.getEmployment: ${path}`);
      const response = await this.get(path);
      const jsonResponse = typeof response === 'string' ? JSON.parse(response) : response;

      const employments = jsonResponse['affiliation-group']?.map(e => e.summaries);
      if (Array.isArray(employments) && employments.length > 0) {
        const current: OrcidSchemaEmployment = employments?.flat()?.find((e: OrcidSchemaEmployment) => {
          const summary = e['employment-summary'];
          return summary?.['display-index'] === "0"
        })?.['employment-summary'];

        if (!isNullOrUndefined(current)) {
          const currentROR = current.organization?.['disambiguated-organization'];

          return {
            name: current?.organization?.name,
            url: current?.url?.value ?? '',
            rorId: isNullOrUndefined(currentROR) ? null : currentROR['disambiguated-organization-identifier']
          }
        }
      }
      return null;
    } catch (err) {
      context.logger.error(prepareObjectForLogs({
        orcid,
        reference: 'OrcidAPI.getEmployment',
        err
      }), 'Error calling OrcidAPI getEmployment');
      throw (err);
    }
  }

  /**
   * Add one work, or update an existing matching work.
   *
   * @param context - The Apollo context object.
   * @param orcid - The ORCID iD of the user.
   * @param planId - The id of the plan to add as a work.
   * @param reference - A string reference for logging purposes.
   * @returns A promise that resolves when the change has been applied.
   * @throws {OrcidApiError} If the request fails or the response is invalid.
   */
  async addWork(
    context: MyContext,
    orcid: string,
    planId: number,
    reference = 'OrcidAPI.addWork'
  ): Promise<boolean> {
    // Load the Plan and its members from the database
    const plan: Plan | null = await Plan.findById(reference, context, planId);
    if (!plan) {
      throw new OrcidApiError(`Plan with id ${planId} not found`);
    }

    const members: ProjectMember[] = await ProjectMember.findByProjectId(
      reference,
      context,
      plan.projectId
    );
    // Convert the plan into a work for ORCID
    const work: OrcidSchemaWork = this.planToWork(plan, members);
    context.logger.debug(prepareObjectForLogs(work), 'Generating work for the ORCID record');

    // See if the work is already present in the user's ORCID record by
    // checking for overlapping external IDs
    const existingPutCode: string | undefined = await this.findExistingWorkPutCode(orcid, work);

    // If a matching work is found, update it
    if (existingPutCode) {
      await this.put(
        this.recordUrl(orcid, 'work', existingPutCode),
        { body: JSON.stringify(work) });
      context.logger.debug({ planId, orcid }, 'Updated work on the ORCID record');
      return true;
    }

    // Otherwise, add the new work
    await this.post(
      this.recordUrl(orcid, 'work'),
      { body: JSON.stringify(work) }
    );
    context.logger.debug({ planId, orcid }, 'Added work to the ORCID record');
    return true;
  }

  /**
   * Lookup existing works and return a matching put-code when the external IDs overlap.
   *
   * @param orcid - The ORCID iD of the user.
   * @param work - The work to check for existing matches.
   * @returns A promise that resolves to the put-code of a matching work, or undefined if none found.
   * @throws {OrcidApiError} If the request fails or the response is invalid.
   * @private
   */
  private async findExistingWorkPutCode(orcid: string, work: OrcidSchemaWork): Promise<string | undefined> {
    const requestedIds: Set<string> = this.externalIdKeys(work);
    if (requestedIds.size === 0) return undefined;

console.log(`Checking for existing works with external IDs: ${[...requestedIds].join(', ')}`);

    // Fetch the user's works and check for any existing work with overlapping external IDs
    const payload: unknown = await this.get(this.recordUrl(orcid, 'works'));

console.log(`Found ${JSON.stringify(payload)}`);

    if (!payload || typeof payload !== 'object') return undefined;

    const groups: unknown[] = Array.isArray((payload as Record<string, unknown>).group)
      ? (payload as Record<string, unknown>).group as unknown[]
      : [];

    // Check each work group for matching external IDs
    for (const group of groups) {
      if (!group || typeof group !== 'object') continue;
      const summaries: unknown[] = Array.isArray((group as Record<string, unknown>)['work-summary'])
        ? (group as Record<string, unknown>)['work-summary'] as unknown[]
        : [];

      for (const summary of summaries) {
        const existingIds: Set<string> = this.externalIdKeys(summary);
        if ([...requestedIds].some((id): boolean => existingIds.has(id))) {
          const putCode: unknown = summary && typeof summary === 'object'
            ? (summary as Record<string, unknown>)['put-code']
            : undefined;
          if (typeof putCode === 'number' || typeof putCode === 'string') return String(putCode);
        }
      }
    }

    return undefined;
  }

  /**
   * Build normalized matching keys from ORCID external-id entries.
   *
   * @param source - The object containing the external-id entries.
   * @returns A set of normalized keys in the format "type|value|relationship".
   * @private
   */
  private externalIdKeys(source: unknown): Set<string> {
    if (!source || typeof source !== 'object') return new Set<string>();
    const container: unknown = (source as Record<string, unknown>)['external-ids'];
    if (!container || typeof container !== 'object') return new Set<string>();
    const ids: unknown = (container as Record<string, unknown>)['external-id'];
    if (!Array.isArray(ids)) return new Set<string>();

    const keys: string[] = ids.map((item: unknown): string | undefined => {
      if (!item || typeof item !== 'object') return undefined;
      const record = item as Record<string, unknown>;
      const type = record['external-id-type'];
      const value = record['external-id-value'];
      const relationship = record['external-id-relationship'];
      if (typeof type !== 'string' || typeof value !== 'string') return undefined;
      const normalizedRelationship = typeof relationship === 'string' ? relationship.trim().toLowerCase() : '';
      return `${type.trim().toLowerCase()}|${value.trim().toLowerCase()}|${normalizedRelationship}`;
    }).filter((key): key is string => Boolean(key));

    return new Set<string>(keys);
  }

  /**
   * Convert a Plan and its members into an OrcidWork object suitable
   * for submission to the ORCID API.
   *
   * @param plan - The Plan object to convert.
   * @param members - The list of ProjectMember objects associated with the plan.
   * @returns An OrcidWork object representing the plan and its contributors.
   * @private
   */
  private planToWork(plan: Plan, members: ProjectMember[]): OrcidSchemaWork {
    const published = new Date(plan.registered);
    const piRole = 'https://credit.niso.org/contributor-roles/investigation/';
    // Filter and map the members to create the contributors array. We only want
    // to include the members with the PI role
    const contributors: OrcidSchemaWork['contributors'] = members.filter((member: ProjectMember): boolean => {
      return member.memberRoles.some((role: MemberRole): boolean => role.uri === piRole);
    }).map((member: ProjectMember, idx: number): OrcidSchemaContributor => {
      return {
        contributor: {
          "contributor-orcid": {uri: member.orcid},
          "credit-name": {value: [member.givenName, member.surName].join(' ')},
          "contributor-email": {value: member.email},
          "contributor-attributes": {
            "contributor-role": piRole,
            "contributor-sequence": idx === 0 ? 'FIRST' : 'ADDITIONAL'
          }
        }
      };
    });

    // Convert the plan and its members into an OrcidWork object
    return {
      title: { title: { value: plan.title } },
      type: 'OUTPUT_MANAGEMENT_PLAN',
      url: { value: plan.dmpId },
      "language-code": plan.languageId === 'pt-BR' ? 'pt' : 'en',
      "publication-date": {
        year: published.getFullYear().toString(),
        month: (published.getMonth() + 1).toString().padStart(2, '0'),
        day: published.getDate().toString().padStart(2, '0')
      },
      "external-ids": {
        'external-id': [
          {
            'external-id-type': 'DOI',
            'external-id-value': plan.dmpId.replace(/^https?:\/\/doi\.org\//, ''),
            'external-id-relationship': 'SELF'
          }
        ]
      },
      contributors: contributors
    };
  }
}
