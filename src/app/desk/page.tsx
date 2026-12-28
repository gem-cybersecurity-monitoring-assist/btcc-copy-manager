import type { Metadata } from "next";
import { GemRenderBoundary } from "@/components/app-recovery";
import { GemMarketShell } from "@/components/gem-market-shell";
import { MarketStrip } from "@/components/gem-market-live";
import { LivePredict } from "@/components/live-predict";
import { FrontLiveVersions } from "@/components/front-live-versions";
import { APP_TOP_MENU, BOTTOM_SERVICES, START_INVESTING } from "../../../lib/gem-home-flow.ts";
import { GemRealtimeDisclosureDashboard } from "@/components/gem-realtime-disclosure-dashboard";
import { TraderCard, ProofStrip } from "@/components/gem-market-cards";
import { seedTraders } from "../../../lib/desk-scorecard.ts";
import { IDENTITY_BADGE, IDENTITY_ITEMS } from "../../../lib/desk-identity.ts";
import { ANNOUNCEMENTS_URL, BOT_COMMANDS, HANDLER_BOT_URL } from "../../../lib/telegram-handler.ts";
import "./desk.css";
import "./market.css";
import { deskMetadata } from "../../../lib/desk-seo.ts";

export const metadata: Metadata = deskMetadata("/desk");

const RAILS = [
  { href: "/desk/markets", title: "Markets", body: "Ten major pairs with source, freshness, sparklines and asset detail before any action." },
  { href: "/desk/live", title: "Live", body: "Unified real-time flow across BTC, ETH, SOL, XRP, DOGE, ADA, LINK, AVAX, LTC and DOT." },
  { href: "/desk/portfolio", title: "Portfolio", body: "Your venues, copy positions, 20-trade journal and receipts — money stays in your own accounts." },
  { href: "/desk/learn", title: "Learn", body: "Drawdown, leverage, profit-share and rebate flow explained plainly, level by level." },
] as const;

