
"use client";

import { useEffect, useMemo, useState } from "react";
import { seedTraders } from "../../lib/desk-scorecard.ts";
import { TraderCard } from "./gem-market-cards";
import { LEADERBOARD_SNAPSHOT } from "../../lib/gem-leaderboard-hold.ts";

type Asset = { id: string; name: string; symbol: string; priceUsd: number; change24hPct: number | null;
  volume24hUsd: number | null; marketCapUsd: number | null; updatedAt: string; sparkline7d?: number[] };
type Overview = { status: string; source: string; assets: Asset[]; asOf: string | null; note: string; provenance?: { source: string; observedAt: string | null; receivedAt: string; ageSeconds: number | null; freshness: string } };

const money = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: v < 10 ? 4 : 2 });
const compact = (v: number | null) => (v == null ? "â€”" : "$" + Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v));

function useOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const r = await fetch("/api/v1/market/overview", { cache: "no-store" });
        const d = (await r.json()) as Overview;
        if (live) { setData(d); setError(""); }
      } catch { if (live) setError("Market feed unreachable â€” prices not shown rather than invented."); }
    };
    void load();
    const id = setInterval(load, 60_000);
    return () => { live = false; clearInterval(id); };
  }, []);
  return { data, error };
}

function Change({ v }: { v: number | null }) {
  if (v == null) return <span className="gm-muted">â€”</span>;
  return <span className={v >= 0 ? "gm-up" : "gm-down"}>{v >= 0 ? "â–²" : "â–¼"} {Math.abs(v).toFixed(2)}%</span>;
}

export function Sparkline({ points, label }: { points?: number[]; label: string }) {
  const pts = (points ?? []).filter((v) => Number.isFinite(v) && v > 0);
  if (pts.length < 2) return <small className="gm-muted">7d sparkline unavailable from source</small>;
  const min = Math.min(...pts), max = Math.max(...pts), span = max - min || 1;
  const d = pts.map((v, i) => `${(i / (pts.length - 1)) * 100},${34 - ((v - min) / span) * 30}`).join(" ");
  const up = pts[pts.length - 1] >= pts[0];
  return (<svg className="gm-spark" viewBox="0 0 100 36" preserveAspectRatio="none" role="img" aria-label={`${label} 7 day price sparkline from source data`}>
    <polyline points={d} fill="none" stroke={up ? "#22e66e" : "#ff3b46"} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>);
}

export function MarketStrip() {
  const { data, error } = useOverview();
  const assets = (data?.assets ?? []).slice(0, 10);
  return (
    <section className="gm-section" aria-label="Live markets">
      <div className="gm-section-head">
        <div><p className="gm-eyebrow">Live markets</p><h2>Market prices, source labelled</h2></div>
        <a href="/desk/markets">All markets â†’</a>
      </div>
      {error ? <p role="status" className="gm-empty">{error}</p>
        : assets.length === 0 ? <p role="status" className="gm-empty">Loading verified market observationsâ€¦</p>
        : (
          <div className="gm-market-strip">
            {assets.map((a) => (
              <a key={a.id} className="gm-market-card" href={`/desk/markets/${a.symbol.toLowerCase()}`}>
                <span className="gm-market-sym">{a.symbol}</span>
                <strong>{money(a.priceUsd)}</strong>
                <Change v={a.change24hPct} />
                <Sparkline points={a.sparkline7d} label={a.symbol} /><small>{a.name} Â· 24h Â· updated {new Date(a.updatedAt).toLocaleString()}</small>
              </a>
            ))}
          </div>
        )}
      <p className="gm-source">Source: {data?.source ?? "CoinGecko"} public market data{data?.provenance ? ` · observed ${data.provenance.observedAt ? new Date(data.provenance.observedAt).toLocaleString() : "unknown"} · received ${new Date(data.provenance.receivedAt).toLocaleString()} · ${data.provenance.freshness}${data.provenance.ageSeconds != null ? ` (${data.provenance.ageSeconds}s old)` : ""}` : ""}. Reference prices, not venue fill prices.</p>
    </section>
  );
}

