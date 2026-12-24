import { toErrorMessage } from '@dmptool/utils';
import { awsConfig } from '../config/awsConfig.js';
import { readRunOptions, RUN_USAGE, type RunOptions } from '../config/dataSyncConfig.js';
import { MySQLConnection } from '../datasources/mysql.js';
import { createOpenSearchServerlessClient } from '../datasources/openSearch.js';
import type { Logger } from 'pino';
import { logger } from '../logger.js';
import { acquireSyncJobLock, finishSyncJob } from '../models/SyncJobLock.js';
import { SYNC_JOBS } from '../services/dataSync/jobs.js';
import { countDocuments, publishSnapshot, type Snapshot, type SyncDocument } from '../services/syncIndexService.js';
import { buildScriptContext, isMainModule } from './scriptContext.js';

const REFERENCE = 'runDataSync';

// Log each document as it passes (--verbose)
async function* logged(documents: Snapshot['documents'], log: Logger): AsyncIterable<SyncDocument> {
  for await (const doc of documents) {
    log.info({ id: doc.id, source: doc.source }, 'Sync document');
    yield doc;
  }
}

/**
 * Run one scheduled data sync job: `runDataSync <re3data|ror> [flags]`. A publish holds the job's
 * MySQL lock for its whole run. Returns the process exit code.
 */
export async function runDataSync(argv: string[]): Promise<number> {
  if (argv.includes('--help') || argv.includes('-h')) {
    console.info(RUN_USAGE);
    return 0;
  }
  let options: RunOptions;
  try {
    options = readRunOptions(argv);
  } catch (error) {
    logger.error({ err: error }, 'Invalid data sync arguments');
    return 1;
  }

  const job = SYNC_JOBS[options.job];
  const sqlDataSource = new MySQLConnection();
  // Dry runs never touch OpenSearch
  const client = options.dryRun ? null : createOpenSearchServerlessClient(awsConfig.opensearchServerless);
  const context = buildScriptContext(sqlDataSource);
  // The context's logger tags each line with the app and environment
  const log = context.logger;
  const started = Date.now();
  let locked = false;
  let published = false;

  try {
    await sqlDataSource.validateConnection();
    if (!options.dryRun) {
      locked = await acquireSyncJobLock(context, REFERENCE, options.job);
      if (!locked) {
        log.warn({ job: options.job }, 'Another run holds the data sync lock; not starting');
        return 1;
      }
    }

    let snapshot = await job.prepare({ context, options });
    if (options.verbose) snapshot = { ...snapshot, documents: logged(snapshot.documents, log) };

    if (options.dryRun) {
      const count = await countDocuments(snapshot);
      log.info({ job: options.job, alias: job.alias, count, durationMs: Date.now() - started }, 'Dry run complete');
      return 0;
    }

    const result = await publishSnapshot(client, job.alias, snapshot, log);
    published = true;
    log.info({ job: options.job, alias: job.alias, ...result, durationMs: Date.now() - started }, 'Data sync published');
    await finishSyncJob(context, REFERENCE, options.job);
    return 0;
  } catch (error) {
    if (published) {
      // The new index is live and its MySQL changes are committed: only the lock row is wrong
      log.error({ job: options.job, err: error },
        'Data sync published, but its success could not be recorded; the lock stays RUNNING until it is stale');
      return 1;
    }
    log.error({ job: options.job, err: error }, 'Data sync failed');
    if (locked) {
      await finishSyncJob(context, REFERENCE, options.job, toErrorMessage(error))
        .catch((err: unknown) => log.error({ job: options.job, err }, 'Could not record the failure; the lock stays RUNNING until it is stale'));
    }
    return 1;
  } finally {
    await Promise.allSettled([sqlDataSource.close(), client?.close()]);
  }
}

if (isMainModule(import.meta.url)) {
  process.exitCode = await runDataSync(process.argv.slice(2));
}
