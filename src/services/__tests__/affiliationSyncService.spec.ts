import { jest } from "@jest/globals";
import { mockAppConfigs, mockAppLogger } from "../../__tests__/mockConfigs.js";

mockAppConfigs();
mockAppLogger();

const { AffiliationSync } = await import("../../models/AffiliationSync.js");
const { logAllRelabels, mergeAffiliations, prepareAffiliations } = await import("../affiliationSyncService.js");
type MyContext = import("../../context.js").MyContext;
const { affiliationSearchName } = await import("../../utils/affiliationNames.js");
const { buildContext } = await import("../../__mocks__/context.js");
const { logger } = await import("../../logger.js");
type RorEntry = import("../rorService.js").RorEntry;
type AffiliationRow = import("../../models/AffiliationSync.js").AffiliationRow;
type RunOptions = import("../../config/dataSyncConfig.js").RunOptions;

const id = "https://ror.org/012345678";
const parent = "https://ror.org/022345678";
const entry: RorEntry = {
  ror_id: id,
  ror_name: "Name",
  ror_domain: "example.org",
  ror_homepage: "https://example.org",
  domains: ["example.org", "two.org"],
  ror_aliases: ["NAME", "Alias"],
  ror_abbreviations: ["AB"],
  ror_types: ["education"],
  rorStatus: "withdrawn",
  successorUri: parent,
};
const release = {
  recordId: "1",
  entries: new Map([
    [id, entry],
    [parent, { ...entry, ror_id: parent, rorStatus: "active", successorUri: null }],
  ]),
};
const row: AffiliationRow = {
  id: 1,
  uri: id,
  display_name: "Old (example.org)",
  displayNameIsCustom: false,
  display_domain: "example.org",
  display_abbreviation: "ab",
  homepage: "https://EXAMPLE.org",
  acronyms: ["OLD"],
  aliases: ["Oldie"],
  types: ["FUNDER"],
  managed: false,
  funder: true,
  userCount: 2,
  fundingCount: 3,
  rorStatus: "active",
  successorUri: null,
  searchName: "old tokens",
  modified: "2026-01-01",
};

