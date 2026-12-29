import { scoreTrader, type TraderProfile } from "../../lib/desk-scorecard.ts";
import { traderSlug } from "../../lib/desk-trader-detail.ts";
import { LEADERBOARD_RIGHTS_HOLD } from "../../lib/gem-leaderboard-hold.ts";

const fmt = (v: number | null, suffix = "") => (v == null ? "â€”" : `${v.toLocaleString("en-US")}${suffix}`);

export function VerdictPill({ verdict }: { verdict: string }) {
  return <span className={`gm-pill gm-pill-${verdict.toLowerCase()}`}>{verdict}</span>;
}

export function TraderCard({ trader }: { trader: TraderProfile }) {
  const { verdict, reasons } = scoreTrader(trader);
  const initials = trader.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "GT";
  return (
    <article className="gm-trader-card">
      <header>
        {trader.avatarUrl ? <span className="gm-avatar-wrap"><img className="gm-avatar" src={trader.avatarUrl} alt={`${trader.name} profile picture`} /><small className="gm-avatar-label">Sourced profile photo</small></span> : <span className="gm-avatar-wrap"><span className="gm-avatar" aria-hidden="true">{initials}</span><small className="gm-avatar-label">Initials avatar — no verified profile photo on record</small></span>}
        <div>
          <h3>{trader.name}</h3>
          <p>{trader.handle ?? "Handle —"} · {trader.venue} Â· {trader.pairs}</p>
        </div>
        <VerdictPill verdict={verdict} />
      </header>
      <dl className="gm-stat-grid">
        <div><dt>Max drawdown</dt><dd>{fmt(trader.drawdownPct, "%")}</dd></div>
        <div><dt>Leverage</dt><dd>{fmt(trader.leverageMax, "x")}</dd></div>
        <div><dt>Follower PnL</dt><dd>{trader.followerPnlUsdt == null ? "â€”" : `${fmt(trader.followerPnlUsdt)} USDT`}</dd></div>
        <div><dt>Profit-share</dt><dd>{fmt(trader.profitSharePct, "%")}</dd></div>
        <div><dt>History</dt><dd>{fmt(trader.historyDays, " days")}</dd></div>
        <div><dt>Followers</dt><dd>{trader.followers == null ? "—" : trader.followers.toLocaleString("en-US")}</dd></div><div><dt>Strategy</dt><dd>{trader.strategy ?? trader.pairs}</dd></div><div><dt>Losses</dt><dd>{trader.losses ?? (trader.drawdownPct == null ? "—" : `Max drawdown ${trader.drawdownPct}%`)}</dd></div><div><dt>Costs</dt><dd>{trader.costs ?? (trader.profitSharePct == null ? "—" : `Profit-share ${trader.profitSharePct}% + venue fees/funding`)}</dd></div><div><dt>Proof gate</dt><dd>0/20 trades</dd></div>
      </dl>
      <p className="gm-note">{trader.note}</p>
      <p className="gm-checked">{trader.checkedAt}. Unknown fields stay blank â€” unknown risk is never scored as safe.</p>
      <div className="gm-card-actions">
        <a className="gm-btn gm-btn-ghost" href={`/desk/traders/${traderSlug(trader)}`}>View profile</a>
        <button className="gm-btn gm-btn-primary" type="button" disabled={verdict !== "PASS" || LEADERBOARD_RIGHTS_HOLD}
          title={verdict === "PASS" ? "Prepare a $10 test" : reasons.join("; ")}>
          {LEADERBOARD_RIGHTS_HOLD ? "Copy locked — rights hold" : verdict === "PASS" ? "Prepare $10 copy" : "Copy locked — Guardian"}
        </button>
      </div>
      {verdict !== "PASS" ? <p className="gm-lock-reason">{reasons.join(" Â· ")}</p> : null}
    </article>
  );
}

export function ProofStrip() {
  return (
    <section className="gm-proof" aria-label="Proof">
      <div>
        <p className="gm-eyebrow">Proof, not promises</p>
        <h2>Root 7PSOT6 Â· first receipt 3.70 USDT</h2>
        <p>BTCC commission receipt BTCC-COMMISSION-2026-001 is recorded in the GEM ledger. Paper journal results are test money, labelled as such, and losers are shown. No receipt, no claim.</p>
      </div>
      <div className="gm-proof-stats">
        <div><strong>7PSOT6</strong><span>Root code</span></div>
        <div><strong>3.70 USDT</strong><span>Proven receipt</span></div>
        <div><strong>0/20</strong><span>Proof trades</span></div>
        <div><strong>$10</strong><span>Paper cap · simulated</span></div>
      </div>
      <a className="gm-btn gm-btn-ghost" href="/desk/proof">View proof</a>
    </section>
  );
}

export function ControlsSection() {
  const controls = [
    ["$10 Paper cap", "Paper-test with only $10 in simulated funds per trader. Scale the paper record only after 20 closed trades net positive after fees, funding and profit-share, plus review. Real execution remains subject to a separate approval."],
    ["Guardian gates", "Reject drawdown over 20%, leverage over 10x, follower PnL at or below zero, profit-share over 30%. Unknowns are WATCH."],
    ["Pause and stop", "Copy settings prepared with TP 60% / SL 30%, copy-ongoing and Auto Update OFF. You confirm in your own venue account."],
    ["No custody", "Your money stays in your own venue or wallet account. GEM scores, checks, prepares and proves â€” GEM never holds your funds."],
    ["Route before confirm", "Venue route, fees, slippage risk and eligibility are shown before any prepare or confirm step. Nothing activates from this site."],
    ["Signal Bot V3", "Paper/testnet only until Leonard separately approves a live release after proof. Paper results are not earnings."],
  ] as const;
  return (
    <section className="gm-section" aria-label="Controls">
      <div className="gm-section-head"><div><p className="gm-eyebrow">Controls</p><h2>Risk controls before any copy</h2></div>
      <a href="/desk/security">Security page â†’</a></div>
      <div className="gm-control-grid">
        {controls.map(([title, body]) => (
          <article key={title} className="gm-control-card"><h3>{title}</h3><p>{body}</p></article>
        ))}
      </div>
    </section>
  );
}
