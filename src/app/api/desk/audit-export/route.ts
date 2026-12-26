import { NextRequest } from "next/server";
import { withSentinelOwner } from "../../../../lib/sentinel-owner.ts";
import { listAudit } from "../../../../../lib/desk-ledger-store.ts";
import { auditActions, auditToCsv, filterAudit, type AuditRow } from "../../../../../lib/desk-admin-review.ts";
export const runtime = "nodejs";
const ok = (body: unknown, status = 200) => ({ status, body: body as Record<string, unknown> });

// Owner-only audit log filter + CSV export. Returns CSV text in JSON so the
// owner gate (cookies/no-store) applies; admin UI downloads it as a file.
export async function GET(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const url = new URL(request.url);
      const { audit, auditAvailable } = await listAudit();
      const rows = audit as AuditRow[];
      const filtered = filterAudit(rows, {
        action: url.searchParams.get("action") ?? undefined,
        entityTable: url.searchParams.get("entity") ?? undefined,
        query: url.searchParams.get("q") ?? undefined,
        limit: Number(url.searchParams.get("limit") ?? 100) || 100,
      });
      if (url.searchParams.get("format") === "csv") {
        return ok({ filename: "gem-desk-audit-log.csv", contentType: "text/csv", count: filtered.length, auditAvailable, csv: auditToCsv(filtered) });
      }
      return ok({ audit: filtered, count: filtered.length, total: rows.length, actions: auditActions(rows), auditAvailable });
    } catch (e) { return ok({ error: String(e) }, 503); }
  });
}
