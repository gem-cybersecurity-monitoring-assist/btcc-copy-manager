/**
 * Authorized portfolio data interface for GEM Crypto Desk (read-only).
 *
 * Routing contract for the top Accounts switch:
 *   Main -> authorized portfolio (this module's main snapshot)
 *   Demo -> Paper Journal (the separate simulated snapshot below)
 *
 * Safety contract, enforced by the validators in this file:
 * - Read-only display data only. No custody, no trading, no withdrawals,
 *   no transfers, and no secrets may ever appear in a snapshot.
 * - Only an `authorized-read-only` snapshot may carry balances/positions.
 *   Unauthenticated, expired, revoked, unavailable and no-evidence states
 *   are blank (empty arrays, no provenance) with a WATCH verdict: blank
 *   means "no authorized evidence", never zero money.
 * - Every authorized snapshot carries provenance (venue, source kind,
 *   source label, checked time) so freshness/staleness can be shown.
 *   Stale authorized data may be shown only labelled stale, verdict WATCH.
 * - Paper/demo data is a different type, always `simulated: true` and
 *   `isEarnings: false`; it can never validate as a main portfolio.
 *
 * This module deliberately does not import btcc-live.ts / live-types.ts:
 * those describe a trading-capable adapter, and portfolio display data
 * must stay structurally incapable of placing an order.
 */
import { isReadOnlyUtaPermissions } from "./bitget-readonly.ts";

/* ------------------------------------------------------------------ */
/* Accounts switch routing                                             */
/* ------------------------------------------------------------------ */

export type GemAccountMode = "main" | "demo";
export type GemPortfolioSurface = "authorized-portfolio" | "paper-journal";

export const GEM_ACCOUNT_SURFACE: Readonly<Record<GemAccountMode, GemPortfolioSurface>> = {
  main: "authorized-portfolio",
  demo: "paper-journal",
};

export function surfaceForAccountMode(mode: GemAccountMode): GemPortfolioSurface {
  return GEM_ACCOUNT_SURFACE[mode];
}

/* ------------------------------------------------------------------ */
/* Shared vocabulary                                                   */
/* ------------------------------------------------------------------ */

/** Venues/wallets named on the portfolio page, shown separately. */
export const GEM_PORTFOLIO_VENUES = [
  "btcc",
  "bitget",
  "mt5",
  "coinbase-wallet",
  "invo",
  "phantom",
] as const;
export type GemPortfolioVenue = (typeof GEM_PORTFOLIO_VENUES)[number];

/**
 * Where authorized evidence came from. `owner-imported` (e.g. a BTCC CSV
 * export) is never live; the API/wallet kinds are live read-only reads.
 * Paper data has no source kind here on purpose: it is not portfolio data.
 */
export const GEM_PORTFOLIO_SOURCE_KINDS = [
  "venue-api-read-only",
  "wallet-read-only",
  "owner-imported",
] as const;
export type GemPortfolioSourceKind = (typeof GEM_PORTFOLIO_SOURCE_KINDS)[number];

export type GemAuthorizationState =
  | "unauthenticated"
  | "authenticated-no-evidence"
  | "authorized-read-only"
  | "authorization-expired"
  | "authorization-revoked"
  | "unavailable";

export type GemFreshness = "fresh" | "stale" | "unknown";

/** WATCH = show nothing / show only as stale. Never a trade signal. */
export type GemDisplayVerdict = "WATCH" | "SHOW_AUTHORIZED";

/** Literal-false invariants: a snapshot claiming any of these is invalid. */
export type GemPortfolioSafety = {
  readOnly: true;
  custody: false;
  canTrade: false;
  canWithdraw: false;
  canTransfer: false;
  secretsIncluded: false;
};

export const GEM_PORTFOLIO_SAFETY: GemPortfolioSafety = {
  readOnly: true,
  custody: false,
  canTrade: false,
  canWithdraw: false,
  canTransfer: false,
  secretsIncluded: false,
};

export type GemPortfolioProvenance = {
  venue: GemPortfolioVenue;
  sourceKind: GemPortfolioSourceKind;
  /** Human label shown next to the data, e.g. "Bitget read-only API". */
  sourceLabel: string;
  /** True only for live read-only reads; owner imports must be false. */
  live: boolean;
  /** ISO timestamp of the read/import this snapshot came from. */
  checkedAt: string;
};

