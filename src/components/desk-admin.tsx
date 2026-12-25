"use client";
import { useEffect, useState } from "react";
type Data = { codes?: any[]; receipts?: any[]; notes?: any[]; error?: string };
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
  return <div className="desk"><header className="desk-hero"><p className="eyebrow">Leonard only</p><h1>Desk Admin Ledger</h1><p className="lede">{msg}</p></header>
  <section className="panel"><h2>Create child code</h2><label>Parent code<input value={parent} onChange={e=>setParent(e.target.value.toUpperCase())}/></label><label>Child code<input value={child} onChange={e=>setChild(e.target.value.toUpperCase())} placeholder="PROMOTER1"/></label><button onClick={createChild}>Create child code</button><p>Root stays 7PSOT6. Child cannot detach.</p></section>
  <section className="grid">
    <article className="card"><span>CODES</span><h3>{data.codes?.length ?? 0}</h3><p>{(data.codes||[]).map(c=>`${c.code} ← ${c.parent_code||"ROOT"}`).join(", ")||"None loaded"}</p></article>
    <article className="card"><span>RECEIPTS</span><h3>{data.receipts?.length ?? 0}</h3><p>{(data.receipts||[]).map(r=>`${r.receipt_id}: ${r.gross_commission_usdt} USDT`).join(", ")||"None loaded"}</p></article>
    <article className="card"><span>NOTES</span><h3>{data.notes?.length ?? 0}</h3><p>{(data.notes||[]).map(n=>`${n.note_date}: ${n.decision}/${n.status}`).join(", ")||"None loaded"}</p></article>
  </section></div>;
}
