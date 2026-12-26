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
  { id: "BTCC-COMMISSION-2026", venue: "BTCC", source: "BTCC affiliate settlement — first receipt / format example", amount: "3.70 USDT", date: "Recorded 2026-12-23", chain: "Root 7PSOT6 → child: none recorded → user activity", status: "Recorded — verified commission; rebate terms not published" },
  { id: "PAPER-2026-12-25", venue: "Paper journal", source: "Donchian + funding-maker paper test — not earnings", amount: "-1.89 USDT", date: "Checked 2026-12-25", chain: "No code chain — test record only", status: "3 open, 0 closed, exit costs uncharged" },
  { id: "HAOGOU-MIRROR", venue: "BTCC virtual mirror", source: "Virtual $10 mirror — not a live copy, not earnings", amount: "10.00 USDT virtual", date: "Checked 2026-12-25", chain: "Root 7PSOT6 reference only — no activation", status: "0/20 closed, virtual balance unchanged" },
];

export function GemCryptoDesk() {
  const [parent, setParent] = useState("7PSOT6");
  const [child, setChild] = useState("");
  const [dd,setDd]=useState(""); const [lev,setLev]=useState(""); const [fp,setFp]=useState("");
  const verdict = (!dd||!lev||!fp) ? "WATCH — unknown risk blocks eligible" : (Number(dd)<=20 && Number(lev)<=10 && Number(fp)>0) ? "PASS — Guardian $10 cap, TP60/SL30" : "REJECT — risk too high";
  const chain = useMemo(() => [parent || "7PSOT6", child || "CHILD-CODE", "USER"].join(" → "), [parent, child]);
  const shareCode = child || "CHILD-CODE";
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

      <section className="panel" id="proof-league"><h2>Journal / Proof League — receipt format</h2><p>Every public receipt shows: receipt ID, venue/source, amount, date recorded, status, and root/child chain. Missing field = not proof. Losers and costs are shown beside wins; paper and virtual records are labelled test money, never earnings.</p><ol><li><strong>Record:</strong> source settlement or journal entry exists first.</li><li><strong>Check:</strong> amount, fees, funding and profit-share are separated; unknown stays blank.</li><li><strong>Approve:</strong> Leonard reviews before any public claim or payout.</li><li><strong>Publish:</strong> receipt ID and chain are shown; private account details never are.</li></ol><p>Paper journal: 3 open, 0 closed, -1.89 USDT net entry costs + funding, exit costs uncharged. 好犬 mirror: 0/20 closed, virtual 10 USDT unchanged.</p><p><strong>Proof gate:</strong> scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review. Before 20/20, the honest label is testing — not proven.</p></section>

      <section className="panel" id="promoter"><h2>Promoter pack — how the money flows</h2><p className="chain">Root 7PSOT6 → {shareCode} → USER</p><ol><li><strong>Root:</strong> 7PSOT6 is Leonard/GEM root code. It stays at the top of every chain recorded in the GEM ledger.</li><li><strong>Child:</strong> a promoter receives a child code under a parent. The child can recommend people, but cannot detach from the root chain.</li><li><strong>User:</strong> the new person joins through the official link/code, keeps custody of their own account and funds, and decides their own trades. GEM never holds user money.</li><li><strong>Who pays whom:</strong> if the venue pays affiliate commission on eligible activity, the venue is the payer — not the user paying GEM a separate fee. GEM records the settlement, then any promoter/parent/root share is calculated only from money actually received.</li><li><strong>Rebate:</strong> a user rebate, if offered, comes out of that same received commission. It is not extra money created by GEM, and no rebate percentage is published until the venue confirms it in writing.</li><li><strong>Receipt proof:</strong> every earning or rebate claim needs a source record first — receipt ID, source, amount, code chain and status — then it can be shown. No receipt, no claim.</li></ol><p>No guaranteed income, no guaranteed profit, no false-hope hook. A promoter must never promise earnings, pressure deposits, trade for another person, or ask for seed phrase, private key, password or OTP.</p></section>

      <section className="split" aria-label="Country packs">
        <article className="panel"><h2>Country pack — Nigeria first</h2><ul><li><strong>Language:</strong> plain English first; local-language explanations only when reviewed, never machine-guessed financial terms.</li><li><strong>Payment access:</strong> confirm the user's own lawful funding route and venue eligibility before any deposit; never use another person's bank, card or account.</li><li><strong>Risk warnings:</strong> naira/dollar moves, transfer delays, fees and scams can change the real result. Start with the $10 test only after understanding; borrowed money is never trading money.</li><li><strong>Economy effect:</strong> inflation, interest rates, dollar strength, fuel/energy costs and money flow affect risk appetite and liquidity; thin liquidity can mean faster liquidations, so Market Economy can say watch or no-trade.</li><li><strong>Captain rule:</strong> a Nigeria captain explains and reports impersonators; they do not hold funds, promise returns or give personal financial advice.</li></ul></article>
        <article className="panel"><h2>Country pack — USA</h2><ul><li><strong>Language:</strong> plain U.S. English, with affiliate disclosure and risk warning on every share card.</li><li><strong>Payment access:</strong> user checks state/venue eligibility, tax records and their own bank/card rules before funding; no VPN or false residency to bypass restrictions.</li><li><strong>Risk warnings:</strong> crypto is volatile and may not be suitable; leverage can liquidate quickly. Education/tools only, not financial advice.</li><li><strong>Economy effect:</strong> Federal Reserve rates, dollar strength, jobs/inflation data and market liquidity affect digital-asset risk; the daily note checks economy before chart.</li><li><strong>Captain rule:</strong> a USA captain shares official links only, keeps records, and escalates impersonators/support issues to GEM.</li></ul></article>
      </section>

      <section className="split" aria-label="Anti-fraud and share cards">
        <article className="panel"><h2>Anti-fraud / impersonator rules</h2><ul><li>Official links only from this Desk page; check the code chain reads Root 7PSOT6 before joining.</li><li>Admins never DM first and never ask seed phrase, private key, password, OTP or remote access.</li><li>Reject anyone promising guaranteed profit, asking you to send money to a personal wallet, or telling you to hide activity from your bank.</li><li>Fake receipts, self-referral abuse, wash activity or stolen identity can void promoter credit after review.</li><li>Report impersonators with screenshot, username, link and time; do not argue or send them money to “verify”.</li></ul></article>
        <article className="panel"><h2>Share-card text templates</h2><p className="chain">GEM Crypto Desk — test and understand first. $10 test, Market Economy, scorecard, Guardian, receipt proof. Root 7PSOT6 → {shareCode}. No guaranteed profit. Official link only.</p><p className="chain">Nigeria: learn before you risk. Economy → liquidity → liquidation risk → chart → trade/watch/no-trade. Root 7PSOT6 → {shareCode}. Admins never DM first.</p><p className="chain">USA: education and tools, not financial advice. Check eligibility, disclose affiliate commission, keep your own custody. Root 7PSOT6 → {shareCode}.</p><p>Templates are drafts for Leonard approval before public posting. No Telegram posting from this page.</p></article>
      </section>

      <section className="split" id="support-security" aria-label="Support and security flow">
        <article className="panel"><h2>Support / Security — official route only</h2><ol><li><strong>Start from this Desk page.</strong> Use only links shown here; check BTCC links carry code 7PSOT6 before you join.</li><li><strong>Admins never DM first.</strong> Anyone messaging first claiming to be GEM support is treated as an impersonator until verified here.</li><li><strong>Never send secrets.</strong> GEM will never ask for seed phrase, private key, password, OTP, screen-share or remote access — stop and report if asked.</li><li><strong>No personal-wallet payments.</strong> GEM does not collect user trading funds; you keep custody in your own venue/wallet account.</li></ol></article>
        <article className="panel"><h2>Report an impersonator</h2><ol><li>Do not reply, click, deposit or send money to “verify”.</li><li>Save screenshot, username/handle, profile link, message link and time.</li><li>Email the evidence to <a href="mailto:security@gemcybersecurityassist.com">security@gemcybersecurityassist.com</a> or <a href="mailto:Admin@gemcybersecurityassist.com">Admin@gemcybersecurityassist.com</a>. Email/text only — GEM does not take support calls.</li><li>GEM reviews, warns through official channels when verified, and records the case; do not expect a call-back.</li></ol><p>If you already sent secrets or money: stop, move remaining funds to a fresh wallet you control, change passwords from a clean device, enable hardware/app 2FA, and contact the venue/bank immediately.</p></article>
      </section>

      <section aria-labelledby="receipts">
        <h2 id="receipts">Receipts and proof</h2>
        <div className="grid">
          {receipts.map((r) => <article className="card" key={r.id}><span>RECEIPT {r.id}</span><h3>{r.amount}</h3><p><strong>Venue:</strong> {r.venue}</p><p>{r.source}</p><p><strong>Date:</strong> {r.date}</p><p><strong>Chain:</strong> {r.chain}</p><strong>{r.status}</strong></article>)}
        </div>
        <p>Receipt rule: source record first, publish second. No invented receipt, no cropped winner-only proof, no rebate percentage until the venue confirms it in writing.</p>
        <p className="chain">Telegram dry-run: GEM RECEIPT · BTCC-COMMISSION-2026 · 3.70 USDT · Root 7PSOT6 · recorded</p>
      </section>
    </div>
  );
}
