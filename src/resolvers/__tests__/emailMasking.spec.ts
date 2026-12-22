import { jest } from '@jest/globals';
import { buildASTSchema, GraphQLObjectType } from 'graphql';
import type { MyContext } from '../../context.js';
import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({ buildContext: jest.fn() }));
jest.unstable_mockModule('../../datasources/cache.js', () => ({
  Cache: { getInstance: jest.fn() },
}));

const { typeDefs } = await import('../../schema.js');
const { resolvers } = await import('../../resolver.js');
const { ProjectMember } = await import('../../models/Member.js');
const { User } = await import('../../models/User.js');
const { UserEmail } = await import('../../models/UserEmail.js');

type Resolver = (...args: unknown[]) => unknown;
const typeResolvers = resolvers as unknown as Record<string, Record<string, Resolver>>;

const anonymous = { token: null, logger: { error: jest.fn() } } as unknown as MyContext;
const authed = { token: { id: 1 }, logger: { error: jest.fn() } } as unknown as MyContext;
const email = 'robin@example.com';
const masked = 'r*****n@example.com';

describe('email masking', () => {
  afterEach(() => jest.restoreAllMocks());

  it('has a resolver for every email field in the schema', () => {
    const schema = buildASTSchema(typeDefs);
    const rootTypes = [schema.getQueryType()?.name, schema.getMutationType()?.name];
    const missing: string[] = [];

    Object.values(schema.getTypeMap()).forEach((type) => {
      if (!(type instanceof GraphQLObjectType) || type.name.startsWith('__') || type.name.endsWith('Errors')
        || rootTypes.includes(type.name)) return;

      Object.keys(type.getFields())
        .filter((name) => /email/i.test(name) && name !== 'ssoEmailDomains')
        .forEach((name) => {
          if (typeof typeResolvers[type.name]?.[name] !== 'function') missing.push(`${type.name}.${name}`);
        });
    });

    expect(missing).toEqual([]);
  });

  it.each([
    ['ProjectMember', 'email'],
    ['ProjectCollaborator', 'email'],
    ['TemplateCollaborator', 'email'],
    ['CollaboratorSearchResult', 'email'],
    ['ExternalMember', 'email'],
    ['UserEmail', 'email'],
    ['Affiliation', 'contactEmail'],
  ])('%s.%s is masked when unauthenticated and visible when authenticated', async (type, field) => {
    const parent = { id: 1, email, contactEmail: email };
    expect(await typeResolvers[type][field](parent, {}, anonymous)).toEqual(masked);
    expect(await typeResolvers[type][field](parent, {}, authed)).toEqual(email);
  });

  it('Affiliation.feedbackEmails masks every email when unauthenticated', async () => {
    const parent = { feedbackEmails: [email] };
    expect(await typeResolvers.Affiliation.feedbackEmails(parent, {}, anonymous)).toEqual([masked]);
    expect(await typeResolvers.Affiliation.feedbackEmails(parent, {}, authed)).toEqual([email]);
  });

  it.each(['User', 'UserSummary'])('%s.email is masked when unauthenticated', async (type) => {
    jest.spyOn(UserEmail, 'findPrimaryByUserId').mockResolvedValue({ email } as never);
    expect(await typeResolvers[type].email({ id: 1 }, {}, anonymous)).toEqual(masked);
    expect(await typeResolvers[type].email({ id: 1 }, {}, authed)).toEqual(email);
  });

  it('masks emails reached through public, registered plans when unauthenticated', async () => {
    jest.spyOn(UserEmail, 'findPrimaryByUserId').mockResolvedValue({ email } as never);
    jest.spyOn(User, 'findById').mockImplementation(async () => ({ id: 1 }) as never);
    jest.spyOn(ProjectMember, 'findById').mockImplementation(async () => ({ id: 3, email }) as never);
    const plan = { id: 9, createdById: 1, registered: '2026-01-01', visibility: 'PUBLIC' };

    const creator = await typeResolvers.Plan.planCreator(plan, {}, anonymous);
    expect(await typeResolvers.UserSummary.email(creator, {}, anonymous)).toEqual(masked);

    const searchCreator = await typeResolvers.PlanSearchResult.planCreator(plan, {}, anonymous);
    expect(await typeResolvers.UserSummary.email(searchCreator, {}, anonymous)).toEqual(masked);

    const member = await typeResolvers.PlanMember.projectMember({ planId: 9, projectMemberId: 3 }, {}, anonymous);
    expect(await typeResolvers.ProjectMember.email(member, {}, anonymous)).toEqual(masked);
  });
});
