import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adminSessionState, offlineMessage, bundleVerdict, DESK_ERROR_MESSAGE, A11Y_CHECKS } from "../lib/desk-resilience.ts";
test("admin session warns then expires, submits nothing",()=>{
  assert.equal(adminSessionState(0,60_000).warn,false);
  const w=adminSessionState(0,14*60_000); assert.equal(w.warn,true); assert.match(w.message,/idle limit in 60 seconds/);
  const e=adminSessionState(0,16*60_000); assert.equal(e.expired,true); assert.match(e.message,/Nothing was submitted/);
});
test("offline + error messages honest",()=>{
  assert.equal(offlineMessage(true),""); assert.match(offlineMessage(false),/will not submit/);
  assert.match(DESK_ERROR_MESSAGE,/No trade, deposit, payout or approval/);
});
test("bundle verdict budget",()=>{ assert.equal(bundleVerdict("/desk",300,350).pass,true); assert.match(bundleVerdict("/desk",400,350).message,/OVER BUDGET/); });
test("a11y + wiring present",()=>{
  assert.ok(A11Y_CHECKS.length>=8);
  const css=readFileSync("src/app/desk/public-market.css","utf8");
  for(const s of [".gem-public-skip","prefers-reduced-motion","min-height:46px","focus-visible","@media(max-width:760px)"]) assert.ok(css.includes(s),s);
  assert.ok(readFileSync("src/components/public-market-desk.tsx","utf8").includes("Skip to market desk"));
  assert.ok(readFileSync("src/app/desk/error.tsx","utf8").includes("safe stop"));
  assert.ok(readFileSync("src/components/desk-admin.tsx","utf8").includes("AdminSessionWarning"));
  assert.ok(readFileSync("src/components/public-market-desk.tsx","utf8").includes("<MarketOverview />"));
  assert.ok(!readFileSync("src/components/public-market-desk.tsx","utf8").includes('aria-hidden="true" style={{position:"absolute"'));
});
