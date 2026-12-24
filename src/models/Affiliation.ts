import { MyContext } from "../context.js";
import { MySqlModel } from "./MySqlModel.js";
import { VersionedGuidanceGroup } from "./VersionedGuidanceGroup.js";
import { VersionedTemplate } from "./VersionedTemplate.js";
import { isNullOrUndefined, randomHex, validateURL } from "../utils/helpers.js";
import { PaginatedQueryResults, PaginationOptions, PaginationOptionsForCursors, PaginationOptionsForOffsets, PaginationType } from "../types/general.js";
import { prepareObjectForLogs } from "../logger.js";
import { affiliationDomain, affiliationLabel, affiliationSearchName, ROR_ID_PATTERN } from "../utils/affiliationNames.js";

export const DEFAULT_DMPTOOL_AFFILIATION_URL = 'https://dmptool.org/affiliations/';
export const DEFAULT_ROR_AFFILIATION_URL = 'https://ror.org/';
export const ROR_REGEX = /^https?:\/\/ror\.org\/[0-9a-zA-Z]+$/;

// The provenance of an Affiliation record
// Users can only update certain properties for records managed by other systems.
export enum AffiliationProvenance {
  DMPTOOL = 'DMPTOOL', // Affiliations added directly into the DMPTool (uses the URL above)
  ROR = 'ROR', // Affiliations managed by the Research Organization Registry (ROR) https://ror.org
}

// Affiliation types
export enum AffiliationType {
  EDUCATION = 'EDUCATION',
  NONPROFIT = 'NONPROFIT',
  GOVERNMENT = 'GOVERNMENT',
  FACILITY = 'FACILITY',
  COMPANY = 'COMPANY',
  HEALTHCARE = 'HEALTHCARE',
  ARCHIVE = 'ARCHIVE',
  OTHER = 'OTHER',
}

// Represents an Institution, Organization or Company
export class Affiliation extends MySqlModel {
  // These fields can only be modified if the record is managed by the DMPTool
  public uri: string;
  public active: boolean;
  public provenance: AffiliationProvenance;
  public displayName: string;
  // True once an admin sets the display name, so the ROR sync stops regenerating it
  public displayNameIsCustom: boolean;
  public displayAbbreviation: string;
  public homepage: string;
  public displayDomain: string;
  public funder: boolean;
  public fundrefId: string;
  public types: AffiliationType[];

  public managed: boolean;
  public logoName: string;
  public contactEmail: string;
  public contactName: string;
  public ssoEntityId: string;
  public feedbackEnabled: boolean;
  public feedbackMessage: string;
  public feedbackEmails: string[];
  public apiTarget: string;

  // TODO: Remove these once we've migrated ROR data to OpenSearch. They will
  //       instead be referenced via chained resolvers that look at OS
  public name!: string;
  public searchName: string;
  public acronyms: string[];
  public aliases: string[];

  private tableName = 'affiliations';

  // Initialize a new Affiliation
  constructor(options) {
    super(options.id, options.created, options.createdById, options.modified, options.modifiedById);

    // These fields can only be modified if the record is managed by the DMPTool
    this.uri = options.uri;
    this.active = options.active ?? true;
    this.provenance = options.provenance ?? AffiliationProvenance.DMPTOOL;
    this.displayName = options.displayName;
    this.displayAbbreviation = options.displayAbbreviation;
    this.homepage = options.homepage;
    this.displayDomain = options.displayDomain;
    this.displayNameIsCustom = Boolean(options.displayNameIsCustom);
    this.funder = options.funder ?? false;
    this.fundrefId = options.fundrefId
    this.types = options.types ?? [AffiliationType.OTHER];

    // Properties specific to the DMPTool. These can be modified regardless of the record's provenance
    this.managed = options.managed;
    this.logoName = options.logoName;
    this.contactEmail = options.contactEmail;
    this.contactName = options.contactName;
    this.ssoEntityId = options.ssoEntityId;
    this.feedbackEnabled = options.feedbackEnabled || false;
    this.feedbackMessage = options.feedbackMessage;
    this.feedbackEmails = options.feedbackEmails;

    // We're proxying calls to funder APIs through the DMPHub API for now. This may change in the future
    this.apiTarget = options.apiTarget;

    // TODO: Remove these once we've migrated ROR data to OpenSearch. They will
    //       instead be referenced via chained resolvers that look at OS
    this.name = options.name;
    this.searchName = options.searchName;
    this.acronyms = options.acronyms ?? [];
    this.aliases = options.aliases ?? [];

    // Use the specified provenance (if it is a known provenance) OR set it based on the URI
    this.provenance = options.provenance
      ? AffiliationProvenance[options.provenance] || AffiliationProvenance.DMPTOOL
      : this.uri?.includes(DEFAULT_ROR_AFFILIATION_URL) ? AffiliationProvenance.ROR : AffiliationProvenance.DMPTOOL;
  }

