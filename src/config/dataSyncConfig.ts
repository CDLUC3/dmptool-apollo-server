// Run options and fixed settings for the scheduled data sync jobs (src/scripts/runDataSync.ts)

export const SYNC_JOB_NAMES = ['re3data', 'ror'] as const;
export type SyncJobName = typeof SYNC_JOB_NAMES[number];

export interface RunOptions {
  job: SyncJobName;
  // Build and count the snapshot but write nothing
  dryRun: boolean;
  // re3data: only the first N repositories (0 = all). Any limit implies a dry run.
  limit: number;
  // Print each document
  verbose: boolean;
  // ror: read a local ROR v2 JSON file instead of downloading the release (dry run only)
  file?: string;
  // ror: a specific Zenodo release instead of the latest (dry run only)
  recordId?: string;
}

// The sources the syncs read. Set these only to point at a mirror or a test server.
export const RE3DATA_API_BASE = process.env.RE3DATA_API_BASE || 'https://www.re3data.org/api/v1';
// The ROR data dump's Zenodo concept record: it always resolves to the latest release. It must be
// on https://zenodo.org.
export const ROR_RELEASE_URL = process.env.ROR_RELEASE_URL || 'https://zenodo.org/api/records/6347574';

export const SYNC_HTTP_TIMEOUT_MS = 120_000;
export const SYNC_VISIBILITY_TIMEOUT_MS = 180_000;
// ROR IDs that disappear from the registry between runs are marked missing. A few are normal (ROR
// deletes records, or an admin saved a wrong ROR ID), but more than this share of the ROR-backed
// affiliations at once points at a broken release: stop and investigate. ROR_MAX_NEW_MISSING_SHARE
// (a plain decimal from 0 to 1) overrides it, to publish once after a genuine mass withdrawal or in a
// small database. Read when the ror job runs, so a bad value fails only that job.
export function rorMaxNewMissingShare(value = process.env.ROR_MAX_NEW_MISSING_SHARE): number {
  if (value === undefined || value === "") return 0.01;
  // Not Number(), which reads "" and " " as 0 and "0x1" as 1
  if (!/^(0(\.\d+)?|1(\.0+)?|\.\d+)$/.test(value)) {
    throw new Error(`ROR_MAX_NEW_MISSING_SHARE must be a decimal from 0 to 1, such as 0.05, not "${value}"`);
  }
  return Number(value);
}

// A Zenodo record ID
export const ZENODO_RECORD_ID = /^[1-9]\d*$/;

export const RUN_USAGE = [
  'Usage: runDataSync <re3data|ror> [--dry-run] [--limit=N] [--verbose] [--file=PATH] [--record-id=ID]',
  '  --dry-run       build and count the snapshot, write nothing',
  '  --limit=N       re3data: only the first N repositories (implies --dry-run)',
  '  --verbose       print each document',
  '  --file=PATH     ror: read a local ROR v2 JSON file (implies --dry-run)',
  '  --record-id=ID  ror: use this Zenodo release instead of the latest (implies --dry-run)',
].join('\n');

/**
 * Parse `<job> [flags]`. Anything that limits or replaces the real input implies a dry run, so a
 * partial snapshot is never published.
 */
export function readRunOptions(argv: string[]): RunOptions {
  const [job, ...flags] = argv;
  if (!(SYNC_JOB_NAMES as readonly string[]).includes(job)) throw new Error(`Unknown job "${job ?? ''}". ${RUN_USAGE}`);
  const options: RunOptions = { job: job as SyncJobName, dryRun: false, limit: 0, verbose: false };

  for (const flag of flags) {
    const [name, value] = flag.split(/=(.*)/s, 2);
    if (name === '--dry-run' && value === undefined) options.dryRun = true;
    else if (name === '--verbose' && value === undefined) options.verbose = true;
    else if (name === '--limit' && options.job === 're3data' && /^\d+$/.test(value ?? '')) options.limit = Number(value);
    else if (name === '--file' && options.job === 'ror' && value) options.file = value;
    else if (name === '--record-id' && options.job === 'ror' && ZENODO_RECORD_ID.test(value ?? '')) options.recordId = value;
    else throw new Error(`Invalid option "${flag}" for ${options.job}. ${RUN_USAGE}`);
  }
  if (options.limit > 0 || options.file || options.recordId) options.dryRun = true;
  return options;
}
