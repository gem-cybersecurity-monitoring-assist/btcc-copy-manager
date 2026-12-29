import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { validateProfile, ADMIN_GATES, GATED_ROUTES } from "../lib/gem-profile.ts";
test("profile validation Global default flow, progress, no invented fields", () => {
  const ok = validateProfile({ country: "Global", experience: "Some trading", instruments: "Crypto", goal: "Copy with $10 test first", risk: "Low — capital first", venue: "Invo", handle: "gem.user" });
  assert.equal(ok.ok, true); if (ok.ok) { assert.equal(ok.progress, 100); assert.equal(ok.state, "active"); }
  assert.equal(validateProfile({ country: "Atlantis" }).ok, false);
  assert.equal(validateProfile({ handle: "x" }).ok, false);
});
test("gates default closed and gated routes named", () => {
  assert.ok(ADMIN_GATES.includes("public-auto-copy")); assert.ok(GATED_ROUTES.includes("/desk/portfolio"));
  const sql = readFileSync(new URL("../supabase/migrations/20261229_gem_phase1_profiles_gates.sql", import.meta.url), "utf8");
  assert.match(sql, /enable row level security/); assert.match(sql, /open boolean not null default false/);
  assert.doesNotMatch(sql, /grant .*gem_admin_gate_states.*authenticated/);
});
test("auth rebuild full page wired, no fake success", () => {
  const src = readFileSync(new URL("../src/components/gem-auth-page.tsx", import.meta.url), "utf8");
  assert.match(src, /\/api\/auth\/signup/); assert.match(src, /\/api\/auth\/login/);
  assert.match(src, /Verify your email/); assert.match(src, /GEM never holds it/);
  assert.doesNotMatch(src, /Account created and signed in/);
});
