import { jest } from "@jest/globals";
import { EventEmitter } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
import { PassThrough } from "node:stream";

// Download retries don't wait
jest.unstable_mockModule("node:timers/promises", () => ({ setTimeout: jest.fn(async () => undefined) }));

// unzip is replaced by a fake child process that streams chosen bytes, writes chosen stderr and
// exits with a chosen code
interface FakeUnzip { listing: string; bytes: Buffer; code: number; chunk: number; stderr?: string; testCode: number; testReport?: string }
let unzip: FakeUnzip;
const spawned: { args: string[]; kill: jest.Mock }[] = [];
const mockSpawn = jest.fn((command: string, args: string[]) => {
  const child = new EventEmitter() as EventEmitter & { stdout: PassThrough; stderr: PassThrough; kill: jest.Mock };
  child.stdout = new PassThrough();
  child.stderr = new PassThrough();
  let killed = false;
  child.kill = jest.fn(() => {
    killed = true;
    child.stdout.destroy();
    setImmediate(() => child.emit("close", null, "SIGTERM"));
    return true;
  });
  spawned.push({ args, kill: child.kill });
  // -tq reports a bad member on stdout
  const out = args[0] === "-Z1" ? Buffer.from(unzip.listing) : args[0] === "-tq" ? Buffer.from(unzip.testReport ?? "") : unzip.bytes;
  (async () => {
    for (let i = 0; i < out.length && !killed; i += unzip.chunk) {
      if (!child.stdout.write(out.subarray(i, i + unzip.chunk))) await new Promise((r) => child.stdout.once("drain", r));
      await new Promise((r) => setImmediate(r));
    }
    if (killed) return;
    child.stdout.end();
    if (args[0] === "-p" && unzip.stderr) child.stderr.write(unzip.stderr);
    child.stderr.end();
    const code = args[0] === "-Z1" ? 0 : args[0] === "-tq" ? unzip.testCode : unzip.code;
    setImmediate(() => child.emit("close", code, null));
  })();
  return child;
});
jest.unstable_mockModule("node:child_process", () => ({ spawn: mockSpawn }));

const {
  createRorNormalizer,
  loadRorRelease,
  selectMember,
  ROR_MAX_JSON_BYTES,
  ROR_MAX_ZIP_BYTES,
} = await import("../rorService.js");
const { ROR_RELEASE_URL } = await import("../../config/dataSyncConfig.js");
type RorRecord = import("../rorService.js").RorRecord;
type RorEntry = import("../rorService.js").RorEntry;

// Normalize a whole release at once
function normalizeRor(records: RorRecord[]): Map<string, RorEntry> {
  const normalizer = createRorNormalizer();
  for (const record of records) normalizer.add(record);
  return normalizer.finish();
}

const path = "src/services/__tests__/fixtures/ror-v2.json";
const fixture = readFileSync(path);
const records = JSON.parse(fixture.toString("utf8")) as RorRecord[];
const [org] = records;
const zip = Buffer.from("not really a zip: unzip is faked");

// The release metadata, then the ZIP for every download attempt (`downloads` overrides the first
// attempts' bytes)
function zenodo(variant = "valid", downloads: Buffer[] = []) {
  const file = {
    key: "v2.1-ror-data.zip",
    links: { self: variant === "url" ? "https://invalid.example/foo" : "https://zenodo.org/records/123/files/data.zip" },
    size: zip.length + Number(variant === "size"),
    checksum: (variant === "algorithm" ? "unknown" : "md5") + ":" +
      createHash("md5").update(variant === "checksum" ? "bad" : zip).digest("hex"),
  };
  return jest
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({
      id: 123,
      metadata: { version: "v2.1", publication_date: "2026-01-01" },
      files: variant === "ambiguous" ? [file, file] : [file],
    }))
    .mockImplementation(async () => new Response(new Uint8Array(downloads.shift() ?? zip)));
}

beforeEach(() => {
  unzip = { listing: "v2.1-ror-data_schema_v2.json\n", bytes: fixture, code: 0, chunk: 64, testCode: 0 };
  spawned.length = 0;
});
afterEach(() => jest.restoreAllMocks());

