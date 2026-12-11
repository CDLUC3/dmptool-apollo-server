import { TemplateVisibility } from "./Template.js";
import { MySqlModel } from './MySqlModel.js';
import { MyContext } from '../context.js';
import { defaultLanguageId } from "./Language.js";
import {
  PaginationOptions,
  PaginatedQueryResults,
  TemplateQueryOptions,
  PaginationOptionsForCursors,
  PaginationOptionsForOffsets,
  PaginationType
} from "../types/general.js";
import { prepareObjectForLogs } from "../logger.js";
import { isNullOrUndefined } from "../utils/helpers.js";
import {
  TemplateCustomizationStatus,
  TemplateCustomizationMigrationStatus
} from "./TemplateCustomization.js";

export enum TemplateVersionType {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

// Search result for VersionedTemplates
export class VersionedTemplateSearchResult {
  public id: number;
  public templateId: number;
  public name: string;
  public description?: string;
  public version: string;
  public visibility: TemplateVisibility;
  public bestPractice: boolean;
  public isDefault: boolean;
  public ownerId: number;
  public ownerURI: string;
  public ownerSearchName: string;
  public ownerDisplayName: string;
  public modifiedById: number;
  public modifiedByName: string;
  public modified: string;
  public versionedTemplateCustomizationId?: number;

  constructor(options) {
    this.id = options.id;
    this.templateId = options.templateId;
    this.name = options.name;
    this.description = options.description;
    this.version = options.version;
    this.visibility = options.visibility;
    this.bestPractice = options.bestPractice;
    this.isDefault = options.isDefault;
    this.ownerId = options.ownerId;
    this.ownerSearchName = options.ownerName;
    this.ownerURI = options.ownerURI;
    this.ownerDisplayName = options.ownerDisplayName;
    this.modifiedById = options.modifiedById;
    this.modifiedByName = options.modifiedByName;
    this.modified = options.modified;
    this.versionedTemplateCustomizationId = options.versionedTemplateCustomizationId;
  }

  // Find all of the high level details about the published templates matching the search term
  static async search(
    reference: string,
    context: MyContext,
    term: string,
    options: TemplateQueryOptions = VersionedTemplate.getDefaultPaginationOptions(),
  ): Promise<PaginatedQueryResults<VersionedTemplateSearchResult>> {
    const userAffiliationId = context.token?.affiliationId;
    const whereFilters = ['vt.active = 1 AND vt.versionType = ?'];
    const values = [TemplateVersionType.PUBLISHED.toString()];

    // Handle the incoming search term
    const searchTerm = (term ?? '').toLowerCase().trim();
    if (!isNullOrUndefined(searchTerm)) {
      whereFilters.push('(LOWER(vt.name) LIKE ? OR LOWER(a.searchName) LIKE ?)');
      values.push(`%${searchTerm}%`, `%${searchTerm}%`);
    }

    // Return only bestPractice templates
    if (options.bestPractice) {
      whereFilters.push('vt.bestPractice = 1');
    }

    // Return only those templates whose ownerURIs exist in the given selectOwnerURIs array
    if (options.selectOwnerURIs && Array.isArray(options.selectOwnerURIs) && options.selectOwnerURIs.length > 0) {
      const placeholders = options.selectOwnerURIs.map(() => '?').join(', ');
      whereFilters.push(`vt.ownerId IN (${placeholders})`);
      values.push(...options.selectOwnerURIs);
    }

    // Set the default sort field and order if none was provided
    if (isNullOrUndefined(options.sortField)) options.sortField = 'vt.modified';
    if (isNullOrUndefined(options.sortDir)) options.sortDir = 'DESC';

    // Specify the field we want to use for the count
    options.countField = 'vt.id';
    // Specify the fields available for sorting
    options.availableSortFields = ['vt.name', 'vt.created', 'vt.visibility', 'vt.bestPractice', 'vt.modified'];

    // Determine the type of pagination we are using and then set any additional options we need
    let opts;
    if (options.type === PaginationType.OFFSET) {
      opts = options as PaginationOptionsForOffsets;
    } else {
      opts = options as PaginationOptionsForCursors;
      opts.cursorField = 'vt.id';
    }

    const sqlStatement = [
      'SELECT vt.id, vt.templateId, vt.name, vt.description, vt.version, vt.visibility, vt.bestPractice,',
      'vt.modified, vt.modifiedById, TRIM(CONCAT(u.givenName, " ", u.surName)) as modifiedByName,',
      'a.id as ownerId, vt.ownerId as ownerURI, a.displayName as ownerDisplayName,',
      'a.searchName as ownerSearchName, vt.isDefault,',
      'vtc.id as versionedTemplateCustomizationId',
      'FROM versionedTemplates vt',
      'LEFT JOIN users u ON u.id = vt.modifiedById',
      'LEFT JOIN affiliations a ON a.uri = vt.ownerId',
      'LEFT JOIN versionedTemplateCustomizations vtc',
      'ON vtc.currentVersionedTemplateId = vt.id',
      'AND vtc.affiliationId=?',
      'AND vtc.active = 1'
    ].join(' ');

    values.unshift(userAffiliationId);

    const sortField = MySqlModel.getSafePaginationSortField(opts, 'vt.modified');
    const selectionSql = `SELECT DISTINCT vt.id, ${sortField} AS sortValue
      FROM versionedTemplates vt
      LEFT JOIN affiliations a ON a.uri = vt.ownerId
      LEFT JOIN versionedTemplateCustomizations vtc ON vtc.currentVersionedTemplateId = vt.id AND vtc.affiliationId = ? AND vtc.active = 1
      WHERE ${whereFilters.join(' AND ')}`;
    const hydrateSql = `${sqlStatement} WHERE vt.id IN (/* PAGE_IDS */)`;
    const response: PaginatedQueryResults<VersionedTemplateSearchResult> = await VersionedTemplate.queryWithOptimizedPagination(
      context,
      selectionSql,
      values,
      hydrateSql,
      opts,
      reference,
      [userAffiliationId],
    );

    context.logger.debug(prepareObjectForLogs({ options, response }), reference);
    return response;
  }

