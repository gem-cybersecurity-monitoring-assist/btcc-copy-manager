// GEM Market Economy — Forex.com-style economic calendar/chart.
// Leonard approved rebuild+publish live 2026-12-28. Every value sourced
// and dated; unknown stays blank (—), never invented. Paper is not earnings.
export type Impact = "High" | "Medium" | "Low" | "Holiday";
export type EconEvent = {
  date: string; timeWat: string; currency: string; impact: Impact;
  event: string; actual: string; forecast: string; previous: string;
  read: string;
};
export const calendarCheckedAt = "2026-12-28 (Africa/Lagos)";
export const calendarSources = [
  { label: "ActionForex Eco Data 12/28/26", href: "https://www.actionforex.com/economic-calendar/665170-eco-data-12-28-26/" },
  { label: "Finobird calendar 2026-12-28", href: "https://finobird.com/calendar/economic/analysis/year-end-positioning-in-focus-cftc-data-u-s-trade-and-fed-balance-sheet-2026-12-28/" },
  { label: "OpticAlpha US calendar", href: "https://opticalpha.net/data/economic-calendar" },
  { label: "BEA GDP/PCE releases", href: "https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-3rd" },
  { label: "FOREX.com analysis (chart/liquidity)", href: "https://www.forex.com/ie/news-and-analysis/could-late-november-support-zones-set-the-stage-for-a-santa-rally/" },
];
export const todayEvents: EconEvent[] = [
  { date: "Mon 28 Dec", timeWat: "00:50", currency: "JPY", impact: "Low", event: "Industrial Production m/m (Nov, prelim)", actual: "0.20%", forecast: "1.30%", previous: "-1.40%", read: "Miss — Japan output weaker than expected." },
  { date: "Mon 28 Dec", timeWat: "00:50", currency: "JPY", impact: "Low", event: "Retail Trade y/y (Nov)", actual: "2.20%", forecast: "2.70%", previous: "3.60%", read: "Miss — spending cooling." },
  { date: "Mon 28 Dec", timeWat: "All day", currency: "GBP/CAD/AUD/NZD", impact: "Holiday", event: "Bank Holiday (Boxing Day observed)", actual: "—", forecast: "—", previous: "—", read: "Thin liquidity — moves can exaggerate." },
  { date: "Mon 28 Dec", timeWat: "14:30", currency: "USD", impact: "Medium", event: "Goods Trade Balance (Nov, advance)", actual: "-162.7B", forecast: "-145.7B", previous: "-149.7B", read: "Big miss — deficit widened $13.0B; drag on Q4 GDP tracking." },
  { date: "Mon 28 Dec", timeWat: "14:30", currency: "USD", impact: "Low", event: "Wholesale Inventories m/m (Nov, prelim)", actual: "0.20%", forecast: "0.50%", previous: "1.00%", read: "Below forecast." },
  { date: "Mon 28 Dec", timeWat: "14:30", currency: "USD", impact: "Medium", event: "Retail Inventories ex Autos (Nov, advance)", actual: "-0.30%", forecast: "—", previous: "0.50%", read: "Inventories fell; no consensus published." },
  { date: "Mon 28 Dec", timeWat: "16:30", currency: "USD", impact: "Low", event: "Dallas Fed Manufacturing Index (Dec)", actual: "-1.9", forecast: "5.0", previous: "6.8", read: "Miss — first negative since April; production component rose." },
  { date: "Mon 28 Dec", timeWat: "17:30 / 19:00", currency: "USD", impact: "Medium", event: "Treasury auctions: $69B 2-yr, $70B 5-yr notes", actual: "—", forecast: "—", previous: "—", read: "$183B supply Mon–Tue into thin holiday trading; 10-yr above 5%." },
  { date: "Mon 28 Dec", timeWat: "21:30", currency: "USD", impact: "Medium", event: "CFTC speculative net positions (S&P/Nasdaq/Gold/Oil/EUR)", actual: "—", forecast: "—", previous: "S&P -46.2K · Nasdaq 22.3K · Gold 168.6K · Oil 28.8K", read: "Positioning only; EUR expected bearish. Actual not yet published." },
  { date: "Mon 28 Dec", timeWat: "22:30", currency: "USD", impact: "Medium", event: "Fed Balance Sheet", actual: "—", forecast: "—", previous: "6,750B", read: "Liquidity backdrop; actual pending at check." },
];
export const weekEvents: EconEvent[] = [
  { date: "Tue 29 Dec", timeWat: "15:00", currency: "USD", impact: "Low", event: "House Price Index m/m + S&P/CS Composite-20 y/y (Oct)", actual: "—", forecast: "0.1% · 2.4%", previous: "0.0% · 2.6%", read: "Housing cooling slowly." },
  { date: "Tue 29 Dec", timeWat: "19:00", currency: "USD", impact: "Medium", event: "Treasury auction: $44B 7-yr note", actual: "—", forecast: "—", previous: "—", read: "Last coupon auction of 2026." },
  { date: "Wed 30 Dec", timeWat: "20:00", currency: "USD", impact: "High", event: "FOMC Meeting Minutes (8–9 Dec meeting)", actual: "—", forecast: "—", previous: "Rate raised to 4.00–4.25%", read: "Main event of the week — reasoning on inflation vs 2% goal, 2027 hike path." },
  { date: "Wed 30 Dec", timeWat: "—", currency: "USD/CNY", impact: "Medium", event: "Chicago PMI (Dec) · China official PMIs (Dec)", actual: "—", forecast: "Chicago 56.7 · China mfg 49.5", previous: "57.4 · 49.4", read: "China manufacturing expected 3rd month of contraction." },
  { date: "Thu 31 Dec", timeWat: "14:30", currency: "USD", impact: "Medium", event: "Initial Jobless Claims (week ended 26 Dec)", actual: "—", forecast: "190K", previous: "181K", read: "Claims at lowest since 1969 — little hiring, almost no firing." },
  { date: "Fri 1 Jan", timeWat: "All day", currency: "All", impact: "Holiday", event: "New Year's Day — US equity/bond markets closed", actual: "—", forecast: "—", previous: "—", read: "No trading; plan, do not chase." },
];
export const economyLayers = [
  { key: "Economy", body: "US growth strong, inflation sticky: Q3 GDP +4.3% annualised (BEA third estimate, 23 Dec), core PCE +3.4% y/y in November — highest since Nov 2023 — Fed raised to 4.00–4.25% on 8–9 Dec with more 2027 hikes projected. Today: goods deficit blew out to -$162.7B vs -$145.7B forecast; Dallas Fed -1.9 vs 5.0 forecast. Growth/inflation mix keeps rates high." },
  { key: "Liquidity", body: "Holiday-thinned: UK/Canada/Australia/NZ closed today, $183B Treasury supply Mon–Tue, 10-year yield above 5%. FOREX.com: thin liquidity can amplify moves. Real tape 27 Dec (Coinbase public feed): mixed buy flow 47–61% across SOL/XRP/DOGE/ADA — no one-way rush. Not our orders, not our PnL." },
  { key: "Liquidation risk", body: "Liquidation clusters unknown — not checked, not guessed. Unknown is treated as risk, not as safe. CFTC positioning tonight is the nearest crowding read; until it prints, leverage stays capped: $10 test only, unknown blocks eligible." },
  { key: "Chart insight", body: "FOREX.com chart watch: DXY testing major resistance 106.60–107.00; US index November support pivotal (Dow 47,600 · Nasdaq 24,800 · S&P 500 6,880). BTC Donchian 27 Dec: no breakout (close 49,612.5 vs prior-480h high 50,918.4). Paper/virtual only — not earnings." },
  { key: "Guardian decision", body: "WATCH. No high-impact release today, but trade/Dallas misses + thin liquidity + Wednesday FOMC minutes = wait for proof. $10 test cap, 20 closed trades net positive after fees before any scale, no live activation, no public auto-copy, GEM holds no custody." },
];
export function impactClass(i: Impact): string { return i.toLowerCase(); }
export function surprise(e: EconEvent): string {
  if (e.actual === "—" || e.forecast === "—") return "—";
  const a = parseFloat(e.actual.replace(/[^0-9.\-]/g, ""));
  const f = parseFloat(e.forecast.replace(/[^0-9.\-]/g, ""));
  if (Number.isNaN(a) || Number.isNaN(f)) return "—";
  if (a === f) return "In line";
  return a > f ? "Above forecast" : "Below forecast";
}
