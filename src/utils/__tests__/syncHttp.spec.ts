import { jest } from "@jest/globals";

// Record the backoff instead of waiting for it
const delays: number[] = [];
jest.unstable_mockModule("node:timers/promises", () => ({
  setTimeout: jest.fn(async (ms: number) => {
    delays.push(ms);
  }),
}));
const { fetchSyncInput, RetryableSyncError } = await import("../syncHttp.js");
beforeEach(() => {
  delays.length = 0;
});
const url = new URL("https://example.org");
const text = (response: Response) => response.text();
afterEach(() => jest.restoreAllMocks());

// A response whose body sends `chunks`, one every `everyMs`, then ends or (by default) stalls. Like
// a real fetch body, it fails when the request is aborted.
function slowResponse(init: RequestInit, chunks: string[], everyMs: number, end = false): Response {
  return new Response(new ReadableStream({
    async start(controller) {
      init.signal.addEventListener("abort", () => controller.error(init.signal.reason));
      for (const chunk of chunks) {
        await new Promise((resolve) => setTimeout(resolve, everyMs));
        if (init.signal.aborted) return;
        controller.enqueue(new TextEncoder().encode(chunk));
      }
      if (end) controller.close();
    },
  }));
}

test("retries throttling but not a bad request", async () => {
  const get = jest
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(new Response("ok"))
    .mockResolvedValue(new Response(null, { status: 400 }));
  expect(await fetchSyncInput(url, 500, text)).toBe("ok");
  await expect(fetchSyncInput(url, 500, text)).rejects.toThrow("400");
  expect(get).toHaveBeenCalledTimes(3);
});

test("caps retries on unavailable server", async () => {
  const get = jest.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(null, { status: 503 }));
  await expect(fetchSyncInput(url, 500, text)).rejects.toThrow("503");
  expect(get).toHaveBeenCalledTimes(6);
  expect(delays).toEqual([1000, 2000, 4000, 8000, 16000]);
});

test("retries a network error", async () => {
  const get = jest
    .spyOn(globalThis, "fetch")
    .mockRejectedValueOnce(new TypeError("fetch failed"))
    .mockResolvedValueOnce(new Response("ok"));
  expect(await fetchSyncInput(url, 500, text)).toBe("ok");
  expect(get).toHaveBeenCalledTimes(2);
});

test("fetches again when reading the body fails, not just the request", async () => {
  const get = jest
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response("first"))
    .mockResolvedValueOnce(new Response("second"));
  const read = jest.fn(async (response: Response) => {
    const body = await response.text();
    if (body === "first") throw new TypeError("terminated");
    return body;
  });
  expect(await fetchSyncInput(url, 500, read)).toBe("second");
  expect(get).toHaveBeenCalledTimes(2);
  expect(read).toHaveBeenCalledTimes(2);
});

test("retries a RetryableSyncError from the reader but not other reader errors", async () => {
  jest.spyOn(globalThis, "fetch").mockImplementation(async () => new Response("x"));
  const shortRead = jest.fn(async () => { throw new RetryableSyncError("cut short"); });
  await expect(fetchSyncInput(url, 500, shortRead)).rejects.toThrow("cut short");
  expect(shortRead).toHaveBeenCalledTimes(6);

  const badData = jest.fn(async () => { throw new Error("checksum mismatch"); });
  await expect(fetchSyncInput(url, 500, badData)).rejects.toThrow("checksum mismatch");
  expect(badData).toHaveBeenCalledTimes(1);
});

test("times out and retries a body that stops arriving", async () => {
  const get = jest.spyOn(globalThis, "fetch")
    .mockImplementationOnce(async (_target, init) => slowResponse(init, ["a"], 5))
    .mockImplementationOnce(async () => new Response("done"));
  expect(await fetchSyncInput(url, 50, text)).toBe("done");
  expect(get).toHaveBeenCalledTimes(2);
});

test("a reader that reports progress keeps a slow download going past the timeout", async () => {
  // 8 chunks 15 ms apart take three times the 40 ms timeout
  const get = jest.spyOn(globalThis, "fetch").mockImplementation(async (_target, init) =>
    slowResponse(init, ["0", "1", "2", "3", "4", "5", "6", "7"], 15, true));
  const read = async (response: Response, progress: () => void) => {
    let body = "";
    for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
      progress();
      body += new TextDecoder().decode(chunk);
    }
    return body;
  };
  expect(await fetchSyncInput(url, 40, read)).toBe("01234567");
  expect(get).toHaveBeenCalledTimes(1);
});

test("follows same-origin redirects, up to two per attempt", async () => {
  const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });
  const get = jest
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(redirect("/one"))
    .mockResolvedValueOnce(redirect("/two"))
    .mockResolvedValueOnce(new Response("moved"));
  expect(await fetchSyncInput(url, 500, text)).toBe("moved");
  expect(get.mock.calls.map((c) => c[0].toString())).toEqual(["https://example.org/", "https://example.org/one", "https://example.org/two"]);

  get.mockReset()
    .mockResolvedValueOnce(redirect("/one"))
    .mockResolvedValueOnce(redirect("/two"))
    .mockResolvedValueOnce(redirect("/three"));
  await expect(fetchSyncInput(url, 500, text)).rejects.toThrow("Invalid sync redirect");
});

test("starts each attempt from the original URL with a fresh redirect count", async () => {
  const get = jest
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: "/moved" } }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: "/moved" } }))
    .mockResolvedValueOnce(new Response("ok"));
  expect(await fetchSyncInput(url, 500, text)).toBe("ok");
  expect(get.mock.calls.map((c) => c[0].toString()))
    .toEqual(["https://example.org/", "https://example.org/moved", "https://example.org/", "https://example.org/moved"]);
});

test("refuses a cross-origin redirect", async () => {
  jest.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: "https://evil.example.com/" } }));
  await expect(fetchSyncInput(url, 500, text)).rejects.toThrow("Invalid sync redirect");
});
