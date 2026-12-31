"use client";
import { DeskOfflineNotice } from "./desk-resilience.tsx";
import { LivePredict } from "./live-predict.tsx";
import { DeskClientPortfolio, DeskTraderLeaderboard } from "./desk-client-workspace.tsx";
import { useEffect, useMemo, useState } from "react";
import { blank, scoreTrader, seedTraders } from "../../lib/desk-scorecard.ts";
import { gateProgressPct, journalGates, venueDetails, venueFreshness, VENUE_KIND_LABEL } from "../../lib/desk-venues-journal.ts";
import { GUARDIAN_CHECKLIST, evaluateGuardian, type LiquidityFlowInput } from "../../lib/desk-guardian.ts";
import type { LiquidityFlowReadings } from "../../lib/desk-liquidity-live.ts";
import { traderSlug } from "../../lib/desk-trader-detail.ts";
import { noPublishedNoteMessage } from "../../lib/desk-market-note.ts";
import { REAL_RECEIPT, VERIFY_LINE } from "../../lib/desk-share-pack.ts";
import { DESK_CATEGORIES, LEARN_MODULES, LEARN_STORAGE_KEY, learnProgress, parseLearnState, searchDeskSections } from "../../lib/desk-discovery.ts";
import { PAPER_JOURNAL_STORAGE_KEY, compareTraders, marketEconomyTable, paperNetUsdt, parsePaperJournal, summarizePaperJournal, validatePaperJournalEntry, type PaperJournalEntry } from "../../lib/desk-journal-compare-market.ts";
import { DESK_LOCALES, PIDGIN_DRAFT_NOTICE, PIDGIN_DRAFT_NOTICE_PCM, deskString, type DeskLocale } from "../../lib/desk-i18n.ts";
import { DESK_SHORTCUTS, isTypingTarget, matchShortcut } from "../../lib/desk-shortcuts.ts";
import { signalBotStatus } from "../../lib/desk-signal-status.ts";
import { buildPrintShareCard } from "../../lib/desk-print.ts";
import { OFFICIAL_LINKS, PAPER_TESTING_STATUS, TELEGRAM_PLACEHOLDER, datedLabel } from "../../lib/desk-freshness.ts";
import { FINAL_ARCHITECTURE, FINAL_BOUNDARY } from "../../lib/desk-final-architecture.ts";
import { COUNTRIES, COUNTRY_STORAGE_KEY, FUNDING_ROUTE, IDENTITY_ITEMS, WHO_WE_ARE, parseCountry, type DeskCountry } from "../../lib/desk-identity.ts";
import { ONBOARDING_STEPS, ONBOARDING_STORAGE_KEY, SUPPORT_FAQ, TERMS_BANNER_TEXT, TERMS_DISMISS_STORAGE_KEY, TERMS_UPDATED_LABEL, TERMS_VERSION, clampWizardIndex, onboardingProgress, parseOnboardingState, searchSupportFaq, shouldShowTermsBanner } from "../../lib/desk-onboarding.ts";

const pages = [
  ["Desk", "Branded home, security protocol, official links", "Start"],
  ["Start", "$10 test, test and understand first, disclosure", "Signal"],
  ["Signal", "Market Economy first: country economy, liquidity, liquidation, chart, confidence, no-trade", "Scorecard"],
  ["Scorecard", "Trader drawdown, leverage, follower PnL; unknown blocks", "Guardian"],
  ["Guardian", "$10 cap, TP/SL, max margin, kill switch", "Venue"],
  ["Venue", "BTCC, Bitget, MT5, Coinbase/Base, Invo, Phantom, Farcaster", "Journal"],
  ["Journal", "Proof League, fees, funding, profit-share, losers shown", "Rebate"],
  ["Rebate", "Root code, child code, override, receipt ledger", "Promoter"],
  ["Promoter", "User link, agent link, country captains, referral chain", "Desk"],
  ["Learn", "7-day risk academy, graduation boost", "Proof League"],
  ["Support", "Security help, impersonator report, official links", "Desk"],
  ["Admin", "Leonard only: approvals, audit log, kill switch", "Guardian"],
] as const;

const receipts = [
  { id: "BTCC-COMMISSION-2026-001", venue: "BTCC", source: "BTCC affiliate settlement — first receipt / format example", amount: "3.70 USDT", date: "Recorded 2026-12-23", chain: "Root 7PSOT6 → child: none recorded → user activity", status: "Approved — verified commission; rebate terms not published" },
  { id: "PAPER-TESTING-STATUS", venue: "Paper journal + virtual mirror", source: PAPER_TESTING_STATUS.detail, amount: PAPER_TESTING_STATUS.headline, date: PAPER_TESTING_STATUS.updatedAt, chain: "No code chain — test record only", status: "Testing — paper/virtual is not earnings; no proof detail page" },
];

