/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));

const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { UserRole } = await import('../../models/User.js');

const mockHasPermissionOnGuidanceGroup = jest.fn<(...args: any[]) => Promise<boolean>>();
const mockMarkGuidanceGroupAsDirty = jest.fn<(...args: any[]) => Promise<void>>();
const mockPublish = jest.fn<(...args: any[]) => Promise<boolean>>();
const mockUnpublish = jest.fn<(...args: any[]) => Promise<boolean>>();
jest.unstable_mockModule('../../services/guidanceService.js', () => ({
  hasPermissionOnGuidanceGroup: mockHasPermissionOnGuidanceGroup,
  markGuidanceGroupAsDirty: mockMarkGuidanceGroupAsDirty,
  publishGuidanceGroup: mockPublish,
  unpublishGuidanceGroup: mockUnpublish,
}));

const { resolvers } = await import('../guidanceGroup.js');
const { GuidanceGroup } = await import('../../models/GuidanceGroup.js');

const query = resolvers.Query as any;
const mutation = resolvers.Mutation as any;

let context;

beforeEach(async () => {
  jest.resetAllMocks();
  context = await buildMockContextWithToken(logger);
  context.token.role = UserRole.ADMIN;
  context.token.affiliationId = 'https://ror.org/aff';
  mockHasPermissionOnGuidanceGroup.mockResolvedValue(true);
});

const publishedGroup = () => new GuidanceGroup({ id: 3, affiliationId: 'https://ror.org/aff', latestPublishedDate: '2025-01-01' });
const draftGroup = () => new GuidanceGroup({ id: 4, affiliationId: 'https://ror.org/aff' });

const unauthenticatedCases: [string, any, any][] = [
  ['Query', 'guidanceGroups', { affiliationId: 'a' }],
  ['Query', 'guidanceGroup', { guidanceGroupId: 3 }],
  ['Mutation', 'addGuidanceGroup', { input: { name: 'n' } }],
  ['Mutation', 'updateGuidanceGroup', { input: { guidanceGroupId: 3 } }],
  ['Mutation', 'removeGuidanceGroup', { guidanceGroupId: 3 }],
  ['Mutation', 'publishGuidanceGroup', { guidanceGroupId: 3 }],
  ['Mutation', 'unpublishGuidanceGroup', { guidanceGroupId: 3 }],
];

describe.each(unauthenticatedCases)('%s.%s', (type, name, args) => {
  const fn = (): any => ((type === 'Query' ? query : mutation) as any)[name];

  it('throws an AuthenticationError without a token', async () => {
    context.token = null;
    await expect(fn()(null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'UNAUTHENTICATED' } });
  });

  it('converts unexpected errors into an InternalServerError', async () => {
    jest.spyOn(GuidanceGroup, 'findByAffiliationId').mockRejectedValue(new Error('boom'));
    jest.spyOn(GuidanceGroup, 'findById').mockRejectedValue(new Error('boom'));
    mockHasPermissionOnGuidanceGroup.mockRejectedValue(new Error('boom'));
    jest.spyOn(GuidanceGroup.prototype, 'create').mockRejectedValue(new Error('boom'));
    await expect(fn()(null, args, context, null)).rejects.toThrow('Something went wrong');
  });
});