  // Find all of the high level details about the published templates for a specific affiliation
  static async findByAffiliationId(
    reference: string,
    context: MyContext,
    affiliationId: string
  ): Promise<VersionedTemplateSearchResult[]> {
    const sql = 'SELECT vt.id, vt.templateId, vt.name, vt.description, vt.version, vt.visibility, vt.bestPractice, ' +
      'vt.modified, vt.modifiedById, TRIM(CONCAT(u.givenName, CONCAT(\' \', u.surName))) as modifiedByName, ' +
      'a.id as ownerId, vt.ownerId as ownerURI, a.displayName as ownerDisplayName, ' +
      'a.searchName as ownerSearchName, vt.isDefault ' +
      'FROM versionedTemplates vt ' +
      'LEFT JOIN users u ON u.id = vt.modifiedById ' +
      'LEFT JOIN affiliations a ON a.uri = vt.ownerId ' +
      'WHERE vt.ownerId = affiliationId AND vt.active = 1 AND vt.versionType = ? ' +
      'ORDER BY vt.modified DESC;';
    const vals = [affiliationId, TemplateVersionType.PUBLISHED];
    const results = await VersionedTemplate.query(context, sql, vals, reference);
    return Array.isArray(results) ? results.map((entry) => new VersionedTemplateSearchResult(entry)) : [];
  }
}

// The fields the Funder Requirements page can sort by
export const FUNDER_TEMPLATE_SORT_FIELDS = ['vt.name', 'a.displayName', 'vt.modified'];

/**
 * The public details of a published Template, for the Funder Requirements page. This
 * page does not require a login, so only return fields that are safe to show to anyone.
 */
export class FunderTemplateSearchResult {
  public id: number;
  public templateId: number;
  public name: string;
  public description?: string;
  public version: string;
  public ownerURI: string;
  public ownerDisplayName: string;
  public modified: string;

  constructor(options) {
    this.id = options.id;
    this.templateId = options.templateId;
    this.name = options.name;
    this.description = options.description;
    this.version = options.version;
    this.ownerURI = options.ownerURI;
    this.ownerDisplayName = options.ownerDisplayName;
    this.modified = options.modified;
  }

