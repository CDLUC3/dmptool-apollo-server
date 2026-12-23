import { Resolvers } from "../types.js";
import { MyContext } from "../context.js";
import { NotFoundError } from "../utils/graphQLErrors.js";
import { authenticatedResolver } from "../services/authService.js";
import { UserRole } from "../models/User.js";
import { isNullOrUndefined } from "../utils/helpers.js";
import { Plan } from "../models/Plan.js";
import { handleAsyncUpdates } from "../services/planService.js";

export const resolvers: Resolvers = {
  Mutation: {
    superSyncPlanMaDMP: authenticatedResolver(
      'superSyncPlanMaDMP resolver',
      UserRole.SUPERADMIN,
      async (
        _: Record<PropertyKey, never>,
        { planId }: { planId: number },
        context: MyContext
      ): Promise<boolean> => {
        const reference = 'syncPlanMaDMP';
        const plan = await Plan.findById(reference, context, planId);

        if (isNullOrUndefined(plan)) throw NotFoundError();

        // Handle OpenSearch index update and maDMP JSON versioning in Dynamo
        await handleAsyncUpdates(reference, context, plan);

        return true;
      }
    ),
  }
}
