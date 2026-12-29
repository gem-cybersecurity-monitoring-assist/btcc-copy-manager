// GEM Phase 1 profile — Leonard flow unchanged. No ID/DOB/address, no custody.
export const PROFILE_GROUPS = {
  country: ["Global", "Nigeria", "USA", "Other country"],
  experience: ["New — learning first", "Some trading", "Experienced trader"],
  instruments: ["Crypto", "Stocks & ETFs", "Crypto + stocks", "Event markets (preview)"],
  goal: ["Learn and grow slowly", "Copy with $10 test first", "Promote and earn referral"],
  risk: ["Low — capital first", "Medium — measured", "High — I understand loss"],
  venue: ["BTCC", "Bitget", "Coinbase Wallet", "Phantom", "Invo", "Not connected yet"],
} as const;
export type ProfileField = keyof typeof PROFILE_GROUPS;
export type GemProfile = Partial<Record<ProfileField, string>> & { handle?: string };
export function validateProfile(body: unknown): { ok: true; profile: GemProfile; progress: number; state: string } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "Profile must be an object." };
  const rec = body as Record<string, unknown>; const profile: GemProfile = {};
  // Authoritative fields are server-computed only (HOLD correction).
  for (const f of ["user_id", "progress", "account_state", "created_at", "updated_at"]) {
    if (f in rec) return { ok: false, error: `${f} is set by the server and cannot be submitted.` };
  }
  for (const field of Object.keys(PROFILE_GROUPS) as ProfileField[]) {
    const v = rec[field]; if (v === undefined || v === null || v === "") continue;
    if (typeof v !== "string" || !(PROFILE_GROUPS[field] as readonly string[]).includes(v)) return { ok: false, error: `Invalid ${field} choice.` };
    profile[field] = v;
  }
  if (rec.handle !== undefined && rec.handle !== null && rec.handle !== "") {
    if (typeof rec.handle !== "string" || !/^[a-zA-Z0-9_.-]{3,32}$/.test(rec.handle.trim())) return { ok: false, error: "Handle must be 3-32 letters, numbers, dot, dash or underscore." };
    profile.handle = rec.handle.trim();
  }
  const done = (Object.keys(PROFILE_GROUPS) as ProfileField[]).filter((f) => profile[f]).length;
  const progress = Math.round((done / Object.keys(PROFILE_GROUPS).length) * 100);
  return { ok: true, profile, progress, state: progress === 100 ? "active" : "profile-incomplete" };
}
export const GATED_ROUTES = ["/desk/portfolio", "/desk/watchlist", "/desk/paper-journal", "/desk/profile"] as const;
export const PUBLIC_ROUTES = ["/desk", "/desk/markets", "/desk/copy-traders", "/desk/live", "/desk/learn", "/desk/disclosure", "/desk/support", "/desk/security", "/sign-up", "/sign-in"] as const;
export const ADMIN_GATES = ["public-launch", "public-auto-copy", "signal-mainnet", "deposit-float", "promoter-payout", "pricing"] as const;
