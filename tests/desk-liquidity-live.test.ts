import assert from "node:assert/strict";
import test from "node:test";
import {
  buildLiquidityFlowReadings,
  parseOkxFundingRate8hPct,
  parseOkxLiquidationsUsd,
  parseOkxOpenInterestChangePct,
  parseOkxPriceChangePct,
} from "../lib/desk-liquidity-live.ts";
import { scoreLiquidityFlow } from "../lib/desk-liquidity-flow-guard.ts";

// Fixtures mirror the live OKX response shapes verified 2026-12-31.
const ticker = { code: "0", msg: "", data: [{ instId: "BTC-USDT-SWAP", last: "50829.2", open24h: "47956.7", ts: "1798684667864" }] };
const funding = { code: "0", msg: "", data: [{ instId: "BTC-USDT-SWAP", fundingRate: "0.0000920202535815", ts: "1798684630815" }] };
const oiHistory = { code: "0", msg: "", data: [
  ["1798646400000", "3374310.54", "33743.1054", "1716464531.35"],
  ["1798560000000", "3320502.86", "33205.0286", "1622892452.32"],
] };
const liquidations = { code: "0", msg: "", data: [{ instId: "BTC-USDT-SWAP", details: [
  { posSide: "short", side: "buy", sz: "100", bkPx: "51000", time: 1798684209387 },
  { posSide: "long", side: "sell", sz: "50", bkPx: "51000", time: 1798684209137 },
  { posSide: "short", side: "buy", sz: "bad", bkPx: "51000", time: 1798684209136 },
] }] };

test("price change % from ticker last vs open24h", () => {
  const v = parseOkxPriceChangePct(ticker);
  assert.ok(v !== null && Math.abs(v - 5.989) < 0.01, String(v));
  assert.equal(parseOkxPriceChangePct({ code: "50014", data: [] }), null);
  assert.equal(parseOkxPriceChangePct(null), null);
});

test("funding decimal fraction becomes % per 8h", () => {
  const v = parseOkxFundingRate8hPct(funding);
  assert.ok(v !== null && Math.abs(v - 0.009202) < 0.00001, String(v));
  assert.equal(parseOkxFundingRate8hPct({ code: "0", data: [{}] }), null);
});

test("open-interest change uses coin column, latest vs previous day", () => {
  const v = parseOkxOpenInterestChangePct(oiHistory);
  assert.ok(v !== null && Math.abs(v - 1.6206) < 0.01, String(v));
  assert.equal(parseOkxOpenInterestChangePct({ code: "0", data: [["1", "2", "3", "4"]] }), null);
});

test("liquidations sum USD by liquidated side, bad rows skipped", () => {
  const v = parseOkxLiquidationsUsd(liquidations);
  assert.deepEqual(v, { liquidationLongUsd: 25500, liquidationShortUsd: 51000, orders: 2 });
  assert.equal(parseOkxLiquidationsUsd({ code: "0", data: [{ details: [] }] }), null);
});

test("readings combine only supplied fields; unknowns stay blank", () => {
  const r = buildLiquidityFlowReadings({
    priceChangePct: parseOkxPriceChangePct(ticker),
    openInterestChangePct: parseOkxOpenInterestChangePct(oiHistory),
    fundingRate8hPct: parseOkxFundingRate8hPct(funding),
    liquidations: parseOkxLiquidationsUsd(liquidations),
  }, new Date("2026-12-31T02:37:36Z"));
  assert.deepEqual(r.supplied, ["priceChangePct", "openInterestChangePct", "fundingRate8hPct", "liquidationLongUsd", "liquidationShortUsd"]);
  assert.equal(r.input.stablecoinSupplyChangePct, undefined);
  assert.equal(r.input.etfFlowUsd, undefined);
  assert.equal(r.retrievedAt, "2026-12-31T02:37:36.000Z");
  // Shorts liquidated 2:1 + mild funding scores favourable, never guessed.
  const scored = scoreLiquidityFlow(r.input);
  assert.ok(scored.score !== null && scored.score >= 60, JSON.stringify(scored));
});

test("all-null readings score watch with null score (hard gate blocks)", () => {
  const r = buildLiquidityFlowReadings({
    priceChangePct: null, openInterestChangePct: null, fundingRate8hPct: null, liquidations: null,
  });
  assert.deepEqual(r.input, {});
  assert.deepEqual(scoreLiquidityFlow(r.input).verdict, "watch");
  assert.equal(scoreLiquidityFlow(r.input).score, null);
});
