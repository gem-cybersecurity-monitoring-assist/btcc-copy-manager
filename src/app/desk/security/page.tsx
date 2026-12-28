import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import "../desk.css";
import "../market.css";

export const metadata: Metadata = { title: "Security", description: "GEM security: no custody, official links, anti-scam rules, Guardian gates." };

export default function SecurityPage() {
  return (
    <GemMarketShell active="/desk/security">
      <PageHead eyebrow="Security" title="Security and privacy, visibly attached"
        lead="One identity across chains, verified here first. GEM never holds your money or your secrets — if anyone asks for them in GEM name, it is a scam." />
      <section className="gm-section gm-list" aria-label="Security rules">
        <article><h2>Never share secrets</h2><p>Seed phrase, private key, password, OTP and remote access are never requested by GEM, in chat, email, forms or calls. Stop and report anyone who asks.</p></article>
        <article><h2>No custody, no personal wallets</h2><p>Funds stay in your own venue/wallet account. Reject anyone asking you to send money to a personal wallet or to hide activity from your bank.</p></article>
        <article><h2>Verify identity and links</h2><p>Base identity allianceforward.base.eth, Phantom, Farcaster, Telegram bot @gem_crypto_desk_bot and X @GemFirmassist are listed with verification status on the Support page. Check root code 7PSOT6 on BTCC links.</p></article>
        <article><h2>Guardian and kill switch</h2><p>Copy settings prepare with $10 cap, TP 60% / SL 30%, copy-ongoing and Auto Update OFF. Pause or stop any time inside your venue. Unknown risk blocks PASS.</p></article>
        <article><h2>Venue status labels</h2><p>BTCC, Bitget, MT5, Coinbase Wallet/Base, Invo, Phantom and Farcaster each carry an honest label: live, read-only, monitoring, prepared or not connected. Monitoring is not live, prepared is not activated, and read-only never trades. Execution and public auto-copy stay disabled until gates pass and Leonard separately approves.</p></article>
        <article><h2>Your 60-second check</h2><ol><li>Did this link come from the Support page?</li><li>Does any BTCC link carry root code 7PSOT6?</li><li>Is anyone asking for secrets, remote access or a personal-wallet payment? Stop and report.</li><li>Is the figure labelled live, paper, WATCH or unknown — honestly?</li></ol></article>
        <article><h2>App safety</h2><p>Error recovery preserves the guarantee: no exchange action is taken by this site. Live preview is real-time and labelled by source; stale data is labelled, never dressed as live.</p></article>
      </section>
    </GemMarketShell>
  );
}
