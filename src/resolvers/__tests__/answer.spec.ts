/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApolloServer } from "@apollo/server";
import casual from "casual";
import assert from "assert";
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

// Mock handleAsyncUpdates so that we never touch OpenSearch or DynamoDB. The rest
// of planService (including canCurrentUserEditPlanAnswers) is the real implementation.
const mockHandleAsyncUpdates = jest.fn<(...args: any[]) => Promise<any>>();
const actualPlanService = await import('../../services/planService.js');
jest.unstable_mockModule('../../services/planService.js', () => ({
  ...actualPlanService,
  handleAsyncUpdates: mockHandleAsyncUpdates,
}));

const { typeDefs } = await import("../../schema.js");
const { resolvers } = await import("../../resolver.js");
const { buildContext, mockToken } = await import("../../__mocks__/context.js");
const { logger } = await import("../../logger.js");
const { User, UserRole } = await import("../../models/User.js");
const { Plan } = await import("../../models/Plan.js");
const { Project } = await import("../../models/Project.js");
const { Answer } = await import("../../models/Answer.js");
const {
  ProjectCollaborator,
  ProjectCollaboratorAccessLevel
} = await import("../../models/Collaborator.js");

let testServer: ApolloServer;
let affiliationId: string;
let plan: any;
let project: any;
let answer: any;
let researcherToken: any;
let adminToken: any;
let superAdminToken: any;
let mockFindCollaborator: any;

const ANSWER_JSON = JSON.stringify({ type: 'textArea', answer: '<p>Updated</p>', meta: { schemaVersion: '1.0' } });

const ADD_ANSWER = `
  mutation AddAnswer($planId: Int!, $versionedSectionId: Int, $versionedQuestionId: Int, $json: String) {
    addAnswer(planId: $planId, versionedSectionId: $versionedSectionId, versionedQuestionId: $versionedQuestionId, json: $json) {
      id
      json
    }
  }
`;

const UPDATE_ANSWER = `
  mutation UpdateAnswer($answerId: Int!, $json: String) {
    updateAnswer(answerId: $answerId, json: $json) {
      id
      json
    }
  }
`;

async function executeQuery(query: string, variables: any, token: any): Promise<any> {
  const context = buildContext(logger, token, null);
  return await testServer.executeOperation({ query, variables }, { contextValue: context });
}

function collaborator(token: any, accessLevel: string): any {
  return new ProjectCollaborator({
    id: casual.integer(1, 9999),
    projectId: project.id,
    userId: token.id,
    accessLevel,
  });
}

