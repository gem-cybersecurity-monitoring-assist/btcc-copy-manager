import assert from "node:assert/strict";
import test from "node:test";
import {
  GEM_PORTFOLIO_SAFETY,
  assessFreshness,
  blankMainPortfolio,
  isBitgetReadOnlyAuthorization,
  isMainPortfolioSnapshot,
  isPaperJournalSnapshot,
  surfaceForAccountMode,
  validateMainPortfolioSnapshot,
  validatePaperJournalSnapshot,
} from "../src/lib/gem-authorized-portfolio-interface.ts";

const NOW = new Date("2026-12-28T10:00:00.000Z");

function authorized(overrides: Record<string, unknown> = {}) {
  return {
    mode: "main",
    surface: "authorized-portfolio",
    authorization: "authorized-read-only",
    displayVerdict: "SHOW_AUTHORIZED",
    provenance: {
      venue: "bitget",
      sourceKind: "venue-api-read-only",
      sourceLabel: "Bitget read-only API",
      live: true,
      checkedAt: "2026-12-28T09:55:00.000Z",
    },
    balances: [{ asset: "USDT", total: 10.32, available: 10.32, locked: 0, usdValue: 10.32 }],
    positions: [
      { symbol: "BTCUSDT", side: "LONG", size: 0.001, entryPrice: 90000, markPrice: null, leverage: 2, unrealizedPnlUsdt: null },
    ],
    safety: { ...GEM_PORTFOLIO_SAFETY },
    ...overrides,
  };
}

function paper(overrides: Record<string, unknown> = {}) {
  return {
    mode: "demo",
    surface: "paper-journal",
    simulated: true,
    isEarnings: false,
    entries: [
      {
        id: "paper-1",
        symbol: "BTCUSDT",
        side: "LONG",
        openedAt: "2026-12-27T09:00:00.000Z",
        closedAt: "2026-12-27T15:00:00.000Z",
        simulatedPnlUsdt: 3.73,
        simulatedFeesUsdt: 0.01,
      },
    ],
    safety: { ...GEM_PORTFOLIO_SAFETY },
    ...overrides,
  };
}

test("top Accounts switch routes Main to authorized portfolio, Demo to Paper Journal", () => {
  assert.equal(surfaceForAccountMode("main"), "authorized-portfolio");
  assert.equal(surfaceForAccountMode("demo"), "paper-journal");
});

test("unauthenticated and other non-authorized states are blank + WATCH, never zero-filled", () => {
  for (const state of [
    "unauthenticated",
    "authenticated-no-evidence",
    "authorization-expired",
    "authorization-revoked",
    "unavailable",
  ] as const) {
    const snapshot = blankMainPortfolio(state);
    assert.equal(snapshot.displayVerdict, "WATCH");
    assert.deepEqual(snapshot.balances, []);
    assert.deepEqual(snapshot.positions, []);
    assert.equal(snapshot.provenance, null);
    const result = validateMainPortfolioSnapshot(snapshot, { now: NOW });
    assert.equal(result.ok, true, state);
    if (result.ok) assert.equal(result.freshness, "unknown");
  }
  // Smuggled data into an unauthenticated snapshot fails closed.
  const smuggled = { ...blankMainPortfolio("unauthenticated"), balances: [{ asset: "USDT", total: 0, available: 0, locked: 0, usdValue: 0 }] };
  assert.equal(validateMainPortfolioSnapshot(smuggled, { now: NOW }).ok, false);
});

test("fresh authorized read-only snapshot validates with provenance and freshness", () => {
  const result = validateMainPortfolioSnapshot(authorized(), { now: NOW });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.freshness, "fresh");
    assert.equal(result.ageMs, 5 * 60_000);
  }
  assert.equal(isMainPortfolioSnapshot(authorized(), { now: NOW }), true);
  // Empty authorized evidence is valid and is not zero money.
  assert.equal(validateMainPortfolioSnapshot(authorized({ balances: [], positions: [] }), { now: NOW }).ok, true);
});

test("stale authorized data must be labelled WATCH; freshness is derived from checkedAt", () => {
  const staleProvenance = {
    venue: "btcc",
    sourceKind: "owner-imported",
    sourceLabel: "BTCC CSV export (owner-imported, not live)",
    live: false,
    checkedAt: "2026-12-28T08:00:00.000Z",
  };
  assert.deepEqual(assessFreshness(staleProvenance.checkedAt, NOW), {
    freshness: "stale",
    ageMs: 2 * 60 * 60_000,
    stale: true,
  });
  assert.equal(
    validateMainPortfolioSnapshot(authorized({ provenance: staleProvenance }), { now: NOW }).ok,
    false,
    "stale data claiming SHOW_AUTHORIZED is rejected",
  );
  const labelled = validateMainPortfolioSnapshot(
    authorized({ provenance: staleProvenance, displayVerdict: "WATCH" }),
    { now: NOW },
  );
  assert.equal(labelled.ok, true);
  if (labelled.ok) assert.equal(labelled.freshness, "stale");
  assert.deepEqual(assessFreshness(null, NOW), { freshness: "unknown", ageMs: null, stale: false });
});