  // Validate the Affiliation
  async isValid(): Promise<boolean> {
    await super.isValid();

    if (!validateURL(this.uri)) this.addError('uri', 'Invalid URL');
    if (!this.displayName) this.addError('displayName', 'Display name can\'t be blank');
    if (!this.displayAbbreviation) this.addError('displayAbbreviation', 'Abbreviation can\'t be blank');
    if (!this.provenance) this.addError('provenance', 'Provenance can\'t be blank');

    // TODO: Remove these once we've migrated ROR data to OpenSearch. They will
    //       instead be referenced via chained resolvers that look at OS
    if (!this.name) this.addError('name', 'Name can\'t be blank');
    if (!this.searchName) this.addError('searchName', 'Search name can\'t be blank');

    return Object.keys(this.errors).length === 0;
  }

  // TODO: Remove searchName once we've migrated ROR data to OpenSearch
  // Convert the name, homepage, acronyms and aliases into a search string
  buildSearchName(): string {
    return affiliationSearchName(this);
  }

  buildAbbreviation(): string {
    const nameParts: string[] = this.displayName.split(" ").filter((word) => word.length > 0);

    // If the name had at least 2 words, use the first letter of each word. If not use the first 5 letters of the name
    return nameParts.length > 1
      ? nameParts
        .slice(0, 4)
        .map((word) => word[0].toUpperCase())
        .join("")
      : this.displayName.replace(" ", "").slice(0, 4).toUpperCase();
  };

  // Get the domain from the homepage. A homepage that isn't a URL is used as is.
  getDomain(): string {
    return affiliationDomain(this.homepage) ?? this.homepage;
  }

  // Perform tasks necessary to prepare the data to be saved
  prepForSave(): void {
    this.displayName = this.displayName?.trim();
    this.displayAbbreviation = this.displayAbbreviation?.trim() || this.buildAbbreviation();
    this.homepage = this.homepage?.trim();
    this.displayDomain = this.displayDomain?.trim() || this.getDomain();
    this.managed = this.managed ?? false;
    this.feedbackEnabled = this.feedbackEnabled ?? false;
    this.types = this.types ?? [AffiliationType.OTHER];
    this.feedbackEmails = this.feedbackEmails ?? [];

    // TODO: Remove these once we've migrated ROR data to OpenSearch. They will
    //       instead be referenced via chained resolvers that look at OS
    this.name = this.name ? this.name?.trim() : this.displayName;
    this.searchName = this.buildSearchName();
    this.acronyms = this.acronyms ?? [];
    this.aliases = this.aliases ?? [];
  }

