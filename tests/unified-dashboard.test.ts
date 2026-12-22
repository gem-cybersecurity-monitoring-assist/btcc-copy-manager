import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  exampleScorecard,
  journalSummary,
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
