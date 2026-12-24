import { jest } from "@jest/globals";
import type { Client } from "@opensearch-project/opensearch";
import type { Logger } from "pino";
import type { Snapshot, SyncDocument } from "../syncIndexService.js";

// Record waits (backoff and visibility polling) instead of sleeping
const delays: number[] = [];
jest.unstable_mockModule("node:timers/promises", () => ({
  setTimeout: jest.fn(async (ms: number) => {
    delays.push(ms);
  }),
}));
const { countDocuments, publishSnapshot } = await import("../syncIndexService.js");
beforeEach(() => {
  delays.length = 0;
});

const alias = "re3data";
const old = "re3data-idx-1700000000000";
const older = "re3data-idx-1600000000000";

// An in-memory OpenSearch: indexes with documents, one alias, and a record of every call
function fakeOpenSearch(initial: string | null = old, previousCount = 100) {
  const docs = new Map<string, Map<string, unknown>>();
  const aliases = new Map<string, string>();
  if (initial) {
    docs.set(initial, new Map(Array.from({ length: previousCount }, (_, i) => [String(i), {}])));
    aliases.set(alias, initial);
  }
  docs.set(older, new Map());
  docs.set("re3data-idx-1500000000000-x", new Map());
  docs.set("affiliations-idx-1600000000000", new Map());
  const calls: string[] = [];
  let inFlight = 0;
  const state = { peakInFlight: 0, bulkBodies: [] as unknown[][], failNext: [] as { id: string; status: number }[] };
  const ok = { body: { acknowledged: true } };
  const indices = {
    exists: jest.fn(async ({ index }: { index: string }) => ({ body: docs.has(index) })),
    create: jest.fn(async ({ index }: { index: string }) => {
      calls.push("create " + index);
      if (docs.has(index)) throw Object.assign(new Error("exists"), { meta: { statusCode: 400 } });
      docs.set(index, new Map());
      return ok;
    }),
    delete: jest.fn(async ({ index }: { index: string }) => {
      calls.push("delete " + index);
      docs.delete(index);
      return ok;
    }),
    existsAlias: jest.fn(async ({ name }: { name: string }) => ({ body: aliases.has(name) })),
    getAlias: jest.fn(async ({ name }: { name: string }) => {
      if (!aliases.has(name)) throw Object.assign(new Error("missing"), { meta: { statusCode: 404 } });
      return { body: { [aliases.get(name)]: { aliases: { [name]: {} } } } };
    }),
    get: jest.fn(async ({ index }: { index: string }) => {
      const prefix = index.replace(/\*$/, "");
      const body: Record<string, { aliases: Record<string, unknown> }> = {};
      for (const name of docs.keys()) {
        if (!name.startsWith(prefix)) continue;
        body[name] = { aliases: [...aliases].filter(([, target]) => target === name).reduce((a, [n]) => ({ ...a, [n]: {} }), {}) };
      }
      return { body };
    }),
    updateAliases: jest.fn(async ({ body }: { body: { actions: { add?: { index: string; alias: string } }[] } }) => {
      calls.push("updateAliases");
      const add = body.actions.find((a) => a.add)?.add;
      aliases.set(add.alias, add.index);
      return ok;
    }),
  };
  type BulkLine = { index?: { _index: string; _id: string } } & Record<string, unknown>;
  const bulk = jest.fn(async ({ body }: { body: BulkLine[] }) => {
    inFlight++;
    state.peakInFlight = Math.max(state.peakInFlight, inFlight);
    state.bulkBodies.push(body);
    await new Promise((r) => setImmediate(r));
    const items = [];
    for (let i = 0; i < body.length; i += 2) {
      const { _index, _id } = body[i].index;
      const fail = state.failNext.findIndex((f) => f.id === _id);
      if (fail >= 0) {
        items.push({ index: { _id, status: state.failNext[fail].status, error: { type: "mapper_parsing_exception", reason: "failed to parse field [created]" } } });
        state.failNext.splice(fail, 1);
      } else {
        docs.get(_index).set(_id, body[i + 1]);
        items.push({ index: { _id, status: 201 } });
      }
    }
    inFlight--;
    return { body: { errors: items.some((i) => i.index.error), items } };
  });
  const count = jest.fn(async ({ index }: { index: string }) => ({ body: { count: docs.get(index)?.size ?? 0, _shards: { failed: 0 } } }));
  const client = { indices, bulk, count } as unknown as Client;
  return { client, docs, aliases, calls, state, indices, bulk };
}

function snapshotOf(n: number, overrides: Partial<Snapshot> = {}, size = 10): Snapshot {
  async function* documents(): AsyncIterable<SyncDocument> {
    for (let i = 0; i < n; i++) yield { id: String(i), source: { id: String(i), pad: "x".repeat(size) } };
  }
  return { mapping: { properties: {} }, documents: documents(), expected: n, ...overrides };
}

