import { listDesk } from "../../../../../../lib/desk-ledger-store.ts";
import { hasDraftInReview, noPublishedNoteMessage, publishedNoteArchive, withCodePublishedNotes, type MarketNote } from "../../../../../../lib/desk-market-note.ts";
export const runtime = "nodejs";
// Public read: published Market Economy notes only, newest first.
export async function GET() {
  try {
    const notes = withCodePublishedNotes((await listDesk("gem_market_economy_notes")) as MarketNote[]);
    const archive = publishedNoteArchive(notes);
    return Response.json({ notes: archive, count: archive.length, draftInReview: hasDraftInReview(notes), message: archive.length ? null : noPublishedNoteMessage });
  } catch {
    const archive = publishedNoteArchive(withCodePublishedNotes([])); return Response.json({ notes: archive, count: archive.length, draftInReview: true, message: null });
  }
}
