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
  const page = readFileSync("src/components/live-predict.tsx", "utf8");
  assert.match(page, /wss:\/\/ws-feed\.exchange\.coinbase\.com/);
  assert.match(page, /api\/desk\/live-predict/);
  assert.match(page, /Live market data — not advice/);
  assert.doesNotMatch(page, /\.gif|requestAnimationFrame/i);
  assert.equal(LIVE_PREDICT_URL, "https://btcc-copy-manager.vercel.app/desk/live");
  const cfg = readFileSync("next.config.ts", "utf8");
  assert.match(cfg, /frame-ancestors https:\/\/web\.telegram\.org/);
  assert.match(cfg, /connect-src 'self' wss:\/\/ws-feed\.exchange\.coinbase\.com/);
});

test("live page unified multi-pair with prediction panel", () => {
  const page = readFileSync("src/components/live-predict.tsx", "utf8");
  const standalone = readFileSync("src/app/desk/live/page.tsx", "utf8");
  assert.match(standalone, /UnifiedLive/);
  assert.doesNotMatch(page, /"Home", "Trade", "Predict"|More tools|Copy Center|Accounts|Opportunities/);
  assert.match(page, /setAsset\(a\)/); // BTC/SOL selector + cards switch chart
  assert.match(page, /setSide\(/); // Up/Down selectable preview side
  assert.match(page, /No placement here/);
  assert.match(page, /Window closed — next 15-minute market/); // rollover state
  assert.match(page, /Market feed unavailable/); // error state
  assert.match(page, /"DELAYED"/); // stale quote state
  const nav = readFileSync("src/components/workspace-navigation.tsx", "utf8");
  assert.match(nav, /path === "\/desk\/live"\) return null/); // no site chrome
  const api = readFileSync("src/app/api/desk/live-predict/route.ts", "utf8");
  assert.match(api, /historySol/);
});

test("kalshi no-quote window: up/down null, never fake 0/100", () => {
  const m = parseKalshiMarket({ markets: [
    { status: "active", ticker: "KXBTC15M-Y", floor_strike: 50199.94,
      last_price_dollars: "0.0000", yes_bid_dollars: "0.0000", yes_ask_dollars: "0.0000",
      no_ask_dollars: "1.0000", open_time: "2026-12-27T19:30:00Z", close_time: "2026-12-27T19:45:00Z" },
  ]});
  assert.equal(m.up, null); assert.equal(m.down, null);
});

test("live preview embedded across Desk, shared store, compact variant", () => {
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  assert.match(desk, /LivePredict variant="full" embedded/);
  assert.ok((desk.match(/LivePredict variant="compact"/g) || []).length >= 3);
  assert.match(desk, /id="live-showcase"/);
  const comp = readFileSync("src/components/live-predict.tsx", "utf8");
  assert.match(comp, /data-live-predict=/);
  assert.match(comp, /Open full live review/);
  assert.equal((comp.match(/new WebSocket/g) || []).length, 1); // shared store
});
