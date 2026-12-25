"use client";
import { useMemo, useState } from "react";

const pages = [
  ["Desk", "Branded home, security protocol, official links", "Start"],
  ["Start", "$10 test, test and understand first, disclosure", "Signal"],
  ["Signal", "Market Economy first: country economy, liquidity, liquidation, chart, confidence, no-trade", "Scorecard"],
  ["Scorecard", "Trader drawdown, leverage, follower PnL; unknown blocks", "Guardian"],
  ["Guardian", "$10 cap, TP/SL, max margin, kill switch", "Venue"],
  ["Venue", "BTCC, Bitget, MT5, Coinbase/Base, Invo, Phantom, Farcaster", "Journal"],
  ["Journal", "Proof League, fees, funding, profit-share, losers shown", "Rebate"],
  ["Rebate", "Root code, child code, override, receipt ledger", "Promoter"],
  ["Promoter", "User link, agent link, country captains, referral chain", "Desk"],
  ["Learn", "7-day risk academy, graduation boost", "Proof League"],
  ["Support", "Security help, impersonator report, official links", "Desk"],
  ["Admin", "Leonard only: approvals, audit log, kill switch", "Guardian"],
] as const;

const receipts = [
  { id: "BTCC-COMMISSION-2026", source: "BTCC settlement", amount: "3.70 USDT", status: "Verified commission earned" },
  { id: "PAPER-2026-12-25", source: "Paper journal", amount: "-1.89 USDT", status: "3 open, 0 closed, test money only" },
  { id: "HAOGOU-MIRROR", source: "Virtual $10 mirror", amount: "10.00 USDT", status: "0/20 closed, balance unchanged" },
];

