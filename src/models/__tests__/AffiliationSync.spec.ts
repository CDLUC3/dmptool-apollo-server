import { jest } from '@jest/globals';
import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const { MySqlModel } = await import('../MySqlModel.js');
const { AffiliationSync } = await import('../AffiliationSync.js');
type AffiliationChange = import('../AffiliationSync.js').AffiliationChange;
type AffiliationRow = import('../AffiliationSync.js').AffiliationRow;

const { buildContext, passThroughTransaction } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');

// The shared mock context, whose transactions run their work
function contextWithTransaction() {
  const withTransaction = passThroughTransaction();
  withTransaction.mockClear();
  return { context: buildContext(logger), withTransaction };
}

function row(id: number, overrides: Partial<AffiliationRow> = {}): AffiliationRow {
  return {
    id, uri: `https://ror.org/0${String(id).padStart(8, '0')}`, display_name: `Old ${id}`,
    displayNameIsCustom: false, display_abbreviation: null, display_domain: null, homepage: null,
    acronyms: [], aliases: [], types: [], funder: false, managed: false, userCount: 0, fundingCount: 0,
    rorStatus: 'active', successorUri: null, searchName: null, modified: '2026-01-01 00:00:00', ...overrides,
  };
}

function change(id: number, displayName?: string): AffiliationChange {
  return { old: row(id), rorStatus: 'inactive', successorUri: null, ...(displayName ? { displayName, searchName: displayName } : {}) };
}

afterEach(() => jest.restoreAllMocks());

describe('AffiliationSync.read', () => {
  it('fails instead of returning no rows when the table is empty', async () => {
    const { context } = contextWithTransaction();
    jest.spyOn(MySqlModel, 'queryOrThrow').mockResolvedValue([]);
    await expect(AffiliationSync.read(context, 'test')).rejects.toThrow('No affiliations read');
  });

  it('passes on a SQL error', async () => {
    const { context } = contextWithTransaction();
    jest.spyOn(MySqlModel, 'queryOrThrow').mockRejectedValue(new Error("Unknown column 'displayNameIsCustom'"));
    await expect(AffiliationSync.read(context, 'test')).rejects.toThrow("Unknown column 'displayNameIsCustom'");
  });

  it('reads each row once with independent counts, parsed JSON and booleans', async () => {
    const query = jest.spyOn(MySqlModel, 'queryOrThrow').mockResolvedValue([{
      ...row(1), types: '["FUNDER"]', acronyms: '["A"]', aliases: null, managed: 0, funder: 1,
      displayNameIsCustom: 1, userCount: '2', fundingCount: null,
    }]);
    const { context } = contextWithTransaction();

    const rows = await AffiliationSync.read(context, 'ref');

    expect(rows[0]).toMatchObject({
      types: ['FUNDER'], acronyms: ['A'], aliases: [], managed: false, funder: true,
      displayNameIsCustom: true, userCount: 2, fundingCount: 0,
    });
    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0][1]).toMatch(/users GROUP BY affiliationId[\s\S]+projectFundings GROUP BY affiliationId/);
    expect(query.mock.calls[0][1]).toMatch(/displayNameIsCustom/);
  });
});

