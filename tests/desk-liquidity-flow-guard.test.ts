import assert from "node:assert/strict";
import test from "node:test";
import { scoreLiquidityFlow } from "../lib/desk-liquidity-flow-guard.ts";
import { GUARDIAN_CHECKLIST, evaluateGuardian } from "../lib/desk-guardian.ts";

// 31 Dec 2026 record used when the guard was built: shorts liquidated
// majority, OI up mildly, funding mild, ETF inflows confirming.
const today = {
  priceChangePct: 1.1,
  openInterestChangePct: 0.7,
  fundingRate8hPct: 0.0038,
  liquidationLongUsd: 49_690_000,
  liquidationShortUsd: 130_230_000,
  stablecoinSupplyChangePct: -0.05,
  etfFlowUsd: 147_800_000,
};

test("liquidity flow guard: today record scores trade", () => {
  const r = scoreLiquidityFlow(today);
  assert.equal(r.verdict, "trade");
  assert.equal(r.score, 68);
  assert.match(r.reasons.join("; "), /shorts being liquidated/);
});

test("liquidity flow guard: crowded longs do not pass", () => {
  const r = scoreLiquidityFlow({
    priceChangePct: 5,
    openInterestChangePct: 8,
    fundingRate8hPct: 0.09,
    liquidationLongUsd: 10,
    liquidationShortUsd: 90,
  });
  assert.notEqual(r.verdict, "trade");
});

test("liquidity flow guard: hostile forced selling is no-trade", () => {
  const r = scoreLiquidityFlow({
    priceChangePct: -4,
    openInterestChangePct: 6,
    fundingRate8hPct: 0.08,
    liquidationLongUsd: 200_000_000,
    liquidationShortUsd: 20_000_000,
    stablecoinSupplyChangePct: -0.4,
    etfFlowUsd: -250_000_000,
  });
  assert.equal(r.verdict, "no-trade");
});

test("liquidity flow guard: unknown data is watch, never guess", () => {
  const r = scoreLiquidityFlow({});
  assert.equal(r.verdict, "watch");
  assert.equal(r.score, null);
});

test("guardian: liquidity-flow checklist item exists", () => {
  assert.ok(GUARDIAN_CHECKLIST.some((i) => i.id === "liquidity-flow"));
});

test("guardian: trade verdict passes when checklist complete", () => {
  const all = Object.fromEntries(GUARDIAN_CHECKLIST.map((i) => [i.id, true]));
  const r = evaluateGuardian(all, today);
  assert.equal(r.ready, true);
  assert.equal(r.liquidityFlow?.verdict, "trade");
  assert.match(r.message, /Liquidity Flow Guard: trade \(score 68\/100\)/);
  assert.match(r.message, /Nothing is activated/);
});

test("guardian: watch/no-trade verdict blocks even if checklist ticked", () => {
  const all = Object.fromEntries(GUARDIAN_CHECKLIST.map((i) => [i.id, true]));
  const unknown = evaluateGuardian(all, {});
  assert.equal(unknown.ready, false);
  assert.deepEqual(unknown.missing, ["Liquidity Flow Guard checked"]);
  assert.match(unknown.message, /BLOCKED/);
  const hostile = evaluateGuardian(all, {
    priceChangePct: -4,
    openInterestChangePct: 6,
    fundingRate8hPct: 0.08,
    liquidationLongUsd: 200_000_000,
    liquidationShortUsd: 20_000_000,
    stablecoinSupplyChangePct: -0.4,
    etfFlowUsd: -250_000_000,
  });
  assert.equal(hostile.ready, false);
  assert.equal(hostile.liquidityFlow?.verdict, "no-trade");
});

test("guardian: no liquidity input keeps manual checklist behaviour", () => {
  const all = Object.fromEntries(GUARDIAN_CHECKLIST.map((i) => [i.id, true]));
  const r = evaluateGuardian(all);
  assert.equal(r.ready, true);
  assert.equal(r.liquidityFlow, null);
  assert.equal(evaluateGuardian({}).ready, false);
});
