/**
 * GemRealtimeDisclosureDashboard — realtime status + disclosure panel.
 *
 * Slice D (parallel): NEW standalone component; no shared shell/page is
 * edited here. Integration (page owner): render it on /desk/disclosure
 * (above the library) and/or /desk/live with live values passed as props,
 * e.g.
 *   <GemRealtimeDisclosureDashboard
 *     mode="demo"
 *     generatedAt={new Date().toISOString()}
 *     items={{ source: {...}, time: {...}, health: {...}, build: {...} }}
 *   />
 * Any item not supplied renders its WATCH default — unknown is never
 * presented as live/ok. The component fetches nothing itself, so the
 * caller owns provenance: pass source + updatedAt with every live value.
 *
 * Structure follows the familiar regulated-platform disclosure layout
 * (mode banner → status grid → risk / costs / eligibility / custody
 * sections → full-library link). Structure only: all wording is GEM's
 * own, consistent with src/app/desk/disclosure/page.tsx.
 */

import type { CSSProperties } from "react";
import {
  GEM_STATUS_LABELS,
  GEM_STATUS_ORDER,
  gemAccountModeInfo,
  gemNavHref,
  resolveGemStatus,
  type GemAccountMode,
  type GemStatusItem,
  type GemStatusKey,
  type GemStatusLevel,
} from "@/lib/gem-navigation-interface";

export interface GemRealtimeDisclosureDashboardProps {
  /** Account mode the statuses describe. Defaults to "demo" (safe label). */
  mode?: GemAccountMode;
  /** Live status values; omitted keys fall back to WATCH defaults. */
  items?: Partial<Record<GemStatusKey, GemStatusItem>>;
  /** ISO time this dashboard snapshot was generated, if known. */
  generatedAt?: string;
  /** Compact single-column variant for sidebars / mobile sheets. */
  compact?: boolean;
}

const LEVEL_STYLE: Record<GemStatusLevel, { label: string; color: string }> = {
  live: { label: "LIVE", color: "#22e66e" },
  ok: { label: "OK", color: "#22e66e" },
  watch: { label: "WATCH", color: "#f5c542" },
  stale: { label: "STALE", color: "#ff9f43" },
  blocked: { label: "BLOCKED", color: "#ff3b46" },
};

const cardStyle: CSSProperties = {
  border: "1px solid rgba(255,255,255,.14)",
  borderRadius: 12,
  padding: "12px 14px",
  background: "rgba(255,255,255,.03)",
};

function StatusCard({ statusKey, item }: { statusKey: GemStatusKey; item: GemStatusItem }) {
  const level = LEVEL_STYLE[item.level];
  return (
    <article className="gm-status-card" data-status={item.level} style={cardStyle}>
      <p style={{ margin: 0, display: "flex", justifyContent: "space-between", gap: 8 }}>
        <strong>{GEM_STATUS_LABELS[statusKey]}</strong>
        <span
          aria-label={`status ${level.label}`}
          style={{ color: level.color, fontWeight: 800, letterSpacing: 0.5, fontSize: "0.85em" }}
        >
          ● {level.label}
        </span>
      </p>
      <p style={{ margin: "6px 0 4px", fontWeight: 600 }}>{item.value}</p>
      <p style={{ margin: 0, opacity: 0.88, lineHeight: 1.5 }}>{item.detail}</p>
      {(item.source || item.updatedAt) && (
        <p className="gm-source" style={{ margin: "8px 0 0", fontSize: "0.85em", opacity: 0.8 }}>
          {item.source ? <>Source: {item.source}</> : null}
          {item.source && item.updatedAt ? " · " : null}
          {item.updatedAt ? (
            <>
              observed{" "}
              <time dateTime={item.updatedAt}>{new Date(item.updatedAt).toLocaleString()}</time>
            </>
          ) : null}
        </p>
      )}
      {item.href && (
        <p style={{ margin: "8px 0 0" }}>
          <a href={item.href} style={{ color: "#22e66e" }}>
            Open {GEM_STATUS_LABELS[statusKey]} →
          </a>
        </p>
      )}
    </article>
  );
}

