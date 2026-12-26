import test from "node:test";
import assert from "node:assert/strict";
import { BULK_REVIEW_MAX, applicationDetail, auditToCsv, bulkPreflight, filterAudit, planBulkReview } from "../lib/desk-admin-review.ts";
import { DESK_ADMIN_METADATA, deskMetadata, deskPublicRoutes, deskSitemapEntries } from "../lib/desk-seo.ts";

const app = (id: string, status: "pending" | "approved" | "rejected") => ({
  id, name: "Ada Promoter", handle: "ada", country: "Nigeria", channel: "Telegram",
  audience_size: "100–1,000", contact: "@ada", status, child_code: status === "approved" ? "GEM-ADA" : null,
  parent_code: "7PSOT6", root_code: "7PSOT6", created_at: "2026-12-26T00:00:00Z", reviewed_at: null, storage: "ledger" as const,
});

test("bulk review safeguards: confirm phrase, cap, dedupe, action", () => {
  assert.equal(planBulkReview({ ids: ["1"], action: "approve" }).ok, false);
  assert.deepEqual(planBulkReview({ ids: ["1", "1", "2"], action: "reject", confirm: "REVIEW", dryRun: true }),
    { ok: true, ids: ["1", "2"], action: "reject", dryRun: true });
  const many = Array.from({ length: BULK_REVIEW_MAX + 1 }, (_, i) => String(i));
  assert.equal(planBulkReview({ ids: many, action: "approve", confirm: "REVIEW" }).ok, false);
  assert.equal(planBulkReview({ ids: [], action: "approve", confirm: "REVIEW" }).ok, false);
});

test("bulk preflight skips reviewed and missing, never re-reviews", () => {
  const pre = bulkPreflight([app("1", "pending"), app("2", "approved")], ["1", "2", "3"]);
  assert.deepEqual(pre.map((p) => [p.eligible, p.reason]),
    [[true, "pending"], [false, "already_reviewed"], [false, "application_not_found"]]);
});

test("application detail carries checklist, safeguards, no payout promise", () => {
  const d = applicationDetail(app("1", "pending"));
  assert.equal(d.detail.rootCode, "7PSOT6");
  assert.ok(d.detail.checklist.every((c) => c.done));
  assert.match(d.detail.terms, /does not promise income/);
  assert.ok(d.detail.safeguards.some((s) => /no payout/i.test(s)));
});

test("audit filter and CSV export with formula-injection guard", () => {
  const rows = [
    { created_at: "2026-12-26", action: "promoter_application_approved", entity_table: "gem_promoter_applications", entity_id: "1", actor_label: "owner", detail: { handle: "ada" } },
    { created_at: "2026-12-26", action: "child_code_created", entity_table: "gem_promo_codes", entity_id: "=cmd", actor_label: "owner", detail: {} },
  ];
  assert.equal(filterAudit(rows, { action: "child_code_created" }).length, 1);
  assert.equal(filterAudit(rows, { query: "ada" }).length, 1);
  const csv = auditToCsv(rows);
  assert.match(csv, /^created_at,action,entity_table,entity_id,actor_label,detail\r\n/);
  assert.match(csv, /"'=cmd"/);
  assert.match(csv, /promoter_application_approved/);
});

test("sitemap lists public Desk routes only, admin noindex", () => {
  const paths = deskPublicRoutes().map((r) => r.path);
  for (const p of ["/desk", "/desk/market-notes", "/desk/countries/nigeria", "/desk/countries/usa"]) assert.ok(paths.includes(p), p);
  assert.ok(paths.some((p) => p.startsWith("/desk/traders/")));
  assert.ok(paths.some((p) => p.startsWith("/desk/proof/")));
  assert.ok(!paths.some((p) => p.includes("admin") || p.includes("/api/")));
  assert.ok(deskSitemapEntries().every((e) => e.url.startsWith("https://btcc-copy-manager.vercel.app/desk") || e.url.endsWith("/sentry-demo")));
  assert.equal(DESK_ADMIN_METADATA.robots.index, false);
  const meta = deskMetadata("/desk");
  assert.match(meta.description, /not financial advice/);
  assert.equal(meta.alternates.canonical, "https://btcc-copy-manager.vercel.app/desk");
});
