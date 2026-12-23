import { Resolvers } from "../types.js";
import { MyContext } from "../context.js";
import { VersionedQuestionCondition } from "../models/VersionedQuestionCondition.js";
import { VersionedQuestionConditionGroup } from "../models/VersionedQuestionConditionGroups.js";
import { authenticatedResolver } from "../services/authService.js";
import { UserRole } from "../models/User.js";
import { normaliseDateTime } from "../utils/helpers.js";

export const resolvers: Resolvers = {
  Query: {
    // return all published condition groups (and their nested
    // conditions) for the specified versioned question
    publishedConditionGroupsForQuestion: authenticatedResolver(
      'publishedConditionGroupsForQuestion resolver',
      UserRole.RESEARCHER,
      async (_, { versionedQuestionId }, context: MyContext): Promise<VersionedQuestionConditionGroup[]> => {
        return await VersionedQuestionConditionGroup.findByVersionedQuestionId(
          'publishedConditionGroupsForQuestion resolver',
          context,
          versionedQuestionId
        );
      }
    ),
  },

  VersionedQuestionConditionGroup: {
    conditions: async (parent: VersionedQuestionConditionGroup, _, context: MyContext) => {
      return await VersionedQuestionCondition.findByVersionedQuestionConditionGroupId(
        'VersionedQuestionConditionGroup.conditions resolver',
        context,
        parent.id
      );
    },
    created: (parent: VersionedQuestionConditionGroup) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: VersionedQuestionConditionGroup) => {
      return normaliseDateTime(parent.modified);
    }
  },

  VersionedQuestionCondition: {
    created: (parent: VersionedQuestionCondition) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: VersionedQuestionCondition) => {
      return normaliseDateTime(parent.modified);
    }
  },
};
