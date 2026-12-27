// Desk discovery batch: section search/filter, country pack detail,
// Learn completion checklist (local only), Proof League receipt detail
// (approved-only). No launch, payout, posting or migration here.
import { REAL_RECEIPT, isShareableReceipt, normalizeReceiptId } from "./desk-share-pack.ts";

export type DeskSection = { id: string; title: string; category: string; keywords: string; href: string; summary: string };
export const DESK_SECTIONS: DeskSection[] = [
  { id: "official-links", title: "Official links — verify here first", category: "Support", keywords: "official links btcc user agent 7psot6 desk telegram verify impersonator", href: "/desk#official-links", summary: "Desk, Telegram announcements, group and Handler bot, BTCC user and agent links with code 7PSOT6. No DM link is trusted; admins never DM first." },
  { id: "start", title: "Start — $10 test journey", category: "Start", keywords: "begin deposit test understand disclosure journey", href: "/desk#start-journey", summary: "Page-by-page journey: note, scorecard, Guardian, $10 test, code chain, receipt, support." },
  { id: "market-economy", title: "Market Economy daily note", category: "Signal", keywords: "economy liquidity liquidation chart note country decision no-trade", href: "/desk/market-notes", summary: "Economy first, then liquidity, liquidation risk, chart, trade/watch/no-trade. Published archive." },
  { id: "learn", title: "Learn — risk academy modules", category: "Learn", keywords: "academy course modules drawdown leverage rebate risk journal", href: "/desk#learn-modules", summary: "Six modules: economy, scorecard fields, rebate flow, risks, venues, journal habit." },
  { id: "scorecard", title: "Trader Scorecard", category: "Scorecard", keywords: "trader drawdown leverage follower pnl profit-share verdict unknown", href: "/desk#scorecard-table", summary: "Known profiles, honest unknowns. Unknown risk blocks PASS." },
  { id: "guardian", title: "Guardian risk checklist", category: "Guardian", keywords: "guardian checklist cap tp sl kill switch blocked activation", href: "/desk#guardian-checklist", summary: "Every item confirmed or blocked. Completing it activates nothing." },
  { id: "venues", title: "Venue detail", category: "Venue", keywords: "btcc bitget mt5 coinbase base invo phantom farcaster monitoring read-only", href: "/desk#venue-detail", summary: "Honest labels: monitoring is not live, prepared is not activated, read-only never trades." },
  { id: "proof", title: "Journal / Proof League", category: "Proof", keywords: "proof league receipt journal 20 trades fees funding losers", href: "/desk#proof-league", summary: "Receipt format and 20-trade proof gate. No receipt, no claim." },
  { id: "promoter", title: "Promoter pack + child-code application", category: "Promoter", keywords: "promoter child code root 7psot6 apply captain referral rebate", href: "/desk#promoter-apply", summary: "How money flows, then apply for owner review. No income or payout promise." },
  { id: "nigeria", title: "Country pack — Nigeria", category: "Country", keywords: "nigeria naira captain language payment risk economy", href: "/desk/countries/nigeria", summary: "Nigeria detail: language, payment access, risk warnings, economy effect, captain rule." },
  { id: "usa", title: "Country pack — USA", category: "Country", keywords: "usa america dollar federal reserve state eligibility tax captain", href: "/desk/countries/usa", summary: "USA detail: disclosure, state/venue eligibility, tax records, economy effect, captain rule." },
  { id: "share-pack", title: "Share pack generator", category: "Promoter", keywords: "share card telegram whatsapp x copy approved code receipt", href: "/desk#share-pack", summary: "Copy-ready text for approved child codes and approved receipts only. Nothing posts automatically." },
  { id: "support", title: "Support / Security + impersonator report", category: "Support", keywords: "support security impersonator report scam official links dm seed otp", href: "/desk#support-security", summary: "Official route only. Admins never DM first, never ask secrets." },
  { id: "receipts", title: "Receipts and proof", category: "Proof", keywords: "receipts btcc commission 3.70 usdt approved chain root", href: "/desk#receipts", summary: "Source record first, publish second. Approved receipt detail pages only." },
  { id: "terms", title: "Terms, privacy and risk", category: "Start", keywords: "terms privacy risk financial advice custody guaranteed version banner", href: "/desk#terms", summary: "Education/tools only, not financial advice. No custody, no guaranteed profit." },
  { id: "onboarding", title: "Onboarding wizard", category: "Start", keywords: "onboarding wizard steps beginner start understand checklist", href: "/desk#onboarding-wizard", summary: "Seven steps, this device only: official links, Market Economy, Learn, Guardian, $10 test, proof, code chain." },
  { id: "paper-journal", title: "Paper journal — 20-trade gate", category: "Proof", keywords: "paper journal entry test money 20 trades fees funding profit-share local", href: "/desk#paper-journal", summary: "Paper-only journal on this device with 20-trade gate progress. Test money, not earnings." },
  { id: "scorecard-compare", title: "Scorecard compare — two traders", category: "Scorecard", keywords: "compare traders drawdown leverage follower pnl side by side winner unknown", href: "/desk#scorecard-compare", summary: "Compare two recorded traders; unknown on either side means no winner declared." },
  { id: "market-table", title: "Market Economy honest data table", category: "Signal", keywords: "market economy table chart placeholder economy liquidity liquidation unknown", href: "/desk#market-economy-table", summary: "Published note layers only; chart is a labelled placeholder, never invented numbers." },
  { id: "faq", title: "Support FAQ", category: "Support", keywords: "faq questions support rebate custody impersonator contact help", href: "/desk#support-faq", summary: "Plain answers: admins never DM first, no custody, rebate source, proof, child code, email/text only." },
];
export const DESK_CATEGORIES = ["All", ...Array.from(new Set(DESK_SECTIONS.map((s) => s.category)))];
export function searchDeskSections(query: string, category = "All"): DeskSection[] {
  const q = query.trim().toLowerCase();
  return DESK_SECTIONS.filter((s) => (category === "All" || s.category === category)
    && (!q || `${s.title} ${s.category} ${s.keywords} ${s.summary}`.toLowerCase().includes(q)));
}

