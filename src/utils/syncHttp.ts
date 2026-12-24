import { retry, SYNC_RETRY_ATTEMPTS, syncBackoffMs } from "./retry.js";

// Redirects followed per attempt
const MAX_REDIRECTS = 2;

// An error worth another attempt: throttling, a server error, or a download cut short
export class RetryableSyncError extends Error {}

/**
 * GET a data sync input and read its body with `read`. The request and the read are retried
 * together, so a body that fails halfway is fetched again: network errors, timeouts, 429 and 5xx
 * responses, and RetryableSyncErrors thrown by `read` are retried; other errors are not.
 * Redirects are followed only within the same origin.
 *
 * `timeoutMs` is how long to wait for data: the request is aborted once nothing has arrived for
 * that long. A reader that streams a large body calls `progress()` as each chunk arrives, which
 * restarts the wait; a reader that doesn't (`response.text()`) gets `timeoutMs` for everything.
 */
export async function fetchSyncInput<T>(
  url: URL,
  timeoutMs: number,
  read: (response: Response, progress: () => void) => Promise<T>,
): Promise<T> {
  return retry(
    async () => {
      const controller = new AbortController();
      let timer: NodeJS.Timeout;
      const progress = () => {
        clearTimeout(timer);
        timer = setTimeout(
          () => controller.abort(new DOMException(`No data from ${url.host} for ${timeoutMs} ms`, "TimeoutError")),
          timeoutMs,
        );
      };
      progress();
      try {
        let target = url;
        let redirects = 0;
        for (;;) {
          const response = await fetch(target, {
            signal: controller.signal,
            redirect: "manual",
            headers: { "User-Agent": "DMPTool-DataSync/1.0 (https://dmptool.org)" },
          });
          if (response.ok) return await read(response, progress);
          await response.body?.cancel();
          if (response.status >= 300 && response.status < 400 && response.headers.has("location")) {
            const next = new URL(response.headers.get("location"), target);
            if (next.origin !== url.origin || ++redirects > MAX_REDIRECTS) throw new Error("Invalid sync redirect");
            target = next;
            continue;
          }
          const message = "HTTP " + response.status + " fetching " + target.pathname;
          throw response.status === 429 || response.status >= 500 ? new RetryableSyncError(message) : new Error(message);
        }
      } finally {
        clearTimeout(timer);
        // Frees a body the reader left unread; harmless once it has been read
        controller.abort();
      }
    },
    {
      attempts: SYNC_RETRY_ATTEMPTS,
      delayMs: syncBackoffMs,
      // fetch rejects with a TypeError for network failures (also when the body is cut off), and
      // with the abort reason, a TimeoutError, when nothing arrives in time
      retryIf: (error) => error instanceof RetryableSyncError || error instanceof TypeError || (error as Error)?.name === "TimeoutError",
    },
  );
}
