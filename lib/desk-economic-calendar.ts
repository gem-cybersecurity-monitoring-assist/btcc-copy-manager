// GEM Crypto Desk — Economic Market Chart (FOREX.com style, stated out).
// Real sourced readings only, checked 2026-12-28. Actual stays "—" until
// release; unknown is never guessed. Paper/virtual only — not earnings.
export type Impact = "High" | "Medium" | "Low" | "Holiday";
export type EconEvent = {
  day: string; timeWAT: string; timeET: string; currency: string;
  event: string; impact: Impact; actual: string; forecast: string;
  previous: string; why: string;
};
export const calendarWeek = "Monday 28 December 2026 – Friday 1 January 2027";
export const calendarChecked = "Checked 2026-12-28 (Africa/Lagos). Times shown WAT and ET. Actual = — means not released at check time, not zero.";
export const econEvents: EconEvent[] = [
  { day:"Mon 28 Dec", timeWAT:"01:50", timeET:"Sun 19:50", currency:"JPY", event:"BoJ Summary of Opinions (17–18 Dec meeting)", impact:"Medium", actual:"Released", forecast:"—", previous:"BoJ raised policy rate to 1.50% (7–2 vote)", why:"How fast BoJ members want to hike again — JPY and risk tone." },
  { day:"Mon 28 Dec", timeWAT:"01:50", timeET:"Sun 19:50", currency:"JPY", event:"Industrial Production Prelim m/m (Nov)", impact:"Low", actual:"—", forecast:"1.3%", previous:"-1.4%", why:"Japan factory output rebound check." },
  { day:"Mon 28 Dec", timeWAT:"01:50", timeET:"Sun 19:50", currency:"JPY", event:"Retail Sales y/y (Nov)", impact:"Low", actual:"—", forecast:"2.7%", previous:"3.6%", why:"Japan consumer spending strength." },
  { day:"Mon 28 Dec", timeWAT:"All day", timeET:"All day", currency:"GBP / CAD / AUD", event:"Bank Holiday — UK, Canada, Australia closed", impact:"Holiday", actual:"—", forecast:"—", previous:"—", why:"Thin holiday liquidity: moves can exaggerate." },
  { day:"Mon 28 Dec", timeWAT:"14:30", timeET:"08:30", currency:"USD", event:"Advance Goods Trade Balance (Nov)", impact:"Low", actual:"—", forecast:"$-145.7B to $-145.8B", previous:"$-149.5B to $-150.3B", why:"US trade deficit; smaller deficit supports USD at margin." },
  { day:"Mon 28 Dec", timeWAT:"14:30", timeET:"08:30", currency:"USD", event:"Prelim Wholesale Inventories m/m (Nov)", impact:"Low", actual:"—", forecast:"0.5%", previous:"0.9%–1.0%", why:"Inventory build feeds GDP estimate." },
  { day:"Mon 28 Dec", timeWAT:"14:30", timeET:"08:30", currency:"USD", event:"Retail Inventories Ex Autos m/m (Nov)", impact:"Low", actual:"—", forecast:"0.4%", previous:"0.6%", why:"Retail stock levels vs consumer demand." },
  { day:"Mon 28 Dec", timeWAT:"16:30", timeET:"10:30", currency:"USD", event:"Dallas Fed Manufacturing Business Index (Dec)", impact:"Low", actual:"—", forecast:"5.3–6.5", previous:"6.8", why:"Texas factory activity; above 0 = expansion." },
  { day:"Mon 28 Dec", timeWAT:"17:30 / 19:00", timeET:"11:30 / 13:00", currency:"USD", event:"Treasury auctions: $69B 2-Year Note, $70B 5-Year Note", impact:"Medium", actual:"—", forecast:"—", previous:"2Y 4.70% · 5Y 4.719%", why:"$139B supply into thin trading — yields/USD reaction matters." },
  { day:"Mon 28 Dec", timeWAT:"21:30", timeET:"15:30", currency:"USD / JPY / AUD / EUR / GBP", event:"CFTC speculative net positions (Gold, Oil, S&P 500, Nasdaq 100, currencies)", impact:"Low", actual:"—", forecast:"—", previous:"Gold 168.6K · Oil 28.8K · S&P 500 -46.2K · Nasdaq 100 22.3K · JPY 4.8K · AUD -88.5K · EUR -80.3K · GBP -10.1K", why:"Crowded positioning = liquidation fuel if price turns." },
  { day:"Tue 29 Dec", timeWAT:"15:00", timeET:"09:00", currency:"USD", event:"FHFA House Price Index m/m (Oct)", impact:"Low", actual:"—", forecast:"0.1%", previous:"0.0%", why:"US house-price momentum." },
  { day:"Tue 29 Dec", timeWAT:"15:00", timeET:"09:00", currency:"USD", event:"S&P/Case-Shiller Home Price y/y (Oct)", impact:"Low", actual:"—", forecast:"—", previous:"2.1%", why:"City house prices; wealth-effect read." },
  { day:"Tue 29 Dec", timeWAT:"16:00", timeET:"10:00", currency:"USD", event:"Consumer Confidence (Dec)", impact:"Medium", actual:"—", forecast:"—", previous:"—", why:"Household mood into year-end spending." },
  { day:"Tue 29 Dec", timeWAT:"19:00", timeET:"13:00", currency:"USD", event:"Treasury auction: $44B 7-Year Note", impact:"Medium", actual:"—", forecast:"—", previous:"—", why:"Completes $183B note supply Mon–Tue." },
  { day:"Tue 29 Dec", timeWAT:"22:30", timeET:"16:30", currency:"USD", event:"API Weekly Crude Oil Stock", impact:"Low", actual:"—", forecast:"—", previous:"2.484M", why:"Early oil inventory signal before EIA." },
  { day:"Wed 30 Dec", timeWAT:"09:00", timeET:"03:00", currency:"EUR", event:"Spain Flash Inflation HICP y/y (Dec)", impact:"Medium", actual:"—", forecast:"—", previous:"4.1%", why:"First eurozone inflation read before eurozone flash." },
  { day:"Wed 30 Dec", timeWAT:"11:00", timeET:"05:00", currency:"CHF", event:"KOF Economic Barometer (Dec)", impact:"Low", actual:"—", forecast:"105.6", previous:"106.1", why:"Swiss growth momentum." },
  { day:"Wed 30 Dec", timeWAT:"11:00", timeET:"05:00", currency:"EUR", event:"Eurozone M3 Money Supply y/y (Nov)", impact:"Low", actual:"—", forecast:"3.5%", previous:"3.6%", why:"ECB liquidity conditions." },
  { day:"Wed 30 Dec", timeWAT:"15:45", timeET:"09:45", currency:"USD", event:"Chicago PMI (Dec)", impact:"Low", actual:"—", forecast:"—", previous:"—", why:"Regional factory/services activity; 50 = expansion line." },
  { day:"Wed 30 Dec", timeWAT:"16:30", timeET:"10:30", currency:"USD", event:"EIA Crude Oil Inventories", impact:"Low", actual:"—", forecast:"—", previous:"0.8M", why:"Oil supply balance; energy/crypto risk read." },
  { day:"Wed 30 Dec", timeWAT:"20:00", timeET:"14:00", currency:"USD", event:"FOMC Meeting Minutes (8–9 Dec meeting)", impact:"High", actual:"—", forecast:"—", previous:"Fed raised target range to 4.00%–4.25% (12–0)", why:"MAIN EVENT: clues on January hike path. USD, yields, BTC risk." },
  { day:"Thu 31 Dec", timeWAT:"02:30", timeET:"Wed 20:30", currency:"CNY", event:"China Official NBS Manufacturing PMI (Dec)", impact:"Medium", actual:"—", forecast:"49.3", previous:"49.4", why:"Below 50 = contraction; Asia risk tone." },
  { day:"Thu 31 Dec", timeWAT:"02:30", timeET:"Wed 20:30", currency:"CNY", event:"China Official NBS Non-Manufacturing PMI (Dec)", impact:"Medium", actual:"—", forecast:"49.7", previous:"49.7", why:"China services activity." },
  { day:"Thu 31 Dec", timeWAT:"14:30", timeET:"08:30", currency:"USD", event:"Initial Jobless Claims (week ended 26 Dec)", impact:"Medium", actual:"—", forecast:"189K", previous:"181K", why:"US labour tightness; low claims = Fed can stay firm." },
  { day:"Thu 31 Dec", timeWAT:"16:30", timeET:"10:30", currency:"USD", event:"EIA Natural Gas Storage", impact:"Low", actual:"—", forecast:"—", previous:"-101B", why:"Energy storage balance." },
  { day:"Thu 31 Dec", timeWAT:"20:00", timeET:"14:00", currency:"USD", event:"New Year's Eve early bond close (SIFMA); NYSE/Nasdaq full session", impact:"Holiday", actual:"—", forecast:"—", previous:"—", why:"Liquidity thins further into year-end." },
  { day:"Fri 1 Jan", timeWAT:"All day", timeET:"All day", currency:"Global", event:"New Year's Day — US equity/bond and major markets closed", impact:"Holiday", actual:"—", forecast:"—", previous:"—", why:"Forex/crypto open but very low liquidity. Guardian: no chasing." },
];
export const econLayers = [
  { title:"1 · Economy", body:"FOREX.com checked 2026-12-28: markets weighing 2027 central-bank policy, AI disruption and tariff/geopolitical risk to growth and inflation. Fed raised to 4.00%–4.25% on 9 Dec; BoJ raised to 1.50%. This week's main event is FOMC Minutes Wed 30 Dec 20:00 WAT." },
  { title:"2 · Liquidity", body:"Holiday-thinned liquidity (FOREX.com) plus UK/Canada/Australia closed Mon, US closed Fri. $183B Treasury notes Mon–Tue into thin trading. Small orders can move price further than normal." },
  { title:"3 · Liquidation risk", body:"Liquidation clusters unknown — not checked, not guessed. CFTC positioning Mon 21:30 WAT shows crowding (Gold 168.6K long previous). Unknown is treated as risk, not as safe." },
  { title:"4 · Chart insight", body:"FOREX.com chart watch checked 2026-12-28: DXY testing major resistance 106.60–107.00; US index November support pivotal (Dow 47,600, Nasdaq 24,800, S&P 500 6,880). Paper/virtual only — not earnings. 20-trade proof gate not met." },
  { title:"5 · Guardian decision", body:"WATCH. $10 test cap only, own wallet, no custody, no guaranteed profit. No live activation around FOMC Minutes or New Year thin liquidity." },
];
export const econSources = [
  { label:"FOREX.com economic calendar (Time · Event · Impact · Actual · Consensus · Previous)", url:"https://www.forex.com/en-us/forex-trading/eur-cad/" },
  { label:"FOREX.com market analysis checked 2026-12-28", url:"https://www.forex.com/ie/news-and-analysis/could-late-november-support-zones-set-the-stage-for-a-santa-rally/" },
  { label:"Week ahead calendar 28 Dec 2026–1 Jan 2027", url:"https://houndcreekresearch.com/desk/read/week-ahead-2026-12-28" },
  { label:"Economic calendar this week 28 Dec–1 Jan", url:"https://1trader.com/en/economic-calendar/" },
];
