// ================= v265 WORLD DANGER: Story build step 3. Danger is read from the world, not from a number =================
// Vision: docs/GAME_VISION.md ("No heat number on screen. Danger is read from the world"). Story mode only; Explore mode never touches this.
// - PATROLS: regime enforcers walk a short stretch of road with a visible yellow sight cone on the ground. Stay out of the cone, or break the line with a building.
//   Standing in it fills suspicion: a "?" over their head at 35%, a "!" at 70%, and at 100% they call it in (regime pursuit, heat +10). Suspicion drains when you leave.
//   Driving fast or being in a vehicle fills it 1.4x faster; indoors you are never seen.
// - DRONES: at night, or in a hot area, a drone circles with a round light on the ground. Same "?" and "!".
// - INFORMANTS: in a hot area an ordinary-looking person stands and watches (they never walk, face you and hold a glowing phone). Come within 30 m and a small eye 👁 shows you spotted them;
//   stay within 18 m for 3 s and they call you in. Walk away and nothing happens.
// - How many: patrols = 1 + heat/30 (+1 tightly controlled area, -1 strong underground), at most 4. The heat value is still the engine input (115) but the HUD no longer shows it.
// - Phone friendly: no meters or popups. Only the cones and the small ? ! 👁 signs in the world.
// Stats: danger_slipped (suspicion above 50% that drained away), informants_spotted, patrols_seen, calls_avoided. Tuning: CFG.
// v266: 124-voice-loudness.js adds gcLoud.radius(): a voice or engine heard within that many metres also fills suspicion (even indoors or behind walls).
// Needs 115 (gcStory), 117 (gcStorySpot) and 121 (gcPerson, optional).
(() => {
  const G = () => window.gcStory, kit = () => window.gcNpcKit;
  if (!G() || typeof THREE === 'undefined' || !kit() || !window.gcBody) return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const CFG = { cone: 22, half: .6 /* radians, 69 degrees wide */, fill: .5 /* per second */, drain: .35, fast: 1.4, q: .35, bang: .7, max: 4, drone: 14, droneR: 55,
    infSee: 30, infNear: 18, infT: 3, spawnMin: 90, spawnMax: 230, drop: 420, callHeat: 10, cool: 45000, infHeat: 20 };
  const story = () => G().story(), jailed = () => window.gcJailed && gcJailed(), onFoot = () => typeof drv === 'undefined' || !drv;
  const pm = k => { try { return window.gcPerson ? gcPerson.mod(k) : 1 } catch (e) { return 1 } };
  const cityKind = () => { try { const c = gcPerson.city(); return c && c.name } catch (e) { return '' } };
  const GRP = new THREE.Group(); sc.add(GRP);
  let GEO = null;
  const geos = () => GEO || (GEO = (() => {
    const B = window.gcBody, mk = kit().mk;
    return {
      cop: B.staticGeo({ skin: [.8, .62, .5], shirt: [.2, .22, .27], pants: [.12, .13, .16], hair: [.1, .08, .06], cap: [.1, .1, .13] }, .72),
      civ: B.staticGeo({ skin: [.72, .55, .42], shirt: [.42, .5, .45], pants: [.28, .28, .33], hair: [.25, .18, .12] }, .72),
      drone: mk([[0, 0, 0, 1.1, .3, 1.1, [.12, .12, .14]], [-.8, .2, -.8, .9, .05, .1, [.3, .3, .34]], [.8, .2, .8, .9, .05, .1, [.3, .3, .34]], [-.8, .2, .8, .9, .05, .1, [.3, .3, .34]], [.8, .2, -.8, .9, .05, .1, [.3, .3, .34]], [0, -.15, .45, .2, .15, .2, [.8, .1, .1]]])
    };
  })());
  // signs: ? ! 👁 drawn once on a canvas
  const TEX = {};
  function tex(ch, col) {
    const k = ch + col; if (TEX[k]) return TEX[k];
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = 'rgba(10,10,12,.7)'; x.beginPath(); x.arc(32, 32, 28, 0, 6.283); x.fill(); x.lineWidth = 3; x.strokeStyle = col; x.stroke();
    x.fillStyle = col; x.font = 'bold 40px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 32, 35);
    return TEX[k] = new THREE.CanvasTexture(c);
  }
  function sign() { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('?', '#ffd23f'), depthTest: false, transparent: true })); s.scale.set(1.3, 1.3, 1); s.visible = false; s.renderOrder = 9; return s }
  function setSign(s, mode) {   // '', 'q', 'b', 'eye'
    if (!mode) { s.visible = false; return }
    const m = mode === 'q' ? ['?', '#ffd23f'] : mode === 'b' ? ['!', '#ff4a3a'] : ['👁', '#9fd0ff']; s.material.map = tex(m[0], m[1]); s.material.needsUpdate = true; s.visible = true;
  }
  function coneGeo() {
    const n = 14, pos = [0, 0, 0];
    for (let i = 0; i <= n; i++) { const a = -CFG.half + (2 * CFG.half) * i / n; pos.push(Math.sin(a) * CFG.cone, 0, Math.cos(a) * CFG.cone) }
    const idx = []; for (let i = 1; i <= n; i++) idx.push(0, i, i + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  }
  const CG = coneGeo();
  const bad = (x, z) => { try { return blocked(x, z, 1.2) || inWater(x, z) } catch (e) { return false } };
  const seen = (ax, az, bx, bz) => { for (let i = 1; i < 5; i++) { const t = i / 5; try { if (window.hit && hit(ax + (bx - ax) * t, az + (bz - az) * t)) return false } catch (e) {} } return true };

  // ---------- things in the world
  const T = [];   // patrols, drones, informants
  const heat = () => G().heat();
  const want = () => { const k = cityKind(); return Math.max(1, Math.min(CFG.max, 1 + Math.round(heat() / 30) + (/tight/.test(k) ? 1 : 0) - (/underground/.test(k) ? 1 : 0) + (window.gcId ? gcId.extraPatrols() : 0))) };
  const night = () => { try { return tod >= 21 || tod < 5 } catch (e) { return false } };
  function make(kind, x, z, h) {
    const g = new THREE.Group(), s = sign(); g.add(s);
    const o = { kind, g, s, x, z, h: h || 0, sus: 0, peak: 0, called: 0, t: Math.random() * 9, dir: 1, home: { x, z }, said: 0, near: 0 };
    if (kind === 'patrol' || kind === 'informant') {
      o.body = new THREE.Mesh(kind === 'patrol' ? geos().cop : geos().civ, kit().mat); g.add(o.body); s.position.y = 3.2;
      if (kind === 'patrol') { o.cone = new THREE.Mesh(CG, new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide, fog: false })); o.cone.position.y = .2; g.add(o.cone) }
      else { o.phone = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 6), new THREE.MeshBasicMaterial({ color: 0x66ccff, fog: false })); o.phone.position.set(.25, 1.35, .35); g.add(o.phone) }
    } else {
      o.body = new THREE.Mesh(geos().drone, kit().mat); o.body.position.y = CFG.drone; g.add(o.body); s.position.y = CFG.drone + 2.2;
      o.cone = new THREE.Mesh(new THREE.RingGeometry(0, 12, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide, fog: false })); o.cone.rotation.x = -Math.PI / 2; o.cone.position.y = .25; g.add(o.cone);
      o.a = Math.random() * 6.283;
    }
    g.position.set(x, gy(x, z), z); GRP.add(g); T.push(o); return o;
  }
  function drop(o) { GRP.remove(o.g); const i = T.indexOf(o); if (i >= 0) T.splice(i, 1) }
  function spawn(kind) {
    const me = P.position; let p = null; try { p = window.gcStorySpot && gcStorySpot(me.x, me.z, CFG.spawnMin, CFG.spawnMax) } catch (e) {}
    if (!p) return null;
    const o = make(kind, p.x, p.z, p.h);
    if (kind === 'patrol') { o.rx = -p.az; o.rz = p.ax; o.span = 18 + Math.random() * 14; o.o0 = 0 }   // walk along the road (perpendicular to the way off the road)
    return o;
  }
  const counts = k => T.filter(o => o.kind === k).length;

  // ---------- regime call
  function callIn(o, why) {
    if (o.called || Date.now() - (callIn.last || 0) < CFG.cool) return; o.called = 1; callIn.last = Date.now();
    G().addHeat(why === 'informant' ? CFG.infHeat : CFG.callHeat);
    const N = window.gcNPC; if (N && N.POL && N.POL.mode && !(N.POL.wanted > 0) && !jailed()) { window.gcLastCrime = 'regime'; N.POL.wanted = 1; N.POL.loseT = 0; N.POL.catchT = 0; N.POL.hideT = 0; try { N.dispatch() } catch (e) {} }
    sfx('siren'); sy(why === 'informant' ? '📞 The one with the phone made a call. Run.' : why === 'drone' ? '🛸 The drone locked on. Patrols are coming.' : '🚨 "Stop right there!" Run.');
  }

  // ---------- loop
  let last = performance.now(), spT = 3, infT = 12, shown = {};
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!story() || (G().get().mode !== 'story')) { GRP.visible = false; return }
      if (typeof paused !== 'undefined' && paused) return;
      const s0 = G().get(); if (!s0.seen) { GRP.visible = false; return }
      GRP.visible = true;
      const hr = window.gcLoud ? gcLoud.radius() : 0;   // v266: how far your voice or engine carries (124-voice-loudness.js)
      const me = P.position, hid = !!window.HIN || jailed(), fast = (typeof drv !== 'undefined' && drv) ? 1 : 0, spd = fast ? CFG.fast : 1;
      // keep the right number of each
      for (const o of T.slice()) if (Math.hypot(o.x - me.x, o.z - me.z) > CFG.drop) drop(o);
      spT -= dt; if (spT <= 0) { spT = 6; if (!hid && counts('patrol') < want()) spawn('patrol'); const dn = night() || heat() >= 50; if (dn && !counts('drone') && !hid) { const d = make('drone', me.x + 90, me.z + 40); d.cx = me.x; d.cz = me.z } if (!dn && counts('drone')) T.filter(o => o.kind === 'drone').forEach(drop) }
      infT -= dt; if (infT <= 0) { infT = 20; if (!hid && heat() >= 20 && counts('informant') < (heat() >= 50 ? 2 : 1)) spawn('informant') }
      for (const o of T) {
        const dx = me.x - o.x, dz = me.z - o.z, d = Math.hypot(dx, dz);
        if (o.kind === 'patrol') {
          o.t += dt;
          // pace back and forth along the road; turn at the ends or at an obstacle; look in the direction of travel
          const step = 1.3 * dt * o.dir, nx = o.x + o.rx * step, nz = o.z + o.rz * step;
          if (Math.abs(o.o0 + step) > o.span || bad(nx + o.rx * o.dir * 1.5, nz + o.rz * o.dir * 1.5)) { o.dir = -o.dir; o.pause = 1.5 } else if (!(o.pause > 0)) { o.x = nx; o.z = nz; o.o0 += step } else o.pause -= dt;
          const face = Math.atan2(o.rx * o.dir, o.rz * o.dir), sw = Math.sin(o.t * .5) * .35; o.h = face + sw;
          o.g.position.set(o.x, gy(o.x, o.z), o.z); o.body.rotation.y = o.h; o.cone.rotation.y = o.h;
          let inC = false;
          const sight = (window.gcLuck ? gcLuck.sight() : 1) * (window.gcSightMul ? gcSightMul() : 1); o.cone.scale.setScalar(sight);
          if (!hid && d < CFG.cone * sight) { let da = Math.atan2(dx, dz) - o.h; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; inC = Math.abs(da) < CFG.half && seen(o.x, o.z, me.x, me.z) }
          // v286: crouched where a standing person would have been seen = sneaked past (once per patrol)
          if (!hid && !inC && !o.snk && window.gcCrouching && gcCrouching() && d >= CFG.cone * sight && d < CFG.cone * sight / gcSightMul()) { let da = Math.atan2(dx, dz) - o.h; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; if (Math.abs(da) < CFG.half && seen(o.x, o.z, me.x, me.z)) { o.snk = 1; ae('stat', 'sneak_pasts', 1) } }
          if (!jailed() && d < hr) inC = true;   // v266: heard through walls, even when not facing you
          sus(o, inC, spd, dt, 'patrol');
          o.cone.material.color.setHex(o.sus >= CFG.bang ? 0xff3b30 : o.sus >= CFG.q ? 0xffa02e : 0xffd23f);
          if (d < 80 && !o.said) { o.said = 1; ae('stat', 'patrols_seen', 1) }
        } else if (o.kind === 'drone') {
          o.a += dt * .35; const cx = o.cx + (me.x - o.cx) * .5, cz = o.cz + (me.z - o.cz) * .5; o.cx += (me.x - o.cx) * dt * .08; o.cz += (me.z - o.cz) * dt * .08;
          o.x = o.cx + Math.sin(o.a) * CFG.droneR; o.z = o.cz + Math.cos(o.a) * CFG.droneR; o.g.position.set(o.x, gy(o.x, o.z), o.z); o.body.rotation.y = o.a * 3;
          sus(o, (!hid && d < 12) || (!jailed() && d < hr), spd, dt, 'drone'); o.cone.material.color.setHex(o.sus >= CFG.q ? 0xff6a3a : 0xffffff);
        } else {   // informant: stands, faces you, phone glow; the tell is that it never moves
          o.g.position.set(o.x, gy(o.x, o.z), o.z); o.body.rotation.y = Math.atan2(dx, dz); o.phone.visible = Math.sin(now / 400 + o.x) > -.5;
          if (!hid && d < CFG.infSee && !o.near) { o.near = 1; ae('stat', 'informants_spotted', 1) }
          if (d > CFG.infSee + 15) { if (o.near && !o.called && !o.clear) { o.clear = 1; ae('stat', 'calls_avoided', 1) } }
          if (o.near && !o.called) { o.eye = 1; if (o.sus < CFG.q) setSign(o.s, 'eye') }
          const w = (!hid && d < CFG.infNear) || (!jailed() && d < hr);
          o.sus = Math.max(0, Math.min(1, o.sus + (w ? dt / CFG.infT : -dt * CFG.drain * .6)));
          if (o.sus >= CFG.bang) setSign(o.s, 'b'); else if (o.sus >= CFG.q) setSign(o.s, 'q');
          if (o.sus >= 1) { callIn(o, 'informant'); setSign(o.s, 'b') }
          if (o.called && d > 60) drop(o);
        }
      }
    } catch (e) { window.gcDanger && (window.gcDanger.err = String(e && e.stack || e).slice(0, 300)) }
  }
  function sus(o, inside, spd, dt, why) {
    const before = o.sus;
    o.sus = Math.max(0, Math.min(1, o.sus + (inside ? CFG.fill * spd * (window.gcSignalCrew ? gcSignalCrew.fillMul() : 1) * (window.gcId ? gcId.fillMul() : 1) * dt : -CFG.drain * dt)));
    if (o.sus > o.peak) o.peak = o.sus;
    if (o.sus >= CFG.bang) setSign(o.s, 'b'); else if (o.sus >= CFG.q) setSign(o.s, 'q'); else setSign(o.s, '');
    if (before < CFG.q && o.sus >= CFG.q && !shown.q) { shown.q = 1; sy('❓ Someone noticed you. Break their line of sight.') }
    if (o.sus <= 0 && o.peak >= .5) { o.peak = 0; ae('stat', 'danger_slipped', 1) }
    if (o.sus >= 1 && !o.called && !(window.gcLuck && gcLuck.save(o))) { callIn(o, why); o.sus = .6 }
    if (o.sus < .1) o.called = o.called && Date.now() - (callIn.last || 0) < CFG.cool ? o.called : 0;
  }
  requestAnimationFrame(loop);
  window.gcDanger = { T, CFG, err: '', make, spawn };
})();
