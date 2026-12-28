import { listDesk } from "../../../../../lib/desk-ledger-store.ts";
import { hasDraftInReview, latestPublishedNote, noPublishedNoteMessage, withCodePublishedNotes, type MarketNote } from "../../../../../lib/desk-market-note.ts";
export const runtime = "nodejs";
// Public read: latest PUBLISHED Market Economy note only. Draft/review/
// approved notes never leave the owner ledger; only their existence is
// signalled so the Desk can say honestly that a draft is in review.
export async function GET() {
  try {
    const notes = withCodePublishedNotes((await listDesk("gem_market_economy_notes")) as MarketNote[]);
    const note = latestPublishedNote(notes);
    if (!note) return Response.json({ note: null, draftInReview: hasDraftInReview(notes), message: noPublishedNoteMessage });
    const { note_date, country, economy, liquidity, liquidation_risk, chart_insight, decision, status } = note;
    return Response.json({ note: { note_date, country, economy, liquidity, liquidation_risk, chart_insight, decision, status }, draftInReview: hasDraftInReview(notes) });
  } catch {
    const note = latestPublishedNote(withCodePublishedNotes([])); const { note_date, country, economy, liquidity, liquidation_risk, chart_insight, decision, status } = note!; return Response.json({ note: { note_date, country, economy, liquidity, liquidation_risk, chart_insight, decision, status }, draftInReview: true });
  }
}
