// Live Liquidity Flow Guard readings from OKX public data (no keys).
// Pure normalizers: each takes a raw OKX response body and returns only
// validated numbers, or null. Unknown stays unknown — never guessed
// (Market Economy rule). Binance is geo-blocked from the Desk VM, so
// OKX BTC-USDT-SWAP is the live source. Stablecoin/ETF flow has no free
// public feed here and stays omitted, honestly blank.
import type { LiquidityFlowInput } from "./desk-liquidity-flow-guard.ts";

export type LiquidityFlowReadings = {
  input: LiquidityFlowInput;
  /** Which live fields were actually supplied by the source. */
  supplied: string[];
  source: string;
  retrievedAt: string;
  note: string;
};

function okxData(raw: unknown): unknown[] | null {
  if (!raw || typeof raw !== "object") return null;
  const body = raw as Record<string, unknown>;
  if (body.code !== "0" || !Array.isArray(body.data) || !body.data.length) return null;
  return body.data;
}
function num(v: unknown): number | null {
  const n = typeof v === "string" || typeof v === "number" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

/** 24h price change % from OKX SWAP ticker (last vs open24h). */
export function parseOkxPriceChangePct(raw: unknown): number | null {
  const data = okxData(raw);
  const row = data?.[0] as Record<string, unknown> | undefined;
  const last = num(row?.last), open = num(row?.open24h);
  if (last === null || open === null || open <= 0) return null;
  return ((last - open) / open) * 100;
}

/** Funding rate as % per 8h (OKX returns a decimal fraction). */
export function parseOkxFundingRate8hPct(raw: unknown): number | null {
  const data = okxData(raw);
  const row = data?.[0] as Record<string, unknown> | undefined;
  const rate = num(row?.fundingRate);
  return rate === null ? null : rate * 100;
}

/**
 * Open-interest change % (latest day vs previous day) from OKX rubik
 * open-interest-history rows [ts, oiContracts, oiCcy, oiUsd]. Uses the
 * coin-denominated column so price movement alone does not fake a
 * positioning change.
 */
export function parseOkxOpenInterestChangePct(raw: unknown): number | null {
  const data = okxData(raw);
  if (!data || data.length < 2) return null;
  const latest = Array.isArray(data[0]) ? num(data[0][2]) : null;
  const previous = Array.isArray(data[1]) ? num(data[1][2]) : null;
  if (latest === null || previous === null || previous <= 0) return null;
  return ((latest - previous) / previous) * 100;
}

/**
 * Liquidation USD by side from OKX liquidation-orders (filled, recent
 * window as returned). BTC-USDT-SWAP contract size is 0.01 BTC, so
 * USD = sz * 0.01 * bkPx. posSide is the liquidated position's side.
 */
export const OKX_BTC_SWAP_CONTRACT_BTC = 0.01;
export function parseOkxLiquidationsUsd(
  raw: unknown,
): { liquidationLongUsd: number; liquidationShortUsd: number; orders: number } | null {
  const data = okxData(raw);
  const first = data?.[0] as Record<string, unknown> | undefined;
  const details = Array.isArray(first?.details) ? first.details : null;
  if (!details || !details.length) return null;
  let long = 0, short = 0, orders = 0;
  for (const d of details as Array<Record<string, unknown>>) {
    const sz = num(d?.sz), px = num(d?.bkPx);
    if (sz === null || px === null || sz <= 0 || px <= 0) continue;
    const usd = sz * OKX_BTC_SWAP_CONTRACT_BTC * px;
    if (d.posSide === "long") { long += usd; orders++; }
    else if (d.posSide === "short") { short += usd; orders++; }
  }
  if (!orders || long + short <= 0) return null;
  return { liquidationLongUsd: long, liquidationShortUsd: short, orders };
}

/** Combine validated parts into one readings object for the Guardian. */
export function buildLiquidityFlowReadings(parts: {
  priceChangePct: number | null;
  openInterestChangePct: number | null;
  fundingRate8hPct: number | null;
  liquidations: { liquidationLongUsd: number; liquidationShortUsd: number; orders: number } | null;
}, retrievedAt = new Date()): LiquidityFlowReadings {
  const input: LiquidityFlowInput = {};
  const supplied: string[] = [];
  if (parts.priceChangePct !== null) { input.priceChangePct = parts.priceChangePct; supplied.push("priceChangePct"); }
  if (parts.openInterestChangePct !== null) { input.openInterestChangePct = parts.openInterestChangePct; supplied.push("openInterestChangePct"); }
  if (parts.fundingRate8hPct !== null) { input.fundingRate8hPct = parts.fundingRate8hPct; supplied.push("fundingRate8hPct"); }
  if (parts.liquidations) {
    input.liquidationLongUsd = parts.liquidations.liquidationLongUsd;
    input.liquidationShortUsd = parts.liquidations.liquidationShortUsd;
    supplied.push("liquidationLongUsd", "liquidationShortUsd");
  }
  return {
    input,
    supplied,
    source: "OKX public BTC-USDT-SWAP (ticker, funding-rate, rubik open-interest-history, liquidation-orders)",
    retrievedAt: retrievedAt.toISOString(),
    note: "Live forced-flow readings for the Guardian hard gate. Stablecoin/ETF cash flow has no free public feed here and stays blank — unknown is never guessed. Verdict trade only passes; watch/no-trade blocks. Nothing activates from this reading.",
  };
}
