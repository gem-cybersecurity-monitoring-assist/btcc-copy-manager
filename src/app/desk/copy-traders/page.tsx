import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { TraderExplorer } from "@/components/gem-market-live";
import { ControlsSection } from "@/components/gem-market-cards";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Copy Traders", description: "Guardian-scored copy traders: drawdown, leverage, follower PnL, profit-share, 20-trade proof gate." };

export default function CopyTradersPage() {
  return (
    <GemMarketShell active="/desk/copy-traders">
      <PageHead eyebrow="Copy Traders" title="Copy only after proof"
        lead="Trader cards show risk first: drawdown, leverage, follower PnL, profit-share, history and the 0/20 proof gate. Unknown fields stay blank and block PASS — copy is locked until Guardian gates pass." />
      <TraderExplorer />
      <section className="gm-section gm-list" aria-label="Before you prepare">
        <article>
          <h2>Route, fees and eligibility — before prepare or confirm</h2>
          <ol>
            <li><strong>Route:</strong> you copy inside your own venue account (for example BTCC with root code 7PSOT6). GEM prepares settings; GEM never holds your money.</li>
            <li><strong>Fees:</strong> venue trading fees, funding and the trader profit-share come out of your result. A $10 test can still lose the $10.</li>
            <li><strong>Slippage:</strong> your fill price can differ from the trader price, especially in fast markets.</li>
            <li><strong>Eligibility:</strong> check your country/state and venue rules first. No VPN or false residency.</li>
            <li><strong>Settings:</strong> $10 cap, TP 60% / SL 30%, copy-ongoing and Auto Update OFF, pause/stop any time in your venue.</li>
          </ol>
          <p>Nothing on this page activates copying. Leonard approves any live activation separately, after proof.</p>
        </article>
      </section>
      <ControlsSection />
    </GemMarketShell>
  );
}
