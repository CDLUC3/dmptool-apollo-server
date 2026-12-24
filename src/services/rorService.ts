import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import streamArray from "stream-json/streamers/stream-array.js";
import { ROR_RELEASE_URL, ZENODO_RECORD_ID } from "../config/dataSyncConfig.js";
import { affiliationDomain, normalizeDomain, ROR_ID_PATTERN } from "../utils/affiliationNames.js";
import { fetchSyncInput, RetryableSyncError } from "../utils/syncHttp.js";

// Upper bounds on the download and on the JSON inside it (the v2 dump is ~60 MiB zipped, ~1 GiB of JSON)
export const ROR_MAX_ZIP_BYTES = 128 * 1024 ** 2;
export const ROR_MAX_JSON_BYTES = 2 * 1024 ** 3;

export interface RorRecord {
  id: string;
  names: { types: string[]; value: string }[];
  domains: string[];
  links: { type: string; value: string }[];
  types: string[];
  status: string;
  relationships: { type: string; id: string }[];
}
export interface RorEntry {
  ror_id: string;
  ror_name: string;
  ror_abbreviations: string[];
  ror_aliases: string[];
  ror_domain: string | null;
  domains: string[];
  ror_homepage: string | null;
  ror_types: string[];
  rorStatus: string;
  successorUri: string | null;
}
export interface RorRelease {
  recordId: string;
  version?: string;
  date?: string;
  filename?: string;
  size?: number;
  checksum?: string;
  entries: Map<string, RorEntry>;
}

export interface RorLoadOptions {
  // A local ROR v2 JSON file to read instead of downloading (preview runs only)
  file?: string;
  // A specific Zenodo release instead of the latest
  recordId?: string;
  httpMs: number;
  limits?: { zipBytes: number; jsonBytes: number };
}

function validStrings(values: string[]) {
  return Array.isArray(values) && values.every((v) => typeof v === "string" && v.trim());
}

/**
 * Validates and normalizes ROR v2 records one at a time, so a release can be streamed without
 * holding the raw JSON. `finish` resolves successors once every record is known.
 */
export function createRorNormalizer(): { add(record: RorRecord): void; finish(): Map<string, RorEntry> } {
  const entries = new Map<string, RorEntry>();
  const edges = new Map<string, string>();
  return {
    add(r: RorRecord) {
      if (
        !ROR_ID_PATTERN.test(r?.id) ||
        entries.has(r.id) ||
        !["active", "inactive", "withdrawn"].includes(r.status) ||
        !validStrings(r.types) ||
        !validStrings(r.domains) ||
        !Array.isArray(r.names) ||
        !r.names.every((n) => validStrings(n.types) && validStrings([n.value])) ||
        !Array.isArray(r.links) ||
        !Array.isArray(r.relationships)
      )
        throw new Error("Invalid or duplicate ROR record " + r?.id);
      const names = (kind: string) => r.names.filter((n) => n.types.includes(kind)).map((n) => n.value.trim());
      const display = names("ror_display");
      if (display.length !== 1) throw new Error("Missing or ambiguous ROR name " + r.id);
      const homepage = r.links.find((l) => l.type === "website")?.value.trim() || null;
      const domains = r.domains.length
        ? r.domains.map(normalizeDomain).filter(Boolean)
        : [affiliationDomain(homepage)].filter(Boolean);
      entries.set(r.id, {
        ror_id: r.id,
        ror_name: display[0],
        ror_abbreviations: names("acronym"),
        ror_aliases: names("alias"),
        ror_domain: domains[0] ?? null,
        domains,
        ror_homepage: homepage,
        ror_types: r.types,
        rorStatus: r.status,
        successorUri: null,
      });
      const successors = r.relationships.filter((edge) => edge.type === "successor");
      if (r.status !== "active" && successors.length === 1) edges.set(r.id, successors[0].id);
    },
    finish() {
      if (!entries.size) throw new Error("Empty ROR release");
      for (const [id, next] of edges) {
        const visited = new Set([id]);
        let uri = next;
        while (uri && !visited.has(uri)) {
          if (entries.get(uri)?.rorStatus === "active") {
            entries.get(id).successorUri = uri;
            break;
          }
          visited.add(uri);
          uri = edges.get(uri);
        }
      }
      return entries;
    },
  };
}

export function selectMember(files: string[], version: string) {
  const json = files.filter((f) => f.endsWith(".json"));
  const marked = json.filter((f) => f.endsWith("_schema_v2.json"));
  const candidates = marked.length || /^v?1\./.test(version) ? marked : json;
  if (candidates.length !== 1 || !/^\w[\w.-]*\.json$/.test(candidates[0]))
    throw new Error("Expected a single safe ROR v2 JSON file");
  return candidates[0];
}
function zenodo(url: string) {
  const source = new URL(url);
  if (source.origin !== "https://zenodo.org" || source.username || source.password)
    throw new Error("Expected a Zenodo release");
  return source;
}

// Fails the stream once more than `max` bytes have passed through
class RorTooLargeError extends Error {}

function byteLimit(max: number) {
  let count = 0;
  return new Transform({
    transform(chunk: Buffer, _encoding, done) {
      count += chunk.length;
      if (count > max) done(new RorTooLargeError("ROR JSON is too large"));
      else done(null, chunk);
    },
  });
}

// Parse a top-level JSON array one element at a time into the normalizer
async function normalizeStream(input: Readable, maxBytes: number) {
  const normalizer = createRorNormalizer();
  await pipeline(input, byteLimit(maxBytes), streamArray.withParserAsStream(), async (items: AsyncIterable<{ value: RorRecord }>) => {
    for await (const { value } of items) normalizer.add(value);
  });
  return normalizer.finish();
}