export function GemCryptoDesk() {
  // Prerendered text uses recorded dates. Relative ages start after hydration.
  const [deskDate, setDeskDate] = useState<Date | null>(null);
  useEffect(() => { setDeskDate(new Date()); }, []);
  const dateLabel = (prefix: string, date: string) => deskDate ? datedLabel(prefix, date, deskDate) : `${prefix} ${date}`;
  const [locale, setLocale] = useState<DeskLocale>("en");
  const t = (key: Parameters<typeof deskString>[1], vars?: Record<string,string>) => deskString(locale, key, vars);
  const [helpOpen, setHelpOpen] = useState(false);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      const hit = matchShortcut(e, isTypingTarget(el?.tagName, !!el?.isContentEditable));
      if (!hit) return;
      if (hit.id === "help") { e.preventDefault(); setHelpOpen((v) => !v); }
      else if (hit.id === "close") setHelpOpen(false);
      else if (hit.id === "search") { e.preventDefault(); document.querySelector<HTMLInputElement>("#desk-search input")?.focus(); }
      else if (hit.target) { e.preventDefault(); document.querySelector(hit.target)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [country, setCountry] = useState<DeskCountry>("NG");
  useEffect(() => { try { setCountry(parseCountry(window.localStorage.getItem(COUNTRY_STORAGE_KEY))); } catch { /* local only */ } }, []);
  function chooseCountry(c: DeskCountry) { setCountry(c); try { window.localStorage.setItem(COUNTRY_STORAGE_KEY, c); } catch { /* local only */ } }
  const [installEvt, setInstallEvt] = useState<any>(null);
  useEffect(() => { const h = (e: any) => { e.preventDefault(); setInstallEvt(e); }; window.addEventListener("beforeinstallprompt", h); return () => window.removeEventListener("beforeinstallprompt", h); }, []);
  const [parent, setParent] = useState("7PSOT6");
  const [dailyNote, setDailyNote] = useState<any>(null);
  useEffect(() => { fetch("/api/desk/note").then(r=>r.json()).then(setDailyNote).catch(()=>setDailyNote({note:null,message:noPublishedNoteMessage})); }, []);
  const [child, setChild] = useState("");
  const [dd,setDd]=useState(""); const [lev,setLev]=useState(""); const [fp,setFp]=useState("");
  const verdict = (!dd||!lev||!fp) ? "WATCH — unknown risk blocks eligible" : (Number(dd)<=20 && Number(lev)<=10 && Number(fp)>0) ? "PASS — Guardian $10 cap, TP60/SL30" : "REJECT — risk too high";
  const chain = useMemo(() => [parent || "7PSOT6", child || "CHILD-CODE", "USER"].join(" → "), [parent, child]);
  const shareCode = child || "CHILD-CODE";
  const [app, setApp] = useState({ name: "", handle: "", country: "", channel: "Telegram", audienceSize: "Under 100", contact: "", website: "" });
  const [appMsg, setAppMsg] = useState("");
  async function submitApplication(e: any) {
    e.preventDefault(); setAppMsg("Sending application for owner review…");
    try {
      const r = await fetch("/api/desk/promoter-application", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(app) });
      const j = await r.json().catch(() => ({}));
      setAppMsg(r.ok ? (j.message || "Application received for owner review.") : r.status === 429 ? "Too many applications from this source — try again later." : "Application not accepted — check every field (name, handle, country, channel, audience, contact) and try again. Never enter seed phrase, private key, password or OTP.");
      if (r.ok) setApp({ name: "", handle: "", country: "", channel: "Telegram", audienceSize: "Under 100", contact: "", website: "" });
    } catch { setAppMsg("Application could not be sent — check connection and try again."); }
  }
  const [shareInput, setShareInput] = useState(""); const [sharePack, setSharePack] = useState<any>(null); const [shareMsg, setShareMsg] = useState("");
  async function generateSharePack(kind: string) {
    const value = shareInput.trim(); if (!value) { setShareMsg("Enter an approved child code or approved receipt ID first."); return; }
    setShareMsg("Checking the ledger for an approved record…"); setSharePack(null);
    try {
      const r = await fetch(`/api/desk/share-pack?${kind}=${encodeURIComponent(value)}`);
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.pack) { setSharePack(j.pack); setShareMsg("Approved record found — copy-ready share pack below. Nothing is posted automatically."); }
      else setShareMsg("No approved record with that code/ID. Share packs are generated only for active child codes under Root 7PSOT6 and approved receipts — pending, paused or recorded-only records get no public pack.");
    } catch { setShareMsg("Share pack check could not run — try again later."); }
  }
  const [guardian, setGuardian] = useState<Record<string, boolean>>({});
  // Live Liquidity Flow Guard readings (OKX public via /market/liquidity).
  // The hard gate is always active in this UI: while loading or on fetch
  // failure the input is {} — unknown = watch, which blocks. Only a live
  // "trade" verdict passes; the manual checklist item never overrides it.
  const [liquidityReadings, setLiquidityReadings] = useState<LiquidityFlowReadings | null>(null);
  const [liquidityState, setLiquidityState] = useState<"loading" | "live" | "unavailable">("loading");
  async function refreshLiquidityFlow() {
    setLiquidityState("loading");
    try {
      const r = await fetch("/api/v1/market/liquidity", { cache: "no-store", signal: AbortSignal.timeout(9000) });
      const j = await r.json().catch(() => null);
      const readings = j?.liquidityFlow as LiquidityFlowReadings | undefined;
      if (readings && readings.input && typeof readings.input === "object") {
        setLiquidityReadings(readings);
        setLiquidityState(readings.supplied?.length ? "live" : "unavailable");
      } else { setLiquidityReadings(null); setLiquidityState("unavailable"); }
    } catch { setLiquidityReadings(null); setLiquidityState("unavailable"); }
  }
  useEffect(() => { void refreshLiquidityFlow(); }, []);
  const liquidityInput: LiquidityFlowInput = liquidityReadings?.input ?? {};
  const guardianResult = evaluateGuardian(guardian, liquidityInput);
  const liquidityFlow = guardianResult.liquidityFlow;
  const [report, setReport] = useState({ platform: "Telegram", handle: "", profileUrl: "", description: "", contact: "", website: "" });
  const [reportMsg, setReportMsg] = useState("");
  async function submitReport(e: any) {
    e.preventDefault(); setReportMsg("Sending report for owner review…");
    try {
      const r = await fetch("/api/desk/impersonator-report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) });
      const j = await r.json().catch(() => ({}));
      setReportMsg(r.ok ? (j.message || "Report received for owner review.") : r.status === 429 ? "Too many reports from this source — try again later, or email security@gemcybersecurityassist.com." : "Report not accepted — check platform, handle and description (10+ characters). Never enter seed phrase, private key, password or OTP.");
      if (r.ok) setReport({ platform: "Telegram", handle: "", profileUrl: "", description: "", contact: "", website: "" });
    } catch { setReportMsg("Report could not be sent — check connection, or email security@gemcybersecurityassist.com."); }
  }
  const [searchQ, setSearchQ] = useState(""); const [searchCat, setSearchCat] = useState("All");
  const searchResults = searchDeskSections(searchQ, searchCat);
  const [learnDone, setLearnDone] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setLearnDone(parseLearnState(window.localStorage.getItem(LEARN_STORAGE_KEY))); } catch { /* local only */ } }, []);
  function toggleLearn(id: string, checked: boolean) {
    const next = { ...learnDone, [id]: checked }; setLearnDone(next);
    try { window.localStorage.setItem(LEARN_STORAGE_KEY, JSON.stringify(next)); } catch { /* local only */ }
  }
  const learn = learnProgress(learnDone);
  const [wizardIndex, setWizardIndex] = useState(0);
  const [onboardingDone, setOnboardingDone] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setOnboardingDone(parseOnboardingState(window.localStorage.getItem(ONBOARDING_STORAGE_KEY))); } catch { /* local only */ } }, []);
  function toggleOnboarding(id: string, checked: boolean) {
    const next = { ...onboardingDone, [id]: checked }; setOnboardingDone(next);
    try { window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(next)); } catch { /* local only */ }
  }
  const onboarding = onboardingProgress(onboardingDone);
  const wizardStep = ONBOARDING_STEPS[clampWizardIndex(wizardIndex)];
  const [faqQ, setFaqQ] = useState("");
  const faqResults = searchSupportFaq(faqQ);
  const [termsDismissed, setTermsDismissed] = useState<string | null>(null);
  const [termsChecked, setTermsChecked] = useState(false);
  useEffect(() => { try { setTermsDismissed(window.localStorage.getItem(TERMS_DISMISS_STORAGE_KEY)); } catch { /* local only */ } setTermsChecked(true); }, []);
  function dismissTerms() { setTermsDismissed(TERMS_VERSION); try { window.localStorage.setItem(TERMS_DISMISS_STORAGE_KEY, TERMS_VERSION); } catch { /* local only */ } }
  const [paperEntries, setPaperEntries] = useState<PaperJournalEntry[]>([]);
  useEffect(() => { try { setPaperEntries(parsePaperJournal(window.localStorage.getItem(PAPER_JOURNAL_STORAGE_KEY))); } catch { /* local only */ } }, []);
  const [paperForm, setPaperForm] = useState({ date: "", source: "", pair: "BTCUSDT", side: "long", status: "closed", grossPnlUsdt: "", feesUsdt: "", fundingUsdt: "", profitShareUsdt: "" });
  const [paperMsg, setPaperMsg] = useState("");
  function savePaper(entries: PaperJournalEntry[]) { setPaperEntries(entries); try { window.localStorage.setItem(PAPER_JOURNAL_STORAGE_KEY, JSON.stringify(entries)); } catch { /* local only */ } }
  function addPaperEntry(e: any) {
    e.preventDefault();
    const r = validatePaperJournalEntry({ ...paperForm, id: `paper-${Date.now()}` });
    if (!r.ok) { setPaperMsg(r.error); return; }
    savePaper([r.entry, ...paperEntries].slice(0, 200));
    setPaperMsg(`Paper entry recorded on this device only — net ${paperNetUsdt(r.entry)} USDT after fees, funding and profit-share. Test money, not earnings; nothing was sent to GEM and no order was placed.`);
    setPaperForm({ ...paperForm, grossPnlUsdt: "", feesUsdt: "", fundingUsdt: "", profitShareUsdt: "" });
  }
  const paperSummary = summarizePaperJournal(paperEntries);
  const [compareA, setCompareA] = useState(0); const [compareB, setCompareB] = useState(1);
  const traderA = seedTraders[Math.min(compareA, seedTraders.length - 1)]; const traderB = seedTraders[Math.min(compareB, seedTraders.length - 1)];
  const comparison = compareTraders(traderA, traderB);
  const marketTable = marketEconomyTable(dailyNote?.note ?? null);
  const printCard = buildPrintShareCard(sharePack);
  async function copyShare(text: string) { try { await navigator.clipboard.writeText(text); setShareMsg("Copied. Paste it yourself — GEM does not post for you."); } catch { setShareMsg("Copy failed — select the text and copy manually."); } }
  return (
    <div className="desk market-home" data-market-home="file-style"><DeskOfflineNotice />
      <header className="desk-hero">
        <p className="eyebrow"><a href="#identity">GEM Cybersecurity &amp; Monitoring Assist</a></p>
        <h1>GEM Crypto Desk</h1>
        <p className="lede">Watch BTC and SOL, compare traders by risk, and review your portfolio.</p>
      </header>

      <nav className="desk-market-nav" aria-label="Market workspace">
        <a href="#live-showcase">Markets</a>
        <a href="#trader-leaderboard">Top traders</a>
        <a href="#client-portfolio">Portfolio</a>
        <a href="#start">Trading guide</a>
      </nav>

      <div className="desk-market-grid">
        <section className="panel desk-market-chart" id="live-showcase" aria-labelledby="desk-markets-title">
          <div className="market-section-title">
            <h2 id="desk-markets-title">Live market preview</h2>
            <a className="market-text-link" href="/desk/live">Full chart <span aria-hidden="true">↗</span></a>
          </div>
          <p className="market-muted">BTC and SOL · 15-minute markets · Read-only preview</p>
          <LivePredict variant="full" embedded />
          <div className="market-panel-actions">
            <a className="market-text-link" href="#trader-leaderboard">Explore traders <span aria-hidden="true">→</span></a>
          </div>
        </section>
        <DeskTraderLeaderboard />
      </div>

      <DeskClientPortfolio />

      <section className="panel" id="final-architecture" aria-label="Final app architecture">
        <h2>How GEM Crypto Desk works</h2>
        <p>The Desk brings market research, copy controls and paper signals together. Venues connect to your own account.</p>
        <ul className="market-architecture-list">{FINAL_ARCHITECTURE.map((room) => (
          <li key={room.room}>
            <h3>{room.room}</h3>
            <p>{room.job}</p>
            <p className="market-muted">Continues to {room.handsTo}</p>
          </li>
        ))}</ul>
        <p><strong>{FINAL_BOUNDARY}</strong></p>
      </section>

      <section className="panel" id="start-journey">
        <h2 id="start">Start</h2>
        <p className="market-start-rule">Start with $10. Review before scaling.</p>
        <p>Do the steps in order. Each step hands you to the next; skipping a step is how people lose money. Nothing here activates live trading for you — you decide, in your own account, at every step.</p>
        <ol>
          <li><strong>Step 1 — Read the Market Economy note.</strong> Economy first, then liquidity, liquidation risk, chart insight, and finally trade / watch / no-trade. If the note says no-trade, the journey stops for today — that is the Guardian protecting you, not a missed opportunity.</li>
          <li><strong>Step 2 — Check the scorecard and Guardian.</strong> A trader is scored on drawdown, leverage and follower PnL, not headline return. Unknown drawdown, leverage or profit-share blocks eligible — unknown risk is never scored as safe. Guardian caps size, sets TP/SL and holds the kill switch.</li>
          <li><strong>Step 3 — The $10 test rule.</strong> Start with only $10 with any trader. Scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review. Before 20/20 the honest label is testing — not proven, not earnings.</li>
          <li><strong>Step 4 — Root/child code.</strong> Join only through the official link so the chain records Root 7PSOT6 → child → you. Check the code before you deposit; a wrong code means your activity is not recorded under GEM and any rebate cannot be traced to you.</li>
          <li><strong>Step 5 — Receipt and proof.</strong> Every earning or rebate claim needs its receipt first: ID, venue/source, amount, date, status and code chain. Losers and costs are shown beside wins. No receipt, no claim.</li>
          <li><strong>Step 6 — Support and security.</strong> Official links only from this page. Admins never DM first and never ask seed phrase, private key, password or OTP. Report impersonators by email/text with screenshot evidence — GEM does not take support calls.</li>
        </ol>
      </section>

      <section className="panel" id="identity" aria-label="Digital identity — who we are">
        <h2>GEM digital identity</h2>
        <label>{t("language.label")}<select value={locale} onChange={(e) => setLocale(e.target.value as DeskLocale)} aria-label="Desk language">{DESK_LOCALES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}</select></label>
        <p>{WHO_WE_ARE}</p>
        <div className="grid market-identity-grid">{IDENTITY_ITEMS.map((i) => <article className="card" key={i.id}><span>{i.platform.toUpperCase()}</span><h3><a href={i.href}>{i.handle}</a></h3><p>{i.detail}</p><p><small>{i.status}. Showcase only — no NFT value or income promise.</small></p></article>)}</div>
        <div className="market-country" role="group" aria-label="Choose your country">
          <button type="button" aria-pressed={country === "NG"} onClick={() => chooseCountry("NG")}>🇳🇬 Nigeria</button>
          <button type="button" aria-pressed={country === "US"} onClick={() => chooseCountry("US")}>🇺🇸 USA</button>
          {installEvt ? <button type="button" onClick={async () => { installEvt.prompt(); setInstallEvt(null); }}>📲 Install GEM Desk app</button> : <span> Install: browser menu → Add to Home Screen.</span>}
        </div>
        <article className="card"><span>FUNDING ROUTE</span><h3><a href={FUNDING_ROUTE.href}>{FUNDING_ROUTE.title}</a></h3><p>{FUNDING_ROUTE.body}</p><p><small>{FUNDING_ROUTE.eligibility}</small></p></article>
        <p><strong>{COUNTRIES[country].label}:</strong> {COUNTRIES[country].language} {COUNTRIES[country].rules} {COUNTRIES[country].payment} <a href={COUNTRIES[country].detailHref}>{COUNTRIES[country].label} detail page →</a></p>
      </section>

      <section className="panel" id="official-links" aria-label="Official links">
        <h2>Official links — verify here first</h2>
        <p className="disclosure">{t("hero.disclosure")}</p>
        <button type="button" aria-expanded={helpOpen} aria-controls="keyboard-help" onClick={() => setHelpOpen((value) => !value)}>{t("keyboard.open")}</button>
        <p>Only trust links on this page. Admins never DM first and never ask seed phrase, private key, password or OTP.</p>
        <ul>{OFFICIAL_LINKS.map((l) => <li key={l.id}><a href={l.href}>{l.label}</a> — {l.note}</li>)}
        <li>{TELEGRAM_PLACEHOLDER}</li></ul>
      </section>

      {locale === "pcm-NG" ? <section className="panel" id="pidgin-draft-notice" role="note" aria-label="Nigeria Pidgin draft notice"><p><strong>{PIDGIN_DRAFT_NOTICE}</strong></p><p lang="pcm">{PIDGIN_DRAFT_NOTICE_PCM}</p></section> : null}
      {helpOpen ? <section className="panel" id="keyboard-help" aria-label="Keyboard shortcuts help"><h2>{t("keyboard.title")}</h2><p>Shortcuts never submit a form, activate trading or send anything. Single keys pause while you type in a field.</p><ul>{DESK_SHORTCUTS.map((s) => <li key={s.id}><kbd>{s.keys}</kbd> — {s.label}</li>)}</ul><button type="button" onClick={() => setHelpOpen(false)}>Close help (Esc)</button></section> : null}
      {termsChecked && shouldShowTermsBanner(termsDismissed) ? <section className="panel" id="terms-banner" role="note" aria-label="Terms version banner"><p><strong>{TERMS_UPDATED_LABEL}.</strong> {TERMS_BANNER_TEXT} <a href="#terms">Read terms, privacy and risk</a>.</p><button type="button" onClick={dismissTerms}>Dismiss for this version</button></section> : null}

      <section className="split" aria-label="Two engines">
        <article className="panel">
          <h2>{t("engine.viral.title")}</h2><p>{t("engine.viral.body")}</p>
        </article>
        <article className="panel">
          <h2>{t("engine.asset.title")}</h2><p>{t("engine.asset.body")}</p>
        </article>
      </section>

      <section className="panel" id="desk-search" aria-label="Search and filter Desk sections">
        <h2>{t("search.title")}</h2><p>{t("search.body")}</p>
        <label>Search Desk<input autoComplete="off" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="rebate, Nigeria, guardian, receipt…" /></label>
        <label>Category<select value={searchCat} onChange={(e) => setSearchCat(e.target.value)}>{DESK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <p role="status" aria-live="polite">{searchResults.length} section{searchResults.length === 1 ? "" : "s"} found{searchCat !== "All" ? ` in ${searchCat}` : ""}{searchQ.trim() ? ` for “${searchQ.trim()}”` : ""}.</p>
        {searchResults.length ? <div className="grid">{searchResults.map((s) => <article className="card" key={s.id}><span>{s.category.toUpperCase()}</span><h3><a href={s.href}>{s.title}</a></h3><p>{s.summary}</p></article>)}</div> : <p>No section matches — clear the search or pick “All”. Official links stay on this page; admins never DM first.</p>}
      </section>

      <section className="panel" id="onboarding-wizard" aria-label="Desk onboarding wizard">
        <h2>Onboarding wizard — step by step, this device only</h2>
        <p role="status" aria-live="polite">{onboarding.message} ({onboarding.done}/{onboarding.total} marked done)</p>
        <div className="gate-bar" role="progressbar" aria-valuenow={onboarding.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Onboarding ${onboarding.done} of ${onboarding.total} steps marked done`}><div className="gate-fill" style={{ width: `${onboarding.pct}%` }} /></div>
        <ol>{ONBOARDING_STEPS.map((s, i) => <li key={s.id}><button type="button" aria-current={i === clampWizardIndex(wizardIndex) ? "step" : undefined} onClick={() => setWizardIndex(i)}>{i + 1}. {s.title}{onboardingDone[s.id] ? " ✓" : ""}</button></li>)}</ol>
        <article className="card"><span>STEP {clampWizardIndex(wizardIndex) + 1} OF {ONBOARDING_STEPS.length}</span><h3>{wizardStep.title}</h3><p>{wizardStep.body}</p><p><a href={wizardStep.href}>{wizardStep.actionLabel} →</a></p>
        <label><input type="checkbox" checked={!!onboardingDone[wizardStep.id]} onChange={(e) => toggleOnboarding(wizardStep.id, e.target.checked)} /> I understand this step (local mark only — unlocks nothing)</label>
        <p><button type="button" disabled={clampWizardIndex(wizardIndex) === 0} onClick={() => setWizardIndex(clampWizardIndex(wizardIndex) - 1)}>Previous step</button><button type="button" disabled={clampWizardIndex(wizardIndex) === ONBOARDING_STEPS.length - 1} onClick={() => setWizardIndex(clampWizardIndex(wizardIndex) + 1)}>Next step</button></p></article>
      </section>

      <section aria-labelledby="flow">
        <h2 id="flow">One-dimension automated flow</h2>
        <div className="grid">
          {pages.map(([name, job, next], i) => (
            <article className="card" key={name}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h3>{name}</h3><p>{job}</p><strong>Hands to {next}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="panel" id="signal-bot"><h2>Crypto Signal Bot — status</h2><p>{signalBotStatus.version}. Mode: {signalBotStatus.mode}; live trading: no.</p><p><strong>Job:</strong> {signalBotStatus.job}.</p><p><strong>Output:</strong> {signalBotStatus.output}.</p><p><strong>Blocker:</strong> {signalBotStatus.blocker}.</p><LivePredict variant="compact" /></section>
<section className="split">
        <article className="panel">
          <h2>{t("root.title")}</h2><p>{t("root.body")}</p>
          <label>Root code<input autoComplete="off" value={parent} onChange={(e) => setParent(e.target.value.toUpperCase())} /></label>
          <label>Child code<input autoComplete="off" value={child} placeholder="PROMOTER1" onChange={(e) => setChild(e.target.value.toUpperCase())} /></label>
          <p className="chain" aria-live="polite">{t("root.chain", { chain })}</p>
        </article>
        <article className="panel">
          <h2>Security infrastructure</h2>
          <ul>
            <li>Admins never DM first; never ask seed, private key, password or OTP.</li>
            <li>Read-only first, least-privilege bots, official pinned links only.</li>
            <li>Unknown risk blocks eligible. Audit log, kill switch, backup admin.</li>
            <li>Privacy protection, anti-impersonator, incident response.</li>
          </ul>
        </article>
      </section>

      <section className="panel">
        <h2>Market Economy daily note</h2>
        <p>Expert flow: economic situation → liquidity → liquidation risk → chart insight → Guardian trade / watch / no-trade. Country pack adds language, rules, payment access, currency and risk warnings.</p>
        {dailyNote?.note ? <div><p><strong>Latest published note — {dailyNote.note.note_date} ({dailyNote.note.country}) — Guardian: {String(dailyNote.note.decision).toUpperCase()}</strong></p><ul><li><strong>Economy:</strong> {dailyNote.note.economy}</li><li><strong>Liquidity:</strong> {dailyNote.note.liquidity}</li><li><strong>Liquidation risk:</strong> {dailyNote.note.liquidation_risk}</li><li><strong>Chart insight:</strong> {dailyNote.note.chart_insight}</li></ul></div> : <p>{dailyNote?.message || noPublishedNoteMessage}</p>}
        <p>Flow: draft → review → approved → published. Telegram preview is dry-run only from an approved note; nothing posts automatically. <a href="/desk/market-notes">Published note archive →</a></p>
      </section>

      <section className="panel" id="market-economy-table"><h2>Market Economy — honest data table + chart placeholder</h2><p>{marketTable.chart.label}. {marketTable.chart.message}</p><div className="gate-bar" role="img" aria-label="Chart placeholder: no live chart data connected, no invented series drawn"><div className="gate-fill" style={{ width: "0%" }} /></div><div className="table-scroll" tabIndex={0} role="region" aria-label="Market Economy data table, scrollable"><table><caption>Market Economy layers — published values only, unknown stays blank</caption><thead><tr><th scope="col">Layer</th><th scope="col">Value</th><th scope="col">Source</th><th scope="col">Status</th></tr></thead><tbody>{marketTable.rows.map((r) => <tr key={r.layer}><td>{r.layer}</td><td>{r.value}</td><td>{r.source}</td><td>{r.status === "published" ? "Published note" : "Not published — unknown"}</td></tr>)}</tbody></table></div><p>Economy → liquidity → liquidation risk → chart insight → Guardian trade / watch / no-trade. A missing layer means watch or no-trade, never a guessed signal.</p></section>

      <section aria-labelledby="public-pages"><h2 id="public-pages">Public pages</h2><div className="grid">
        <article className="card" id="learn"><span>LEARN</span><h3>Academy</h3><p>7-day risk course: economy, liquidity, liquidation, sizing, journal.</p><strong>Hands to Proof League</strong></article>
        <article className="card" id="scorecard"><span>SCORECARD</span><h3>Trader Scorecard</h3><p>Drawdown, leverage, follower PnL, consistency. Unknown risk blocks eligible.</p><strong>Hands to Guardian</strong></article>
        <article className="card" id="proof"><span>PROOF</span><h3>Proof League</h3><p>20 closed trades, fees, funding, profit-share, losers shown, receipts first.</p><strong>Hands to Rebate</strong></article>
        <article className="card" id="support"><span>SUPPORT</span><h3>Support / Security</h3><p>Official links only. Report impersonators. Admins never DM first.</p><strong>Hands to Desk</strong></article>
        </div>
      </section>

      <section aria-labelledby="learn-modules">
        <h2 id="learn-modules">Learn — risk academy modules</h2>
        <div className="grid">
          <article className="card"><span>MODULE 1</span><h3>Economy → liquidity → liquidation</h3><p>A country's economy moves digital assets through currency strength, inflation, interest rates, money flow and payment access. When liquidity is thin, price moves faster and leveraged positions liquidate sooner — so the note reads economy before chart, and can answer watch or no-trade.</p><strong>Hands to Module 2</strong></article>
          <article className="card"><span>MODULE 2</span><h3>Drawdown, leverage, follower PnL</h3><p>Headline ROI hides risk. Drawdown shows the worst fall followers lived through, leverage shows how fast a position can be wiped out, and follower PnL shows whether copiers actually made money after fees. Missing any one of them means watch, not pass.</p><strong>Hands to Module 3</strong></article>
          <article className="card"><span>MODULE 3</span><h3>Rebate money flow, plainly</h3><p>If the venue pays affiliate commission on eligible activity, the venue is the payer. GEM records the settlement, shares are calculated only from money actually received, and a user rebate comes out of that same commission — it is not extra money created by GEM. No rebate percentage is published until the venue confirms it in writing.</p><strong>Hands to Module 4</strong></article>
          <article className="card"><span>MODULE 4</span><h3>Risks — no false-hope hook</h3><p>Crypto is volatile; you can lose the full $10 test and more if you scale early or use leverage you do not understand. Borrowed money is never trading money. No guaranteed profit, no guaranteed income, and anyone promising either is not GEM.</p><strong>Hands to Module 5</strong></article>
          <article className="card"><span>MODULE 5</span><h3>Venue differences, honest labels</h3><p>BTCC: affiliate verified, copy prepared, not activated. Bitget: read-only verified. MT5: saved profile, bridge not live. Coinbase/Base, Invo, Phantom and Farcaster: monitoring only. A monitoring label means we watch it — it does not mean trading is live there.</p><strong>Hands to Module 6</strong></article>
          <article className="card"><span>MODULE 6</span><h3>Journal and proof habit</h3><p>Record every test trade with fees, funding and profit-share separated; unknown stays blank. Review at 20 closed trades before any scale decision. Paper and virtual records are labelled test money, never earnings.</p><strong>Hands to Proof League</strong></article>
        </div>
      </section>

      <section className="panel" id="learn-checklist" aria-label="Learn module completion checklist">
        <h2>Learn completion checklist — this device only</h2>
        <p>Mark each module as you finish it. Progress is stored only in this browser (local storage) — never sent to GEM, never an account, and completing it unlocks nothing and activates nothing.</p>
        {LEARN_MODULES.map((m) => <label key={m.id}><input type="checkbox" checked={!!learnDone[m.id]} onChange={(e) => toggleLearn(m.id, e.target.checked)} /> {m.title}</label>)}
        <p className="chain" role="status" aria-live="polite">{learn.message} ({learn.pct}%)</p>
        <div className="gate-bar" role="progressbar" aria-valuenow={learn.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Learn modules ${learn.done} of ${learn.total} complete`}><div className="gate-fill" style={{ width: `${learn.pct}%` }} /></div>
      </section>

      <section className="panel" id="terms"><h2>Terms, privacy and risk — {TERMS_UPDATED_LABEL}</h2><p>{TERMS_BANNER_TEXT} When this version changes, the banner returns on this device until dismissed again.</p><p>Education and tools only, not financial advice. Crypto is volatile; you can lose money. Test with $10 first, understand before scaling. GEM may earn affiliate commission; rebate terms publish only after broker confirmation. No custody, no public auto-copy, no guaranteed profit. Privacy: collect only what ledger/support needs; never seed phrase, private key, password or OTP.</p></section>

      <section className="panel" id="scorecard-table"><h2>Trader Scorecard — known profiles, honest unknowns</h2><p>Scored on drawdown, leverage, follower PnL, profit-share and history — not headline return. Unknown stays blank as “unknown” and blocks PASS. Guardian gate: $10 test only, scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review.</p><div className="table-scroll" tabIndex={0} role="region" aria-label="Trader scorecard table, scrollable"><table><caption>Known trader profiles with honest unknown fields</caption><thead><tr><th scope="col">Venue / Trader</th><th scope="col">Drawdown</th><th scope="col">Leverage</th><th scope="col">Follower PnL</th><th scope="col">Profit-share</th><th scope="col">History</th><th scope="col">Pairs</th><th scope="col">Verdict</th><th scope="col">Note / checked</th></tr></thead><tbody>{seedTraders.map(t=>{const v=scoreTrader(t);return <tr key={t.venue+t.name}><td><a href={`/desk/traders/${traderSlug(t)}`}>{t.venue} / {t.name}</a></td><td>{blank(t.drawdownPct,"%")}</td><td>{blank(t.leverageMax,"x")}</td><td>{blank(t.followerPnlUsdt," USDT")}</td><td>{blank(t.profitSharePct,"%")}</td><td>{blank(t.historyDays," days")}</td><td>{t.pairs}</td><td><strong>{v.verdict}</strong> — {v.reasons.join("; ")}</td><td>{t.note} {t.checkedAt}.</td></tr>;})}</tbody></table></div><p>No trader here is activated by GEM. PASS would still mean Guardian $10 cap, TP60/SL30, copy-ongoing OFF, Auto Update OFF, kill switch — and Leonard approval before any activation.</p></section>

      <section className="panel" id="scorecard-compare"><h2>Scorecard compare — two traders side by side</h2><p>Lower drawdown, leverage and profit-share are safer; higher follower PnL and longer history are stronger. Unknown on either side means no winner is declared — unknown risk is never scored as safe. Education only; nothing activates from here.</p><label>Trader A<select value={compareA} onChange={(e) => setCompareA(Number(e.target.value))}>{seedTraders.map((t, i) => <option key={t.venue + t.name} value={i}>{t.venue} / {t.name}</option>)}</select></label><label>Trader B<select value={compareB} onChange={(e) => setCompareB(Number(e.target.value))}>{seedTraders.map((t, i) => <option key={t.venue + t.name} value={i}>{t.venue} / {t.name}</option>)}</select></label><div className="table-scroll" tabIndex={0} role="region" aria-label="Trader comparison table, scrollable"><table><caption>{traderA.venue} / {traderA.name} compared with {traderB.venue} / {traderB.name}</caption><thead><tr><th scope="col">Field</th><th scope="col">{traderA.name}</th><th scope="col">{traderB.name}</th><th scope="col">Safer / stronger</th><th scope="col">Note</th></tr></thead><tbody>{comparison.rows.map((r) => <tr key={r.field}><td>{r.field}</td><td>{r.a}</td><td>{r.b}</td><td>{r.better === "a" ? traderA.name : r.better === "b" ? traderB.name : r.better === "tie" ? "Tie" : "Unknown — no winner"}</td><td>{r.note}</td></tr>)}</tbody></table></div><p><strong>{traderA.name}:</strong> {comparison.verdictA}</p><p><strong>{traderB.name}:</strong> {comparison.verdictB}</p><p className="chain" role="status" aria-live="polite">{comparison.summary}</p></section>

      <section className="panel"><h2>Scorecard + Guardian check</h2><label>Drawdown %<input inputMode="decimal" autoComplete="off" value={dd} onChange={e=>setDd(e.target.value)} placeholder="unknown"/></label><label>Leverage x<input inputMode="decimal" autoComplete="off" value={lev} onChange={e=>setLev(e.target.value)} placeholder="unknown"/></label><label>Follower PnL USDT<input inputMode="decimal" autoComplete="off" value={fp} onChange={e=>setFp(e.target.value)} placeholder="unknown"/></label><p className="chain" role="status" aria-live="polite">Guardian verdict: {verdict}</p><p>Guardian: $10 max, BTCUSDT first, copy-ongoing OFF, Auto Update OFF, kill switch.</p></section>
      <section className="panel" id="guardian-checklist"><h2>Guardian risk checklist — every item, or blocked</h2><p>Confirm each item honestly. One unchecked item blocks activation discussion. Completing this checklist activates nothing — Leonard review and the account owner's final tap stay required.</p>{GUARDIAN_CHECKLIST.map((item) => <label key={item.id}><input type="checkbox" checked={!!guardian[item.id]} onChange={(e) => setGuardian({ ...guardian, [item.id]: e.target.checked })} /> <strong>{item.label}.</strong> {item.detail}</label>)}<p className="chain" role="status" aria-live="polite">{guardianResult.message} ({guardianResult.done}/{guardianResult.total} confirmed)</p><article className="card" aria-label="Liquidity Flow Guard live verdict"><span>LIQUIDITY FLOW GUARD — LIVE HARD GATE</span><h3>Verdict: {liquidityFlow ? liquidityFlow.verdict.toUpperCase() : "WATCH"}{liquidityFlow?.score !== null && liquidityFlow?.score !== undefined ? ` — score ${liquidityFlow.score}/100` : " — score unknown"}</h3><p>{liquidityState === "loading" ? "Loading live forced-flow readings… unknown = watch, blocked until readings land." : liquidityState === "unavailable" ? "Live readings unavailable — unknown = watch, hard gate blocks. No reading is guessed." : `Live readings from ${liquidityReadings?.source} · retrieved ${liquidityReadings?.retrievedAt}.`}</p>{liquidityReadings?.supplied?.length ? <ul>{typeof liquidityInput.priceChangePct === "number" ? <li>BTC price change 24h: {liquidityInput.priceChangePct.toFixed(2)}%</li> : null}{typeof liquidityInput.openInterestChangePct === "number" ? <li>Open-interest change (day): {liquidityInput.openInterestChangePct.toFixed(2)}%</li> : null}{typeof liquidityInput.fundingRate8hPct === "number" ? <li>Funding rate: {liquidityInput.fundingRate8hPct.toFixed(4)}% / 8h</li> : null}{typeof liquidityInput.liquidationShortUsd === "number" && typeof liquidityInput.liquidationLongUsd === "number" ? <li>Recent liquidations: shorts ${Math.round(liquidityInput.liquidationShortUsd).toLocaleString("en-US")} vs longs ${Math.round(liquidityInput.liquidationLongUsd).toLocaleString("en-US")}</li> : null}<li>Stablecoin/ETF cash flow: unknown — no free public feed, left blank, never guessed.</li></ul> : null}{liquidityFlow?.reasons?.length ? <ul>{liquidityFlow.reasons.map((r) => <li key={r}>{r}</li>)}</ul> : null}<p>Only a live TRADE verdict passes this gate; WATCH and NO-TRADE block even if every checklist box is ticked. Nothing activates from this reading — Leonard review and the account owner's final tap stay required.</p><button type="button" onClick={() => void refreshLiquidityFlow()} disabled={liquidityState === "loading"}>{liquidityState === "loading" ? "Checking live flow…" : "Refresh live flow readings"}</button></article></section>

      <section aria-labelledby="venue-detail">
        <h2 id="venue-detail">Venue detail — what each venue does in one flow</h2>
        <p>Honest labels: monitoring is not live trading, prepared is not activated, read-only can see but never trade. Every venue shows its last-checked date — a stale status is labelled stale and must be re-checked, never silently upgraded. Every venue hands its record to the Journal; no venue activates from this page.</p>
        <div className="grid">
          {venueDetails.map((v) => <article className="card" key={v.name}><span>VENUE</span><h3>{v.name}</h3><p><strong>Status:</strong> {v.status}</p><p><strong>Label:</strong> {VENUE_KIND_LABEL[v.statusKind]} · {deskDate ? venueFreshness(v.checkedAt, deskDate).label : `Checked ${v.checkedAt}`}</p><p><strong>Role in flow:</strong> {v.roleInFlow}</p><p><strong>Next unlock step:</strong> {v.nextUnlock}</p><p><strong>Risk note:</strong> {v.riskNote}</p><strong>Hands to Journal</strong></article>)}
        </div>
      </section>

      <section className="panel" id="proof-league"><h2>Journal / Proof League — receipt format</h2><p>Every public receipt shows: receipt ID, venue/source, amount, date recorded, status, and root/child chain. Missing field = not proof. Losers and costs are shown beside wins; paper and virtual records are labelled test money, never earnings.</p><ol><li><strong>Record:</strong> source settlement or journal entry exists first.</li><li><strong>Check:</strong> amount, fees, funding and profit-share are separated; unknown stays blank.</li><li><strong>Approve:</strong> Leonard reviews before any public claim or payout.</li><li><strong>Publish:</strong> receipt ID and chain are shown; private account details never are.</li></ol><p>{dateLabel("Paper/virtual testing updated", PAPER_TESTING_STATUS.updatedAt)}: {PAPER_TESTING_STATUS.headline.toLowerCase()}. Paper/virtual is not earnings.</p><p><strong>Proof gate:</strong> scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review. Before 20/20, the honest label is testing — not proven.</p><LivePredict variant="compact" /></section>

      <section className="panel" id="journal-gates"><h2>Journal gates — 20-trade proof progress</h2><p>Daily check cadence: paper-forward and virtual mirror are checked daily and reported on signal change, paper open/close, or weekly. Both bars below are test money — paper and virtual, never earnings. Scale is discussed only at 20/20 closed, net positive after fees, funding and profit-share, plus Leonard review.</p>{journalGates.map((g) => { const pct = gateProgressPct(g.closed, g.target); return <article key={g.id}><h3>{g.label}</h3><p>{g.detail}</p><p><strong>{g.moneyLabel}</strong> · {g.closed === null ? `figures in review toward the ${g.target}-closed-trade gate — no headline count` : `${g.closed}/${g.target} closed (${pct}%)`}</p><div className="gate-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={g.closed === null ? `${g.label} figures in review toward ${g.target} closed trades` : `${g.label} ${g.closed} of ${g.target} closed`}><div className="gate-fill" style={{ width: `${pct}%` }} /></div></article>; })}</section>

      <section className="panel" id="paper-journal"><h2>Paper journal entry — test money only, this device only</h2><p>Record paper/virtual test trades with fees, funding and profit-share separated. Entries stay in this browser (local storage) — never sent to GEM, never an order, never earnings. {paperSummary.label}.</p><form onSubmit={addPaperEntry}><label>Date<input type="date" required value={paperForm.date} onChange={(e) => setPaperForm({ ...paperForm, date: e.target.value })} /></label><label>Paper source / strategy<input autoComplete="off" required maxLength={80} value={paperForm.source} onChange={(e) => setPaperForm({ ...paperForm, source: e.target.value })} placeholder="Donchian paper-forward" /></label><label>Pair<input autoComplete="off" required maxLength={20} value={paperForm.pair} onChange={(e) => setPaperForm({ ...paperForm, pair: e.target.value.toUpperCase() })} placeholder="BTCUSDT" /></label><label>Side<select value={paperForm.side} onChange={(e) => setPaperForm({ ...paperForm, side: e.target.value })}><option value="long">Long</option><option value="short">Short</option></select></label><label>Status<select value={paperForm.status} onChange={(e) => setPaperForm({ ...paperForm, status: e.target.value })}><option value="closed">Closed</option><option value="open">Open</option></select></label><label>Gross PnL USDT (paper, before costs)<input inputMode="decimal" required value={paperForm.grossPnlUsdt} onChange={(e) => setPaperForm({ ...paperForm, grossPnlUsdt: e.target.value })} placeholder="0.50 or -0.50" /></label><label>Fees USDT<input inputMode="decimal" required value={paperForm.feesUsdt} onChange={(e) => setPaperForm({ ...paperForm, feesUsdt: e.target.value })} placeholder="0.05" /></label><label>Funding USDT (positive received, negative paid)<input inputMode="decimal" required value={paperForm.fundingUsdt} onChange={(e) => setPaperForm({ ...paperForm, fundingUsdt: e.target.value })} placeholder="0 or -0.01" /></label><label>Profit-share USDT<input inputMode="decimal" required value={paperForm.profitShareUsdt} onChange={(e) => setPaperForm({ ...paperForm, profitShareUsdt: e.target.value })} placeholder="0" /></label><button type="submit">Add paper entry (local only)</button><p role="status" aria-live="polite">{paperMsg}</p><p>Never enter seed phrase, private key, password or OTP. Unknown costs are not guessed — enter a cost only when known.</p></form><p className="chain" role="status" aria-live="polite">{paperSummary.message}</p><p><strong>{paperSummary.label}</strong> · {paperSummary.closed}/{paperSummary.target} closed ({paperSummary.pct}%) · {paperSummary.open} open · net closed {paperSummary.netClosedUsdt} USDT</p><div className="gate-bar" role="progressbar" aria-valuenow={paperSummary.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Paper journal ${paperSummary.closed} of ${paperSummary.target} closed toward 20-trade gate`}><div className="gate-fill" style={{ width: `${paperSummary.pct}%` }} /></div>{paperEntries.length ? <div className="table-scroll" tabIndex={0} role="region" aria-label="Paper journal entries, scrollable"><table><caption>Paper journal entries on this device — test money, not earnings</caption><thead><tr><th scope="col">Date</th><th scope="col">Source</th><th scope="col">Pair / side</th><th scope="col">Status</th><th scope="col">Gross</th><th scope="col">Fees</th><th scope="col">Funding</th><th scope="col">Profit-share</th><th scope="col">Net</th><th scope="col">Remove</th></tr></thead><tbody>{paperEntries.map((en) => <tr key={en.id}><td>{en.date}</td><td>{en.source}</td><td>{en.pair} {en.side}</td><td>{en.status}</td><td>{en.grossPnlUsdt}</td><td>{en.feesUsdt}</td><td>{en.fundingUsdt}</td><td>{en.profitShareUsdt}</td><td>{paperNetUsdt(en)} USDT</td><td><button type="button" onClick={() => savePaper(paperEntries.filter((x) => x.id !== en.id))} aria-label={`Remove paper entry ${en.date} ${en.pair}`}>Remove</button></td></tr>)}</tbody></table></div> : <p>No paper entries on this device yet — add the first closed paper trade to start the 20-trade count.</p>}</section>

      <section className="panel" id="promoter"><h2>Promoter pack — how the money flows</h2><p className="chain">Root 7PSOT6 → {shareCode} → USER</p><ol><li><strong>Root:</strong> 7PSOT6 is Leonard/GEM root code. It stays at the top of every chain recorded in the GEM ledger.</li><li><strong>Child:</strong> a promoter receives a child code under a parent. The child can recommend people, but cannot detach from the root chain.</li><li><strong>User:</strong> the new person joins through the official link/code, keeps custody of their own account and funds, and decides their own trades. GEM never holds user money.</li><li><strong>Who pays whom:</strong> if the venue pays affiliate commission on eligible activity, the venue is the payer — not the user paying GEM a separate fee. GEM records the settlement, then any promoter/parent/root share is calculated only from money actually received.</li><li><strong>Rebate:</strong> a user rebate, if offered, comes out of that same received commission. It is not extra money created by GEM, and no rebate percentage is published until the venue confirms it in writing.</li><li><strong>Receipt proof:</strong> every earning or rebate claim needs a source record first — receipt ID, source, amount, code chain and status — then it can be shown. No receipt, no claim.</li></ol><p>No guaranteed income, no guaranteed profit, no false-hope hook. A promoter must never promise earnings, pressure deposits, trade for another person, or ask for seed phrase, private key, password or OTP.</p><LivePredict variant="compact" /></section>

      <section className="panel" id="promoter-apply"><h2>{t("promoter.applyTitle")}</h2><p>People recommending people: apply to be reviewed for a child code under Root 7PSOT6. Leonard/GEM reviews every application before any code is recorded. <strong>{t("promoter.noPromise")}</strong> Promoter terms are deferred until Leonard/GEM publishes them with venue confirmation in writing. No money moves on application or approval, and this is not a public launch.</p><form onSubmit={submitApplication}><label>Your name<input autoComplete="name" required maxLength={80} value={app.name} onChange={e=>setApp({...app,name:e.target.value})} placeholder="Full name or promoter name"/></label><label>Handle (without @)<input autoComplete="off" required maxLength={60} value={app.handle} onChange={e=>setApp({...app,handle:e.target.value})} placeholder="yourhandle"/></label><label>Country<input autoComplete="country-name" required maxLength={60} value={app.country} onChange={e=>setApp({...app,country:e.target.value})} placeholder="Nigeria"/></label><label>Main channel<select value={app.channel} onChange={e=>setApp({...app,channel:e.target.value})}>{["Telegram","WhatsApp","X / Twitter","TikTok","YouTube","Instagram","Facebook","Community / offline","Other"].map(c=><option key={c} value={c}>{c}</option>)}</select></label><label>Audience size<select value={app.audienceSize} onChange={e=>setApp({...app,audienceSize:e.target.value})}>{["Under 100","100–1,000","1,001–10,000","10,001–100,000","Over 100,000"].map(c=><option key={c} value={c}>{c}</option>)}</select></label><label>Contact (email, @handle or phone — email/text only, GEM does not take calls)<input autoComplete="email" required maxLength={120} value={app.contact} onChange={e=>setApp({...app,contact:e.target.value})} placeholder="you@example.com"/></label><label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} aria-hidden="true" autoComplete="off" value={app.website} onChange={e=>setApp({...app,website:e.target.value})}/></label><button type="submit">Submit application for owner review</button><p role="status" aria-live="polite">{appMsg}</p><p>Never enter seed phrase, private key, password or OTP here — GEM will never ask for them. Contact details go to the owner review queue only and are never shown publicly.</p></form></section>

      <section className="split" aria-label="Country packs">
        <article className="panel"><h2>Country pack — Nigeria first</h2><p><a href="/desk/countries/nigeria">Nigeria detail page →</a></p><ul><li><strong>Language:</strong> plain English first; local-language explanations only when reviewed, never machine-guessed financial terms.</li><li><strong>Payment access:</strong> confirm the user's own lawful funding route and venue eligibility before any deposit; never use another person's bank, card or account.</li><li><strong>Risk warnings:</strong> naira/dollar moves, transfer delays, fees and scams can change the real result. Start with the $10 test only after understanding; borrowed money is never trading money.</li><li><strong>Economy effect:</strong> inflation, interest rates, dollar strength, fuel/energy costs and money flow affect risk appetite and liquidity; thin liquidity can mean faster liquidations, so Market Economy can say watch or no-trade.</li><li><strong>Captain rule:</strong> a Nigeria captain explains and reports impersonators; they do not hold funds, promise returns or give personal financial advice.</li></ul></article>
        <article className="panel"><h2>Country pack — USA</h2><p><a href="/desk/countries/usa">USA detail page →</a></p><ul><li><strong>Language:</strong> plain U.S. English, with affiliate disclosure and risk warning on every share card.</li><li><strong>Payment access:</strong> user checks state/venue eligibility, tax records and their own bank/card rules before funding; no VPN or false residency to bypass restrictions.</li><li><strong>Risk warnings:</strong> crypto is volatile and may not be suitable; leverage can liquidate quickly. Education/tools only, not financial advice.</li><li><strong>Economy effect:</strong> Federal Reserve rates, dollar strength, jobs/inflation data and market liquidity affect digital-asset risk; the daily note checks economy before chart.</li><li><strong>Captain rule:</strong> a USA captain shares official links only, keeps records, and escalates impersonators/support issues to GEM.</li></ul></article>
      </section>

      <section className="split" aria-label="Anti-fraud and share cards">
        <article className="panel"><h2>Anti-fraud / impersonator rules</h2><ul><li>Official links only from this Desk page; check the code chain reads Root 7PSOT6 before joining.</li><li>Admins never DM first and never ask seed phrase, private key, password, OTP or remote access.</li><li>Reject anyone promising guaranteed profit, asking you to send money to a personal wallet, or telling you to hide activity from your bank.</li><li>Fake receipts, self-referral abuse, wash activity or stolen identity can void promoter credit after review.</li><li>Report impersonators with screenshot, username, link and time; do not argue or send them money to “verify”.</li></ul></article>
        <article className="panel" id="share-pack"><h2>{t("share.title")}</h2><p>Copy-ready Telegram / WhatsApp / X text for an <strong>approved child code</strong> (active in the ledger under Root 7PSOT6) or an <strong>approved receipt</strong>. Pending, paused, blocked or recorded-only records get no public pack. No income promise, no false-hope hook, official links only.</p><label>Approved child code or receipt ID<input autoComplete="off" value={shareInput} onChange={e=>setShareInput(e.target.value)} placeholder="GEM-YOURHANDLE or receipt ID"/></label><p><button type="button" onClick={() => generateSharePack("code")}>Generate child-code share pack</button><button type="button" onClick={() => generateSharePack("receipt")}>Generate receipt share card</button></p><p role="status" aria-live="polite">{shareMsg}</p>{sharePack ? <div><p className="chain">{sharePack.qrPlaceholder}</p><h3>{sharePack.title}</h3><label>Telegram / WhatsApp text<textarea readOnly rows={8} value={sharePack.telegram}/></label><button type="button" onClick={() => copyShare(sharePack.telegram)}>Copy Telegram/WhatsApp text</button><label>X text (280 max)<textarea readOnly rows={3} value={sharePack.x}/></label><button type="button" onClick={() => copyShare(sharePack.x)}>Copy X text</button><button type="button" onClick={() => window.print()}>{t("share.print")}</button>{printCard ? <div className="print-share-card" aria-hidden="true"><p><strong>{printCard.heading}</strong></p><h3>{printCard.title}</h3><pre>{printCard.body}</pre><p>{printCard.qrPlaceholder}</p><p>{printCard.verifyLine}</p><p>{printCard.disclosure}</p><p>{printCard.footer}</p></div> : null}</div> : null}<p>{REAL_RECEIPT.label} Ledger ID BTCC-COMMISSION-2026-001 (alias BTCC-COMMISSION-2026 also resolves); share card is public only for approved/paid receipts.</p><p>{VERIFY_LINE}</p></article>
      </section>

      <section className="split" id="support-security" aria-label="Support and security flow">
        <article className="panel"><h2>Support / Security — official route only</h2><ol><li><strong>Start from this Desk page.</strong> Use only the <a href="#official-links">official links</a> shown here; check BTCC links carry code 7PSOT6 before you join.</li><li><strong>Admins never DM first.</strong> Anyone messaging first claiming to be GEM support is treated as an impersonator until verified here.</li><li><strong>Never send secrets.</strong> GEM will never ask for seed phrase, private key, password, OTP, screen-share or remote access — stop and report if asked.</li><li><strong>No personal-wallet payments.</strong> GEM does not collect user trading funds; you keep custody in your own venue/wallet account.</li></ol></article>
        <article className="panel"><h2>Report an impersonator</h2><ol><li>Do not reply, click, deposit or send money to “verify”.</li><li>Save screenshot, username/handle, profile link, message link and time.</li><li>Email the evidence to <a href="mailto:security@gemcybersecurityassist.com">security@gemcybersecurityassist.com</a> or <a href="mailto:Admin@gemcybersecurityassist.com">Admin@gemcybersecurityassist.com</a>. Email/text only — GEM does not take support calls.</li><li>GEM reviews, warns through official channels when verified, and records the case; do not expect a call-back.</li></ol><p>If you already sent secrets or money: stop, move remaining funds to a fresh wallet you control, change passwords from a clean device, enable hardware/app 2FA, and contact the venue/bank immediately.</p></article>
        <article className="panel" id="report-impersonator"><h2>Report an impersonator — owner review queue</h2><p>Reports go to Leonard/GEM owner review only. Nothing is published automatically and your contact detail is never shown publicly. Email/text only — GEM does not take support calls.</p><form onSubmit={submitReport}><label>Platform<select value={report.platform} onChange={e=>setReport({...report,platform:e.target.value})}>{["Telegram","WhatsApp","X / Twitter","TikTok","YouTube","Instagram","Facebook","Email","Website","Other"].map(c=><option key={c} value={c}>{c}</option>)}</select></label><label>Impersonator handle / username<input autoComplete="off" required maxLength={120} value={report.handle} onChange={e=>setReport({...report,handle:e.target.value})} placeholder="@fake-gem-support"/></label><label>Profile / message link (optional)<input autoComplete="off" maxLength={300} value={report.profileUrl} onChange={e=>setReport({...report,profileUrl:e.target.value})} placeholder="https://…"/></label><label>What happened?<textarea required maxLength={1000} value={report.description} onChange={e=>setReport({...report,description:e.target.value})} placeholder="They DM'd first claiming GEM support and asked for… (never paste seed phrase, private key, password or OTP)"/></label><label>Your contact for reply (optional, email/text only)<input autoComplete="email" maxLength={120} value={report.contact} onChange={e=>setReport({...report,contact:e.target.value})} placeholder="you@example.com"/></label><label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} aria-hidden="true" autoComplete="off" value={report.website} onChange={e=>setReport({...report,website:e.target.value})}/></label><button type="submit">Submit report for owner review</button><p role="status" aria-live="polite">{reportMsg}</p><p>Do not reply, click, deposit or send money to “verify”. Keep your screenshot evidence; GEM may ask for it by email.</p></form></article>
      </section>

      <section className="panel" id="support-faq" aria-label="Support frequently asked questions">
        <h2>Support FAQ — plain answers, official route</h2>
        <label>Search FAQ<input autoComplete="off" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="rebate, impersonator, custody…" /></label>
        <p role="status" aria-live="polite">{faqResults.length} of {SUPPORT_FAQ.length} answers shown. Email/text only — GEM does not take support calls.</p>
        {faqResults.length ? faqResults.map((f) => <details key={f.id}><summary>{f.question}</summary><p>{f.answer}</p></details>) : <p>No FAQ answer matches — clear the search, or report via the impersonator queue above. Admins never DM first.</p>}
      </section>

      <section aria-labelledby="receipts">
        <h2 id="receipts">Receipts and proof</h2>
        <div className="grid">
          {receipts.map((r) => <article className="card" key={r.id}><span>RECEIPT {r.id}</span><h3>{r.amount}</h3><p><strong>Venue:</strong> {r.venue}</p><p>{r.source}</p><p><strong>Date:</strong> {r.id === "PAPER-TESTING-STATUS" ? dateLabel("Updated", r.date) : r.date}</p><p><strong>Chain:</strong> {r.chain}</p><strong>{r.status}</strong>{r.id === REAL_RECEIPT.receipt_id ? <p><a href={`/desk/proof/${r.id}`}>Approved receipt detail →</a></p> : <p>Test record — no proof detail page.</p>}</article>)}
        </div>
        <p>{t("receipt.rule")}</p>
        <p className="chain">Telegram dry-run: GEM RECEIPT · BTCC-COMMISSION-2026-001 · 3.70 USDT · Root 7PSOT6 · approved</p>
      </section>

      <footer className="brand-footer">
        <p><strong>GEM Cybersecurity-Monitoring Assist — GEM Crypto Desk.</strong> Security and privacy visibly attached: official links only, no custody, no public auto-copy, no seed phrase/private key/password/OTP ever requested.</p>
        <p>{t("footer.education")} Public launch and rebate terms remain subject to Leonard approval and venue confirmation in writing.</p>
      </footer>
    </div>
  );
}
