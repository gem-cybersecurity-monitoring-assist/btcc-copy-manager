"use client";
import { useState } from "react";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import "../desk.css"; import "../market.css";
export default function PromoterPage(){
  const [msg,setMsg]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault(); setBusy(true); setMsg("");
    const f=new FormData(e.currentTarget);
    const body={handle:String(f.get("handle")||""),country:String(f.get("country")||""),channel:String(f.get("channel")||""),audience:String(f.get("audience")||""),website:String(f.get("website")||"")};
    try{const r=await fetch("/api/desk/promoter-application",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
      const d=await r.json(); setMsg(d.message||d.error||"Application received for owner review. No payout or code is promised.");
    }catch{setMsg("Application could not be sent from this preview. Nothing was promised or recorded as approved.");}
    setBusy(false);
  }
  return <GemMarketShell active="/desk/promoter">
    <PageHead eyebrow="Promoter" title="Apply for a child code under root 7PSOT6"
      lead="Human promoters only. Application is owner-reviewed; approval, terms, rebate percentage, float and payout are not promised. Any share is calculated only from commission actually received, if venue terms confirm it in writing."/>
    <section className="gm-section gm-list"><article>
      <h2>How money would flow, plainly</h2>
      <p>If a venue pays affiliate commission on eligible activity, the venue pays GEM. The user does not pay GEM a separate promoter fee. Promoter, parent and root shares, if approved, come only from that received commission. No receipt, no claim.</p>
      <form className="gm-form" onSubmit={submit}>
        <label>Handle<input name="handle" required autoComplete="off" placeholder="your public handle"/></label>
        <label>Country<input name="country" required placeholder="Nigeria / USA / other"/></label>
        <label>Channel<select name="channel" required><option value="">Choose channel</option><option>Telegram</option><option>WhatsApp</option><option>X</option><option>Community</option><option>Other</option></select></label>
        <label>Audience<textarea name="audience" rows={3} placeholder="Who you reach and how you will share responsibly"/></label>
        <label>Website or profile link<input name="website" type="url" placeholder="https://"/></label>
        <button className="gm-btn gm-btn-primary" disabled={busy}>{busy?"Sending…":"Apply for owner review"}</button>
        {msg?<p role="status" className="gm-note">{msg}</p>:null}
      </form>
    </article></section>
  </GemMarketShell>;
}
