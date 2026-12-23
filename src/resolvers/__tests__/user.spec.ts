/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApolloServer } from "@apollo/server";
import casual from "casual";
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../datasources/cache.js', () => ({
  Cache: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
    clear: jest.fn(),
  })),
}));

jest.unstable_mockModule('../../services/openSearchService.js', () => ({
  openSearchFindWorkByIdentifier: jest.fn(),
  openSearchFindRe3Data: jest.fn(),
  openSearchFindRe3DataByURIs: jest.fn(),
  openSearchFindRe3DataSubjects: jest.fn(),
  openSearchFindRe3DataRepositoryTypes: jest.fn(),
}));

const mockHandleAsyncUpdates = jest.fn<(...args: any[]) => Promise<any>>();
const actualPlanService = await import('../../services/planService.js');
jest.unstable_mockModule('../../services/planService.js', () => ({
  ...actualPlanService,
  handleAsyncUpdates: mockHandleAsyncUpdates,
}));

import type { MyContext } from "../../context.js";

const { typeDefs } = await import("../../schema.js");
const { resolvers } = await import("../../resolver.js");
const { logger } = await import("../../logger.js");
const { buildContext, mockToken } = await import("../../__mocks__/context.js");
const { User, UserRole } = await import("../../models/User.js");
const { UserEmail } = await import("../../models/UserEmail.js");
const { Plan } = await import("../../models/Plan.js");

let testServer: ApolloServer;
let affiliationId: string;
let superToken: MyContext['token'];
let adminToken: MyContext['token'];
let researcherToken: MyContext['token'];
let targetUser: InstanceType<typeof User>;

async function executeQuery(query: string, variables: any, token: MyContext['token']): Promise<any> {
  const context = buildContext(logger, token, null);
  const result = await testServer.executeOperation({ query, variables }, { contextValue: context });
  expect(result.body.kind).toEqual('single');
  return (result.body as any).singleResult;
}

const errorCode = (result: any): string | undefined => result.errors?.[0]?.extensions?.code;

