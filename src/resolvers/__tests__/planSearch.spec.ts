/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type, @typescript-eslint/no-extraneous-class */
import { jest } from '@jest/globals';
import {Plan} from "../../models/Plan.js";

jest.unstable_mockModule('../../services/indexDMPService.js', () => ({
  searchIndex: jest.fn<(...args: any[]) => Promise<any>>(),
  removeIndexItem: jest.fn(),
  updateIndexItem: jest.fn(),
  getIndexItem: jest.fn(),
  INDEX_NAME: 'dmp',
}));
jest.unstable_mockModule('../../models/Collaborator.js', () => ({
  ProjectCollaborator: { query: jest.fn<(...args: any[]) => Promise<any>>() },
  ProjectCollaboratorAccessLevel: { PRIMARY: 'PRIMARY', OWN: 'OWN', EDIT: 'EDIT', COMMENT: 'COMMENT' },
  TemplateCollaborator: class {},
}));

const { resolvers } = await import('../plan.js');
const { searchIndex } = await import('../../services/indexDMPService.js');
const { ProjectCollaborator } = await import('../../models/Collaborator.js');

const search = resolvers.Query.planSearch as Function;
const run = (options = {}, token = null) => search({}, { options }, {
  token,
  logger: {
    error: jest.fn(),
    debug: jest.fn()
  },
} as any);

beforeEach(() => {
  jest.clearAllMocks();
  (searchIndex as jest.Mock).mockImplementation(async () => ({
    items: [{ dmp_id: 'dmp-1' }],
    totalCount: 9,
    facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
  }));
  (ProjectCollaborator.query as jest.Mock).mockImplementation(async () => [{ dmpId: 'https://doi.org/10.1234/dmp-12' }]);
});

