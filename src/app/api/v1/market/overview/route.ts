
import { NextResponse } from "next/server";
import { parsePublicMarket } from "@/lib/public-market";
import { disconnectedProvenance, provenance } from "../../../../../../lib/gem-provenance.ts";

export async function GET() {
  try {
    const response = await fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin%2Cethereum%2Csolana%2Cripple%2Cdogecoin%2Ccardano%2Cchainlink%2Cavalanche-2%2Clitecoin%2Cpolkadot&price_change_percentage=24h&sparkline=true", {
      headers: { Accept: "application/json" },
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) throw new Error("Market provider is unavailable");
    const assets = parsePublicMarket(await response.json());
    if (assets.length === 0) throw new Error("No validated market observations");
    const receivedAt = new Date();
    const withProvenance = assets.map((a) => ({ ...a, provenance: provenance("CoinGecko public market reference", a.updatedAt, receivedAt) }));
    const oldest = assets.map((a) => a.updatedAt).sort().at(0) ?? null;
    const feed = provenance("CoinGecko public market reference", oldest, receivedAt);
    const status = assets.length < 10 ? "partial" : feed.freshness !== "fresh" ? "stale" : "available";
    return NextResponse.json({ status, source: "CoinGecko public market reference", assets: withProvenance, asOf: receivedAt.toISOString(), provenance: feed, note: "Spot reference data only. 24h volume is not order-book depth or executable liquidity." });
  } catch {
    return NextResponse.json({ status: "unavailable", source: "CoinGecko public market reference", assets: [], asOf: null, provenance: disconnectedProvenance("CoinGecko public market reference"), note: "Market data unavailable; no live prices or liquidity signals are inferred." }, { status: 503 });
  }
}
