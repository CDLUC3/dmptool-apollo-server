/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApolloServer } from "@apollo/server";
import casual from "casual";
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

const mockHasPermissionOnProject = jest.fn<(...args: any[]) => Promise<any>>();
const actualProjectService = await import('../../services/projectService.js');
jest.unstable_mockModule('../../services/projectService.js', () => ({
  ...actualProjectService,
  hasPermissionOnProject: mockHasPermissionOnProject,
}));

import type { MyContext } from "../../context.js";

const { typeDefs } = await import("../../schema.js");
const { resolvers } = await import("../../resolver.js");
const { logger } = await import("../../logger.js");
const { buildContext, mockToken } = await import("../../__mocks__/context.js");
const { Project } = await import("../../models/Project.js");
const { Plan } = await import("../../models/Plan.js");
const { PlanMember, ProjectMember } = await import("../../models/Member.js");
const { UserRole } = await import("../../models/User.js");

let testServer: ApolloServer;
let token: MyContext['token'];

async function executeQuery(query: string, variables: any, tkn: MyContext['token']): Promise<any> {
  const context = buildContext(logger, tkn, null);
  const result = await testServer.executeOperation({ query, variables }, { contextValue: context });
  expect(result.body.kind).toEqual('single');
  return (result.body as any).singleResult;
}

beforeEach(async () => {
  jest.resetAllMocks();
  testServer = new ApolloServer({ typeDefs, resolvers });

  token = await mockToken();
  token.role = UserRole.RESEARCHER;

  jest.spyOn(Project, 'findById').mockResolvedValue(new Project({ id: 2, title: casual.title }));
  jest.spyOn(Plan, 'findById').mockResolvedValue(new Plan({ id: 3, projectId: 2 }));
  mockHasPermissionOnProject.mockResolvedValue(true);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('projectMembers query', () => {
  const query = `query { projectMembers(projectId: 2) { id } }`;

  it('returns the members for a user with permission', async () => {
    jest.spyOn(ProjectMember, 'findByProjectId').mockResolvedValue([new ProjectMember({ id: 9, projectId: 2 })]);
    const result = await executeQuery(query, {}, token);
    expect(result.errors).toBeUndefined();
    expect(result.data.projectMembers).toEqual([{ id: 9 }]);
  });

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user lacks permission', async () => {
    mockHasPermissionOnProject.mockResolvedValue(false);
    const result = await executeQuery(query, {}, token);
    expect(result.errors[0].message).toEqual('Forbidden');
  });

  it('returns a 500 when an unexpected error occurs', async () => {
    jest.spyOn(Project, 'findById').mockRejectedValue(new Error('Error!'));
    const result = await executeQuery(query, {}, token);
    expect(result.errors[0].message).toEqual('Something went wrong');
  });
});

describe('projectMember query', () => {
  const query = `query { projectMember(projectMemberId: 9) { id } }`;

  it('returns the member for a user with permission', async () => {
    jest.spyOn(ProjectMember, 'findById').mockResolvedValue(new ProjectMember({ id: 9, projectId: 2 }));
    const result = await executeQuery(query, {}, token);
    expect(result.errors).toBeUndefined();
    expect(result.data.projectMember).toEqual({ id: 9 });
  });

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user lacks permission', async () => {
    jest.spyOn(ProjectMember, 'findById').mockResolvedValue(new ProjectMember({ id: 9, projectId: 2 }));
    mockHasPermissionOnProject.mockResolvedValue(false);
    const result = await executeQuery(query, {}, token);
    expect(result.errors[0].message).toEqual('Forbidden');
  });
});

describe('planMembers query', () => {
  const query = `query { planMembers(planId: 3) { id } }`;

  it('returns the members for a user with permission', async () => {
    jest.spyOn(PlanMember, 'findByPlanId').mockResolvedValue([new PlanMember({ id: 4, planId: 3 })]);
    const result = await executeQuery(query, {}, token);
    expect(result.errors).toBeUndefined();
    expect(result.data.planMembers).toEqual([{ id: 4 }]);
  });

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user lacks permission', async () => {
    mockHasPermissionOnProject.mockResolvedValue(false);
    const result = await executeQuery(query, {}, token);
    expect(result.errors[0].message).toEqual('Forbidden');
  });
});

describe('removeProjectMember mutation', () => {
  const query = `mutation { removeProjectMember(projectMemberId: 9) { id } }`;

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user lacks permission', async () => {
    jest.spyOn(ProjectMember, 'findById').mockResolvedValue(new ProjectMember({ id: 9, projectId: 2 }));
    mockHasPermissionOnProject.mockResolvedValue(false);
    const result = await executeQuery(query, {}, token);
    expect(result.errors[0].message).toEqual('Forbidden');
  });
});

describe('removePlanMember mutation', () => {
  const query = `mutation { removePlanMember(planMemberId: 4) { id } }`;

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user lacks permission', async () => {
    jest.spyOn(PlanMember, 'findById').mockResolvedValue(new PlanMember({ id: 4, planId: 3 }));
    mockHasPermissionOnProject.mockResolvedValue(false);
    const result = await executeQuery(query, {}, token);
    expect(result.errors[0].message).toEqual('Forbidden');
  });
});
