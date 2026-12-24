import { setTimeout as delay } from "node:timers/promises";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { RE3DATA_API_BASE, SYNC_HTTP_TIMEOUT_MS } from "../config/dataSyncConfig.js";
import type { OpenSearchRe3DataRecord } from "../types/repository.js";
import { mapWithConcurrency } from "../utils/concurrency.js";
import { fetchSyncInput } from "../utils/syncHttp.js";
import type { SyncContext } from "./dataSync/jobs.js";
import type { Snapshot, SyncDocument } from "./syncIndexService.js";

// Detail requests run 3 at a time, each after a short pause, to stay polite to re3data
const DETAIL_CONCURRENCY = 3;
const DETAIL_DELAY_MS = 200;
// Repositories fetched per round, so documents stream out without holding the whole list's details
const CHUNK = 60;

// htmlEntities decodes numeric references such as &#039;, which re3data uses in names and descriptions
const parser = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true, parseTagValue: false, htmlEntities: true });
type Element = Record<string, unknown>;
const array = (v: unknown): unknown[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
function text(v: unknown): string {
  if (typeof v === "string") return v.trim();
  const value = (v as Element)?.["#text"];
  return typeof value === "string" ? value.trim() : "";
}
function strings(value: unknown, field?: string) {
  return array(value)
    .map((item) => text(field ? (item as Element)?.[field] : item))
    .filter(Boolean);
}

export function parseRe3dataXml(xml: string, path: string): { list?: Element; re3data?: Element; repository?: Element } {
  if (XMLValidator.validate(xml) !== true) throw new Error("Malformed XML at " + path);
  return parser.parse(xml);
}

async function load(path: string) {
  const xml = await fetchSyncInput(new URL(RE3DATA_API_BASE + path), SYNC_HTTP_TIMEOUT_MS, (response) => response.text());
  return parseRe3dataXml(xml, path);
}

/**
 * The search document for one repository, in the shape openSearchService reads back
 * (convertRe3DataToCamelCase).
 */
export function repository(id: string, r: Element): OpenSearchRe3DataRecord {
  const name = text(r?.repositoryName);
  const returned = text(r?.["re3data.orgIdentifier"]);
  if (!name || (returned && returned !== id)) throw new Error("Invalid repository " + id);
  const access = array(r.dataAccess).map((item: Element) => {
    const restrictions = strings(item.dataAccessRestriction);
    const type = text(item.dataAccessType);
    return restrictions.length ? type + " (" + restrictions.join(" & ") + ")" : type;
  });
  const created = text(r.entryDate);
  const modified = text(r.lastUpdate);
  return {
    id,
    name,
    description: text(r.description),
    website: text(r.repositoryURL),
    contact: strings(r.repositoryContact).join(", "),
    uri: "https://www.re3data.org/repository/" + id,
    repositoryTypes: strings(r.type),
    subjects: strings(r.subject)
      .map((subject) => subject.replace(/^\d+\s*/, "").trim())
      .filter(Boolean),
    provider_types: strings(r.providerType),
    keywords: strings(r.keyword),
    access: access.join(", "),
    pid_system: strings(r.pidSystem),
    policies: strings(r.policy, "policyName"),
    upload_types: strings(r.dataUpload, "dataUploadType"),
    certificates: strings(r.certificate),
    software: strings(r.software, "softwareName"),
    ...(created ? { created } : {}),
    ...(modified ? { modified } : {}),
    synDate: new Date().toISOString(),
  };
}

async function detail(id: string): Promise<SyncDocument> {
  await delay(DETAIL_DELAY_MS);
  const root = await load("/repository/" + id);
  const r = (root.re3data?.repository ?? root.repository) as Element;
  return { id, source: repository(id, r) as unknown as Record<string, unknown> };
}

/**
 * The re3data snapshot: every repository in the registry (or the first `limit`).
 */
export async function prepareRe3data({ context, options }: SyncContext): Promise<Snapshot> {
  const { list } = await load("/repositories");
  const ids = strings(list?.repository, "id");
  if (
    !ids.length ||
    ids.length !== array(list?.repository).length ||
    ids.some((id) => !/^r3d\d+$/.test(id)) ||
    new Set(ids).size !== ids.length ||
    (list.total != null && Number(text(list.total)) !== ids.length)
  )
    throw new Error("Incomplete or invalid repository list");
  const selected = options.limit ? ids.slice(0, options.limit) : ids;
  context.logger.info({ job: "re3data", repositories: ids.length, selected: selected.length }, "Read the re3data repository list");

  async function* documents(): AsyncIterable<SyncDocument> {
    for (let i = 0; i < selected.length; i += CHUNK) {
      yield* await mapWithConcurrency(selected.slice(i, i + CHUNK), DETAIL_CONCURRENCY, detail);
    }
  }
  return {
    documents: documents(),
    expected: selected.length,
    mapping: {
      properties: {
        id: { type: "keyword" },
        uri: { type: "keyword" },
        name: { type: "text", fields: { keyword: { type: "keyword" } } },
        subjects: { type: "keyword" },
        repositoryTypes: { type: "keyword" },
        created: { type: "date" },
        modified: { type: "date" },
        synDate: { type: "date" },
      },
    },
  };
}
