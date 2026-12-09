// Check, refresh CODEMAP.md, then zip the game: great-commission-update-vNN.zip (NN = gcVersion in package.json).
// Run: npm run pack      Bump "gcVersion" in package.json when you start a new update.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const run = c => execSync(c, { cwd: root, stdio: "inherit" });
run("node scripts/check.mjs"); run("node scripts/codemap.mjs");
const v = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).gcVersion;
const out = path.join(path.dirname(root), `great-commission-update-v${v}.zip`); const top = path.basename(root);
if (fs.existsSync(out)) fs.rmSync(out);
execSync(`zip -rq "${out}" "${top}" -x "${top}/node_modules/*" "${top}/.git/*" "${top}/*.zip"`, { cwd: path.dirname(root), stdio: "inherit" });
console.log("wrote " + out + " (" + Math.round(fs.statSync(out).size / 1024) + " KB)");
