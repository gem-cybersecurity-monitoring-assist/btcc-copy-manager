// Prints the Desk WCAG contrast audit table (light + dark).
// Run: node scripts/desk-contrast-audit.mjs
import { auditContrast } from "../lib/desk-contrast.ts";
let failed = 0;
for (const r of auditContrast()) {
  if (!r.pass) failed++;
  console.log(`| ${r.scheme} | ${r.name} | ${r.fg} on ${r.bg} | ${r.ratio}:1 | ${r.threshold}:1 | ${r.pass ? "PASS" : "FAIL"} |`);
}
console.log(failed ? `\n${failed} FAILING pair(s)` : "\nAll pairs pass WCAG AA thresholds.");
process.exit(failed ? 1 : 0);
