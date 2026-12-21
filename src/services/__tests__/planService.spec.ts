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

const actualOpenSearch = await import('../../datasources/openSearch.js');
jest.unstable_mockModule('../../datasources/openSearch.js', () => ({
  ...actualOpenSearch,
  OpenSearch: jest.fn(),
}));

import type { MyContext } from '../../context.js';
import type { GuidanceSource } from '../guidanceService.js';
const { logger } = await import("../../logger.js");
import {
  createDefaultAnswersForPlan,
  defaultAnswerForQuestion,
  canCurrentUserEditPlanAnswers,
  getPlanSectionsAndQuestions
} from "../planService.js";
import { buildMockContextWithToken } from "../../__mocks__/context.js";
import {
  ProjectCollaborator,
  ProjectCollaboratorAccessLevel
} from "../../models/Collaborator.js";

type PlanMemberInstance = InstanceType<typeof PlanMember>;
function asPlanMemberList(value: any[]): PlanMemberInstance[] {
  return value as PlanMemberInstance[];
}

type ProjectFundingInstance = InstanceType<typeof ProjectFunding>;
function asProjectFundingList(value: any[]): ProjectFundingInstance[] {
  return value as ProjectFundingInstance[];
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
  generateSearchTerms,
  INDEX_NAME,
  getIndexItem,
  searchIndex,
  updateIndexItem,
  removeIndexItem,
} = await import('../indexDMPService.js');
const { Plan, PlanSectionProgress, PlanVisibility } = await import('../../models/Plan.js');
const { Project } = await import('../../models/Project.js');
const { Answer } = await import('../../models/Answer.js');
const { VersionedQuestion } = await import('../../models/VersionedQuestion.js');
const { ProjectMember, PlanMember } = await import('../../models/Member.js');
const { PlanFunding, ProjectFunding, ProjectFundingStatus } = await import('../../models/Funding.js');
const { Affiliation } = await import('../../models/Affiliation.js');
const { AlternateIdentifier } = await import('../../models/AlternateIdentifier.js');
const { AcceptedWork } = await import('../../models/RelatedWork.js');
const { VersionedSection } = await import('../../models/VersionedSection.js');
const { VersionedCustomSection } = await import('../../models/VersionedCustomSection.js');
const { VersionedCustomQuestion } = await import('../../models/VersionedCustomQuestion.js');
const { VersionedTemplate } = await import('../../models/VersionedTemplate.js');
const { VersionedTemplateCustomization } = await import('../../models/VersionedTemplateCustomization.js');
const { Tag } = await import('../../models/Tag.js');
const { PlanGuidance } = await import('../../models/Guidance.js');
const { VersionedQuestionConditionGroup } = await import('../../models/VersionedQuestionConditionGroups.js');
const { VersionedSectionCustomization } = await import('../../models/VersionedSectionCustomization.js');
const { VersionedQuestionCustomization } = await import('../../models/VersionedQuestionCustomization.js');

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

  jest.spyOn(AlternateIdentifier, 'findByPlanId').mockResolvedValue([]);
  jest.spyOn(AcceptedWork, 'findByPlanId').mockResolvedValue([]);
  jest.spyOn(Answer, 'findByPlanId').mockResolvedValue([]);
  jest.spyOn(ProjectMember, 'findByProjectId').mockResolvedValue([]);
  jest.spyOn(ProjectFunding, 'findByProjectId').mockResolvedValue([]);
  jest.spyOn(PlanMember, 'findByPlanId').mockResolvedValue([]);
  jest.spyOn(PlanFunding, 'findByPlanId').mockResolvedValue([]);
  jest.spyOn(Affiliation, 'findByURI').mockResolvedValue(null);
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
    expect(mockOpenSearch.getIndexItem).toHaveBeenCalledWith(INDEX_NAME, `${TEST_DMP_ID_BASE}11.22222/demo`);
  });

  it('throws when the index item cannot be found', async () => {
    mockOpenSearch.getIndexItem.mockResolvedValue(undefined);

    await expect(getIndexItem('ref', context, 'https://dmsp.com/11.22222/demo')).rejects.toThrow(
      'Failed to fetch index item for DMP ID: https://dmsp.com/11.22222/demo'
    );
  });
});

