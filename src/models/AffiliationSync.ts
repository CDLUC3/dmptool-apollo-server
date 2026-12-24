import { MyContext } from "../context.js";
import { MySqlModel } from "./MySqlModel.js";

// One affiliation as the ROR sync reads it, with its user and funding counts
export interface AffiliationRow {
  id: number;
  uri: string;
  display_name: string;
  displayNameIsCustom: boolean;
  display_abbreviation: string | null;
  display_domain: string | null;
  homepage: string | null;
  acronyms: string[];
  aliases: string[];
  types: string[];
  funder: boolean;
  managed: boolean;
  userCount: number;
  fundingCount: number;
  rorStatus: string | null;
  successorUri: string | null;
  searchName: string | null;
  modified: string;
}

// What the ROR sync changes on one row
export interface AffiliationChange {
  old: AffiliationRow;
  rorStatus: string | null;
  successorUri: string | null;
  displayName?: string;
  searchName?: string;
}

const STAGING = "affiliationSyncChanges";
const INSERT_ROWS = 500;
// How many label clashes to name in the error
const CLASH_SAMPLE = 20;
const STAGED_COLUMNS = ["id", "uri", "oldDisplayName", "displayName", "searchName", "rorStatus", "successorUri", "oldModified"];

function jsonArray(value: unknown, field: string, uri: string): string[] {
  const parsed = typeof value === "string" ? JSON.parse(value) : (value ?? []);
  if (!Array.isArray(parsed) || !parsed.every((v) => typeof v === "string")) throw new Error(`Invalid ${field} for ${uri}`);
  return parsed;
}

// Run a write and return how many rows it changed; a SQL error throws
async function execute(context: MyContext, reference: string, sql: string, values: string[] = []): Promise<number> {
  const [result] = await MySqlModel.queryOrThrow(context, sql, values, reference);
  return Number(result?.affectedRows ?? 0);
}

