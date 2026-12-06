// Great Commission: Online Uno (server side)
//
// The server owns the game: it shuffles, deals, checks every move and only ever sends
// a player their OWN hand, so nobody can peek or cheat. server.mjs wires it in with three calls:
//   unoMessage(id, payload, send)   a client sent { t:'uno', p:payload }
//   unoDown(id, send)               that player's socket closed (they get a short grace period)
//   unoUp(id, send)                 that player (re)connected
// `send(playerId, obj)` delivers { t:'uno', p:obj } to one connected player.
//
// Rules: match the top card by colour or number. Skip, Reverse (acts as Skip with 2 players),
// Draw Two, Wild, Wild Draw Four (the next player draws and loses the turn; no stacking, no challenge).
// Draw one card on your turn: if it can be played you may play it or pass. Down to one card:
// press UNO! (you may press it already with 2 cards). If you forget, any other player can press CATCH
// before the next player acts and you draw 2. First to empty their hand wins the round.

const MAX_SEATS = 8, MIN_SEATS = 2, MAX_TABLES = 60;
const TURN_MS = 45000;      // time to play before the server draws for you
const OFF_TURN_MS = 6000;   // quick auto-turn while a player is disconnected
const GRACE_MS = 60000;     // how long a disconnected player keeps their seat
const AFK_LIMIT = 2;        // timeouts in a row before a player is removed from the round

const tables = new Map();   // tableId -> table
const where = new Map();    // playerId -> tableId
const watching = new Set(); // players looking at the table list
let seq = 1, evSeq = 1;

