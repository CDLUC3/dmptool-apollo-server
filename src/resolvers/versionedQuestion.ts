import { Resolvers, CustomizableObjectOwnership } from "../types.js";
import { MyContext } from "../context.js";
import { VersionedQuestion } from "../models/VersionedQuestion.js";
import { VersionedCustomQuestion } from "../models/VersionedCustomQuestion.js";
import { Answer } from "../models/Answer.js";
import { Plan } from "../models/Plan.js";

import { AuthenticationError, ForbiddenError, InternalServerError } from "../utils/graphQLErrors.js";
import { VersionedQuestionCondition } from "../models/VersionedQuestionCondition.js";
import { prepareObjectForLogs } from "../logger.js";
import { isAuthorized } from "../services/authService.js";
import { GraphQLError } from "graphql";
import { normaliseDateTime } from "../utils/helpers.js";
import { VersionedTemplate } from "../models/VersionedTemplate.js";
import { VersionedTemplateCustomization } from "../models/VersionedTemplateCustomization.js";
import { VersionedQuestionCustomization } from "../models/VersionedQuestionCustomization.js";
import { Affiliation } from "../models/Affiliation.js";
import { Tag } from "../models/Tag.js";
import { PublishedQuestionResult } from "../services/planService.js";
import { getPlanAndCheckAuthorization } from '../services/planService.js';
import { VersionedSection } from '../models/VersionedSection.js';