export const AffiliationSync = {
  async read(context: MyContext, reference: string): Promise<AffiliationRow[]> {
    const rows = await MySqlModel.queryOrThrow(context, `
 SELECT a.id, a.uri, a.displayName AS display_name, a.displayNameIsCustom,
        a.displayAbbreviation AS display_abbreviation, a.displayDomain AS display_domain, a.homepage,
        a.acronyms, a.aliases, a.types, a.funder, a.managed, a.rorStatus, a.successorUri, a.searchName,
        CAST(a.modified AS CHAR) AS modified, u.n AS userCount, f.n AS fundingCount
 FROM affiliations a
 LEFT JOIN (SELECT affiliationId, COUNT(*) AS n FROM users GROUP BY affiliationId) u ON u.affiliationId = a.uri
 LEFT JOIN (SELECT affiliationId, COUNT(*) AS n FROM projectFundings GROUP BY affiliationId) f ON f.affiliationId = a.uri
 ORDER BY a.id`, [], reference);
    // The table is never empty in a real database
    if (rows.length === 0) throw new Error(`${reference}: No affiliations read (the table is empty)`);
    return rows.map((row) => ({
      ...row,
      acronyms: jsonArray(row.acronyms, "acronyms", row.uri),
      aliases: jsonArray(row.aliases, "aliases", row.uri),
      types: jsonArray(row.types, "types", row.uri),
      displayNameIsCustom: Boolean(row.displayNameIsCustom),
      funder: Boolean(row.funder),
      managed: Boolean(row.managed),
      userCount: Number(row.userCount ?? 0),
      fundingCount: Number(row.fundingCount ?? 0),
    }));
  },

  /**
   * Write the changes in one transaction: stage them in a temporary table, move every label that
   * changes to a unique temporary value (so two rows can swap labels under the unique key), then
   * write the final values. Each row must still be as it was read (same uri, label and modified
   * time), and no final label may equal another row's under the unique key (the merge avoids
   * that, and MySQL checks it here, naming the rows); if either fails, the whole transaction
   * rolls back.
   */
  async apply(context: MyContext, reference: string, changes: AffiliationChange[]): Promise<void> {
    if (!changes.length) return;
    const relabels = changes.filter((c) => c.displayName !== undefined && c.displayName !== c.old.display_name).length;

    await context.dataSources.sqlDataSource.withTransaction(context, async () => {
      // Temporary tables outlive a rollback on the pooled connection: clear one left by a failed run
      await execute(context, reference, `DROP TEMPORARY TABLE IF EXISTS ${STAGING}`);
      // displayName is compared like affiliations.displayName, so the clash checks below find what
      // its unique key would reject
      await execute(context, reference, `CREATE TEMPORARY TABLE ${STAGING} (
 id INT UNSIGNED PRIMARY KEY, uri VARCHAR(255) NOT NULL, oldDisplayName VARCHAR(255) NOT NULL,
 displayName VARCHAR(255) COLLATE utf8mb4_0900_ai_ci NOT NULL, searchName VARCHAR(512) NULL,
 rorStatus VARCHAR(16) NULL, successorUri VARCHAR(255) NULL, oldModified TIMESTAMP NOT NULL)`);

      for (let i = 0; i < changes.length; i += INSERT_ROWS) {
        const chunk = changes.slice(i, i + INSERT_ROWS);
        const placeholders = chunk.map(() => `(${STAGED_COLUMNS.map(() => "?").join(", ")})`).join(", ");
        const values = chunk.flatMap(({ old, displayName, searchName, rorStatus, successorUri }) => [
          String(old.id), old.uri, old.display_name, displayName ?? old.display_name,
          searchName ?? old.searchName, rorStatus, successorUri, old.modified,
        ]);
        const inserted = await execute(context, reference,
          `INSERT INTO ${STAGING} (${STAGED_COLUMNS.join(", ")}) VALUES ${placeholders}`, values);
        if (inserted !== chunk.length) throw new Error(`Affiliation sync staging wrote ${inserted} of ${chunk.length} rows`);
      }

      // Two changes that end on the same label. MySQL can't join a temporary table to itself, so
      // they are grouped instead
      const shared = await MySqlModel.queryOrThrow(context, `SELECT displayName,
 GROUP_CONCAT(uri ORDER BY uri SEPARATOR ', ') AS uris
 FROM ${STAGING} GROUP BY displayName HAVING COUNT(*) > 1 ORDER BY displayName LIMIT ${CLASH_SAMPLE}`, [], reference);
      if (shared.length) {
        const list = shared.map((s: { displayName: string; uris: string }) => `"${s.displayName}" (${s.uris})`).join("; ");
        throw new Error(`New affiliation labels clash with each other: ${list}`);
      }

      const vacated = await execute(context, reference, `UPDATE affiliations a JOIN ${STAGING} c ON c.id = a.id
 SET a.displayName = CONCAT('sync-', a.id, '-', UUID())
 WHERE BINARY c.displayName <> BINARY c.oldDisplayName
   AND BINARY a.displayName = BINARY c.oldDisplayName AND a.modified = c.oldModified`);
      if (vacated !== relabels) throw new Error(`Affiliations changed during the sync (${vacated} of ${relabels} labels)`);

      // With the changing labels moved aside, a new label can only clash with a row that keeps its own
      const clashes = await MySqlModel.queryOrThrow(context, `SELECT c.uri, c.displayName, a.uri AS otherUri
 FROM ${STAGING} c JOIN affiliations a ON a.displayName = c.displayName AND a.id <> c.id
 WHERE BINARY c.displayName <> BINARY c.oldDisplayName ORDER BY c.uri LIMIT ${CLASH_SAMPLE}`, [], reference);
      if (clashes.length) {
        const list = clashes.map((c: { uri: string; displayName: string; otherUri: string }) =>
          `${c.uri} "${c.displayName}" (taken by ${c.otherUri})`).join("; ");
        throw new Error(`New affiliation labels clash with other rows: ${list}`);
      }

      const updated = await execute(context, reference, `UPDATE affiliations a JOIN ${STAGING} c ON c.id = a.id
 SET a.displayName = c.displayName, a.searchName = c.searchName, a.rorStatus = c.rorStatus,
     a.successorUri = c.successorUri, a.modified = CURRENT_TIMESTAMP
 WHERE BINARY a.uri = BINARY c.uri AND a.modified = c.oldModified
   AND (BINARY a.displayName = BINARY c.oldDisplayName
        OR (BINARY c.displayName <> BINARY c.oldDisplayName AND a.displayName LIKE 'sync-%'))`);
      if (updated !== changes.length) throw new Error(`Affiliations changed during the sync (${updated} of ${changes.length} rows)`);

      await execute(context, reference, `DROP TEMPORARY TABLE ${STAGING}`);
    });
  },
};
