"use client";
// Reusable true live review (Leonard 2026-12-27): one shared data store for
// every embed on a page — a single Coinbase websocket and one market poll no
// matter how many compact variants are mounted. Full variant = standalone
// /desk/live (no site chrome, no decorative pills). Compact variant = Desk
// showcase embed. Every element is real/functional; Up/Down select a preview
// side only (no placement). No GIF, no interpolation, honest feed label.
import { useEffect, useRef, useState } from "react";

type Asset = "BTC" | "SOL";
type Mkt = { ticker: string; target: number; up: number | null; down: number | null; yesAsk: number; noAsk: number; close: string; price: number | null };
type Tick = { t: number; p: number };
const money = (v: number) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---- shared store (singleton per page) ----
type Store = {
  mkts: Record<Asset, Mkt | null>; prices: Record<Asset, number>;
  sources: Record<Asset, string>; updated: Record<Asset, number>; error: string; version: number;
  ticks: Record<Asset, Tick[]>;
};
const store: Store = {
  mkts: { BTC: null, SOL: null }, prices: { BTC: 0, SOL: 0 },
  sources: { BTC: "", SOL: "" }, updated: { BTC: 0, SOL: 0 }, error: "", version: 0,
  ticks: { BTC: [], SOL: [] },
};
const listeners = new Set<() => void>();
let started = false;
function emit() { store.version++; listeners.forEach((fn) => fn()); }

function startStore() {
  if (started) return;
  started = true;
  const seeded: Record<Asset, string> = { BTC: "", SOL: "" };
  const wsUpdated: Record<Asset, number> = { BTC: 0, SOL: 0 };
  let failures = 0;
  const push = (a: Asset, p: number, source: string) => {
    if (!Number.isFinite(p) || p <= 0) return;
    const t = Date.now();
    store.ticks[a] = [...store.ticks[a].slice(-599), { t, p }];
    store.prices[a] = p;
    store.updated[a] = t;
    store.sources[a] = source;
  };
  let ws: WebSocket | null = null;
  const connect = () => {
    ws = new WebSocket("wss://ws-feed.exchange.coinbase.com");
    ws.onopen = () => ws?.send(JSON.stringify({ type: "subscribe", product_ids: ["BTC-USD", "SOL-USD"], channels: ["ticker"] }));
    ws.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (m?.type !== "ticker" || (m.product_id !== "BTC-USD" && m.product_id !== "SOL-USD")) return;
      const price = Number(m.price);
      if (!Number.isFinite(price) || price <= 0) return;
      const symbol = m.product_id === "BTC-USD" ? "BTC" : "SOL";
      wsUpdated[symbol] = Date.now();
      push(symbol, price, "Coinbase live");
      emit();
    };
    ws.onclose = () => setTimeout(connect, 2000);
    ws.onerror = () => ws?.close();
  };
  connect();
  const poll = async () => {
    try {
      const response = await fetch("/api/desk/live-predict", { cache: "no-store", signal: AbortSignal.timeout(8_000) });
      const d = await response.json();
      if (!response.ok || d.ok !== true) throw new Error("Market data unavailable");
      failures = 0;
      store.error = "";
      store.mkts = { BTC: d.btc, SOL: d.sol };
      (["BTC", "SOL"] as Asset[]).forEach((a) => {
        const m = a === "BTC" ? d.btc : d.sol;
        const h = a === "BTC" ? d.history : d.historySol;
        if (m && seeded[a] !== m.ticker && h?.length) {
          seeded[a] = m.ticker;
          const boundary = h[h.length - 1].t;
          store.ticks[a] = [...h, ...store.ticks[a].filter((tick) => tick.t > boundary)].slice(-600);
        }
        const spot = d.spot?.[a] ?? m?.price;
        if (typeof spot === "number" && Date.now() - wsUpdated[a] > 4_000) push(a, spot, "Coinbase snapshot");
      });
    } catch {
      failures = Math.min(failures + 1, 4);
      store.error = "Market feed unavailable. Reconnecting…";
    } finally {
      emit();
      setTimeout(poll, 1500 * 2 ** failures);
    }
  };
  void poll();
}

