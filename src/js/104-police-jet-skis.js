// ================= v211 POLICE JET SKIS: the water patrol chases, catches and can be lost =================
// Before this, police ignored you on a jet ski (the police code returns no target while you ride one). Now, in Police: ON (full mode):
// - Reckless riding (over 20 m/s within 70 m of the shore for 4 s) gives 1 star and $100 of charges (a ticket in Police: TICKETS). Cooldown 2 minutes.
// - Police jet skis (white with a light bar) spawn on the water 150 to 230 m away, one more than your star level (max 4), and chase you. They stay in the water.
// - Land patrol cars stop chasing while you are on the water. Stars keep building like on land (90 s each).
// - Caught: a jet ski within 9 m while you are slower than 6 m/s for 2.2 s = arrested (your ski is impounded, same arrest and jail rules as on land).
// - Lose them: stay beyond 100 + 35 m per star for 8 + 6 s per star. Stat: ski_escapes. Stat water_wanted counts reckless-riding offences.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const CAP = [0, 24, 30, 36, 42, 48], units = []; window.gcSkiUnits = units;   // v217: shared so 107 can keep police skis from overlapping
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const mats = {}, mt = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  const mb = c => new THREE.MeshBasicMaterial({ color: c });
  let offT = 0, offCD = 0, loseT = 0, catchT = 0, spawnCD = 0, sirT = 0, last = performance.now(), roadT = 0, shoreT = 0, shore = false;
  function mk() {
    const g = new THREE.Group(), box = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); g.add(q); return q };
    box(1.1, .4, 2.9, 0, .3, 0, mt(0xf4f4f4)); box(1.12, .12, 2.7, 0, .5, 0, mt(0x1f3f8a)); box(.7, .3, .9, 0, .62, .7, mt(0xf4f4f4));
    box(.5, .35, .8, 0, .75, -.4, mt(0x222222)); box(.9, .08, .08, 0, .95, .5, mt(0x444444));
    const lr = box(.3, .16, .2, -.22, 1.0, -.4, mb(0xff2020)), lb = box(.3, .16, .2, .22, 1.0, -.4, mb(0x2060ff));
    sc.add(g); return { g, lr, lb, sp: 0, h: 0 };
  }
  const rm = u => { sc.remove(u.g); u.g.traverse(o => { if (o.geometry) o.geometry.dispose() }) };
  function clearUnits() { for (const u of units) rm(u); units.length = 0 }
  const wet = (x, z) => { try { return inWater(x, z) } catch (e) { return false } };
  function spawn(p) {
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, r = 150 + Math.random() * 80, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
      if (!(wet(x, z) && wet(x + 5, z) && wet(x - 5, z) && wet(x, z + 5) && wet(x, z - 5))) continue;
      const u = mk(); u.g.position.set(x, gH(x, z) + .1, z); u.h = Math.atan2(p.x - x, p.z - z); u.g.rotation.y = u.h; u.sp = 10; units.push(u); return true;
    }
    return false;
  }
  function step(u, dt, p, cap, t) {
    const g = u.g, dx = p.x - g.position.x, dz = p.z - g.position.z, d = Math.hypot(dx, dz);
    u.h += Math.max(-2.2 * dt, Math.min(2.2 * dt, wrap(Math.atan2(dx, dz) - u.h)));
    const want = d < 14 ? Math.max(p.spd, 6) : Math.min(cap, Math.max(p.spd * 1.05 + (d - 22) * .08, 16));
    u.sp += (want - u.sp) * Math.min(1, dt * 1.5);
    let ok = false;
    for (const off of [0, .6, -.6, 1.2, -1.2]) {
      const hh = u.h + off, s = u.sp * dt + 1.8, nx = g.position.x + Math.sin(hh) * s, nz = g.position.z + Math.cos(hh) * s;
      if (wet(nx, nz) && wet(g.position.x + Math.sin(hh) * (u.sp * dt + 3.4), g.position.z + Math.cos(hh) * (u.sp * dt + 3.4))) { u.h = hh; g.position.x += Math.sin(hh) * u.sp * dt; g.position.z += Math.cos(hh) * u.sp * dt; ok = true; break }
    }
    if (!ok) u.sp *= Math.exp(-3 * dt);
    g.position.y = gH(g.position.x, g.position.z) + .1 + Math.sin(t / 300 + u.h) * .04; g.rotation.y = u.h;
    const on = ((t / 170) | 0) % 2 === 0; u.lr.visible = on; u.lb.visible = !on;
  }
  const nearShore = p => { for (let a = 0; a < 8; a++) { const x = p.x + Math.sin(a * Math.PI / 4) * 70, z = p.z + Math.cos(a * Math.PI / 4) * 70; if (!wet(x, z)) return true } return false };
  function tick(t) {
    requestAnimationFrame(tick);
    const dt = Math.min(.1, (t - last) / 1000); last = t;
    try {
      const N = window.gcNPC; if (!N || typeof drv === 'undefined') return; const POL = N.POL;
      const onSki = !!(drv && drv.t === 'ski') && !window.HIN && !POL.hold && !(typeof paused !== 'undefined' && paused);
      if (!onSki || !POL.mode || POL.mode === 0) { if (units.length && (!drv || drv.t !== 'ski' || !POL.wanted)) clearUnits(); offT = 0; return }
      const p = { x: drv.g.position.x, z: drv.g.position.z, spd: Math.abs(drv.v) };
      offCD -= dt;
      if (!POL.wanted) {
        if (units.length) clearUnits();
        shoreT -= dt; if (shoreT <= 0) { shoreT = .6; shore = nearShore(p) }
        if (p.spd > 20 && shore) offT += dt; else offT = Math.max(0, offT - dt);
        if (offT > 4 && offCD <= 0) {
          offT = 0; offCD = 120; ae('stat', 'water_wanted', 1);
          if (POL.mode === 1) { try { window.gcTicketLater && gcTicketLater(60, 'for reckless jet ski riding near shore') } catch (e) {} sy('📝 Water patrol: reckless jet ski riding near shore.') }
          else { POL.wanted = 1; POL.fine = (POL.fine || 0) + 100; POL.loseT = 0; POL.hideT = 0; loseT = 0; catchT = 0; sy('🚨 Water patrol: reckless riding near the shore! Slow down or get away.') }
        }
        return;
      }
      if (POL.mode !== 2) return;
      // land cars stay home while you are on the water
      POL.sp_ = 5; POL.hideT = 0; roadT -= dt;
      if (roadT <= 0) { roadT = 1; for (const c of N.cars) if (c.cop && (c.chase || c.pull)) { try { N.toRoad(c) } catch (e) {} } }
      const need = Math.min(4, POL.wanted + 1); spawnCD -= dt;
      if (units.length < need && spawnCD <= 0) { spawnCD = 2.5; spawn(p) }
      const cap = CAP[Math.min(5, POL.wanted)]; let minD = 1e9;
      for (const u of units.slice()) {
        step(u, dt, p, cap, t); const d = Math.hypot(p.x - u.g.position.x, p.z - u.g.position.z);
        if (d > 700) { rm(u); units.splice(units.indexOf(u), 1); continue }
        if (d < minD) minD = d;
      }
      sirT -= dt; if (sirT <= 0) { if (minD < 90) { sirT = .85; window.gcSirV = .25 + .75 * Math.max(0, 1 - minD / 90); try { gcSfx('siren') } catch (e) {} } else sirT = .3 }
      if (minD < 9 && p.spd < 6) { catchT += dt; if (catchT > 2.2) { catchT = 0; clearUnits(); sy('🚔 The water patrol pulled alongside and stopped you.'); N.arrest(); return } } else catchT = Math.max(0, catchT - dt);
      if (minD > 100 + 35 * POL.wanted) loseT += dt; else loseT = 0;
      if (loseT > 8 + 6 * POL.wanted) { loseT = 0; clearUnits(); N.clearWanted(false); sy('🌊 You lost the water patrol.'); ae('stat', 'escapes', 1); ae('stat', 'ski_escapes', 1) }
    } catch (e) { console.warn('[police ski]', e) }
  }
  requestAnimationFrame(tick);
})();
