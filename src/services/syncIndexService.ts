import { setTimeout as delay } from "node:timers/promises";
import type { Client } from "@opensearch-project/opensearch";
import type { Logger } from "pino";
import { SYNC_VISIBILITY_TIMEOUT_MS } from "../config/dataSyncConfig.js";
import type { SearchAlias } from "../config/searchIndexes.js";
import { retry, SYNC_RETRY_ATTEMPTS, syncBackoffMs } from "../utils/retry.js";

export interface SyncDocument {
  id: string;
  source: Record<string, unknown>;
}

// A complete set of documents for one alias, built from scratch on every run
export interface Snapshot {
  mapping: NonNullable<Parameters<Client["indices"]["create"]>[0]["body"]>["mappings"];
  documents: AsyncIterable<SyncDocument> | Iterable<SyncDocument>;
  // How many documents the snapshot will yield. Checked against the previous generation before
  // anything is written, and against what was written before the alias moves.
  expected: number;
  // Runs once, after the new generation is verified and just before the alias moves
  beforeSwap?: () => Promise<void>;
}

export interface PublishOptions {
  // How long to wait for the new generation's documents to become searchable
  visibilityMs?: number;
}

// Bulk request limits: under the AOSS 10 MiB request cap, and few enough requests at once to
// stay within the collection's indexing capacity
export const MAX_BULK_BYTES = 5 * 1024 ** 2;
export const MAX_BULK_DOCS = 1000;
export const BULK_IN_FLIGHT = 3;
// A new generation must keep at least this share of the previous generation's documents
export const RETAIN_PERCENT = 95;
const RETRYABLE_STATUS = [429, 502, 503, 504];

class RetryableBulkError extends Error {}

function generationPattern(alias: string) {
  return new RegExp("^" + alias + "-idx-\\d+$");
}

/**
 * The index the alias points at, or null when the alias doesn't exist yet. Throws when the alias
 * points at anything but one generation of this alias.
 */
async function currentIndex(client: Client, alias: SearchAlias): Promise<string | null> {
  const exists = await client.indices.existsAlias({ name: alias });
  if (!exists.body) return null;
  const { body } = await client.indices.getAlias({ name: alias });
  const names = Object.keys(body);
  if (names.length !== 1 || !generationPattern(alias).test(names[0])) {
    throw new Error(`Unexpected target for ${alias}: ${names.join(", ")}`);
  }
  return names[0];
}

async function countIndex(client: Client, index: string): Promise<number> {
  const { body } = await client.count({ index });
  if (!Number.isSafeInteger(body.count) || body._shards?.failed !== 0) throw new Error("Invalid count for " + index);
  return body.count;
}

function retryableStatus(status: number) {
  return RETRYABLE_STATUS.includes(status);
}

// Index one batch, retrying only the items (or whole requests) that failed with a retryable status
async function writeBatch(client: Client, index: string, batch: SyncDocument[]): Promise<void> {
  let pending = batch;
  await retry(
    async () => {
      const body = pending.flatMap(({ id, source }) => [{ index: { _index: index, _id: id } }, source]);
      const result = (await client.bulk({ body })).body;
      if (result.items?.length !== pending.length) throw new Error("Missing bulk results");
      const failed: SyncDocument[] = [];
      pending.forEach((doc, i) => {
        const item = result.items[i]?.index;
        if (!item || item._id !== doc.id || !Number.isInteger(item.status)) throw new Error("Invalid bulk response");
        if (item.status >= 200 && item.status < 300 && !item.error) return;
        if (!retryableStatus(item.status)) {
          // OpenSearch's reason, such as a field the mapping rejects
          const reason = [item.error?.type, item.error?.reason].filter(Boolean).join(": ");
          throw new Error(`Indexing failed for ${doc.id} (${item.status})${reason ? `: ${reason}` : ""}`);
        }
        failed.push(doc);
      });
      if (failed.length) {
        pending = failed;
        throw new RetryableBulkError(`${failed.length} documents to retry`);
      }
    },
    {
      attempts: SYNC_RETRY_ATTEMPTS,
      delayMs: syncBackoffMs,
      retryIf: (error) =>
        error instanceof RetryableBulkError || retryableStatus(Number((error as { meta?: { statusCode?: number } })?.meta?.statusCode)),
    },
  );
}

/**
 * Walk the snapshot's documents in bulk-sized batches, rejecting a missing or duplicate ID.
 * `write` gets each batch; at most `BULK_IN_FLIGHT` writes run at once. Returns the count.
 */
