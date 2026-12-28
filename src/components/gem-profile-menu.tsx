"use client";

/**
 * GemProfileMenu — profile three-dot (⋯) menu for the Desk header.
 *
 * Slice D (parallel): NEW standalone component; gem-market-shell.tsx is
 * NOT edited here. Integration (shell owner): import this client component
 * into the server shell header, replacing/augmenting the plain Profile
 * link, e.g. <GemProfileMenu active={active} mode={mode} />. A client
 * component inside the server shell is supported by Next.
 *
 * Behaviour:
 * - Top of menu: Main/Demo switch with its disclosure line. Switching
 *   updates local state, calls onModeChange, and every page link below
 *   redirects with the mode attached (Demo → ?mode=demo).
 * - All Blueprint pages listed; the current page is highlighted and
 *   carries aria-current="page".
 * - Escape closes and returns focus to the ⋯ button; outside click and
 *   Tab close; ArrowUp/ArrowDown/Home/End move between items.
 * - Self-contained inline styles so it renders correctly before the
 *   shell CSS gains .gm-profile-menu rules; class hooks are provided.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  GEM_ACCOUNT_MODES,
  GEM_BLUEPRINT_PAGES,
  gemAccountModeInfo,
  gemNavHref,
  isGemNavActive,
  type GemAccountMode,
} from "@/lib/gem-navigation-interface";

export interface GemProfileMenuProps {
  /** Current pathname, e.g. "/desk/markets" (shell already passes active). */
  active: string;
  /** Initial account mode. Defaults to "demo" — paper is the safe label. */
  mode?: GemAccountMode;
  /** Called when the user switches Main/Demo (persist/route in the owner). */
  onModeChange?: (mode: GemAccountMode) => void;
  /** Button label for screen readers / visible text. */
  profileLabel?: string;
}

const panelStyle: CSSProperties = {
  position: "absolute",
  right: 0,
  top: "calc(100% + 8px)",
  zIndex: 60,
  width: "min(320px, calc(100vw - 24px))",
  maxHeight: "min(78vh, 640px)",
  overflowY: "auto",
  background: "#0b0f0c",
  border: "1px solid rgba(34,230,110,.35)",
  borderRadius: 14,
  boxShadow: "0 18px 48px rgba(0,0,0,.55)",
  padding: 10,
  color: "#e8f5ec",
};

const itemStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 10,
  padding: "8px 10px",
  borderRadius: 9,
  color: "inherit",
  textDecoration: "none",
  border: "1px solid transparent",
};

const activeItemStyle: CSSProperties = {
  ...itemStyle,
  background: "rgba(34,230,110,.14)",
  border: "1px solid rgba(34,230,110,.55)",
  fontWeight: 700,
};

export function GemProfileMenu({
  active,
  mode: initialMode = "demo",
  onModeChange,
  profileLabel = "Profile menu",
}: GemProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<GemAccountMode>(initialMode);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const menuId = useId();
  const modeInfo = gemAccountModeInfo(mode);

  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close();
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const focusItem = (index: number) => {
    const items = itemRefs.current.filter(Boolean) as HTMLAnchorElement[];
    if (!items.length) return;
    items[(index + items.length) % items.length]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    if (!open) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => {
          const activeIndex = GEM_BLUEPRINT_PAGES.findIndex((p) => isGemNavActive(active, p.href));
          focusItem(activeIndex >= 0 ? activeIndex : 0);
        });
      }
      return;
    }
    const current = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (event.key === "ArrowDown") { event.preventDefault(); focusItem(current + 1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); focusItem(current <= 0 ? GEM_BLUEPRINT_PAGES.length - 1 : current - 1); }
    else if (event.key === "Home") { event.preventDefault(); focusItem(0); }
    else if (event.key === "End") { event.preventDefault(); focusItem(GEM_BLUEPRINT_PAGES.length - 1); }
    else if (event.key === "Tab") close();
  };

  const switchMode = (next: GemAccountMode) => {
    setMode(next);
    onModeChange?.(next);
  };

  return (
    <div
      ref={rootRef}
      className="gm-profile-menu"
      style={{ position: "relative", display: "inline-block" }}
      onKeyDown={onKeyDown}
    >
      <button
        ref={buttonRef}
        type="button"
        className="gm-profile-menu-button gm-profile-link"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${profileLabel} — all pages, ${modeInfo.label} mode`}
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          background: "transparent",
          border: "1px solid rgba(34,230,110,.35)",
          borderRadius: 999,
          color: "inherit",
          cursor: "pointer",
          padding: "6px 12px",
          font: "inherit",
        }}
      >
        <span aria-hidden="true">◉</span> Profile
        <span aria-hidden="true" style={{ fontWeight: 900, letterSpacing: 1 }}>⋯</span>
        <span className="gm-profile-mode" style={{ opacity: 0.85, fontSize: "0.85em" }}>
          {modeInfo.label}
        </span>
      </button>

      {open && (
        <div id={menuId} role="menu" aria-label="All GEM Crypto Desk pages" className="gm-profile-menu-panel" style={panelStyle}>
          {/* Top: Main / Demo switch + disclosure */}
          <div className="gm-mode-switch" role="group" aria-label="Account mode">
            <div style={{ display: "flex", gap: 6 }}>
              {GEM_ACCOUNT_MODES.map((info) => {
                const selected = info.mode === mode;
                return (
                  <button
                    key={info.mode}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => switchMode(info.mode)}
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      borderRadius: 9,
                      cursor: "pointer",
                      font: "inherit",
                      fontWeight: selected ? 800 : 500,
                      color: selected ? "#04120a" : "#e8f5ec",
                      background: selected ? "#22e66e" : "rgba(255,255,255,.06)",
                      border: selected ? "1px solid #22e66e" : "1px solid rgba(255,255,255,.18)",
                    }}
                  >
                    {info.label}
                  </button>
                );
              })}
            </div>
            <p className="gm-mode-disclosure" role="note" style={{ margin: "8px 2px 4px", fontSize: "0.82em", lineHeight: 1.45, opacity: 0.92 }}>
              {modeInfo.disclosure}
            </p>
          </div>

          <hr style={{ border: 0, borderTop: "1px solid rgba(255,255,255,.12)", margin: "8px 0" }} />

          {/* All Blueprint pages, current page highlighted */}
          <nav aria-label="GEM Crypto Desk pages">
            {GEM_BLUEPRINT_PAGES.map((page, index) => {
              const isActive = isGemNavActive(active, page.href);
              return (
                <a
                  key={page.id}
                  ref={(el) => { itemRefs.current[index] = el; }}
                  role="menuitem"
                  href={gemNavHref(page, mode)}
                  aria-current={isActive ? "page" : undefined}
                  className={isActive ? "gm-menu-active gm-profile-menu-item" : "gm-profile-menu-item"}
                  data-group={page.group}
                  onClick={() => close()}
                  style={isActive ? activeItemStyle : itemStyle}
                >
                  <span>
                    <span>{page.label}</span>
                    <small style={{ display: "block", opacity: 0.75, fontWeight: 400 }}>{page.hint}</small>
                  </span>
                  {isActive && <span aria-hidden="true" style={{ color: "#22e66e" }}>●</span>}
                </a>
              );
            })}
          </nav>

          <p style={{ margin: "8px 2px 2px", fontSize: "0.78em", opacity: 0.8, lineHeight: 1.45 }}>
            Paper/testnet results are test money, not earnings.{" "}
            <a href={gemNavHref("/desk/disclosure", mode)} style={{ color: "#22e66e" }}>
              Full disclosure
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

export default GemProfileMenu;
