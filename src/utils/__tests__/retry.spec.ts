import { retry, SYNC_RETRY_ATTEMPTS, syncBackoffMs } from '../retry.js';

const noDelay = () => 0;

describe('retry', () => {
  it('returns the first successful result', async () => {
    let calls = 0;
    const result = await retry(async (attempt) => {
      calls++;
      if (attempt < 2) throw new Error('transient');
      return 'ok';
    }, { attempts: 3, delayMs: noDelay, retryIf: () => true });

    expect(result).toBe('ok');
    expect(calls).toBe(2);
  });

  it('makes the given number of attempts on retryable errors, then rethrows the last error', async () => {
    const seen: number[] = [];
    await expect(retry(async (attempt) => {
      seen.push(attempt);
      throw new Error(`fail ${attempt}`);
    }, { attempts: 3, delayMs: noDelay, retryIf: () => true })).rejects.toThrow('fail 3');

    expect(seen).toEqual([1, 2, 3]);
  });

  it('throws a non-retryable error at once', async () => {
    let calls = 0;
    await expect(retry(async () => {
      calls++;
      throw new Error('fatal');
    }, { attempts: 3, delayMs: noDelay, retryIf: (e) => (e as Error).message !== 'fatal' })).rejects.toThrow('fatal');

    expect(calls).toBe(1);
  });

  it('waits delayMs(attempt) between attempts', async () => {
    const delays: number[] = [];
    await expect(retry(async () => { throw new Error('x'); }, {
      attempts: 3,
      delayMs: (attempt) => { delays.push(attempt); return 0; },
      retryIf: () => true,
    })).rejects.toThrow('x');

    expect(delays).toEqual([1, 2]);
  });
});

describe('syncBackoffMs', () => {
  it('doubles from 1 s between 6 attempts', () => {
    expect(SYNC_RETRY_ATTEMPTS).toBe(6);
    expect([1, 2, 3, 4, 5].map(syncBackoffMs)).toEqual([1000, 2000, 4000, 8000, 16000]);
  });
});
