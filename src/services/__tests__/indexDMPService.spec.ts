/* eslint-disable @typescript-eslint/no-explicit-any */

import { jest } from '@jest/globals';
import casual from 'casual';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

// --- datasources/mysql.js ---
jest.unstable_mockModule('../../datasources/mysql.js', () => ({
  __esModule: true,
  MySQLConnection: jest.fn().mockImplementation(() => ({
    pool: null,
    query: jest.fn(),
    withTransaction: jest.fn(),
  })),
}));

// --- config/awsConfig.js ---
jest.unstable_mockModule('../../config/awsConfig.js', () => ({
  awsConfig: {
    opensearchServerless: { endpoint: 'http://localhost:9200' },
  },
}));

// --- datasources/openSearch.js ---
// tokenizeText is real (generateSearchTerms in indexDMPService.js depends on
// its real tokenizing behavior — that's exercised directly by the
// generateSearchTerms describe block below), OpenSearch itself is fully
// mocked since indexDMPService.js only ever receives an OpenSearch instance
// via context.dataSources, never constructs one directly.
const actualOpenSearch = await import('../../datasources/openSearch.js');
jest.unstable_mockModule('../../datasources/openSearch.js', () => ({
  __esModule: true,
  tokenizeText: actualOpenSearch.tokenizeText,
  FILTERED_AGGREGATION_BUCKETS: actualOpenSearch.FILTERED_AGGREGATION_BUCKETS,
  OpenSearch: jest.fn(),
}));

import type { MyContext } from '../../context.js';


type PlanMemberInstance = InstanceType<typeof PlanMember>;
function asPlanMemberList(value: any[]): PlanMemberInstance[] {
  return value as PlanMemberInstance[];
}

type PlanFundingInstance = InstanceType<typeof PlanFunding>;
function asPlanFundingList(value: any[]): PlanFundingInstance[] {
  return value as PlanFundingInstance[];
}

type AlternateIdentifierInstance = InstanceType<typeof AlternateIdentifier>;
function asAlternateIdentifierList(value: any[]): AlternateIdentifierInstance[] {
  return value as AlternateIdentifierInstance[];
}

type AcceptedWorkInstance = InstanceType<typeof AcceptedWork>;
function asAcceptedWorkList(value: any[]): AcceptedWorkInstance[] {
  return value as AcceptedWorkInstance[];
}

type AnswerInstance = InstanceType<typeof Answer>;
function asAnswerList(value: any[]): AnswerInstance[] {
  return value as AnswerInstance[];
}
// ---------------------------------------------------------------------------
// Everything below is dynamic, registered after every mock above.
// ---------------------------------------------------------------------------
const {
  buildPlanIndexAggregations,
  generateSearchTerms,
  INDEX_NAME,
  getIndexItem,
  PlanIndexAggregationDefinition,
  searchIndex,
  updateIndexItem,
  removeIndexItem,
} = await import('../indexDMPService.js');
const { Plan, PlanVisibility } = await import('../../models/Plan.js');
const { Project } = await import('../../models/Project.js');
const { Answer } = await import('../../models/Answer.js');
const { ProjectMember, PlanMember } = await import('../../models/Member.js');
const { PlanFunding, ProjectFunding, ProjectFundingStatus } = await import('../../models/Funding.js');
const { Affiliation } = await import('../../models/Affiliation.js');
const { ResearchDomain } = await import('../../models/ResearchDomain.js');
const { AlternateIdentifier } = await import('../../models/AlternateIdentifier.js');
const { AcceptedWork } = await import('../../models/RelatedWork.js');

const TEST_DMP_ID_BASE = 'http://dmsp.com/';
const TEST_ROR_BASE = 'http://ror.example.com/';
const TEST_ORCID_BASE = 'http://sandbox.orcid.org/';

const buildPlan = (overrides: Partial<Record<string, unknown>> = {}) =>
  new Plan({
    id: casual.integer(1, 9999),
    projectId: casual.integer(1, 9999),
    dmpId: `${TEST_DMP_ID_BASE}11.22222/${casual.word}`,
    title: casual.title,
    visibility: PlanVisibility.PUBLIC,
    featured: false,
    created: '2025-01-01T00:00:00.000Z',
    modified: '2025-01-02T00:00:00.000Z',
    registered: null,
    ...overrides,
  });