  // Save the current record
  async create(context: MyContext): Promise<Affiliation> {
    const reference = 'Affiliation.create';
    let current;

    // First make sure the record doesn't already exist based on the URI
    if (this.uri) {
      current = await Affiliation.findByURI('Affiliation.create', context, this.uri);
    } else {
      // Assign a new DMPTool id if one was not provided (meaning it was manually added by a user)
      this.uri = `${DEFAULT_DMPTOOL_AFFILIATION_URL}${randomHex(6)}`;
    }

    current = current ?? await Affiliation.findByName(
      reference,
      context,
      this.displayName || this.name
    );

    // Then make sure it doesn't already exist
    if (current) {
      this.addError('general', 'The Affiliation already exists');
      return current;
    } else {
      // Save the record and then fetch it
      this.prepForSave();

      // The monthly ROR sync regenerates a ROR affiliation's label ("Name (domain)") unless it is
      // custom. A label given here that isn't the generated one is the admin's, so keep it.
      if (ROR_ID_PATTERN.test(this.uri ?? '')) {
        this.displayNameIsCustom = this.displayName !== affiliationLabel(this.name, this.displayDomain || null, null);
      }

      if (await this.isValid()) {
        const newId = await Affiliation.insert(
          context,
          this.tableName,
          this,
          reference
        );
        return await Affiliation.findById(reference, context, newId);
      }
    }

    // Otherwise return as-is with all the errors
    return this;
  }

  // Save the changes made to the affiliation
  async update(context: MyContext): Promise<Affiliation> {
    const reference = 'Affiliation.update';
    if (this.id) {
      const existing = await Affiliation.findById(reference, context, this.id);
      this.prepForSave();

      // A display name an admin changes is theirs from now on: the ROR sync stops regenerating it.
      // Callers build this from input that has no flag, so it comes from the stored row.
      this.displayNameIsCustom = Boolean(existing.displayNameIsCustom)
        || (!!this.displayName && this.displayName !== existing.displayName?.trim());

      // TODO: We need to figure out how to handle changing the ROR id once OS is in place.
      //       For now, we leave it as is
      this.uri = existing.uri;

      // The following fields can never be modified here, they are auto-managed
      this.provenance = existing.provenance;
      this.searchName = existing.searchName;

      if (await this.isValid()) {
        const updated = await Affiliation.update(
          context,
          this.tableName,
          this,
          reference,
          ['ssoEmailDomains']
        );

        if (updated) {
          return await Affiliation.findById(reference, context, this.id);
        }
      }
    } else {
      // This template has never been saved before so we cannot update it!
      this.addError('general', 'Affiliation has never been saved');
    }
    // Return the affiliation as-is with all the errors
    return this;
  }

  // Delete this record (will cascade delete all associated AffiliationLinks, AffiliationEmailDomains,
  // templates and guidance groups). The published versions of its templates and guidance are
  // kept, so they are taken out of use first. Throws when that or the delete fails, so that a
  // caller's transaction puts them back
  async delete(context: MyContext): Promise<Affiliation> {
    const ref = 'Affiliation.delete';
    if (this.uri) {
      // Plans keep the published template version they were written on, so the affiliation that
      // owns the template can't be removed from under them
      if (await VersionedTemplate.hasAssociatedPlansByOwner(ref, context, this.uri)) {
        this.addError('general', 'Affiliation has templates that plans use');
        return this;
      }
      const deleted = await VersionedTemplate.deactivateByOwner(ref, context, this.uri)
        && await VersionedGuidanceGroup.deactivateByAffiliationId(ref, context, this.uri)
        && await Affiliation.delete(context, this.tableName, this.id, ref);
      if (!deleted) {
        throw new Error('Affiliation was not deleted');
      }
      return this;
    }
    return null;
  }

  // Some of the properties are stored as JSON strings in the DB so we need to parse them
  // after fetching them
  static processResult(affiliation: Affiliation): Affiliation {
    if (affiliation?.aliases && typeof affiliation.aliases === 'string') {
      affiliation.aliases = JSON.parse(affiliation.aliases);
    }
    if (affiliation?.acronyms && typeof affiliation.acronyms === 'string') {
      affiliation.acronyms = JSON.parse(affiliation.acronyms);
    }
    if (affiliation?.feedbackEmails && typeof affiliation.feedbackEmails === 'string') {
      affiliation.feedbackEmails = JSON.parse(affiliation.feedbackEmails);
    }

    // Only include types that are in the enum
    if (affiliation?.types && typeof affiliation.types === 'string') {
      const types = JSON.parse(affiliation.types);
      affiliation.types = [];

      for (const typ of types) {
        if (AffiliationType[typ.toLocaleUpperCase()] !== undefined) {
          affiliation.types.push(AffiliationType[typ.toLocaleUpperCase()]);
        }
      }
    } else {
      // It's already an array so just filter out any invalid types
      const typs = affiliation.types.map(typ => typ.toUpperCase())
        .filter((typ) => AffiliationType[typ] !== undefined);
      affiliation.types = typs.map(typ => AffiliationType[typ]);
    }

    // Prevent an empty type array
    if (!affiliation.types || affiliation.types.length === 0) {
      affiliation.types = [AffiliationType.OTHER];
    }

    return new Affiliation(affiliation);
  }

