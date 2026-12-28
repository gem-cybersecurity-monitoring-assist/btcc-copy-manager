import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { WatchlistView } from "@/components/gem-market-live";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Watchlist", description: "Your GEM watchlist, stored on this device only." };

export default function WatchlistPage() {
  return (
    <GemMarketShell active="/desk/watchlist">
      <PageHead eyebrow="Watchlist" title="Assets you are watching"
        lead="Star assets on the Markets page to track them here. The watchlist is stored only on this device — no account and no tracking." />
      <WatchlistView />
      <section className="gm-section gm-list" aria-label="How the watchlist works">
        <article><h2>How to use it</h2><ol><li>Star an asset on <a href="/desk/markets">Markets</a>.</li><li>Return here to compare price, 24h change and freshness in one place.</li><li>Open <a href="/desk/live">Live</a> for the multi-pair stream, or <a href="/desk/copy-traders">Copy Traders</a> only after Guardian proof checks.</li></ol></article>
        <article><h2>Privacy by design</h2><p>Device-local only: no account is needed, nothing is uploaded, and clearing browser data clears the list. A watchlist is attention, not a position — it places no trade and holds no money.</p></article>
        <article><h2>Reading a watched asset</h2><p>Check source and freshness first, then 24h change against volume. Stale or missing data is labelled WATCH, never dressed as live. Confirm venue price, fees and slippage before any action in your own account.</p></article>
      </section>
    </GemMarketShell>
  );
}
