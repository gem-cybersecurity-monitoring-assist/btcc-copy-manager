import type { ReactNode } from "react";
import { TOP_LEFT_MENU } from "../../lib/gem-home-flow.ts";

export const GEM_MENU = [
  { href: "/desk", label: "Home" },
  { href: "/desk/markets", label: "Markets" },
  { href: "/desk/copy-traders", label: "Copy Traders" },
  { href: "/desk/live", label: "Live" },
  { href: "/desk/portfolio", label: "Portfolio" },
  { href: "/desk/watchlist", label: "Watchlist" },
  { href: "/desk/proof", label: "Proof" },
  { href: "/desk/learn", label: "Learn" },
  { href: "/desk/support", label: "Support" },
  { href: "/desk/disclosure", label: "Disclosure" },
  { href: "/desk/security", label: "Security" },
  { href: "/desk/promoter", label: "Promoter" },
  { href: "/desk/share", label: "Share" },
  { href: "/desk/paper-journal", label: "Paper Journal" },
  { href: "/desk/profile", label: "Profile" },
] as const;

const PRIMARY = GEM_MENU.filter((i) => ["/desk/markets", "/desk/copy-traders", "/desk/live", "/desk/learn", "/desk/proof"].includes(i.href));
const MOBILE_MENU = [
  { href: "/desk", label: "Home", icon: "⌂" },
  { href: "/desk/markets", label: "Markets", icon: "◈" },
  { href: "/desk/copy-traders", label: "Copy", icon: "◎" },
  { href: "/desk/live", label: "Live", icon: "●" },
  { href: "/desk/profile", label: "Profile", icon: "◉" },
] as const;

export const OFFICIAL_LINKS = [
  { label: "Telegram group", href: "https://t.me/+0s4Z0wU0z6ZhYTlk" },
  { label: "Announcements", href: "https://t.me/gemcryptodeskannouncements" },
  { label: "Handler bot", href: "https://t.me/gem_crypto_desk_bot" },
  { label: "BTCC client · 7PSOT6", href: "https://partner.btcc.com/us/c/7PSOT6" },
  { label: "BTCC agent · 7PSOT6", href: "https://partner.btcc.com/us/b/7PSOT6" },
  { label: "GEM Crypto Desk", href: "https://btcc-copy-manager.vercel.app/desk" },
] as const;