test("provenance is mandatory and owner-imported data cannot claim to be live", () => {
  assert.equal(validateMainPortfolioSnapshot(authorized({ provenance: null }), { now: NOW }).ok, false);
  const fakeLive = authorized({
    provenance: { venue: "btcc", sourceKind: "owner-imported", sourceLabel: "BTCC CSV", live: true, checkedAt: "2026-12-28T09:55:00.000Z" },
  });
  assert.equal(validateMainPortfolioSnapshot(fakeLive, { now: NOW }).ok, false);
  const paperSource = authorized({
    provenance: { venue: "bitget", sourceKind: "paper-simulated", sourceLabel: "Paper", live: false, checkedAt: "2026-12-28T09:55:00.000Z" },
  });
  assert.equal(validateMainPortfolioSnapshot(paperSource, { now: NOW }).ok, false);
  const future = authorized({
    provenance: { venue: "bitget", sourceKind: "venue-api-read-only", sourceLabel: "Bitget", live: true, checkedAt: "2026-12-28T12:00:00.000Z" },
  });
  assert.equal(validateMainPortfolioSnapshot(future, { now: NOW }).ok, false);
});

test("no custody, no trade, no secrets: safety invariants and secret-shaped keys are rejected", () => {
  for (const safety of [
    { ...GEM_PORTFOLIO_SAFETY, custody: true },
    { ...GEM_PORTFOLIO_SAFETY, canTrade: true },
    { ...GEM_PORTFOLIO_SAFETY, canWithdraw: true },
    { ...GEM_PORTFOLIO_SAFETY, canTransfer: true },
    { ...GEM_PORTFOLIO_SAFETY, readOnly: false },
    { ...GEM_PORTFOLIO_SAFETY, secretsIncluded: true },
  ]) {
    assert.equal(validateMainPortfolioSnapshot(authorized({ safety }), { now: NOW }).ok, false);
  }
  const withSecret = authorized({ balances: [{ asset: "USDT", total: 1, available: 1, locked: 0, usdValue: 1, apiKey: "nope" }] });
  const result = validateMainPortfolioSnapshot(withSecret, { now: NOW });
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(" "), /secret-shaped/);
  const nested = authorized({ provenance: { ...authorized().provenance, passphrase: "nope" } });
  assert.equal(validateMainPortfolioSnapshot(nested, { now: NOW }).ok, false);
});

test("malformed amounts fail closed; unknown amounts stay null, not zero", () => {
  const bad = [
    authorized({ balances: [{ asset: "usdt", total: 1, available: null, locked: null, usdValue: null }] }),
    authorized({ balances: [{ asset: "USDT", total: -1, available: null, locked: null, usdValue: null }] }),
    authorized({ balances: [{ asset: "USDT", total: Number.NaN, available: null, locked: null, usdValue: null }] }),
    authorized({ balances: [{ asset: "USDT", total: 5, available: 4, locked: 4, usdValue: null }] }),
    authorized({ positions: [{ symbol: "BTCUSDT", side: "FLAT", size: 1, entryPrice: null, markPrice: null, leverage: null, unrealizedPnlUsdt: null }] }),
    authorized({ positions: [{ symbol: "BTCUSDT", side: "LONG", size: 1, entryPrice: 0, markPrice: null, leverage: null, unrealizedPnlUsdt: null }] }),
  ];
  for (const snapshot of bad) assert.equal(validateMainPortfolioSnapshot(snapshot, { now: NOW }).ok, false);
  const unknownAmounts = authorized({
    balances: [{ asset: "USDT", total: 5, available: null, locked: null, usdValue: null }],
  });
  assert.equal(validateMainPortfolioSnapshot(unknownAmounts, { now: NOW }).ok, true);
});

test("paper journal is simulated, separate, and never validates as main (or vice versa)", () => {
  assert.equal(validatePaperJournalSnapshot(paper(), { now: NOW }).ok, true);
  assert.equal(isPaperJournalSnapshot(paper(), { now: NOW }), true);
  assert.equal(validateMainPortfolioSnapshot(paper(), { now: NOW }).ok, false);
  assert.equal(validatePaperJournalSnapshot(authorized(), { now: NOW }).ok, false);
  assert.equal(validatePaperJournalSnapshot(paper({ isEarnings: true }), { now: NOW }).ok, false);
  assert.equal(validatePaperJournalSnapshot(paper({ simulated: false }), { now: NOW }).ok, false);
  assert.equal(validatePaperJournalSnapshot(paper({ balances: [] }), { now: NOW }).ok, false);
  const backwards = paper({
    entries: [{ id: "x", symbol: "BTCUSDT", side: "SHORT", openedAt: "2026-12-27T15:00:00.000Z", closedAt: "2026-12-27T09:00:00.000Z", simulatedPnlUsdt: null, simulatedFeesUsdt: null }],
  });
  assert.equal(validatePaperJournalSnapshot(backwards, { now: NOW }).ok, false);
});

test("Bitget authorization reuses the least-privilege read-only rule", () => {
  assert.equal(isBitgetReadOnlyAuthorization(["uta_mgt"], "readonly"), true);
  assert.equal(isBitgetReadOnlyAuthorization(["uta_mgt"], "read-only"), true);
  assert.equal(isBitgetReadOnlyAuthorization(["uta_mgt", "uta_trade"], "readonly"), false);
  assert.equal(isBitgetReadOnlyAuthorization(["uta_mgt", "withdraw"], "readonly"), false);
  assert.equal(isBitgetReadOnlyAuthorization(["uta_mgt"], "read-and-write"), false);
  assert.equal(isBitgetReadOnlyAuthorization(undefined, undefined), false);
});

test("garbage input fails closed with errors, not exceptions", () => {
  for (const input of [null, undefined, 42, "main", [], { mode: "main" }]) {
    const result = validateMainPortfolioSnapshot(input, { now: NOW });
    assert.equal(result.ok, false);
    if (!result.ok) assert.ok(result.errors.length > 0);
    assert.equal(validatePaperJournalSnapshot(input, { now: NOW }).ok, false);
  }
});
