import { expressMiddleware } from '@as-integrations/express5';
import { JWTAccessToken } from "../types/general.js";
import {buildContext, MyContext} from '../context.js';
import { ApolloServer } from '@apollo/server';
import { Request } from 'express-jwt';
import { Logger } from "pino";
import { MySQLConnection } from "../datasources/mysql.js";
import { DMPHubAPI } from "../datasources/dmphubAPI.js";
import { EZIDAPI } from "../datasources/EZIDAPI.js";
import { OpenSearch } from "../datasources/openSearch.js";

/**
 * Attaches the Apollo Server middleware to the Express application.
 *
 * @param apolloServer The Apollo Server instance to attach to the Express app
 * @param cache The cache instance to be used in the context
 * @param logger The logger instance to be used in the context
 * @param sqlDataSource The MySQL data source instance to be used in the context
 * @param dmphubAPIDataSource The DMPHub API data source instance to be used in the context
 * @param ezidAPIDataSource The EZID API data source instance to be used in the context
 * @param openSearchServerlessDataSource The OpenSearch data source instance to be used in the context
 * @returns The Express middleware function for the Apollo Server
 */
export async function attachApolloServer(
  apolloServer: ApolloServer<MyContext>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cache: any,
  logger: Logger,
  sqlDataSource: MySQLConnection,
  dmphubAPIDataSource: DMPHubAPI,
  ezidAPIDataSource: EZIDAPI,
  openSearchServerlessDataSource: OpenSearch
) {
  const context = buildContext(
    logger,
    cache,
    null,
    sqlDataSource,
    dmphubAPIDataSource,
    ezidAPIDataSource,
    openSearchServerlessDataSource,
  );
  context.logger.info({}, 'Attaching Apollo server');

  // Make sure we're able to establish a connection to the MySQL DB before continuing
  await sqlDataSource.validateConnection()

  // expressMiddleware accepts the same arguments:
  //   an Apollo Server instance and optional configuration options
  return expressMiddleware(apolloServer, {
    context: async ({ req }: { req: Request }) => {
      // Extract the token from the incoming request so we can pass it on to the resolvers
      // Make sure the token id is an integer if it exists
      const token = req.auth as JWTAccessToken | null;
      if (token && token.id) {
        token.id = Number.isInteger(token.id) ? token.id : parseInt(token.id as unknown as string, 10);
      }
      return buildContext(
        logger,
        cache,
        token,
        sqlDataSource,
        dmphubAPIDataSource,
        ezidAPIDataSource,
        openSearchServerlessDataSource
      );
    },
  });
}
