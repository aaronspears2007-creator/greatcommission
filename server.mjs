// Great Commission: Open World — single Node server
//  - serves the game files (index.html, icons, music, manifest)
//  - /ws                           WebSocket relay for multiplayer (no message cap)
//  - /.netlify/functions/overpass  the existing Overpass proxy, unchanged
//
// Run:  npm install && npm start      (PORT env var respected, default 3000)

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import overpass from "./netlify/functions/overpass.mjs";
import terrain from "./netlify/functions/terrain.mjs";
import { unoMessage, unoDown, unoUp } from "./uno.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const MAX_MSG_BYTES = 16 * 1024;     // reject oversized frames
const MAX_MSGS_PER_SEC = 40;         // per-connection flood guard (normal play is ~8/s)

const MIME = {
  ".html": "text/html; charset=utf-8", ".png": "image/png", ".mp3": "audio/mpeg",
  ".webmanifest": "application/manifest+json", ".js": "text/javascript", ".json": "application/json",
};
// Only these are public; server.mjs, SQL files, notes etc. are never served.
const PUBLIC_FILES = new Set(["/index.html", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png"]);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");

  if (url.pathname === "/.netlify/functions/overpass") {
    try {
      const body = ["GET", "HEAD"].includes(req.method) ? undefined : await new Promise((ok, no) => {
        const chunks = []; let n = 0;
        req.on("data", c => { n += c.length; if (n > 100000) { no(new Error("too big")); req.destroy(); } else chunks.push(c); });
        req.on("end", () => ok(Buffer.concat(chunks))); req.on("error", no);
      });
      const r = await overpass(new Request("http://localhost" + req.url, { method: req.method, headers: req.headers, body }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
    } catch (e) { res.writeHead(500, { "content-type": "application/json" }); res.end(JSON.stringify({ error: String(e.message || e) })); }
    return;
  }

  if (url.pathname === "/.netlify/functions/terrain") {
    const r = await terrain(new Request("http://localhost" + req.url));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }

  if (url.pathname === "/health") { res.writeHead(200); return res.end("ok"); }

  let p = decodeURIComponent(url.pathname);
  if (p === "/") p = "/index.html";
  if (!(PUBLIC_FILES.has(p) || /^\/music\/[\w.-]+\.mp3$/.test(p))) { res.writeHead(404); return res.end("Not found"); }
  const file = path.join(ROOT, p);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, {
      "content-type": MIME[path.extname(file)] || "application/octet-stream",
      "content-length": st.size,
      "cache-control": p === "/index.html" ? "no-cache" : "public, max-age=86400",
    });
    fs.createReadStream(file).pipe(res);
  });
});

// ---------------- multiplayer relay ----------------
const wss = new WebSocketServer({ server, path: "/ws", maxPayload: MAX_MSG_BYTES, perMessageDeflate: false });
const players = new Map(); // id -> { ws, data }

const send = (ws, obj) => { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); };
// deliver an Uno message to one connected player
const unoSend = (pid, obj) => { const p = players.get(pid); if (p) send(p.ws, { t: "uno", p: obj }); };
function broadcast(obj, exceptId) {
  const s = JSON.stringify(obj);
  for (const [id, p] of players) if (id !== exceptId && p.ws.readyState === 1) p.ws.send(s);
}

wss.on("connection", ws => {
  let id = null, winStart = Date.now(), winCount = 0;
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });

  ws.on("message", raw => {
    const now = Date.now();
    if (now - winStart > 1000) { winStart = now; winCount = 0; }
    if (++winCount > MAX_MSGS_PER_SEC) return;           // drop flood, keep connection

    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== "object") return;

    if (m.t === "hello") {
      if (typeof m.id !== "string" || m.id.length > 64) return;
      id = m.id;
      const old = players.get(id);
      if (old && old.ws !== ws) old.ws.close(4000, "replaced");   // same player reconnecting / second tab
      players.set(id, { ws, data: null });
      send(ws, { t: "state", players: Object.fromEntries([...players].filter(([k, v]) => k !== id && v.data).map(([k, v]) => [k, v.data])) });
      unoUp(id, unoSend);                // gives a returning player their Uno table back
      return;
    }
    if (!id) return; // must say hello first

    if (m.t === "update" && m.p && typeof m.p === "object") {
      m.p.id = id;                       // can't spoof someone else's id
      players.get(id).data = m.p;
      broadcast({ t: "update", p: m.p }, id);
    } else if (m.t === "disaster" && m.p) {
      broadcast({ t: "disaster", p: { ...m.p, from: id } }, id);
    } else if (m.t === "emote" && m.p) {
      broadcast({ t: "emote", p: { ...m.p, id } }, id);
    } else if (m.t === "uno" && m.p && typeof m.p === "object") {
      unoMessage(id, m.p, unoSend);      // online Uno: the server owns the game (see uno.mjs)
    }
  });

  ws.on("close", () => {
    if (id && players.get(id)?.ws === ws) { players.delete(id); broadcast({ t: "leave", id }); unoDown(id, unoSend); }
  });
  ws.on("error", () => {});
});

// drop dead connections (phones that vanished without closing)
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); }
}, 30000);

server.listen(PORT, () => console.log(`Great Commission server on :${PORT}`));
