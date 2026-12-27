export const ADMIN_IDLE_LIMIT_MS = 15 * 60 * 1000;
export const ADMIN_IDLE_WARN_MS = 2 * 60 * 1000;
export function adminSessionState(lastActivityMs:number, nowMs:number){
  const idleMs = Math.max(0, nowMs - lastActivityMs);
  const remainingMs = Math.max(0, ADMIN_IDLE_LIMIT_MS - idleMs);
  return { idleMs, remainingMs, warn: remainingMs <= ADMIN_IDLE_WARN_MS && remainingMs > 0, expired: remainingMs === 0,
    message: remainingMs === 0 ? "Admin session idle limit reached — sign in again before approving or changing records. Nothing was submitted automatically."
      : remainingMs <= ADMIN_IDLE_WARN_MS ? `Admin session warning: idle limit in ${Math.ceil(remainingMs/1000)} seconds. Move, tap or press a key to stay active; finish or save drafts before leaving.`
      : "Admin session active." };
}
export function offlineMessage(online:boolean){
  return online ? "" : "You are offline. Desk content already loaded stays readable; forms, share-pack generation and admin actions need connection and will not submit until you are back online. Never re-enter secrets to reconnect.";
}
export const DESK_ERROR_MESSAGE = "Desk hit an error and stopped safely. No trade, deposit, payout or approval was made. Reload the page; if it repeats, use official links only and report by email/text.";
export const BUNDLE_BUDGET_KB = { deskFirstLoadJs: 350, adminFirstLoadJs: 350 };
export function bundleVerdict(label:string, kb:number, budgetKb:number){
  return { label, kb: Math.round(kb), budgetKb, pass: kb <= budgetKb,
    message: `${label}: ${Math.round(kb)} kB first-load JS vs ${budgetKb} kB budget — ${kb <= budgetKb ? "within budget" : "OVER BUDGET, split or lazy-load before launch"}.` };
}
export const A11Y_CHECKS = ["skip link to main content","one h1, ordered headings","all inputs labelled","44px tap targets","visible focus outline","live regions for status","tables captioned + scroll region labelled","reduced-motion respected","forced-colors support","honeypot hidden from assistive tech and keyboard"] as const;
export type AdminGate = "checking" | "owner" | "sign-in";
export function adminGateState(ledgerStatus: number | null): AdminGate {
  if (ledgerStatus === null) return "checking";
  return ledgerStatus >= 200 && ledgerStatus < 300 ? "owner" : "sign-in";
}
export const ADMIN_SIGN_IN_MESSAGE = "Owner sign-in required. Desk admin records, forms and queues load only after Leonard signs in. Never enter seed phrase, private key, password or OTP on this page.";
