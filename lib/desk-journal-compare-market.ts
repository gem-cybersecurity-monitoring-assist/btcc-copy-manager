// Desk batch: paper-only journal entry form + 20-trade gate, scorecard
// compare-two-traders, Market Economy chart placeholder with honest data
// table. Paper entries are test money on this device only — never earnings,
// never sent to GEM, never a live order. Unknown market data stays blank.
import { blank, scoreTrader, type TraderProfile } from "./desk-scorecard.ts";
import { gateProgressPct } from "./desk-venues-journal.ts";

export const JOURNAL_GATE_TARGET = 20;
export const PAPER_JOURNAL_STORAGE_KEY = "gem-desk-paper-journal-v1";
export const PAPER_JOURNAL_MAX_ENTRIES = 200;

export type PaperJournalEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  source: string; // strategy / trader label, paper only
  pair: string;
  side: "long" | "short";
  status: "open" | "closed";
  grossPnlUsdt: number; // before costs; paper
  feesUsdt: number; // >= 0, deducted
  fundingUsdt: number; // signed: positive received, negative paid
  profitShareUsdt: number; // >= 0, deducted
};

export function paperNetUsdt(e: PaperJournalEntry): number {
  return round2(e.grossPnlUsdt - e.feesUsdt + e.fundingUsdt - e.profitShareUsdt);
}
function round2(n: number): number { return Math.round(n * 100) / 100; }

const SECRET_RE = /seed|private key|password|otp|mnemonic/i;
function num(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

export function validatePaperJournalEntry(input: Record<string, unknown>):
  | { ok: true; entry: PaperJournalEntry }
  | { ok: false; error: string } {
  const date = String(input.date ?? "").trim();
  const source = String(input.source ?? "").trim().slice(0, 80);
  const pair = String(input.pair ?? "").trim().toUpperCase().slice(0, 20);
  const side = input.side === "short" ? "short" : input.side === "long" ? "long" : null;
  const status = input.status === "closed" ? "closed" : input.status === "open" ? "open" : null;
  const gross = num(input.grossPnlUsdt); const fees = num(input.feesUsdt);
  const funding = num(input.fundingUsdt); const share = num(input.profitShareUsdt);
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const dObj = dm ? new Date(Date.UTC(+dm[1], +dm[2] - 1, +dm[3])) : null;
  if (!dObj || dObj.getUTCFullYear() !== +dm![1] || dObj.getUTCMonth() !== +dm![2] - 1 || dObj.getUTCDate() !== +dm![3] || dObj.getTime() > Date.now())
    return { ok: false, error: "Enter a valid past date (YYYY-MM-DD)." };
  if (source.length < 2) return { ok: false, error: "Name the paper source/strategy (2+ characters)." };
  if (SECRET_RE.test(source) || SECRET_RE.test(pair)) return { ok: false, error: "Never enter seed phrase, private key, password or OTP in the journal." };
  if (!/^[A-Z0-9]{3,15}(\/[A-Z0-9]{2,10})?$/.test(pair)) return { ok: false, error: "Enter a pair like BTCUSDT." };
  if (!side) return { ok: false, error: "Pick long or short." };
  if (!status) return { ok: false, error: "Pick open or closed." };
  if (gross == null || fees == null || funding == null || share == null)
    return { ok: false, error: "Gross PnL, fees, funding and profit-share must all be numbers — unknown costs stay out until known, never guessed as zero silently; enter 0 only when truly zero." };
  if (fees < 0 || share < 0) return { ok: false, error: "Fees and profit-share are costs: enter them as positive amounts." };
  if ([gross, fees, funding, share].some((n) => Math.abs(n) > 1_000_000)) return { ok: false, error: "Amounts look unrealistic for a paper journal — check them." };
  const id = typeof input.id === "string" && input.id ? input.id.slice(0, 64)
    : `paper-${date}-${pair}-${Math.abs(Math.round(gross * 100))}-${status}`;
  return { ok: true, entry: { id, date, source, pair, side, status, grossPnlUsdt: gross, feesUsdt: fees, fundingUsdt: funding, profitShareUsdt: share } };
}

export function parsePaperJournal(raw: string | null): PaperJournalEntry[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    const out: PaperJournalEntry[] = []; const seen = new Set<string>();
    for (const item of v.slice(0, PAPER_JOURNAL_MAX_ENTRIES)) {
      if (item && typeof item === "object") {
        const r = validatePaperJournalEntry(item as Record<string, unknown>);
        if (r.ok && !seen.has(r.entry.id)) { seen.add(r.entry.id); out.push(r.entry); }
      }
    }
    return out;
  } catch { return []; }
}

