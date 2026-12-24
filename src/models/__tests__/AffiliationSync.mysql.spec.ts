// Runs AffiliationSync against a real MySQL 8 (Testcontainers, so it needs Docker). Excluded from
// `npm run test-no-db`. The schema comes from the real migrations, not hand-written DDL.
import { jest } from '@jest/globals';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { MySqlContainer, type StartedMySqlContainer } from '@testcontainers/mysql';
import type { MyContext } from '../../context.js';
import type { AffiliationRow } from '../AffiliationSync.js';

const MIGRATIONS = [
  '2025-11-19-1226-init-tables.sql',
  '2026-06-01-1542-remove-logoURI-from-affiliations.sql',
  '2026-06-05-0814-add-abbreviation-homepage-to-affiliations.sql',
  '2026-12-01-1000-add-ror-status-to-affiliations.sql',
  '2026-12-17-1000-add-display-name-is-custom-to-affiliations.sql',
];

jest.setTimeout(180_000);

let server: StartedMySqlContainer;
let admin: mysql.Connection;
let context: MyContext;
let AffiliationSync: typeof import('../AffiliationSync.js').AffiliationSync;
let close: () => Promise<void>;

beforeAll(async () => {
  server = await new MySqlContainer('mysql:8.0').start();
  admin = await mysql.createConnection({ uri: server.getConnectionUri(), multipleStatements: true });
  for (const file of MIGRATIONS) {
    await admin.query(fs.readFileSync(path.join('data-migrations', file), 'utf8'));
  }

  // The app's own datasource, pointed at the container (mysqlConfig reads these when NODE_ENV=test)
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MYSQL_TEST_PORT: String(server.getPort()),
    MYSQL_TEST_DATABASE: server.getDatabase(),
    MYSQL_TEST_USER: server.getUsername(),
    MYSQL_TEST_PASSWORD: server.getUserPassword(),
  });
  const { MySQLConnection } = await import('../../datasources/mysql.js');
  ({ AffiliationSync } = await import('../AffiliationSync.js'));
  const sqlDataSource = new MySQLConnection();
  const logger = { debug: () => undefined, info: () => undefined, warn: () => undefined, error: () => undefined, trace: () => undefined };
  context = { logger, dataSources: { sqlDataSource } } as unknown as MyContext;
  close = () => sqlDataSource.close();
});

afterAll(async () => {
  await close?.();
  await admin?.end();
  await server?.stop();
});

beforeEach(async () => {
  await admin.query('DELETE FROM affiliations');
  await admin.query(`INSERT INTO affiliations (id, uri, name, displayName, displayNameIsCustom, createdById, modifiedById) VALUES
    (1, 'https://ror.org/012345678', 'A', 'A', 0, 1, 1),
    (2, 'https://ror.org/022345678', 'B', 'B', 0, 1, 1),
    (3, 'https://ror.org/032345678', 'C', 'Ours', 1, 1, 1)`);
});

const labels = async () => (await AffiliationSync.read(context, 'test')).map((row) => row.display_name);
const changeOf = (old: AffiliationRow, displayName?: string) =>
  ({ old, rorStatus: 'active', successorUri: null, ...(displayName ? { displayName, searchName: displayName } : {}) });

test('reads the custom-name flag', async () => {
  expect((await AffiliationSync.read(context, 'test')).map((row) => row.displayNameIsCustom)).toEqual([false, false, true]);
});

test('swaps two labels under the unique displayName key', async () => {
  const [a, b] = await AffiliationSync.read(context, 'test');
  await AffiliationSync.apply(context, 'test', [changeOf(a, 'B'), changeOf(b, 'A')]);
  expect(await labels()).toEqual(['B', 'A', 'Ours']);
});

test('rolls back everything when one label collides, then runs again on the same pool', async () => {
  const [a, b] = await AffiliationSync.read(context, 'test');
  // 'ours' equals the unchanged row 3's label under the case-insensitive collation
  await expect(AffiliationSync.apply(context, 'test', [changeOf(a, 'B'), changeOf(b, 'ours')]))
    .rejects.toThrow('New affiliation labels clash with other rows: https://ror.org/022345678 "ours" (taken by https://ror.org/032345678)');
  expect(await labels()).toEqual(['A', 'B', 'Ours']);

  await AffiliationSync.apply(context, 'test', [changeOf(a, 'B'), changeOf(b, 'A')]);
  expect(await labels()).toEqual(['B', 'A', 'Ours']);
});

test('rolls back, naming both rows, when two changes end on the same label', async () => {
  const [a, b] = await AffiliationSync.read(context, 'test');
  await expect(AffiliationSync.apply(context, 'test', [changeOf(a, 'Łódź'), changeOf(b, 'lodz')]))
    .rejects.toThrow(/New affiliation labels clash with each other: "(Łódź|lodz)" \(https:\/\/ror.org\/012345678, https:\/\/ror.org\/022345678\)/);
  expect(await labels()).toEqual(['A', 'B', 'Ours']);
});

test('rolls back when a row was edited after it was read', async () => {
  const [a, b] = await AffiliationSync.read(context, 'test');
  await admin.query("UPDATE affiliations SET displayName = 'Edited', modified = modified + INTERVAL 1 SECOND WHERE id = 2");
  await expect(AffiliationSync.apply(context, 'test', [changeOf(a, 'B2'), changeOf(b, 'A2')])).rejects.toThrow(/changed during the sync/);
  expect(await labels()).toEqual(['A', 'Edited', 'Ours']);
});
