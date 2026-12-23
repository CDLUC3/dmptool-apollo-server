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

const { resolvers } = await import('../researchOutputTypes.js');
const { ResearchOutputType } = await import('../../models/ResearchOutputType.js');

const mutation = resolvers.Mutation as any;

let context;

beforeEach(async () => {
  jest.restoreAllMocks();
  context = await buildMockContextWithToken(logger);
  context.token.role = UserRole.SUPERADMIN;
});

const mutations: [string, any][] = [
  ['addResearchOutputType', { name: 'n', description: 'd' }],
  ['updateResearchOutputType', { id: 1, name: 'n', description: 'd' }],
  ['removeResearchOutputType', { id: 1 }],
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

describe('research output type mutations as super admin', () => {
  it('addResearchOutputType returns the created type', async () => {
    const created = new ResearchOutputType({ id: 1, name: 'n', description: 'd' });
    jest.spyOn(ResearchOutputType.prototype, 'create').mockResolvedValue(created);
    await expect(mutation.addResearchOutputType(null, { name: 'n', description: 'd' }, context, null)).resolves.toBe(created);
  });

  it('updateResearchOutputType throws NotFound for an unknown type', async () => {
    jest.spyOn(ResearchOutputType, 'findById').mockResolvedValue(null);
    await expect(mutation.updateResearchOutputType(null, { id: 1, name: 'n', description: 'd' }, context, null))
      .rejects.toMatchObject({ extensions: { code: 'NOT_FOUND' } });
  });

  it('updateResearchOutputType returns the updated type', async () => {
    const existing = new ResearchOutputType({ id: 1, name: 'old', description: 'd' });
    jest.spyOn(ResearchOutputType, 'findById').mockResolvedValue(existing);
    jest.spyOn(ResearchOutputType.prototype, 'update').mockResolvedValue(existing);
    const result = await mutation.updateResearchOutputType(null, { id: 1, name: 'new', description: 'x' }, context, null);
    expect(result.name).toEqual('new');
    expect(result.description).toEqual('x');
  });

  it('removeResearchOutputType returns the original type', async () => {
    const existing = new ResearchOutputType({ id: 1, name: 'n', description: 'd' });
    jest.spyOn(ResearchOutputType, 'findById').mockResolvedValue(existing);
    const del = jest.spyOn(ResearchOutputType.prototype, 'delete').mockResolvedValue(existing);
    await expect(mutation.removeResearchOutputType(null, { id: 1 }, context, null)).resolves.toBe(existing);
    expect(del).toHaveBeenCalled();
  });

  it('converts unexpected errors into an InternalServerError', async () => {
    jest.spyOn(ResearchOutputType, 'findById').mockRejectedValue(new Error('boom'));
    await expect(mutation.removeResearchOutputType(null, { id: 1 }, context, null)).rejects.toThrow('Something went wrong');
  });
});