async function forEachBatch(
  snapshot: Snapshot,
  index: string,
  write?: (batch: SyncDocument[]) => Promise<void>,
): Promise<number> {
  const ids = new Set<string>();
  const inFlight = new Set<Promise<void>>();
  let failure: unknown = null;
  let batch: SyncDocument[] = [];
  let bytes = 0;

  const send = async (docs: SyncDocument[]) => {
    if (!write) return;
    while (inFlight.size >= BULK_IN_FLIGHT) await Promise.race(inFlight);
    if (failure) throw failure;
    const pending: Promise<void> = write(docs)
      .catch((error) => { failure ??= error; })
      .finally(() => inFlight.delete(pending));
    inFlight.add(pending);
  };

  try {
    for await (const doc of snapshot.documents) {
      if (failure) break;
      if (!doc.id || ids.has(doc.id)) throw new Error("Missing or duplicate document ID " + doc.id);
      ids.add(doc.id);
      // The NDJSON this document adds to a bulk body: its action line and its source line
      const size = Buffer.byteLength(JSON.stringify({ index: { _index: index, _id: doc.id } }) + JSON.stringify(doc.source)) + 2;
      if (size > MAX_BULK_BYTES) throw new Error("Document too large for a bulk request: " + doc.id);
      if (batch.length >= MAX_BULK_DOCS || bytes + size > MAX_BULK_BYTES) {
        await send(batch);
        batch = [];
        bytes = 0;
      }
      batch.push(doc);
      bytes += size;
    }
    if (!failure && batch.length) await send(batch);
  } finally {
    // Let the writes already sent finish, even when this throws: the caller deletes the index
    // next, and a late bulk write could create it again
    await Promise.allSettled(inFlight);
  }
  if (failure) throw failure;
  return ids.size;
}

function checkCount(count: number, expected: number) {
  if (count === 0) throw new Error("Snapshot has no documents");
  if (count !== expected) throw new Error(`Snapshot yielded ${count} documents, expected ${expected}`);
}

/**
 * Count a snapshot's documents without writing anything (dry runs).
 */
export async function countDocuments(snapshot: Snapshot): Promise<number> {
  const count = await forEachBatch(snapshot, "");
  checkCount(count, snapshot.expected);
  return count;
}

/**
 * Publish a snapshot as a new generation `<alias>-idx-<epochMs>` and move the alias to it.
 *
 * The caller holds the job's MySQL lock, so only one run publishes an alias at a time. The alias
 * moves only when the new generation has every expected document, keeps at least 95% of the
 * previous generation's count, and the alias hasn't moved since the run started. The replaced
 * generation is kept for rollback; older unaliased generations are deleted.
 */
export async function publishSnapshot(
  client: Client,
  alias: SearchAlias,
  snapshot: Snapshot,
  log: Logger,
  options: PublishOptions = {},
): Promise<{ index: string; accepted: number; deleted: string[] }> {
  const old = await currentIndex(client, alias);
  const previous = old ? await countIndex(client, old) : 0;
  if (snapshot.expected === 0) throw new Error("Snapshot has no documents");
  if (snapshot.expected * 100 < previous * RETAIN_PERCENT) {
    throw new Error(`Snapshot of ${snapshot.expected} is below ${RETAIN_PERCENT}% of the previous ${previous}`);
  }

  const index = `${alias}-idx-${Date.now()}`;
  await client.indices.create({ index, body: { mappings: snapshot.mapping } });
  log.info({ alias, index, old, expected: snapshot.expected }, "Writing new search index generation");

  // Once updateAliases is sent the alias may point at the new index, so it must never be deleted
  let swapAttempted = false;
  try {
    const accepted = await forEachBatch(snapshot, index, (batch) => writeBatch(client, index, batch));
    checkCount(accepted, snapshot.expected);

    const deadline = Date.now() + (options.visibilityMs ?? SYNC_VISIBILITY_TIMEOUT_MS);
    for (let visible = await countIndex(client, index); visible !== accepted; visible = await countIndex(client, index)) {
      if (visible > accepted || Date.now() >= deadline) throw new Error(`${index} shows ${visible} of ${accepted} documents`);
      await delay(1000);
    }
    if ((await currentIndex(client, alias)) !== old) throw new Error(`${alias} moved during the run`);

    await snapshot.beforeSwap?.();
    const actions = [...(old ? [{ remove: { index: old, alias } }] : []), { add: { index, alias } }];
    swapAttempted = true;
    try {
      await client.indices.updateAliases({ body: { actions } }, { maxRetries: 0 });
    } catch (error) {
      // The response can be lost after the swap happened: check rather than repeat it
      if ((await currentIndex(client, alias)) !== index) {
        throw new Error(`Alias swap not confirmed for ${index}`, { cause: error });
      }
      log.warn({ alias, index, err: error }, "updateAliases failed but the alias moved");
    }
    log.info({ alias, index, old, accepted }, "Published new search index generation");

    return { index, accepted, deleted: await deleteOldGenerations(client, alias, [index, old], log) };
  } catch (error) {
    if (swapAttempted) {
      log.error({ alias, index, old, err: error }, "Alias swap outcome unknown: check the alias before the next run");
    } else {
      await client.indices.delete({ index }).catch((err) => log.warn({ index, err }, "Could not delete the unpublished index"));
    }
    throw error;
  }
}

// Delete unaliased generations of this alias, except the ones named in `keep`
async function deleteOldGenerations(client: Client, alias: SearchAlias, keep: string[], log: Logger): Promise<string[]> {
  const deleted: string[] = [];
  try {
    const { body } = await client.indices.get({ index: alias + "-idx-*" });
    for (const [name, state] of Object.entries(body)) {
      if (keep.includes(name) || !generationPattern(alias).test(name) || Object.keys(state.aliases ?? {}).length) continue;
      await client.indices.delete({ index: name });
      deleted.push(name);
    }
  } catch (error) {
    log.warn({ alias, err: error }, "Published, but deleting old generations failed");
  }
  return deleted;
}