  /**
   * Search the current published, public Templates that are owned by a funder, plus the
   * current published default Template if it is public. 
   *
   * @param reference The reference string to use for logging
   * @param context The Apollo context (the caller does not need to be logged in)
   * @param term Only return Templates whose name or owner's name contains this term (optional)
   * @param options Pagination options
   * @returns A paginated list of Templates
   */
  static async search(
    reference: string,
    context: MyContext,
    term?: string,
    options: PaginationOptions = VersionedTemplate.getDefaultPaginationOptions(),
  ): Promise<PaginatedQueryResults<FunderTemplateSearchResult>> {
    // These values are enum constants, never user input, so it is safe to put them in the SQL.
    // Using the enums means a typo is a compile error
    const whereFilters = [
      'vt.active = 1',
      `vt.versionType = '${TemplateVersionType.PUBLISHED}'`,
      // The default Template must be public too, since anyone can see this page
      `vt.visibility = '${TemplateVisibility.PUBLIC}'`,
      '(a.funder = 1 OR vt.isDefault = 1)',
    ];
    // Only user input (the search term) goes in values
    const values: string[] = [];

    const searchTerm = (term ?? '').toLowerCase().trim();
    if (searchTerm.length > 0) {
      whereFilters.push('(LOWER(vt.name) LIKE ? OR LOWER(a.searchName) LIKE ?)');
      values.push(`%${searchTerm}%`, `%${searchTerm}%`);
    }

    // The sort field is added to the SQL as-is, and anyone can call this query, so only accept
    // known values. (queryWithOptimizedPagination also checks the field against availableSortFields,
    // and adds the id as a tie breaker so that rows don't move between pages.)
    const sortField = FUNDER_TEMPLATE_SORT_FIELDS.includes(options.sortField) ? options.sortField : 'vt.name';
    const sortDir = options.sortDir?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const opts = {
      ...options,
      sortField,
      sortDir,
      availableSortFields: [...FUNDER_TEMPLATE_SORT_FIELDS],
      cursorField: 'vt.id',
    } as PaginationOptions;

    // Find the ids of the matching Templates for the requested page, then fetch the public
    // fields for just those Templates. Every Template has an owner affiliation, and the page
    // shows its display name, so an inner JOIN leaves out any Template whose owner is missing
    const selectionSql = [
      `SELECT vt.id, ${sortField} AS sortValue`,
      'FROM versionedTemplates vt',
      'JOIN affiliations a ON a.uri = vt.ownerId',
      `WHERE ${whereFilters.join(' AND ')}`,
    ].join(' ');
    const hydrateSql = [
      'SELECT vt.id, vt.templateId, vt.name, vt.description, vt.version, vt.modified,',
      'vt.ownerId AS ownerURI, a.displayName AS ownerDisplayName',
      'FROM versionedTemplates vt',
      'JOIN affiliations a ON a.uri = vt.ownerId',
      'WHERE vt.id IN (/* PAGE_IDS */)',
    ].join(' ');

    const response: PaginatedQueryResults<FunderTemplateSearchResult> = await VersionedTemplate.queryWithOptimizedPagination(
      context,
      selectionSql,
      values,
      hydrateSql,
      opts,
      reference,
    );

    context.logger.debug(prepareObjectForLogs({ options, response }), reference);
    return {
      ...response,
      items: Array.isArray(response?.items)
        ? response.items.map((item) => new FunderTemplateSearchResult(item))
        : [],
    };
  }
}

/**
 * High-level details about a template that can be customized by a user. including
 * information about the current customization if applicable
 */
export class CustomizableTemplateSearchResult {
  public versionedTemplateId: number;
  public versionedTemplateAffiliationId: string;
  public versionedTemplateAffiliationName: string;
  public versionedTemplateName: string;
  public versionedTemplateVersion: string;
  public versionedTemplateDescription?: string;
  public versionedTemplateBestPractice: boolean;
  public versionedTemplateLastModified: string;

  public customizationId: number;
  public customizationIsDirty: boolean;
  public customizationStatus: TemplateCustomizationStatus;
  public customizationMigrationStatus: TemplateCustomizationMigrationStatus;
  public customizationLastCustomizedById: number;
  public customizationLastCustomizedByName: string;
  public customizationLastCustomized: string;

