# Running Great Commission on your own Node server

    npm install
    npm start          # http://localhost:3000  (PORT env var respected)

One process serves the game, the Overpass proxy and the multiplayer WebSocket (`/ws`).

## Deploy (needs a host that allows long-lived WebSockets — NOT Netlify)
Render / Railway / Fly.io / a VPS all work.
- Build command: `npm install`   Start command: `npm start`
- Point your domain at it (HTTPS is automatic on those hosts; the game then uses `wss://` by itself).
- Health check path: `/health`

## Keeping the game on Netlify instead
Add this line in index.html before the multiplayer script and host only server.mjs elsewhere:

    <script>window.GC_WS_URL='wss://YOUR-SERVER/ws'</script>

## Notes
- Accounts/login/saves still use Supabase (unchanged). Only the live multiplayer moved.
- Server drops a client that sends > 40 msgs/sec and frames > 16 KB (abuse guard, normal play is ~8/sec).
- Server state is in memory: run ONE instance (scale up the machine, not the instance count).

## Render quick start
1. Put this folder in a GitHub repo (the files must be at the repo root: server.mjs, package.json, index.html, render.yaml).
2. Render dashboard > New > Blueprint > pick the repo. It reads render.yaml and deploys.
3. Supabase > Authentication > URL Configuration: set Site URL and add Redirect URL
   https://YOUR-APP.onrender.com/**   (needed for email confirmation + forgot-password links).

## Online Uno (v112)
- Game rules run on the server in `uno.mjs`; keep it next to `server.mjs` when you deploy (on Render, push both files to the GitHub repo). It is not served to browsers.
- The Netlify + Supabase build has no Uno online: it needs this Node server.

