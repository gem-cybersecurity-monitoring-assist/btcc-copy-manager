import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COUNTRY_PACKS, countryPackBySlug } from "../../../../../lib/desk-discovery.ts";
import "../../desk.css";
import { deskMetadata } from "../../../../../lib/desk-seo.ts";

export function generateStaticParams() { return COUNTRY_PACKS.map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const c = countryPackBySlug(slug);
  return c ? deskMetadata(`/desk/countries/${c.slug}`) : { title: "Country pack not found — GEM Crypto Desk", robots: { index: false } };
}
// Country detail: language, payment access, risk, economy effect, captain
// rule and a pre-join checklist. Education only — this page activates
// nothing, collects nothing and promises no income or payout.
export default async function CountryPackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const c = countryPackBySlug(slug);
  if (!c) notFound();
  return (
    <main><div className="desk">
      <header className="desk-hero">
        <p className="eyebrow">GEM Crypto Desk · Country pack detail</p>
        <h1>Country pack — {c.name}</h1>
        <p className="lede">{c.tagline}</p>
        <p><a href="/desk">← GEM Crypto Desk</a> · <a href="/desk#promoter-apply">Apply for a child code</a> · <a href="/desk#support-security">Support / Security</a></p>
      </header>
      <section className="panel" aria-label={`${c.name} pack detail`}>
        <h2>{c.name} — language, payment, risk, economy</h2>
        <ul>
          <li><strong>Language:</strong> {c.language}</li>
          <li><strong>Payment access:</strong> {c.paymentAccess}</li>
          {c.riskWarnings.map((w) => <li key={w}><strong>Risk warning:</strong> {w}</li>)}
          <li><strong>Economy effect:</strong> {c.economyEffect}</li>
          <li><strong>Captain rule:</strong> {c.captainRule}</li>
        </ul>
      </section>
      <section className="panel" aria-label={`${c.name} pre-join checklist`}>
        <h2>Before you join — {c.name} checklist</h2>
        <ol>{c.checklist.map((item) => <li key={item}>{item}</li>)}</ol>
        <p>Root code <strong>7PSOT6</strong> stays at the top of every chain. No guaranteed income or profit, no custody, no public auto-copy. Promoter terms and any rebate percentage publish only after Leonard approval and venue confirmation in writing.</p>
      </section>
      <footer className="brand-footer">
        <p><strong>GEM Cybersecurity-Monitoring Assist — GEM Crypto Desk.</strong> Education and tools only, not financial advice. Admins never DM first and never ask seed phrase, private key, password or OTP.</p>
      </footer>
    </div></main>
  );
}
