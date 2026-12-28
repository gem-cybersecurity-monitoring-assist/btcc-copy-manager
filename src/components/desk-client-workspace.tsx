"use client";

import { useEffect, useState } from "react";
import { scoreTrader, seedTraders } from "../../lib/desk-scorecard.ts";
import { traderSlug } from "../../lib/desk-trader-detail.ts";
import type { TraderCandidate } from "@/lib/trader-discovery";
import type { Snapshot } from "../../lib/workspace.ts";

const watchlistKey = "gem-desk-trader-watchlist-v1";
const profiles = seedTraders.map((profile) => ({
  ...profile,
  slug: traderSlug(profile),
  risk: scoreTrader(profile),
}));
const venues = [...new Set([...profiles.map((profile) => profile.venue), "Gate"])];
type DiscoveryState = { status: "loading" | "unavailable" } |
  { status: "ready"; candidates: TraderCandidate[]; retrievedAt: string };
const candidateKey = (candidate: TraderCandidate) => `discovery:${candidate.venue}:${candidate.id}`;
const percent = (value: number | null) =>
  value !== null && Number.isFinite(value) ? `${value.toFixed(2)}%` : "Unavailable";
const ranked = profiles.filter((profile) => profile.risk.verdict === "PASS")
  .sort((a, b) => (a.drawdownPct ?? Infinity) - (b.drawdownPct ?? Infinity) ||
    (b.historyDays ?? 0) - (a.historyDays ?? 0) || a.slug.localeCompare(b.slug));
const ranks = new Map(ranked.map((profile, index) => [profile.slug, index + 1]));

