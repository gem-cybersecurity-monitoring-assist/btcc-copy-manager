// Desk sitemap + SEO metadata for public routes only. Admin and API routes
// are never listed; no income/profit claims in any description.
import { COUNTRY_PACKS, proofReceiptSlugs } from "./desk-discovery.ts";
import { traderDetailSlugs } from "./desk-trader-detail.ts";

export const DESK_BASE_URL = "https://btcc-copy-manager.vercel.app";
export type DeskRoute = { path: string; title: string; description: string; priority: number };
const RISK = "Education and tools only, not financial advice. No guaranteed profit, no custody, no public auto-copy.";

export function deskPublicRoutes(): DeskRoute[] {
  return [
    { path: "/desk", title: "GEM Crypto Desk — Unified online crypto platform", description: `Mitigate risk of losing, test and understand first, $10 start, genuine rebate benefit, security protocol maintained. ${RISK}`, priority: 1 },
    { path: "/desk/market-notes", title: "GEM Crypto Desk — Market Economy note archive", description: `Published Market Economy notes only: economy, liquidity, liquidation risk, chart insight, Guardian decision. ${RISK}`, priority: 0.8 },
    ...COUNTRY_PACKS.map((c) => ({ path: `/desk/countries/${c.slug}`, title: `Country pack — ${c.name} — GEM Crypto Desk`, description: `${c.tagline} Language, payment access, risk warnings, economy effect and captain rule for ${c.name}. ${RISK}`, priority: 0.7 })),
    ...traderDetailSlugs().map((slug) => ({ path: `/desk/traders/${slug}`, title: `Trader Scorecard — ${slug} — GEM Crypto Desk`, description: `Recorded scorecard fields with honest unknowns; unknown risk blocks PASS and is never scored as safe. ${RISK}`, priority: 0.6 })),
    ...proofReceiptSlugs().map((id) => ({ path: `/desk/proof/${id}`, title: `Proof receipt ${id} — GEM Crypto Desk`, description: `Approved receipt proof only, chained to root 7PSOT6. Paper/virtual test records are never earnings proof. ${RISK}`, priority: 0.6 })),
    { path: "/sentry-demo", title: "Sentry Agent Tracing demo — GEM Risk-Audit Agent", description: "Before/after agent traces: unknown risk scored eligible, then blocked after the fix. Benchmark false-eligible 3 to 0.", priority: 0.5 },
  ];
}
export function deskSitemapEntries() {
  return deskPublicRoutes().map((r) => ({ url: DESK_BASE_URL + r.path, changeFrequency: "weekly" as const, priority: r.priority }));
}
export function deskMetadata(path: string) {
  const route = deskPublicRoutes().find((r) => r.path === path);
  const title = route?.title ?? "GEM Crypto Desk";
  const description = route?.description ?? RISK;
  return {
    title, description,
    alternates: { canonical: DESK_BASE_URL + path },
    openGraph: { title, description, url: DESK_BASE_URL + path, siteName: "GEM Crypto Desk", type: "website" as const },
    twitter: { card: "summary" as const, title, description },
    robots: { index: true, follow: true },
  };
}
export const DESK_ADMIN_METADATA = {
  title: "GEM Crypto Desk Admin Ledger",
  description: "Owner-only Desk admin. Not indexed.",
  robots: { index: false, follow: false },
};
