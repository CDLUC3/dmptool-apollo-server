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

const { resolvers } = await import('../memberRole.js');
const { MemberRole } = await import('../../models/MemberRole.js');

const mutation = resolvers.Mutation as any;

let context;
let sqlQuery: jest.Mock<(...args: any[]) => Promise<any>>;

beforeEach(async () => {
  jest.restoreAllMocks();
  context = await buildMockContextWithToken(logger);
  context.token.role = UserRole.SUPERADMIN;
  sqlQuery = jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue([{ insertId: 7 }]);
  context.dataSources.sqlDataSource = { query: sqlQuery };
});

const mutations: [string, any][] = [
  ['addMemberRole', { url: 'u', label: 'l', displayOrder: 1, description: 'd' }],
  ['updateMemberRole', { id: 1, url: 'u', label: 'l', displayOrder: 1, description: 'd' }],
  ['removeMemberRole', { id: 1 }],
];

describe.each(mutations)('Mutation.%s', (name, args) => {
  it('throws an AuthenticationError without a token', async () => {
    context.token = null;
    await expect(mutation[name](null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'UNAUTHENTICATED' } });
    expect(sqlQuery).not.toHaveBeenCalled();
  });

  it('throws Forbidden for an admin that is not a super admin', async () => {
    context.token.role = UserRole.ADMIN;
    await expect(mutation[name](null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
    expect(sqlQuery).not.toHaveBeenCalled();
  });
});

describe('memberRole mutations as super admin', () => {
  it('addMemberRole returns the created role', async () => {
    const created = new MemberRole({ id: 7, label: 'l' });
    jest.spyOn(MemberRole, 'findById').mockResolvedValue(created);
    const args = { url: 'u', label: 'l', displayOrder: 1, description: 'd' };
    await expect(mutation.addMemberRole(null, args, context, null)).resolves.toBe(created);
  });

  it('addMemberRole inserts into the uri column with one placeholder per column', async () => {
    jest.spyOn(MemberRole, 'findById').mockResolvedValue(new MemberRole({ id: 7, label: 'l' }));
    const args = { url: 'u', label: 'l', displayOrder: 1, description: 'd' };
    await mutation.addMemberRole(null, args, context, null);
    const [, sql, vals] = sqlQuery.mock.calls[0];
    expect(sql).toContain('(uri, label, description, displayOrder, createdById, modifiedById)');
    expect(sql.match(/\?/g)).toHaveLength(vals.length);
    expect(vals).toEqual(['u', 'l', 'd', '1', context.token.id.toString(), context.token.id.toString()]);
  });

  it('updateMemberRole issues valid SQL with matching placeholders', async () => {
    jest.spyOn(MemberRole, 'findById').mockResolvedValue(new MemberRole({ id: 1, label: 'l' }));
    const args = { id: 1, url: 'u', label: 'l', displayOrder: 1, description: 'd' };
    await mutation.updateMemberRole(null, args, context, null);
    const [, sql, vals] = sqlQuery.mock.calls[0];
    expect(sql).not.toContain(')');
    expect(sql).toContain('uri = ?');
    expect(sql.match(/\?/g)).toHaveLength(vals.length);
  });

  it('addMemberRole returns an error when the role cannot be found', async () => {
    jest.spyOn(MemberRole, 'findById').mockResolvedValue(null);
    const args = { url: 'u', label: 'l', displayOrder: 1, description: 'd' };
    const result = await mutation.addMemberRole(null, args, context, null);
    expect(result.errors.general).toEqual('Unable to create MemberRole');
  });

  it('updateMemberRole returns the role', async () => {
    const role = new MemberRole({ id: 1, label: 'l' });
    jest.spyOn(MemberRole, 'findById').mockResolvedValue(role);
    const args = { id: 1, url: 'u', label: 'l', displayOrder: 1, description: 'd' };
    await expect(mutation.updateMemberRole(null, args, context, null)).resolves.toBe(role);
  });

  it('removeMemberRole returns the original role', async () => {
    const role = new MemberRole({ id: 1, label: 'l' });
    jest.spyOn(MemberRole, 'findById').mockResolvedValue(role);
    await expect(mutation.removeMemberRole(null, { id: 1 }, context, null)).resolves.toBe(role);
    expect(sqlQuery).toHaveBeenCalled();
  });

  it('converts unexpected errors into an InternalServerError', async () => {
    jest.spyOn(MemberRole, 'findById').mockRejectedValue(new Error('boom'));
    await expect(mutation.removeMemberRole(null, { id: 1 }, context, null)).rejects.toThrow('Something went wrong');
  });
});
