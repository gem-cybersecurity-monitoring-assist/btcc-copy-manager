import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GEM Risk-Audit Agent — Sentry Agent Tracing demo",
  description:
    "Unknown risk is not safe: a real copy-trade eligibility bug replayed as traced agent runs, before and after the fix.",
};

const spans = [
  "invoke_agent GEM Risk-Audit Agent",
  "chat gem-audit-sim-1",
  "execute_tool read_scoring_rules",
  "chat gem-audit-sim-1",
  "execute_tool score_leader",
  "execute_tool check_unknown_risk",
  "execute_tool score_leader (invalid, recovered)",
  "execute_tool human_approval_gate",
  "execute_tool run_regression_tests",
  "chat gem-audit-sim-1",
];

const runs = [
  {
    title: "Before — buggy rules",
    verdict: "94 · ELIGIBLE",
    eligible: "eligible = True",
    detail:
      "Unknown leverage: gate skipped. Unknown profit-share (gross): scored as 0%.",
    metric: "eligible_despite_unknown: 1",
    tests: "regression tests 0/5",
    tokens: "257 tokens",
    trace: "54b6e9b60f0b424f8af7444b0330d581",
    conversation: "gem-risk-audit-buggy",
    when: "26 Dec 2026, 02:42 WAT",
    accent: "#ff5c5c",
  },
  {
    title: "After — fixed rules",
    verdict: "94 · INELIGIBLE",
    eligible: "eligible = False",
    detail:
      "Unknown leverage: ineligible. Unknown profit-share (gross): ineligible. Unknown risk fails closed.",
    metric: "eligible_despite_unknown: 0",
    tests: "regression tests 5/5",
    tokens: "258 tokens",
    trace: "33d36419dfa84fc2a3c2e213656ee3f9",
    conversation: "gem-risk-audit-fixed",
    when: "26 Dec 2026, 02:46 WAT",
    accent: "#35d07f",
  },
];

export default function SentryDemoPage() {
  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        background: "#0b1220",
        color: "#eef2ff",
        minHeight: "100vh",
      }}
    >
      <div style={{ maxWidth: 980, margin: "auto", padding: "32px 20px" }}>
        <p style={{ letterSpacing: 1, fontSize: 13, color: "#b8c2e0" }}>
          GEM CYBERSECURITY ASSIST · SENTRY AGENT TRACING CHALLENGE
        </p>
        <h1 style={{ fontSize: "clamp(28px,5vw,48px)", lineHeight: 1.05 }}>
          Our agent scored unknown risk as safe.
        </h1>
        <p style={{ color: "#b8c2e0", fontSize: 18, lineHeight: 1.5 }}>
          A real copy-trade eligibility bug, replayed as traced agent runs:
          unknown leverage and unknown profit-share scored <b>94</b> and
          passed for a real-money test. The fix fails closed. Same score,
          opposite decision — and the Sentry trace proves it span by span.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(300px,100%),1fr))",
            gap: 16,
          }}
        >
          {runs.map((run) => (
            <section
              key={run.conversation}
              style={{
                background: "#141d33",
                border: "1px solid #2a3757",
                borderTop: `6px solid ${run.accent}`,
                borderRadius: 16,
                padding: 20,
              }}
            >
              <h2>{run.title}</h2>
              <div style={{ fontSize: 38, fontWeight: 800 }}>{run.verdict}</div>
              <p>{run.detail}</p>
              <p>
                <b>{run.metric}</b> · {run.eligible} · {run.tests} ·{" "}
                {run.tokens}
              </p>
              <p style={{ color: "#aeb9d8", fontSize: 13, overflowWrap: "anywhere" }}>
                Conversation: {run.conversation}
                <br />
                Trace ID: {run.trace}
                <br />
                {run.when} · 10 spans (model + tools)
              </p>
              <ol style={{ fontSize: 13, lineHeight: 1.7, paddingLeft: 18 }}>
                {spans.map((span, i) => (
                  <li key={`${run.conversation}-${i}`}>
                    {span}
                    {span.includes("check_unknown_risk")
                      ? ` — ${run.metric}`
                      : ""}
                    {span.includes("invalid")
                      ? " — ValueError: non-finite return rejected"
                      : ""}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <section
          style={{
            background: "#141d33",
            border: "1px solid #2a3757",
            borderRadius: 16,
            padding: 20,
            marginTop: 16,
          }}
        >
          <h2>24-profile benchmark</h2>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: 10 }}>Rules</th>
                <th style={{ textAlign: "left", padding: 10 }}>Eligible</th>
                <th style={{ textAlign: "left", padding: 10 }}>
                  False-eligible despite unknown risk
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: 10 }}>Buggy</td>
                <td style={{ padding: 10 }}>4 / 24</td>
                <td style={{ padding: 10 }}>
                  <b>3</b>
                </td>
              </tr>
              <tr>
                <td style={{ padding: 10 }}>Fixed</td>
                <td style={{ padding: 10 }}>1 / 24</td>
                <td style={{ padding: 10 }}>
                  <b>0</b>
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            False-eligible despite unknown risk: <b>3 → 0</b>. That is the
            headline metric — not tokens saved, but wrong real-money
            decisions prevented.
          </p>
          <p>
            Run it with zero API keys:{" "}
            <code>python agent.py --mode both &amp;&amp; python benchmark.py</code>
          </p>
        </section>

        <footer style={{ color: "#93a0c2", marginTop: 24, fontSize: 14, lineHeight: 1.6 }}>
          Honest notes: the model in this replay is a deterministic local
          simulation, disclosed in code, so anyone can run it without an API
          key. Tools, scoring, benchmark and spans are real; sample data
          only — no accounts, balances, keys or live trading. The buggy run
          spent 257 tokens reaching a wrong verdict; the fixed run spent 258
          reaching the right one. Lesson: an honest blank beats a confident
          wrong score.
        </footer>
      </div>
    </main>
  );
}
