// Browser-local persistence for the Copy Center. Every read is validated so corrupt
// or hand-edited storage cannot crash the dashboard.
import { ENGINE_RECOVERY_NOTICE, isWithinEngineBudget, readLocalEngine } from "../../lib/local-engine.ts";
import { STORAGE_KEYS, createBackup, loadStoredList, normalizeBookmark, normalizeSnapshot, normalizeTrader, type Workspace } from "../../../lib/workspace.ts";

export function readLocalWorkspace(): { workspace: Workspace; dropped: number; error?: string; engineRecovery?: "invalid" | "too_large" } {
  try {
    const traders = loadStoredList(localStorage.getItem(STORAGE_KEYS.traders), normalizeTrader);
    const saved = loadStoredList(localStorage.getItem(STORAGE_KEYS.saved), normalizeBookmark);
    const snapshots = loadStoredList(localStorage.getItem(STORAGE_KEYS.snapshots), normalizeSnapshot);
    const workspace: Workspace = { traders: traders.items, savedReviews: saved.items, portfolioSnapshots: snapshots.items };
    const dropped = traders.dropped + saved.dropped + snapshots.dropped;
    const engine = readLocalEngine(localStorage);
    if (engine.status === "ready") workspace.engine = engine.value;
    if (engine.status === "invalid" || engine.status === "too_large")
      return { workspace, dropped, engineRecovery: engine.status, error: ENGINE_RECOVERY_NOTICE };
    if (engine.status === "unavailable")
      return { workspace, dropped, error: "Browser saved engine data is unavailable." };
    return { workspace, dropped };
  } catch {
    return { workspace: { traders: [], savedReviews: [], portfolioSnapshots: [] }, dropped: 0, error: "Browser storage is unavailable (private mode or disabled storage). Records will not persist after a reload." };
  }
}

/** Writes all three lists. Returns an error message when storage fails (quota, disabled storage). */
export function writeLocalWorkspace(workspace: Workspace): string | null {
  try {
    const currentEngine = readLocalEngine(localStorage);
    if (currentEngine.status === "invalid" || currentEngine.status === "too_large") return ENGINE_RECOVERY_NOTICE;
    if (currentEngine.status === "unavailable") return "Browser engine storage is unavailable.";
    const encodedEngine = workspace.engine ? JSON.stringify(workspace.engine) : null;
    if (encodedEngine !== null && !isWithinEngineBudget(encodedEngine)) return "Engine data exceeds the 550 KB storage budget. Export a backup before removing old records.";
    localStorage.setItem(STORAGE_KEYS.traders, JSON.stringify(workspace.traders));
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(workspace.savedReviews));
    localStorage.setItem(STORAGE_KEYS.snapshots, JSON.stringify(workspace.portfolioSnapshots));
    if (encodedEngine !== null) localStorage.setItem(STORAGE_KEYS.engine, encodedEngine);
    else localStorage.removeItem(STORAGE_KEYS.engine);
    return null;
  } catch {
    return "Could not save to browser storage (storage may be full or disabled). Export a backup to keep these records.";
  }
}

export function downloadFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function downloadBackup(workspace: Workspace, suffix = "") {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  downloadFile(`gem-copy-center-backup${suffix}-${stamp}.json`, JSON.stringify(createBackup(workspace), null, 2), "application/json");
}
