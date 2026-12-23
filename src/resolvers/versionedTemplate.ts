import {
  FunderTemplateSearchResults,
  PublishedTemplateSearchResults,
  PublishedTemplateMetaDataResults,
  Resolvers, CustomizableTemplateSearchResults
} from "../types.js";
import {
  CustomizableTemplateSearchResult,
  FunderTemplateSearchResult,
  VersionedTemplate, VersionedTemplateSearchResult
} from "../models/VersionedTemplate.js";
import { User } from '../models/User.js';
import { MyContext } from "../context.js";
import { Template } from "../models/Template.js";
import { Affiliation } from "../models/Affiliation.js";
import { VersionedSection } from "../models/VersionedSection.js";
import { VersionedTemplateLink } from "../models/VersionedTemplateLink.js";
import { TemplateLinkType } from "../models/TemplateLink.js";
import { AuthenticationError, ForbiddenError, InternalServerError } from "../utils/graphQLErrors.js";
import { isAdmin, isAuthorized } from "../services/authService.js";
import { prepareObjectForLogs } from "../logger.js";
import { GraphQLError } from "graphql";
import { PaginationOptionsForCursors, PaginationOptionsForOffsets, PaginationType } from "../types/general.js";
import { isNullOrUndefined, normaliseDateTime } from "../utils/helpers.js";
import { hasPermissionOnTemplate, hasPermissionOnVersionedTemplate } from '../services/templateService.js';

