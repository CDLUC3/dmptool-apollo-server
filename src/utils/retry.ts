import { setTimeout as delay } from 'node:timers/promises';

export interface RetryOptions {
  // Total attempts, including the first
  attempts: number;
  // Wait before the next attempt, given the attempt that just failed (1-based)
  delayMs: (attempt: number) => number;
  // Whether an error is worth another attempt
  retryIf: (error: unknown) => boolean;
}

/**
 * Call `fn` until it succeeds, it throws an error `retryIf` rejects, or the attempts run out.
 * The last error is rethrown.
 */
export async function retry<T>(fn: (attempt: number) => Promise<T>, opts: RetryOptions): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      if (attempt >= opts.attempts || !opts.retryIf(error)) throw error;
      await delay(opts.delayMs(attempt));
    }
  }
}

// Data sync calls (source APIs and OpenSearch bulk writes) ride out about 30 s of throttling or an
// upstream blip: waits of 1, 2, 4, 8 and 16 s between 6 attempts
export const SYNC_RETRY_ATTEMPTS = 6;
export const syncBackoffMs = (attempt: number): number => 1000 * 2 ** (attempt - 1);
