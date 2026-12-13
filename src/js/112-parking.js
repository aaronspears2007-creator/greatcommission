// ================= v244 PARKING: mapped parking lots (amenity=parking) with painted bays, aisles, blue bays, curbs, islands, lights and parked cars =================
// The map builder (bundle-01, buildChunk) collects the lot outlines and calls gcParking.build(ch, lots, tools) before the roads are drawn.
// Bays are laid out along the longest edge of the lot: [bay 5 m][aisle 6 m][bay 5 m][island .6 m] and repeat. Bays never cover a mapped road, building or water.
// Everything is picked by hash of the map id, so every player sees the same lot. Parked cars and lamp posts are solid (97-solid-objects).
// PLAYER: near a free bay while driving slowly, the PARK button (or X) straightens you into it. Leaving a vehicle in a straight bay = "parked neatly".
// Blue bays are reserved: leaving a vehicle there costs $15. Lots the map marks fee=yes cost $2, once per 30 minutes. Lot ground counts as paved (103-off-road).
// Tuning: BW, BD, AISLE, FULL, FEE, FINE. Stats: neat_parks, lot_fees.
(() => {
  const BW = 2.7, BD = 5, AISLE = 6, ISLE = .6, FULL = .35, FEE = 2, FINE = 15, MAXBAY = 450, MAXCAR = 90;
  const PAVE = [.27, .28, .3], LINE = [.85, .86, .84], BLUE = [.12, .32, .72], CURB = [.72, .71, .67], DARK = [.1, .1, .11], GLASS = [.16, .22, .3], POLE = [.3, .3, .33], LAMP = [1, .95, .7], GOLD = [.95, .72, .15];
  const CARS = [[.75, .12, .1], [.12, .25, .6], [.85, .85, .87], [.13, .13, .15], [.55, .58, .62], [.1, .42, .28], [.82, .66, .2], [.45, .16, .2]];

  // ---------- geometry helpers ----------
  const inP = (a, x, z) => { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > z) !== (a[j][1] > z) && x < (a[j][0] - a[i][0]) * (z - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) c = !c; return c };

  // bays for one lot outline (world coordinates). Pure function of the outline plus the "blocked" test.
  function layout(a, id, free) {
    let bl = 0, ux = 1, uz = 0;
    for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > bl) { bl = l; ux = (q[0] - p[0]) / l; uz = (q[1] - p[1]) / l } }
    const vx = -uz, vz = ux, o = a[0];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const p of a) { const u = (p[0] - o[0]) * ux + (p[1] - o[1]) * uz, v = (p[0] - o[0]) * vx + (p[1] - o[1]) * vz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
    const W = (u, v) => [o[0] + ux * u + vx * v, o[1] + uz * u + vz * v], out = [];
    const period = BD * 2 + AISLE + ISLE, rows = [];
    for (let k = 0, base = v0 + .5; base + BD <= v1 && k < 30; k++, base += period) { rows.push([base, -1]); if (base + BD + AISLE + BD <= v1) rows.push([base + BD + AISLE, 1]) }
    rows.forEach(([v, nose], r) => {
      for (let c = 0, u = u0 + 1; u + BW <= u1 && c < 120 && out.length < 1200; c++, u += BW) {
        const pts = [W(u + .12, v + .12), W(u + BW - .12, v + .12), W(u + BW - .12, v + BD - .12), W(u + .12, v + BD - .12), W(u + BW / 2, v + BD / 2), W(u + BW / 2, v + .2), W(u + BW / 2, v + BD - .2)];
        if (!pts.every(p => inP(a, p[0], p[1]) && free(p[0], p[1]))) continue;
        const m = pts[4];
        out.push({ x: m[0], z: m[1], ax: vx * nose, az: vz * nose, id: id * 31 + r * 1009 + c, r, c, nose });
      }
    });
    return out;
  }

  function build(ch, lots, T) {
    const { quad, box, cyl, onRd, inWater, inCh, solid, solidSeg, setY, hs, segNear, clip } = T;
    const hit = window.gcHitNoSolids || T.hit;   // buildings only: must give the same answer every time a tile is rebuilt
    ch.bays = []; ch.lots = [];
    if (!lots.length) return;
    const base = ELEV0 === null ? .02 : .09;
    const at = (x, z, off) => [x, gH(x, z) + base + off, z];
    let nbay = 0, ncar = 0;
    // flat quad that follows the ground: centre, side vector (sx,sz), length vector (lx,lz) are full half-extents
    const paint = (x, z, sx, sz, lx, lz, col, off) => { setY(0); quad(at(x - sx - lx, z - sz - lz, off), at(x + sx - lx, z + sz - lz, off), at(x + sx + lx, z + sz + lz, off), at(x - sx + lx, z - sz + lz, off), col) };
    const tri = (a, b, c, d) => {
      const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]), m = Math.max(ab, bc, ca);
      if (ELEV0 !== null && m > 9 && d < 6) {
        if (m === ab) { const h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; tri(a, h, c, d + 1); tri(h, b, c, d + 1) }
        else if (m === bc) { const h = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; tri(a, b, h, d + 1); tri(a, h, c, d + 1) }
        else { const h = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2]; tri(a, b, h, d + 1); tri(h, b, c, d + 1) }
        return;
      }
      setY(0); T.tri(at(a[0], a[1], 0), at(b[0], b[1], 0), at(c[0], c[1], 0), PAVE);
    };
    for (const lot of lots) {
      const a = lot.a.slice(); if (a.length > 1 && Math.hypot(a[0][0] - a[a.length - 1][0], a[0][1] - a[a.length - 1][1]) < .05) a.pop();
      if (a.length < 3) continue;
      const paid = lot.t.fee === 'yes', xs = a.map(p => p[0]), zs = a.map(p => p[1]);
      ch.lots.push({ a, id: lot.id, paid, name: lot.t.name || '', x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) });
      // surface (only the part inside this map tile; neighbours draw the rest)
      const pc = clip(a); if (pc.length >= 3) THREE.ShapeUtils.triangulateShape(pc.map(p => new THREE.Vector2(p[0], p[1])), []).forEach(t => tri(pc[t[0]], pc[t[1]], pc[t[2]], 0));
      // bays
      const bays = layout(a, lot.id, (x, z) => !onRd(x, z, .15) && !hit(x, z) && !inWater(x, z));
      const builds = ch.polys.filter(p => p.h !== undefined || p.door).map(p => [(p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2]);
      const nHc = bays.length >= 8 ? Math.max(1, Math.round(bays.length / 25)) : 0;
      const dist = b => builds.length ? Math.min(...builds.map(q => Math.hypot(q[0] - b.x, q[1] - b.z))) : hs(b.id + 3);
      bays.map(b => [dist(b), b]).sort((p, q) => p[0] - q[0]).slice(0, nHc).forEach(p => { p[1].hc = 1 });
      for (const b of bays) {
        if (!inCh(b.x, b.z) || nbay >= MAXBAY) continue;
        nbay++; ch.bays.push(b); b.lot = lot.id; b.paid = paid;
        const sx = -b.az, sz = b.ax, hw = BW / 2, hd = BD / 2;
        if (b.hc) paint(b.x, b.z, sx * (hw - .15), sz * (hw - .15), b.ax * (hd - .15), b.az * (hd - .15), BLUE, .012);
        for (const s of [-1, 1]) paint(b.x + sx * hw * s, b.z + sz * hw * s, sx * .055, sz * .055, b.ax * hd, b.az * hd, LINE, .022);
        paint(b.x + b.ax * hd, b.z + b.az * hd, sx * hw, sz * hw, b.ax * .055, b.az * .055, LINE, .023);
        if (b.hc) { paint(b.x - b.ax * .3, b.z - b.az * .3, sx * .4, sz * .4, b.ax * .09, b.az * .09, LINE, .026); paint(b.x + b.ax * .3 - sx * .3, b.z + b.az * .3 - sz * .3, sx * .09, sz * .09, b.ax * .6, b.az * .6, LINE, .027); paint(b.x + b.ax * .95 - sx * .3, b.z + b.az * .95 - sz * .3, sx * .2, sz * .2, b.ax * .2, b.az * .2, LINE, .028) }
        // wheel stop at the nose
        const rot = Math.atan2(-b.ax, b.az), nx = b.x + b.ax * (hd - .5), nz = b.z + b.az * (hd - .5);
        // island and lamp posts between back-to-back rows
        const ix = b.x + b.ax * (hd + ISLE / 2), iz = b.z + b.az * (hd + ISLE / 2);
        if (b.nose > 0 && inP(a, ix + b.ax * .5, iz + b.az * .5) && !onRd(ix, iz, .2)) { setY(gH(ix, iz) + base); box(ix, 0, iz, BW, .13, ISLE - .1, CURB, rot) }
        if (b.c % 7 === 3 && (b.nose > 0 || b.r === 0) && !onRd(ix, iz, .4) && !hit(ix, iz)) { setY(gH(ix, iz) + base); solid(ix, iz, .18); cyl(ix, iz, 0, 5.4, .11, .07, POLE, 5); box(ix, 5.35, iz, .7, .14, .35, POLE, rot); box(ix, 5.26, iz, .5, .09, .25, LAMP, rot) }
        // parked cars
        if (!b.hc && ncar < MAXCAR && hs(b.id + 11) < FULL) {
          ncar++; b.full = 1;
          const col = CARS[Math.floor(hs(b.id + 13) * CARS.length)], dir = hs(b.id + 17) < .8 ? 1 : -1, len = 3.9 + hs(b.id + 19) * .6;
          setY(gH(b.x, b.z) + base);
          box(b.x, .32, b.z, 1.8, .55, len, col, rot);
          const cx = b.x - b.ax * .25 * dir, cz = b.z - b.az * .25 * dir;
          box(cx, .87, cz, 1.66, .42, len * .5, GLASS, rot); box(cx, 1.29, cz, 1.7, .09, len * .44, col, rot);
          for (const s of [-1, 1]) for (const e of [-1, 1]) box(b.x + sx * .82 * s + b.ax * len * .31 * e, 0, b.z + sz * .82 * s + b.az * len * .31 * e, .26, .62, .66, DARK, rot);
          solidSeg([b.x - b.ax * (len / 2 - .9), b.z - b.az * (len / 2 - .9)], [b.x + b.ax * (len / 2 - .9), b.z + b.az * (len / 2 - .9)], .9);
        } else { setY(gH(nx, nz) + base); box(nx, 0, nz, 1.7, .1, .18, CURB, rot) }
      }
      // curbs round the edge, open where a road crosses it
      const pieces = []; let open = [];
      for (let i = 0; i < a.length; i++) {
        const p = a[i], q = a[(i + 1) % a.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .4) continue;
        const k = Math.max(1, Math.ceil(l / 3)), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l;
        for (let j = 0; j < k; j++) { const m = (j + .5) / k * l, x = p[0] + dx * m, z = p[1] + dz * m, e = { x, z, dx, dz, len: l / k }; (onRd(x, z, 1.2) ? open : pieces).push(e) }
      }
      let gates = [];
      for (const e of open) { const g = gates.find(g => Math.hypot(g.x - e.x, g.z - e.z) < 12); if (g) g.all.push(e); else gates.push({ x: e.x, z: e.z, dx: e.dx, dz: e.dz, all: [e] }) }
      for (const g of gates) { g.x = g.all.reduce((v, e) => v + e.x, 0) / g.all.length; g.z = g.all.reduce((v, e) => v + e.z, 0) / g.all.length }   // middle of the opening
      if (!gates.length) { // no mapped driveway: leave a gap on the side nearest a road
        let best = null, bd = 1e9; for (const e of pieces) { const n = segNear(e.x, e.z, 30)[0]; if (n && n.d < bd) { bd = n.d; best = e } }
        if (!best && pieces.length) best = pieces[0];
        if (best) gates = [best];
      }
      for (const e of pieces) {
        if (!inCh(e.x, e.z) || hit(e.x, e.z) || gates.some(g => Math.hypot(g.x - e.x, g.z - e.z) < 4.5)) continue;
        setY(gH(e.x, e.z) + base); box(e.x, 0, e.z, e.len, .16, .28, CURB, Math.atan2(e.dz, e.dx));
      }
      // entry and exit arrows, and a parking sign (gold band = paid lot)
      gates.slice(0, 2).forEach((g, i) => {
        if (!inCh(g.x, g.z)) return;
        let nx = -g.dz, nz = g.dx; if (!inP(a, g.x + nx * 1.5, g.z + nz * 1.5)) { nx = -nx; nz = -nz }
        const arrow = (off, dir) => {
          const x = g.x + nx * 3.2 + g.dx * off, z = g.z + nz * 3.2 + g.dz * off, fx = nx * dir, fz = nz * dir;
          if (!inP(a, x, z) || hit(x, z)) return;
          paint(x - fx * .5, z - fz * .5, g.dx * .13, g.dz * .13, fx * .9, fz * .9, LINE, .07);
          setY(0); T.tri(at(x + g.dx * .55 + fx * .3, z + g.dz * .55 + fz * .3, .07), at(x - g.dx * .55 + fx * .3, z - g.dz * .55 + fz * .3, .07), at(x + fx * 1.3, z + fz * 1.3, .07), LINE);
        };
        if (gates.length === 1) { arrow(-1.2, 1); arrow(1.2, -1) } else arrow(0, i ? -1 : 1);
        const px = g.x + g.dx * 4.2 + nx * .7, pz = g.z + g.dz * 4.2 + nz * .7;
        if (i === 0 && inP(a, px, pz) && !hit(px, pz) && !onRd(px, pz, .5)) {
          const r = Math.atan2(g.dz, g.dx); setY(gH(px, pz) + base); solid(px, pz, .15); cyl(px, pz, 0, 2.3, .05, .05, POLE, 4);
          box(px, 2.2, pz, .8, .8, .08, BLUE, r); box(px, 2.35, pz, .14, .5, .11, LINE, r); box(px + Math.cos(r) * .16, 2.62, pz + Math.sin(r) * .16, .24, .23, .11, LINE, r);
          if (paid) box(px, 1.98, pz, .8, .2, .09, GOLD, r);
        }
      });
    }
    setY(0);
  }

  // ---------- the player ----------
  const eachChunk = f => { try { chunks.forEach(f) } catch (e) {} };
  const near = (x, z, pad) => c => x > c.x0 - pad && x < c.x1 + pad && z > c.z0 - pad && z < c.z1 + pad;
  function lotAt(x, z) { let r = null; eachChunk(c => { if (!r && c.lots) r = c.lots.find(l => near(x, z, 0)(l) && inP(l.a, x, z)) || null }); return r }
  function bayNear(x, z, R) { let best = null, bd = R; eachChunk(c => { if (!c.bays || !near(x, z, 40)(c)) return; for (const b of c.bays) { const d = Math.hypot(b.x - x, b.z - z); if (d < bd) { bd = d; best = b } } }); return best }
  // is a vehicle at (x,z,heading) inside this bay, and straight?
  const inBay = (b, x, z) => Math.abs((x - b.x) * b.ax + (z - b.z) * b.az) < 1.2 && Math.abs((x - b.x) * -b.az + (z - b.z) * b.ax) < .8;
  const straight = (b, h) => Math.abs(Math.sin(h) * b.az - Math.cos(h) * b.ax) < .26;
  const roadVeh = v => !!v && (v.t === 'car' || v.t === 'moto' || v.t === 'bike' || v.t === 'scoot') && !v.crashed;
  const driving = () => (typeof drv !== 'undefined' && roadVeh(drv) && !window.HIN) ? drv : null;

  function parkIn(v, b) {
    const h = Math.atan2(b.ax, b.az);
    v.h = Math.cos(v.h - h) >= 0 ? h : h + Math.PI; v.sd = v.h; v.v = 0;
    v.g.position.set(b.x, gH(b.x, b.z), b.z); v.g.rotation.y = v.h; P.position.x = b.x; P.position.z = b.z;
  }
  function park() {
    const v = driving(); if (!v || paused || over) return false;
    if (Math.abs(v.v) > 4) { say('Slow down to park'); return false }
    const b = bayNear(v.g.position.x, v.g.position.z, 6);
    if (!b) { say('No parking bay close enough'); return false }
    if (b.full) { say('That bay is taken'); return false }
    parkIn(v, b); try { gcSfx('click') } catch (e) {}
    say(b.hc ? '♿ Blue bay: reserved. Leaving your vehicle here costs $' + FINE : '🅿 Lined up neatly. Press E to get out.');
    return true;
  }

  const paidAt = new Map();
  function setFunds(d) { missionReward = Math.max(0, missionReward + d); const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); if (window.cpDirty) window.cpDirty() }
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  // called when you step out of a road vehicle
  function left(v) {
    const x = v.g.position.x, z = v.g.position.z, lot = lotAt(x, z); if (!lot) return;
    if (v._pk && Math.hypot(v._pk[0] - x, v._pk[1] - z) < 6) return;   // hopping out again in the same spot does not count twice
    v._pk = [x, z];
    const b = bayNear(x, z, 3), msg = [];
    if (b && inBay(b, x, z)) {
      if (b.hc) { const c = Math.min(FINE, Math.floor(missionReward)); setFunds(-c); msg.push('♿ Ticket $' + c + ': that bay is for people who need it close') }
      else if (straight(b, v.h)) { ae('stat', 'neat_parks', 1); msg.push('🅿 Parked neatly') }
    }
    if (lot.paid && !(Date.now() - (paidAt.get(lot.id) || 0) < 18e5)) {
      if (missionReward >= FEE) { setFunds(-FEE); paidAt.set(lot.id, Date.now()); ae('stat', 'lot_fees', 1); msg.push('Parking fee $' + FEE) }
      else msg.push('The attendant waves you through: no charge today');
    }
    if (msg.length) setTimeout(() => say(msg.join(' · ')), 120);
  }

  const btn = document.createElement('button');
  btn.id = 'parkBtn'; btn.type = 'button';
  btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:150px;z-index:20;display:none;padding:10px 18px;border-radius:22px;border:2px solid #fff;background:#1f52b8;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer';
  btn.addEventListener('click', e => { e.stopPropagation(); park(); btn.blur() });
  document.body.appendChild(btn);
  document.addEventListener('keydown', e => {
    if (e.code !== 'KeyX' || e.repeat || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (driving() && btn.style.display !== 'none') park();
  });

  let last = null;
  function tick() {
    const cur = (typeof drv !== 'undefined') ? drv : null;
    if (last && !cur && roadVeh(last) && vs.includes(last)) left(last);
    last = cur;
    const v = driving(); let label = '';
    if (v && !paused && !over && Math.abs(v.v) < 4) {
      const x = v.g.position.x, z = v.g.position.z, b = bayNear(x, z, 6);
      if (b && !b.full && !(inBay(b, x, z) && straight(b, v.h))) label = b.hc ? '♿ Reserved bay (X)' : '🅿 Park here (X)';
    }
    if (btn.textContent !== label) btn.textContent = label;
    btn.style.display = label && !document.body.classList.contains('hv-all') ? '' : 'none';
  }
  setInterval(() => { try { tick() } catch (e) { window.__parkErr = String(e && e.stack || e) } }, 150);

  window.gcParking = { build, layout, park, paved: (x, z) => !!lotAt(x, z), bayNear };
})();
