// Leaderboard rights HOLD (ChatGPT Phase 0/1 correction).
// The Invo top-10 shown on the Google build is a dated snapshot captured
// 28 Dec 2026 from Leonard's own signed-in view. GEM has no verified
// redistribution/refresh rights, so: no scraping, no auto-refresh, no
// republication as live data, copy actions stay locked. Refresh only via a
// terms-safe route Leonard approves, with a new capture date shown.
export const LEADERBOARD_RIGHTS_HOLD = true;
export const LEADERBOARD_SNAPSHOT = {
  sourceLabel: "Leaderboard",
  capturedAt: "2026-12-28",
  live: false,
  refreshAllowed: false,
  copyAllowed: false,
  notice:
    "Leaderboard snapshot captured 28 Dec 2026. Not live, not a recommendation. " +
    "Refresh is on hold until a terms-safe route is approved; figures may have changed.",
} as const;
