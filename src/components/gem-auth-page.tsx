"use client";
import { useEffect, useState } from "react";
import { MarketStrip } from "@/components/gem-market-live";
import { GOOGLE_BUILD_URL } from "../../lib/gem-account-origin.ts";
import { clearOtherAccountKeys } from "../../lib/gem-local-scope.ts";

export function GemAuthPage({ initialMode }: { initialMode: "signup" | "signin" }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(""); const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  const [verifySent, setVerifySent] = useState(false);
  const [signedIn, setSignedIn] = useState<{ state: string; nextRoute: string } | null>(null);
  // No auto-redirect: anonymous AND signed-in visitors stay on this form.
  // A signed-in visitor chooses Continue or Sign out explicitly.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("verified") === "1") setMsg("Email verified. Sign in again to continue to your profile.");
    if (params.get("verify") === "1") { setVerifySent(true); setMsg("Verify your email first, then sign in again."); }
    fetch("/api/account/status", { cache: "no-store" }).then(async (r) => {
      if (!r.ok) return; // anonymous: stay on the form
      const j = await r.json().catch(() => ({}));
      if (j.accountId) { try { clearOtherAccountKeys(window.localStorage, j.accountId); } catch {} }
      if (j.nextRoute && j.state && j.state !== "anonymous") setSignedIn({ state: j.state, nextRoute: j.nextRoute });
    }).catch(() => {});
  }, []);
  async function signOut() {
    setBusy(true);
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch {}
    setSignedIn(null); setPassword(""); setConfirm("");
    setMsg("Signed out. You can sign in or create an account below.");
    setBusy(false);
  }
  async function post(path: string, body: unknown) {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { r, j: await r.json().catch(() => ({})) };
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (mode === "signup" && password !== confirm) { setMsg("Passwords do not match."); return; }
    if (mode === "signup" && password.length < 12) { setMsg("Use at least 12 characters."); return; }
    setBusy(true);
    try {
      const { r, j } = await post(mode === "signup" ? "/api/auth/signup" : "/api/auth/login", { email, password });
      if (!r.ok) {
        if (j.code === "email_not_confirmed") { setVerifySent(true); setMsg(j.error); return; }
        setMsg(j.error || "Could not continue. Check details and try again."); return;
      }
      if (mode === "signup" && (j.needsEmailConfirmation || !j.user)) { setVerifySent(true); setMsg(j.message || "Check your email to verify, then sign in again."); return; }
      const status = await fetch("/api/account/status", { cache: "no-store" }).catch(() => null);
      const sj = status?.ok ? await status.json().catch(() => ({})) : {};
      if (sj.accountId) { try { clearOtherAccountKeys(window.localStorage, sj.accountId); } catch {} }
      // Leonard flow: sign-in redirects to the distinct client dashboard;
      // market showcase does not reappear inside the signed account.
      window.location.assign(sj.nextRoute || "/account/dashboard");
    } catch { setMsg("Network problem. Nothing was submitted twice; try again."); }
    finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true); const { j } = await post("/api/auth/resend", { email });
    setMsg(j.message || j.error || "If this address has an unconfirmed account, a new confirmation email has been requested."); setBusy(false);
  }
  return (
    <main className="gm-auth">
      <section className="gm-auth-card" aria-label={mode === "signup" ? "Create account" : "Sign in again"}>
        <a href={GOOGLE_BUILD_URL} className="gm-auth-back">← Back to GEM Crypto Desk</a>
        <p className="gm-eyebrow">Verified source first · Global</p>
        <h1>{mode === "signup" ? "Create your GEM account" : "Sign in again"}</h1>
        <p>Your money stays in your own venue account. GEM never holds it, and never asks for seed phrase, private key or OTP.</p>
        <div className="gm-auth-tabs" role="tablist" aria-label="Account">
          <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => setMode("signup")}>Create account</button>
          <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => setMode("signin")}>Sign in again</button>
        </div>
        {signedIn && (
          <div role="status">
            <p>You are already signed in — account state: {signedIn.state}.</p>
            <button className="gm-btn gm-btn-primary" type="button" onClick={() => window.location.assign(signedIn.nextRoute)}>Continue to your account</button>{" "}
            <button className="gm-btn gm-btn-ghost" type="button" disabled={busy} onClick={signOut}>Sign out</button>
          </div>
        )}
        {verifySent ? (
          <div><h2>Verify your email</h2><p role="status">{msg}</p>
            <button className="gm-btn gm-btn-ghost" type="button" disabled={busy || !email} onClick={resend}>Resend confirmation</button>{" "}
            <button className="gm-btn gm-btn-primary" type="button" onClick={() => { setVerifySent(false); setMode("signin"); }}>I verified — sign in</button></div>
        ) : (
          <form onSubmit={submit}>
            <label>Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password<input type={show ? "text" : "password"} required minLength={mode === "signup" ? 12 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button type="button" className="gm-auth-show" onClick={() => setShow(!show)}>{show ? "Hide password" : "Show password"}</button>
            {mode === "signup" && <label>Confirm password<input type={show ? "text" : "password"} required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>}
            {msg && <p role="alert">{msg}</p>}
            <button className="gm-btn gm-btn-primary gm-auth-submit" disabled={busy}>{busy ? "Working…" : mode === "signup" ? "Create account" : "Sign in"}</button>
          </form>
        )}
        <p className="gm-terms">No ID, date of birth or address is collected by GEM; your own venue does its verification. <a href="/desk/disclosure">Disclosure</a> · <a href="/desk/security">Security</a> · <a href="/forgot-password">Forgot password</a></p>
      </section>
      <aside className="gm-auth-live" aria-label="Live market strip"><h2>Live while you join</h2><MarketStrip /></aside>
    </main>
  );
}