const buildProject = (overrides: Partial<Record<string, unknown>> = {}) =>
  new Project({
    id: casual.integer(1, 9999),
    title: casual.title,
    abstractText: casual.sentences(2),
    startDate: '2025-01-01',
    endDate: '2026-12-31',
    isTestProject: false,
    created: '2025-01-01T00:00:00.000Z',
    modified: '2025-01-03T00:00:00.000Z',
    ...overrides,
  });

const buildProjectMember = (
  id = casual.integer(1, 9999),
  overrides: Partial<Record<string, unknown>> = {}
) =>
  new ProjectMember({
    id,
    projectId: casual.integer(1, 9999),
    givenName: casual.first_name,
    surName: casual.last_name,
    orcid: `${TEST_ORCID_BASE}${casual.integer(1000, 9999)}-${casual.integer(1000, 9999)}-${casual.integer(1000, 9999)}`,
    affiliationId: `${TEST_ROR_BASE}${casual.word}`,
    isPrimaryContact: false,
    ...overrides,
  });

const buildPlanMember = (projectMemberId: number) =>
  new PlanMember({
    id: casual.integer(1, 9999),
    planId: casual.integer(1, 9999),
    projectMemberId,
    isPrimaryContact: false,
    memberRoleIds: [],
  });

const buildProjectFunding = (
  id = casual.integer(1, 9999),
  affiliationId: string,
  overrides: Partial<Record<string, unknown>> = {}
) =>
  new ProjectFunding({
    id,
    projectId: casual.integer(1, 9999),
    affiliationId,
    status: ProjectFundingStatus.PLANNED,
    grantId: `award-${casual.word}`,
    funderOpportunityNumber: `RFA-${casual.integer(10, 99)}`,
    funderProjectNumber: `R01${casual.word.toUpperCase()}`,
    ...overrides,
  });

const buildPlanFunding = (projectFundingId: number) =>
  new PlanFunding({
    id: casual.integer(1, 9999),
    planId: casual.integer(1, 9999),
    projectFundingId,
  });

const buildAffiliation = (uri: string, overrides: Partial<Record<string, unknown>> = {}) =>
  new Affiliation({
    id: casual.integer(1, 9999),
    uri,
    name: casual.company_name,
    displayName: casual.company_name,
    displayAbbreviation: casual.word.toUpperCase().slice(0, 5),
    acronyms: ['ACR'],
    aliases: ['Alias One'],
    active: true,
    funder: false,
    types: ['OTHER'],
    ...overrides,
  });

const buildResearchOutputAnswerJson = (): string => JSON.stringify({
  commonStandardId: 'researchOutputTable',
  answer: [{
    commonStandardId: 'researchOutputTableRow',
    columns: [
      { commonStandardId: 'title', answer: 'My Dataset' },
      { commonStandardId: 'type', answer: 'dataset' },
      { commonStandardId: 'description', answer: 'A great dataset' },
      {
        commonStandardId: 'host',
        answer: [{ repositoryId: 're3data.r3d100000001', repositoryName: 'GenBank' }],
      },
      { commonStandardId: 'license_ref', answer: [{ licenseId: 'https://creativecommons.org/licenses/by/4.0/', licenseName: 'CC BY 4.0' }] },
      { commonStandardId: 'metadata', answer: [{ metadataStandardId: 'https://example.org/standard', metadataStandardName: 'Example Standard' }] },
      { commonStandardId: 'data_flags', answer: ['personalDataYes', 'sensitiveDataNo'] },
    ],
  }],
});

let mockOpenSearch: {
  getIndexItem: ReturnType<typeof jest.fn>;
  search: ReturnType<typeof jest.fn>;
  updateIndexItem: ReturnType<typeof jest.fn>;
  removeIndexItem: ReturnType<typeof jest.fn>;
};
let context: MyContext;