describe("createRorNormalizer", () => {
  test("keeps only the specified name types and all domains", () => {
    expect(normalizeRor(records).get(org.id)).toMatchObject({
      ror_name: "University",
      ror_abbreviations: ["U"],
      ror_aliases: ["Uni"],
      domains: ["example.org", "example.edu"],
      ror_domain: "example.org",
      ror_homepage: "https://www.example.net",
      ror_types: ["education"],
      successorUri: null,
    });
  });

  test.each([
    [{ domains: [] }, "example.net"],
    [{ domains: [], links: [] }, null],
  ])("derives the domain from the homepage when ROR lists none (%o)", (patch, domain) => {
    expect(normalizeRor([{ ...org, ...patch }]).get(org.id).ror_domain).toEqual(domain);
  });

  const child = "https://ror.org/022345678";
  const middle = "https://ror.org/032345678";
  const link = (id: string) => ({ type: "successor", id });
  const old = { ...org, id: child, status: "withdrawn", relationships: [link(middle)] };
  const next = { ...old, id: middle, status: "inactive", relationships: [link(org.id)] };

  test("follows successors to the first active record without rewriting identity", () => {
    expect(normalizeRor([old, next, org]).get(child)).toMatchObject({ ror_id: child, successorUri: org.id });
  });

  test.each([
    ["no successor", []],
    ["a cycle", [link(child)]],
    ["two successors", [link(org.id), link(child)]],
    ["an unknown successor", [link("https://ror.org/042345678")]],
  ])("leaves the successor empty for %s", (_case, edges) => {
    expect(normalizeRor([old, { ...next, relationships: edges }, org]).get(child).successorUri).toBeNull();
  });

  test.each([
    ["no records", []],
    ["a duplicate", [org, org]],
    ["a bad id", [{ ...org, id: "oops" }]],
    ["an unknown status", [{ ...org, status: "new" }]],
    ["no names", [{ ...org, names: [] }]],
    ["a blank display name", [{ ...org, names: [{ value: "", types: ["ror_display"] }] }]],
  ])("rejects %s", (_case, input) => {
    expect(() => normalizeRor(input as RorRecord[])).toThrow();
  });

});

describe("selectMember", () => {
  test.each([
    [["x.json", "x_schema_v2.json"], "v1.9", "x_schema_v2.json"],
    [["x.json", "x.csv"], "v2.1", "x.json"],
  ])("picks the v2 member from %o (%s)", (files, version, expected) => {
    expect(selectMember(files, version)).toBe(expected);
  });

  test.each([
    [["a.json", "b.json"], "v2.1"],
    [["../x.json"], "v2.1"],
    [["*.json"], "v2.1"],
    [[], "v2.1"],
    [["x.json"], "v1.1"],
  ])("rejects %o (%s)", (files, version) => {
    expect(() => selectMember(files, version)).toThrow();
  });
});

