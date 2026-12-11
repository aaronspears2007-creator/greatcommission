// ================= v196 POLICE CHASE PLUS: faster chases, PIT maneuver (can flip you), heat that builds, fines that climb =================
// Part 1 of the police chase update (part 2 = 91-police-roadblocks-air.js: spike strips, roadblocks, helicopters; 92 = debit card bail).
// - Chasing patrol cars keep up with fast vehicles (rubber band by heat level, see CAP) instead of topping out near 30 m/s.
// - Heat: a chase that goes on adds a star every HEAT_S seconds (max 4) plus an "evading" fine. Only in Police: ON.
// - PIT: a chaser that sits behind you for a moment swings to your rear quarter and spins you. At speed it can roll the car (window.gcRollCar in 81-drifting.js).
// - Fines climb: every ticket is +1 and every arrest +2 on a record score; fines are x(1 + 0.3 * score). The score drops by 1 every 3 real days without a new offence.
//   Saved as gc_record_<account|guest> (cloud-synced). window.gcFineMul(), window.gcRecord(kind), window.gcRecordInfo().
// Stats: pit_hits, pit_flips, heat_stars, record_max (max score), record_cleared (a positive one: your record fades to zero).
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const DAY = 864e5, DECAY = 3 * DAY, HEAT_S = 90;   // v209: a star every 90 s (was 40)
  const SPORTCOP = 1.4;                  // v201: police sports cars chase this much faster than other patrol cars
  const CAP = [0, 30, 38, 46, 54, 62];   // chaser top speed (m/s) at heat 0..5
  // ---------- record and fines ----------
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest', RK = () => 'gc_record_' + uid();
  let rec = null, recKey = '';
  const recSave = () => { try { localStorage.setItem(RK(), JSON.stringify(rec)); window.cpDirty && window.cpDirty() } catch (e) {} };
  function recLoad() {
    const k = RK(); if (rec && recKey === k) return; recKey = k; rec = null;
    try { rec = JSON.parse(localStorage.getItem(k) || 'null') } catch (e) {}
    if (!rec || typeof rec.s !== 'number') rec = { s: 0, last: Date.now(), t: 0, a: 0 };
  }
  function decay() {
    recLoad(); const n = Date.now(), k = Math.floor((n - rec.last) / DECAY);
    if (k > 0) { const was = rec.s; rec.s = Math.max(0, rec.s - k); rec.last = rec.s > 0 ? rec.last + k * DECAY : n; recSave(); if (was > 0 && rec.s === 0) { ae('stat', 'record_cleared', 1); sy('🕊️ Your police record is clean again. Fines are back to normal. Keep it that way!') } }
  }
  window.gcFineMul = () => { decay(); return 1 + Math.min(60, rec.s) * 0.3 };
  window.gcRecord = kind => {
    decay(); rec.s += kind === 'arrest' ? 2 : 1; rec.last = Date.now(); if (kind === 'arrest') rec.a++; else rec.t++; recSave();
    ae('max', 'record_max', rec.s);
    if (rec.s >= 2) sy('📈 Repeat offender: your fines are now ×' + (1 + Math.min(60, rec.s) * 0.3).toFixed(1) + '. Every offence makes the next one cost more.');
  };
  window.gcRecordInfo = () => { decay(); return { score: rec.s, mul: window.gcFineMul(), tickets: rec.t, arrests: rec.a } };
  if (window.gcTicketLater) { const tl = window.gcTicketLater; window.gcTicketLater = function (a, w) { try { window.gcRecord('ticket') } catch (e) {} return tl.apply(this, arguments) } }

  // ---------- chase tuning ----------
  let chaseT = 0, heat = 0, pit = null, pitCD = 5, spin = null;
  const NPC = () => window.gcNPC;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function heatTick(dt, POL) {
    if (POL.wanted > 0 && POL.mode === 2 && !POL.hold) {
      chaseT += dt;
      if (chaseT >= HEAT_S) {
        chaseT = 0;
        if (POL.wanted < 4) {
          POL.wanted++; heat++; ae('max', 'heat_stars', POL.wanted);
          const add = Math.round(150 * window.gcFineMul()); POL.fine += add;
          sy('📻 Dispatch: "Suspect still running. Send backup, faster units." Evading police: +$' + add + ' on your charges.');
        }
      }
    } else { chaseT = 0; if (!POL.wanted) heat = 0 }
  }
  function boost(dt, POL, q, cars) {
    if (POL.wanted < 1 || !q) return;
    const cap = CAP[Math.min(5, POL.wanted)], ps = q.v ? q.spd : 0;
    for (const c of cars) {
      if (!c.cop || !c.chase || c.pull || c.srch || c.downT > 0 || (c.hold && c.hold > Date.now())) continue;
      const dx = q.x - c.m.position.x, dz = q.z - c.m.position.z, d = Math.hypot(dx, dz);
      if (d < 9) continue;
      let want = d < 22 ? Math.max(ps * 1.02, 14) : Math.max(ps * 1.0 + (d - 22) * 0.06, 22);
      if (c.sportCop) want *= SPORTCOP;   // v201: police sports cars are far faster than other patrol cars
      want = Math.min(c.sportCop ? cap * SPORTCOP : cap, want);
      if (c.sp < want) c.sp = want;
    }
  }

  // ---------- PIT maneuver ----------
  function endPit() { if (pit && pit.c) pit.c.hold = 0; pit = null }
  function pickPitCop(q, cars, dt) {
    const v = q.v, fx = Math.sin(v.h), fz = Math.cos(v.h);
    let best = null, bd = 1e9;
    for (const c of cars) {
      if (!c.cop || !c.chase || c.pull || c.srch || c.downT > 0 || !c.m.parent) continue;
      const dx = c.m.position.x - q.x, dz = c.m.position.z - q.z, al = dx * fx + dz * fz, la = dx * fz - dz * fx;
      if (al > -3 || al < -24 || Math.abs(la) > 12) { c.behindT = 0; continue }
      c.behindT = (c.behindT || 0) + dt;
      if (c.behindT > 2.5 && -al < bd) { bd = -al; best = c }
    }
    return best;
  }
  function startPit(c, q) {
    const v = q.v, fx = Math.sin(v.h), fz = Math.cos(v.h), la = (c.m.position.x - q.x) * fz - (c.m.position.z - q.z) * fx;
    pit = { c, v, side: la >= 0 ? 1 : -1, t: 0 };
    sy('🚓 A patrol car is swinging in behind you. Brace yourself!');
  }
  function doPit(q) {
    const v = pit.v, c = pit.c, ps = q.spd, L = Math.min(5, NPC().POL.wanted);
    c.pitT = performance.now() + 2500;
    const flip = v.t === 'car' && !!window.gcRollCar && Math.random() < Math.min(0.5, 0.04 + Math.max(0, ps - 18) / 90 + 0.03 * L);
    try { gcSfx('crash') } catch (e) {}
    ae('stat', 'pit_hits', 1);
    try { window.gcDamage && gcDamage.add(v.t, 8 + Math.random() * 10 + (flip ? 12 : 0)) } catch (e) {}
    try { window.gcHurt && gcHurt(flip ? 2 : 1, 'The police forced you off the road') } catch (e) {}
    if (flip) {
      v.v *= 0.75; ae('stat', 'pit_flips', 1);
      setTimeout(() => { try { if (drv === v) window.gcRollCar(v) } catch (e) {} }, 350);
      sy('💥 PIT maneuver! The police clipped your rear and your car rolled over. Everyone is OK, but this is what running costs you.');
    } else {
      spin = { v, left: 0.9, rate: pit.side * (1.6 + Math.random() * 1.2) };
      v.v *= 0.8;
      sy(v.t === 'moto' ? '💥 PIT maneuver! The patrol car knocked you sideways.' : '💥 PIT maneuver! The police spun your car around.');
    }
    c.sp = Math.max(0, ps * 0.4); c.hold = Date.now() + 900;
    pitCD = Math.max(14, 24 - 1.8 * L); pit = null;
  }
  function pitTick(dt, POL, q, cars) {
    if (spin) {
      const v = spin.v; spin.left -= dt;
      if (drv !== v || spin.left <= 0) spin = null; else { v.h += spin.rate * dt; v.v *= Math.exp(-1.2 * dt) }
    }
    pitCD -= dt;
    const okV = q && q.v && (q.v.t === 'car' || q.v.t === 'moto');
    if (POL.mode !== 2 || !okV || window.HIN || POL.hold) { if (pit) endPit(); return }
    if (!pit) {
      if (pitCD > 0 || q.spd < 10 || POL.wanted < 1) return;
      const c = pickPitCop(q, cars, dt); if (c) startPit(c, q);
      return;
    }
    const c = pit.c; pit.t += dt;
    if (!c.m.parent || q.spd < 7 || pit.t > 4.5 || q.v !== pit.v) { pitCD = 5; endPit(); return }
    c.hold = Date.now() + 250;
    const v = pit.v, fx = Math.sin(v.h), fz = Math.cos(v.h), rx = fz, rz = -fx;
    const tx = q.x - fx * 2.9 + rx * pit.side * 2.5, tz = q.z - fz * 2.9 + rz * pit.side * 2.5;
    const cx = c.m.position.x, cz = c.m.position.z, dx = tx - cx, dz = tz - cz, d = Math.hypot(dx, dz);
    if (d < 1.3) { doPit(q); return }
    const sp = Math.max(q.spd + 9, 18), st = Math.min(d, sp * dt), nx = cx + dx / d * st, nz = cz + dz / d * st;
    if (typeof blocked === 'function' && (blocked(nx, nz, 1.8) || (typeof inWater === 'function' && inWater(nx, nz)))) { pitCD = 6; endPit(); return }
    c.m.position.x = nx; c.m.position.z = nz;
    const want = d > 9 ? Math.atan2(dx, dz) : v.h;
    c.h += wrap(want - c.h) * Math.min(1, dt * 6); c.m.rotation.y = c.h; c.sp = q.spd;
  }

  // ---------- loop (registered after the NPC loop, so it runs after it every frame) ----------
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      if ((typeof over !== 'undefined' && over) || (typeof paused !== 'undefined' && paused)) return;
      const N = NPC(); if (!N || !N.POL.mode) { chaseT = 0; return }
      const POL = N.POL, q = N.me();
      heatTick(dt, POL);
      boost(dt, POL, q, N.cars);
      pitTick(dt, POL, q, N.cars);
    } catch (e) {}
  }
  requestAnimationFrame(loop);
  window.gcChaseInfo = () => ({ heat, chaseT, pit: !!pit, mul: window.gcFineMul() });
})();
