// ================= v217 COP SPACING AND INDOOR WEATHER: police cars never overlap; rain and snow stay outside buildings and interiors =================
// 1) POLICE CARS: patrol cars (chasing, searching, pulling over, or just driving) are solid to each other. Every frame, any two police cars whose
//    boxes overlap are pushed apart (never into a building or water), and a cop stuck behind another one slows to its speed instead of driving through it.
//    Police jet skis (104) get the same treatment on the water. Roadblock cars are props and stay as they are.
// 2) WEATHER: rain and snow are not drawn inside any interior (off-map rooms: house, store, workplace, jail; church insides) and no drop falls through
//    a roof: a drop is hidden when it is inside a building's footprint below the roof. Lightning does not flash inside either.
//    Sound is untouched (bundle-06 already muffles rain indoors).
(() => {
  // ---------- 1) police cars solid to each other ----------
  const HL = 2.45, HW = 1.2, PUSH_R2 = 7 * 7;   // half length, half width (m), quick-reject distance squared
  const live = c => c && c.m && c.m.parent;
  function sat(a, b) {   // oriented boxes in 2D: returns {x, z, o} = smallest push (a to b direction, length o) or null
    const pa = a.m.position, pb = b.m.position, dx = pb.x - pa.x, dz = pb.z - pa.z;
    const fa = [Math.sin(a.h), Math.cos(a.h)], ra = [fa[1], -fa[0]], fb = [Math.sin(b.h), Math.cos(b.h)], rb = [fb[1], -fb[0]];
    let best = 1e9, bx = 0, bz = 0;
    for (const u of [fa, ra, fb, rb]) {
      const ea = HL * Math.abs(u[0] * fa[0] + u[1] * fa[1]) + HW * Math.abs(u[0] * ra[0] + u[1] * ra[1]);
      const eb = HL * Math.abs(u[0] * fb[0] + u[1] * fb[1]) + HW * Math.abs(u[0] * rb[0] + u[1] * rb[1]);
      const d = dx * u[0] + dz * u[1], o = ea + eb - Math.abs(d);
      if (o <= 0) return null;
      if (o < best) { best = o; const s = d >= 0 ? 1 : -1; bx = u[0] * s; bz = u[1] * s }
    }
    return { x: bx, z: bz, o: best };
  }
  const free = (x, z) => { try { return !blocked(x, z, 1.6) && !inWater(x, z) } catch (e) { return true } };
  function nudge(c, x, z) { const p = c.m.position; if (free(p.x + x, p.z + z)) { p.x += x; p.z += z; return true } return false }
  function pair(a, b) {
    const pa = a.m.position, pb = b.m.position, dx = pb.x - pa.x, dz = pb.z - pa.z;
    if (dx * dx + dz * dz > PUSH_R2) return;
    const s = sat(a, b); if (!s) return;
    const o = s.o + .03, hx = s.x * o / 2, hz = s.z * o / 2;
    const okA = nudge(a, -hx, -hz), okB = nudge(b, hx, hz);
    if (!okA && okB) nudge(b, hx, hz);          // one is against a wall: the other moves the full way
    else if (okA && !okB) nudge(a, -hx, -hz);
    // the cop behind (driving the same way) never drives faster than the cop in front
    const fx = Math.sin(a.h), fz = Math.cos(a.h), along = dx * fx + dz * fz, same = Math.cos(a.h - b.h) > .3;
    if (same) { if (along > 0) a.sp = Math.min(a.sp || 0, Math.max(0, b.sp || 0)); else b.sp = Math.min(b.sp || 0, Math.max(0, a.sp || 0)) }
  }
  function copCars() {
    const N = window.gcNPC; if (!N) return [];
    return N.cars.filter(c => c.cop && live(c));
  }
  // ---------- police jet skis (104 shares its list as window.gcSkiUnits) ----------
  function skis() {
    const u = window.gcSkiUnits; if (!u || u.length < 2) return;
    for (let i = 0; i < u.length; i++) for (let j = i + 1; j < u.length; j++) {
      const a = u[i].g.position, b = u[j].g.position, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < 3.2) { const k = (3.2 - d) / 2 + .02, nx = d > 1e-3 ? dx / d : 1, nz = d > 1e-3 ? dz / d : 0; a.x -= nx * k; a.z -= nz * k; b.x += nx * k; b.z += nz * k }
    }
  }
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    last = now;
    try {
      if ((typeof over !== 'undefined' && over) || (typeof paused !== 'undefined' && paused)) return;
      const c = copCars();
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) pair(c[i], c[j]);
      skis();
    } catch (e) {}
  }
  requestAnimationFrame(loop);

  // ---------- 2) weather stays outside ----------
  const interior = () => !!window.HIN || (typeof insideChurch !== 'undefined' && !!insideChurch);
  window.gcInteriorNow = interior;
  // roof height at (x,z), or -1e9 if no building is there
  function roofAt(x, z) {
    const a = grid.get(gk(Math.floor(x / GC), Math.floor(z / GC))); if (!a) return -1e9;
    let m = -1e9;
    for (const p of a) {
      if (x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1) continue;
      if (!p.pts || !inPoly(p, x, z)) continue;
      const base = Math.max(p.by || 0, gH(x, z)), r = base + (p.h > 0 ? p.h : 6);
      if (r > m) m = r;
    }
    return m;
  }
  const pt0 = window.precipTick;
  if (typeof pt0 === 'function') window.precipTick = function (dt, W) {
    pt0.apply(this, arguments);
    try {
      if (interior()) { rainL.visible = false; snowP.visible = false; return }
      if (rainL.visible) {
        const n = Math.floor(RN * Math.min(1, W.rain));
        for (let i = 0; i < n; i++) { const j = i * 6; if (roofAt(rainA[j], rainA[j + 2]) > Math.min(rainA[j + 1], rainA[j + 4])) rainA[j + 1] = rainA[j + 4] = -1e5 }
        rainG.attributes.position.needsUpdate = true;
      }
      if (snowP.visible) {
        const n = Math.floor(RN * Math.min(1, W.snow));
        for (let i = 0; i < n; i++) { const j = i * 3; if (roofAt(snowA[j], snowA[j + 2]) > snowA[j + 1]) snowA[j + 1] = -1e5 }
        snowG.attributes.position.needsUpdate = true;
      }
    } catch (e) {}
  };
  // lightning does not light up the inside of a room or church
  const et0 = window.envTick;
  if (typeof et0 === 'function') window.envTick = function () {
    try { if (interior()) flash = 0 } catch (e) {}
    return et0.apply(this, arguments);
  };
})();
