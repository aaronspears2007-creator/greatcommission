// ================= v326 AIRSTRIP CHASE: run the believers to the waiting plane =================
// window.gcJbChase(ok): a long strip far off the map. Start at the south end, the plane waits at the north end. A van chases you from behind
// (slower than you walking; crouching halves YOUR speed). Two searchlight beams sweep across the strip: stand in a beam and the SPOTTED meter fills.
// Crouch behind a crate and the beam passes over you. Spotted full, or the van reaching you, costs one believer (never the last one) and sets you back.
// Reach the plane and the step is done. window.gcJbLost = believers lost; 131-more-goals.js takes them off the group.
(() => {
  if (typeof THREE === 'undefined' || !window.gcShared) return;
  const AX = -30500, AZ = -52500, HW = 12, HD = 46, PZ = -38, SZ = 41;
  const sy = t => { try { say(t) } catch (e) {} }, ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const mats = {}, mt = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  let pilot = null, prop = null, room = null, FU = [], CR = [], BM = [], kin = [], van = null, st = null, done = null, back = null, cool = 0;
  const B = (g, w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt(c)); m.position.set(AX + x, y, AZ + z); g.add(m); return m };
  const blk = (x, z, r) => {
    if (x < AX - HW + .3 + r || x > AX + HW - .3 - r || z < AZ - HD + .3 + r || z > AZ + HD - .3 - r) return true;
    for (const f of FU) if (Math.abs(x - f.x) < f.w / 2 + r && Math.abs(z - f.z) < f.d / 2 + r) return true;
    return false;
  };
  const camc = () => { cam.position.x = Math.max(AX - HW + .3, Math.min(AX + HW - .3, cam.position.x)); cam.position.z = Math.max(AZ - HD + .3, Math.min(AZ + HD - .3, cam.position.z)); cam.position.y = Math.max(.4, Math.min(12, cam.position.y)) };
  function cone(color, len, wid) {
    const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute([0, .06, 0, -wid, .06, len, wid, .06, len], 3));
    return new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false }));
  }
  function build() {
    FU = []; CR = []; BM = []; kin = [];
    const g = new THREE.Group();
    B(g, 2 * HW, .2, 2 * HD, 0, -.1, 0, 0x4b4f52); B(g, 5, .04, 2 * HD - 6, 0, .03, 0, 0x2a2d30);
    for (let z = -40; z <= 40; z += 8) B(g, .5, .05, 3, 0, .06, z, 0xe8e1b0);   // runway markings
    for (const sx of [-HW + .2, HW - .2]) { B(g, .4, 2.2, 2 * HD, sx, 1.1, 0, 0x6a6f73); FU.push({ x: AX + sx, z: AZ, w: .4, d: 2 * HD }) }   // fence
    // crates and barrels to crouch behind (hide spots)
    for (const [x, z] of [[-6, 30], [6, 22], [-7, 12], [5, 3], [-5, -7], [7, -16], [-6, -25], [4, -31]]) { B(g, 2.2, 1.3, 1.6, x, .65, z, 0x7a5a32); CR.push({ x: AX + x, z: AZ + z }); FU.push({ x: AX + x, z: AZ + z, w: 2.2, d: 1.6 }) }
    // the plane (a small high-wing) with its door
    B(g, 2, 2, 9, 0, 1.6, PZ - 3, 0xe9e9e4); B(g, 12, .25, 2.2, 0, 2.6, PZ - 2, 0xd8d8d2); B(g, 3.6, .2, 1.4, 0, 2.3, PZ - 7.2, 0xd8d8d2); B(g, 2.2, 2, 1, 0, .9, PZ + 2.3, 0xc0c4c8);
    FU.push({ x: AX, z: AZ + PZ - 3, w: 2.4, d: 9 });
    // two searchlight sweeps, one wide one narrow, moving along the strip
    for (const [col, w] of [[0xfff4b0, 2.4], [0xbfd8ff, 1.8]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(2 * HW - 1, .05, 2 * w), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .3, depthWrite: false })); m.position.set(AX, .12, AZ); g.add(m); BM.push({ m, w, ph: BM.length * 2.4 }) }
    const a = gcAmb(); g.add(a); for (const z of [30, 5, -20]) { const l = new THREE.PointLight(0xaab4c4, .35, 26); l.position.set(AX, 4, AZ + z); g.add(l) }
    // the van behind you
    van = new THREE.Group(); const vb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 4.6), mt(0x1a1d22)); vb.position.y = 1.1; van.add(vb); const hl = cone(0xffe9a0, 9, 2.6); hl.rotation.y = Math.PI; van.add(hl);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, .22, .5), new THREE.MeshBasicMaterial({ color: 0xe5483d })); bar.position.set(0, 2.2, 0); van.add(bar);
    van.position.set(AX, 0, AZ + SZ + 22); g.add(van);
    // v330 the pilot waits by the plane with the engine running; the propeller spins
    pilot = gcShared.figure(1, .72); pilot.position.set(AX + 1.9, 0, AZ + PZ + 3); pilot.rotation.y = Math.PI; g.add(pilot);
    prop = B(g, 2.6, .18, .08, 0, 1.0, PZ + 2.9, 0x20242a);
    room = g; sc.add(g);
  }
  function destroy() { if (room) { sc.remove(room); room = null } kin.forEach(k => sc.remove(k)); kin = [] }
  function leave(won) {
    if (!room) return; const lost = st.lost; destroy(); window.HIN = null; P.position.set(back.x, 0, back.z); yaw = back.yaw; hud.style.display = 'none';
    window.gcJbLost = lost; pilot = prop = null; try { gcSfx('door') } catch (e) {}
    const cb = done; done = null; if (won) { ae('stat', 'chase_wins', 1); if (!lost) ae('stat', 'chase_clean', 1); if (cb) cb() }
  }
  const hud = document.createElement('div');
  hud.style.cssText = 'display:none;position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);z-index:7;background:rgba(20,28,40,.9);color:#fff;border:2px solid #fff;border-radius:10px;padding:6px 12px;font:800 13px sans-serif;text-align:center;pointer-events:none;min-width:210px';
  document.body.appendChild(hud);
  function lose(why) {
    if (st.n <= 1) { st.sp = 0; van.position.z = Math.min(AZ + HD - 2, P.position.z + 20); P.position.z = Math.min(AZ + SZ, P.position.z + 6); return sy('😮‍💨 ' + why + ' The last believer clings to your arm. You get away, but barely.') }
    st.n--; st.lost++; const f = kin.pop(); if (f) sc.remove(f); st.sp = 0; van.position.z = Math.min(AZ + HD - 2, P.position.z + 22); P.position.z = Math.min(AZ + SZ, P.position.z + 5);
    ae('stat', 'chase_lost', 1); try { gcSfx('buzz') } catch (e) {}
    sy('😢 ' + why + ' One of them breaks away and hides in the dark. ' + st.n + ' still with you.');
  }
  setInterval(() => {
    if (!room) return; const dt = .06, p = P.position, t = performance.now() / 1000;
    // beams sweep north and south
    const lo = AZ - 34, hi = AZ + 38; let lit = false;
    for (const b of BM) { const u = (Math.sin(t * .55 + b.ph) + 1) / 2, z = lo + u * (hi - lo); b.m.position.z = z; if (Math.abs(p.z - z) < b.w) lit = true }
    const crouch = window.gcCrouching && gcCrouching(), hidden = crouch && CR.some(c => Math.hypot(p.x - c.x, p.z - c.z) < 2.3);
    if (lit && !hidden) st.sp = Math.min(100, st.sp + 55 * dt); else st.sp = Math.max(0, st.sp - 28 * dt);
    if (st.sp >= 100) lose('The searchlight found you.');
    // the pilot waits a set time; after that he starts to taxi and one believer cannot reach the door in time
    if (prop) prop.rotation.z = t * 40;
    const left = Math.max(0, Math.round(st.wait - (t - st.t0)));
    if (!st.late && left <= 0) { st.late = 1; try { gcSfx('buzz') } catch (e) {} sy('🛩️ The pilot shouts over the engine: "I cannot wait!" The plane starts to roll. Run!') }
    // the van speeds up slowly, and is slower than a walk at first
    const vs = (2.6 + Math.min(1.6, (t - st.t0) / 40)) * dt; van.position.z -= vs; van.position.x += (p.x - van.position.x) * .03;
    const gap = van.position.z - p.z;
    if (gap < 3.2) lose('The van caught up.');
    // believers follow in a line
    kin.forEach((f, i) => { const tx = p.x + Math.sin(yaw) * (1.3 + i * 1.1), tz = p.z + Math.cos(yaw) * (1.3 + i * 1.1); const dx = tx - f.position.x, dz = tz - f.position.z, d = Math.hypot(dx, dz); if (d > 1.1) { const s = Math.min(d, .12); f.position.x += dx / d * s; f.position.z += dz / d * s; f.rotation.y = Math.atan2(dx, dz) } });
    const toPlane = Math.max(0, Math.round(p.z - (AZ + PZ + 5.5)));
    hud.style.display = 'block';
    hud.innerHTML = (st.late ? '🛩️ rolling!' : '👨‍✈️ pilot waits ' + left + 's') + ' · 🛫 plane ' + toPlane + ' m · 🚐 van ' + Math.max(0, Math.round(gap)) + ' m · 🙏 ' + st.n + '/' + st.n0 + '<br><span style="color:' + (st.sp > 60 ? '#ff7a6b' : '#ffe08a') + '">' + (hidden ? '🫥 hidden behind the crate' : lit ? '🔦 IN THE LIGHT' : 'in the dark') + ' · spotted ' + Math.round(st.sp) + '%</span>';
    if (p.z < AZ + PZ + 5.8 && Date.now() > cool) {
      if (st.late && st.n > 1) { st.n--; st.lost++; const f = kin.pop(); if (f) sc.remove(f); ae('stat', 'chase_lost', 1); sy('😢 The plane was already rolling. One believer could not catch it. ' + st.n + ' aboard.') }
      else if (!st.late) { ae('stat', 'chase_early', 1); sy('👨‍✈️ The pilot waves everyone in. "Right on time. Strap in."') }
      leave(true);
    }   // the plane body blocks you at about PZ+4.5, so this triggers on arrival
  }, 60);
  window.gcJbChase = ok => {
    if (room || window.HIN || document.getElementById('etModal')) return;
    back = { x: P.position.x, z: P.position.z, yaw: yaw }; done = ok; build();
    const n = Math.max(1, Math.min(3, window.gcJbHave || 3)); st = { n, n0: n, lost: 0, sp: 0, t0: performance.now() / 1000, wait: 80, late: 0 };
    for (let i = 0; i < n; i++) { const f = gcShared.figure(i + 2, .72); f.position.set(AX + (i - 1) * 1.2, 0, AZ + SZ + 3 + i); sc.add(f); kin.push(f) }
    cool = Date.now() + 1500; window.HIN = { blk, cam: camc }; P.position.set(AX, 0, AZ + SZ); yaw = Math.PI; pitch = 0; try { gcSfx('door') } catch (e) {}
    sy('🛫 The airstrip. The plane waits at the far end with its pilot, but he will not wait forever. A van is coming up behind you, and two searchlights sweep the strip. Run north. Crouch behind a crate and the light passes over you, but crouching is slow.');
  };
})();