export function GemCryptoDesk() {
  const [parent, setParent] = useState("GEMROOT");
  const [child, setChild] = useState("");
  const [dd,setDd]=useState(""); const [lev,setLev]=useState(""); const [fp,setFp]=useState("");
  const verdict = (!dd||!lev||!fp) ? "WATCH — unknown risk blocks eligible" : (Number(dd)<=20 && Number(lev)<=10 && Number(fp)>0) ? "PASS — Guardian $10 cap, TP60/SL30" : "REJECT — risk too high";
  const chain = useMemo(() => [parent || "GEMROOT", child || "CHILD-CODE", "USER"].join(" → "), [parent, child]);
  return (
    <div className="desk">
      <header className="desk-hero">
        <p className="eyebrow">GEM Cybersecurity-Monitoring Assist</p>
        <h1>GEM Crypto Desk</h1>
        <p className="lede">Unified online crypto platform. Mitigate risk of losing. Test and understand first. $10 start, genuine rebate benefit, no false-hope hook.</p>
        <div className="actions">
          <a href="/copy-center/unified">Open Copy Center</a><a href="#start">Start</a><a href="#scorecard">Scorecard</a><a href="#proof">Proof</a><a href="#terms">Terms</a><a href="/desk/admin">Admin</a>
          <a href="https://partner.btcc.com/us/c/7PSOT6">BTCC user link</a>
          <a href="https://partner.btcc.com/us/b/7PSOT6">BTCC agent link</a>
        </div>
        <p className="disclosure">Affiliate disclosure: GEM may earn commission. No custody, no guaranteed profit, no public auto-copy.</p>
      </header>

      <section className="split" aria-label="Two engines">
        <article className="panel">
          <h2>Viral engine</h2>
          <p>People recommending people: root code, child code, promoters, country captains, instant rebate receipt, share cards. Fast spread, genuine benefit.</p>
        </article>
        <article className="panel">
          <h2>Asset-return engine</h2>
          <p>Bring back assets and value in a given time: $10 test, Market Economy, scorecard, Guardian, Proof League, receipt and rebate. No false-hope hook.</p>
        </article>
      </section>

      <section aria-labelledby="flow">
        <h2 id="flow">One-dimension automated flow</h2>
        <div className="grid">
          {pages.map(([name, job, next], i) => (
            <article className="card" key={name}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h3>{name}</h3><p>{job}</p><strong>Hands to {next}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="split">
        <article className="panel">
          <h2>Root promo code</h2>
          <p>Your code is root. Child code spreads, parent override and root override stay recorded. Child codes are created only inside GEM ledger and cannot detach.</p>
          <label>Root code<input value={parent} onChange={(e) => setParent(e.target.value.toUpperCase())} /></label>
          <label>Child code<input value={child} placeholder="PROMOTER1" onChange={(e) => setChild(e.target.value.toUpperCase())} /></label>
          <p className="chain">{chain}</p>
        </article>
        <article className="panel">
          <h2>Security infrastructure</h2>
          <ul>
            <li>Admins never DM first; never ask seed, private key, password or OTP.</li>
            <li>Read-only first, least-privilege bots, official pinned links only.</li>
            <li>Unknown risk blocks eligible. Audit log, kill switch, backup admin.</li>
            <li>Privacy protection, anti-impersonator, incident response.</li>
          </ul>
        </article>
      </section>

      <section className="panel">
        <h2>Market Economy note</h2>
        <p>Expert flow: economic situation → liquidity → liquidation risk → chart insight → trade / watch / no-trade. Country pack adds language, rules, payment access, currency and risk warnings.</p>
        <p>Status: draft system built; daily note publishes only after Leonard approval.</p>
      </section>

      <section className="grid" aria-label="Public pages">
        <article className="card" id="start"><span>START</span><h3>Start Here</h3><p>$10 test. Test and understand first. Affiliate disclosure. No custody.</p><strong>Hands to Signal</strong></article>
        <article className="card" id="learn"><span>LEARN</span><h3>Academy</h3><p>7-day risk course: economy, liquidity, liquidation, sizing, journal.</p><strong>Hands to Proof League</strong></article>
        <article className="card" id="scorecard"><span>SCORECARD</span><h3>Trader Scorecard</h3><p>Drawdown, leverage, follower PnL, consistency. Unknown risk blocks eligible.</p><strong>Hands to Guardian</strong></article>
        <article className="card" id="proof"><span>PROOF</span><h3>Proof League</h3><p>20 closed trades, fees, funding, profit-share, losers shown, receipts first.</p><strong>Hands to Rebate</strong></article>
        <article className="card" id="support"><span>SUPPORT</span><h3>Support / Security</h3><p>Official links only. Report impersonators. Admins never DM first.</p><strong>Hands to Desk</strong></article>
      </section>

      <section className="panel" id="terms"><h2>Terms, privacy and risk</h2><p>Education and tools only, not financial advice. Crypto is volatile; you can lose money. Test with $10 first, understand before scaling. GEM may earn affiliate commission; rebate terms publish only after broker confirmation. No custody, no public auto-copy, no guaranteed profit. Privacy: collect only what ledger/support needs; never seed phrase, private key, password or OTP.</p></section>

      <section className="panel"><h2>Scorecard + Guardian check</h2><label>Drawdown %<input value={dd} onChange={e=>setDd(e.target.value)} placeholder="unknown"/></label><label>Leverage x<input value={lev} onChange={e=>setLev(e.target.value)} placeholder="unknown"/></label><label>Follower PnL USDT<input value={fp} onChange={e=>setFp(e.target.value)} placeholder="unknown"/></label><p className="chain">{verdict}</p><p>Guardian: $10 max, BTCUSDT first, copy-ongoing OFF, Auto Update OFF, kill switch.</p></section>

      <section className="grid" aria-label="Venue status">
        {[["BTCC","Affiliate verified, copy prepared, not activated"],["Bitget","Read-only verified, $0.32 equity last check"],["MT5","Saved profile, bridge not live"],["Coinbase/Base","allianceforward.base.eth monitoring"],["Invo","@crispybotcharger monitoring"],["Phantom","Monitoring only"],["Farcaster","Discovery monitoring only"]].map(([n,st])=><article className="card" key={n}><span>VENUE</span><h3>{n}</h3><p>{st}</p><strong>Hands to Journal</strong></article>)}
      </section>

      <section className="panel"><h2>Journal / Proof League</h2><p>Paper journal: 3 open, 0 closed, -1.89 USDT net entry costs + funding, exit costs uncharged. 好犬 mirror: 0/20 closed, virtual 10 USDT unchanged.</p><p>Proof gate: 20 closed trades net positive after fees, funding, profit-share + Leonard review before scale.</p></section>

      <section className="split"><article className="panel"><h2>Promoter pack</h2><p>Share card carries root + child code. Promoter earns own share, parent override, root override always. First-trade check, caps, anti-fraud clawback.</p><p className="chain">GEMROOT 7PSOT6 → {child || "CHILD-CODE"} → USER</p></article><article className="panel"><h2>Country pack</h2><p>One unified core, country access/settings: language, rules, payment access, currency, income/economic notes, risk warnings. Nigeria first, then country captains.</p></article></section>

      <section aria-labelledby="receipts">
        <h2 id="receipts">Receipts and proof</h2>
        <div className="grid">
          {receipts.map((r) => <article className="card" key={r.id}><span>{r.id}</span><h3>{r.amount}</h3><p>{r.source}</p><strong>{r.status}</strong></article>)}
        </div>
        <p>Receipt rule: source record first, publish second. No invented receipt.</p>
        <p className="chain">Telegram dry-run: GEM RECEIPT · BTCC-COMMISSION-2026 · 3.70 USDT · Root 7PSOT6 · recorded</p>
      </section>
    </div>
  );
}
