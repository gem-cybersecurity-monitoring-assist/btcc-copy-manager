import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("desk QA sweep: internal links, anchors and dead exports clean", () => {
  const out = execFileSync("node", ["scripts/desk-qa-sweep.mjs"], { encoding: "utf8" });
  assert.match(out, /desk-qa-sweep OK/);
});
