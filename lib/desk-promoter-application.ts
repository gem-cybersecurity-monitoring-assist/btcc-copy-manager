// Child-code promoter application flow (viral engine core).
// Public applicants ask for a child code under root 7PSOT6. Nothing here
// promises payout: promoter terms, rebate percentage, float and public
// launch stay deferred until Leonard approves them with evidence.
export const ROOT_CODE = "7PSOT6";
export const PROMOTER_TERMS_DEFERRED =
  "Applying does not promise income, payout, rebate percentage or a child code. Promoter terms are deferred until Leonard/GEM publishes them with venue confirmation in writing. Approval only records a child code in the GEM ledger under root 7PSOT6; no money moves and no public launch is implied.";
export const PROMOTER_CHANNELS = ["Telegram", "WhatsApp", "X / Twitter", "TikTok", "YouTube", "Instagram", "Facebook", "Community / offline", "Other"] as const;
export const AUDIENCE_BANDS = ["Under 100", "100–1,000", "1,001–10,000", "10,001–100,000", "Over 100,000"] as const;

export type PromoterApplicationInput = {
  name?: unknown; handle?: unknown; country?: unknown; channel?: unknown;
  audienceSize?: unknown; contact?: unknown; website?: unknown; // honeypot
};
export type PromoterApplication = {
  id: string; name: string; handle: string; country: string; channel: string;
  audience_size: string; contact: string; status: "pending" | "approved" | "rejected";
  child_code: string | null; parent_code: string; root_code: string;
  created_at: string; reviewed_at: string | null; storage: "ledger" | "memory-fallback";
};

import { containsSecretMention, hasMarkupOrFormulaLead, honeypotFilled, isValidContact, strictClean } from "./desk-public-input.ts";

export function validatePromoterApplication(input: PromoterApplicationInput):
  | { ok: true; value: { name: string; handle: string; country: string; channel: string; audienceSize: string; contact: string } }
  | { ok: false; error: string; spam?: boolean } {
  if (honeypotFilled(input.website)) return { ok: false, error: "rejected", spam: true }; // honeypot filled
  const name = strictClean(input.name, 80);
  const rawHandle = strictClean(input.handle, 61);
  const country = strictClean(input.country, 60);
  const channel = strictClean(input.channel, 40);
  const audienceSize = strictClean(input.audienceSize, 30);
  const contact = strictClean(input.contact, 120);
  if (name === null || name.length < 2 || hasMarkupOrFormulaLead(name)) return { ok: false, error: "name_required" };
  const handle = (rawHandle ?? "").replace(/^@+/, "");
  if (rawHandle === null || !/^[A-Za-z0-9_.-]{2,60}$/.test(handle) || handle.includes("..")) return { ok: false, error: "handle_invalid" };
  if (country === null || country.length < 2 || hasMarkupOrFormulaLead(country)) return { ok: false, error: "country_required" };
  if (channel === null || !(PROMOTER_CHANNELS as readonly string[]).includes(channel)) return { ok: false, error: "channel_invalid" };
  if (audienceSize === null || !(AUDIENCE_BANDS as readonly string[]).includes(audienceSize)) return { ok: false, error: "audience_invalid" };
  if (contact === null || !isValidContact(contact)) return { ok: false, error: "contact_invalid" };
  if ([name, handle, country, contact].some(containsSecretMention)) return { ok: false, error: "secrets_not_accepted" };
  return { ok: true, value: { name, handle, country, channel, audienceSize, contact } };
}

/** Deterministic readable child code from handle; caller retries with salt on collision. */
export function childCodeFor(handle: string, salt = 0): string {
  const base = handle.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) || "PROMOTER";
  const suffix = salt === 0 ? "" : String(salt + 1);
  return `GEM-${base}${suffix}`.slice(0, 24);
}

/** Simple in-code rate limit: max N submissions per key per window. */
export function rateLimitAllow(hits: Map<string, number[]>, key: string, now: number, max = 3, windowMs = 60 * 60 * 1000): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return false; }
  recent.push(now); hits.set(key, recent); return true;
}
