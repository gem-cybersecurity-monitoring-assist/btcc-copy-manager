import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { GOOGLE_BUILD_URL, canonicalAccountOrigin, confirmationLandingUrl, safeReturnTo } from "../lib/gem-account-origin.ts";
import { computeProgress, deriveAccountState } from "../lib/gem-account-state.ts";
import { validateProfile } from "../lib/gem-profile.ts";
import { disconnectedProvenance, provenance } from "../lib/gem-provenance.ts";
import { LEADERBOARD_RIGHTS_HOLD, LEADERBOARD_SNAPSHOT } from "../lib/gem-leaderboard-hold.ts";
import { clearOtherAccountKeys, scopedKey } from "../lib/gem-local-scope.ts";
const read = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("canonical account origin tied to Google build, no Vercel copy-center redirect", () => {
  assert.equal(canonicalAccountOrigin({ GEM_ACCOUNT_ORIGIN: "https://account.example/" }, "https://x.vercel.app"), "https://account.example");
  assert.equal(canonicalAccountOrigin({}, "https://btcc-copy-manager.vercel.app"), "https://btcc-copy-manager.vercel.app");
  const landing = confirmationLandingUrl("https://btcc-copy-manager.vercel.app");
  assert.match(landing, /\/sign-in\?verified=1&return_to=/);
  assert.ok(decodeURIComponent(landing).includes(GOOGLE_BUILD_URL));
  assert.doesNotMatch(read("lib/cloud-auth.ts"), /\/copy-center"/);
  assert.equal(safeReturnTo("https://evil.example/phish"), GOOGLE_BUILD_URL);
  assert.equal(safeReturnTo("//evil.example"), GOOGLE_BUILD_URL);
  assert.equal(safeReturnTo("/desk/profile/build"), "/desk/profile/build");
});

test("authoritative progress/account_state server only", () => {
  assert.equal(validateProfile({ country: "Global", progress: 100 }).ok, false);
  assert.equal(validateProfile({ account_state: "active" }).ok, false);
  assert.equal(validateProfile({ user_id: "x" }).ok, false);
  const sql = read("supabase/migrations/20261229_gem_phase1_hold_corrections.sql");
  assert.match(sql, /grant update \(handle, country, experience, instruments, goal, risk, venue\)/);
  assert.doesNotMatch(sql, /grant (insert|update) \([^)]*(progress|account_state)/);
  assert.match(sql, /gem_profile_authoritative/);
  assert.match(sql, /gem_owner_audit/);
  assert.doesNotMatch(read("lib/cloud-core.ts"), /progress: parsed\.progress, account_state: parsed\.state/);
});

test("account state resume machine + errors", () => {
  assert.equal(deriveAccountState({ authenticated: false, emailVerified: false, profile: null }).state, "anonymous");
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: false, profile: null }).nextRoute, "/sign-in?verify=1");
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: true, profile: { country: "Global" } }).state, "profile-incomplete");
  const full = { country: "Global", experience: "x", instruments: "x", goal: "x", risk: "x", venue: "x" };
  assert.equal(computeProgress(full), 100);
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: true, profile: full }).state, "active");
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: true, profile: full }).nextRoute, "/account/dashboard");
  assert.match(read("src/components/gem-client-dashboard.tsx"), /Guardian — inside your account only/);
  assert.match(read("src/components/gem-client-dashboard.tsx"), /Market showcase is gone/);
  assert.doesNotMatch(read("src/components/gem-auth-page.tsx"), /state !== "active" \? sj\.nextRoute : returnTo/);
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: true, profile: { ...full, account_state: "suspended" } }).state, "suspended");
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: true, profile: full, isOwner: true }).nextRoute, "/desk/admin");
});

test("PATCH/PUT align and protected status/verification APIs exist", () => {
  assert.match(read("src/app/api/profile/route.ts"), /export async function PATCH/);
  assert.match(read("src/app/desk/profile/build/page.tsx"), /method:"PATCH"/);
  assert.match(read("src/app/api/account/status/route.ts"), /accountStatus/);
  assert.match(read("src/app/api/account/verification/route.ts"), /emailVerified/);
});

