"use client";

import { useEffect, useState } from "react";
import {
  exampleScorecard,
  journalSummary,
  phase2Watchlist,
  phase2WatchlistAsOf,
  preparedLeader,
  scorecardVerdict,
  testRule,
  venueCards,
  type JournalEntry,
} from "../../lib/unified-dashboard.ts";

// Local planning journal only. Entries stay in this browser; they are not
// live account data and are never synced with credentials.
const JOURNAL_KEY = "gem-copy-center-unified-journal-v1";

const fmt = (value: number | null, suffix = "") =>
  value === null ? "—" : `${value}${suffix}`;

export function UnifiedDashboard() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [form, setForm] = useState({ venue: "BTCC", leader: "", pair: "BTCUSDT", net: "", lesson: "" });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(JOURNAL_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed))
        setEntries(
          parsed
            .filter(
              (e: JournalEntry) =>
                e && typeof e.id === "string" && Number.isFinite(e.netPnlUsdt),
            )
            .slice(0, 500),
        );
    } catch {
      // Planning journal is optional; ignore unreadable local data.
    }
  }, []);

  const save = (next: JournalEntry[]) => {
    setEntries(next);
    try {
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
    } catch {
      // Keep in-memory state if storage is unavailable.
    }
  };

  const summary = journalSummary(entries);
  const verdict = scorecardVerdict(exampleScorecard);

  return (
    <div className="cc-page">
      <section className="cc-section-head">
        <div>
          <h2>Unified dashboard</h2>
          <p className="cc-lead">
            Personal planning view. Statuses describe connection routes — no
            live trading, no credentials, no invented figures.
          </p>
        </div>
      </section>

      <section className="cc-stats" aria-label="Test rule and review gate">
        <article>
          <span>{testRule.label}</span>
          <strong>{testRule.testAmountUsdt} USDT</strong>
          <p>{testRule.detail}</p>
        </article>
        <article>
          <span>20-trade review gate</span>
          <strong>
            {summary.closed}
            <small> / 20 closed</small>
          </strong>
          <p>
            {summary.reviewReady
              ? "Review ready — Leonard approves any scale-up."
              : `${summary.remaining} closed trades to review gate.`}
          </p>
        </article>
        <article>
          <span>Journal net PnL (local planning)</span>
          <strong>{summary.netPnlUsdt} USDT</strong>
          <p>Manual entries in this browser only, after all costs.</p>
        </article>
      </section>

      <section className="cc-section-head">
        <div>
          <h2>Venues</h2>
          <p className="cc-lead">Seven existing platforms plus three monitoring cards.</p>
        </div>
      </section>
      <section className="cc-step-grid" aria-label="Venue cards">
        {venueCards.map((venue) => (
          <article key={venue.id} className="cc-venue-card">
            <strong>{venue.name}</strong>
            <span
              className={
                "cc-pill " +
                (venue.status === "live-read-only" ? "cc-pill-safe" : "cc-pill-muted")
              }
            >
              {venue.statusLabel}
            </span>
            <p>{venue.route}</p>
            <p>
              <strong>Next:</strong> {venue.nextStep}
            </p>
          </article>
        ))}
      </section>

      <section className="cc-section-head">
        <div>
          <h2>Leaders &amp; caps</h2>
          <p className="cc-lead">{preparedLeader.blocker}</p>
        </div>
      </section>
      <section aria-label="Prepared leader">
        <h3>
          {preparedLeader.venue} · {preparedLeader.leader}{" "}
          <span className="cc-pill cc-pill-muted">{preparedLeader.stateLabel}</span>
        </h3>
        <div className="cc-data-table">
          <table>
            <caption>Prepared settings (planning data, not activated)</caption>
            <tbody>
              {preparedLeader.settings.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cc-section-head">
        <div>
          <h2>Trader scorecard</h2>
          <p className="cc-lead">
            Hard gates: follower PnL, leverage, drawdown. Never ROI alone.
            Unknown fields stay blank.
          </p>
        </div>
      </section>
      <div className="cc-data-table">
        <table>
          <caption>
            {exampleScorecard.venue} · {exampleScorecard.leader} — verdict:{" "}
            {verdict.verdict} ({verdict.reasons.join("; ")})
          </caption>
          <thead>
            <tr>
              <th>ROI 30d</th>
              <th>Win rate</th>
              <th>Max drawdown</th>
              <th>Sharpe</th>
              <th>Sortino</th>
              <th>Calmar</th>
              <th>Leverage max</th>
              <th>Follower PnL</th>
              <th>Active days</th>
              <th>Profit share</th>
              <th>Verdict</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{fmt(exampleScorecard.roi30dPct, "%")}</td>
              <td>{fmt(exampleScorecard.winRatePct, "%")}</td>
              <td>{fmt(exampleScorecard.maxDrawdownPct, "%")}</td>
              <td>{fmt(exampleScorecard.sharpe)}</td>
              <td>{fmt(exampleScorecard.sortino)}</td>
              <td>{fmt(exampleScorecard.calmar)}</td>
              <td>{fmt(exampleScorecard.leverageMax, "x")}</td>
              <td>{fmt(exampleScorecard.followerPnlUsdt, " USDT")}</td>
              <td>{fmt(exampleScorecard.activeDays)}</td>
              <td>{fmt(exampleScorecard.profitSharePct, "%")}</td>
              <td>{verdict.verdict}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section className="cc-section-head">
        <div>
          <h2>Phase 2 watchlist</h2>
          <p className="cc-lead">
            Bitget / OKX / Hyperliquid leaders scored {phase2WatchlistAsOf}.
            Nothing followed or funded; unknown fields stay blank and min-copy
            amounts stay unverified until checked in venue (Hedge-Trader
            verified 200 USDT — no $10 test on Bitget).
          </p>
        </div>
      </section>
      <div className="cc-data-table">
        <table>
          <caption>Phase 2 watchlist ({phase2WatchlistAsOf})</caption>
          <thead>
            <tr>
              <th>Leader</th>
              <th>ROI 30d</th>
              <th>Win rate</th>
              <th>Max drawdown</th>
              <th>Leverage</th>
              <th>Follower PnL</th>
              <th>Active days</th>
              <th>Profit share</th>
              <th>Verdict</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {phase2Watchlist.map((entry) => (
              <tr key={`${entry.venue}-${entry.leader}`}>
                <td>
                  {entry.venue} ·{" "}
                  <a href={entry.url} target="_blank" rel="noreferrer">
                    {entry.leader}
                  </a>
                </td>
                <td>{fmt(entry.roi30dPct, "%")}</td>
                <td>{fmt(entry.winRatePct, "%")}</td>
                <td>{fmt(entry.maxDrawdownPct, "%")}</td>
                <td>{entry.leverageLabel ?? fmt(entry.leverageMax, "x")}</td>
                <td>{fmt(entry.followerPnlUsdt, " USDT")}</td>
                <td>{fmt(entry.activeDays)}</td>
                <td>{fmt(entry.profitSharePct, "%")}</td>
                <td>
                  <span
                    className={
                      "cc-pill " +
                      (entry.verdictLabel.startsWith("pass")
                        ? "cc-pill-safe"
                        : "cc-pill-muted")
                    }
                  >
                    {entry.verdictLabel}
                  </span>
                </td>
                <td>{entry.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="cc-section-head">
        <div>
          <h2>Journal</h2>
          <p className="cc-lead">
            One row per closed copied trade, net after fees, funding and
            profit-share. Local planning entries only.
          </p>
        </div>
      </section>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const net = Number(form.net);
          if (!form.leader.trim() || !Number.isFinite(net)) return;
          save([
            {
              id: `${Date.now()}`,
              date: new Date().toISOString().slice(0, 10),
              venue: form.venue,
              leader: form.leader.trim(),
              pair: form.pair.trim() || "BTCUSDT",
              netPnlUsdt: net,
              lesson: form.lesson.trim(),
            },
            ...entries,
          ]);
          setForm({ ...form, leader: "", net: "", lesson: "" });
        }}
      >
        <label>
          Venue
          <input
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
          />
        </label>
        <label>
          Leader
          <input
            value={form.leader}
            onChange={(e) => setForm({ ...form, leader: e.target.value })}
            required
          />
        </label>
        <label>
          Pair
          <input
            value={form.pair}
            onChange={(e) => setForm({ ...form, pair: e.target.value })}
          />
        </label>
        <label>
          Net PnL (USDT)
          <input
            value={form.net}
            onChange={(e) => setForm({ ...form, net: e.target.value })}
            inputMode="decimal"
            required
          />
        </label>
        <label>
          Lesson
          <input
            value={form.lesson}
            onChange={(e) => setForm({ ...form, lesson: e.target.value })}
          />
        </label>
        <button type="submit" className="cc-button">
          Add closed trade
        </button>
      </form>
      {entries.length ? (
        <div className="cc-data-table">
          <table>
            <caption>Local journal entries</caption>
            <thead>
              <tr>
                <th>Date</th>
                <th>Venue</th>
                <th>Leader</th>
                <th>Pair</th>
                <th>Net PnL</th>
                <th>Lesson</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.date}</td>
                  <td>{entry.venue}</td>
                  <td>{entry.leader}</td>
                  <td>{entry.pair}</td>
                  <td>{entry.netPnlUsdt} USDT</td>
                  <td>{entry.lesson}</td>
                  <td>
                    <button
                      type="button"
                      className="cc-text-button"
                      onClick={() => save(entries.filter((e) => e.id !== entry.id))}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No journal entries yet. The counter starts at 0 / 20.</p>
      )}

      <p>
        <a href="/copy-center">← Back to Copy Center</a>
      </p>
    </div>
  );
}
