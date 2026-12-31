// V7-native account destinations (assembled candidate 2026-12-31).
// GPT preview-routing candidate blocks capability because suspended/owner/
// incomplete links still point at legacy /desk routes. In V7 mode every
// account state resolves inside the approved V7 pages only; legacy routes
// are never emitted. Capability stays disabled unless Leonard approves
// GEM_ACCOUNT_ENTRY_ENABLED=1 AND preview routing is explicitly on.
import type { AccountState } from "./gem-account-state.ts";

export const V7_PAGE = "/gem-crypto-desk-unified.html";

export const V7_ACCOUNT_SCREENS: Record<AccountState, string> = {
  anonymous: `${V7_PAGE}#/auth/sign-in`,
  "unverified-email": `${V7_PAGE}#/auth/verify-email`,
  "profile-incomplete": `${V7_PAGE}#/account/complete-profile`,
  active: `${V7_PAGE}#/account/dashboard`,
  suspended: `${V7_PAGE}#/account/suspended`,
  owner: `${V7_PAGE}#/account/owner`,
};

export function v7AccountDestination(state: AccountState): string {
  return V7_ACCOUNT_SCREENS[state];
}

export function isLegacyAccountRoute(route: string): boolean {
  return route.startsWith("/desk/") || route === "/sign-in" || route.startsWith("/sign-in?");
}

export interface AccountEntryCapability {
  version: 1;
  enabled: boolean;
  mode: "v7-preview" | "disabled";
  screens: Record<AccountState, string> | null;
  reason: string;
}

/** Fail closed: both flags required; a mistakenly copied enable flag alone
 *  (without preview routing) must not activate account entry. */
export function accountEntryCapability(env: Record<string, string | undefined>): AccountEntryCapability {
  const preview = env.GEM_V7_PUBLIC_ROUTING === "1";
  const entry = env.GEM_ACCOUNT_ENTRY_ENABLED === "1";
  if (!preview || !entry) {
    return {
      version: 1, enabled: false, mode: "disabled", screens: null,
      reason: !preview
        ? "V7 preview routing not enabled; account entry disabled."
        : "Account entry not approved/enabled; capability disabled.",
    };
  }
  return { version: 1, enabled: true, mode: "v7-preview", screens: V7_ACCOUNT_SCREENS, reason: "V7 preview account entry enabled by explicit flags." };
}
