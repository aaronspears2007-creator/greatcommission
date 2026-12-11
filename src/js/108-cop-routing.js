// ================= v218 COP ROUTING: chasing police cars steer around buildings, water and solid objects instead of driving straight at you =================
// chaseStep (bundle-04) used to point the patrol car straight at you and only slow down and turn when it hit a wall. It now asks window.gcCopSteer(n, angleToTarget, dist)
// for the heading to use. Three feelers look ahead (8, 16, 28 m, never past the target); if the straight line is blocked, the car tries angles to the left and right
// (0.5, 1.0, 1.5 rad) and takes the nearest clear one. It remembers which side it chose for a moment so it goes around a building instead of flipping left and right.
// Close to the target (under 9 m) it goes straight. Cars that get stuck still use the old slow-and-turn rule as a backup.
// Stat: cop_detours (times you watch a chasing cop swing around an obstacle: counted once per patrol car, the first time it has to swing around something while within 80 m of you).
(() => {
  const FEEL = [8, 16, 28], OFFS = [.5, 1, 1.5];
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const bad = (x, z) => { try { return blocked(x, z, 1.8) || inWater(x, z) } catch (e) { return false } };
  window.gcCopSteer = (n, ta, dist) => {
    if (dist < 9) { n.stO = 0; return ta }
    const now = performance.now();
    if (!(n.stT > now)) {
      n.stT = now + 110 + Math.random() * 70;
      const px = n.m.position.x, pz = n.m.position.z;
      const clear = a => { for (const d of FEEL) { if (d > dist - 3) break; if (bad(px + Math.sin(a) * d, pz + Math.cos(a) * d)) return false } return true };
      let pick = null;
      if (clear(ta)) { pick = 0; n.stS = 0 }
      else {
        const s = n.stS || (Math.random() < .5 ? 1 : -1);
        for (const o of OFFS) { if (clear(ta + o * s)) { pick = o * s; n.stS = s; break } if (clear(ta - o * s)) { pick = -o * s; n.stS = -s; break } }
        if (pick === null) pick = (n.stO || 1.5 * s);   // boxed in: keep turning the same way
        if (!n.stCount && (typeof P !== 'undefined' ? Math.hypot(P.position.x - px, P.position.z - pz) : 0) < 80) { n.stCount = 1; ae('stat', 'cop_detours', 1) }
      }
      n.stO = pick;
    }
    return ta + (n.stO || 0);
  };
})();
