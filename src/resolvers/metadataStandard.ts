import { prepareObjectForLogs } from '../logger.js';
import { MetadataStandardSearchResults, Resolvers } from "../types.js";
import { DEFAULT_DMPTOOL_METADATA_STANDARD_URL, MetadataStandard } from "../models/MetadataStandard.js";
import { MyContext } from '../context.js';
import { UserRole } from '../models/User.js';
import { authenticatedResolver } from '../services/authService.js';
import { ForbiddenError, InternalServerError, NotFoundError } from '../utils/graphQLErrors.js';
import { ResearchDomain } from '../models/ResearchDomain.js';
import { PaginationOptionsForCursors, PaginationOptionsForOffsets, PaginationType } from '../types/general.js';
import { isNullOrUndefined, normaliseDateTime } from '../utils/helpers.js';

export const resolvers: Resolvers = {
  Query: {
    // searches the metadata standards table or returns all standards if no critieria is specified
    metadataStandards: async (_, params, context: MyContext): Promise<MetadataStandardSearchResults> => {
      const reference = 'metadataStandards resolver';
      const { term, researchDomainId, paginationOptions } = params;
      try {
        const opts = !isNullOrUndefined(paginationOptions) && paginationOptions.type === PaginationType.OFFSET
          ? paginationOptions as PaginationOptionsForOffsets
          : { ...paginationOptions, type: PaginationType.CURSOR } as PaginationOptionsForCursors;

        return await MetadataStandard.search(reference, context, term, researchDomainId, opts);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // return a single metadata standard
    metadataStandard: async (_, { uri }, context: MyContext): Promise<MetadataStandard> => {
      const reference = 'metadataStandard resolver';
      try {
        return await MetadataStandard.findByURI(reference, context, uri);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
    // Return metadata standards matching a list of unique URIs
    metadataStandardsByURIs: authenticatedResolver(
      'metadataStandardsByURIs resolver',
      UserRole.RESEARCHER,
      async (_, { uris }, context: MyContext): Promise<MetadataStandard[]> => {
        return await MetadataStandard.findByURIs('metadataStandardsByURIs resolver', context, uris);
      }
    ),
  },

  Mutation: {
    // add a new Metadata Standard
    addMetadataStandard: authenticatedResolver(
      'addMetadataStandard resolver',
      UserRole.RESEARCHER,
      async (_, { input }, context: MyContext) => {
        const reference = 'addMetadataStandard resolver';
        const newStandard = new MetadataStandard(input);
        const created = await newStandard.create(context);

        if (!created?.id) {
          // A null was returned so add a generic error and return it
          if (!newStandard.errors['general']) {
            newStandard.addError('general', 'Unable to create Metadata Standard');
          }
          return newStandard;
        }

        // If any ResearchDomains were specified and there were no errors creating the record
        if (Array.isArray(input.researchDomainIds)) {
          if (created && !created.hasErrors()) {
            const addErrors = [];
            // Add any researchDomains associations
            for (const id of input.researchDomainIds) {
              const domain = await ResearchDomain.findById(reference, context, id);
              if (domain) {
                const wasAdded = await domain.addToMetadataStandard(context, created.id);
                if (!wasAdded) {
                  addErrors.push(domain.name);
                }
              }
            }
            // If there were errors adding the research domains add an error to the MetadataStandard
            if (addErrors.length > 0) {
              created.addError('researchDomains', `Created but unable to assign domains: ${addErrors.join(', ')}`);
            }
          }
        }
        return created.hasErrors() ? created : await MetadataStandard.findById(reference, context, created.id);
      }
    ),

    // update an existing Metadata Standard
    updateMetadataStandard: authenticatedResolver(
      'updateMetadataStandard resolver',
      UserRole.ADMIN,
      async (_, { input }, context: MyContext) => {
        const reference = 'updateMetadataStandard resolver';
        // No updates to standards managed elsewhere!
        if (!input.uri.startsWith(DEFAULT_DMPTOOL_METADATA_STANDARD_URL)) {
          throw ForbiddenError();
        }

        const standard = await MetadataStandard.findByURI(reference, context, input.uri);
        if (!standard) {
          throw NotFoundError();
        }

        const toUpdate = new MetadataStandard(input);
        const updated = await toUpdate.update(context);

        if (updated && !updated.hasErrors()) {
          // Fetch all of the current ResearchDomains associated with this MetadataStandard
          const researchDomains = await ResearchDomain.findByMetadataStandardId(reference, context, standard.id);
          const currentDomainIds = researchDomains ? researchDomains.map((d) => d.id) : [];

          // Use the helper function to determine which ResearchDomains to keep
          const { idsToBeRemoved, idsToBeSaved } = MetadataStandard.reconcileAssociationIds(
            currentDomainIds,
            input.researchDomainIds
          );

          const associationErrors = [];
          const removeErrors = [];
          // Delete any ResearchDomain associations that were removed
          for (const id of idsToBeRemoved) {
            const dom = await ResearchDomain.findById(reference, context, id as number);
            if (dom) {
              const wasRemoved = dom.removeFromMetadataStandard(context, updated.id);
              if (!wasRemoved) {
                removeErrors.push(dom.name);
              }
            }
          }
          // If there were errors removing the research domains add an error to the MetadataStandard
          if (removeErrors.length > 0) {
            associationErrors.push(`Unable to remove domains: ${removeErrors.join(', ')}`);
          }

          const addErrors = [];
          // Add any new ResearchDomain associations
          for (const id of idsToBeSaved) {
            const dom = await ResearchDomain.findById(reference, context, id as number);
            if (dom) {
              const wasAdded = dom.addToMetadataStandard(context, updated.id);
              if (!wasAdded) {
                addErrors.push(dom.name);
              }
            }
          }
          // If there were errors adding the research domains add an error to the MetadataStandard
          if (addErrors.length > 0) {
            associationErrors.push(`Unable to assign domains: ${addErrors.join(', ')}`);
          }

          // If any errors were encountered adding/removing associations
          if (associationErrors.length > 0) {
            updated.addError('researchDomains', `Updated but ${associationErrors.join('; ')}`);
          }

          // Reload since the research domains may have changed
          return updated.hasErrors() ? updated : await MetadataStandard.findById(reference, context, standard.id);
        }
        // Otherwise there were errors so return the object with errors
        return updated;
      }
    ),

    // delete a Metadata Standard
    removeMetadataStandard: authenticatedResolver(
      'removeMetadataStandard resolver',
      UserRole.ADMIN,
      async (_, { uri }, context: MyContext) => {
        // No removals of standards managed elsewhere!
        if (!uri.startsWith(DEFAULT_DMPTOOL_METADATA_STANDARD_URL)) {
          throw ForbiddenError();
        }

        const standard = await MetadataStandard.findByURI('removeMetadataStandard resolver', context, uri);
        if (!standard) {
          throw NotFoundError();
        }

        // TODO: We should do a check to see if it has been used and then either NOT allow the deletion
        //       or notify that it is being done and to what DMPs
        const deleted = await standard.delete(context);

        // No need to remove the related research domain associations the DB will cascade the deletion
        return deleted
      }
    ),

    // merge two metadata standards
    mergeMetadataStandards: authenticatedResolver(
      'mergeMetadataStandards resolver',
      UserRole.SUPERADMIN,
      async (_, { metadataStandardToKeepId, metadataStandardToRemoveId }, context: MyContext) => {
        const reference = 'mergeMetadataStandards resolver';
        const toKeep = await MetadataStandard.findById(reference, context, metadataStandardToKeepId);
        const toRemove = await MetadataStandard.findById(reference, context, metadataStandardToRemoveId);

        if (!toKeep || !toRemove) {
          throw NotFoundError();
        }
        //No removals of standards managed elsewhere!
        if (!toRemove.uri.startsWith(DEFAULT_DMPTOOL_METADATA_STANDARD_URL)) {
          throw ForbiddenError();
        }

        // Only modify the one we want to keep if it is a DMP Tool managed standard!
        if (!toKeep.uri.startsWith(DEFAULT_DMPTOOL_METADATA_STANDARD_URL)) {
          // Merge the description in if the one we want to keep does not have one
          if (!toKeep.description) {
            toKeep.description = toRemove.description
          }
          // Merge the keywords
          if (toRemove.keywords && Array.isArray(toRemove.keywords)) {
            toRemove.keywords.forEach((keyword) => toKeep.keywords.push(keyword));
          }
          // Merge the researchDomains
          if (toRemove.researchDomains && Array.isArray(toRemove.researchDomains)) {
            toRemove.researchDomains.filter((rd) => !toKeep.researchDomains.includes(rd))
              .forEach((dom) => toKeep.researchDomains.push(dom));
          }
          await toKeep.update(context);
        }

        // TODO: We will need to update the identifiers for any project outputs that ref the one being removed!

        // Delete the one we want to remove
        await toRemove.delete(context);
        return toKeep;
      }
    ),
  },

  MetadataStandard: {
    researchDomains: async (parent: MetadataStandard, _, context: MyContext): Promise<ResearchDomain[]> => {
      if (parent.id) {
        return await ResearchDomain.findByMetadataStandardId(
          'Chained MetadataStandard.researchDomains',
          context,
          parent.id
        );
      }
      return [];
    },
    created: (parent: MetadataStandard) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: MetadataStandard) => {
      return normaliseDateTime(parent.modified);
    }
  },
};
