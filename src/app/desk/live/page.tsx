"use client";
// Unified live (Leonard 2026-12-28): multi-pair real-time flow first,
// BTC/SOL 15-minute prediction preview kept below as its own labelled panel.
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { UnifiedLive } from "@/components/gem-market-live";
import { LivePredict } from "@/components/live-predict";
import "../desk.css";
import "../market.css";

export default function LivePage() {
  return (
    <GemMarketShell active="/desk/live">
      <PageHead eyebrow="Live" title="Unified live flow"
        lead="Ten major pairs in one real-time view — selectable, rotating, source and freshness labelled. Reference prices only; confirm venue price, fees, slippage and eligibility before any trade." />
      <UnifiedLive />
      <section className="gm-section" aria-label="15 minute prediction preview">
        <div className="gm-section-head"><div><p className="gm-eyebrow">Prediction preview</p><h2>BTC / SOL 15-minute</h2></div></div>
        <LivePredict variant="compact" embedded />
      </section>
      <section className="gm-section gm-list" aria-label="How to read live">
        <article><h2>How to read this page</h2><p>Each pair shows its source and freshness. A stale, partial or missing feed is labelled as such — WATCH, not live. The 15-minute BTC/SOL panel is a labelled prediction preview with price-to-beat and countdown; nothing places from GEM.</p></article>
        <article><h2>From live to decision</h2><p>Live prices are reference data. Before any action: check the <a href="/desk/markets">Markets</a> table, Guardian-score the trader on <a href="/desk/copy-traders">Copy Traders</a>, and confirm venue price, fees, slippage and eligibility in your own account.</p></article>
      </section>
    </GemMarketShell>
  );
}
