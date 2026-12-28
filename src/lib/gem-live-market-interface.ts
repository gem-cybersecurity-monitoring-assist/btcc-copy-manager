// GEM live-market interface (parallel slice A, candidate base 82376f6).
//
// One typed contract for every live-market surface, wrapping the existing
// feed without changing it:
//   - src/lib/public-market.ts        parsePublicMarket / PublicMarketAsset
//   - src/app/api/v1/market/overview  CoinGecko public reference, 10 crypto
//   - src/components/gem-market-live  60s poll, stale after 180s, partial feed
//   - lib/live-predict.ts             Kalshi BTC/SOL 15m preview (event, limited)
//
// Rules encoded in the types, not just in copy:
//   - A price exists only on a present (fresh|stale) pair. A disconnected
//     pair carries priceUsd: null — missing data stays blank, never invented,
//     interpolated, carried forward, or substituted from another source.
//   - Every pair carries its own source, observation time, receipt time, age
//     and freshness. Feed-level status never upgrades a stale/missing pair.
//   - Market classes are declared separately from what was actually observed
//     in a snapshot. A class with no connected source says not-connected and
//     contributes no values; declaring a class never fabricates availability.
//   - Reference data is never a venue fill price (venueFillPrice: false).
// This module is pure: it performs no fetch and reads no clock unless the
// caller omits `now`. Adapters only re-shape already-fetched observations.

import type { PublicMarketAsset } from "./public-market.ts";

/** Every market class GEM may label. Presence here is NOT availability. */
export type GemMarketClass =
  | "crypto"
  | "stocks"
  | "etf"
  | "commodities"
  | "sports"
  | "weather"
  | "climate"
  | "event";

export const GEM_MARKET_CLASSES: readonly GemMarketClass[] = [
  "crypto",
  "stocks",
  "etf",
  "commodities",
  "sports",
  "weather",
  "climate",
  "event",
] as const;

/**
 * Declared availability of a class in this candidate, separate from any
 * single snapshot:
 *   available-reference — a real public reference feed is wired (crypto).
 *   limited-preview     — a narrow real preview exists, not a class feed.
 *   not-connected       — no verified source; show no values for the class.
 */
export type GemClassAvailabilityKind =
  | "available-reference"
  | "limited-preview"
  | "not-connected";

export type GemMarketClassAvailability = {
  marketClass: GemMarketClass;
  availability: GemClassAvailabilityKind;
  /** Named source, or null when nothing is connected. Never a guess. */
  source: string | null;
  /** Exact scope that is real today; what is NOT covered is stated too. */
  scope: string;
  /** No class here is executable through GEM; confirm in your own venue. */
  executable: false;
  /** True only when this snapshot actually contains observations of the class. */
  observedInSnapshot: boolean;
};

/** Per-pair freshness. `disconnected` means no usable observation at all. */
export type GemPairFreshness = "fresh" | "stale" | "disconnected";

export type GemDisconnectedReason =
  | "missing-from-response"
  | "feed-unavailable"
  | "invalid-observation";

export type GemPairProvenance = {
  /** Source label exactly as the feed reported it; null if it reported none. */
  source: string | null;
  /** Source-side asset id (e.g. CoinGecko "bitcoin"); null when absent. */
  sourceAssetId: string | null;
  kind: "public-reference" | "none";
  venueFillPrice: false;
  /** When the source says the observation was made (asset updatedAt). */
  observedAt: string | null;
  /** When the feed response was assembled (overview asOf), if reported. */
  receivedAt: string | null;
  /** now - observedAt, clamped at 0 for small clock skew; null if unknown. */
  ageMs: number | null;
  staleAfterMs: number;
  note: string;
};

type GemPairBase = {
  /** Canonical pair label, e.g. "BTC/USD". */
  pair: string;
  base: string;
  quote: "USD";
  marketClass: "crypto";
  name: string;
};

export type GemPresentPair = GemPairBase & {
  freshness: "fresh" | "stale";
  priceUsd: number;
  change24hPct: number | null;
  volume24hUsd: number | null;
  marketCapUsd: number | null;
  sparkline7d: readonly number[];
  provenance: GemPairProvenance & { observedAt: string; ageMs: number };
};

export type GemDisconnectedPair = GemPairBase & {
  freshness: "disconnected";
  reason: GemDisconnectedReason;
  priceUsd: null;
  change24hPct: null;
  volume24hUsd: null;
  marketCapUsd: null;
  sparkline7d: readonly [];
  provenance: GemPairProvenance & { observedAt: null; ageMs: null };
};

/** Discriminated by freshness: only a present pair may carry a price. */
export type GemLivePair = GemPresentPair | GemDisconnectedPair;