beforeEach(async () => {
  jest.resetAllMocks();

  testServer = new ApolloServer({ typeDefs, resolvers });
  affiliationId = casual.url;

  superToken = await mockToken();
  superToken.affiliationId = affiliationId;
  superToken.role = UserRole.SUPERADMIN;
  adminToken = { ...superToken, role: UserRole.ADMIN };
  researcherToken = { ...superToken, role: UserRole.RESEARCHER };

  targetUser = new User({
    id: casual.integer(1000, 9999),
    affiliationId,
    givenName: casual.first_name,
    surName: casual.last_name,
    role: UserRole.RESEARCHER,
    active: true,
    locked: false,
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('authentication and authorization gates', () => {
  const scenarios: { name: string; query: string; variables: any; minimum: 'RESEARCHER' | 'ADMIN' | 'SUPERADMIN' }[] = [
    { name: 'me', query: 'query { me { id } }', variables: {}, minimum: 'RESEARCHER' },
    { name: 'users', query: 'query { users { items { id } } }', variables: {}, minimum: 'ADMIN' },
    { name: 'user', query: 'query { user(userId: 1) { id } }', variables: {}, minimum: 'ADMIN' },
    {
      name: 'updateUserProfile',
      query: 'mutation($input: UpdateUserProfileInput!) { updateUserProfile(input: $input) { id } }',
      variables: { input: { givenName: 'a', surName: 'b' } },
      minimum: 'RESEARCHER',
    },
    {
      name: 'updateUserNotifications',
      query: 'mutation($input: UpdateUserNotificationsInput!) { updateUserNotifications(input: $input) { id } }',
      variables: {
        input: {
          notify_on_comment_added: true,
          notify_on_template_shared: true,
          notify_on_feedback_complete: true,
          notify_on_plan_shared: true,
          notify_on_plan_visibility_change: true,
        },
      },
      minimum: 'RESEARCHER',
    },
    { name: 'setUserOrcid', query: 'mutation { setUserOrcid(orcid: "x") { id } }', variables: {}, minimum: 'RESEARCHER' },
    { name: 'disconnectSSO', query: 'mutation { disconnectSSO { id } }', variables: {}, minimum: 'RESEARCHER' },
    { name: 'disconnectOrcid', query: 'mutation { disconnectOrcid { id } }', variables: {}, minimum: 'RESEARCHER' },
    {
      name: 'addUserEmail',
      query: 'mutation { addUserEmail(email: "a@b.com", isPrimary: false) { id } }',
      variables: {},
      minimum: 'RESEARCHER',
    },
    { name: 'removeUserEmail', query: 'mutation { removeUserEmail(email: "a@b.com") { id } }', variables: {}, minimum: 'RESEARCHER' },
    {
      name: 'setPrimaryUserEmail',
      query: 'mutation { setPrimaryUserEmail(email: "a@b.com") { id } }',
      variables: {},
      minimum: 'RESEARCHER',
    },
    { name: 'deactivateUser', query: 'mutation { deactivateUser(userId: 1) { id } }', variables: {}, minimum: 'ADMIN' },
    { name: 'activateUser', query: 'mutation { activateUser(userId: 1) { id } }', variables: {}, minimum: 'ADMIN' },
    { name: 'archiveUser', query: 'mutation { archiveUser(userId: 1) { id } }', variables: {}, minimum: 'ADMIN' },
    {
      name: 'mergeUsers',
      query: 'mutation { mergeUsers(userIdToBeMerged: 1, userIdToKeep: 2) { id } }',
      variables: {},
      minimum: 'ADMIN',
    },
  ];

  it.each(scenarios)('$name rejects unauthenticated callers', async ({ query, variables }) => {
    const result = await executeQuery(query, variables, null);
    expect(errorCode(result)).toEqual('UNAUTHENTICATED');
  });

  it.each(scenarios.filter((s) => s.minimum === 'ADMIN'))(
    '$name rejects researchers',
    async ({ query, variables }) => {
      const result = await executeQuery(query, variables, researcherToken);
      expect(errorCode(result)).toEqual('FORBIDDEN');
    }
  );
});

describe('me', () => {
  it('returns the current user', async () => {
    const spy = jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const result = await executeQuery('query { me { id } }', {}, researcherToken);
    expect(result.errors).toBeUndefined();
    expect(result.data.me.id).toEqual(targetUser.id);
    expect(spy).toHaveBeenCalledWith('me resolver', expect.anything(), researcherToken.id);
  });

  it('returns an internal server error for unexpected failures', async () => {
    jest.spyOn(User, 'findById').mockRejectedValue(new Error('boom'));
    const result = await executeQuery('query { me { id } }', {}, researcherToken);
    expect(errorCode(result)).toEqual('INTERNAL_SERVER');
    expect(result.errors[0].message).toEqual('Something went wrong');
  });
});

describe('users', () => {
  it('searches all users for a super admin', async () => {
    const search = jest.spyOn(User, 'search').mockResolvedValue({ items: [targetUser] } as any);
    const byAffiliation = jest.spyOn(User, 'findByAffiliationId').mockResolvedValue({ items: [] } as any);
    const result = await executeQuery('query { users { items { id } } }', {}, superToken);
    expect(result.errors).toBeUndefined();
    expect(result.data.users.items).toHaveLength(1);
    expect(search).toHaveBeenCalledTimes(1);
    expect(byAffiliation).not.toHaveBeenCalled();
  });

  it('scopes an admin to their own affiliation', async () => {
    const search = jest.spyOn(User, 'search').mockResolvedValue({ items: [] } as any);
    const byAffiliation = jest.spyOn(User, 'findByAffiliationId').mockResolvedValue({ items: [targetUser] } as any);
    const result = await executeQuery('query { users { items { id } } }', {}, adminToken);
    expect(result.errors).toBeUndefined();
    expect(search).not.toHaveBeenCalled();
    expect(byAffiliation).toHaveBeenCalledWith(
      'users resolver', expect.anything(), affiliationId, undefined, expect.anything(), undefined
    );
  });
});

describe('user', () => {
  it('returns NOT_FOUND when the user does not exist', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(null);
    const result = await executeQuery('query { user(userId: 1) { id } }', {}, adminToken);
    expect(errorCode(result)).toEqual('NOT_FOUND');
  });

  it('returns the user for an admin in the same affiliation', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const result = await executeQuery('query { user(userId: 1) { id } }', {}, adminToken);
    expect(result.data.user.id).toEqual(targetUser.id);
  });

  it('forbids an admin from another affiliation', async () => {
    targetUser.affiliationId = casual.url;
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const result = await executeQuery('query { user(userId: 1) { id } }', {}, adminToken);
    expect(errorCode(result)).toEqual('FORBIDDEN');
  });

  it('allows a super admin to fetch a user from another affiliation', async () => {
    targetUser.affiliationId = casual.url;
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const result = await executeQuery('query { user(userId: 1) { id } }', {}, superToken);
    expect(result.data.user.id).toEqual(targetUser.id);
  });
});

describe('self-service mutations', () => {
  it('updateUserProfile forbids inactive users (not converted to an internal error)', async () => {
    targetUser.active = false;
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const result = await executeQuery(
      'mutation($input: UpdateUserProfileInput!) { updateUserProfile(input: $input) { id } }',
      { input: { givenName: 'a', surName: 'b' } },
      researcherToken
    );
    expect(errorCode(result)).toEqual('FORBIDDEN');
  });

  it('updateUserProfile saves the changes', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const update = jest.spyOn(User.prototype, 'update').mockResolvedValue(targetUser);
    const result = await executeQuery(
      'mutation($input: UpdateUserProfileInput!) { updateUserProfile(input: $input) { id givenName } }',
      { input: { givenName: 'Ada', surName: 'Lovelace', affiliationId } },
      researcherToken
    );
    expect(result.errors).toBeUndefined();
    expect(result.data.updateUserProfile.givenName).toEqual('Ada');
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('setUserOrcid saves the ORCID', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    jest.spyOn(User.prototype, 'update').mockResolvedValue(targetUser);
    const result = await executeQuery('mutation { setUserOrcid(orcid: "0000-0000") { id } }', {}, researcherToken);
    expect(result.errors).toBeUndefined();
    expect(targetUser.orcid).toEqual('0000-0000');
  });

  it('disconnectSSO clears the ssoId', async () => {
    targetUser.ssoId = 'sso';
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    jest.spyOn(User.prototype, 'update').mockResolvedValue(targetUser);
    const result = await executeQuery('mutation { disconnectSSO { id } }', {}, researcherToken);
    expect(result.errors).toBeUndefined();
    expect(targetUser.ssoId).toBeNull();
  });

  it('addUserEmail creates the email', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const created = new UserEmail({ id: 5, userId: targetUser.id, email: 'a@b.com', isPrimary: false });
    jest.spyOn(UserEmail.prototype, 'create').mockResolvedValue(created);
    const result = await executeQuery(
      'mutation { addUserEmail(email: "a@b.com", isPrimary: false) { id } }', {}, researcherToken
    );
    expect(result.errors).toBeUndefined();
    expect(result.data.addUserEmail.id).toEqual(5);
  });

  it('removeUserEmail returns NOT_FOUND when the email does not exist', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    jest.spyOn(UserEmail, 'findByUserIdAndEmail').mockResolvedValue(null);
    const result = await executeQuery('mutation { removeUserEmail(email: "a@b.com") { id } }', {}, researcherToken);
    expect(errorCode(result)).toEqual('NOT_FOUND');
  });

  it('setPrimaryUserEmail returns NOT_FOUND when the email does not exist', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    jest.spyOn(UserEmail, 'findByUserId').mockResolvedValue([]);
    const result = await executeQuery('mutation { setPrimaryUserEmail(email: "a@b.com") { id } }', {}, researcherToken);
    expect(errorCode(result)).toEqual('NOT_FOUND');
  });
});

