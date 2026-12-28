// Desk freshness + official links. Single source so stale test figures and
// invented community links cannot creep back in as headlines.

export const DESK_URL = "https://btcc-copy-manager.vercel.app/desk";
export const BTCC_USER_LINK = "https://partner.btcc.com/us/c/7PSOT6";
export const BTCC_AGENT_LINK = "https://partner.btcc.com/us/b/7PSOT6";
export const TELEGRAM_ANNOUNCEMENTS_LINK = "https://t.me/gemcryptodeskannouncements";
export const TELEGRAM_GROUP_LINK = "https://t.me/+1exQ8QxP5hozNzgx";
export const TELEGRAM_BOT_LINK = "https://t.me/gem_crypto_desk_bot";

export const OFFICIAL_LINKS = [
  { id: "desk", label: "GEM Crypto Desk (official page)", href: DESK_URL, note: "Start here. Check every other link against this page." },
  { id: "telegram-announcements", label: "GEM Crypto Desk Announcements (Telegram)", href: TELEGRAM_ANNOUNCEMENTS_LINK, note: "Official announcements channel. Admins never DM first; do not trust lookalike handles or DM links." },
  { id: "telegram-group", label: "GEM Crypto Desk group (Telegram)", href: TELEGRAM_GROUP_LINK, note: "Official discussion group. Start in Start Here, follow the pinned route, and report impersonators." },
  { id: "telegram-bot", label: "GEM Crypto Desk Handler bot (Telegram)", href: TELEGRAM_BOT_LINK, note: "Customer helper bot. Tap Start, then /menu for official links, Guardian $10 check, market, proof and support. Never send seed phrase, OTP or password." },
  { id: "btcc-user", label: "BTCC user link — code 7PSOT6", href: BTCC_USER_LINK, note: "For clients joining BTCC. Affiliate disclosure applies; rebate terms are not published until BTCC confirms them in writing." },
  { id: "btcc-agent", label: "BTCC agent link — code 7PSOT6", href: BTCC_AGENT_LINK, note: "For human promoter agents bringing clients. No income promise; exact commission/rebate rate pending written confirmation." },
] as const;

// Leonard approved publishing these exact Telegram links on Desk 2026-12-27,
// including Handler bot link everywhere 2026-12-27.
export const TELEGRAM_OFFICIAL_LINK: string = TELEGRAM_ANNOUNCEMENTS_LINK;
export const TELEGRAM_PLACEHOLDER =
  "Do not trust any Telegram link sent by DM; admins never DM first.";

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
