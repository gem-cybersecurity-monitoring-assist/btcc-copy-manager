import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { proofReceiptById, proofReceiptSlugs } from "../../../../../lib/desk-discovery.ts";
import "../../desk.css";
import { deskMetadata } from "../../../../../lib/desk-seo.ts";

export function generateStaticParams() { return proofReceiptSlugs().map((id) => ({ id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params; const r = proofReceiptById(id);
  return r ? deskMetadata(`/desk/proof/${r.id}`) : { title: "Receipt not found — GEM Crypto Desk", robots: { index: false } };
}
// Proof League receipt detail — APPROVED-ONLY. Pending/recorded receipts and
// paper/virtual test records get no page here (404): test money is never
// presented as earnings proof, and no receipt means no claim.
export default async function ProofReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const r = proofReceiptById(id);
  if (!r) notFound();
  return (
    <main><div className="desk">
      <header className="desk-hero">
        <p className="eyebrow">GEM Crypto Desk · Proof League receipt detail</p>
        <h1>Receipt {r.id} — {r.amount}</h1>
        <p className="lede">{r.label}</p>
        <p><a href="/desk#proof-league">← Journal / Proof League</a> · <a href="/desk#receipts">Receipts and proof</a> · <a href="/desk">GEM Crypto Desk</a></p>
      </header>
      <section className="panel" aria-label="Approved receipt fields">
        <h2>Approved receipt — every field shown</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Approved receipt fields">
          <table><caption>Receipt {r.id} recorded fields</caption>
            <thead><tr><th scope="col">Field</th><th scope="col">Recorded value</th></tr></thead>
            <tbody>
              <tr><td>Receipt ID</td><td>{r.id}</td></tr>
              <tr><td>Venue</td><td>{r.venue}</td></tr>
              <tr><td>Source</td><td>{r.source}</td></tr>
              <tr><td>Amount</td><td>{r.amount}</td></tr>
              <tr><td>Date</td><td>{r.date}</td></tr>
              <tr><td>Code chain</td><td>{r.chain}</td></tr>
              <tr><td>Status</td><td>{r.status}</td></tr>
            </tbody>
          </table>
        </div>
        <p>Proof rule: source record first, Leonard approval second, publish third. This page exists only because the receipt is approved and chained to Root 7PSOT6. It is commission received by GEM — not a rebate paid to a user, not user earnings and not a promise of future earnings. No rebate percentage is published until the venue confirms it in writing.</p>
        <p>Paper journal and virtual mirror records are test money, labelled as such on the Desk, and deliberately have no detail page here.</p>
      </section>
      <footer className="brand-footer">
        <p><strong>GEM Cybersecurity-Monitoring Assist — GEM Crypto Desk.</strong> Education and tools only, not financial advice. No guaranteed profit, no custody, no public auto-copy.</p>
      </footer>
    </div></main>
  );
}
