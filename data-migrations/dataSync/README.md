# Scheduled data sync jobs

Two monthly jobs keep the search indexes in an environment's OpenSearch Serverless collection up to
date. Both run from one image (`Dockerfile.aws`, target `sync`) through one entry point,
`src/scripts/runDataSync.ts`:

| Job | Source | Alias it publishes | Also writes |
| --- | --- | --- | --- |
| `re3data` | the re3data API (`https://www.re3data.org/api/v1`) | `re3data` | nothing |
| `ror` | the latest ROR v2 data dump on Zenodo (record 6347574) | `affiliations` | `affiliations.rorStatus`, `successorUri`, and generated `displayName`/`searchName` in MySQL |

Each environment has its own collection, so the alias names are the same everywhere and each index
has exactly one writer.

## Running

```bash
# Against the compiled build (what the scheduled tasks run)
npm run build
npm run sync:re3data -- --dry-run
npm run sync:ror -- --dry-run

# From source with your .env (local development)
npm run sync:dev -- re3data --dry-run --limit=5 --verbose
npm run sync:dev -- ror --file=src/services/__tests__/fixtures/ror-v2.json --verbose
```

| Flag | Meaning |
| --- | --- |
| `--dry-run` | Build and count the snapshot. Nothing is written to OpenSearch or MySQL, and no lock is taken. |
| `--limit=N` | re3data only: the first N repositories. Implies `--dry-run`. |
| `--verbose` | Log every document. |
| `--file=PATH` | ror only: read a local ROR v2 JSON file instead of downloading. Implies `--dry-run`. |
| `--record-id=ID` | ror only: a specific Zenodo release instead of the latest. Implies `--dry-run`. |

Exit code 0 means success; 1 means bad arguments, the lock is held by another run, or the run failed.

## Settings

| Variable | Used for |
| --- | --- |
| `OPENSEARCH_SERVERLESS_NODE` | The environment's collection endpoint |
| `AWS_REGION` | SigV4 signing region (default `us-west-2`) |
| `NODE_ENV` | `production` signs requests; `development`/`test` talk to the local container unsigned |
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | The lock and, for `ror`, the affiliations table |
| `LOG_LEVEL` | Log level (default `info`) |
| `RE3DATA_API_BASE` | Optional: another re3data API, such as a mirror (default `https://www.re3data.org/api/v1`) |
| `ROR_RELEASE_URL` | Optional: another Zenodo record for the ROR dump; it must be on `https://zenodo.org` (default `https://zenodo.org/api/records/6347574`) |
| `ROR_MAX_NEW_MISSING_SHARE` | Optional: the share of ROR affiliations that may go missing in one run before it stops, as a decimal from 0 to 1 such as `0.05` (default `0.01`). Anything else fails the ror job before it downloads the release |

Everything else is fixed in code (`src/config/dataSyncConfig.ts`, `src/config/searchIndexes.ts`).
The alias names stay fixed because the collection's access policies in uc3-ops-aoss grant each
role access by index name (`re3data*`, `affiliations*`, `dmp*`).

The MySQL account needs SELECT, INSERT and UPDATE on `syncJobStatus`; SELECT on `affiliations`,
`users` and `projectFundings`; UPDATE on `affiliations`; and CREATE TEMPORARY TABLES.

## How a publish works

1. Take the job's lock: one row in `syncJobStatus`, set to `RUNNING` by a single conditional UPDATE.
   A `RUNNING` row older than 24 hours is treated as left by a crashed task and taken over.
2. Build the snapshot. The ROR dump is downloaded (size and MD5 checked) and streamed through
   `unzip -p` into the parser, so memory holds the normalized records, not the raw JSON.
   Source requests and bulk writes are retried up to 6 times, waiting 1, 2, 4, 8 and 16 s. A source
   request is retried with its body, so a download that breaks off or stalls (no data for 2
   minutes) starts again from the beginning.
