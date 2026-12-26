import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { traderBySlug, traderDetail, traderDetailSlugs } from "../../../../../lib/desk-trader-detail.ts";
import "../../desk.css";
import { deskMetadata } from "../../../../../lib/desk-seo.ts";

export function generateStaticParams() {
  return traderDetailSlugs().map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = traderBySlug(slug);
  return t ? { ...deskMetadata(`/desk/traders/${slug}`), title: `${t.venue} / ${t.name} — GEM Trader Scorecard` } : { title: "Trader not found — GEM Crypto Desk", robots: { index: false } };
}

// Public scorecard detail: recorded figures only, unknown stays unknown and
// blocks PASS. Evidence display only — this page activates nothing.
export default async function TraderDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const trader = traderBySlug(slug);
  if (!trader) notFound();
  const d = traderDetail(trader);
  return (
    <main><div className="desk">
      <header className="desk-hero">
        <p className="eyebrow">GEM Crypto Desk · Trader Scorecard detail</p>
        <h1>{trader.venue} / {trader.name}</h1>
        <p className="lede">Verdict: <strong>{d.verdict}</strong> — {d.reasons.join("; ")}. {d.unknownCount > 0 ? `${d.unknownCount} field(s) unknown — unknown risk is never scored as safe.` : "All scored fields known."}</p>
        <p><a href="/desk#scorecard-table">← Back to Trader Scorecard</a> · <a href="/desk">GEM Crypto Desk</a></p>
      </header>
      <section className="panel" aria-label="Scorecard fields">
        <h2>Scorecard fields — honest unknowns</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Trader scorecard fields">
          <table><caption>{trader.venue} / {trader.name} recorded scorecard fields</caption>
            <thead><tr><th scope="col">Field</th><th scope="col">Recorded value</th></tr></thead>
            <tbody>{d.fields.map((f) => <tr key={f.label}><td>{f.label}</td><td>{f.known ? f.value : <strong>unknown — blocks PASS</strong>}</td></tr>)}</tbody>
          </table>
        </div>
        <p><strong>Note:</strong> {trader.note}</p>
        <p><strong>Checked:</strong> {trader.checkedAt}. Figures are as recorded at that check — re-check before any decision; a stale profile never upgrades itself.</p>
      </section>
      <section className="panel" aria-label="Guardian gate">
        <h2>Guardian gate</h2>
        <p>{d.guardian}</p>
        <p>No trader is activated by GEM from this page. PASS would still require Leonard approval and the account owner's final tap in their own venue account.</p>
      </section>
      <footer className="brand-footer">
        <p><strong>GEM Cybersecurity-Monitoring Assist — GEM Crypto Desk.</strong> Education and tools only, not financial advice. No guaranteed profit, no custody, no public auto-copy.</p>
      </footer>
    </div></main>
  );
}
