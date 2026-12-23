import { Resolvers } from "../types.js";
import { ResearchDomain } from "../models/ResearchDomain.js";
import { MyContext } from '../context.js';
import { UserRole } from "../models/User.js";
import { authenticatedResolver } from "../services/authService.js";
import { normaliseDateTime } from "../utils/helpers.js";

export const resolvers: Resolvers = {
  Query: {
    // return all of the top level research domains
    topLevelResearchDomains: authenticatedResolver(
      'topLevelResearchDomains resolver',
      UserRole.RESEARCHER,
      async (_, __, context: MyContext): Promise<ResearchDomain[]> => {
        return await ResearchDomain.topLevelDomains('topLevelResearchDomains resolver', context);
      }
    ),

    // return all of the child research domains for the specified parent domain
    childResearchDomains: authenticatedResolver(
      'childResearchDomains resolver',
      UserRole.RESEARCHER,
      async (_, { parentResearchDomainId }, context: MyContext): Promise<ResearchDomain[]> => {
        return await ResearchDomain.findByParentId('childResearchDomains resolver', context, parentResearchDomainId);
      }
    ),

    // search for research domains by the specified URI
    researchDomainByURI: authenticatedResolver(
      'researchDomains resolver',
      UserRole.RESEARCHER,
      async (_, { uri }, context: MyContext): Promise<ResearchDomain> => {
        return await ResearchDomain.findByURI('researchDomains resolver', context, uri);
      }
    )
  },
  ResearchDomain: {
    parentResearchDomain: async (parent: ResearchDomain, _, context: MyContext): Promise<ResearchDomain | null> => {
      if (parent.parentResearchDomainId) {
        return await ResearchDomain.findById('ResearchDomain.parentResearchDomain', context, parent.parentResearchDomainId);
      }
      return null;
    },
    created: (parent: ResearchDomain) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: ResearchDomain) => {
      return normaliseDateTime(parent.modified);
    }
  },
};
