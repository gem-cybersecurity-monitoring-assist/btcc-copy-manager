"use client";
import { useState } from "react";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import "../desk.css"; import "../market.css";
export default function SharePage(){
  const [kind,setKind]=useState("receipt"); const [value,setValue]=useState("BTCC-COMMISSION-2026-001");
  const [pack,setPack]=useState<any>(null); const [msg,setMsg]=useState("");
  async function load(e:React.FormEvent){e.preventDefault();setMsg("");setPack(null);
    const q=kind==="receipt"?`receipt=${encodeURIComponent(value)}`:`code=${encodeURIComponent(value)}`;
    try{const r=await fetch(`/api/desk/share-pack?${q}`);const d=await r.json();
      if(d.pack)setPack(d.pack); else setMsg("No approved share pack for that record. Pending, paused, blocked or unapproved records return no pack.");
    }catch{setMsg("Share pack unavailable from this preview. No claim is made without an approved record.");}}
  return <GemMarketShell active="/desk/share">
    <PageHead eyebrow="Share" title="Approved share packs only"
      lead="Share text is generated only for active child codes under root 7PSOT6 and approved or paid receipts. No guaranteed income, no rebate percentage, admins never DM first."/>
    <section className="gm-section gm-list"><article>
      <form className="gm-form" onSubmit={load}>
        <label>Record type<select value={kind} onChange={e=>setKind(e.target.value)}><option value="receipt">Approved receipt</option><option value="code">Active child code</option></select></label>
        <label>Receipt ID or child code<input value={value} onChange={e=>setValue(e.target.value)} required/></label>
        <button className="gm-btn gm-btn-primary">Load approved pack</button>
      </form>
      {msg?<p role="status" className="gm-note">{msg}</p>:null}
      {pack?<><h2>{pack.title}</h2><p><a href={pack.link}>{pack.link}</a></p><pre className="gm-pre">{pack.card}</pre><p className="gm-note">{pack.noPromiseLine}</p><p className="gm-note">{pack.verifyLine}</p></>:null}
    </article></section>
  </GemMarketShell>;
}