describe("loadRorRelease", () => {
  test("has the expected defaults", () => {
    expect(ROR_RELEASE_URL).toBe("https://zenodo.org/api/records/6347574");
    expect(ROR_MAX_ZIP_BYTES).toBe(128 * 1024 ** 2);
    expect(ROR_MAX_JSON_BYTES).toBe(2 * 1024 ** 3);
  });

  test("streams the release's JSON member into the same entries as normalizeRor", async () => {
    const get = zenodo();
    const release = await loadRorRelease({ httpMs: 500 });

    expect(release.entries).toEqual(normalizeRor(records));
    expect(release).toMatchObject({ recordId: "123", version: "v2.1", filename: "v2.1-ror-data.zip" });
    expect(String(get.mock.calls[0][0])).toBe(ROR_RELEASE_URL);
    expect(spawned.map((s) => s.args[0])).toEqual(["-Z1", "-p"]);
    expect(spawned[1].args[2]).toBe("v2.1-ror-data_schema_v2.json");
  });

  test("fetches a pinned release by record id", async () => {
    const get = zenodo();
    await loadRorRelease({ httpMs: 500, recordId: "123" });
    expect(String(get.mock.calls[0][0])).toBe("https://zenodo.org/api/records/123");
  });

  test("streams a local file without downloading", async () => {
    const get = jest.spyOn(globalThis, "fetch");
    const release = await loadRorRelease({ httpMs: 500, file: path });
    expect(release.entries).toEqual(normalizeRor(records));
    expect(get).not.toHaveBeenCalled();
    expect(spawned).toHaveLength(0);
  });

  test.each(["checksum", "size", "url", "algorithm", "ambiguous"])("rejects a release with a bad %s", async (variant) => {
    zenodo(variant);
    await expect(loadRorRelease({ httpMs: 500 })).rejects.toThrow();
  });

  test("downloads the ZIP again when a download stops short", async () => {
    const get = zenodo("valid", [zip.subarray(0, 5)]);
    const release = await loadRorRelease({ httpMs: 500 });
    expect(release.entries).toEqual(normalizeRor(records));
    // The metadata, the short download, then the whole one
    expect(get).toHaveBeenCalledTimes(3);
  });

  test("gives up on a ZIP that keeps stopping short", async () => {
    const get = zenodo("size");
    await expect(loadRorRelease({ httpMs: 500 })).rejects.toThrow(`ROR download stopped at ${zip.length} of ${zip.length + 1} bytes`);
    expect(get).toHaveBeenCalledTimes(7);
  });

  test("does not download again when the checksum is wrong", async () => {
    const get = zenodo("checksum");
    await expect(loadRorRelease({ httpMs: 500 })).rejects.toThrow("ROR download checksum mismatch");
    expect(get).toHaveBeenCalledTimes(2);
  });

  test.each([
    ["truncated JSON", () => { unzip.bytes = fixture.subarray(0, fixture.length - 20); }, ROR_MAX_JSON_BYTES, /./, undefined],
    ["JSON over the size limit", () => { unzip.chunk = 16; }, 100, /too large/, 1],
    ["unzip exiting non-zero", () => { unzip.code = 9; }, ROR_MAX_JSON_BYTES, /unzip exited with 9/, 0],
    ["unzip failing with a message", () => { unzip.code = 2; unzip.stderr = "warning\n  error:  invalid compressed data to inflate\n"; },
      ROR_MAX_JSON_BYTES, "unzip exited with 2: error:  invalid compressed data to inflate", 0],
    // A corrupt archive: unzip stops partway, so the parser sees the JSON end early before unzip exits
    ["unzip failing partway", () => {
      unzip.bytes = fixture.subarray(0, Math.floor(fixture.length / 2));
      unzip.code = 2;
      unzip.stderr = "  error:  invalid compressed data to inflate\n";
    }, ROR_MAX_JSON_BYTES, "unzip exited with 2: error:  invalid compressed data to inflate", 0],
  ])("rejects %s and removes its scratch directory", async (_case, arrange, jsonBytes, message, kills) => {
    arrange();
    zenodo();
    await expect(loadRorRelease({ httpMs: 500, limits: { zipBytes: ROR_MAX_ZIP_BYTES, jsonBytes } })).rejects.toThrow(message);

    const extract = spawned.find((s) => s.args[0] === "-p");
    // A parse error can land just before unzip exits, so that case may or may not kill it
    if (kills !== undefined) expect(extract.kill).toHaveBeenCalledTimes(kills);
    expect(existsSync(dirname(extract.args[1]))).toBe(false);
  });

  // A corrupt member streams out in full with garbage in it, so the parser fails before unzip
  // reports the bad CRC: the member is tested, and unzip's error wins
  const garbled = () => { unzip.bytes = Buffer.from(fixture.toString("utf8").replace('"id"', '"i\u0000d"x')); };
  test.each([
    ["the member fails its test", () => {
      garbled();
      unzip.testCode = 2;
      unzip.testReport = "v2.1-ror-data_schema_v2.json  bad CRC 1a2b3c4d  (should be 5e6f7a8b)\nAt least one error was detected in ror.zip.\n";
    }, "unzip exited with 2: v2.1-ror-data_schema_v2.json  bad CRC 1a2b3c4d  (should be 5e6f7a8b)", true],
    ["the member passes its test", () => { garbled(); }, /Parser|parse|expected/i, true],
    ["the JSON is over the size limit", () => { unzip.chunk = 16; unzip.testCode = 2; }, /too large/, false],
  ])("on a parse failure where %s, reports the right error", async (_case, arrange, message, tested) => {
    arrange();
    zenodo();
    await expect(loadRorRelease({ httpMs: 500, limits: { zipBytes: ROR_MAX_ZIP_BYTES, jsonBytes: tested ? ROR_MAX_JSON_BYTES : 100 } }))
      .rejects.toThrow(message);
    const check = spawned.find((s) => s.args[0] === "-tq");
    expect(Boolean(check)).toBe(tested);
    // The same archive and member that -p extracted
    if (check) expect(check.args.slice(1)).toEqual(spawned.find((s) => s.args[0] === "-p").args.slice(1));
  });

  test("removes its scratch directory after a successful load", async () => {
    zenodo();
    await loadRorRelease({ httpMs: 500 });
    expect(existsSync(dirname(spawned[1].args[1]))).toBe(false);
  });
});