// How much of unzip's stderr to keep for the error message
const STDERR_TAIL_BYTES = 4096;

// Run unzip. `exited` fails on a non-zero exit, with the last line unzip wrote to stderr; `stop`
// kills it if it is still running.
function unzip(args: string[]) {
  const child = spawn("unzip", args, { stdio: ["ignore", "pipe", "pipe"] });
  let running = true;
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (text: string) => {
    stderr = (stderr + text).slice(-STDERR_TAIL_BYTES);
  });
  const exited = new Promise<void>((resolve, reject) => {
    child.on("error", reject);
    child.on("close", (code: number | null, signal: string | null) => {
      running = false;
      if (code === 0) return resolve();
      const detail = stderr.trim().split("\n").at(-1)?.trim();
      reject(new Error(`unzip exited with ${code ?? signal}${detail ? `: ${detail}` : ""}`));
    });
  });
  exited.catch(() => undefined); // awaited by the caller; never left unhandled
  return { child, exited, stop: () => { if (running) child.kill(); } };
}

async function listArchive(archive: string): Promise<string[]> {
  const { child, exited } = unzip(["-Z1", archive]);
  const chunks: Buffer[] = [];
  for await (const chunk of child.stdout) chunks.push(chunk as Buffer);
  await exited;
  return Buffer.concat(chunks).toString("utf8").split("\n");
}

async function extractMember(archive: string, member: string, maxBytes: number): Promise<Map<string, RorEntry>> {
  const { child, exited, stop } = unzip(["-p", archive, member]);
  try {
    const entries = await normalizeStream(child.stdout, maxBytes);
    await exited;
    return entries;
  } catch (error) {
    // Still writing: we stopped reading (a size limit, bad JSON), so stop unzip too
    if (!child.stdout.readableEnded) stop();
    const unzipError = await exited.then(() => undefined, (failure: unknown) => failure);
    // unzip failing partway ends its output early, so the parser fails first: unzip's own error,
    // with its stderr, says why
    if (child.stdout.readableEnded && unzipError) throw unzipError;
    if (error instanceof RorTooLargeError) throw error;
    // A corrupt member streams out in full, garbage and all, and unzip only reports it (bad CRC)
    // at the end, after the parser has failed: test the member, and prefer what unzip says
    throw (await testMember(archive, member)) ?? error;
  }
}

// unzip's error for a member that fails its test (bad CRC, invalid compressed data), if it does.
// unzip -t reports a bad member on stdout, not stderr.
async function testMember(archive: string, member: string): Promise<Error | undefined> {
  const { child, exited } = unzip(["-tq", archive, member]);
  let report = "";
  child.stdout.setEncoding("utf8");
  for await (const text of child.stdout) report = (report + text).slice(-STDERR_TAIL_BYTES);
  return exited.then(() => undefined, (failure: Error) => {
    const detail = report.split("\n").map((line) => line.trim()).find((line) => line && !line.startsWith("At least one error"));
    return detail && !failure.message.includes(":") ? new Error(`${failure.message}: ${detail}`) : failure;
  });
}

/**
 * Load a ROR v2 release: download the Zenodo ZIP (size and MD5 checked), then stream its one JSON
 * member through the normalizer. Nothing is held in memory but the normalized entries.
 */
export async function loadRorRelease(options: RorLoadOptions): Promise<RorRelease> {
  const limits = options.limits ?? { zipBytes: ROR_MAX_ZIP_BYTES, jsonBytes: ROR_MAX_JSON_BYTES };
  if (options.file) {
    return { recordId: "local", entries: await normalizeStream(createReadStream(options.file), limits.jsonBytes) };
  }
  const url = zenodo(ROR_RELEASE_URL);
  if (options.recordId) url.pathname = "/api/records/" + options.recordId;
  const { id, metadata, files } = await fetchSyncInput(url, options.httpMs, (response) => response.json());
  const zips = files.filter((f: { key: string }) => f.key.endsWith(".zip"));
  if (
    !ZENODO_RECORD_ID.test(String(id)) ||
    (options.recordId && String(id) !== options.recordId) ||
    !metadata.version ||
    zips.length !== 1
  )
    throw new Error("Invalid ROR release metadata");
  const { key, size, checksum, links } = zips[0];
  if (!Number.isSafeInteger(size) || size <= 0 || size > limits.zipBytes || !/^md5:[0-9a-f]{32}$/.test(checksum))
    throw new Error("Invalid ROR ZIP size or checksum");
  const info = {
    recordId: String(id),
    version: metadata.version,
    date: metadata.publication_date,
    filename: key,
    size,
    checksum,
  };
  const scratch = await mkdtemp(join(tmpdir(), "ror-"));
  try {
    const archive = join(scratch, "release.zip");
    // Each attempt downloads the whole file again over what an earlier attempt wrote. The timeout
    // is for a stalled download (no data for httpMs), not for the whole of it.
    await fetchSyncInput(zenodo(links.self), options.httpMs, async (response, progress) => {
      const hash = createHash("md5");
      let count = 0;
      async function* verified() {
        const reader = response.body.getReader();
        try {
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            progress();
            count += value.length;
            if (count > size) throw new Error("Oversized ROR download");
            hash.update(value);
            yield value;
          }
          if (count < size) throw new RetryableSyncError(`ROR download stopped at ${count} of ${size} bytes`);
          if ("md5:" + hash.digest("hex") !== checksum) throw new Error("ROR download checksum mismatch");
        } finally {
          await reader.cancel();
        }
      }
      await pipeline(verified(), createWriteStream(archive));
    });
    const member = selectMember(await listArchive(archive), metadata.version);
    return { ...info, entries: await extractMember(archive, member, limits.jsonBytes) };
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}
