import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { MarketsExplorer } from "@/components/gem-market-live";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Markets", description: "GEM Crypto Desk markets: live prices, 24h change, volume, watchlist, source labelled." };

export default function MarketsPage() {
  return (
    <GemMarketShell active="/desk/markets">
      <PageHead eyebrow="Markets" title="Explore markets"
        lead="Dense market table first, detail before action. Prices are reference data with source and freshness — confirm venue price, fees, slippage and eligibility before any trade." />
      <MarketsExplorer />
      <section className="gm-section gm-list" aria-label="Market routes">
        <article><h2>Prediction 15-minute</h2><p>BTC and SOL 15-minute markets with exact live preview, price-to-beat and countdown. Preview only — nothing places from GEM.</p><p><a href="/desk/live">Open live preview →</a></p></article>
        <article><h2>Market Economy note</h2><p>Economy first, then liquidity, liquidation risk and chart: trade, watch or no-trade, published with its date.</p><p><a href="/desk/market-notes">Read market notes →</a></p></article>
        <article><h2>Copy venues</h2><p>BTCC, Bitget, MT5, Coinbase Wallet/Base, Invo, Phantom and Farcaster are labelled honestly: monitoring is not live, prepared is not activated, read-only never trades.</p><p><a href="/desk/copy-traders">See copy traders →</a></p></article>
      </section>
    </GemMarketShell>
  );
}
