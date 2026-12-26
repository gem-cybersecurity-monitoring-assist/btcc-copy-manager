import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const smoke = readFileSync(new URL("../scripts/desk-e2e-smoke.mjs", import.meta.url), "utf8");
const runbook = readFileSync(new URL("../docs/desk-admin-runbook.md", import.meta.url), "utf8");
const checklist = readFileSync(new URL("../docs/desk-launch-readiness-checklist.md", import.meta.url), "utf8");
test("smoke is localhost-guarded and non-destructive", () => {
  assert.match(smoke, /DESK_SMOKE_ALLOW_REMOTE/);
  assert.match(smoke, /custody, false/);
  assert.match(smoke, /publicAutoCopy, false/);
  assert.doesNotMatch(smoke, /Authorization|password|seed phrase/i);
});
test("runbook and checklist keep honest blockers", () => {
  assert.match(runbook, /no income/i);
  assert.match(checklist, /NOT launch-ready/);
  assert.match(checklist, /0\/20/);
  assert.match(checklist, /Gem Assist/);
  assert.match(checklist, /Rocky/);
});
