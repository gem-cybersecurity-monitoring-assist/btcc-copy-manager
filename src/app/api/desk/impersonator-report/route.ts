import { NextRequest } from "next/server";
import { withSentinelOwner } from "../../../../lib/sentinel-owner.ts";
import { insertAudit } from "../../../../../lib/desk-ledger-store.ts";
import { rateLimitAllow } from "../../../../../lib/desk-promoter-application.ts";
import { REPORT_RECEIVED_MESSAGE, REPORT_STATUSES, validateImpersonatorReport, type ReportStatus } from "../../../../../lib/desk-impersonator-report.ts";
import { listReports, reportRateHits, reviewReport, submitReport } from "../../../../../lib/desk-impersonator-store.ts";
export const runtime = "nodejs";
const ok = (body: unknown, status = 200) => ({ status, body: body as Record<string, unknown> });

// Public submit: validated, honeypot + per-IP rate limit. Owner review only;
// nothing is published and contact details are never shown publicly.
export async function POST(request: NextRequest) {
  try {
    const input = await request.json().catch(() => null);
    if (!input || typeof input !== "object") return Response.json({ error: "invalid_body" }, { status: 400 });
    const checked = validateImpersonatorReport(input);
    if (!checked.ok) {
      if (checked.spam) return Response.json({ received: true, message: REPORT_RECEIVED_MESSAGE }, { status: 202 });
      return Response.json({ error: checked.error }, { status: 400 });
    }
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!rateLimitAllow(reportRateHits(), `ip:${ip}`, Date.now(), 5)) {
      return Response.json({ error: "rate_limited", message: "Too many reports from this source. Try again later, or email security@gemcybersecurityassist.com." }, { status: 429 });
    }
    const report = await submitReport(checked.value);
    const auditLogged = await insertAudit("impersonator_report_submitted", "gem_impersonator_reports", report.id, { platform: report.platform, handle: report.handle, storage: report.storage });
    return Response.json({ received: true, status: report.status, storage: report.storage, auditLogged, message: REPORT_RECEIVED_MESSAGE }, { status: 201 });
  } catch (e) { return Response.json({ error: String(e) }, { status: 503 }); }
}

// Owner-only review queue.
export async function GET(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try { const { reports, storage } = await listReports(); return ok({ reports, storage }); }
    catch (e) { return ok({ error: String(e) }, 503); }
  });
}

// Owner status update: new → reviewing → resolved/dismissed.
export async function PATCH(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const input = await request.json().catch(() => null);
      const id = String(input?.id ?? ""); const status = String(input?.status ?? "") as ReportStatus;
      if (!id || !(REPORT_STATUSES as readonly string[]).includes(status)) return ok({ error: "invalid_review" }, 400);
      const updated = await reviewReport(id, status);
      if (!updated) return ok({ error: "report_not_found" }, 404);
      const auditLogged = await insertAudit("impersonator_report_reviewed", "gem_impersonator_reports", id, { status });
      return ok({ report: updated, auditLogged });
    } catch (e) { return ok({ error: String(e) }, 503); }
  }, { mutation: true });
}
