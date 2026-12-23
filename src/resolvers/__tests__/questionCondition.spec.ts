/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const mockHasPermissionOnQuestion = jest.fn<(...args: any[]) => Promise<boolean>>();
const actualQuestionService = await import('../../services/questionService.js');
jest.unstable_mockModule('../../services/questionService.js', () => ({
  ...actualQuestionService,
  hasPermissionOnQuestion: mockHasPermissionOnQuestion,
  lockQuestionTemplate: jest.fn(),
}));

const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { resolvers } = await import('../questionCondition.js');
const { Question } = await import('../../models/Question.js');
const { Template } = await import('../../models/Template.js');
const { QuestionConditionGroup } = await import('../../models/QuestionConditionGroup.js');

const mutation = resolvers.Mutation as any;

let context: any;
let anonContext: any;

const saveArgs = { input: { questionId: 1, action: 'SHOW_QUESTION', matchType: 'ANY', groups: [] } };

beforeEach(async () => {
  jest.restoreAllMocks();
  mockHasPermissionOnQuestion.mockReset();
  context = await buildMockContextWithToken(logger);
  context.token = { ...context.token, role: 'ADMIN', affiliationId: 'https://ror.org/abc' };
  context.dataSources.sqlDataSource.withTransaction.mockImplementation(async (_ctx, action) => action());
  anonContext = { ...context, token: null };
});

describe.each([
  ['saveQuestionDisplayLogic', saveArgs],
  ['removeQuestionDisplayLogic', { questionId: 1 }],
])('Mutation.%s authorization', (name, args) => {
  it('throws an AuthenticationError without a token', async () => {
    await expect(mutation[name]({}, args, anonContext, {})).rejects.toThrow('Unauthorized');
  });

  it('throws a ForbiddenError for a non-admin', async () => {
    context.token.role = 'RESEARCHER';
    await expect(mutation[name]({}, args, context, {})).rejects.toThrow('Forbidden');
  });

  it('throws a ForbiddenError for an admin without permission on the template', async () => {
    jest.spyOn(Question, 'findById').mockResolvedValue(new Question({ id: 1, templateId: 5 }));
    mockHasPermissionOnQuestion.mockResolvedValue(false);

    await expect(mutation[name]({}, args, context, {})).rejects.toThrow('Forbidden');
  });
});

describe('Mutation.removeQuestionDisplayLogic', () => {
  it('deletes the groups, resets the question and marks the template as dirty', async () => {
    const question = new Question({ id: 1, templateId: 5, displayLogicAction: 'HIDE_QUESTION', displayLogicMatchType: 'ALL' });
    jest.spyOn(Question, 'findById').mockResolvedValue(question);
    mockHasPermissionOnQuestion.mockResolvedValue(true);
    jest.spyOn(QuestionConditionGroup, 'findByQuestionId').mockResolvedValue([new QuestionConditionGroup({ id: 3 })]);
    const del = jest.spyOn(QuestionConditionGroup.prototype, 'delete').mockResolvedValue(new QuestionConditionGroup({ id: 3 }));
    jest.spyOn(Question.prototype, 'update').mockResolvedValue({ hasErrors: () => false } as any);
    const markDirty = jest.spyOn(Template, 'markTemplateAsDirty').mockResolvedValue(undefined);

    const result = await mutation.removeQuestionDisplayLogic({}, { questionId: 1 }, context, {});

    expect(result).toBe(true);
    expect(del).toHaveBeenCalledTimes(1);
    expect(question.displayLogicAction).toEqual('SHOW_QUESTION');
    expect(question.displayLogicMatchType).toEqual('ANY');
    expect(markDirty).toHaveBeenCalledWith('removeQuestionDisplayLogic resolver', context, 5);
  });

  it('throws a NotFoundError when the question does not exist', async () => {
    jest.spyOn(Question, 'findById').mockResolvedValue(null);

    await expect(mutation.removeQuestionDisplayLogic({}, { questionId: 1 }, context, {})).rejects.toThrow('Question not found');
  });

  it('surfaces unexpected errors as an InternalServerError', async () => {
    jest.spyOn(Question, 'findById').mockRejectedValue(new Error('boom'));

    await expect(
      mutation.removeQuestionDisplayLogic({}, { questionId: 1 }, context, {})
    ).rejects.toThrow('Something went wrong');
  });
});
