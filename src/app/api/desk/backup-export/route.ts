import { NextRequest } from "next/server";
import { withSentinelOwner } from "../../../../lib/sentinel-owner.ts";
import { listDesk, type DeskTable } from "../../../../../lib/desk-ledger-store.ts";
import { DESK_BACKUP_TABLES, backupFilename, buildDeskBackup, restorePlan } from "../../../../../lib/desk-ops-local.ts";
export const runtime = "nodejs";
const ok = (body: unknown, status = 200) => ({ status, body: body as Record<string, unknown> });

// Owner-only full Desk backup/export as JSON. Secret-shaped keys redacted.
// Unavailable tables are marked available:false, never faked as empty-ok.
export async function GET(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    const input: Partial<Record<DeskTable, unknown[] | null>> = {};
    for (const t of DESK_BACKUP_TABLES) {
      try { input[t] = (await listDesk(t)) as unknown[]; } catch { input[t] = null; }
    }
    const backup = buildDeskBackup(input);
    return ok({
      filename: backupFilename(backup.exportedAt), contentType: "application/json",
      totalRows: backup.totalRows, checksum: backup.checksum,
      counts: Object.fromEntries(Object.entries(backup.tables).map(([t, e]) => [t, { available: e.available, count: e.count }])),
      restorePlan: restorePlan(backup), backup,
    });
  });
}
