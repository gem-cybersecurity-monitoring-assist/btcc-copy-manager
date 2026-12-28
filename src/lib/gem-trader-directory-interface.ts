// GEM verified trader directory — typed interface + validation only.
//
// Contract (Leonard's rules, mirrored from lib/desk-scorecard.ts):
// - Real, sourced, consented profiles/photos/quotes only. Nothing here
//   invents a person, metric, photo or quote: absent evidence stays
//   null, displays blank, and forces WATCH — never PASS.
// - Scorecard verdict is always derived (scoreTrader), never stored or
//   trusted from input: unknown drawdown/leverage/follower PnL/
//   profit-share/history => WATCH; drawdown >20%, leverage >10x,
//   follower PnL <=0, or profit-share >30% => REJECT; history <90 days
//   => WATCH. REJECT entries are never publishable in the directory.
// - Cohort membership (Trending / Outperformers / Long Track Record /
//   Multi-Asset) requires its own sourced evidence per cohort; a bare
//   label is invalid.
// - Guardian gate on every entry: $10 test cap, scale only after 20
//   closed trades net positive after fees/funding/profit-share, plus
//   Leonard review. This module activates/copies nothing.
import { scoreTrader, type TraderProfile, type Verdict } from "../../lib/desk-scorecard.ts";

export const GEM_TRADER_COHORTS = [
  "Trending",
  "Outperformers",
  "Long Track Record",
  "Multi-Asset",
] as const;
export type GemTraderCohort = (typeof GEM_TRADER_COHORTS)[number];

export const GUARDIAN_GATE = {
  testCapUsd: 10,
  scaleAfterClosedTrades: 20,
  takeProfitPct: 60,
  stopLossPct: 30,
  note: "$10 test only; scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review. Directory listing activates nothing.",
} as const;

/** A retrievable source for a claim. No source => the claim may not publish. */
export type EvidenceRef = {
  sourceLabel: string; // e.g. venue profile page, signed consent record
  sourceUrl: string; // https only
  retrievedAt: string; // ISO date/datetime the source was checked
};

export type ConsentScope = "profile" | "photo" | "quote";
export type TraderConsent = {
  status: "consented";
  consentedAt: string; // ISO date/datetime
  scope: ConsentScope[]; // must include "profile"; "photo"/"quote" gate those fields
  evidence: EvidenceRef;
};

export type TraderPhoto = { url: string; alt: string; credit: string | null };
export type TraderQuote = { text: string; attributedAt: string; evidence: EvidenceRef };

/** Nullable = unknown. Unknown displays blank and blocks PASS (WATCH). */
export type TraderMetrics = {
  drawdownPct: number | null;
  leverageMax: number | null;
  followerPnlUsdt: number | null;
  profitSharePct: number | null;
  historyDays: number | null;
};

export type CohortEvidence =
  | {
      cohort: "Trending";
      windowDays: number; // observation window, 1..90
      previousCopiers: number;
      observedCopiers: number; // must exceed previousCopiers
      evidence: EvidenceRef;
    }
  | {
      cohort: "Outperformers";
      windowDays: number;
      roiPct: number; // must exceed benchmarkRoiPct; follower PnL must be known > 0
      benchmarkLabel: string;
      benchmarkRoiPct: number;
      evidence: EvidenceRef;
    }
  | {
      cohort: "Long Track Record";
      historyDays: number; // >= 365 and equal to metrics.historyDays
      evidence: EvidenceRef;
    }
  | {
      cohort: "Multi-Asset";
      assets: string[]; // >= 2 distinct traded assets/pairs, sourced
      evidence: EvidenceRef;
    };

export type GemTraderDirectoryEntry = {
  id: string; // stable slug, unique in the directory
  displayName: string;
  handle: string | null;
  venue: string;
  pairs: string[];
  metrics: TraderMetrics;
  checkedAt: string; // ISO date/datetime metrics were checked
  source: EvidenceRef; // source for profile + metrics
  consent: TraderConsent;
  photo: TraderPhoto | null; // null unless real + photo-consented
  quote: TraderQuote | null; // null unless real + quote-consented
  cohortEvidence: CohortEvidence[]; // >= 1, at most one per cohort
};

export type DirectoryEvaluation = {
  verdict: Verdict;
  reasons: string[];
  /** Valid, consented, sourced, and not REJECT. WATCH may publish with blanks. */
  publishable: boolean;
  errors: string[];
  /** Unknown metrics render blank ("") — never 0, never guessed. */
  display: Record<keyof TraderMetrics, string>;
  guardian: typeof GUARDIAN_GATE;
};