export const resolvers: Resolvers = {
  Query: {
    // return all published questions for the specified versioned section. Returns both base and custom questions, and
    // includes a flag for if the question has an answer for the specified plan
    publishedQuestions: async (_, { planId, versionedSectionId }, context: MyContext): Promise<PublishedQuestionResult[]> => {
      const reference = 'publishedQuestionsWithAnsweredFlag resolver';
      try {
        if (isAuthorized(context.token)) {
          const { plan } = await getPlanAndCheckAuthorization(reference, context, planId);
          const section = await VersionedSection.findById(reference, context, versionedSectionId);
          if (!section || section.versionedTemplateId !== plan.versionedTemplateId) throw ForbiddenError();

          // Only include custom questions from the user's own org's customization
          const affiliationId = context.token?.affiliationId;
          const [baseQuestions, customQuestions] = await Promise.all([
            VersionedQuestion.findByVersionedSectionId(reference, context, versionedSectionId),
            affiliationId
              ? VersionedCustomQuestion.findByVersionedSectionIdAndType(
                reference, context, planId, versionedSectionId, 'BASE',
              )
              : [] as VersionedCustomQuestion[]
          ]);

          // Guard against any malformed records missing an id
          const validBaseQuestions = baseQuestions.filter(
            (q): q is typeof q & { id: number } => q.id !== undefined
          );
          if (validBaseQuestions.length !== baseQuestions.length) {
            context.logger.warn(`${reference}: some VersionedQuestion records missing id`);
          }

          const baseIds = validBaseQuestions.map(q => q.id);

          const validCustomQuestions = customQuestions.filter(
            (q): q is typeof q & { id: number } => q.id !== undefined
          );
          if (validCustomQuestions.length !== customQuestions.length) {
            context.logger.warn(`${reference}: some VersionedCustomQuestion records missing id`);
          }

          const customIds = validCustomQuestions.map(q => q.id);

          const [baseAnswers, customAnswers] = await Promise.all([
            Answer.findFilledAnswersByQuestionIds(reference, context, planId, baseIds),
            Answer.findFilledAnswersByCustomQuestionIds(reference, context, planId, customIds)
          ]);

          const baseAnswersMap = new Set(baseAnswers.map(a => a.versionedQuestionId));
          const customAnswersMap = new Set(customAnswers.map(a => a.versionedCustomQuestionId));

          // Build ordered list starting with base questions
          const ordered: PublishedQuestionResult[] = validBaseQuestions.map(q => ({
            id: q.id,
            questionText: q.questionText,
            requirementText: q.requirementText,
            guidanceText: q.guidanceText,
            sampleText: q.sampleText,
            required: q.required,
            hasAnswer: baseAnswersMap.has(q.id),
            questionType: 'BASE' as CustomizableObjectOwnership,
            versionedQuestionId: q.id,
            customQuestionId: undefined,
          }));

          // Sort custom questions by id (same as injectCustomQuestions)
          const sortedCustom = [...validCustomQuestions].sort((a, b) => a.id - b.id);

          // Splice each custom question in after its pinned question
          for (const q of sortedCustom) {
            const result: PublishedQuestionResult = {
              id: q.id,
              questionText: q.questionText,
              requirementText: q.requirementText,
              guidanceText: q.guidanceText,
              sampleText: q.sampleText,
              required: q.required,
              hasAnswer: customAnswersMap.has(q.id),
              questionType: 'CUSTOM' as CustomizableObjectOwnership,
              versionedQuestionId: undefined,
              customQuestionId: q.id,
            };

            if (q.pinnedVersionedQuestionId === null) {
              // No pin — goes first
              ordered.unshift(result);
            } else {
              const pinIdx = ordered.findIndex(o =>
                o.questionType === q.pinnedVersionedQuestionType && o.id === q.pinnedVersionedQuestionId
              );
              if (pinIdx !== -1) {
                ordered.splice(pinIdx + 1, 0, result);
              } else {
                // Pinned question not found — append to end
                ordered.push(result);
              }
            }
          }

          return ordered;
        }
        // Unauthorized
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // This only returns custom questions for a specified custom section, and include a flag for if the question has an answer for the specified plan
    publishedCustomQuestions: async (_, { planId, versionedCustomSectionId }, context: MyContext): Promise<PublishedQuestionResult[]> => {
      const reference = 'publishedCustomQuestionsWithAnsweredFlag resolver';
      try {
        if (isAuthorized(context.token)) {
          const questions = await VersionedCustomQuestion.findByVersionedCustomSectionId(
            reference, context, versionedCustomSectionId
          );

          const validQuestions = questions.filter(
            (q): q is typeof q & { id: number } => q.id !== undefined
          );
          if (validQuestions.length !== questions.length) {
            context.logger.warn(`${reference}: some VersionedCustomQuestion records missing id`);
          }

          const questionIds = validQuestions.map(q => q.id);
          const answers = await Answer.findFilledAnswersByCustomQuestionIds(
            reference, context, planId, questionIds
          );

          const answersMap = new Set(answers.map(a => a.versionedCustomQuestionId));

          return validQuestions.map(q => ({
            id: q.id,
            questionText: q.questionText,
            requirementText: q.requirementText,
            guidanceText: q.guidanceText,
            sampleText: q.sampleText,
            required: q.required,
            hasAnswer: answersMap.has(q.id),
            questionType: 'CUSTOM' as const,
            versionedQuestionId: undefined,
            customQuestionId: q.id,
            json: q.json,
          }));
        }
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // Return the VersionedQuestion for the specified versionedQuestionId which includes customization
    // sample text, guidance text, and info on the org that customized it. The customization comes from
    // the one the plan was pinned to when it was created
    publishedQuestion: async (_, { versionedQuestionId, planId }, context: MyContext) => {
      const reference = 'publishedQuestion resolver';
      try {
        if (isAuthorized(context?.token)) {
          const plan = planId ? await Plan.findById(reference, context, planId) : null;
          const versionedTemplateCustomizationId = plan?.versionedTemplateCustomizationId;

          const [question, customization, vtc] = await Promise.all([
            VersionedQuestion.findById(reference, context, versionedQuestionId),
            versionedTemplateCustomizationId
              ? VersionedQuestionCustomization.findByVersionedCustomizationAndVersionedQuestion(
                reference, context, versionedTemplateCustomizationId, versionedQuestionId
              )
              : undefined,
            versionedTemplateCustomizationId
              ? VersionedTemplateCustomization.findById(reference, context, versionedTemplateCustomizationId)
              : undefined,
          ]);

          if (!question) return null;


          return {
            ...question,
            customizationId: customization?.id ?? null,
            customizationGuidanceText: customization?.guidanceText ?? null,
            customizationSampleText: customization?.sampleText ?? null,
            customizationAffiliationId: customization ? vtc?.affiliationId ?? null : null,
          };
        }
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    publishedCustomQuestion: async (_, { versionedCustomQuestionId }, context: MyContext): Promise<VersionedCustomQuestion | null> => {
      const reference = 'publishedCustomQuestion resolver';
      try {
        if (isAuthorized(context?.token)) {
          // Returns null when no matching custom question is found
          return (await VersionedCustomQuestion.findById(reference, context, versionedCustomQuestionId)) ?? null;
        }
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
  },

  VersionedCustomQuestion: {
    ownerAffiliation: async (parent, _, context: MyContext): Promise<Affiliation | null> => {
      const reference = 'VersionedCustomQuestion.ownerAffiliation resolver';
      const vtc = await VersionedTemplateCustomization.findById(
        reference, context, parent.versionedTemplateCustomizationId
      );
      if (!vtc?.currentVersionedTemplateId) return null;
      const versionedTemplate = await VersionedTemplate.findById(
        reference, context, vtc.currentVersionedTemplateId
      );
      if (!versionedTemplate?.ownerId) return null;
      return await Affiliation.findByURI(reference, context, versionedTemplate.ownerId);
    },
    created: (parent) => {
      return normaliseDateTime(parent.created ?? null);
    },
    modified: (parent) => {
      return normaliseDateTime(parent.modified ?? null);
    },
  },

  VersionedQuestion: {
    // Chained resolver to return the VersionedQuestionConditions associated with this VersionedQuestion
    versionedQuestionConditions: async (parent, _, context: MyContext): Promise<VersionedQuestionCondition[]> => {
      if (parent.id == null) {
        context.logger.warn('VersionedQuestion.versionedQuestionConditions: parent missing id');
        return [];
      }

      return await VersionedQuestionCondition.findByVersionedQuestionConditionGroupId(
        'Chained VersionedQuestion.versionedQuestionConditions',
        context,
        parent.id
      );
    },
    // Chained resolver to return the Tags of the VersionedQuestion, as published
    tags: async (parent, _, context: MyContext): Promise<Tag[]> => {
      if (parent.id == null) {
        return [];
      }
      return await Tag.findByVersionedQuestionId('Chained VersionedQuestion.tags', context, parent.id);
    },
    ownerAffiliation: async (parent, _, context: MyContext): Promise<Affiliation | null> => {
      const reference = 'VersionedQuestion.ownerAffiliation resolver';
      const versionedTemplate = await VersionedTemplate.findById(
        reference,
        context,
        parent.versionedTemplateId
      );
      if (!versionedTemplate?.ownerId) return null;
      return await Affiliation.findByURI(
        reference,
        context,
        versionedTemplate.ownerId
      );
    },
    customizationOwnerAffiliation: async (parent, _, context: MyContext): Promise<Affiliation | null> => {
      // customizationAffiliationId is not part of the schema's VersionedQuestion shape —
      // it's attached ad hoc to the row by the query that populates this resolver's parent.
      const customizationAffiliationId = 'customizationAffiliationId' in parent
        ? (parent as { customizationAffiliationId?: string }).customizationAffiliationId
        : undefined;
      if (!customizationAffiliationId) return null;
      return await Affiliation.findByURI(
        'VersionedQuestion.customizationOwnerAffiliation resolver',
        context,
        customizationAffiliationId
      );
    },
    created: (parent) => {
      return normaliseDateTime(parent.created ?? null);
    },
    modified: (parent) => {
      return normaliseDateTime(parent.modified ?? null);
    }
  }
};
