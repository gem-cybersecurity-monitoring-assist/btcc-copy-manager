import { parseEngineState } from "../../lib/engine/state.ts";
import type { EngineState } from "../../lib/engine/types.ts";
import { STORAGE_KEYS } from "../../lib/workspace.ts";

export const ENGINE_BUDGET = 550_000;
export const ENGINE_RECOVERY_NOTICE = "Saved engine data needs recovery. Export the original before resetting the engine.";

export type EngineRead =
  | { status: "empty" | "unavailable" }
  | { status: "invalid" | "too_large"; raw: string }
  | { status: "ready"; raw: string; value: EngineState };

export function isWithinEngineBudget(raw: string): boolean {
  return raw.length <= ENGINE_BUDGET && new TextEncoder().encode(raw).byteLength <= ENGINE_BUDGET;
}

export function readLocalEngine(storage: Pick<Storage, "getItem">): EngineRead {
  let raw: string | null;
  try { raw = storage.getItem(STORAGE_KEYS.engine); } catch { return { status: "unavailable" }; }
  if (raw === null) return { status: "empty" };
  if (!isWithinEngineBudget(raw)) return { status: "too_large", raw };
  try {
    const parsed = parseEngineState(JSON.parse(raw));
    if (parsed.ok) return { status: "ready", raw, value: parsed.value };
  } catch { /* Malformed JSON and invalid records share the recovery path. */ }
  return { status: "invalid", raw };
}
