import { listDesk } from "../../../../../../lib/desk-ledger-store.ts";
import { hasDraftInReview, noPublishedNoteMessage, publishedNoteArchive, type MarketNote } from "../../../../../../lib/desk-market-note.ts";
export const runtime = "nodejs";
// Public read: published Market Economy notes only, newest first.
export async function GET() {
  try {
    const notes = (await listDesk("gem_market_economy_notes")) as MarketNote[];
    const archive = publishedNoteArchive(notes);
    return Response.json({ notes: archive, count: archive.length, draftInReview: hasDraftInReview(notes), message: archive.length ? null : noPublishedNoteMessage });
  } catch {
    return Response.json({ notes: [], count: 0, draftInReview: true, message: noPublishedNoteMessage });
  }
}
