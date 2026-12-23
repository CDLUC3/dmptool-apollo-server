/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApolloServer } from "@apollo/server";
import casual from "casual";
import assert from "assert";
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';
import { MyContext } from "../../context.js";

mockAppConfigs();
mockAppLogger();

// Mock the plan fetch/authorization step so these tests focus on the `readOnly`
// flag. The rest of planService (including canCurrentUserEditPlanAnswers) is real.
const mockGetPlanAndCheckAuthorization = jest.fn<(...args: any[]) => Promise<any>>();
const actualPlanService = await import('../../services/planService.js');
jest.unstable_mockModule('../../services/planService.js', () => ({
  ...actualPlanService,
  getPlanAndCheckAuthorization: mockGetPlanAndCheckAuthorization,
}));

const { typeDefs } = await import("../../schema.js");
const { resolvers } = await import("../../resolver.js");
const { buildContext, mockToken } = await import("../../__mocks__/context.js");
const { logger } = await import("../../logger.js");
const { UserRole } = await import("../../models/User.js");
const { Plan } = await import("../../models/Plan.js");
const { Project } = await import("../../models/Project.js");
const {
  ProjectCollaborator,
  ProjectCollaboratorAccessLevel
} = await import("../../models/Collaborator.js");

const PLAN_QUERY = `
  query Plan($planId: Int!) {
    plan(planId: $planId) {
      id
      readOnly
    }
  }
`;

let testServer: ApolloServer<MyContext>;
let plan: any;
let mockFindCollaborator: any;

async function executeQuery(token: any): Promise<any> {
  const context = buildContext(logger, token, null);
  return await testServer.executeOperation({ query: PLAN_QUERY, variables: { planId: plan.id } }, { contextValue: context });
}

beforeEach(() => {
  jest.resetAllMocks();

  testServer = new ApolloServer({ typeDefs, resolvers });

  const project = new Project({ id: casual.integer(1, 9999), title: casual.sentence });
  plan = new Plan({ id: casual.integer(1, 9999), projectId: project.id, title: casual.sentence });

  mockGetPlanAndCheckAuthorization.mockResolvedValue({ plan, project });
  mockFindCollaborator = jest.spyOn(ProjectCollaborator, 'findByUserIdAndProjectId').mockResolvedValue(null);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('plan query readOnly', () => {
  it.each([
    ProjectCollaboratorAccessLevel.EDIT,
    ProjectCollaboratorAccessLevel.OWN,
    ProjectCollaboratorAccessLevel.PRIMARY,
  ])('is false for a %s level collaborator', async (accessLevel) => {
    const token = await mockToken();
    mockFindCollaborator.mockResolvedValue(new ProjectCollaborator({ userId: token.id, projectId: plan.projectId, accessLevel }));

    const resp = await executeQuery(token);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors).toBeUndefined();
    expect(resp.body.singleResult.data.plan.readOnly).toBe(false);
    expect(mockFindCollaborator).toHaveBeenCalledWith('plan resolver', expect.anything(), token.id, plan.projectId);
  });

  it('is true for a COMMENT level collaborator', async () => {
    const token = await mockToken();
    mockFindCollaborator.mockResolvedValue(
      new ProjectCollaborator({ userId: token.id, projectId: plan.projectId, accessLevel: ProjectCollaboratorAccessLevel.COMMENT })
    );

    const resp = await executeQuery(token);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.data.plan.readOnly).toBe(true);
  });

  it.each([UserRole.ADMIN, UserRole.SUPERADMIN])('is true for a %s who is not a collaborator', async (role) => {
    const token = await mockToken();
    token.role = role;

    const resp = await executeQuery(token);
    assert(resp.body.kind === 'single');
    expect(resp.body.singleResult.errors).toBeUndefined();
    expect(resp.body.singleResult.data.plan.readOnly).toBe(true);
  });
});
