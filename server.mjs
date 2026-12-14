// Great Commission: End Times — single Node server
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
  ".webmanifest": "application/manifest+json", ".js": "text/javascript", ".json": "application/json", ".css": "text/css; charset=utf-8",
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

  // v156 proximity voice: the ICE servers players use to connect their voice directly to each other.
  // STUN is free and built in. For players behind strict networks (many phone carriers) add a TURN server with the env vars
  // TURN_URLS (comma separated, e.g. turn:turn.example.com:3478,turns:turn.example.com:443), TURN_USER and TURN_PASS.
  if (url.pathname === "/ice") {
    const iceServers = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
    const urls = (process.env.TURN_URLS || "").split(",").map(s => s.trim()).filter(Boolean);
    if (urls.length && process.env.TURN_USER && process.env.TURN_PASS) iceServers.push({ urls, username: process.env.TURN_USER, credential: process.env.TURN_PASS });
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    return res.end(JSON.stringify({ iceServers }));
  }

  if (url.pathname === "/health") { res.writeHead(200); return res.end("ok"); }

  let p = decodeURIComponent(url.pathname);
  if (p === "/") p = "/index.html";
  if (!(PUBLIC_FILES.has(p) || /^\/music\/[\w.-]+\.mp3$/.test(p) || /^\/src\/(js|css)\/[\w-]+\.(js|css)$/.test(p))) { res.writeHead(404); return res.end("Not found"); }
  const file = path.join(ROOT, p);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end("Not found"); }
    // index.html and src/ files revalidate every time (Last-Modified -> 304), so a new deploy shows up right away
    const reval = p === "/index.html" || p.startsWith("/src/");
    const lm = st.mtime.toUTCString();
    if (reval && req.headers["if-modified-since"] === lm) { res.writeHead(304); return res.end(); }
    res.writeHead(200, {
      "content-type": MIME[path.extname(file)] || "application/octet-stream",
      "content-length": st.size,
      "cache-control": reval ? "no-cache" : "public, max-age=86400",
      ...(reval ? { "last-modified": lm } : {}),
    });
    fs.createReadStream(file).pipe(res);
  });
});

// ---------------- multiplayer relay ----------------
const wss = new WebSocketServer({ server, path: "/ws", maxPayload: MAX_MSG_BYTES, perMessageDeflate: false });
const players = new Map(); // id -> { ws, data }

const send = (ws, obj) => { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); };
// v156 proximity voice. Audio never passes through this server: it only passes the small "let's connect" messages between two players,
// and only when BOTH players have turned voice on and are within VOICE_LINK_M meters of each other.
const VOICE_LINK_M = 250;
const hav = (a, b) => {
  const R = Math.PI / 180, x = Math.sin((b.lat - a.lat) * R / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin((b.lon - a.lon) * R / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(x)));
};
const okPos = d => d && Number.isFinite(+d.lat) && Number.isFinite(+d.lon);
// deliver an Uno message to one connected player
const unoSend = (pid, obj) => { const p = players.get(pid); if (p) send(p.ws, { t: "uno", p: obj }); };
function broadcast(obj, exceptId) {
  const s = JSON.stringify(obj);
  for (const [id, p] of players) if (id !== exceptId && p.ws.readyState === 1) p.ws.send(s);
}

wss.on("connection", ws => {
  let id = null, winStart = Date.now(), winCount = 0, rtcStart = Date.now(), rtcCount = 0, jailCount = 0, opCount = 0;
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });

  ws.on("message", raw => {
    const now = Date.now();
    if (now - winStart > 1000) { winStart = now; winCount = 0; }
    if (++winCount > MAX_MSGS_PER_SEC) return;           // drop flood, keep connection
    if (now - rtcStart > 10000) { rtcStart = now; rtcCount = 0; jailCount = 0; opCount = 0; }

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
      m.p.voice = m.p.voice ? 1 : 0;     // v156: opted in to proximity voice (the player's own choice, off by default)
      players.get(id).data = m.p;
      broadcast({ t: "update", p: m.p }, id);
    } else if (m.t === "disaster" && m.p) {
      broadcast({ t: "disaster", p: { ...m.p, from: id } }, id);
    } else if (m.t === "emote" && m.p) {
      broadcast({ t: "emote", p: { ...m.p, id } }, id);
    } else if (m.t === "rtc" && typeof m.to === "string" && m.p && typeof m.p === "object") {
      // v156: pass a voice connection message (offer / answer / network candidate) to one nearby player who also opted in
      if (++rtcCount > 300) return;                       // about 30 per second at most, per connection
      const me = players.get(id), to = players.get(m.to);
      if (!me || !to || m.to === id || !me.data || !to.data || !me.data.voice || !to.data.voice) return;
      if (!okPos(me.data) || !okPos(to.data) || hav(me.data, to.data) > VOICE_LINK_M) return;
      const k = m.p.k, out = { k };
      if (k === "offer" || k === "answer") { if (typeof m.p.sdp !== "string" || m.p.sdp.length > 12000) return; out.sdp = m.p.sdp; }
      else if (k === "ice") { if (m.p.c !== null && (typeof m.p.c !== "object" || JSON.stringify(m.p.c).length > 2000)) return; out.c = m.p.c; }
      else return;
      send(to.ws, { t: "rtc", from: id, p: out });
    } else if (m.t === "jail" && typeof m.to === "string" && m.p && typeof m.p === "object") {
      // v206 friends in jail: a small message from one player to one other player (bail paid, a tool, a dig, a distraction, a bust, an answer).
      if (++jailCount > 40) return;
      const to = players.get(m.to), K = ["call", "bail", "tool", "dig", "distract", "busted", "ack"];
      if (!to || m.to === id || !K.includes(m.p.k)) return;
      const out = { k: m.p.k };
      if (typeof m.p.name === "string") out.name = m.p.name.slice(0, 24);
      if (typeof m.p.txt === "string") out.txt = m.p.txt.slice(0, 120);
      if (typeof m.p.why === "string") out.why = m.p.why.slice(0, 40);
      if (typeof m.p.of === "string") out.of = m.p.of.slice(0, 12);
      if (m.p.ok !== undefined) out.ok = m.p.ok ? 1 : 0;
      for (const f of ["amt", "lat", "lon"]) if (Number.isFinite(+m.p[f])) out[f] = +m.p[f];
      send(to.ws, { t: "jail", from: id, p: out });
    } else if (m.t === "op" && typeof m.to === "string" && m.p && typeof m.p === "object") {
      // v260 co-op story operations: a small message from one player to one other (invite, join, in position, result, end).
      if (++opCount > 80) return;
      const to = players.get(m.to), K = ["inv", "join", "no", "here", "left", "move", "res", "end"];
      if (!to || m.to === id || !K.includes(m.p.k)) return;
      const out = { k: m.p.k };
      for (const [f, n] of [["name", 24], ["role", 10], ["title", 40], ["icon", 8], ["intel", 200], ["txt", 240]]) if (typeof m.p[f] === "string") out[f] = m.p[f].slice(0, n);
      for (const f of ["lat", "lon", "t", "col", "net", "win"]) if (Number.isFinite(+m.p[f])) out[f] = +m.p[f];
      send(to.ws, { t: "op", from: id, p: out });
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
