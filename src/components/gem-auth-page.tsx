"use client";
import { useState } from "react";
import { MarketStrip } from "@/components/gem-market-live";

export function GemAuthPage({ initialMode }: { initialMode: "signup" | "signin" }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(""); const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  const [verifySent, setVerifySent] = useState(false);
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
      if (!r.ok) { setMsg(j.error || "Could not continue. Check details and try again."); return; }
      if (mode === "signup" && (j.needsEmailConfirmation || !j.user)) { setVerifySent(true); setMsg(j.message || "Check your email to verify, then sign in again."); return; }
      const owner = await fetch("/api/auth/owner", { cache: "no-store" }).catch(() => null);
      window.location.assign(owner?.ok ? "/desk/admin" : "/desk/profile/build");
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
        <a href="/desk" className="gm-auth-back">← Explore live Desk</a>
        <p className="gm-eyebrow">Verified source first · Global</p>
        <h1>{mode === "signup" ? "Create your GEM account" : "Sign in again"}</h1>
        <p>Your money stays in your own venue account. GEM never holds it, and never asks for seed phrase, private key or OTP.</p>
        <div className="gm-auth-tabs" role="tablist" aria-label="Account">
          <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => setMode("signup")}>Create account</button>
          <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => setMode("signin")}>Sign in again</button>
        </div>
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
