import { jest } from '@jest/globals';

const mockValidateConnection = jest.fn<() => Promise<void>>();
const mockSqlClose = jest.fn<() => Promise<void>>();
const mockClientClose = jest.fn<() => Promise<void>>();
const mockCreateClient = jest.fn(() => ({ close: mockClientClose }));
const mockAcquire = jest.fn<(...args: unknown[]) => Promise<boolean>>();
const mockFinish = jest.fn<(...args: unknown[]) => Promise<void>>();
const mockPublish = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockCount = jest.fn<(...args: unknown[]) => Promise<number>>();
const mockPrepare = jest.fn<(...args: unknown[]) => Promise<unknown>>();
// The base logger, and the context's, which tags each line with the app and environment
const baseLogger = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() };
const logger = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() };
const context = { logger };

jest.unstable_mockModule('keyv', () => ({ default: jest.fn() }));
jest.unstable_mockModule('@apollo/utils.keyvadapter', () => ({ KeyvAdapter: jest.fn() }));
jest.unstable_mockModule('../../config/awsConfig.js', () => ({
  awsConfig: { opensearchServerless: { node: 'https://collection', region: 'us-west-2', sign: true } },
}));
jest.unstable_mockModule('../../context.js', () => ({ buildContext: jest.fn(() => context) }));
jest.unstable_mockModule('../../datasources/mysql.js', () => ({
  MySQLConnection: jest.fn(() => ({ validateConnection: mockValidateConnection, close: mockSqlClose })),
}));
jest.unstable_mockModule('../../datasources/openSearch.js', () => ({ createOpenSearchServerlessClient: mockCreateClient }));
jest.unstable_mockModule('../../logger.js', () => ({ logger: baseLogger }));
jest.unstable_mockModule('../../models/SyncJobLock.js', () => ({ acquireSyncJobLock: mockAcquire, finishSyncJob: mockFinish }));
jest.unstable_mockModule('../../services/syncIndexService.js', () => ({ publishSnapshot: mockPublish, countDocuments: mockCount }));
jest.unstable_mockModule('../../services/dataSync/jobs.js', () => ({
  SYNC_JOBS: {
    re3data: { alias: 're3data', prepare: mockPrepare },
    ror: { alias: 'affiliations', prepare: mockPrepare },
  },
}));

const { runDataSync } = await import('../runDataSync.js');
const snapshot = { mapping: {}, documents: [], expected: 3 };

beforeEach(() => {
  jest.clearAllMocks();
  mockValidateConnection.mockResolvedValue(undefined);
  mockSqlClose.mockResolvedValue(undefined);
  mockClientClose.mockResolvedValue(undefined);
  mockAcquire.mockResolvedValue(true);
  mockFinish.mockResolvedValue(undefined);
  mockPrepare.mockResolvedValue(snapshot);
  mockPublish.mockResolvedValue({ index: 'affiliations-idx-1', accepted: 3, deleted: [] });
  mockCount.mockResolvedValue(3);
});