const log = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() } as unknown as Logger;

beforeEach(() => jest.clearAllMocks());

describe("publishSnapshot", () => {
  test.each([
    { name: "with a previous generation", initial: old },
    { name: "with no alias yet", initial: null },
  ])("publishes a new generation $name", async ({ initial }) => {
    const os = fakeOpenSearch(initial);
    const beforeSwap = jest.fn(async () => { os.calls.push("beforeSwap"); });

    const result = await publishSnapshot(os.client, alias, snapshotOf(100, { beforeSwap }), log);

    expect(result.index).toMatch(/^re3data-idx-\d+$/);
    expect(result.accepted).toBe(100);
    expect(os.aliases.get(alias)).toBe(result.index);
    expect(os.calls.filter((c) => c === "beforeSwap" || c === "updateAliases")).toEqual(["beforeSwap", "updateAliases"]);
    expect(os.calls.some((c) => c.includes("-lock"))).toBe(false);
    expect(os.indices.existsAlias).toHaveBeenCalledWith({ name: alias });
    expect(log.info).toHaveBeenCalled();
  });

  test("deletes only older unaliased generations of this alias and keeps the replaced one", async () => {
    const os = fakeOpenSearch(old);
    const result = await publishSnapshot(os.client, alias, snapshotOf(100), log);

    expect(result.deleted).toEqual([older]);
    expect(os.docs.has(old)).toBe(true);
    expect(os.docs.has("re3data-idx-1500000000000-x")).toBe(true);
    expect(os.docs.has("affiliations-idx-1600000000000")).toBe(true);
  });

  test("keeps bulk requests within 1000 documents and 5 MiB, with at most 3 in flight", async () => {
    const os = fakeOpenSearch(null);
    // 4000 docs of ~6 KB: the 5 MiB cap binds (~870 docs a batch), giving 5 batches
    await publishSnapshot(os.client, alias, snapshotOf(4000, {}, 6000), log);

    for (const body of os.state.bulkBodies) {
      expect(body.length / 2).toBeLessThanOrEqual(1000);
      expect(Buffer.byteLength(body.map((line) => JSON.stringify(line) + "\n").join(""))).toBeLessThanOrEqual(5 * 1024 ** 2);
    }
    expect(os.state.bulkBodies.length).toBeGreaterThan(3);
    expect(Math.min(...os.state.bulkBodies.map((body) => body.length / 2))).toBeLessThan(1000);
    expect(os.state.peakInFlight).toBeLessThanOrEqual(3);
    expect(os.state.peakInFlight).toBeGreaterThan(1);
  });

  test.each([
    ["a duplicate document ID", { id: "0", source: {} }, /duplicate/i],
    ["the documents failing", new Error("ROR stream broke"), "ROR stream broke"],
  ])("lets the bulk writes already sent finish before deleting the new index after %s", async (_case, last, message) => {
    const os = fakeOpenSearch(null);
    let release: () => void;
    const held = new Promise<void>((resolve) => { release = resolve; });
    const bulk = os.bulk.getMockImplementation();
    // The first bulk write is still running when the documents fail
    os.bulk.mockImplementationOnce(async (args) => {
      await held;
      os.calls.push("bulk done");
      return bulk(args);
    });
    async function* documents(): AsyncIterable<SyncDocument> {
      for (let i = 0; i < 1000; i++) yield { id: String(i), source: {} };
      yield { id: "1000", source: {} }; // starts the second batch, sending the first
      // Long after the error would otherwise have reached the delete
      setTimeout(() => release(), 50);
      if (last instanceof Error) throw last;
      yield last as SyncDocument;
    }

    await expect(publishSnapshot(os.client, alias, { mapping: {}, documents: documents(), expected: 1002 }, log))
      .rejects.toThrow(message);

    const created = os.calls.find((c) => c.startsWith("create "));
    const index = created.slice("create ".length);
    // The held write finished before the index was deleted
    expect(os.calls.slice(0, os.calls.indexOf("delete " + index))).toContain("bulk done");
    expect(os.docs.has(index)).toBe(false);
  });

  test("backs off exponentially while an item keeps being throttled", async () => {
    const os = fakeOpenSearch(null);
    for (let i = 0; i < 5; i++) os.state.failNext.push({ id: "3", status: 429 });

    const result = await publishSnapshot(os.client, alias, snapshotOf(5), log);

    expect(result.accepted).toBe(5);
    expect(delays.slice(0, 5)).toEqual([1000, 2000, 4000, 8000, 16000]);
  });

  test("retries rejected items with the same IDs", async () => {
    const os = fakeOpenSearch(null);
    os.state.failNext.push({ id: "7", status: 429 }, { id: "8", status: 503 });

    const result = await publishSnapshot(os.client, alias, snapshotOf(10), log);

    expect(result.accepted).toBe(10);
    const retried = (os.state.bulkBodies[1] as { index: { _id: string } }[]).filter((_, i) => i % 2 === 0).map((a) => a.index._id);
    expect(retried).toEqual(["7", "8"]);
  });

  test.each([
    {
      name: "a count below 95% of the previous generation",
      arrange: () => ({ os: fakeOpenSearch(old, 100), snapshot: snapshotOf(94) }),
      message: /below 95%/,
    },
    {
      name: "an empty snapshot",
      arrange: () => ({ os: fakeOpenSearch(null), snapshot: snapshotOf(0) }),
      message: /no documents/,
    },
    {
      name: "fewer documents than expected",
      arrange: () => ({ os: fakeOpenSearch(null), snapshot: snapshotOf(5, { expected: 6 }) }),
      message: /expected 6/,
    },
    {
      name: "a duplicate document ID",
      arrange: () => {
        async function* documents() { yield { id: "a", source: {} }; yield { id: "a", source: {} }; }
        return { os: fakeOpenSearch(null), snapshot: { mapping: {}, documents: documents(), expected: 2 } as Snapshot };
      },
      message: /duplicate/i,
    },
    {
      name: "an item that fails for good",
      arrange: () => {
        const os = fakeOpenSearch(null);
        os.state.failNext.push({ id: "1", status: 400 });
        return { os, snapshot: snapshotOf(3) };
      },
      message: "Indexing failed for 1 (400): mapper_parsing_exception: failed to parse field [created]",
    },
    {
      name: "an alias that points at a foreign index",
      arrange: () => {
        const os = fakeOpenSearch(null);
        os.docs.set("something-else", new Map());
        os.aliases.set(alias, "something-else");
        return { os, snapshot: snapshotOf(3) };
      },
      message: /Unexpected target/,
    },
  ])("rejects $name before swapping the alias", async ({ arrange, message }) => {
    const { os, snapshot } = arrange();
    const beforeSwap = jest.fn(async () => undefined);
    const before = os.aliases.get(alias);

    await expect(publishSnapshot(os.client, alias, { ...snapshot, beforeSwap }, log)).rejects.toThrow(message);

    expect(os.indices.updateAliases).not.toHaveBeenCalled();
    expect(beforeSwap).not.toHaveBeenCalled();
    expect(os.aliases.get(alias)).toBe(before);
    expect([...os.docs.keys()].filter((name) => /^re3data-idx-\d+$/.test(name) && name !== old && name !== older)).toEqual([]);
  });

  test("treats a lost updateAliases response as success when the alias moved", async () => {
    const os = fakeOpenSearch(old);
    const real = os.indices.updateAliases.getMockImplementation();
    os.indices.updateAliases.mockImplementationOnce(async (args) => {
      await real(args);
      throw new Error("socket hang up");
    });

    const result = await publishSnapshot(os.client, alias, snapshotOf(100), log);
    expect(os.aliases.get(alias)).toBe(result.index);
  });

  test("never deletes the new index once the swap was attempted and its outcome is unknown", async () => {
    const os = fakeOpenSearch(old);
    const real = os.indices.updateAliases.getMockImplementation();
    os.indices.updateAliases.mockImplementationOnce(async (args) => {
      await real(args);
      os.indices.existsAlias.mockRejectedValue(new Error("network down"));
      throw new Error("socket hang up");
    });

    await expect(publishSnapshot(os.client, alias, snapshotOf(100), log)).rejects.toThrow("network down");

    const published = os.aliases.get(alias);
    expect(published).not.toBe(old);
    expect(os.docs.has(published)).toBe(true);
    expect(log.error).toHaveBeenCalled();
  });

  test("rejects when updateAliases fails and the alias did not move", async () => {
    const os = fakeOpenSearch(old);
    os.indices.updateAliases.mockRejectedValueOnce(new Error("forbidden"));

    await expect(publishSnapshot(os.client, alias, snapshotOf(100), log)).rejects.toThrow(/Alias swap not confirmed/);
    expect(os.aliases.get(alias)).toBe(old);
  });
});

describe("countDocuments", () => {
  test("counts the snapshot's documents", async () => {
    await expect(countDocuments(snapshotOf(42))).resolves.toBe(42);
  });

  test.each([
    { name: "a count that differs from expected", snapshot: () => snapshotOf(3, { expected: 4 }), message: /expected 4/ },
    { name: "no documents", snapshot: () => snapshotOf(0), message: /no documents/ },
  ])("rejects $name", async ({ snapshot, message }) => {
    await expect(countDocuments(snapshot())).rejects.toThrow(message);
  });
});
