import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync("src/app/sentry-demo/page.tsx", "utf8");

test("sentry demo shows verified before/after traces", () => {
  assert.match(page, /94 · ELIGIBLE/);
  assert.match(page, /94 · INELIGIBLE/);
  assert.match(page, /eligible = True/);
  assert.match(page, /eligible = False/);
  assert.match(page, /regression tests 0\/5/);
  assert.match(page, /regression tests 5\/5/);
  assert.match(page, /257 tokens/);
  assert.match(page, /258 tokens/);
  assert.match(page, /54b6e9b60f0b424f8af7444b0330d581/);
  assert.match(page, /33d36419dfa84fc2a3c2e213656ee3f9/);
  assert.match(page, /eligible_despite_unknown: 1/);
  assert.match(page, /eligible_despite_unknown: 0/);
});

test("sentry demo benchmark, spans and honest disclosure, no secret", () => {
  assert.match(page, /24-profile benchmark/);
  assert.match(page, /3 → 0/);
  assert.match(page, /check_unknown_risk/);
  assert.match(page, /human_approval_gate/);
  assert.match(page, /deterministic local/);
  assert.match(page, /no accounts, balances, keys or live trading/);
  assert.doesNotMatch(page, /SENTRY_DSN|ingest\.sentry\.io|@[a-z0-9]+\.ingest/);
});
