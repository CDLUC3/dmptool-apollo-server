import {
  GraphQLObjectType,
  getNamedType,
  buildASTSchema,
} from 'graphql';
import { typeDefs } from '../../schema.js';

const schema = buildASTSchema(typeDefs);

describe('UserSummary GraphQL type', () => {
  it('only exposes minimal, non-traversable user fields', () => {
    const summary = schema.getType('UserSummary') as GraphQLObjectType;
    expect(summary).toBeDefined();
    expect(Object.keys(summary.getFields()).sort()).toEqual(
      ['affiliation', 'email', 'givenName', 'id', 'role', 'surName']
    );
  });

  it('is the only user type reachable from chained (non-root) fields', () => {
    const rootTypes = [
      schema.getQueryType()?.name,
      schema.getMutationType()?.name,
    ];
    const offenders: string[] = [];

    Object.values(schema.getTypeMap()).forEach((type) => {
      if (
        !(type instanceof GraphQLObjectType) ||
        type.name.startsWith('__') ||
        rootTypes.includes(type.name)
      ) {
        return;
      }
      Object.values(type.getFields()).forEach((field) => {
        if (getNamedType(field.type).name === 'User') {
          offenders.push(`${type.name}.${field.name}`);
        }
      });
    });

    // The full User type may only be returned by root queries/mutations
    // and the admin-only UserSearchResults wrapper
    expect(offenders).toEqual(['UserSearchResults.items']);
  });
});
