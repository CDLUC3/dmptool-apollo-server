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

import type { MyContext } from "../../context.js";

const { typeDefs } = await import("../../schema.js");
const { resolvers } = await import("../../resolver.js");
const { logger } = await import("../../logger.js");
const { buildContext, mockResearcherToken } = await import("../../__mocks__/context.js");
const { ProjectFunding } = await import('../../models/Funding.js');
const { Project } = await import('../../models/Project.js');
const { ProjectCollaborator } = await import('../../models/Collaborator.js');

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

describe('Funding Resolvers', () => {
  const projectFundingsQuery = `
    query ProjectFundings($projectId: Int!) {
      projectFundings(projectId: $projectId) { id }
    }`;

  it('projectFundings returns an AuthenticationError when there is no token', async () => {
    const result = await executeQuery(projectFundingsQuery, { projectId: 1 });
    expect(result.body.singleResult.errors[0].message).toEqual('Unauthorized');
    expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
  });

  it('projectFundings returns a ForbiddenError when the user lacks permission on the project', async () => {
    context.token = await mockResearcherToken();
    jest.spyOn(Project, 'findById').mockResolvedValue(new Project({ id: 1, createdById: -1 }));
    jest.spyOn(ProjectCollaborator, 'findByProjectId').mockResolvedValue([]);
    const findSpy = jest.spyOn(ProjectFunding, 'findByProjectId');

    const result = await executeQuery(projectFundingsQuery, { projectId: 1 });
    expect(findSpy).not.toHaveBeenCalled();
    expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
  });

  it('projectFundings returns the fundings when the user has permission', async () => {
    context.token = await mockResearcherToken();
    jest.spyOn(Project, 'findById').mockResolvedValue(new Project({ id: 1, createdById: context.token.id }));
    jest.spyOn(ProjectFunding, 'findByProjectId').mockResolvedValue([new ProjectFunding({ id: 5, projectId: 1 })]);

    const result = await executeQuery(projectFundingsQuery, { projectId: 1 });
    expect(result.body.singleResult.errors).toBeUndefined();
    expect(result.body.singleResult.data.projectFundings).toEqual([{ id: 5 }]);
  });

  it('projectFundings returns an InternalServerError for unexpected failures', async () => {
    context.token = await mockResearcherToken();
    jest.spyOn(Project, 'findById').mockRejectedValue(new Error('db down'));

    const result = await executeQuery(projectFundingsQuery, { projectId: 1 });
    expect(result.body.singleResult.errors[0].message).toEqual('Something went wrong');
  });

  it('removePlanFunding returns an AuthenticationError when there is no token', async () => {
    const result = await executeQuery(
      `mutation RemovePlanFunding($planFundingId: Int!) { removePlanFunding(planFundingId: $planFundingId) { id } }`,
      { planFundingId: 1 },
    );
    expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
  });
});
