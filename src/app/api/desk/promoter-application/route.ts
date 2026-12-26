import { NextRequest } from "next/server";
import { withSentinelOwner } from "../../../../lib/sentinel-owner.ts";
import { insertAudit, insertDesk } from "../../../../../lib/desk-ledger-store.ts";
import { PROMOTER_TERMS_DEFERRED, ROOT_CODE, childCodeFor, rateLimitAllow, validatePromoterApplication } from "../../../../../lib/desk-promoter-application.ts";
import { findApplication, listApplications, rateHits, reviewApplication, submitApplication } from "../../../../../lib/desk-promoter-store.ts";
import { applicationDetail, bulkPreflight, planBulkReview } from "../../../../../lib/desk-admin-review.ts";
export const runtime = "nodejs";
const ok = (body: unknown, status = 200) => ({ status, body: body as Record<string, unknown> });

// Public submit: validated, honeypot + per-IP/handle rate limit in code.
// Response never promises payout or a code; terms stay deferred.
export async function POST(request: NextRequest) {
  try {
    const input = await request.json().catch(() => null);
    if (!input || typeof input !== "object") return Response.json({ error: "invalid_body" }, { status: 400 });
    const checked = validatePromoterApplication(input);
    if (!checked.ok) {
      if (checked.spam) return Response.json({ received: true, message: "Application received for owner review." }, { status: 202 });
      return Response.json({ error: checked.error }, { status: 400 });
    }
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    if (!rateLimitAllow(rateHits(), `ip:${ip}`, now) || !rateLimitAllow(rateHits(), `handle:${checked.value.handle.toLowerCase()}`, now)) {
      return Response.json({ error: "rate_limited", message: "Too many applications from this source. Try again later." }, { status: 429 });
    }
    const app = await submitApplication(checked.value);
    const auditLogged = await insertAudit("promoter_application_submitted", "gem_promoter_applications", app.id, { handle: app.handle, country: app.country, channel: app.channel, storage: app.storage });
    return Response.json({
      received: true, status: "pending", storage: app.storage, auditLogged,
      message: "Application received for owner review. " + PROMOTER_TERMS_DEFERRED,
    }, { status: 201 });
  } catch (e) { return Response.json({ error: String(e) }, { status: 503 }); }
}

// Owner-only review queue.
export async function GET(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const id = new URL(request.url).searchParams.get("id");
      if (id) { const app = await findApplication(id); return app ? ok({ application: applicationDetail(app) }) : ok({ error: "application_not_found" }, 404); }
      const { applications, storage } = await listApplications(); return ok({ applications, storage });
    }
    catch (e) { return ok({ error: String(e) }, 503); }
  });
}

async function reviewOne(id: string, action: string) {
  const app = await findApplication(id);
  if (!app) return { id, ok: false, status: 404, error: "application_not_found" };
  if (app.status !== "pending") return { id, ok: false, status: 409, error: "already_reviewed", applicationStatus: app.status, child_code: app.child_code };
  if (action === "reject") {
    const updated = await reviewApplication(id, "rejected", null);
    const auditLogged = await insertAudit("promoter_application_rejected", "gem_promoter_applications", id, { handle: app.handle });
    return { id, ok: true, status: 200, application: updated, auditLogged };
  }
  let childCode: string | null = null; let lastError: unknown = null;
  for (let salt = 0; salt < 20 && !childCode; salt++) {
    const candidate = childCodeFor(app.handle, salt);
    try {
      await insertDesk("gem_promo_codes", { code: candidate, parent_code: ROOT_CODE, root_code: ROOT_CODE, owner_label: `@${app.handle}`, country: app.country, status: "active" });
      childCode = candidate;
    } catch (e) { lastError = e; }
  }
  if (!childCode) return { id, ok: false, status: 503, error: "child_code_create_failed", detail: String(lastError) };
  const updated = await reviewApplication(id, "approved", childCode);
  const auditLogged = await insertAudit("promoter_application_approved", "gem_promoter_applications", id, { handle: app.handle, child_code: childCode, parent_code: ROOT_CODE, root_code: ROOT_CODE });
  const codeAuditLogged = await insertAudit("child_code_created", "gem_promo_codes", childCode, { code: childCode, parent_code: ROOT_CODE, root_code: ROOT_CODE, source: "promoter_application" });
  return { id, ok: true, status: 200, application: updated, childCode, auditLogged, codeAuditLogged, message: "Child code recorded in ledger under root 7PSOT6. " + PROMOTER_TERMS_DEFERRED };
}

// Owner approve/reject, single or bulk. Bulk safeguards: max 10, explicit
// confirm phrase, dry-run preflight, pending-only, per-item results; bulk
// never bypasses single-review rules. No payout is created or promised.
export async function PATCH(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const input = await request.json().catch(() => null);
      if (input?.bulk === true) {
        const plan = planBulkReview(input);
        if (!plan.ok) return ok({ error: plan.error }, 400);
        const { applications } = await listApplications();
        const preflight = bulkPreflight(applications, plan.ids);
        if (plan.dryRun) return ok({ dryRun: true, action: plan.action, preflight, eligible: preflight.filter((x) => x.eligible).length });
        const results = [];
        for (const item of preflight) {
          results.push(item.eligible ? await reviewOne(item.id, plan.action) : { id: item.id, ok: false, status: 409, error: item.reason });
        }
        await insertAudit("promoter_application_bulk_review", "gem_promoter_applications", null, { action: plan.action, requested: plan.ids.length, succeeded: results.filter((r) => r.ok).length });
        return ok({ bulk: true, action: plan.action, results, succeeded: results.filter((r) => r.ok).length, failed: results.filter((r) => !r.ok).length, message: PROMOTER_TERMS_DEFERRED });
      }
      const id = String(input?.id ?? ""); const action = String(input?.action ?? "");
      if (!id || !["approve", "reject"].includes(action)) return ok({ error: "invalid_review" }, 400);
      const result = await reviewOne(id, action);
      const { status, ok: _ok, id: _id, ...body } = result as any;
      return ok(body, status);
    } catch (e) { return ok({ error: String(e) }, 503); }
  }, { mutation: true });
}
