// Shared hardening for public Desk form input.
// Public values are untrusted JSON: only strings are accepted (no object /
// array / number coercion), overlong values are rejected instead of silently
// truncated, and control / bidi-override / zero-width spoofing characters
// are refused. React escaping and the audit CSV formula guard stay in place
// as second layers; this stops hostile values reaching storage at all.
const UNSAFE_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B\u200C\u2060\uFEFF\u202A-\u202E\u2066-\u2069]/;

/** Strict clean: string in, bounded single-line string out, or null. */
export function strictClean(value: unknown, max: number): string | null {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") return null;
  if (UNSAFE_CHARS.test(value)) return null;
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (cleaned.length > max) return null;
  return cleaned;
}

/** Honeypot: filled with anything non-empty (any JSON type) means spam. */
export function honeypotFilled(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}

/**
 * Secret-mention check that survives separator tricks ("seed-phrase",
 * "private_key", "seed.phrase"). Token based so ordinary words containing
 * "otp" (e.g. "footpath") are not rejected.
 */
export function containsSecretMention(value: string): boolean {
  const tokens = value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const joined = tokens.join("");
  if (["seedphrase", "privatekey", "recoveryphrase", "onetimecode", "onetimepasscode"].some((p) => joined.includes(p))) return true;
  return tokens.some((t) => ["password", "passcode", "mnemonic", "otp"].includes(t));
}

/** Email / handle / phone contact, stricter than a loose regex. */
export function isValidContact(contact: string): boolean {
  if (/^[^\s@]+@[^\s@]+$/.test(contact)) {
    const [local, domain] = contact.split("@");
    if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
    if (!/^[A-Za-z0-9._%+-]+$/.test(local)) return false;
    const labels = domain.split(".");
    if (labels.length < 2) return false;
    if (labels.some((l) => !/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(l))) return false;
    return /^[A-Za-z]{2,}$/.test(labels[labels.length - 1]);
  }
  if (/^@?[A-Za-z0-9_.-]{3,60}$/.test(contact) && /[A-Za-z]/.test(contact)) return true;
  if (/^\+?[0-9 ()-]{7,20}$/.test(contact)) {
    const digits = contact.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }
  return false;
}

/**
 * Profile/message link: https only, no embedded credentials, no localhost /
 * private-IP / internal hostnames, default port only. Returns the
 * normalised URL or null. The link is stored for owner review, never fetched
 * server-side, but a hostile URL must not become a clickable trap in admin.
 */
export function safeProfileUrl(value: string): string | null {
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "443") return null;
  const host = url.hostname.toLowerCase();
  if (!host.includes(".")) return null;
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".lan")) return null;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(":")) {
    // IP literal: only public addresses, never private/reserved ranges.
    const parts = host.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127 || a >= 224) return null;
    if (a === 172 && b >= 16 && b <= 31) return null;
    if (a === 192 && b === 168) return null;
    if (a === 169 && b === 254) return null;
    if (a === 100 && b >= 64 && b <= 127) return null;
  }
  return url.toString();
}

/** Short display fields must not carry markup or spreadsheet-formula leads. */
export function hasMarkupOrFormulaLead(value: string): boolean {
  return /[<>{}]/.test(value) || /^[=+\-@|%]/.test(value);
}
