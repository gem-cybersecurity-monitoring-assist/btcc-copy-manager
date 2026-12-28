
import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { ProofStrip } from "@/components/gem-market-cards";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Proof", description: "GEM proof: root 7PSOT6 receipt, 20-trade gate, paper journal labelled test money." };

export default function ProofPage() {
  return (
    <GemMarketShell active="/desk/proof">
      <PageHead eyebrow="Proof" title="Receipts before claims"
        lead="Every earning or rebate claim needs a source record first — receipt ID, source, amount, code chain and status. Paper results are test money and are never shown as earnings." />
      <ProofStrip />
      <section className="gm-section gm-list" aria-label="Proof detail">
        <article><h2>Proven receipt</h2><p>BTCC commission 3.70 USDT under root code 7PSOT6, ledger ID BTCC-COMMISSION-2026-001. Exact commission, rebate and settlement terms are not published until the venue confirms them in writing — no percentage is promised.</p></article>
        <article><h2>20-trade gate</h2><p>A trader earns scale only after 20 closed trades net positive after fees, funding and profit-share, plus review. Current proof progress: 0/20. Losers stay in the journal.</p></article>
        <article><h2>How the money flows</h2><p>If the venue pays affiliate commission on eligible activity, the venue is the payer — not the user paying GEM a separate fee. Any promoter, parent or root share is calculated only from money actually received. A user rebate, if offered, comes out of that same received commission.</p></article>
        <article><h2>Receipt provenance</h2><p>Receipt BTCC-COMMISSION-2026-001: source BTCC affiliate settlement, amount 3.70 USDT gross commission, code chain root 7PSOT6, status approved, recorded 2026-12-23. This is commission received by GEM, not a user rebate paid and not a promise of future earnings. Share pack loads only from the approved ledger record on the Share page.</p></article>
        <article><h2>Loss and net-cost disclosure</h2><p>Copy trading can lose the full $10 test and more if settings are changed. Fees, funding, spread/slippage and profit-share reduce net result; a trader is judged only after those costs. Losers remain in the journal.</p></article>
        <article><h2>Signal Bot V3</h2><p>Paper/testnet only. Virtual mirror results are testing evidence, not income, and stay labelled until a live release is separately approved after proof.</p></article>
      </section>
    </GemMarketShell>
  );
}
