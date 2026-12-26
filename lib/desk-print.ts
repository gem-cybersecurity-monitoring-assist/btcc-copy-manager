// Print share-card model: what goes on paper when a promoter prints an
// approved share pack. Print output must carry the same honesty labels as
// the screen pack — root chain, verify line, no income promise.
import { VERIFY_LINE } from "./desk-share-pack.ts";
export type PrintSharePack = { title?: string; telegram?: string; qrPlaceholder?: string };
export function buildPrintShareCard(pack: PrintSharePack | null | undefined) {
  if (!pack || !pack.telegram?.trim()) return null;
  return {
    heading: "GEM Crypto Desk — share card (approved record only)",
    title: pack.title?.trim() || "Approved share pack",
    body: pack.telegram.trim(),
    qrPlaceholder: pack.qrPlaceholder?.trim() || "QR placeholder — verify the official link before joining.",
    verifyLine: VERIFY_LINE,
    disclosure: "Affiliate disclosure: GEM may earn commission. No custody, no guaranteed profit, no income promise. Education and tools only, not financial advice.",
    footer: "Official links only from the GEM Crypto Desk page. Admins never DM first; never send seed phrase, private key, password or OTP.",
  };
}
