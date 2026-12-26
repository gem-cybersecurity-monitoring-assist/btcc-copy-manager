// Desk keyboard shortcuts. Single keys only fire when the user is NOT
// typing in a form field; Alt+key jumps work anywhere except while typing.
// No shortcut submits a form, activates trading, or sends anything.
export type DeskShortcut = { id: string; keys: string; label: string; target?: string };
export const DESK_SHORTCUTS: DeskShortcut[] = [
  { id: "help", keys: "?", label: "Open / close this keyboard shortcuts help" },
  { id: "search", keys: "/", label: "Focus Desk search", target: "#desk-search input" },
  { id: "start", keys: "Alt+S", label: "Jump to Start journey", target: "#start-journey" },
  { id: "scorecard", keys: "Alt+C", label: "Jump to Scorecard table", target: "#scorecard-table" },
  { id: "proof", keys: "Alt+P", label: "Jump to Proof League / receipts", target: "#proof-league" },
  { id: "promoter", keys: "Alt+A", label: "Jump to promoter child-code application", target: "#promoter-apply" },
  { id: "share", keys: "Alt+H", label: "Jump to share pack generator", target: "#share-pack" },
  { id: "support", keys: "Alt+U", label: "Jump to Support / Security", target: "#support-security" },
  { id: "close", keys: "Esc", label: "Close keyboard shortcuts help" },
];
export type ShortcutEvent = { key: string; altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean };
export function isTypingTarget(tagName: string | undefined, isContentEditable = false): boolean {
  if (isContentEditable) return true;
  return ["INPUT", "TEXTAREA", "SELECT"].includes((tagName ?? "").toUpperCase());
}
export function matchShortcut(e: ShortcutEvent, typing: boolean): DeskShortcut | null {
  if (e.ctrlKey || e.metaKey) return null;
  if (e.key === "Escape") return DESK_SHORTCUTS.find((s) => s.id === "close") ?? null;
  if (typing) return null;
  if (e.altKey) {
    const combo = `Alt+${e.key.toUpperCase()}`;
    return DESK_SHORTCUTS.find((s) => s.keys === combo) ?? null;
  }
  if (e.key === "?" || e.key === "/") return DESK_SHORTCUTS.find((s) => s.keys === e.key) ?? null;
  return null;
}
