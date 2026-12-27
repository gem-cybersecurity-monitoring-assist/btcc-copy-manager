import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseKalshiMarket, payoutExample, LIVE_PREDICT_URL } from "../lib/live-predict.ts";

test("kalshi parse: active market, target, up/down", () => {
  const m = parseKalshiMarket({ markets: [
    { status: "closed", close_time: "2026-12-27T19:00:00Z" },
    { status: "active", ticker: "KXBTC15M-X", floor_strike: 50164.99,
      last_price_dollars: "0.4500", yes_bid_dollars: "0.44", yes_ask_dollars: "0.46",
      no_ask_dollars: "0.56", open_time: "2026-12-27T19:00:00Z", close_time: "2026-12-27T19:15:00Z" },
  ]});
  assert.equal(m.target, 50164.99); assert.equal(m.up, 45); assert.equal(m.down, 55);
  assert.equal(payoutExample(0.5), 200);
  assert.throws(() => parseKalshiMarket({ markets: [] }));
});

test("live page: websocket ticks, no GIF, preview-only", () => {
  const page = readFileSync("src/app/desk/live/page.tsx", "utf8");
  assert.match(page, /wss:\/\/ws-feed\.exchange\.coinbase\.com/);
  assert.match(page, /api\/desk\/live-predict/);
  assert.match(page, /Preview only — not advice/);
  assert.doesNotMatch(page, /\.gif|requestAnimationFrame/i);
  assert.equal(LIVE_PREDICT_URL, "https://btcc-copy-manager.vercel.app/desk/live");
  const cfg = readFileSync("next.config.ts", "utf8");
  assert.match(cfg, /frame-ancestors https:\/\/web\.telegram\.org/);
  assert.match(cfg, /connect-src 'self' wss:\/\/ws-feed\.exchange\.coinbase\.com/);
});
