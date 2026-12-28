import type { Metadata } from "next";
import { GemMarketShell, PageHead, OFFICIAL_LINKS } from "@/components/gem-market-shell";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Disclosure", description: "GEM full platform disclosure library: risk, fees, eligibility, venues, copy trading, promoter, privacy, security and complaints." };

const GROUPS: [string, [string, string][]][] = [
  ["Risk", [
    ["Volatility and loss", "Crypto and leveraged copy trading can lose some or all of your money quickly, including liquidation. Past performance does not guarantee future results. Only test with money you can afford to lose; borrowed money is never trading money."],
    ["Paper vs real", "Paper/testnet results are test money, not earnings, and must never be read as income. Signal Bot V3 is paper/testnet only until Leonard separately approves a live release after proof."],
    ["Unknown risk", "Unknown drawdown, leverage, follower PnL, profit-share or history is shown blank and scored WATCH — unknown is never scored as safe. Copy stays locked until Guardian gates pass."],
  ]],
  ["What GEM is and is not", [
    ["Service", "GEM Crypto Desk provides education, trader scoring, Guardian checks, prepared settings, journaling, proof records and official-link verification."],
    ["Not a venue", "GEM is not a broker, exchange, custodian or money transmitter, does not hold user funds, does not place trades for users, and does not offer public auto-copy. You confirm and sign in your own venue/wallet account."],
    ["No guaranteed earnings", "No income, profit, rebate percentage or payout is promised. Affiliate terms are published only after venue confirmation in writing; public up-to percentages are not GEM's confirmed rate."],
  ]],
  ["Fees, costs and profit-share", [
    ["Venue costs", "Trading fees, funding, spreads and slippage are set by the venue and reduce your result. Confirm them in your venue account before any trade."],
    ["Trader profit-share", "Profit-share is set by the trader/venue, shown before prepare where known, and blank where unknown. Guardian rejects profit-share over 30%."],
    ["Net result", "Judge any trader only net after fees, funding and profit-share across 20 closed trades. Gross or headline return alone is not proof."],
  ]],
  ["Eligibility and jurisdictions", [
    ["Country/state rules", "Availability depends on your country/state and each venue's rules, ID checks and limits. Nigeria and USA rules differ; a feature shown here may not be available to you."],
    ["No bypass", "No VPN, false residency or another person's account to bypass restrictions. Identity verification is done by you, on your device, with the venue."],
    ["Tax records", "Keep your own tax records for your jurisdiction. GEM records are proof aids, not tax advice."],
  ]],
  ["Venues and wallets", [
    ["Venue status labels", "BTCC, Bitget, MT5, Coinbase Wallet/Base, Invo, Phantom and Farcaster are labelled honestly: monitoring is not live, prepared is not activated, read-only never trades."],
    ["Root code", "BTCC links must carry root code 7PSOT6. A different code is a different chain — stop and verify on the Support page. Internal ledger records cannot create venue commission."],
    ["Custody", "Customer money stays in the customer's own venue/wallet account. GEM never holds custody and never asks for seed phrase, private key, password or OTP."],
  ]],
  ["Copy trading controls", [
    ["$10 Paper cap", "Paper-test with only $10 in simulated funds per trader. Scale the paper record only after 20 closed trades net positive after fees, funding and profit-share, plus review. Real execution remains subject to a separate approval and happens only in your own venue account."],
    ["Guardian gates", "Reject drawdown over 20%, leverage over 10x, follower PnL at or below zero, profit-share over 30%. Prepared settings use TP 60% / SL 30% with copy-ongoing and Auto Update OFF unless you change them in your venue."],
    ["Pause and stop", "You can pause or stop copying in your own venue account at any time. GEM cannot pause a venue position for you."],
  ]],
  ["Promoter and referral", [
    ["Root/child codes", "A root code earns downstream only where the venue programme or written contract attributes child activity to root. No percentage may be promised before written venue terms."],
    ["No false hope", "Promoter material must show genuine benefit, paper labels and risk warnings. Income claims without receipts are prohibited in GEM material."],
  ]],
  ["Privacy and security", [
    ["Device data", "Watchlist stays on your device. Promoter application contact details go to owner review only and are never shown publicly."],
    ["Identity status", "Identity items are labelled live-verified, on record, or Leonard-stated with live check pending. A stated item is never shown as platform-verified. Trader photos are shown only where sourced/licensed; otherwise an initials avatar is labelled as such."],
    ["Anti-scam", "Admins never DM first. Verify every link on the Support page. Report impersonators with screenshot, username, link and time."],
  ]],
  ["Complaints and support", [
    ["Support route", "Email/text only through official links on the Support page — no calls. Include page, link, time and screenshot where relevant; never send secrets or money to verify."],
    ["Corrections", "If a figure, link or label here is wrong, report it through Support and it will be corrected or blanked rather than left overstated."],
  ]],
];

export default function DisclosurePage() {
  return (
    <GemMarketShell active="/desk/disclosure">
      <PageHead eyebrow="Disclosure" title="Full platform disclosure library"
        lead="The complete GEM disclosure set in one place — risk, fees, eligibility, venues, copy controls, promoter terms, privacy, security and complaints. Short warnings near buttons point here; this page is the full version." />
      <nav className="gm-tabs" aria-label="Disclosure sections">
        {GROUPS.map(([group]) => <a key={group} className="gm-tab" href={`#${group.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{group}</a>)}
      </nav>
      {GROUPS.map(([group, docs]) => (
        <section key={group} id={group.toLowerCase().replace(/[^a-z]+/g, "-")} className="gm-section" aria-label={group}>
          <div className="gm-section-head"><div><p className="gm-eyebrow">Disclosure</p><h2>{group}</h2></div></div>
          <div className="gm-list">
            {docs.map(([title, body]) => <article key={title}><h3>{title}</h3><p>{body}</p></article>)}
          </div>
        </section>
      ))}
      <section className="gm-section gm-list" aria-label="Official links">
        <article><h2>Official links</h2>
          <ul>{OFFICIAL_LINKS.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul>
        </article>
      </section>
    </GemMarketShell>
  );
}
