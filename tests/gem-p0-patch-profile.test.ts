import assert from "node:assert/strict";
import test from "node:test";
import { CloudService } from "../lib/cloud-core.ts";
import { validateProfile } from "../lib/gem-profile.ts";
import { readFileSync } from "node:fs";

const UID = "11111111-1111-1111-1111-111111111111";
function svc(existing: unknown[], writeReply: { status: number; body: unknown } = { status: 200, body: [{ user_id: UID, goal: "Learn and grow slowly", progress: 50, account_state: "profile-incomplete" }] }) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = async (url: string, init: RequestInit = {}) => {
    calls.push({ url, init });
    const path = url.replace("https://proj.supabase.co", "");
    const reply = path.startsWith("/auth/v1/user") ? { status: 200, body: { id: UID, email: "a@example.com", email_confirmed_at: "2026-01-01" } }
      : init.method === "GET" || !init.method ? { status: 200, body: existing }
      : writeReply;
    return new Response(JSON.stringify(reply.body), { status: reply.status, headers: { "Content-Type": "application/json" } });
  };
  return { service: new CloudService({ url: "https://proj.supabase.co", key: "anon" }, fetchImpl), calls };
}
const cookies = { access: "tok" };

test("P0 PATCH omitted fields unchanged: only provided keys sent", async () => {
  const { service, calls } = svc([{ user_id: UID }]);
  const r = await service.patchProfile(cookies, { goal: "Learn and grow slowly" });
  assert.equal(r.status, 200);
  const write = calls.at(-1)!;
  assert.equal(write.init.method, "PATCH");
  assert.deepEqual(JSON.parse(String(write.init.body)), { goal: "Learn and grow slowly" });
  assert.match(write.url, new RegExp("user_id=eq\\." + UID));
});
test("P0 PATCH explicit null clears only that field", async () => {
  const { service, calls } = svc([{ user_id: UID }]);
  await service.patchProfile(cookies, { goal: null });
  assert.deepEqual(JSON.parse(String(calls.at(-1)!.init.body)), { goal: null });
});
test("P0 PATCH authoritative fields rejected 400, no write", async () => {
  for (const body of [{ account_state: "active" }, { progress: 100 }, { id: UID }, { role: "owner" }, { is_verified: true }, { user_id: UID }]) {
    const { service, calls } = svc([{ user_id: UID }]);
    const r = await service.patchProfile(cookies, body);
    assert.equal(r.status, 400, JSON.stringify(body));
    assert.equal(calls.length, 0);
  }
});
test("P0 PATCH first save inserts provided fields only with session user_id", async () => {
  const { service, calls } = svc([]);
  const r = await service.patchProfile(cookies, { country: "Global" });
  assert.equal(r.status, 200);
  const write = calls.at(-1)!;
  assert.equal(write.init.method, "POST");
  assert.deepEqual(JSON.parse(String(write.init.body)), { user_id: UID, country: "Global" });
});
test("P0 PATCH duplicate handle maps 409", async () => {
  const { service } = svc([{ user_id: UID }], { status: 409, body: {} });
  const r = await service.patchProfile(cookies, { handle: "taken.handle" });
  assert.equal(r.status, 409);
});
test("P0 validateProfile partial vs full semantics", () => {
  const partial = validateProfile({ goal: null }, { partial: true });
  assert.equal(partial.ok, true); if (partial.ok) assert.deepEqual(partial.patch, { goal: null });
  const full = validateProfile({ country: "Global" });
  assert.equal(full.ok, true); if (full.ok) assert.equal(full.progress, 17);
});
test("P0 migration candidate invariants present, gates stay closed", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261230_gem_p0_profile_gate_repair.sql", import.meta.url), "utf8");
  assert.match(sql, /gem_profiles_user_id_upsert_unique unique \(user_id\)/);
  assert.match(sql, /approval_ref_required/);
  assert.match(sql, /as restrictive/);
  assert.doesNotMatch(sql, /set\s+(open|is_open)\s*=\s*true/i);
});
