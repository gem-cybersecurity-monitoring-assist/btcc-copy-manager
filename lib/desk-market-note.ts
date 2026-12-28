// GEM Crypto Desk Market Economy daily-note flow.
// Leonard's expert order: economy -> liquidity -> liquidation risk ->
// chart insight -> Guardian decision (trade / watch / no-trade).
// No invented market data: fields stay blank/template until Leonard/admin
// fills real readings. Telegram preview is dry-run text only, generated
// from an approved note; nothing posts from here.
export type NoteStatus = "draft" | "review" | "approved" | "published";
export type GuardianDecision = "trade" | "watch" | "no-trade";
export type NoteCountry = "Nigeria" | "USA" | "Global";
export type MarketNote = {
  id?: string;
  note_date: string;
  country: string | null;
  economy: string;
  liquidity: string;
  liquidation_risk: string;
  chart_insight: string;
  decision: string;
  evidence_url?: string | null;
  status: string;
  created_at?: string;
};
export const noteCountries: NoteCountry[] = ["Nigeria", "USA", "Global"];
export const guardianDecisions: GuardianDecision[] = ["watch", "trade", "no-trade"];
export const noteFlow: NoteStatus[] = ["draft", "review", "approved", "published"];

const NEXT: Record<string, NoteStatus | null> = {
  draft: "review",
  review: "approved",
  approved: "published",
  published: null,
};
export function nextNoteStatus(status: string): NoteStatus | null {
  return NEXT[status] ?? null;
}
export function canTransitionNote(from: string, to: string): boolean {
  return NEXT[from] === to;
}

// Template prompts from the old generator are not real readings; a field
// still holding a prompt counts as not filled.
const TEMPLATE_PROMPTS = [
  "check country economy",
  "check liquidity",
  "check crowded leverage",
  "chart only after",
];
function filled(value: string | null | undefined): boolean {
  const v = (value ?? "").trim().toLowerCase();
  return v.length > 0 && !TEMPLATE_PROMPTS.some((p) => v.startsWith(p));
}
export type NoteChecklistItem = { key: string; label: string; done: boolean };
export function noteChecklist(note: Partial<MarketNote>): NoteChecklistItem[] {
  return [
    { key: "date", label: "Note date set", done: Boolean(note.note_date) },
    { key: "country", label: "Country selected (Nigeria / USA / Global)", done: noteCountries.includes(note.country as NoteCountry) },
    { key: "economy", label: "Economy reading filled with real data", done: filled(note.economy) },
    { key: "liquidity", label: "Liquidity reading filled with real data", done: filled(note.liquidity) },
    { key: "liquidation", label: "Liquidation risk reading filled with real data", done: filled(note.liquidation_risk) },
    { key: "chart", label: "Chart insight filled after economy/liquidity/liquidation", done: filled(note.chart_insight) },
    { key: "decision", label: "Guardian decision set (trade / watch / no-trade)", done: guardianDecisions.includes(note.decision as GuardianDecision) },
  ];
}
export function noteReadyForReview(note: Partial<MarketNote>): boolean {
  return noteChecklist(note).every((item) => item.done);
}

// Dry-run preview only. Approved (or published) notes only; a draft or
// in-review note must never become a Telegram post.
export function telegramPreview(note: MarketNote): string | null {
  if (note.status !== "approved" && note.status !== "published") return null;
  if (!noteReadyForReview(note)) return null;
  return [
    `GEM Crypto Desk — Market Economy note ${note.note_date} (${note.country})`,
    `Economy: ${note.economy}`,
    `Liquidity: ${note.liquidity}`,
    `Liquidation risk: ${note.liquidation_risk}`,
    `Chart insight: ${note.chart_insight}`,
    `Guardian decision: ${note.decision.toUpperCase()}`,
    "Test and understand first. $10 test rule, 20-trade proof gate. No guaranteed profit. Official links only — admins never DM first.",
    "Root 7PSOT6",
  ].join("\n");
}