beforeEach(() => {
  jest.resetAllMocks();

  mockOpenSearch = {
    getIndexItem: jest.fn<(...args: any[]) => any>(),
    search: jest.fn<(...args: any[]) => any>(),
    updateIndexItem: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue(undefined),
    removeIndexItem: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue(undefined),
  };

  context = {
    dataSources: {
      openSearchServerlessDataSource: mockOpenSearch,
    },
    logger: {
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    },
    token: null,
    requestId: 'test-request-id',
  } as unknown as MyContext;

  jest.spyOn(AlternateIdentifier, 'findByPlanIds').mockResolvedValue([]);
  jest.spyOn(AcceptedWork, 'findByPlanIds').mockResolvedValue([]);
  jest.spyOn(Answer, 'findByPlanIds').mockResolvedValue([]);
  jest.spyOn(ProjectMember, 'findByProjectIds').mockResolvedValue([]);
  jest.spyOn(ProjectFunding, 'findByProjectIds').mockResolvedValue([]);
  jest.spyOn(PlanMember, 'findByPlanIds').mockResolvedValue([]);
  jest.spyOn(PlanFunding, 'findByPlanIds').mockResolvedValue([]);
  jest.spyOn(Affiliation, 'findByURI').mockResolvedValue(null);
  jest.spyOn(Affiliation, 'findByURIs').mockResolvedValue([]);
  jest.spyOn(ResearchDomain, 'findByURIs').mockResolvedValue([]);
  jest.spyOn(Project, 'findById').mockResolvedValue(null);
});

describe('generateSearchTerms', () => {
  it('returns an empty array when title and description are undefined', () => {
    expect(generateSearchTerms(undefined, undefined)).toEqual([]);
  });

  it('returns tokens from both title and description and removes stop words', () => {
    const result = generateSearchTerms('the impact of climate on the ocean', 'ocean temperatures');
    expect(result).toContain('impact');
    expect(result).toContain('climate');
    expect(result).toContain('ocean');
    expect(result).toContain('temperatures');
    expect(result).not.toContain('the');
    expect(result).not.toContain('of');
  });

  it('generates adjacent bigrams from multi-word titles', () => {
    const result = generateSearchTerms('climate change research');
    expect(result).toContain('climate change');
    expect(result).toContain('change research');
  });

  it('deduplicates repeated search terms', () => {
    const result = generateSearchTerms('ocean research', 'ocean data');
    expect(result.filter((term) => term === 'ocean').length).toBe(1);
  });

  it('ignores short tokens', () => {
    const result = generateSearchTerms('a big study');
    expect(result).not.toContain('a');
    expect(result).toContain('big');
    expect(result).toContain('study');
  });
});

describe('getIndexItem', () => {
  it('returns the index record for a known dmp id', async () => {
    const plan = buildPlan({ dmpId: `${TEST_DMP_ID_BASE}11.22222/demo` });
    const response = { dmp_id: '11.22222/demo', title: 'Demo DMP' };
    mockOpenSearch.getIndexItem.mockResolvedValue(response);

    await expect(getIndexItem('ref', context, plan.dmpId)).resolves.toEqual(response);
    expect(mockOpenSearch.getIndexItem).toHaveBeenCalledWith(INDEX_NAME, '11.22222/demo');
  });

  it('throws when the index item cannot be found', async () => {
    mockOpenSearch.getIndexItem.mockResolvedValue(undefined);

    await expect(getIndexItem('ref', context, 'https://dmsp.com/11.22222/demo')).rejects.toThrow(
      'Failed to fetch index item for DMP ID: https://dmsp.com/11.22222/demo'
    );
  });
});

describe('buildPlanIndexAggregations', () => {
  it('uses the plain aggregations when there are no facet filters', () => {
    expect(buildPlanIndexAggregations()).toEqual(PlanIndexAggregationDefinition);
  });

  it("keeps a facet's plain aggregation when its own filter is the only one", () => {
    const funderFilter = { terms: { funder_ids: ['funder-1'] } };
    const aggregations = buildPlanIndexAggregations({ funder_ids: funderFilter });

    expect(aggregations.funder_ids).toEqual(PlanIndexAggregationDefinition.funder_ids);
    expect(aggregations.language).toEqual({
      filter: { bool: { filter: [funderFilter] } },
      aggs: { facet: PlanIndexAggregationDefinition.language },
    });
  });
});

