// Account-scoped localStorage. Device data belonging to an account is keyed
// by account id; switching accounts clears the previous account's keys so one
// client never sees another client's profile/watchlist/journal on a device.
export const ACCOUNT_LOCAL_PREFIXES = [
  "gem-profile-build",
  "gem-desk-watchlist",
  "gem-desk-paper-journal-v1",
  "gem-copy-center-workspace-v1",
  "gem-copy-center-unified-journal-v1",
  "gem-copy-center-sync-v1",
  "gem-trader-drafts",
] as const;

export function scopedKey(base: string, accountId: string | null | undefined): string {
  return accountId ? `${base}:${accountId}` : `${base}:anonymous`;
}

/** Remove every account-scoped key not belonging to `keepAccountId` (null = clear all). */
export function clearOtherAccountKeys(
  storage: Pick<Storage, "length" | "key" | "removeItem">,
  keepAccountId: string | null,
): string[] {
  const removed: string[] = [];
  const keepSuffix = keepAccountId ? `:${keepAccountId}` : null;
  for (let i = storage.length - 1; i >= 0; i--) {
    const key = storage.key(i);
    if (!key) continue;
    const scoped = ACCOUNT_LOCAL_PREFIXES.some((p) => key === p || key.startsWith(p + ":"));
    if (!scoped) continue;
    if (keepSuffix && key.endsWith(keepSuffix)) continue;
    storage.removeItem(key);
    removed.push(key);
  }
  return removed;
}
