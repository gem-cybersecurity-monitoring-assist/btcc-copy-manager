// Phase 1 unified dashboard planning model.
// Personal-use planning data only: no live trading, no credentials, no fake
// live figures. Statuses describe connection routes, not account balances.

export type VenueStatus =
  | "live-read-only"
  | "guide-only"
  | "public-address-only"
  | "not-implemented"
  | "bridge-not-configured"
  | "monitoring-planned"
  | "paper-only";

export type VenueCard = {
  id: string;
  name: string;
  status: VenueStatus;
  statusLabel: string;
  route: string;
  nextStep: string;
};

export const venueCards: VenueCard[] = [
  {
    id: "btcc",
    name: "BTCC",
    status: "guide-only",
    statusLabel: "Guide / import only",
    route:
      "Native copy enrollment stays inside BTCC; futures API suspended, no invented automation.",
    nextStep: "Fund futures 10 USDT, re-check prepared form, Leonard taps Copy trade now.",
  },
  {
    id: "bitget",
    name: "Bitget",
    status: "live-read-only",
    statusLabel: "Live read-only",
    route: "Read-only API key (UTA Manage only), sealed server-side.",
    nextStep: "Rotate key to a strong passphrase via secure paste.",
  },
  {
    id: "phantom",
    name: "Phantom",
    status: "public-address-only",
    statusLabel: "Public address only",
    route: "Public wallet-address visibility. No seed phrase or private key, ever.",
    nextStep: "Add public address(es) for monitoring.",
  },
  {
    id: "metamask",
    name: "MetaMask",
    status: "public-address-only",
    statusLabel: "Public address only",
    route: "Public EVM address visibility. No signature or transaction requested.",
    nextStep: "Connect to verify active public address.",
  },
  {
    id: "base",
    name: "Base",
    status: "public-address-only",
    statusLabel: "Network check",
    route: "Base mainnet address check through the connected EVM wallet.",
    nextStep: "Verify Base address in MetaMask.",
  },
  {
    id: "farcaster",
    name: "Farcaster",
    status: "not-implemented",
    statusLabel: "Not implemented",
    route: "Social discovery / public profile context. Identity linking not implemented.",
    nextStep: "Provide username/FID for read-only monitoring.",
  },
  {
    id: "mt5",
    name: "MetaTrader 5",
    status: "bridge-not-configured",
    statusLabel: "Bridge not configured",
    route: "Investor (read-only) login saved; no figures until a bridge is chosen.",
    nextStep: "Choose MT5 bridge route (Bitget-MT5-LIVE1).",
  },
  {
    id: "coinbase-wallet",
    name: "Coinbase Wallet",
    status: "monitoring-planned",
    statusLabel: "Monitoring planned",
    route:
      "Leaderboard discovery; approval-mode or public-address monitoring. Leonard signs every transaction.",
    nextStep: "Confirm public address / approval-mode route.",
  },
  {
    id: "invo",
    name: "Invo",
    status: "monitoring-planned",
    statusLabel: "Monitoring planned",
    route:
      "Social perps discovery; public-wallet read-only monitoring, mimic stays manual in app.",
    nextStep: "Trader check before any mimic; no token/key extraction.",
  },
  {
    id: "crypto-signal-bot",
    name: "Crypto Signal Bot",
    status: "paper-only",
    statusLabel: "Paper / testnet only",
    route:
      "Signal and risk-evidence engine. Live trading, mainnet and withdrawals fail-closed.",
    nextStep: "Link paper evidence into the journal review loop.",
  },
];

export const testRule = {
  testAmountUsdt: 10,
  label: "$10 test rule",
  detail:
    "Every new venue or trader starts at 10 USDT total. Scale one step only after 20 closed trades net positive after fees, funding and profit-share, with Leonard's approval.",
} as const;

// Planning data only — prepared in BTCC, NOT activated, awaiting funding.
export const preparedLeader = {
  venue: "BTCC",
  leader: "好犬",
  state: "prepared-not-activated",
  stateLabel: "Prepared — not activated",
  settings: [
    ["Margin mode", "Fixed Margin"],
    ["Per order", "10 USDT"],
    ["Maximum copy margin", "10 USDT"],
    ["Copy ongoing positions", "OFF"],
    ["Auto Update", "OFF"],
    ["Contract", "BTCUSDT only"],
    ["Take-profit per order", "60%"],
    ["Stop-loss per order", "30%"],
    ["Trader stop-loss", "11 USDT (BTCC minimum; per-order SL is effective protection)"],
  ] as const,
  blocker: "Futures balance must reach 10 USDT; final Copy trade now tap is Leonard's.",
} as const;

export type Scorecard = {
  leader: string;
  venue: string;
  roi30dPct: number | null;
  winRatePct: number | null;
  maxDrawdownPct: number | null;
  sharpe: number | null;
  sortino: number | null;
  calmar: number | null;
  leverageMax: number | null;
  followerPnlUsdt: number | null;
  activeDays: number | null;
  profitSharePct: number | null;
};

export type Verdict = "pass" | "watch" | "avoid";

// Hard gates first: follower PnL, leverage, drawdown. Never ROI alone.
export function scorecardVerdict(card: Scorecard): { verdict: Verdict; reasons: string[] } {
  const reasons: string[] = [];
  if (card.followerPnlUsdt !== null && card.followerPnlUsdt < 0)
    reasons.push("Followers lose while leader profits");
  if (card.leverageMax !== null && card.leverageMax > 10)
    reasons.push(`Leverage above 10x (${card.leverageMax}x)`);
  if (card.maxDrawdownPct !== null && card.maxDrawdownPct > 30)
    reasons.push(`Max drawdown above 30% (${card.maxDrawdownPct}%)`);
  if (reasons.length) return { verdict: "avoid", reasons };

  const missing: string[] = [];
  if (card.followerPnlUsdt === null) missing.push("follower PnL unknown");
  if (card.leverageMax === null) missing.push("leverage unknown");
  if (card.maxDrawdownPct === null) missing.push("max drawdown unknown");
  if (card.activeDays !== null && card.activeDays < 90)
    missing.push(`only ${card.activeDays} active days`);
  if (card.winRatePct !== null && card.winRatePct > 90)
    missing.push("win rate above 90% — rare large loss risk");
  if (missing.length) return { verdict: "watch", reasons: missing };

  return { verdict: "pass", reasons: ["Passes follower-PnL, leverage and drawdown gates"] };
}

// Researched planning example (BTCC, 2026-12-22). Drawdown/ratios not shown
// by BTCC, so they stay null — never invented.
export const exampleScorecard: Scorecard = {
  leader: "好犬",
  venue: "BTCC",
  roi30dPct: 13.16,
  winRatePct: 87.69,
  maxDrawdownPct: null,
  sharpe: null,
  sortino: null,
  calmar: null,
  leverageMax: 10,
  followerPnlUsdt: 4654.58,
  activeDays: 153,
  profitSharePct: 10,
};

export type JournalEntry = {
  id: string;
  date: string;
  venue: string;
  leader: string;
  pair: string;
  netPnlUsdt: number;
  lesson: string;
};

export const REVIEW_GATE_TRADES = 20;

export function journalSummary(entries: JournalEntry[]) {
  const closed = entries.length;
  const netPnlUsdt = entries.reduce((sum, e) => sum + e.netPnlUsdt, 0);
  return {
    closed,
    remaining: Math.max(0, REVIEW_GATE_TRADES - closed),
    netPnlUsdt: Math.round(netPnlUsdt * 100) / 100,
    reviewReady: closed >= REVIEW_GATE_TRADES,
  };
}
