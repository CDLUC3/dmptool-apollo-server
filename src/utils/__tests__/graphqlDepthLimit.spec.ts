import { buildSchema, parse, validate } from 'graphql';
import { depthLimitRule } from '../graphqlDepthLimit.js';

const schema = buildSchema(`
  type User { id: Int, friends: [User], name: String }
  type Query { me: User }
`);

const errorsFor = (query: string, max: number) =>
  validate(schema, parse(query), [depthLimitRule(max)]);

describe('depthLimitRule', () => {
  it('allows a query at the limit', () => {
    expect(errorsFor('query Q { me { friends { id } } }', 3)).toHaveLength(0);
  });

  it('rejects a query deeper than the limit', () => {
    const errors = errorsFor('query Q { me { friends { friends { id } } } }', 3);
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toEqual("The 'Q' exceeds the maximum query depth of 3");
    expect(errors[0].extensions.code).toEqual('QUERY_TOO_DEEP');
  });

  it('describes anonymous operations', () => {
    const errors = errorsFor('{ me { friends { id } } }', 2);
    expect(errors[0].message).toContain('anonymous operation');
  });

  it('follows fragment spreads and inline fragments', () => {
    const viaSpread = `
      query { me { ...F } }
      fragment F on User { friends { friends { id } } }`;
    const viaInline = 'query { me { ... on User { friends { friends { id } } } } }';
    expect(errorsFor(viaSpread, 3)).toHaveLength(1);
    expect(errorsFor(viaInline, 3)).toHaveLength(1);
    expect(errorsFor(viaSpread, 4)).toHaveLength(0);
  });

  it('ignores introspection fields such as __typename', () => {
    expect(errorsFor('{ me { friends { __typename } } }', 2)).toHaveLength(0);
  });

  it('does not loop forever on cyclic fragments', () => {
    const query = `
      query { me { ...A } }
      fragment A on User { friends { ...B } }
      fragment B on User { friends { ...A } }`;
    expect(() => errorsFor(query, 10)).not.toThrow();
  });
});
