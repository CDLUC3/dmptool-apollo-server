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

const { resolvers } = await import('../researchDomain.js');
const { ResearchDomain } = await import('../../models/ResearchDomain.js');

/* eslint-disable @typescript-eslint/no-explicit-any */
const query = resolvers.Query as any;

let context;

beforeEach(async () => {
  jest.restoreAllMocks();
  context = await buildMockContextWithToken(logger);
  context.token.role = UserRole.RESEARCHER;
});

const cases: [string, any, string][] = [
  ['topLevelResearchDomains', {}, 'topLevelDomains'],
  ['childResearchDomains', { parentResearchDomainId: 3 }, 'findByParentId'],
  ['researchDomainByURI', { uri: 'http://example.com' }, 'findByURI'],
];

describe.each(cases)('Query.%s', (name, args, method) => {
  it('throws an AuthenticationError without a token', async () => {
    context.token = null;
    await expect(query[name](null, args, context, null)).rejects.toMatchObject({ extensions: { code: 'UNAUTHENTICATED' } });
  });

  it('returns the domains for a logged in user', async () => {
    const expected = [{ id: 1 }];
    const spy = jest.spyOn(ResearchDomain, method as any).mockResolvedValue(expected as any);
    await expect(query[name](null, args, context, null)).resolves.toBe(expected);
    expect(spy).toHaveBeenCalled();
  });

  it('converts unexpected errors into an InternalServerError', async () => {
    jest.spyOn(ResearchDomain, method as any).mockRejectedValue(new Error('boom'));
    const errorSpy = jest.spyOn(context.logger, 'error');
    await expect(query[name](null, args, context, null)).rejects.toThrow('Something went wrong');
    expect(errorSpy).toHaveBeenCalledWith(expect.anything(), expect.stringContaining('Failure in'));
  });
});
