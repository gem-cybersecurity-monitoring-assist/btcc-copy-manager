import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../src/app/api/desk/live-predict/route.ts";

test("shares public requests and returns spot prices when candle history is unavailable", async (t) => {
  const original = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = async (input) => {
    requests++;
    const url = String(input);
    if (url.includes("candles")) return new Response(null, { status: 503 });
    if (url.includes("/ticker")) return Response.json({ price: url.includes("BTC-USD") ? "49000" : "59.25" });
    return Response.json({ markets: [{
      status: "active", ticker: url.includes("KXBTC") ? "BTC-window" : "SOL-window",
      floor_strike: "50", last_price_dollars: "0.52",
      open_time: "2026-12-28T00:00:00Z", close_time: "2026-12-28T00:15:00Z",
    }] });
  };
  t.after(() => { globalThis.fetch = original; });

  const responses = await Promise.all([GET(), GET(), GET()]);
  assert.equal(requests, 6);
  for (const response of responses) {
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const sample = await response.json();
    assert.equal(sample.btc.price, 49000);
    assert.equal(sample.sol.price, 59.25);
    assert.deepEqual(sample.history, []);
    assert.deepEqual(sample.historySol, []);
  }
});
