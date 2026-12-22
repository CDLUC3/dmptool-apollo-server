import { jest } from '@jest/globals';
import type { MyContext } from '../../context.js';
import type { Affiliation as AffiliationType } from '../../models/Affiliation.js';
import type { UserEmail as UserEmailType } from '../../models/UserEmail.js';
import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({ buildContext: jest.fn() }));
jest.unstable_mockModule('../../datasources/cache.js', () => ({
  Cache: { getInstance: jest.fn() },
}));

const { resolvers } = await import('../user.js');
const { Affiliation } = await import('../../models/Affiliation.js');
const { UserEmail } = await import('../../models/UserEmail.js');

describe('UserSummary chained resolvers', () => {
  const context = { token: { id: 1 }, logger: { error: jest.fn() } } as unknown as MyContext;
  const summary = resolvers.UserSummary as unknown as Record<string, (...args: unknown[]) => Promise<unknown>>;

  afterEach(() => jest.restoreAllMocks());

  it('does not define fields that expose protected user data', () => {
    expect(Object.keys(summary).sort()).toEqual(['affiliation', 'email']);
  });

  it('affiliation returns null when the user has no affiliationId', async () => {
    const spy = jest.spyOn(Affiliation, 'findByURI');
    expect(await summary.affiliation({ id: 1 }, {}, context)).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('affiliation looks up the affiliation by URI', async () => {
    const affiliation = { uri: 'https://ror.org/abc' };
    const spy = jest.spyOn(Affiliation, 'findByURI').mockResolvedValue(affiliation as AffiliationType);
    const result = await summary.affiliation({ id: 1, affiliationId: affiliation.uri }, {}, context);
    expect(result).toEqual(affiliation);
    expect(spy).toHaveBeenCalledWith('Chained UserSummary.affiliation', context, affiliation.uri);
  });

  it('email returns the primary email address', async () => {
    const spy = jest.spyOn(UserEmail, 'findPrimaryByUserId').mockResolvedValue({ email: 'a@example.com' } as UserEmailType);
    expect(await summary.email({ id: 5 }, {}, context)).toEqual('a@example.com');
    expect(spy).toHaveBeenCalledWith('Chained UserSummary.email', context, 5);
  });

  it('email returns null when there is no primary email or no id', async () => {
    jest.spyOn(UserEmail, 'findPrimaryByUserId').mockResolvedValue(null);
    expect(await summary.email({ id: 5 }, {}, context)).toBeNull();
    expect(await summary.email({}, {}, context)).toBeNull();
  });
});