function useLiveStore() {
  const [, setVersion] = useState(store.version);
  useEffect(() => {
    startStore();
    const fn = () => setVersion(store.version);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  return store;
}

export function LivePredict({ variant = "full", embedded = false }: { variant?: "full" | "compact"; embedded?: boolean }) {
  const compact = variant === "compact";
  const s = useLiveStore();
  const [asset, setAsset] = useState<Asset>("BTC");
  const [side, setSide] = useState<"up" | "down" | null>(null);
  const [now, setNow] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!compact && !embedded) {
      const tg = (window as unknown as { Telegram?: { WebApp?: { ready(): void; expand(): void } } }).Telegram?.WebApp;
      tg?.ready(); tg?.expand();
    }
    setNow(Date.now());
    const clock = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(clock);
  }, [compact, embedded]);

  const mkt = s.mkts[asset], price = s.prices[asset];
  useEffect(() => { // draw real tick line vs dashed target for selected asset
    const c = canvas.current; if (!c || !mkt) return;
    const dpr = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext("2d")!; x.scale(dpr, dpr); x.clearRect(0, 0, W, H);
    const pts = s.ticks[asset]; if (pts.length < 2) return;
    const vals = pts.map((p) => p.p).concat(mkt.target);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = Math.max((hi - lo) * 0.25, price * 0.0002); lo -= pad; hi += pad;
    const X = (i: number) => 8 + (W - 16) * i / (pts.length - 1);
    const Y = (v: number) => H - 14 - (v - lo) / (hi - lo) * (H - 28);
    x.strokeStyle = "rgba(220,220,228,.75)"; x.setLineDash([7, 7]); x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(8, Y(mkt.target)); x.lineTo(W - 8, Y(mkt.target)); x.stroke();
    x.setLineDash([]);
    const col = price >= mkt.target ? "#22e66e" : "#ff3b46";
    x.strokeStyle = col; x.lineWidth = 3; x.lineJoin = "round"; x.shadowColor = col; x.shadowBlur = 10;
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(X(i), Y(p.p)) : x.moveTo(X(i), Y(p.p))); x.stroke();
    x.shadowBlur = 0; x.fillStyle = col;
    x.beginPath(); x.arc(X(pts.length - 1), Y(pts[pts.length - 1].p), 5, 0, 7); x.fill();
  }, [asset, price, mkt, now, s]);

  const left = mkt && now ? Math.max(0, Math.floor((Date.parse(mkt.close) - now) / 1000)) : 0;
  const rollover = !!mkt && now > 0 && left === 0;
  const timer = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const delta = price && mkt ? price - mkt.target : null;
  const updated = s.updated[asset];
  const stale = updated > 0 && now - updated > 10_000;
  const updatedLabel = updated ? new Date(updated).toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos" }) + " WAT" : "";
  const live = now > 0 && !!price && !!mkt && !rollover && !s.error && !stale;
  const status = live ? "LIVE" : s.error ? "RECONNECTING" : rollover ? "ROLLING OVER" : stale ? "DELAYED" :
    price ? "WAITING FOR MARKET" : mkt ? "WAITING FOR SPOT" : "CONNECTING";
  const ask = side === "up" ? mkt?.yesAsk : side === "down" ? mkt?.noAsk : 0;

  const card = (a: Asset) => {
    const m = s.mkts[a], p = s.prices[a];
    return (
      <button key={a} className={embedded ? "market-asset-card" : undefined} type="button" onClick={() => { setAsset(a); setSide(null); }} aria-pressed={asset === a}
        style={{ flex: 1, textAlign: "left", background: "#17171b", color: "#f5f5f7", border: asset === a ? "2px solid #22e66e" : "2px solid transparent", borderRadius: 22, padding: compact ? 12 : 16, minWidth: 112, cursor: "pointer", font: "inherit" }}>
        <div style={{ color: "#a5a5af", fontSize: 14 }}>{a} 15min</div>
        <div style={{ fontSize: compact ? 19 : 22, fontWeight: 700, margin: "6px 0" }}>{p ? money(p) : "…"}</div>
        <div style={{ color: "#a5a5af", fontSize: 13 }}>Target {m ? money(m.target) : "…"}</div>
        <div style={{ height: 8, borderRadius: 6, background: m?.up == null ? "#303039" : "#ff3b46", margin: "12px 0 6px", overflow: "hidden" }}>
          <div style={{ width: `${m?.up ?? 0}%`, height: "100%", background: "#22e66e", transition: "width .4s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
          <span style={{ color: "#22e66e", fontWeight: 700 }}>Up {m?.up ?? "—"}{m?.up != null ? "%" : ""}</span>
          <span style={{ color: "#ff3b46", fontWeight: 700 }}>Down {m?.down ?? "—"}{m?.down != null ? "%" : ""}</span>
        </div>
      </button>
    );
  };

  const body = (
    <>
      <div className={embedded ? "market-asset-switch" : undefined} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        {(["BTC", "SOL"] as Asset[]).map((a) => (
          <button key={a} type="button" onClick={() => { setAsset(a); setSide(null); }} aria-pressed={asset === a}
            style={{ flex: 1, padding: "11px 0", borderRadius: 999, border: "none", cursor: "pointer", font: "inherit", fontWeight: 700, background: asset === a ? "#f5f5f7" : "#202026", color: asset === a ? "#0a0a0c" : "#a5a5af" }}>
            {a} 15min
          </button>
        ))}
        <span style={{ color: live ? "#22e66e" : "#a5a5af", fontSize: 12, fontWeight: 800, padding: "0 4px" }}>● {status}</span>
      </div>

      {s.error && <p role="alert" style={{ background: "#3a2a08", color: "#ffb020", borderRadius: 14, padding: "10px 14px", fontSize: 14 }}>{s.error}</p>}
      {rollover && !s.error && <p style={{ background: "#202026", color: "#a5a5af", borderRadius: 14, padding: "10px 14px", fontSize: 14 }}>Window closed — next 15-minute market loading…</p>}

      <section style={{ background: "#17171b", borderRadius: 26, padding: compact ? 14 : 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#a5a5af" }}>
          <span>{asset} 15min</span><span aria-label="time remaining">{mkt && now ? timer : "—"}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, gap: 10 }}>
          <div>
            <div className={embedded ? "market-live-quote" : undefined} style={embedded ? undefined : { fontSize: compact ? 24 : 30, fontWeight: 800 }}>
              <span>Price</span>{" "}<strong style={embedded ? undefined : { fontWeight: "inherit" }}>{price ? money(price) : "…"}</strong>
            </div>
            <div style={{ color: "#a5a5af" }}>Target {mkt ? money(mkt.target) : "…"}</div>
          </div>
          <span style={{ padding: "8px 14px", borderRadius: 999, fontWeight: 700, background: delta === null ? "#202026" : delta >= 0 ? "#0e3c22" : "#461218", color: delta === null ? "#a5a5af" : delta >= 0 ? "#22e66e" : "#ff3b46" }}>
            {delta === null ? "—" : `${delta >= 0 ? "↑" : "↓"} ${money(Math.abs(delta))}`}
          </span>
        </div>
        <canvas ref={canvas} style={{ width: "100%", height: compact ? 150 : embedded ? "clamp(130px, 33vw, 230px)" : 240, display: "block", marginTop: 8 }} />
        <div className={embedded ? "market-preview-sides" : undefined} style={{ display: "flex", gap: 12, marginTop: 10 }}>
          {(["up", "down"] as const).map((sd) => (
            <button key={sd} type="button" onClick={() => setSide(side === sd ? null : sd)} aria-pressed={side === sd}
              style={{ flex: 1, padding: compact ? 12 : 16, borderRadius: 18, cursor: "pointer", font: "inherit", fontSize: compact ? 17 : 20, fontWeight: 800,
                border: side === sd ? `2px solid ${sd === "up" ? "#22e66e" : "#ff3b46"}` : "2px solid transparent",
                background: sd === "up" ? "#0e3c22" : "#461218", color: sd === "up" ? "#22e66e" : "#ff3b46" }}>
              {sd === "up" ? "Up" : "Down"} {(sd === "up" ? mkt?.up : mkt?.down) ?? "—"}{(sd === "up" ? mkt?.up : mkt?.down) != null ? "%" : ""}
            </button>
          ))}
        </div>
        {side && ask ? (
          <p style={{ color: "#a5a5af", fontSize: 14, textAlign: "center", margin: "12px 0 0" }}>
            Preview: {asset} {side === "up" ? "Up" : "Down"} — if it wins, $100 → {money(100 / ask)}. No placement here.
          </p>
        ) : null}
      </section>

      {!compact && <h2 style={{ fontSize: 18, margin: "18px 2px 10px" }}>15 Minute Markets</h2>}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: compact ? 12 : 0 }}>{card("BTC")}{card("SOL")}</div>
      <p style={{ color: "#787884", fontSize: 12, textAlign: "center", marginTop: 16 }}>
        {updatedLabel ? `${s.sources[asset]} · ${updatedLabel}` : "Waiting for a price"} · Kalshi markets<br />
        Live market data — not advice · GEM Crypto Desk
        {compact && <> · <a href="/desk/live" style={{ color: "#22e66e", fontWeight: 700 }}>Open full live review</a></>}
      </p>
    </>
  );

  if (compact) {
    return (
      <div data-live-predict="compact" style={{ background: "#0a0a0c", color: "#f5f5f7", borderRadius: 26, padding: 14, fontFamily: "system-ui,sans-serif", maxWidth: 560, margin: "0 auto", boxSizing: "border-box" }}>
        {body}
      </div>
    );
  }
  const Container = embedded ? "div" : "main";
  return (
    <Container data-live-predict="full" style={{ background: "#0a0a0c", color: "#f5f5f7", minHeight: embedded ? undefined : "100dvh", borderRadius: embedded ? 18 : undefined, padding: 14, fontFamily: embedded ? "inherit" : "system-ui,sans-serif", maxWidth: embedded ? undefined : 560, margin: "0 auto", boxSizing: "border-box" }}>
      {!embedded && <script src="https://telegram.org/js/telegram-web-app.js" async />}
      {body}
    </Container>
  );
}
