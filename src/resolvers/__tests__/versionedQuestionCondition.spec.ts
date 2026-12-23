/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { resolvers } = await import('../versionedQuestionCondition.js');
const { VersionedQuestionConditionGroup } = await import('../../models/VersionedQuestionConditionGroups.js');

const query = resolvers.Query as any;

let context: any;

beforeEach(async () => {
  jest.restoreAllMocks();
  context = await buildMockContextWithToken(logger);
});

describe('Query.publishedConditionGroupsForQuestion', () => {
  it('throws an AuthenticationError without a token', async () => {
    const find = jest.spyOn(VersionedQuestionConditionGroup, 'findByVersionedQuestionId');

    await expect(
      query.publishedConditionGroupsForQuestion({}, { versionedQuestionId: 1 }, { ...context, token: null }, {})
    ).rejects.toThrow('Unauthorized');
    expect(find).not.toHaveBeenCalled();
  });

  it('returns the condition groups for the versioned question', async () => {
    const groups = [{ id: 1 }] as any;
    const find = jest.spyOn(VersionedQuestionConditionGroup, 'findByVersionedQuestionId').mockResolvedValue(groups);

    const result = await query.publishedConditionGroupsForQuestion({}, { versionedQuestionId: 7 }, context, {});

    expect(result).toBe(groups);
    expect(find).toHaveBeenCalledWith('publishedConditionGroupsForQuestion resolver', context, 7);
  });

  it('surfaces unexpected errors as an InternalServerError', async () => {
    jest.spyOn(VersionedQuestionConditionGroup, 'findByVersionedQuestionId').mockRejectedValue(new Error('boom'));

    await expect(
      query.publishedConditionGroupsForQuestion({}, { versionedQuestionId: 7 }, context, {})
    ).rejects.toThrow('Something went wrong');
  });
});
