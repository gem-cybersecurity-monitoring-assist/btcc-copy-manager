import { isMonitorDue, runMonitoring } from "../../lib/engine/monitoring.ts";
import { compactToBudget } from "../../lib/engine/state.ts";
import { STORAGE_KEYS } from "../../lib/workspace.ts";
import { ENGINE_BUDGET, readLocalEngine } from "./local-engine.ts";

export const AUTOMATION_EVENT = "gem-copy-center-automation-update";
const LOCK = "gem-copy-center-monitor-lock-v1";
const LOCK_WINDOW_MS = 15_000;

export type ReviewResult =
  | { status: "completed"; ranAt: string; alertCount: number; summary: string }
  | { status: "not_due" | "empty" | "locked" | "unavailable" | "invalid" | "too_large"; message: string };

export function inspectLocalAutomation(): {
  available: boolean; configured: boolean; strategyCount: number; trackedProviders: number;
  openAlerts: number; intervalHours: number; lastRunAt: string | null; summary: string | null; error: string | null;
} {
  const fallback = { available: false, configured: false, strategyCount: 0, trackedProviders: 0, openAlerts: 0, intervalHours: 24, lastRunAt: null, summary: null, error: null };
  try {
    const loaded = readLocalEngine(localStorage);
    if (loaded.status === "empty") return { ...fallback, available: true };
    if (loaded.status !== "ready") return { ...fallback, available: loaded.status !== "unavailable",
      error: loaded.status === "unavailable" ? "Browser storage is unavailable." : "Stored engine information needs recovery." };
    const s = loaded.value;
    return { available: true, configured: true, strategyCount: s.strategies.length,
      trackedProviders: s.providers.length, openAlerts: s.alerts.filter(a => !a.resolvedAt).length,
      intervalHours: s.monitor.intervalHours, lastRunAt: s.monitor.lastRunAt,
      summary: s.monitor.lastRunSummary, error: null };
  } catch { return { ...fallback, error: "Browser storage is unavailable or unreadable." }; }
}

/** Browser-local scheduled risk evaluation: never creates exchange orders or API writes. */
export function runLocalRiskReview(force: boolean, now = new Date()): ReviewResult {
  try {
    const loaded = readLocalEngine(localStorage);
    if (loaded.status === "empty") return { status: "empty", message: "No saved trader strategies or provider records yet." };
    if (loaded.status === "unavailable") return { status: "unavailable", message: "Browser engine storage is unavailable." };
    if (loaded.status !== "ready") return { status: loaded.status, message: "Saved engine data needs recovery. Export it in Copy Center." };
    const { raw, value: state } = loaded;
    if (!state.strategies.length && !state.providers.length) return { status: "empty", message: "No strategy or provider observations to review." };
    if (!force && !isMonitorDue(state, now)) return { status: "not_due", message: "Next scheduled review is not due." };

    const lockRaw = localStorage.getItem(LOCK);
    if (lockRaw) {
      // Accept legacy numeric leases for tabs still running the previous bundle.
      const lockedAt = Number(lockRaw.split(":")[0]);
      const age = now.getTime() - lockedAt;
      if (Number.isFinite(lockedAt) && age >= 0 && age < LOCK_WINDOW_MS)
        return { status: "locked", message: "Another dashboard tab is reviewing these records." };
    }
    const lease = now.getTime() + ":" + Math.random().toString(36).slice(2);
    localStorage.setItem(LOCK, lease);
    try {
      const result = runMonitoring(state, now, force ? "manual" : "scheduled");
      const packed = compactToBudget(result.state, ENGINE_BUDGET);
      if (!packed.ok) return { status: "too_large", message: "Saved data exceeds safe size; export a backup before changing it." };
      if (localStorage.getItem(LOCK) !== lease || localStorage.getItem(STORAGE_KEYS.engine) !== raw)
        return { status: "locked", message: "Engine records changed during review; try again." };
      localStorage.setItem(STORAGE_KEYS.engine, JSON.stringify(packed.state));
      try { window.dispatchEvent(new CustomEvent(AUTOMATION_EVENT)); } catch { /* Storage already succeeded. */ }
      return { status: "completed", ranAt: now.toISOString(), alertCount: result.state.alerts.filter(a => !a.resolvedAt).length, summary: result.summary };
    } finally {
      try { if (localStorage.getItem(LOCK) === lease) localStorage.removeItem(LOCK); } catch { /* The lease expires. */ }
    }
  } catch { return { status: "unavailable", message: "Unable to persist a browser review; no records were changed." }; }
}