3. Refuse to publish an empty snapshot, or one under 95% of the current generation's count.
4. Write a new generation `<alias>-idx-<epochMs>` in bulk requests (at most 1000 documents and
   5 MiB each, 3 at a time), retrying throttled items, then wait until every document is searchable.
5. For `ror`, apply the MySQL changes in one transaction (labels can swap under the unique key; any
   row edited since it was read rolls the whole change back). Labels an admin has set
   (`displayNameIsCustom = 1`) are never regenerated. A row whose new label would equal another
   row's label (ignoring case and accents, as the unique key does) keeps its current label; the
   run logs these `collisions` and a sample of `relabels` (every one in a dry run, 100 to a log
   line; `collisions`, `newlyMissing` and `malformed` stay at a sample of 50), so review a dry run's
   before the first publish.
   A ROR ID that is no longer in the dump is marked `rorStatus = 'missing'`. If more than 1% of
   the ROR affiliations go missing in one run, the release is probably broken, so the run stops
   before writing anything. A URI that looks like ROR but isn't a canonical ROR ID
   (`https://ror.org/0` and 8 lower-case letters or digits) is left alone and logged as
   `malformed`.
6. Move the alias to the new generation in one request. The replaced generation is kept for
   rollback; older unaliased generations are deleted.
7. Mark the lock `COMPLETED`, or `FAILED` with the error.

## Recovering

- **A run failed:** the lock row is `FAILED` with `errorMessage`; the alias still points at the old
  generation (unless the log says "Alias swap outcome unknown", in which case check the alias first).
  The next scheduled run starts normally. For `ror`, the affiliation changes are committed just
  before the alias swap, so if the swap itself failed, MySQL already has the new labels and statuses
  while search serves the old generation until the next successful run.
- **"Data sync published, but its success could not be recorded":** the new generation is live and
  its MySQL changes are committed; only the lock row still says `RUNNING`. First confirm in ECS that
  no data sync task for this job is running (a later run may have taken the lock over). Then record
  the success, so the status doesn't show a failure; the `RUNNING` check leaves a later run's status
  alone:
  `UPDATE syncJobStatus SET status='COMPLETED', lastSuccessAt=NOW(), failureCount=0, errorMessage=NULL, modified=NOW() WHERE jobName='ror' AND status='RUNNING';`
  (or `'re3data'`).
- **The lock is stuck in `RUNNING`:** first confirm in ECS that no data sync task for this job is
  running. Then release it:
  `UPDATE syncJobStatus SET status='FAILED' WHERE jobName='ror';` (or `'re3data'`). After 24 hours a
  new run takes it over anyway.
- **"N of M ROR affiliations are newly missing from the release":** compare the release with the
  previous one (`--record-id` with `--dry-run` logs the `newlyMissing` sample). If ROR really
  withdrew that many records (or the database is small, where a few stale IDs are already 1%),
  publish once with `ROR_MAX_NEW_MISSING_SHARE` raised in the task's environment, such as `0.05` in
  a container override.
- **"Affiliations changed during the sync":** an admin edited an affiliation while the run was
  building. Nothing was written; run it again.
- **"New affiliation labels clash with other rows"** or **"... clash with each other":** the error
  names each row and the row that already has the label, or the rows that would share it. Nothing was written. Rename one of them (as an admin, which marks the name
  custom), then run it again.
- **`malformed` URIs in the log:** fix the URI by hand. Until then the sync leaves the row alone.
- **Roll back a bad publish:** disable the schedule, then move the alias back to the kept generation in
  one `_aliases` request (`remove` the current index, `add` the previous one). Check reads before
  re-enabling.

## Building the image

`data-migrations/dataSync/publish.sh <repository_uri> <revision> <latest_tag>` builds the `sync`
target for `linux/amd64`, tags it `dataSync-<first 7 of revision>` and `<latest_tag>`, runs
`smoke.sh` (no network, read-only root filesystem with a writable `/tmp`, non-root user) and pushes
both tags. The CodeBuild project and the manual script in dmptool-infrastructure both call it.