export type CountryPack = { slug: string; name: string; tagline: string; language: string; paymentAccess: string; riskWarnings: string[]; economyEffect: string; captainRule: string; checklist: string[] };
export const COUNTRY_PACKS: CountryPack[] = [
  { slug: "nigeria", name: "Nigeria", tagline: "Nigeria first — plain language, lawful funding route, scam-aware.",
    language: "Plain English first; local-language explanations only when reviewed, never machine-guessed financial terms.",
    paymentAccess: "Confirm the user's own lawful funding route and venue eligibility before any deposit; never use another person's bank, card or account.",
    riskWarnings: ["Naira/dollar moves, transfer delays, fees and scams can change the real result.", "Start with the $10 test only after understanding; borrowed money is never trading money.", "Anyone promising guaranteed profit or asking for seed phrase/private key/password/OTP is not GEM."],
    economyEffect: "Inflation, interest rates, dollar strength, fuel/energy costs and money flow affect risk appetite and liquidity; thin liquidity can mean faster liquidations, so Market Economy can say watch or no-trade.",
    captainRule: "A Nigeria captain explains and reports impersonators; they do not hold funds, promise returns or give personal financial advice.",
    checklist: ["Official Desk link and Root 7PSOT6 chain checked", "Own lawful funding route confirmed", "Venue eligibility checked", "$10 test rule and 20-trade gate understood", "Impersonator route saved (email/text only)"] },
  { slug: "usa", name: "USA", tagline: "USA — disclosure on every share, eligibility before funding.",
    language: "Plain U.S. English, with affiliate disclosure and risk warning on every share card.",
    paymentAccess: "User checks state/venue eligibility, tax records and their own bank/card rules before funding; no VPN or false residency to bypass restrictions.",
    riskWarnings: ["Crypto is volatile and may not be suitable; leverage can liquidate quickly.", "Education/tools only, not financial advice.", "Keep your own tax and transaction records; GEM does not file or advise on taxes."],
    economyEffect: "Federal Reserve rates, dollar strength, jobs/inflation data and market liquidity affect digital-asset risk; the daily note checks economy before chart.",
    captainRule: "A USA captain shares official links only, keeps records, and escalates impersonators/support issues to GEM.",
    checklist: ["Official Desk link and Root 7PSOT6 chain checked", "State/venue eligibility checked", "Tax record habit in place", "$10 test rule and 20-trade gate understood", "Impersonator route saved (email/text only)"] },
];
export function countryPackBySlug(slug: string): CountryPack | null {
  return COUNTRY_PACKS.find((c) => c.slug === slug.trim().toLowerCase()) ?? null;
}

export const LEARN_MODULES = [
  { id: "module-1", title: "Module 1 — Economy → liquidity → liquidation" },
  { id: "module-2", title: "Module 2 — Drawdown, leverage, follower PnL" },
  { id: "module-3", title: "Module 3 — Rebate money flow, plainly" },
  { id: "module-4", title: "Module 4 — Risks — no false-hope hook" },
  { id: "module-5", title: "Module 5 — Venue differences, honest labels" },
  { id: "module-6", title: "Module 6 — Journal and proof habit" },
] as const;
export const LEARN_STORAGE_KEY = "gem-desk-learn-complete-v1";
export function learnProgress(done: Record<string, boolean>): { done: number; total: number; pct: number; message: string } {
  const total = LEARN_MODULES.length;
  const count = LEARN_MODULES.filter((m) => done[m.id]).length;
  const pct = Math.round((count / total) * 100);
  return { done: count, total, pct, message: count === total
    ? "All modules marked complete on this device. Completion is local only — it unlocks nothing, activates nothing and is not sent to GEM."
    : `${count}/${total} modules marked complete on this device (local only, never sent to GEM).` };
}
export function parseLearnState(raw: string | null): Record<string, boolean> {
  if (!raw) return {};
  try { const v = JSON.parse(raw); if (!v || typeof v !== "object") return {};
    return Object.fromEntries(LEARN_MODULES.filter((m) => v[m.id] === true).map((m) => [m.id, true]));
  } catch { return {}; }
}

// Proof League receipt detail: approved/paid + root-chained only. Paper and
// virtual records are test money and get NO detail page as earnings proof.
export type ProofReceipt = { id: string; venue: string; source: string; amount: string; date: string; chain: string; status: string; label: string };
export function proofReceiptById(id: string): ProofReceipt | null {
  const wanted = normalizeReceiptId(id);
  if (wanted !== REAL_RECEIPT.receipt_id) return null;
  if (!isShareableReceipt({ receipt_id: REAL_RECEIPT.receipt_id, status: REAL_RECEIPT.status, root_code: "7PSOT6", gross_commission_usdt: 3.7 })) return null;
  return { id: REAL_RECEIPT.receipt_id, venue: "BTCC", source: "BTCC affiliate settlement — first receipt / format example",
    amount: "3.70 USDT", date: "Recorded 2026-12-23", chain: "Root 7PSOT6 → child: none recorded → user activity",
    status: "Approved — verified commission; rebate terms not published", label: REAL_RECEIPT.label };
}
export function proofReceiptSlugs(): string[] { return proofReceiptById(REAL_RECEIPT.receipt_id) ? [REAL_RECEIPT.receipt_id] : []; }
