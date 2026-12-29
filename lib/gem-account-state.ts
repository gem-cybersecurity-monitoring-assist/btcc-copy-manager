// Authoritative account state machine. progress/account_state are computed
// server-side (DB trigger + this module); clients can never set them.
export type AccountState =
  | "anonymous"
  | "unverified-email"
  | "profile-incomplete"
  | "active"
  | "suspended"
  | "owner";

/** Live DB alias: profile-complete means fields done, NOT email-verified/active. */
export function normalizeAccountState(v: unknown): string | null {
  if (typeof v !== "string") return null;
  return v === "profile-complete" ? "active" : v;
}
export const PROFILE_FIELDS = ["country", "experience", "instruments", "goal", "risk", "venue"] as const;

export function computeProgress(profile: Record<string, unknown> | null | undefined): number {
  if (!profile) return 0;
  const done = PROFILE_FIELDS.filter((f) => typeof profile[f] === "string" && (profile[f] as string).length > 0).length;
  return Math.round((done / PROFILE_FIELDS.length) * 100);
}

export function deriveAccountState(input: {
  authenticated: boolean;
  emailVerified: boolean;
  profile: Record<string, unknown> | null | undefined;
  isOwner?: boolean;
}): { state: AccountState; progress: number; nextRoute: string } {
  const progress = computeProgress(input.profile);
  if (!input.authenticated) return { state: "anonymous", progress: 0, nextRoute: "/sign-in" };
  if (input.profile?.account_state === "suspended") return { state: "suspended", progress, nextRoute: "/desk/support" };
  if (!input.emailVerified) return { state: "unverified-email", progress, nextRoute: "/sign-in?verify=1" };
  if (input.isOwner) return { state: "owner", progress, nextRoute: "/desk/admin" };
  if (progress < 100) return { state: "profile-incomplete", progress, nextRoute: "/desk/profile/build" };
  return { state: "active", progress, nextRoute: "/account/dashboard" };
}

export const AUTHORITATIVE_PROFILE_FIELDS = ["user_id", "progress", "account_state", "created_at", "updated_at"] as const;
