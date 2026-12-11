import { jest } from '@jest/globals';
import casual from "casual";

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

// Register config + logger mocks FIRST — before anything that transitively imports them
mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));


//Dynamic imports AFTER all mocks are registered
const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { Template, TemplateSearchResult, TemplateVisibility } = await import("../Template.js");
const { TemplateCollaborator } = await import('../Collaborator.js');
const { VersionedTemplate } = await import('../VersionedTemplate.js');
const { defaultLanguageId } = await import('../Language.js');
const { getRandomEnumValue } = await import('../../__tests__/helpers.js');
const { generalConfig } = await import('../../config/generalConfig.js');
const { MySqlModel } = await import('../MySqlModel.js');
const { PaginationType } = await import('../../types/general.js');

let context;

beforeEach(async () => {
  jest.restoreAllMocks();

  context = await buildMockContextWithToken(logger);
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('TemplateSearchResult', () => {
  let localQuery;
  let localPaginationQuery;
  let templateSearchResult;

  beforeEach(async () => {
    jest.resetAllMocks();

    localQuery = jest.fn();
    (Template.query as jest.Mock) = localQuery;

    localPaginationQuery = jest.fn();
    (Template.queryWithOptimizedPagination as jest.Mock) = localPaginationQuery;

    context = await buildMockContextWithToken(logger);

    templateSearchResult = new TemplateSearchResult({
      id: casual.integer(1, 9),
      name: casual.sentence,
      description: casual.sentences(5),
      latestPublishVisibility: getRandomEnumValue(TemplateVisibility),
      bestPractice: casual.boolean,
      isDefault: casual.boolean,
      latestPublishVersion: `v${casual.integer(1, 9)}`,
      latestPublishDate: casual.date('YYYY-MM-DD'),
      isDirty: casual.boolean,
      ownerId: casual.url,
      ownerDisplayName: casual.name,
      createdById: casual.integer(1, 99),
      createdByName: casual.name,
      created: casual.date('YYYY-MM-DDTHH:mm:ssZ'),
      modifiedById: casual.integer(1, 99),
      modifiedByName: casual.name,
      modified: casual.date('YYYY-MM-DDTHH:mm:ssZ'),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByAffiliationIdAndTerm', () => {
    it('returns the matching TemplateSearchResults', async () => {
      localPaginationQuery.mockResolvedValueOnce([templateSearchResult]);
      const term = 'test';
      const result = await TemplateSearchResult.findByAffiliationIdAndTerm('Test', context, templateSearchResult.ownerId, term);
      const sql = 'SELECT t.id, t.name, t.description, t.latestPublishVisibility, t.bestPractice, t.isDirty, ' +
        't.latestPublishVersion, t.latestPublishDate, t.ownerId, a.displayName, t.isDefault, ' +
        't.createdById, TRIM(CONCAT(cu.givenName, CONCAT(\' \', cu.surName))) as createdByName, t.created, ' +
        't.modifiedById, TRIM(CONCAT(mu.givenName, CONCAT(\' \', mu.surName))) as modifiedByName, t.modified ' +
        'FROM templates t ' +
        'INNER JOIN affiliations a ON a.uri = t.ownerId ' +
        'INNER JOIN users cu ON cu.id = t.createdById ' +
        'INNER JOIN users mu ON mu.id = t.modifiedById';

      const vals = [templateSearchResult.ownerId, `%${term.toLowerCase()}%`, `%${term.toLowerCase()}%`];
      const whereFilters = ['t.ownerId = ?', '(LOWER(t.name) LIKE ? OR LOWER(t.description) LIKE ?)'];

      const sortFields = ["t.name", "t.created", "t.latestPublishVisibility", "t.bestPractice", "t.latestPublishDate"];
      const opts = {
        cursor: null,
        limit: generalConfig.defaultSearchLimit,
        sortField: 't.modified',
        sortDir: 'DESC',
        countField: 't.id',
        cursorField: TemplateSearchResult.modifiedCursorField,
        availableSortFields: sortFields,
      };
      expect(localPaginationQuery).toHaveBeenCalledTimes(1);
      const [callContext, selectionSql, selectionValues, hydrationSql, actualOptions] = localPaginationQuery.mock.calls[0];
      expect(callContext).toBe(context);
      expect(sql).toContain('FROM templates t');
      expect(selectionSql).toContain('FROM templates t');
      expect(whereFilters.every((filter: string) => selectionSql.includes(filter))).toBe(true);
      expect(selectionValues).toEqual(vals);
      expect(hydrationSql).toContain('t.id IN (/* PAGE_IDS */)');
      expect(actualOptions).toMatchObject(opts);
      expect(result).toEqual([templateSearchResult]);
    });

    it('uses a cursor built from the modified date and id so the most recently modified are first', async () => {
      localPaginationQuery.mockResolvedValueOnce([templateSearchResult]);
      await TemplateSearchResult.findByAffiliationIdAndTerm('Test', context, templateSearchResult.ownerId, null);

      const actualOptions = localPaginationQuery.mock.calls[0][4];
      expect(actualOptions.sortField).toEqual('t.modified');
      expect(actualOptions.sortDir).toEqual('DESC');
      expect(actualOptions.cursorField).toContain('t.modified');
      expect(actualOptions.cursorField).toContain('LPAD(t.id, 12');
    });

    it('orders the cursor paginated selection query by the modified date cursor', async () => {
      // Use the real pagination helper so we can verify the generated ORDER BY clause
      Template.queryWithOptimizedPagination = MySqlModel.queryWithOptimizedPagination;
      const querySpy = jest.spyOn(MySqlModel, 'query')
        .mockResolvedValueOnce([{ totalCount: 1 }])
        .mockResolvedValueOnce([{ id: templateSearchResult.id, cursorId: '2026-01-01 00:00:00-000000000001' }])
        .mockResolvedValueOnce([templateSearchResult]);

      const result = await TemplateSearchResult.findByAffiliationIdAndTerm(
        'Test',
        context,
        templateSearchResult.ownerId,
        null,
        { type: PaginationType.CURSOR, cursor: '2026-02-01 00:00:00-000000000009', limit: 10 },
      );

      const selectionSql = querySpy.mock.calls[1][1] as string;
      expect(selectionSql).toContain(`${TemplateSearchResult.modifiedCursorField} AS cursorId`);
      expect(selectionSql).toContain(`AND ${TemplateSearchResult.modifiedCursorField} <= ?`);
      expect(selectionSql).toContain('ORDER BY cursorId DESC, id DESC');
      expect(querySpy.mock.calls[1][2]).toContain('2026-02-01 00:00:00-000000000009');
      expect(result.items).toEqual([templateSearchResult]);
      expect(result.nextCursor).toBeNull();
    });

    it('returns an empty array if there are no matching TemplateSearchResults', async () => {
      localPaginationQuery.mockResolvedValueOnce([]);

      const result = await TemplateSearchResult.findByAffiliationIdAndTerm('Test', context, templateSearchResult.ownerId, 'test');
      expect(localPaginationQuery).toHaveBeenCalledTimes(1);
      expect(result).toEqual([]);
    });
  });
});

describe('Template', () => {
  let name;
  let createdById;
  let ownerId;
  let template;

  beforeEach(() => {
    name = casual.title;
    ownerId = casual.url;
    createdById = casual.integer(1, 999);

    template = new Template({ name, ownerId, createdById });
  });

  it('constructor should initialize as expected', () => {
    expect(template.id).toBeFalsy();
    expect(template.name).toEqual(name);
    expect(template.ownerId).toEqual(ownerId);
    expect(template.latestPublishVisibility).toEqual(TemplateVisibility.ORGANIZATION);
    expect(template.created).toBeTruthy();
    expect(template.modified).toBeTruthy();
    expect(template.latestPublishVersion).toBeFalsy();
    expect(template.isDirty).toBeTruthy();
    expect(template.isDefault).toBeFalsy();
    expect(template.errors).toEqual({});
    expect(template.languageId).toEqual(defaultLanguageId);
  });

  it('should prepForSave the data', () => {
    template.languageId = 'test';
    template.prepForSave();
    expect(template.languageId).toEqual(defaultLanguageId);
  });

  it('isValid returns true when the record is valid', async () => {
    expect(await template.isValid()).toBe(true);
  });

  it('isValid returns false if the ownerId is null', async () => {
    template.ownerId = null;
    expect(await template.isValid()).toBe(false);
    expect(Object.keys(template.errors).length).toBe(1);
    expect(template.errors['ownerId'].includes('Owner')).toBe(true);
  });

  it('isValid returns false if the name is null', async () => {
    template.name = null;
    expect(await template.isValid()).toBe(false);
    expect(Object.keys(template.errors).length).toBe(1);
    expect(template.errors['name'].includes('Name')).toBe(true);
  });

  it('isValid returns false if the name is blank', async () => {
    template.name = '';
    expect(await template.isValid()).toBe(false);
    expect(Object.keys(template.errors).length).toBe(1);
    expect(template.errors['name'].includes('Name')).toBe(true);
  });

  describe('findBy queries', () => {
    const originalQuery = Template.query;

    let localQuery;
    let context;
    let template;

    beforeEach(async () => {
      jest.resetAllMocks();

      localQuery = jest.fn();
      (Template.query as jest.Mock) = localQuery;

      context = await buildMockContextWithToken(logger);

      template = new Template({
        id: casual.integer(1, 9),
        createdById: casual.integer(1, 999),
        name: casual.sentence,
        ownerId: casual.url,
      })
    });

    afterEach(() => {
      jest.clearAllMocks();
      Template.query = originalQuery;
    });

    it('findById returns the Template', async () => {
      localQuery.mockResolvedValueOnce([template]);

      const id = template.id;
      const result = await Template.findById('Test', context, id);
      const expectedSql = 'SELECT * FROM templates WHERE id = ?';
      expect(localQuery).toHaveBeenCalledTimes(1);
      expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [id.toString()], 'Test');
      expect(result).toEqual(template);
    });

    it('findById returns null if there is no Template', async () => {
      localQuery.mockResolvedValueOnce([]);

      const id = template.id;
      const result = await Template.findById('Test', context, id);
      const expectedSql = 'SELECT * FROM templates WHERE id = ?';
      expect(localQuery).toHaveBeenCalledTimes(1);
      expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [id.toString()], 'Test');
      expect(result).toEqual(null);
    });

    it('findByNameAndOwnerId returns the matching Template', async () => {
      localQuery.mockResolvedValueOnce([template]);

      const name = template.name.toLowerCase();
      const ownerId = context.token?.affiliationId;
      const result = await Template.findByNameAndOwnerId('Test', context, name);
      const expectedSql = 'SELECT * FROM templates WHERE LOWER(name) = ? AND ownerId = ?';
      expect(localQuery).toHaveBeenCalledTimes(1);
      expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [name, ownerId], 'Test');
      expect(result).toEqual(template);
    });

    it('findByNameAndOwnerId returns null if there is no matching Template', async () => {
      localQuery.mockResolvedValueOnce([]);

      const name = template.name.toLowerCase();
      const ownerId = context.token?.affiliationId;
      const result = await Template.findByNameAndOwnerId('Test', context, name);
      const expectedSql = 'SELECT * FROM templates WHERE LOWER(name) = ? AND ownerId = ?';
      expect(localQuery).toHaveBeenCalledTimes(1);
      expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [name, ownerId], 'Test');
      expect(result).toEqual(null);
    });

    it('findByAffiliationId returns the Templates owned by the current user\'s Affiliation', async () => {
      localQuery.mockResolvedValueOnce([template]);

      const mockFindByEmail = jest.fn<() => Promise<InstanceType<typeof TemplateCollaborator>[]>>();
      (TemplateCollaborator.findByEmail as jest.Mock) = mockFindByEmail;
      mockFindByEmail.mockResolvedValueOnce([]);

      const affiliationId = context.token.affiliationId;
      const result = await Template.findByAffiliationId('Test', context, context.token.affiliationId);
      const expectedSql = 'SELECT * FROM templates WHERE ownerId = ? ORDER BY modified DESC';
      expect(localQuery).toHaveBeenCalledTimes(1);
      expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [affiliationId], 'Test');
      expect(result).toEqual([template]);
    });

    it('findByAffiliationId returns the Templates shared with the current user', async () => {
      localQuery.mockResolvedValueOnce([template]);

      const sharedTemplate = new Template({
        createdById: casual.integer(1, 99),
        name: casual.sentence,
        ownerId: casual.url,
      });

      const mockFindByEmail = jest.fn<() => Promise<InstanceType<typeof Template>[]>>();
      (TemplateCollaborator.findByEmail as jest.Mock) = mockFindByEmail;
      mockFindByEmail.mockResolvedValueOnce([sharedTemplate]);

      const affiliationId = context.token.affiliationId;
      const result = await Template.findByAffiliationId('Test', context, context.token.affiliationId);
      const expectedSql = 'SELECT * FROM templates WHERE ownerId = ? ORDER BY modified DESC';
      expect(localQuery).toHaveBeenCalledTimes(1);
      expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [affiliationId], 'Test');
      expect(result).toEqual([template]);
    });

    it('findByAffiliationId returns null if there are no Templates for the current user', async () => {
      localQuery.mockResolvedValueOnce([]);

      const mockFindByEmail = jest.fn<() => Promise<InstanceType<typeof TemplateCollaborator>[]>>();
      (TemplateCollaborator.findByEmail as jest.Mock) = mockFindByEmail;
      mockFindByEmail.mockResolvedValueOnce([]);

      const affiliationId = context.token.affiliationId;
      const result = await Template.findByAffiliationId('Test', context, context.token.affiliationId);
      const expectedSql = 'SELECT * FROM templates WHERE ownerId = ? ORDER BY modified DESC';
      expect(localQuery).toHaveBeenCalledTimes(1);
      expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [affiliationId], 'Test');
      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    const originalInsert = Template.insert;
    let insertQuery;
    let template;

    beforeEach(() => {
      // jest.resetAllMocks();

      insertQuery = jest.fn();
      (Template.insert as jest.Mock) = insertQuery;

      template = new Template({
        createdById: casual.integer(1, 999),
        ownerId: casual.url,
        name: casual.sentence,
        description: casual.sentences(5),
      })
    });

    afterEach(() => {
      // jest.resetAllMocks();
      Template.insert = originalInsert;
    });

    it('returns the Template with errors if it is not valid', async () => {
      const localValidator = jest.fn<() => Promise<boolean>>();
      (template.isValid as jest.Mock) = localValidator;
      localValidator.mockResolvedValueOnce(false);

      const result = await template.create(context);
      expect(result.errors).toEqual({});
      expect(localValidator).toHaveBeenCalledTimes(1);
    });

    it('returns the Template with an error if the template already exists', async () => {
      const localValidator = jest.fn<() => Promise<boolean>>();
      (template.isValid as jest.Mock) = localValidator;
      localValidator.mockResolvedValueOnce(true);

      const mockFindBy = jest.fn<() => Promise<InstanceType<typeof Template> | null>>();
      (Template.findByNameAndOwnerId as jest.Mock) = mockFindBy;
      mockFindBy.mockResolvedValueOnce(template);

      const result = await template.create(context);
      expect(localValidator).toHaveBeenCalledTimes(1);
      expect(mockFindBy).toHaveBeenCalledTimes(1);
      expect(Object.keys(result.errors).length).toBe(1);
      expect(result.errors['general']).toBeTruthy();
    });

    it('returns the newly added Template', async () => {
      const localValidator = jest.fn<() => Promise<boolean>>();
      (template.isValid as jest.Mock) = localValidator;
      localValidator.mockResolvedValueOnce(true);

      const mockFindBy = jest.fn<() => Promise<InstanceType<typeof Template> | null>>();
      (Template.findByNameAndOwnerId as jest.Mock) = mockFindBy;
      mockFindBy.mockResolvedValueOnce(null);
      mockFindBy.mockResolvedValue(template);

      const mockFindById = jest.fn<() => Promise<InstanceType<typeof Template> | null>>();
      (Template.findById as jest.Mock) = mockFindById;
      mockFindById.mockResolvedValueOnce(template);

      const result = await template.create(context);
      expect(localValidator).toHaveBeenCalledTimes(1);
      expect(mockFindBy).toHaveBeenCalledTimes(1);
      expect(mockFindById).toHaveBeenCalledTimes(1);
      expect(insertQuery).toHaveBeenCalledTimes(1);
      expect(Object.keys(result.errors).length).toBe(0);
      expect(result).toBeInstanceOf(Template);
    });
  });

  describe('update', () => {
    let updateQuery;
    let template;

    beforeEach(() => {
      updateQuery = jest.fn();
      (Template.update as jest.Mock) = updateQuery;

      template = new Template({
        id: casual.integer(1, 99),
        createdById: casual.integer(1, 999),
        ownerId: casual.url,
        name: casual.sentence,
        isDefault: casual.boolean
      })
    });

    it('returns the Template with errors if it is not valid', async () => {
      const localValidator = jest.fn<() => Promise<boolean>>();
      (template.isValid as jest.Mock) = localValidator;
      localValidator.mockResolvedValueOnce(false);

      const result = await template.update(context);
      expect(result.errors).toEqual({});
      expect(localValidator).toHaveBeenCalledTimes(1);
    });

    it('returns an error if the Template has no id', async () => {
      const localValidator = jest.fn<() => Promise<boolean>>();
      (template.isValid as jest.Mock) = localValidator;
      localValidator.mockResolvedValueOnce(true);

      template.id = null;
      const result = await template.update(context);
      expect(Object.keys(result.errors).length).toBe(1);
      expect(result.errors['general']).toBeTruthy();
    });

    it('returns the updated Template', async () => {
      const localValidator = jest.fn<() => Promise<boolean>>();
      (template.isValid as jest.Mock) = localValidator;
      localValidator.mockResolvedValueOnce(true);

      const mockFindById = jest.fn<() => Promise<InstanceType<typeof Template> | null>>();
      (Template.findById as jest.Mock) = mockFindById;
      mockFindById.mockResolvedValueOnce(template);

      updateQuery.mockResolvedValueOnce(template);

      const result = await template.update(context);
      expect(localValidator).toHaveBeenCalledTimes(1);
      expect(updateQuery).toHaveBeenCalledTimes(1);
      expect(Object.keys(result.errors).length).toBe(0);
      expect(result).toBeInstanceOf(Template);
    });
  });

  describe('delete', () => {
    let template;
    let deactivate;

    beforeEach(() => {
      template = new Template({
        id: casual.integer(1, 99),
        createdById: casual.integer(1, 999),
        ownerId: casual.url,
        name: casual.sentence,
      });
      // Its published versions can be taken out of use, unless a test says otherwise
      deactivate = jest.spyOn(VersionedTemplate, 'deactivateByTemplateId').mockResolvedValue(true);
    })

    it('returns null if the Template has no id', async () => {
      template.id = null;
      expect(await template.delete(context)).toBe(null);
    });

    it('returns null if it was not able to delete the record', async () => {
      const deleteQuery = jest.fn<() => Promise<InstanceType<typeof Template> | null>>();
      (Template.delete as jest.Mock) = deleteQuery;

      deleteQuery.mockResolvedValueOnce(null);
      expect(await template.delete(context)).toBe(null);
    });

    it('returns the Template if it was able to delete the record', async () => {
      const deleteQuery = jest.fn<() => Promise<InstanceType<typeof Template> | null>>();
      (Template.delete as jest.Mock) = deleteQuery;
      deleteQuery.mockResolvedValueOnce(template);
      const findById = jest.fn<() => Promise<InstanceType<typeof Template> | null>>();
      (Template.findById as jest.Mock) = findById;
      findById.mockResolvedValueOnce(template);

      const result = await template.delete(context);
      expect(result).toBeInstanceOf(Template);
      expect(result.errors).toEqual({});
    });

    // The published versions are kept when the template is deleted, so they are taken out of
    // use first. A template with no versions passes too: the update ran and touched nothing
    it('takes the published versions out of use before deleting', async () => {
      const deleteQuery = jest.spyOn(Template, 'delete').mockResolvedValue(true);
      jest.spyOn(Template, 'findById').mockResolvedValue(template);

      const result = await template.delete(context);

      expect(result).toBe(template);
      expect(deactivate).toHaveBeenCalledWith('Template.delete', context, template.id);
      expect(deactivate.mock.invocationCallOrder[0]).toBeLessThan(deleteQuery.mock.invocationCallOrder[0]);
    });

    it('does not delete when the versions can\'t be taken out of use', async () => {
      deactivate.mockResolvedValue(false);
      const deleteQuery = jest.spyOn(Template, 'delete').mockResolvedValue(true);
      jest.spyOn(Template, 'findById').mockResolvedValue(template);

      expect(await template.delete(context)).toBe(null);
      expect(deleteQuery).not.toHaveBeenCalled();
    });
  });

  describe('markTemplateAsDirty', () => {
    let template;
    let context;

    beforeEach(async () => {
      context = await buildMockContextWithToken(logger);

      template = new Template({
        id: casual.integer(1, 99),
        createdById: casual.integer(1, 999),
        ownerId: casual.url,
        name: casual.sentence,
        isDirty: false,
      });

      jest.spyOn(Template, 'findById').mockResolvedValue(template);
      jest.spyOn(template, 'update').mockResolvedValue(template);
    });

    it('should mark the template as dirty if it exists', async () => {
      await Template.markTemplateAsDirty('Test', context, template.id);

      expect(Template.findById).toHaveBeenCalledWith('Test', context, template.id);
      expect(template.isDirty).toBe(true);
      expect(template.update).toHaveBeenCalledWith(context);
    });

    it('should not call update if the template does not exist', async () => {
      jest.spyOn(Template, 'findById').mockResolvedValue(null);

      await Template.markTemplateAsDirty('Test', context, template.id);
      expect(Template.findById).toHaveBeenCalledWith('Test', context, template.id);
      expect(template.update).not.toHaveBeenCalled();
    });
  });
});
