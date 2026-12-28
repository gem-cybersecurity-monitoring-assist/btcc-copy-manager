import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { ProofStrip } from "@/components/gem-market-cards";
import "../desk.css"; import "../market.css";
export const metadata:Metadata={title:"Paper Journal",description:"GEM paper journal: test money, losers shown, 20-trade gate."};
export default function PaperJournalPage(){
  return <GemMarketShell active="/desk/paper-journal">
    <PageHead eyebrow="Paper Journal" title="Test money, recorded honestly"
      lead="Paper and virtual mirror trades are testing evidence, not earnings. Losers, fees, funding and profit-share stay in the record. Scale only after 20 closed trades net positive plus review."/>
    <ProofStrip/>
    <section className="gm-section gm-list">
      <article><h2>Current gate</h2><p>Proof progress 0/20 closed real test trades. Signal Bot V3 remains paper/testnet only until Leonard separately approves live release after proof.</p></article>
      <article><h2>What each journal entry must show</h2><ul><li>Trader, venue, pair, entry and exit time</li><li>Gross result, fees, funding, profit-share and net result</li><li>Losses beside wins, never hidden</li><li>Paper, virtual or real label on every entry</li><li>Source record or receipt ID before any public claim</li></ul></article>
      <article><h2>Net-cost rule</h2><p>A trade is not positive until fees, funding, spread/slippage and profit-share are deducted. Headline return alone never passes Guardian.</p></article>
    </section>
  </GemMarketShell>;
}