export function DeskTraderLeaderboard() {
  const [venue, setVenue] = useState("");
  const [view, setView] = useState<"discovery" | "reviewed" | "ranked" | "saved">("discovery");
  const [saved, setSaved] = useState<string[]>([]);
  const [discovery, setDiscovery] = useState<DiscoveryState>({ status: "loading" });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function readDiscovery() {
      try {
        const response = await fetch("/api/v1/traders/discovery", {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
        });
        const data = await response.json();
        if (!response.ok || data.status !== "aggregator_data_available" ||
          !Array.isArray(data.candidates) || !Number.isFinite(Date.parse(data.retrievedAt))) {
          throw new Error("Discovery unavailable");
        }
        setDiscovery({ status: "ready", candidates: data.candidates, retrievedAt: data.retrievedAt });
      } catch {
        if (!controller.signal.aborted) setDiscovery({ status: "unavailable" });
      }
    }
    void readDiscovery();
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(watchlistKey) ?? "[]");
      if (Array.isArray(value)) setSaved([...new Set(value.filter((key): key is string =>
        typeof key === "string" && key.length <= 125 && (key.startsWith("discovery:") || profiles.some((p) => p.slug === key))))]);
    } catch { /* Keep the current tab usable when storage is unavailable. */ }
  }, []);

  function toggle(slug: string) {
    const next = saved.includes(slug) ? saved.filter((item) => item !== slug) : [...saved, slug];
    setSaved(next);
    try { localStorage.setItem(watchlistKey, JSON.stringify(next)); } catch { /* Keep the change in memory. */ }
  }

  const shown = [...ranked, ...profiles.filter((profile) => !ranks.has(profile.slug))]
    .filter((profile) => !venue || profile.venue === venue)
    .filter((profile) => view === "reviewed" || (view === "ranked" ? ranks.has(profile.slug) : saved.includes(profile.slug)));
  const candidates = discovery.status === "ready" ? discovery.candidates.filter((candidate) => !venue || candidate.venue === venue) : [];
  const highlighted = venue ? candidates : ["Bitget", "Gate"].flatMap((name) =>
    candidates.filter((candidate) => candidate.venue === name).slice(0, 2));
  const discoveryRows = view === "saved" ? candidates.filter((candidate) => saved.includes(candidateKey(candidate))) : highlighted;

  return (
    <section className="panel desk-trader-board" id="trader-leaderboard" aria-labelledby="trader-board-title">
      <div className="market-section-title">
        <h2 id="trader-board-title">Trader leaderboard</h2>
        <a className="market-text-link" href="#scorecard-table">Compare risk <span aria-hidden="true">→</span></a>
      </div>
      <div className="market-filter market-trader-tabs" role="group" aria-label="Trader list">
        <button type="button" aria-pressed={view === "discovery"} onClick={() => setView("discovery")}>Discover</button>
        <button type="button" aria-pressed={view === "reviewed"} onClick={() => setView("reviewed")}>GEM profiles</button>
        <button type="button" aria-pressed={view === "ranked"} onClick={() => setView("ranked")}>Guardian ranked</button>
        <button type="button" aria-pressed={view === "saved"} onClick={() => setView("saved")}>Watchlist ({saved.length})</button>
      </div>
      <label className="market-venue">Venue
        <select value={venue} onChange={(event) => setVenue(event.target.value)}>
          <option value="">All venues</option>
          {venues.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      {(view === "discovery" || view === "saved") && (
        <>
          <p className="market-muted">Kopyon · 30-day results for Bitget and Gate. Review required before copying.</p>
          {discovery.status === "loading" && <p role="status">Loading trader rankings…</p>}
          {discovery.status === "unavailable" && (
            <div className="market-filter">
              <p role="status">Venue rankings are unavailable.</p>
              <button type="button" onClick={() => { setDiscovery({ status: "loading" }); setReload((count) => count + 1); }}>Retry</button>
            </div>
          )}
          {discovery.status === "ready" && (
            <>
              <p className="market-muted">Retrieved {captureDate.format(new Date(discovery.retrievedAt))} UTC</p>
              {discoveryRows.length > 0 ? (
                <ul className="market-trader-list">
                  {discoveryRows.map((candidate) => (
                    <li key={candidateKey(candidate)}>
                      <div className="market-trader-title">
                        <div><small>{candidate.venue}</small><h3>{candidate.name}</h3></div>
                        <span className="market-risk" data-risk={candidate.verdict === "HIGH_RISK" ? "REJECT" : "WATCH"}>
                          {candidate.verdict === "HIGH_RISK" ? "Risk flagged" : candidate.verdict === "INSUFFICIENT" ? "Limited data" : "Review"}
                        </span>
                      </div>
                      <dl className="market-trader-metrics">
                        <div><dt>30-day ROI</dt><dd>{percent(candidate.roi30dPct)}</dd></div>
                        <div><dt>Drawdown</dt><dd>{percent(candidate.maxDrawdownPct)}</dd></div>
                        <div><dt>Win rate</dt><dd>{percent(candidate.winRatePct)}</dd></div>
                      </dl>
                      <button type="button" aria-pressed={saved.includes(candidateKey(candidate))} aria-label={`Watch ${candidate.name} on ${candidate.venue}`} onClick={() => toggle(candidateKey(candidate))}>
                        {saved.includes(candidateKey(candidate)) ? "Watching" : "Watch trader"}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : view === "discovery" && <p role="status">No discovery results for this venue.</p>}
            </>
          )}
        </>
      )}
      {view !== "discovery" && (
        <>
          {view === "ranked" && <p className="market-muted">Ranked by lowest drawdown after passing the Guardian scorecard. Longer history breaks ties.</p>}
          {view === "ranked" && !ranked.length && <p className="market-board-note">No traders meet the ranking criteria yet.</p>}
          {shown.length ? (
            <ul className="market-trader-list">
              {shown.map((profile) => (
                <li key={profile.slug}>
                  <div className="market-trader-title">
                    <div>
                      <small>{profile.venue}{ranks.has(profile.slug) ? ` · Rank ${ranks.get(profile.slug)}` : ""}</small>
                      <h3><a href={`/desk/traders/${profile.slug}`}>{profile.name}</a></h3>
                    </div>
                    <span className="market-risk" data-risk={profile.risk.verdict}>
                      {profile.risk.verdict === "PASS" ? "Ranked" : profile.risk.verdict === "WATCH" ? "Watch" : "Risk flagged"}
                    </span>
                  </div>
                  <dl className="market-trader-metrics">
                    <div><dt>Drawdown</dt><dd>{profile.drawdownPct == null ? "Unavailable" : `${profile.drawdownPct}%`}</dd></div>
                    <div><dt>Max leverage</dt><dd>{profile.leverageMax == null ? "Unavailable" : `${profile.leverageMax}×`}</dd></div>
                    <div><dt>History</dt><dd>{profile.historyDays == null ? "Unavailable" : `${profile.historyDays} days`}</dd></div>
                  </dl>
                  <p className="market-muted">{profile.checkedAt}</p>
                  <button type="button" aria-pressed={saved.includes(profile.slug)} aria-label={`Watch ${profile.name}`} onClick={() => toggle(profile.slug)}>
                    {saved.includes(profile.slug) ? "Watching" : "Watch trader"}
                  </button>
                </li>
              ))}
            </ul>
          ) : (view !== "ranked" || ranked.length > 0) && (view !== "saved" || discoveryRows.length === 0) && <p role="status">{view === "saved" ? "No saved traders match this filter." : "No traders match this filter."}</p>}
        </>
      )}
    </section>
  );
}

type PortfolioState =
  | { status: "idle" | "loading" | "signin" | "unavailable" }
  | { status: "loaded"; snapshots: Snapshot[] };

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const captureDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export function DeskClientPortfolio() {
  const [state, setState] = useState<PortfolioState>({ status: "idle" });

  async function loadPortfolio() {
    setState({ status: "loading" });
    try {
      const response = await fetch("/api/workspace", {
        cache: "no-store",
        credentials: "same-origin",
        signal: AbortSignal.timeout(12_000),
      });
      if (response.status === 401 || response.status === 403) {
        setState({ status: "signin" });
        return;
      }
      if (!response.ok) throw new Error("Workspace unavailable");
      const data: { ok?: boolean; workspace?: { portfolioSnapshots: Snapshot[] } | null } = await response.json();
      if (data.ok !== true) throw new Error("Workspace unavailable");
      const latest = new Map<string, Snapshot>();
      for (const snapshot of data.workspace?.portfolioSnapshots ?? []) {
        const captured = Date.parse(snapshot.capturedAt);
        if (!Number.isFinite(captured)) continue;
        const key = snapshot.venue.trim().toLowerCase();
        const current = latest.get(key);
        if (!current || captured > Date.parse(current.capturedAt)) latest.set(key, snapshot);
      }
      setState({ status: "loaded", snapshots: Array.from(latest.values()).sort((a, b) => Date.parse(b.capturedAt) - Date.parse(a.capturedAt)) });
    } catch {
      setState({ status: "unavailable" });
    }
  }

  return (
    <section className="panel desk-client-portfolio" id="client-portfolio" aria-labelledby="client-portfolio-title">
      <div className="market-section-title">
        <h2 id="client-portfolio-title">Your portfolio</h2>
        <a className="market-text-link" href="/copy-center?view=portfolio">View positions <span aria-hidden="true">→</span></a>
      </div>
      <p className="market-muted">Review your saved balance and P&L by venue.</p>
      <div className="market-filter">
        <button type="button" onClick={loadPortfolio} disabled={state.status === "loading"}>
          {state.status === "loading" ? "Loading…" : state.status === "idle" ? "Load my portfolio" : "Refresh snapshots"}
        </button>
        <a href="/copy-center?view=providers">Accounts</a>
        <a href="/copy-center/unified">Trading plan</a>
      </div>
      {state.status === "signin" && <p role="status"><a href="/sign-in">Sign in</a> to read your private workspace.</p>}
      {state.status === "unavailable" && <p role="status">Saved snapshots are unavailable. You can retry or open Copy Center.</p>}
      {state.status === "loaded" && (state.snapshots.length ? (
        <ul className="market-trader-list market-portfolio-list">
          {state.snapshots.map((snapshot) => (
            <li key={snapshot.venue.toLowerCase()}>
              <h3>{snapshot.venue}</h3>
              <p className="market-muted"><time dateTime={new Date(snapshot.capturedAt).toISOString()}>{captureDate.format(new Date(snapshot.capturedAt))} UTC</time> · {snapshot.source}</p>
              <dl className="market-trader-metrics">
                <div><dt>Recorded equity</dt><dd>{number.format(snapshot.equity)}</dd></div>
                <div><dt>Available</dt><dd>{number.format(snapshot.available)}</dd></div>
                <div><dt>Unrealized P&amp;L</dt><dd>{number.format(snapshot.unrealizedPnl)}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      ) : <p role="status">Your workspace has no saved snapshots yet.</p>)}
    </section>
  );
}