describe('AffiliationSync.apply', () => {
  it('does nothing without changes', async () => {
    const query = jest.spyOn(MySqlModel, 'queryOrThrow');
    const { context, withTransaction } = contextWithTransaction();
    await AffiliationSync.apply(context, 'ref', []);
    expect(query).not.toHaveBeenCalled();
    expect(withTransaction).not.toHaveBeenCalled();
  });

  it('stages changes in one temporary table with inserts of at most 500 rows, then runs two joined UPDATEs', async () => {
    const changes = Array.from({ length: 1001 }, (_, i) => change(i + 1, i % 2 ? `New ${i}` : undefined));
    const relabelled = changes.filter((c) => c.displayName).length;
    const statements: string[] = [];
    jest.spyOn(MySqlModel, 'queryOrThrow').mockImplementation(async (_context, sql: string, values: unknown[]) => {
      statements.push(sql);
      if (sql.startsWith('SELECT')) return [];
      if (sql.startsWith('INSERT INTO affiliationSyncChanges')) return [{ affectedRows: values.length / 8 }];
      if (sql.includes("CONCAT('sync-'")) return [{ affectedRows: relabelled }];
      if (sql.startsWith('UPDATE affiliations a JOIN affiliationSyncChanges')) return [{ affectedRows: changes.length }];
      return [{ affectedRows: 0 }];
    });
    const { context, withTransaction } = contextWithTransaction();

    await AffiliationSync.apply(context, 'ref', changes);

    expect(withTransaction).toHaveBeenCalledTimes(1);
    // A rolled-back run leaves its temporary table on the pooled connection, so drop any first
    expect(statements[0]).toMatch(/^DROP TEMPORARY TABLE IF EXISTS affiliationSyncChanges/);
    expect(statements[1]).toMatch(/^CREATE TEMPORARY TABLE affiliationSyncChanges/);
    // The final labels are compared like affiliations.displayName: with each other after staging,
    // before anything is updated
    expect(statements[1]).toMatch(/displayName VARCHAR\(255\) COLLATE utf8mb4_0900_ai_ci NOT NULL/);
    expect(statements[1]).not.toMatch(/UNIQUE KEY/);
    const shared = statements.findIndex((s) => s.includes('GROUP BY displayName HAVING COUNT(*) > 1'));
    const lastInsert = statements.map((s) => s.startsWith('INSERT INTO affiliationSyncChanges')).lastIndexOf(true);
    expect(shared).toBeGreaterThan(lastInsert);
    expect(shared).toBeLessThan(statements.findIndex((s) => s.includes("CONCAT('sync-'")));
    // and with the rows that keep their labels, between the two UPDATEs
    const check = statements.findIndex((s) => s.startsWith('SELECT c.uri, c.displayName, a.uri AS otherUri'));
    expect(check).toBeGreaterThan(statements.findIndex((s) => s.includes("CONCAT('sync-'")));
    expect(check).toBeLessThan(statements.findIndex((s) => s.includes('SET a.displayName = c.displayName')));
    const inserts = statements.filter((s) => s.startsWith('INSERT INTO affiliationSyncChanges'));
    expect(inserts.map((s) => (s.match(/\(\?/g) ?? []).length)).toEqual([500, 500, 1]);
    const updates = statements.filter((s) => s.startsWith('UPDATE affiliations a JOIN affiliationSyncChanges'));
    expect(updates).toHaveLength(2);
    expect(updates[0]).toMatch(/CONCAT\('sync-'/);
    expect(statements.at(-1)).toMatch(/^DROP TEMPORARY TABLE affiliationSyncChanges/);
  });

  test.each([
    { name: 'the relabel step', step: "CONCAT('sync-'" },
    { name: 'the final update', step: 'SET a.displayName = c.displayName' },
    { name: 'a staging insert', step: 'INSERT INTO affiliationSyncChanges' },
  ])('rolls back when $name affects the wrong number of rows', async ({ step }) => {
    const changes = [change(1, 'A'), change(2, 'B')];
    jest.spyOn(MySqlModel, 'queryOrThrow').mockImplementation(async (_context, sql: string, values: unknown[]) => {
      if (sql.startsWith('SELECT')) return [];
      if (sql.includes(step)) return [{ affectedRows: 1 }];
      if (sql.startsWith('INSERT')) return [{ affectedRows: values.length / 8 }];
      return [{ affectedRows: 2 }];
    });
    const { context, withTransaction } = contextWithTransaction();

    await expect(AffiliationSync.apply(context, 'ref', changes)).rejects.toThrow(/changed during the sync|staging/);
    expect(withTransaction).toHaveBeenCalledTimes(1);
  });

  it('rolls back, naming the rows, when a new label clashes with a row that keeps its label', async () => {
    const changes = [change(1, 'Łódź University')];
    const update = jest.fn();
    jest.spyOn(MySqlModel, 'queryOrThrow').mockImplementation(async (_context, sql: string, values: unknown[]) => {
      if (sql.includes('GROUP BY displayName')) return [];
      if (sql.startsWith('SELECT')) return [{ uri: changes[0].old.uri, displayName: 'Łódź University', otherUri: 'https://a.org' }];
      if (sql.includes('SET a.displayName = c.displayName')) update();
      if (sql.startsWith('INSERT')) return [{ affectedRows: values.length / 8 }];
      return [{ affectedRows: 1 }];
    });
    const { context } = contextWithTransaction();

    await expect(AffiliationSync.apply(context, 'ref', changes)).rejects.toThrow(
      `New affiliation labels clash with other rows: ${changes[0].old.uri} "Łódź University" (taken by https://a.org)`);
    expect(update).not.toHaveBeenCalled();
  });

  it('rolls back, naming the rows, when two changes end on the same label', async () => {
    const changes = [change(1, 'Example University'), change(2, 'example university')];
    const later = jest.fn();
    jest.spyOn(MySqlModel, 'queryOrThrow').mockImplementation(async (_context, sql: string, values: unknown[]) => {
      if (sql.includes('GROUP BY displayName')) {
        return [{ displayName: 'Example University', uris: `${changes[0].old.uri}, ${changes[1].old.uri}` }];
      }
      if (sql.startsWith('UPDATE')) later();
      if (sql.startsWith('INSERT')) return [{ affectedRows: values.length / 8 }];
      return [{ affectedRows: 2 }];
    });
    const { context } = contextWithTransaction();

    await expect(AffiliationSync.apply(context, 'ref', changes)).rejects.toThrow(
      `New affiliation labels clash with each other: "Example University" (${changes[0].old.uri}, ${changes[1].old.uri})`);
    expect(later).not.toHaveBeenCalled();
  });

  it('passes on a SQL error so the transaction rolls back', async () => {
    jest.spyOn(MySqlModel, 'queryOrThrow').mockRejectedValue(new Error('Lock wait timeout exceeded'));
    const { context } = contextWithTransaction();
    await expect(AffiliationSync.apply(context, 'ref', [change(1)])).rejects.toThrow('Lock wait timeout exceeded');
  });
});
