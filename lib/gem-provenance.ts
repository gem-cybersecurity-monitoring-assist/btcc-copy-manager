// Realtime provenance: every live figure carries source, observed time,
// received time and age. Stale/disconnected is labelled, never upgraded.
export type Provenance = {
  source: string;
  observedAt: string | null;
  receivedAt: string;
  ageSeconds: number | null;
  freshness: "fresh" | "stale" | "disconnected" | "unknown";
};

export const FRESH_WINDOW_SECONDS = 180;

export function provenance(source: string, observedAt: string | null, receivedAt = new Date()): Provenance {
  const receivedIso = receivedAt.toISOString();
  if (!observedAt || !Number.isFinite(Date.parse(observedAt))) {
    return { source, observedAt: null, receivedAt: receivedIso, ageSeconds: null, freshness: "unknown" };
  }
  const rawAge = Math.round((receivedAt.getTime() - Date.parse(observedAt)) / 1000);
  // Future observations beyond clock skew are never "fresh".
  if (rawAge < -60) return { source, observedAt, receivedAt: receivedIso, ageSeconds: null, freshness: "unknown" };
  const ageSeconds = Math.max(0, rawAge);
  return {
    source,
    observedAt,
    receivedAt: receivedIso,
    ageSeconds,
    freshness: ageSeconds <= FRESH_WINDOW_SECONDS ? "fresh" : "stale",
  };
}

export function disconnectedProvenance(source: string, receivedAt = new Date()): Provenance {
  return { source, observedAt: null, receivedAt: receivedAt.toISOString(), ageSeconds: null, freshness: "disconnected" };
}
