// ================= v198 SURRENDER, OFFICERS ON FOOT, HELICOPTER HINT =================
// Police: ON only. Uses window.gcNPC (bundle-04), window.gcNpcKit and window.gcPoliceAir (91).
// - GIVE UP button (or G) during a chase, on foot or stopped: 25% off the charges, your vehicle is NOT impounded. Level 3+ still means jail, but a shorter sentence. Stat: surrenders.
// - OFFICERS ON FOOT (v220): officers only appear once you have left your vehicle. A chasing cruiser within 30 m lets an officer out (max 2). Faster than walking, slower than running.
//   While you are on foot (Police: ON) the cruisers no longer arrest you by parking next to you: an officer has to reach you on foot and hold you for about a second.
// - HELICOPTER HINT: an arrow (relative to where you look), the distance and whether it can see you.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const SPEED = 5.8, OUT = 30, GONE = 70, REACH = 1.6, HOLD = 1.1;
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const wall = (x, z) => { try { return blocked(x, z, .5) || inWater(x, z) } catch (e) { return false } };
  const btn = document.createElement('button'); btn.id = 'surrenderBtn'; btn.type = 'button';
  btn.style.cssText = 'display:none;background:#1f5d8c;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
  const hint = document.createElement('div'); hint.id = 'heliHint';
  hint.style.cssText = 'display:none;background:rgba(0,0,0,.65);color:#fff;border-radius:9px;padding:7px 10px;font-weight:800;font-size:13px;pointer-events:none';
  { const st = document.getElementById('actStack'); if (st) { st.appendChild(btn); st.appendChild(hint) } }

  function surrender() {
    const N = window.gcNPC; if (!N) return false;
    const POL = N.POL; if (POL.mode !== 2 || POL.wanted < 1 || POL.hold || paused) return false;
    const q = N.me(); if (!q) return false;
    if (q.v && q.spd >= 3) { sy('Slow down and stop first, then give yourself up.'); return false }
    const lvl = POL.wanted, mul = window.gcFineMul ? window.gcFineMul() : 1;
    const owed = Math.round((POL.fine + 100 * lvl * mul) * .75), paid = N.pay(owed), card = window.gcCardPart || 0;
    const reason = ({ hitped: 'Hit and run', hitcar: 'Reckless driving' })[window.gcLastCrime] || 'Fleeing police';
    try { window.gcRecord && window.gcRecord('ticket') } catch (e) {}
    ae('stat', 'surrenders', 1); POL.cleanM = 0;
    N.clearWanted(false); clearOfficers();
    const money = 'You paid $' + paid + (card ? ' ($' + card + ' by debit card)' : '') + ', with 25% off for giving up.';
    if (lvl >= 3 && window.gcJailGo) { try { if (drv) exitVeh() } catch (e) {} if (window.gcJailGo(lvl - 1, paid, reason, { gaveUp: true })) { sy('🤝 You gave yourself up, so your sentence is shorter. ' + money); return true } }
    sy('🤝 You gave yourself up. ' + money + ' Your vehicle stays with you.');
    return true;
  }
  btn.onclick = () => surrender();
  addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) surrender() });

  const officers = [];
  let geo = null, cd = 0, catchT = 0;
  function model() {
    const k = window.gcNpcKit, NV = [.1, .14, .3], SK = [.84, .64, .49];
    geo = geo || window.gcBody.staticGeo({ skin: SK, shirt: NV, pants: NV, hair: [.15, .1, .07], cap: NV }, .72);   // v245: the same body as everybody else, in uniform
    return new THREE.Mesh(geo, k.mat);
  }
  function drop(o) { sc.remove(o.m); const i = officers.indexOf(o); if (i >= 0) officers.splice(i, 1) }
  function clearOfficers() { for (const o of officers.slice()) drop(o); catchT = 0 }
  function footTick(dt, N, q) {
    const POL = N.POL;
    if (POL.mode !== 2 || POL.wanted < 1) { if (officers.length) clearOfficers(); return }
    if (!q || POL.hold) { catchT = 0; return }   // hidden inside, or already being arrested
    cd -= dt;
    if (cd <= 0 && officers.length < 2 && !q.v) {
      const car = N.cars.find(c => c.cop && c.chase && !c.srch && !officers.some(o => o.car === c) && Math.hypot(c.m.position.x - q.x, c.m.position.z - q.z) < OUT);
      if (car) {
        const cx = car.m.position.x, cz = car.m.position.z; let spot = null;
        for (const [ox, oz] of [[Math.cos(car.h), -Math.sin(car.h)], [-Math.cos(car.h), Math.sin(car.h)], [-Math.sin(car.h), -Math.cos(car.h)], [Math.sin(car.h), Math.cos(car.h)]]) { const x = cx + ox * 1.8, z = cz + oz * 1.8; if (!wall(x, z)) { spot = [x, z]; break } }
        if (spot) { const m = model(); m.position.set(spot[0], gy(spot[0], spot[1]), spot[1]); sc.add(m); officers.push({ m, car, t: 0 }); cd = 3; sy('👮 "Stop! Police!" An officer is coming on foot.') }
      }
    }
    let close = false;
    for (const o of officers.slice()) {
      const p = o.m.position, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      o.t += dt;
      if (d > GONE || o.t > 45) { drop(o); continue }
      if (d <= REACH + (q.v ? 1.2 : 0)) { if (!q.v || q.spd < 3) close = true; continue }
      const a = Math.atan2(dx, dz), step = Math.min(d, SPEED * dt);
      for (const turn of [0, .7, -.7, 1.4, -1.4]) {   // slide around walls
        const nx = p.x + Math.sin(a + turn) * step, nz = p.z + Math.cos(a + turn) * step;
        if (!wall(nx, nz)) { p.x = nx; p.z = nz; o.m.rotation.y = a + turn; break }
      }
      p.y = gy(p.x, p.z) + Math.abs(Math.sin(o.t * 11)) * .09;
    }
    catchT = close ? catchT + dt : Math.max(0, catchT - dt);
    if (catchT > HOLD) { catchT = 0; clearOfficers(); N.arrest() }
  }

  const ARW = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'], dir = new THREE.Vector3();
  function hintTick(q) {
    const h = window.gcPoliceAir && window.gcPoliceAir.heliPos();
    if (!h || window.HIN) { hint.style.display = 'none'; return }
    const dx = h.x - P.position.x, dz = h.z - P.position.z, d = Math.hypot(dx, dz);
    cam.getWorldDirection(dir);
    const rel = Math.atan2(dir.x * dz - dir.z * dx, dir.x * dx + dir.z * dz);   // + = to the right
    const dist = window.gcDist ? gcDist(d, 5) : Math.round(d) + ' m';
    hint.textContent = '🚁 ' + ARW[(Math.round(rel / (Math.PI / 4)) + 8) % 8] + ' ' + dist + (q && d < h.see ? ' · it sees you' : d > h.lose ? ' · almost shaken' : ' · lost sight of you');
    hint.style.display = 'block';
  }

  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    try {
      const N = window.gcNPC; if (!N) return;
      if ((typeof over !== 'undefined' && over) || (typeof paused !== 'undefined' && paused)) { btn.style.display = 'none'; return }
      const q = N.me(), on = N.POL.mode === 2 && N.POL.wanted > 0 && !N.POL.hold;
      btn.style.display = on && q ? 'block' : 'none';
      if (on) btn.textContent = q && q.v && q.spd >= 3 ? '🤝 GIVE UP (stop first)' : '🤝 GIVE UP · G';
      footTick(dt, N, q);
      hintTick(q);
    } catch (e) {}
  }
  requestAnimationFrame(loop);
  window.gcSurrender = { surrender, officers: () => officers.length };
})();