describe('publicPlansSearch resolver', () => {
  const publicSearch = resolvers.Query.publicPlansSearch as Function;

  it('builds public filters, query, sort, and pagination', async () => {
    (searchIndex as jest.Mock).mockImplementation(async () => ({
      items: [{ plan_id: 1 }],
      totalCount: 4,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    }));

    jest.spyOn(Plan, 'query').mockResolvedValue([{
      templateTitle: 'Template Title',
      templateOwnerAffiliationURI: 'https://ror.org/123456789',
      ownerGivenName: 'Owner Given Name',
      ownerSurname: 'Owner Surname',
      ownerORCID: 'Owner ORCID',
      ownerAffiliationName: 'Owner Affiliation Name',
      ownerAffiliationURI: 'Owner Affiliation URI'
    }]);

    await expect(publicSearch({}, {
      options: {
        query: ' climate ',
        offset: 10,
        limit: 5,
        sort: 'title,asc',
        affiliationIds: ['institution-1'],
        funderIds: ['funder-1'],
        languages: ['en-US'],
        subjects: ['domain-1'],
      },
    }, {
      token: null,
      logger: { error: jest.fn(), debug: jest.fn() },
    } as any)).resolves.toMatchObject({ totalCount: 4, offset: 10, limit: 5 });

    expect(searchIndex).toHaveBeenCalledWith(
      'Public plan search resolver',
      expect.anything(),
      {
        bool: {
          filter: [
            { term: { visibility: 'PUBLIC' } },
            { multi_match: {
              query: 'climate',
              fields: ['title^3', 'abstract', 'project_title'],
              type: 'best_fields',
              minimum_should_match: "75%",
            } },
          ],
        },
      },
      [{ 'title.keyword': { order: 'asc' } }],
      5,
      10,
      // The facet filters are passed separately, so that each facet can be counted without its own filter
      {
        affiliation_ids: { terms: { institution_ids: ['institution-1'] } },
        funder_ids: { terms: { funder_ids: ['funder-1'] } },
        language: { terms: { language: ['en-US'] } },
        research_domain_id: { terms: { 'research_domain_id.keyword': ['domain-1'] } },
      },
    );
  });

  it('uses the PRIMARY project collaborator as the owner and joins their names with a space', async () => {
    (searchIndex as jest.Mock).mockImplementation(async () => ({
      items: [{ plan_id: 7 }, { plan_id: 8 }],
      totalCount: 2,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    }));
    const querySpy = jest.spyOn(Plan, 'query')
      .mockResolvedValueOnce([{ ownerGivenName: 'Jane', ownerSurname: 'Doe' }])
      .mockResolvedValueOnce([{ ownerGivenName: null, ownerSurname: null }]);

    const result = await publicSearch({}, { options: {} }, {
      token: null,
      logger: { error: jest.fn(), debug: jest.fn() },
    } as any);

    const [, sql, values] = querySpy.mock.calls[0] as any[];
    expect(sql).toContain('LEFT JOIN projectCollaborators AS prjC ON p.projectId = prjC.projectId AND prjC.accessLevel = \'PRIMARY\'');
    expect(sql).toContain('LEFT JOIN users AS u ON prjC.userId = u.id');
    expect(values).toEqual(['7']);
    expect(result.items.map((item: any) => item.ownerName)).toEqual(['Jane Doe', null]);
  });

  it('leaves out a plan that is in the index but not in the database', async () => {
    (searchIndex as jest.Mock).mockImplementation(async () => ({
      items: [{ plan_id: 4 }, { plan_id: 5, title: 'Plan 5' }],
      totalCount: 2,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    }));
    jest.spyOn(Plan, 'query')
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ ownerGivenName: 'Jane', ownerSurname: 'Doe' }]);
    const logger = { error: jest.fn(), debug: jest.fn(), warn: jest.fn() };

    const result = await publicSearch({}, { options: {} }, { token: null, logger } as any);

    expect(result.items.map((item: any) => item.planId)).toEqual([5]);
    expect(logger.warn).toHaveBeenCalledWith({ planId: 4 }, expect.stringContaining('plan 4'));
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('passes no facet filters when none are chosen', async () => {
    jest.spyOn(Plan, 'query').mockResolvedValue([{}]);
    (searchIndex as jest.Mock).mockImplementation(async () => ({
      items: [],
      totalCount: 0,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    }));

    await publicSearch({}, { options: { funderIds: [], languages: [] } }, {
      token: null,
      logger: { error: jest.fn(), debug: jest.fn() },
    } as any);

    const [, , query, , , , facetFilters] = (searchIndex as jest.Mock).mock.calls[0] as any[];
    expect(query).toEqual({ bool: { filter: [{ term: { visibility: 'PUBLIC' } }] } });
    expect(facetFilters).toEqual({});
  });

  it.each([
    [undefined, [{ featured: { order: 'desc' } }, { created: { order: 'desc' } }]],
    ['featured', [{ featured: { order: 'desc' } }, { created: { order: 'desc' } }]],
    ['created,desc', [{ created: { order: 'desc' } }]],
    ['created,asc', [{ created: { order: 'asc' } }]],
    ['title,asc', [{ 'title.keyword': { order: 'asc' } }]],
  ])('sorts by %s', async (sortOption, expectedSort) => {
    jest.spyOn(Plan, 'query').mockResolvedValue([{}]);
    (searchIndex as jest.Mock).mockImplementation(async () => ({
      items: [],
      totalCount: 0,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    }));

    await publicSearch({}, { options: { sort: sortOption } }, {
      token: null,
      logger: { error: jest.fn(), debug: jest.fn() },
    } as any);

    expect((searchIndex as jest.Mock).mock.calls[0][3]).toEqual(expectedSort);
  });

  it('rejects invalid pagination and sort values', async () => {
    const args = { token: null, logger: { error: jest.fn(), debug: jest.fn() } };
    await expect(publicSearch({}, { options: { limit: 0 } }, args as any)).rejects.toThrow();
    await expect(publicSearch({}, { options: { sort: 'modified' } }, args as any)).rejects.toThrow();
  });
});

