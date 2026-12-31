// Liquidity Flow Guard — GEM Crypto Desk.
// Combines forced-flow strategies: liquidation clusters, open-interest
// change, funding crowding, stablecoin + ETF real-cash flow. Output feeds
// Guardian (trade/watch/no-trade) and the Signal Bot. Unknown input =
// watch, never guess (Market Economy rule). This never activates
// anything — Leonard approval and his final tap stay required.
export type LiquidityFlowVerdict = "trade" | "watch" | "no-trade";
export type LiquidityFlowInput = {
  priceChangePct?: number;
  openInterestChangePct?: number;
  fundingRate8hPct?: number;
  liquidationLongUsd?: number;
  liquidationShortUsd?: number;
  stablecoinSupplyChangePct?: number;
  etfFlowUsd?: number;
};
export type LiquidityFlowResult = {
  verdict: LiquidityFlowVerdict;
  score: number | null;
  reasons: string[];
};

export function scoreLiquidityFlow(input: LiquidityFlowInput = {}): LiquidityFlowResult {
  const {
    priceChangePct,
    openInterestChangePct,
    fundingRate8hPct,
    liquidationLongUsd,
    liquidationShortUsd,
    stablecoinSupplyChangePct,
    etfFlowUsd,
  } = input;
  const reasons: string[] = [];
  let score = 50; // 50 neutral; >=65 favourable, <=35 hostile
  const known = [priceChangePct, openInterestChangePct, fundingRate8hPct].filter(
    (v) => typeof v === "number" && Number.isFinite(v),
  ).length;
  if (known < 2) {
    return {
      verdict: "watch",
      score: null,
      reasons: ["insufficient data: unknown layer = watch, never guess"],
    };
  }
  // Forced flow direction: the side liquidated more is forced to trade opposite.
  if (typeof liquidationLongUsd === "number" && typeof liquidationShortUsd === "number") {
    const total = liquidationLongUsd + liquidationShortUsd;
    if (total > 0) {
      const shortShare = liquidationShortUsd / total;
      if (shortShare > 0.65) {
        score += 10;
        reasons.push("shorts being liquidated: forced buying supports upside; do not predict Down into it");
      } else if (shortShare < 0.35) {
        score -= 10;
        reasons.push("longs being liquidated: forced selling; do not predict Up into it");
      } else {
        reasons.push("liquidations balanced");
      }
    }
  }
  // Open interest vs price: crowded vs covering/flush.
  if (typeof priceChangePct === "number" && typeof openInterestChangePct === "number") {
    if (priceChangePct > 0 && openInterestChangePct > 3) {
      score -= 8;
      reasons.push("price up + OI surging: crowded longs, reversal risk");
    } else if (priceChangePct > 0 && openInterestChangePct < 0) {
      score += 4;
      reasons.push("price up + OI falling: short covering, move may fade — smaller size");
    } else if (priceChangePct < 0 && openInterestChangePct > 3) {
      score -= 8;
      reasons.push("price down + OI surging: crowded shorts building, squeeze or cascade risk");
    } else if (priceChangePct < 0 && openInterestChangePct < -3) {
      score += 6;
      reasons.push("price down + OI flushing: forced sellers spent, safer entry zone");
    }
  }
  // Funding crowding.
  if (typeof fundingRate8hPct === "number") {
    if (fundingRate8hPct > 0.05) {
      score -= 10;
      reasons.push("funding hot positive: longs overcrowded");
    } else if (fundingRate8hPct < -0.05) {
      score += 8;
      reasons.push("funding hot negative: shorts overcrowded, squeeze fuel");
    } else if (fundingRate8hPct >= 0 && fundingRate8hPct <= 0.01) {
      score += 3;
      reasons.push("funding mild: not crowded");
    }
  }
  // Real cash flow confirmation.
  if (typeof stablecoinSupplyChangePct === "number") {
    if (stablecoinSupplyChangePct > 0.1) {
      score += 5;
      reasons.push("stablecoin supply growing: real cash entering");
    } else if (stablecoinSupplyChangePct < -0.1) {
      score -= 5;
      reasons.push("stablecoin supply shrinking: cash leaving, bounce is forced-flow only");
    }
  }
  if (typeof etfFlowUsd === "number") {
    if (etfFlowUsd > 100_000_000) {
      score += 5;
      reasons.push("ETF inflows strong: institutional buying confirms");
    } else if (etfFlowUsd < -100_000_000) {
      score -= 5;
      reasons.push("ETF outflows strong: institutional selling");
    }
  }
  score = Math.max(0, Math.min(100, score));
  const verdict: LiquidityFlowVerdict = score >= 65 ? "trade" : score <= 35 ? "no-trade" : "watch";
  return { verdict, score, reasons };
}