/**
 * Feed-level rollup. Precedence: disconnected (none present) > partial
 * (some present, some missing or stale) > stale (all present, all stale) >
 * available (all present and fresh). It never upgrades an individual pair.
 */
export type GemFeedStatus = "available" | "partial" | "stale" | "disconnected";

export type GemLiveMarketSnapshot = {
  schemaVersion: 1;
  /** When this snapshot was assembled by the adapter (caller clock). */
  generatedAt: string;
  feed: {
    status: GemFeedStatus;
    source: string | null;
    asOf: string | null;
    expectedPairs: number;
    presentPairs: number;
    freshPairs: number;
    stalePairs: number;
    /** Pair labels with no usable observation, e.g. ["SOL/USD"]. */
    missingPairs: readonly string[];
    /** Existing component poll cadence; recovery is retry, not invention. */
    retryAfterMs: number;
    note: string;
  };
  /** Always every expected pair, in canonical order, present or blank. */
  pairs: readonly GemLivePair[];
  /** Always every market class, declared availability kept separate. */
  classes: readonly GemMarketClassAvailability[];
};

/** Mirrors gem-market-live.tsx: stale after 180s, feed retries every 60s. */
export const GEM_STALE_AFTER_MS = 180_000;
export const GEM_FEED_RETRY_MS = 60_000;
/** Small future timestamps are clock skew; beyond this the row is untrusted. */
export const GEM_MAX_CLOCK_SKEW_MS = 60_000;

/** Source label the existing overview route reports for the crypto feed. */
export const GEM_PUBLIC_MARKET_SOURCE = "CoinGecko public market reference";

/**
 * The only pairs the existing feed can actually observe: the 10 ids
 * parsePublicMarket allows, in LIVE_PAIRS order. Anything else is out of
 * scope and must not be priced by this interface.
 */
export const GEM_LIVE_CRYPTO_PAIRS = [
  { sourceAssetId: "bitcoin", base: "BTC", name: "Bitcoin" },
  { sourceAssetId: "ethereum", base: "ETH", name: "Ethereum" },
  { sourceAssetId: "solana", base: "SOL", name: "Solana" },
  { sourceAssetId: "ripple", base: "XRP", name: "XRP" },
  { sourceAssetId: "dogecoin", base: "DOGE", name: "Dogecoin" },
  { sourceAssetId: "cardano", base: "ADA", name: "Cardano" },
  { sourceAssetId: "chainlink", base: "LINK", name: "Chainlink" },
  { sourceAssetId: "avalanche-2", base: "AVAX", name: "Avalanche" },
  { sourceAssetId: "litecoin", base: "LTC", name: "Litecoin" },
  { sourceAssetId: "polkadot", base: "DOT", name: "Polkadot" },
] as const;

type DeclaredClass = Omit<GemMarketClassAvailability, "observedInSnapshot">;

/**
 * Actual declared availability in candidate 82376f6, checked against the
 * wired routes. Only crypto has a class feed; event is the narrow Kalshi
 * BTC/SOL 15-minute preview; every other class has no source connected.
 */
export const GEM_DECLARED_CLASS_AVAILABILITY: readonly DeclaredClass[] = [
  {
    marketClass: "crypto",
    availability: "available-reference",
    source: GEM_PUBLIC_MARKET_SOURCE,
    scope:
      "10 pairs (BTC, ETH, SOL, XRP, DOGE, ADA, LINK, AVAX, LTC, DOT) vs USD via /api/v1/market/overview. Reference prices only, not venue fill prices; a partial response leaves missing pairs blank.",
    executable: false,
  },
  {
    marketClass: "stocks",
    availability: "not-connected",
    source: null,
    scope: "No verified stock source is connected. No stock values are shown.",
    executable: false,
  },
  {
    marketClass: "etf",
    availability: "not-connected",
    source: null,
    scope: "No verified ETF source is connected. No ETF values are shown.",
    executable: false,
  },
  {
    marketClass: "commodities",
    availability: "not-connected",
    source: null,
    scope: "No verified commodities source is connected. No commodity values are shown.",
    executable: false,
  },
  {
    marketClass: "sports",
    availability: "not-connected",
    source: null,
    scope: "No verified sports source is connected. No sports values are shown.",
    executable: false,
  },
  {
    marketClass: "weather",
    availability: "not-connected",
    source: null,
    scope: "No verified weather source is connected. No weather values are shown.",
    executable: false,
  },
  {
    marketClass: "climate",
    availability: "not-connected",
    source: null,
    scope: "No verified climate source is connected. No climate values are shown.",
    executable: false,
  },
  {
    marketClass: "event",
    availability: "limited-preview",
    source: "Kalshi markets (Phantom Predict) · spot Coinbase",
    scope:
      "BTC/SOL 15-minute up/down preview only, via /api/desk/live-predict. Not a general event, sports or weather feed; preview only, no placement. This adapter does not fetch it, so it is never observed in a crypto snapshot.",
    executable: false,
  },
] as const;