export type PaperJournalSummary = {
  open: number; closed: number; target: number; remaining: number; pct: number;
  netClosedUsdt: number; gateMet: boolean; label: string; message: string;
};
export function summarizePaperJournal(entries: PaperJournalEntry[]): PaperJournalSummary {
  entries = [...new Map(entries.map((e) => [e.id, e])).values()];
  const closedEntries = entries.filter((e) => e.status === "closed");
  const closed = closedEntries.length;
  const net = round2(closedEntries.reduce((s, e) => s + paperNetUsdt(e), 0));
  const gateMet = closed >= JOURNAL_GATE_TARGET && net > 0;
  return {
    open: entries.length - closed, closed, target: JOURNAL_GATE_TARGET,
    remaining: Math.max(0, JOURNAL_GATE_TARGET - closed),
    pct: gateProgressPct(closed, JOURNAL_GATE_TARGET),
    netClosedUsdt: net, gateMet,
    label: "Test money — paper journal, not earnings",
    message: gateMet
      ? `20-trade gate met on paper: ${closed}/${JOURNAL_GATE_TARGET} closed, net ${net} USDT after fees, funding and profit-share. Scale still needs Leonard review — paper proof is not a live-trading approval.`
      : `Testing — not proven: ${closed}/${JOURNAL_GATE_TARGET} closed (${Math.max(0, JOURNAL_GATE_TARGET - closed)} to go), net closed ${net} USDT after fees, funding and profit-share. Scale is discussed only at 20/20 net positive plus Leonard review.`,
  };
}

// --- Scorecard compare two traders -------------------------------------------
export type CompareRow = { field: string; a: string; b: string; better: "a" | "b" | "tie" | "unknown"; note: string };
function cmp(field: string, av: number | null, bv: number | null, suffix: string, lowerBetter: boolean, note: string): CompareRow {
  let better: CompareRow["better"] = "unknown";
  if (av != null && bv != null) better = av === bv ? "tie" : (lowerBetter ? av < bv : av > bv) ? "a" : "b";
  return { field, a: blank(av, suffix), b: blank(bv, suffix), better, note };
}
export function compareTraders(a: TraderProfile, b: TraderProfile): { rows: CompareRow[]; verdictA: string; verdictB: string; summary: string } {
  const rows = [
    cmp("Drawdown", a.drawdownPct, b.drawdownPct, "%", true, "Lower is safer; unknown blocks PASS."),
    cmp("Leverage", a.leverageMax, b.leverageMax, "x", true, "Lower is safer; unknown blocks PASS."),
    cmp("Follower PnL", a.followerPnlUsdt, b.followerPnlUsdt, " USDT", false, "Higher means copiers made more; unknown blocks PASS."),
    cmp("Profit-share", a.profitSharePct, b.profitSharePct, "%", true, "Lower leaves more with followers; unknown blocks PASS."),
    cmp("History", a.historyDays, b.historyDays, " days", false, "Longer history, more evidence; under 90 days stays WATCH."),
  ];
  const va = scoreTrader(a); const vb = scoreTrader(b);
  const unknownRows = rows.filter((r) => r.better === "unknown").length;
  const summary = a === b
    ? "Pick two different traders to compare."
    : unknownRows > 0
      ? `No winner declared: ${unknownRows} field(s) unknown on one side — unknown risk is never scored as safe. Verdicts: ${a.name} ${va.verdict}, ${b.name} ${vb.verdict}. Compare is education only; nothing activates from here.`
      : `All fields known. Verdicts: ${a.name} ${va.verdict}, ${b.name} ${vb.verdict}. Even a PASS means Guardian $10 cap and Leonard approval before any activation.`;
  return { rows, verdictA: `${va.verdict} — ${va.reasons.join("; ")}`, verdictB: `${vb.verdict} — ${vb.reasons.join("; ")}`, summary };
}

// --- Market Economy chart placeholder + honest data table --------------------
export type MarketEconomyNoteLike = {
  note_date?: string; country?: string; decision?: string;
  economy?: string; liquidity?: string; liquidation_risk?: string; chart_insight?: string;
} | null | undefined;
export type MarketEconomyRow = { layer: string; value: string; source: string; status: "published" | "not-published" };
export function marketEconomyTable(note: MarketEconomyNoteLike): { rows: MarketEconomyRow[]; chart: { series: number[]; label: string; message: string } } {
  const layers: Array<[string, string | undefined]> = [
    ["Economy", note?.economy], ["Liquidity", note?.liquidity],
    ["Liquidation risk", note?.liquidation_risk], ["Chart insight", note?.chart_insight],
    ["Guardian decision", note?.decision ? String(note.decision).toUpperCase() : undefined],
  ];
  const rows = layers.map(([layer, value]) => value
    ? { layer, value: String(value), source: `Published Market Economy note${note?.note_date ? ` ${note.note_date}` : ""}${note?.country ? ` (${note.country})` : ""}`, status: "published" as const }
    : { layer, value: "unknown — not published, not guessed", source: "No published note value", status: "not-published" as const });
  return {
    rows,
    chart: {
      series: [],
      label: "Chart placeholder — no live chart data connected",
      message: "No chart is drawn from invented numbers. The chart layer stays a labelled placeholder until a verified data source is connected and Leonard approves it; the honest table above is the record.",
    },
  };
}
