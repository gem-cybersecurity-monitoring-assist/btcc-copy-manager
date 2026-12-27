// Final app architecture — defined 2026-12-27 after one-by-one service review.
// Desk front room, Copy Center control room, Signal Bot engine room.
// No custody, no public auto-copy, no launch/deposit/payout/mainnet approval.
export const FINAL_ARCHITECTURE = [
  { room: "Front room — GEM Crypto Desk", job: "Verified identity first, exact live preview, Nigeria/USA, official links. Fast door, reliable house: earn, not gamble.", handsTo: "Start / Market Economy" },
  { room: "Engine room — Crypto Signal Bot", job: "Market Economy, signal engine, surge scanner, paper executor, risk gate, Guardian, coordinator. Prediction bot labelled unwired. Paper/testnet only; mainnet needs separate Leonard approval after proof.", handsTo: "Scorecard / Guardian" },
  { room: "Safety gate — Scorecard + Guardian", job: "Unknown risk blocks PASS. $10 test first, TP60/SL30, copy-ongoing and Auto Update OFF, kill switch, 20 closed net-positive trades before scale.", handsTo: "Venue in your own account" },
  { room: "Your unified account — venues & wallets", job: "BTCC, Bitget read-only, MT5 parked, Coinbase/Base fiat route, Invo, Phantom, Farcaster monitoring. Add any money anytime without admin consent; GEM holds no custody and processes no payment.", handsTo: "Journal / Proof" },
  { room: "Control room — Copy Center", job: "Owner accounts, venue evidence, planning, journal and 20-trade gate behind sign-in.", handsTo: "Proof / Admin" },
  { room: "Proof + viral engine — ledger, root, promoters", job: "Root 7PSOT6 to child code to user. Receipt first, no receipt no claim. Human promoters and country captains; no rebate or payout percentage promised until venue confirms in writing.", handsTo: "Telegram / Desk" },
  { room: "Community mirror — Telegram", job: "GEM Crypto Desk topics and @gem_crypto_desk_bot route members back to Desk, live preview, Guardian and proof. Admins never DM first.", handsTo: "Desk" },
  { room: "Admin room — Leonard only", job: "Automatic flow, no manual customer flow. Leonard manages codes, receipts, notes, queues and approvals; public launch, deposit, float, payout and promoter terms stay deferred.", handsTo: "Guardian" },
] as const;
export const FINAL_BOUNDARY = "No custody. No public auto-copy. No guaranteed profit. Paper/virtual is not earnings. Legacy live-execution, purchase and browser-control tools are not final public app services.";
