
import { prepareObjectForLogs } from '../logger.js';
import { Resolvers } from "../types.js";
import { ResearchOutputType } from "../models/ResearchOutputType.js";
import { MyContext } from '../context.js';
import { UserRole } from '../models/User.js';
import { authenticatedResolver } from '../services/authService.js';
import { InternalServerError, NotFoundError } from '../utils/graphQLErrors.js';
import { isNullOrUndefined, normaliseDateTime } from "../utils/helpers.js";

export const resolvers: Resolvers = {
  Query: {
    // returns an array of all research output types
    defaultResearchOutputTypes: async (_, __, context: MyContext): Promise<ResearchOutputType[]> => {
      const reference = 'ResearchOutputTypes resolver';
      try {
        return await ResearchOutputType.all(reference, context);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // returns a research output type that matches the specified ID
    researchOutputType: async (_, { id }, context: MyContext): Promise<ResearchOutputType> => {
      const reference = 'ResearchOutputTypeById resolver';
      try {
        return await ResearchOutputType.findById(reference, context, id);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // returns the research output type that matches the specified name
    researchOutputTypeByName: async (_, { name }, context: MyContext): Promise<ResearchOutputType> => {
      const reference = 'ResearchOutputTypeByURL resolver';
      try {
        const value = ResearchOutputType.nameToValue(name);
        return await ResearchOutputType.findByValue(reference, context, value);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
  },

  Mutation: {
    // add a new ResearchOutputType
    addResearchOutputType: authenticatedResolver(
      'addResearchOutputType resolver',
      UserRole.SUPERADMIN,
      async (_, { name, description }, context: MyContext) => {
        const outputType = new ResearchOutputType({ name, description });
        return await outputType.create(context);
      }
    ),

    // update an existing ResearchOutputType
    updateResearchOutputType: authenticatedResolver(
      'updateResearchOutputType resolver',
      UserRole.SUPERADMIN,
      async (_, { id, name, description }, context: MyContext) => {
        const outputType = await ResearchOutputType.findById('updateResearchOutputType resolver', context, id);

        if (isNullOrUndefined(outputType)) {
          throw NotFoundError();
        }

        outputType.name = name;
        outputType.description = description;
        return outputType.update(context);
      }
    ),

    // remove a ResearchOutputType
    removeResearchOutputType: authenticatedResolver(
      'removeResearchOutputType resolver',
      UserRole.SUPERADMIN,
      async (_, { id }, context: MyContext) => {
        const original = await ResearchOutputType.findById('removeResearchOutputType resolver', context, id);
        await original.delete(context);
        return original;
      }
    ),
  },

  ResearchOutputType: {
    created: (parent: ResearchOutputType) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: ResearchOutputType) => {
      return normaliseDateTime(parent.modified);
    }
  }
};
