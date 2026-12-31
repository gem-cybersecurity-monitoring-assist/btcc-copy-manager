import { NextResponse } from "next/server";
import { normalizeOrderBook } from "@/lib/liquidity";
import {
  buildLiquidityFlowReadings,
  parseOkxFundingRate8hPct,
  parseOkxLiquidationsUsd,
  parseOkxOpenInterestChangePct,
  parseOkxPriceChangePct,
} from "../../../../../../lib/desk-liquidity-live.ts";

export const dynamic = "force-dynamic";

// OKX public forced-flow readings for the Liquidity Flow Guard hard gate
// (no keys). Binance is geo-blocked from this VM. Each feed fails closed:
// a missing/invalid response leaves that field blank, never guessed.
const FLOW_TARGETS = {
  ticker: "https://www.okx.com/api/v5/market/ticker?instId=BTC-USDT-SWAP",
  funding: "https://www.okx.com/api/v5/public/funding-rate?instId=BTC-USDT-SWAP",
  openInterest: "https://www.okx.com/api/v5/rubik/stat/contracts/open-interest-history?instId=BTC-USDT-SWAP&period=1D",
  liquidations: "https://www.okx.com/api/v5/public/liquidation-orders?instType=SWAP&state=filled&uly=BTC-USDT&limit=100",
} as const;

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 30 },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

export async function GET() {
  const targets = [
    { provider: "Bitget", symbol: "BTC", url: "https://api.bitget.com/api/v2/spot/market/orderbook?symbol=BTCUSDT&type=step0&limit=10" },
    { provider: "Bitget", symbol: "ETH", url: "https://api.bitget.com/api/v2/spot/market/orderbook?symbol=ETHUSDT&type=step0&limit=10" },
    { provider: "Kraken", symbol: "BTC", url: "https://api.kraken.com/0/public/Depth?pair=XBTUSD&count=10" },
    { provider: "Kraken", symbol: "ETH", url: "https://api.kraken.com/0/public/Depth?pair=ETHUSD&count=10" },
    { provider: "OKX", symbol: "BTC", url: "https://www.okx.com/api/v5/market/books?instId=BTC-USDT&sz=10" },
    { provider: "OKX", symbol: "ETH", url: "https://www.okx.com/api/v5/market/books?instId=ETH-USDT&sz=10" },
    { provider: "Gate", symbol: "BTC", url: "https://api.gateio.ws/api/v4/spot/order_book?currency_pair=BTC_USDT&limit=10" },
    { provider: "Gate", symbol: "ETH", url: "https://api.gateio.ws/api/v4/spot/order_book?currency_pair=ETH_USDT&limit=10" },
  ] as const;
  const [settled, flowSettled] = await Promise.all([
    Promise.allSettled(targets.map(async target => {
      const response = await fetch(target.url, {
        headers: { Accept: "application/json" },
        next: { revalidate: 30 },
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) return null;
      return normalizeOrderBook(target.provider, target.symbol, await response.json(), new Date());
    })),
    Promise.allSettled([
      fetchJson(FLOW_TARGETS.ticker),
      fetchJson(FLOW_TARGETS.funding),
      fetchJson(FLOW_TARGETS.openInterest),
      fetchJson(FLOW_TARGETS.liquidations),
    ]),
  ]);
  const books = settled.flatMap(result => result.status === "fulfilled" && result.value ? [result.value] : []);
  const flowRaw = flowSettled.map(result => result.status === "fulfilled" ? result.value : null);
  const liquidityFlow = buildLiquidityFlowReadings({
    priceChangePct: parseOkxPriceChangePct(flowRaw[0]),
    fundingRate8hPct: parseOkxFundingRate8hPct(flowRaw[1]),
    openInterestChangePct: parseOkxOpenInterestChangePct(flowRaw[2]),
    liquidations: parseOkxLiquidationsUsd(flowRaw[3]),
  });
  const available = books.length > 0 || liquidityFlow.supplied.length > 0;
  return NextResponse.json({
    status: available ? "partial_or_available" : "unavailable",
    books,
    liquidityFlow,
    retrievedAt: new Date().toISOString(),
    providerCount: new Set(books.map(b => b.provider)).size,
    note: "Public spot top-ten order-book observations only. USD and USDT books are not identical, and source quotes do not establish executable copy-trading fill prices.",
  }, { status: available ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
