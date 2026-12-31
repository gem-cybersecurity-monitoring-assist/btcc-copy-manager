// Guardian risk checklist (interactive). Every item must be confirmed before
// a $10 test is even discussed; one unchecked item blocks. This never
// activates anything — Leonard approval and his final tap stay required.
import {
  scoreLiquidityFlow,
  type LiquidityFlowInput,
  type LiquidityFlowResult,
} from "./desk-liquidity-flow-guard.ts";
export { scoreLiquidityFlow };
export type { LiquidityFlowInput, LiquidityFlowResult };
export const GUARDIAN_CHECKLIST = [
  { id: "scorecard-known", label: "Scorecard fields known", detail: "Drawdown, leverage, follower PnL, profit-share and history are all known — unknown blocks eligible." },
  { id: "market-note", label: "Market Economy note read", detail: "Today's note is trade/watch, not no-trade. Economy, liquidity and liquidation checked before chart." },
  { id: "liquidity-flow", label: "Liquidity Flow Guard checked", detail: "Forced flow (liquidations), open-interest change, funding crowding and stablecoin/ETF cash flow scored together. Verdict trade only; watch or no-trade blocks. Unknown data = watch, never guess." },
  { id: "ten-cap", label: "$10 cap set", detail: "Only $10 with this trader. Scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review." },
  { id: "tp-sl", label: "TP60 / SL30 set", detail: "Take-profit 60% and stop-loss 30% per order, BTCUSDT first." },
  { id: "copy-off", label: "Copy-ongoing and Auto Update OFF", detail: "No automatic following of new positions or setting changes." },
  { id: "kill-switch", label: "Kill switch known", detail: "You know how to stop copying immediately and where the stop control is." },
  { id: "own-custody", label: "Own account, own custody", detail: "Funds stay in your own venue account. GEM never holds user money and never asks seed phrase, private key, password or OTP." },
  { id: "leonard-approval", label: "Leonard approval before activation", detail: "Checklist complete is not activation. Leonard reviews and the account owner taps the final confirmation." },
] as const;
export type GuardianCheckId = (typeof GUARDIAN_CHECKLIST)[number]["id"];
export type GuardianEvaluation = {
  ready: boolean;
  done: number;
  total: number;
  missing: string[];
  message: string;
  liquidityFlow: LiquidityFlowResult | null;
};
export function evaluateGuardian(
  checked: Record<string, boolean>,
  liquidityFlowInput?: LiquidityFlowInput,
): GuardianEvaluation {
  const missing = GUARDIAN_CHECKLIST.filter((i) => !checked[i.id]).map((i) => i.label);
  // When live liquidity readings are supplied, the guard verdict is a hard
  // gate on top of the manual checklist: only "trade" passes. Watch and
  // no-trade both block activation (gates stay closed); the manual
  // liquidity-flow item alone never overrides a hostile/unknown verdict.
  const liquidityFlow = liquidityFlowInput ? scoreLiquidityFlow(liquidityFlowInput) : null;
  if (liquidityFlow && liquidityFlow.verdict !== "trade" && !missing.includes("Liquidity Flow Guard checked")) {
    missing.push("Liquidity Flow Guard checked");
  }
  const done = GUARDIAN_CHECKLIST.length - missing.length;
  const ready = missing.length === 0;
  const flowNote = liquidityFlow
    ? ` Liquidity Flow Guard: ${liquidityFlow.verdict}${liquidityFlow.score === null ? "" : ` (score ${liquidityFlow.score}/100)`} — ${liquidityFlow.reasons.join("; ") || "no reasons"}.`
    : "";
  return {
    ready, done, total: GUARDIAN_CHECKLIST.length, missing, liquidityFlow,
    message: ready
      ? `Guardian checklist complete — ready for Leonard review. Nothing is activated by this checklist.${flowNote}`
      : `Guardian BLOCKED — ${missing.length} item(s) unchecked: ${missing.join("; ")}. Do not activate.${flowNote}`,
  };
}
