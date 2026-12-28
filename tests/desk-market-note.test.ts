import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  canTransitionNote,
  hasDraftInReview,
  latestPublishedNote,
  nextNoteStatus,
  noPublishedNoteMessage,
  noteChecklist,
  noteReadyForReview,
  publishedNoteArchive,
  telegramDryRunPack,
  telegramPreview,
  type MarketNote,
} from "../lib/desk-market-note.ts";

const filled: MarketNote = {
  note_date: "2026-12-26",
  country: "Nigeria",
  economy: "Admin-filled real reading",
  liquidity: "Admin-filled real reading",
  liquidation_risk: "Admin-filled real reading",
  chart_insight: "Admin-filled real reading",
  decision: "watch",
  status: "draft",
};

test("note flow is draft to review to approved to published only", () => {
  assert.equal(nextNoteStatus("draft"), "review");
  assert.equal(nextNoteStatus("review"), "approved");
  assert.equal(nextNoteStatus("approved"), "published");
  assert.equal(nextNoteStatus("published"), null);
  assert.ok(canTransitionNote("draft", "review"));
  assert.ok(!canTransitionNote("draft", "published"));
  assert.ok(!canTransitionNote("review", "published"));
});

test("checklist needs real readings; blank and template prompts block review", () => {
  assert.ok(noteReadyForReview(filled));
  assert.ok(!noteReadyForReview({ ...filled, economy: "" }));
  assert.ok(!noteReadyForReview({ ...filled, liquidity: "Check liquidity depth, spread, volume" }));
  assert.ok(!noteReadyForReview({ ...filled, country: null }));
  assert.ok(!noteReadyForReview({ ...filled, decision: "buy" }));
  assert.equal(noteChecklist(filled).filter((i) => i.done).length, 7);
});

test("telegram preview is dry-run from approved note only", () => {
  assert.equal(telegramPreview(filled), null);
  assert.equal(telegramPreview({ ...filled, status: "review" }), null);
  const preview = telegramPreview({ ...filled, status: "approved" });
  assert.match(preview ?? "", /Guardian decision: WATCH/);
  assert.match(preview ?? "", /Root 7PSOT6/);
  assert.match(preview ?? "", /No guaranteed profit/);
});

test("public note is latest published only, honest empty state otherwise", () => {
  const notes = [
    filled,
    { ...filled, note_date: "2026-12-25", status: "published" },
    { ...filled, note_date: "2026-12-24", status: "published" },
  ];
  assert.equal(latestPublishedNote(notes)?.note_date, "2026-12-25");
  assert.equal(latestPublishedNote([filled]), null);
  assert.ok(hasDraftInReview([filled]));
  assert.match(noPublishedNoteMessage, /No published Market Economy note yet/);
});

test("desk and admin render the daily-note flow without posting", () => {
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  const admin = readFileSync("src/components/desk-admin.tsx", "utf8");
  assert.match(desk, /Market Economy daily note/);
  assert.match(desk, /draft → review → approved → published/);
  assert.match(admin, /Market Economy daily note — draft → review → approved → published/);
  assert.match(admin, /Telegram dry-run pack \(approved note only — manual post, nothing automatic\)/);
  assert.match(admin, /No invented market data/);
});

test("archive is published-only newest first with safe fields", () => {
  const notes=[filled,{...filled,note_date:"2026-12-24",status:"published",id:"x"},{...filled,note_date:"2026-12-26",status:"published"},{...filled,status:"approved"}];
  const a=publishedNoteArchive(notes as MarketNote[]);
  assert.equal(a.length,2); assert.equal(a[0].note_date,"2026-12-26");
  assert.ok(!("id" in a[1])); assert.equal(publishedNoteArchive([filled]).length,0);
});
test("dry-run pack only from approved complete note, manual posting", () => {
  assert.equal(telegramDryRunPack(filled),null);
  assert.equal(telegramDryRunPack({...filled,status:"approved",economy:""}),null);
  const pack=telegramDryRunPack({...filled,status:"approved"});
  assert.ok(pack?.dryRun); assert.match(pack?.posting??"",/manual-only/);
  assert.ok(pack?.checklistComplete); assert.ok(pack?.withinTelegramLimit);
  assert.match(pack?.telegramText??"",/Root 7PSOT6/);
});
test("code-published Market Economy note 2026-12-28 sourced watch", async () => {
  const { codePublishedMarketNotes, withCodePublishedNotes } = await import("../lib/desk-market-note.ts");
  assert.equal(codePublishedMarketNotes[0].status, "published");
  assert.equal(codePublishedMarketNotes[0].decision, "watch");
  assert.match(codePublishedMarketNotes[0].economy, /FOREX\.com.*2026-12-28/);
  assert.match(codePublishedMarketNotes[0].liquidation_risk, /unknown/);
  assert.equal(publishedNoteArchive(withCodePublishedNotes([]))[0].note_date, "2026-12-28");
});
