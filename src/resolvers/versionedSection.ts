import { Resolvers, VersionedSectionSearchResults } from "../types.js";
import { MyContext } from "../context.js";
import { VersionedSection, VersionedSectionSearchResult } from "../models/VersionedSection.js";
import { VersionedCustomSection } from "../models/VersionedCustomSection.js";
import { Template } from "../models/Template.js";

import { Section } from "../models/Section.js";
import { Tag } from "../models/Tag.js";
import { VersionedTemplate } from "../models/VersionedTemplate.js";
import {
  AuthenticationError,
  ForbiddenError,
  InternalServerError,
  NotFoundError
} from "../utils/graphQLErrors.js";
import { VersionedQuestion } from "../models/VersionedQuestion.js";
import { prepareObjectForLogs } from "../logger.js";
import { GraphQLError } from "graphql";
import { PaginationOptionsForCursors, PaginationOptionsForOffsets, PaginationType } from "../types/general.js";
import { isNullOrUndefined, normaliseDateTime } from "../utils/helpers.js";
import { isAuthorized } from "../services/authService.js";
import { VersionedCustomQuestion } from "../models/VersionedCustomQuestion.js";
import { hasPermissionOnVersionedTemplate, hasPermissionOnTemplate } from '../services/templateService.js';
import { getPlanAndCheckAuthorization } from '../services/planService.js';

export const resolvers: Resolvers = {
  Query: {
    // Get all of the versionedSection records for the given sectionId
    sectionVersions: async (_, { sectionId }, context: MyContext): Promise<VersionedSection[]> => {
      const reference = 'sectionVersions resolver';
      try {
        // Find versionedSections with matching sectionId
        const sections = await VersionedSection.findBySectionId(reference, context, sectionId);
        const visible = await Promise.all(sections.map(async (section) => {
          const version = await VersionedTemplate.findById(reference, context, section.versionedTemplateId);
          return version && await hasPermissionOnVersionedTemplate(context, version) ? section : null;
        }));
        return visible.filter((section): section is VersionedSection => section !== null);
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
    // Get all of the published versionedSections with the given name
    publishedSections: async (_, { term, paginationOptions }, context: MyContext): Promise<VersionedSectionSearchResults> => {
      const reference = 'publishedSections resolver';
      try {
        const opts = !isNullOrUndefined(paginationOptions) && paginationOptions.type === PaginationType.OFFSET
          ? paginationOptions as PaginationOptionsForOffsets
          : { ...paginationOptions, type: PaginationType.CURSOR } as PaginationOptionsForCursors;

        // Find published versionedSections with similar names for the current user
        return await VersionedSectionSearchResult.search(reference, context, term, opts);
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
    // Get a specific VersionedSection
    publishedSection: async (_, { versionedSectionId }, context: MyContext): Promise<VersionedSection> => {
      const reference = 'publishedSection resolver';
      try {
        if (isAuthorized(context.token)) {
          const section = await VersionedSection.findById(reference, context, versionedSectionId);
          if (!section) throw NotFoundError();
          const version = await VersionedTemplate.findById(reference, context, section.versionedTemplateId);
          if (version && await hasPermissionOnVersionedTemplate(context, version)) return section;
          throw ForbiddenError();
        }
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
    // Get published, custom section
    publishedCustomSection: async (
      _,
      { customSectionId, planId },
      context: MyContext
    ): Promise<VersionedCustomSection> => {
      const reference = 'publishedCustomSection resolver';
      try {
        if (!isAuthorized(context.token)) {
          throw context?.token ? ForbiddenError() : AuthenticationError();
        }

        const affiliationId = context.token.affiliationId;
        if (!affiliationId) throw ForbiddenError();

        await getPlanAndCheckAuthorization(reference, context, planId);

        const result = await VersionedCustomSection.findByPlanAndSectionId(
          reference,
          context,
          planId,
          customSectionId,
        );

        if (!result) {
          throw NotFoundError(`Custom section with ID ${customSectionId} not found`);
        }

        return result;
      } catch (err) {
        if (err instanceof GraphQLError) throw err;
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    }
  },


  VersionedSection: {
    // Chained resolver to fetch the Section related to VersionedSection
    section: async (parent: VersionedSection, _, context: MyContext): Promise<Section> => {
      // A published section keeps no link once its editable section is deleted
      if (isNullOrUndefined(parent.sectionId)) return null;
      const version = await VersionedTemplate.findById('VersionedSection resolver', context, parent.versionedTemplateId);
      if (!version?.templateId) return null;
      const template = await Template.findById('VersionedSection resolver', context, version.templateId);
      if (!template || !await hasPermissionOnTemplate(context, template)) return null;
      return await Section.findById('VersionedSection resolver', context, parent.sectionId);
    },
    // Chained resolver to fetch the versionedTemplate that the VersionedSection belongs to
    versionedTemplate: async (parent: VersionedSection, _, context: MyContext): Promise<VersionedTemplate> => {
      return await VersionedTemplate.findVersionedTemplateById('VersionSection resolver', context, parent.versionedTemplateId);
    },
    // Chained resolver to fetch the Tags belonging to VersionedSection
    tags: async (parent: VersionedSection, _, context: MyContext): Promise<Tag[]> => {
      if (isNullOrUndefined(parent.sectionId)) return [];
      const version = await VersionedTemplate.findById('updateSection resolver', context, parent.versionedTemplateId);
      if (!version?.templateId) return [];
      const template = await Template.findById('updateSection resolver', context, version.templateId);
      if (!template || !await hasPermissionOnTemplate(context, template)) return [];
      return await Tag.findBySectionId('updateSection resolver', context, parent.sectionId);
    },
    // Chained resolver to return the VersionedQuestions associated with this VersionedSection
    versionedQuestions: async (parent: VersionedSection, _, context: MyContext): Promise<VersionedQuestion[]> => {
      return await VersionedQuestion.findByVersionedSectionId(
        'Chained VersionedSection.versionedQuestions',
        context,
        parent.id
      );
    },
    created: (parent: VersionedSection) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: VersionedSection) => {
      return normaliseDateTime(parent.modified);
    }
  },
  VersionedCustomSection: {
    questions: async (parent: VersionedCustomSection, _, context: MyContext): Promise<VersionedCustomQuestion[]> => {
      return await VersionedCustomQuestion.findByVersionedCustomSectionId(
        'Chained VersionedCustomSection.questions',
        context,
        parent.id
      );
    },
    created: (parent: VersionedCustomSection) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: VersionedCustomSection) => {
      return normaliseDateTime(parent.modified);
    }
  }
};
