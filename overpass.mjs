// Same-origin Overpass proxy for Netlify Functions (v2 / Web API signature).
//
// Time budget: Netlify's default synchronous limit is 10 s (up to 26 s on some plans). The whole
// request - cold start, upstream calls, JSON handling - must finish inside it, otherwise Netlify
// answers 504 itself. BUDGET_MS defaults to 8.5 s; raise OVERPASS_BUDGET_MS only if your site's
// function timeout has been raised.
//
// Strategy: "hedged" requests. Start the first endpoint; if it fails fast, start the next one
// immediately; if it is merely slow, start the next after HEDGE_MS without cancelling the first.
// First good answer wins, the rest are aborted. The Overpass [timeout:N] in the query is rewritten
// to the time actually left so upstream servers do not keep computing after we gave up.

const DEFAULT_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
  "https://z.overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.osm.jp/api/interpreter",
  "https://overpass.openstreetmap.ru/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
];
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const UA = "DeKalbZombieSurvival-proxy/2.0 (Netlify function; OpenStreetMap Overpass client)";
const MAX_REQ_BYTES = 40000;
const MAX_QUERY_CHARS = 30000;
const MAX_RESP_BYTES = 5500000; // Netlify synchronous response limit is ~6 MB

const envNum = (name, def, lo, hi) => {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? Math.min(hi, Math.max(lo, v)) : def;
};
const endpoints = () => {
  const list = (process.env.OVERPASS_ENDPOINTS || "").split(",").map(s => s.trim()).filter(s => /^https?:\/\//.test(s));
  return list.length ? list : DEFAULT_ENDPOINTS;
};
const hostOf = u => { try { return new URL(u).host; } catch { return u; } };
const reply = (status, obj, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { ...JSON_HEADERS, ...extra } });

function checkBbox(query) {
  const m = query.match(/\[bbox:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]/);
  if (!m) return "query must contain a global [bbox:south,west,north,east]";
  const [s, w, n, e] = m.slice(1).map(Number);
  if (s < -90 || n > 90 || w < -180 || e > 180) return "bbox outside valid lat/lon range";
  if (!(n > s) || !(e > w)) return "bbox is empty or inverted";
  if (n - s > 0.1 || e - w > 0.1) return "bbox too large (max 0.1 degrees per side)";
  return null;
}

async function tryEndpoint(endpoint, query, signal) {
  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
      accept: "application/json",
      "user-agent": UA
    },
    body: "data=" + encodeURIComponent(query),
    signal
  });
  if (!resp.ok) {
    const e = new Error("HTTP " + resp.status);
    e.status = resp.status;
    e.retryAfter = Number(resp.headers.get("retry-after")) || 0;
    throw e;
  }
  const text = await resp.text();
  let data;
  try { data = JSON.parse(text); }
  catch { const e = new Error("non-JSON answer (probably an HTML error page)"); e.status = resp.status; throw e; }
  if (typeof data?.remark === "string" && /error|timed out|out of memory/i.test(data.remark)) {
    const e = new Error(data.remark.slice(0, 200)); e.status = 200; throw e;
  }
  return data;
}

function race(query, list, budgetMs, hedgeMs, clientSignal) {
  return new Promise(resolve => {
    const started = Date.now(), deadline = started + budgetMs;
    const clientSecs = Number((query.match(/\[timeout:(\d+)\]/) || [])[1]) || 25;
    const running = new Map(), failures = [];
    let next = 0, finished = false, hedgeTimer = null;
    const deadlineTimer = setTimeout(() => {
      for (const a of running.values())
        failures.push({ endpoint: a.host, status: 0, ms: Date.now() - a.t0, message: "no answer before proxy deadline" });
      finish({ ok: false, failures });
    }, budgetMs);
    function finish(res) {
      if (finished) return;
      finished = true;
      clearTimeout(hedgeTimer); clearTimeout(deadlineTimer);
      for (const a of running.values()) a.ac.abort();
      res.failures = failures;
      resolve(res);
    }
    function launch() {
      if (finished || next >= list.length) return;
      const idx = next++, host = hostOf(list[idx]), ac = new AbortController(), t0 = Date.now();
      running.set(idx, { ac, t0, host });
      const secs = Math.max(2, Math.min(clientSecs, Math.floor((deadline - t0) / 1000)));
      const q = /\[timeout:\d+\]/.test(query)
        ? query.replace(/\[timeout:\d+\]/, "[timeout:" + secs + "]")
        : query.replace(/^\[out:json\]/, "[out:json][timeout:" + secs + "]");
      tryEndpoint(list[idx], q, ac.signal).then(
        data => finish({ ok: true, data, host, ms: Date.now() - t0 }),
        err => {
          running.delete(idx);
          if (finished) return;
          failures.push({
            endpoint: host, status: err.status || 0, ms: Date.now() - t0,
            message: err.name === "AbortError" ? "aborted" : String(err.message || err),
            retryAfter: err.retryAfter || 0
          });
          if (next < list.length) launch();
          else if (running.size === 0) finish({ ok: false });
        }
      );
      clearTimeout(hedgeTimer);
      if (next < list.length) hedgeTimer = setTimeout(launch, hedgeMs);
    }
    if (clientSignal) {
      if (clientSignal.aborted) return finish({ ok: false, aborted: true });
      clientSignal.addEventListener("abort", () => finish({ ok: false, aborted: true }), { once: true });
    }
    launch();
  });
}

