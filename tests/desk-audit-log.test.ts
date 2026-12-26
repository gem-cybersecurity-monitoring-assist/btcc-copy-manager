import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
test("audit migration is private RLS with no public policies", () => {
  const sql = read("supabase/migrations/20261226_gem_desk_audit_log.sql");
  assert.match(sql, /gem_desk_audit_log/);
  assert.match(sql, /enable row level security/);
  assert.doesNotMatch(sql, /create policy/i);
  for (const a of ["child_code_created","receipt_approved","receipt_paid","note_approved","note_published"]) assert.match(sql, new RegExp(a));
});
test("audit writes degrade safely and admin shows audit state", () => {
  const store = read("lib/desk-ledger-store.ts");
  assert.match(store, /insertAudit/); assert.match(store, /catch \{ return false; \}/);
  assert.match(store, /auditAvailable: false/);
  const route = read("src/app/api/desk/ledger/route.ts");
  for (const a of ["child_code_created","receipt_paid","note_published"]) assert.match(route, new RegExp(a));
  assert.match(read("src/components/desk-admin.tsx"), /Audit log/);
});
