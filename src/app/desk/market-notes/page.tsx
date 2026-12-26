import type { Metadata } from "next";
import { listDesk } from "../../../../lib/desk-ledger-store.ts";
import { noPublishedNoteMessage, publishedNoteArchive, type MarketNote } from "../../../../lib/desk-market-note.ts";
import "../desk.css";
export const metadata: Metadata = { title: "GEM Crypto Desk — Market Economy note archive", description: "Published Market Economy notes only: economy, liquidity, liquidation risk, chart insight, Guardian decision. No guaranteed profit." };
export const dynamic = "force-dynamic";
export default async function MarketNotesPage() {
  let notes: ReturnType<typeof publishedNoteArchive> = [];
  try { notes = publishedNoteArchive((await listDesk("gem_market_economy_notes")) as MarketNote[]); } catch { notes = []; }
  return <main><div className="desk"><header><p>GEM CRYPTO DESK</p><h1>Market Economy note archive</h1><p>Published notes only, newest first. Draft and in-review notes never appear here. Economy → liquidity → liquidation risk → chart insight → Guardian decision. Test and understand first; no guaranteed profit.</p><p><a href="/desk">← Back to Desk</a></p></header>
  {notes.length ? notes.map((n) => <section className="panel" key={n.note_date + String(n.country)}><h2>{n.note_date} ({n.country}) — Guardian: {String(n.decision).toUpperCase()}</h2><ul><li><strong>Economy:</strong> {n.economy}</li><li><strong>Liquidity:</strong> {n.liquidity}</li><li><strong>Liquidation risk:</strong> {n.liquidation_risk}</li><li><strong>Chart insight:</strong> {n.chart_insight}</li></ul></section>) : <section className="panel"><p>{noPublishedNoteMessage}</p></section>}
  <footer className="brand-footer"><p><strong>GEM Crypto Desk.</strong> Official links only — admins never DM first. Root 7PSOT6.</p></footer></div></main>;
}
