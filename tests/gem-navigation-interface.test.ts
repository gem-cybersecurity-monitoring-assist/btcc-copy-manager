import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  GEM_ACCOUNT_MODES,
  GEM_BLUEPRINT_PAGES,
  GEM_STATUS_ORDER,
  gemNavHref,
  isGemNavActive,
  parseGemAccountMode,
  resolveGemNavItem,
  resolveGemStatus,
} from "../src/lib/gem-navigation-interface.ts";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("profile menu pages mirror shell GEM_MENU exactly, admin absent", () => {
  const shell = read("src/components/gem-market-shell.tsx");
  const menuBlock = shell.split("const PRIMARY")[0]; // GEM_MENU only, not MOBILE_MENU
  const shellHrefs = [...menuBlock.matchAll(/\{ href: "(\/desk[^"]*)", label:/g)].map((m) => m[1]);
  assert.deepEqual(GEM_BLUEPRINT_PAGES.map((p) => p.href), shellHrefs);
  assert.ok(!GEM_BLUEPRINT_PAGES.some((p) => p.href.includes("admin")), "admin out of public menu");
  assert.equal(new Set(GEM_BLUEPRINT_PAGES.map((p) => p.id)).size, GEM_BLUEPRINT_PAGES.length);
});

test("active highlighting: home exact, nested routes highlight parent", () => {
  assert.equal(isGemNavActive("/desk", "/desk"), true);
  assert.equal(isGemNavActive("/desk/markets", "/desk"), false);
  assert.equal(isGemNavActive("/desk/markets/btc", "/desk/markets"), true);
  assert.equal(isGemNavActive("/desk/markets?mode=demo", "/desk/markets"), true);
  assert.equal(isGemNavActive("/desk/live", "/desk/markets"), false);
  assert.equal(resolveGemNavItem("/desk/proof/abc")?.id, "proof");
  assert.equal(resolveGemNavItem("/sign-in"), null);
});

test("Main/Demo: unknown parses to demo, demo redirect keeps paper label", () => {
  assert.equal(parseGemAccountMode("main"), "main");
  assert.equal(parseGemAccountMode("demo"), "demo");
  assert.equal(parseGemAccountMode("MAIN"), "demo");
  assert.equal(parseGemAccountMode(null), "demo");
  assert.equal(gemNavHref("/desk/live", "main"), "/desk/live");
  assert.equal(gemNavHref("/desk/live", "demo"), "/desk/live?mode=demo");
  for (const info of GEM_ACCOUNT_MODES) assert.ok(info.disclosure.length > 40, info.mode);
  assert.match(GEM_ACCOUNT_MODES[1].disclosure, /not earnings/);
  assert.match(GEM_ACCOUNT_MODES[0].disclosure, /never holds custody/);
});

test("realtime status defaults are all WATCH, supplied values win", () => {
  const defaults = resolveGemStatus();
  assert.deepEqual(Object.keys(defaults).sort(), [...GEM_STATUS_ORDER].sort());
  for (const key of GEM_STATUS_ORDER) assert.equal(defaults[key].level, "watch", key);
  const live = resolveGemStatus({
    source: { level: "live", value: "CoinGecko public data", detail: "Reference prices.", source: "CoinGecko", updatedAt: "2026-12-28T09:00:00Z" },
  });
  assert.equal(live.source.level, "live");
  assert.equal(live.health.level, "watch", "unsupplied stays WATCH");
});

test("profile menu component: three-dot, aria-current, Escape/focus, mode switch", () => {
  const menu = read("src/components/gem-profile-menu.tsx");
  for (const s of ['"use client"', "⋯", 'aria-haspopup="menu"', "aria-expanded", 'aria-current={isActive ? "page" : undefined}',
    "Escape", "buttonRef.current?.focus()", "ArrowDown", "ArrowUp", "aria-pressed", "GEM_BLUEPRINT_PAGES", "gemNavHref(page, mode)"])
    assert.ok(menu.includes(s), s);
  assert.ok(!menu.includes("/desk/admin"));
});

test("disclosure dashboard: mode banner, status props, WATCH honesty, no promises", () => {
  const dash = read("src/components/gem-realtime-disclosure-dashboard.tsx");
  for (const s of ["GemRealtimeDisclosureDashboard", "resolveGemStatus", "GEM_STATUS_ORDER", "aria-live",
    "Risk", "Costs and profit-share", "Eligibility", "Custody and control", "/desk/disclosure"])
    assert.ok(dash.includes(s), s);
  assert.doesNotMatch(dash, /guaranteed (income|profit|earnings)|eToro/i);
});
