// GEM account flow — Leonard correction 2026-12-28, eToro video flow adapted in GEM's own build.
// eToro pattern researched: Join/Create account -> verify email -> Complete Your Profile
// (personal, experience, instruments, goal, risk, financial) -> platform home with live
// markets/traders, Main vs Virtual switch, sign-in again for returning users.
// GEM difference: GEM is not the broker/exchange. No custody, no ID/DOB/address collection
// in GEM; identity verification happens at the user's own venue/wallet. Execution and
// public auto-copy stay disabled until Leonard's gates pass.
export const ACCOUNT_FLOW_STEPS = [
  { id: "gate", title: "Create account or sign in again", body: "The app is account-first. Visitors see identity, disclosure and the live market strip; trader detail, portfolio and copy tools open after account creation. Returning users sign in again." },
  { id: "verify-email", title: "Verify your email", body: "Confirm the email link, then sign in. GEM never asks for seed phrase, private key, password or OTP in chat, Telegram or DM." },
  { id: "build-profile", title: "Build your profile in live market data", body: "Country (Nigeria, USA or other), experience, instruments, goal, risk comfort and your own venue/wallet — while the live market strip keeps moving beside the steps. No ID, date of birth or address is collected by GEM; your venue does its own verification." },
  { id: "live-desk", title: "Enter the live Desk", body: "Unified live markets, trader profiles with risk records, Guardian scorecard, watchlist and paper journal in one flow. Main Account is your authorized own-account view; Paper Account is Paper Journal, test money not earnings." },
  { id: "own-account", title: "Connect your own account", body: "Money stays in your own BTCC, Bitget, Coinbase Wallet, Phantom or other venue account. GEM holds no custody. Start only $10 with any trader, scale only after 20 closed trades net positive after fees, funding and profit-share plus review." },
] as const;
export const EXECUTION_GATE = { executionEnabled: false, publicAutoCopyEnabled: false, reason: "Order execution and public auto-copy remain disabled until legal, venue-proof, eligibility and Leonard approval gates pass." } as const;
export const PROFILE_FIELDS = ["country", "experience", "instruments", "goal", "risk", "venue"] as const;
export function profileProgress(done: Record<string, boolean>) {
  const total = PROFILE_FIELDS.length;
  const complete = PROFILE_FIELDS.filter((f) => done[f]).length;
  return { complete, total, pct: Math.round((complete / total) * 100), ready: complete === total };
}
