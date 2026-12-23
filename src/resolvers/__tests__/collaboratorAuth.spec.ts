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

const mockHasPermissionOnTemplate = jest.fn<(...args: any[]) => Promise<any>>();
const actualTemplateService = await import('../../services/templateService.js');
jest.unstable_mockModule('../../services/templateService.js', () => ({
  ...actualTemplateService,
  hasPermissionOnTemplate: mockHasPermissionOnTemplate,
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
const { Template } = await import("../../models/Template.js");
const { Project } = await import("../../models/Project.js");
const { TemplateCollaborator, ProjectCollaborator } = await import("../../models/Collaborator.js");
const { UserRole } = await import("../../models/User.js");

let testServer: ApolloServer;
let adminToken: MyContext['token'];
let researcherToken: MyContext['token'];

async function executeQuery(query: string, variables: any, token: MyContext['token']): Promise<any> {
  const context = buildContext(logger, token, null);
  const result = await testServer.executeOperation({ query, variables }, { contextValue: context });
  expect(result.body.kind).toEqual('single');
  return (result.body as any).singleResult;
}

beforeEach(async () => {
  jest.resetAllMocks();
  testServer = new ApolloServer({ typeDefs, resolvers });

  adminToken = await mockToken();
  adminToken.role = UserRole.ADMIN;
  researcherToken = { ...adminToken, role: UserRole.RESEARCHER };

  jest.spyOn(Template, 'findById').mockResolvedValue(new Template({ id: 1, ownerId: casual.url }));
  jest.spyOn(Project, 'findById').mockResolvedValue(new Project({ id: 2, title: casual.title }));
  mockHasPermissionOnTemplate.mockResolvedValue(true);
  mockHasPermissionOnProject.mockResolvedValue(true);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('templateCollaborators query', () => {
  const query = `query { templateCollaborators(templateId: 1) { id } }`;

  it('returns the collaborators for an admin with permission', async () => {
    const collab = new TemplateCollaborator({ id: 5, templateId: 1, email: casual.email });
    jest.spyOn(TemplateCollaborator, 'findByTemplateId').mockResolvedValue([collab]);

    const result = await executeQuery(query, {}, adminToken);
    expect(result.errors).toBeUndefined();
    expect(result.data.templateCollaborators).toEqual([{ id: 5 }]);
  });

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user is not an admin', async () => {
    const result = await executeQuery(query, {}, researcherToken);
    expect(result.errors[0].message).toEqual('Forbidden');
  });

  it('returns a 403 when the admin lacks permission on the template', async () => {
    mockHasPermissionOnTemplate.mockResolvedValue(false);
    const result = await executeQuery(query, {}, adminToken);
    expect(result.errors[0].message).toEqual('Forbidden');
  });

  it('returns a 500 when an unexpected error occurs', async () => {
    jest.spyOn(Template, 'findById').mockRejectedValue(new Error('Error!'));
    const result = await executeQuery(query, {}, adminToken);
    expect(result.errors[0].message).toEqual('Something went wrong');
    expect(result.errors[0].extensions.code).toEqual('INTERNAL_SERVER');
  });
});

describe('removeTemplateCollaborator mutation', () => {
  const query = `mutation { removeTemplateCollaborator(templateId: 1, email: "a@example.com") { id } }`;

  it('removes the collaborator', async () => {
    const collab = new TemplateCollaborator({ id: 5, templateId: 1, email: 'a@example.com' });
    jest.spyOn(TemplateCollaborator, 'findByTemplateIdAndEmail').mockResolvedValue(collab);
    jest.spyOn(collab, 'delete').mockResolvedValue(collab);

    const result = await executeQuery(query, {}, adminToken);
    expect(result.errors).toBeUndefined();
    expect(result.data.removeTemplateCollaborator).toEqual({ id: 5 });
  });

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user is not an admin', async () => {
    const result = await executeQuery(query, {}, researcherToken);
    expect(result.errors[0].message).toEqual('Forbidden');
  });

  it('returns a 403 when the collaborator is not found', async () => {
    jest.spyOn(TemplateCollaborator, 'findByTemplateIdAndEmail').mockResolvedValue(null);
    const result = await executeQuery(query, {}, adminToken);
    expect(result.errors[0].message).toEqual('Forbidden');
  });
});

describe('projectCollaborators query', () => {
  const query = `query { projectCollaborators(projectId: 2) { id } }`;

  it('returns the collaborators for a user with permission', async () => {
    const collab = new ProjectCollaborator({ id: 7, projectId: 2, email: casual.email });
    jest.spyOn(ProjectCollaborator, 'findByProjectId').mockResolvedValue([collab]);

    const result = await executeQuery(query, {}, researcherToken);
    expect(result.errors).toBeUndefined();
    expect(result.data.projectCollaborators).toEqual([{ id: 7 }]);
  });

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user lacks permission on the project', async () => {
    mockHasPermissionOnProject.mockResolvedValue(false);
    const result = await executeQuery(query, {}, researcherToken);
    expect(result.errors[0].message).toEqual('Forbidden');
  });

  it('returns a 500 when an unexpected error occurs', async () => {
    jest.spyOn(Project, 'findById').mockRejectedValue(new Error('Error!'));
    const result = await executeQuery(query, {}, researcherToken);
    expect(result.errors[0].message).toEqual('Something went wrong');
  });
});

describe('removeProjectCollaborator mutation', () => {
  const query = `mutation { removeProjectCollaborator(projectCollaboratorId: 7) { id } }`;

  it('returns a 401 when unauthenticated', async () => {
    const result = await executeQuery(query, {}, null);
    expect(result.errors[0].message).toEqual('Unauthorized');
  });

  it('returns a 403 when the user lacks permission on the project', async () => {
    jest.spyOn(ProjectCollaborator, 'findById').mockResolvedValue(new ProjectCollaborator({ id: 7, projectId: 2 }));
    mockHasPermissionOnProject.mockResolvedValue(false);
    const result = await executeQuery(query, {}, researcherToken);
    expect(result.errors[0].message).toEqual('Forbidden');
  });
});