describe("mergeAffiliations", () => {
  test("one document per original URI with exact field ownership", () => {
    const local = { ...row, uri: "https://a.org", rorStatus: null };
    const missing = { ...row, id: 4, uri: "https://ror.org/032345678", successorUri: parent };
    const result = mergeAffiliations(release, [row, local, { ...local, uri: "https://b.org" }, missing]);
    const docs = new Map([...result.documents].map((d) => [d.id, d.source]));
    expect(docs.size).toBe(5);
    expect(docs.get(parent)).not.toHaveProperty("uri");
    expect(docs.get(local.uri)).not.toHaveProperty("ror_id");
    expect(docs.get(missing.uri)).toMatchObject({ rorStatus: "missing", display_name: row.display_name });
    expect(docs.get(id)).toMatchObject({
      display_name: "Name (example.org, withdrawn)",
      successorUri: parent,
      userCount: 2,
      fundingCount: 3,
    });
    expect(result.changes).toHaveLength(2);
    expect(result.newlyMissing).toEqual([missing.uri]);
    expect(result.rorBacked).toBe(2);
  });

  test("marks a ROR ID that left the release as missing, once", () => {
    const gone = { ...row, uri: "https://ror.org/032345678" };
    const [change] = mergeAffiliations(release, [gone]).changes;
    expect(change).toMatchObject({ rorStatus: "missing", successorUri: null });
    expect(change).not.toHaveProperty("displayName");

    const next = mergeAffiliations(release, [{ ...gone, rorStatus: "missing" }]);
    expect(next.changes).toEqual([]);
    expect(next.newlyMissing).toEqual([]);
    expect(next.rorBacked).toBe(1);
  });

  test("regenerates a generated label and builds the MySQL searchName with the shared builder", () => {
    const [change] = mergeAffiliations(release, [row]).changes;
    expect(change.displayName).toBe("Name (example.org, withdrawn)");
    expect(change.searchName).toBe(affiliationSearchName({
      displayName: "Name (example.org, withdrawn)",
      displayDomain: row.display_domain,
      homepage: row.homepage,
      displayAbbreviation: row.display_abbreviation,
      acronyms: row.acronyms,
      aliases: row.aliases,
    }));
  });

  test("keeps a custom display name when ROR renames the organization", () => {
    const custom = { ...row, display_name: "Our Name", displayNameIsCustom: true };
    const result = mergeAffiliations(release, [custom]);
    expect(result.changes[0]).not.toHaveProperty("displayName");
    expect(result.changes[0]).toMatchObject({ rorStatus: "withdrawn", successorUri: parent });
    expect(result.preserved).toBe(1);
    expect([...result.documents].find((d) => d.id === id).source.display_name).toBe("Our Name");
  });

  test.each([
    { name: "an active record with no domain", patch: { rorStatus: "active", ror_domain: null, successorUri: null }, label: "Name" },
    { name: "a withdrawn record with no domain", patch: { ror_domain: null }, label: "Name (withdrawn)" },
  ])("labels $name", ({ patch, label }) => {
    const entries = new Map([[id, { ...entry, ...patch }]]);
    expect(mergeAffiliations({ ...release, entries }, [row]).changes[0].displayName).toBe(label);
  });

  test("swaps two generated labels when ROR swaps the names", () => {
    const other = "https://ror.org/042345678";
    const entries = new Map([
      [id, { ...entry, ror_name: "B", ror_domain: null, rorStatus: "active", successorUri: null }],
      [other, { ...entry, ror_id: other, ror_name: "A", ror_domain: null, rorStatus: "active", successorUri: null }],
    ]);
    const rows = [
      { ...row, display_name: "A", display_domain: null },
      { ...row, id: 2, uri: other, display_name: "B", display_domain: null },
    ];
    expect(mergeAffiliations({ ...release, entries }, rows).changes.map((c) => c.displayName)).toEqual(["B", "A"]);
  });

  test("keeps the current labels of rows whose new labels would collide, and still updates their status", () => {
    const a = "https://ror.org/042345678";
    const b = "https://ror.org/052345678";
    const same = { ...entry, ror_name: "Same", ror_domain: null, rorStatus: "active", successorUri: null };
    const colliding = {
      recordId: "1",
      entries: new Map([
        [a, { ...same, ror_id: a, successorUri: parent }],
        [b, { ...same, ror_id: b }],
      ]),
    };
    const rows = [
      { ...row, id: 5, uri: a, display_name: "A old" },
      { ...row, id: 6, uri: b, display_name: "B old" },
    ];
    const result = mergeAffiliations(colliding, rows);
    expect(result.collisions.sort()).toEqual([a, b]);
    expect(result.changes).toEqual([expect.objectContaining({ old: rows[0], successorUri: parent })]);
    expect(result.changes[0]).not.toHaveProperty("displayName");
    const docs = new Map([...result.documents].map((d) => [d.id, d.source]));
    expect(docs.get(a)).toMatchObject({ display_name: "A old" });
  });

  test.each([
    ["differs only by case", "name (example.org)"],
    ["differs only by accents", "Nàme (example.org)"],
  ])("treats a label that %s from another row's label as a collision", (_case, existing) => {
    const other = { ...row, id: 7, uri: "https://a.org", display_name: existing, rorStatus: null, displayNameIsCustom: true };
    const only = { recordId: "1", entries: new Map([[id, { ...entry, rorStatus: "active", successorUri: null }]]) };
    const result = mergeAffiliations(only, [row, other]);
    expect(result.collisions).toEqual([id]);
    expect(result.changes.some((c) => c.displayName)).toBe(false);
  });

  // MySQL 8.0's utf8mb4_0900_ai_ci: 'Łódź' = 'Lodz' and so on, but 'l·l' <> 'll' and 'þ' <> 'th'
  test.each([
    ["Lodz", "Łódź", true],
    ["Oresund", "Øresund", true],
    ["Strasse", "Straße", true],
    ["Aesir", "Æsir", true],
    ["Oeuvre", "Œuvre", true],
    ["Dao", "Đào", true],
    ["Hal", "Ħal", true],
    ["Llobregat", "Ŀlobregat", true],
    ["Collegi", "Col·legi", false],
    ["Thing", "Þing", false],
    // Characters MySQL ignores: a soft hyphen, a zero-width space, a bidi isolate and a BOM
    ["Example", "Ex\u00ADample", true],
    ["Example", "Ex\u200Bample", true],
    ["Example", "\u2066Example\u2069", true],
    ["Example", "\uFEFFExample", true],
    // ... the tatweel, the Arabic letter mark, a control character, a variation selector and a tag
    ["Example", "Exam\u0640ple", true],
    ["Example", "\u061CExample", true],
    ["Example", "Ex\u0007ample", true],
    ["Example", "Example\uFE0F", true],
    ["Example", "Example\u{E0041}", true],
    // ... and Arabic presentation forms, which NFKD would turn into a space or a tatweel
    ["Example", "Exam\uFE70ple", true],
    ["Example", "Exam\uFCF2ple", true],
    // Greek final and lunate sigma equal sigma
    ["Οδοσ", "Οδος", true],
    ["Οδοσ", "Οδο\u03F2", true],
  ])("a new label %s clashing with %s under MySQL's comparison: %s", (newLabel, existing, clashes) => {
    const other = { ...row, id: 7, uri: "https://a.org", display_name: existing, rorStatus: null, displayNameIsCustom: true };
    const entries = new Map([[id, { ...entry, ror_name: newLabel, ror_domain: null, rorStatus: "active", successorUri: null }]]);
    const result = mergeAffiliations({ recordId: "1", entries }, [row, other]);
    expect(result.collisions).toEqual(clashes ? [id] : []);
    expect(result.changes.some((c) => c.displayName === newLabel)).toBe(!clashes);
  });

  test("makes no changes when a committed run is retried", () => {
    const [change] = mergeAffiliations(release, [row]).changes;
    const committed = {
      ...row,
      rorStatus: change.rorStatus,
      successorUri: change.successorUri,
      display_name: change.displayName,
      searchName: change.searchName,
    };
    expect(mergeAffiliations(release, [committed]).changes).toEqual([]);
  });

  test("rejects a duplicate URI", () => {
    expect(() => mergeAffiliations(release, [row, row])).toThrow(/Duplicate/);
  });

  test.each([
    ["a trailing slash", id + "/"],
    ["an upper-case ROR ID", id.toUpperCase()],
    ["http", id.replace("https:", "http:")],
    ["www", id.replace("://", "://www.")],
    ["surrounding spaces", ` ${id}`],
  ])("leaves a ROR-like URI with %s alone and reports it", (_case, uri) => {
    const odd = { ...row, uri };
    const result = mergeAffiliations(release, [odd]);
    expect(result.malformed).toEqual([uri]);
    expect(result.changes).toEqual([]);
    expect(result.newlyMissing).toEqual([]);
    expect(result.rorBacked).toBe(0);
    expect(result.totals).toMatchObject({ malformed: 1, localOnly: 0 });
    // Still searchable as a local affiliation, unchanged
    const docs = new Map([...result.documents].map((d) => [d.id, d.source]));
    expect(docs.get(uri)).toMatchObject({ uri, display_name: row.display_name, rorStatus: "active" });
  });

  test("rejects a generated label longer than the column", () => {
    const entries = new Map([[id, { ...entry, ror_name: "a".repeat(256) }]]);
    expect(() => mergeAffiliations({ ...release, entries }, [row])).toThrow(/too long/);
  });
});