describe('searchIndex', () => {
  it('returns the items from the response when matches exist', async () => {
    const items = [
      {
        _id: '11.22222/demo',
        fields: {
          dmpId: '11.22222/demo',
          institutions_display: [{ id: 7654, name: 'Demo institution' }]
        }
      },
      {
        _id: '11.22222/other',
        fields: {
          dmpId: '11.22222/other',
          institutions_display: [{ id: 1234, name: 'Other institution' }]
        }
      },
    ];
    const documents = items.map(({ fields }) => fields);
    mockOpenSearch.search.mockResolvedValue({ total: 2, items, aggregations: {} });

    await expect(searchIndex('ref', context, { match_all: {} }, [], 25)).resolves.toEqual({
      items: documents,
      totalCount: 2,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    });
    expect(mockOpenSearch.search).toHaveBeenCalledWith(INDEX_NAME, {
      size: 25,
      from: 0,
      query: { match_all: {} },
      sort: [],
      aggregations: expect.any(Object),
    });
  });

  it('returns an empty array when there are no hits', async () => {
    mockOpenSearch.search.mockResolvedValue({ total: 0, items: [], aggregations: {} });

    await expect(searchIndex('ref', context, { match_all: {} })).resolves.toEqual({
      items: [],
      totalCount: 0,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    });
  });

  it('passes an offset to OpenSearch and preserves the total count', async () => {
    const items = [{ _id: '11.22222/second-page', fields: { dmpId: '11.22222/second-page' } }];
    mockOpenSearch.search.mockResolvedValue({ total: 21, items, aggregations: {} });
    await expect(searchIndex('ref', context, { match_all: {} }, [{ created: 'desc' }], 20, 20))
      .resolves.toMatchObject({ items: [items[0].fields], totalCount: 21 });
    expect(mockOpenSearch.search).toHaveBeenCalledWith(INDEX_NAME, {
      size: 20, from: 20, query: { match_all: {} }, sort: [{ created: 'desc' }],
      aggregations: expect.any(Object),
    });
  });

  it('maps aggregation buckets to named facets', async () => {
    const domain = new (await import('../../models/ResearchDomain.js')).ResearchDomain({
      uri: 'https://example.org/research-domain/1',
      name: 'Climate',
    });
    // jest.spyOn(Affiliation, 'findByURIs').mockResolvedValue([affiliation]);
    jest.spyOn(ResearchDomain, 'findByURIs').mockResolvedValue([domain]);
    mockOpenSearch.search.mockResolvedValue({
      total: 1,
      items: [{
        _id: 'dmp-1',
        fields: {
          dmpId: 'dmp-1',
          institutions_display: [{ id: 'institution-1', name: 'Demo institution' }]
        }
      }],
      aggregations: {
        affiliationIds: [{ key: 'institution-1', docCount: 1 }],
        funderIds: [],
        language: [{ key: 'en-US', docCount: 1 }],
        researchDomainId: [{ key: domain.uri, docCount: 1 }],
      },
    });

    await expect(searchIndex('ref', context, { match_all: {} })).resolves.toMatchObject({
      totalCount: 1,
      facets: {
        affiliationIds: [{ id: 'institution-1', name: 'Demo institution', count: 1 }],
        languages: [{ id: 'en-US', name: 'English (US)', count: 1 }],
        subjects: [{ id: domain.uri, name: 'Climate', count: 1 }],
      },
    });
  });

  it('narrows the results with the facet filters, but counts each facet without its own filter', async () => {
    mockOpenSearch.search.mockResolvedValue({ total: 0, items: [], aggregations: {} });
    const funderFilter = { terms: { funder_ids: ['funder-1'] } };
    const languageFilter = { terms: { language: ['eng'] } };

    await searchIndex('ref', context, { match_all: {} }, [], 20, 0, {
      funder_ids: funderFilter,
      language: languageFilter,
    });

    const body = mockOpenSearch.search.mock.calls[0][1] as any;
    expect(body.query).toEqual({ match_all: {} });
    expect(body.post_filter).toEqual({ bool: { filter: [funderFilter, languageFilter] } });
    // The funder facet ignores the funder filter, so the other funders stay available
    expect(body.aggregations.funder_ids).toEqual({
      filter: { bool: { filter: [languageFilter] } },
      aggs: { facet: PlanIndexAggregationDefinition.funder_ids },
    });
    expect(body.aggregations.language).toEqual({
      filter: { bool: { filter: [funderFilter] } },
      aggs: { facet: PlanIndexAggregationDefinition.language },
    });
    expect(body.aggregations.affiliation_ids).toEqual({
      filter: { bool: { filter: [funderFilter, languageFilter] } },
      aggs: { facet: PlanIndexAggregationDefinition.affiliation_ids },
    });
  });

  it('sends no post_filter when there are no facet filters', async () => {
    mockOpenSearch.search.mockResolvedValue({ total: 0, items: [], aggregations: {} });
    await searchIndex('ref', context, { match_all: {} });

    const body = mockOpenSearch.search.mock.calls[0][1] as any;
    expect(body).not.toHaveProperty('post_filter');
    expect(body.aggregations).toEqual(PlanIndexAggregationDefinition);
  });

  it('looks up the names of facet affiliations and funders that are not in the results', async () => {
    const rorBase = TEST_ROR_BASE;
    const findByURIs = jest.spyOn(Affiliation, 'findByURIs').mockResolvedValue([
      buildAffiliation(`${rorBase}funder2`, { displayName: 'Second Funder (second.org)' }),
      buildAffiliation('https://example.org/affiliations/7', { displayName: 'Custom Institution' }),
    ]);
    mockOpenSearch.search.mockResolvedValue({
      total: 1,
      items: [{
        _id: 'dmp-1',
        fields: { dmpId: 'dmp-1', funding_display: [{ id: 'funder1', name: 'First Funder' }] },
      }],
      aggregations: {
        affiliationIds: [{ key: 'https://example.org/affiliations/7', docCount: 2 }],
        funderIds: [{ key: 'funder1', docCount: 1 }, { key: 'funder2', docCount: 4 }],
      },
    });

    await expect(searchIndex('ref', context, { match_all: {} })).resolves.toMatchObject({
      facets: {
        affiliationIds: [{ id: 'https://example.org/affiliations/7', name: 'Custom Institution', count: 2 }],
        funderIds: [
          { id: 'funder1', name: 'First Funder', count: 1 },
          { id: 'funder2', name: 'Second Funder (second.org)', count: 4 },
        ],
      },
    });
    // Only the ids that the results didn't already name are looked up
    expect(findByURIs).toHaveBeenCalledWith('ref', context, [
      'https://example.org/affiliations/7',
      `${rorBase}funder2`,
    ]);
  });

  it('does not look up affiliations when every facet value is already named', async () => {
    const findByURIs = jest.spyOn(Affiliation, 'findByURIs');
    mockOpenSearch.search.mockResolvedValue({
      total: 1,
      items: [{ _id: 'dmp-1', fields: { funding_display: [{ id: 'funder1', name: 'First Funder' }] } }],
      aggregations: { funderIds: [{ key: 'funder1', docCount: 1 }] },
    });

    await searchIndex('ref', context, { match_all: {} });
    expect(findByURIs).not.toHaveBeenCalled();
  });

  it('throws when search returns no response', async () => {
    mockOpenSearch.search.mockResolvedValue(undefined);

    await expect(searchIndex('ref', context, { match_all: {} })).rejects.toThrow(
      'Failed to search index for query: {"match_all":{}}'
    );
  });
});