  constructor(options) {
    this.versionedTemplateId = options.versionedTemplateId;
    this.versionedTemplateAffiliationId = options.affiliationId;
    this.versionedTemplateAffiliationName = options.affiliationName;
    this.versionedTemplateName = options.name;
    this.versionedTemplateVersion = options.version;
    this.versionedTemplateDescription = options.description;
    this.versionedTemplateBestPractice = options.bestPractice;
    this.versionedTemplateLastModified = options.lastModified;

    this.customizationId = options.templateCustomizationId;
    this.customizationIsDirty = options.isDirty;
    this.customizationStatus = options.status;
    this.customizationMigrationStatus = options.migrationStatus;
    this.customizationLastCustomizedById = options.lastCustomizedById;
    this.customizationLastCustomizedByName = options.lastCustomizedByName;
    this.customizationLastCustomized = options.lastCustomized;
  }

  /**
   * Find all customizable templates for the given user.
   *
   * @param reference The reference string to use for logging
   * @param context The user's context
   * @param term The search term to use for filtering the results
   * @param status The status to filter by (optional)
   * @param migrationStatus The migration status to filter by (optional)
   * @param options Pagination options
   * @returns A paginated list of customizable templates
   */
  static async search(
    reference: string,
    context: MyContext,
    term?: string,
    status?: string,
    migrationStatus?: string,
    options: PaginationOptions = VersionedTemplate.getDefaultPaginationOptions(),
  ): Promise<PaginatedQueryResults<CustomizableTemplateSearchResult>> {
    // Versioned templates must be published and publicly visible
    const whereFilters = [
      "vt.active = 1 AND vt.versionType = 'PUBLISHED' AND vt.visibility = 'PUBLIC'"
    ];
    const values: string[] = [];

    // Handle the incoming search term
    const searchTerm = (term ?? '').toLowerCase().trim();
    if (!isNullOrUndefined(searchTerm)) {
      whereFilters.push('(LOWER(vt.name) LIKE ? OR LOWER(vt.description) LIKE ?)');
      values.push(`%${searchTerm}%`, `%${searchTerm}%`);
    }

    // Handle any filtering
    if (status) {
      whereFilters.push('tc_sub.status = ?');
      values.push(status);
    }
    if (migrationStatus) {
      whereFilters.push('tc_sub.migrationStatus = ?');
      values.push(migrationStatus);
    }

    // We don't want to see templates that belong to the user's affiliation
    whereFilters.push('vt.ownerId != ?');
    values.push(context.token?.affiliationId);

    // Only include template customizations belonging to the user's affiliation
    // see this embedded in the subquery below
    const userAffiliationId = context.token?.affiliationId;

    // Set the default sort field and order if none was provided
    if (isNullOrUndefined(options.sortField)) options.sortField = 'tc_sub.lastCustomized';
    if (isNullOrUndefined(options.sortDir)) options.sortDir = 'DESC';

    // Specify the fields available for sorting
    options.availableSortFields = ['vt.name', 'a.name', 'vt.created',
      'vt.bestPractice', 'tc_sub.status', 'tc_sub.migrationStatus', 'tc_sub.lastCustomized'];
    // Specify the field we want to use for the count
    options.countField = 'vt.id';

    // Determine the type of pagination we are using and then set any additional options we need
    let opts;
    if (options.type === PaginationType.OFFSET) {
      opts = options as PaginationOptionsForOffsets;
    } else {
      opts = options as PaginationOptionsForCursors;
      opts.cursorField = 'vt.id';
    }

    const fromClause = `
      FROM versionedTemplates vt
        JOIN affiliations a ON a.uri = vt.ownerId
        LEFT JOIN (
          SELECT
            tc.id AS templateCustomizationId, tc.status, tc.migrationStatus,
            tc.isDirty, tc.modifiedById AS lastCustomizedById,
            tc.modified AS lastCustomized, tc.currentVersionedTemplateId,
            CONCAT(u.givenName, ' ', u.surName) AS lastCustomizedByName
          FROM templateCustomizations tc
            LEFT JOIN users u ON u.id = tc.modifiedById
          WHERE tc.affiliationId = ? AND tc.migrationStatus = 'OK'
        ) AS tc_sub ON tc_sub.currentVersionedTemplateId = vt.id
    `;

    const sortField = MySqlModel.getSafePaginationSortField(opts, 'tc_sub.lastCustomized');
    const selectionSql = `SELECT vt.id, ${sortField} AS sortValue ${fromClause} WHERE ${whereFilters.join(' AND ')}`;
    const hydrateSql = `SELECT vt.id, vt.id AS versionedTemplateId, vt.name, vt.version, vt.description,
      vt.bestPractice, vt.modified AS lastModified,
      a.uri AS affiliationId, a.name AS affiliationName,
      tc_sub.templateCustomizationId, tc_sub.status, tc_sub.migrationStatus,
      tc_sub.isDirty, tc_sub.lastCustomizedById, tc_sub.lastCustomizedByName,
      tc_sub.lastCustomized
      ${fromClause} WHERE vt.id IN (/* PAGE_IDS */)`;
    const response: PaginatedQueryResults<CustomizableTemplateSearchResult> = await VersionedTemplate.queryWithOptimizedPagination(
      context,
      selectionSql,
      [userAffiliationId, ...values],
      hydrateSql,
      opts,
      reference,
      [userAffiliationId],
    );
    let items = response.items.map(row => new CustomizableTemplateSearchResult(row));

    if (!isNullOrUndefined(migrationStatus) && migrationStatus === TemplateCustomizationMigrationStatus.ORPHANED) {
      // We now need to do a pass to find any orphaned or stale customizations
      const orphanSql = `
        SELECT vt.id                               AS versionedTemplateId,
               vt.name,
               vt.version,
               vt.description,
               vt.bestPractice,
               vt.modified                         AS lastModified,
               a.uri                               AS affiliationId,
               a.name                              AS affiliationName,
               tc.id                               AS templateCustomizationId,
               tc.status,
               tc.migrationStatus,
               tc.isDirty,
               tc.modifiedById                     AS lastCustomizedById,
               CONCAT(u.givenName, ' ', u.surname) AS lastCustomizedByName,
               tc.modified                         AS lastCustomized
        FROM templateCustomizations tc
               JOIN users u ON tc.modifiedById = u.id
               JOIN versionedTemplates vt
                    ON vt.id = tc.currentVersionedTemplateId
               JOIN affiliations a ON a.uri = vt.ownerId
        WHERE tc.affiliationId = '${userAffiliationId}'
          AND tc.migrationStatus IN ('ORPHANED', 'STALE')
      `;
      const orphanResponse = await VersionedTemplate.query(context, orphanSql, [], reference);
      // If any orphaned customizations were found, add them to the response
      if (Array.isArray(orphanResponse) && orphanResponse.length > 0) {
        items = items.concat(
          orphanResponse.map(row => new CustomizableTemplateSearchResult(row))
        );
        response.totalCount += orphanResponse.length;
      }
    }

    // Sort the response items by the requested sort field and sort direction
    items.sort((a, b) => {
      const aVal = a[options.sortField];
      const bVal = b[options.sortField];
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return options.sortDir === 'DESC' ? -comparison : comparison;
    });

    response.items = items;

    context.logger.debug(prepareObjectForLogs({ options, response }), reference);
    return response;
  }
}

// A Snapshot/Version of a Template
export class VersionedTemplate extends MySqlModel {
  public templateId: number | null;
  public version: string;
  public versionedById: number;

