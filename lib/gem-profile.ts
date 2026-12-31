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
export type ProfilePatch = Partial<Record<ProfileField | "handle", string | null>>;
export function validateProfile(body: unknown, opts?: { partial?: boolean }): { ok: true; profile: GemProfile; patch: ProfilePatch; progress: number; state: string } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "Profile must be an object." };
  const rec = body as Record<string, unknown>; const profile: GemProfile = {}; const patch: ProfilePatch = {};
  // Authoritative fields are server-computed only (HOLD correction).
  for (const f of ["user_id", "id", "role", "is_verified", "progress", "account_state", "created_at", "updated_at"]) {
    if (f in rec) return { ok: false, error: `${f} is set by the server and cannot be submitted.` };
  }
  const allowed = new Set([...Object.keys(PROFILE_GROUPS), "handle"]);
  for (const k of Object.keys(rec)) if (!allowed.has(k)) return { ok: false, error: `Unknown profile field: ${k}.` };
  for (const field of Object.keys(PROFILE_GROUPS) as ProfileField[]) {
    const v = rec[field]; if (v === undefined) continue;
    if (v === null || v === "") { if (opts?.partial) patch[field] = null; continue; }
    if (typeof v !== "string" || !(PROFILE_GROUPS[field] as readonly string[]).includes(v)) return { ok: false, error: `Invalid ${field} choice.` };
    profile[field] = v; patch[field] = v;
  }
  if (opts?.partial && (rec.handle === null || rec.handle === "")) patch.handle = null;
  if (rec.handle !== undefined && rec.handle !== null && rec.handle !== "") {
    if (typeof rec.handle !== "string" || !/^[a-zA-Z0-9_.-]{3,32}$/.test(rec.handle.trim())) return { ok: false, error: "Handle must be 3-32 letters, numbers, dot, dash or underscore." };
    if (["admin","gem","gemassist","support","owner","official","leonard"].includes(rec.handle.trim().toLowerCase()))
      return { ok: false, error: "That handle is reserved." };
    profile.handle = rec.handle.trim(); patch.handle = profile.handle;
  }
  const done = (Object.keys(PROFILE_GROUPS) as ProfileField[]).filter((f) => profile[f]).length;
  const progress = Math.round((done / Object.keys(PROFILE_GROUPS).length) * 100);
  return { ok: true, profile, patch, progress, state: progress === 100 ? "active" : "profile-incomplete" };
}
export const GATED_ROUTES = ["/desk/portfolio", "/desk/watchlist", "/desk/paper-journal", "/desk/profile"] as const;
export const PUBLIC_ROUTES = ["/desk", "/desk/markets", "/desk/copy-traders", "/desk/live", "/desk/learn", "/desk/disclosure", "/desk/support", "/desk/security", "/sign-up", "/sign-in"] as const;
export const ADMIN_GATES = ["public-launch", "public-auto-copy", "signal-mainnet", "deposit-float", "promoter-payout", "pricing"] as const;