// Keep only what the game reads and drop null geometry points. Shrinks answers well below
// Netlify's 6 MB response limit.
function slim(data) {
  const els = Array.isArray(data?.elements) ? data.elements : [];
  for (const el of els) {
    delete el.nodes; delete el.bounds;
    if (Array.isArray(el.geometry)) el.geometry = el.geometry.filter(Boolean);
    if (Array.isArray(el.members))
      for (const m of el.members) {
        delete m.ref; delete m.type;
        if (Array.isArray(m.geometry)) m.geometry = m.geometry.filter(Boolean);
      }
  }
  return { elements: els, osm_base: data?.osm3s?.timestamp_osm_base };
}

// GET ?diag=1 : sends a trivial query to every mirror from Netlify and reports status + latency.
// Separates "mirrors unreachable/overloaded" from "our map query is too heavy".
async function diagnose() {
  const probe = "[out:json][timeout:6];node(1);out;";
  const rows = await Promise.all(endpoints().map(async ep => {
    const t0 = Date.now(), ac = new AbortController(), timer = setTimeout(() => ac.abort(), 7000);
    try {
      const r = await fetch(ep, {
        method: "POST", signal: ac.signal,
        headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8", accept: "application/json", "user-agent": UA },
        body: "data=" + encodeURIComponent(probe)
      });
      const text = await r.text();
      let json = true; try { JSON.parse(text); } catch { json = false; }
      return { endpoint: hostOf(ep), status: r.status, ms: Date.now() - t0, validJson: json, retryAfter: r.headers.get("retry-after") };
    } catch (e) {
      return { endpoint: hostOf(ep), status: 0, ms: Date.now() - t0, error: e?.name === "AbortError" ? "no answer in 7 s" : String(e?.message || e) };
    } finally { clearTimeout(timer); }
  }));
  return reply(200, { note: "Trivial query; healthy mirrors answer in well under 2 s.", results: rows });
}

export default async (request) => {
  if (request.method === "GET" && new URL(request.url).searchParams.has("diag")) return diagnose();
  if (request.method !== "POST")
    return reply(405, { error: "POST required", code: "method_not_allowed" }, { allow: "POST" });

  let raw;
  try { raw = await request.text(); } catch { return reply(400, { error: "Could not read request body", code: "bad_body" }); }
  if (raw.length > MAX_REQ_BYTES) return reply(413, { error: "Request body too large", code: "too_large" });
  let body;
  try { body = JSON.parse(raw); } catch { return reply(400, { error: "Invalid JSON body", code: "bad_json" }); }

  const query = body?.query;
  if (typeof query !== "string" || !query.startsWith("[out:json]") || query.length > MAX_QUERY_CHARS)
    return reply(400, { error: "Invalid Overpass query (must be a string starting with [out:json])", code: "bad_query" });
  const bboxProblem = checkBbox(query);
  if (bboxProblem) return reply(400, { error: "Invalid Overpass query: " + bboxProblem, code: "bad_bbox" });

  const budget = envNum("OVERPASS_BUDGET_MS", 8500, 1000, 24000);
  const hedge = envNum("OVERPASS_HEDGE_MS", 2000, 100, 10000);
  const started = Date.now();
  const res = await race(query, endpoints(), budget, hedge, request.signal);

  if (res.ok) {
    const out = JSON.stringify(slim(res.data));
    const bytes = Buffer.byteLength(out);
    if (bytes > MAX_RESP_BYTES)
      return reply(502, {
        error: "Map tile is too large for a Netlify function response (" + bytes + " bytes)",
        code: "response_too_large", bytes, endpoint: res.host
      });
    return new Response(out, {
      status: 200,
      headers: { ...JSON_HEADERS, "x-overpass-endpoint": res.host, "x-overpass-ms": String(res.ms), "x-proxy-ms": String(Date.now() - started) }
    });
  }
  if (res.aborted) return reply(499, { error: "Client closed request", code: "client_closed" });

  const f = res.failures;
  const busy = f.some(x => x.status === 429 || x.status === 504);
  const code = busy ? "upstream_busy" : f.some(x => x.status === 0) ? "upstream_timeout" : "upstream_error";
  const retry = Math.max(busy ? 10 : 5, ...f.map(x => x.retryAfter || 0));
  return reply(502, {
    error: busy
      ? "Overpass servers are overloaded or rate-limiting. The game will retry automatically."
      : "No Overpass server answered in time. The game will retry automatically.",
    code, details: f, elapsedMs: Date.now() - started, budgetMs: budget
  }, { "retry-after": String(Math.min(60, retry)) });
};
