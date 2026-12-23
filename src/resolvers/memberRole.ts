
import { prepareObjectForLogs } from '../logger.js';
import { Resolvers } from "../types.js";
import { MemberRole } from "../models/MemberRole.js";
import { MyContext } from '../context.js';
import { UserRole } from '../models/User.js';
import { authenticatedResolver } from '../services/authService.js';
import { InternalServerError } from '../utils/graphQLErrors.js';
import { normaliseDateTime } from "../utils/helpers.js";

export const resolvers: Resolvers = {
  Query: {
    // returns an array of all member roles
    memberRoles: async (_, __, context: MyContext): Promise<MemberRole[]> => {
      const reference = 'memberRoles resolver';
      try {
        return await MemberRole.all(reference, context);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // returns a member role that matches the specified ID
    memberRoleById: async (_, { memberRoleId }, context: MyContext): Promise<MemberRole> => {
      const reference = 'memberRoleById resolver';
      try {
        return await MemberRole.findById(reference, context, memberRoleId);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // returns the member role that matches the specified URL
    memberRoleByURL: async (_, { memberRoleURL }, context: MyContext): Promise<MemberRole> => {
      const reference = 'memberRoleByURL resolver';
      try {
        return await MemberRole.findByURL(reference, context, memberRoleURL);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
  },

  Mutation: {
    // add a new MemberRole
    addMemberRole: authenticatedResolver(
      'addMemberRole resolver',
      UserRole.SUPERADMIN,
      async (_, { url, label, displayOrder, description }, context: MyContext) => {
        const reference = 'addMemberRole resolver';
        const sql = 'INSERT INTO memberRoles (uri, label, description, displayOrder, createdById, modifiedById) VALUES (?, ?, ?, ?, ?, ?)';
        const userId = context.token.id.toString();
        const resp = await context.dataSources.sqlDataSource.query(
          context,
          sql,
          [url, label, description ?? null, displayOrder.toString(), userId, userId]
        );
        const created = await MemberRole.findById(reference, context, resp[0].insertId);

        if (created?.id) {
          return created;
        }

        // A null was returned so add a generic error and return it
        const newRole = new MemberRole({ url, label, description, displayOrder });
        if (!newRole.errors['general']) {
          newRole.addError('general', 'Unable to create MemberRole');
        }
        return newRole;
      }
    ),

    // update an existing MemberRole
    updateMemberRole: authenticatedResolver(
      'updateMemberRole resolver',
      UserRole.SUPERADMIN,
      async (_, { id, url, label, displayOrder, description }, context: MyContext) => {
        const sql = 'UPDATE memberRoles SET uri = ?, label = ?, description = ?, displayOrder = ?, modifiedById = ? WHERE id = ?';
        await context.dataSources.sqlDataSource.query(
          context,
          sql,
          [url, label, description ?? null, displayOrder.toString(), context.token.id.toString(), id.toString()]
        );
        return await MemberRole.findById('updateMemberRole resolver', context, id);
      }
    ),

    // remove a MemberRole
    removeMemberRole: authenticatedResolver(
      'removeMemberRole resolver',
      UserRole.SUPERADMIN,
      async (_, { id }, context: MyContext) => {
        const original = await MemberRole.findById('removeMemberRole resolver', context, id);
        const sql = 'DELETE FROM memberRoles WHERE id = ?';
        await context.dataSources.sqlDataSource.query(context, sql, [id.toString()]);
        return original;
      }
    ),
  },

  MemberRole: {
    created: (parent: MemberRole) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: MemberRole) => {
      return normaliseDateTime(parent.modified);
    }
  }
};
