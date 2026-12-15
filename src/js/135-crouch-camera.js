// ================= v273 CROUCH AND FREE THIRD-PERSON CAMERA, v274 DRIFT (owner request v272; FUTURE_PLANS "Crouching and a free third-person camera") =================
// v274: the gestures are on the RIGHT half of the screen (the left side has the stick). In a vehicle, double-tap right = drift on / off (see DRIFT below).
// Double-tap the RIGHT half of the screen (the game view, not a button or the stick) = crouch / stand. Triple-tap = third person on / off
// (the crouch from the first two taps is undone by the third). In third person, drag to orbit all the way round the character (even to the front);
// as soon as you move, the character walks the way the camera points. The camera is pushed in when a wall is behind you.
// Crouch: eye height lowers, walk speed x0.5, patrol sight cones x0.7 (window.gcSightMul, used in 123-world-danger.js), the figure shrinks to 72%.
// You stand up by yourself in a vehicle, indoors or in a church. Keys: X = crouch. Menu: Crouch and Tap gestures (Screen group). Setting gc_tapgest.
// Core hooks (bundle-03): window.gcEyeH, gcCrouchMul, gcOrb (camera yaw offset), gcTPBack (camera distance), gcOrbDrag(dx,dy) in moveLookPointer.
// The old setViewMode (forced first person since v84) is replaced here, so the View button works again.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const sy = t => { try { say(t) } catch (e) {} };
  const $ = id => document.getElementById(id);
  let crouch = false, want = false, orb = 0, eye = 1.5, back = 4.6, gesturesOn = true, frontNow = false;
  try { gesturesOn = localStorage.getItem('gc_tapgest') !== 'off'; want = localStorage.getItem('gc_tp') === '1' } catch (e) {}   // v286: the view choice is remembered
  const allowed = () => { try { return !drv && !window.HIN && !insideChurch && !over && !paused } catch (e) { return false } };
  const eff = () => want && allowed();
  const wrap = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a };

  function setCrouch(v, quiet) {
    if (v === crouch) return;
    if (v && !allowed()) { if (!quiet) sy('🧎 You cannot crouch here.'); return }
    crouch = v;
    if (!quiet) { sy(v ? '🧎 Crouching: slower and harder to see.' : '🧍 Standing.'); if (v) ae('stat', 'crouches', 1) }
    labels();
  }
  function setTP(v) {
    if (v && !allowed()) { sy('🎥 Third person is for walking outdoors.'); return }
    want = !!v; try { localStorage.setItem('gc_tp', want ? '1' : '0') } catch (e) {}
    if (!want) { try { yaw += orb } catch (e) {} orb = 0 }
    if (want) ae('stat', 'tp_looks', 1);
    sy(want ? '🎥 Third person: drag to look all around you.' : '👁️ First person.'); labels();
  }
  // the old View button and V-key menu call setViewMode(...)
  try { setViewMode = function (third) { setTP(!!third) } } catch (e) {}

  // ---------- tap detection on the right half of the game view
  let dn = null, taps = 0, lastUp = 0, tm = 0;
  const cvEl = () => { try { return cv } catch (e) { return null } };
  addEventListener('pointerdown', e => { const c = cvEl(); dn = (c && e.target === c) ? { id: e.pointerId, t: performance.now(), x: e.clientX, y: e.clientY } : null }, true);
  addEventListener('pointerup', e => {
    const d = dn; dn = null; if (!d || d.id !== e.pointerId || !gesturesOn) return;
    const now = performance.now();
    if (now - d.t > 280 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || d.x < innerWidth * .5) { taps = 0; return }
    taps = now - lastUp < 380 ? taps + 1 : 1; lastUp = now;
    if (drv) { if (taps === 2) { taps = 0; toggleDrift() } return }
    if (taps === 2) setCrouch(!crouch);
    else if (taps >= 3) { taps = 0; setCrouch(!crouch, true); setTP(!want) }
  }, true);
  addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) || e.repeat || e.ctrlKey || e.metaKey) return; if (e.code === 'KeyX') setCrouch(!crouch); if (e.code === 'KeyZ') toggleDrift() });

  // ---------- DRIFT (v274): double-tap the right side while driving. The heading you travel in lags behind where the nose points (gcSlide, 103-off-road.js),
  // so the car or bike slides sideways; a little speed is lost; it ends by itself under 4 m/s, when you get out, or on the next double-tap. Not for planes.
  const oldSlide = window.gcSlide;
  window.gcSlide = (v, dt) => {
    if (v && v.drift && v.t !== 'plane') {
      if (v.v < 4) { v.drift = 0 } else {
        if (v.sd == null) v.sd = v.h;
        v.sd += Math.atan2(Math.sin(v.h - v.sd), Math.cos(v.h - v.sd)) * Math.min(1, dt * 2.2);
        v.v *= Math.exp(-.12 * dt); return v.sd;
      }
    }
    return oldSlide ? oldSlide(v, dt) : v.h;
  };
  function toggleDrift() {
    try {
      if (!drv || drv.t === 'plane') return;
      if (!drv.drift && drv.v < 6) { sy('🌀 Drift needs some speed.'); return }
      drv.drift = drv.drift ? 0 : 1;
      if (drv.drift) { ae('stat', 'drifts', 1); try { gcSfx('click') } catch (e) {} }
      sy(drv.drift ? '🌀 Drifting. Double-tap the right side to grip again.' : '🏁 Gripping again.');
    } catch (e) {}
  }
  let driftV = null;

  // ---------- menu buttons
  function labels() {
    const a = document.querySelectorAll('[data-a="gcCrouch"]'), b = document.querySelectorAll('[data-a="gcTap"]');
    a.forEach(x => { x.textContent = '🧎 Crouch: ' + (crouch ? 'ON' : 'OFF') }); b.forEach(x => { x.textContent = '🖐️ Tap gestures: ' + (gesturesOn ? 'ON' : 'OFF') });
    try { const v = $('viewBtn'); if (v) v.textContent = want ? 'FIRST PERSON · V' : 'THIRD PERSON · V'; const h = $('hudView'); if (h) h.textContent = 'View: ' + (want ? 'THIRD PERSON' : 'FIRST PERSON') } catch (e) {}
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-a="gcCrouch"],[data-a="gcTap"]'); if (!b) return;
    if (b.dataset.a === 'gcCrouch') setCrouch(!crouch);
    else { gesturesOn = !gesturesOn; try { localStorage.setItem('gc_tapgest', gesturesOn ? 'on' : 'off') } catch (er) {} sy(gesturesOn ? '🖐️ Double-tap right = crouch (drift in a vehicle), triple-tap right = third person.' : '🖐️ Tap gestures off. The Crouch button and the View button still work.'); labels() }
  }, true);

  // ---------- drag = orbit while in third person
  window.gcOrbDrag = (dx, dy) => {
    if (!eff()) return false;
    orb = wrap(orb - dx * .005); try { pitch = Math.max(-1.1, Math.min(1.1, pitch - dy * .004)) } catch (e) {}
    return true;
  };
  window.gcCrouching = () => crouch; window.gcSightMul = () => crouch ? .7 : 1;

  // ---------- v286 crouch pose: bend the joints only while the picture is drawn, then put them back, so the walk animation is never disturbed
  let bend = 0;
  function pose(P, k, undo) {   // P = any jointed figure: yours or a friend's
    const R = P.userData.rg;
    const add = (o, key, v) => { if (!o) return; const p = key === 'y' ? o.position : o.rotation; const was = p[key]; p[key] = was + v; undo.push(() => { p[key] = was }) };
    for (const l of ['lL', 'lR']) { add(P[l], 'x', -1.0 * k); add(R.kn[l], 'x', 1.9 * k); add(R.ft[l], 'x', -.9 * k) }
    for (const l of ['aL', 'aR']) add(P[l], 'x', -.55 * k);
    add(R.rig, 'y', -.28 * k); add(R.torso, 'x', .5 * k); add(R.head, 'x', -.4 * k);
  }
  // v287: friends who are crouching are drawn crouched too (the cr flag in their multiplayer update)
  let drawn = performance.now();
  function poseFriends(undo) {
    const now = performance.now(), dt = Math.min(.1, (now - drawn) / 1000); drawn = now;
    for (const r of remotePlayers.values()) {
      const g = r.g; if (!g || !g.userData.rg) continue;
      const d = r.data, down = !!(d.cr && !r.seated && !d.driving && !d.ride);
      r.cb = r.seated ? 0 : (r.cb || 0) + ((down ? 1 : 0) - (r.cb || 0)) * Math.min(1, dt * 10);
      if (r.cb > .01 && g.visible) pose(g, r.cb, undo);
      if (!down) r.together = 0;
      else if (!r.together && crouch && g.position.distanceTo(P.position) < 10) { r.together = 1; ae('stat', 'crouch_friends', 1) }
    }
  }
  try {
    const draw = R.render.bind(R);   // R = the game renderer (bundle-01)
    R.render = (s, c) => {
      const undo = [];
      try { if (s === sc) { if (bend > 0 && P.visible && !drv && P.userData.rg) pose(P, bend, undo); poseFriends(undo) } } catch (e) { window.gcCrouchCam = String(e && e.stack || e).slice(0, 300) }
      try { draw(s, c) } finally { for (let i = undo.length - 1; i >= 0; i--) undo[i]() }
    };
  } catch (e) {}

  // ---------- v286 one-time hint about the gestures, on touch screens, after a little play
  let played = 0, hinted = false;
  try { hinted = localStorage.getItem('gc_taphint') === '1' } catch (e) {}
  function hint(dt) {
    if (hinted || !gesturesOn || !allowed() || !matchMedia('(pointer:coarse)').matches) return;
    const m = $('startMenu'); if (m && m.style.display !== 'none') return;
    played += dt; if (played < 25) return;
    hinted = true; try { localStorage.setItem('gc_taphint', '1') } catch (e) {}
    sy('🖐️ Tip: double-tap the right side to crouch, triple-tap for third person.');
  }

  // ---------- every frame
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    try {
      const ok = allowed();
      if (driftV && driftV !== drv) { driftV.drift = 0; driftV = null } if (drv && drv.drift) driftV = drv;
      if (crouch && !ok) setCrouch(false, true);
      const t = eff();
      if (t !== thirdPerson) {   // switch the avatar and reticle with the camera
        thirdPerson = t; if (!drv) P.visible = t;
        const r = $('reticle'); if (r) r.style.display = t ? 'none' : 'block';
        if (!t) { yaw += orb; orb = 0 }
      }
      // moving makes the body face where the camera points
      if (t && orb !== 0 && (Math.abs(jx) > .1 || Math.abs(jz) > .1 || K.KeyW || K.KeyS || K.KeyA || K.KeyD || K.ArrowUp || K.ArrowDown)) { yaw += orb; orb = 0 }
      window.gcOrb = t ? orb : 0;
      const fr = t && Math.abs(orb) > 2.3; if (fr && !frontNow) ae('stat', 'tp_front', 1); frontNow = fr;
      // eye height and the figure
      const te = crouch ? .95 : 1.5; eye += (te - eye) * Math.min(1, dt * 10); if (Math.abs(te - eye) < .005) eye = te;
      window.gcEyeH = eye; window.gcCrouchMul = crouch ? .5 : 1;
      bend = Math.max(0, Math.min(1, (1.5 - eye) / .55));
      P.scale.y = P.userData.rg ? CS : CS * (1 - .28 * bend);   // shrinking is only the fallback for a figure without joints
      hint(dt);
      // camera distance: pull in when something solid is behind the player
      let want2 = 4.6;
      if (t) {
        const oy = yaw + orb, sx = -Math.sin(oy), sz = -Math.cos(oy);
        for (let d = 1; d <= 4.6; d += .5) { let bad = false; try { bad = blocked(P.position.x + sx * d, P.position.z + sz * d, .25) } catch (e) {} if (bad) { want2 = Math.max(.9, d - .8); break } }
      }
      back = want2 < back ? want2 : back + (want2 - back) * Math.min(1, dt * 4);
      window.gcTPBack = back;
    } catch (e) { window.gcCrouchCam = String(e && e.stack || e).slice(0, 300) }
  }
  requestAnimationFrame(frame);
  setTimeout(labels, 1500);
})();