  // Return the specified Affiliation  based on the DB id
  static async findById(reference: string, context: MyContext, id: number): Promise<Affiliation> {
    const sql = 'SELECT * FROM affiliations WHERE id = ?';
    const results = await Affiliation.query(context, sql, [id?.toString()], reference);
    return Array.isArray(results) && results.length > 0 ? this.processResult(results[0]) : null;
  }

  // Return the specified Affiliation based on the URI
  static async findByURI(reference: string, context: MyContext, uri: string): Promise<Affiliation> {
    const sql = 'SELECT * FROM affiliations WHERE uri = ?';
    const results = await Affiliation.query(context, sql, [uri], reference);
    return Array.isArray(results) && results.length > 0 ? this.processResult(results[0]) : null;
  }

  // Return the specified Affiliations based on the URIs
  static async findByURIs(reference: string, context: MyContext, uris: string[]): Promise<Affiliation[]> {
    const placeholders = uris.map(() => '?').join(', ');
    const sql = `SELECT * FROM affiliations WHERE uri in (${placeholders})`;
    const results = await Affiliation.query(context, sql, uris, reference);
    return Array.isArray(results) && results.length > 0 ? results.map((r) => this.processResult(r)) : null;
  }

  // Return the specified Affiliation based on it's name
  static async findByName(reference: string, context: MyContext, name: string): Promise<Affiliation> {
    const sql = 'SELECT * FROM affiliations WHERE TRIM(LOWER(name)) = ? OR TRIM(LOWER(displayName)) = ?';
    const trimmed = name?.toLowerCase()?.trim()
    const results = await Affiliation.query(context, sql, [trimmed, trimmed], reference);
    return Array.isArray(results) && results.length > 0 ? this.processResult(results[0]) : null;
  }

  // Return the specified Affiliation based on it's SSO entity id
  static async findByEntityId(reference: string, context: MyContext, entityId: string): Promise<Affiliation> {
    const sql = 'SELECT * FROM affiliations WHERE TRIM(LOWER(ssoEntityId)) = ?';
    const results = await Affiliation.query(context, sql, [entityId?.toLowerCase()?.trim()], reference);
    return Array.isArray(results) && results.length > 0 ? this.processResult(results[0]) : null;
  }

  /**
   * Returns all the participating affiliations (those that are managed) in the system
   *
   * @param reference - A reference string for logging purposes.
   * @param context - The MyContext object containing the database connection and logger.
   * @returns A promise that resolves to an array of Affiliation objects.
   */
  static async findAllParticipating(reference: string, context: MyContext): Promise<Affiliation[]> {
    const sql = 'SELECT * FROM affiliations WHERE managed = 1 ORDER BY displayName ASC';
    const results = await Affiliation.query(context, sql, [], reference);
    return Array.isArray(results) && results.length > 0 ? results.map((r) => this.processResult(r)) : [];
  }
}

// A pared down version of the full Affiliation object. This type is returned by
// our index searches
export class AffiliationSearch {
  public id!: number;
  public uri!: string;
  public name!: string;
  public displayName!: string;
  public displayAbbreviation: string;
  public displayDomain: string;
  public funder!: boolean;
  public types: AffiliationType[];
  public aliases: string[];
  public acronyms: string[];
  public apiTarget!: string;

