// Desk onboarding wizard, support FAQ accordion, terms version banner.
// Local-only progress/dismissal; nothing sent, nothing activated, no launch,
// payout, deposit or promoter terms promised here.

export type OnboardingStep = { id: string; title: string; body: string; actionLabel: string; href: string };
export const ONBOARDING_STEPS: OnboardingStep[] = [
  { id: "official-links", title: "Start from official links only", body: "Begin on this Desk page. Check BTCC links carry Root code 7PSOT6. Admins never DM first and never ask seed phrase, private key, password or OTP.", actionLabel: "Support / Security", href: "#support-security" },
  { id: "market-economy", title: "Read Market Economy first", body: "Economy, then liquidity, liquidation risk, chart, confidence — including watch and no-trade days. No note published means no signal claim.", actionLabel: "Market Economy notes", href: "/desk/market-notes" },
  { id: "learn", title: "Learn the risk fields", body: "Drawdown, leverage, follower PnL, profit-share and history — not headline return. Unknown risk stays blank and blocks eligible.", actionLabel: "Learn modules", href: "#learn-modules" },
  { id: "scorecard-guardian", title: "Scorecard, then Guardian gate", body: "Score the trader honestly, then confirm every Guardian item. One unchecked item blocks activation discussion; completing the checklist activates nothing.", actionLabel: "Guardian checklist", href: "#guardian-checklist" },
  { id: "ten-dollar-test", title: "The $10 test rule", body: "Start with only $10 with any trader, in your own account, your own final tap. Scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review.", actionLabel: "Start journey", href: "#start-journey" },
  { id: "proof-receipt", title: "Proof before claims", body: "Every earning or rebate claim needs a receipt first: ID, source, amount, code chain, status. Paper and virtual records are test money, never earnings.", actionLabel: "Proof League", href: "#proof-league" },
  { id: "code-chain", title: "Root → child → user chain", body: "Root 7PSOT6 stays at the top of every recorded chain. Promoters apply for owner review; applying promises no income, payout, rebate percentage or child code.", actionLabel: "Promoter application", href: "#promoter-apply" },
];
export const ONBOARDING_STORAGE_KEY = "gem-desk-onboarding-complete-v1";
export function parseOnboardingState(raw: string | null): Record<string, boolean> {
  if (!raw) return {};
  try { const v = JSON.parse(raw); if (!v || typeof v !== "object") return {};
    return Object.fromEntries(ONBOARDING_STEPS.filter((s) => v[s.id] === true).map((s) => [s.id, true]));
  } catch { return {}; }
}
export function onboardingProgress(done: Record<string, boolean>): { done: number; total: number; pct: number; nextStepId: string | null; message: string } {
  const total = ONBOARDING_STEPS.length;
  const count = ONBOARDING_STEPS.filter((s) => done[s.id]).length;
  const next = ONBOARDING_STEPS.find((s) => !done[s.id]) ?? null;
  return { done: count, total, pct: Math.round((count / total) * 100), nextStepId: next?.id ?? null,
    message: next ? `Step ${count + 1} of ${total} next: ${next.title}. Progress is this device only — it unlocks nothing and is never sent to GEM.`
      : "Onboarding marked complete on this device. Completion unlocks nothing, activates nothing and is not sent to GEM — Leonard review and your own final tap stay required." };
}
export function clampWizardIndex(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.min(Math.max(Math.trunc(index), 0), ONBOARDING_STEPS.length - 1);
}

export type SupportFaq = { id: string; question: string; answer: string };
export const SUPPORT_FAQ: SupportFaq[] = [
  { id: "dm-first", question: "Someone messaged me first claiming to be GEM support. Is it real?", answer: "Treat it as an impersonator until verified from this Desk page. Admins never DM first. Do not reply, click, deposit or send money to “verify” — report it in the impersonator queue with screenshot evidence kept." },
  { id: "secrets", question: "Will GEM ever ask for my seed phrase, password or OTP?", answer: "Never. GEM will never ask for seed phrase, private key, password, OTP, screen-share or remote access. Anyone asking is not GEM — stop and report." },
  { id: "custody", question: "Does GEM hold my money or trade for me?", answer: "No custody and no public auto-copy. You keep your own venue/wallet account and make your own final tap. GEM provides education, scorecard, Guardian and proof tools — not financial advice." },
  { id: "ten-dollar", question: "Why only $10 to start?", answer: "Mitigate risk of losing: test and understand first. Start with only $10 with any trader and scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review." },
  { id: "rebate-source", question: "Where does rebate money come from?", answer: "If the venue pays affiliate commission on eligible activity, the venue is the payer. Any user rebate comes out of that same received commission — it is not extra money created by GEM, and no rebate percentage is published until the venue confirms it in writing." },
  { id: "proof", question: "What counts as proof of earnings?", answer: "A receipt first: receipt ID, venue/source, amount, date recorded, status and root/child chain. Missing field means not proof. Paper and virtual records are labelled test money, never earnings, and losers/costs are shown beside wins." },
  { id: "child-code", question: "How do I get a promoter child code?", answer: "Apply on the Desk promoter form for Leonard/GEM owner review. Applying does not promise income, payout, rebate percentage or a child code; promoter terms stay deferred until published with venue confirmation." },
  { id: "contact", question: "How do I contact support?", answer: "Email/text only — GEM does not take support calls. Start from official links on this page; for security reports use the impersonator queue or security@gemcybersecurityassist.com." },
];
export function searchSupportFaq(query: string): SupportFaq[] {
  const q = query.trim().toLowerCase();
  if (!q) return SUPPORT_FAQ;
  return SUPPORT_FAQ.filter((f) => `${f.question} ${f.answer}`.toLowerCase().includes(q));
}

export const TERMS_VERSION = "2026-12-26";
export const TERMS_UPDATED_LABEL = "Terms version 2026-12-26";
export const TERMS_BANNER_TEXT = "Education and tools only, not financial advice. No custody, no guaranteed profit, no public auto-copy. Rebate/promoter terms publish only after venue confirmation in writing.";
export const TERMS_DISMISS_STORAGE_KEY = "gem-desk-terms-dismissed-version";
export function shouldShowTermsBanner(dismissedVersion: string | null): boolean {
  return dismissedVersion !== TERMS_VERSION;
}
