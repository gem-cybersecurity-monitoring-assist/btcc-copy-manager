import assert from "node:assert/strict";
import test from "node:test";
import { guardian, portfolioSummary, canTransition, scaleEligibility, CONNECTIONS } from "../lib/gem-backend.ts";
import { scoreTrader } from "../lib/desk-scorecard.ts";
import { scorecardVerdict } from "../lib/unified-dashboard.ts";
import { provenance } from "../lib/gem-provenance.ts";
import { validateProfile } from "../lib/gem-profile.ts";
import { parsePaperJournal, summarizePaperJournal, validatePaperJournalEntry } from "../lib/desk-journal-compare-market.ts";

const clean = { drawdownPct: 5, leverage: 2, followerPnl: 100, profitSharePct: 10, historyDays: 200 };
test("Guardian invalid/NaN never PASS", () => {
  assert.equal(guardian(clean).verdict, "PASS");
  for (const bad of [{ drawdownPct: NaN }, { leverage: 0 }, { followerPnl: Infinity }, { profitSharePct: -1 }, { historyDays: NaN }, { drawdownPct: -5 }])
    assert.notEqual(guardian({ ...clean, ...bad }).verdict, "PASS", JSON.stringify(bad));
  assert.equal(guardian({ ...clean, drawdownPct: 25 }).verdict, "REJECT");
});
test("scoreTrader + unified scorecard canonical gates", () => {
  const p = { venue: "BTCC", name: "x", drawdownPct: NaN, leverageMax: 2, followerPnlUsdt: 10, profitSharePct: 10, historyDays: 200, pairs: "", note: "", checkedAt: "" };
  assert.equal(scoreTrader(p).verdict, "WATCH");
  const card = { leader: "x", venue: "BTCC", roi30dPct: 10, winRatePct: 50, maxDrawdownPct: 25, sharpe: null, sortino: null, calmar: null, leverageMax: 2, followerPnlUsdt: 0, activeDays: null, profitSharePct: 99 };
  assert.equal(scorecardVerdict(card as never).verdict, "avoid");
});
test("portfolio unknown is null not zero", () => {
  const empty = portfolioSummary([]);
  assert.equal(empty.totalValue, null);
  const nan = portfolioSummary([{ symbol: "BTC", quantity: 1, avgCost: 10, price: NaN, venue: "BTCC", observedAt: null }]);
  assert.equal(nan.totalValue, null);
});
test("order unknown transitions + scale eligibility + eToro listed", () => {
  assert.equal(canTransition("prepared", "unknown"), true);
  assert.equal(canTransition("partial", "unknown"), true);
  assert.equal(scaleEligibility({ closedTrades: 20, netAfterCosts: 1, reviewApproved: true }).eligible, true);
  assert.equal(scaleEligibility({ closedTrades: 20, netAfterCosts: -1, reviewApproved: true }).eligible, false);
  assert.ok(CONNECTIONS.some((c) => c.venue === "eToro" && !c.withdrawPermission));
});
test("provenance blank source / invalid received = unknown", () => {
  assert.equal(provenance("", new Date().toISOString()).freshness, "unknown");
  assert.equal(provenance("coinbase", new Date().toISOString(), new Date("junk")).freshness, "unknown");
  const stale = provenance("coinbase", new Date(Date.now() - 180_400).toISOString());
  assert.equal(stale.freshness, "stale");
});
test("profile unknown keys + reserved handle rejected", () => {
  assert.equal(validateProfile({ foo: 1 }).ok, false);
  assert.equal(validateProfile({ handle: "Admin" }).ok, false);
});
test("paper journal dedupe + strict dates", () => {
  const e = { id: "t1", date: "2026-12-01", source: "paper", pair: "BTCUSDT", side: "long", status: "closed", grossPnlUsdt: 5, feesUsdt: 1, fundingUsdt: 0, profitShareUsdt: 0 };
  const parsed = parsePaperJournal(JSON.stringify(Array(20).fill(e)));
  assert.equal(parsed.length, 1);
  assert.equal(summarizePaperJournal(parsed).gateMet, false);
  assert.equal(validatePaperJournalEntry({ ...e, date: "2026-02-31" }).ok, false);
  assert.equal(validatePaperJournalEntry({ ...e, date: "2999-01-01" }).ok, false);
});
