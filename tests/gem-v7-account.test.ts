import test from "node:test";
import assert from "node:assert/strict";
import { accountEntryCapability, v7AccountDestination, isLegacyAccountRoute, V7_ACCOUNT_SCREENS } from "../lib/gem-v7-account.ts";
import type { AccountState } from "../lib/gem-account-state.ts";

const states: AccountState[] = ["anonymous","unverified-email","profile-incomplete","active","suspended","owner"];

test("every state resolves to a V7-native screen, never legacy", () => {
  for (const s of states) {
    const d = v7AccountDestination(s);
    assert.ok(d.startsWith("/gem-crypto-desk-unified.html#/"), d);
    assert.equal(isLegacyAccountRoute(d), false);
  }
  assert.equal(Object.keys(V7_ACCOUNT_SCREENS).length, 6);
});

test("suspended/owner/incomplete no longer point at legacy /desk routes", () => {
  assert.ok(!v7AccountDestination("suspended").includes("/desk/"));
  assert.ok(!v7AccountDestination("owner").includes("/desk/"));
  assert.ok(!v7AccountDestination("profile-incomplete").includes("/desk/"));
});

test("capability fail-closed: no flags, enable-only, preview-only all disabled", () => {
  for (const env of [{}, { GEM_ACCOUNT_ENTRY_ENABLED: "1" }, { GEM_V7_PUBLIC_ROUTING: "1" },
                     { GEM_ACCOUNT_ENTRY_ENABLED: "true", GEM_V7_PUBLIC_ROUTING: "1" }]) {
    const c = accountEntryCapability(env);
    assert.equal(c.enabled, false); assert.equal(c.screens, null);
  }
});

test("capability enabled only with both explicit flags", () => {
  const c = accountEntryCapability({ GEM_ACCOUNT_ENTRY_ENABLED: "1", GEM_V7_PUBLIC_ROUTING: "1" });
  assert.equal(c.enabled, true); assert.equal(c.mode, "v7-preview");
  assert.equal(c.screens?.suspended, "/gem-crypto-desk-unified.html#/account/suspended");
});
