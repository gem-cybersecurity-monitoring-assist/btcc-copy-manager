import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { listDesk } from "../../../../lib/desk-ledger-store.ts";
import { noPublishedNoteMessage, publishedNoteArchive, withCodePublishedNotes, type MarketNote } from "../../../../lib/desk-market-note.ts";
import { calendarCheckedAt, calendarSources, economyLayers, impactClass, surprise, todayEvents, weekEvents, type EconEvent } from "../../../../lib/desk-economic-calendar.ts";
import "../desk.css";
import "../market.css";
import "./calendar.css";
import { deskMetadata } from "../../../../lib/desk-seo.ts";
export const metadata: Metadata = deskMetadata("/desk/market-notes");
export const dynamic = "force-dynamic";

function CalendarTable({ title, events }: { title: string; events: EconEvent[] }) {
  return (
    <section className="gm-section" aria-label={title}>
      <div className="gm-section-head"><h2>{title}</h2><span>Times WAT (Africa/Lagos)</span></div>
      <div className="econ-table-wrap">
        <table className="econ-table">
          <thead><tr><th>Date</th><th>Time</th><th>Currency</th><th>Impact</th><th>Event</th><th>Actual</th><th>Forecast</th><th>Previous</th><th>Surprise</th><th>Plain read</th></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.date + e.timeWat + e.event}>
                <td>{e.date}</td><td>{e.timeWat}</td><td><strong>{e.currency}</strong></td>
                <td><span className={`econ-impact econ-${impactClass(e.impact)}`}>{e.impact}</span></td>
                <td>{e.event}</td>
                <td className="econ-actual">{e.actual}</td><td>{e.forecast}</td><td>{e.previous}</td>
                <td>{surprise(e)}</td><td className="econ-read">{e.read}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="econ-note">— means not published / no consensus at check. Blank is honest; GEM never invents a reading.</p>
    </section>
  );
}

export default async function MarketNotesPage() {
  let notes: ReturnType<typeof publishedNoteArchive> = [];
  try { notes = publishedNoteArchive(withCodePublishedNotes((await listDesk("gem_market_economy_notes")) as MarketNote[])); } catch { notes = publishedNoteArchive(withCodePublishedNotes([])); }
  return (
    <GemMarketShell active="/desk/market-notes">
      <PageHead eyebrow="Market Economy" title="Economic calendar & chart"
        lead="Forex-style calendar, stated completely: time, currency, impact, actual, forecast, previous — then economy, liquidity, liquidation risk, chart, Guardian. Checked 2026-12-28. Paper is not earnings; no guaranteed profit." />
      <section className="gm-section econ-guardian" aria-label="Guardian decision">
        <h2>Guardian: WATCH</h2>
        <p>Quiet holiday week, no high-impact release today — but goods-trade and Dallas Fed misses, thin liquidity and Wednesday FOMC minutes say wait for proof. $10 test cap, 20 closed trades net positive after fees before scale, no live activation, no custody.</p>
        <p>Calendar checked {calendarCheckedAt}. Sources: {calendarSources.map((s, i) => <span key={s.href}>{i ? " · " : ""}<a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></span>)}</p>
      </section>
      <CalendarTable title="Today — Monday 28 December 2026" events={todayEvents} />
      <CalendarTable title="Week ahead — 29 Dec 2026 to 1 Jan 2027" events={weekEvents} />
      <section className="gm-section gm-list" aria-label="Economy layers">
        <div className="gm-section-head"><h2>The five layers, in order</h2></div>
        {economyLayers.map((l, i) => (
          <article key={l.key}><h3>{i + 1}. {l.key}</h3><p>{l.body}</p></article>
        ))}
      </section>
      <section className="gm-section" aria-label="How to read this calendar">
        <div className="gm-section-head"><h2>How to read it in one minute</h2></div>
        <div className="gm-list">
          <article><h3>Actual vs forecast moves price</h3><p>Markets price the forecast before release. The surprise — actual minus forecast — is what moves currencies, gold and crypto, not whether a number looks good alone.</p></article>
          <article><h3>Impact is volatility, not direction</h3><p>High impact means price can move fast either way. It never tells you which way. Guardian stays WATCH around high-impact prints until proof.</p></article>
          <article><h3>Previous can be revised</h3><p>Revisions published with the new number can matter as much as the headline — for example goods trade previous revised to -149.7B today.</p></article>
        </div>
      </section>
      <section className="gm-section" aria-label="Published note archive">
        <div className="gm-section-head"><h2>Published Market Economy notes</h2></div>
        {notes.length ? (
          <div className="gm-list">
            {notes.map((n) => (
              <article key={n.note_date + String(n.country)}>
                <h3>{n.note_date} ({n.country}) — Guardian: {String(n.decision).toUpperCase()}</h3>
                <ul>
                  <li><strong>Economy:</strong> {n.economy}</li>
                  <li><strong>Liquidity:</strong> {n.liquidity}</li>
                  <li><strong>Liquidation risk:</strong> {n.liquidation_risk}</li>
                  <li><strong>Chart insight:</strong> {n.chart_insight}</li>
                </ul>
              </article>
            ))}
          </div>
        ) : <p>{noPublishedNoteMessage}</p>}
      </section>
    </GemMarketShell>
  );
}