test("realtime provenance fresh/stale/disconnected", () => {
  const now = new Date("2026-12-29T00:10:00Z");
  assert.equal(provenance("CoinGecko", "2026-12-29T00:09:00Z", now).freshness, "fresh");
  const stale = provenance("CoinGecko", "2026-12-29T00:00:00Z", now);
  assert.equal(stale.freshness, "stale"); assert.equal(stale.ageSeconds, 600);
  assert.equal(disconnectedProvenance("CoinGecko", now).freshness, "disconnected");
  assert.equal(provenance("CoinGecko", "2026-12-29T01:00:00Z", now).freshness, "unknown");
  assert.match(read("src/app/api/v1/market/overview/route.ts"), /provenance/);
});

test("localStorage account-scoped, switch clears other account", () => {
  const store = new Map([["gem-profile-build:aaa", "{}"], ["gem-desk-watchlist:bbb", "[]"], ["gem-profile-build", "{}"], ["unrelated", "x"]]);
  const storage = {
    get length() { return store.size; },
    key: (i: number) => [...store.keys()][i] ?? null,
    removeItem: (k: string) => { store.delete(k); },
  };
  const removed = clearOtherAccountKeys(storage as any, "aaa");
  assert.ok(removed.includes("gem-desk-watchlist:bbb"));
  assert.ok(store.has("gem-profile-build:aaa"));
  assert.ok(store.has("unrelated"));
  assert.equal(scopedKey("gem-profile-build", "aaa"), "gem-profile-build:aaa");
});

test("leaderboard rights hold: dated snapshot, no live/refresh/copy", () => {
  assert.equal(LEADERBOARD_RIGHTS_HOLD, true);
  assert.equal(LEADERBOARD_SNAPSHOT.live, false);
  assert.equal(LEADERBOARD_SNAPSHOT.refreshAllowed, false);
  assert.equal(LEADERBOARD_SNAPSHOT.copyAllowed, false);
  assert.match(LEADERBOARD_SNAPSHOT.notice, /28 Dec 2026/);
  assert.match(read("src/components/gem-market-cards.tsx"), /LEADERBOARD_RIGHTS_HOLD/);
  assert.match(read("src/components/gem-market-live.tsx"), /Recorded trader checks/);
});

test("live schema reconcile: profile-complete alias, Global explicit, actor_id fallback", async () => {
  const { normalizeAccountState } = await import("../lib/gem-account-state.ts");
  assert.equal(normalizeAccountState("profile-complete"), "active");
  const full = { country: "Global", experience: "x", instruments: "x", goal: "x", risk: "x", venue: "x", account_state: "profile-complete" };
  // Alias never bypasses email verification:
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: false, profile: full }).state, "unverified-email");
  assert.equal(deriveAccountState({ authenticated: true, emailVerified: true, profile: full }).state, "active");
  const sql = read("supabase/migrations/20261229_gem_phase1_live_reconcile.sql");
  assert.match(sql, /alter column country drop default/);
  assert.match(sql, /actor_id::text::uuid/);
  assert.match(sql, /gem_watchlist_items/);
  assert.match(sql, /gem_profiles_user_id_key/);
  // Live deviations: legacy gates/follows tables + duplicate_table (42P07).
  assert.match(sql, /duplicate_object or duplicate_table/);
  assert.match(sql, /alter table public\.gem_follows[\s\S]*add column if not exists trader_id/);
  assert.match(sql, /alter table public\.gem_admin_gate_states[\s\S]*add column if not exists gate/);
  assert.match(sql, /follower_id/); assert.match(sql, /gate_name/);
  assert.match(sql, /on conflict \(gate\) do update set open = false/);
  assert.doesNotMatch(sql, /drop table/i);
  assert.doesNotMatch(sql, /grant (insert|update) \([^)]*(progress|account_state)/);
  assert.match(read("lib/cloud-core.ts"), /actor_id: auth\.session\.user\.id/);
  assert.doesNotMatch(read("lib/cloud-core.ts"), /country: parsed\.profile\.country \?\? "Global"/);
});

test("auth pages never auto-redirect; explicit Continue/Sign out only", () => {
  const auth = read("src/components/gem-auth-page.tsx");
  // useEffect status check must not navigate (anonymous + signed-in stay on form)
  const effect = auth.slice(auth.indexOf("useEffect"), auth.indexOf("async function signOut"));
  assert.doesNotMatch(effect, /window\.location\.assign/);
  assert.match(auth, /Continue to your account/);
  assert.match(auth, /Sign out/);
  assert.match(auth, /\/api\/auth\/logout/);
  assert.match(read("src/components/gem-client-dashboard.tsx"), /Sign out/);
  assert.match(read("src/components/gem-client-dashboard.tsx"), /\/api\/auth\/logout/);
});