describe.each(unauthenticatedCases.filter(c => ['updateGuidanceGroup', 'removeGuidanceGroup', 'publishGuidanceGroup', 'unpublishGuidanceGroup'].includes(c[1])))(
  '%s.%s admin gate', (_type, name, args) => {
    it('throws Forbidden for a researcher', async () => {
      context.token.role = UserRole.RESEARCHER;
      await expect(mutation[name](null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
    });

    it('throws Forbidden for an admin without permission on the group', async () => {
      mockHasPermissionOnGuidanceGroup.mockResolvedValue(false);
      await expect(mutation[name](null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
    });

    it('throws NotFound when the group does not exist', async () => {
      jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(null);
      await expect(mutation[name](null, args, context, null)).rejects.toThrow('GuidanceGroup not found');
    });
  }
);

describe('Query.guidanceGroups', () => {
  it('returns only published groups for a researcher', async () => {
    context.token.role = UserRole.RESEARCHER;
    jest.spyOn(GuidanceGroup, 'findByAffiliationId').mockResolvedValue([publishedGroup(), draftGroup()]);
    const result = await query.guidanceGroups(null, { affiliationId: 'https://ror.org/aff' }, context, null);
    expect(result.map(g => g.id)).toEqual([3]);
  });

  it('returns all groups for an admin of the affiliation', async () => {
    jest.spyOn(GuidanceGroup, 'findByAffiliationId').mockResolvedValue([publishedGroup(), draftGroup()]);
    const result = await query.guidanceGroups(null, { affiliationId: 'https://ror.org/aff' }, context, null);
    expect(result).toHaveLength(2);
  });

  it('returns only published groups for an admin of another affiliation', async () => {
    jest.spyOn(GuidanceGroup, 'findByAffiliationId').mockResolvedValue([publishedGroup(), draftGroup()]);
    const result = await query.guidanceGroups(null, { affiliationId: 'https://ror.org/other' }, context, null);
    expect(result).toHaveLength(1);
  });

  it('returns all groups for a super admin', async () => {
    context.token.role = UserRole.SUPERADMIN;
    jest.spyOn(GuidanceGroup, 'findByAffiliationId').mockResolvedValue([publishedGroup(), draftGroup()]);
    const result = await query.guidanceGroups(null, { affiliationId: 'https://ror.org/other' }, context, null);
    expect(result).toHaveLength(2);
  });
});

describe('Query.guidanceGroup', () => {
  it('throws NotFound for a missing group', async () => {
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(null);
    await expect(query.guidanceGroup(null, { guidanceGroupId: 3 }, context, null)).rejects.toThrow('GuidanceGroup not found');
  });

  it('returns a published group to a researcher', async () => {
    context.token.role = UserRole.RESEARCHER;
    const group = publishedGroup();
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);
    await expect(query.guidanceGroup(null, { guidanceGroupId: 3 }, context, null)).resolves.toBe(group);
  });

  it('throws Forbidden for an unpublished group when the user is a researcher', async () => {
    context.token.role = UserRole.RESEARCHER;
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(draftGroup());
    await expect(query.guidanceGroup(null, { guidanceGroupId: 4 }, context, null))
      .rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });

  it('returns an unpublished group to an admin with permission', async () => {
    const group = draftGroup();
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);
    await expect(query.guidanceGroup(null, { guidanceGroupId: 4 }, context, null)).resolves.toBe(group);
  });
});

describe('Mutation.addGuidanceGroup', () => {
  it('throws Forbidden for a researcher', async () => {
    context.token.role = UserRole.RESEARCHER;
    await expect(mutation.addGuidanceGroup(null, { input: { name: 'n' } }, context, null))
      .rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });

  it('uses the admin\'s affiliation', async () => {
    const created = new GuidanceGroup({ id: 9, name: 'n' });
    const create = jest.spyOn(GuidanceGroup.prototype, 'create').mockResolvedValue(created);
    await expect(mutation.addGuidanceGroup(null, { input: { name: 'n', affiliationId: 'https://ror.org/other' } }, context, null))
      .resolves.toBe(created);
    expect(create).toHaveBeenCalled();
  });

  it('returns an error when creation fails', async () => {
    jest.spyOn(GuidanceGroup.prototype, 'create').mockResolvedValue(new GuidanceGroup({}));
    const result = await mutation.addGuidanceGroup(null, { input: { name: 'n' } }, context, null);
    expect(result.errors.general).toEqual('Unable to create the guidance group');
  });

  it('throws Forbidden when the admin has no affiliation', async () => {
    context.token.affiliationId = null;
    await expect(mutation.addGuidanceGroup(null, { input: { name: 'n' } }, context, null))
      .rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
});

describe('guidance group mutations as an admin with permission', () => {
  it('updateGuidanceGroup updates and marks the group dirty', async () => {
    const group = draftGroup();
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);
    jest.spyOn(GuidanceGroup.prototype, 'update').mockResolvedValue(group);
    const input = { guidanceGroupId: 4, name: 'new', description: 'd', bestPractice: true, optionalSubset: true };
    await expect(mutation.updateGuidanceGroup(null, { input }, context, null)).resolves.toBe(group);
    expect(group.name).toEqual('new');
    expect(mockMarkGuidanceGroupAsDirty).toHaveBeenCalled();
  });

  it('updateGuidanceGroup returns an error when the update fails', async () => {
    const group = draftGroup();
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);
    jest.spyOn(GuidanceGroup.prototype, 'update').mockResolvedValue(new GuidanceGroup({}));
    const result = await mutation.updateGuidanceGroup(null, { input: { guidanceGroupId: 4 } }, context, null);
    expect(result.errors.general).toEqual('Unable to update the guidance group');
  });

  it('removeGuidanceGroup returns the deleted group', async () => {
    const group = draftGroup();
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);
    jest.spyOn(GuidanceGroup.prototype, 'delete').mockResolvedValue(group);
    await expect(mutation.removeGuidanceGroup(null, { guidanceGroupId: 4 }, context, null)).resolves.toBe(group);
  });

  it('removeGuidanceGroup returns an error when the delete fails', async () => {
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(draftGroup());
    jest.spyOn(GuidanceGroup.prototype, 'delete').mockResolvedValue(null);
    const result = await mutation.removeGuidanceGroup(null, { guidanceGroupId: 4 }, context, null);
    expect(result.errors.general).toEqual('Unable to delete the guidance group');
  });

  it('publishGuidanceGroup returns the refreshed group', async () => {
    const group = draftGroup();
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);
    mockPublish.mockResolvedValue(true);
    await expect(mutation.publishGuidanceGroup(null, { guidanceGroupId: 4 }, context, null)).resolves.toBe(group);
  });

  it('publishGuidanceGroup returns an error when publishing fails', async () => {
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(draftGroup());
    mockPublish.mockResolvedValue(false);
    const result = await mutation.publishGuidanceGroup(null, { guidanceGroupId: 4 }, context, null);
    expect(result.errors.general).toEqual('Unable to publish the guidance group');
  });

  it('unpublishGuidanceGroup returns the group', async () => {
    const group = draftGroup();
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);
    mockUnpublish.mockResolvedValue(true);
    await expect(mutation.unpublishGuidanceGroup(null, { guidanceGroupId: 4 }, context, null)).resolves.toBe(group);
  });

  it('unpublishGuidanceGroup returns an error when unpublishing fails', async () => {
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(draftGroup());
    mockUnpublish.mockResolvedValue(false);
    const result = await mutation.unpublishGuidanceGroup(null, { guidanceGroupId: 4 }, context, null);
    expect(result.errors.general).toEqual('Unable to unpublish the guidance group');
  });
});
