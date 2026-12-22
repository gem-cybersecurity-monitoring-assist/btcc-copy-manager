import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  exampleScorecard,
  journalSummary,
  phase2Watchlist,
  phase2WatchlistAsOf,
  preparedLeader,
  scorecardVerdict,
  venueCards,
  type Scorecard,
} from "../lib/unified-dashboard.ts";

test("unified dashboard lists 7 existing venues plus 3 monitoring cards", () => {
  assert.equal(venueCards.length, 10);
  assert.deepEqual(
    venueCards.map((v) => v.id),
    [
      "btcc",
      "bitget",
      "phantom",
      "metamask",
      "base",
      "farcaster",
      "mt5",
      "coinbase-wallet",
      "invo",
      "crypto-signal-bot",
    ],
  );
  const bitget = venueCards.find((v) => v.id === "bitget");
  assert.equal(bitget?.status, "live-read-only");
  const signal = venueCards.find((v) => v.id === "crypto-signal-bot");
  assert.equal(signal?.status, "paper-only");
});

test("prepared BTCC leader is labelled not activated with $10 settings", () => {
  assert.equal(preparedLeader.state, "prepared-not-activated");
  const settings = Object.fromEntries(preparedLeader.settings);
  assert.equal(settings["Per order"], "10 USDT");
  assert.equal(settings["Maximum copy margin"], "10 USDT");
  assert.equal(settings["Copy ongoing positions"], "OFF");
  assert.equal(settings["Auto Update"], "OFF");
});

test("scorecard hard gates reject negative follower PnL and high leverage", () => {
  const base: Scorecard = { ...exampleScorecard, maxDrawdownPct: 10 };
  assert.equal(scorecardVerdict(base).verdict, "pass");
  assert.equal(
    scorecardVerdict({ ...base, followerPnlUsdt: -100 }).verdict,
    "avoid",
  );
  assert.equal(scorecardVerdict({ ...base, leverageMax: 100 }).verdict, "avoid");
  assert.equal(
    scorecardVerdict({ ...base, maxDrawdownPct: 60 }).verdict,
    "avoid",
  );
  // Unknown drawdown can never pass; it stays watch.
  assert.equal(scorecardVerdict(exampleScorecard).verdict, "watch");
});

test("phase 2 watchlist is dated, linked and keeps unknowns blank", () => {
  assert.equal(phase2WatchlistAsOf, "2026-12-22");
  assert.deepEqual(
    phase2Watchlist.map((e) => `${e.venue}:${e.leader}:${e.verdictLabel}`),
    [
      "Bitget:Hedge-Trader:watch",
      "Bitget:OnePercentMan:watch",
      "Bitget:盗野:watch",
      "Hyperliquid:HLP:pass (benchmark)",
      "Hyperliquid:+convexity:watch",
      "OKX:huge77788:watch",
    ],
  );
  for (const entry of phase2Watchlist) assert.match(entry.url, /^https:\/\//);
  const hedge = phase2Watchlist[0];
  assert.equal(hedge.maxDrawdownPct, 1.15);
  assert.equal(hedge.activeDays, 39);
  // Min copy verified in venue 2026-12-22: 200 USDT total, so the $10
  // test rule cannot run on Bitget; other entries stay unverified (null).
  assert.equal(hedge.minCopyUsdt, 200);
  assert.match(hedge.note, /Min copy verified 2026-12-22: 200 USDT/);
  assert.match(hedge.note, /\$10 test not possible on Bitget/);
  for (const entry of phase2Watchlist.slice(1)) {
    assert.equal(entry.minCopyUsdt, null);
  }
  // Region-blocked OKX fields stay unknown, never invented.
  const okx = phase2Watchlist[5];
  assert.equal(okx.maxDrawdownPct, null);
  assert.equal(okx.followerPnlUsdt, null);
  assert.equal(okx.profitSharePct, null);
  assert.equal(scorecardVerdict(okx).verdict, "watch");
  // Short-history Bitget leaders can never pass the 90-day gate.
  assert.equal(scorecardVerdict(hedge).verdict, "watch");
  assert.equal(scorecardVerdict(phase2Watchlist[1]).verdict, "watch");
});

test("journal summary counts toward the 20-trade review gate", () => {
  assert.deepEqual(journalSummary([]), {
    closed: 0,
    remaining: 20,
    netPnlUsdt: 0,
    reviewReady: false,
  });
  const entries = Array.from({ length: 20 }, (_, i) => ({
    id: `${i}`,
    date: "2026-12-22",
    venue: "BTCC",
    leader: "好犬",
    pair: "BTCUSDT",
    netPnlUsdt: 0.5,
    lesson: "",
  }));
  const summary = journalSummary(entries);
  assert.equal(summary.closed, 20);
  assert.equal(summary.netPnlUsdt, 10);
  assert.equal(summary.reviewReady, true);
});

test("unified dashboard UI contains no credential fields or live-trading actions", () => {
  const ui = readFileSync(
    new URL("../src/components/unified-dashboard.tsx", import.meta.url),
    "utf8",
  );
  assert.ok(!/api[_ -]?key|secret|passphrase|password/i.test(ui.replace(/no credentials/gi, "")));
  assert.ok(ui.includes("not activated") || ui.includes("Prepared"));
  assert.ok(ui.includes("Local planning"));
});
