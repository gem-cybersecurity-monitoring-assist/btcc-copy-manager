import { parseKalshiMarket } from "../../../../../lib/live-predict.ts";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getJson(url: string) {
  const r = await fetch(url, { headers: { "User-Agent": "GEM-Desk/1.0" }, cache: "no-store" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
const kalshi = (s: string) =>
  getJson(`https://api.elections.kalshi.com/trade-api/v2/markets?series_ticker=${s}&status=open&limit=5`)
    .then(parseKalshiMarket);

export async function GET() {
  try {
    const [btc, sol, btcTick, solTick, candles, solCandles] = await Promise.all([
      kalshi("KXBTC15M"), kalshi("KXSOL15M"),
      getJson("https://api.exchange.coinbase.com/products/BTC-USD/ticker"),
      getJson("https://api.exchange.coinbase.com/products/SOL-USD/ticker"),
      getJson("https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=60"),
      getJson("https://api.exchange.coinbase.com/products/SOL-USD/candles?granularity=60"),
    ]);
    const hist = (rows: unknown, open: string) => {
      const openTs = Date.parse(open) / 1000;
      return (rows as number[][])
        .filter((r) => r[0] >= openTs - 60)
        .sort((a, b) => a[0] - b[0])
        .map((r) => ({ t: r[0] * 1000, p: Number(r[4]) }));
    };
    const history = hist(candles, btc.open);
    const historySol = hist(solCandles, sol.open);
    return Response.json({
      ok: true, checkedAt: new Date().toISOString(),
      source: "Kalshi markets (Phantom Predict) · spot Coinbase",
      btc: { ...btc, price: Number(btcTick.price) },
      sol: { ...sol, price: Number(solTick.price) },
      history, historySol,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ ok: false, error: String(e), checkedAt: new Date().toISOString() },
      { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