export type ValidationResult =
  | { ok: true; entry: GemTraderDirectoryEntry; errors: [] }
  | { ok: false; entry: null; errors: string[] };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 200): string | null =>
  typeof v === "string" && v.trim().length > 0 && v.trim().length <= max ? v.trim() : null;
const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const nullableNum = (v: unknown): number | null | undefined =>
  v === null ? null : num(v) ?? undefined; // undefined = malformed
const isoDate = (v: unknown): string | null => {
  const s = str(v, 40);
  return s !== null && !Number.isNaN(Date.parse(s)) ? s : null;
};
const httpsUrl = (v: unknown): string | null => {
  const s = str(v, 500);
  if (s === null) return null;
  try {
    return new URL(s).protocol === "https:" ? s : null;
  } catch {
    return null;
  }
};

function parseEvidence(v: unknown, path: string, errors: string[]): EvidenceRef | null {
  if (!isRecord(v)) {
    errors.push(`${path}: sourced evidence required`);
    return null;
  }
  const sourceLabel = str(v.sourceLabel);
  const sourceUrl = httpsUrl(v.sourceUrl);
  const retrievedAt = isoDate(v.retrievedAt);
  if (!sourceLabel) errors.push(`${path}.sourceLabel: required`);
  if (!sourceUrl) errors.push(`${path}.sourceUrl: https URL required`);
  if (!retrievedAt) errors.push(`${path}.retrievedAt: ISO date required`);
  return sourceLabel && sourceUrl && retrievedAt ? { sourceLabel, sourceUrl, retrievedAt } : null;
}

function parseCohortEvidence(
  v: unknown,
  metrics: TraderMetrics,
  errors: string[],
): CohortEvidence | null {
  if (!isRecord(v) || typeof v.cohort !== "string") {
    errors.push("cohortEvidence[]: cohort required");
    return null;
  }
  const evidence = parseEvidence(v.evidence, `cohortEvidence[${v.cohort}].evidence`, errors);
  if (!evidence) return null;
  switch (v.cohort) {
    case "Trending": {
      const windowDays = num(v.windowDays);
      const previousCopiers = num(v.previousCopiers);
      const observedCopiers = num(v.observedCopiers);
      if (
        windowDays === null || !Number.isInteger(windowDays) || windowDays < 1 || windowDays > 90 ||
        previousCopiers === null || !Number.isInteger(previousCopiers) || previousCopiers < 0 ||
        observedCopiers === null || !Number.isInteger(observedCopiers) ||
        observedCopiers <= previousCopiers
      ) {
        errors.push("Trending: needs windowDays 1..90 and observedCopiers > previousCopiers (sourced growth)");
        return null;
      }
      return { cohort: "Trending", windowDays, previousCopiers, observedCopiers, evidence };
    }
    case "Outperformers": {
      const windowDays = num(v.windowDays);
      const roiPct = num(v.roiPct);
      const benchmarkLabel = str(v.benchmarkLabel);
      const benchmarkRoiPct = num(v.benchmarkRoiPct);
      if (
        windowDays === null || !Number.isInteger(windowDays) || windowDays < 1 ||
        roiPct === null || benchmarkRoiPct === null || !benchmarkLabel ||
        roiPct <= benchmarkRoiPct
      ) {
        errors.push("Outperformers: needs windowDays, benchmark, and roiPct above benchmarkRoiPct");
        return null;
      }
      if (metrics.followerPnlUsdt === null || metrics.followerPnlUsdt <= 0) {
        errors.push("Outperformers: follower PnL must be known and positive");
        return null;
      }
      return { cohort: "Outperformers", windowDays, roiPct, benchmarkLabel, benchmarkRoiPct, evidence };
    }
    case "Long Track Record": {
      const historyDays = num(v.historyDays);
      if (
        historyDays === null || !Number.isInteger(historyDays) || historyDays < 365 ||
        metrics.historyDays !== historyDays
      ) {
        errors.push("Long Track Record: needs sourced historyDays >= 365 matching metrics.historyDays");
        return null;
      }
      return { cohort: "Long Track Record", historyDays, evidence };
    }
    case "Multi-Asset": {
      const assets = Array.isArray(v.assets)
        ? [...new Set(v.assets.map((a) => str(a, 40)).filter((a): a is string => a !== null))]
        : [];
      if (assets.length < 2) {
        errors.push("Multi-Asset: needs at least 2 distinct sourced assets/pairs");
        return null;
      }
      return { cohort: "Multi-Asset", assets, evidence };
    }
    default:
      errors.push(`cohortEvidence[]: unknown cohort "${v.cohort}"`);
      return null;
  }
}

