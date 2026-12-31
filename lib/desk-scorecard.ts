// GEM Crypto Desk trader scorecard + Guardian verdict.
// Rule from Leonard: unknown risk is never scored as safe. Any unknown
// drawdown, leverage, follower PnL, profit-share or history blocks PASS.
export type TraderProfile = {
  venue: string; name: string;
  drawdownPct: number | null; leverageMax: number | null;
  followerPnlUsdt: number | null; profitSharePct: number | null;
  historyDays: number | null; pairs: string;
  note: string; checkedAt: string; avatarUrl?: string; handle?: string; followers?: number | null; strategy?: string; losses?: string; costs?: string;
};
export type Verdict = "PASS" | "WATCH" | "REJECT";
export function scoreTrader(p: TraderProfile): { verdict: Verdict; reasons: string[] } {
  const reasons: string[] = [];
  const unknown: string[] = [];
  const bad=(v:number|null,min:number,max=Infinity)=>v==null||!Number.isFinite(v)||v<min||v>max;
  if (bad(p.drawdownPct,0,100)) unknown.push("drawdown");
  if (bad(p.leverageMax,0.0001)) unknown.push("leverage");
  if (bad(p.followerPnlUsdt,-Infinity)) unknown.push("follower PnL");
  if (bad(p.profitSharePct,0,100)) unknown.push("profit-share");
  if (bad(p.historyDays,0)) unknown.push("history");
  if (unknown.length) reasons.push(`Unknown ${unknown.join(", ")} blocks eligible`);
  if (p.drawdownPct != null && p.drawdownPct > 20) reasons.push("Drawdown above 20%");
  if (p.leverageMax != null && p.leverageMax > 10) reasons.push("Leverage above 10x");
  if (p.followerPnlUsdt != null && p.followerPnlUsdt <= 0) reasons.push("Follower PnL not positive");
  if (p.profitSharePct != null && p.profitSharePct > 30) reasons.push("Profit-share above 30%");
  const hard = reasons.some((r) => /above|not positive/.test(r));
  if (hard) return { verdict: "REJECT", reasons };
  if (unknown.length) return { verdict: "WATCH", reasons };
  if ((p.historyDays ?? 0) < 90) return { verdict: "WATCH", reasons: [...reasons, "History under 90 days"] };
  return { verdict: "PASS", reasons: ["Guardian $10 cap, TP60/SL30, 20-trade gate before scale"] };
}
// Seed only figures already recorded in GEM checks; unknown stays null/blank.
export const seedTraders: TraderProfile[] = [
  { venue: "BTCC", name: "\u597d\u72ac", drawdownPct: null, leverageMax: null, followerPnlUsdt: null, profitSharePct: null, historyDays: null, pairs: "BTCUSDT only (prepared settings)", note: "WATCH — copy prepared, NOT activated. 10 USDT max, TP60/SL30, copy-ongoing/Auto Update OFF. Funding was 0.13 vs 10 USDT needed.", checkedAt: "Checked 2026-12-22; virtual mirror testing, figures in review, updated 2026-12-26" },
  { venue: "Bitget", name: "Hedge-Trader", drawdownPct: 1.15, leverageMax: 5, followerPnlUsdt: 7574.26, profitSharePct: 11, historyDays: 39, pairs: "ETH/BTC", note: "WATCH — cleanest risk profile but history under 90 days. Minimum copy verified 200 USDT total — no $10 test possible on Bitget.", checkedAt: "Scored 2026-12-22" },
  { venue: "Hyperliquid", name: "HLP", drawdownPct: 5.68, leverageMax: null, followerPnlUsdt: null, profitSharePct: 0, historyDays: 1327, pairs: "Multi-asset vault (not BTC/ETH only)", note: "Benchmark only — eligibility pending (restricted-jurisdiction banner seen); 4-day lockup. Not a $10 copy test.", checkedAt: "Scored 2026-12-22" },
];
export const blank = (v: number | null, suffix = "") => (v == null ? "unknown" : `${v}${suffix}`);
