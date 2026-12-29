"use client";
import { useEffect, useState } from "react";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { MarketStrip } from "@/components/gem-market-live";
import { ACCOUNT_FLOW_STEPS, EXECUTION_GATE, profileProgress } from "../../../../../lib/gem-account-flow.ts";
import "../../desk.css";
import "../../market.css";
import { clearOtherAccountKeys, scopedKey } from "../../../../../lib/gem-local-scope.ts";

const GROUPS = [
  { id: "country", title: "Where are you building from?", options: ["Global", "Nigeria", "USA", "Other country"] },
  { id: "experience", title: "Your experience", options: ["New — learning first", "Some trading", "Experienced trader"] },
  { id: "instruments", title: "What do you want to follow?", options: ["Crypto", "Stocks & ETFs", "Crypto + stocks", "Event markets (preview)"] },
  { id: "goal", title: "Your goal", options: ["Learn and grow slowly", "Copy with $10 test first", "Promote and earn referral"] },
  { id: "risk", title: "Risk comfort", options: ["Low — capital first", "Medium — measured", "High — I understand loss"] },
  { id: "venue", title: "Your own account / wallet", options: ["BTCC", "Bitget", "Coinbase Wallet", "Phantom", "Invo", "Not connected yet"] },
] as const;

export default function ProfileBuildPage() {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [accountId, setAccountId] = useState<string | null>(null);
  useEffect(() => {
    // Account-scoped device storage: clear other accounts, load only own key.
    fetch("/api/account/status",{cache:"no-store"}).then(async r=>{
      const j = r.ok ? await r.json().catch(()=>({})) : {};
      const id = typeof j.accountId === "string" ? j.accountId : null;
      setAccountId(id);
      try {
        clearOtherAccountKeys(localStorage, id);
        if (id) setPicked(JSON.parse(localStorage.getItem(scopedKey("gem-profile-build", id)) || "{}"));
      } catch {}
      if (!r.ok) { setSaved("Sign in with a verified account to build your profile. Nothing is saved to GEM yet."); return; }
      const pr = await fetch("/api/profile",{cache:"no-store"});
      if (pr.ok) { const pj = await pr.json(); if (pj.profile) { const p={country:pj.profile.country,experience:pj.profile.experience,instruments:pj.profile.instruments,goal:pj.profile.goal,risk:pj.profile.risk,venue:pj.profile.venue}; setPicked(Object.fromEntries(Object.entries(p).filter(([,v])=>v))); setSaved(`Profile loaded — server state ${pj.profile.account_state ?? j.state}, progress ${pj.profile.progress ?? j.progress}%.`); } }
      else setSaved("Profile could not be read from GEM. Your choices stay on this device only until it loads.");
    }).catch(()=>setSaved("Account status unreachable. Choices stay on this device only; nothing was submitted."));
  }, []);
  const [saved,setSaved]=useState("");
  const done = Object.fromEntries(GROUPS.map((g) => [g.id, Boolean(picked[g.id])]));
  const progress = profileProgress(done);
  function pick(id: string, value: string) {
    const next = { ...picked, [id]: value };
    setPicked(next);
    try { if (accountId) localStorage.setItem(scopedKey("gem-profile-build", accountId), JSON.stringify(next)); } catch {}
    fetch("/api/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(next)}).then(async r=>{ setSaved(r.ok?"Profile saved to your verified account.":"Saved on this device only — sign in with a verified account to save it to GEM."); }).catch(()=>setSaved("Saved on this device only — connection unavailable."));
  }
  return (
    <GemMarketShell active="/desk/profile">
      <PageHead eyebrow="Complete your profile" title="Build your profile in live market data"
        lead="Account first, profile next, live Desk after — the market keeps moving beside your steps. GEM collects no ID, date of birth or address; verification happens at your own venue. Returning? Sign in again." />
      <div className="gm-hero-actions">
        <a className="gm-btn gm-btn-primary" href="/sign-up">Create account</a>
        <a className="gm-btn gm-btn-ghost" href="/sign-in">Sign in again</a>
      </div>
      <MarketStrip />{saved && <p role="status">{saved}</p>}
      <section className="gm-section" aria-label="Profile progress">
        <div className="gm-section-head"><div><p className="gm-eyebrow">Profile {progress.pct}%</p>
        <h2>{progress.ready ? "Profile ready — enter the live Desk" : `${progress.complete} of ${progress.total} steps done`}</h2></div></div>
        <div className="gm-profile-bar" role="progressbar" aria-valuenow={progress.pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress.pct}%` }} /></div>
        {GROUPS.map((g) => (
          <fieldset key={g.id} className="gm-profile-group">
            <legend>{g.title}</legend>
            <div className="gm-hero-actions">
              {g.options.map((o) => (
                <button key={o} type="button" aria-pressed={picked[g.id] === o}
                  className={picked[g.id] === o ? "gm-btn gm-btn-primary" : "gm-btn gm-btn-ghost"}
                  onClick={() => pick(g.id, o)}>{o}</button>
              ))}
            </div>
          </fieldset>
        ))}
        {progress.ready && (
          <div className="gm-hero-actions">
            <a className="gm-btn gm-btn-primary" href="/desk/live">Enter live Desk</a>
            <a className="gm-btn gm-btn-ghost" href="/desk/copy-traders">See trader profiles</a>
            <a className="gm-btn gm-btn-ghost" href="/desk/paper-journal">Paper Account · Paper Journal</a>
          </div>
        )}
        <p className="gm-terms">{EXECUTION_GATE.reason} Main Account = your authorized own-account view. Paper Account = Paper Journal, test money not earnings. Start only $10 with any trader; scale only after 20 closed trades net positive after fees, funding and profit-share plus review.</p>
      </section>
      <section className="gm-section gm-list" aria-label="How the flow works">
        <article><h2>The flow, step by step</h2>
          <ol>{ACCOUNT_FLOW_STEPS.map((s) => <li key={s.id}><strong>{s.title}.</strong> {s.body}</li>)}</ol>
        </article>
      </section>
    </GemMarketShell>
  );
}