/** Runtime validation for untrusted input. Any supplied verdict is ignored. */
export function validateDirectoryEntry(input: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, entry: null, errors: ["entry: object required"] };

  const id = str(input.id, 80);
  if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) errors.push("id: lowercase slug required");
  const displayName = str(input.displayName, 100);
  if (!displayName) errors.push("displayName: required (real name/handle only)");
  const handle = input.handle === null ? null : str(input.handle, 100);
  if (input.handle !== null && handle === null) errors.push("handle: string or null");
  const venue = str(input.venue, 60);
  if (!venue) errors.push("venue: required");
  const pairs = Array.isArray(input.pairs)
    ? [...new Set(input.pairs.map((p) => str(p, 40)).filter((p): p is string => p !== null))]
    : [];
  if (pairs.length === 0) errors.push("pairs: at least one sourced pair required");
  const checkedAt = isoDate(input.checkedAt);
  if (!checkedAt) errors.push("checkedAt: ISO date required");
  const source = parseEvidence(input.source, "source", errors);

  const m = isRecord(input.metrics) ? input.metrics : {};
  const metrics: TraderMetrics = {
    drawdownPct: nullableNum(m.drawdownPct) ?? null,
    leverageMax: nullableNum(m.leverageMax) ?? null,
    followerPnlUsdt: nullableNum(m.followerPnlUsdt) ?? null,
    profitSharePct: nullableNum(m.profitSharePct) ?? null,
    historyDays: nullableNum(m.historyDays) ?? null,
  };
  for (const key of Object.keys(metrics) as (keyof TraderMetrics)[]) {
    if (nullableNum(m[key]) === undefined) errors.push(`metrics.${key}: finite number or null (unknown)`);
  }
  if (metrics.drawdownPct !== null && (metrics.drawdownPct < 0 || metrics.drawdownPct > 100))
    errors.push("metrics.drawdownPct: 0..100");
  if (metrics.leverageMax !== null && metrics.leverageMax <= 0)
    errors.push("metrics.leverageMax: > 0");
  if (metrics.profitSharePct !== null && (metrics.profitSharePct < 0 || metrics.profitSharePct > 100))
    errors.push("metrics.profitSharePct: 0..100");
  if (metrics.historyDays !== null && (!Number.isInteger(metrics.historyDays) || metrics.historyDays < 0))
    errors.push("metrics.historyDays: integer >= 0");

  let consent: TraderConsent | null = null;
  if (!isRecord(input.consent) || input.consent.status !== "consented") {
    errors.push("consent: status 'consented' with evidence required — no consent, no listing");
  } else {
    const consentedAt = isoDate(input.consent.consentedAt);
    const scope = Array.isArray(input.consent.scope)
      ? [...new Set(input.consent.scope.filter(
          (s): s is ConsentScope => s === "profile" || s === "photo" || s === "quote",
        ))]
      : [];
    const evidence = parseEvidence(input.consent.evidence, "consent.evidence", errors);
    if (!consentedAt) errors.push("consent.consentedAt: ISO date required");
    if (!scope.includes("profile")) errors.push("consent.scope: must include 'profile'");
    if (consentedAt && evidence && scope.includes("profile"))
      consent = { status: "consented", consentedAt, scope, evidence };
  }

  let photo: TraderPhoto | null = null;
  if (input.photo !== null && input.photo !== undefined) {
    if (!consent?.scope.includes("photo")) errors.push("photo: requires 'photo' consent scope");
    if (isRecord(input.photo)) {
      const url = httpsUrl(input.photo.url);
      const alt = str(input.photo.alt, 200);
      const credit = input.photo.credit === null ? null : str(input.photo.credit, 200);
      if (!url) errors.push("photo.url: https URL required");
      if (!alt) errors.push("photo.alt: required");
      if (input.photo.credit !== null && credit === null) errors.push("photo.credit: string or null");
      if (url && alt) photo = { url, alt, credit };
    } else errors.push("photo: object or null");
  }

  let quote: TraderQuote | null = null;
  if (input.quote !== null && input.quote !== undefined) {
    if (!consent?.scope.includes("quote")) errors.push("quote: requires 'quote' consent scope");
    if (isRecord(input.quote)) {
      const text = str(input.quote.text, 500);
      const attributedAt = isoDate(input.quote.attributedAt);
      const evidence = parseEvidence(input.quote.evidence, "quote.evidence", errors);
      if (!text) errors.push("quote.text: required (verbatim, sourced)");
      if (!attributedAt) errors.push("quote.attributedAt: ISO date required");
      if (text && attributedAt && evidence) quote = { text, attributedAt, evidence };
    } else errors.push("quote: object or null");
  }

  const cohortEvidence: CohortEvidence[] = [];
  if (!Array.isArray(input.cohortEvidence) || input.cohortEvidence.length === 0) {
    errors.push("cohortEvidence: at least one evidenced cohort required");
  } else {
    const seen = new Set<string>();
    for (const raw of input.cohortEvidence) {
      const parsed = parseCohortEvidence(raw, metrics, errors);
      if (!parsed) continue;
      if (seen.has(parsed.cohort)) {
        errors.push(`cohortEvidence: duplicate ${parsed.cohort}`);
        continue;
      }
      seen.add(parsed.cohort);
      cohortEvidence.push(parsed);
    }
  }

  if (errors.length > 0 || !id || !displayName || !venue || !checkedAt || !source || !consent)
    return { ok: false, entry: null, errors };
  return {
    ok: true,
    errors: [],
    entry: {
      id, displayName, handle, venue, pairs, metrics, checkedAt, source,
      consent, photo, quote, cohortEvidence,
    },
  };
}

