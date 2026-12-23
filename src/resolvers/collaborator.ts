import { CollaboratorSearchResult, CollaboratorSearchResults, Resolvers } from "../types.js";
import {
  TemplateCollaborator,
  ProjectCollaborator,
  ProjectCollaboratorAccessLevel
} from "../models/Collaborator.js";
import { User, UserRole } from '../models/User.js';
import { MyContext } from "../context.js";
import { Template } from "../models/Template.js";
import { Project } from "../models/Project.js";
import { authenticatedResolver, isSuperAdmin } from "../services/authService.js";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError
} from "../utils/graphQLErrors.js";
import { hasPermissionOnTemplate } from "../services/templateService.js";
import { hasPermissionOnProject } from "../services/projectService.js";
import {
  validateProjectCollaboratorAccessChange,
  demoteExistingPrimaryCollaborator,
} from "../services/collaboratorService.js";
import { sendProjectCollaborationEmail } from '../services/emailService.js';
import { isNullOrUndefined, normaliseDateTime, ORCID_REGEX } from "../utils/helpers.js";
import { resolveEmail } from '../utils/emailMasking.js';
import { PaginationOptionsForCursors } from "../types/general.js";

export const resolvers: Resolvers = {
  Query: {
    // Get all of the Users that belong to another affiliation that can edit the Template
    //     - called from the Template options page
    templateCollaborators: authenticatedResolver(
      'templateCollaborators resolver',
      UserRole.ADMIN,
      async (
        _: Record<PropertyKey, never>,
        { templateId }: { templateId: number },
        context: MyContext
      ): Promise<TemplateCollaborator[]> => {
        const reference = 'templateCollaborators resolver';
        const template = await Template.findById(reference, context, templateId);
        if (isNullOrUndefined(template)) {
          throw NotFoundError();
        }

        // If the user has permission on the Template
        if (await hasPermissionOnTemplate(context, template)) {
          return await TemplateCollaborator.findByTemplateId(reference, context, templateId);
        }
        throw ForbiddenError();
      }
    ),

    projectCollaborators: authenticatedResolver(
      'projectCollaborators resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { projectId }: { projectId: number },
        context: MyContext
      ): Promise<ProjectCollaborator[]> => {
        const reference = 'projectCollaborators resolver';
        const project = await Project.findById(reference, context, projectId);
        if (isNullOrUndefined(project)) {
          throw NotFoundError();
        }

        // If the user has permission on the Project
        if (await hasPermissionOnProject(context, project, ProjectCollaboratorAccessLevel.COMMENT)) {
          return await ProjectCollaborator.findByProjectId(reference, context, projectId);
        }
        throw ForbiddenError();
      }
    ),

    findCollaborator: authenticatedResolver(
      'findCollaborator resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { term, options }: { term: string; options?: PaginationOptionsForCursors },
        context: MyContext
      ): Promise<CollaboratorSearchResults> => {
        const reference = 'findCollaborator resolver';
        if (isNullOrUndefined(term) || term.length < 4) {
          throw BadRequestError("The search term must be at least 4 characters long");
        }

        // If the incoming term is an ORCID then search by that
        if (term.match(ORCID_REGEX)) {
          const person: CollaboratorSearchResult = await ProjectCollaborator.findPotentialCollaboratorByORCID(
            reference,
            context,
            term
          );

          return {
            items: isNullOrUndefined(person) ? [] : [person],
            limit: options?.limit,
            totalCount: 1,
            nextCursor: null,
            hasNextPage: false,
          };
        }

        // If the user is a super admin then search all users
        if (isSuperAdmin(context.token)) {
          const userSearchResults = await User.search(
            reference,
            context,
            term,
            options as PaginationOptionsForCursors
          );

          // Transform user data to CollaboratorSearchResult format
          const transformedItems = userSearchResults.items.map(user => ({
            id: user.id,
            givenName: user.givenName,
            surName: user.surName,
            orcid: user.orcid,
            affiliationId: user.affiliationId,
            affiliationName: user['name']
          }));

          return {
            ...userSearchResults,
            items: transformedItems,
          };
        }

        // Otherwise search the current user's affiliation and past projects
        return await ProjectCollaborator.findPotentialCollaboratorsByTerm(
          reference,
          context,
          term,
          options as PaginationOptionsForCursors
        );
      }
    ),
  },

  Mutation: {
    // Add a collaborator to a Template
    //     - called from the Template options page
    addTemplateCollaborator: authenticatedResolver(
      'addTemplateCollaborator resolver',
      UserRole.ADMIN,
      async (
        _: Record<PropertyKey, never>,
        { templateId, email }: { templateId: number; email: string },
        context: MyContext
      ): Promise<TemplateCollaborator> => {
        const reference = 'addTemplateCollaborator resolver';
        const template = await Template.findById(reference, context, templateId);
        // The template doesn't exist
        if (isNullOrUndefined(template)) {
          throw NotFoundError();
        }

        // If the user has permission on the Template
        if (await hasPermissionOnTemplate(context, template)) {
          const invitedById = context.token?.id;
          const collaborator = await new TemplateCollaborator({ templateId, email, invitedById });
          const created = await collaborator.create(context);

          if (created?.id) {
            return created;
          }

          // A null was returned so add a generic error and return it
          if (!collaborator.errors['general']) {
            collaborator.addError('general', 'Unable to create Collaborator');
          }
          return collaborator;
        }
        throw ForbiddenError();
      }
    ),

    // Remove a TemplateCollaborator from a Template
    //     - called from the Template options page
    removeTemplateCollaborator: authenticatedResolver(
      'removeTemplateCollaborator resolver',
      UserRole.ADMIN,
      async (
        _: Record<PropertyKey, never>,
        { templateId, email }: { templateId: number; email: string },
        context: MyContext
      ): Promise<TemplateCollaborator> => {
        const reference = 'removeTemplateCollaborator resolver';
        const template = await Template.findById(reference, context, templateId);
        if (isNullOrUndefined(template)) {
          throw NotFoundError();
        }

        // If the user has permission on the Template
        if (await hasPermissionOnTemplate(context, template)) {
          const collaborator = await TemplateCollaborator.findByTemplateIdAndEmail(reference, context, templateId, email);
          if (collaborator) {
            return await collaborator.delete(context);
          }
        }
        throw ForbiddenError();
      }
    ),

    // Add a collaborator to a Project
    addProjectCollaborator: authenticatedResolver(
      'addProjectCollaborator resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { projectId, email, accessLevel }: { projectId: number; email: string; accessLevel: ProjectCollaboratorAccessLevel },
        context: MyContext
      ): Promise<ProjectCollaborator> => {
        const reference = 'addProjectCollaborator resolver';
        const project = await Project.findById(reference, context, projectId);

        // The project doesn't exist
        if (!project) {
          throw NotFoundError();
        }

        // If the user has permission on the Project
        if (await hasPermissionOnProject(context, project)) {
          const invitedById = context.token?.id;
          const projectCollaborator = new ProjectCollaborator({ projectId, email, accessLevel, invitedById });
          const created = await projectCollaborator.create(context);

          if (created?.id) {
            return created;
          }

          // A null was returned so add a generic error and return it
          if (!projectCollaborator.errors['general']) {
            projectCollaborator.addError('general', 'Unable to create Project collaborator');
          }
          return projectCollaborator;
        }
        throw ForbiddenError();
      }
    ),

    // Update a collaborator on a Project
    updateProjectCollaborator: authenticatedResolver(
      'updateProjectCollaborator resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { projectCollaboratorId, accessLevel }: { projectCollaboratorId: number; accessLevel: ProjectCollaboratorAccessLevel },
        context: MyContext
      ): Promise<ProjectCollaborator> => {
        const reference = 'updateProjectCollaborator resolver';
        const projectCollaborator = await ProjectCollaborator.findById(reference, context, projectCollaboratorId);

        // The projectCollaborator doesn't exist
        if (!projectCollaborator) {
          throw NotFoundError();
        }

        // Get project info to check permissions
        const project = await Project.findById(reference, context, projectCollaborator.projectId);

        // Validate that an access level change is allowed:
        await validateProjectCollaboratorAccessChange(
          context,
          project.id,
          projectCollaborator.accessLevel,
          accessLevel
        );

        // If the user has permission on the Project
        if (await hasPermissionOnProject(context, project)) {
          // Demote any existing PRIMARY to OWN before promoting this collaborator
          if (accessLevel === ProjectCollaboratorAccessLevel.PRIMARY) {
            await demoteExistingPrimaryCollaborator(context, project.id, projectCollaboratorId);
          }

          const newProjectCollaborator = new ProjectCollaborator({
            ...projectCollaborator,
            accessLevel: accessLevel
          });

          const updatedProjectCollaborator = await newProjectCollaborator.update(context);

          if (updatedProjectCollaborator?.id) {
            return updatedProjectCollaborator;
          }

          // A null was returned so add a generic error and return it
          if (!projectCollaborator.errors['general']) {
            projectCollaborator.addError('general', 'Unable to create Project collaborator');
          }
          return projectCollaborator;
        }
        throw ForbiddenError();
      }
    ),

    // Remove a ProjectCollaborator from a Project
    removeProjectCollaborator: authenticatedResolver(
      'removeProjectCollaborator resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { projectCollaboratorId }: { projectCollaboratorId: number },
        context: MyContext
      ): Promise<ProjectCollaborator> => {
        const reference = 'removeProjectCollaborator resolver';
        const projectCollaborator = await ProjectCollaborator.findById(reference, context, projectCollaboratorId);

        // The projectCollaborator doesn't exist
        if (!projectCollaborator) {
          throw NotFoundError();
        }

        // Get project info to check permissions
        const project = await Project.findById(reference, context, projectCollaborator.projectId);

        // If the user has permission on the Project
        if (await hasPermissionOnProject(context, project)) {
          if (projectCollaborator.accessLevel === ProjectCollaboratorAccessLevel.PRIMARY) {
            // Cannot remove a collaborator that has PRIMARY access, they must be demoted first
            if (!projectCollaborator.errors['general']) {
              projectCollaborator.addError('general', 'Cannot remove a collaborator that has PRIMARY access level');
            }
            return projectCollaborator;
          }
          return await projectCollaborator.delete(context);
        }
        throw ForbiddenError();
      }
    ),

    // Resend invite to collaborator
    resendInviteToProjectCollaborator: authenticatedResolver(
      'resendInviteToProjectCollaborator resolver',
      UserRole.RESEARCHER,
      async (
        _: Record<PropertyKey, never>,
        { projectCollaboratorId }: { projectCollaboratorId: number },
        context: MyContext
      ): Promise<ProjectCollaborator> => {
        const reference = 'resendInviteToProjectCollaborator resolver';
        const projectCollaborator = await ProjectCollaborator.findById(reference, context, projectCollaboratorId);

        // The projectCollaborator doesn't exist
        if (!projectCollaborator) {
          throw NotFoundError();
        }

        // Get project info to check permissions
        const project = await Project.findById(reference, context, projectCollaborator.projectId);

        // If the user has permission on the Project
        if (await hasPermissionOnProject(context, project)) {
          const inviter = await User.findById(reference, context, context.token?.id);

          // Send out the invitation notification (no async here, can happen in the background)
          await sendProjectCollaborationEmail(context, project.title, inviter.getName(), projectCollaborator.email, projectCollaborator.userId);

          return projectCollaborator;
        }
        throw ForbiddenError();
      }
    ),
  },

  CollaboratorSearchResult: {
    email: (parent: CollaboratorSearchResult, _, context: MyContext): string | null => {
      return resolveEmail(parent?.email, context);
    },
  },

  ProjectCollaborator: {
    email: (parent: ProjectCollaborator, _, context: MyContext): string | null => {
      return resolveEmail(parent?.email, context);
    },

    // Chained resolver to fetch the User record
    user: async (parent: ProjectCollaborator, _, context: MyContext): Promise<User> => {
      if (!isNullOrUndefined(parent?.userId)) {
        return await User.findById('Chained TemplateController.user', context, parent.userId);
      }
    },

    invitedBy: async (parent: ProjectCollaborator, _, context: MyContext): Promise<User> => {
      if (!isNullOrUndefined(parent?.invitedById)) {
        return await User.findById(
          'Chained ProjectCollaborator.invitedBy',
          context,
          parent.invitedById
        );
      }
    },

    created: (parent: ProjectCollaborator) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: ProjectCollaborator) => {
      return normaliseDateTime(parent.modified);
    }
  },

  TemplateCollaborator: {
    email: (parent: TemplateCollaborator, _, context: MyContext): string | null => {
      return resolveEmail(parent?.email, context);
    },

    // Chained resolver to fetch the Template info
    template: async (parent: TemplateCollaborator, _, context: MyContext): Promise<Template> => {
      if (!isNullOrUndefined(parent?.templateId)) {
        return await Template.findById(
          'Chained TemplateCollaborator.template',
          context,
          parent.templateId
        );
      }
    },

    // Chained resolver to fetch the Affiliation info for the user
    invitedBy: async (parent: TemplateCollaborator, _, context: MyContext): Promise<User> => {
      return await User.findById('Chained TemplateCollaborator.invitedBy', context, parent.invitedById);
    },

    // Chained resolver to fetch the User record
    user: async (parent: TemplateCollaborator, _, context: MyContext): Promise<User> => {
      if (!isNullOrUndefined(parent?.userId)) {
        return await User.findById('Chained TemplateController.user', context, parent.userId);
      }
    },

    created: (parent: TemplateCollaborator) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: TemplateCollaborator) => {
      return normaliseDateTime(parent.modified);
    }
  },
};
