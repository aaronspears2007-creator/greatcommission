// ================= v269 STORY SHARED: one hold button, places, figures, judgments, providence, regime escapes =================
// Used by 128-capture, 129-cell, 130-reel and 131-goals. Story mode only; Explore mode never touches this.
// JUDGMENTS (moved here from the removed operations file) come when the story moves to a new phase, and each one is visible:
//   blood-red water (red tint, thirst), darkness (dim screen, patrols see 40% less far), earthquake (the view shakes), scorching sun (orange tint,
//   hunger and thirst), sores (patrols see 30% less far).
// PROVIDENCE: now and then, never guaranteed: fog (patrols see 45% less far for 60 s), or a dog or a falling crate turns a guard away just before he calls you in.
// Stats: judgments_seen, providence, regime_escapes. Needs 115, 117 (gcStorySpot).
(() => {
  const G = () => window.gcStory;
  if (!G() || typeof THREE === 'undefined') return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const story = () => { try { return !!(G().story() && G().get().seen) } catch (e) { return false } };
  const foot = () => typeof drv === 'undefined' || !drv;
  const me = () => (!foot() && drv.g) ? { x: drv.g.position.x, z: drv.g.position.z } : { x: P.position.x, z: P.position.z };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const px = ll => ({ x: lx(ll[1]), z: lz(ll[0]) }), ll = p => toLL(p.x, p.z);
  const jailed = () => !!(window.gcJailed && gcJailed());
  const busy = () => !!(document.getElementById('etModal') || document.getElementById('whatsNew'));

  // ---------- places: a real building of one of these kinds, else a spot beside a road
  function place(kinds, rMin, rMax) {
    const m = me(), out = [];
    if (kinds && typeof chunks !== 'undefined') chunks.forEach(ch => (ch.polys || []).forEach(p => {
      if (p.x0 === undefined || !kinds.includes(p.bk) || p.x1 - p.x0 > 220 || p.z1 - p.z0 > 220) return;
      const cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, d = Math.hypot(cx - m.x, cz - m.z); if (d < rMin || d > rMax) return;
      for (const q of [[cx, p.z0 - 3], [cx, p.z1 + 3], [p.x0 - 3, cz], [p.x1 + 3, cz]]) { let bad = true; try { bad = blocked(q[0], q[1], 1) || inWater(q[0], q[1]) } catch (e) {} if (!bad) { out.push({ x: q[0], z: q[1], name: p.nm || '' }); break } }
    }));
    if (out.length) return out[Math.floor(Math.random() * out.length)];
    let s = null; try { s = window.gcStorySpot && gcStorySpot(m.x, m.z, rMin, rMax) } catch (e) {}
    if (s) return { x: s.x, z: s.z, name: '' };
    for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, d = rMin + Math.random() * (rMax - rMin), x = m.x + Math.sin(a) * d, z = m.z + Math.cos(a) * d; try { if (blocked(x, z, 2) || inWater(x, z)) continue } catch (e) {} return { x, z, name: '' } }
    return { x: m.x + rMin, z: m.z, name: '' };
  }

  // ---------- figures and lanterns
  const SHIRTS = [[.6, .3, .35], [.3, .4, .55], [.35, .5, .3], [.7, .6, .3], [.45, .35, .55]];
  function figure(i, sc2) { const g = window.gcBody.staticGeo({ skin: [.75, .57, .44], shirt: SHIRTS[(i || 0) % SHIRTS.length], pants: [.22, .22, .28], hair: [.18, .12, .08] }, sc2 || .72); const m = new THREE.Mesh(g, window.gcNpcKit.mat); return m }
  function lantern(col) {
    const g = new THREE.Group(), mk = o => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false, fog: false });
    const b = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), mk(1)); b.position.y = 1.7; g.add(b);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 18, 10, 1, true), mk(.18)); c.position.y = 9; g.add(c); return g;
  }
  const put = (o, p) => o.position.set(p.x, gy(p.x, p.z), p.z);
  function follow(o, tx, tz, dt) {
    const dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
    if (d > 40) o.position.set(tx, gy(tx, tz), tz);
    else if (d > 1.4) { const s = Math.min(d, (d > 8 ? 9 : 4.8) * dt); o.position.x += dx / d * s; o.position.z += dz / d * s; o.position.y = gy(o.position.x, o.position.z); o.rotation.y = Math.atan2(dx, dz) }
  }
  function guard(p) { try { const o = gcDanger.make('patrol', p.x, p.z, 0); o.rx = 1; o.rz = 0; o.span = 9; o.o0 = 0; return o } catch (e) { return null } }

  // ---------- one hold button shared by the new story tasks (first provider that answers wins)
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'storyHoldBtn';
  btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 190px);z-index:21;display:none;padding:8px 16px;min-height:44px;max-width:80vw;touch-action:none;border-radius:22px;border:2px solid #fff;background:#2b3f5c;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;user-select:none;-webkit-user-select:none';
  document.body.appendChild(btn);
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => btn.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  const providers = []; let cur = null, holding = false, prog = 0;
  btn.addEventListener('pointerdown', e => { if (cur && cur.secs) { holding = true; try { btn.setPointerCapture(e.pointerId) } catch (x) {} } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => btn.addEventListener(t, () => { holding = false }));
  btn.addEventListener('click', e => { e.stopPropagation(); btn.blur(); if (cur && !cur.secs) { sfx('click'); cur.run() } });
  addEventListener('keydown', e => { if (e.code === 'KeyE' && cur && !e.repeat) { if (cur.secs) holding = true; else cur.run() } });
  addEventListener('keyup', e => { if (e.code === 'KeyE') holding = false });
  const addAct = fn => providers.push(fn);
  const shown = id => { const e = document.getElementById(id); return e && e.style.display === 'block' };
  function actTick(dt) {
    let a = null;
    if (story() && !busy() && !shown('relayBtn') && !shown('safeBtn') && !shown('storyActBtn')) for (const p of providers) { try { a = p() } catch (e) {} if (a) break }
    if (!a || !cur || a.label !== cur.label) { prog = 0; holding = false }
    cur = a; if (!a) { btn.style.display = 'none'; return }
    if (a.secs && holding) { prog += dt; if (prog >= a.secs) { prog = 0; holding = false; a.run(); return } }
    const pc = a.secs ? Math.min(100, prog / a.secs * 100) : 0, t = a.label + (a.secs && !holding ? ' ⏱' : '');
    btn.style.background = a.secs ? 'linear-gradient(to right,#4f8a3a ' + pc + '%,#2b3f5c ' + pc + '%)' : '#2b3f5c';
    if (btn.textContent !== t) btn.textContent = t; btn.style.display = 'block';
  }

  // ---------- judgments and providence
  const tint = document.createElement('div'); tint.id = 'etSky'; tint.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;display:none;transition:background 2s';
  const css = document.createElement('style'); css.textContent = '@keyframes etQuake{0%,100%{transform:translate(0,0)}25%{transform:translate(6px,-4px)}50%{transform:translate(-5px,3px)}75%{transform:translate(4px,5px)}}';
  document.head.appendChild(css); document.body.appendChild(tint);
  const JUDG = [
    { id: 'blood', t: '🩸 The water has turned blood red. Clean water is scarce.', col: 'rgba(150,0,0,.16)', sight: 1, drain: [0, -3] },
    { id: 'dark', t: '🌑 A strange darkness falls. Patrols can barely see.', col: 'rgba(0,0,10,.45)', sight: .6 },
    { id: 'quake', t: '🌍 EARTHQUAKE! Dust fills the streets.', col: 'rgba(120,100,70,.14)', sight: 1, quake: 1 },
    { id: 'sun', t: '☀️ The sun is scorching. Food and water go fast.', col: 'rgba(255,140,0,.15)', sight: 1, drain: [-2, -3] },
    { id: 'sores', t: '🤒 Painful sores break out on those who took the Mark. Patrols are slow and distracted.', col: '', sight: .7 }];
  let J = null, fog = 0, phase = -1, pvT = 250, drainT = 0;
  function judge(j) {
    J = Object.assign({ left: j.quake ? 25 : 90 }, j); sy(j.t); sfx(j.quake ? 'crash' : 'thunder'); ae('stat', 'judgments_seen', 1);
    if (j.quake) { const c = document.querySelector('canvas'); if (c) { c.style.animation = 'etQuake .18s linear 30'; setTimeout(() => { c.style.animation = '' }, 5600) } }
  }
  const storyPhase = () => { const s = G().get(), r = s.rly || {}; return (r.done || []).length * 10 + (r.plan ? ['note', 'parts', 'power', 'voice', 'site'].indexOf(r.plan.stage) : 0) + (s.g9 && s.g9.plan ? 100 + s.g9.plan.step : 0) };
  const active = () => { const s = G().get(); return !!((s.rly && s.rly.plan) || (s.g9 && s.g9.plan)) };
  const luck = {
    sight: () => (J ? J.sight : 1) * (fog > 0 ? .55 : 1),
    save(o) {   // a guard about to call you in looks away, once in a while
      if (!o || o.lucky || Math.random() > .12) return false; o.lucky = 1; o.sus = .2; ae('stat', 'providence', 1); sfx('ding');
      sy(Math.random() < .5 ? '🕊️ A dog barks behind the guard. He turns away.' : '🕊️ A stack of crates falls across the street. The guard goes to look.'); return true;
    },
    judge: id => judge(JUDG.find(j => j.id === id) || JUDG[0]), fog: () => { fog = 60 }
  };
  window.gcLuck = luck;
  function skyTick(dt) {
    if (!story()) { tint.style.display = 'none'; return }
    const p = storyPhase();
    if (p !== phase) { if (phase >= 0 && p > phase && !J && !jailed() && Math.random() < .2) judge(JUDG[Math.floor(Math.random() * JUDG.length)]); phase = p }
    if (active() && !jailed()) { pvT -= dt; if (pvT <= 0) { pvT = 260 + Math.random() * 220; if (!J && Math.random() < .5) { fog = 60; ae('stat', 'providence', 1); sy('🌫️ A thick fog rolls in off nowhere. Patrols can hardly see.') } } }
    if (fog > 0) fog -= dt;
    if (J) { J.left -= dt; drainT += dt; if (drainT > 30) { drainT = 0; if (J.drain) try { gcFeedAll(J.drain[0], J.drain[1]) } catch (e) {} } if (J.left <= 0) { J = null; sy('🌤️ The sky steadies, for now.') } }
    const col = J && J.col ? J.col : fog > 0 ? 'rgba(200,205,215,.28)' : '';
    tint.style.display = col && !jailed() ? 'block' : 'none'; if (col) tint.style.background = col;
  }

  // ---------- loop (also: losing a regime pursuit)
  let last = performance.now(), wasRegime = 0;
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (typeof paused !== 'undefined' && paused) { btn.style.display = 'none'; return }
      actTick(dt); skyTick(dt);
      const N = window.gcNPC, w = N && N.POL ? N.POL.wanted : 0;
      if (w > 0 && window.gcLastCrime === 'regime') wasRegime = 1;
      else if (wasRegime && !(w > 0)) { wasRegime = 0; setTimeout(() => { if (story() && !jailed()) ae('stat', 'regime_escapes', 1) }, 1500) }
    } catch (e) { window.gcShared.err = String(e && e.stack || e).slice(0, 300) }
  }
  window.gcShared = { story, foot, me, dist, px, ll, place, figure, lantern, put, follow, guard, addAct, jailed, busy, err: '' };
  requestAnimationFrame(loop);
})();
