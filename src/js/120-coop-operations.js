// ================= v260 CO-OP OPERATIONS: bring friends into a story operation as Driver, Lookout or Speaker =================
// HOST: during an operation, the intel strip shows "👥 Call crew (N)" when Story players are within 2 km (multiplayer on).
// Tap it and they get an invite strip. GUEST: pick a role, follow your own light pillar to the same spot, and get there
// ("In position"). Crew only counts once in position:
//   🚗 Driver: counts as a vehicle nearby (the "pack them in your vehicle" style choices open up).
//   👀 Lookout: every risk is 10% lower, and patrols never pull up beside a courier or escort run.
//   🎙️ Speaker: network gains are 50% bigger.
//   Every crew member in position: 3% less risk and 10% more network gain.
// The host makes the choice; each guest in position gets half the network gained (at least 1) and the same story line.
// A failed choice gives guests +10 heat (no chase). Messages ride the server's "op" relay (server.mjs), one player to another.
// Stats: coop_ops (as crew or host with crew), coop_roles (different roles played).
(() => {
  const $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const G = () => window.gcStory; if (!G()) return;
  const story = () => G().story() && G().get().seen;
  const on = () => { try { return typeof mpConnected !== 'undefined' && mpConnected && mpChannel } catch (e) { return false } };
  const send = (to, p) => { try { if (on()) mpChannel.send({ event: 'op', to, payload: p }) } catch (e) {} };
  const myName = () => { try { return (typeof mpName === 'function' ? mpName() : '') || 'A friend' } catch (e) { return 'A friend' } };
  const me = () => (typeof drv !== 'undefined' && drv && drv.g) ? drv.g.position : P.position;
  const xz = (la, lo) => { try { return [lx(lo), lz(la)] } catch (e) { return null } };
  const ROLES = { driver: ['🚗', 'Driver'], lookout: ['👀', 'Lookout'], speaker: ['🎙️', 'Speaker'] };
  const RANGE = 2000;
  function nearby() {
    const out = []; if (!on() || typeof remotePlayers === 'undefined') return out;
    for (const [id, r] of remotePlayers) { const d = r.data; if (!d || !Number.isFinite(+d.lat)) continue; const p = xz(+d.lat, +d.lon); if (p && Math.hypot(p[0] - me().x, p[1] - me().z) < RANGE) out.push({ id, name: String(d.name || 'Player').slice(0, 20) }) }
    return out;
  }

  // ---------- HOST side
  const crew = new Map();   // id -> {name, role, here}
  let invited = new Set(), lastBtn = 0, btnTxt = '';
  const here = r => [...crew.values()].some(c => c.here && (!r || c.role === r));
  const hereCount = () => [...crew.values()].filter(c => c.here).length;
  function info(op) { let ll = [0, 0]; try { if (op.at) ll = toLL(op.at.x, op.at.z) } catch (e) {} return { title: op.title, icon: op.icon, intel: op.intel, col: op.col || 0xff4433, lat: ll[0], lon: ll[1], t: op.t == null ? -1 : Math.round(op.t) } }
  window.gcCrew = {
    has: r => here(r),
    guest: () => !!gst,
    riskCut: () => (here('lookout') ? 10 : 0) + hereCount() * 3,
    gainMul: () => (here('speaker') ? 1.5 : 1) + hereCount() * .1,
    line: () => { const c = [...crew.values()]; if (!c.length) return ''; return '<div style="font-size:12px;opacity:.85;margin-top:3px">👥 Crew: ' + c.map(x => ROLES[x.role][0] + ' ' + x.name + (x.here ? ' ✅' : ' (on the way)')).join(', ') + '</div>' },
    btn: () => {
      const op = window.gcOps && gcOps.cur(); if (!op || !op.at || !story()) return '';
      const now = performance.now(); if (now - lastBtn > 2000) { lastBtn = now; const n = nearby().filter(p => !invited.has(p.id) && !crew.has(p.id)).length; btnTxt = n ? '👥 Call crew (' + n + ')' : '' }
      return btnTxt;
    },
    invite: op => {
      const list = nearby().filter(p => !invited.has(p.id) && !crew.has(p.id)); if (!list.length) { sy('👥 No Story players nearby right now.'); return }
      const m = Object.assign({ k: 'inv', name: myName() }, info(op)); list.forEach(p => { invited.add(p.id); send(p.id, m) });
      btnTxt = ''; sfx('click'); sy('👥 You called ' + list.length + ' nearby player' + (list.length > 1 ? 's' : '') + ' to help.');
    },
    moved: op => { for (const [id, c] of crew) { c.here = false; send(id, Object.assign({ k: 'move' }, info(op))) } },
    result: (win, txt, net) => {
      if (!crew.size) return;
      for (const [id, c] of crew) send(id, { k: 'res', win: win ? 1 : 0, txt: String(txt || '').slice(0, 240), net: Math.max(0, net || 0) });
      if (hereCount()) ae('stat', 'coop_ops', 1);
    },
    ended: () => { for (const [id] of crew) send(id, { k: 'end', txt: '' }); crew.clear(); invited = new Set(); btnTxt = '' }
  };

  // ---------- GUEST side
  const css = document.createElement('style');
  css.textContent = '#etCrew{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);z-index:21;width:min(480px,94vw);display:none;background:rgba(14,16,20,.9);border:1px solid rgba(255,255,255,.25);border-left:5px solid #6cf;border-radius:12px;color:#fff;font:14px system-ui,sans-serif;padding:9px 11px;box-sizing:border-box;touch-action:manipulation}' +
    '#etCrew .r{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}#etCrew button{flex:1 1 100px;min-height:46px;touch-action:manipulation;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:#2c3440;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;padding:8px}';
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'etCrew';
  ['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach(t => box.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  document.body.appendChild(box);
  let gst = null; // {host, name, title, icon, intel, col, x, z, t, role, here, grp, state:'inv'|'go'|'wait', invT}
  function beacon(g) {
    unbeacon(g);
    const grp = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: g.col, transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide });
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 140, 12, 1, true), m); pil.position.y = 70; grp.add(pil);
    const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6.2, 32), m); ring.rotation.x = -Math.PI / 2; ring.position.y = .15; grp.add(ring);
    let y = 0; try { y = gH(g.x, g.z) } catch (e) {} grp.position.set(g.x, y, g.z); sc.add(grp); g.grp = grp; g.m = m;
  }
  function unbeacon(g) { if (g && g.grp) { sc.remove(g.grp); g.grp = null } }
  function place(g, p) { const q = xz(p.lat, p.lon); if (!q) return false; g.x = q[0]; g.z = q[1]; g.t = p.t >= 0 ? p.t : null; g.title = p.title || g.title; g.icon = p.icon || g.icon; g.intel = p.intel || g.intel; g.col = p.col || g.col; g.here = false; beacon(g); try { if (window.gcGpsTo) gcGpsTo(p.lat, p.lon, g.title) } catch (e) {} return true }
  function quit(msg) { if (gst) unbeacon(gst); gst = null; box.style.display = 'none'; if (msg) sy(msg); try { if (window.gcGpsStop) gcGpsStop() } catch (e) {} }
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function arrow(x, z) { try { const d = new THREE.Vector3(); cam.getWorldDirection(d); const a = Math.atan2(x - me().x, z - me().z) - Math.atan2(d.x, d.z); return ['⬆️', '↖️', '⬅️', '↙️', '⬇️', '↘️', '➡️', '↗️'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8] } catch (e) { return '' } }
  let lastH = '';
  function draw() {
    if (!gst) return; let h;
    if (gst.state === 'inv') h = '<b>👥 ' + gst.name + ' needs a crew: ' + gst.icon + ' ' + gst.title + '</b><div style="margin-top:3px;opacity:.9">' + gst.intel + '</div><div class="r">' +
      Object.keys(ROLES).map(k => '<button data-r="' + k + '">' + ROLES[k][0] + ' ' + ROLES[k][1] + '</button>').join('') + '<button data-r="no">No thanks (' + Math.ceil(gst.invT) + ')</button></div>' +
      '<div style="font-size:12px;opacity:.75;margin-top:5px">Driver opens vehicle choices. Lookout cuts risk 10% and stops patrols. Speaker grows the network 50% more.</div>';
    else {
      const d = Math.hypot(gst.x - me().x, gst.z - me().z), R = ROLES[gst.role];
      h = '<b>👥 ' + R[0] + ' ' + R[1] + ' for ' + gst.name + ': ' + gst.title + '</b>' + (gst.t != null ? ' <span style="float:right;font-weight:800">⏱ ' + fmt(Math.max(0, gst.t)) + '</span>' : '') +
        '<div style="margin-top:3px;opacity:.9">' + (gst.here ? '✅ In position. ' + gst.name + ' makes the call.' : arrow(gst.x, gst.z) + ' ' + Math.round(d) + ' m · follow the light pillar') + '</div><div class="r"><button data-r="leave">Leave crew</button></div>';
    }
    if (h !== lastH) { lastH = h; box.innerHTML = h } box.style.display = 'block';
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b || !gst) return; e.stopPropagation(); sfx('click'); const r = b.dataset.r;
    if (r === 'no') { send(gst.host, { k: 'no', name: myName() }); quit(); return }
    if (r === 'leave') { send(gst.host, { k: 'left', name: myName() }); quit('👥 You left the crew.'); return }
    if (ROLES[r]) {
      gst.role = r; gst.state = 'go'; send(gst.host, { k: 'join', role: r, name: myName() }); beacon(gst);
      try { if (window.gcGpsTo) gcGpsTo(gst.lat, gst.lon, gst.title) } catch (e) {}
      const seen = JSON.parse(localStorage.getItem('gc_coop_roles') || '{}'); seen[r] = 1; localStorage.setItem('gc_coop_roles', JSON.stringify(seen)); ae('max', 'coop_roles', Object.keys(seen).length);
      sy(ROLES[r][0] + ' You are the ' + ROLES[r][1] + '. Get to the light pillar.');
    }
  });

  // ---------- messages
  window.gcOpMsg = p => {
    try {
      if (!p || typeof p.from !== 'string') return;
      const k = p.k, nm = String(p.name || 'A friend').slice(0, 20);
      // host receives
      if (k === 'join') { const op = window.gcOps && gcOps.cur(); if (!op || !ROLES[p.role]) { send(p.from, { k: 'end', txt: 'That operation is already over.' }); return } crew.set(p.from, { name: nm, role: p.role, here: false }); sfx('ding'); sy('👥 ' + nm + ' joined as ' + ROLES[p.role][1] + '.'); return }
      if (k === 'no') return;
      if (k === 'here') { const c = crew.get(p.from); if (c) { c.here = true; sy('👥 ' + c.name + ' is in position (' + ROLES[c.role][1] + ').') } return }
      if (k === 'left') { const c = crew.get(p.from); if (c) { crew.delete(p.from); sy('👥 ' + c.name + ' left the crew.') } return }
      // guest receives
      if (k === 'inv') {
        if (!story() || gst || (window.gcOps && gcOps.active()) || (window.gcJailed && gcJailed())) return;
        const q = xz(p.lat, p.lon); if (!q) return;
        gst = { host: p.from, name: nm, title: p.title || 'Operation', icon: p.icon || '📡', intel: p.intel || '', col: p.col || 0x66ccff, lat: p.lat, lon: p.lon, x: q[0], z: q[1], t: p.t >= 0 ? p.t : null, state: 'inv', invT: 30 };
        sfx('banner'); draw(); return;
      }
      if (!gst || p.from !== gst.host) return;
      if (k === 'move') { gst.lat = p.lat; gst.lon = p.lon; if (gst.state !== 'inv') place(gst, p); sy('👥 ' + gst.name + ': "New spot. Meet me there."'); return }
      if (k === 'res') {
        if (gst.here) {
          const n = p.net > 0 ? Math.max(1, Math.round(p.net / 2)) : 0;
          if (n && window.gcOps) gcOps.addNet(n);
          if (!p.win) G().addHeat(10);
          ae('stat', 'coop_ops', 1); G().save();
          sy('👥 ' + (p.txt || (p.win ? 'It worked.' : 'It went wrong.')) + (n ? ' (+' + n + ' to your network)' : '') + (p.win ? '' : ' Heat +10.'));
          sfx(p.win ? 'fanfare' : 'lowbar');
        } else sy('👥 ' + gst.name + ' made the call before you got there. ' + (p.txt || ''));
        quit(); return;
      }
      if (k === 'end') { quit(p.txt ? '👥 ' + p.txt : (gst.state === 'inv' ? '' : '👥 ' + gst.name + '\'s operation is over.')); return }
    } catch (e) {}
  };

  // ---------- loop
  let last = performance.now(), ui = 0, idle = 0;
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!gst) return;
      if (!story() || (window.gcJailed && gcJailed())) { if (gst.state !== 'inv') send(gst.host, { k: 'left', name: myName() }); quit(); return }
      if (gst.state === 'inv') { gst.invT -= dt; if (gst.invT <= 0) { quit(); return } }
      else {
        if (gst.t != null) gst.t -= dt;
        if (gst.t != null && gst.t < -45) { quit('👥 Lost contact with ' + gst.name + '.'); return }
        if (gst.m) gst.m.opacity = .18 + .14 * (1 + Math.sin(now / 250));
        if (!gst.here && Math.hypot(gst.x - me().x, gst.z - me().z) < 12) { gst.here = true; send(gst.host, { k: 'here', role: gst.role }); sfx('ding'); sy('✅ In position. ' + gst.name + ' knows you are here.') }
      }
      if ((ui += dt) > .25) { ui = 0; draw() }
    } catch (e) {}
  }
  requestAnimationFrame(loop);
})();