beforeEach(async () => {
  jest.resetAllMocks();

  testServer = new ApolloServer({ typeDefs, resolvers });

  affiliationId = casual.url;

  researcherToken = await mockToken();
  researcherToken.role = UserRole.RESEARCHER;
  researcherToken.affiliationId = affiliationId;

  adminToken = await mockToken();
  adminToken.role = UserRole.ADMIN;
  adminToken.affiliationId = affiliationId;

  superAdminToken = await mockToken();
  superAdminToken.role = UserRole.SUPERADMIN;
  superAdminToken.affiliationId = affiliationId;

  project = new Project({
    id: casual.integer(1, 9999),
    // The project was created by the researcher, who is at the same org as the admin
    createdById: researcherToken.id,
    title: casual.sentence,
  });

  plan = new Plan({
    id: casual.integer(1, 9999),
    projectId: project.id,
    versionedTemplateId: casual.integer(1, 9999),
    title: casual.sentence,
    createdById: researcherToken.id,
  });

  answer = new Answer({
    id: casual.integer(1, 9999),
    planId: plan.id,
    versionedSectionId: casual.integer(1, 9999),
    versionedQuestionId: casual.integer(1, 9999),
    json: JSON.stringify({ type: 'textArea', answer: '<p>Original</p>', meta: { schemaVersion: '1.0' } }),
  });

  jest.spyOn(Plan, 'findById').mockResolvedValue(plan);
  jest.spyOn(Plan.prototype, 'update').mockImplementation(async function () { return this; });
  jest.spyOn(Project, 'findById').mockResolvedValue(project);
  jest.spyOn(Answer, 'findById').mockResolvedValue(answer);
  jest.spyOn(Answer.prototype, 'create').mockImplementation(async function () {
    return new Answer({ ...this, id: casual.integer(1, 9999) });
  });
  jest.spyOn(Answer.prototype, 'update').mockImplementation(async function () { return new Answer({ ...this }); });
  // The project creator is in the same org as the admin
  jest.spyOn(User, 'findById').mockResolvedValue(new User({ id: researcherToken.id, affiliationId }));
  jest.spyOn(ProjectCollaborator, 'findByProjectId').mockResolvedValue([]);
  mockFindCollaborator = jest.spyOn(ProjectCollaborator, 'findByUserIdAndProjectId').mockResolvedValue(null);
  mockHandleAsyncUpdates.mockResolvedValue(undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('addAnswer', () => {
  const variables = () => ({
    planId: plan.id,
    versionedSectionId: answer.versionedSectionId,
    versionedQuestionId: answer.versionedQuestionId,
    json: ANSWER_JSON,
  });

  it('throws UNAUTHENTICATED when there is no token', async () => {
    const resp = await executeQuery(ADD_ANSWER, variables(), null);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
    expect(Answer.prototype.create).not.toHaveBeenCalled();
  });

  it('throws NOT_FOUND when the plan does not exist', async () => {
    jest.spyOn(Plan, 'findById').mockResolvedValue(null);
    const resp = await executeQuery(ADD_ANSWER, variables(), researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('NOT_FOUND');
    expect(Answer.prototype.create).not.toHaveBeenCalled();
  });

  it('throws FORBIDDEN for an admin from the same org who is not a collaborator', async () => {
    const resp = await executeQuery(ADD_ANSWER, variables(), adminToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('FORBIDDEN');
    expect(Answer.prototype.create).not.toHaveBeenCalled();
    expect(mockHandleAsyncUpdates).not.toHaveBeenCalled();
  });

  it('throws FORBIDDEN for a super admin who is not a collaborator', async () => {
    const resp = await executeQuery(ADD_ANSWER, variables(), superAdminToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('FORBIDDEN');
    expect(Answer.prototype.create).not.toHaveBeenCalled();
  });

  it('throws FORBIDDEN for a COMMENT level collaborator', async () => {
    mockFindCollaborator.mockResolvedValue(collaborator(adminToken, ProjectCollaboratorAccessLevel.COMMENT));
    const resp = await executeQuery(ADD_ANSWER, variables(), adminToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('FORBIDDEN');
    expect(Answer.prototype.create).not.toHaveBeenCalled();
  });

  it.each([
    ProjectCollaboratorAccessLevel.EDIT,
    ProjectCollaboratorAccessLevel.OWN,
    ProjectCollaboratorAccessLevel.PRIMARY,
  ])('creates the answer for a %s level collaborator', async (accessLevel) => {
    mockFindCollaborator.mockResolvedValue(collaborator(researcherToken, accessLevel));
    const resp = await executeQuery(ADD_ANSWER, variables(), researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors).toBeUndefined();
    expect(resp.body.singleResult.data.addAnswer.json).toEqual(ANSWER_JSON);
    expect(mockFindCollaborator).toHaveBeenCalledWith(
      'addAnswer resolver', expect.anything(), researcherToken.id, plan.projectId
    );
    expect(mockHandleAsyncUpdates).toHaveBeenCalledTimes(1);
  });

  it('returns INTERNAL_SERVER when an unexpected error occurs', async () => {
    mockFindCollaborator.mockRejectedValue(new Error('DB down'));
    const resp = await executeQuery(ADD_ANSWER, variables(), researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('INTERNAL_SERVER');
  });
});

describe('updateAnswer', () => {
  const variables = () => ({ answerId: answer.id, json: ANSWER_JSON });

  it('throws UNAUTHENTICATED when there is no token', async () => {
    const resp = await executeQuery(UPDATE_ANSWER, variables(), null);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
    expect(Answer.prototype.update).not.toHaveBeenCalled();
  });

  it('throws NOT_FOUND when the answer does not exist', async () => {
    jest.spyOn(Answer, 'findById').mockResolvedValue(null);
    const resp = await executeQuery(UPDATE_ANSWER, variables(), researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('NOT_FOUND');
  });

  it('throws NOT_FOUND when the plan does not exist', async () => {
    jest.spyOn(Plan, 'findById').mockResolvedValue(null);
    const resp = await executeQuery(UPDATE_ANSWER, variables(), researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('NOT_FOUND');
    expect(Answer.prototype.update).not.toHaveBeenCalled();
  });

  it('throws FORBIDDEN for an admin from the same org who is not a collaborator', async () => {
    const resp = await executeQuery(UPDATE_ANSWER, variables(), adminToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('FORBIDDEN');
    expect(Answer.prototype.update).not.toHaveBeenCalled();
    expect(Plan.prototype.update).not.toHaveBeenCalled();
    expect(mockHandleAsyncUpdates).not.toHaveBeenCalled();
  });

  it('throws FORBIDDEN for a super admin who is not a collaborator', async () => {
    const resp = await executeQuery(UPDATE_ANSWER, variables(), superAdminToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('FORBIDDEN');
    expect(Answer.prototype.update).not.toHaveBeenCalled();
  });

  it('throws FORBIDDEN for a COMMENT level collaborator', async () => {
    mockFindCollaborator.mockResolvedValue(collaborator(adminToken, ProjectCollaboratorAccessLevel.COMMENT));
    const resp = await executeQuery(UPDATE_ANSWER, variables(), adminToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('FORBIDDEN');
    expect(Answer.prototype.update).not.toHaveBeenCalled();
  });

  it('allows an admin from the same org who is an EDIT level collaborator', async () => {
    mockFindCollaborator.mockResolvedValue(collaborator(adminToken, ProjectCollaboratorAccessLevel.EDIT));
    const resp = await executeQuery(UPDATE_ANSWER, variables(), adminToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors).toBeUndefined();
    expect(resp.body.singleResult.data.updateAnswer.json).toEqual(ANSWER_JSON);
  });

  it.each([
    ProjectCollaboratorAccessLevel.EDIT,
    ProjectCollaboratorAccessLevel.OWN,
    ProjectCollaboratorAccessLevel.PRIMARY,
  ])('updates the answer for a %s level collaborator', async (accessLevel) => {
    mockFindCollaborator.mockResolvedValue(collaborator(researcherToken, accessLevel));
    const resp = await executeQuery(UPDATE_ANSWER, variables(), researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors).toBeUndefined();
    expect(resp.body.singleResult.data.updateAnswer.json).toEqual(ANSWER_JSON);
    expect(mockFindCollaborator).toHaveBeenCalledWith(
      'updateAnswer resolver', expect.anything(), researcherToken.id, plan.projectId
    );
    expect(Plan.prototype.update).toHaveBeenCalledTimes(1);
    expect(mockHandleAsyncUpdates).toHaveBeenCalledTimes(1);
  });

  it('returns INTERNAL_SERVER when an unexpected error occurs', async () => {
    mockFindCollaborator.mockRejectedValue(new Error('DB down'));
    const resp = await executeQuery(UPDATE_ANSWER, variables(), researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('INTERNAL_SERVER');
  });
});

describe('answer queries and comment mutations require a collaborator', () => {
  const operations: [string, string, Record<string, unknown>][] = [
    ['answers', 'query($projectId: Int!, $planId: Int!, $versionedSectionId: Int!) { answers(projectId: $projectId, planId: $planId, versionedSectionId: $versionedSectionId) { id } }',
      { projectId: 1, planId: 1, versionedSectionId: 2 }],
    ['answerByVersionedQuestionId', 'query($projectId: Int!, $planId: Int!, $versionedQuestionId: Int) { answerByVersionedQuestionId(projectId: $projectId, planId: $planId, versionedQuestionId: $versionedQuestionId) { id } }',
      { projectId: 1, planId: 1, versionedQuestionId: 2 }],
    ['answer', 'query($projectId: Int!, $answerId: Int!) { answer(projectId: $projectId, answerId: $answerId) { id } }', { projectId: 1, answerId: 1 }],
    ['addAnswerComment', 'mutation($answerId: Int!, $commentText: String!) { addAnswerComment(answerId: $answerId, commentText: $commentText) { id } }',
      { answerId: 1, commentText: 'hi' }],
    ['updateAnswerComment', 'mutation($answerCommentId: Int!, $answerId: Int!, $commentText: String!) { updateAnswerComment(answerCommentId: $answerCommentId, answerId: $answerId, commentText: $commentText) { id } }',
      { answerCommentId: 1, answerId: 1, commentText: 'hi' }],
    ['removeAnswerComment', 'mutation($answerCommentId: Int!, $answerId: Int!) { removeAnswerComment(answerCommentId: $answerCommentId, answerId: $answerId) { id } }',
      { answerCommentId: 1, answerId: 1 }],
  ];

  it.each(operations)('%s throws UNAUTHENTICATED when there is no token', async (_name, query, variables) => {
    const resp = await executeQuery(query, variables, null);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
  });

  it.each(operations)('%s throws FORBIDDEN for a user with no access to the project', async (_name, query, variables) => {
    const outsider = await mockToken();
    outsider.role = UserRole.RESEARCHER;
    outsider.affiliationId = casual.url;
    const resp = await executeQuery(query, variables, outsider);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors[0].extensions.code).toEqual('FORBIDDEN');
  });

  it('answers returns the answers for a collaborator', async () => {
    mockFindCollaborator.mockResolvedValue(collaborator(researcherToken, ProjectCollaboratorAccessLevel.COMMENT));
    jest.spyOn(Answer, 'findByPlanIdAndVersionedSectionId').mockResolvedValue([answer]);
    const resp = await executeQuery(operations[0][1], { projectId: project.id, planId: plan.id, versionedSectionId: 2 }, researcherToken);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors).toBeUndefined();
    expect(resp.body.singleResult.data.answers).toHaveLength(1);
  });
});
