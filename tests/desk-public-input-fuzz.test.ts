import test from "node:test";
import assert from "node:assert/strict";
import { validatePromoterApplication, childCodeFor } from "../lib/desk-promoter-application.ts";
import { validateImpersonatorReport } from "../lib/desk-impersonator-report.ts";
import { containsSecretMention, isValidContact, safeProfileUrl, strictClean } from "../lib/desk-public-input.ts";
import { auditToCsv } from "../lib/desk-admin-review.ts";
import nextConfig from "../next.config.ts";

const goodApp = { name: "Ada Promoter", handle: "@ada_gem", country: "Nigeria", channel: "Telegram", audienceSize: "100–1,000", contact: "ada@example.com" };
const goodReport = { platform: "Telegram", handle: "@fake-gem", profileUrl: "https://t.me/fake", description: "DM first claiming GEM support, asked for money", contact: "a@b.com" };

// Deterministic PRNG so fuzz cases are reproducible.
function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const JUNK: unknown[] = [null, undefined, 0, 42, true, false, {}, [], ["x"], { toString: () => "Ada" }, NaN, Infinity,
  "", " ", "\u0000\u0007", "a\u202Eevil", "zero\u200Bwidth", "<script>alert(1)</script>", "=2+2", "+cmd", "@mention",
  "x".repeat(5000), "seed-phrase", "private_key", "my passcode is 123456", "https://user:pass@evil.example/x",
  "javascript:alert(1)", "http://169.254.169.254/latest", "https://127.0.0.1/admin", "..", "a..b@example.com",
  "ada@", "@@double", "🇳🇬 Nigeria", "O'Brien-Smith", "line1\nline2\ttab"];

test("fuzz: validators never throw and ok values stay bounded/clean", () => {
  const rand = rng(20261226);
  const pick = () => JUNK[Math.floor(rand() * JUNK.length)];
  for (let i = 0; i < 3000; i++) {
    const app = validatePromoterApplication({ name: pick(), handle: pick(), country: pick(), channel: pick(), audienceSize: pick(), contact: pick(), website: pick() } as any);
    if (app.ok) {
      assert.ok(app.value.name.length <= 80 && app.value.handle.length <= 60 && app.value.country.length <= 60);
      assert.match(app.value.handle, /^[A-Za-z0-9_.-]{2,60}$/);
      assert.ok(!/[\u0000-\u001F\u007F\u202A-\u202E]/.test(JSON.stringify(app.value)));
      assert.ok(!containsSecretMention(JSON.stringify(app.value)));
    }
    const rep = validateImpersonatorReport({ platform: pick(), handle: pick(), profileUrl: pick(), description: pick(), contact: pick(), website: pick() } as any);
    if (rep.ok) {
      assert.ok(rep.value.description.length <= 1000 && rep.value.handle.length <= 120);
      if (rep.value.profileUrl) {
        const u = new URL(rep.value.profileUrl);
        assert.equal(u.protocol, "https:");
        assert.equal(u.username, "");
      }
      assert.ok(!/[\u0000-\u001F\u007F\u202A-\u202E]/.test(JSON.stringify(rep.value)));
    }
  }
});

test("type confusion is rejected, not coerced", () => {
  assert.equal(validatePromoterApplication({ ...goodApp, name: { toString: () => "Ada Promoter" } } as any).ok, false);
  assert.equal(validatePromoterApplication({ ...goodApp, name: ["Ada", "Promoter"] } as any).ok, false);
  assert.equal(validatePromoterApplication({ ...goodApp, contact: 2348012345678 } as any).ok, false);
  assert.equal(validateImpersonatorReport({ ...goodReport, description: 12345678901 } as any).ok, false);
  assert.equal(strictClean({}, 10), null);
  assert.equal(strictClean("ok", 10), "ok");
});

test("overlong values rejected instead of truncated; honeypot any type is spam", () => {
  assert.equal(validatePromoterApplication({ ...goodApp, name: "A".repeat(81) }).ok, false);
  assert.equal(validateImpersonatorReport({ ...goodReport, description: "d".repeat(1001) }).ok, false);
  const spam = validatePromoterApplication({ ...goodApp, website: 1 } as any);
  assert.deepEqual(spam, { ok: false, error: "rejected", spam: true });
});