  public name: string;
  public description?: string;
  public ownerId: string;

  public versionType: TemplateVersionType;
  public comment?: string;
  public active: boolean;

  public visibility: TemplateVisibility;
  public bestPractice: boolean;
  public isDefault: boolean;
  public languageId: string;

  private tableName = 'versionedTemplates';

  constructor(options) {
    super(options.id, options.created, options.createdById, options.modified, options.modifiedById, options.errors);

    this.templateId = options.templateId;
    this.version = options.version;
    this.versionedById = options.versionedById;

    this.name = options.name;
    this.ownerId = options.ownerId;
    this.description = options.description;

    this.versionType = options.versionType ?? TemplateVersionType.DRAFT;
    this.comment = options.comment ?? '';
    this.active = options.active ?? false;

    this.visibility = options.visibility ?? TemplateVisibility.ORGANIZATION;
    this.bestPractice = options.bestPractice ?? false;
    this.isDefault = options.isDefault ?? false;
    this.languageId = options.languageId ?? defaultLanguageId;
  }

  // Validation to be used prior to saving the record
  async isValid(): Promise<boolean> {
    await super.isValid();

    if (!this.templateId) this.addError('templateId', 'Template can\'t be blank');
    if (!this.ownerId) this.addError('ownerId', 'Owner can\'t be blank');
    if (!this.versionedById) this.addError('versionedById', 'Versioned by can\'t be blank');
    if (!this.name) this.addError('name', 'Name can\'t be blank');
    if (!this.version) this.addError('version', 'Version can\'t be blank');

    return Object.keys(this.errors).length === 0;
  }

