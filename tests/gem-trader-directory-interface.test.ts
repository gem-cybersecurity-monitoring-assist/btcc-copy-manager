import assert from "node:assert/strict";
import test from "node:test";
import {
  buildTraderDirectory,
  evaluateDirectoryEntry,
  GUARDIAN_GATE,
  validateDirectoryEntry,
} from "../src/lib/gem-trader-directory-interface.ts";

// Synthetic validation fixtures only — not real traders, never publishable
// content. They exercise the interface rules in isolation.
const evidence = {
  sourceLabel: "fixture source record",
  sourceUrl: "https://example.invalid/fixture",
  retrievedAt: "2026-12-28",
};
const base = {
  id: "fixture-trader",
  displayName: "Fixture Trader",
  handle: null,
  venue: "FixtureVenue",
  pairs: ["BTCUSDT"],
  metrics: {
    drawdownPct: 5,
    leverageMax: 5,
    followerPnlUsdt: 100,
    profitSharePct: 10,
    historyDays: 400,
  },
  checkedAt: "2026-12-28",
  source: evidence,
  consent: {
    status: "consented",
    consentedAt: "2026-12-28",
    scope: ["profile"],
    evidence,
  },
  photo: null,
  quote: null,
  cohortEvidence: [
    { cohort: "Long Track Record", historyDays: 400, evidence },
  ],
};
const withMetrics = (patch: Record<string, unknown>) => ({
  ...base,
  metrics: { ...base.metrics, ...patch },
  cohortEvidence: [{ cohort: "Multi-Asset", assets: ["BTCUSDT", "ETHUSDT"], evidence }],
});
const verdictOf = (input: unknown) => {
  const result = validateDirectoryEntry(input);
  assert.equal(result.ok, true, result.ok ? "" : result.errors.join("; "));
  return evaluateDirectoryEntry(result.entry!);
};

test("clean, sourced, consented entry passes with the $10 / 20-trade gate", () => {
  const evaluation = verdictOf(base);
  assert.equal(evaluation.verdict, "PASS");
  assert.equal(evaluation.publishable, true);
  assert.equal(GUARDIAN_GATE.testCapUsd, 10);
  assert.equal(GUARDIAN_GATE.scaleAfterClosedTrades, 20);
});

test("unknown metrics display blank and force WATCH, never PASS", () => {
  for (const key of ["drawdownPct", "leverageMax", "followerPnlUsdt", "profitSharePct", "historyDays"]) {
    const evaluation = verdictOf(withMetrics({ [key]: null }));
    assert.equal(evaluation.verdict, "WATCH", key);
    assert.equal(evaluation.display[key as keyof typeof evaluation.display], "", key);
    assert.equal(evaluation.publishable, true, key); // WATCH may list, honestly blank
  }
});

test("hard scorecard limits REJECT and are excluded from the directory", () => {
  const cases: Record<string, unknown>[] = [
    { drawdownPct: 20.01 },
    { leverageMax: 10.01 },
    { followerPnlUsdt: 0 },
    { followerPnlUsdt: -1 },
    { profitSharePct: 30.01 },
  ];
  for (const patch of cases) {
    const evaluation = verdictOf(withMetrics(patch));
    assert.equal(evaluation.verdict, "REJECT", JSON.stringify(patch));
    assert.equal(evaluation.publishable, false);
  }
  // Boundary values are not rejects; short history is WATCH.
  assert.equal(verdictOf(withMetrics({ drawdownPct: 20, leverageMax: 10, profitSharePct: 30 })).verdict, "PASS");
  assert.equal(verdictOf(withMetrics({ historyDays: 89 })).verdict, "WATCH");
  assert.equal(verdictOf(withMetrics({ historyDays: 90 })).verdict, "PASS");
  const directory = buildTraderDirectory([withMetrics({ drawdownPct: 25 })]);
  assert.equal(directory.excluded[0].verdict, "REJECT");
  assert.ok(Object.values(directory.cohorts).every((rows) => rows.length === 0));
});

