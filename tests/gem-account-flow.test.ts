import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ACCOUNT_FLOW_STEPS, EXECUTION_GATE, profileProgress } from "../lib/gem-account-flow.ts";
test("account flow is gate -> profile in live data -> live desk, execution disabled", () => {
  assert.deepEqual(ACCOUNT_FLOW_STEPS.map(s=>s.id), ["gate","verify-email","build-profile","live-desk","own-account"]);
  assert.match(ACCOUNT_FLOW_STEPS.map(s=>s.body).join(" "), /sign in again/);
  assert.match(ACCOUNT_FLOW_STEPS.map(s=>s.body).join(" "), /live market strip/);
  assert.match(ACCOUNT_FLOW_STEPS.map(s=>s.body).join(" "), /No ID, date of birth or address is collected by GEM/);
  assert.equal(EXECUTION_GATE.executionEnabled, false);
  assert.equal(EXECUTION_GATE.publicAutoCopyEnabled, false);
  assert.equal(profileProgress({}).pct, 0);
  assert.equal(profileProgress({country:true,experience:true,instruments:true,goal:true,risk:true,venue:true}).ready, true);
});
test("desk gate and profile builder are wired", () => {
  const desk = readFileSync(new URL("../src/app/desk/page.tsx", import.meta.url), "utf8");
  for (const m of ["Create account","Sign in again","/sign-up","/sign-in","Build your profile"]) assert.ok(desk.includes(m), m);
  const build = readFileSync(new URL("../src/app/desk/profile/build/page.tsx", import.meta.url), "utf8");
  for (const m of ["MarketStrip","profileProgress","EXECUTION_GATE","Paper Journal"]) assert.ok(build.includes(m), m);
});
