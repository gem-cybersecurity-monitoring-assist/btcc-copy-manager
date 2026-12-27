// GEM Crypto Desk — true live Predict review (Leonard 2026-12-27).
// Phantom Predict is powered by Kalshi: KXBTC15M / KXSOL15M 15-minute
// up/down markets give target, Up/Down %, close time. Spot ticks stream
// in the browser over Coinbase Exchange websocket; this lib only parses
// Kalshi payloads (server-side proxy avoids browser CORS). Preview only:
// no placement, no advice, no income promise. No fake interpolation —
// every point drawn is a real fetched tick/candle close.
export const LIVE_PREDICT_URL = "https://btcc-copy-manager.vercel.app/desk/live";
export const COINBASE_WS = "wss://ws-feed.exchange.coinbase.com";

export type PredictMarket = {
  ticker: string; target: number; up: number | null; down: number | null;
  yesAsk: number; noAsk: number; open: string; close: string;
};

export function parseKalshiMarket(payload: unknown): PredictMarket {
  const markets = (payload as { markets?: Record<string, unknown>[] })?.markets ?? [];
  const active = markets.filter((m) => m.status === "active")
    .sort((a, b) => String(a.close_time).localeCompare(String(b.close_time)));
  if (!active.length) throw new Error("no active market");
  const m = active[0];
  const last = Number(m.last_price_dollars) || 0;
  const yes = last || (Number(m.yes_bid_dollars) + Number(m.yes_ask_dollars)) / 2;
  // No trades/quotes yet this window (all zero): honest null, never fake 0/100.
  const quoted = yes > 0 && yes < 1;
  const up = quoted ? Math.round(yes * 100) : null;
  return {
    ticker: String(m.ticker), target: Number(m.floor_strike),
    up, down: up === null ? null : 100 - up,
    yesAsk: Number(m.yes_ask_dollars), noAsk: Number(m.no_ask_dollars),
    open: String(m.open_time), close: String(m.close_time),
  };
}

export function payoutExample(ask: number, stake = 100): number {
  return ask > 0 ? Math.round((stake / ask) * 100) / 100 : 0;
}