test("secret-mention separator tricks rejected; ordinary words pass", () => {
  for (const v of ["seed-phrase", "seed.phrase", "private_key", "recovery phrase", "one-time code", "my OTP is 123456", "passcode"])
    assert.equal(containsSecretMention(v), true, v);
  for (const v of ["footpath community", "Ada Promoter", "Nigeria", "hotpot night"]) assert.equal(containsSecretMention(v), false, v);
  assert.equal(validatePromoterApplication({ ...goodApp, name: "seed-phrase seller" }).ok, false);
});

test("contact validation: strict email, handle, phone bounds", () => {
  for (const ok of ["ada@example.com", "a.b+c@sub.example.co", "@ada_gem", "ada_gem", "+234 801 234 5678"]) assert.equal(isValidContact(ok), true, ok);
  for (const bad of ["a..b@example.com", ".ada@example.com", "ada@example", "ada@-example.com", "ada@example.c", "12345", "+1234567890123456", "not a contact!!"])
    assert.equal(isValidContact(bad), false, bad);
});

test("profile URL: https only, no credentials, no private/internal hosts", () => {
  assert.equal(safeProfileUrl("https://t.me/fake"), "https://t.me/fake");
  for (const bad of ["http://t.me/fake", "javascript:alert(1)", "data:text/html,x", "https://user:pass@t.me/fake",
    "https://127.0.0.1/admin", "https://10.0.0.5/x", "https://192.168.1.1/x", "https://169.254.169.254/latest",
    "https://localhost/x", "https://box.local/x", "https://t.me:8443/fake", "https://nodot/x", "not a url"])
    assert.equal(safeProfileUrl(bad), null, bad);
  assert.equal(validateImpersonatorReport({ ...goodReport, profileUrl: "http://t.me/fake" }).ok, false);
});

test("markup / formula leads rejected in short fields; CSV guard holds under fuzz", () => {
  assert.equal(validatePromoterApplication({ ...goodApp, name: "<script>alert(1)</script>" }).ok, false);
  assert.equal(validatePromoterApplication({ ...goodApp, country: "=2+2" }).ok, false);
  const rand = rng(7);
  for (let i = 0; i < 500; i++) {
    const v = String(JUNK[Math.floor(rand() * JUNK.length)] ?? "");
    const csv = auditToCsv([{ created_at: v, action: v, entity_table: v, entity_id: v, actor_label: v, detail: { v } }]);
    for (const line of csv.trim().split("\r\n").slice(1)) assert.ok(!/^"?(=|\+|-|@|\t|\r)/.test(line.replace(/^"/, "")), line);
  }
});

test("childCodeFor fuzz: always bounded GEM- code", () => {
  const rand = rng(99);
  for (let i = 0; i < 1000; i++) {
    const h = String(JUNK[Math.floor(rand() * JUNK.length)] ?? "") + i;
    assert.match(childCodeFor(h, i % 25), /^GEM-[A-Z0-9]{1,20}$/);
    assert.ok(childCodeFor(h, i % 25).length <= 24);
  }
});

test("Desk headers: CSP locked down, admin/API no-store, global guards kept", async () => {
  const rules = await nextConfig.headers!();
  const bySource = new Map(rules.map((r) => [r.source, new Map(r.headers.map((h) => [h.key, h.value]))]));
  for (const source of ["/desk", "/desk/:path*", "/api/desk/:path*"]) {
    const h = bySource.get(source);
    assert.ok(h, source);
    const csp = h!.get("Content-Security-Policy")!;
    for (const d of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-src 'none'", "connect-src 'self'"])
      assert.ok(csp.includes(d), `${source} missing ${d}`);
    assert.ok(!csp.includes("unsafe-eval") || process.env.NODE_ENV !== "production");
    assert.ok(!/https?:\/\//.test(csp), "no third-party origins in Desk CSP");
    assert.equal(h!.get("Cross-Origin-Opener-Policy"), "same-origin");
    assert.equal(h!.get("Cross-Origin-Resource-Policy"), "same-origin");
    assert.ok(h!.get("Permissions-Policy")!.includes("payment=()"));
  }
  assert.equal(bySource.get("/desk/admin")!.get("Cache-Control"), "private, no-store");
  assert.equal(bySource.get("/api/desk/:path*")!.get("Cache-Control"), "private, no-store");
  const global = bySource.get("/(.*)")!;
  assert.equal(global.get("X-Content-Type-Options"), "nosniff");
  assert.equal(global.get("X-Frame-Options"), "DENY");
});
