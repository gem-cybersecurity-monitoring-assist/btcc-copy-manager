// Local Desk E2E smoke — read-only except one deliberately INVALID promoter
// submission (must be rejected 400, creates nothing). Never submits a valid
// application, never authenticates, never trades/deposits/pays.
// Usage: npm run build && npm start   (terminal 1)
//        node scripts/desk-e2e-smoke.mjs   (terminal 2)
// Base override: DESK_SMOKE_URL=http://localhost:3100 node scripts/desk-e2e-smoke.mjs
import assert from "node:assert/strict";

const base = (process.env.DESK_SMOKE_URL || "http://localhost:3000").replace(/\/$/, "");
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base) && process.env.DESK_SMOKE_ALLOW_REMOTE !== "1") {
  console.error(`Refusing non-local base ${base}. Set DESK_SMOKE_ALLOW_REMOTE=1 to override.`);
  process.exit(2);
}
let failures = 0;
async function check(name, path, init, verify) {
  try {
    const res = await fetch(base + path, { redirect: "follow", signal: AbortSignal.timeout(15000), ...init });
    const body = await res.text();
    verify(res, body);
    console.log("PASS", name, path, "HTTP", res.status);
  } catch (e) { failures++; console.error("FAIL", name, path, String(e).slice(0, 300)); }
}
const html = (needle) => (res, body) => {
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /text\/html/i);
  if (needle) assert.match(body, needle);
};
await check("desk home", "/desk", {}, html(/GEM Crypto Desk/i));
await check("desk admin gate page", "/desk/admin", {}, html());
await check("sentry demo", "/sentry-demo", {}, html(/ELIGIBLE/i));
await check("health", "/api/desk/health", {}, (res, body) => {
  assert.equal(res.status, 200);
  const d = JSON.parse(body);
  assert.equal(d.ok, true); assert.equal(d.root, "7PSOT6");
  assert.equal(d.custody, false, "custody must stay false pre-launch");
  assert.equal(d.publicAutoCopy, false, "public auto-copy must stay false pre-launch");
});
await check("ledger owner-only", "/api/desk/ledger", {}, (res) => {
  assert.ok([401, 403].includes(res.status), `anonymous ledger must be denied, got ${res.status}`);
});
await check("promoter invalid rejected", "/api/desk/promoter-application", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}),
}, (res, body) => {
  assert.equal(res.status, 400);
  assert.match(body, /name_required|invalid/);
});
await check("security headers", "/desk", {}, (res) => {
  assert.ok(res.headers.get("x-content-type-options"), "nosniff header expected");
});
if (failures) { console.error(`${failures} Desk smoke check(s) failed against ${base}`); process.exit(1); }
console.log(`All Desk local smoke checks passed against ${base} (no valid submissions, no auth, no trading).`);