  // Save the current record
  async create(context: MyContext): Promise<VersionedTemplate> {
    // First make sure the record is valid
    if (await this.isValid()) {
      // Save the record and then fetch it
      const newId = await VersionedTemplate.insert(context, this.tableName, this, 'VersionedTemplate.create');
      return await VersionedTemplate.findVersionedTemplateById('VersionedTemplate.create', context, newId);
    }
    // Otherwise return as-is with all the errors
    return new VersionedTemplate(this);
  }

  // Save the changes made to the VersionedTemplate
  async update(context: MyContext): Promise<VersionedTemplate> {
    // First make sure the record is valid
    if (await this.isValid()) {
      if (this.id) {
        const result = await VersionedTemplate.update(context, this.tableName, this, 'VersionedTemplate.update');
        return result as VersionedTemplate;
      }
      // This template has never been saved before so we cannot update it!
      this.addError('general', 'VersionedTemplate has never been saved');
    }
    return new VersionedTemplate(this);
  }

  // Fetch the Versioned template by its id
  static async findById(reference: string, context: MyContext, versionedTemplateId: number): Promise<VersionedTemplate> {
    const sql = 'SELECT * FROM versionedTemplates WHERE id = ?';
    const results = await VersionedTemplate.query(context, sql, [versionedTemplateId?.toString()], reference);
    return Array.isArray(results) && results.length > 0 ? new VersionedTemplate(results[0]) : null;
  }

  // Return all of the versions for the specified Template
  static async findByTemplateId(reference: string, context: MyContext, templateId: number): Promise<VersionedTemplate[]> {
    const sql = 'SELECT * FROM versionedTemplates WHERE templateId = ? ORDER BY version DESC';
    const results = await VersionedTemplate.query(context, sql, [templateId.toString()], reference);
    return Array.isArray(results) ? results.map((entry) => new VersionedTemplate(entry)) : [];
  }

  // Return the specified version
  static async findVersionedTemplateById(
    reference: string,
    context: MyContext,
    versionedTemplateId: number
  ): Promise<VersionedTemplate> {
    const sql = 'SELECT * FROM versionedTemplates WHERE id = ?';
    const results = await VersionedTemplate.query(context, sql, [versionedTemplateId?.toString()], reference);
    return Array.isArray(results) && results.length > 0 ? new VersionedTemplate(results[0]) : null;
  }

  // Find all of the templates associated with the context's User's affiliation
  static async findByAffiliationId(reference: string, context: MyContext, affiliationId: string): Promise<VersionedTemplate[]> {
    const sql = 'SELECT * FROM versionedTemplates WHERE ownerId = ? ORDER BY modified DESC';
    const results = await VersionedTemplate.query(context, sql, [affiliationId], reference);
    // No need to instantiate the objects here
    return Array.isArray(results) ? results : [];
  }

  /**
   * Find the latest active version of a template
   *
   * @param reference The reference string to use for logging
   * @param context The Apollo context'
   * @param templateId The template ID to search for
   * @returns The latest active version of the template, or undefined if none were found
   */
  static async findActiveByTemplateId(reference: string, context: MyContext, templateId: number): Promise<VersionedTemplate> {
    const sql = 'SELECT * FROM versionedTemplates WHERE templateId = ? AND active = 1 ORDER BY modified DESC';
    const results = await VersionedTemplate.query(context, sql, [templateId.toString()], reference);
    return Array.isArray(results) && results.length > 0 ? new VersionedTemplate(results[0]) : undefined;
  }

  static async getFilterMetadata(reference: string, context: MyContext) {
    const [availableAffiliations, hasBestPractice] = await Promise.all([
      this.getAvailableOwners(reference, context),
      this.hasBestPracticeTemplates(reference, context)
    ]);

    return {
      availableAffiliations,
      hasBestPracticeTemplates: hasBestPractice
    };
  }

