// Venue detail + journal gate data for GEM Crypto Desk.
// Honest labels only: monitoring is not live trading, prepared is not activated,
// paper/virtual figures are test money, never earnings. Checked 2026-12-25/26.

export type VenueDetail = {
  name: string;
  status: string;
  roleInFlow: string;
  nextUnlock: string;
  riskNote: string;
};

export const venueDetails: VenueDetail[] = [
  {
    name: "BTCC",
    status: "Affiliate verified (root 7PSOT6), copy prepared, NOT activated",
    roleInFlow: "Main copy venue in the flow: Scorecard → Guardian → BTCC copy settings → Journal receipt. Leader 好犬 is prepared at 10 USDT max, BTCUSDT only, TP60/SL30, copy-ongoing OFF, Auto Update OFF.",
    nextUnlock: "Leonard funding decision + final activation tap in his own account. Nothing activates from this page.",
    riskNote: "Futures balance was 0.13 USDT against 10 USDT needed at last check — prepared does not mean funded or live. Drawdown unknown, so verdict stays WATCH.",
  },
  {
    name: "Bitget",
    status: "Read-only verified, $0.32 USDT equity last check",
    roleInFlow: "Read-only balance/position visibility in the flow and second scorecard venue. Hedge-Trader is watch-only: minimum copy is 200 USDT total in both modes, so no $10 test is possible there.",
    nextUnlock: "A trader that passes scorecard at a $10-compatible minimum, or Leonard deciding the 200 USDT question — deferred, not assumed.",
    riskNote: "Read-only key can see, never trade. Headline ROI is ignored; drawdown, leverage and follower PnL decide.",
  },
  {
    name: "MT5",
    status: "Saved investor profile, bridge NOT live",
    roleInFlow: "Forex/MT5 leg of the one flow, parked behind the bridge: Signal → Guardian → MT5 only after the bridge proves read-only first.",
    nextUnlock: "Bridge configured and verified read-only, then Leonard approval before any order path.",
    riskNote: "Saved profile is not a live connection. No MT5 figure on this page is a live balance or result.",
  },
  {
    name: "Coinbase/Base",
    status: "allianceforward.base.eth monitoring only",
    roleInFlow: "Base wallet identity and on-chain monitoring in the flow: wallet activity is watched and journalled, not traded by GEM.",
    nextUnlock: "Verified read-only wallet link in Copy Center, then journal import — custody stays with the user.",
    riskNote: "Monitoring a public address is not custody and not trading. Never send funds to an address from a DM.",
  },
  {
    name: "Invo",
    status: "@crispybotcharger monitoring only",
    roleInFlow: "Social/identity monitoring leg: signals and mentions watched for the Desk, handed to Market Economy review before any action.",
    nextUnlock: "Identity linking verified; until then it is a watch label, not a trading route.",
    riskNote: "A social handle can be impersonated. Official links only from this Desk page.",
  },
  {
    name: "Phantom",
    status: "Monitoring only, public-address level",
    roleInFlow: "Solana wallet monitoring in the one flow: public address watched, activity journalled, swaps never signed by GEM.",
    nextUnlock: "User connects read-only in their own wallet; GEM never asks seed phrase or private key.",
    riskNote: "Anyone asking for your Phantom seed phrase is stealing, not supporting — stop and report.",
  },
  {
    name: "Farcaster",
    status: "Discovery monitoring only",
    roleInFlow: "Discovery/community leg: posts and signals watched for Market Economy context, handed to Learn/Promoter review.",
    nextUnlock: "Identity linking implemented and verified; no posting or trading claim until then.",
    riskNote: "Discovery is not proof. A Farcaster post is never a receipt and never earnings evidence.",
  },
];

export type JournalGate = {
  id: string;
  label: string;
  detail: string;
  closed: number;
  target: number;
  moneyLabel: string;
};

export const journalGates: JournalGate[] = [
  {
    id: "paper-forward",
    label: "Paper-forward — Donchian + funding-maker",
    detail: "3 open, 0 closed, -1.89 USDT net entry costs + funding, exit costs uncharged. Checked 2026-12-25. Daily check cadence; review after 20 closed paper trades or 30 days from 2026-12-22.",
    closed: 0,
    target: 20,
    moneyLabel: "Test money — paper, not earnings",
  },
  {
    id: "haogou-mirror",
    label: "好犬 virtual mirror — BTCC prepared, not activated",
    detail: "0/20 closed, virtual 10 USDT unchanged. Mirrors the prepared settings only; no real copy, no deposit, no activation.",
    closed: 0,
    target: 20,
    moneyLabel: "Test money — virtual, not earnings",
  },
];

export function gateProgressPct(closed: number, target: number): number {
  if (!Number.isFinite(closed) || !Number.isFinite(target) || target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((closed / target) * 100)));
}
