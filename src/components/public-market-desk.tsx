import { MarketOverview } from "./market-overview";
import { TraderDiscoveryPanel } from "./trader-discovery-panel";

const navigation = [
  { href: "#markets", label: "Markets" },
  { href: "#traders", label: "Trader research" },
  { href: "/desk/market-notes", label: "Market notes" },
  { href: "/desk/live", label: "Live market" },
];

export function PublicMarketDesk() {
  return (
    <div className="gem-public-market">
      <a className="gem-public-skip" href="#main-content">Skip to market desk</a>
      <header className="gem-public-header">
        <a className="gem-public-brand" href="/desk" aria-label="GEM Market Desk home">
          <span className="gem-public-mark" aria-hidden="true">G</span>
          <span>GEM <small>MARKET DESK</small></span>
        </a>
        <nav aria-label="Public market desk">
          {navigation.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
        </nav>
        <a className="gem-public-account" href="/account">Connect your account</a>
      </header>

      <main id="main-content">
        <section className="gem-public-hero" aria-labelledby="market-title">
          <div className="gem-public-hero-copy">
            <p className="gem-public-kicker"><span aria-hidden="true" /> PUBLIC MARKET INTELLIGENCE</p>
            <h1 id="market-title">See the market.<br />Keep control.</h1>
            <p className="gem-public-lede">Clear market context and trader research, with your exchange account remaining yours. GEM does not hold funds, place orders, or copy trades for public users.</p>
            <div className="gem-public-actions">
              <a className="gem-public-primary" href="#markets">Explore market data</a>
              <a className="gem-public-secondary" href="/account">Connect your exchange</a>
            </div>
            <p className="gem-public-disclosure">Market data is informational, may be delayed or unavailable, and is not investment advice.</p>
          </div>
          <aside className="gem-public-guardrail" aria-label="GEM account and trading boundaries">
            <span className="gem-public-overline">YOUR ACCOUNT · YOUR DECISION</span>
            <h2>Built around your control</h2>
            <ul>
              <li>Funds stay in your own exchange account.</li>
              <li>GEM public pages cannot place or copy orders.</li>
              <li>Unknown trader data is shown as unknown.</li>
            </ul>
            <a href="/desk#terms">Read risk and affiliate disclosures <span aria-hidden="true">→</span></a>
          </aside>
        </section>

        <section className="gem-public-section" id="markets" aria-labelledby="markets-title">
          <div className="gem-public-section-heading">
            <div>
              <p className="gem-public-kicker">MARKET SNAPSHOT</p>
              <h2 id="markets-title">Public market data</h2>
              <p>Reference prices and 24-hour market activity from the displayed source. This is not an executable quote.</p>
            </div>
            <a href="/desk/live">Open live market view <span aria-hidden="true">→</span></a>
          </div>
          <MarketOverview />
        </section>

        <section className="gem-public-section" id="traders" aria-labelledby="traders-title">
          <div className="gem-public-section-heading">
            <div>
              <p className="gem-public-kicker">RESEARCH · NOT A SIGNAL</p>
              <h2 id="traders-title">Explore trader records</h2>
              <p>External rankings are screening leads only. The source and data limits stay visible beside the results.</p>
            </div>
            <a href="/opportunities">Open research workspace <span aria-hidden="true">→</span></a>
          </div>
          <TraderDiscoveryPanel />
        </section>

        <section className="gem-public-resources" aria-labelledby="resources-title">
          <div>
            <p className="gem-public-kicker">BEFORE YOU ACT</p>
            <h2 id="resources-title">Research first. Connect only when you’re ready.</h2>
            <p>Start with the market note, understand the risks, then connect your own exchange account through the account workspace.</p>
          </div>
          <div className="gem-public-resource-links">
            <a href="/desk/market-notes"><span>01</span><strong>Market notes</strong><small>Published context and source dates</small></a>
            <a href="/desk/countries/ng"><span>02</span><strong>Country information</strong><small>Access details and local disclosures</small></a>
            <a href="/account"><span>03</span><strong>Your account</strong><small>Sign in and manage your own connections</small></a>
          </div>
        </section>
      </main>

      <footer className="gem-public-footer" id="terms">
        <a className="gem-public-brand" href="/desk"><span className="gem-public-mark" aria-hidden="true">G</span><span>GEM <small>MARKET DESK</small></span></a>
        <p>Crypto assets are volatile; you can lose money. Information here is educational and may be incomplete. GEM does not custody customer funds or enable public automated trading or copy trading. Affiliate relationships may exist; venue terms apply.</p>
        <div><a href="/desk/market-notes">Market notes</a><a href="/desk/live">Live market</a><a href="/account">Account</a><a href="mailto:security@gemcybersecurityassist.com">Security contact</a></div>
      </footer>
    </div>
  );
}
