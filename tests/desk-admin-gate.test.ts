import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adminGateState, ADMIN_SIGN_IN_MESSAGE } from "../lib/desk-resilience.ts";
test("admin gate: checking until ledger answers, owner only on success", () => {
  assert.equal(adminGateState(null), "checking");
  assert.equal(adminGateState(200), "owner");
  assert.equal(adminGateState(401), "sign-in");
  assert.equal(adminGateState(403), "sign-in");
  assert.equal(adminGateState(500), "sign-in");
  assert.equal(adminGateState(0), "sign-in");
});
test("sign-in message names owner gate and secret warning", () => {
  assert.match(ADMIN_SIGN_IN_MESSAGE, /Owner sign-in required/);
  assert.match(ADMIN_SIGN_IN_MESSAGE, /Never enter seed phrase, private key, password or OTP/);
});
test("desk admin renders sign-in prompt only before owner gate passes", () => {
  const src = readFileSync("src/components/desk-admin.tsx", "utf8");
  const gateReturn = src.indexOf('if (gate !== "owner")');
  const fullShell = src.indexOf("Create child code");
  assert.ok(gateReturn > -1 && fullShell > gateReturn, "gate return precedes full shell");
  assert.ok(src.includes('href="/sign-in">Sign in as owner'));
  assert.ok(src.includes('useState<AdminGate>("checking")'));
  // queues/ops load only after ledger success, not for signed-out visitors
  const load = src.slice(src.indexOf("async function load()"), src.indexOf("useEffect(() => { load(); }"));
  assert.ok(load.indexOf("if (!r || !r.ok)") < load.indexOf("loadOps()"));
});