/** Derive verdict/display/publishability. Input verdicts are never trusted. */
export function evaluateDirectoryEntry(entry: GemTraderDirectoryEntry): DirectoryEvaluation {
  const { errors } = validateDirectoryEntry(entry);
  const profile: TraderProfile = {
    venue: entry.venue,
    name: entry.displayName,
    drawdownPct: entry.metrics.drawdownPct,
    leverageMax: entry.metrics.leverageMax,
    followerPnlUsdt: entry.metrics.followerPnlUsdt,
    profitSharePct: entry.metrics.profitSharePct,
    historyDays: entry.metrics.historyDays,
    pairs: entry.pairs.join(", "),
    note: "",
    checkedAt: entry.checkedAt,
  };
  const { verdict, reasons } = scoreTrader(profile);
  const blank = (v: number | null, suffix: string) => (v === null ? "" : `${v}${suffix}`);
  return {
    verdict,
    reasons,
    publishable: errors.length === 0 && verdict !== "REJECT",
    errors,
    display: {
      drawdownPct: blank(entry.metrics.drawdownPct, "%"),
      leverageMax: blank(entry.metrics.leverageMax, "x"),
      followerPnlUsdt: blank(entry.metrics.followerPnlUsdt, " USDT"),
      profitSharePct: blank(entry.metrics.profitSharePct, "%"),
      historyDays: blank(entry.metrics.historyDays, " days"),
    },
    guardian: GUARDIAN_GATE,
  };
}

export type GemTraderDirectory = {
  cohorts: Record<GemTraderCohort, { entry: GemTraderDirectoryEntry; evaluation: DirectoryEvaluation }[]>;
  excluded: { id: string | null; errors: string[]; verdict: Verdict | null }[];
  guardian: typeof GUARDIAN_GATE;
};

/**
 * Group publishable entries by evidenced cohort. Invalid, duplicate-id and
 * REJECT inputs are excluded with reasons; empty cohorts stay empty —
 * honest blank, never backfilled with invented traders.
 */
export function buildTraderDirectory(inputs: unknown[]): GemTraderDirectory {
  const cohorts: GemTraderDirectory["cohorts"] = {
    Trending: [],
    Outperformers: [],
    "Long Track Record": [],
    "Multi-Asset": [],
  };
  const excluded: GemTraderDirectory["excluded"] = [];
  const seenIds = new Set<string>();
  for (const input of inputs) {
    const result = validateDirectoryEntry(input);
    if (!result.ok) {
      excluded.push({
        id: isRecord(input) ? str(input.id, 80) : null,
        errors: result.errors,
        verdict: null,
      });
      continue;
    }
    if (seenIds.has(result.entry.id)) {
      excluded.push({ id: result.entry.id, errors: ["duplicate id"], verdict: null });
      continue;
    }
    seenIds.add(result.entry.id);
    const evaluation = evaluateDirectoryEntry(result.entry);
    if (!evaluation.publishable) {
      excluded.push({ id: result.entry.id, errors: evaluation.reasons, verdict: evaluation.verdict });
      continue;
    }
    for (const { cohort } of result.entry.cohortEvidence)
      cohorts[cohort].push({ entry: result.entry, evaluation });
  }
  const rank = (v: Verdict) => (v === "PASS" ? 0 : 1); // REJECT never reaches a cohort
  for (const cohort of GEM_TRADER_COHORTS)
    cohorts[cohort].sort(
      (a, b) =>
        rank(a.evaluation.verdict) - rank(b.evaluation.verdict) ||
        a.entry.displayName.localeCompare(b.entry.displayName),
    );
  return { cohorts, excluded, guardian: GUARDIAN_GATE };
}
