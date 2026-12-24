import { MyContext } from '../context.js';
import { MySqlModel } from './MySqlModel.js';

// One row per job in syncJobStatus is the lock shared by every scheduled sync job: the DMP sync and
// the re3data and ROR syncs. These are the only functions that change a job's status.
export const SYNC_JOB_TABLE = 'syncJobStatus';

export enum SyncJobStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

/**
 * Take the job's lock. The conditional UPDATE is a single atomic statement, so two workers can't
 * both get the lock. A RUNNING lock older than `staleAfterHours` is treated as left behind by a
 * crashed worker and taken over.
 *
 * @returns true if this worker now holds the lock, false if another run holds it
 * @throws when a query fails, so that a database problem isn't mistaken for a held lock
 */
export async function acquireSyncJobLock(
  context: MyContext,
  reference: string,
  jobName: string,
  staleAfterHours = 24,
): Promise<boolean> {
  await MySqlModel.queryOrThrow(context, `INSERT IGNORE INTO ${SYNC_JOB_TABLE} (jobName, status) VALUES (?, 'IDLE')`, [jobName], reference);
  const [result] = await MySqlModel.queryOrThrow(
    context,
    `UPDATE ${SYNC_JOB_TABLE} SET status='RUNNING', lockedAt=NOW(), lastRunAt=NOW(), modified=NOW() ` +
    `WHERE jobName=? AND (status <> 'RUNNING' OR lockedAt < NOW() - INTERVAL ? HOUR)`,
    [jobName, String(staleAfterHours)],
    reference,
  );
  return result?.affectedRows === 1;
}

/**
 * Release the job's lock, recording the outcome: success when `error` is undefined, otherwise a
 * failure with that message.
 *
 * @throws when the row can't be updated, so the caller knows the lock is still RUNNING (until it is
 * stale)
 */
export async function finishSyncJob(
  context: MyContext,
  reference: string,
  jobName: string,
  error?: string,
): Promise<void> {
  const [result] = error === undefined
    ? await MySqlModel.queryOrThrow(
      context,
      `UPDATE ${SYNC_JOB_TABLE} SET status='COMPLETED', lastSuccessAt=NOW(), failureCount=0, errorMessage=NULL, modified=NOW() WHERE jobName=?`,
      [jobName],
      reference,
    )
    : await MySqlModel.queryOrThrow(
      context,
      `UPDATE ${SYNC_JOB_TABLE} SET status='FAILED', failureCount=failureCount+1, errorMessage=?, modified=NOW() WHERE jobName=?`,
      [error, jobName],
      reference,
    );
  if (result?.affectedRows !== 1) {
    throw new Error(`Could not record the ${error === undefined ? 'success' : 'failure'} of sync job "${jobName}"`);
  }
}
