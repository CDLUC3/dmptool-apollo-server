// Run options and fixed settings for the scheduled data sync jobs (src/scripts/runDataSync.ts)

export const SYNC_JOB_NAMES = ['re3data'] as const;
export type SyncJobName = typeof SYNC_JOB_NAMES[number];

export interface RunOptions {
  job: SyncJobName;
  // Build and count the snapshot but write nothing
  dryRun: boolean;
  // re3data: only the first N repositories (0 = all). Any limit implies a dry run.
  limit: number;
  // Print each document
  verbose: boolean;
}

// The sources the syncs read. Set these only to point at a mirror or a test server.
export const RE3DATA_API_BASE = process.env.RE3DATA_API_BASE || 'https://www.re3data.org/api/v1';

export const SYNC_HTTP_TIMEOUT_MS = 120_000;
export const SYNC_VISIBILITY_TIMEOUT_MS = 180_000;
