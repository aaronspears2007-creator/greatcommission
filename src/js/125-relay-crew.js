// ================= v267 RELAY CREW: Story build step 4. Bring friends into your relay as Engineer, Lookout, Runner, Voice-keeper or Decoy =================
// Vision: docs/GAME_VISION.md ("Multiplayer: coordination under pressure": interdependent roles, different information per player, a signal wheel, no text chat).
// HOST = the player who owns the relay (122-light-the-signal.js). Open the 📣 CREW button, tap "Call crew": Story players within 2 km get an invite and pick a role.
// GUEST = a crew member. While in a crew you do not get a relay of your own; you follow the host's mast beacon. Roles, every effect a real number:
//   🔧 Engineer  within 14 m of the mast: raising the aerial, connecting power and setting the mic take HALF the time.
//   🚗 Runner    within 20 m of the host while collecting parts or power: the pick-up takes HALF the time.
//   👀 Lookout   within 60 m of the mast: patrols and drones notice the host 30% slower. The Lookout sees the van's distance and direction on a chip; the host gets a warning line from 450 m (alone: 330 m).
//   🎙️ Voice-keeper within 18 m of the mast: the broadcast needs 6 s LESS, and the Voice may stand 10 m farther away.
//   🪤 Decoy     goes 90 m or more from the mast and taps "Place the decoy": the box is set for the host. Staying within 40 m of the box makes the van lose 20 s there instead of 12.
//   One of each role. Crew up to 5. Guests get half the pay and one believer when the relay ends well (full or flicker).
// SIGNAL WHEEL: ✅ GO, ✋ HOLD, ⚠️ DANGER, 💨 SCATTER. Everyone in the crew sees a banner and a sign floats over the sender's head for 6 s. No text chat.
// Messages ride the server's existing "op" relay (server.mjs whitelist: k inv/join/no/here/left/move/res/end; fields name, role, title, icon, txt, lat, lon, t, net, win), so NO server change is needed.
// All of ours carry title "SG" so 120-coop-operations.js ignores them. Crew lives only in this session (not saved). Needs 115, 122 (gcRelay) and multiplayer on.
// Stats: crew_relays (relays finished as host with crew or as a guest), crew_roles_sg (different roles played), crew_signals (wheel signals sent).
(() => {
  const G = () => window.gcStory, R = () => window.gcRelay;
  if (!G() || !R() || typeof THREE === 'undefined') return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const story = () => { try { return G().story() && G().get().seen } catch (e) { return false } };
  const on = () => { try { return typeof mpConnected !== 'undefined' && mpConnected && mpChannel } catch (e) { return false } };
  const send = (to, p) => { try { if (on()) { p.title = 'SG'; mpChannel.send({ event: 'op', to, payload: p }) } } catch (e) {} };
  const myName = () => { try { return (typeof mpName === 'function' ? mpName() : '') || 'A friend' } catch (e) { return 'A friend' } };
  const xz = (la, lo) => { try { return [lx(lo), lz(la)] } catch (e) { return null } };
  const ll = (x, z) => { try { const q = toLL(x, z); return [Math.round(q[0] * 1e5) / 1e5, Math.round(q[1] * 1e5) / 1e5] } catch (e) { return [0, 0] } };
  const me = () => P.position;
  const CFG = { range: 2000, max: 5, eng: 14, run: 20, look: 60, keep: 18, decoyMin: 90, decoyNear: 40, decoyHold: 20, engMul: .5, runMul: .5, lookMul: .7, keepCut: 6, keepExtra: 10, warn: 450, stateEvery: 2.5, sigShow: 6, wheelCool: 3, inviteT: 40 };
  const ROLES = { engineer: ['🔧', 'Engineer', 'Halves mast work when within ' + CFG.eng + ' m of the mast'], runner: ['🚗', 'Runner', 'Halves parts and power pick-ups when within ' + CFG.run + ' m of the host'],
    lookout: ['👀', 'Lookout', 'Patrols notice the host 30% slower; sees the van on a chip'], keeper: ['🎙️', 'Voice-keeper', 'Broadcast needs 6 s less when at the mast'], decoy: ['🪤', 'Decoy', 'Places the decoy for the host; stay near it to hold the van longer'] };
  const SIGS = { go: ['✅', 'GO'], hold: ['✋', 'HOLD'], danger: ['⚠️', 'DANGER'], scatter: ['💨', 'SCATTER'] };
  const crew = new Map();           // HOST: id -> {name, role}
  let gst = null;                   // GUEST: {host, name, x, z, role, state:'inv'|'in', invT, van:null|{x,z}, cv:'', dc:null|{x,z}, stage:0}
  const hostActive = () => crew.size > 0;
  const remote = id => { try { return remotePlayers.get(id) } catch (e) { return null } };
  const rpos = id => { const r = remote(id); if (!r || !r.data || !Number.isFinite(+r.data.lat)) return null; const p = xz(+r.data.lat, +r.data.lon); return p ? { x: p[0], z: p[1] } : null };
  const mastPos = () => { try { const pl = R().plan(); if (!pl || !pl.site) return null; return { x: lx(pl.site.ll[1]), z: lz(pl.site.ll[0]) } } catch (e) { return null } };
  const near = (id, a, r) => { const p = rpos(id); return !!(p && a && Math.hypot(p.x - a.x, p.z - a.z) < r) };
  const crewWith = (role, test) => { for (const [id, c] of crew) if (c.role === role && test(id)) return true; return false };
  const compass = (a, b) => { const d = Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI, n = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']; return n[Math.round(((d + 360) % 360) / 45) % 8] };
  // ---------- numbers the relay and danger code read (hooks in 122 and 123)
  window.gcSignalCrew = {
    guest: () => !!gst,
    has: role => { if (!hostActive()) return false; const m = mastPos(); if (role === 'keeper') return crewWith('keeper', id => near(id, m, CFG.keep)); return crewWith(role, id => near(id, m, CFG.keep)) },
    holdMul: (stage, arm) => {
      if (!hostActive()) return 1; const m = mastPos(), pl = R().plan();
      if ((stage === 'parts' || stage === 'power') && crewWith('runner', id => near(id, { x: me().x, z: me().z }, CFG.run))) return CFG.runMul;
      if (stage === 'site' && arm <= 2 && crewWith('engineer', id => near(id, m, CFG.eng))) return CFG.engMul;
      return 1;
    },
    keeperCut: () => (hostActive() && crewWith('keeper', id => near(id, mastPos(), CFG.keep))) ? CFG.keepCut : 0,
    keeperReach: () => (hostActive() && crewWith('keeper', id => near(id, mastPos(), CFG.keep))) ? CFG.keepExtra : 0,
    decoyHold: pl => { try { if (!hostActive() || !pl || !pl.decoy) return 0; const d = { x: lx(pl.decoy[1]), z: lz(pl.decoy[0]) }; return crewWith('decoy', id => near(id, d, CFG.decoyNear)) ? CFG.decoyHold - 12 : 0 } catch (e) { return 0 } },
    fillMul: () => (hostActive() && crewWith('lookout', id => near(id, mastPos(), CFG.look))) ? CFG.lookMul : 1,
    onFinish: how => {
      if (!hostActive()) { return }
      const win = how === 'full' || how === 'flick', amt = win ? Math.floor((how === 'full' ? R().CFG.rewardFull : R().CFG.rewardFlick) / 2) : 0;
      for (const id of crew.keys()) send(id, { k: 'end', icon: 'done', win: win ? 1 : 0, net: amt, txt: win ? (how === 'full' ? 'FULL SIGNAL! The whole city heard it.' : 'FLICKER. It got out, just barely.') : 'STATIC. The van took the mast. Everyone scatter.' });
      if (win) ae('stat', 'crew_relays', 1); crew.clear(); redraw();
    },
    crew, state: () => ({ gst }), CFG
  };
  // ---------- messages
  const wrap = window.gcOpMsg;
  window.gcOpMsg = function (p) {
    try {
      if (p && p.title === 'SG') { handle(p); return }
    } catch (e) { window.gcSignalCrew.err = String(e && e.stack || e).slice(0, 300) }
    return wrap && wrap.apply(this, arguments);
  };
  function handle(p) {
    if (typeof p.from !== 'string' || !story()) return;
    const k = p.k, ic = p.icon, nm = String(p.name || 'A friend').slice(0, 20);
    // HOST receives
    if (k === 'join') {
      const pl = R().plan(); if (!pl) { send(p.from, { k: 'end', icon: 'none', txt: 'That relay is already over.' }); return }
      if (!ROLES[p.role]) return;
      if ([...crew.values()].some(c => c.role === p.role) || crew.size >= CFG.max) { send(p.from, { k: 'no', icon: 'taken', role: p.role }); return }
      crew.set(p.from, { name: nm, role: p.role }); sfx('ding'); sy('👥 ' + nm + ' joined as ' + ROLES[p.role][0] + ' ' + ROLES[p.role][1] + '.'); sendState(p.from); sendBrief(p.from); redraw(); return;
    }
    if (k === 'left' && crew.has(p.from)) { sy('👥 ' + crew.get(p.from).name + ' left the crew.'); crew.delete(p.from); redraw(); return }
    if (k === 'res' && ic === 'sig' && crew.has(p.from)) { showSig(p.from, p.role, nm); for (const id of crew.keys()) if (id !== p.from) send(id, { k: 'res', icon: 'sig', role: p.role, name: crew.get(p.from).name, txt: p.from }); return }
    if (k === 'move' && ic === 'decoy' && crew.has(p.from) && crew.get(p.from).role === 'decoy') {
      const pl = R().plan(); if (!pl || pl.decoy || !Number.isFinite(+p.lat)) return; const m = mastPos(), q = xz(+p.lat, +p.lon);
      if (!m || !q || Math.hypot(q[0] - m.x, q[1] - m.z) < CFG.decoyMin - 10) return;
      pl.decoy = [+p.lat, +p.lon]; try { G().save() } catch (e) {} ae('stat', 'relay_decoys', 1); sfx('click'); sy('🪤 ' + crew.get(p.from).name + ' set the decoy box. The van will chase the wrong signal first.'); return;
    }
    // GUEST receives
    if (k === 'inv' && ic === 'invite') {
      if (gst || hostActive() || R().plan() || (window.gcJailed && gcJailed())) return;
      const q = xz(+p.lat, +p.lon); if (!q) return;
      gst = { host: p.from, name: nm, x: q[0], z: q[1], role: '', state: 'inv', invT: CFG.inviteT, van: null, cv: '', dc: null, stage: 0 }; sfx('banner'); sy('📣 ' + nm + ' needs a crew for a relay. Open 📣 CREW and pick a role.'); redraw(); return;
    }
    if (!gst || p.from !== gst.host) { if (k === 'res' && ic === 'sig' && gst) { /* relayed from host, handled below */ } else return }
    if (k === 'move' && ic === 'brief') { gst.brief = { pid: String(p.role || ''), pname: nm, goal: String(p.txt || 'signal').slice(0, 12) }; showBrief(false); return }
    if (k === 'no' && ic === 'taken') { gst.role = ''; gst.state = 'inv'; sy('That role is taken. Pick another.'); redraw(); return }
    if (k === 'move' && ic === 'state') {
      gst.state = 'in'; gst.stage = p.t || 0; try { const o = JSON.parse(p.txt || '{}'); gst.cv = o.cv || ''; const v = o.vl && xz(o.vl[0], o.vl[1]); gst.van = v ? { x: v[0], z: v[1] } : null; const d = o.dc && xz(o.dc[0], o.dc[1]); gst.dc = d ? { x: d[0], z: d[1] } : null; const m = o.m && xz(o.m[0], o.m[1]); if (m) { gst.x = m[0]; gst.z = m[1] } } catch (e) {}
      gst.t = 0; redraw(); return;
    }
    if (k === 'res' && ic === 'sig') { showSig(p.txt === 'host' ? p.from : String(p.txt || ''), p.role, nm); return }
    if (k === 'end') { const win = !!p.win, amt = Math.max(0, +p.net || 0); sy('📡 ' + (p.txt || 'The relay is over.') + (win && amt ? ' +$' + amt + ' and a new believer.' : '')); if (win) { try { missionReward += amt; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward) } catch (e) {} try { G().join(1, 'From a relay you ran together') } catch (e) {} ae('stat', 'crew_relays', 1); sfx('fanfare') } gst = null; clearBeacons(); redraw(); return }
  }
  // ---------- v275 the full-screen crew briefing: the host sends who they are and the goal once, when a friend is confirmed (fields name, role = person id, txt = goal id)
  function sendBrief(id) {
    try { const s = G().get(); send(id, { k: 'move', icon: 'brief', name: (s.person && s.person.name) || myName(), role: (s.person && s.person.id) || '', txt: s.goal || 'signal' }) } catch (e) {}
  }
  function showBrief(replay) {
    if (!gst || !gst.brief || !window.gcBriefing || !gcBriefing.crew) return;
    const r = ROLES[gst.role] || ['', 'crew', ''];
    gcBriefing.crew({ host: gst.name, pid: gst.brief.pid, pname: gst.brief.pname, goal: gst.brief.goal, role: gst.role, roleName: r[1], roleIcon: r[0], roleLine: r[2] + '.', x: gst.x, z: gst.z }, replay);
  }
  // ---------- host: state to the crew
  function sendState(id) {
    const pl = R().plan(), st = R().state(); if (!pl) return; const m = mastPos(); if (!m) return;
    const stage = pl.stage === 'site' ? (st.L ? 6 : pl.arm >= 3 ? 5 : 4) : ['note', 'parts', 'power', 'voice'].indexOf(pl.stage), o = { m: ll(m.x, m.z), cv: st.cv ? st.cv.phase : '', vl: st.L && st.L.van ? ll(st.L.van.x, st.L.van.z) : 0, dc: pl.decoy ? [Math.round(pl.decoy[0] * 1e5) / 1e5, Math.round(pl.decoy[1] * 1e5) / 1e5] : 0 };
    send(id, { k: 'move', icon: 'state', t: stage, txt: JSON.stringify(o), name: myName() });
  }
  function invite() {
    const pl = R().plan(); if (!pl) { sy('📡 You need an active relay first. A note under a stone starts it.'); return }
    const m = mastPos(); if (!m || !on() || typeof remotePlayers === 'undefined') { sy('Turn multiplayer on first (MENU > Multiplayer).'); return }
    const L = ll(m.x, m.z); let n = 0;
    for (const [id, r] of remotePlayers) { const p = rpos(id); if (!p || crew.has(id)) continue; if (Math.hypot(p.x - me().x, p.z - me().z) < CFG.range) { send(id, { k: 'inv', icon: 'invite', name: myName(), lat: L[0], lon: L[1] }); n++ } }
    sy(n ? '📣 Crew call sent to ' + n + ' player' + (n > 1 ? 's' : '') + '.' : '📣 Nobody in Story mode is within 2 km right now.');
  }
  // ---------- signal wheel
  const signs = [];
  const stex = {};
  function tex(ch) { if (stex[ch]) return stex[ch]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = 'rgba(10,14,22,.8)'; x.beginPath(); x.arc(64, 64, 60, 0, 6.283); x.fill(); x.font = '78px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 70); return stex[ch] = new THREE.CanvasTexture(c) }
  function showSig(id, key, name) {
    const S = SIGS[key]; if (!S) return; sfx(key === 'danger' ? 'buzz' : 'ding'); sy(S[0] + ' ' + name + ': ' + S[1]);
    const r = remote(id); if (r && r.g) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(S[0]), depthTest: false, transparent: true })); sp.scale.set(1.8, 1.8, 1); sp.position.y = 5.2; r.g.add(sp); signs.push({ sp, g: r.g, t: CFG.sigShow }) }
  }
  let wheelT = 0;
  function signal(key) {
    if (performance.now() < wheelT) return; wheelT = performance.now() + CFG.wheelCool * 1000;
    const nm = myName();
    if (gst && gst.state === 'in') send(gst.host, { k: 'res', icon: 'sig', role: key, name: nm });
    else if (hostActive()) for (const id of crew.keys()) send(id, { k: 'res', icon: 'sig', role: key, name: nm, txt: 'host' });
    else return;
    // my own sign above my head is not drawn; others see it. A short confirmation:
    sy(SIGS[key][0] + ' Signal sent: ' + SIGS[key][1]); ae('stat', 'crew_signals', 1);
  }
  // ---------- guest: beacons and role actions
  const B = new THREE.Group(); sc.add(B); let mast = null, box = null;
  function clearBeacons() { while (B.children.length) B.remove(B.children[0]); mast = box = null }
  function beacon(x, z, col, h) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, h || 60, 8, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide })); m.position.y = (h || 60) / 2; g.add(m); g.position.set(x, gH(x, z), z); B.add(g); return g }
  // ---------- UI: one round button, one panel
  const btn = document.createElement('button'); btn.textContent = '📣'; btn.title = 'Crew';
  btn.style.cssText = 'position:fixed;right:10px;bottom:150px;z-index:61;width:44px;height:44px;border-radius:50%;border:2px solid #7fb2ff;background:rgba(20,28,44,.85);color:#fff;font-size:20px;display:none';
  const chip = document.createElement('div'); chip.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 100px);transform:translateX(-50%);z-index:60;padding:3px 10px;border-radius:999px;font:600 12px system-ui,sans-serif;color:#fff;background:rgba(20,24,32,.78);pointer-events:none;display:none;white-space:nowrap';
  const pan = document.createElement('div'); pan.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;width:min(92vw,340px);max-height:80vh;overflow:auto;background:#161b26;color:#fff;border:1px solid #3a4a68;border-radius:12px;padding:12px;font:14px system-ui,sans-serif;display:none';
  document.body.append(btn, chip, pan);
  let open = false, lastKey = '';
  const bs = 'display:block;width:100%;margin:5px 0;padding:9px;border-radius:8px;border:1px solid #3a4a68;background:#222c40;color:#fff;font:600 14px system-ui,sans-serif;text-align:left';
  function drawPanel() {
    if (!open) { pan.style.display = 'none'; return }
    let h = '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">📣 Relay crew</b><button data-a="x" style="background:none;border:0;color:#fff;font-size:20px">✕</button></div>';
    if (gst && gst.state === 'inv') {
      h += '<p style="margin:6px 0">' + gst.name + ' needs a crew. Pick a role:</p>' + Object.keys(ROLES).map(k => '<button data-a="role:' + k + '" style="' + bs + '">' + ROLES[k][0] + ' ' + ROLES[k][1] + '<br><small style="font-weight:400;opacity:.8">' + ROLES[k][2] + '</small></button>').join('') + '<button data-a="no" style="' + bs + '">Not now</button>';
    } else if (gst) {
      h += '<p style="margin:6px 0">You are the ' + ROLES[gst.role][0] + ' <b>' + ROLES[gst.role][1] + '</b> for ' + gst.name + '. ' + ROLES[gst.role][2] + '.</p>' + sigRow() + '<button data-a="rebrief" style="' + bs + '">Read the briefing again</button><button data-a="leave" style="' + bs + '">Leave the crew</button>';
    } else if (R().plan()) {
      h += '<p style="margin:6px 0">' + (crew.size ? 'Your crew:' : 'No crew yet. Friends within 2 km get an invite.') + '</p>' + [...crew.values()].map(c => '<div style="padding:4px 0">' + ROLES[c.role][0] + ' <b>' + c.name + '</b> (' + ROLES[c.role][1] + ')</div>').join('') + '<button data-a="call" style="' + bs + '">📡 Call crew</button>' + (crew.size ? sigRow() + '<button data-a="disband" style="' + bs + '">Disband crew</button>' : '');
    } else h += '<p style="margin:6px 0">Start a relay first (a note under a stone, in Story mode), then call your friends here.</p>';
    pan.innerHTML = h; pan.style.display = 'block';
  }
  const sigRow = () => '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0">' + Object.keys(SIGS).map(k => '<button data-a="sig:' + k + '" style="padding:12px;border-radius:8px;border:1px solid #3a4a68;background:#222c40;color:#fff;font:700 15px system-ui,sans-serif">' + SIGS[k][0] + ' ' + SIGS[k][1] + '</button>').join('') + '</div>';
  function redraw() { lastKey = ''; if (open) drawPanel() }
  btn.onclick = () => { open = !open; drawPanel() };
  pan.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'x') { open = false; drawPanel(); return }
    if (a === 'call') { invite(); return }
    if (a === 'disband') { for (const id of crew.keys()) send(id, { k: 'end', icon: 'off', win: 0, txt: 'The crew was dismissed.' }); crew.clear(); redraw(); return }
    if (a === 'no') { gst = null; open = false; drawPanel(); return }
    if (a === 'rebrief') { open = false; drawPanel(); showBrief(true); return }
    if (a === 'leave') { send(gst.host, { k: 'left', icon: 'left' }); gst = null; clearBeacons(); open = false; drawPanel(); sy('You left the crew.'); return }
    if (a.startsWith('role:') && gst) { const r = a.slice(5); if (!ROLES[r]) return; gst.role = r; gst.state = 'wait'; send(gst.host, { k: 'join', icon: 'join', role: r, name: myName() }); sy('Waiting for ' + gst.name + ' to confirm…'); const seen = JSON.parse(localStorage.getItem('gc_sg_roles') || '{}'); seen[r] = 1; localStorage.setItem('gc_sg_roles', JSON.stringify(seen)); ae('max', 'crew_roles_sg', Object.keys(seen).length); open = false; drawPanel(); return }
    if (a.startsWith('sig:')) { signal(a.slice(4)); return }
  });
  // ---------- loop
  let last = performance.now(), sT = 0;
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      for (const s of signs.slice()) { s.t -= dt; if (s.t <= 0) { s.g.remove(s.sp); signs.splice(signs.indexOf(s), 1) } }
      if (!story()) { btn.style.display = 'none'; chip.style.display = 'none'; B.visible = false; return }
      // the button shows when there is a crew, an invite, or a relay and multiplayer is on
      const show = on() && (!!gst || hostActive() || !!R().plan());
      btn.style.display = show ? 'block' : 'none'; if (!show && open) { open = false; drawPanel() }
      if (gst && gst.state === 'inv') { gst.invT -= dt; if (gst.invT <= 0) { gst = null; redraw() } }
      if (hostActive()) {
        for (const id of [...crew.keys()]) if (!remote(id)) { sy('👥 ' + crew.get(id).name + ' dropped out.'); crew.delete(id); redraw() }
        sT += dt; if (sT >= CFG.stateEvery) { sT = 0; for (const id of crew.keys()) sendState(id) }
        // the Lookout warns the host early
        const st = R().state(), pl = R().plan(), m = mastPos();
        if (st.L && st.L.van && m && crewWith('lookout', id => near(id, m, CFG.look * 2))) { const v = st.L.van, d = Math.hypot(v.x - m.x, v.z - m.z); if (d < CFG.warn && now > (loop.w || 0)) { loop.w = now + 12000; sy('👀 Lookout: van ' + Math.round(d / 10) * 10 + ' m from the mast, coming from the ' + compass(m, v) + '.') } }
        if (!pl && crew.size) { for (const id of crew.keys()) send(id, { k: 'end', icon: 'done', win: 0, txt: 'The relay is over.' }); crew.clear(); redraw() }
      }
      // GUEST visuals and role actions
      B.visible = !!(gst && gst.state === 'in');
      if (gst && gst.state === 'in') {
        if (!mast) { mast = beacon(gst.x, gst.z, 0x66b3ff, 70) } else mast.position.set(gst.x, gH(gst.x, gst.z), gst.z);
        if (gst.role === 'decoy' && gst.stage >= 4 && !gst.dc) { if (!box) box = new THREE.Group() } 
        let t = ROLES[gst.role][0] + ' ' + ROLES[gst.role][1] + ' for ' + gst.name, col = '#2b4a7a';
        const dm = Math.hypot(gst.x - me().x, gst.z - me().z);
        if (gst.role === 'lookout' && gst.van) { const d = Math.hypot(gst.van.x - gst.x, gst.van.z - gst.z); t = '🚐 Van ' + Math.round(d / 10) * 10 + ' m from the mast, ' + compass({ x: gst.x, z: gst.z }, gst.van); col = d < 200 ? '#c0392b' : '#b9770e' }
        else if (gst.role === 'decoy') { if (gst.dc) t = '🪤 Decoy box is set. Stay near it to hold the van'; else if (dm < CFG.decoyMin) { t = '🪤 Go ' + CFG.decoyMin + ' m or more from the mast (' + Math.round(dm) + ' m now)'; col = '#8a6d1a' } else { t = '🪤 Tap the button to place the decoy' } }
        else if (gst.role === 'engineer' || gst.role === 'keeper') t += dm <= (gst.role === 'engineer' ? CFG.eng : CFG.keep) ? '  ✅ in position' : '  (' + Math.round(dm) + ' m to the mast)';
        else if (gst.role === 'lookout') t += dm <= CFG.look ? '  ✅ in position' : '  (' + Math.round(dm) + ' m to the mast)';
        else if (gst.role === 'runner') t += '  stay within ' + CFG.run + ' m of ' + gst.name;
        chip.textContent = t; chip.style.background = col; chip.style.display = 'block';
        // decoy placing: the round button turns into a place button via the panel row below (kept simple: tapping the chip's button)
        decoyBtn.style.display = (gst.role === 'decoy' && !gst.dc && dm >= CFG.decoyMin && gst.stage >= 3) ? 'block' : 'none';
      } else { chip.style.display = 'none'; decoyBtn.style.display = 'none' }
    } catch (e) { window.gcSignalCrew.err = String(e && e.stack || e).slice(0, 300) }
  }
  const decoyBtn = document.createElement('button'); decoyBtn.textContent = '🪤 Place the decoy here';
  decoyBtn.style.cssText = 'position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:61;padding:10px 16px;border-radius:10px;border:2px solid #ffd23f;background:rgba(40,34,10,.9);color:#fff;font:700 14px system-ui,sans-serif;display:none';
  decoyBtn.onclick = () => { if (!gst || gst.role !== 'decoy') return; const l = ll(me().x, me().z); send(gst.host, { k: 'move', icon: 'decoy', lat: l[0], lon: l[1] }); gst.dc = { x: me().x, z: me().z }; decoyBtn.style.display = 'none'; sfx('click'); sy('🪤 Decoy box placed. Stay close to it so it keeps moving.') };
  document.body.appendChild(decoyBtn);
  requestAnimationFrame(loop);
  window.gcSignalCrew.err = '';
})();
