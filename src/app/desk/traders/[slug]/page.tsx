import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { VerdictPill } from "@/components/gem-market-cards";
import { traderBySlug, traderDetail, traderDetailSlugs } from "../../../../../lib/desk-trader-detail.ts";
import "../../desk.css";
import "../../market.css";
import { deskMetadata } from "../../../../../lib/desk-seo.ts";
import { LEADERBOARD_RIGHTS_HOLD } from "../../../../../lib/gem-leaderboard-hold.ts";

export function generateStaticParams(){return traderDetailSlugs().map((slug)=>({slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params; const t=traderBySlug(slug);
  return t?{...deskMetadata(`/desk/traders/${slug}`),title:`${t.venue} / ${t.name} — GEM Trader Profile`}:{title:"Trader not found — GEM Crypto Desk",robots:{index:false}};
}
const fmt=(v:number|null,s="")=>v==null?"—":`${v.toLocaleString("en-US")}${s}`;
export default async function TraderDetailPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const trader=traderBySlug(slug); if(!trader)notFound();
  const d=traderDetail(trader);
  return <GemMarketShell active="/desk/copy-traders">
    <PageHead eyebrow={`${trader.venue} · Trader profile`} title={trader.name}
      lead={`Guardian verdict ${d.verdict}: ${d.reasons.join("; ")}. Unknown risk is never scored as safe. This page activates nothing.`}/>
    <section className="gm-section"><article className="gm-trader-card">
      <header><span className="gm-avatar" aria-hidden="true">{trader.name.replace(/[^A-Za-z0-9]/g,"").slice(0,2).toUpperCase()||"GT"}</span>
      <div><h2>{trader.name}</h2><p>{trader.venue} · {trader.pairs}</p></div><VerdictPill verdict={d.verdict}/></header>
      <dl className="gm-stat-grid">
        <div><dt>Max drawdown</dt><dd>{fmt(trader.drawdownPct,"%")}</dd></div>
        <div><dt>Leverage</dt><dd>{fmt(trader.leverageMax,"x")}</dd></div>
        <div><dt>Follower PnL</dt><dd>{trader.followerPnlUsdt==null?"—":`${fmt(trader.followerPnlUsdt)} USDT`}</dd></div>
        <div><dt>Profit-share cost</dt><dd>{fmt(trader.profitSharePct,"%")}</dd></div>
        <div><dt>History</dt><dd>{fmt(trader.historyDays," days")}</dd></div>
        <div><dt>Proof gate</dt><dd>0/20 trades</dd></div>
      </dl>
      <p className="gm-checked">Source check: {trader.checkedAt}. Figures are recorded evidence at that check; re-check before any decision. Unknown fields stay blank and block PASS.</p>
      <div className="gm-card-actions"><a className="gm-btn gm-btn-ghost" href="/desk/copy-traders">Back to copy traders</a>
      <button className="gm-btn gm-btn-primary" type="button" disabled={d.verdict!=="PASS" || LEADERBOARD_RIGHTS_HOLD}>{LEADERBOARD_RIGHTS_HOLD?"Copy locked — rights hold":d.verdict==="PASS"?"Prepare $10 copy":"Copy locked — Guardian"}</button></div>
    </article></section>
    <section className="gm-section gm-list">
      <article><h2>Strategy, sourced only</h2><p>{trader.note}</p><p>Pairs recorded: {trader.pairs}. No strategy claim is added beyond the recorded note.</p></article>
      <article><h2>Risk and losses</h2><p>Drawdown {fmt(trader.drawdownPct,"%")}, leverage {fmt(trader.leverageMax,"x")}, follower PnL {trader.followerPnlUsdt==null?"unknown — blank":`${fmt(trader.followerPnlUsdt)} USDT`}. Copy trading can lose money, including the full $10 test. Losers stay in the journal beside wins.</p></article>
      <article><h2>Costs and net result</h2><p>Profit-share cost {fmt(trader.profitSharePct,"%")}. Venue fees, funding, spread and slippage are additional costs and are unknown here unless recorded — unknown cost is never treated as zero. Net result is judged only after all costs.</p></article>
      <article><h2>Scorecard fields</h2><div className="gm-table-wrap" tabIndex={0} role="region" aria-label="Trader scorecard fields"><table className="gm-table"><thead><tr><th scope="col">Field</th><th scope="col">Recorded value</th></tr></thead>
      <tbody>{d.fields.map(f=><tr key={f.label}><td>{f.label}</td><td>{f.known?f.value:<strong>unknown — blocks PASS</strong>}</td></tr>)}</tbody></table></div></article>
      <article><h2>Guardian gate</h2><p>{d.guardian}</p><p>PASS would still require Leonard approval and the account owner final tap in their own venue account. $10 cap, TP60/SL30, copy-ongoing and Auto Update OFF where prepared.</p></article>
    </section>
  </GemMarketShell>;
}
