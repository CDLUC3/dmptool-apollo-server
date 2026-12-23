import { ApolloServer } from "@apollo/server";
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

import type { MyContext } from "../../context.js";

const { typeDefs } = await import("../../schema.js");
const { resolvers } = await import("../../resolver.js");
const { logger } = await import("../../logger.js");
const {
  buildContext,
  mockResearcherToken,
  mockAdminToken,
  mockSuperAdminToken,
} = await import("../../__mocks__/context.js");
const { MetadataStandard, DEFAULT_DMPTOOL_METADATA_STANDARD_URL } = await import('../../models/MetadataStandard.js');

let testServer: ApolloServer;
let context: MyContext;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function executeQuery(query: string, variables: any): Promise<any> {
  return await testServer.executeOperation({ query, variables }, { contextValue: context });
}

beforeEach(async () => {
  jest.resetAllMocks();
  testServer = new ApolloServer({ typeDefs, resolvers });
  context = buildContext(logger, null, null);
});

describe('MetadataStandard Resolvers', () => {
  const byUrisQuery = `
    query ByURIs($uris: [String!]!) { metadataStandardsByURIs(uris: $uris) { id } }`;
  const addMutation = `
    mutation Add($input: AddMetadataStandardInput!) { addMetadataStandard(input: $input) { id } }`;
  const removeMutation = `
    mutation Remove($uri: String!) { removeMetadataStandard(uri: $uri) { id } }`;
  const updateMutation = `
    mutation Update($input: UpdateMetadataStandardInput!) { updateMetadataStandard(input: $input) { id } }`;
  const mergeMutation = `
    mutation Merge($keep: Int!, $remove: Int!) {
      mergeMetadataStandards(metadataStandardToKeepId: $keep, metadataStandardToRemoveId: $remove) { id }
    }`;
  const dmptoolUri = `${DEFAULT_DMPTOOL_METADATA_STANDARD_URL}1`;

  describe('metadataStandardsByURIs', () => {
    it('returns an AuthenticationError when there is no token', async () => {
      const result = await executeQuery(byUrisQuery, { uris: ['a'] });
      expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
    });

    it('returns the standards for an authenticated user', async () => {
      context.token = await mockResearcherToken();
      jest.spyOn(MetadataStandard, 'findByURIs').mockResolvedValue([new MetadataStandard({ id: 1 })]);
      const result = await executeQuery(byUrisQuery, { uris: ['a'] });
      expect(result.body.singleResult.errors).toBeUndefined();
      expect(result.body.singleResult.data.metadataStandardsByURIs).toEqual([{ id: 1 }]);
    });

    it('returns an InternalServerError for unexpected failures', async () => {
      context.token = await mockResearcherToken();
      jest.spyOn(MetadataStandard, 'findByURIs').mockRejectedValue(new Error('db down'));
      const result = await executeQuery(byUrisQuery, { uris: ['a'] });
      expect(result.body.singleResult.errors[0].message).toEqual('Something went wrong');
    });
  });

  describe('addMetadataStandard', () => {
    it('returns an AuthenticationError when there is no token', async () => {
      const result = await executeQuery(addMutation, { input: { name: 'x' } });
      expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
    });

    it('creates the standard for an authenticated user', async () => {
      context.token = await mockResearcherToken();
      const created = new MetadataStandard({ id: 7, name: 'x' });
      jest.spyOn(MetadataStandard.prototype, 'create').mockResolvedValue(created);
      jest.spyOn(MetadataStandard, 'findById').mockResolvedValue(created);
      const result = await executeQuery(addMutation, { input: { name: 'x' } });
      expect(result.body.singleResult.errors).toBeUndefined();
      expect(result.body.singleResult.data.addMetadataStandard).toEqual({ id: 7 });
    });
  });

  describe('updateMetadataStandard', () => {
    const input = { id: 1, uri: dmptoolUri, name: 'x' };

    it('returns an AuthenticationError when there is no token', async () => {
      const result = await executeQuery(updateMutation, { input });
      expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
    });

    it('returns a ForbiddenError for a Researcher', async () => {
      context.token = await mockResearcherToken();
      const result = await executeQuery(updateMutation, { input });
      expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
    });

    it('returns a ForbiddenError for an Admin when the standard is managed elsewhere', async () => {
      context.token = await mockAdminToken();
      const findSpy = jest.spyOn(MetadataStandard, 'findByURI');
      const result = await executeQuery(updateMutation, { input: { ...input, uri: 'https://other.org/1' } });
      expect(findSpy).not.toHaveBeenCalled();
      expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
    });

    it('returns a NotFoundError when the standard does not exist', async () => {
      context.token = await mockAdminToken();
      jest.spyOn(MetadataStandard, 'findByURI').mockResolvedValue(null);
      const result = await executeQuery(updateMutation, { input });
      expect(result.body.singleResult.errors[0].extensions.code).toEqual('NOT_FOUND');
    });
  });

  describe('removeMetadataStandard', () => {
    it('returns an AuthenticationError when there is no token', async () => {
      const result = await executeQuery(removeMutation, { uri: dmptoolUri });
      expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
    });

    it('returns a ForbiddenError for a Researcher', async () => {
      context.token = await mockResearcherToken();
      const result = await executeQuery(removeMutation, { uri: dmptoolUri });
      expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
    });

    it('returns a ForbiddenError for an Admin when the standard is managed elsewhere', async () => {
      context.token = await mockAdminToken();
      const result = await executeQuery(removeMutation, { uri: 'https://other.org/1' });
      expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
    });

    it('deletes a DMP Tool managed standard for an Admin', async () => {
      context.token = await mockAdminToken();
      const standard = new MetadataStandard({ id: 3, uri: dmptoolUri });
      jest.spyOn(MetadataStandard, 'findByURI').mockResolvedValue(standard);
      jest.spyOn(MetadataStandard.prototype, 'delete').mockResolvedValue(standard);
      const result = await executeQuery(removeMutation, { uri: dmptoolUri });
      expect(result.body.singleResult.errors).toBeUndefined();
      expect(result.body.singleResult.data.removeMetadataStandard).toEqual({ id: 3 });
    });
  });

  describe('mergeMetadataStandards', () => {
    it('returns an AuthenticationError when there is no token', async () => {
      const result = await executeQuery(mergeMutation, { keep: 1, remove: 2 });
      expect(result.body.singleResult.errors[0].extensions.code).toEqual('UNAUTHENTICATED');
    });

    it('returns a ForbiddenError for an Admin', async () => {
      context.token = await mockAdminToken();
      const result = await executeQuery(mergeMutation, { keep: 1, remove: 2 });
      expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
    });

    it('returns a ForbiddenError when the standard to remove is managed elsewhere', async () => {
      context.token = await mockSuperAdminToken();
      jest.spyOn(MetadataStandard, 'findById')
        .mockResolvedValueOnce(new MetadataStandard({ id: 1, uri: dmptoolUri }))
        .mockResolvedValueOnce(new MetadataStandard({ id: 2, uri: 'https://other.org/2' }));
      const result = await executeQuery(mergeMutation, { keep: 1, remove: 2 });
      expect(result.body.singleResult.errors[0].message).toEqual('Forbidden');
    });

    it('merges the standards for a SuperAdmin', async () => {
      context.token = await mockSuperAdminToken();
      jest.spyOn(MetadataStandard, 'findById')
        .mockResolvedValueOnce(new MetadataStandard({ id: 1, uri: dmptoolUri }))
        .mockResolvedValueOnce(new MetadataStandard({ id: 2, uri: `${DEFAULT_DMPTOOL_METADATA_STANDARD_URL}2` }));
      const deleteSpy = jest.spyOn(MetadataStandard.prototype, 'delete').mockResolvedValue(null);
      const result = await executeQuery(mergeMutation, { keep: 1, remove: 2 });
      expect(deleteSpy).toHaveBeenCalled();
      expect(result.body.singleResult.errors).toBeUndefined();
      expect(result.body.singleResult.data.mergeMetadataStandards).toEqual({ id: 1 });
    });
  });
});
