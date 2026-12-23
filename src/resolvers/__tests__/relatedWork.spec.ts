import { ApolloServer } from "@apollo/server";
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../datasources/cache.js', () => ({
  Cache: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
    clear: jest.fn(),
  })),
}));

jest.unstable_mockModule('../../services/openSearchService.js', () => ({
  openSearchFindWorkByIdentifier: jest.fn(),
  openSearchFindRe3Data: jest.fn(),
  openSearchFindRe3DataByURIs: jest.fn(),
  openSearchFindRe3DataSubjects: jest.fn(),
  openSearchFindRe3DataRepositoryTypes: jest.fn(),
}));

jest.unstable_mockModule('../../services/projectService.js', () => ({
  hasPermissionOnProject: jest.fn(),
  isProjectReadOnlyForCurrentUser: jest.fn(),
  getProjectAndCheckAuthorization: jest.fn(),
  setCurrentUserAsProjectOwner: jest.fn(),
  ensureDefaultProjectContact: jest.fn(),
}));

import type { MyContext } from "../../context.js";

const { typeDefs } = await import("../../schema.js");
const { resolvers } = await import("../../resolver.js");
const { logger } = await import("../../logger.js");
const { buildContext, mockResearcherToken } = await import("../../__mocks__/context.js");
const { RelatedWork } = await import('../../models/RelatedWork.js');
const { Project } = await import('../../models/Project.js');
const { Plan } = await import('../../models/Plan.js');
const projectService = await import('../../services/projectService.js');

let testServer: ApolloServer;
let context: MyContext;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function executeQuery(query: string, variables: any): Promise<any> {
  return await testServer.executeOperation({ query, variables }, { contextValue: context });
}

beforeEach(async () => {
  jest.resetAllMocks();
  testServer = new ApolloServer({ typeDefs, resolvers });
  context = buildContext(logger, null, null);
});

describe('RelatedWork Resolvers', () => {
  const statsQuery = `
    query RelatedWorksByPlanStats($planId: Int!) {
      relatedWorksByPlanStats(planId: $planId) { totalCount }
    }`;

  it('relatedWorksByPlanStats returns an AuthenticationError when there is no token', async () => {
    const result = await executeQuery(statsQuery, { planId: 1 });
    expect(result.body.singleResult.errors[0].message).toEqual('Unauthorized');
    expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
  });

  it('relatedWorksByPlanStats returns a ForbiddenError when the user lacks permission', async () => {
    context.token = await mockResearcherToken();
    jest.spyOn(Plan, 'findById').mockResolvedValue(new Plan({ id: 1, projectId: 2 }));
    jest.spyOn(Project, 'findById').mockResolvedValue(new Project({ id: 2 }));
    (projectService.hasPermissionOnProject as jest.Mock).mockResolvedValue(false as never);

    const result = await executeQuery(statsQuery, { planId: 1 });
    expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
  });

  it('relatedWorksByPlanStats returns the stats when the user has permission', async () => {
    context.token = await mockResearcherToken();
    jest.spyOn(Plan, 'findById').mockResolvedValue(new Plan({ id: 1, projectId: 2 }));
    jest.spyOn(Project, 'findById').mockResolvedValue(new Project({ id: 2 }));
    (projectService.hasPermissionOnProject as jest.Mock).mockResolvedValue(true as never);
    const statsSpy = jest.spyOn(RelatedWork, 'statsByPlanId')
      .mockResolvedValue({ totalCount: 3 } as never);

    const result = await executeQuery(statsQuery, { planId: 1 });
    expect(statsSpy).toHaveBeenCalled();
    expect(result.body.singleResult.errors).toBeUndefined();
    expect(result.body.singleResult.data.relatedWorksByPlanStats).toEqual({ totalCount: 3 });
  });

  it('relatedWorksByProjectStats returns a ForbiddenError when the project is not found', async () => {
    context.token = await mockResearcherToken();
    jest.spyOn(Project, 'findById').mockResolvedValue(null);

    const result = await executeQuery(
      `query Stats($projectId: Int!) { relatedWorksByProjectStats(projectId: $projectId) { totalCount } }`,
      { projectId: 2 },
    );
    expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
  });

  it('updateRelatedWorkStatus returns an AuthenticationError when there is no token', async () => {
    const result = await executeQuery(
      `mutation Update($input: UpdateRelatedWorkStatusInput!) { updateRelatedWorkStatus(input: $input) { id } }`,
      { input: { id: 1, status: 'ACCEPTED' } },
    );
    expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
  });

  it('updateRelatedWorkStatus returns an InternalServerError for unexpected failures', async () => {
    context.token = await mockResearcherToken();
    jest.spyOn(RelatedWork, 'findById').mockRejectedValue(new Error('db down'));

    const result = await executeQuery(
      `mutation Update($input: UpdateRelatedWorkStatusInput!) { updateRelatedWorkStatus(input: $input) { id } }`,
      { input: { id: 1, status: 'ACCEPTED' } },
    );
    expect(result.body.singleResult.errors[0].message).toEqual('Something went wrong');
  });
});