export default function DeskPage() {
  return (
    <GemRenderBoundary showRecovery>
      <a className="skip-link" href="#main-content">Skip to Desk content</a><GemMarketShell active="/desk">
        {/* 1. Homepage highlighted exploration first: live real market data, scroll to explore in real time. */}
        <section className="gm-global-hero gm-explore-live" id="explore-live" aria-label="Explore GEM Crypto Desk live">
          <p className="gm-eyebrow"><span className="gm-live-dot" aria-hidden="true">●</span> Live now · GEM Crypto Desk · Nigeria + USA · Global</p>
          <h1>Explore live. <em>Risk checked first.</em></h1>
          <p>Real market data on the homepage — live prices, live 15-minute markets and real trader profiles below. Scroll and explore in real time before you create an account. Source and time are labelled on every price; unknown risk stays blank, never invented.</p>
          <div className="gm-hero-actions">
            <a className="gm-btn gm-btn-primary" href="#start-investing">Start investing</a>
            <a className="gm-btn gm-btn-ghost" href="/desk/live">Open full live stream</a>
            <a className="gm-btn gm-btn-ghost" href="#investors-square">Explore traders</a>
          </div>
          <p className="gm-terms">Final live version — real market data here, orders only in your own venue account. Paper/testnet results are test money, not earnings. <a href="/desk/disclosure">Full disclosure library</a></p>
        </section>

        <MarketStrip />

        <section className="gm-section gm-live-stream" aria-label="Live 15 minute market stream">
          <div className="gm-section-head">
            <div><p className="gm-eyebrow">Live stream · Real-time</p><h2>BTC / SOL 15-minute markets, live version</h2>
            <p className="gm-section-lead">The same final live version as /desk/live, embedded on the homepage — real Kalshi market + Coinbase spot, labelled. Any real trade happens in your own venue account after eligibility.</p></div>
            <a href="/desk/live">Standalone live →</a>
          </div>
          <FrontLiveVersions><LivePredict variant="compact" embedded /></FrontLiveVersions>
        </section>

<section className="gm-identity-badge" id="identity-badge" aria-label="GEM identity badge">
          <p className="gm-eyebrow">Identity badge · Approved wording 2026-12-28</p>
          <h2>{IDENTITY_BADGE.heading}</h2>
          <p className="gm-identity-lead">{IDENTITY_BADGE.lead}</p>
          <div className="gm-identity-grid">
            {IDENTITY_BADGE.order.map((id) => {
              const item = IDENTITY_ITEMS.find((i) => i.id === id);
              if (!item) return null;
              return (
                <article key={item.id} className="gm-identity-item">
                  <strong>{item.platform}</strong>
                  <a href={item.href} target="_blank" rel="noreferrer">{item.handle}</a>
                  <span className={item.id === "base" ? "gm-identity-status gm-identity-unconfirmed" : "gm-identity-status"}>{item.status}</span>
                  <p>{item.detail}</p>
                </article>
              );
            })}
          </div>
          <p className="gm-identity-note">{IDENTITY_BADGE.note}</p>
        </section>

        
<section className="gm-section gm-square" id="investors-square" aria-label="Investors Square">
          <div className="gm-section-head">
            <div><p className="gm-eyebrow">Investors Square</p><h2>Trader profiles and risk records</h2>
            <p className="gm-section-lead">Profile, venue, strategy, risk, losses, costs, followers and proof status — sourced where recorded, blank where unknown. No fake photos, no invented followers.</p></div>
            <a href="/desk/copy-traders">All copy traders →</a>
          </div>
          <div className="gm-trader-grid">
            {seedTraders.map((t) => <TraderCard key={t.venue + t.name} trader={t} />)}
          </div>
        </section>

        
        {/* 2. Scroll a little: start investing / create / sign account. */}
        <section className="gm-account-gate" id="start-investing" aria-label="Start investing, create account or sign in">
          <p className="gm-eyebrow">Start investing · Account opens the full app</p>
          <h2>{START_INVESTING.heading}</h2>
          <p>{START_INVESTING.body}</p>
          <div className="gm-hero-actions">
            <a className="gm-btn gm-btn-primary" href="/sign-up">Create account</a>
            <a className="gm-btn gm-btn-ghost" href="/sign-in">Sign in again</a>
            <a className="gm-btn gm-btn-ghost" href="/desk/profile/build">Build your profile</a>
          </div>
          <ol className="gm-gate-steps">
            <li><strong>1. Create account</strong> — email and password, verify email. Already have one? Sign in again.</li>
            <li><strong>2. Build your profile</strong> — country, experience, instruments, goal, risk, your own venue — live market data beside you.</li>
            <li><strong>3. Enter the app</strong> — top menu describes everything first, bottom navigation carries the real services, profile below, portfolio after you understand.</li>
          </ol>
          <p className="gm-terms">GEM holds no custody and collects no ID, date of birth or address. Paper-test with a $10 cap in paper funds first. Execution and public auto-copy stay disabled until gates pass. <a href="/desk/disclosure">Disclosure library</a> stays public.</p>
        </section>

        {/* 3. After account: top menu fully describing app, bottom services explained, profile below, portfolio last. */}
        <section className="gm-section gm-signed-in-app" id="signed-in-app" aria-label="Inside the app after you sign in">
          <div className="gm-section-head">
            <div><p className="gm-eyebrow">After you sign in · The full app</p><h2>Top menu first — understand the app, then portfolio</h2>
            <p className="gm-section-lead">Once your account is created, a top page menu describes every part of GEM before you navigate portfolios. Main Account is your authorised own-venue view; Paper Account is the Paper Journal, paper funds labelled, never earnings.</p></div>
          </div>
          <nav className="gm-app-top-menu" aria-label="Signed-in app top menu">
            {APP_TOP_MENU.map((i) => (
              <a key={i.href + i.label} href={i.href}><strong>{i.label}</strong><span>{i.body}</span></a>
            ))}
          </nav>
          <h3 className="gm-bottom-title">Bottom navigation — real services, explained</h3>
          <nav className="gm-bottom-services" aria-label="Bottom service navigation explained">
            {BOTTOM_SERVICES.map((i) => (
              <a key={i.href + i.label} href={i.href}><span aria-hidden="true">{i.icon}</span><strong>{i.label}</strong><small>{i.body}</small></a>
            ))}
          </nav>
          <div className="gm-profile-below">
            <div><strong>Your profile — below the services</strong>
            <p>Profile, identity badge, Main/Paper switch, watchlist and settings live under the bottom navigation, like Phantom. Portfolio opens after profile: your venues, copy positions, 20-trade journal and receipts — money stays in your own accounts.</p></div>
            <div className="gm-hero-actions">
              <a className="gm-btn gm-btn-ghost" href="/desk/profile">Profile</a>
              <a className="gm-btn gm-btn-primary" href="/desk/portfolio">Portfolio</a>
            </div>
          </div>
        </section>

<section className="gm-section gm-voices" aria-label="Community voices">
          <div className="gm-section-head">
            <div><p className="gm-eyebrow">Community voices</p><h2>Testimony, reviews and comments</h2></div>
            <a href="/desk/support">Official community →</a>
          </div>
          <div className="gm-empty gm-voices-empty">
            <strong>No verified reviews published.</strong>
            <p>No consented, sourced testimony or review is published yet, so this space stays honest and empty rather than showing invented people or quotes. Verified entries will show name/handle, date, source and consent status.</p>
            <p><a href="https://t.me/+0s4Z0wU0z6ZhYTlk" target="_blank" rel="noreferrer">Join the official Telegram group</a> · <a href="/desk/proof">See proof instead of promises</a></p>
          </div>
        </section>

                <GemRealtimeDisclosureDashboard mode="demo" />
        <ProofStrip />

<section className="gm-section gm-bot-showcase" id="telegram-bot" aria-label="Telegram bot showcase">
          <div className="gm-section-head">
            <div><p className="gm-eyebrow">Telegram bot · Official helper</p><h2>@gem_crypto_desk_bot</h2>
            <p className="gm-section-lead">Live-verified 2026-12-27. The official GEM Crypto Desk helper bot routes you back to this Desk, the live preview, Guardian $10 check, proof and support. It holds no custody, activates no trade and promises no income. Admins never DM first — never send seed phrase, private key, password or OTP.</p></div>
            <a href={HANDLER_BOT_URL} target="_blank" rel="noreferrer">Start bot →</a>
          </div>
          <ul className="gm-bot-commands" aria-label="Bot commands">
            {BOT_COMMANDS.map((c) => (
              <li key={c.command}><code>/{c.command}</code><span>{c.description}</span></li>
            ))}
          </ul>
          <div className="gm-hero-actions">
            <a className="gm-btn gm-btn-primary" href={HANDLER_BOT_URL} target="_blank" rel="noreferrer">Start bot</a>
            <a className="gm-btn gm-btn-ghost" href="/desk/live">Watch live preview</a>
            <a className="gm-btn gm-btn-ghost" href={ANNOUNCEMENTS_URL} target="_blank" rel="noreferrer">Announcements channel</a>
          </div>
          <p className="gm-terms">Tap Start in Telegram, then /menu. Verify this handle against this page before trusting any lookalike bot or DM link.</p>
        </section>

        
<section className="gm-section" aria-label="Explore GEM">
          <div className="gm-section-head"><div><p className="gm-eyebrow">Explore</p><h2>Every function has its own page</h2></div></div>
          <div className="gm-rail-grid">
            {RAILS.map((r) => (
              <a key={r.href} className="gm-rail-card" href={r.href}><h3>{r.title}</h3><p>{r.body}</p><span>Open {r.title} →</span></a>
            ))}
          </div>
        </section>
            </GemMarketShell>
    </GemRenderBoundary>
  );
}