/** Unknown amounts are null, never 0: empty/unknown is not zero money. */
export type GemPortfolioBalance = {
  asset: string;
  total: number;
  available: number | null;
  locked: number | null;
  usdValue: number | null;
};

export type GemPortfolioPosition = {
  symbol: string;
  side: "LONG" | "SHORT";
  size: number;
  entryPrice: number | null;
  markPrice: number | null;
  leverage: number | null;
  unrealizedPnlUsdt: number | null;
};

/* ------------------------------------------------------------------ */
/* Main (authorized portfolio) snapshot                                */
/* ------------------------------------------------------------------ */

type GemMainSnapshotBase = {
  mode: "main";
  surface: "authorized-portfolio";
  safety: GemPortfolioSafety;
};

export type GemAuthorizedPortfolioSnapshot = GemMainSnapshotBase & {
  authorization: "authorized-read-only";
  displayVerdict: GemDisplayVerdict;
  provenance: GemPortfolioProvenance;
  balances: GemPortfolioBalance[];
  positions: GemPortfolioPosition[];
};

/** Every non-authorized state is blank + WATCH, with no provenance. */
export type GemBlankPortfolioSnapshot = GemMainSnapshotBase & {
  authorization: Exclude<GemAuthorizationState, "authorized-read-only">;
  displayVerdict: "WATCH";
  provenance: null;
  balances: [];
  positions: [];
};

export type GemMainPortfolioSnapshot =
  | GemAuthorizedPortfolioSnapshot
  | GemBlankPortfolioSnapshot;

/** Factory for the fail-closed blank states (incl. unauthenticated). */
export function blankMainPortfolio(
  authorization: GemBlankPortfolioSnapshot["authorization"],
): GemBlankPortfolioSnapshot {
  return {
    mode: "main",
    surface: "authorized-portfolio",
    authorization,
    displayVerdict: "WATCH",
    provenance: null,
    balances: [],
    positions: [],
    safety: { ...GEM_PORTFOLIO_SAFETY },
  };
}

/* ------------------------------------------------------------------ */
/* Demo (Paper Journal) snapshot — simulated, kept fully separate      */
/* ------------------------------------------------------------------ */

export type GemPaperJournalEntry = {
  id: string;
  symbol: string;
  side: "LONG" | "SHORT";
  openedAt: string;
  closedAt: string | null;
  simulatedPnlUsdt: number | null;
  simulatedFeesUsdt: number | null;
};

export type GemPaperJournalSnapshot = {
  mode: "demo";
  surface: "paper-journal";
  simulated: true;
  /** Paper results are test money, never earnings. */
  isEarnings: false;
  entries: GemPaperJournalEntry[];
  safety: GemPortfolioSafety;
};

/* ------------------------------------------------------------------ */
/* Freshness                                                           */
/* ------------------------------------------------------------------ */

export const GEM_PORTFOLIO_DEFAULT_STALE_AFTER_MS = 15 * 60_000;
const MAX_CLOCK_SKEW_MS = 5 * 60_000;

export function assessFreshness(
  checkedAt: string | null,
  now: Date = new Date(),
  staleAfterMs: number = GEM_PORTFOLIO_DEFAULT_STALE_AFTER_MS,
): { freshness: GemFreshness; ageMs: number | null; stale: boolean } {
  if (!checkedAt) return { freshness: "unknown", ageMs: null, stale: false };
  const checked = Date.parse(checkedAt);
  if (!Number.isFinite(checked)) return { freshness: "unknown", ageMs: null, stale: false };
  const ageMs = now.getTime() - checked;
  const stale = ageMs > staleAfterMs;
  return { freshness: stale ? "stale" : "fresh", ageMs, stale };
}

/**
 * Bitget authorization is acceptable only under the existing least-
 * privilege rule: read-only permType, `uta_mgt` present, and no trading,
 * withdrawal or copy-trading permission. Anything else fails closed.
 */
export function isBitgetReadOnlyAuthorization(
  permissions: unknown,
  permissionType: unknown,
): boolean {
  return isReadOnlyUtaPermissions(permissions, permissionType);
}

