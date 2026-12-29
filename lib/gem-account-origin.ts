// Canonical account origin, tied to Leonard's Google agent-built market phase.
// The Google Sites page is the public market shell; it cannot host HttpOnly
// session cookies or APIs, so account pages live on ONE canonical account
// origin and always return the user to the Google build. Confirmation and
// recovery links must never land on an unrelated Vercel /copy-center page.
export const GOOGLE_BUILD_URL =
  "https://sites.google.com/view/gem-crypto-desk-copy-manager-u/full-page-embed";

export function canonicalAccountOrigin(
  env: Record<string, string | undefined>,
  requestOrigin: string,
): string {
  const configured = (env.GEM_ACCOUNT_ORIGIN ?? env.COPY_CENTER_SITE_URL ?? "")
    .trim()
    .replace(/\/+$/, "");
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" || url.hostname === "localhost" || url.hostname === "127.0.0.1") {
        return url.origin;
      }
    } catch { /* fall through to request origin */ }
  }
  return requestOrigin.replace(/\/+$/, "");
}

/** Only the Google build or a same-origin relative path may be a return target. */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== "string" || !value) return GOOGLE_BUILD_URL;
  if (value === GOOGLE_BUILD_URL) return value;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return value;
  return GOOGLE_BUILD_URL;
}

export function accountEntryUrl(origin: string, mode: "sign-up" | "sign-in"): string {
  return `${origin.replace(/\/+$/, "")}/${mode}?return_to=${encodeURIComponent(GOOGLE_BUILD_URL)}`;
}

/** Supabase confirmation links land on the canonical account origin, then resume. */
export function confirmationLandingUrl(origin: string): string {
  return `${origin.replace(/\/+$/, "")}/sign-in?verified=1&return_to=${encodeURIComponent(GOOGLE_BUILD_URL)}`;
}

export function recoveryLandingUrl(origin: string): string {
  return `${origin.replace(/\/+$/, "")}/reset-password?return_to=${encodeURIComponent(GOOGLE_BUILD_URL)}`;
}
