/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';
import { parse } from 'graphql';
import { InMemoryStore } from 'graphql-rate-limit';
import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const { logger } = await import('../../logger.js');
const { securityConfig } = await import('../../config/securityConfig.js');
const { rateLimitPlugin, CacheRateLimitStore, identifyCaller, rootFieldNames } = await import('../rateLimit.js');

const run = async (plugin: any, query: string, token: any = { id: 1 }, ip?: string) => {
  const document = parse(query);
  const operation = document.definitions.find((d: any) => d.kind === 'OperationDefinition');
  const listener = await plugin.requestDidStart({});
  return listener.didResolveOperation({
    document,
    operation,
    contextValue: { token },
    request: { http: { headers: new Map(ip ? [['x-forwarded-for', ip]] : []) } },
  });
};

beforeEach(() => {
  securityConfig.rateLimit.maxQueries = 2;
  securityConfig.rateLimit.maxMutations = 1;
  securityConfig.rateLimit.window = '1m';
});

describe('rateLimitPlugin', () => {
  it('allows calls up to the limit and then throws a 429 RATE_LIMITED error', async () => {
    const plugin = rateLimitPlugin(logger, new InMemoryStore());
    await run(plugin, '{ me { id } }');
    await run(plugin, '{ me { id } }');
    await expect(run(plugin, '{ me { id } }')).rejects.toMatchObject({
      extensions: { code: 'RATE_LIMITED', http: { status: 429 } },
    });
  });

  it('limits each root field and each caller separately', async () => {
    const plugin = rateLimitPlugin(logger, new InMemoryStore());
    await run(plugin, '{ me { id } }');
    await run(plugin, '{ me { id } }');
    await run(plugin, '{ projects { id } }');
    await run(plugin, '{ me { id } }', { id: 2 });
    await expect(run(plugin, '{ me { id } }')).rejects.toThrow("'me'");
  });

  it('counts aliases and fragments as separate calls', async () => {
    const plugin = rateLimitPlugin(logger, new InMemoryStore());
    await expect(run(plugin, '{ a: me { id } b: me { id } c: me { id } }')).rejects.toThrow("'me'");
  });

  it('applies the mutation limit to mutations', async () => {
    const plugin = rateLimitPlugin(logger, new InMemoryStore());
    await run(plugin, 'mutation { addProject { id } }');
    await expect(run(plugin, 'mutation { addProject { id } }')).rejects.toThrow("'addProject'");
  });

  it('does not limit introspection fields', async () => {
    const plugin = rateLimitPlugin(logger, new InMemoryStore());
    for (let i = 0; i < 5; i++) await run(plugin, '{ __typename }');
  });

  it('identifies unauthenticated callers by IP address', async () => {
    const plugin = rateLimitPlugin(logger, new InMemoryStore());
    await run(plugin, '{ me { id } }', null, '1.1.1.1');
    await run(plugin, '{ me { id } }', null, '1.1.1.1');
    await run(plugin, '{ me { id } }', null, '2.2.2.2');
    await expect(run(plugin, '{ me { id } }', null, '9.9.9.9, 1.1.1.1')).rejects.toThrow("'me'");
  });

  it('fails open when the limiter throws', async () => {
    const store = new InMemoryStore();
    jest.spyOn(store, 'getForIdentity').mockImplementation(() => { throw new Error('boom'); });
    const plugin = rateLimitPlugin(logger, store);
    await expect(run(plugin, '{ me { id } }')).resolves.toBeUndefined();
  });
});

describe('identifyCaller', () => {
  it('uses the user id, then the last forwarded address, then unknown', () => {
    expect(identifyCaller({ id: 5 } as any)).toEqual('user:5');
    expect(identifyCaller(null, '1.1.1.1, 2.2.2.2')).toEqual('ip:2.2.2.2');
    expect(identifyCaller(null)).toEqual('ip:unknown');
  });
});

describe('rootFieldNames', () => {
  it('collects root fields through fragments', () => {
    const doc: any = parse('query { me { id } ...F } fragment F on Query { projects { id } }');
    const op = doc.definitions[0];
    expect(rootFieldNames(op, { F: doc.definitions[1] })).toEqual(['me', 'projects']);
  });
});

describe('CacheRateLimitStore', () => {
  const identity = { contextIdentity: 'user:1', fieldIdentity: 'me' };

  it('stores timestamps under a hash-tagged key with a ttl in seconds', async () => {
    const cache: any = { get: jest.fn().mockResolvedValue('[1,2]' as never), set: jest.fn().mockResolvedValue(undefined as never) };
    const store = new CacheRateLimitStore(cache, logger);
    await expect(store.getForIdentity(identity)).resolves.toEqual([1, 2]);
    await store.setForIdentity(identity, [1, 2], 60000);
    expect(cache.get).toHaveBeenCalledWith('{rateLimit}:user:1:me');
    expect(cache.set).toHaveBeenCalledWith('{rateLimit}:user:1:me', '[1,2]', { ttl: 60 });
  });

  it('returns an empty list when nothing is cached or the cache fails', async () => {
    const cache: any = { get: jest.fn(), set: jest.fn() };
    const store = new CacheRateLimitStore(cache, logger);
    cache.get.mockResolvedValue(undefined as never);
    await expect(store.getForIdentity(identity)).resolves.toEqual([]);
    cache.get.mockRejectedValue(new Error('down') as never);
    cache.set.mockRejectedValue(new Error('down') as never);
    await expect(store.getForIdentity(identity)).resolves.toEqual([]);
    await expect(store.setForIdentity(identity, [1])).resolves.toBeUndefined();
  });
});
