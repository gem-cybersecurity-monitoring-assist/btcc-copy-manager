import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { isChunkMismatch } from "../src/lib/app-recovery.ts";
import { ENGINE_BUDGET, readLocalEngine } from "../src/lib/local-engine.ts";
import { runLocalRiskReview } from "../src/lib/browser-automation.ts";
import { defaultEngineState } from "../lib/engine/state.ts";
import { simulatedStrategies } from "../lib/engine/sample-data.ts";
import { STORAGE_KEYS } from "../lib/workspace.ts";

test("recovery distinguishes chunk failures from ordinary render errors", () => {
  assert.equal(isChunkMismatch(new Error("Failed to load chunk /_next/static/chunks/example.js")), true);
  assert.equal(isChunkMismatch(new Error("React tree failed to render")), false);
});

test("engine loader distinguishes corrupted, oversized, unavailable and valid records", () => {
  for (const [raw, status] of [
    ["{", "invalid"],
    ['{"version":999}', "invalid"],
    ["x".repeat(ENGINE_BUDGET + 1), "too_large"],
    ["é".repeat(ENGINE_BUDGET / 2 + 1), "too_large"],
    [JSON.stringify(defaultEngineState()), "ready"],
  ]) assert.equal(readLocalEngine({ getItem: () => raw }).status, status);
  assert.equal(readLocalEngine({ getItem: () => { throw Error("blocked"); } }).status, "unavailable");
});

test("review honors active legacy leases, takes over expired leases and never overwrites a competing writer", () => {
  const now = new Date("2026-12-28T00:00:00Z");
  const lock = "gem-copy-center-monitor-lock-v1";
  const raw = JSON.stringify({ ...defaultEngineState(), strategies: [simulatedStrategies(now, 45)[0]] });
  const records = new Map([[STORAGE_KEYS.engine, raw], [lock, String(now.getTime())]]);
  let takeOver = false;
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => records.set(key, key === lock && takeOver ? "other-tab" : value),
    removeItem: (key: string) => records.delete(key),
  } });
  try {
    assert.equal(runLocalRiskReview(true, now).status, "locked");
    records.set(lock, String(now.getTime() - 16_000));
    takeOver = true;
    assert.equal(runLocalRiskReview(true, now).status, "locked");
    assert.equal(records.get(lock), "other-tab");
    assert.equal(records.get(STORAGE_KEYS.engine), raw);
    takeOver = false;
    assert.equal(runLocalRiskReview(true, now).status, "completed");
    assert.equal(records.has(lock), false);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("an offline Desk uses a script-free response; Flight and build assets never use the old cache", async () => {
  let handle: (event: { request: Request; respondWith: (result: Promise<Response>) => void }) => void;
  vm.runInNewContext(readFileSync(new URL("../public/sw.js", import.meta.url), "utf8"), {
    URL, Response,
    self: { location: { origin: "https://desk.test" }, addEventListener: (name: string, fn: typeof handle) => { if (name === "fetch") handle = fn; } },
    caches: new Proxy({}, { get() { throw Error("Cache access from fetch"); } }),
    fetch: async (_request: unknown, init?: RequestInit) => {
      assert.equal(init?.cache, "no-store");
      throw Error("network offline");
    },
  });
  function request(path: string, navigation = false, headers = new Headers()) {
    let result: Promise<Response> | undefined;
    const request = { url: "https://desk.test" + path, method: "GET", mode: navigation ? "navigate" : "cors", headers } as Request;
    handle!({ request, respondWith: (value) => { result = value; } });
    return result;
  }
  assert.equal(request("/_next/static/chunks/app.js"), undefined);
  await assert.rejects(request("/desk?_rsc=test", false, new Headers({ RSC: "1" }))!, /offline/);
  await assert.rejects(request("/copy-center", true)!, /offline/);
  const offline = await request("/desk", true);
  assert.equal(offline?.status, 503);
  const html = await offline!.text();
  assert.match(html, /No exchange action was taken/);
  assert.doesNotMatch(html, /<script|_next\/static/);
});

test("the market route retains the other venue data when a Coinbase ticker times out", async (t) => {
  const { GET } = await import("../src/app/api/desk/live-predict/route.ts");
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes("candles")) return Response.json([]);
    if (url.includes("/BTC-USD/ticker")) throw new DOMException("Timed out", "TimeoutError");
    if (url.includes("/SOL-USD/ticker")) return Response.json({ price: "60" });
    return Response.json({ markets: [{
      status: "active", ticker: "window", floor_strike: "50", last_price_dollars: "0.52",
      open_time: "2026-12-28T00:00:00Z", close_time: "2026-12-28T00:15:00Z",
    }] });
  };
  const response = await GET();
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.btc.target, 50);
  assert.equal(data.btc.price, null);
  assert.equal(data.sol.price, 60);
});
