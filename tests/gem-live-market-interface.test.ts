import assert from "node:assert/strict";
import test from "node:test";
import {
  GEM_LIVE_CRYPTO_PAIRS,
  GEM_MARKET_CLASSES,
  adaptMarketOverview,
  adaptPublicMarketAssets,
  classifyGemFreshness,
} from "../src/lib/gem-live-market-interface.ts";
import { parsePublicMarket } from "../src/lib/public-market.ts";

const NOW = "2026-12-28T10:00:00.000Z";
const FRESH = "2026-12-28T09:59:30.000Z"; // 30s old
const STALE = "2026-12-28T09:50:00.000Z"; // 600s old, past the 180s gate

function asset(id: string, symbol: string, priceUsd: number, updatedAt = FRESH) {
  return {
    id,
    symbol,
    name: symbol,
    priceUsd,
    change24hPct: 1.5,
    volume24hUsd: 1000,
    marketCapUsd: 2000,
    updatedAt,
    sparkline7d: [priceUsd - 1, priceUsd],
  };
}

function allAssets(updatedAt = FRESH) {
  return GEM_LIVE_CRYPTO_PAIRS.map((p, i) => asset(p.sourceAssetId, p.base, 100 + i, updatedAt));
}

test("full fresh feed: every pair present, fresh, with provenance", () => {
  const snap = adaptPublicMarketAssets(allAssets(), { now: NOW, receivedAt: NOW });
  assert.equal(snap.feed.status, "available");
  assert.equal(snap.feed.expectedPairs, 10);
  assert.equal(snap.feed.presentPairs, 10);
  assert.equal(snap.feed.freshPairs, 10);
  assert.equal(snap.feed.stalePairs, 0);
  assert.deepEqual(snap.feed.missingPairs, []);
  assert.equal(snap.pairs.length, 10);
  assert.equal(snap.pairs[0].pair, "BTC/USD");
  const btc = snap.pairs[0];
  assert.equal(btc.freshness, "fresh");
  if (btc.freshness === "fresh") {
    assert.equal(btc.priceUsd, 100);
    assert.equal(btc.provenance.source, "CoinGecko public market reference");
    assert.equal(btc.provenance.sourceAssetId, "bitcoin");
    assert.equal(btc.provenance.kind, "public-reference");
    assert.equal(btc.provenance.venueFillPrice, false);
    assert.equal(btc.provenance.observedAt, FRESH);
    assert.equal(btc.provenance.receivedAt, NOW);
    assert.equal(btc.provenance.ageMs, 30_000);
  }
});

test("partial feed: missing pair is disconnected and blank, others stay live", () => {
  const assets = allAssets().filter((a) => a.id !== "solana");
  const snap = adaptPublicMarketAssets(assets, { now: NOW });
  assert.equal(snap.feed.status, "partial");
  assert.equal(snap.feed.presentPairs, 9);
  assert.deepEqual(snap.feed.missingPairs, ["SOL/USD"]);
  const sol = snap.pairs.find((p) => p.pair === "SOL/USD");
  assert.ok(sol);
  assert.equal(sol.freshness, "disconnected");
  assert.equal(sol.priceUsd, null);
  assert.equal(sol.change24hPct, null);
  assert.deepEqual(sol.sparkline7d, []);
  if (sol.freshness === "disconnected") assert.equal(sol.reason, "missing-from-response");
  assert.equal(sol.provenance.observedAt, null);
  assert.equal(sol.provenance.ageMs, null);
  // No fabricated substitute: exactly the 9 reported prices exist.
  assert.equal(snap.pairs.filter((p) => p.priceUsd !== null).length, 9);
});