const clean = (s, d) => String(s == null ? d : s).replace(/[<>&"'`\\]/g, "").trim().slice(0, 20) || d;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const COLOR = { r: "red", y: "yellow", g: "green", b: "blue" };

function newDeck() {
  const d = [];
  for (const c of "rygb") {
    d.push(c + "0");
    for (let n = 1; n <= 9; n++) d.push(c + n, c + n);
    for (const v of "SRD") d.push(c + v, c + v);
  }
  for (let i = 0; i < 4; i++) d.push("wW", "wF");
  return shuffle(d);
}

const seatOf = (t, id) => t.seats.find(s => s.id === id);
const idxOf = (t, id) => t.seats.findIndex(s => s.id === id);
const live = t => t.seats.filter(s => !s.gone);
const top = t => t.disc[t.disc.length - 1];
const canPlay = (t, c) => c[0] === "w" || c[0] === t.col || c[1] === top(t)[1];

function drawCard(t) {
  if (!t.deck.length) {
    if (t.disc.length > 1) { const tp = t.disc.pop(); t.deck = shuffle(t.disc); t.disc = [tp]; }
  }
  return t.deck.pop() || null;
}
function give(t, seat, n) { let k = 0; for (let i = 0; i < n; i++) { const c = drawCard(t); if (c) { seat.hand.push(c); k++; } } fix(seat); return k; }
function fix(seat) { if (seat.hand.length !== 1 && seat.hand.length !== 2) seat.said = false; }
function nextIdx(t, from, dir) {
  const n = t.seats.length; let i = from;
  for (let k = 0; k < n; k++) { i = (i + dir + n) % n; if (!t.seats[i].gone) return i; }
  return from;
}

function ev(t, k, by, to, n) { t.ev = { n: evSeq++, k, by: by || null, to: to || null, c: n || 0 }; }

function view(t, id) {
  const me = seatOf(t, id), cur = t.seats[t.cur];
  return {
    k: "table", id: t.id, name: t.name, host: t.host, status: t.status, max: MAX_SEATS, min: MIN_SEATS, round: t.round,
    you: me ? me.hand.slice() : [], top: t.status === "lobby" ? null : top(t), col: t.col,
    turn: t.status === "play" && cur ? cur.id : null, dir: t.dir, drew: !!t.drew, drewIdx: t.drewIdx,
    pend: t.pend, winner: t.winner, msg: t.msg, deck: t.deck.length, ev: t.ev,
    sec: t.status === "play" ? Math.max(0, Math.ceil((t.dl - Date.now()) / 1000)) : 0,
    seats: t.seats.map(s => ({ id: s.id, name: s.name, n: s.hand.length, said: s.said, gone: s.gone, off: s.off, wins: t.wins[s.id] || 0 })),
  };
}
function push(t) { for (const s of t.seats) if (!s.gone || t.status !== "play") t.send(s.id, { k: "table", ...view(t, s.id) }); }
function pushLobby(send) {
  const list = [...tables.values()].map(t => ({
    id: t.id, name: t.name, host: (seatOf(t, t.host) || {}).name || "?", n: t.seats.length, max: MAX_SEATS, status: t.status,
  }));
  for (const id of watching) if (!where.has(id)) send(id, { k: "lobby", tables: list });
}

function clearTimers(t) { if (t.timer) clearTimeout(t.timer); t.timer = null; }
function startTurn(t) {
  clearTimers(t);
  const cur = t.seats[t.cur];
  t.drew = false; t.drewIdx = -1;
  const ms = cur.off ? OFF_TURN_MS : TURN_MS;
  t.dl = Date.now() + ms;
  t.timer = setTimeout(() => timeout(t), ms + 50);
}
function timeout(t) {
  if (t.status !== "play") return;
  const cur = t.seats[t.cur]; if (!cur) return;
  cur.afk = (cur.afk || 0) + 1;
  t.pend = null;
  if (cur.afk > AFK_LIMIT && !cur.off) { removeFromRound(t, cur, cur.name + " was away too long and was removed from this round."); return; }
  if (!t.drew) { const c = drawCard(t); if (c) { cur.hand.push(c); fix(cur); } }
  t.msg = cur.name + " ran out of time. They drew a card and passed.";
  t.cur = nextIdx(t, t.cur, t.dir);
  startTurn(t); push(t);
}

function endRound(t, winnerSeat, why) {
  clearTimers(t);
  t.status = "done"; t.winner = winnerSeat ? winnerSeat.id : null; t.pend = null;
  if (winnerSeat) t.wins[winnerSeat.id] = (t.wins[winnerSeat.id] || 0) + 1;
  t.msg = why;
  ev(t, "win", winnerSeat && winnerSeat.id, null, t.seats.filter(s => !s.gone).length);
  push(t);
}
function removeFromRound(t, seat, text) {
  seat.gone = true;
  t.deck = shuffle(t.deck.concat(seat.hand)); seat.hand = []; seat.said = false;
  const rest = live(t);
  if (rest.length <= 1) { endRound(t, rest[0] || null, text + " Only one player is left, so they win."); return; }
  t.msg = text;
  if (t.seats[t.cur] === seat) { t.cur = nextIdx(t, t.cur, t.dir); startTurn(t); }
  push(t);
}

function leaveTable(id, send, quiet) {
  const tid = where.get(id); if (!tid) return;
  const t = tables.get(tid); where.delete(id);
  if (!t) return;
  const i = idxOf(t, id), seat = t.seats[i];
  if (!seat) return;
  if (seat.grace) { clearTimeout(seat.grace); seat.grace = null; }
  if (t.status === "play") {
    removeFromRound(t, seat, seat.name + " left the table.");
    // keep the seat object in the list for the rest of this round so turn order stays stable
  } else {
    t.seats.splice(i, 1);
    if (t.host === id && t.seats.length) t.host = t.seats[0].id;
    if (t.cur >= t.seats.length) t.cur = 0;
  }
  if (!quiet) send(id, { k: "left" });
  // if nobody real is left, close the table
  const still = t.seats.filter(s => where.get(s.id) === t.id);
  if (!still.length) { clearTimers(t); tables.delete(t.id); }
  else {
    if (t.host === id || !where.has(t.host) || where.get(t.host) !== t.id) t.host = still[0].id;
    if (t.status !== "play") { t.seats = t.seats.filter(s => where.get(s.id) === t.id); }
    push(t);
  }
  pushLobby(send);
}

function startRound(t) {
  const act = t.seats.filter(s => where.get(s.id) === t.id);
  t.seats = act;
  t.deck = newDeck(); t.disc = []; t.dir = 1; t.pend = null; t.winner = null; t.drew = false; t.drewIdx = -1; t.round++;
  for (const s of t.seats) { s.hand = []; s.said = false; s.gone = false; s.afk = 0; }
  for (let i = 0; i < 7; i++) for (const s of t.seats) s.hand.push(t.deck.pop());
  let f = t.deck.pop();
  while (f[0] === "w" || !/\d/.test(f[1])) { t.deck.unshift(f); f = t.deck.pop(); }
  t.disc.push(f); t.col = f[0];
  t.status = "play"; t.cur = Math.floor(Math.random() * t.seats.length);
  t.msg = "New round! " + t.seats[t.cur].name + " goes first.";
  ev(t, "start", t.host, null, t.seats.length);
  startTurn(t); push(t);
}

function applyPlay(t, seat, ci, ch) {
  const c = seat.hand.splice(ci, 1)[0];
  t.disc.push(c); t.col = c[0] === "w" ? ch : c[0];
  seat.afk = 0; t.drew = false;
  const v = c[1], me = seat.name;
  let text = me + " played.";
  const victimIdx = nextIdx(t, t.cur, t.dir);
  let skip = false;
  if (v === "D") { const vic = t.seats[victimIdx]; give(t, vic, 2); text = me + " played Draw 2. " + vic.name + " draws 2 and loses a turn."; skip = true; }
  else if (v === "F") { const vic = t.seats[victimIdx]; give(t, vic, 4); text = me + " played Wild Draw 4. " + vic.name + " draws 4 and loses a turn."; skip = true; }
  else if (v === "S") { text = me + " played Skip. " + t.seats[victimIdx].name + " loses a turn."; skip = true; }
  else if (v === "R") {
    if (live(t).length === 2) { text = me + " played Reverse (it works like a Skip with two players)."; skip = true; }
    else { t.dir = -t.dir; text = me + " played Reverse."; }
  }
  if (c[0] === "w") text += " Colour is " + COLOR[t.col] + ".";
  if (!seat.hand.length) {
    fix(seat);
    endRound(t, seat, me + " played the last card and wins the round!");
    return;
  }
  fix(seat);
  if (seat.hand.length === 1) {
    if (seat.said) { t.pend = null; text += " " + me + ": UNO!"; } else t.pend = seat.id;
  }
  t.msg = text;
  t.cur = skip ? nextIdx(t, victimIdx, t.dir) : nextIdx(t, t.cur, t.dir);
  startTurn(t); push(t);
}

function handle(id, p, send) {
  if (!p || typeof p !== "object") return;
  const a = p.a;
  if (a === "watch") { watching.add(id); if (!where.has(id)) pushLobby(send); else { const t = tables.get(where.get(id)); if (t) send(id, { k: "table", ...view(t, id) }); } return; }
  if (a === "unwatch") { watching.delete(id); return; }
  const name = clean(p.name, "Player");

  if (a === "create") {
    if (where.has(id)) { send(id, { k: "err", m: "You are already at a table. Leave it first." }); return; }
    if (tables.size >= MAX_TABLES) { send(id, { k: "err", m: "The server is full of tables right now. Try again in a minute." }); return; }
    const t = { id: "t" + (seq++), name: name + "'s table", host: id, status: "lobby", seats: [], deck: [], disc: [], col: "r", cur: 0, dir: 1, drew: false, drewIdx: -1, pend: null, winner: null, msg: "Waiting for players. Share the table with a friend.", timer: null, dl: 0, wins: {}, round: 0, ev: null, send };
    t.seats.push({ id, name, hand: [], said: false, gone: false, off: false, afk: 0, grace: null });
    tables.set(t.id, t); where.set(id, t.id); push(t); pushLobby(send); return;
  }
  if (a === "join") {
    if (where.has(id)) { send(id, { k: "err", m: "You are already at a table." }); return; }
    const t = tables.get(String(p.tid));
    if (!t) { send(id, { k: "err", m: "That table is gone." }); pushLobby(send); return; }
    if (t.status !== "lobby") { send(id, { k: "err", m: "That game already started. Join the next round." }); return; }
    if (t.seats.length >= MAX_SEATS) { send(id, { k: "err", m: "That table is full." }); return; }
    // keep names readable: add a number if the same name is taken
    let nm = name, k = 2; while (t.seats.some(s => s.name === nm)) nm = name + " " + k++;
    t.seats.push({ id, name: nm, hand: [], said: false, gone: false, off: false, afk: 0, grace: null });
    where.set(id, t.id); t.send = send; t.msg = nm + " joined the table.";
    push(t); pushLobby(send); return;
  }

  const t = tables.get(where.get(id));
  if (!t) { send(id, { k: "left" }); return; }
  t.send = send;
  const seat = seatOf(t, id);
  if (!seat) return;

  if (a === "leave") { leaveTable(id, send); return; }

  if (a === "start" || a === "again") {
    if (t.host !== id) { send(id, { k: "err", m: "Only the host can start the game." }); return; }
    if (a === "again" && t.status !== "done") return;
    if (a === "start" && t.status !== "lobby") return;
    if (t.seats.filter(s => where.get(s.id) === t.id).length < MIN_SEATS) { send(id, { k: "err", m: "You need at least 2 players." }); return; }
    startRound(t); pushLobby(send); return;
  }
  if (a === "reset") { // back to the waiting room so new people can join
    if (t.host !== id || t.status !== "done") return;
    t.status = "lobby"; t.winner = null; t.msg = "Waiting for players."; t.seats = t.seats.filter(s => where.get(s.id) === t.id);
    push(t); pushLobby(send); return;
  }
  if (t.status !== "play") return;

  if (a === "uno") {
    if (seat.gone || seat.hand.length < 1 || seat.hand.length > 2) return;
    seat.said = true;
    if (t.pend === id) t.pend = null;
    t.msg = seat.name + ": UNO!"; ev(t, "uno", id); push(t); return;
  }
  if (a === "catch") {
    if (!t.pend || t.pend === id || seat.gone) return;
    const vic = seatOf(t, t.pend);
    if (!vic || vic.said || vic.hand.length !== 1) { t.pend = null; return; }
    give(t, vic, 2); t.pend = null;
    t.msg = seat.name + " caught " + vic.name + " without a UNO! " + vic.name + " draws 2.";
    ev(t, "catch", id, vic.id, 2); push(t); return;
  }

  // everything below needs it to be your turn
  const cur = t.seats[t.cur];
  if (!cur || cur.id !== id || seat.gone) return;

  if (a === "draw") {
    if (t.drew) return;
    t.pend = null;
    const c = drawCard(t);
    if (!c) { t.msg = seat.name + " could not draw (no cards left) and passed."; t.cur = nextIdx(t, t.cur, t.dir); startTurn(t); push(t); return; }
    seat.hand.push(c); fix(seat); seat.afk = 0;
    if (canPlay(t, c)) { t.drew = true; t.drewIdx = seat.hand.length - 1; t.msg = seat.name + " drew a card and can play it."; clearTimers(t); t.dl = Date.now() + TURN_MS; t.timer = setTimeout(() => timeout(t), TURN_MS + 50); }
    else { t.msg = seat.name + " drew a card and passed."; t.cur = nextIdx(t, t.cur, t.dir); startTurn(t); }
    push(t); return;
  }
  if (a === "pass") {
    if (!t.drew) return;
    t.pend = null; t.msg = seat.name + " passed."; t.cur = nextIdx(t, t.cur, t.dir); startTurn(t); push(t); return;
  }
  if (a === "play") {
    const ci = p.i | 0;
    if (ci < 0 || ci >= seat.hand.length) return;
    if (t.drew && ci !== t.drewIdx) { send(id, { k: "err", m: "After drawing you can only play the card you drew, or pass." }); return; }
    const c = seat.hand[ci];
    if (!canPlay(t, c)) { send(id, { k: "err", m: "That card does not match." }); return; }
    let ch = null;
    if (c[0] === "w") { ch = String(p.ch || ""); if (!"rygb".includes(ch) || ch.length !== 1) { send(id, { k: "err", m: "Pick a colour for the wild card." }); return; } }
    t.pend = null;
    applyPlay(t, seat, ci, ch); return;
  }
}

export function unoMessage(id, p, send) { try { handle(id, p, send); } catch (e) { console.error("[uno]", e); try { send(id, { k: "err", m: "Something went wrong at the table." }); } catch {} } }

export function unoDown(id, send) {
  watching.delete(id);
  const t = tables.get(where.get(id)); if (!t) return;
  const seat = seatOf(t, id); if (!seat) return;
  if (t.status === "lobby" || t.status === "done") { leaveTable(id, send, true); return; }
  seat.off = true;
  seat.grace = setTimeout(() => { seat.grace = null; if (seat.off) leaveTable(id, send, true); }, GRACE_MS);
  t.msg = seat.name + " lost their connection.";
  if (t.seats[t.cur] === seat && t.status === "play") startTurn(t);
  t.send = send; push(t);
}

export function unoUp(id, send) {
  const t = tables.get(where.get(id)); if (!t) return;
  const seat = seatOf(t, id); if (!seat) return;
  if (seat.grace) { clearTimeout(seat.grace); seat.grace = null; }
  if (seat.off) { seat.off = false; t.msg = seat.name + " is back."; if (t.seats[t.cur] === seat && t.status === "play") startTurn(t); }
  t.send = send; push(t);
}

// test hook (used by the smoke test, harmless in production)
export const _unoState = { tables, where };
