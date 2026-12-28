"use client";
// Front first video improvement (Leonard 2026-12-28): the Google Sites page
// is market preview only, not the full account. Keep the existing homepage
// structure and live section; make that front live stream longer and give
// more versions/styles. Every version uses the same real LivePredict feed
// (Kalshi market + Coinbase spot) — no simulated prices, traders or signals,
// and nothing new is added or removed elsewhere on the page.
import { useEffect, useState, type ReactNode } from "react";
import { LivePredict } from "@/components/live-predict";

const VERSIONS = [
  { id: "long", label: "Long flow · 90 seconds", body: "The full journey in six chapters over the real live stream: explore, identity, start investing, profile, services, portfolio." },
  { id: "window", label: "Full window · 15 minutes", body: "One complete 15-minute BTC/SOL market window, taller stage, price-to-beat and countdown in real time." },
  { id: "split", label: "Split view · BTC + SOL", body: "BTC and SOL side by side on the same real feed, so both markets move together in one longer frame." },
] as const;

const CHAPTERS = [
  { title: "1 · Explore live", body: "Real prices and the live 15-minute market first — scroll and explore before any account." },
  { title: "2 · Verified source first", body: "Identity badge below the stream: Phantom, Farcaster and Telegram handles, Base proof labelled unconfirmed." },
  { title: "3 · Start investing", body: "Create account or sign in again. The homepage is market preview; the account opens the full app." },
  { title: "4 · Build your profile", body: "Country, experience, instruments, goal, risk and your own venue — live market data beside you." },
  { title: "5 · Services explained", body: "Top menu describes the whole app first; bottom navigation carries the real services, profile below." },
  { title: "6 · Portfolio last", body: "Portfolio after you understand: your venues, journal and receipts. Money stays in your own accounts." },
] as const;

export function FrontLiveVersions({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState<(typeof VERSIONS)[number]["id"]>("long");
  const [chapter, setChapter] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || version !== "long") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setChapter((c) => (c + 1) % CHAPTERS.length), 15_000);
    return () => clearInterval(id);
  }, [playing, version]);

  const active = VERSIONS.find((v) => v.id === version) ?? VERSIONS[0];
  return (
    <div className={`gm-front-video gm-front-video-${version}`} data-front-video={version}>
      <div className="gm-front-video-tabs" role="tablist" aria-label="Front live stream versions">
        {VERSIONS.map((v) => (
          <button key={v.id} type="button" role="tab" aria-selected={version === v.id}
            className={version === v.id ? "gm-front-video-tab gm-front-video-tab-active" : "gm-front-video-tab"}
            onClick={() => setVersion(v.id)}>{v.label}</button>
        ))}
      </div>
      <p className="gm-front-video-lead">{active.body} Real feed only — source and time labelled on the stream; stale or missing data is labelled, never simulated.</p>

      {version === "long" && (
        <div className="gm-front-video-chapters" aria-label="Long flow chapters">
          <div className="gm-front-video-caption" aria-live="polite">
            <strong>{CHAPTERS[chapter].title}</strong>
            <span>{CHAPTERS[chapter].body}</span>
          </div>
          <div className="gm-front-video-progress" aria-hidden="true">
            {CHAPTERS.map((c, i) => <span key={c.title} className={i <= chapter ? "gm-front-video-seg gm-front-video-seg-on" : "gm-front-video-seg"} />)}
          </div>
          <div className="gm-front-video-controls">
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>{playing ? "Pause chapters" : "Play chapters"}</button>
            {CHAPTERS.map((c, i) => (
              <button key={c.title} type="button" aria-pressed={chapter === i} onClick={() => setChapter(i)}>{i + 1}</button>
            ))}
          </div>
        </div>
      )}

      <div className="gm-front-video-stage">
        {children}
        {version === "split" && <LivePredict variant="compact" embedded />}
      </div>
    </div>
  );
}
