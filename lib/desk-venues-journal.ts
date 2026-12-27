// Venue detail + journal gate data for GEM Crypto Desk.
// Honest labels only: monitoring is not live trading, prepared is not activated,
// paper/virtual figures are test money, never earnings, and are not
// headlined: dated testing status only, exact figures in review.
import { PAPER_TESTING_STATUS, calendarAgeDays, relativeAgeLabel } from "./desk-freshness.ts";

export type VenueStatusKind = "prepared-not-activated" | "read-only" | "monitoring" | "not-live";
export type VenueDetail = {
  name: string;
  status: string;
  statusKind: VenueStatusKind;
  checkedAt: string; // ISO date of last honest check; never a live claim
  roleInFlow: string;
  nextUnlock: string;
  riskNote: string;
};

export const venueDetails: VenueDetail[] = [
  {
    name: "BTCC",
    status: "Affiliate verified (root 7PSOT6), copy prepared, NOT activated",
    statusKind: "prepared-not-activated",
    checkedAt: "2026-12-25",
    roleInFlow: "Main copy venue in the flow: Scorecard → Guardian → BTCC copy settings → Journal receipt. Leader 好犬 is prepared at 10 USDT max, BTCUSDT only, TP60/SL30, copy-ongoing OFF, Auto Update OFF.",
    nextUnlock: "Leonard funding decision + final activation tap in his own account. Nothing activates from this page.",
    riskNote: "Futures balance was 0.13 USDT against 10 USDT needed at last check — prepared does not mean funded or live. Drawdown unknown, so verdict stays WATCH.",
  },
  {
    name: "Bitget",
    status: "Read-only verified, $0.32 USDT equity last check",
    statusKind: "read-only",
    checkedAt: "2026-12-22",
    roleInFlow: "Read-only balance/position visibility in the flow and second scorecard venue. Hedge-Trader is watch-only: minimum copy is 200 USDT total in both modes, so no $10 test is possible there.",
    nextUnlock: "A trader that passes scorecard at a $10-compatible minimum, or Leonard deciding the 200 USDT question — deferred, not assumed.",
    riskNote: "Read-only key can see, never trade. Headline ROI is ignored; drawdown, leverage and follower PnL decide.",
  },
  {
    name: "MT5",
    status: "Saved investor profile, bridge NOT live",
    statusKind: "not-live",
    checkedAt: "2026-12-25",
    roleInFlow: "Forex/MT5 leg of the one flow, parked behind the bridge: Signal → Guardian → MT5 only after the bridge proves read-only first.",
    nextUnlock: "Bridge configured and verified read-only, then Leonard approval before any order path.",
    riskNote: "Saved profile is not a live connection. No MT5 figure on this page is a live balance or result.",
  },
  {
    name: "Coinbase/Base",
    status: "allianceforward.base.eth monitoring only",
    statusKind: "monitoring",
    checkedAt: "2026-12-25",
    roleInFlow: "Base wallet identity and on-chain monitoring in the flow: wallet activity is watched and journalled, not traded by GEM.",
    nextUnlock: "Verified read-only wallet link in Copy Center, then journal import — custody stays with the user.",
    riskNote: "Monitoring a public address is not custody and not trading. Never send funds to an address from a DM.",
  },
  {
    name: "Invo",
    status: "@crispybotcharger monitoring only",
    statusKind: "monitoring",
    checkedAt: "2026-12-25",
    roleInFlow: "Social/identity monitoring leg: signals and mentions watched for the Desk, handed to Market Economy review before any action.",
    nextUnlock: "Identity linking verified; until then it is a watch label, not a trading route.",
    riskNote: "A social handle can be impersonated. Official links only from this Desk page.",
  },
  {
    name: "Phantom",
    status: "Monitoring only, public-address level",
    statusKind: "monitoring",
    checkedAt: "2026-12-25",
    roleInFlow: "Solana wallet monitoring in the one flow: public address watched, activity journalled, swaps never signed by GEM.",
    nextUnlock: "User connects read-only in their own wallet; GEM never asks seed phrase or private key.",
    riskNote: "Anyone asking for your Phantom seed phrase is stealing, not supporting — stop and report.",
  },
  {
    name: "Farcaster",
    status: "Discovery monitoring only",
    statusKind: "monitoring",
    checkedAt: "2026-12-25",
    roleInFlow: "Discovery/community leg: posts and signals watched for Market Economy context, handed to Learn/Promoter review.",
    nextUnlock: "Identity linking implemented and verified; no posting or trading claim until then.",
    riskNote: "Discovery is not proof. A Farcaster post is never a receipt and never earnings evidence.",
  },
];

export type JournalGate = {
  id: string;
  label: string;
  detail: string;
  closed: number | null; // null = figures in review, no headline count
  target: number;
  moneyLabel: string;
};

export const journalGates: JournalGate[] = [
  {
    id: "paper-forward",
    label: "Paper-forward — Donchian + funding-maker",
    detail: "Testing — figures in review. Updated " + PAPER_TESTING_STATUS.updatedAt + ". Daily check cadence; review after 20 closed paper trades or 30 days from 2026-12-22. Paper is not earnings.",
    closed: null,
    target: 20,
    moneyLabel: "Test money — paper, not earnings",
  },
  {
    id: "haogou-mirror",
    label: "好犬 virtual mirror — BTCC prepared, not activated",
    detail: "Testing — figures in review. Updated " + PAPER_TESTING_STATUS.updatedAt + ". Mirrors the prepared settings only; no real copy, no deposit, no activation. Virtual is not earnings.",
    closed: null,
    target: 20,
    moneyLabel: "Test money — virtual, not earnings",
  },
];

export function gateProgressPct(closed: number | null, target: number): number {
  if (closed === null || !Number.isFinite(closed) || !Number.isFinite(target) || target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((closed / target) * 100)));
}

// Honest refresh label: a venue status is only as fresh as its last check.
// Stale never upgrades itself — refresh means a real re-check, not a timer.
export const VENUE_REFRESH_DAYS = 7;
export function venueFreshness(checkedAt: string, now: Date = new Date()): { ageDays: number; stale: boolean; label: string } {
  const ageDays = calendarAgeDays(checkedAt, now);
  if (ageDays === null) return { ageDays: -1, stale: true, label: "Last checked: unknown — treat as stale, re-check before trusting" };
  const stale = ageDays > VENUE_REFRESH_DAYS;
  const when = relativeAgeLabel(checkedAt, now);
  return { ageDays, stale, label: stale
    ? `Last checked ${checkedAt} (${when}) — STALE, refresh check due; do not treat as current`
    : `Last checked ${checkedAt} (${when})` };
}
export const VENUE_KIND_LABEL: Record<VenueStatusKind, string> = {
  "prepared-not-activated": "Prepared — NOT activated",
  "read-only": "Read-only — can see, never trade",
  "monitoring": "Monitoring only — not live trading",
  "not-live": "Not live — no connection claim",
};