const SECTIONS: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: "Risk",
    body: "Crypto and leveraged copy trading can lose some or all of your money quickly, including liquidation. Past performance does not guarantee future results. Unknown drawdown, leverage, follower PnL or profit-share stays blank and scored WATCH — unknown is never scored as safe, and copy stays locked until Guardian gates pass.",
  },
  {
    title: "Costs and profit-share",
    body: "Venue fees, funding, spreads and slippage are set by the venue and reduce your result; trader profit-share is set by the trader/venue and shown before prepare where known, blank where unknown. Judge any trader only net after all costs across 20 closed trades — headline return alone is not proof. No income, rebate percentage or payout is promised.",
  },
  {
    title: "Eligibility",
    body: "Availability depends on your country/state and each venue's rules, ID checks and limits; Nigeria and USA rules differ. No VPN, false residency or another person's account to bypass restrictions. Identity verification is done by you, on your device, with the venue. Keep your own tax records — GEM records are proof aids, not tax advice.",
  },
  {
    title: "Custody and control",
    body: "Your money stays in your own venue/wallet account. GEM is not a broker, exchange, custodian or money transmitter, holds no user funds, places no trades for you and offers no public auto-copy. You confirm and sign in your own account, and you can pause or stop copying there at any time. GEM never asks for seed phrase, private key, password or OTP.",
  },
] as const;

export function GemRealtimeDisclosureDashboard({
  mode = "demo",
  items,
  generatedAt,
  compact = false,
}: GemRealtimeDisclosureDashboardProps) {
  const status = resolveGemStatus(items);
  const modeInfo = gemAccountModeInfo(mode);
  const watchCount = GEM_STATUS_ORDER.filter((k) => status[k].level === "watch").length;

  return (
    <section
      className="gm-section gm-realtime-disclosure"
      aria-label="Realtime status and disclosure"
      data-mode={mode}
    >
      {/* Top: Main/Demo disclosure banner */}
      <div
        className="gm-mode-banner"
        role="note"
        style={{
          ...cardStyle,
          borderColor: mode === "demo" ? "rgba(245,197,66,.55)" : "rgba(34,230,110,.55)",
          marginBottom: 14,
        }}
      >
        <p style={{ margin: 0 }}>
          <strong>{modeInfo.label} mode.</strong> {modeInfo.disclosure}
        </p>
        <p role="status" aria-live="polite" style={{ margin: "8px 0 0", opacity: 0.9 }}>
          {watchCount > 0
            ? `${watchCount} of ${GEM_STATUS_ORDER.length} status checks are WATCH (unknown or unchecked) — treat them as not verified.`
            : "All status checks below carry a supplied live value with source and time."}
          {generatedAt ? (
            <>
              {" "}Snapshot generated{" "}
              <time dateTime={generatedAt}>{new Date(generatedAt).toLocaleString()}</time>.
            </>
          ) : (
            " No snapshot time was supplied."
          )}
        </p>
      </div>

      {/* Realtime status grid: source / time / health / build / proof / paper / eligibility */}
      <div
        className="gm-status-grid"
        style={{
          display: "grid",
          gap: 12,
          gridTemplateColumns: compact
            ? "1fr"
            : "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
        }}
      >
        {GEM_STATUS_ORDER.map((key) => (
          <StatusCard key={key} statusKey={key} item={status[key]} />
        ))}
      </div>

      {/* Disclosure sections (GEM wording; full library stays canonical) */}
      <div
        className="gm-disclosure-sections"
        style={{
          display: "grid",
          gap: 12,
          marginTop: 14,
          gridTemplateColumns: compact
            ? "1fr"
            : "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
        }}
      >
        {SECTIONS.map((section) => (
          <article key={section.title} style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{section.title}</h3>
            <p style={{ margin: 0, lineHeight: 1.55, opacity: 0.92 }}>{section.body}</p>
          </article>
        ))}
      </div>

      <p style={{ marginTop: 14 }}>
        Short warnings near buttons point here; the canonical full version is the{" "}
        <a href={gemNavHref("/desk/disclosure", mode)} style={{ color: "#22e66e" }}>
          disclosure library
        </a>
        . If any figure, link or label is wrong, report it through{" "}
        <a href={gemNavHref("/desk/support", mode)} style={{ color: "#22e66e" }}>
          Support
        </a>{" "}
        and it will be corrected or blanked rather than left overstated.
      </p>
    </section>
  );
}

export default GemRealtimeDisclosureDashboard;
