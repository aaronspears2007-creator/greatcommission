// Scaffold a new feature file and load it. Run: npm run new -- my-feature "one line about what it does"
// Creates src/js/NN-my-feature.js (self-contained IIFE) and adds its <script> tag at the NEW-FEATURES marker in index.html.
import fs from "node:fs"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const [name, ...desc] = process.argv.slice(2);
if (!name || !/^[a-z0-9-]+$/.test(name)) { console.error('usage: npm run new -- feature-name "what it does"   (lowercase letters, digits, dashes)'); process.exit(1); }
const dir = path.join(root, "src/js"); const nums = fs.readdirSync(dir).map(f => parseInt(f, 10)).filter(Number.isFinite);
const n = String(Math.max(...nums) + 1).padStart(2, "0"); const rel = `src/js/${n}-${name}.js`;
const ver = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).gcVersion + 1;
fs.writeFileSync(path.join(root, rel), `// ================= v${ver} ${name.toUpperCase().replace(/-/g, " ")}: ${desc.join(" ") || "describe the feature here"} =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  // your code here
})();
`);
const p = path.join(root, "index.html"); let h = fs.readFileSync(p, "utf8"); const mark = "<!-- NEW-FEATURES:";
if (!h.includes(mark)) { console.error("marker missing in index.html"); process.exit(1); }
fs.writeFileSync(p, h.replace(mark, `<script src="${rel}"></script>\n${mark}`));
console.log("created " + rel + " and added it to index.html. Next: write the code, then npm run check && npm run map");
