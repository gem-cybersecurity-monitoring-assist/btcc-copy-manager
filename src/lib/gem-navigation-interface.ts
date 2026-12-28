/**
 * GEM navigation interface — single source for the profile three-dot menu,
 * the top Main/Demo switch and the realtime disclosure dashboard.
 *
 * Slice D (parallel): this module is intentionally standalone. It does not
 * edit gem-market-shell.tsx or any page; the shell owner wires it in (see
 * integration notes in the slice report). Page list mirrors GEM_MENU in
 * gem-market-shell.tsx (Blueprint V2 order) so both stay in agreement —
 * if the shell menu changes, change this list in the same commit.
 */

export type GemAccountMode = "main" | "demo";

export type GemNavGroup = "Discover" | "Account" | "Trust" | "Grow";

export interface GemNavItem {
  id: string;
  href: string;
  label: string;
  group: GemNavGroup;
  /** One plain line shown under the label in the profile menu. */
  hint: string;
}

/** All Blueprint pages, in shell-menu order. Admin is deliberately absent:
 *  /desk/admin is Leonard-only and never appears in public navigation. */
export const GEM_BLUEPRINT_PAGES: readonly GemNavItem[] = [
  { id: "home", href: "/desk", label: "Home", group: "Discover", hint: "Investors Square and discovery" },
  { id: "markets", href: "/desk/markets", label: "Markets", group: "Discover", hint: "Pairs with source and freshness" },
  { id: "copy-traders", href: "/desk/copy-traders", label: "Copy Traders", group: "Discover", hint: "Risk-checked trader profiles" },
  { id: "live", href: "/desk/live", label: "Live", group: "Discover", hint: "Unified real-time preview" },
  { id: "portfolio", href: "/desk/portfolio", label: "Portfolio", group: "Account", hint: "Your venues, journal and receipts" },
  { id: "watchlist", href: "/desk/watchlist", label: "Watchlist", group: "Account", hint: "Saved on this device" },
  { id: "proof", href: "/desk/proof", label: "Proof", group: "Trust", hint: "Receipts and ledger proof" },
  { id: "learn", href: "/desk/learn", label: "Learn", group: "Trust", hint: "Risk terms explained plainly" },
  { id: "support", href: "/desk/support", label: "Support", group: "Trust", hint: "Official links, email/text only" },
  { id: "disclosure", href: "/desk/disclosure", label: "Disclosure", group: "Trust", hint: "Full risk, fees and eligibility library" },
  { id: "security", href: "/desk/security", label: "Security", group: "Trust", hint: "No-custody and anti-scam rules" },
  { id: "promoter", href: "/desk/promoter", label: "Promoter", group: "Grow", hint: "Root/child code flow, no income promise" },
  { id: "share", href: "/desk/share", label: "Share", group: "Grow", hint: "Official share pack and links" },
  { id: "paper-journal", href: "/desk/paper-journal", label: "Paper Journal", group: "Account", hint: "Paper/testnet — test money, not earnings" },
  { id: "profile", href: "/desk/profile", label: "Profile", group: "Account", hint: "Account and personal pages" },
] as const;

export interface GemAccountModeInfo {
  mode: GemAccountMode;
  label: string;
  /** Short disclosure shown at the top of menu/dashboard for this mode. */
  disclosure: string;
}

export const GEM_ACCOUNT_MODES: readonly GemAccountModeInfo[] = [
  {
    mode: "main",
    label: "Main",
    disclosure:
      "Main: your own real venue/wallet accounts. GEM never holds custody, places no trades for you and promises no earnings. Copy stays locked until Guardian gates pass and you confirm in your venue.",
  },
  {
    mode: "demo",
    label: "Demo",
    disclosure:
      "Demo: paper/testnet only, $10 simulated cap per trader. Test money is not earnings, places no real orders and proves nothing about future results.",
  },
] as const;

export function gemAccountModeInfo(mode: GemAccountMode): GemAccountModeInfo {
  return GEM_ACCOUNT_MODES.find((m) => m.mode === mode) ?? GEM_ACCOUNT_MODES[0];
}

/** Parse an untrusted mode value (query string / storage). Unknown → demo,
 *  the safe side: never silently present paper state as Main. */
export function parseGemAccountMode(value: string | null | undefined): GemAccountMode {
  return value === "main" ? "main" : "demo";
}

/**
 * Active-page test for highlighting. "/desk" (Home) matches exactly only,
 * otherwise every Desk page would highlight Home. Other pages also match
 * their nested routes (e.g. /desk/markets/btc highlights Markets,
 * /desk/traders/<slug> highlights nothing here — trader detail is reached
 * from Copy Traders but is not itself a Blueprint page).
 */
