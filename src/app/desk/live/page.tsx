"use client";
// True live review — Phantom Predict style, real-time asset behaviour.
// BTC/SOL spot ticks stream tick-by-tick over Coinbase websocket (1s REST
// fallback via /api/desk/live-predict if WS is blocked); Kalshi target +
// Up/Down polled every 1.5s. Canvas line = real ticks only, no GIF,
// no interpolation. Preview only — not advice, no placement.
import { useEffect, useRef, useState } from "react";

type Mkt = { target: number; up: number; down: number; yesAsk: number; noAsk: number; close: string; price: number };
type Tick = { t: number; p: number };
const money = (v: number, d = 2) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export default function LivePredict() {
  const [btc, setBtc] = useState<Mkt | null>(null);
  const [sol, setSol] = useState<Mkt | null>(null);
  const [price, setPrice] = useState(0);
  const [solPrice, setSolPrice] = useState(0);
  const [feed, setFeed] = useState("connecting…");
  const [tickAt, setTickAt] = useState("");
  const [now, setNow] = useState(Date.now());
  const ticks = useRef<Tick[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wsAlive = useRef(0);

  useEffect(() => {
    const tg = (window as unknown as { Telegram?: { WebApp?: { ready(): void; expand(): void } } }).Telegram?.WebApp;
    tg?.ready(); tg?.expand();
    const clock = setInterval(() => setNow(Date.now()), 250);

    const push = (p: number) => {
      ticks.current = [...ticks.current.slice(-600), { t: Date.now(), p }];
      setPrice(p);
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
        if (m.product_id === "BTC-USD") push(Number(m.price));
        if (m.product_id === "SOL-USD") setSolPrice(Number(m.price));
      };
      ws.onclose = () => { if (!dead) retry = setTimeout(connect, 2000); };
      ws.onerror = () => ws?.close();
    };
    connect();

    const poll = async () => {
      try {
        const d = await (await fetch("/api/desk/live-predict", { cache: "no-store" })).json();
        if (!d.ok) return;
        setBtc(d.btc); setSol(d.sol);
        if (!ticks.current.length && d.history?.length) ticks.current = d.history;
        if (Date.now() - wsAlive.current > 4000) { // WS blocked: honest 1.5s REST ticks
          setFeed("REST ticks · 1.5s (websocket blocked)");
          push(d.btc.price); setSolPrice(d.sol.price);
        }
      } catch { /* keep last real frame, never fake */ }
    };
    poll();
    const iv = setInterval(poll, 1500);
    return () => { dead = true; clearInterval(clock); clearInterval(iv); clearTimeout(retry); ws?.close(); };
  }, []);

  useEffect(() => { // draw real tick line vs dashed target
    const c = canvas.current; if (!c || !btc) return;
    const dpr = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext("2d")!; x.scale(dpr, dpr); x.clearRect(0, 0, W, H);
    const pts = ticks.current; if (pts.length < 2) return;
    const vals = pts.map((p) => p.p).concat(btc.target);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = Math.max((hi - lo) * 0.25, 1); lo -= pad; hi += pad;
    const X = (i: number) => 8 + (W - 16) * i / (pts.length - 1);
    const Y = (v: number) => H - 14 - (v - lo) / (hi - lo) * (H - 28);
    x.strokeStyle = "rgba(220,220,228,.75)"; x.setLineDash([7, 7]); x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(8, Y(btc.target)); x.lineTo(W - 8, Y(btc.target)); x.stroke();
    x.setLineDash([]);
    const up = price >= btc.target, col = up ? "#22e66e" : "#ff3b46";
    x.strokeStyle = col; x.lineWidth = 3; x.lineJoin = "round"; x.shadowColor = col; x.shadowBlur = 10;
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(X(i), Y(p.p)) : x.moveTo(X(i), Y(p.p))); x.stroke();
    x.shadowBlur = 0; x.fillStyle = col;
    x.beginPath(); x.arc(X(pts.length - 1), Y(pts[pts.length - 1].p), 5, 0, 7); x.fill();
  }, [price, btc, now]);

  const left = btc ? Math.max(0, Math.floor((Date.parse(btc.close) - now) / 1000)) : 0;
  const timer = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const delta = price && btc ? price - btc.target : 0;
  const card = (name: string, m: Mkt | null, p: number, dec: number) => m && (
    <div style={{ flex: 1, background: "#17171b", borderRadius: 22, padding: 16, minWidth: 150 }}>
      <div style={{ color: "#a5a5af", fontSize: 14 }}>{name} 15min</div>
      <div style={{ fontSize: 22, fontWeight: 700, margin: "6px 0" }}>{p ? money(p, dec) : "…"}</div>
      <div style={{ color: "#a5a5af", fontSize: 13 }}>Target {money(m.target, dec)}</div>
      <div style={{ height: 8, borderRadius: 6, background: "#ff3b46", margin: "12px 0 6px", overflow: "hidden" }}>
        <div style={{ width: `${m.up}%`, height: "100%", background: "#22e66e", transition: "width .4s" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
        <span style={{ color: "#22e66e", fontWeight: 700 }}>Up {m.up}%</span>
        <span style={{ color: "#ff3b46", fontWeight: 700 }}>Down {m.down}%</span>
      </div>
      <div style={{ color: "#787884", fontSize: 12, marginTop: 8 }}>
        If {m.up >= m.down ? "Up" : "Down"} wins: $100 → {money(100 / (m.up >= m.down ? m.yesAsk : m.noAsk))}
      </div>
    </div>
  );

  return (
    <main style={{ background: "#0a0a0c", color: "#f5f5f7", minHeight: "100vh", padding: 14, fontFamily: "system-ui,sans-serif", maxWidth: 560, margin: "0 auto" }}>
      <script src="https://telegram.org/js/telegram-web-app.js" async />
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <b style={{ background: "#fff", color: "#0a1e46", borderRadius: "50%", width: 42, height: 42, display: "grid", placeItems: "center", fontSize: 12 }}>GEM</b>
        {["Home", "Trade", "Predict"].map((t) => (
          <span key={t} style={{ flex: 1, textAlign: "center", padding: "10px 0", borderRadius: 999, background: t === "Predict" ? "#b2a0ff" : "#202026", color: t === "Predict" ? "#141028" : "#a5a5af", fontWeight: 600 }}>{t}</span>
        ))}
        <span style={{ color: "#22e66e", fontWeight: 800 }}>● LIVE</span>
      </div>

      <section style={{ background: "#17171b", borderRadius: 26, padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#a5a5af" }}>
          <span>BTC 15min</span><span>{timer}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
          <div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>Price {price ? money(price) : "…"}</div>
            <div style={{ color: "#a5a5af" }}>Target {btc ? money(btc.target) : "…"}</div>
          </div>
          <span style={{ padding: "8px 14px", borderRadius: 999, fontWeight: 700, background: delta >= 0 ? "#0e3c22" : "#461218", color: delta >= 0 ? "#22e66e" : "#ff3b46" }}>
            {delta >= 0 ? "↑" : "↓"} {money(Math.abs(delta))}
          </span>
        </div>
        <canvas ref={canvas} style={{ width: "100%", height: 240, display: "block", marginTop: 8 }} />
        <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
          <div style={{ flex: 1, textAlign: "center", padding: 16, borderRadius: 18, background: "#0e3c22", color: "#22e66e", fontSize: 20, fontWeight: 800 }}>Up {btc?.up ?? "…"}%</div>
          <div style={{ flex: 1, textAlign: "center", padding: 16, borderRadius: 18, background: "#461218", color: "#ff3b46", fontSize: 20, fontWeight: 800 }}>Down {btc?.down ?? "…"}%</div>
        </div>
      </section>

      <h2 style={{ fontSize: 18, margin: "18px 2px 10px" }}>15 Minute Markets</h2>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {card("BTC", btc, price, 2)}{card("SOL", sol, solPrice, 2)}
      </div>
      <p style={{ color: "#787884", fontSize: 12, textAlign: "center", marginTop: 16 }}>
        {feed} · tick {tickAt} WAT · Kalshi markets (Phantom Predict) · spot Coinbase<br />
        Preview only — not advice · GEM Crypto Desk
      </p>
    </main>
  );
}