describe("prepareAffiliations", () => {
  // The ROR fixture holds one active record, https://ror.org/012345678 "University"
  const fixture = "src/services/__tests__/fixtures/ror-v2.json";
  const context = buildContext(logger);
  const options = (overrides: Partial<RunOptions> = {}): RunOptions =>
    ({ job: "ror", dryRun: false, limit: 0, verbose: false, file: fixture, ...overrides });
  afterEach(() => jest.restoreAllMocks());

  test("logs a sample of the relabels, in dry runs too", async () => {
    jest.spyOn(AffiliationSync, "read").mockResolvedValue([{ ...row, display_name: "Previous (example.org)" }]);
    await prepareAffiliations({ context, options: options({ dryRun: true }) });
    expect(context.logger.info).toHaveBeenCalledWith(
      expect.objectContaining({
        collisions: [],
        relabels: [{ uri: id, from: "Previous (example.org)", to: "University (example.org)" }],
      }),
      expect.any(String),
    );
  });

  test("a dry run also logs every relabel; a publish only the sample", async () => {
    jest.spyOn(AffiliationSync, "read").mockResolvedValue([{ ...row, display_name: "Previous (example.org)" }]);
    jest.spyOn(AffiliationSync, "apply").mockResolvedValue(undefined);
    const all = [{ uri: id, from: "Previous (example.org)", to: "University (example.org)" }];

    await prepareAffiliations({ context, options: options({ dryRun: true }) });
    expect(context.logger.info).toHaveBeenCalledWith({ job: "ror", part: 1, of: 1, relabels: all }, "ROR relabels (dry run)");

    (context.logger.info as jest.Mock).mockClear();
    await prepareAffiliations({ context, options: options() });
    expect(context.logger.info).not.toHaveBeenCalledWith(expect.anything(), "ROR relabels (dry run)");
  });

  test("logs every relabel in lines of 100", () => {
    interface Line { part: number; of: number; relabels: unknown[] }
    const info = jest.fn<(fields: Line, message: string) => void>();
    const relabels = Array.from({ length: 201 }, (_, i) => ({ uri: `https://ror.org/${i}`, from: `A${i}`, to: `B${i}` }));
    logAllRelabels({ info } as unknown as MyContext["logger"], relabels);
    expect(info.mock.calls.map(([fields]) => [fields.part, fields.of, fields.relabels.length])).toEqual([[1, 3, 100], [2, 3, 100], [3, 3, 1]]);
    expect(info.mock.calls.flatMap(([fields]) => fields.relabels)).toEqual(relabels);
  });

  test("keeps a line of the longest labels under CloudWatch's 256 KB event limit", () => {
    const info = jest.fn<(fields: object, message: string) => void>();
    // displayName is VARCHAR(255) in utf8mb4: the longest label, in 4-byte characters
    const label = "\u{20BB7}".repeat(255);
    const relabels = Array.from({ length: 100 }, (_, i) => ({ uri: `https://ror.org/0${String(i).padStart(8, "0")}`, from: label, to: label }));
    logAllRelabels({ info } as unknown as MyContext["logger"], relabels);
    const [[fields, message]] = info.mock.calls;
    expect(Buffer.byteLength(JSON.stringify({ ...fields, message }))).toBeLessThan(256 * 1024);
  });

  test("a dry run never writes to MySQL", async () => {
    jest.spyOn(AffiliationSync, "read").mockResolvedValue([row]);
    const apply = jest.spyOn(AffiliationSync, "apply").mockResolvedValue(undefined);
    const snapshot = await prepareAffiliations({ context, options: options({ dryRun: true }) });
    expect(snapshot.beforeSwap).toBeUndefined();
    expect(apply).not.toHaveBeenCalled();
  });

  test("reads MySQL once and applies the changes before the swap", async () => {
    const read = jest.spyOn(AffiliationSync, "read").mockResolvedValue([{ ...row, display_name: "Previous (example.org)" }]);
    const apply = jest.spyOn(AffiliationSync, "apply").mockResolvedValue(undefined);

    const snapshot = await prepareAffiliations({ context, options: options() });
    expect(snapshot.expected).toBe(1);
    await snapshot.beforeSwap();

    expect(read).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledTimes(1);
    expect(apply.mock.calls[0][2][0]).toMatchObject({ displayName: "University (example.org)", rorStatus: "active" });
  });

  // The fixture's one ROR ID, then `alreadyMissing` ROR IDs marked missing by earlier runs and
  // `newlyMissing` that have just left the release: 1 + alreadyMissing + newlyMissing ROR rows
  const rorRows = (alreadyMissing: number, newlyMissing: number): AffiliationRow[] => [
    row,
    ...Array.from({ length: alreadyMissing + newlyMissing }, (_, i) => ({
      ...row,
      id: 100 + i,
      uri: `https://ror.org/0${String(i).padStart(8, "0")}`,
      display_name: `Org ${i}`,
      rorStatus: i < alreadyMissing ? "missing" : "active",
    })),
  ];

  test("marks up to 1% of the ROR affiliations missing and publishes", async () => {
    // 2 of 201 is under 1%
    jest.spyOn(AffiliationSync, "read").mockResolvedValue(rorRows(198, 2));
    const apply = jest.spyOn(AffiliationSync, "apply").mockResolvedValue(undefined);
    const snapshot = await prepareAffiliations({ context, options: options() });
    await snapshot.beforeSwap();
    const missing = apply.mock.calls[0][2].filter((c) => c.rorStatus === "missing");
    expect(missing.map((c) => c.old.uri)).toEqual(["https://ror.org/000000198", "https://ror.org/000000199"]);
    expect(context.logger.info).toHaveBeenCalledWith(
      expect.objectContaining({ newMissing: 2, newlyMissing: ["https://ror.org/000000198", "https://ror.org/000000199"] }),
      expect.any(String),
    );
  });

  test("refuses to publish when more than 1% of the ROR IDs newly disappear", async () => {
    // 3 of 201 is over 1%
    jest.spyOn(AffiliationSync, "read").mockResolvedValue(rorRows(197, 3));
    await expect(prepareAffiliations({ context, options: options() }))
      .rejects.toThrow("3 of 201 ROR affiliations are newly missing from the release (more than 1%)");
  });

  test("prints the limit as a whole percentage", async () => {
    process.env.ROR_MAX_NEW_MISSING_SHARE = "0.07";
    try {
      // 15 of 202 is over 7%
      jest.spyOn(AffiliationSync, "read").mockResolvedValue(rorRows(186, 15));
      await expect(prepareAffiliations({ context, options: options() }))
        .rejects.toThrow("15 of 202 ROR affiliations are newly missing from the release (more than 7%)");
    } finally {
      delete process.env.ROR_MAX_NEW_MISSING_SHARE;
    }
  });

  test("fails on a bad limit before downloading the release", async () => {
    process.env.ROR_MAX_NEW_MISSING_SHARE = "0x1";
    const read = jest.spyOn(AffiliationSync, "read");
    try {
      // A release file that doesn't exist: loading it first would fail differently
      await expect(prepareAffiliations({ context, options: options({ file: "/nonexistent/ror.zip" }) }))
        .rejects.toThrow('ROR_MAX_NEW_MISSING_SHARE must be a decimal from 0 to 1, such as 0.05, not "0x1"');
      expect(read).not.toHaveBeenCalled();
    } finally {
      delete process.env.ROR_MAX_NEW_MISSING_SHARE;
    }
  });

  test("a dry run warns instead of refusing", async () => {
    jest.spyOn(AffiliationSync, "read").mockResolvedValue([{ ...row, uri: parent }]);
    await expect(prepareAffiliations({ context, options: options({ dryRun: true }) })).resolves.toBeDefined();
    expect(context.logger.warn).toHaveBeenCalledWith({ job: "ror" }, expect.stringMatching(/^1 of 1 ROR affiliations are newly missing/));
  });

  test("warns about ROR-like URIs it leaves alone", async () => {
    jest.spyOn(AffiliationSync, "read").mockResolvedValue([row, { ...row, id: 2, uri: id.toUpperCase() }]);
    await prepareAffiliations({ context, options: options({ dryRun: true }) });
    expect(context.logger.warn).toHaveBeenCalledWith(
      { job: "ror", count: 1, malformed: [id.toUpperCase()] },
      expect.stringContaining("isn't a canonical ROR ID"),
    );
  });
});
