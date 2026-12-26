import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compareTraders, marketEconomyTable, paperNetUsdt, parsePaperJournal, summarizePaperJournal, validatePaperJournalEntry, type PaperJournalEntry } from "../lib/desk-journal-compare-market.ts";
import { seedTraders } from "../lib/desk-scorecard.ts";
import { searchDeskSections } from "../lib/desk-discovery.ts";

const entry = (over: Partial<PaperJournalEntry> = {}): PaperJournalEntry => ({
  id: "paper-1", date: "2026-12-26", source: "Donchian paper-forward", pair: "BTCUSDT",
  side: "long", status: "closed", grossPnlUsdt: 1, feesUsdt: 0.1, fundingUsdt: -0.05, profitShareUsdt: 0.1, ...over,
});

test("paper journal validation is paper-only, cost-separated, secret-rejecting", () => {
  const ok = validatePaperJournalEntry({ ...entry() });
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(paperNetUsdt(ok.entry), 0.75);
  assert.equal(validatePaperJournalEntry({ ...entry(), feesUsdt: -1 }).ok, false);
  assert.equal(validatePaperJournalEntry({ ...entry(), grossPnlUsdt: "" }).ok, false);
  assert.equal(validatePaperJournalEntry({ ...entry(), source: "my seed phrase" }).ok, false);
  assert.equal(validatePaperJournalEntry({ ...entry(), date: "26/12/2026" }).ok, false);
  assert.equal(parsePaperJournal("not json").length, 0);
  assert.equal(parsePaperJournal(JSON.stringify([entry(), { bogus: true }])).length, 1);
});

test("20-trade gate needs 20 closed AND net positive after all costs", () => {
  const few = summarizePaperJournal([entry(), entry({ id: "paper-2", status: "open" })]);
  assert.equal(few.closed, 1); assert.equal(few.open, 1); assert.equal(few.remaining, 19);
  assert.equal(few.gateMet, false); assert.match(few.message, /Testing — not proven/);
  assert.match(few.label, /not earnings/);
  const twenty = Array.from({ length: 20 }, (_, i) => entry({ id: `paper-${i}` }));
  const met = summarizePaperJournal(twenty);
  assert.equal(met.pct, 100); assert.equal(met.netClosedUsdt, 15); assert.equal(met.gateMet, true);
  assert.match(met.message, /Leonard review/);
  const losing = summarizePaperJournal(twenty.map((e) => ({ ...e, grossPnlUsdt: 0.1 })));
  assert.equal(losing.closed, 20); assert.equal(losing.gateMet, false);
});

test("compare two traders: unknown means no winner, verdicts honest", () => {
  const c = compareTraders(seedTraders[0], seedTraders[1]); // 好犬 unknowns vs Hedge-Trader
  assert.equal(c.rows.length, 5);
  assert.ok(c.rows.some((r) => r.better === "unknown"));
  assert.match(c.summary, /No winner declared/);
  assert.match(c.verdictA, /WATCH/); assert.match(c.verdictB, /WATCH/);
  const known = compareTraders(
    { venue: "X", name: "A", drawdownPct: 5, leverageMax: 3, followerPnlUsdt: 100, profitSharePct: 10, historyDays: 200, pairs: "BTC", note: "", checkedAt: "" },
    { venue: "X", name: "B", drawdownPct: 15, leverageMax: 8, followerPnlUsdt: 50, profitSharePct: 20, historyDays: 100, pairs: "BTC", note: "", checkedAt: "" },
  );
  assert.ok(known.rows.every((r) => r.better === "a"));
  assert.match(known.summary, /Leonard approval/);
});

test("market economy table: published only, chart placeholder never invented", () => {
  const empty = marketEconomyTable(null);
  assert.equal(empty.rows.length, 5);
  assert.ok(empty.rows.every((r) => r.status === "not-published" && /not guessed/.test(r.value)));
  assert.deepEqual(empty.chart.series, []);
  assert.match(empty.chart.message, /invented numbers/);
  const pub = marketEconomyTable({ note_date: "2026-12-26", country: "Nigeria", decision: "watch", economy: "Rates steady", liquidity: "Thin", liquidation_risk: "Elevated", chart_insight: "Range" });
  assert.ok(pub.rows.every((r) => r.status === "published"));
  assert.equal(pub.rows[4].value, "WATCH");
  assert.deepEqual(pub.chart.series, []);
});

test("desk page wires journal form, compare and market table + discovery", () => {
  const desk = readFileSync(new URL("../src/components/gem-crypto-desk.tsx", import.meta.url), "utf8");
  for (const marker of ["paper-journal", "scorecard-compare", "market-economy-table", "Paper journal entry — test money only", "Scorecard compare — two traders", "honest data table + chart placeholder", "20-trade gate", "no winner"])
    assert.ok(desk.includes(marker), marker);
  for (const q of ["paper journal", "compare", "chart placeholder"])
    assert.ok(searchDeskSections(q).length > 0, q);
});
