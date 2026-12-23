/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type */

import { jest } from '@jest/globals';
import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const mockHasPermissionOnProject = jest.fn<(...args: any[]) => Promise<boolean>>();
jest.unstable_mockModule('../../services/projectService.js', () => ({ hasPermissionOnProject: mockHasPermissionOnProject }));

const { resolvers } = await import('../user.js');
const { Plan } = await import('../../models/Plan.js');
const { Project } = await import('../../models/Project.js');

const context = { token: { id: 8 }, logger: { error: jest.fn() } } as any;
const plansField = resolvers.User.plans as Function;

describe('User.plans authorization', () => {
  afterEach(() => jest.restoreAllMocks());

  it('returns only plans whose projects the current user can access', async () => {
    const visiblePlan = { id: 1, projectId: 11 };
    const hiddenPlan = { id: 2, projectId: 22 };
    jest.spyOn(Plan, 'findByUserId').mockResolvedValue([visiblePlan, hiddenPlan] as any);
    jest.spyOn(Project, 'findById').mockImplementation(async (_ref, _ctx, id) => ({ id } as any));
    mockHasPermissionOnProject.mockImplementation(async (_ctx, project) => project.id === 11);

    await expect(plansField({ id: 4 }, {}, context)).resolves.toEqual([visiblePlan]);
    expect(mockHasPermissionOnProject).toHaveBeenCalledTimes(2);
  });

  it('omits plans whose project no longer exists', async () => {
    const plan = { id: 1, projectId: 11 };
    jest.spyOn(Plan, 'findByUserId').mockResolvedValue([plan] as any);
    jest.spyOn(Project, 'findById').mockResolvedValue(null);

    await expect(plansField({ id: 4 }, {}, context)).resolves.toEqual([]);
    expect(mockHasPermissionOnProject).not.toHaveBeenCalled();
  });
});
