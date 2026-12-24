import type { MyContext } from '../../context.js';
import type { RunOptions, SyncJobName } from '../../config/dataSyncConfig.js';
import { SEARCH_ALIASES, type SearchAlias } from '../../config/searchIndexes.js';
import type { Snapshot } from '../syncIndexService.js';
import { prepareRe3data } from '../re3dataSyncService.js';
import { prepareAffiliations } from '../affiliationSyncService.js';

// What a job's prepare step gets. It has no OpenSearch client: building a snapshot never reads or
// writes the search indexes, publishing does.
export interface SyncContext {
  context: MyContext;
  options: RunOptions;
}

// A scheduled job: builds a complete snapshot of one search alias
export interface SyncJob {
  alias: SearchAlias;
  prepare(ctx: SyncContext): Promise<Snapshot>;
}

export const SYNC_JOBS: Record<SyncJobName, SyncJob> = {
  re3data: { alias: SEARCH_ALIASES.re3data, prepare: prepareRe3data },
  ror: { alias: SEARCH_ALIASES.affiliations, prepare: prepareAffiliations },
};
