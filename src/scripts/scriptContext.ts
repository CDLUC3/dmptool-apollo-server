import { KeyvAdapter } from '@apollo/utils.keyvadapter';
import Keyv from 'keyv';
import { pathToFileURL } from 'node:url';
import { buildContext, type MyContext } from '../context.js';
import type { MySQLConnection } from '../datasources/mysql.js';
import type { OpenSearch } from '../datasources/openSearch.js';
import { logger } from '../logger.js';

/**
 * The Apollo context for a command-line script: no user token, an in-memory cache, and only the
 * data sources the script passes.
 */
export function buildScriptContext(sqlDataSource: MySQLConnection, openSearch: OpenSearch | null = null): MyContext {
  // Keyv exposes incompatible private fields across the installed packages.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return buildContext(logger, new KeyvAdapter(new Keyv() as any), null, sqlDataSource, null, null, openSearch);
}

/**
 * Whether the module at `moduleUrl` (its import.meta.url) is the script node was started with,
 * rather than imported (by a test, say).
 */
export function isMainModule(moduleUrl: string): boolean {
  return Boolean(process.argv[1]) && moduleUrl === pathToFileURL(process.argv[1]).href;
}
