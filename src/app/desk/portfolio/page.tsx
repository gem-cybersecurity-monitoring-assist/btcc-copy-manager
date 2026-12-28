
import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { ProofStrip } from "@/components/gem-market-cards";
import { PortfolioState } from "@/components/gem-market-live";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Portfolio", description: "GEM portfolio shell: venues, copy positions, 20-trade journal, receipts. No custody." };

export default function PortfolioPage() {
  return (
    <GemMarketShell active="/desk/portfolio">
      <PageHead eyebrow="Portfolio" title="Your money, your accounts"
        lead="Portfolio connects your own venue and wallet balances, open copy positions, the 20-trade proof journal and receipts. GEM holds no custody — balances stay where they already are." />
      <PortfolioState />
      <section className="gm-account-card" aria-label="Account gate">
        <div><p className="gm-eyebrow">Account</p><h2>Sign in to see your own evidence</h2><p>Signed-out portfolio shows the honest empty state — no invented balances. Create an account or sign in, then build your profile. Venue identity checks happen with the venue, on your device; GEM collects no ID, date of birth or address.</p></div>
        <div className="gm-account-actions"><a className="gm-btn gm-btn-primary" href="/sign-up">Create account</a><a className="gm-btn gm-btn-ghost" href="/sign-in">Sign in</a><a className="gm-btn gm-btn-ghost" href="/desk/profile/build">Build profile</a></div>
      </section>
      <section className="gm-section gm-list" aria-label="Portfolio sections">
        <article><h2>Balances by venue and wallet</h2><p>BTCC, Bitget, MT5, Coinbase Wallet/Base, Invo and Phantom shown separately with chain badges, each labelled live, read-only, monitoring or not connected.</p></article>
        <article><h2>20-trade proof journal</h2><p>Every test trade recorded with fees, funding and profit-share. Scale only after 20 closed trades net positive, plus review. Paper entries are test money, never earnings.</p></article>
        <article><h2>Receipts and code earnings</h2><p>Root 7PSOT6 and child-code earnings separated by source, shown only from money actually received with a receipt record. No receipt, no claim.</p></article>
        <article><h2>Activity</h2><p>Deposits, copies, pauses and stops you made in your own accounts, mirrored read-only. GEM cannot move funds for you.</p></article>
      </section>
      <ProofStrip />
    </GemMarketShell>
  );
}
