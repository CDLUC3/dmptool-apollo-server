
import { prepareObjectForLogs } from '../logger.js';
import { Resolvers } from "../types.js";
import { DEFAULT_DMPTOOL_LICENSE_URL, License } from "../models/License.js";
import { MyContext } from '../context.js';
import { UserRole } from '../models/User.js';
import { authenticatedResolver, isSuperAdmin } from '../services/authService.js';
import { ForbiddenError, InternalServerError, NotFoundError } from '../utils/graphQLErrors.js';
import { isNullOrUndefined, normaliseDateTime } from '../utils/helpers.js';

export const resolvers: Resolvers = {
  Query: {
    // returns all licenses
    licenses: async (_, __, context: MyContext): Promise<License[]> => {
      const reference = 'licenses resolver';
      try {
        return await License.all(reference, context);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // returns a list of recommended licenses
    recommendedLicenses: async (_, { recommended }, context: MyContext): Promise<License[]> => {
      const reference = 'recommendedLicenses resolver';
      try {
        return await License.recommended(reference, context, recommended);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },

    // return a single license
    license: async (_, { uri }, context: MyContext): Promise<License> => {
      const reference = 'license resolver';
      try {
        return await License.findByURI(reference, context, uri);
      } catch (err) {
        context.logger.error(prepareObjectForLogs(err), `Failure in ${reference}`);
        throw InternalServerError();
      }
    },
  },

  Mutation: {
    // add a new license
    addLicense: authenticatedResolver(
      'addLicense resolver',
      UserRole.ADMIN,
      async (_, { name, uri, description, recommended }, context: MyContext) => {
        const newLicense = new License({ name, uri, description, recommended });

        // Only a SuperAdmin can define a default recommended license
        if (!isSuperAdmin(context.token)) {
          newLicense.recommended = false;
        }

        const created = await newLicense.create(context);

        if (created?.id) {
          return created;
        }

        // A null was returned so add a generic error and return it
        if (!newLicense.errors['general']) {
          newLicense.addError('general', 'Unable to create License');
        }
        return newLicense;
      }
    ),

    // update an existing license
    updateLicense: authenticatedResolver(
      'updateLicense resolver',
      UserRole.ADMIN,
      async (_, { uri, name, description, recommended }, context: MyContext) => {
        const reference = 'updateLicense resolver';
        // No updates to licenses managed elsewhere!
        if (!uri.startsWith(DEFAULT_DMPTOOL_LICENSE_URL)) {
          throw ForbiddenError();
        }

        const license = await License.findByURI(reference, context, uri);
        if (isNullOrUndefined(license)) {
          throw NotFoundError();
        }

        const toUpdate = new License({ id: license.id, uri: license.uri, name, description, recommended });

        // Only a SuperAdmin can define a default recommended license, so leave as-is
        if (!isSuperAdmin(context.token)) {
          toUpdate.recommended = license.recommended;
        }

        return await toUpdate.update(context);
      }
    ),

    // remove an existing license
    removeLicense: authenticatedResolver(
      'removeLicense resolver',
      UserRole.ADMIN,
      async (_, { uri }, context: MyContext) => {
        const reference = 'removeLicense resolver';
        // No removals of licenses managed elsewhere!
        if (!uri.startsWith(DEFAULT_DMPTOOL_LICENSE_URL)) {
          throw ForbiddenError();
        }

        const license = await License.findByURI(reference, context, uri);
        if (isNullOrUndefined(license)) {
          throw NotFoundError();
        }

        // TODO: We should do a check to see if it has been used and then either NOT allow the deletion
        //       or notify that it is being done and to what DMPs
        return await license.delete(context);
      }
    ),

    // merge two licenses
    mergeLicenses: authenticatedResolver(
      'mergeLicenses resolver',
      UserRole.SUPERADMIN,
      async (_, { licenseToKeepId, licenseToRemoveId }, context: MyContext) => {
        const reference = 'mergeLicenses resolver';
        const toKeep = await License.findById(reference, context, licenseToKeepId);
        const toRemove = await License.findById(reference, context, licenseToRemoveId);

        if (!toKeep || !toRemove) {
          throw NotFoundError();
        }
        //No removals of licenses managed elsewhere!
        if (!toRemove.uri.startsWith(DEFAULT_DMPTOOL_LICENSE_URL)) {
          throw ForbiddenError();
        }

        // Only modify the one we want to keep if it is a DMP Tool managed license!
        if (toKeep.uri.startsWith(DEFAULT_DMPTOOL_LICENSE_URL)) {
          // Merge the description in if the one we want to keep does not have one
          if (!toKeep.description) {
            toKeep.description = toRemove.description
          }
          // If the one being removed is recommended then make sure the one we keep is recommended
          if (toRemove.recommended) {
            toKeep.recommended = true;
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

  License: {
    created: (parent: License) => {
      return normaliseDateTime(parent.created);
    },
    modified: (parent: License) => {
      return normaliseDateTime(parent.modified);
    }
  }
};