test("stale pair keeps its real price and time, labelled stale per pair", () => {
  const assets = allAssets();
  assets[0] = asset("bitcoin", "BTC", 90000, STALE);
  const snap = adaptPublicMarketAssets(assets, { now: NOW });
  assert.equal(snap.feed.status, "partial");
  assert.equal(snap.feed.stalePairs, 1);
  assert.equal(snap.feed.freshPairs, 9);
  const btc = snap.pairs[0];
  assert.equal(btc.freshness, "stale");
  assert.equal(btc.priceUsd, 90000);
  assert.equal(btc.provenance.observedAt, STALE);
  assert.equal(btc.provenance.ageMs, 600_000);
  assert.match(btc.provenance.note, /stale/);
});

test("all stale is a stale feed; none present is disconnected, never invented", () => {
  const staleSnap = adaptPublicMarketAssets(allAssets(STALE), { now: NOW });
  assert.equal(staleSnap.feed.status, "stale");
  assert.equal(staleSnap.feed.stalePairs, 10);

  const empty = adaptPublicMarketAssets([], { now: NOW });
  assert.equal(empty.feed.status, "disconnected");
  assert.equal(empty.feed.presentPairs, 0);
  assert.equal(empty.pairs.length, 10);
  assert.ok(empty.pairs.every((p) => p.freshness === "disconnected" && p.priceUsd === null));
  assert.equal(empty.classes.find((c) => c.marketClass === "crypto")?.observedInSnapshot, false);
});

test("invalid observations disconnect instead of pricing: bad price, time, symbol, future", () => {
  const assets = allAssets();
  assets[0] = asset("bitcoin", "BTC", -5); // non-positive price
  assets[1] = asset("ethereum", "ETH", 3000, "not-a-date");
  assets[2] = asset("solana", "XXX", 100); // symbol mismatch
  assets[3] = asset("ripple", "XRP", 2, "2026-12-28T11:00:00.000Z"); // far future
  const snap = adaptPublicMarketAssets(assets, { now: NOW });
  for (const pair of ["BTC/USD", "ETH/USD", "SOL/USD", "XRP/USD"]) {
    const p = snap.pairs.find((x) => x.pair === pair);
    assert.equal(p?.freshness, "disconnected", pair);
    assert.equal(p?.priceUsd, null, pair);
    if (p?.freshness === "disconnected") assert.equal(p.reason, "invalid-observation", pair);
  }
  assert.equal(snap.feed.presentPairs, 6);
  assert.equal(snap.feed.status, "partial");
});

test("unknown and duplicate rows are ignored; optional fields never fabricated", () => {
  const assets = [
    asset("bitcoin", "BTC", 90000),
    asset("bitcoin", "BTC", 1), // duplicate: first wins, no overwrite
    { ...asset("unsupported-coin", "XXX", 5) },
    { ...asset("ethereum", "ETH", 3000), change24hPct: Number.NaN, volume24hUsd: null, sparkline7d: [1, -2, Number.NaN] },
  ];
  const snap = adaptPublicMarketAssets(assets as never, { now: NOW });
  assert.equal(snap.pairs[0].priceUsd, 90000);
  assert.equal(snap.feed.presentPairs, 2);
  const eth = snap.pairs[1];
  assert.equal(eth.change24hPct, null);
  assert.equal(eth.volume24hUsd, null);
  assert.deepEqual(eth.sparkline7d, [1]);
});

test("class availability is declared separately from observed snapshot data", () => {
  const snap = adaptPublicMarketAssets(allAssets(), { now: NOW });
  assert.deepEqual(snap.classes.map((c) => c.marketClass), [...GEM_MARKET_CLASSES]);
  const byClass = new Map(snap.classes.map((c) => [c.marketClass, c]));
  assert.equal(byClass.get("crypto")?.availability, "available-reference");
  assert.equal(byClass.get("crypto")?.observedInSnapshot, true);
  for (const cls of ["stocks", "etf", "commodities", "sports", "weather", "climate"] as const) {
    assert.equal(byClass.get(cls)?.availability, "not-connected", cls);
    assert.equal(byClass.get(cls)?.source, null, cls);
    assert.equal(byClass.get(cls)?.observedInSnapshot, false, cls);
  }
  // Event is only the narrow Kalshi BTC/SOL preview, never observed here.
  assert.equal(byClass.get("event")?.availability, "limited-preview");
  assert.match(byClass.get("event")?.scope ?? "", /BTC\/SOL 15-minute/);
  assert.equal(byClass.get("event")?.observedInSnapshot, false);
  assert.ok(snap.classes.every((c) => c.executable === false));
});