/* ------------------------------------------------------------------ */
/* Guard validation                                                    */
/* ------------------------------------------------------------------ */

export type GemValidationResult<T> =
  | { ok: true; value: T; freshness: GemFreshness; ageMs: number | null }
  | { ok: false; errors: string[] };

export type GemValidationOptions = {
  now?: Date;
  staleAfterMs?: number;
};

const SECRET_KEY_PATTERN =
  /(api[-_]?key|secret|password|passwd|private[-_]?key|seed|mnemonic|passphrase|access[-_]?token|auth[-_]?token|session[-_]?token|credential)/i;
const ASSET_PATTERN = /^[A-Z0-9][A-Z0-9._/-]{0,31}$/;
const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Deep scan: no secret-shaped key may appear anywhere in a snapshot. */
function findSecretKeys(value: unknown, path: string, errors: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => findSecretKeys(item, `${path}[${index}]`, errors));
    return;
  }
  if (!isPlainObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    // `secretsIncluded` is the safety invariant itself, checked separately.
    if (key !== "secretsIncluded" && SECRET_KEY_PATTERN.test(key)) {
      errors.push(`${path}.${key}: secret-shaped fields are forbidden in portfolio data`);
    }
    findSecretKeys(child, `${path}.${key}`, errors);
  }
}

function checkSafety(value: unknown, errors: string[]): void {
  if (!isPlainObject(value)) {
    errors.push("safety: required object with read-only/no-custody invariants");
    return;
  }
  if (value.readOnly !== true) errors.push("safety.readOnly: must be true");
  for (const key of ["custody", "canTrade", "canWithdraw", "canTransfer", "secretsIncluded"] as const) {
    if (value[key] !== false) errors.push(`safety.${key}: must be false`);
  }
}

function checkIsoTime(value: unknown, path: string, now: Date, errors: string[]): boolean {
  if (typeof value !== "string" || !ISO_PATTERN.test(value) || !Number.isFinite(Date.parse(value))) {
    errors.push(`${path}: must be an ISO timestamp`);
    return false;
  }
  if (Date.parse(value) - now.getTime() > MAX_CLOCK_SKEW_MS) {
    errors.push(`${path}: timestamp is in the future beyond clock skew`);
    return false;
  }
  return true;
}

function checkNullableNumber(
  value: unknown,
  path: string,
  rule: "non-negative" | "positive" | "any",
  errors: string[],
): void {
  if (value === null) return;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    errors.push(`${path}: must be a finite number or null (unknown)`);
    return;
  }
  if (rule === "non-negative" && value < 0) errors.push(`${path}: must not be negative`);
  if (rule === "positive" && value <= 0) errors.push(`${path}: must be greater than zero`);
}

function checkBalances(value: unknown, errors: string[]): void {
  if (!Array.isArray(value)) {
    errors.push("balances: must be an array");
    return;
  }
  value.forEach((balance, index) => {
    const path = `balances[${index}]`;
    if (!isPlainObject(balance)) {
      errors.push(`${path}: must be an object`);
      return;
    }
    if (typeof balance.asset !== "string" || !ASSET_PATTERN.test(balance.asset)) {
      errors.push(`${path}.asset: must be an uppercase asset code`);
    }
    if (typeof balance.total !== "number" || !Number.isFinite(balance.total) || balance.total < 0) {
      errors.push(`${path}.total: must be a finite non-negative number`);
    }
    checkNullableNumber(balance.available, `${path}.available`, "non-negative", errors);
    checkNullableNumber(balance.locked, `${path}.locked`, "non-negative", errors);
    checkNullableNumber(balance.usdValue, `${path}.usdValue`, "non-negative", errors);
    if (
      typeof balance.total === "number" &&
      typeof balance.available === "number" &&
      typeof balance.locked === "number" &&
      balance.available + balance.locked > balance.total + 1e-6
    ) {
      errors.push(`${path}: available + locked must not exceed total`);
    }
  });
}

