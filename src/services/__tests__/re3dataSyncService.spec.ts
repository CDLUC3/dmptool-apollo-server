import { jest } from "@jest/globals";
import { mockAppConfigs, mockAppLogger } from "../../__tests__/mockConfigs.js";

mockAppConfigs();
mockAppLogger();

import type { MyContext } from "../../context.js";
// Skip the politeness delay and retry backoff
jest.unstable_mockModule("node:timers/promises", () => ({ setTimeout: jest.fn(async () => undefined) }));
const { prepareRe3data, repository, parseRe3dataXml } = await import("../re3dataSyncService.js");
const { RE3DATA_API_BASE } = await import("../../config/dataSyncConfig.js");
const { countDocuments } = await import("../syncIndexService.js");
const { convertRe3DataToCamelCase } = await import("../../types/repository.js");
type RunOptions = import("../../config/dataSyncConfig.js").RunOptions;

const context = { logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() } } as unknown as MyContext;
const options = (overrides: Partial<RunOptions> = {}): RunOptions =>
  ({ job: "re3data", dryRun: true, limit: 0, verbose: false, ...overrides });
const ctx = (overrides: Partial<RunOptions> = {}) => ({ context, options: options(overrides) });

const entry = (id: string) => "<repository><id>" + id + "</id></repository>";
const repo = entry("r3d100000001");
const list = "<list>" + repo + "</list>";
const record =
  '<r3d:re3data xmlns:r3d="example"><r3d:repository>' +
  '<r3d:re3data.orgIdentifier>r3d100000001</r3d:re3data.orgIdentifier>' +
  '<r3d:repositoryName language="eng">Example</r3d:repositoryName>' +
  "<repositoryURL>https://example.org</repositoryURL><description>About</description>" +
  "<type>disciplinary</type><subject>12 Life Sciences</subject><keyword>genes</keyword>" +
  "<repositoryContact>a</repositoryContact><repositoryContact>b</repositoryContact>" +
  "<providerType>dataProvider</providerType><pidSystem>DOI</pidSystem>" +
  "<dataAccess><dataAccessType>open</dataAccessType></dataAccess>" +
  "<dataUpload><dataUploadType>restricted</dataUploadType></dataUpload>" +
  "<policy><policyName>Terms</policyName></policy><certificate>CoreTrustSeal</certificate>" +
  "<software><softwareName>DSpace</softwareName></software>" +
  "<entryDate>2020-01-01</entryDate></r3d:repository></r3d:re3data>";
afterEach(() => jest.restoreAllMocks());

test("uses the re3data API", () => {
  expect(RE3DATA_API_BASE).toBe("https://www.re3data.org/api/v1");
});

test("a repository document reads back through the API's re3data converter", () => {
  const root = parseRe3dataXml(record, "/repository/r3d100000001");
  const doc = repository("r3d100000001", (root.re3data as Record<string, unknown>).repository as Record<string, unknown>);

  expect(convertRe3DataToCamelCase(doc)).toEqual({
    id: "r3d100000001",
    name: "Example",
    description: "About",
    website: "https://example.org",
    contact: "a, b",
    uri: "https://www.re3data.org/repository/r3d100000001",
    repositoryTypes: ["disciplinary"],
    subjects: ["Life Sciences"],
    providerTypes: ["dataProvider"],
    keywords: ["genes"],
    access: "open",
    pidSystem: ["DOI"],
    policies: ["Terms"],
    uploadTypes: ["restricted"],
    certificates: ["CoreTrustSeal"],
    software: ["DSpace"],
    created: "2020-01-01",
    modified: undefined,
  });
});

test("decodes character references in names and descriptions", () => {
  const xml = record
    .replace(">Example</r3d:repositoryName>", ">Council&#039;s Data &amp; Maps</r3d:repositoryName>")
    .replace("<description>About</description>", "<description>Caf&#xE9; &quot;open&quot;</description>");
  const root = parseRe3dataXml(xml, "/repository/r3d100000001");
  const doc = convertRe3DataToCamelCase(
    repository("r3d100000001", (root.re3data as Record<string, unknown>).repository as Record<string, unknown>));
  expect(doc.name).toBe("Council's Data & Maps");
  expect(doc.description).toBe('Café "open"');
});

test("fetches the list, then each repository's details", async () => {
  const get = jest.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(list)).mockResolvedValueOnce(new Response(record));
  const snapshot = await prepareRe3data(ctx());
  expect(snapshot.expected).toBe(1);
  const docs = [];
  for await (const doc of snapshot.documents) docs.push(doc);
  expect(docs).toHaveLength(1);
  expect(docs[0].source).not.toHaveProperty("modified");
  expect(String(get.mock.calls[0][0])).toBe(RE3DATA_API_BASE + "/repositories");
  expect(String(get.mock.calls[1][0])).toBe(RE3DATA_API_BASE + "/repository/r3d100000001");
});

test("fetches details at most 3 at a time, in list order", async () => {
  const ids = Array.from({ length: 7 }, (_, i) => "r3d10000000" + i);
  let inFlight = 0;
  let peak = 0;
  jest.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (String(url).endsWith("/repositories")) return new Response("<list>" + ids.map(entry).join("") + "</list>");
    inFlight++;
    peak = Math.max(peak, inFlight);
    await new Promise((r) => setTimeout(r, 5));
    inFlight--;
    const id = String(url).split("/").pop();
    return new Response(record.replace(/r3d100000001/g, id));
  });

  const snapshot = await prepareRe3data(ctx());
  const docs = [];
  for await (const doc of snapshot.documents) docs.push(doc.id);

  expect(docs).toEqual(ids);
  expect(peak).toBeLessThanOrEqual(3);
  expect(peak).toBeGreaterThan(1);
});

test("a limit selects the first repositories", async () => {
  jest.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("<list>" + repo + entry("r3d100000002") + "</list>"));
  expect((await prepareRe3data(ctx({ limit: 1 }))).expected).toBe(1);
});

test.each([
  "<list/>",
  "invalid xml",
  "<list>" + repo + repo + "</list>",
  list.replace("r3d100000001", ""),
  list.replace("<list>", "<list><total>2</total>"),
])("rejects an unsafe list %s", async (xml) => {
  jest.spyOn(globalThis, "fetch").mockResolvedValue(new Response(xml));
  await expect(prepareRe3data(ctx())).rejects.toThrow();
});

test.each([
  "<bad>",
  "<repository/>",
  record.replace("<r3d:re3data.orgIdentifier>r3d100000001", "<r3d:re3data.orgIdentifier>wrong"),
])("rejects invalid details %s", async (bad) => {
  jest.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(list)).mockResolvedValueOnce(new Response(bad));
  await expect(countDocuments(await prepareRe3data(ctx()))).rejects.toThrow();
});

test("fails the snapshot when a detail request keeps failing", async () => {
  const get = jest
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response("<list>" + repo + entry("r3d100000002") + "</list>"))
    .mockResolvedValueOnce(new Response(record))
    .mockResolvedValue(new Response(null, { status: 503 }));
  await expect(countDocuments(await prepareRe3data(ctx()))).rejects.toThrow("503");
  // the list, one good detail, then 6 attempts at the failing one
  expect(get).toHaveBeenCalledTimes(8);
});
