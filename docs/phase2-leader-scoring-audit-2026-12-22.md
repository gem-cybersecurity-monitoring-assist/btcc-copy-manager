# Phase 2 Leader Scoring Audit — 2026-12-22

Command: Leonard-approved `[COPILOT-COMMAND]` (Copilot draft, Muse execution),
filed as https://github.com/support371/gem-muse-mcp-oauth-proxy/issues/7
Target: `gem-cybersecurity-monitoring-assist/btcc-copy-manager`
Revision examined: `5b823099bc3bae308fd5eef2dbde973b01590139` (main, merge PR #102)
Mode: read-only audit + proposal. No code, weights, config, merge, deploy,
trading, spend, or secrets changed. A score is a screening aid, not a
prediction or guarantee of future returns (`lib/engine/scoring.ts:1-2`).

## Scope examined

- `lib/engine/scoring.ts` — `evaluateStrategy`, `rankStrategies`,
  `netSeriesReturns`, `rollingPositiveShare`, `DEFAULT_WEIGHTS` (20/25/15/10/10/20),
  `DEFAULT_COST_DRAG_PCT` (daily 0.02%, weekly 0.1%).
- `lib/engine/metrics.ts` — `computeMetrics`, `netReturns` (high-water-mark
  profit share + per-period drag), `drawdownStats`, `equityCurve`, `correlation`.
- `lib/engine/quality.ts` — `assessQuality`, `dataConfidence`, `isSimulated`,
  `latestObservation`, `parseSeriesCsv`, source confidence caps.
- `lib/engine/types.ts` — `Strategy`, `ReturnSeries`, `Observation`,
  `RiskPolicy`, `ScoringWeights`.
- Upstream guard: `lib/engine/state.ts` `validSeries` / `validObservation` /
  `validStrategy` / `validWeights` / `validPolicy` (stored-state validation).
- Tests: `tests/engine.test.ts` (29 tests), `tests/trader-research-handoff.test.ts`.
- Ranking callers / data sources: `lib/engine/monitoring.ts:29`,
  `lib/agent/tools.ts:84,107`, `src/lib/combined-decision.ts:33`,
  `src/app/copy-trading/engine/IntelligenceEngine.tsx:67`,
  `AnalysisTabs.tsx:84` (simulated only behind explicit toggle),
  `lib/engine/backtest.ts:109` (`allowSimulated: true`, simulation lab only).
- Related open items at audit time: issue #43 (operational readiness, not
  scoring-specific), draft PRs #98/#99 (isolated AI-task pilots, unrelated).
  No open scoring-specific issue/PR found.

## What is sound (verified in source + tests)

- Eligibility is a hard gate, not score-only: drawdown > policy cap
  (default 35%) caps score at 35 and adds ineligible reason; leverage > cap
  (default 10x) caps at 40 and ineligible; profit share > cap, no series,
  history < `minHistoryPoints` (30), confidence < `minConfidence` (0.45),
  simulated (unless `allowSimulated`), stale series/observation, and
  score < `minScore` (45) each add ineligible reasons
  (`scoring.ts:112-129`). `eligible = ineligible.length === 0` (`scoring.ts:144`),
  so an ineligible leader stays ineligible regardless of component score.
- Simulated cannot qualify for real allocation: `isSimulated` is true if the
  series **or any observation** is simulated (`quality.ts:32-34`), and
  `evaluateStrategy` adds "Simulated data cannot support a real allocation"
  unless the simulation-lab option is set (`scoring.ts:125-126`). Tested
  (`tests/engine.test.ts:76-85`).
- Missing components score zero, not average (`scoring.ts:102-104`); missing
  list is surfaced. Ratios need 30+ points (`metrics.ts:171,259,271-275`).
- Net returns: gross series are converted with high-water-mark profit share
  plus fixed cost drag for fees/funding/slippage estimate
  (`metrics.ts:234-250`, `scoring.ts:35-40`); tested (`engine.test.ts:42-50`).
  Summary-only ROI is halved and labelled gross/unverified (`scoring.ts:74-78`),
  and summary-only strategies are ineligible (`scoring.ts:123`).