const WATCH_KEY = "gem-desk-watchlist";
export function readWatchlist(): string[] {
  try { const v = JSON.parse(localStorage.getItem(WATCH_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; }
  catch { return []; }
}

export function MarketsExplorer() {
  const { data, error } = useOverview();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("All");
  const [watch, setWatch] = useState<string[]>([]);
  useEffect(() => {
    setQ(new URLSearchParams(window.location.search).get("q") ?? "");
    setWatch(readWatchlist());
  }, []);
  const toggle = (symbol: string) => {
    const next = watch.includes(symbol) ? watch.filter((s) => s !== symbol) : [...watch, symbol];
    setWatch(next);
    try { localStorage.setItem(WATCH_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const assets = useMemo(() => {
    let list = data?.assets ?? [];
    if (tab === "Gainers") list = [...list].filter((a) => (a.change24hPct ?? 0) > 0).sort((x, y) => (y.change24hPct ?? 0) - (x.change24hPct ?? 0));
    if (tab === "Watchlist") list = list.filter((a) => watch.includes(a.symbol));
    const needle = q.trim().toLowerCase();
    if (needle) list = list.filter((a) => a.symbol.toLowerCase().includes(needle) || a.name.toLowerCase().includes(needle));
    return list;
  }, [data, q, tab, watch]);
  return (
    <section className="gm-section" aria-label="Markets table">
      <div className="gm-tabs" role="tablist" aria-label="Market categories">
        {["All", "Gainers", "Watchlist"].map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t}
            className={tab === t ? "gm-tab gm-tab-active" : "gm-tab"} onClick={() => setTab(t)}>{t}</button>
        ))}
        <a className="gm-tab" href="/desk/live">Prediction 15m Â· Live</a>
        <a className="gm-tab" href="/desk/copy-traders">Copy venues</a>
      </div>
      <label className="gm-filter">Search assets
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="BTC, Ethereum, SOLâ€¦" />
      </label>
      {error ? <p role="status" className="gm-empty">{error}</p>
        : !data ? <p role="status" className="gm-empty">Loading verified market observationsâ€¦</p>
        : assets.length === 0 ? <p role="status" className="gm-empty">No assets match. {tab === "Watchlist" ? "Star an asset to add it here â€” watchlist stays on this device." : ""}</p>
        : (
          <div className="gm-table-wrap" tabIndex={0} role="region" aria-label="Market table, scrollable">
            <table className="gm-table">
              <thead><tr><th scope="col">Asset</th><th scope="col">Price</th><th scope="col">24h</th><th scope="col">Volume 24h</th><th scope="col">Market cap</th><th scope="col">7d sparkline</th><th scope="col">Watch</th><th scope="col">Action</th></tr></thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.symbol}</strong> <span className="gm-muted">{a.name}</span></td>
                    <td className="gm-num">{money(a.priceUsd)}</td>
                    <td><Change v={a.change24hPct} /></td>
                    <td className="gm-num">{compact(a.volume24hUsd)}</td>
                    <td className="gm-num">{compact(a.marketCapUsd)}</td><td style={{minWidth:120}}><Sparkline points={a.sparkline7d} label={a.symbol} /><small className="gm-muted">{new Date(a.updatedAt).toLocaleString()}</small></td>
                    <td><button type="button" className="gm-star" aria-pressed={watch.includes(a.symbol)}
                      aria-label={`${watch.includes(a.symbol) ? "Remove" : "Add"} ${a.symbol} ${watch.includes(a.symbol) ? "from" : "to"} watchlist`}
                      onClick={() => toggle(a.symbol)}>{watch.includes(a.symbol) ? "â˜…" : "â˜†"}</button></td>
                    <td><a href={`/desk/markets/${a.symbol.toLowerCase()}`}>Asset detail</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <p className="gm-source">Source: {data?.source ?? "CoinGecko"}{data?.asOf ? ` Â· as of ${new Date(data.asOf).toLocaleString()}` : ""}. Delayed/reference data â€” confirm price, fees and eligibility in your venue before any trade.</p>
    </section>
  );
}

export function WatchlistView() {
  const { data, error } = useOverview();
  const [watch, setWatch] = useState<string[] | null>(null);
  useEffect(() => { setWatch(readWatchlist()); }, []);
  if (watch === null) return <p role="status" className="gm-empty">Loading your watchlist from this deviceâ€¦</p>;
  if (watch.length === 0) return (
    <div className="gm-empty"><p>Your watchlist is empty. It is stored only on this device â€” no account, no tracking.</p>
    <a className="gm-btn gm-btn-primary" href="/desk/markets">Browse markets</a></div>
  );
  const assets = (data?.assets ?? []).filter((a) => watch.includes(a.symbol));
  return (
    <section className="gm-section" aria-label="Watchlist">
      {error ? <p role="status" className="gm-empty">{error}</p> : null}
      <div className="gm-market-strip">
        {watch.map((symbol) => {
          const a = assets.find((x) => x.symbol === symbol);
          return (
            <a key={symbol} className="gm-market-card" href={`/desk/markets/${symbol.toLowerCase()}`}>
              <span className="gm-market-sym">{symbol}</span>
              <strong>{a ? money(a.priceUsd) : "â€”"}</strong>
              {a ? <Change v={a.change24hPct} /> : <small>Price unavailable</small>}
            </a>
          );
        })}
      </div>
      <p className="gm-source">Source: {data?.source ?? "CoinGecko"}{data?.asOf ? ` Â· as of ${new Date(data.asOf).toLocaleString()}` : ""}. Stored only in this browser (localStorage key gem-desk-watchlist) and survives reload on this device. Manage stars on the Markets page.</p>
    </section>
  );
}

export function TraderExplorer() {
  const [venue, setVenue] = useState("All venues");
  const venues = ["All venues", ...Array.from(new Set(seedTraders.map((t) => t.venue)))];
  const list = seedTraders.filter((t) => venue === "All venues" || t.venue === venue);
  return (
    <section className="gm-section" aria-label="Copy traders">
      <label className="gm-filter">Venue
        <select value={venue} onChange={(e) => setVenue(e.target.value)}>
          {venues.map((v) => <option key={v}>{v}</option>)}
        </select>
      </label>
      <p className="gm-note">Ranked by Guardian evidence, not headline return. Every recorded trader is currently WATCH â€” copy stays locked until drawdown, leverage, follower PnL, profit-share and history are all known and inside gates.</p>
      <div className="gm-trader-grid">{list.map((t) => <TraderCard key={t.venue + t.name} trader={t} />)}</div>
    </section>
  );
}

const ASSET_NAMES: Record<string,string> = { btc:"Bitcoin", eth:"Ethereum", sol:"Solana", xrp:"XRP", doge:"Dogecoin", ada:"Cardano", link:"Chainlink", avax:"Avalanche", ltc:"Litecoin", dot:"Polkadot" };
export function AssetDetail({ symbol }: { symbol: string }) {
  const { data, error } = useOverview();
  const sym = symbol.toUpperCase();
  const asset = data?.assets.find((a) => a.symbol === sym);
  const others = (data?.assets ?? []).filter((a) => a.symbol !== sym);
  if (!ASSET_NAMES[symbol.toLowerCase()]) return <p role="status" className="gm-empty">Asset not in GEM verified market scope yet. No price is invented for unknown assets. <a href="/desk/markets">Back to markets</a></p>;
  if (error && !data) return <p role="status" className="gm-empty">{error} Other GEM pages remain available; retry markets shortly.</p>;
  if (!data) return <p role="status" className="gm-empty">Loading verified {sym} observationâ€¦</p>;
  return (
    <section className="gm-section" aria-label={`${sym} asset detail`}>
      {data.status === "partial" ? <p role="status" className="gm-state gm-state-partial"><strong>Partial feed.</strong> One or more assets are missing from the source response. Available assets below stay live-labelled; missing prices are blank, never invented.</p> : null}
      <div className="gm-asset-head">
        <article className="gm-state">
          <p className="gm-eyebrow">{ASSET_NAMES[symbol.toLowerCase()]} Â· {sym}/USD reference</p>
          {asset ? <>
            <p className="gm-big-price">{money(asset.priceUsd)}</p>
            <Change v={asset.change24hPct} /> <span className="gm-muted">24h</span>
            <Sparkline points={asset.sparkline7d} label={sym} />
            <dl className="gm-stat-grid">
              <div><dt>Volume 24h</dt><dd>{compact(asset.volume24hUsd)}</dd></div>
              <div><dt>Market cap</dt><dd>{compact(asset.marketCapUsd)}</dd></div>
              <div><dt>Source updated</dt><dd>{new Date(asset.updatedAt).toLocaleString()}</dd></div>
            </dl>
          </> : <><p className="gm-big-price">â€”</p><p className="gm-note">{sym} is missing from this source response (feed failure for this asset). Price stays blank rather than invented.</p></>}
          <p className="gm-source">Source: {data.source}{data.asOf ? ` Â· response as of ${new Date(data.asOf).toLocaleString()}` : ""}. {data.note} Confirm venue price, fees, slippage and eligibility before any trade.</p>
          <p><a className="gm-btn gm-btn-primary" href="/desk/live">Watch live preview</a> <a className="gm-btn gm-btn-ghost" href="/desk/copy-traders">Review copy traders</a></p>
        </article>
        <article className="gm-state">
          <h2>BTC/SOL parity check</h2>
          <p className="gm-note">BTC and SOL use the same source, timestamp and sparkline path. If one feed fails, the other remains shown and the missing one is labelled unavailable.</p>
          <ul>{["BTC","SOL","ETH"].map((s)=>{const a=data.assets.find(x=>x.symbol===s);return <li key={s}><a href={`/desk/markets/${s.toLowerCase()}`}>{s}</a>: {a?`${money(a.priceUsd)} Â· updated ${new Date(a.updatedAt).toLocaleString()}`:"unavailable in this response"}</li>;})}</ul>
          <h3>Related markets</h3>
          <p>{others.length?others.map(a=><span key={a.id}><a href={`/desk/markets/${a.symbol.toLowerCase()}`}>{a.symbol}</a>{" Â· "}</span>):"No related asset in this response."}</p>
        </article>
      </div>
    </section>
  );
}

type SessionState = { configured?: boolean; authenticated?: boolean; user?: unknown };
export function PortfolioState() {
  const [state,setState]=useState<"loading"|"disconnected"|"empty"|"stale"|"partial">("loading");
  const [detail,setDetail]=useState("");
  useEffect(()=>{let live=true;(async()=>{
    try{
      const r=await fetch("/api/auth/session",{cache:"no-store"});
      const d=(await r.json()) as SessionState;
      if(!live)return;
      if(!d.configured){setState("partial");setDetail("Cloud sign-in is not configured on this preview deployment, so authorized read-only portfolio evidence cannot load here. No balance is invented.");}
      else if(!d.authenticated){setState("disconnected");setDetail("No signed-in session. Connect your own venue/wallet read-only after sign-in; GEM holds no custody and read-only never trades.");}
      else {setState("empty");setDetail("Signed in, but no authorized read-only venue/wallet evidence is linked in this preview yet. Empty means no linked evidence, not zero money.");}
    }catch{if(live){setState("stale");setDetail("Session evidence could not be refreshed. Treat any older portfolio view as stale and re-check in your own venue account.");}}
  })();return()=>{live=false};},[]);
  const title={loading:"Checking authorized evidenceâ€¦",disconnected:"Disconnected",empty:"Connected session, no linked evidence",stale:"Stale â€” refresh failed",partial:"Partial â€” sign-in not configured here"}[state];
  return <div className={`gm-state gm-state-${state}`} role="status" aria-label="Portfolio connection state">
    <strong>{title}</strong><p>{detail||"Checking session without showing invented balances."}</p>
    <p><a className="gm-btn gm-btn-primary" href="/sign-in">Sign in</a> <a className="gm-btn gm-btn-ghost" href="/desk/watchlist">Watchlist</a> <a className="gm-btn gm-btn-ghost" href="/desk/proof">Proof</a></p>
    <p className="gm-source">States covered: disconnected, empty, stale, partial. Balances appear only from authorized read-only evidence with source and checked time.</p>
  </div>;
}

export const LIVE_PAIRS = ["BTC", "ETH", "SOL", "XRP", "DOGE", "ADA", "LINK", "AVAX", "LTC", "DOT"] as const;

export function UnifiedLive() {
  const { data, error } = useOverview();
  const assets = data?.assets ?? [];
  const [selected, setSelected] = useState<string>("BTC");
  const [rotating, setRotating] = useState(true);
  useEffect(() => {
    if (!rotating) return;
    const id = setInterval(() => {
      setSelected((cur) => LIVE_PAIRS[(LIVE_PAIRS.indexOf(cur as typeof LIVE_PAIRS[number]) + 1) % LIVE_PAIRS.length]);
    }, 8000);
    return () => clearInterval(id);
  }, [rotating]);
  const asset = assets.find((a) => a.symbol === selected);
  const stale = asset ? Date.now() - Date.parse(asset.updatedAt) > 180_000 : false;
  return (
    <section className="gm-section" aria-label="Unified live multi-pair flow">
      <div className="gm-tabs" role="tablist" aria-label="Live pairs">
        {LIVE_PAIRS.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={selected === s}
            className={`gm-tab${selected === s ? " gm-tab-active" : ""}`}
            onClick={() => { setSelected(s); setRotating(false); }}>{s}/USD</button>
        ))}
        <button type="button" className="gm-tab" aria-pressed={rotating} onClick={() => setRotating((r) => !r)}>
          {rotating ? "Pause rotation" : "Resume rotation"}
        </button>
      </div>
      {error && !data ? <p role="status" className="gm-empty">{error}</p>
        : !data ? <p role="status" className="gm-empty">Loading verified multi-pair observationsâ€¦</p>
        : (
          <>
            {data.status === "partial" || assets.length < LIVE_PAIRS.length ? (
              <p role="status" className="gm-state gm-state-partial"><strong>Partial feed.</strong> {assets.length}/{LIVE_PAIRS.length} pairs in this source response. Missing pairs stay blank, never invented.</p>
            ) : null}
            <div className="gm-live-hero">
              <article className="gm-state">
                <p className="gm-eyebrow">{asset ? `${asset.name} Â· ` : ""}{selected}/USD reference</p>
                {asset ? <>
                  <p className="gm-big-price">{money(asset.priceUsd)}</p>
                  <Change v={asset.change24hPct} /> <span className="gm-muted">24h</span>
                  <div className="gm-live-chart"><Sparkline points={asset.sparkline7d} label={selected} /></div>
                  <dl className="gm-stat-grid">
                    <div><dt>Volume 24h</dt><dd>{compact(asset.volume24hUsd)}</dd></div>
                    <div><dt>Market cap</dt><dd>{compact(asset.marketCapUsd)}</dd></div>
                    <div><dt>Freshness</dt><dd>{stale ? "Stale â€” " : "Fresh â€” "}{new Date(asset.updatedAt).toLocaleString()}</dd></div>
                  </dl>
                </> : <><p className="gm-big-price">â€”</p><p className="gm-note">{selected} is missing from this source response. Price stays blank rather than invented.</p></>}
                <p className="gm-source">Venue provenance: {data.source} public reference data, not a venue fill price. Recency: {asset ? `${selected} updated ${new Date(asset.updatedAt).toLocaleString()}${stale ? " (Stale)" : " (Fresh)"}` : `${selected} disconnected/missing in this response`}. Recovery: feed retries every 60s; missing pairs stay blank, never invented. {data.note}</p>
                <p><a className="gm-btn gm-btn-ghost" href={`/desk/markets/${selected.toLowerCase()}`}>Open {selected} detail</a></p>
              </article>
              <div className="gm-live-grid" aria-label="All live pairs">
                {LIVE_PAIRS.map((s) => {
                  const a = assets.find((x) => x.symbol === s);
                  return (
                    <button key={s} type="button" className={`gm-market-card gm-live-card${selected === s ? " gm-live-card-active" : ""}`}
                      onClick={() => { setSelected(s); setRotating(false); }} aria-pressed={selected === s}>
                      <span className="gm-market-sym">{s}/USD</span>
                      <strong>{a ? money(a.priceUsd) : "â€”"}</strong>
                      {a ? <Change v={a.change24hPct} /> : <small>unavailable in this response</small>}
                      {a ? <Sparkline points={a.sparkline7d} label={s} /> : null}
                      <small>{a ? `${data.source} reference · updated ${new Date(a.updatedAt).toLocaleTimeString()}${Date.now() - Date.parse(a.updatedAt) > 180000 ? " · Stale" : " · Fresh"}` : "Disconnected from source response · blank, not invented · retries every 60s"}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      <div className="gm-section-head gm-live-traders-head">
        <div><p className="gm-eyebrow">Investors Square</p><h2>Leaderboard</h2><p className="gm-note">Recorded trader checks (dates on each card) — not live, copy locked. {LEADERBOARD_SNAPSHOT.notice}</p></div>
        <a href="/desk/copy-traders">All copy traders â†’</a>
      </div>
      <div className="gm-trader-grid">
        {seedTraders.map((t) => <TraderCard key={t.venue + t.name} trader={t} />)}
      </div>
    </section>
  );
}

