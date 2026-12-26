import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { scoreTrader, seedTraders } from "../lib/desk-scorecard.ts";

const base = { venue: "BTCC", name: "T", drawdownPct: 5, leverageMax: 5, followerPnlUsdt: 100, profitSharePct: 10, historyDays: 120, pairs: "BTCUSDT", note: "", checkedAt: "2026-12-26" };
test("unknown risk blocks PASS", () => {
  assert.equal(scoreTrader({ ...base, drawdownPct: null }).verdict, "WATCH");
  assert.equal(scoreTrader({ ...base, leverageMax: null }).verdict, "WATCH");
  assert.equal(scoreTrader({ ...base, profitSharePct: null }).verdict, "WATCH");
});
test("hard risk rejects, clean profile passes with Guardian gate", () => {
  assert.equal(scoreTrader({ ...base, drawdownPct: 25 }).verdict, "REJECT");
  assert.equal(scoreTrader({ ...base, followerPnlUsdt: -1 }).verdict, "REJECT");
  assert.equal(scoreTrader(base).verdict, "PASS");
  assert.equal(scoreTrader({ ...base, historyDays: 39 }).verdict, "WATCH");
});
test("seed profiles are honest known records only", () => {
  assert.deepEqual(seedTraders.map((t) => t.name), ["好犬", "Hedge-Trader", "HLP"]);
  assert.ok(seedTraders.every((t) => scoreTrader(t).verdict === "WATCH"));
  assert.match(seedTraders[0].note, /NOT activated/);
  assert.match(seedTraders[1].note, /200 USDT/);
  assert.match(seedTraders[2].note, /eligibility pending/);
});
test("public table and admin form wired, migration prepared not applied", () => {
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  const admin = readFileSync("src/components/desk-admin.tsx", "utf8");
  const migration = readFileSync("supabase/migrations/20261226_gem_trader_profiles.sql", "utf8");
  assert.match(desk, /Trader Scorecard — known profiles, honest unknowns/);
  assert.match(desk, /20 closed trades/);
  assert.match(admin, /Trader profile — Scorecard admin/);
  assert.match(admin, /unknown blocks PASS/);
  assert.match(migration, /prepare only; apply live only with Leonard approval/);
  assert.match(migration, /enable row level security/);
});