describe('updateIndexItem', () => {
  const ref = 'test.updateIndexItem';

  it('builds and persists the plan document when all related objects exist', async () => {
    const project = buildProject({
      id: 100,
      title: 'My project',
      abstractText: 'A wonderful abstract',
      startDate: '2025-01-15',
      endDate: '2026-06-30',
      isTestProject: true,
    });
    const plan = buildPlan({
      id: 200,
      projectId: project.id,
      dmpId: `${TEST_DMP_ID_BASE}11.22222/demo-plan`,
      affiliationId: `${TEST_ROR_BASE}plan-owner123`,
      title: 'My DMP',
      visibility: PlanVisibility.PUBLIC,
      featured: true,
      registered: '2025-03-20T10:00:00.000Z',
    });

    const memberId = 300;
    const member = buildProjectMember(memberId, {
      projectId: project.id,
      givenName: 'Jane',
      surName: 'Smith',
      isPrimaryContact: true,
      orcid: `${TEST_ORCID_BASE}0000-0001-2345-6789`,
      affiliationId: `${TEST_ROR_BASE}abcd1234`,
    });
    const unrelatedMember = buildProjectMember(301, {
      projectId: project.id,
      givenName: 'Unrelated',
      surName: 'Collaborator',
      affiliationId: `${TEST_ROR_BASE}unrelated999`,
    });
    const memberWithoutAffiliationRecord = buildProjectMember(302, {
      projectId: project.id,
      givenName: 'Unmapped',
      surName: 'Member',
      affiliationId: `${TEST_ROR_BASE}unmapped999`,
    });
    const planMember = buildPlanMember(memberId);
    const planMemberId = planMember.id;
    const memberAffiliation = buildAffiliation(`${TEST_ROR_BASE}abcd1234`, {
      name: 'State University',
      displayName: 'State University',
    });
    const unrelatedAffiliation = buildAffiliation(`${TEST_ROR_BASE}unrelated999`, {
      name: 'Unrelated University',
      displayName: 'Unrelated University',
    });
    const planAffiliation = buildAffiliation(`${TEST_ROR_BASE}plan-owner123`, {
      name: 'Plan Owner University',
      displayName: 'Plan Owner University',
    });

    const fundingId = 400;
    const funderUri = `${TEST_ROR_BASE}funder5678`;
    const funding = buildProjectFunding(fundingId, funderUri, {
      projectId: project.id,
      funderOpportunityNumber: 'RFA-22-801',
      funderProjectNumber: 'R01ABC123',
      status: ProjectFundingStatus.PLANNED,
    });
    const planFunding = buildPlanFunding(fundingId);
    const funderAffiliation = buildAffiliation(funderUri, {
      name: 'National Science Foundation',
      displayName: 'National Science Foundation',
      funder: true,
    });

    jest.spyOn(ProjectMember, 'findByProjectIds').mockResolvedValue([member, unrelatedMember, memberWithoutAffiliationRecord]);
    jest.spyOn(PlanMember, 'findByPlanIds').mockResolvedValue(asPlanMemberList([{ ...planMember, id: planMemberId, projectMemberId: memberId, isPrimaryContact: true }]));
    jest.spyOn(ProjectFunding, 'findByProjectIds').mockResolvedValue([funding]);
    jest.spyOn(PlanFunding, 'findByPlanIds').mockResolvedValue(asPlanFundingList([{ ...planFunding, projectFundingId: fundingId }]));
    jest.spyOn(Affiliation, 'findByURIs').mockImplementation(async (_ref: string, _context: MyContext, uris: string[]) => {
      return uris.map((uri) => {
        if (uri === `${TEST_ROR_BASE}abcd1234`) return memberAffiliation;
        if (uri === `${TEST_ROR_BASE}unrelated999`) return unrelatedAffiliation;
        if (uri === `${TEST_ROR_BASE}plan-owner123`) return planAffiliation;
        if (uri === funderUri) return funderAffiliation;
        return null;
      });
    });
    jest.spyOn(AlternateIdentifier, 'findByPlanIds').mockResolvedValue(asAlternateIdentifierList([{ planId: plan.id, alternateIdentifier: '10.1234/demo' }]));
    jest.spyOn(AcceptedWork, 'findByPlanIds').mockResolvedValue(asAcceptedWorkList([{ planId: plan.id, doi: '10.9999/related' }]));
    jest.spyOn(Answer, 'findByPlanIds').mockResolvedValue(asAnswerList([{ json: buildResearchOutputAnswerJson() }]));

    await updateIndexItem(ref, context, plan, project);

    const doc = mockOpenSearch.updateIndexItem.mock.calls[0][3];
    expect(doc.dmp_id).toBe('11.22222/demo-plan');
    expect(doc.title).toBe('My DMP');
    expect(doc.project_title).toBe('My project');
    expect(doc.abstract).toBe('A wonderful abstract');
    expect(doc.project_start).toBe(new Date('2025-01-15').toISOString());
    expect(doc.project_end).toBe(new Date('2026-06-30').toISOString());
    expect(doc.visibility).toBe(PlanVisibility.PUBLIC);
    expect(doc.is_test).toBe(true);
    expect(doc.featured).toBe(true);
    expect(doc.alternate_identifier_ids).toContain('10.1234/demo');
    expect(doc.related_identifier_ids).toContain('10.9999/related');
    expect(doc.contributor_ids).toContain('0000-0001-2345-6789');
    expect(doc.contributors_search).toEqual(expect.arrayContaining(['jane smith', 'smith, jane']));
    expect(doc.institution_ids).toEqual(['abcd1234', 'unrelated999', 'unmapped999', 'plan-owner123']);
    expect(doc.institutions_display.map((institution) => institution.name)).toEqual([
      'State University', 'Unrelated University', 'Plan Owner University',
    ]);
    expect(doc.contributors_display.map((contributor) => contributor.full_name)).toEqual(['Jane Smith']);
    expect(doc.funding_display.map((funder) => funder.name)).toEqual(['National Science Foundation']);
    expect(doc.datasets_display.map((dataset) => dataset.title)).toEqual(['My Dataset']);
    expect(doc.institutions_facets).toContain('State University');
    expect(doc.funder_ids).toContain('funder5678');
    expect(doc.funding_facets).toContain('National Science Foundation');
    expect(doc.repository_ids).toContain('re3data.r3d100000001');
    expect(doc.repositories_facets).toContain('GenBank');
    expect(doc.contact_ids).toEqual(['0000-0001-2345-6789']);
    expect(doc.dataset_ids).toEqual([]);
    expect(doc.output_formats).toEqual([]);
    expect(doc.metadata_standard_ids).toEqual(['https://example.org/standard']);
    expect(doc.license_refs).toEqual(['https://creativecommons.org/licenses/by/4.0/']);
    expect(doc.host_ids).toEqual(['re3data.r3d100000001']);
    expect(doc.host_names).toEqual(['GenBank']);
    expect(doc.personal_data).toEqual(['yes']);
    expect(doc.sensitive_data).toEqual(['no']);
    expect(doc.ethical_issues_exist).toBe('yes');
  });

  it('fetches the project automatically when one is not provided', async () => {
    const project = buildProject({ id: 123, title: 'Auto Project' });
    const plan = buildPlan({ projectId: project.id, dmpId: `${TEST_DMP_ID_BASE}11.22222/auto` });

    jest.spyOn(Project, 'findById').mockResolvedValue(project);
    jest.spyOn(Answer, 'findByPlanIds').mockResolvedValue([]);

    await updateIndexItem(ref, context, plan);

    expect(Project.findById).toHaveBeenCalledWith(ref, context, plan.projectId);
    expect(mockOpenSearch.updateIndexItem).toHaveBeenCalledTimes(1);
  });

  it('defaults visibility to private when the plan visibility is empty', async () => {
    const project = buildProject({ id: 99 });
    const plan = buildPlan({ projectId: project.id });
    (plan as unknown as Record<string, unknown>).visibility = undefined;

    await updateIndexItem(ref, context, plan, project);

    const doc = mockOpenSearch.updateIndexItem.mock.calls[0][3];
    expect(doc.visibility).toBe(PlanVisibility.PRIVATE.toLowerCase());
  });

  it('handles blank associations without error and keeps arrays empty', async () => {
    const project = buildProject({ id: 88 });
    const plan = buildPlan({ projectId: project.id });

    await updateIndexItem(ref, context, plan, project);

    const doc = mockOpenSearch.updateIndexItem.mock.calls[0][3];
    expect(doc.alternate_identifier_ids).toEqual([]);
    expect(doc.related_identifier_ids).toEqual([]);
    expect(doc.contributor_ids).toEqual([]);
    expect(doc.funder_ids).toEqual([]);
    expect(doc.repository_ids).toEqual([]);
    expect(doc.contact_ids).toEqual([]);
    expect(doc.dataset_ids).toEqual([]);
    expect(doc.output_formats).toEqual([]);
    expect(doc.ethical_issues_exist).toBe('unknown');
  });
});

describe('removeIndexItem', () => {
  it('removes the indexed DMP using the stripped dmp id', async () => {
    const plan = buildPlan({ dmpId: `${TEST_DMP_ID_BASE}11.22222/demo-remove` });

    await removeIndexItem('ref', context, plan);

    expect(mockOpenSearch.removeIndexItem).toHaveBeenCalledWith(INDEX_NAME, '11.22222/demo-remove');
  });
});
