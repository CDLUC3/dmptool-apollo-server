import { rorMaxNewMissingShare, SYNC_HTTP_TIMEOUT_MS } from "../config/dataSyncConfig.js";
import { AffiliationSync, type AffiliationChange, type AffiliationRow } from "../models/AffiliationSync.js";
import { affiliationLabel, affiliationSearchName, ROR_ID_PATTERN } from "../utils/affiliationNames.js";
import { COLLATION_IGNORED } from "../utils/collationIgnored.js";
import type { MyContext } from "../context.js";
import type { SyncContext } from "./dataSync/jobs.js";
import { loadRorRelease, type RorEntry, type RorRelease } from "./rorService.js";
import type { Snapshot, SyncDocument } from "./syncIndexService.js";

const REFERENCE = "affiliationSyncService";
// A URI that looks like ROR but isn't a canonical ROR ID never matches the release
const ROR_LIKE = /^https?:\/\/(www\.)?ror\.org(?:[/:?#]|$)/i;
// affiliations.displayName is VARCHAR(255)
const MAX_LABEL = 255;

function document(row?: AffiliationRow, entry?: RorEntry): SyncDocument {
  const searchName = [
    ...new Set(
      [
        entry?.ror_name,
        ...(entry?.ror_abbreviations ?? []),
        ...(entry?.ror_aliases ?? []),
        ...(entry?.domains ?? []),
        entry?.ror_homepage,
        row?.display_name,
        row?.display_abbreviation,
        row?.display_domain,
        row?.homepage,
      ]
        .map((v) => v?.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const source: Record<string, unknown> = { searchName };
  if (entry) {
    const { ror_id, ror_name, ror_abbreviations, ror_aliases, ror_domain, ror_homepage, ror_types } = entry;
    Object.assign(source, { ror_id, ror_name, ror_abbreviations, ror_aliases, ror_domain, ror_homepage, ror_types });
  }
  if (row) {
    const {
      uri,
      display_name,
      display_abbreviation,
      display_domain,
      homepage,
      types,
      funder,
      managed,
      userCount,
      fundingCount,
    } = row;
    Object.assign(source, {
      uri,
      display_name,
      display_abbreviation,
      display_domain,
      homepage,
      types,
      funder,
      managed,
      userCount,
      fundingCount,
    });
  }
  const status = entry?.rorStatus ?? row?.rorStatus;
  if (status) source.rorStatus = status;
  if (entry?.successorUri) source.successorUri = entry.successorUri;
  return { id: entry?.ror_id ?? row.uri, source };
}
// Letters that MySQL's utf8mb4_0900_ai_ci collation treats as other letters but that have no
// Unicode decomposition (checked against MySQL 8.0: 'ł' = 'l', 'ß' = 'ss', 'æ' = 'ae' and so on)
const FOLDED_LETTERS: Record<string, string> = {
  "ł": "l", "ø": "o", "đ": "d", "ð": "d", "ħ": "h", "ß": "ss", "æ": "ae", "œ": "oe", "ς": "σ", "ϲ": "σ",
};
const FOLDABLE = new RegExp(`[${Object.keys(FOLDED_LETTERS).join("")}]`, "gu");

// How the collation compares labels for the unique displayName key: ignoring case and accents.
// AffiliationSync.apply checks the final labels in MySQL too, for anything this misses.
const labelKey = (label: string) =>
  label
    // Before NFKD, which turns some of them (Arabic presentation forms) into a space or a tatweel
    .replace(COLLATION_IGNORED, "")
    // 'ŀ' equals 'l' but 'l·' doesn't, and NFKD would turn the one into the other
    .replace(/[ŀĿ]/gu, "l")
    .normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(FOLDABLE, (letter) => FOLDED_LETTERS[letter]);

/**
 * A regenerated label must not equal another row's final label under the unique key, or the
 * whole transaction fails every month. Rows whose new label collides keep their current label (all
 * current labels are already unique), repeated until nothing collides. Returns their URIs.
 */
function keepCollidingLabels(changes: AffiliationChange[], local: Map<string, AffiliationRow>): string[] {
  const kept = new Set<string>();
  for (;;) {
    // How many rows end on each label
    const owners = new Map<string, number>();
    for (const row of local.values()) {
      const key = labelKey(row.display_name ?? "");
      owners.set(key, (owners.get(key) ?? 0) + 1);
    }
    const clashing = changes.filter((c) => c.displayName && owners.get(labelKey(c.displayName)) > 1);
    if (clashing.length === 0) return [...kept];
    for (const change of clashing) {
      kept.add(change.old.uri);
      delete change.displayName;
      delete change.searchName;
      local.set(change.old.uri, { ...local.get(change.old.uri), display_name: change.old.display_name });
    }
  }
}

// Whether a change writes anything: a new label, status or successor
const hasChanged = (c: AffiliationChange) =>
  c.displayName !== undefined || c.old.rorStatus !== c.rorStatus || c.old.successorUri !== c.successorUri;

/**
 * Merge the ROR release with the affiliations table. Produces the search documents (one per ROR
 * record and per local-only affiliation) and the MySQL changes: ROR status and successor for
 * every ROR affiliation, and a regenerated label for those whose label isn't custom. A ROR ID
 * that isn't in the release is marked missing. A URI that looks like ROR but isn't a canonical
 * ROR ID (or has surrounding spaces) is left as it is and reported in `malformed`.
 */
export function mergeAffiliations(release: RorRelease, rows: AffiliationRow[]) {
  const local = new Map<string, AffiliationRow>();
  const changes: AffiliationChange[] = [];
  const newlyMissing: string[] = [];
  const malformed: string[] = [];
  let matched = 0,
    missing = 0,
    rorBacked = 0,
    preserved = 0;
  for (const old of rows) {
    const uri = old.uri;
    // uri is unique in MySQL, so this is never expected
    if (!uri || local.has(uri)) throw new Error("Duplicate or empty affiliation URI " + uri);
    const isRor = ROR_ID_PATTERN.test(uri);
    if (!isRor && (uri.trim() !== uri || ROR_LIKE.test(uri))) {
      malformed.push(uri);
      local.set(uri, old);
      continue;
    }
    if (isRor) rorBacked++;
    const entry = release.entries.get(uri);
    const rorStatus = entry?.rorStatus ?? (isRor ? "missing" : null);
    const successorUri = entry?.successorUri ?? null;
    const change: AffiliationChange = { old, rorStatus, successorUri };
    if (entry) {
      matched++;
      const next = affiliationLabel(entry.ror_name, entry.ror_domain, entry.rorStatus);
      if (next !== old.display_name) {
        if (old.displayNameIsCustom) preserved++;
        else {
          if ([...next].length > MAX_LABEL) throw new Error("Generated label too long for " + uri);
          change.displayName = next;
          change.searchName = affiliationSearchName({
            displayName: next,
            displayDomain: old.display_domain,
            homepage: old.homepage,
            displayAbbreviation: old.display_abbreviation,
            acronyms: old.acronyms,
            aliases: old.aliases,
          });
        }
      }
    } else if (rorStatus === "missing") {
      missing++;
      if (old.rorStatus !== "missing") newlyMissing.push(uri);
    }
    if (hasChanged(change)) changes.push(change);
    local.set(uri, { ...old, display_name: change.displayName ?? old.display_name, rorStatus, successorUri });
  }
  const collisions = keepCollidingLabels(changes, local);
  function* documents() {
    for (const entry of release.entries.values()) yield document(local.get(entry.ror_id), entry);
    for (const row of local.values()) if (!release.entries.has(row.uri)) yield document(row);
  }
  return {
    documents: documents(),
    // A change that kept its label because of a collision may have nothing left to write
    changes: changes.filter(hasChanged),
    collisions,
    newlyMissing,
    malformed,
    rorBacked,
    preserved,
    expected: release.entries.size + local.size - matched,
    totals: {
      matched,
      missing,
      registryOnly: release.entries.size - matched,
      localOnly: local.size - matched - missing - malformed.length,
      malformed: malformed.length,
    },
  };
}

// How many relabels, collisions and missing or malformed URIs to show in the log. A dry run logs
// every relabel, but collisions and missing or malformed URIs stay at this sample
const RELABEL_SAMPLE = 50;
// Relabels per log line when a dry run logs them all, to keep each line under CloudWatch's 256 KB
// event limit: two 255-character labels of 4-byte characters are about 2 KB a relabel, so 100 is
// at most about 210 KB (a typical line is under 15 KB)
const RELABELS_PER_LINE = 100;

export interface Relabel { uri: string; from: string; to: string }

/** Log every relabel, a line per RELABELS_PER_LINE, so a dry run can be reviewed before publishing. */
export function logAllRelabels(logger: MyContext["logger"], relabels: Relabel[]): void {
  const lines = Math.ceil(relabels.length / RELABELS_PER_LINE);
  for (let i = 0; i < lines; i++) {
    const part = relabels.slice(i * RELABELS_PER_LINE, (i + 1) * RELABELS_PER_LINE);
    logger.info({ job: "ror", part: i + 1, of: lines, relabels: part }, "ROR relabels (dry run)");
  }
}

const keyword = { type: "keyword" } as const;
const text = { type: "text" } as const;
const mapping: Snapshot["mapping"] = {
  dynamic: "strict",
  properties: {
    searchName: text,
    ror_id: keyword,
    ror_name: text,
    ror_aliases: text,
    ror_abbreviations: text,
    ror_types: keyword,
    ror_homepage: keyword,
    ror_domain: keyword,
    uri: keyword,
    display_name: text,
    display_abbreviation: text,
    display_domain: keyword,
    types: keyword,
    homepage: keyword,
    managed: { type: "boolean" },
    funder: { type: "boolean" },
    userCount: { type: "long" },
    fundingCount: { type: "long" },
    rorStatus: keyword,
    successorUri: keyword,
  },
};

/**
 * The affiliations snapshot: the ROR release merged with the affiliations table. Publishing
 * applies the MySQL changes just before the alias swap.
 */
export async function prepareAffiliations({ context, options }: SyncContext): Promise<Snapshot> {
  // Before the download, so a bad value fails fast
  const maxNewMissingShare = rorMaxNewMissingShare();
  const { entries, ...release } = await loadRorRelease({
    file: options.file,
    recordId: options.recordId,
    httpMs: SYNC_HTTP_TIMEOUT_MS,
  });
  const rows = await AffiliationSync.read(context, REFERENCE);
  const build = mergeAffiliations({ ...release, entries }, rows);
  const statuses: Record<string, number> = {};
  for (const { rorStatus } of entries.values()) statuses[rorStatus] = (statuses[rorStatus] ?? 0) + 1;
  const relabels: Relabel[] = build.changes
    .filter((c) => c.displayName)
    .map((c) => ({ uri: c.old.uri, from: c.old.display_name, to: c.displayName as string }));
  context.logger.info(
    {
      job: "ror",
      ...release,
      statuses,
      ...build.totals,
      changes: build.changes.length,
      preserved: build.preserved,
      newMissing: build.newlyMissing.length,
      newlyMissing: build.newlyMissing.slice(0, RELABEL_SAMPLE),
      // Rows that keep their label because the new one would clash with another row's
      collisions: build.collisions.slice(0, RELABEL_SAMPLE),
      relabels: relabels.slice(0, RELABEL_SAMPLE),
    },
    "Merged the ROR release with the affiliations table",
  );
  if (options.dryRun) logAllRelabels(context.logger, relabels);
  if (build.malformed.length) {
    context.logger.warn(
      { job: "ror", count: build.malformed.length, malformed: build.malformed.slice(0, RELABEL_SAMPLE) },
      "Left affiliations alone whose URI looks like ROR but isn't a canonical ROR ID: fix them by hand",
    );
  }
  const newMissing = build.newlyMissing.length;
  if (newMissing > build.rorBacked * maxNewMissingShare) {
    // Rounded, as 0.07 * 100 is 7.000000000000001
    const percent = Number((maxNewMissingShare * 100).toFixed(4));
    const message = `${newMissing} of ${build.rorBacked} ROR affiliations are newly missing from the release ` +
      `(more than ${percent}%): check the release before publishing`;
    if (!options.dryRun) throw new Error(message);
    context.logger.warn({ job: "ror" }, message);
  }
  return {
    mapping,
    expected: build.expected,
    documents: build.documents,
    beforeSwap: options.dryRun
      ? undefined
      : async () => {
          await AffiliationSync.apply(context, REFERENCE, build.changes);
          context.logger.info({ job: "ror", recordId: release.recordId, changes: build.changes.length }, "Applied affiliation changes");
        },
  };
}