export const resolvers: Resolvers = {
  Query: {
    // Get a VersionedTemplate by its id
    versionedTemplate: async (_, { id }, context: MyContext): Promise<VersionedTemplate> => {
      const reference = 'versionedTemplate resolver';
      try {
        if (isAuthorized(context.token)) {
          const versionedTemplate = await VersionedTemplate.findById(reference, context, id);
          if (!versionedTemplate) throw ForbiddenError();
          if (await hasPermissionOnVersionedTemplate(context, versionedTemplate)) return versionedTemplate;
          throw ForbiddenError();
        }
        // Unauthorized!
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // Get all of the versions for the specified VersionedTemplate (a.k. the Template history)
    //    - called from the Template history page
    templateVersions: async (_, { templateId }, context: MyContext): Promise<VersionedTemplate[]> => {
      const reference = 'templateVersions resolver';
      try {
        if (isAdmin(context.token)) {
          return await VersionedTemplate.findByTemplateId(reference, context, templateId);
        }
        // Unauthorized!
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // Search for PublishedTemplates whose name or owning Org's name contains the search term
    //    - called by the Template Builder - prior template selection page
    publishedTemplates: async (_, { term, paginationOptions }, context: MyContext): Promise<PublishedTemplateSearchResults> => {
      const reference = 'publishedTemplates resolver';

      try {
        if (isAuthorized(context.token)) {
          const opts = !isNullOrUndefined(paginationOptions) && paginationOptions.type === PaginationType.OFFSET
            ? paginationOptions as PaginationOptionsForOffsets
            : { ...paginationOptions, type: PaginationType.CURSOR } as PaginationOptionsForCursors;

          return await VersionedTemplateSearchResult.search(reference, context, term, opts);
        }
        // Unauthorized!
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // Get metadata for client to provide the unique template affiliations, as well as whether there are any best practice templates
    publishedTemplatesMetaData: async (_, __, context: MyContext): Promise<PublishedTemplateMetaDataResults> => {
      const reference = 'publishedTemplatesMetaData resolver';

      try {
        if (isAuthorized(context.token)) {
          // returns associated availableAffiliations and hasBestPracticeTemplates
          return await VersionedTemplate.getFilterMetadata(reference, context);
        }
        // Unauthorized!
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // Get the VersionedTemplates that belong to the current user's affiliation (user must be an Admin)
    myVersionedTemplates: async (_, __, context: MyContext): Promise<VersionedTemplateSearchResult[]> => {
      const reference = 'myVersionedTemplates resolver';
      try {
        if (isAdmin(context.token)) {
          return await VersionedTemplateSearchResult.findByAffiliationId(
            reference,
            context,
            context.token?.affiliationId
          );
        }
        // Unauthorized!
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    /**
     * Fetch all customizable funder templates (publicly visible and published)
     * including information about the user's current customization if applicable.
     *
     * @param _ The Apollo parent object (not applicable here)
     * @param term The search term
     * @param status Filter for the customization status
     * @param migrationStatus Filter for the migration status
     * @param paginationOptions Pagination options
     * @param context
     */
    customizableTemplates: async (
      _,
      { term, status, migrationStatus, paginationOptions },
      context: MyContext
    ): Promise<CustomizableTemplateSearchResults> => {
      const reference = "customizableTemplates";
      try {
        if (isAdmin(context.token)) {
          const opts = !isNullOrUndefined(paginationOptions) && paginationOptions.type === PaginationType.OFFSET
            ? paginationOptions as PaginationOptionsForOffsets
            : { ...paginationOptions, type: PaginationType.CURSOR } as PaginationOptionsForCursors;

          return await CustomizableTemplateSearchResult.search(
            reference,
            context,
            term,
            status,
            migrationStatus,
            opts
          );
        }
        // Unauthorized!
        throw context?.token ? ForbiddenError() : AuthenticationError();
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    /**
     * Fetch the default best practice template.
     *
     * @param _ The Apollo parent object (not applicable here)
     * @param context
     */
    defaultTemplate: async (_, __, context: MyContext): Promise<VersionedTemplate> => {
      try {
        return await VersionedTemplate.defaultTemplate("defaultTemplate resolver", context);
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in defaultTemplate resolver`);
        throw InternalServerError();
      }
    },

    // Search the published, public Templates owned by a funder, plus the default Template
    //    - called by the public Funder Requirements page, so no login is required
    publishedFunderTemplates: async (_, { term, paginationOptions }, context: MyContext): Promise<FunderTemplateSearchResults> => {
      const reference = 'publishedFunderTemplates resolver';

      try {
        const opts = !isNullOrUndefined(paginationOptions) && paginationOptions.type === PaginationType.OFFSET
          ? paginationOptions as PaginationOptionsForOffsets
          : { ...paginationOptions, type: PaginationType.CURSOR } as PaginationOptionsForCursors;

        return await FunderTemplateSearchResult.search(reference, context, term, opts);
      } catch (err) {
        if (err instanceof GraphQLError) throw err;

        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
  },

  FunderTemplateSearchResult: {
    // Chained resolver to fetch the links that were captured when the Template was published
    //    - used by the public Funder Requirements page, so no login is required
    links: async (parent: FunderTemplateSearchResult, { linkType }, context: MyContext): Promise<VersionedTemplateLink[]> => {
      if (parent.id) {
        return await VersionedTemplateLink.findByVersionedTemplateId(
          'Chained FunderTemplateSearchResult.links',
          context,
          parent.id,
          linkType as TemplateLinkType
        );
      }
      return [];
    },

    modified: (parent: FunderTemplateSearchResult) => {
      return normaliseDateTime(parent.modified);
    },
  },

  VersionedTemplate: {
    // Chained resolver to fetch the Affiliation info for the user
    template: async (parent: VersionedTemplate, _, context: MyContext): Promise<Template> => {
      // A published template keeps no link once its editable template is deleted
      if (isNullOrUndefined(parent.templateId)) return null;
      const template = await Template.findById('Chained VersionedTemplate.template', context, parent.templateId);
      if (!template || !await hasPermissionOnTemplate(context, template)) return null;
      return template;
    },

    // Chained resolver to return the Affiliation that owns the Template
    owner: async (parent: VersionedTemplate, _, context: MyContext): Promise<Affiliation> => {
      return await Affiliation.findByURI('Chained VersionedTemplate.owner', context, parent.ownerId);
    },

    // Chained resolver to return the User who created the version
    versionedBy: async (parent: VersionedTemplate, _, context: MyContext): Promise<User> => {
      return await User.findById('Chained VersionedTemplate.versionedBy', context, parent.versionedById);
    },

    // Chained resolver to return the VersionedSections associated with this VersioneTemplate
    versionedSections: async (parent: VersionedTemplate, _, context: MyContext): Promise<VersionedSection[]> => {
      return await VersionedSection.findByTemplateId('Chained VersionedTemplate.versionedSection', context, parent.id);
    },

    created: (parent: VersionedTemplate) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: VersionedTemplate) => {
      return normaliseDateTime(parent.modified);
    }
  },
};
