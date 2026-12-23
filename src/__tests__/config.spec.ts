/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApolloServer } from '@apollo/server';
import { mockAppConfigs, mockAppLogger } from './mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const { generalConfig } = await import('../config/generalConfig.js');
const { securityConfig } = await import('../config/securityConfig.js');
const { validationRules } = await import('../config.js');

const typeDefs = 'type Query { hello: String, nested: Query }';
const resolvers = { Query: { hello: () => 'hi', nested: () => ({}) } };

const execute = async (query: string) => {
  const server = new ApolloServer({ typeDefs, resolvers, validationRules: validationRules() });
  await server.start();
  const res = await server.executeOperation({ query });
  await server.stop();
  return (res.body as any).singleResult;
};

afterEach(() => {
  generalConfig.env = 'dev';
  securityConfig.maxQueryDepth = 12;
});

describe('validationRules', () => {
  it('allows introspection outside of production', async () => {
    generalConfig.env = 'stg';
    const result = await execute('{ __schema { queryType { name } } }');
    expect(result.errors).toBeUndefined();
  });

  it('blocks schema introspection in production', async () => {
    generalConfig.env = 'prd';
    const result = await execute('{ __schema { queryType { name } } }');
    expect(result.errors[0].message).toContain('introspection');
    expect((await execute('{ hello }')).data).toEqual({ hello: 'hi' });
  });

  it('rejects queries that are too deep in every environment', async () => {
    securityConfig.maxQueryDepth = 2;
    const result = await execute('{ nested { nested { hello } } }');
    expect(result.errors[0].message).toContain('maximum query depth of 2');
    expect((await execute('{ nested { hello } }')).errors).toBeUndefined();
  });
});
