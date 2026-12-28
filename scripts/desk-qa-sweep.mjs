// Final Desk QA sweep (local, no network): internal link/anchor check +
// dead-export check for lib/desk-*.ts. Exit 1 on broken link/anchor or a
// function export used nowhere (internally or externally).
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, posix } from "node:path";
import { DESK_SECTIONS } from "../lib/desk-discovery.ts";

const root = process.cwd();
const walk = (dir) => readdirSync(join(root, dir), { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(posix.join(dir, e.name)) : [posix.join(dir, e.name)]);
const codeFiles = ["src", "lib", "tests", "scripts"].flatMap(walk)
  .filter((f) => /\.(ts|tsx|mjs)$/.test(f));
const text = new Map(codeFiles.map((f) => [f, readFileSync(join(root, f), "utf8")]));

// Routes from src/app/**/page.tsx (dynamic segments match any one segment)
const routes = walk("src/app").filter((f) => f.endsWith("page.tsx"))
  .map((f) => "/" + f.replace(/^src\/app\//, "").replace(/\/?page\.tsx$/, ""))
  .map((r) => r === "/" ? "/" : r.replace(/\/$/, ""));
const routeOk = (path) => routes.some((r) => {
  const a = r.split("/"), b = path.split("?")[0].split("/");
  return a.length === b.length && a.every((s, i) => s.startsWith("[") || s === b[i]);
});

// Anchors defined on the Desk page components
const deskText = ["src/components/gem-crypto-desk.tsx", "src/components/desk-admin.tsx", "src/components/desk-client-workspace.tsx",
  ...walk("src/app/desk").filter((f) => f.endsWith(".tsx"))]
  .map((f) => text.get(f) ?? readFileSync(join(root, f), "utf8")).join("\n");
const anchors = new Set([...deskText.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));

const problems = [], warnings = [];
for (const section of DESK_SECTIONS) {
  const [path, hash] = section.href.split("#");
  if (!routeOk(path) || (hash && (path !== "/desk" || !anchors.has(hash))))
    problems.push(`Desk index: broken target for ${section.id} (${section.href})`);
}
for (const [file, body] of text) {
  if (!/(desk|gem-crypto)/.test(file)) continue;
  for (const m of body.matchAll(/href="(\/[^"#]*)?(#[^"]*)?"/g)) {
    const [, path, hash] = m;
    if (path && !routeOk(path)) problems.push(`${file}: broken route ${path}`);
    if (hash && (!path || path === "/desk") && !anchors.has(hash.slice(1)))
      problems.push(`${file}: broken anchor ${hash}`);
  }
}
// Dead function exports in lib/desk-*.ts (used neither internally nor elsewhere)
for (const file of codeFiles.filter((f) => /^lib\/desk-.*\.ts$/.test(f))) {
  for (const m of text.get(file).matchAll(/export (?:async )?function (\w+)/g)) {
    const name = m[1], re = new RegExp(`\\b${name}\\b`, "g");
    const internal = (text.get(file).match(re) ?? []).length > 1;
    const external = codeFiles.some((f) => f !== file && new RegExp(`\\b${name}\\b`).test(text.get(f)));
    if (!internal && !external) problems.push(`${file}: dead export ${name}`);
    else if (!external) warnings.push(`${file}: export ${name} used only internally (de-export candidate)`);
  }
}
for (const w of warnings) console.log("warn:", w);
if (problems.length) { for (const p of problems) console.error("FAIL:", p); process.exit(1); }
console.log(`desk-qa-sweep OK: ${routes.length} routes, ${anchors.size} desk anchors, ${DESK_SECTIONS.length} searchable sections, links/anchors/dead-exports clean (${warnings.length} warnings)`);
