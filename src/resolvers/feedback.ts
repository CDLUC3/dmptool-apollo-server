import { MyContext } from "../context.js";
import {
  ForbiddenError,
  NotFoundError
} from "../utils/graphQLErrors.js";

import { authenticatedResolver, isAdmin, isSuperAdmin } from "../services/authService.js";
import { hasPermissionOnProject } from "../services/projectService.js";
import {
  sendProjectCollaboratorsCommentsAddedEmail,
  sendFeedbackRequestEmail,
  sendFeedbackCompleteEmail
} from '../services/emailService.js';
import { canDeleteComment } from "../services/commentPermissions.js";
import { Project } from "../models/Project.js";
import { Plan } from "../models/Plan.js";
import { PlanFeedback } from "../models/PlanFeedback.js";
import { User, UserRole } from "../models/User.js";
import { ProjectCollaborator, ProjectCollaboratorAccessLevel } from "../models/Collaborator.js";
import { PlanFeedbackComment } from "../models/PlanFeedbackComment.js";
import { VersionedTemplate } from "../models/VersionedTemplate.js";
import { Affiliation } from "../models/Affiliation.js";
import { AdminNotification } from "../models/AdminNotifications.js";
import { ResolversParentTypes } from "../types.js";
import { Resolvers, PlanFeedbackStatus } from "../types.js";
import { getCurrentDate } from "../utils/helpers.js";

type PlanFeedbackParent = ResolversParentTypes['PlanFeedback'] & {
  requestedById?: number;
  completedById?: number;
};