export function GemMarketShell({ active, children }: { active: string; children: ReactNode }) {
  return (
    <div className="gm-shell">
      <a className="gm-skip" href="#main-content">Skip to content</a>
      <header className="gm-header gm-header-global">
        <div className="gm-header-top">
          <details className="gm-top-left-menu">
            <summary aria-label="Open page menu: explore, features, about the company"><span aria-hidden="true">☰</span><small>Menu</small></summary>
            <div className="gm-top-left-panel">
              {TOP_LEFT_MENU.map((g) => (
                <nav key={g.group} aria-label={g.group}>
                  <strong>{g.group}</strong>
                  {g.items.map((i) => <a key={i.href + i.label} href={i.href} aria-current={active === i.href ? "page" : undefined}>{i.label}</a>)}
                </nav>
              ))}
              <a className="gm-btn gm-btn-primary" href="/sign-up">Start investing — create account</a>
              <a className="gm-profile-link" href="/sign-in">Sign in again</a>
            </div>
          </details>
          <a className="gm-brand" href="/desk" aria-label="GEM Crypto Desk home">
            <span className="gm-brand-mark" aria-hidden="true">G</span>
            <span>GEM <small>Crypto Desk · Global</small></span>
          </a>
          <nav className="gm-primary-nav" aria-label="Primary">
            {PRIMARY.map((item) => (
              <a key={item.href} href={item.href} aria-current={active === item.href ? "page" : undefined}
                className={active === item.href ? "gm-menu-active" : undefined}>{item.label}</a>
            ))}
          </nav>
          <form className="gm-search" action="/desk/markets" method="get" role="search">
            <label className="gm-sr" htmlFor="gm-search-input">Search markets</label>
            <input id="gm-search-input" name="q" type="search" placeholder="Search BTC, ETH, SOL markets…" autoComplete="off" />
          </form>
          <div className="gm-header-actions"><a className="gm-profile-link gm-telegram-link" href="https://t.me/+0s4Z0wU0z6ZhYTlk" target="_blank" rel="noreferrer">Telegram</a>
            <a className="gm-profile-link" href="/desk/profile" aria-current={active === "/desk/profile" ? "page" : undefined}>
              <span aria-hidden="true">◉</span> Profile
            </a>
            <a className="gm-profile-link" href="/sign-in">Sign in</a><a className="gm-btn gm-btn-primary" href="/sign-up">Create account</a>
          </div>
        </div>
        <nav className="gm-menu" aria-label="GEM Crypto Desk pages">
          {GEM_MENU.map((item) => (
            <a key={item.href} href={item.href} aria-current={active === item.href ? "page" : undefined}
              className={active === item.href ? "gm-menu-active" : undefined}>{item.label}</a>
          ))}
        </nav>
      </header>
      <main id="main-content" className="gm-main">{children}
        <section className="gm-status-band" aria-label="Platform status and safety">
          <div><span className="gm-pill gm-pill-watch">WATCH</span><h2>Honest status, on every page</h2>
          <p>Unknown risk stays blank and scored WATCH — never safe. Paper/testnet is test money, not earnings. Prepared is not activated; monitoring is not live; read-only never trades.</p></div>
          <ul className="gm-status-list">
            <li><strong>No custody</strong><span>Your money stays in your own venue/wallet account.</span></li>
            <li><strong>No execution</strong><span>GEM places no trades and offers no public auto-copy.</span></li>
            <li><strong>Paper test $10 + 20-trade gate</strong><span>Paper-test with a $10 cap in simulated funds; test small, scale only after 20 closed trades net positive, plus review.</span></li>
            <li><strong>Verify first</strong><span>Official links and root code 7PSOT6 on Support. Admins never DM first.</span></li>
          </ul>
          <p className="gm-status-actions"><a className="gm-btn gm-btn-ghost" href="/desk/disclosure">Read full disclosure</a><a className="gm-btn gm-btn-ghost" href="/desk/security">Security rules</a><a className="gm-btn gm-btn-primary" href="/sign-up">Create account</a></p>
        </section>
      </main>
      <footer className="gm-footer gm-footer-global">
        <div>
          <p className="gm-eyebrow">GEM Crypto Desk</p>
          <h2>Check risk before any copy.</h2>
          <p>By GEM Cybersecurity-Monitoring Assist. Nigeria and USA managed in one app. Your money stays in your own venue/wallet account; GEM never holds custody and never asks for seed phrase, private key, password or OTP.</p>
          <p>Admins never DM first. Verify official links and root code 7PSOT6 on the Support page before joining anything.</p>
        </div>
        <nav aria-label="Platform">
          <strong>Platform</strong>
          {GEM_MENU.slice(0, 8).map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <nav aria-label="Trust">
          <strong>Trust</strong>
          {GEM_MENU.slice(8).map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <nav aria-label="Official links">
          <strong>Official links</strong>
          {OFFICIAL_LINKS.map((item) => <a key={item.href} href={item.href} target="_blank" rel="noreferrer">{item.label}</a>)}
        </nav>
        <p className="gm-footer-risk">
          Risk warning: crypto is volatile and copy trading can lose money. Past performance does not guarantee future results.
          Paper/testnet results are test money, not earnings. No custody, no guaranteed earnings, no public auto-copy.
          Eligibility, fees and tax records depend on your country/state and venue. <a href="/desk/disclosure">Full disclosure library</a>
        </p>
      </footer>
      <nav className="gm-mobile-nav" aria-label="Mobile">
        {MOBILE_MENU.map((item) => (
          <a key={item.href} href={item.href} aria-current={active === item.href ? "page" : undefined}
            className={active === item.href ? "gm-menu-active" : undefined}>
            <span aria-hidden="true">{item.icon}</span><small>{item.label}</small>
          </a>
        ))}
      </nav>
    </div>
  );
}

export function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <div className="gm-page-head">
      <p className="gm-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{lead}</p>
    </div>
  );
}
