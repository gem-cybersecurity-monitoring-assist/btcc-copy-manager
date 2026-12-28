import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { IDENTITY_ITEMS } from "../../../../lib/desk-identity.ts";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Support", description: "GEM official links, anti-impersonator rules and support route. Email/text only." };

export default function SupportPage() {
  return (
    <GemMarketShell active="/desk/support">
      <PageHead eyebrow="Support" title="Official route only"
        lead="Start from this page and verify every link here first. Admins never DM first and never ask for seed phrase, private key, password, OTP or remote access. GEM support is email/text only — no calls." />
      <section className="gm-section gm-list" aria-label="Official identity">
        {IDENTITY_ITEMS.map((item) => (
          <article key={item.id}><h2>{item.platform}</h2><p>{item.handle} — {item.detail}</p><p>{item.status}. <a href={item.href}>Official link</a></p></article>
        ))}
        <article><h2>BTCC root code</h2><p>Check BTCC links carry root code 7PSOT6 before joining. A different code is a different chain — stop and verify here.</p></article>
        <article><h2>How to reach GEM</h2><p>Email/text only through the official links above — no calls. Include the page, link, date/time and a screenshot where relevant. Never send seed phrase, private key, password, OTP or money to “verify”.</p></article>
        <article><h2>What support can and cannot do</h2><p>Support can verify official links, explain Guardian gates and correct a wrong label. Support cannot hold or move your money, place or pause a venue trade, recover a venue account, or promise earnings, rebates or payouts.</p></article>
        <article><h2>Report an impersonator</h2><p>Send screenshot, username, link and time through the official Telegram group or email. Do not argue, and never send money to “verify”.</p></article>
      </section>
    </GemMarketShell>
  );
}
