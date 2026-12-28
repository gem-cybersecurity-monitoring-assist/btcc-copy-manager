import type { Metadata } from "next";
import { GemMarketShell, PageHead, OFFICIAL_LINKS } from "@/components/gem-market-shell";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Profile", description: "GEM Crypto Desk profile menu: account, portfolio, watchlist, journal, promoter, support and security." };

const LINKS = [
  ["/sign-in", "Sign in", "Account sign-in for authorized read-only evidence. GEM never asks for seed phrase, private key, password or OTP in chat."],
  ["/desk/portfolio", "Portfolio", "Venues, wallets, positions, 20-trade journal and receipts. Money stays in your own accounts."],
  ["/desk/watchlist", "Watchlist", "Saved markets and traders on this device, labelled device-local."],
  ["/desk/paper-journal", "Paper Journal", "Paper/testnet journal — test money, not earnings."],
  ["/desk/promoter", "Promoter", "Root/child code flow with no income promise; venue terms only after written confirmation."],
  ["/desk/share", "Share", "Official share pack and links. Verify root code 7PSOT6."],
  ["/desk/proof", "Proof", "Receipts, losers and ledger proof. No receipt, no claim."],
  ["/desk/security", "Security", "No-custody model, anti-scam rules and official-link checks."],
  ["/desk/disclosure", "Disclosure", "Full platform disclosure library: risk, fees, eligibility, venues, copy, promoter, privacy and complaints."],
  ["/desk/support", "Support", "Email/text only through official links. Admins never DM first."],
] as const;

export default function ProfilePage() {
  return (
    <GemMarketShell active="/desk/profile">
      <PageHead eyebrow="Profile" title="Your GEM menu"
        lead="Account and personal pages live here, reached from the profile link at the top — not packed into the homepage." />
      <section className="gm-account-card" aria-label="Your account">
        <div><p className="gm-eyebrow">Account · Profile</p><h2>Start investing, then make it yours</h2><p>Create account → verify email → build profile → signed-in app. Profile below the bottom services, exactly as the homepage flow shows. No custody, no secrets in chat, no ID/DOB/address collected by GEM.</p></div>
        <div className="gm-account-actions"><a className="gm-btn gm-btn-primary" href="/sign-up">Create account</a><a className="gm-btn gm-btn-ghost" href="/sign-in">Sign in again</a><a className="gm-btn gm-btn-ghost" href="/desk/profile/build">Build profile</a></div>
      </section>
      <section className="gm-section gm-rail-grid" aria-label="Profile menu">
        {LINKS.map(([href, title, body]) => (
          <a key={href} className="gm-rail-card" href={href}><h3>{title}</h3><p>{body}</p><span>Open {title} →</span></a>
        ))}
      </section>
      <section className="gm-section gm-list" aria-label="Official links">
        <article><h2>Official links</h2>
          <ul>{OFFICIAL_LINKS.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul>
        </article>
      </section>
    </GemMarketShell>
  );
}