export function isGemNavActive(pathname: string, href: string): boolean {
  const path = pathname.split(/[?#]/)[0].replace(/\/+$/, "") || "/desk";
  if (href === "/desk") return path === "/desk";
  return path === href || path.startsWith(`${href}/`);
}

/** The Blueprint item a pathname belongs to, or null outside the Desk. */
export function resolveGemNavItem(pathname: string): GemNavItem | null {
  return GEM_BLUEPRINT_PAGES.find((item) => isGemNavActive(pathname, item.href)) ?? null;
}

/**
 * Redirect href for a page in a given mode. Main is the canonical URL;
 * Demo is carried as ?mode=demo so a redirect/share keeps the paper label
 * attached instead of dropping it. Existing pages ignore the parameter,
 * so this is safe to adopt before pages read it.
 */
export function gemNavHref(item: GemNavItem | string, mode: GemAccountMode = "main"): string {
  const href = typeof item === "string" ? item : item.href;
  return mode === "demo" ? `${href}?mode=demo` : href;
}

/* ------------------------------------------------------------------ */
/* Realtime disclosure dashboard status contract                        */
/* ------------------------------------------------------------------ */

/**
 * Status vocabulary shared by the dashboard. "watch" is the honest
 * default for anything unknown or unchecked — unknown is never "ok".
 */
export type GemStatusLevel = "live" | "ok" | "watch" | "stale" | "blocked";

export type GemStatusKey =
  | "source"
  | "time"
  | "health"
  | "build"
  | "proof"
  | "paper"
  | "eligibility";

export interface GemStatusItem {
  level: GemStatusLevel;
  /** Short value, e.g. "CoinGecko public data", "build 82376f6". */
  value: string;
  /** Plain explanation of what this means and what it does not prove. */
  detail: string;
  /** Where the value came from; omit only when genuinely unknown. */
  source?: string;
  /** ISO timestamp the value was observed; omit when not observed. */
  updatedAt?: string;
  /** Optional drill-down (e.g. Proof → /desk/proof). */
  href?: string;
}

export const GEM_STATUS_LABELS: Record<GemStatusKey, string> = {
  source: "Data source",
  time: "Freshness",
  health: "Platform health",
  build: "Build",
  proof: "Proof",
  paper: "Paper / Demo",
  eligibility: "Eligibility",
};

export const GEM_STATUS_ORDER: readonly GemStatusKey[] = [
  "source",
  "time",
  "health",
  "build",
  "proof",
  "paper",
  "eligibility",
] as const;

/**
 * Defaults used when the caller supplies no live value. Every default is
 * WATCH with the unknown stated — the dashboard must never invent a
 * source, time, health state, build or eligibility verdict.
 */
export const GEM_STATUS_DEFAULTS: Record<GemStatusKey, GemStatusItem> = {
  source: {
    level: "watch",
    value: "WATCH — source not supplied",
    detail: "No data source was passed to this dashboard, so no figure here should be read as live.",
  },
  time: {
    level: "watch",
    value: "WATCH — time not supplied",
    detail: "No observation time was passed in. Stale data must be labelled stale, never shown as current.",
  },
  health: {
    level: "watch",
    value: "WATCH — not checked here",
    detail: "This panel does not probe platform health. Check the live preview before relying on any status.",
    href: "/desk/live",
  },
  build: {
    level: "watch",
    value: "WATCH — build not supplied",
    detail: "No build identifier was passed in, so this view cannot be tied to a specific release.",
  },
  proof: {
    level: "watch",
    value: "WATCH — see proof records",
    detail: "Claims stand only where a receipt exists. No receipt, no claim.",
    href: "/desk/proof",
  },
  paper: {
    level: "watch",
    value: "Paper/testnet — $10 simulated cap",
    detail: "Paper results are test money, not earnings, and do not predict real-money results.",
    href: "/desk/paper-journal",
  },
  eligibility: {
    level: "watch",
    value: "WATCH — depends on country/state and venue",
    detail:
      "Availability, ID checks, fees and tax records depend on where you live and the venue's rules. A feature shown here may not be available to you.",
    href: "/desk/disclosure",
  },
};

/** Merge caller-supplied live status over the WATCH defaults. */
export function resolveGemStatus(
  items?: Partial<Record<GemStatusKey, GemStatusItem>>,
): Record<GemStatusKey, GemStatusItem> {
  const resolved = { ...GEM_STATUS_DEFAULTS };
  if (items) {
    for (const key of GEM_STATUS_ORDER) {
      if (items[key]) resolved[key] = items[key] as GemStatusItem;
    }
  }
  return resolved;
}
