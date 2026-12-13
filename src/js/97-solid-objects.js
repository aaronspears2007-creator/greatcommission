// ================= v201 SOLID OBJECTS: trees, rocks, cacti, street lamps, signs, traffic signals, fences and walls are solid =================
// The map builder (bundle-01, `solid()` / `solidSeg()`) registers each object here with its chunk. Nothing is stored in the building grid,
// so police/NPC population counts and "inside a building" checks are not affected.
// - On foot (and for NPCs): `hit()` is wrapped, so every walking check treats these objects as solid.
// - In a vehicle: after each driving step the vehicle is pushed out of the object, loses speed, and a hard hit damages it a little.
// Not solid on purpose: shrubs, reeds and bushes (low plants), and planes in the air.
(() => {
  const CS = 16, cells = new Map(), key = (i, j) => i * 73856 + j;
  const add = (ch, o, x0, x1, z0, z1) => {
    for (let i = Math.floor(x0 / CS); i <= Math.floor(x1 / CS); i++) for (let j = Math.floor(z0 / CS); j <= Math.floor(z1 / CS); j++) {
      const k = key(i, j); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(o);
    }
  };
  window.gcSolidAdd = (ch, x, z, r) => { if (!(r > 0)) return; add(ch, { ch, x, z, r }, x - r, x + r, z - r, z + r) };
  window.gcSolidSeg = (ch, a, b, r) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .3 || l > 400) return;
    add(ch, { ch, seg: 1, ax: a[0], az: a[1], bx: b[0], bz: b[1], r }, Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r);
  };
  // purge objects of chunks that were unloaded
  setInterval(() => {
    try {
      const live = new Set(); chunks.forEach(c => live.add(c));
      for (const [k, a] of cells) { const b = a.filter(o => live.has(o.ch)); if (b.length) { if (b.length !== a.length) cells.set(k, b) } else cells.delete(k) }
    } catch (e) {}
  }, 3000);
  // distance from (x,z) to an object, minus its radius (negative = inside). Also gives the push-out direction.
  function gap(o, x, z) {
    if (!o.seg) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 1e-4; return { g: d - o.r, nx: dx / d, nz: dz / d } }
    const sx = o.bx - o.ax, sz = o.bz - o.az, l2 = sx * sx + sz * sz, t = Math.max(0, Math.min(1, ((x - o.ax) * sx + (z - o.az) * sz) / l2));
    const px = o.ax + sx * t, pz = o.az + sz * t, dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
    if (d < 1e-4) { const l = Math.sqrt(l2); return { g: -o.r, nx: -sz / l, nz: sx / l } }
    return { g: d - o.r, nx: dx / d, nz: dz / d };
  }
  const near = (x, z, R, f) => {
    const seen = new Set();
    for (let i = Math.floor((x - R) / CS); i <= Math.floor((x + R) / CS); i++) for (let j = Math.floor((z - R) / CS); j <= Math.floor((z + R) / CS); j++) {
      const a = cells.get(key(i, j)); if (!a) continue;
      for (const o of a) { if (seen.has(o)) continue; seen.add(o); f(o) }
    }
  };
  const solidHit = (x, z) => { let h = false; near(x, z, 0.5, o => { if (!h && gap(o, x, z).g < 0) h = true }); return h };
  window.gcSolidAt = solidHit;
  // ---- walking, NPCs and everything else that asks hit()/blocked()
  const hit0 = window.hit;
  window.gcHitNoSolids = hit0;   // v244: buildings only (parking layout must not see its own parked cars)
  window.hit = function (x, z) { return hit0(x, z) || solidHit(x, z) };
  // ---- driving
  const drive0 = window.driveStep;
  let sfxT = 0;
  window.driveStep = function (dt, f, r) {
    const v = drv, before = v ? Math.abs(v.v || 0) : 0;
    drive0.apply(this, arguments);
    try {
      if (!v || drv !== v || v.t === 'plane' || window.HIN) return;
      sfxT -= dt;
      const g = v.g.position, S = window.GARAGE ? GARAGE.eff(v.t) : VS[v.t], R = (S.rad || 1.2) * .75;
      let worst = null, wg = 0;
      for (let pass = 0; pass < 2; pass++) {
        let moved = false;
        near(g.x, g.z, R + 4, o => {
          const q = gap(o, g.x, g.z);
          if (q.g < R) { const push = R - q.g; g.x += q.nx * push; g.z += q.nz * push; moved = true; if (!worst || push > wg) { worst = q; wg = push } }
        });
        if (!moved) break;
      }
      if (worst) {
        v.g.position.x = g.x; v.g.position.z = g.z; P.position.x = g.x; P.position.z = g.z;
        // only the speed going into the object is lost
        const fx = Math.sin(v.h), fz = Math.cos(v.h), into = -(fx * worst.nx + fz * worst.nz) * Math.sign(v.v || 1);
        if (into > 0.2 && Math.abs(v.v) > 1) {
          const sp = Math.abs(v.v);
          v.v *= Math.max(0, 1 - into * 1.1) * 0.6;
          if (sp > 7 && sfxT <= 0) {
            sfxT = 1.2; try { gcSfx('crash') } catch (e) {}
            try { shake = Math.max(shake || 0, Math.min(.8, sp / 40)) } catch (e) {}
            if (sp > 12) { try { window.gcDamage && gcDamage.add(v.t, Math.min(25, sp * .45)) } catch (e) {} }
            if (sp > 24) { try { window.gcHurt && gcHurt(sp > 36 ? 2 : 1, 'You hit something solid') } catch (e) {} }
            try { achEvent('stat', 'solid_hits', 1) } catch (e) {}
          }
        }
      }
    } catch (e) { window.__solidErr = String(e && e.stack || e) }
  };
})();