  static async getAvailableOwners(reference: string, context: MyContext) {
    const whereFilters = ['vt.active = 1 AND vt.versionType = ?'];
    const values = [TemplateVersionType.PUBLISHED.toString()];

    const sql = `
    SELECT DISTINCT vt.ownerId as ownerURI
    FROM versionedTemplates vt
    LEFT JOIN affiliations a ON a.uri = vt.ownerId
    WHERE ${whereFilters.join(' AND ')}
  `;
    const results = await VersionedTemplate.query(context, sql, values, reference);
    // Extract just the ownerURI values as strings
    return Array.isArray(results) ? results.map(row => row.ownerURI) : [];
  }

  static async hasBestPracticeTemplates(reference: string, context: MyContext): Promise<boolean> {
    const whereFilters = ['vt.active = 1 AND vt.bestPractice = 1 AND vt.versionType = ?'];
    const values = [TemplateVersionType.PUBLISHED.toString()];

    const sql = `
    SELECT COUNT(*) as count
    FROM versionedTemplates vt
    LEFT JOIN affiliations a ON a.uri = vt.ownerId
    WHERE ${whereFilters.join(' AND ')}
  `;

    const result = await VersionedTemplate.query(context, sql, values, reference);
    const results = Array.isArray(result) ? result : [];
    return results.length > 0 && results[0].count > 0;
  }

  // Check if any plans exist that are associated with any versionedTemplate for the given template
  static async hasAssociatedPlans(reference: string, context: MyContext, templateId: number): Promise<boolean> {
    const sql = 'SELECT p.id FROM plans AS p ' +
      'JOIN versionedTemplates AS vt ON p.versionedTemplateId = vt.id ' +
      'WHERE vt.templateId = ? LIMIT 1';
    const results = await VersionedTemplate.query(context, sql, [templateId.toString()], reference);
    // Explicitly handle null or non-array results
    if (!results || !Array.isArray(results)) {
      return false;
    }
    return results.length > 0;
  }

  // Check if any plans exist on a versionedTemplate of any template the affiliation owns
  static async hasAssociatedPlansByOwner(reference: string, context: MyContext, ownerUri: string): Promise<boolean> {
    const sql = 'SELECT p.id FROM plans AS p ' +
      'JOIN versionedTemplates AS vt ON p.versionedTemplateId = vt.id ' +
      'JOIN templates AS t ON vt.templateId = t.id ' +
      'WHERE t.ownerId = ? LIMIT 1';
    const results = await VersionedTemplate.query(context, sql, [ownerUri], reference);
    return Array.isArray(results) && results.length > 0;
  }

  // Deactivate all versionedTemplates for the given template. Returns whether the update ran
  static async deactivateByTemplateId(reference: string, context: MyContext, templateId: number): Promise<boolean> {
    const sql = 'UPDATE versionedTemplates SET active = 0 WHERE templateId = ?';
    const result = await VersionedTemplate.query(context, sql, [templateId.toString()], reference);
    return VersionedTemplate.statementRan(result);
  }

  // Deactivate all versionedTemplates of the templates the affiliation owns. The owner is read
  // from the template, as its templates are what the database removes with an affiliation.
  // Returns whether the update ran
  static async deactivateByOwner(reference: string, context: MyContext, ownerUri: string): Promise<boolean> {
    const sql = 'UPDATE versionedTemplates AS vt ' +
      'JOIN templates AS t ON vt.templateId = t.id ' +
      'SET vt.active = 0 WHERE t.ownerId = ?';
    const result = await VersionedTemplate.query(context, sql, [ownerUri], reference);
    return VersionedTemplate.statementRan(result);
  }

  // Fetch the latest version of the default best practice template
  static async defaultTemplate(reference: string, context: MyContext): Promise<VersionedTemplate> {
    const sql = `SELECT * FROM versionedTemplates WHERE active = 1 AND isDefault = 1 ORDER BY id LIMIT 1;`;
    const results = await VersionedTemplate.query(context, sql, [], reference);
    return Array.isArray(results) && results.length > 0 ? new VersionedTemplate(results[0]) : undefined;
  }
}