- Provenance caps: confidence is capped by source (official_api 1.0,
  provider_profile 0.7, imported_csv 0.6, user_entered 0.5, simulated 0.2;
  unverified series ×0.9) (`quality.ts:18-30`). Unverified history adds an
  explicit invalidator (`scoring.ts:138`).
- Penalties: extreme periods (≥25% daily / ≥40% weekly), concentrated gains
  (top-5 > 60% of gains, ≥20 points), ROI spike (>50% in ≤30 days), and
  inconsistent drawdown each −10 (`quality.ts:50-71`, `scoring.ts:107-110`).
- Stale data is ineligible (`quality.ts:56-68`, `scoring.ts:127`); tested
  (`engine.test.ts:87-92`). Severe drawdown + leverage penalised and
  ineligible; tested (`engine.test.ts:64-74`).
- Stored-state validation (`state.ts:88-165`) rejects non-finite returns,
  returns ≤ −100% or > 100 (10000%), dates/returns length mismatch,
  unsorted/duplicate dates, confidence outside 0..1, negative/NaN weights,
  and out-of-range policy values. CSV import rejects non-numeric values,
  unsorted/duplicate dates, returns ≤ −100%, non-positive equity
  (`quality.ts:82-130`); tested (`engine.test.ts:279-290`).

## Findings by severity

### High — reachable through valid stored state

1. **Unknown leverage can still be eligible.**
   `scoring.ts:117` only blocks `maxLeverage !== null && > cap`;
   `quality.ts:72` flags unknown leverage as info only. Probe (valid shape,
   120 daily net points, `maxLeverage: null`): score 94, `eligible: true`.
   A leader whose leverage is simply unrecorded passes the leverage gate.
   Fix direction: treat unknown leverage as ineligible (or cap score) until
   recorded, consistent with "summary figures alone are not enough".

2. **Unknown profit share on a gross series is scored as 0% share.**
   `scoring.ts:39` uses `profitSharePct ?? 0`; `quality.ts:49` warns
   `unknown_fees` but nothing blocks eligibility. Probe (gross series,
   `profitSharePct: null`): score 94, `eligible: true`, net annualized
   95.52% after cost drag only. Net return is overstated by the unknown
   share. Fix direction: ineligible (or explicit conservative default share
   with labelling) when basis is gross and share is unknown.

### Medium

3. **Equal-score ranking is input-order dependent, not deterministic by identity.**
   `rankStrategies` sorts by eligible, then score only (`scoring.ts:160-164`);
   JS sort stability preserves input order for ties. Probe: identical
   strategies `aaa`/`bbb` both score 94; `[aaa,bbb]` ranks aaa first,
   `[bbb,aaa]` ranks bbb first. Same evidence, different rank depending on
   caller array order. Fix: tie-break by confidence, then history points,
   then `strategyId` (stable, documented).

4. **Summary ROI ignores period length.**
   `scoring.ts:74-78`: annual = `roiPct * 0.5` regardless of `periodDays`
   (only requires it truthy). Probe: 40% ROI over 30, 365, and 3650 days all
   give netReturn points 70. Summary-only is ineligible, so this cannot
   allocate, but it distorts displayed score/rank among ineligible and any
   future reuse. Fix: annualize by period (capped) or label component
   "unannualized" and scale by period.

5. **Confidence is the max over all sources, so a weak series can be masked.**
   `dataConfidence` returns `Math.max` of observation and series confidence
   (`quality.ts:26-30`). A fresh official observation can lift confidence
   above `minConfidence` even when the return series itself is
   user-entered/unverified (0.45, exactly at the default floor). The score's
   dataQuality component then reflects the best source, not the series the
   metrics came from. Fix direction: confidence for eligibility should be
   the series confidence when a series drives the score; observations only
   when summary-only.

### Low / defense-in-depth (blocked upstream today, unsafe if called directly)