export const resolvers: Resolvers = {
  Query: {
    // return all rounds of admin feedback for the plan
    planFeedback: authenticatedResolver(
      'feedback resolver',
      UserRole.ADMIN,
      async (
        _: Record<PropertyKey, never>,
        { planId }: { planId: number },
        context: MyContext
      ): Promise<PlanFeedback[]> => {
        const reference = 'feedback resolver';
        // Check to see if planId exists in our records
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) {
          throw NotFoundError(`Plan with ID ${planId} not found`);
        }

        // Get versionedTemplate associated with the plan
        const versionedTemplate = await VersionedTemplate.findById(reference, context, plan.versionedTemplateId);

        // If the user is a superAdmin or an admin for the same affiliation
        if (isSuperAdmin(context.token) || (isAdmin(context.token) && context.token.affiliationId === versionedTemplate.ownerId)) {

          // Check that user has permissions to access feedback
          const projectId = plan.projectId;
          const project = await Project.findById(reference, context, projectId);
          if (!project) {
            throw NotFoundError(`Project with ID ${projectId} not found`);
          }
          if (await hasPermissionOnProject(context, project)) {
            return await PlanFeedback.findByPlanId(reference, context, planId);
          }
        }
        throw ForbiddenError();
      }
    ),

    // Get all of the comments associated with the round of admin feedback
    planFeedbackComments: authenticatedResolver(
      'feedback resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { planId, planFeedbackId }: { planId: number; planFeedbackId: number },
        context: MyContext
      ): Promise<PlanFeedbackComment[]> => {
        const reference = 'feedback resolver';
        // Check to see if planId exists in our records
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) {
          throw NotFoundError(`Plan with ID ${planId} not found`);
        }

        // Check that user has permissions to access feedback
        const projectId = plan.projectId;
        const project = await Project.findById(reference, context, projectId);
        if (!project) {
          throw NotFoundError(`Project with ID ${projectId} not found`);
        }
        if (await hasPermissionOnProject(context, project)) {
          return await PlanFeedbackComment.findByFeedbackId(reference, context, planFeedbackId);
        }
        throw ForbiddenError();
      }
    ),

    // Get the current feedback status for a plan
    planFeedbackStatus: authenticatedResolver(
      'planFeedbackStatus resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { planId }: { planId: number },
        context: MyContext
      ): Promise<PlanFeedbackStatus> => {
        const reference = 'planFeedbackStatus resolver';
        // Check to see if planId exists in our records
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) {
          throw NotFoundError(`Plan with ID ${planId} not found`);
        }

        if (!plan.createdById) {
          throw NotFoundError(`Plan with ID ${planId} has no creator`);
        }

        // Fetch the plan creator to compare affiliations
        const planCreator = await User.findById(reference, context, plan.createdById);
        if (!planCreator) {
          throw NotFoundError(`User who created plan ${planId} not found`);
        }

        const projectId = plan.projectId;
        const project = await Project.findById(reference, context, projectId);
        if (!project) {
          throw NotFoundError(`Project with ID ${projectId} not found`);
        }
        if (await hasPermissionOnProject(context, project, ProjectCollaboratorAccessLevel.COMMENT)) {
          return await PlanFeedback.statusForPlan(reference, context, planId);
        }

        throw ForbiddenError();
      }
    ),
  },

  Mutation: {
    //Request a round of admin feedback
    requestFeedback: authenticatedResolver(
      'requestFeedback resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { planId, messageToOrg }: { planId: number; messageToOrg?: string | null },
        context: MyContext
      ): Promise<PlanFeedback | null> => {
        const reference = 'requestFeedback resolver';
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) {
          throw NotFoundError(`Plan with ID ${planId} not found`);
        }

        const project = await Project.findById(reference, context, plan.projectId);
        if (!project) {
          throw NotFoundError(`Project with ID ${plan.projectId} not found`);
        }

        const existingFeedback = await PlanFeedback.findByPlanId(reference, context, planId);

        const hasOpenFeedback = existingFeedback.some((fb) => fb.completed === null);
        if (hasOpenFeedback) {
          throw ForbiddenError(`There is already feedback in progress for plan ${planId}`);
        }

        const hasPrimaryPermission = await hasPermissionOnProject(context, project, ProjectCollaboratorAccessLevel.PRIMARY);

        if (hasPrimaryPermission) {
          const affiliationId = context.token.affiliationId;
          if (!affiliationId) {
            throw NotFoundError(`Affiliation for user not found`);
          }

          const affiliation = await Affiliation.findByURI(reference, context, affiliationId);

          const planURL = `/projects/${project.id}/dmp/${planId}`;
          const planOwnerName = [context.token.givenName, context.token.surname].filter(Boolean).join(' ');
          const planTitle = plan.title || 'Untitled Plan';

          await sendFeedbackRequestEmail(context, planOwnerName, planURL, planTitle, affiliation.feedbackEmails, messageToOrg ?? '');
          context.logger.info(`${reference}: feedback request email sent`);

          const feedbackComment = new PlanFeedback({
            planId,
            messageToOrg: messageToOrg ?? '',
            requestedById: context.token.id,
            requested: getCurrentDate()
          });

          const createdFeedback = await feedbackComment.create(context);

          if (createdFeedback?.id) {
            await AdminNotification.addNotificationForAffiliation(
              reference,
              context,
              affiliation.uri,
              'FEEDBACK_REQUESTED',
              { planId, feedbackId: createdFeedback.id },
            );
          }

          return createdFeedback;
        }
        throw ForbiddenError();
      }
    ),

    // Mark the feedback round as complete
    completeFeedback: authenticatedResolver(
      'completeFeedback resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { planId, planFeedbackId, summaryText, sendEmail = true }: {
          planId: number;
          planFeedbackId: number;
          summaryText?: string | null;
          sendEmail?: boolean | null;
        },
        context: MyContext
      ): Promise<PlanFeedback> => {
        const reference = 'completeFeedback resolver';
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) {
          throw NotFoundError(`Plan with ID ${planId} not found`);
        }
        const project = await Project.findById(reference, context, plan.projectId);
        if (!project) {
          throw NotFoundError(`Project with ID ${plan.projectId} not found`);
        }

        if (await hasPermissionOnProject(context, project)) {
          const feedback = await PlanFeedback.findById(reference, context, planFeedbackId);
          if (!feedback) {
            throw NotFoundError(`PlanFeedback with ID ${planFeedbackId} not found`);
          }

          const newFeedback = new PlanFeedback({
            id: feedback.id,
            planId: feedback.planId,
            requested: feedback.requested,
            requestedById: feedback.requestedById,
            completedById: context.token.id,
            completed: getCurrentDate(),
            summaryText: summaryText ?? '',
            messageToOrg: feedback.messageToOrg,
          });

          const updatedFeedback = await newFeedback.update(context);
          if (!updatedFeedback) {
            throw NotFoundError(`PlanFeedback with ID ${planFeedbackId} not found`);
          }

          if (sendEmail) {
            const planURL = `/projects/${project.id}/dmp/${planId}`;
            const adminName = [context.token.givenName, context.token.surName]
              .filter(Boolean).join(' ');

            await sendFeedbackCompleteEmail(
              context,
              feedback.requestedById,
              adminName,
              plan.title,
              planURL,
            );
          }

          return updatedFeedback;
        }
        throw ForbiddenError();
      }
    ),

    // Add feedback comment to an answer within a round of feedback
    addFeedbackComment: authenticatedResolver(
      'addFeedbackComment resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { planId, planFeedbackId, answerId, commentText }: {
          planId: number;
          planFeedbackId: number;
          answerId: number;
          commentText: string;
        },
        context: MyContext
      ): Promise<PlanFeedbackComment> => {
        const reference = 'addFeedbackComment resolver';
        // All collaborators can always submit feedback comments, but org admins/superadmins can only submit feedback comments when feedback is open
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) throw NotFoundError(`Plan with ID ${planId} not found`);

        const project = await Project.findById(reference, context, plan.projectId);
        if (!project?.id) throw NotFoundError(`Project with ID ${plan.projectId} not found`);

        const primaryCollaborator = await ProjectCollaborator.findPrimaryUserByProjectId(reference, context, project.id);

        const isCollaborator = await hasPermissionOnProject(context, project, ProjectCollaboratorAccessLevel.COMMENT);
        const isAdminOfSameOrg = isSuperAdmin(context.token) || (isAdmin(context.token) && context.token.affiliationId === primaryCollaborator.affiliationId);

        if (!isCollaborator && !isAdminOfSameOrg) {
          throw ForbiddenError();
        }

        // Admins/superadmins who are not collaborators can only comment when feedback is open
        if (!isCollaborator && isAdminOfSameOrg) {
          const feedback = await PlanFeedback.findById(reference, context, planFeedbackId);
          if (!feedback) throw NotFoundError(`Feedback with ID ${planFeedbackId} not found`);

          if (!feedback.requested || feedback.completed !== null) {
            throw ForbiddenError(`Feedback with ID ${planFeedbackId} is not requested or is already completed`);
          }
        }

        // Notify collaborators (excluding the commenter) that a comment was added
        const collaborators = await ProjectCollaborator.findByProjectId(reference, context, project.id);
        const collaboratorEmails = collaborators.map(c => c.email).filter(email => email !== context.token.email);
        await sendProjectCollaboratorsCommentsAddedEmail(context, collaboratorEmails);

        const feedbackComment = new PlanFeedbackComment({ answerId, feedbackId: planFeedbackId, commentText });
        return await feedbackComment.create(context);
      }
    ),

    // Update feedback comment for an answer within a round of feedback
    updateFeedbackComment: authenticatedResolver(
      'updateFeedbackComment resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { planId, planFeedbackCommentId, commentText }: {
          planId: number;
          planFeedbackCommentId: number;
          commentText: string;
        },
        context: MyContext
      ): Promise<PlanFeedbackComment> => {
        const reference = 'updateFeedbackComment resolver';
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) throw NotFoundError(`Plan with ID ${planId} not found`);

        const project = await Project.findById(reference, context, plan.projectId);
        if (!project?.id) throw NotFoundError(`Project with ID ${plan.projectId} not found`);

        const feedbackComment = await PlanFeedbackComment.findById(reference, context, planFeedbackCommentId);
        if (!feedbackComment) throw NotFoundError(`Feedback comment with ID ${planFeedbackCommentId} not found`);

        if (feedbackComment.createdById !== context.token.id) {
          throw ForbiddenError(`You can only update your own comments`);
        }

        feedbackComment.commentText = commentText;
        return await feedbackComment.update(context);
      }
    ),

    //Remove comment for an answer within a round of feedback
    removeFeedbackComment: authenticatedResolver(
      'removeFeedbackComment resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { planId, planFeedbackCommentId }: { planId: number; planFeedbackCommentId: number },
        context: MyContext
      ): Promise<PlanFeedbackComment> => {
        const reference = 'removeFeedbackComment resolver';
        const plan = await Plan.findById(reference, context, planId);
        if (!plan) throw NotFoundError(`Plan with ID ${planId} not found`);

        const project = await Project.findById(reference, context, plan.projectId);
        if (!project?.id) throw NotFoundError(`Project with ID ${plan.projectId} not found`);

        const feedbackComment = await PlanFeedbackComment.findById(reference, context, planFeedbackCommentId);
        if (!feedbackComment) throw NotFoundError(`Feedback comment with ID ${planFeedbackCommentId} not found`);

        const primaryCollaborator = await ProjectCollaborator.findPrimaryUserByProjectId(reference, context, project.id);

        // A comment can be deleted by the comment creator or a PRIMARY-level collaborator
        if (canDeleteComment({
          commentCreatedById: feedbackComment.createdById,
          userId: context.token.id,
          primaryCollaborator
        })) {
          return await feedbackComment.delete(context);
        }

        throw ForbiddenError(`Inadequate permission to delete feedback comment ${feedbackComment.id}`);
      }
    ),
  },

  PlanFeedback: {
    // The plan the feedback is associated with
    plan: async (parent, _, context: MyContext): Promise<Plan | null> => {
      if (parent?.plan?.id) {
        return await Plan.findById('Feedback plan resolver', context, parent.plan?.id);
      }
      return null;
    },
    // The user id that the feedback belongs to
    requestedBy: async (parent: PlanFeedbackParent, _, context: MyContext): Promise<User | null> => {
      if (parent?.requestedById) {
        return await User.findById('User resolver', context, parent?.requestedById);
      }
      return null;
    },
    // The completed by user id that the feedback belongs to
    completedBy: async (parent: PlanFeedbackParent, _, context: MyContext): Promise<User | null> => {
      if (parent?.completedById) {
        return await User.findById('User resolver', context, parent?.completedById);
      }
      return null;
    },
    feedbackComments: async (parent, _, context: MyContext): Promise<PlanFeedbackComment[]> => {
      if (!parent.id) return [];
      return await PlanFeedbackComment.findByFeedbackId('Chained PlanFeedback.feedbackComments', context, parent.id)
    }
  },
  PlanFeedbackComment: {
    // Resolver to get the user who created the comment
    user: async (parent: ResolversParentTypes['PlanFeedbackComment'], _, context: MyContext): Promise<User | null> => {
      if (parent?.createdById) {
        return await User.findById('PlanFeedbackComment user resolver', context, parent.createdById);
      }
      return null;
    },
  }
}
