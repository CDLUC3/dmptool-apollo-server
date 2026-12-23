/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));

const mockHasPermissionOnSection = jest.fn<(...args: any[]) => Promise<boolean>>();
jest.unstable_mockModule('../../services/sectionService.js', () => ({
  hasPermissionOnSection: mockHasPermissionOnSection,
}));

const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { UserRole } = await import('../../models/User.js');

const { resolvers } = await import('../tag.js');
const { Tag } = await import('../../models/Tag.js');
const { Section } = await import('../../models/Section.js');

/* eslint-disable @typescript-eslint/no-explicit-any */
const query = resolvers.Query as any;
const mutation = resolvers.Mutation as any;

let context;

beforeEach(async () => {
  jest.restoreAllMocks();
  context = await buildMockContextWithToken(logger);
  context.token.role = UserRole.SUPERADMIN;
});

describe('Query.tagsBySectionId', () => {
  it('throws an AuthenticationError without a token', async () => {
    context.token = null;
    await expect(query.tagsBySectionId(null, { sectionId: 1 }, context, null))
      .rejects.toMatchObject({ extensions: { code: 'UNAUTHENTICATED' } });
  });

  it('throws NotFound when the section does not exist', async () => {
    jest.spyOn(Section, 'findById').mockResolvedValue(null);
    await expect(query.tagsBySectionId(null, { sectionId: 1 }, context, null)).rejects.toThrow('Section not found');
  });

  it('throws Forbidden without permission on the section', async () => {
    jest.spyOn(Section, 'findById').mockResolvedValue({ templateId: 2 } as any);
    mockHasPermissionOnSection.mockResolvedValue(false);
    await expect(query.tagsBySectionId(null, { sectionId: 1 }, context, null))
      .rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });

  it('returns the tags when permitted', async () => {
    const tags = [{ id: 1 }];
    jest.spyOn(Section, 'findById').mockResolvedValue({ templateId: 2 } as any);
    mockHasPermissionOnSection.mockResolvedValue(true);
    jest.spyOn(Tag, 'findBySectionId').mockResolvedValue(tags as any);
    await expect(query.tagsBySectionId(null, { sectionId: 1 }, context, null)).resolves.toBe(tags);
  });
});

const mutations: [string, any][] = [
  ['addTag', { name: 'n', description: 'd' }],
  ['updateTag', { tagId: 1, name: 'n', description: 'd' }],
  ['removeTag', { tagId: 1 }],
];

describe.each(mutations)('Mutation.%s', (name, args) => {
  it('throws an AuthenticationError without a token', async () => {
    context.token = null;
    await expect(mutation[name](null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'UNAUTHENTICATED' } });
  });

  it('throws Forbidden for an admin that is not a super admin', async () => {
    context.token.role = UserRole.ADMIN;
    await expect(mutation[name](null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
});

describe('tag mutations as super admin', () => {
  it('addTag returns the created tag', async () => {
    const created = new Tag({ id: 5, name: 'n', description: 'd' });
    jest.spyOn(Tag.prototype, 'create').mockResolvedValue(created);
    await expect(mutation.addTag(null, { name: 'n', description: 'd' }, context, null)).resolves.toBe(created);
  });

  it('addTag returns errors when creation fails', async () => {
    jest.spyOn(Tag.prototype, 'create').mockResolvedValue(null);
    const result = await mutation.addTag(null, { name: 'n', description: 'd' }, context, null);
    expect(result.errors.general).toEqual('Unable to create tag');
  });

  it('updateTag throws NotFound for an unknown tag', async () => {
    jest.spyOn(Tag, 'findById').mockResolvedValue(null);
    await expect(mutation.updateTag(null, { tagId: 1, name: 'n' }, context, null)).rejects.toMatchObject({ extensions: { code: 'NOT_FOUND' } });
  });

  it('updateTag returns the updated tag', async () => {
    const updated = new Tag({ id: 1, name: 'new', description: 'd' });
    jest.spyOn(Tag, 'findById').mockResolvedValue(new Tag({ id: 1, name: 'old', description: 'd' }));
    jest.spyOn(Tag.prototype, 'update').mockResolvedValue(updated);
    await expect(mutation.updateTag(null, { tagId: 1, name: 'new' }, context, null)).resolves.toBe(updated);
  });

  it('removeTag throws NotFound for an unknown tag', async () => {
    jest.spyOn(Tag, 'findById').mockResolvedValue(null);
    await expect(mutation.removeTag(null, { tagId: 1 }, context, null)).rejects.toMatchObject({ extensions: { code: 'NOT_FOUND' } });
  });

  it('removeTag returns the removed tag', async () => {
    const removed = new Tag({ id: 1, name: 'n', description: 'd' });
    jest.spyOn(Tag, 'findById').mockResolvedValue(removed);
    jest.spyOn(Tag.prototype, 'delete').mockResolvedValue(removed);
    await expect(mutation.removeTag(null, { tagId: 1 }, context, null)).resolves.toBe(removed);
  });

  it('converts unexpected errors into an InternalServerError', async () => {
    jest.spyOn(Tag, 'findById').mockRejectedValue(new Error('boom'));
    await expect(mutation.removeTag(null, { tagId: 1 }, context, null)).rejects.toThrow('Something went wrong');
  });
});
