// ================= v211 OFF-ROAD (v212: model differences, less grip, water rules): vehicles go slower and slide off the road =================
// driveStep (bundle-03.js) multiplies the top speed by window.gcOffRoad(v), scales pickup, braking and steering by window.gcTraction(v) and travels along window.gcSlide(v, dt)
// (the direction you are actually sliding, which lags the way the nose points when grip is low). The road check (window.gcRoadDist, in 15-npcs-police.js) says how far the
// vehicle is from the edge of the nearest mapped road; more than 3 m away counts as off-road (bridges and unloaded map data do not). Speed and grip ease in and out.
// [top speed factor, grip] off-road by model (v.model, default std). Pickup and the small dirt-style bikes are best; sports cars and cruisers are worst.
// The Garage "Handling" upgrade adds grip. v223: Tires (109-tires.js) scale the off-road speed/grip and the on-road speed/grip through window.gcTireMods(type). Jet skis and planes are not affected. Only jet skis can go on water: other vehicles are blocked at the shore (see driveStep),
// and police cars that end up in the water are put back on the road. Stat: offroad_m (metres driven off-road).
(() => {
  const T = {
    'car.std': [.4, .55], 'car.mini': [.42, .55], 'car.pickup': [.65, .8], 'car.sports': [.28, .35],
    'moto.std': [.5, .6], 'moto.mini': [.6, .7], 'moto.sport': [.4, .45], 'moto.cruiser': [.38, .5],
    'bike.std': [.6, .75], 'scoot.std': [.5, .5], 'scoot.pro': [.55, .55]
  };
  const D = { car: [.4, .55], moto: [.5, .6], bike: [.6, .75], scoot: [.5, .5] };
  let msgT = 0;
  window.gcOffRoad = v => {
    if (!v || !D[v.t]) return 1;
    const now = performance.now();
    if (!v._ot || now - v._ot > 200) {
      v._ot = now;
      const x = v.g.position.x, z = v.g.position.z; let d = null;
      try { d = window.gcRoadDist ? gcRoadDist(x, z) : null } catch (e) {}
      let br = false; try { br = !!(window.onBridge && onBridge(x, z)) } catch (e) {}
      v._off = d != null && d > 3 && !br && !(window.gcParking && gcParking.paved(x, z));   // v244: parking lots are pavement
      if (v._off && now - msgT > 25000 && Math.abs(v.v) > 4) { msgT = now; try { say('🌾 Off-road: slow and slippery. A pickup or a small dirt-style bike handles it best. Off-road tires (Garage > Tires) help any vehicle.') } catch (e) {} }
      if (v._off && Math.abs(v.v) > 2) { v._om = (v._om || 0) + Math.abs(v.v) * .2; if (v._om >= 100) { try { achEvent('stat', 'offroad_m', Math.floor(v._om)) } catch (e) {} v._om = 0 } }
    }
    const m = T[v.t + '.' + (v.model || 'std')] || D[v.t]; let grip = m[1], spd = m[0];
    try { if (window.GARAGE && VS[v.t]) { const hb = GARAGE.eff(v.t).turn / VS[v.t].turn - 1; grip = Math.min(.95, grip + hb * 1.2) } } catch (e) {}
    // v223 tires: off-road tires keep more speed and grip off the road (a little less top speed on it); slicks are the reverse (Garage > Tires, 109-tires.js)
    let tm = null; try { tm = window.gcTireMods ? gcTireMods(v.t) : null } catch (e) {}
    if (tm) { spd = Math.min(1, spd * tm.offSpd); grip = Math.min(.95, grip * tm.offGrip) }
    const tgt = v._off ? spd : (tm ? tm.onSpd : 1), gt = v._off ? grip : (tm ? tm.onGrip : 1), cur = v._of == null ? 1 : v._of, cg = v._gr == null ? 1 : v._gr;
    v._of = cur + (tgt - cur) * .12; v._gr = cg + (gt - cg) * .12;
    return v._of;
  };
  window.gcTraction = v => (v && v._gr != null) ? v._gr : 1;
  window.gcSlide = (v, dt) => {
    const g = v._gr == null ? 1 : v._gr;
    if (g > .97 || v.v < 3) { v.sd = v.h; return v.h }
    if (v.sd == null) v.sd = v.h;
    v.sd += Math.atan2(Math.sin(v.h - v.sd), Math.cos(v.h - v.sd)) * Math.min(1, dt * (1 + 7 * g));
    return v.sd;
  };
  // police cars chasing in a straight line must never drive into the water
  setInterval(() => {
    try {
      const N = window.gcNPC; if (!N || !N.cars) return;
      for (const c of N.cars) if (c.cop && c.m && inWater(c.m.position.x, c.m.position.z) && !(window.onBridge && onBridge(c.m.position.x, c.m.position.z))) N.toRoad(c);
    } catch (e) {}
  }, 1000);
})();
