import {readFileSync,statSync,existsSync} from "node:fs";
const routes={ "/desk":{manifest:".next/server/app/desk/page_client-reference-manifest.js",budget:350},
  "/desk/admin":{manifest:".next/server/app/desk/admin/page_client-reference-manifest.js",budget:350} };
let fail=false;
for(const [route,{manifest,budget}] of Object.entries(routes)){
  if(!existsSync(manifest)){console.log(`${route}: no client manifest — run build first.`);process.exit(2);}
  const text=readFileSync(manifest,"utf8");
  const files=[...new Set([...text.matchAll(/static\/chunks\/[^"']+\.js/g)].map(m=>m[0]))];
  const kb=files.reduce((a,f)=>a+(existsSync(".next/"+f)?statSync(".next/"+f).size:0),0)/1024;
  const pass=kb<=budget; if(!pass)fail=true;
  console.log(`${route}: ${Math.round(kb)} kB first-load JS (${files.length} chunks) vs ${budget} kB budget — ${pass?"within budget":"OVER BUDGET, split or lazy-load before launch"}`);
}
process.exit(fail?1:0);