export type GemLiveMarketOptions = {
  /** Caller clock for freshness; defaults to the real clock. */
  now?: Date | string | number;
  staleAfterMs?: number;
  /** Source label to attribute observations to; defaults to the route label. */
  source?: string | null;
  /** Feed receipt time (overview asOf); null when the feed reported none. */
  receivedAt?: string | null;
  note?: string;
};

function resolveNow(now: GemLiveMarketOptions["now"]): number {
  const ms =
    now === undefined ? Date.now()
    : now instanceof Date ? now.getTime()
    : typeof now === "number" ? now
    : Date.parse(now);
  return Number.isFinite(ms) ? ms : Date.now();
}

function optionalFinite(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Classify one observation time. Unparseable or far-future times are not
 * fresh and not stale — the caller must treat them as disconnected.
 */
export function classifyGemFreshness(
  observedAt: string | null | undefined,
  now: Date | string | number = new Date(),
  staleAfterMs: number = GEM_STALE_AFTER_MS,
): { freshness: GemPairFreshness; ageMs: number | null } {
  if (typeof observedAt !== "string") return { freshness: "disconnected", ageMs: null };
  const observedMs = Date.parse(observedAt);
  if (!Number.isFinite(observedMs)) return { freshness: "disconnected", ageMs: null };
  const rawAge = resolveNow(now) - observedMs;
  if (rawAge < -GEM_MAX_CLOCK_SKEW_MS) return { freshness: "disconnected", ageMs: null };
  const ageMs = Math.max(0, rawAge);
  return { freshness: ageMs > staleAfterMs ? "stale" : "fresh", ageMs };
}

function classAvailability(cryptoObserved: boolean): GemMarketClassAvailability[] {
  return GEM_DECLARED_CLASS_AVAILABILITY.map((declared) => ({
    ...declared,
    observedInSnapshot: declared.marketClass === "crypto" ? cryptoObserved : false,
  }));
}

function buildSnapshot(
  pairs: GemLivePair[],
  feed: { source: string | null; asOf: string | null; note: string },
  nowMs: number,
): GemLiveMarketSnapshot {
  const present = pairs.filter((p): p is GemPresentPair => p.freshness !== "disconnected");
  const freshPairs = present.filter((p) => p.freshness === "fresh").length;
  const stalePairs = present.length - freshPairs;
  const missingPairs = pairs.filter((p) => p.freshness === "disconnected").map((p) => p.pair);
  const status: GemFeedStatus =
    present.length === 0 ? "disconnected"
    : missingPairs.length > 0 ? "partial"
    : stalePairs === present.length ? "stale"
    : stalePairs > 0 ? "partial"
    : "available";
  return {
    schemaVersion: 1,
    generatedAt: new Date(nowMs).toISOString(),
    feed: {
      status,
      source: feed.source,
      asOf: feed.asOf,
      expectedPairs: pairs.length,
      presentPairs: present.length,
      freshPairs,
      stalePairs,
      missingPairs,
      retryAfterMs: GEM_FEED_RETRY_MS,
      note: feed.note,
    },
    pairs,
    classes: classAvailability(present.length > 0),
  };
}

/**
 * Adapt already-parsed public-market assets into a full snapshot. Every
 * expected pair appears exactly once: present pairs keep only values the
 * source actually reported, missing/invalid pairs are disconnected with
 * null values. Unknown or duplicate rows are ignored, never priced.
 * Defensive even for typed input, so a malformed payload cannot fabricate.
 */
export function adaptPublicMarketAssets(
  assets: readonly PublicMarketAsset[] | null | undefined,
  options: GemLiveMarketOptions = {},
): GemLiveMarketSnapshot {
  const nowMs = resolveNow(options.now);
  const staleAfterMs =
    typeof options.staleAfterMs === "number" && options.staleAfterMs > 0
      ? options.staleAfterMs
      : GEM_STALE_AFTER_MS;
  const source = options.source === undefined ? GEM_PUBLIC_MARKET_SOURCE : options.source;
  const receivedAt =
    typeof options.receivedAt === "string" && Number.isFinite(Date.parse(options.receivedAt))
      ? options.receivedAt
      : null;
  const note =
    options.note ??
    "Spot reference data only. Missing pairs stay blank, never invented; confirm price, fees and eligibility in your venue before any trade.";

  const byId = new Map<string, PublicMarketAsset>();
  if (Array.isArray(assets)) {
    for (const asset of assets) {
      if (!asset || typeof asset !== "object") continue;
      if (typeof asset.id !== "string" || byId.has(asset.id)) continue;
      byId.set(asset.id, asset);
    }
  }

  const pairs: GemLivePair[] = GEM_LIVE_CRYPTO_PAIRS.map((expected) => {
    const base: GemPairBase = {
      pair: `${expected.base}/USD`,
      base: expected.base,
      quote: "USD",
      marketClass: "crypto",
      name: expected.name,
    };
    const asset = byId.get(expected.sourceAssetId);
    const disconnected = (reason: GemDisconnectedReason, detail: string): GemDisconnectedPair => ({
      ...base,
      freshness: "disconnected",
      reason,
      priceUsd: null,
      change24hPct: null,
      volume24hUsd: null,
      marketCapUsd: null,
      sparkline7d: [],
      provenance: {
        source,
        sourceAssetId: expected.sourceAssetId,
        kind: "none",
        venueFillPrice: false,
        observedAt: null,
        receivedAt,
        ageMs: null,
        staleAfterMs,
        note: detail,
      },
    });

    if (!asset) {
      return disconnected(
        "missing-from-response",
        `${base.pair} is missing from this source response. Price stays blank rather than invented; feed retries every ${GEM_FEED_RETRY_MS / 1000}s.`,
      );
    }
    const symbolMatches =
      typeof asset.symbol === "string" && asset.symbol.toUpperCase() === expected.base;
    const priceOk =
      typeof asset.priceUsd === "number" && Number.isFinite(asset.priceUsd) && asset.priceUsd > 0;
    const { freshness, ageMs } = classifyGemFreshness(asset.updatedAt, nowMs, staleAfterMs);
    if (!symbolMatches || !priceOk || freshness === "disconnected" || ageMs === null) {
      return disconnected(
        "invalid-observation",
        `${base.pair} observation failed validation (symbol, price or timestamp). Price stays blank rather than invented.`,
      );
    }
    return {
      ...base,
      name: typeof asset.name === "string" && asset.name ? asset.name : expected.name,
      freshness,
      priceUsd: asset.priceUsd,
      change24hPct: optionalFinite(asset.change24hPct),
      volume24hUsd: optionalFinite(asset.volume24hUsd),
      marketCapUsd: optionalFinite(asset.marketCapUsd),
      sparkline7d: Array.isArray(asset.sparkline7d)
        ? asset.sparkline7d.filter((v) => typeof v === "number" && Number.isFinite(v) && v > 0)
        : [],
      provenance: {
        source,
        sourceAssetId: expected.sourceAssetId,
        kind: "public-reference",
        venueFillPrice: false,
        observedAt: asset.updatedAt,
        receivedAt,
        ageMs,
        staleAfterMs,
        note:
          freshness === "stale"
            ? `${base.pair} observation is stale (older than ${staleAfterMs / 1000}s). Shown with its source time, never refreshed by invention.`
            : `${base.pair} public reference observation; not a venue fill price.`,
      },
    };
  });

  return buildSnapshot(pairs, { source, asOf: receivedAt, note }, nowMs);
}

/**
 * Adapt the existing /api/v1/market/overview payload (unknown JSON) into a
 * snapshot. A malformed or unavailable payload yields every pair
 * disconnected with null prices — the adapter never synthesizes a feed.
 * The payload's own source/asOf/note are preserved when reported.
 */
export function adaptMarketOverview(
  input: unknown,
  options: GemLiveMarketOptions = {},
): GemLiveMarketSnapshot {
  const nowMs = resolveNow(options.now);
  const row = input && typeof input === "object" ? (input as Record<string, unknown>) : null;
  const source =
    options.source !== undefined ? options.source
    : typeof row?.source === "string" && row.source ? row.source
    : null;
  const receivedAt =
    options.receivedAt !== undefined ? options.receivedAt
    : typeof row?.asOf === "string" ? row.asOf
    : null;
  const note =
    options.note ??
    (typeof row?.note === "string" && row.note
      ? row.note
      : "Market data unavailable; no live prices are inferred.");

  if (!row || !Array.isArray(row.assets) || row.status === "unavailable") {
    const snapshot = adaptPublicMarketAssets([], {
      ...options,
      now: nowMs,
      source,
      receivedAt,
      note,
    });
    return {
      ...snapshot,
      pairs: snapshot.pairs.map((pair) =>
        pair.freshness === "disconnected"
          ? {
              ...pair,
              reason: "feed-unavailable" as const,
              provenance: {
                ...pair.provenance,
                note: `${pair.pair} disconnected: feed unavailable. Price stays blank rather than invented; feed retries every ${GEM_FEED_RETRY_MS / 1000}s.`,
              },
            }
          : pair,
      ),
    };
  }
  return adaptPublicMarketAssets(row.assets as PublicMarketAsset[], {
    ...options,
    now: nowMs,
    source,
    receivedAt,
    note,
  });
}
