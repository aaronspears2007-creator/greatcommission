// Optional browser smoke test: loads the game headless and reports script errors. Run: npm run smoke
// One-time setup (not saved in package.json so Render stays light):
//   npm i --no-save playwright three@0.128.0 @supabase/supabase-js@2 && npx playwright install chromium
// Set PLAY=1 to also click "Play as guest" and a start city.
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const { chromium } = await import("playwright");
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".mp3": "audio/mpeg", ".webmanifest": "application/json" };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p === "/") p = "/index.html"; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise(r => srv.on("listening", r)); const port = srv.address().port;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = [];
pg.on("pageerror", e => errs.push(String(e.message).slice(0, 200)));
await pg.route("**/*", rt => { const u = rt.request().url();
  if (u.includes("three.min.js")) return rt.fulfill({ path: path.join(root, "node_modules/three/build/three.min.js"), contentType: "text/javascript" });
  if (u.includes("supabase-js")) return rt.fulfill({ path: path.join(root, "node_modules/@supabase/supabase-js/dist/umd/supabase.js"), contentType: "text/javascript" });
  return u.includes("localhost:" + port) ? rt.continue() : rt.abort(); });
await pg.goto(`http://localhost:${port}/`); await pg.waitForTimeout(5000);
if (process.env.PLAY) { await pg.getByText("PLAY AS GUEST").first().click().catch(() => {}); await pg.waitForTimeout(500); await pg.getByText("Chicago Loop").first().click().catch(() => {}); await pg.waitForTimeout(9000); }
await pg.screenshot({ path: path.join(root, "smoke.png") }); await b.close(); srv.close();
console.log(errs.length ? "SCRIPT ERRORS:\n" + errs.join("\n") : "OK: no script errors (screenshot: smoke.png)"); process.exit(errs.length ? 1 : 0);