function checkPositions(value: unknown, errors: string[]): void {
  if (!Array.isArray(value)) {
    errors.push("positions: must be an array");
    return;
  }
  value.forEach((position, index) => {
    const path = `positions[${index}]`;
    if (!isPlainObject(position)) {
      errors.push(`${path}: must be an object`);
      return;
    }
    if (typeof position.symbol !== "string" || !ASSET_PATTERN.test(position.symbol)) {
      errors.push(`${path}.symbol: must be an uppercase symbol`);
    }
    if (position.side !== "LONG" && position.side !== "SHORT") {
      errors.push(`${path}.side: must be LONG or SHORT`);
    }
    if (typeof position.size !== "number" || !Number.isFinite(position.size) || position.size < 0) {
      errors.push(`${path}.size: must be a finite non-negative number`);
    }
    checkNullableNumber(position.entryPrice, `${path}.entryPrice`, "positive", errors);
    checkNullableNumber(position.markPrice, `${path}.markPrice`, "positive", errors);
    checkNullableNumber(position.leverage, `${path}.leverage`, "positive", errors);
    checkNullableNumber(position.unrealizedPnlUsdt, `${path}.unrealizedPnlUsdt`, "any", errors);
  });
}

const AUTHORIZATION_STATES: readonly string[] = [
  "unauthenticated",
  "authenticated-no-evidence",
  "authorized-read-only",
  "authorization-expired",
  "authorization-revoked",
  "unavailable",
];

/**
 * Validate an untrusted Main snapshot. Fails closed: any structural,
 * provenance, freshness or safety violation returns errors, no value.
 */
export function validateMainPortfolioSnapshot(
  input: unknown,
  options: GemValidationOptions = {},
): GemValidationResult<GemMainPortfolioSnapshot> {
  const now = options.now ?? new Date();
  const staleAfterMs = options.staleAfterMs ?? GEM_PORTFOLIO_DEFAULT_STALE_AFTER_MS;
  const errors: string[] = [];
  if (!isPlainObject(input)) return { ok: false, errors: ["snapshot: must be an object"] };

  findSecretKeys(input, "snapshot", errors);
  if (input.mode !== "main") errors.push('mode: Main portfolio snapshots must have mode "main" (Demo belongs to the Paper Journal)');
  if (input.surface !== "authorized-portfolio") errors.push('surface: must be "authorized-portfolio"');
  if (input.simulated === true) errors.push("simulated: paper data must never validate as a main portfolio");
  checkSafety(input.safety, errors);

  const authorization = input.authorization;
  if (typeof authorization !== "string" || !AUTHORIZATION_STATES.includes(authorization)) {
    errors.push("authorization: unknown authorization state");
    return { ok: false, errors };
  }

  if (authorization !== "authorized-read-only") {
    // Blank/WATCH contract: no data, no provenance, no implied zero.
    if (input.displayVerdict !== "WATCH") errors.push("displayVerdict: non-authorized states must be WATCH");
    if (input.provenance !== null) errors.push("provenance: non-authorized states must carry no provenance");
    if (!Array.isArray(input.balances) || input.balances.length !== 0) {
      errors.push("balances: non-authorized states must be blank (empty, not zero-filled)");
    }
    if (!Array.isArray(input.positions) || input.positions.length !== 0) {
      errors.push("positions: non-authorized states must be blank");
    }
    if (errors.length) return { ok: false, errors };
    return {
      ok: true,
      value: input as unknown as GemBlankPortfolioSnapshot,
      freshness: "unknown",
      ageMs: null,
    };
  }

  // Authorized: provenance with venue/source/time is mandatory.
  let checkedAt: string | null = null;
  if (!isPlainObject(input.provenance)) {
    errors.push("provenance: authorized snapshots require provenance");
  } else {
    const provenance = input.provenance;
    if (!GEM_PORTFOLIO_VENUES.includes(provenance.venue as GemPortfolioVenue)) {
      errors.push("provenance.venue: unknown venue");
    }
    if (!GEM_PORTFOLIO_SOURCE_KINDS.includes(provenance.sourceKind as GemPortfolioSourceKind)) {
      errors.push("provenance.sourceKind: must be a read-only or owner-imported source (paper is not portfolio data)");
    }
    if (typeof provenance.sourceLabel !== "string" || provenance.sourceLabel.trim() === "") {
      errors.push("provenance.sourceLabel: required human-readable source label");
    }
    if (typeof provenance.live !== "boolean") {
      errors.push("provenance.live: must state whether the source is live");
    } else if (provenance.sourceKind === "owner-imported" && provenance.live !== false) {
      errors.push("provenance.live: owner-imported data is not live and must say so");
    } else if (provenance.sourceKind !== "owner-imported" && provenance.live !== true) {
      errors.push("provenance.live: live read-only sources must say so (use owner-imported for imports)");
    }
    if (checkIsoTime(provenance.checkedAt, "provenance.checkedAt", now, errors)) {
      checkedAt = provenance.checkedAt as string;
    }
  }

  checkBalances(input.balances, errors);
  checkPositions(input.positions, errors);

  const { freshness, ageMs, stale } = assessFreshness(checkedAt, now, staleAfterMs);
  if (input.displayVerdict !== "WATCH" && input.displayVerdict !== "SHOW_AUTHORIZED") {
    errors.push("displayVerdict: must be WATCH or SHOW_AUTHORIZED");
  } else if (stale && input.displayVerdict !== "WATCH") {
    errors.push("displayVerdict: stale authorized data must be labelled WATCH");
  } else if (!stale && checkedAt && input.displayVerdict !== "SHOW_AUTHORIZED") {
    errors.push("displayVerdict: fresh authorized data must be SHOW_AUTHORIZED");
  }

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: input as unknown as GemAuthorizedPortfolioSnapshot,
    freshness,
    ageMs,
  };
}

