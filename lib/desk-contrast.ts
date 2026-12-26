// WCAG 2.x contrast audit for Desk palette (light + dark).
// Ratios computed from relative luminance; AA normal text >= 4.5,
// large text / non-text UI (focus, borders that carry meaning) >= 3.
function relativeLuminance(hex: string): number {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg), b = relativeLuminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export type ContrastPair = { name: string; fg: string; bg: string; kind: "text" | "large" | "nontext"; scheme: "light" | "dark" };
export const DESK_CONTRAST_PAIRS: ContrastPair[] = [
  // Light scheme (current desk.css)
  { name: "body text on panel", fg: "#0f172a", bg: "#ffffff", kind: "text", scheme: "light" },
  { name: "hero heading on gradient dark end", fg: "#ffffff", bg: "#071a33", kind: "large", scheme: "light" },
  { name: "hero heading on gradient light end", fg: "#ffffff", bg: "#0b3b5e", kind: "large", scheme: "light" },
  { name: "eyebrow on gradient light end", fg: "#bae6fd", bg: "#0b3b5e", kind: "text", scheme: "light" },
  { name: "lede/disclosure on gradient light end", fg: "#dbeafe", bg: "#0b3b5e", kind: "text", scheme: "light" },
  { name: "action pill text", fg: "#111827", bg: "#facc15", kind: "text", scheme: "light" },
  { name: "card label / link on panel", fg: "#075985", bg: "#ffffff", kind: "text", scheme: "light" },
  { name: "button text", fg: "#ffffff", bg: "#075985", kind: "text", scheme: "light" },
  { name: "input placeholder", fg: "#475569", bg: "#ffffff", kind: "text", scheme: "light" },
  { name: "chain text", fg: "#075985", bg: "#eff6ff", kind: "text", scheme: "light" },
  { name: "table header", fg: "#0f172a", bg: "#eff6ff", kind: "text", scheme: "light" },
  { name: "offline notice", fg: "#78350f", bg: "#fffbeb", kind: "text", scheme: "light" },
  { name: "footer text", fg: "#dbeafe", bg: "#071a33", kind: "text", scheme: "light" },
  { name: "details/pre body", fg: "#0f172a", bg: "#f8fafc", kind: "text", scheme: "light" },
  { name: "focus outline on panel", fg: "#b45309", bg: "#ffffff", kind: "nontext", scheme: "light" },
  { name: "focus outline on hero", fg: "#b45309", bg: "#071a33", kind: "nontext", scheme: "light" },
  { name: "gate fill on track", fg: "#0369a1", bg: "#e2e8f0", kind: "nontext", scheme: "light" },
  { name: "input border on panel", fg: "#64748b", bg: "#ffffff", kind: "nontext", scheme: "light" },
  // Dark scheme (prefers-color-scheme: dark in desk.css)
  { name: "dark body on page", fg: "#e2e8f0", bg: "#0b1220", kind: "text", scheme: "dark" },
  { name: "dark body on panel", fg: "#e2e8f0", bg: "#111c2e", kind: "text", scheme: "dark" },
  { name: "dark link/label on panel", fg: "#7dd3fc", bg: "#111c2e", kind: "text", scheme: "dark" },
  { name: "dark chain text", fg: "#bae6fd", bg: "#0c2a44", kind: "text", scheme: "dark" },
  { name: "dark input text", fg: "#f1f5f9", bg: "#0b1220", kind: "text", scheme: "dark" },
  { name: "dark input placeholder", fg: "#94a3b8", bg: "#0b1220", kind: "text", scheme: "dark" },
  { name: "dark table header", fg: "#e2e8f0", bg: "#0c2a44", kind: "text", scheme: "dark" },
  { name: "dark details body", fg: "#e2e8f0", bg: "#0f1a2b", kind: "text", scheme: "dark" },
  { name: "dark offline notice", fg: "#fde68a", bg: "#451a03", kind: "text", scheme: "dark" },
  { name: "dark button text", fg: "#ffffff", bg: "#0369a1", kind: "text", scheme: "dark" },
  { name: "dark focus outline on page", fg: "#fbbf24", bg: "#0b1220", kind: "nontext", scheme: "dark" },
  { name: "dark gate fill on track", fg: "#38bdf8", bg: "#1e293b", kind: "nontext", scheme: "dark" },
  { name: "dark input border", fg: "#94a3b8", bg: "#0b1220", kind: "nontext", scheme: "dark" },
];
function contrastThreshold(kind: ContrastPair["kind"]): number {
  return kind === "text" ? 4.5 : 3;
}
export function auditContrast(pairs: ContrastPair[] = DESK_CONTRAST_PAIRS) {
  return pairs.map((p) => {
    const ratio = contrastRatio(p.fg, p.bg);
    const threshold = contrastThreshold(p.kind);
    return { ...p, ratio: Math.round(ratio * 100) / 100, threshold, pass: ratio >= threshold };
  });
}
