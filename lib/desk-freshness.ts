// Desk freshness + official links. Single source so stale test figures and
// invented community links cannot creep back in as headlines.

export const DESK_URL = "https://btcc-copy-manager.vercel.app/desk";
export const BTCC_USER_LINK = "https://partner.btcc.com/us/c/7PSOT6";
export const BTCC_AGENT_LINK = "https://partner.btcc.com/us/b/7PSOT6";

export const OFFICIAL_LINKS = [
  { id: "desk", label: "GEM Crypto Desk (official page)", href: DESK_URL, note: "Start here. Check every other link against this page." },
  { id: "btcc-user", label: "BTCC user link — code 7PSOT6", href: BTCC_USER_LINK, note: "For clients joining BTCC. Affiliate disclosure applies; rebate terms are not published until BTCC confirms them in writing." },
  { id: "btcc-agent", label: "BTCC agent link — code 7PSOT6", href: BTCC_AGENT_LINK, note: "For human promoter agents bringing clients. No income promise; exact commission/rebate rate pending written confirmation." },
] as const;

// No invented t.me handle: Telegram is shown as a placeholder until Leonard
// approves the exact public link.
export const TELEGRAM_OFFICIAL_LINK: string | null = null;
export const TELEGRAM_PLACEHOLDER =
  "GEM Crypto Desk Telegram — official link pending Leonard approval. Do not trust any Telegram link sent by DM; admins never DM first.";

// Paper/virtual testing status: dated, no headline figures. Exact paper
// numbers stay in review (guardrail: paper is not earnings, no promotion).
export const PAPER_TESTING_STATUS = {
  updatedAt: "2026-12-26",
  headline: "Testing — figures in review",
  detail:
    "Paper-forward and virtual mirror testing is in progress. Exact figures are in review and are not headlined here. Paper/virtual is test money, not earnings, and proves nothing until the 20-closed-trade gate plus Leonard review.",
} as const;

const DAY_MS = 86_400_000;

function utcMidnight(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Whole calendar days from an ISO date (YYYY-MM-DD) to `now`, in UTC. */
export function calendarAgeDays(isoDate: string, now: Date = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const checked = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // Reject overflow dates such as 2026-02-31.
  const roundTrip = new Date(checked).toISOString().slice(0, 10);
  if (roundTrip !== isoDate.trim()) return null;
  return Math.round((utcMidnight(now) - checked) / DAY_MS);
}

/** Relative age label computed from the date — never hand-written. */
export function relativeAgeLabel(isoDate: string, now: Date = new Date()): string {
  const age = calendarAgeDays(isoDate, now);
  if (age === null) return "date unknown";
  if (age === 0) return "today";
  if (age === 1) return "yesterday";
  if (age > 1) return `${age} days ago`;
  if (age === -1) return "tomorrow";
  return `in ${Math.abs(age)} days`;
}

export function datedLabel(prefix: string, isoDate: string, now: Date = new Date()): string {
  return `${prefix} ${isoDate} (${relativeAgeLabel(isoDate, now)})`;
}
