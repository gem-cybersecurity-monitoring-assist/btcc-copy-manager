import { blank, scoreTrader, seedTraders, type TraderProfile } from "./desk-scorecard.ts";

// Public trader detail pages: recorded profiles only, honest unknowns.
// A detail page is evidence display, never an activation route.
const SLUG_OVERRIDES: Record<string, string> = {
  "BTCC:好犬": "btcc-haogou",
  "Bitget:Hedge-Trader": "bitget-hedge-trader",
  "Hyperliquid:HLP": "hyperliquid-hlp",
};
export function traderSlug(p: TraderProfile): string {
  const override = SLUG_OVERRIDES[`${p.venue}:${p.name}`];
  if (override) return override;
  const slug = `${p.venue}-${p.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "trader";
}
export function traderBySlug(slug: string): TraderProfile | null {
  return seedTraders.find((t) => traderSlug(t) === slug) ?? null;
}
export function traderDetail(p: TraderProfile) {
  const v = scoreTrader(p);
  const fields = [
    { label: "Max drawdown", value: blank(p.drawdownPct, "%"), known: p.drawdownPct != null },
    { label: "Max leverage", value: blank(p.leverageMax, "x"), known: p.leverageMax != null },
    { label: "Follower PnL", value: blank(p.followerPnlUsdt, " USDT"), known: p.followerPnlUsdt != null },
    { label: "Profit-share", value: blank(p.profitSharePct, "%"), known: p.profitSharePct != null },
    { label: "History", value: blank(p.historyDays, " days"), known: p.historyDays != null },
    { label: "Pairs", value: p.pairs, known: true },
  ];
  return {
    slug: traderSlug(p), profile: p, verdict: v.verdict, reasons: v.reasons, fields,
    unknownCount: fields.filter((f) => !f.known).length,
    guardian: "Guardian gate: $10 test only, TP60/SL30, copy-ongoing OFF, Auto Update OFF, kill switch, scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review. This page activates nothing.",
  };
}
export const traderDetailSlugs = () => seedTraders.map(traderSlug);
