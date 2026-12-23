import { Resolvers } from "../types.js";
import { MyContext } from "../context.js";
import { VersionedGuidance } from "../models/VersionedGuidance.js";
import { VersionedGuidanceGroup } from "../models/VersionedGuidanceGroup.js";
import { Guidance } from "../models/Guidance.js";
import { GuidanceGroup } from "../models/GuidanceGroup.js";
import { UserRole } from "../models/User.js";
import { authenticatedResolver } from "../services/authService.js";
import { isNullOrUndefined, normaliseDateTime } from "../utils/helpers.js";

export const resolvers: Resolvers = {
  Query: {
    // Get best practice VersionedGuidance for given Tag IDs
    bestPracticeGuidance: authenticatedResolver(
      'bestPracticeGuidance resolver',
      UserRole.RESEARCHER,
      async (_, { tagIds }, context: MyContext): Promise<VersionedGuidance[]> => {
        return await VersionedGuidance.findBestPracticeByTagIds('bestPracticeGuidance resolver', context, tagIds);
      }
    ),

    // Get all VersionedGuidance for a given affiliation and Tag IDs
    versionedGuidance: authenticatedResolver(
      'versionedGuidance resolver',
      UserRole.RESEARCHER,
      async (_, { affiliationId, tagIds }, context: MyContext): Promise<VersionedGuidance[]> => {
        return await VersionedGuidance.findByAffiliationAndTagIds(
          'versionedGuidance resolver',
          context,
          affiliationId,
          tagIds
        );
      }
    )
  },

  VersionedGuidanceGroup: {
    // Chained resolver to fetch the GuidanceGroup this is a snapshot of
    guidanceGroup: async (parent: VersionedGuidanceGroup, _, context: MyContext): Promise<GuidanceGroup> => {
      // A published group keeps no link once its editable group is deleted
      if (isNullOrUndefined(parent.guidanceGroupId)) return null;
      return await GuidanceGroup.findById('Chained VersionedGuidanceGroup.guidanceGroup', context, parent.guidanceGroupId);
    },
    // Chained resolver to fetch the VersionedGuidance items in this group
    versionedGuidance: async (parent: VersionedGuidanceGroup, _, context: MyContext): Promise<VersionedGuidance[]> => {
      return await VersionedGuidance.findByVersionedGuidanceGroupId(
        'Chained VersionedGuidanceGroup.versionedGuidance',
        context,
        parent.id
      );
    },
    created: (parent: VersionedGuidanceGroup) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: VersionedGuidanceGroup) => {
      return normaliseDateTime(parent.modified);
    },
  },

  VersionedGuidance: {
    // Chained resolver to fetch the VersionedGuidanceGroup this belongs to
    versionedGuidanceGroup: async (parent: VersionedGuidance, _, context: MyContext): Promise<VersionedGuidanceGroup> => {
      return await VersionedGuidanceGroup.findById(
        'Chained VersionedGuidance.versionedGuidanceGroup',
        context,
        parent.versionedGuidanceGroupId
      );
    },
    // Chained resolver to fetch the Guidance this is a snapshot of
    guidance: async (parent: VersionedGuidance, _, context: MyContext): Promise<Guidance> => {
      if (parent.guidanceId) {
        return await Guidance.findById('Chained VersionedGuidance.guidance', context, parent.guidanceId);
      }
      return null;
    },
    created: (parent: VersionedGuidance) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: VersionedGuidance) => {
      return normaliseDateTime(parent.modified);
    },
  }
};