  // Initialize a new AffiliationSearch result
  constructor(options) {
    this.id = options.id;
    this.uri = options.uri;
    this.name = options.name;
    this.displayName = options.displayName;
    this.displayAbbreviation = options.displayAbbreviation;
    this.displayDomain = options.displayDomain;
    this.funder = options.funder ?? false;
    this.types = options.types ?? [AffiliationType.OTHER];
    this.aliases = options.aliases ?? [];
    this.acronyms = options.acronyms ?? [];

    // We're proxying calls to funder APIs through the DMPHub API for now. This may change in the future
    this.apiTarget = options.apiTarget;
  }

  // Some of the properties are stored as JSON strings in the DB so we need to parse them
  // after fetching them
  static processResult(affiliation: AffiliationSearch): AffiliationSearch {
    // Only include types that are in the enum
    if (affiliation?.types && typeof affiliation.types === 'string') {
      const types = JSON.parse(affiliation.types);
      affiliation.types = [];

      for (const typ of types) {
        if (AffiliationType[typ.toLocaleUpperCase()] !== undefined) {
          affiliation.types.push(AffiliationType[typ.toLocaleUpperCase()]);
        }
      }
    }
    return new AffiliationSearch(affiliation);
  }

  // Search for Affiliations that match the term and the funder flag
  static async search(
    reference: string,
    context: MyContext,
    name: string,
    funderOnly: boolean,
    options: PaginationOptions = Affiliation.getDefaultPaginationOptions(),
  ): Promise<PaginatedQueryResults<AffiliationSearch>> {
    const whereFilters = ['a.active = 1'];
    const values = [];

    // Handle the incoming search term
    const searchTerm = (name ?? '').toLowerCase().trim();
    if (!isNullOrUndefined(searchTerm)) {
      whereFilters.push('(LOWER(a.searchName) LIKE ?)');
      values.push(`%${searchTerm}%`);
    }
    if (funderOnly) {
      whereFilters.push('a.funder = 1');
    }

    // Set the default sort field and order if none was provided
    if (isNullOrUndefined(options.sortField)) options.sortField = 'a.displayName';
    if (isNullOrUndefined(options.sortDir)) options.sortDir = 'ASC';

    // Specify the fields available for sorting
    options.availableSortFields = ['a.displayName', 'a.created'];
    // Specify the field we want to use for the count
    options.countField = 'a.id';

    // Determine the type of pagination we are using and then set any additional options we need
    let opts;
    if (options.type === PaginationType.OFFSET) {
      opts = options as PaginationOptionsForOffsets;
    } else {
      opts = options as PaginationOptionsForCursors;
      opts.cursorField = 'a.id';
    }

    const sortField = MySqlModel.getSafePaginationSortField(opts, 'a.displayName');
    const selectionSql = `SELECT a.id, ${sortField} AS sortValue FROM affiliations a WHERE ${whereFilters.join(' AND ')}`;
    const hydrateSql = 'SELECT a.* FROM affiliations a WHERE a.id IN (/* PAGE_IDS */)';

    const response: PaginatedQueryResults<AffiliationSearch> = await Affiliation.queryWithOptimizedPagination(
      context,
      selectionSql,
      values,
      hydrateSql,
      opts,
      reference
    )

    // Combine the name and homepage domain to help disambiguated similar names
    if (Array.isArray(response.items)) {
      for (const affiliation of response.items) {
        affiliation.displayName = affiliation.displayName.includes(' (')
          ? affiliation.displayName
          : affiliationLabel(affiliation.displayName, affiliation.displayDomain || affiliation.displayAbbreviation, null);
      }
    }

    context.logger.debug(prepareObjectForLogs({ options, response }), reference);
    return response;
  }

