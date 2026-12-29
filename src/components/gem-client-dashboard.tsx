"use client";
import { useEffect, useState } from "react";
import { MarketStrip } from "@/components/gem-market-live";
type Status={state?:string;progress?:number;nextRoute?:string;emailVerified?:boolean};
const SECTIONS=["Overview","Portfolio","Orders","Activity","Guardian","Copy Center","Markets","Connections","Security"] as const;
export function GemClientDashboard(){
 const [status,setStatus]=useState<Status|null>(null);const [err,setErr]=useState("");
 useEffect(()=>{fetch("/api/account/status",{cache:"no-store"}).then(async r=>{
   if(r.status===401){window.location.assign("/sign-in");return;}
   const j=await r.json().catch(()=>({}));
   if(!r.ok){setErr(j.error||"Account status unavailable. Nothing is shown as verified.");return;}
   if(j.state!=="active"&&j.state!=="owner"){window.location.assign(j.nextRoute||"/sign-in");return;}
   setStatus(j);
 }).catch(()=>setErr("Account status could not be checked. Dashboard stays locked."));},[]);
 if(err) return <main style={S.main}><h1>Client dashboard locked</h1><p role="alert">{err}</p><a style={S.link} href="/sign-in">Sign in</a></main>;
 if(!status) return <main style={S.main}><p role="status">Checking your verified account…</p></main>;
 return <main style={S.main}>
  <header style={S.head}><div><p style={S.eyebrow}>GEM CRYPTO DESK · CLIENT ACCOUNT</p><h1 style={S.h1}>Investment &amp; portfolio dashboard</h1>
  <p style={S.muted}>Market showcase is gone inside your account. Your money stays in your own venue/wallet — GEM holds no custody and never asks seed phrase, private key or OTP.</p></div>
  <div style={S.badge}>State: {status.state} · Profile {status.progress??0}% · Email {status.emailVerified?"verified":"not verified"}{" "}
  <button type="button" style={S.signOut} onClick={async()=>{try{await fetch("/api/auth/logout",{method:"POST"});}catch{} window.location.assign("/sign-in");}}>Sign out</button></div></header>
  <nav aria-label="Client dashboard" style={S.nav}>{SECTIONS.map(s=><a key={s} style={S.navA} href={"#"+s.toLowerCase().replace(" ","-")}>{s}</a>)}</nav>
  <section id="overview" style={S.card}><h2>Overview</h2><p style={S.muted}>No venue/wallet connected yet, so equity, cash and P&amp;L are honestly blank — never sample balances. Connect read-only first in Connections.</p></section>
  <section id="portfolio" style={S.card}><h2>Portfolio</h2><p style={S.muted}>Positions, average cost, realised/unrealised P&amp;L, fees and funding appear only from your connected venue/wallet records.</p></section>
  <section id="orders" style={S.card}><h2>Orders</h2><p style={S.muted}>No GEM orders. Leader event, GEM intent, venue order and fill stay separate records; unknown stays unknown, never blind-retried.</p></section>
  <section id="activity" style={S.card}><h2>Activity / Ledger</h2><p style={S.muted}>Deposits, withdrawals, trades, fees, funding and rebates trace to venue/wallet records once connected.</p></section>
  <section id="guardian" style={S.card}><h2>Guardian — inside your account only</h2>
   <p><strong>WATCH — no trader recommended.</strong> Captured third-party trader records are withheld until display rights are confirmed in writing. Unknown drawdown, leverage, follower P&amp;L or profit-share blocks PASS.</p>
   <p style={S.muted}>Gates: reject drawdown &gt;20%, leverage &gt;10x, follower P&amp;L ≤0, profit-share &gt;30%; history &lt;90 days WATCH. First copy $10 in your own venue, scale only after 20 closed trades net positive after fees/funding/profit-share plus review. Copy stays locked.</p></section>
  <section id="copy-center" style={S.card}><h2>Copy Center</h2><p style={S.muted}>No active copy. Activation is never one-tap here; review settings, worst drawdown in plain dollars, and confirm in your own venue. Public auto-copy is closed.</p></section>
  <section id="markets" style={S.card}><h2>Markets — realtime with provenance</h2><MarketStrip/></section>
  <section id="connections" style={S.card}><h2>Connections &amp; money movement</h2>
   <p style={S.muted}>Exchange/wallet connection and money movement live here, not on the public market page. Read-only first; never transfer/withdraw permission; external WalletConnect/Phantom keys stay in your wallet. Create-wallet-with-GEM and partner KYC are not live yet — labelled honestly, no deposit to GEM, no float.</p></section>
  <section id="security" style={S.card}><h2>Security &amp; verification</h2>
   <p style={S.muted}>Email verification is shown above. Partner KYC (ID/selfie only inside the regulated partner, GEM stores status only) is not yet connected, so trading permission is not claimed. Owner Admin is separate, server-enforced with MFA, and never shown to clients.</p></section>
 </main>;
}
const S:Record<string,React.CSSProperties>={
 main:{background:"#0a0a0c",color:"#f5f5f7",minHeight:"100vh",maxWidth:980,margin:"0 auto",padding:"28px 18px 80px",fontFamily:"system-ui,sans-serif"},
 head:{display:"flex",justifyContent:"space-between",gap:16,flexWrap:"wrap",alignItems:"flex-start"},
 eyebrow:{color:"#22e66e",letterSpacing:2,fontSize:12,fontWeight:800},h1:{fontSize:34,margin:"6px 0"},
 muted:{color:"#b8b8c0",lineHeight:1.6},badge:{border:"1px solid #2a2a30",borderRadius:999,padding:"8px 14px",background:"#17171b"},
 nav:{display:"flex",gap:8,flexWrap:"wrap",margin:"20px 0"},navA:{color:"#f5f5f7",border:"1px solid #2a2a30",borderRadius:999,padding:"8px 14px",textDecoration:"none",background:"#17171b"},
 card:{background:"#17171b",border:"1px solid #2a2a30",borderRadius:18,padding:20,margin:"14px 0"},link:{color:"#22e66e"},
 signOut:{background:"transparent",color:"#f5f5f7",border:"1px solid #2a2a30",borderRadius:999,padding:"6px 12px",cursor:"pointer"}};
