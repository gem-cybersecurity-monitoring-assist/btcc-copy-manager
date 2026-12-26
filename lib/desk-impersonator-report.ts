// Support/security impersonator report queue.
// Public reports go to owner review only; nothing is published automatically,
// no contact detail is shown publicly, secrets are rejected outright.
export const REPORT_PLATFORMS = ["Telegram", "WhatsApp", "X / Twitter", "TikTok", "YouTube", "Instagram", "Facebook", "Email", "Website", "Other"] as const;
export const REPORT_STATUSES = ["new", "reviewing", "resolved", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];
export type ImpersonatorReportInput = {
  platform?: unknown; handle?: unknown; profileUrl?: unknown;
  description?: unknown; contact?: unknown; website?: unknown; // honeypot
};
export type ImpersonatorReport = {
  id: string; platform: string; handle: string; profile_url: string;
  description: string; contact: string; status: ReportStatus;
  created_at: string; reviewed_at: string | null; storage: "ledger" | "memory-fallback";
};
const clean = (v: unknown, max: number) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
const SECRET_RE = /(seed phrase|private key|password|otp|mnemonic)/i;
export function validateImpersonatorReport(input: ImpersonatorReportInput):
  | { ok: true; value: { platform: string; handle: string; profileUrl: string; description: string; contact: string } }
  | { ok: false; error: string; spam?: boolean } {
  if (clean(input.website, 200)) return { ok: false, error: "rejected", spam: true };
  const platform = clean(input.platform, 40);
  const handle = clean(input.handle, 120);
  const profileUrl = clean(input.profileUrl, 300);
  const description = clean(input.description, 1000);
  const contact = clean(input.contact, 120);
  if (!(REPORT_PLATFORMS as readonly string[]).includes(platform)) return { ok: false, error: "platform_invalid" };
  if (handle.length < 2) return { ok: false, error: "handle_required" };
  if (profileUrl && !/^https?:\/\/[^\s]+\.[^\s]+$/.test(profileUrl)) return { ok: false, error: "profile_url_invalid" };
  if (description.length < 10) return { ok: false, error: "description_too_short" };
  if (contact && !(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) || /^@?[A-Za-z0-9_.-]{3,60}$/.test(contact) || /^\+?[0-9 ()-]{7,20}$/.test(contact))) return { ok: false, error: "contact_invalid" };
  if ([handle, description, contact].some((v) => SECRET_RE.test(v))) return { ok: false, error: "secrets_not_accepted" };
  return { ok: true, value: { platform, handle, profileUrl, description, contact } };
}
export const REPORT_RECEIVED_MESSAGE =
  "Report received for owner review. Do not reply, click, deposit or send money to the impersonator. GEM reviews by email/text only — no support calls, and admins never DM first or ask seed phrase, private key, password or OTP.";