  // Search for managed Affiliations that have published guidance associated with them
  // Filters by a list of affiliation URIs that have been pre-determined to have relevant guidance
  static async searchManagedWithPublishedGuidance(
    reference: string,
    context: MyContext,
    name?: string,
    affiliationUris?: string[],
    options: PaginationOptions = Affiliation.getDefaultPaginationOptions()
  ): Promise<PaginatedQueryResults<AffiliationSearch>> {
    const whereFilters = [
      'a.active = 1',
      'a.managed = 1',
    ];
    const values = [];

    // Filter by the provided affiliation URIs
    if (affiliationUris && affiliationUris.length > 0) {
      const uriPlaceholders = affiliationUris.map(() => '?').join(',');
      whereFilters.push(`a.uri IN (${uriPlaceholders})`);
      values.push(...affiliationUris);
    }

    // Handle the incoming search term
    const searchTerm = (name ?? '').toLowerCase().trim();
    if (!isNullOrUndefined(searchTerm) && searchTerm !== '') {
      whereFilters.push('(LOWER(a.searchName) LIKE ?)');
      values.push(`%${searchTerm}%`);
    }

    // Set the default sort field and order if none was provided
    if (isNullOrUndefined(options.sortField)) options.sortField = 'a.displayName';
    if (isNullOrUndefined(options.sortDir)) options.sortDir = 'ASC';

    // Specify the fields available for sorting
    options.availableSortFields = ['a.displayName', 'a.created'];
    // Specify the field we want to use for the count
    options.countField = 'a.id';

    // Determine the type of pagination we are using
    let opts;
    if (options.type === PaginationType.OFFSET) {
      opts = options as PaginationOptionsForOffsets;
    } else {
      opts = options as PaginationOptionsForCursors;
      opts.cursorField = 'a.id';
    }

    // Simple query to get affiliations by URI
    const sortField = MySqlModel.getSafePaginationSortField(opts, 'a.displayName');
    const selectionSql = `SELECT a.id, ${sortField} AS sortValue FROM affiliations a WHERE ${whereFilters.join(' AND ')}`;
    const hydrateSql = 'SELECT a.* FROM affiliations a WHERE a.id IN (/* PAGE_IDS */)';

    const response: PaginatedQueryResults<AffiliationSearch> = await Affiliation.queryWithOptimizedPagination(
      context,
      selectionSql,
      values,
      hydrateSql,
      opts,
      reference
    );

    // Combine the name and homepage domain to help disambiguated similar names
    if (Array.isArray(response.items)) {
      for (const affiliation of response.items) {
        affiliation.displayName = affiliation.displayName.includes(' (')
          ? affiliation.displayName
          : affiliationLabel(affiliation.displayName, affiliation.displayDomain || affiliation.displayAbbreviation, null);
      }
    }

    return response;
  }
}


// Funder popularity result based on the number of plans associated with the funder over the past year
export class PopularFunder {
  public id: number;
  public uri: string;
  public displayName: string;
  public apiTarget: string;
  public nbrPlans: number;

  constructor(options) {
    this.id = options.id;
    this.uri = options.uri;
    this.displayName = options.displayName;
    this.apiTarget = options.apiTarget;
    this.nbrPlans = options.nbrPlans;
  }

  static async top5(context: MyContext): Promise<PopularFunder[]> {
    // Get the date range for the past year
    const today = new Date();
    const lastYear = new Date();
    lastYear.setFullYear(today.getFullYear() - 1);
    const startDate = lastYear.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    // Get the top 5 funders based on the number of plans created in the past year
    const sql = 'SELECT a.id, a.uri, a.displayName, a.apiTarget, COUNT(p.id) AS nbrPlans ' +
      'FROM affiliations a ' +
      'LEFT JOIN projectFundings pf ON pf.affiliationId = a.uri ' +
      'LEFT JOIN projects p ON p.id = pf.projectId ' +
      'WHERE a.active = 1 AND a.funder = 1 AND p.isTestProject = 0 AND p.created BETWEEN ? AND ? ' +
      'GROUP BY a.id, a.uri, a.displayName ' +
      'ORDER BY nbrPlans DESC LIMIT 5';
    const results = await Affiliation.query(
      context,
      sql,
      [`${startDate} 00:00:00`, `${endDate} 23:59:59`],
      'PopularFunder.top5'
    );
    if (Array.isArray(results) && results.length > 0) {
      return results.map((entry) => { return new PopularFunder(entry) });
    }
    return [];
  }
}
