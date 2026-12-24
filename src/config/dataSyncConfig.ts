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
// The ROR data dump's Zenodo concept record: it always resolves to the latest release. It must be
// on https://zenodo.org.
export const ROR_RELEASE_URL = process.env.ROR_RELEASE_URL || 'https://zenodo.org/api/records/6347574';

export const SYNC_HTTP_TIMEOUT_MS = 120_000;
export const SYNC_VISIBILITY_TIMEOUT_MS = 180_000;

// A Zenodo record ID
export const ZENODO_RECORD_ID = /^[1-9]\d*$/;