describe('searchIndex', () => {
  it('returns the items from the response when matches exist', async () => {
    const items = [
      { _id: '11.22222/demo', fields: { dmpId: '11.22222/demo' } },
      { _id: '11.22222/other', fields: { dmpId: '11.22222/other' } },
    ];
    const documents = items.map(({ fields }) => fields);
    mockOpenSearch.search.mockResolvedValue({ total: 2, items, aggregations: {} });

    await expect(searchIndex('ref', context, { match_all: {} }, [], 25)).resolves.toMatchObject({
      items: documents,
      totalCount: items.length,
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

    await expect(searchIndex('ref', context, { match_all: {} })).resolves.toMatchObject({
      items: [],
      totalCount: 0,
      facets: { affiliationIds: [], funderIds: [], languages: [], subjects: [] },
    });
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
      orcid: `${TEST_ORCID_BASE}0000-0001-2345-6789`,
      affiliationId: `${TEST_ROR_BASE}abcd1234`,
    });
    const planMember = buildPlanMember(memberId);
    const planMemberId = planMember.id;
    const memberAffiliation = buildAffiliation(`${TEST_ROR_BASE}abcd1234`, {
      name: 'State University',
      displayName: 'State University',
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

    jest.spyOn(ProjectMember, 'findByProjectIds').mockResolvedValue([member]);
    jest.spyOn(PlanMember, 'findByPlanIds').mockResolvedValue(asPlanMemberList([{ ...planMember, id: planMemberId, projectMemberId: memberId }]));
    jest.spyOn(ProjectFunding, 'findByProjectIds').mockResolvedValue(asProjectFundingList([funding]));
    jest.spyOn(PlanFunding, 'findByPlanIds').mockResolvedValue(asPlanFundingList([{ ...planFunding, projectFundingId: fundingId }]));
    jest.spyOn(Affiliation, 'findByURIs').mockImplementation(async (_ref: string, _context: MyContext, uris: string[]) => {
      return uris.map((uri) => {
        if (uri === `${TEST_ROR_BASE}abcd1234`) return memberAffiliation;
        if (uri === funderUri) return funderAffiliation;
        return null;
      });
    });
    jest.spyOn(AlternateIdentifier, 'findByPlanIds').mockResolvedValue(asAlternateIdentifierList([{ planId: plan.id, alternateIdentifier: '10.1234/demo' }]));
    jest.spyOn(AcceptedWork, 'findByPlanIds').mockResolvedValue(asAcceptedWorkList([{ planId: plan.id, doi: '10.9999/related' }]));
    jest.spyOn(Answer, 'findByPlanIds').mockResolvedValue(asAnswerList([{ json: buildResearchOutputAnswerJson() }]));

    await updateIndexItem(ref, context, plan, project);

    const doc = mockOpenSearch.updateIndexItem.mock.calls[0][3];
    expect(doc.dmp_id).toBe(`${TEST_DMP_ID_BASE}11.22222/demo-plan`);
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
    expect(doc.contributor_ids).toContain(`${TEST_ORCID_BASE}0000-0001-2345-6789`);
    expect(doc.contributors_search).toEqual(expect.arrayContaining(['jane smith', 'smith, jane']));
    expect(doc.institution_ids).toContain(`${TEST_ROR_BASE}abcd1234`);
    expect(doc.institutions_facets).toContain('State University');
    expect(doc.funder_ids).toContain(`${TEST_ROR_BASE}funder5678`);
    expect(doc.funding_facets).toContain('National Science Foundation');
    expect(doc.repository_ids).toContain('re3data.r3d100000001');
    expect(doc.repositories_facets).toContain('GenBank');
  });

  it('fetches the project automatically when one is not provided', async () => {
    const project = buildProject({ id: 123, title: 'Auto Project' });
    const plan = buildPlan({ projectId: project.id, dmpId: `${TEST_DMP_ID_BASE}11.22222/auto` });

    jest.spyOn(Project, 'findById').mockResolvedValue(project);
    jest.spyOn(Answer, 'findByPlanId').mockResolvedValue([]);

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
  });
});

describe('removeIndexItem', () => {
  it('removes the indexed DMP using the stripped dmp id', async () => {
    const plan = buildPlan({ dmpId: `${TEST_DMP_ID_BASE}11.22222/demo-remove` });

    await removeIndexItem('ref', context, plan);

    expect(mockOpenSearch.removeIndexItem).toHaveBeenCalledWith(INDEX_NAME, `${TEST_DMP_ID_BASE}11.22222/demo-remove`);
  });
});

describe('canCurrentUserEditPlanAnswers', () => {
  let mockFindByUserIdAndProjectId: ReturnType<typeof jest.spyOn>;
  let plan: InstanceType<typeof Plan>;

  beforeEach(async () => {
    jest.clearAllMocks();

    context = await buildMockContextWithToken(logger);

    plan = new Plan({
      id: casual.integer(1, 999),
      projectId: casual.integer(1, 999),
      dmpId: `${TEST_DMP_ID_BASE}${casual.integer(1000, 9999)}/${casual.word}`,
      title: casual.title,
      visibility: PlanVisibility.PRIVATE,
    });

    mockFindByUserIdAndProjectId = jest.spyOn(ProjectCollaborator, 'findByUserIdAndProjectId');
  });

  afterEach(() => {
    mockFindByUserIdAndProjectId.mockRestore();
  });

  it.each([
    ProjectCollaboratorAccessLevel.EDIT,
    ProjectCollaboratorAccessLevel.OWN,
    ProjectCollaboratorAccessLevel.PRIMARY,
  ])('returns true if caller has %s access level', async (accessLevel) => {
    mockFindByUserIdAndProjectId.mockResolvedValueOnce({ accessLevel });

    const result = await canCurrentUserEditPlanAnswers('test', context, plan);

    expect(result).toBe(true);
    expect(mockFindByUserIdAndProjectId).toHaveBeenCalledWith('test', context, context.token.id, plan.projectId);
  });

  it('returns false if caller has COMMENT access level', async () => {
    mockFindByUserIdAndProjectId.mockResolvedValueOnce({ accessLevel: ProjectCollaboratorAccessLevel.COMMENT });

    expect(await canCurrentUserEditPlanAnswers('test', context, plan)).toBe(false);
  });

  it('returns false if caller has a collaborator record with no access level', async () => {
    mockFindByUserIdAndProjectId.mockResolvedValueOnce({ accessLevel: null });

    expect(await canCurrentUserEditPlanAnswers('test', context, plan)).toBe(false);
  });

  it('returns false if caller is not a collaborator, even if they are an admin', async () => {
    context.token.role = 'ADMIN';
    mockFindByUserIdAndProjectId.mockResolvedValueOnce(null);

    expect(await canCurrentUserEditPlanAnswers('test', context, plan)).toBe(false);
  });

  it('returns false if caller is not a collaborator, even if they are a super admin', async () => {
    context.token.role = 'SUPERADMIN';
    mockFindByUserIdAndProjectId.mockResolvedValueOnce(null);

    expect(await canCurrentUserEditPlanAnswers('test', context, plan)).toBe(false);
  });

  it('returns false without querying when there is no token', async () => {
    context.token = null;

    expect(await canCurrentUserEditPlanAnswers('test', context, plan)).toBe(false);
    expect(mockFindByUserIdAndProjectId).not.toHaveBeenCalled();
  });

  it('returns false without querying when the plan has no projectId', async () => {
    plan.projectId = null;

    expect(await canCurrentUserEditPlanAnswers('test', context, plan)).toBe(false);
    expect(mockFindByUserIdAndProjectId).not.toHaveBeenCalled();
  });
});

describe('createDefaultAnswersForPlan', () => {
  let mockQuery: ReturnType<typeof jest.spyOn>;
  let mockCreate: ReturnType<typeof jest.spyOn>;

  beforeEach(async () => {
    jest.clearAllMocks();
    context = await buildMockContextWithToken(logger);

    mockQuery = jest.spyOn(VersionedQuestion, 'query');
    mockCreate = jest.spyOn(Answer.prototype, 'create').mockImplementation(async function (this: AnswerInstance) {
      return this;
    });
  });

  afterEach(() => {
    mockQuery.mockRestore();
    mockCreate.mockRestore();
  });

  it('does not query when the plan has no versionedTemplateId', async () => {
    const result = await createDefaultAnswersForPlan('test', context, new Plan({ id: 1 }));

    expect(result).toBe(0);
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it('saves the default options of option questions as their answers', async () => {
    // mysql2 returns the json column already parsed
    mockQuery.mockResolvedValueOnce([
      {
        id: 10,
        versionedSectionId: 5,
        json: { type: 'radioButtons', options: [{ label: 'Yes', value: 'Yes', selected: true }, { label: 'No', value: 'No' }] },
      },
      {
        id: 11,
        versionedSectionId: 5,
        json: { type: 'checkBoxes', options: [{ label: 'A', value: 'A', selected: true }, { label: 'B', value: 'B', selected: true }] },
      },
      { id: 12, versionedSectionId: 5, json: { type: 'selectBox', options: [{ label: 'A', value: 'A' }] } },
      { id: 13, versionedSectionId: 6, json: { type: 'textArea' } },
    ]);

    const result = await createDefaultAnswersForPlan('test', context, new Plan({ id: 1, versionedTemplateId: 7 }));

    expect(result).toBe(2);
    expect(mockQuery).toHaveBeenCalledWith(context, expect.stringContaining('WHERE versionedTemplateId = ?'), ['7'], 'test');
    const saved = mockCreate.mock.contexts.map((answer: AnswerInstance) => ({
      versionedQuestionId: answer.versionedQuestionId,
      json: JSON.parse(answer.json),
    }));
    expect(saved).toEqual([
      { versionedQuestionId: 10, json: { type: 'radioButtons', answer: 'Yes', meta: { schemaVersion: '1.0' } } },
      { versionedQuestionId: 11, json: { type: 'checkBoxes', answer: ['A', 'B'], meta: { schemaVersion: '1.0' } } },
    ]);
  });
});

describe('defaultAnswerForQuestion', () => {
  const options = [
    { label: 'A', value: 'a', selected: true },
    { label: 'B', value: 'b', selected: true },
    { label: 'C', value: 'c', selected: false },
  ];

  it.each(['radioButtons', 'selectBox'])('returns the first selected option for %s', (type) => {
    expect(defaultAnswerForQuestion({ type, options })).toEqual({ type, answer: 'a' });
  });

  it.each(['checkBoxes', 'multiselectBox'])('returns every selected option for %s', (type) => {
    expect(defaultAnswerForQuestion(JSON.stringify({ type, options }))).toEqual({ type, answer: ['a', 'b'] });
  });

  it('returns null for non-option questions, no selected options, or invalid JSON', () => {
    expect(defaultAnswerForQuestion({ type: 'text' })).toBeNull();
    expect(defaultAnswerForQuestion({ type: 'radioButtons', options: [{ value: 'a' }] })).toBeNull();
    expect(defaultAnswerForQuestion('{not json')).toBeNull();
    expect(defaultAnswerForQuestion(null)).toBeNull();
  });
});

describe('getPlanSectionsAndQuestions', () => {
  const sectionId = 10;
  const blankAnswer = { id: 100, versionedSectionId: sectionId, versionedQuestionId: 1, json: '{"type":"textArea","answer":""}' };
  const filledCustomAnswer = { id: 101, versionedSectionId: sectionId, versionedCustomQuestionId: 30, json: '{"type":"textArea","answer":"<p>Hi</p>"}' };
  const blankCustomAnswer = { id: 102, versionedSectionId: sectionId, versionedCustomQuestionId: 31, json: '{"type":"textArea","answer":""}' };

  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);

    jest.spyOn(Affiliation, 'findByURI').mockResolvedValue(buildAffiliation(context.token.affiliationId));
    jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(null);
    jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: 'https://ror.org/owner' }));
    jest.spyOn(Tag, 'findTagIdsForVersionedTemplateId').mockResolvedValue(new Set());
    jest.spyOn(PlanSectionProgress, 'findByPlanId').mockResolvedValue([
      new PlanSectionProgress({ sectionType: 'BASE', versionedSectionId: sectionId, title: 'Data', displayOrder: 1, totalQuestions: 3, answeredQuestions: 1 }),
    ]);
    jest.spyOn(VersionedSection, 'findByIds').mockResolvedValue([new VersionedSection({ id: sectionId, displayOrder: 1 })]);
    jest.spyOn(VersionedCustomSection, 'findByIds').mockResolvedValue([]);
    jest.spyOn(VersionedQuestion, 'findByVersionedSectionIds').mockResolvedValue([
      new VersionedQuestion({ id: 1, versionedSectionId: sectionId, displayOrder: 1, questionText: 'Q1', json: '{"type":"textArea"}', sampleText: '<p>Sample</p>', useSampleTextAsDefault: true }),
      new VersionedQuestion({ id: 2, versionedSectionId: sectionId, displayOrder: 2, questionText: 'Q2', json: '{"type":"textArea"}' }),
    ]);
    jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockImplementation(async (_ref, _context, _customizationId, _ids, type) => (
      type === 'BASE'
        ? [
          new VersionedCustomQuestion({ id: 30, versionedSectionId: sectionId, versionedSectionType: 'BASE', questionText: 'Custom', json: '{"type":"textArea"}', sampleText: '<p>Custom sample</p>', useSampleTextAsDefault: true }),
          new VersionedCustomQuestion({ id: 31, versionedSectionId: sectionId, versionedSectionType: 'BASE', questionText: 'Custom blank', json: '{"type":"textArea"}', sampleText: '<p>Custom sample</p>', useSampleTextAsDefault: true }),
        ]
        : []
    ));
    jest.spyOn(Answer, 'findFilledAnswersByPlanId').mockResolvedValue(asAnswerList([filledCustomAnswer]));
    jest.spyOn(Answer, 'findByPlanId').mockResolvedValue(asAnswerList([blankAnswer, filledCustomAnswer, blankCustomAnswer]));
    jest.spyOn(VersionedQuestionConditionGroup, 'query').mockResolvedValue([]);
    jest.spyOn(PlanGuidance, 'query').mockResolvedValue([]);
  });

  it('returns useSampleTextAsDefault and blank answers, while hasAnswer only counts filled answers', async () => {
    const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7 }));

    expect(sections).toHaveLength(1);
    expect(sections[0].questions.map((q) => ({
      versionedQuestionId: q.versionedQuestionId,
      customQuestionId: q.customQuestionId,
      useSampleTextAsDefault: q.useSampleTextAsDefault,
      hasAnswer: q.hasAnswer,
      answerId: q.answer?.id,
    }))).toEqual([
      { versionedQuestionId: 1, customQuestionId: undefined, useSampleTextAsDefault: true, hasAnswer: false, answerId: 100 },
      { versionedQuestionId: 2, customQuestionId: undefined, useSampleTextAsDefault: false, hasAnswer: false, answerId: undefined },
      { versionedQuestionId: undefined, customQuestionId: 30, useSampleTextAsDefault: true, hasAnswer: true, answerId: 101 },
      { versionedQuestionId: undefined, customQuestionId: 31, useSampleTextAsDefault: true, hasAnswer: false, answerId: 102 },
    ]);
  });

  it("asks only for the custom questions of the plan's own customization", async () => {
    const spy = jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockResolvedValue([]);
    jest.spyOn(VersionedSectionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedQuestionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedCustomSection, 'findByCustomizationId').mockResolvedValue([]);

    await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: 55 }));
    expect(spy).toHaveBeenCalledWith('test', context, 55, [sectionId], 'BASE');
    expect(spy).toHaveBeenCalledWith('test', context, 55, [], 'CUSTOM');

    spy.mockClear();
    await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7 }));
    // A plan made from the template itself has no customization, so it gets no custom questions
    expect(spy).toHaveBeenCalledWith('test', context, undefined, [sectionId], 'BASE');
  });

  it('matches custom sections by customSectionId, not by the versioned custom section id', async () => {
    const customSectionId = 12;
    const versionedCustomizationId = 55;

    jest.spyOn(PlanSectionProgress, 'findByPlanId').mockResolvedValue([
      new PlanSectionProgress({ sectionType: 'CUSTOM', customSectionId, title: 'Custom', displayOrder: 1, totalQuestions: 1, answeredQuestions: 0 }),
    ]);
    jest.spyOn(VersionedSection, 'findByIds').mockResolvedValue([]);
    const findByIdsSpy = jest.spyOn(VersionedCustomSection, 'findByIds');
    // The published copy's primary key (900) differs from the id of the section it was published from (12)
    const findByCustomizationSpy = jest.spyOn(VersionedCustomSection, 'findByCustomizationId').mockResolvedValue([
      new VersionedCustomSection({
        id: 900,
        customSectionId,
        versionedTemplateCustomizationId: versionedCustomizationId,
        name: 'Custom',
        introduction: '<p>Intro</p>',
        requirements: '<p>Reqs</p>',
        guidance: 'Section guidance',
      }),
    ]);
    jest.spyOn(VersionedQuestion, 'findByVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockImplementation(async (_ref, _context, _customizationId, _ids, type) => (
      type === 'CUSTOM'
        ? [new VersionedCustomQuestion({ id: 40, customQuestionId: 4, versionedSectionId: customSectionId, versionedSectionType: 'CUSTOM', questionText: 'Custom Q', json: '{"type":"textArea"}', guidanceText: 'Question guidance' })]
        : []
    ));
    jest.spyOn(Answer, 'findFilledAnswersByPlanId').mockResolvedValue([]);
    jest.spyOn(Answer, 'findByPlanId').mockResolvedValue([]);
    jest.spyOn(VersionedSectionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedQuestionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);

    const sections = await getPlanSectionsAndQuestions(
      'test',
      context,
      new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: versionedCustomizationId }),
    );

    expect(findByCustomizationSpy).toHaveBeenCalledWith('test', context, versionedCustomizationId);
    expect(findByIdsSpy).not.toHaveBeenCalled();
    expect(sections).toHaveLength(1);
    expect(sections[0].customSectionId).toEqual(customSectionId);
    expect(sections[0].introduction).toEqual('<p>Intro</p>');
    expect(sections[0].requirements).toEqual('<p>Reqs</p>');
    expect(sections[0].questions).toHaveLength(1);
    expect(sections[0].questions[0].guidanceSources[0].items[0].guidanceText).toEqual('Section guidance\n\nQuestion guidance');
  });

  // The sections of a plan on a customised template that has one custom section (12, with
  // guidance) and one custom question
  async function sectionsOfCustomisedPlan(options: {
    progress: InstanceType<typeof PlanSectionProgress>[];
    baseSections?: InstanceType<typeof VersionedSection>[];
    customQuestion: InstanceType<typeof VersionedCustomQuestion>;
  }) {
    const versionedCustomizationId = 55;

    jest.spyOn(PlanSectionProgress, 'findByPlanId').mockResolvedValue(options.progress);
    jest.spyOn(VersionedSection, 'findByIds').mockResolvedValue(options.baseSections ?? []);
    jest.spyOn(VersionedCustomSection, 'findByCustomizationId').mockResolvedValue([
      new VersionedCustomSection({
        id: 900,
        customSectionId: 12,
        versionedTemplateCustomizationId: versionedCustomizationId,
        name: 'Custom',
        guidance: 'Example section guidance',
      }),
    ]);
    jest.spyOn(VersionedQuestion, 'findByVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockImplementation(async (_ref, _context, _customizationId, _ids, type) => (
      type === options.customQuestion.versionedSectionType ? [options.customQuestion] : []
    ));
    jest.spyOn(Answer, 'findFilledAnswersByPlanId').mockResolvedValue([]);
    jest.spyOn(Answer, 'findByPlanId').mockResolvedValue([]);
    jest.spyOn(VersionedSectionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedQuestionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);

    return await getPlanSectionsAndQuestions(
      'test',
      context,
      new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: versionedCustomizationId }),
    );
  }

  // A published custom question outlives the question it was published from
  it('adds the custom section guidance to a custom question whose original was deleted', async () => {
    const sections = await sectionsOfCustomisedPlan({
      progress: [
        new PlanSectionProgress({ sectionType: 'CUSTOM', customSectionId: 12, title: 'Custom', displayOrder: 1, totalQuestions: 1, answeredQuestions: 0 }),
      ],
      customQuestion: new VersionedCustomQuestion({ id: 40, customQuestionId: null, versionedSectionId: 12, versionedSectionType: 'CUSTOM', questionText: 'Custom Q', json: '{"type":"textArea"}', guidanceText: 'Question guidance' }),
    });

    expect(sections[0].questions).toHaveLength(1);
    expect(sections[0].questions[0].guidanceSources[0].items[0].guidanceText)
      .toEqual('Example section guidance\n\nQuestion guidance');
  });

  // Base and custom section ids come from different tables, so the same number can be both
  it('does not add a custom section guidance to a custom question in a base section', async () => {
    const sections = await sectionsOfCustomisedPlan({
      progress: [
        new PlanSectionProgress({ sectionType: 'BASE', versionedSectionId: 12, title: 'Base', displayOrder: 1, totalQuestions: 1, answeredQuestions: 0 }),
        new PlanSectionProgress({ sectionType: 'CUSTOM', customSectionId: 12, title: 'Custom', displayOrder: 2, totalQuestions: 0, answeredQuestions: 0 }),
      ],
      baseSections: [new VersionedSection({ id: 12, sectionId: 1, versionedTemplateId: 7, name: 'Base' })],
      customQuestion: new VersionedCustomQuestion({ id: 41, customQuestionId: 4, versionedSectionId: 12, versionedSectionType: 'BASE', questionText: 'Custom Q', json: '{"type":"textArea"}', guidanceText: 'Question guidance' }),
    });

    const base = sections.find((s) => s.versionedSectionId === 12);
    expect(base.questions).toHaveLength(1);
    expect(base.questions[0].guidanceSources[0].items[0].guidanceText).toEqual('Question guidance');
  });

  it("gives a custom section's questions no tag guidance, since their tags can't be set yet", async () => {
    const customSectionId = 12;
    jest.spyOn(Affiliation, 'findByURI').mockImplementation(async (_ref, _context, uri) => buildAffiliation(uri));
    jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: 'https://ror.org/owner' }));
    jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(new VersionedTemplateCustomization({ id: 55, affiliationId: 'https://ror.org/customizer' }));
    jest.spyOn(Tag, 'findTagIdsForVersionedTemplateId').mockResolvedValue(new Set([{ versionedQuestionId: 1, tagId: 5 }]));
    jest.spyOn(PlanSectionProgress, 'findByPlanId').mockResolvedValue([
      new PlanSectionProgress({ sectionType: 'CUSTOM', customSectionId, title: 'Custom', displayOrder: 1, totalQuestions: 1, answeredQuestions: 0 }),
    ]);
    jest.spyOn(VersionedSection, 'findByIds').mockResolvedValue([]);
    jest.spyOn(VersionedCustomSection, 'findByCustomizationId').mockResolvedValue([
      new VersionedCustomSection({ id: 900, customSectionId, versionedTemplateCustomizationId: 55, name: 'Custom' }),
    ]);
    jest.spyOn(VersionedQuestion, 'findByVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockImplementation(async (_ref, _context, _customizationId, _ids, type) => (
      type === 'CUSTOM'
        ? [new VersionedCustomQuestion({ id: 40, customQuestionId: 4, versionedSectionId: customSectionId, versionedSectionType: 'CUSTOM', questionText: 'Custom Q', json: '{"type":"textArea"}', guidanceText: 'Question guidance' })]
        : []
    ));
    jest.spyOn(Answer, 'findFilledAnswersByPlanId').mockResolvedValue([]);
    jest.spyOn(Answer, 'findByPlanId').mockResolvedValue([]);
    jest.spyOn(VersionedSectionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedQuestionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(PlanGuidance, 'query').mockResolvedValue([
      { id: 'affiliation-https://ror.org/selected', label: 'Selected', shortName: 'S', uri: 'https://ror.org/selected', type: 'USER_SELECTED', tagId: 5, tagName: 'Storage & security', guidanceText: 'Selected tag guidance' },
    ]);

    const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: 55 }));

    const sources = sections[0].questions[0].guidanceSources;
    // Only the customizing org's own guidance. The selected org is still listed (the UI reads the
    // plan's selections from these), but has no guidance for this question
    expect(sources.map((gs) => [gs.id, gs.items.map((i) => i.guidanceText)])).toEqual([
      ['affiliation-https://ror.org/customizer', ['Question guidance']],
      ['affiliation-https://ror.org/selected', []],
    ]);
  });

  describe("the template owner's section and question guidance", () => {
    const ownerUri = 'https://ror.org/owner';
    const userUri = () => context.token.affiliationId;

    beforeEach(() => {
      jest.spyOn(Affiliation, 'findByURI').mockImplementation(async (_ref, _context, uri) => buildAffiliation(uri));
      jest.spyOn(VersionedSection, 'findByIds').mockResolvedValue([new VersionedSection({ id: sectionId, displayOrder: 1, guidance: 'Section guidance' })]);
      jest.spyOn(VersionedQuestion, 'findByVersionedSectionIds').mockResolvedValue([
        new VersionedQuestion({ id: 1, versionedSectionId: sectionId, displayOrder: 1, questionText: 'Q1', json: '{"type":"textArea"}', guidanceText: 'Question guidance', sampleText: 'Sample' }),
      ]);
      jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockResolvedValue([]);
      jest.spyOn(Tag, 'findTagIdsForVersionedTemplateId').mockResolvedValue(new Set([{ versionedQuestionId: 1, tagId: 5 }]));
    });

    const guidanceRow = (uri: string, type: string) => ({
      id: `affiliation-${uri}`, label: uri, shortName: uri, uri, type, tagId: 5, tagName: 'Storage & security', guidanceText: `${uri} tag guidance`,
    });
    const tabs = (sources: GuidanceSource[]) => sources.map(({ id, items }) => ({ id, items: items.map(({ title, guidanceText, sampleText }) => ({ title, guidanceText, sampleText })) }));

    it("adds them once, with the sample, when the user's org owns the template", async () => {
      jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: userUri() }));
      jest.spyOn(PlanGuidance, 'query').mockResolvedValue([guidanceRow(userUri(), 'TEMPLATE_OWNER')]);

      const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7 }));

      expect(tabs(sections[0].questions[0].guidanceSources)).toEqual([
        {
          id: `affiliation-${userUri()}`,
          items: [
            { title: 'Storage & security', guidanceText: `${userUri()} tag guidance`, sampleText: undefined },
            { title: null, guidanceText: 'Section guidance\n\nQuestion guidance', sampleText: 'Sample' },
          ],
        },
      ]);
    });

    it("adds them to the template owner's tab, not the customizing org's", async () => {
      jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: ownerUri }));
      jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(new VersionedTemplateCustomization({ id: 55, affiliationId: userUri() }));
      jest.spyOn(VersionedSectionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
      jest.spyOn(VersionedQuestionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
      jest.spyOn(VersionedCustomSection, 'findByCustomizationId').mockResolvedValue([]);
      jest.spyOn(PlanGuidance, 'query').mockResolvedValue([guidanceRow(userUri(), 'TEMPLATE_CUSTOMIZER'), guidanceRow(ownerUri, 'TEMPLATE_OWNER')]);

      const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: 55 }));

      expect(tabs(sections[0].questions[0].guidanceSources)).toEqual([
        { id: `affiliation-${userUri()}`, items: [{ title: 'Storage & security', guidanceText: `${userUri()} tag guidance`, sampleText: undefined }] },
        {
          id: `affiliation-${ownerUri}`,
          items: [
            { title: 'Storage & security', guidanceText: `${ownerUri} tag guidance`, sampleText: undefined },
            { title: null, guidanceText: 'Section guidance\n\nQuestion guidance', sampleText: 'Sample' },
          ],
        },
      ]);
    });

    it("shows the customizing org's guidance to a collaborator from another org", async () => {
      const customizerUri = 'https://ror.org/customizer';
      jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: ownerUri }));
      jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(new VersionedTemplateCustomization({ id: 55, affiliationId: customizerUri }));
      jest.spyOn(VersionedSectionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
      jest.spyOn(VersionedQuestionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([
        new VersionedQuestionCustomization({ versionedQuestionId: 1, guidanceText: 'Customized question guidance' }),
      ]);
      jest.spyOn(VersionedCustomSection, 'findByCustomizationId').mockResolvedValue([]);
      const querySpy = jest.spyOn(PlanGuidance, 'query').mockResolvedValue([
        guidanceRow(customizerUri, 'TEMPLATE_CUSTOMIZER'),
        guidanceRow(ownerUri, 'TEMPLATE_OWNER'),
      ]);

      const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: 55 }));

      // The customizing org's tag guidance is asked for, even though it isn't the user's org
      expect(querySpy.mock.calls[0][2]).toContain(customizerUri);
      const sources = sections[0].questions[0].guidanceSources;
      expect(sources).toEqual(expect.arrayContaining([
        expect.objectContaining({ id: `affiliation-${customizerUri}`, type: 'TEMPLATE_CUSTOMIZER', orgURI: customizerUri }),
        expect.objectContaining({
          id: `customization-${customizerUri}`,
          type: 'TEMPLATE_CUSTOMIZER',
          orgURI: customizerUri,
          items: [expect.objectContaining({ guidanceText: 'Customized question guidance' })],
        }),
      ]));
      // Nothing is filed under the user's own org
      expect(sources.some((s) => s.orgURI === userUri())).toBe(false);
    });

    it("asks for the plan's own org's guidance, so collaborators from other orgs see it too", async () => {
      const planOrgUri = 'https://ror.org/plan-org';
      jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: ownerUri }));
      jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(undefined);
      const querySpy = jest.spyOn(PlanGuidance, 'query').mockResolvedValue([guidanceRow(planOrgUri, 'PLAN_AFFILIATION')]);

      const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, affiliationId: planOrgUri }));

      expect(querySpy.mock.calls[0][2]).toContain(planOrgUri);
      expect(sections[0].questions[0].guidanceSources).toEqual(expect.arrayContaining([
        expect.objectContaining({ id: `affiliation-${planOrgUri}`, type: 'PLAN_AFFILIATION', orgURI: planOrgUri }),
      ]));
    });

    describe('on a custom question added to one of the template sections', () => {
      const customQuestion = () => new VersionedCustomQuestion({
        id: 30, versionedSectionId: sectionId, versionedSectionType: 'BASE', pinnedVersionedQuestionType: 'BASE', pinnedVersionedQuestionId: 1,
        questionText: 'Custom', json: '{"type":"textArea"}', guidanceText: 'Custom question guidance',
      });

      beforeEach(() => {
        jest.spyOn(VersionedSectionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
        jest.spyOn(VersionedQuestionCustomization, 'findByVersionedCustomizationAndVersionedSectionIds').mockResolvedValue([]);
        jest.spyOn(VersionedCustomSection, 'findByCustomizationId').mockResolvedValue([]);
        jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockImplementation(async (_ref, _context, _customizationId, _ids, type) => (
          type === 'BASE' ? [customQuestion()] : []
        ));
        jest.spyOn(PlanGuidance, 'query').mockResolvedValue([]);
      });

      it("shows the template owner's section guidance after the customizing org's guidance", async () => {
        const customizerUri = 'https://ror.org/customizer';
        jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: ownerUri }));
        jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(new VersionedTemplateCustomization({ id: 55, affiliationId: customizerUri }));

        const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: 55 }));
        const custom = sections[0].questions.find((q) => q.customQuestionId === 30);

        expect(tabs(custom.guidanceSources)).toEqual([
          { id: `affiliation-${customizerUri}`, items: [{ title: null, guidanceText: 'Custom question guidance', sampleText: undefined }] },
          { id: `affiliation-${ownerUri}`, items: [{ title: null, guidanceText: 'Section guidance', sampleText: undefined }] },
        ]);
        expect(custom.guidanceSources[0]).toMatchObject({ type: 'TEMPLATE_CUSTOMIZER', orgURI: customizerUri });
        expect(custom.guidanceSources[1]).toMatchObject({ type: 'TEMPLATE_OWNER', orgURI: ownerUri, hasGuidance: true });
      });

      it("gets the same tag guidance as the section's template questions, including orgs the user selected", async () => {
        const customizerUri = 'https://ror.org/customizer';
        const selectedUri = 'https://ror.org/selected';
        jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: ownerUri }));
        jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(new VersionedTemplateCustomization({ id: 55, affiliationId: customizerUri }));
        jest.spyOn(PlanGuidance, 'query').mockResolvedValue([
          guidanceRow(selectedUri, 'USER_SELECTED'),
          guidanceRow(customizerUri, 'TEMPLATE_CUSTOMIZER'),
          guidanceRow(ownerUri, 'TEMPLATE_OWNER'),
        ]);

        const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: 55 }));
        const base = sections[0].questions.find((q) => q.versionedQuestionId === 1);
        const custom = sections[0].questions.find((q) => q.customQuestionId === 30);

        // The selected org's tab shows on the custom question too, not just on the template's question
        expect(base.guidanceSources.map((gs) => gs.id)).toContain(`affiliation-${selectedUri}`);
        expect(tabs(custom.guidanceSources)).toEqual([
          {
            id: `affiliation-${customizerUri}`,
            items: [
              { title: null, guidanceText: 'Custom question guidance', sampleText: undefined },
              { title: 'Storage & security', guidanceText: `${customizerUri} tag guidance`, sampleText: undefined },
            ],
          },
          {
            id: `affiliation-${ownerUri}`,
            items: [
              { title: null, guidanceText: 'Section guidance', sampleText: undefined },
              { title: 'Storage & security', guidanceText: `${ownerUri} tag guidance`, sampleText: undefined },
            ],
          },
          { id: `affiliation-${selectedUri}`, items: [{ title: 'Storage & security', guidanceText: `${selectedUri} tag guidance`, sampleText: undefined }] },
        ]);
        expect(custom.guidanceSources.map((gs) => gs.type)).toEqual(['TEMPLATE_CUSTOMIZER', 'TEMPLATE_OWNER', 'USER_SELECTED']);
      });

      it('keeps one tab, customization first, when the template owner customized its own template', async () => {
        jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: ownerUri }));
        jest.spyOn(VersionedTemplateCustomization, 'findById').mockResolvedValue(new VersionedTemplateCustomization({ id: 55, affiliationId: ownerUri }));

        const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7, versionedTemplateCustomizationId: 55 }));
        const custom = sections[0].questions.find((q) => q.customQuestionId === 30);

        expect(tabs(custom.guidanceSources)).toEqual([
          {
            id: `affiliation-${ownerUri}`,
            items: [
              { title: null, guidanceText: 'Custom question guidance', sampleText: undefined },
              { title: null, guidanceText: 'Section guidance', sampleText: undefined },
            ],
          },
        ]);
      });
    });

    it("creates the template owner's tab when the owner has no tag guidance", async () => {
      jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue(new VersionedTemplate({ id: 7, ownerId: ownerUri }));
      jest.spyOn(PlanGuidance, 'query').mockResolvedValue([]);

      const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7 }));

      expect(sections[0].questions[0].guidanceSources).toEqual([
        expect.objectContaining({
          id: `affiliation-${ownerUri}`,
          type: 'TEMPLATE_OWNER',
          orgURI: ownerUri,
          items: [expect.objectContaining({ guidanceText: 'Section guidance\n\nQuestion guidance', sampleText: 'Sample' })],
        }),
      ]);
    });
  });

  it('does not throw when a custom section cannot be found', async () => {
    jest.spyOn(PlanSectionProgress, 'findByPlanId').mockResolvedValue([
      new PlanSectionProgress({ sectionType: 'CUSTOM', customSectionId: 12, title: 'Custom', displayOrder: 1, totalQuestions: 0, answeredQuestions: 0 }),
    ]);
    jest.spyOn(VersionedSection, 'findByIds').mockResolvedValue([]);
    jest.spyOn(VersionedQuestion, 'findByVersionedSectionIds').mockResolvedValue([]);
    jest.spyOn(VersionedCustomQuestion, 'findByVersionedSectionIdsAndType').mockResolvedValue([]);

    // The plan has no customization, so there are no custom sections to match
    const sections = await getPlanSectionsAndQuestions('test', context, new Plan({ id: 5, versionedTemplateId: 7 }));

    expect(sections).toHaveLength(1);
    expect(sections[0].introduction).toBeUndefined();
    expect(sections[0].requirements).toBeUndefined();
  });
});