describe('admin mutations', () => {
  it('deactivateUser forbids an admin from another affiliation', async () => {
    targetUser.affiliationId = casual.url;
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const update = jest.spyOn(User, 'update');
    const result = await executeQuery('mutation { deactivateUser(userId: 1) { id } }', {}, adminToken);
    expect(errorCode(result)).toEqual('FORBIDDEN');
    expect(update).not.toHaveBeenCalled();
  });

  it('deactivateUser deactivates a user in the same affiliation', async () => {
    const find = jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const update = jest.spyOn(User, 'update').mockResolvedValue(targetUser);
    const result = await executeQuery('mutation { deactivateUser(userId: 1) { id } }', {}, adminToken);
    expect(result.errors).toBeUndefined();
    expect(update).toHaveBeenCalledTimes(1);
    expect(find).toHaveBeenCalled();
  });

  it('activateUser returns NOT_FOUND when the user does not exist', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(null);
    const result = await executeQuery('mutation { activateUser(userId: 1) { id } }', {}, adminToken);
    expect(errorCode(result)).toEqual('NOT_FOUND');
  });

  it('activateUser lets a super admin activate a user from any affiliation', async () => {
    targetUser.affiliationId = casual.url;
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const update = jest.spyOn(User, 'update').mockResolvedValue(targetUser);
    const result = await executeQuery('mutation { activateUser(userId: 1) { id } }', {}, superToken);
    expect(result.errors).toBeUndefined();
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('archiveUser forbids an admin from another affiliation', async () => {
    targetUser.affiliationId = casual.url;
    jest.spyOn(User, 'findById').mockResolvedValue(targetUser);
    const result = await executeQuery('mutation { archiveUser(userId: 1) { id } }', {}, adminToken);
    expect(errorCode(result)).toEqual('FORBIDDEN');
  });

  it('mergeUsers forbids an admin when one of the users is in another affiliation', async () => {
    const other = new User({ id: casual.integer(1, 999), affiliationId: casual.url, active: true });
    jest.spyOn(User, 'findById').mockResolvedValueOnce(targetUser).mockResolvedValueOnce(other);
    const result = await executeQuery(
      'mutation { mergeUsers(userIdToBeMerged: 1, userIdToKeep: 2) { id } }', {}, adminToken
    );
    expect(errorCode(result)).toEqual('FORBIDDEN');
  });

  it('mergeUsers returns NOT_FOUND when a user is missing', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue(null);
    const result = await executeQuery(
      'mutation { mergeUsers(userIdToBeMerged: 1, userIdToKeep: 2) { id } }', {}, superToken
    );
    expect(errorCode(result)).toEqual('NOT_FOUND');
  });
});

describe('superSyncPlanMaDMP', () => {
  const query = 'mutation { superSyncPlanMaDMP(planId: 1) }';

  it('rejects unauthenticated callers', async () => {
    expect(errorCode(await executeQuery(query, {}, null))).toEqual('UNAUTHENTICATED');
  });

  it('rejects admins', async () => {
    expect(errorCode(await executeQuery(query, {}, adminToken))).toEqual('FORBIDDEN');
  });

  it('returns NOT_FOUND when the plan does not exist', async () => {
    jest.spyOn(Plan, 'findById').mockResolvedValue(null);
    expect(errorCode(await executeQuery(query, {}, superToken))).toEqual('NOT_FOUND');
  });

  it('syncs the plan for a super admin', async () => {
    jest.spyOn(Plan, 'findById').mockResolvedValue(new Plan({ id: 1 }));
    mockHandleAsyncUpdates.mockResolvedValue(undefined);
    const result = await executeQuery(query, {}, superToken);
    expect(result.errors).toBeUndefined();
    expect(result.data.superSyncPlanMaDMP).toBe(true);
    expect(mockHandleAsyncUpdates).toHaveBeenCalledTimes(1);
  });
});
