import { jest } from "@jest/globals";
import { readRunOptions, rorMaxNewMissingShare } from "../dataSyncConfig.js";

describe("readRunOptions", () => {
  test.each([
    [["re3data"], { job: "re3data", dryRun: false, limit: 0, verbose: false }],
    [["ror", "--dry-run", "--verbose"], { job: "ror", dryRun: true, limit: 0, verbose: true }],
    [["re3data", "--limit=5"], { job: "re3data", dryRun: true, limit: 5 }],
    [["ror", "--file=x.json"], { job: "ror", dryRun: true, file: "x.json" }],
    [["ror", "--record-id=123"], { job: "ror", dryRun: true, recordId: "123" }],
  ])("%j", (argv, expected) => {
    expect(readRunOptions(argv)).toMatchObject(expected);
  });

  test.each([
    [[]],
    [["bogus"]],
    [["re3data", "ror"]],
    [["re3data", "--file=x"]],
    [["re3data", "--record-id=1"]],
    [["ror", "--record-id=abc"]],
    [["ror", "--file="]],
    [["re3data", "--limit=-1"]],
    [["re3data", "--limit=2.5"]],
    [["re3data", "--limit"]],
    // ROR can't be cut short: the merge would mark every ROR ID past the limit missing
    [["ror", "--limit=5"]],
    [["re3data", "--alias=re3data-stg"]],
    [["re3data", "--node=https://other"]],
  ])("rejects %j", (argv) => {
    expect(() => readRunOptions(argv)).toThrow();
  });
});

describe("source URLs", () => {
  const saved = { ...process.env };
  afterEach(() => { process.env = { ...saved }; });

  test("default to re3data and the ROR concept record on Zenodo", async () => {
    delete process.env.RE3DATA_API_BASE;
    delete process.env.ROR_RELEASE_URL;
    await jest.isolateModulesAsync(async () => {
      const config = await import("../dataSyncConfig.js");
      expect(config.RE3DATA_API_BASE).toBe("https://www.re3data.org/api/v1");
      expect(config.ROR_RELEASE_URL).toBe("https://zenodo.org/api/records/6347574");
    });
  });

  test("can be set from the environment", async () => {
    process.env.RE3DATA_API_BASE = "https://mirror.example/api/v1";
    process.env.ROR_RELEASE_URL = "https://zenodo.org/api/records/42";
    await jest.isolateModulesAsync(async () => {
      const config = await import("../dataSyncConfig.js");
      expect(config.RE3DATA_API_BASE).toBe("https://mirror.example/api/v1");
      expect(config.ROR_RELEASE_URL).toBe("https://zenodo.org/api/records/42");
    });
  });
});

describe("rorMaxNewMissingShare", () => {
  test("defaults to 1% when unset", () => {
    const saved = process.env.ROR_MAX_NEW_MISSING_SHARE;
    delete process.env.ROR_MAX_NEW_MISSING_SHARE;
    try {
      expect(rorMaxNewMissingShare()).toBe(0.01);
    } finally {
      if (saved !== undefined) process.env.ROR_MAX_NEW_MISSING_SHARE = saved;
    }
  });

  test("defaults to 1% when empty", () => {
    expect(rorMaxNewMissingShare("")).toBe(0.01);
  });

  test.each([["0", 0], ["0.05", 0.05], [".5", 0.5], ["1", 1], ["1.00", 1]])("reads %s", (value, share) => {
    expect(rorMaxNewMissingShare(value)).toBe(share);
  });

  test("reads the environment when it is called", () => {
    const saved = process.env.ROR_MAX_NEW_MISSING_SHARE;
    process.env.ROR_MAX_NEW_MISSING_SHARE = "0.07";
    try {
      expect(rorMaxNewMissingShare()).toBe(0.07);
    } finally {
      if (saved === undefined) delete process.env.ROR_MAX_NEW_MISSING_SHARE;
      else process.env.ROR_MAX_NEW_MISSING_SHARE = saved;
    }
  });

  test("a bad value doesn't stop the config loading, so the re3data job still runs", async () => {
    const saved = process.env.ROR_MAX_NEW_MISSING_SHARE;
    process.env.ROR_MAX_NEW_MISSING_SHARE = "5%";
    try {
      await jest.isolateModulesAsync(async () => {
        await expect(import("../dataSyncConfig.js")).resolves.toBeDefined();
      });
    } finally {
      if (saved === undefined) delete process.env.ROR_MAX_NEW_MISSING_SHARE;
      else process.env.ROR_MAX_NEW_MISSING_SHARE = saved;
    }
  });

  test.each([" ", "-0.1", "1.5", "5%", "abc", "0x1", "1e-2", " 0.05", "Infinity"])("rejects %p", (value) => {
    expect(() => rorMaxNewMissingShare(value)).toThrow("ROR_MAX_NEW_MISSING_SHARE must be a decimal from 0 to 1");
  });
});
