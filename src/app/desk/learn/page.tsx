import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Learn", description: "GEM Learn: drawdown, leverage, profit-share, rebate flow and journal habit, level by level." };

const LEVELS = [
  ["Level 1 · Start safe", "What copy trading is, why $10 test first, custody in your own account, and the scams to reject: guaranteed profit, personal-wallet payments, seed phrase requests."],
  ["Level 2 · Read a trader card", "Drawdown is the worst peak-to-trough fall. Leverage multiplies both ways. Follower PnL is what copiers actually kept. Profit-share is the trader cut. Unknown means WATCH, never safe."],
  ["Level 3 · Guardian gates", "Reject drawdown over 20%, leverage over 10x, follower PnL at or below zero, profit-share over 30%. History under 90 days stays WATCH."],
  ["Level 4 · Money flow", "Venue pays commission from its own pot on eligible activity; root, parent and child shares come only from money received. Rebate comes from that same commission. No receipt, no claim."],
  ["Level 5 · Journal habit", "Record every test trade with fees, funding and profit-share. Twenty closed trades net positive before any scale. Review losers first."],
  ["Level 6 · Country rules", "Nigeria and USA funding, eligibility, tax records and payment delays differ. Check your own rules; never use another person bank, card or account."],
] as const;

export default function LearnPage() {
  return (
    <GemMarketShell active="/desk/learn">
      <PageHead eyebrow="Learn" title="Understand before you copy"
        lead="Short leveled modules, plain language first. Finish a level, then use that page of the app — markets, copy traders, proof." />
      <section className="gm-section gm-list" aria-label="Learn modules">
        {LEVELS.map(([title, body]) => <article key={title}><h2>{title}</h2><p>{body}</p></article>)}
        <article><h2>Before-you-copy checklist</h2><ol><li>Can I explain drawdown, leverage and profit-share in plain words?</li><li>Is every Guardian field known — or honestly WATCH?</li><li>Is my test capped at $10 in my own venue account, TP 60% / SL 30%, copy-ongoing and Auto Update OFF?</li><li>Have I read the <a href="/desk/disclosure">disclosure library</a> and checked my country/state eligibility?</li></ol><p>Any “no” means keep learning and paper-journaling. That is the reliable track.</p></article>
        <article><h2>Country packs</h2><p><a href="/desk/countries/nigeria">Nigeria pack</a> · <a href="/desk/countries/usa">USA pack</a> · <a href="/desk/market-notes">Market Economy notes</a></p></article>
      </section>
    </GemMarketShell>
  );
}