describe('runDataSync', () => {
  it('publishes under the job lock and records success', async () => {
    await expect(runDataSync(['ror'])).resolves.toBe(0);

    expect(mockAcquire).toHaveBeenCalledWith(context, expect.any(String), 'ror');
    expect(mockPrepare).toHaveBeenCalledWith({ context, options: expect.objectContaining({ job: 'ror' }) });
    expect(mockPublish).toHaveBeenCalledWith(expect.anything(), 'affiliations', snapshot, logger);
    expect(mockFinish).toHaveBeenCalledWith(context, expect.any(String), 'ror');
    expect(mockCreateClient).toHaveBeenCalledWith({ node: 'https://collection', region: 'us-west-2', sign: true });
    expect(logger.info).toHaveBeenCalledWith(expect.objectContaining({ job: 'ror', accepted: 3 }), 'Data sync published');
    expect(baseLogger.info).not.toHaveBeenCalled();
  });

  it('exits 1 without recording a failure when it published but could not record success', async () => {
    mockFinish.mockRejectedValue(new Error('Lost connection'));
    await expect(runDataSync(['ror'])).resolves.toBe(1);
    expect(mockFinish).toHaveBeenCalledTimes(1);
    expect(mockFinish).toHaveBeenCalledWith(context, expect.any(String), 'ror');
    expect(logger.error).toHaveBeenCalledWith(expect.objectContaining({ job: 'ror' }),
      'Data sync published, but its success could not be recorded; the lock stays RUNNING until it is stale');
    expect(logger.error).not.toHaveBeenCalledWith(expect.anything(), 'Data sync failed');
  });

  it('a dry run counts the snapshot without the lock or an OpenSearch client', async () => {
    await expect(runDataSync(['re3data', '--dry-run'])).resolves.toBe(0);

    expect(mockAcquire).not.toHaveBeenCalled();
    expect(mockFinish).not.toHaveBeenCalled();
    expect(mockCreateClient).not.toHaveBeenCalled();
    expect(mockCount).toHaveBeenCalledWith(snapshot);
    expect(mockPublish).not.toHaveBeenCalled();
  });

  it('logs each document with --verbose', async () => {
    mockPrepare.mockResolvedValue({ ...snapshot, documents: [{ id: 'r3d1', source: { name: 'A' } }] });
    mockCount.mockImplementation(async (snap: { documents: AsyncIterable<unknown> }) => {
      const ids: unknown[] = [];
      for await (const doc of snap.documents) ids.push(doc);
      return ids.length;
    });
    await expect(runDataSync(['re3data', '--dry-run', '--verbose'])).resolves.toBe(0);
    expect(logger.info).toHaveBeenCalledWith({ id: 'r3d1', source: { name: 'A' } }, 'Sync document');
  });

  it('exits 1 without running when another run holds the lock', async () => {
    mockAcquire.mockResolvedValue(false);
    await expect(runDataSync(['re3data'])).resolves.toBe(1);
    expect(mockPrepare).not.toHaveBeenCalled();
    expect(mockFinish).not.toHaveBeenCalled();
  });

  test.each([
    { name: 'preparing the snapshot', arrange: () => mockPrepare.mockRejectedValue(new Error('boom')) },
    { name: 'publishing', arrange: () => mockPublish.mockRejectedValue(new Error('boom')) },
  ])('records a failure and exits 1 when $name fails', async ({ arrange }) => {
    arrange();
    await expect(runDataSync(['ror'])).resolves.toBe(1);
    expect(mockFinish).toHaveBeenCalledWith(context, expect.any(String), 'ror', 'boom');
    expect(logger.error).toHaveBeenCalled();
  });

  it('exits 1 without recording anything when the lock query itself fails', async () => {
    mockAcquire.mockRejectedValue(new Error('Lost connection'));
    await expect(runDataSync(['ror'])).resolves.toBe(1);
    expect(mockPrepare).not.toHaveBeenCalled();
    expect(mockFinish).not.toHaveBeenCalled();
    // Logged as a failure, not as another run holding the lock
    expect(logger.warn).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledWith(expect.objectContaining({ job: 'ror' }), 'Data sync failed');
  });

  it('logs when the failure itself cannot be recorded', async () => {
    mockPrepare.mockRejectedValue(new Error('boom'));
    mockFinish.mockRejectedValue(new Error('Lost connection'));
    await expect(runDataSync(['ror'])).resolves.toBe(1);
    expect(logger.error).toHaveBeenCalledWith(expect.objectContaining({ job: 'ror' }),
      'Could not record the failure; the lock stays RUNNING until it is stale');
  });

  it('exits 1 on bad arguments without touching MySQL', async () => {
    await expect(runDataSync(['bogus'])).resolves.toBe(1);
    expect(mockValidateConnection).not.toHaveBeenCalled();
    // No context yet, so the base logger says why
    expect(baseLogger.error).toHaveBeenCalledWith(expect.anything(), 'Invalid data sync arguments');
  });

  it('prints usage and exits 0 for --help', async () => {
    const info = jest.spyOn(console, 'info').mockImplementation(() => undefined);
    await expect(runDataSync(['--help'])).resolves.toBe(0);
    expect(info.mock.calls.join(' ')).toContain('--dry-run');
  });

  test.each([
    { name: 'a publish', argv: ['ror'] },
    { name: 'a failed publish', argv: ['ror'], arrange: () => mockPublish.mockRejectedValue(new Error('x')) },
  ])('closes MySQL and the OpenSearch client after $name', async ({ argv, arrange }) => {
    arrange?.();
    await runDataSync(argv);
    expect(mockSqlClose).toHaveBeenCalledTimes(1);
    expect(mockClientClose).toHaveBeenCalledTimes(1);
  });
});
