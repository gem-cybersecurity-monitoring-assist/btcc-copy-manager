import { parseKalshiMarket } from "../../../../../lib/live-predict.ts";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getJson(url: string) {
  const r = await fetch(url, { headers: { "User-Agent": "GEM-Desk/1.0" }, cache: "no-store", signal: AbortSignal.timeout(6_000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
const kalshi = (s: string) =>
  getJson(`https://api.elections.kalshi.com/trade-api/v2/markets?series_ticker=${s}&status=open&limit=5`)
    .then(parseKalshiMarket);

async function loadAsset(series: string, product: string) {
  const [market, tick, candles] = await Promise.allSettled([
    kalshi(series),
    getJson(`https://api.exchange.coinbase.com/products/${product}/ticker`),
    getJson(`https://api.exchange.coinbase.com/products/${product}/candles?granularity=60`),
  ]);
  const quoted = tick.status === "fulfilled" ? Number(tick.value?.price) : NaN;
  const price = Number.isFinite(quoted) && quoted > 0 ? quoted : null;
  const candidate = market.status === "fulfilled" ? market.value : null;
  const open = candidate ? Date.parse(candidate.open) : NaN;
  const close = candidate ? Date.parse(candidate.close) : NaN;
  const validMarket = candidate && candidate.ticker && Number.isFinite(candidate.target) && candidate.target > 0
    && Number.isFinite(open) && close > open ? candidate : null;
  const rows: unknown = candles.status === "fulfilled" ? candles.value : null;
  const history = validMarket && Array.isArray(rows) ? rows
    .filter((r): r is number[] => Array.isArray(r) && Number.isFinite(r[0]) && r[0] * 1000 >= open - 60_000
      && Number.isFinite(r[4]) && r[4] > 0)
    .sort((a, b) => a[0] - b[0])
    .map((r) => ({ t: r[0] * 1000, p: r[4] })) : [];
  return { market: validMarket ? { ...validMarket, price } : null, price, history };
}

async function loadMarketSnapshot() {
  const [btc, sol] = await Promise.all([loadAsset("KXBTC15M", "BTC-USD"), loadAsset("KXSOL15M", "SOL-USD")]);
  if (!btc.market && !sol.market && btc.price === null && sol.price === null) throw new Error("Market providers unavailable");
  return {
    ok: true, checkedAt: new Date().toISOString(),
    source: "Kalshi markets (Phantom Predict) · spot Coinbase",
    btc: btc.market, sol: sol.market,
    spot: { BTC: btc.price, SOL: sol.price },
    history: btc.history, historySol: sol.history,
  };
}

let snapshot: Awaited<ReturnType<typeof loadMarketSnapshot>> | undefined;
let expiresAt = 0;
let pending: ReturnType<typeof loadMarketSnapshot> | undefined;

export async function GET() {
  try {
    if (!snapshot || Date.now() >= expiresAt) {
      // Share public reads on this server instance during bursts of client requests.
      pending ??= loadMarketSnapshot().then((result) => {
        snapshot = result;
        expiresAt = Date.now() + 1_500;
        return result;
      }).finally(() => { pending = undefined; });
      snapshot = await pending;
    }
    return Response.json(snapshot, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false, error: "Market feed unavailable", checkedAt: new Date().toISOString() },
      { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