describe('searchDMPs resolver', () => {
  it('builds RDA filters, sorting, and offset pagination', async () => {
    await expect(run({
      offset: 10, count: 5,
      query: ['climate'], languages: ['eng'], funderIds: ['funder-1'],
      createdAfter: '2025-01-01T00:00:00Z', sort: ['title,asc', 'modified,desc'],
    })).resolves.toMatchObject({ totalCount: 9, offset: 10, count: 5, items: [{ dmp_id: 'dmp-1' }] });
    expect(searchIndex).toHaveBeenCalledWith('Plan search resolver', expect.anything(), {
      bool: { filter: expect.arrayContaining([
        { multi_match: { query: 'climate', fields: ['title^3', 'abstract', 'project_title'], type: 'best_fields' } },
        { terms: { funder_ids: ['funder-1'] } },
        { range: { created: { gt: '2025-01-01T00:00:00Z' } } },
        { term: { visibility: 'PUBLIC' } },
      ]) },
    }, [{ 'title.keyword': { order: 'asc' } }, { modified: { order: 'desc' } }, { dmp_id: { order: 'asc' } }], 5, 10);
  });

  it('allows superadmins to search without visibility restrictions', async () => {
    await run({}, { role: 'SUPERADMIN' });
    const query = (searchIndex as jest.Mock).mock.calls[0][2] as any;
    expect(query.bool.filter).toEqual([]);
  });

  it('includes public and collaborator DMPs for researchers', async () => {
    await run({}, { role: 'RESEARCHER', id: 7 });
    expect(ProjectCollaborator.query).toHaveBeenCalledWith(expect.anything(),
      'SELECT DISTINCT p.dmpId ' +
      'FROM projectCollaborators pc ' +
      'JOIN projects prj ON pc.projectId = prj.id ' +
      'JOIN plans p ON prj.id = p.projectId ' +
      'WHERE pc.userId = ?',
      ['7'], 'Plan search resolver');
    const filter = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter[0];
    expect(filter.bool.should).toEqual(expect.arrayContaining([
      { term: { visibility: 'PUBLIC' } }, { terms: { dmp_id: ['10.1234/dmp-12'] } },
    ]));
  });

  it('includes public plans and the admin affiliation scope', async () => {
    await run({}, { role: 'ADMIN', affiliationId: 'ror-1' });
    const filter = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter[0];
    expect(filter.bool.should).toEqual(expect.arrayContaining([
      { term: { visibility: 'PUBLIC' } }, { terms: { affiliation_id: ['ror-1'] } },
    ]));
  });

  it('public scope returns only public plans for authenticated callers', async () => {
    await run({ scope: 'public' }, { role: 'RESEARCHER', id: 7 });
    const filters = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter;
    expect(filters).toEqual([{ term: { visibility: 'PUBLIC' } }]);
    expect(ProjectCollaborator.query).not.toHaveBeenCalled();
  });

  it('private scope returns only collaborator DMPs for researchers', async () => {
    await run({ scope: 'private' }, { role: 'RESEARCHER', id: 7 });
    const filters = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter;
    expect(filters).toEqual([{ terms: { dmp_id: ['10.1234/dmp-12'] } }]);
  });

  it('private scope returns only affiliation plans for admins', async () => {
    await run({ scope: 'private' }, { role: 'ADMIN', affiliationId: 'ror-1' });
    const filters = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter;
    expect(filters).toEqual([{ terms: { affiliation_id: ['ror-1'] } }]);
  });

  it('private scope matches no plans for unauthenticated callers', async () => {
    await run({ scope: 'private' });
    const filters = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter;
    expect(filters).toEqual([{ match_none: {} }]);
  });

  it('filters by explicitly requested affiliation IDs', async () => {
    await run({ affiliationIds: ['ror-1', 'ror-2'] }, { role: 'SUPERADMIN' });
    const filters = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter;
    expect(filters).toContainEqual({ terms: { affiliation_id: ['ror-1', 'ror-2'] } });
  });

  it('maps available indexed filters to their current OpenSearch field names', async () => {
    await run({
      languages: ['eng'], ethicalIssuesExist: ['yes'], contactIds: ['orcid-1'],
      hostIds: ['repo-1'], hostTitles: ['Zenodo'], licenseRefs: ['https://example.org/license'],
      datasetPersonalData: ['yes'], datasetSensitiveData: ['no'], metadataStandardIds: ['std-1'],
      distributionDataAccess: ['open'], distributionFormats: ['text/csv'], datasetIds: ['dataset-1'],
    }, { role: 'SUPERADMIN' });
    const filters = ((searchIndex as jest.Mock).mock.calls[0][2] as any).bool.filter;
    expect(filters).toEqual(expect.arrayContaining([
      { terms: { language: ['eng'] } },
      { terms: { ethical_issues_exist: ['yes'] } },
      { terms: { contact_ids: ['orcid-1'] } },
      { terms: { host_ids: ['repo-1'] } },
      { terms: { host_names: ['Zenodo'] } },
      { terms: { license_refs: ['https://example.org/license'] } },
      { terms: { personal_data: ['yes'] } },
      { terms: { sensitive_data: ['no'] } },
      { terms: { metadata_standard_ids: ['std-1'] } },
      { terms: { data_access: ['open'] } },
      { terms: { output_formats: ['text/csv'] } },
      { terms: { dataset_ids: ['dataset-1'] } },
    ]));
  });

  it('rejects invalid pagination, sort values, and long search strings', async () => {
    await expect(run({ count: 101 })).rejects.toThrow();
    await expect(run({ sort: ['created,sideways'] })).rejects.toThrow();
    await expect(run({ query: ['x'.repeat(501)] })).rejects.toThrow();
  });
});
