// ================= v197 POLICE ROADBLOCKS AND AIR: spike strips, roadblocks and police helicopters in a chase =================
// Needs 90-police-chase-plus.js (heat) and the exports on window.gcNPC (POL, cars, me, arrest, crime, dispatch). Police: ON only.
// - SPIKE STRIP (heat 2+, driving a car or motorcycle above ~43 km/h): put down on a road AHEAD of you. Orange cones mark the ends. Drive over it and the tires blow: you can only crawl
//   (about 30 km/h) until you stop and press E (or the button) to swap them ($60 or what you have). Drive around it or brake in time. Stats: spikes_hit, spike_dodges.
// - ROADBLOCK (heat 3+): patrol cars angled across a road ahead with barriers and two officers. Crash into it and you bounce off, damage the car, can roll it, and add a "hit a police car" charge.
//   Stop in front of it and you are arrested (honest way out). Stats: roadblock_crashes, roadblock_stops.
// - HELICOPTER (heat 3+, or a level 3 search): flies over you with a searchlight, chop sound that gets louder as it comes close. While it sees you (within 170 m, not hidden inside a building)
//   the police cannot lose you; in a search it spots you within 110 m and the chase is back on. Get 420 m away for 10 s to shake it (it returns after a minute) or hide inside a building. Stat: heli_escapes.
// Everything is removed when the chase ends. Tuning: the numbers in the CFG block.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const CFG = { stripHeat: 2, blockHeat: 3, stripEvery: 38, blockEvery: 75, blowCap: 8, tireCost: 60, heliSee: 170, heliLose: 420, heliSpot: 110, heliMax: 85, alt: 44 };
  const NPC = () => window.gcNPC, kit = () => window.gcNpcKit, RC = 16;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  // ---------- road lookup (same index the traffic uses: chunk.RS cells of 16 m; segment = [x0,z0,x1,z1,halfWidth,dx,dz,len,class]) ----------
  function roadsNear(x, z, R) {
    const out = [], seen = new Set(), ci = Math.floor(x / RC), cj = Math.floor(z / RC), n = Math.ceil(R / RC) + 1;
    for (const c of chunks.values()) {
      if (!c.RS) continue;
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const a = c.RS.get((ci + i) + ',' + (cj + j)); if (!a) continue;
        for (const s of a) {
          if (seen.has(s)) continue; seen.add(s);
          let u = (x - s[0]) * s[5] + (z - s[1]) * s[6]; u = Math.max(0, Math.min(s[7], u));
          const px = s[0] + s[5] * u, pz = s[1] + s[6] * u, d = Math.hypot(x - px, z - pz);
          if (d <= R) out.push({ s, d, u });
        }
      }
    }
    return out.sort((a, b) => a.d - b.d);
  }
  // ---------- little models ----------
  const DK = [.08, .09, .12], WH = [.95, .95, .97], GL = [.45, .62, .75], TR = [.08, .08, .09], OR = [1, .5, .1], NV = [.1, .14, .3], SK = [.84, .64, .49];
  let GEO = null;
  const geos = () => GEO || (GEO = (() => {
    const k = kit(), mk = k.mk;
    return {
      car: mk([[0, .32, 0, 1.9, .62, 4.3, DK], [0, .94, -.15, 1.62, .55, 2.3, GL], [0, 1.49, -.15, 1.66, .07, 2.34, WH], [-.955, .36, 0, .05, .5, 1.7, WH], [.955, .36, 0, .05, .5, 1.7, WH],
        [-.95, 0, 1.35, .26, .62, .62, TR], [.95, 0, 1.35, .26, .62, .62, TR], [-.95, 0, -1.35, .26, .62, .62, TR], [.95, 0, -1.35, .26, .62, .62, TR]]),
      barrier: mk([[0, .45, 0, 2.2, .5, .16, OR], [-.7, .45, 0, .4, .5, .18, WH], [.7, .45, 0, .4, .5, .18, WH], [-.95, 0, 0, .1, .45, .1, TR], [.95, 0, 0, .1, .45, .1, TR]]),
      cone: mk([[0, 0, 0, .42, .08, .42, OR], [0, .08, 0, .3, .6, .3, OR], [0, .38, 0, .32, .1, .32, WH]]),
      man: window.gcBody.staticGeo({ skin: SK, shirt: NV, pants: NV, hair: [.15, .1, .07], cap: NV }, .72),   // v245: the same body as everybody else, in uniform
      heli: mk([[0, .55, 0, 1.8, 1.5, 3.4, [.1, .12, .16]], [0, .85, 1.35, 1.6, .9, 1.3, GL], [0, .95, -3.2, .4, .4, 3.6, [.1, .12, .16]], [0, 1.1, -4.9, .15, 1.1, .7, WH],
        [0, .85, 0, 1.84, .22, 3.0, WH], [-.9, 0, 0, .12, .12, 3.2, TR], [.9, 0, 0, .12, .12, 3.2, TR], [-.9, .1, 1, .08, .5, .08, TR], [.9, .1, 1, .08, .5, .08, TR], [-.9, .1, -1, .08, .5, .08, TR], [.9, .1, -1, .08, .5, .08, TR], [0, 2.05, 0, .35, .3, .35, TR]]),
      rotor: mk([[0, 0, 0, 9, .06, .35, [.15, .15, .17]], [0, 0, 0, .35, .06, 9, [.15, .15, .17]]]),
      tail: mk([[0, 0, 0, .06, 1.3, .12, [.15, .15, .17]]])
    };
  })());
  const solid = g => { const m = new THREE.Mesh(g, kit().mat); return m };
  function copCar(x, z, h) {
    const m = solid(geos().car); m.rotation.order = 'YXZ'; m.position.set(x, gy(x, z), z); m.rotation.y = h;
    const k = kit(), a = new THREE.Mesh(k.LAMPG, k.LAMPR), b = new THREE.Mesh(k.LAMPG, k.LAMPB);
    a.position.set(-.4, 1.62, -.15); b.position.set(.4, 1.62, -.15); m.add(a); m.add(b); m.userData.la = a; m.userData.lb = b; return m;
  }
  // ---------- props on the road (strips and roadblocks) ----------
  const props = [];   // {kind:'strip'|'block', g, x, z, ax, az, w, age, ...}
  let tStrip = 15, tBlock = 30, blown = null, prevW = 0, prevPos = null;
  function removeProp(o) { if (o.g && o.g.parent) o.g.parent.remove(o.g); const i = props.indexOf(o); if (i >= 0) props.splice(i, 1) }
  function clearProps() { for (const o of props.slice()) removeProp(o) }
  function pickRoad(q, D) {
    const v = q.v, fx = Math.sin(v.h), fz = Math.cos(v.h);
    for (const dd of [D, D * 1.3, D * .8, D * 1.6]) {
      const ax = q.x + fx * dd, az = q.z + fz * dd, cand = roadsNear(ax, az, 45).filter(r => r.s[8] === 1 && r.s[4] >= 2.2);
      for (const r of cand) {
        const s = r.s, px = s[0] + s[5] * r.u, pz = s[1] + s[6] * r.u, ahead = (px - q.x) * fx + (pz - q.z) * fz, side = Math.abs((px - q.x) * fz - (pz - q.z) * fx);
        if (ahead < D * .6 || side > 45) continue;
        if (props.some(o => Math.hypot(o.x - px, o.z - pz) < 60)) continue;
        try { if (blocked(px, pz, 1.5)) continue } catch (e) {}
        return { s, px, pz };
      }
    }
    return null;
  }
  function placeStrip(q) {
    const r = pickRoad(q, Math.min(330, Math.max(150, q.spd * 5))); if (!r) return false;
    const s = r.s, hw = s[4], w = Math.min(2 * hw, 16), ax = -s[6], az = s[5];   // axis across the road
    const g = new THREE.Group(), g_ = geos();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, .06, .8), new THREE.MeshLambertMaterial({ color: 0x55585e })); base.position.y = .03; g.add(base);
    const spk = new THREE.Mesh(new THREE.BoxGeometry(.07, .2, .07), new THREE.MeshLambertMaterial({ color: 0x0c0c0c }));
    for (let x = -w / 2 + .3; x <= w / 2 - .25; x += .4) for (const zz of [-.22, .22]) { const m = spk.clone(); m.position.set(x, .16, zz); g.add(m) }
    for (const sg of [-1, 1]) { const c = solid(g_.cone); c.position.set(sg * (w / 2 + .6), 0, 0); g.add(c) }
    g.position.set(r.px, gy(r.px, r.pz) + .02, r.pz); g.rotation.y = Math.atan2(-az, ax); sc.add(g);
    props.push({ kind: 'strip', g, x: r.px, z: r.pz, ax, az, nx: s[5], nz: s[6], w, age: 0, warned: false, lastAcross: null });
    sy('📻 Dispatch: "Spike strip is down ahead. Slow down or go around it."'); return true;
  }
  function placeBlock(q) {
    const r = pickRoad(q, Math.min(420, Math.max(240, q.spd * 7))); if (!r) return false;
    const s = r.s, hw = s[4], W = 2 * hw, ax = -s[6], az = s[5], n = Math.max(1, Math.min(5, Math.round(W / 3.4)));
    const g = new THREE.Group(), cars = [], rd = Math.atan2(ax, az);
    for (let i = 0; i < n; i++) {
      const lat = n === 1 ? 0 : -(W / 2 - 1.8) + i * (W - 3.6) / (n - 1), x = r.px + ax * lat, z = r.pz + az * lat;
      const c = copCar(x, z, rd + (i % 2 ? .35 : -.35)); sc.add(c); cars.push({ m: c, x, z });
    }
    const extras = [];
    for (const sg of [-1, 1]) {
      const bx = r.px + ax * sg * (W / 2 + .8) - s[5] * 3, bz = r.pz + az * sg * (W / 2 + .8) - s[6] * 3;
      for (const [k, off] of [['cone', 0], ['cone', 1.4]]) { const c = solid(geos()[k]); const x = bx - s[5] * off, z = bz - s[6] * off; c.position.set(x, gy(x, z), z); sc.add(c); extras.push(c) }
    }
    for (let i = 0; i < 2; i++) {   // officers standing on the side the player comes from
      const m = solid(geos().man), lat = (i ? .4 : -.4) * W * .5, x = r.px + ax * lat, z = r.pz + az * lat;
      const back = ((q.x - x) * s[5] + (q.z - z) * s[6]) >= 0 ? 1 : -1;
      m.position.set(x + s[5] * back * 3.2, gy(x, z), z + s[6] * back * 3.2); m.rotation.y = Math.atan2(q.x - m.position.x, q.z - m.position.z); sc.add(m); extras.push(m);
    }
    const holder = new THREE.Group(); sc.add(holder);   // keeps the list in one place for removal
    holder.userData = { cars, extras };
    const o = { kind: 'block', g: holder, x: r.px, z: r.pz, cars, extras, r: Math.max(W / 2 + 3, 8), age: 0, cd: 0, stopT: 0, crashed: false };
    o.cleanup = () => { for (const c of cars) sc.remove(c.m); for (const e of extras) sc.remove(e); sc.remove(holder) };
    props.push(o);
    sy('📻 Dispatch: "Roadblock set up ahead. Suspect will have to stop."'); return true;
  }
  const origRemove = removeProp;
  function dropProp(o) { if (o.cleanup) o.cleanup(); origRemove(o) }
  function dropAll() { for (const o of props.slice()) dropProp(o) }

  // ---------- blown tires ----------
  const btn = document.createElement('button'); btn.id = 'spikeBtn'; btn.style.cssText = 'display:none;background:#5a2a2a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
  { const st = document.getElementById('actStack'); if (st) st.appendChild(btn) }
  const canFix = () => !!blown && typeof drv !== 'undefined' && drv === blown && !window.HIN && !paused && !over && Math.abs(drv.v) < 3;
  let fixing = false;
  function fixTires() {
    if (!canFix() || fixing) return false;
    fixing = true; btn.style.display = 'none'; sy('🛞 Swapping the blown tires...');
    setTimeout(() => {
      const cost = Math.min(Math.max(10, CFG.tireCost + (window.gcTireSpikeExtra ? gcTireSpikeExtra() : 0)), Math.max(0, Math.floor(missionReward))); missionReward -= cost;
      const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward);
      try { window.cpDirty && cpDirty(); gcSfx('door') } catch (e) {}
      blown = null; fixing = false; sy('🛞 Tires replaced ($' + cost + '). Back on the road. Next time, slow down and stay safe.');
    }, 3500);
    return true;
  }
  btn.onclick = () => fixTires();
  { const old = window.cpInteract; window.cpInteract = function () { if (canFix() && fixTires()) return true; return old ? old.apply(this, arguments) : false } }
  setInterval(() => {
    try {
      if (blown && typeof drv !== 'undefined' && drv === blown) { const a = Math.abs(drv.v); if (a > CFG.blowCap) drv.v = Math.sign(drv.v) * CFG.blowCap; btn.textContent = '🛞 SWAP THE TIRES ($' + CFG.tireCost + ') · E'; btn.style.display = canFix() && !fixing ? 'block' : 'none' }
      else { btn.style.display = 'none'; if (blown && (typeof drv === 'undefined' || !drv)) blown = null }
    } catch (e) {}
  }, 50);

  // ---------- player vs props ----------
  function stripTick(o, dt, q) {
    const dx = q.x - o.x, dz = q.z - o.z, lat = dx * o.ax + dz * o.az, across = dx * o.nx + dz * o.nz;
    if (!o.warned && Math.hypot(dx, dz) < 150) { o.warned = true; sy('⚠️ Spike strip ahead! Slow down, or swerve around the ends.') }
    if (o.lastAcross !== null && !o.done && ((o.lastAcross < 0) !== (across < 0)) && Math.abs(across) < 8) {
      o.done = true;
      if (Math.abs(lat) <= o.w / 2 + .6 && !blown && (q.v.t === 'car' || q.v.t === 'moto')) {
        blown = q.v; ae('stat', 'spikes_hit', 1); try { gcSfx('crash') } catch (e) {}
        try { window.gcDamage && gcDamage.add(q.v.t, 6) } catch (e) {}
        try { window.gcTireSpike && gcTireSpike(q.v.t) } catch (e) {}
        q.v.v *= .7; if (q.v.t === 'moto' && q.spd > 25) { try { window.gcHurt && gcHurt(1, 'Your tires blew out') } catch (e) {} }
        sy('💥 Spike strip! Your tires blew out. You can only crawl now. Stop and swap them.');
      } else if (Math.abs(lat) > o.w / 2 + .6) { ae('stat', 'spike_dodges', 1); sy('😮‍💨 You went around the spike strip.') }
    }
    o.lastAcross = across;
  }
  function blockTick(o, dt, q, N) {
    o.cd -= dt;
    const dd = Math.hypot(q.x - o.x, q.z - o.z);
    for (const c of o.cars) { const on = ((performance.now() / 170) | 0) % 2 === 0; c.m.userData.la.visible = on; c.m.userData.lb.visible = !on }
    const pr = q.v.t === 'moto' ? .9 : 1.7;
    for (const c of o.cars) {
      if (o.cd > 0) break;
      if (Math.hypot(q.x - c.x, q.z - c.z) < 2.1 + pr * .8 && q.spd > 2) {
        o.cd = 1.2; o.crashed = true; const spd = q.spd;
        if (prevPos) { q.v.g.position.x = prevPos.x; q.v.g.position.z = prevPos.z; P.position.x = prevPos.x; P.position.z = prevPos.z }
        q.v.v = -Math.min(6, spd * .2);
        ae('stat', 'roadblock_crashes', 1); try { gcSfx('crash') } catch (e) {}
        try { window.gcDamage && gcDamage.add(q.v.t, Math.min(35, 6 + spd * 1.1)) } catch (e) {}
        try { window.gcHurt && gcHurt(spd > 30 ? 3 : spd > 16 ? 2 : 1, 'You crashed into a roadblock') } catch (e) {}
        if (q.v.t === 'car' && spd > 34 && window.gcRollCar && Math.random() < .4) setTimeout(() => { try { if (drv === q.v) window.gcRollCar(q.v) } catch (e) {} }, 250);
        try { N.crime('hitcar', true) } catch (e) {}
        sy('💥 You hit the police roadblock! Stopping would have been safer.');
        break;
      }
    }
    if (dd < o.r + 8 && q.spd < 3) {
      o.stopT += dt;
      if (o.stopT > 1.6 && !N.POL.hold) { if (!o.crashed) ae('stat', 'roadblock_stops', 1); sy('🚓 You stopped at the roadblock. Officers surround your vehicle.'); N.arrest() }
    } else o.stopT = Math.max(0, o.stopT - dt);
  }
  // ---------- helicopter ----------
  let heli = null, heliCD = 0, audio = null;
  function audioOn() {
    try {
      if (audio) return audio;
      const ac = new (window.AudioContext || window.webkitAudioContext)(), len = ac.sampleRate, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      const chop = ac.createGain(); chop.gain.value = .5;
      const lfo = ac.createOscillator(); lfo.frequency.value = 11; const lg = ac.createGain(); lg.gain.value = .5; lfo.connect(lg); lg.connect(chop.gain);
      const master = ac.createGain(); master.gain.value = 0;
      src.connect(lp); lp.connect(chop); chop.connect(master); master.connect(ac.destination); src.start(); lfo.start();
      audio = { ac, master, src, lfo }; return audio;
    } catch (e) { return null }
  }
  function audioOff() { try { if (!audio) return; audio.master.gain.value = 0; audio.src.stop(); audio.lfo.stop(); audio.ac.close() } catch (e) {} audio = null }
  function audioLevel(l) {
    try { if (!audio) return; let m = 1; try { if (localStorage.getItem('gc_sound') === 'off') m = 0 } catch (e) {} if (audio.ac.state === 'suspended') audio.ac.resume(); audio.master.gain.setTargetAtTime(Math.min(.14, l) * m, audio.ac.currentTime, .08) } catch (e) {}
  }
  function spawnHeli() {
    const g_ = geos(), body = solid(g_.heli); body.rotation.order = 'YXZ';
    const rotor = new THREE.Mesh(g_.rotor, kit().mat); rotor.position.y = 2.25; body.add(rotor);
    const tail = new THREE.Mesh(g_.tail, kit().mat); tail.position.set(.15, .9, -5); body.add(tail);
    const k = kit(), la = new THREE.Mesh(k.LAMPG, k.LAMPR), lb = new THREE.Mesh(k.LAMPG, k.LAMPB); la.position.set(-.7, .4, .8); lb.position.set(.7, .4, .8); body.add(la); body.add(lb);
    const cg = new THREE.CylinderGeometry(.3, 4.5, 1, 14, 1, true); cg.translate(0, -.5, 0); cg.rotateX(-Math.PI / 2);
    const mat = () => new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const cone = new THREE.Mesh(cg, mat()); cone.frustumCulled = false;
    const dg = new THREE.CircleGeometry(4.5, 20); dg.rotateX(-Math.PI / 2); const disc = new THREE.Mesh(dg, mat()); disc.material.opacity = .26;
    const an = Math.random() * 6.283, px = P.position.x, pz = P.position.z, x = px + Math.cos(an) * 320, z = pz + Math.sin(an) * 320;
    body.position.set(x, gy(px, pz) + CFG.alt, z); sc.add(body); sc.add(cone); sc.add(disc);
    heli = { body, rotor, tail, la, lb, cone, disc, hx: 0, hz: 0, a: Math.random() * 6.283, farT: 0, lx: px, lz: pz, leave: 0 };
    audioOn(); sy('🚁 Police helicopter overhead! It tracks you with its searchlight. Get far away or hide inside a building.');
  }
  function removeHeli() { if (!heli) return; sc.remove(heli.body); sc.remove(heli.cone); sc.remove(heli.disc); heli = null; audioOff() }
  function heliTick(dt, N, q) {
    const POL = N.POL, want = POL.mode === 2 && (POL.wanted >= CFG.blockHeat || (POL.search && POL.search.lvl >= 3));
    heliCD -= dt;
    if (!heli && want && heliCD <= 0) spawnHeli();
    if (!heli) return;
    if (!want) { heli.leave += dt; if (heli.leave > 3) { removeHeli(); return } } else heli.leave = 0;
    const pl = P.position, b = heli.body.position, dx0 = pl.x - b.x, dz0 = pl.z - b.z, dist = Math.hypot(dx0, dz0), ps = q && q.v ? q.spd : 0;
    let tx = pl.x, tz = pl.z;
    if (dist < 45) { heli.a += dt * .45; tx = pl.x + Math.cos(heli.a) * 30; tz = pl.z + Math.sin(heli.a) * 30 }
    const ex = tx - b.x, ez = tz - b.z, ed = Math.hypot(ex, ez) || 1, sp = Math.min(CFG.heliMax, ps * .95 + ed * 1.2 + 6);
    heli.hx += (ex / ed * sp - heli.hx) * Math.min(1, dt * 2.2); heli.hz += (ez / ed * sp - heli.hz) * Math.min(1, dt * 2.2);
    b.x += heli.hx * dt; b.z += heli.hz * dt; b.y += (gy(b.x, b.z) + CFG.alt + Math.sin(performance.now() / 900) * 2 - b.y) * Math.min(1, dt * 1.5);
    const hs = Math.hypot(heli.hx, heli.hz); if (hs > 3) heli.body.rotation.y += wrap(Math.atan2(heli.hx, heli.hz) - heli.body.rotation.y) * Math.min(1, dt * 3);
    heli.body.rotation.x = Math.min(.3, hs / 85 * .3);
    heli.rotor.rotation.y += dt * 40; heli.tail.rotation.x += dt * 50;
    const on = ((performance.now() / 200) | 0) % 2 === 0; heli.la.visible = on; heli.lb.visible = !on;
    // searchlight follows the player with a little lag
    heli.lx += (pl.x - heli.lx) * Math.min(1, dt * 3.5); heli.lz += (pl.z - heli.lz) * Math.min(1, dt * 3.5);
    const ly = gy(heli.lx, heli.lz) + .12; heli.cone.position.set(b.x, b.y - .9, b.z); heli.cone.scale.set(1, 1, Math.max(1, Math.hypot(heli.lx - b.x, ly - (b.y - .9), heli.lz - b.z))); heli.cone.lookAt(heli.lx, ly, heli.lz);
    heli.disc.position.set(heli.lx, ly, heli.lz);
    audioLevel(Math.min(.14, 14 / Math.max(25, dist)));
    // effects on the chase
    const sees = !!q && dist < CFG.heliSee;
    if (POL.wanted > 0) {
      if (sees) { POL.loseT = 0; heli.farT = 0 }
      else if (dist > CFG.heliLose + 40 * Math.max(0, NPC().POL.wanted - 3)) { heli.farT += dt; if (heli.farT > 6 + 3 * NPC().POL.wanted) { removeHeli(); heliCD = 60; ae('stat', 'heli_escapes', 1); sy('🚁 You shook the helicopter! It will be back if the chase goes on.'); return } }
      else heli.farT = 0;
    } else if (POL.search && q && dist < CFG.heliSpot) {
      const S = POL.search; POL.search = null; for (const n of N.cars) if (n.cop) n.srch = false;
      POL.wanted = S.lvl; POL.loseT = 0; POL.catchT = 0; POL.hideT = 0; N.dispatch(); ae('stat', 'respotted', 1);
      sy('🚁 Helicopter: "I have eyes on the suspect!" The chase is back on.');
    }
  }

  // ---------- loop ----------
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    try {
      if ((typeof over !== 'undefined' && over) || (typeof paused !== 'undefined' && paused)) { audioLevel(0); return }
      const N = NPC(); if (!N) return; const POL = N.POL;
      if (!POL.mode) { if (props.length) dropAll(); if (heli) removeHeli(); return }
      const q = N.me(), active = POL.wanted > 0;
      if (active && !prevW) { tStrip = Math.max(tStrip, 15); tBlock = Math.max(tBlock, 30) }
      prevW = POL.wanted;
      if (!active && !POL.search && props.length) dropAll();
      const drives = q && q.v && (q.v.t === 'car' || q.v.t === 'moto') && !window.HIN;
      tStrip -= dt; tBlock -= dt;
      if (POL.mode === 2 && drives && !POL.hold && q.spd > 12) {
        if (POL.wanted >= CFG.stripHeat && tStrip <= 0 && props.filter(o => o.kind === 'strip').length < 2) tStrip = placeStrip(q) ? CFG.stripEvery : 6;
        if (POL.wanted >= CFG.blockHeat && tBlock <= 0 && !props.some(o => o.kind === 'block')) tBlock = placeBlock(q) ? CFG.blockEvery : 8;
      }
      for (const o of props.slice()) {
        o.age += dt;
        const far = Math.hypot(P.position.x - o.x, P.position.z - o.z);
        if (o.age > 200 || far > 520) { dropProp(o); continue }
        if (!drives || POL.hold) continue;
        if (o.kind === 'strip') stripTick(o, dt, q); else blockTick(o, dt, q, N);
      }
      if (drives) prevPos = { x: q.v.g.position.x, z: q.v.g.position.z }; else prevPos = null;
      heliTick(dt, N, q);
    } catch (e) {}
  }
  requestAnimationFrame(loop);
  window.gcPoliceAir = { props, strips: () => props.filter(o => o.kind === 'strip').length, blocks: () => props.filter(o => o.kind === 'block').length, heli: () => !!heli, heliPos: () => heli ? { x: heli.body.position.x, z: heli.body.position.z, see: CFG.heliSee, lose: CFG.heliLose } : null, blown: () => !!blown, clear: () => { dropAll(); removeHeli() } };
})();