export function latestPublishedNote(notes: MarketNote[]): MarketNote | null {
  const published = notes
    .filter((n) => n.status === "published")
    .sort((a, b) => String(b.note_date).localeCompare(String(a.note_date)));
  return published[0] ?? null;
}
export function hasDraftInReview(notes: MarketNote[]): boolean {
  return notes.some((n) => n.status === "draft" || n.status === "review" || n.status === "approved");
}
// Leonard approved publishing via code/PR/deploy 2026-12-28 (instead of
// owner-only admin taps). Readings below are sourced, dated and labelled;
// unknown layers stay unknown — never invented.
export const codePublishedMarketNotes: MarketNote[] = [
  {
    note_date: "2026-12-28",
    country: "Global",
    economy:
      "FOREX.com market analysis checked 2026-12-28: markets weighing 2027 central-bank policy expectations, AI-related disruption and tariff/geopolitical risk to growth and inflation; US Core PCE/final GDP and BOJ guidance flagged as key events that week (BOJ had raised its policy rate to 1.50% at its December meeting, per FOREX.com). Source: https://www.forex.com/ie/news-and-analysis/could-late-november-support-zones-set-the-stage-for-a-santa-rally/",
    liquidity:
      "Holiday-thinned liquidity could amplify moves as risk assets attempt to extend their rebound (FOREX.com, checked 2026-12-28). Real tape 2026-12-27 (Coinbase Exchange public feed, GEM signal display): SOL-USD 15:28 WAT $60.30 buy flow 61%; XRP-USD 15:29 WAT $0.80190 buy 55%; DOGE-USD 15:53 WAT $0.04862 buy 47% (thinner); ADA-USD 15:58 WAT $0.12646 buy 55%. Mixed flow, no one-way rush. Not our orders, not our PnL.",
    liquidation_risk:
      "Liquidation clusters unknown — not checked, not guessed. Unknown is treated as risk, not as safe. Guardian: $10 test cap only, unknown risk blocks eligible, no live activation.",
    chart_insight:
      "FOREX.com chart watch checked 2026-12-28: DXY testing major resistance 106.60–107.00 (four-year descending resistance + weekly overbought); US index November support zones pivotal (Dow 47,600, Nasdaq 24,800, S&P 500 6,880). BTC Donchian 2026-12-27: no breakout (close 49,612.5 vs prior-480h close-high 50,918.4, OKX public 09:55 WAT). Paper/virtual only — not earnings. 20-trade proof gate not met.",
    decision: "watch",
    status: "published",
    evidence_url:
      "https://www.forex.com/ie/news-and-analysis/could-late-november-support-zones-set-the-stage-for-a-santa-rally/",
  },
];
export function withCodePublishedNotes(notes: MarketNote[]): MarketNote[] {
  const keys = new Set(notes.filter((n) => n.status === "published").map((n) => `${n.note_date}|${n.country}`));
  return [...notes, ...codePublishedMarketNotes.filter((n) => !keys.has(`${n.note_date}|${n.country}`))];
}
export const noPublishedNoteMessage =
  "No published Market Economy note yet — today's draft is in review. Nothing is posted until Leonard approves real readings.";

// Public archive: published notes only, newest first, safe fields only.
export function publishedNoteArchive(notes: MarketNote[], limit = 30) {
  return notes
    .filter((n) => n.status === "published")
    .sort((a, b) => String(b.note_date).localeCompare(String(a.note_date)))
    .slice(0, Math.max(0, limit))
    .map((n) => ({ note_date: n.note_date, country: n.country, economy: n.economy, liquidity: n.liquidity, liquidation_risk: n.liquidation_risk, chart_insight: n.chart_insight, decision: n.decision, status: n.status }));
}

// Approval-to-Telegram dry-run pack: everything Leonard reviews before any
// manual post. Approved/published + complete readings only; never posts.
export function telegramDryRunPack(note: MarketNote) {
  const preview = telegramPreview(note);
  if (!preview) return null;
  const checklist = noteChecklist(note);
  return {
    dryRun: true as const,
    posting: "manual-only — nothing posts automatically; Leonard approves the exact text first",
    noteDate: note.note_date,
    country: note.country,
    decision: note.decision,
    status: note.status,
    checklist,
    checklistComplete: checklist.every((i) => i.done),
    telegramText: preview,
    characterCount: preview.length,
    withinTelegramLimit: preview.length <= 4096,
    archivePath: "/desk/market-notes",
  };
}
