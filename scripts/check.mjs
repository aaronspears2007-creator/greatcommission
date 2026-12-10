// Fast safety check. Run: npm run check   (takes about a second)
//  1. every src/js file parses (like `node --check`)   2. index.html only references files that exist
//  3. every src/js file is referenced by index.html     4. the NN- numbers match the load order
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
let bad = 0; const fail = m => { console.error("FAIL " + m); bad++; };
const refs = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="(src\/[^"]+)"/g)].map(m => m[1]);
for (const r of refs) if (!fs.existsSync(path.join(root, r))) fail("index.html references missing file " + r);
const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].filter(m => m[1].trim());
if (inline.length) console.warn(`note: ${inline.length} inline <script> block(s) in index.html (new code belongs in src/js; use npm run new)`);
const js = refs.filter(r => r.endsWith(".js"));
for (const f of js) { try { new vm.Script(fs.readFileSync(path.join(root, f), "utf8"), { filename: f }); } catch (e) { fail(`${f}: ${e.message}`); } }
const onDisk = fs.readdirSync(path.join(root, "src/js")).filter(f => f.endsWith(".js")).map(f => "src/js/" + f);
for (const f of onDisk) if (!js.includes(f)) fail(`${f} exists but index.html does not load it`);
const nums = js.map(f => parseInt(path.basename(f), 10)); if (nums.some((n, i) => i && n < nums[i - 1])) console.warn("note: NN- file numbers are not in load order (harmless; the order in index.html is what counts)");
// 5. every update has a "What's new" entry for its version
try { const v = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).gcVersion;
  const wn = fs.readFileSync(path.join(root, "src/js/94-whats-new.js"), "utf8"), m = wn.match(/const NOTES = \[\s*\[(\d+)/);
  if (!m || +m[1] !== v) fail(`add a "What's new" entry for v${v} at the top of NOTES in src/js/94-whats-new.js`); } catch (e) { fail("what's new check: " + e.message); }
console.log(bad ? `${bad} problem(s)` : `OK: ${js.length} scripts parse, all files referenced`); process.exit(bad ? 1 : 0);
