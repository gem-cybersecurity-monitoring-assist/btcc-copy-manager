"use client";
// Standalone true live review (Leonard 2026-12-27): full-screen, no site
// chrome/nav, no decorative pills — every element is real and functional.
// BTC/SOL selector switches the chart; Up/Down select a preview side only
// (no placement); market cards switch asset. Spot ticks stream over
// Coinbase websocket (honest 1.5s REST fallback label if blocked); Kalshi
// target + Up/Down polled every 1.5s. No GIF, no interpolation.
import { useEffect, useRef, useState } from "react";

type Asset = "BTC" | "SOL";
type Mkt = { ticker: string; target: number; up: number | null; down: number | null; yesAsk: number; noAsk: number; close: string; price: number };
type Tick = { t: number; p: number };
const money = (v: number) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function LivePredict() {
  const [asset, setAsset] = useState<Asset>("BTC");
  const [side, setSide] = useState<"up" | "down" | null>(null);
  const [mkts, setMkts] = useState<Record<Asset, Mkt | null>>({ BTC: null, SOL: null });
  const [prices, setPrices] = useState<Record<Asset, number>>({ BTC: 0, SOL: 0 });
  const [feed, setFeed] = useState("connecting…");
  const [tickAt, setTickAt] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());
  const ticks = useRef<Record<Asset, Tick[]>>({ BTC: [], SOL: [] });
  const seeded = useRef<Record<Asset, string>>({ BTC: "", SOL: "" });
  const canvas = useRef<HTMLCanvasElement>(null);
  const wsAlive = useRef(0);

  useEffect(() => {
    const tg = (window as unknown as { Telegram?: { WebApp?: { ready(): void; expand(): void } } }).Telegram?.WebApp;
    tg?.ready(); tg?.expand();
    const clock = setInterval(() => setNow(Date.now()), 250);
    const push = (a: Asset, p: number) => {
      if (!p) return;
      ticks.current[a] = [...ticks.current[a].slice(-600), { t: Date.now(), p }];
      setPrices((s) => ({ ...s, [a]: p }));
      setTickAt(new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos" }));
    };
    let ws: WebSocket | null = null, dead = false, retry: ReturnType<typeof setTimeout>;
    const connect = () => {
      ws = new WebSocket("wss://ws-feed.exchange.coinbase.com");
      ws.onopen = () => ws?.send(JSON.stringify({ type: "subscribe", product_ids: ["BTC-USD", "SOL-USD"], channels: ["ticker"] }));
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.type !== "ticker" || !m.price) return;
        wsAlive.current = Date.now(); setFeed("websocket · live ticks");
        push(m.product_id === "SOL-USD" ? "SOL" : "BTC", Number(m.price));
      };
      ws.onclose = () => { if (!dead) retry = setTimeout(connect, 2000); };
      ws.onerror = () => ws?.close();
    };
    connect();
    const poll = async () => {
      try {
        const d = await (await fetch("/api/desk/live-predict", { cache: "no-store" })).json();
        if (!d.ok) { setError("Market feed unavailable — retrying. Last real frame kept, nothing faked."); return; }
        setError("");
        setMkts({ BTC: d.btc, SOL: d.sol });
        // Seed / reseed tick history per market window (rollover-safe).
        (["BTC", "SOL"] as Asset[]).forEach((a) => {
          const m = a === "BTC" ? d.btc : d.sol;
          const h = a === "BTC" ? d.history : d.historySol;
          if (m && seeded.current[a] !== m.ticker && h?.length) {
            seeded.current[a] = m.ticker;
            ticks.current[a] = h;
          }
        });
        if (Date.now() - wsAlive.current > 4000) {
          setFeed("REST ticks · 1.5s (websocket blocked)");
          push("BTC", d.btc.price); push("SOL", d.sol.price);
        }
      } catch { setError("Connection lost — retrying. Last real frame kept, nothing faked."); }
    };
    poll();
    const iv = setInterval(poll, 1500);
    return () => { dead = true; clearInterval(clock); clearInterval(iv); clearTimeout(retry); ws?.close(); };
  }, []);

  const mkt = mkts[asset], price = prices[asset];
  useEffect(() => { // draw real tick line vs dashed target for selected asset
    const c = canvas.current; if (!c || !mkt) return;
    const dpr = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext("2d")!; x.scale(dpr, dpr); x.clearRect(0, 0, W, H);
    const pts = ticks.current[asset]; if (pts.length < 2) return;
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
  }, [asset, price, mkt, now]);

  const left = mkt ? Math.max(0, Math.floor((Date.parse(mkt.close) - now) / 1000)) : 0;
  const rollover = !!mkt && left === 0;
  const timer = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const delta = price && mkt ? price - mkt.target : 0;
  const ask = side === "up" ? mkt?.yesAsk : side === "down" ? mkt?.noAsk : 0;

  const card = (a: Asset) => {
    const m = mkts[a], p = prices[a];
    return (
      <button key={a} type="button" onClick={() => { setAsset(a); setSide(null); }} aria-pressed={asset === a}
        style={{ flex: 1, textAlign: "left", background: "#17171b", color: "#f5f5f7", border: asset === a ? "2px solid #22e66e" : "2px solid transparent", borderRadius: 22, padding: 16, minWidth: 150, cursor: "pointer", font: "inherit" }}>
        <div style={{ color: "#a5a5af", fontSize: 14 }}>{a} 15min</div>
        <div style={{ fontSize: 22, fontWeight: 700, margin: "6px 0" }}>{p ? money(p) : "…"}</div>
        <div style={{ color: "#a5a5af", fontSize: 13 }}>Target {m ? money(m.target) : "…"}</div>
        <div style={{ height: 8, borderRadius: 6, background: "#ff3b46", margin: "12px 0 6px", overflow: "hidden" }}>
          <div style={{ width: `${m?.up ?? 50}%`, height: "100%", background: "#22e66e", transition: "width .4s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
          <span style={{ color: "#22e66e", fontWeight: 700 }}>Up {m?.up ?? "—"}{m?.up != null ? "%" : ""}</span>
          <span style={{ color: "#ff3b46", fontWeight: 700 }}>Down {m?.down ?? "—"}{m?.down != null ? "%" : ""}</span>
        </div>
      </button>
    );
  };

  return (
    <main style={{ background: "#0a0a0c", color: "#f5f5f7", minHeight: "100dvh", padding: 14, fontFamily: "system-ui,sans-serif", maxWidth: 560, margin: "0 auto", boxSizing: "border-box" }}>
      <script src="https://telegram.org/js/telegram-web-app.js" async />
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        {(["BTC", "SOL"] as Asset[]).map((a) => (
          <button key={a} type="button" onClick={() => { setAsset(a); setSide(null); }} aria-pressed={asset === a}
            style={{ flex: 1, padding: "11px 0", borderRadius: 999, border: "none", cursor: "pointer", font: "inherit", fontWeight: 700, background: asset === a ? "#f5f5f7" : "#202026", color: asset === a ? "#0a0a0c" : "#a5a5af" }}>
            {a} 15min
          </button>
        ))}
        <span style={{ color: error ? "#ffb020" : "#22e66e", fontWeight: 800, padding: "0 4px" }}>● LIVE</span>
      </div>

      {error && <p role="alert" style={{ background: "#3a2a08", color: "#ffb020", borderRadius: 14, padding: "10px 14px", fontSize: 14 }}>{error}</p>}
      {rollover && !error && <p style={{ background: "#202026", color: "#a5a5af", borderRadius: 14, padding: "10px 14px", fontSize: 14 }}>Window closed — next 15-minute market loading…</p>}

      <section style={{ background: "#17171b", borderRadius: 26, padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#a5a5af" }}>
          <span>{asset} 15min</span><span aria-label="time remaining">{timer}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, gap: 10 }}>
          <div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>Price {price ? money(price) : "…"}</div>
            <div style={{ color: "#a5a5af" }}>Target {mkt ? money(mkt.target) : "…"}</div>
          </div>
          <span style={{ padding: "8px 14px", borderRadius: 999, fontWeight: 700, background: delta >= 0 ? "#0e3c22" : "#461218", color: delta >= 0 ? "#22e66e" : "#ff3b46" }}>
            {delta >= 0 ? "↑" : "↓"} {money(Math.abs(delta))}
          </span>
        </div>
        <canvas ref={canvas} style={{ width: "100%", height: 240, display: "block", marginTop: 8 }} />
        <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
          {(["up", "down"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSide(side === s ? null : s)} aria-pressed={side === s}
              style={{ flex: 1, padding: 16, borderRadius: 18, cursor: "pointer", font: "inherit", fontSize: 20, fontWeight: 800,
                border: side === s ? `2px solid ${s === "up" ? "#22e66e" : "#ff3b46"}` : "2px solid transparent",
                background: s === "up" ? "#0e3c22" : "#461218", color: s === "up" ? "#22e66e" : "#ff3b46" }}>
              {s === "up" ? "Up" : "Down"} {(s === "up" ? mkt?.up : mkt?.down) ?? "—"}{(s === "up" ? mkt?.up : mkt?.down) != null ? "%" : ""}
            </button>
          ))}
        </div>
        {side && ask ? (
          <p style={{ color: "#a5a5af", fontSize: 14, textAlign: "center", margin: "12px 0 0" }}>
            Preview: {asset} {side === "up" ? "Up" : "Down"} — if it wins, $100 → {money(100 / ask)}. No placement here.
          </p>
        ) : null}
      </section>

      <h2 style={{ fontSize: 18, margin: "18px 2px 10px" }}>15 Minute Markets</h2>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>{card("BTC")}{card("SOL")}</div>
      <p style={{ color: "#787884", fontSize: 12, textAlign: "center", marginTop: 16 }}>
        {feed} · tick {tickAt} WAT · Kalshi markets (Phantom Predict) · spot Coinbase<br />
        Preview only — not advice · GEM Crypto Desk
      </p>
    </main>
  );
}