6. **Non-finite inputs produce NaN/Infinity scores that can be "eligible".**
   Direct `evaluateStrategy` probes (bypassing `state.ts` validation):
   one `NaN` return → score `NaN`, `eligible: true` (NaN comparisons are
   false, so no gate fires, `scoring.ts:112-129`); one `Infinity` return →
   score 84, `eligible: true`, annualized `Infinity`. `netReturns` with
   `profitSharePct: NaN` returns `[NaN, 0]`. Negative weight −100 → score
   100; NaN weight → score NaN. Stored-state and CSV paths reject these
   today, but any future adapter calling the engine directly inherits the
   hole. Fix: finite/range guard at `evaluateStrategy` entry (returns
   finite and > −1, weights finite ≥ 0 with total > 0, leverage/share
   finite or null) returning ineligible with reason "invalid numeric input".

7. **Future-dated and length-mismatched series are accepted by the engine.**
   Probes: last date in 2027 and 10 dates vs 120 returns both score 94,
   eligible. `state.ts:103-108` blocks mismatch/unsorted but not future
   dates; `quality.ts:56-59` stale check only fires for old dates.
   Fix: flag dates after `now` (+1 day tolerance) as invalid/stale.

8. **Return magnitude ceiling is very loose upstream** (`r > 100` rejected,
   i.e. +10000% per period allowed, `state.ts:108`). Extreme-period penalty
   (−10) is the only brake; a single +500% day can dominate annualized
   return (component clamps at +50% annualized, `scoring.ts:80`, which
   limits score impact). Acceptable, note only.

## Test coverage documented

`tests/engine.test.ts` scoring-relevant: metrics drawdown/duration/profit
factor; HWM profit share; correlation overlap; severe drawdown+leverage
ineligible; summary-only + simulated ineligible; stale ineligible; weights
configurable; allocation gates ($10 caps, nothing qualifies, unknown
minimum, fixed costs, provider state, cluster cap, portfolio drawdown);
risk alerts; CSV validation; backtest no-look-ahead; state validation
rejects forged verification. Not covered: unknown leverage, unknown profit
share on gross basis, tie determinism, summary-ROI period scaling,
confidence masking, non-finite direct inputs, future dates, concentrated/
extreme penalty unit cases, deterministic hand-computed score fixture.

## Tests run

- `node --test tests/engine.test.ts` (Node v24.22.1, clean clone at
  `5b82309`): **29 pass, 0 fail**, ~511 ms.
- Ad-hoc probes above: run against the same clone with deterministic
  fixtures (120 daily points, drift 0.002, amp 0.01, `DEFAULT_POLICY`,
  now 2026-10-24). Probe script was scratch only, not committed.
- Full suite (`pnpm test`), typecheck, and build: **NOT RUN** (audit scope
  was scoring; engine suite plus probes were the relevant checks).

## Recommended next improvement (reproducible, narrow)

**Scoring-input validation + deterministic ranking** — one PR, no weight or
policy-default changes:

Before: unknown leverage / unknown gross profit share can be eligible
(score 94 probes); ties follow input order; NaN input can be eligible if
validation is bypassed.
After: those cases are ineligible with explicit reasons; ties break by
confidence → history points → strategyId; non-finite/out-of-range inputs
are rejected at engine entry with a reason, never a NaN score.

Proposed tests (add to `tests/engine.test.ts`):
- valid fixture hand-computed score (deterministic expected components);
- `maxLeverage: null` → ineligible, reason mentions leverage unknown;
- gross basis + `profitSharePct: null` → ineligible, reason mentions fees;
- NaN / Infinity / −1.5 return, NaN weight, negative weight, zero total
  weight → ineligible, score finite;
- simulated series + official observation, and official series + simulated
  observation → both ineligible without `allowSimulated`;
- drawdown/leverage/profit-share exactly at cap (eligible) vs cap+ε
  (ineligible);
- tie: identical strategies in both input orders → same ranked order;
- summary ROI 40% over 30d vs 3650d → different netReturn points;
- future-dated last return → ineligible/flagged;
- concentrated gains and extreme period fixtures → −10 penalties present.

Rollback: revert the single PR; no data migration, no config change,
scores for fully-recorded strategies unchanged except tie order and the
two unknown-field gates (which only remove eligibility).

## Remaining / not claimed

Improvement is proposed, not implemented. No merge, deployment, live
trading, copy activation, transfer, or production change is authorized by
this audit. Leonard approval required before implementation PR merges.
