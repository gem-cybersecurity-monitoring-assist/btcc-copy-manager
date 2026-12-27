// Digital identity trust wall — homepage first screen.
// Honesty rule: items Leonard stated on voice 2026-12-27 that we have not
// independently verified live are labelled "Leonard-stated", never shown as
// platform-verified. No NFT value, income or eligibility promise.
export const IDENTITY_ITEMS = [
  { id: "base", platform: "Base · Coinbase Wallet", handle: "allianceforward.base.eth", detail: "Base name + NFT held in the GEM Base wallet — onchain identity badge.", status: "Leonard-stated 2026-12-27; live wallet check pending", href: "https://www.coinbase.com/ens/allianceforward.base.eth" },
  { id: "phantom", platform: "Phantom", handle: "Verified Phantom account", detail: "Verified account; Predict live preview runs on the same 15-minute markets Phantom shows (Kalshi).", status: "Leonard-stated verified 2026-12-27", href: "https://phantom.com" },
  { id: "farcaster", platform: "Farcaster", handle: "2 voting NFTs", detail: "Community voting: which trader, which market, which country next; promoter/captain eligibility.", status: "Leonard-stated 2026-12-27; live check pending", href: "https://farcaster.xyz" },
  { id: "x", platform: "X", handle: "@GemFirmassist", detail: "Official GEM X account. Verify every other handle against this page.", status: "On record since 2026-12-05", href: "https://x.com/GemFirmassist" },
] as const;

export const WHO_WE_ARE =
  "GEM Crypto Desk by GEM Cybersecurity-Monitoring Assist: one automated earning flow — live market preview, signal check, trader scorecard, Guardian $10 test first, proof receipts, root promoter code. Security and privacy attached, genuine benefit, no false-hope hook. Know who we are first, then explore.";

export type DeskCountry = "NG" | "US";
export const COUNTRY_STORAGE_KEY = "gem-desk-country";
export const COUNTRIES: Record<DeskCountry, { label: string; language: string; rules: string; payment: string; detailHref: string }> = {
  NG: {
    label: "Nigeria",
    language: "Plain English first; Pidgin explanations only when reviewed.",
    rules: "Confirm your own lawful funding route and venue eligibility before any deposit. Never use another person's bank, card or account. Borrowed money is never trading money.",
    payment: "Naira/dollar moves, transfer delays and fees change the real result — $10 test first, understand before scaling.",
    detailHref: "/desk/countries/nigeria",
  },
  US: {
    label: "USA",
    language: "Plain U.S. English, affiliate disclosure and risk warning on every share.",
    rules: "Check state/venue eligibility, tax records and your own bank/card rules before funding. No VPN or false residency to bypass restrictions.",
    payment: "Crypto is volatile; leverage can liquidate quickly. Education/tools only, not financial advice.",
    detailHref: "/desk/countries/usa",
  },
};
export function parseCountry(v: string | null | undefined): DeskCountry {
  return v === "US" ? "US" : "NG";
}