test("overview adapter preserves source/asOf/note and handles partial payloads", () => {
  const snap = adaptMarketOverview(
    {
      status: "partial",
      source: "CoinGecko public market reference",
      assets: [asset("bitcoin", "BTC", 90000)],
      asOf: NOW,
      note: "Spot reference data only.",
    },
    { now: NOW },
  );
  assert.equal(snap.feed.status, "partial");
  assert.equal(snap.feed.source, "CoinGecko public market reference");
  assert.equal(snap.feed.asOf, NOW);
  assert.equal(snap.feed.note, "Spot reference data only.");
  assert.equal(snap.feed.presentPairs, 1);
  assert.equal(snap.pairs[0].provenance.receivedAt, NOW);
});

test("unavailable or malformed overview yields all disconnected, no prices", () => {
  for (const input of [
    { status: "unavailable", source: "CoinGecko public market reference", assets: [], asOf: null, note: "down" },
    { error: "rate limited" },
    null,
    "nope",
    { status: "available", assets: "not-an-array" },
  ]) {
    const snap = adaptMarketOverview(input, { now: NOW });
    assert.equal(snap.feed.status, "disconnected");
    assert.ok(snap.pairs.every((p) => p.priceUsd === null && p.freshness === "disconnected"));
    const first = snap.pairs[0];
    if (first.freshness === "disconnected") assert.equal(first.reason, "feed-unavailable");
  }
  // A payload that reports no source must not gain an invented one.
  assert.equal(adaptMarketOverview(null, { now: NOW }).feed.source, null);
});

test("adapter wraps the existing parser output without changing its values", () => {
  const parsed = parsePublicMarket([
    {
      id: "bitcoin", symbol: "btc", name: "Bitcoin", current_price: 90000,
      price_change_percentage_24h: -2, total_volume: 120000, market_cap: 1000000,
      last_updated: FRESH, sparkline_in_7d: { price: [89000, 90000] },
    },
  ]);
  const snap = adaptPublicMarketAssets(parsed, { now: NOW });
  const btc = snap.pairs[0];
  assert.equal(btc.freshness, "fresh");
  assert.equal(btc.priceUsd, 90000);
  assert.equal(btc.change24hPct, -2);
  assert.deepEqual(btc.sparkline7d, [89000, 90000]);
  assert.equal(snap.feed.status, "partial");
});

test("freshness classifier: boundary, skew, and unparseable times", () => {
  assert.deepEqual(classifyGemFreshness(FRESH, NOW), { freshness: "fresh", ageMs: 30_000 });
  // Exactly at the gate is still fresh; one ms past it is stale (matches >180s).
  assert.equal(classifyGemFreshness("2026-12-28T09:57:00.000Z", NOW).freshness, "fresh");
  assert.equal(classifyGemFreshness("2026-12-28T09:56:59.999Z", NOW).freshness, "stale");
  // Small clock skew clamps to age 0 instead of disconnecting.
  assert.deepEqual(classifyGemFreshness("2026-12-28T10:00:30.000Z", NOW), { freshness: "fresh", ageMs: 0 });
  assert.equal(classifyGemFreshness("2026-12-28T10:05:00.000Z", NOW).freshness, "disconnected");
  assert.equal(classifyGemFreshness("bad", NOW).freshness, "disconnected");
  assert.equal(classifyGemFreshness(null, NOW).freshness, "disconnected");
});
