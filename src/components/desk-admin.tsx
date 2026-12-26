"use client";
import { useEffect, useState } from "react";
type Data = { codes?: any[]; receipts?: any[]; notes?: any[]; audit?: any[]; auditAvailable?: boolean; error?: string };
export function DeskAdmin() {
  const [data, setData] = useState<Data>({}); const [msg, setMsg] = useState("Loading owner ledger…");
  const [child, setChild] = useState(""); const [parent, setParent] = useState("7PSOT6");
  async function load() { const r = await fetch("/api/desk/ledger"); const j = await r.json().catch(() => ({})); setData(j); setMsg(r.ok ? "Owner ledger loaded." : "Owner sign-in required or ledger unavailable."); }
  useEffect(() => { load(); }, []);
  async function createChild() {
    const code = child.trim().toUpperCase(); if (!code) return;
    const r = await fetch("/api/desk/ledger", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "codes", row: { code, parent_code: parent, root_code: "7PSOT6", status: "active" } }) });
    setMsg(r.ok ? `Child code ${code} created under ${parent}, root 7PSOT6.` : "Child code not created. Check owner sign-in / duplicate code."); if (r.ok) load();
  }
  async function create(kind:string,row:any){const r=await fetch("/api/desk/ledger",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,row})});setMsg(r.ok?kind+" record created.":"Create failed. Check owner sign-in / duplicate.");if(r.ok)load();}
  async function setStatus(kind:string,id:string,status:string){const r=await fetch("/api/desk/ledger",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,id,status})});setMsg(r.ok?`${kind} ${status}.`:"Update failed. Check owner sign-in.");if(r.ok)load();}
  return <div className="desk"><header className="desk-hero"><p className="eyebrow">Leonard only</p><h1>Desk Admin Ledger</h1><p className="lede">{msg}</p></header>
  <section className="panel"><h2>Create child code</h2><label>Parent code<input value={parent} onChange={e=>setParent(e.target.value.toUpperCase())}/></label><label>Child code<input value={child} onChange={e=>setChild(e.target.value.toUpperCase())} placeholder="PROMOTER1"/></label><button onClick={createChild}>Create child code</button><p>Root stays 7PSOT6. Child cannot detach.</p></section>
  <section className="grid">
    <article className="card"><span>CODES</span><h3>{data.codes?.length ?? 0}</h3><p>{(data.codes||[]).map(c=>`${c.code} ← ${c.parent_code||"ROOT"}`).join(", ")||"None loaded"}</p></article>
    <article className="card"><span>RECEIPTS</span><h3>{data.receipts?.length ?? 0}</h3><p>{(data.receipts||[]).map(r=>`${r.receipt_id}: ${r.gross_commission_usdt} USDT`).join(", ")||"None loaded"}</p></article>
    <article className="card"><span>NOTES</span><h3>{data.notes?.length ?? 0}</h3><p>{(data.notes||[]).map(n=>`${n.note_date}: ${n.decision}/${n.status}`).join(", ")||"None loaded"}</p></article>
  </section>
  <section className="panel"><h2>Approvals</h2>{(data.receipts||[]).map(r=><p key={r.id}>{r.receipt_id} — {r.status} <button onClick={()=>setStatus("receipts",r.id,"approved")}>Approve receipt</button> <button onClick={()=>setStatus("receipts",r.id,"paid")}>Mark paid</button></p>)}{(data.notes||[]).map(n=><p key={n.id}>{n.note_date} note — {n.status} <button onClick={()=>setStatus("notes",n.id,"approved")}>Approve note</button> <button onClick={()=>setStatus("notes",n.id,"published")}>Publish note</button></p>)}</section><section className="panel"><h2>Audit log</h2>{data.auditAvailable === false ? <p>Audit table not applied yet — actions still work; apply migration with Leonard approval to start recording.</p> : (data.audit||[]).length ? (data.audit||[]).slice(0,20).map(a=><p key={a.id}>{a.created_at} — {a.action} — {a.entity_table} {a.entity_id||""} by {a.actor_label}</p>) : <p>No audit entries yet.</p>}</section><section className="panel"><h2>Create records</h2><button onClick={()=>create("receipts",{receipt_id:"RECEIPT-"+Date.now(),user_code:"7PSOT6",root_code:"7PSOT6",source:"Manual source record required",status:"recorded"})}>Create receipt draft</button> <button onClick={()=>create("notes",{note_date:new Date().toISOString().slice(0,10),economy:"Check country economy, rates, dollar, risk appetite",liquidity:"Check liquidity depth, spread, volume",liquidation_risk:"Check crowded leverage and liquidation clusters",chart_insight:"Chart only after economy/liquidity/liquidation agree",decision:"watch",status:"draft"})}>Generate Market Economy draft</button></section></div>;
}