test("no consent or no source means no listing; photo/quote need their scope", () => {
  assert.equal(validateDirectoryEntry({ ...base, consent: null }).ok, false);
  assert.equal(validateDirectoryEntry({ ...base, source: null }).ok, false);
  assert.equal(
    validateDirectoryEntry({ ...base, source: { ...evidence, sourceUrl: "http://example.invalid" } }).ok,
    false,
  );
  const photo = { url: "https://example.invalid/p.jpg", alt: "fixture", credit: null };
  assert.equal(validateDirectoryEntry({ ...base, photo }).ok, false); // profile scope only
  assert.equal(
    validateDirectoryEntry({
      ...base,
      photo,
      consent: { ...base.consent, scope: ["profile", "photo"] },
    }).ok,
    true,
  );
  const quote = { text: "fixture words", attributedAt: "2026-12-28", evidence };
  assert.equal(validateDirectoryEntry({ ...base, quote }).ok, false);
  assert.equal(
    validateDirectoryEntry({
      ...base,
      quote,
      consent: { ...base.consent, scope: ["profile", "quote"] },
    }).ok,
    true,
  );
});

test("every cohort requires its own evidence, not a bare label", () => {
  assert.equal(validateDirectoryEntry({ ...base, cohortEvidence: [] }).ok, false);
  assert.equal(
    validateDirectoryEntry({ ...base, cohortEvidence: [{ cohort: "Trending", evidence }] }).ok,
    false,
  );
  assert.equal(
    validateDirectoryEntry({
      ...base,
      cohortEvidence: [{ cohort: "Trending", windowDays: 30, previousCopiers: 10, observedCopiers: 10, evidence }],
    }).ok,
    false, // no growth, not trending
  );
  assert.equal(
    validateDirectoryEntry({
      ...base,
      cohortEvidence: [{ cohort: "Trending", windowDays: 30, previousCopiers: 10, observedCopiers: 25, evidence }],
    }).ok,
    true,
  );
  assert.equal(
    validateDirectoryEntry({
      ...base,
      cohortEvidence: [{
        cohort: "Outperformers", windowDays: 90, roiPct: 12,
        benchmarkLabel: "fixture benchmark", benchmarkRoiPct: 20, evidence,
      }],
    }).ok,
    false, // below benchmark
  );
  assert.equal(
    validateDirectoryEntry({
      ...withMetrics({ followerPnlUsdt: null }),
      cohortEvidence: [{
        cohort: "Outperformers", windowDays: 90, roiPct: 30,
        benchmarkLabel: "fixture benchmark", benchmarkRoiPct: 20, evidence,
      }],
    }).ok,
    false, // outperformer claim with unknown follower PnL
  );
  assert.equal(
    validateDirectoryEntry({
      ...base,
      cohortEvidence: [{ cohort: "Long Track Record", historyDays: 364, evidence }],
    }).ok,
    false,
  );
  assert.equal(
    validateDirectoryEntry({
      ...base,
      cohortEvidence: [{ cohort: "Multi-Asset", assets: ["BTCUSDT", "BTCUSDT"], evidence }],
    }).ok,
    false, // duplicates are not multi-asset
  );
});

test("directory groups by evidenced cohort, dedupes, and stays honestly empty", () => {
  const empty = buildTraderDirectory([]);
  assert.deepEqual(Object.keys(empty.cohorts), [
    "Trending", "Outperformers", "Long Track Record", "Multi-Asset",
  ]);
  assert.ok(Object.values(empty.cohorts).every((rows) => rows.length === 0));
  const directory = buildTraderDirectory([base, base, { nope: true }]);
  assert.equal(directory.cohorts["Long Track Record"].length, 1);
  assert.equal(directory.cohorts.Trending.length, 0);
  assert.equal(directory.excluded.length, 2); // duplicate id + malformed
});

test("malformed metrics and a forged verdict cannot sneak through", () => {
  assert.equal(validateDirectoryEntry(withMetrics({ drawdownPct: Number.NaN })).ok, false);
  assert.equal(validateDirectoryEntry(withMetrics({ drawdownPct: "5" })).ok, false);
  assert.equal(validateDirectoryEntry(withMetrics({ drawdownPct: 101 })).ok, false);
  const forged = { ...withMetrics({ drawdownPct: null }), verdict: "PASS" };
  assert.equal(verdictOf(forged).verdict, "WATCH"); // verdict is derived, input ignored
});