export function isMainPortfolioSnapshot(
  input: unknown,
  options: GemValidationOptions = {},
): input is GemMainPortfolioSnapshot {
  return validateMainPortfolioSnapshot(input, options).ok;
}

/** Validate an untrusted Demo/Paper Journal snapshot (simulated only). */
export function validatePaperJournalSnapshot(
  input: unknown,
  options: GemValidationOptions = {},
): GemValidationResult<GemPaperJournalSnapshot> {
  const now = options.now ?? new Date();
  const errors: string[] = [];
  if (!isPlainObject(input)) return { ok: false, errors: ["snapshot: must be an object"] };

  findSecretKeys(input, "snapshot", errors);
  if (input.mode !== "demo") errors.push('mode: Paper Journal snapshots must have mode "demo"');
  if (input.surface !== "paper-journal") errors.push('surface: must be "paper-journal"');
  if (input.simulated !== true) errors.push("simulated: paper data must be labelled simulated");
  if (input.isEarnings !== false) errors.push("isEarnings: paper results are never earnings");
  if ("balances" in input || "positions" in input || "provenance" in input) {
    errors.push("paper snapshots must not carry portfolio balances/positions/provenance");
  }
  checkSafety(input.safety, errors);

  if (!Array.isArray(input.entries)) {
    errors.push("entries: must be an array");
  } else {
    input.entries.forEach((entry, index) => {
      const path = `entries[${index}]`;
      if (!isPlainObject(entry)) {
        errors.push(`${path}: must be an object`);
        return;
      }
      if (typeof entry.id !== "string" || entry.id.trim() === "") errors.push(`${path}.id: required`);
      if (typeof entry.symbol !== "string" || !ASSET_PATTERN.test(entry.symbol)) {
        errors.push(`${path}.symbol: must be an uppercase symbol`);
      }
      if (entry.side !== "LONG" && entry.side !== "SHORT") errors.push(`${path}.side: must be LONG or SHORT`);
      checkIsoTime(entry.openedAt, `${path}.openedAt`, now, errors);
      if (entry.closedAt !== null) {
        if (checkIsoTime(entry.closedAt, `${path}.closedAt`, now, errors) &&
            typeof entry.openedAt === "string" &&
            Date.parse(entry.closedAt as string) < Date.parse(entry.openedAt)) {
          errors.push(`${path}.closedAt: must not precede openedAt`);
        }
      }
      checkNullableNumber(entry.simulatedPnlUsdt, `${path}.simulatedPnlUsdt`, "any", errors);
      checkNullableNumber(entry.simulatedFeesUsdt, `${path}.simulatedFeesUsdt`, "non-negative", errors);
    });
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, value: input as unknown as GemPaperJournalSnapshot, freshness: "unknown", ageMs: null };
}

export function isPaperJournalSnapshot(
  input: unknown,
  options: GemValidationOptions = {},
): input is GemPaperJournalSnapshot {
  return validatePaperJournalSnapshot(input, options).ok;
}
