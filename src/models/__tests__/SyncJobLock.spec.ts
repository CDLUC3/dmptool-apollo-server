import { jest } from '@jest/globals';
import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const { MySqlModel } = await import('../MySqlModel.js');
const { acquireSyncJobLock, finishSyncJob } = await import('../SyncJobLock.js');
const { buildContext } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');

const context = buildContext(logger);

describe('acquireSyncJobLock', () => {
  afterEach(() => jest.restoreAllMocks());

  it('ensures the row exists, then takes the lock with one conditional UPDATE', async () => {
    const query = jest.spyOn(MySqlModel, 'queryOrThrow')
      .mockResolvedValueOnce([{ affectedRows: 0 }])
      .mockResolvedValueOnce([{ affectedRows: 1 }]);

    await expect(acquireSyncJobLock(context, 'ref', 'ror')).resolves.toBe(true);

    expect(query).toHaveBeenNthCalledWith(1, context,
      "INSERT IGNORE INTO syncJobStatus (jobName, status) VALUES (?, 'IDLE')", ['ror'], 'ref');
    expect(query).toHaveBeenNthCalledWith(2, context,
      "UPDATE syncJobStatus SET status='RUNNING', lockedAt=NOW(), lastRunAt=NOW(), modified=NOW() " +
      "WHERE jobName=? AND (status <> 'RUNNING' OR lockedAt < NOW() - INTERVAL ? HOUR)",
      ['ror', '24'], 'ref');
  });

  test.each([
    ['a fresh RUNNING lock', 0, false],
    ['a stale RUNNING lock (over 24 hours old)', 1, true],
  ])('with %s it returns %s', async (_case, affectedRows, expected) => {
    jest.spyOn(MySqlModel, 'queryOrThrow')
      .mockResolvedValueOnce([{ affectedRows: 0 }])
      .mockResolvedValueOnce([{ affectedRows }]);

    await expect(acquireSyncJobLock(context, 'ref', 're3data')).resolves.toBe(expected);
  });

  it('passes a custom stale period in hours', async () => {
    const query = jest.spyOn(MySqlModel, 'queryOrThrow').mockResolvedValue([{ affectedRows: 1 }]);
    await acquireSyncJobLock(context, 'ref', 'ror', 6);
    expect(query.mock.calls[1][2]).toEqual(['ror', '6']);
  });

  test.each([
    ['the INSERT', 0],
    ['the conditional UPDATE', 1],
  ])('throws, rather than reporting a held lock, when %s fails', async (_case, failingCall) => {
    const query = jest.spyOn(MySqlModel, 'queryOrThrow');
    if (failingCall === 1) query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    query.mockRejectedValueOnce(new Error('Lost connection'));

    await expect(acquireSyncJobLock(context, 'ref', 'ror')).rejects.toThrow('Lost connection');
  });
});

describe('finishSyncJob', () => {
  afterEach(() => jest.restoreAllMocks());

  it('marks success and resets the failure count', async () => {
    const query = jest.spyOn(MySqlModel, 'queryOrThrow').mockResolvedValue([{ affectedRows: 1 }]);
    await finishSyncJob(context, 'ref', 'ror');
    expect(query).toHaveBeenCalledWith(context,
      "UPDATE syncJobStatus SET status='COMPLETED', lastSuccessAt=NOW(), failureCount=0, errorMessage=NULL, modified=NOW() WHERE jobName=?",
      ['ror'], 'ref');
  });

  it('marks failure, increments the failure count and stores the message', async () => {
    const query = jest.spyOn(MySqlModel, 'queryOrThrow').mockResolvedValue([{ affectedRows: 1 }]);
    await finishSyncJob(context, 'ref', 'ror', 'boom');
    expect(query).toHaveBeenCalledWith(context,
      "UPDATE syncJobStatus SET status='FAILED', failureCount=failureCount+1, errorMessage=?, modified=NOW() WHERE jobName=?",
      ['boom', 'ror'], 'ref');
  });

  test.each([
    ['success', undefined],
    ['failure', 'boom'],
  ])('throws when the %s updates no row', async (outcome, error) => {
    jest.spyOn(MySqlModel, 'queryOrThrow').mockResolvedValue([{ affectedRows: 0 }]);
    await expect(finishSyncJob(context, 'ref', 'ror', error))
      .rejects.toThrow(`Could not record the ${outcome} of sync job "ror"`);
  });

  it('passes on a SQL error', async () => {
    jest.spyOn(MySqlModel, 'queryOrThrow').mockRejectedValue(new Error('Lost connection'));
    await expect(finishSyncJob(context, 'ref', 'ror')).rejects.toThrow('Lost connection');
  });
});
