// ================= v223 TIRES: buy and upgrade off-road or slick tires for your car, motorcycle, bicycle and scooter (Garage > Tires) =================
// One tire setup per vehicle type (same as the Garage), so it fits every model of that type. Jet skis and planes have no tires.
//   Stock tires:    how vehicles have always driven (nothing changes).
//   Off-road tires: tier 1-3. Off-road you keep more speed and grip. The price: a little less top speed on the road (-2% per tier).
//   Slick tires:    tier 1-3. On the road more top speed, pickup and braking (+3% per tier). The price: off-road they are much slower and slide a lot.
// v225 WEATHER: slicks lose grip on the road in rain (up to -20%) and snow (up to -30%); off-road tires hold it (+4% per tier in bad weather). FLATS: the 90-second breakdown roll in 38-flat-tire-overheating.js
// asks window.gcTireFlatMul(type): off-road tires make a flat tire less likely (-15% per tier), slicks more likely (+10% per tier). Stat tire_wet_m: metres driven on off-road tires in rain or snow.
// Both sets can be owned at once and swapped for free in the Garage (you must be out of the vehicle). Tier 2 needs vehicle Lv 3, tier 3 needs Lv 6.
// Hooks: window.gcTireMods(type) is read by gcOffRoad (103-off-road.js); the Garage screen (16-garage in bundle-04.js) calls gcTiresHtml(tab) and gcTireAct(button, tab).
// Saved per account (or guest) as gc_tires_<id>. Stats: tire_buys, tire_swaps, tire_off_m (metres off-road on off-road tires), tire_slick_m (metres on the road on slicks).
(() => {
  const TY = ['car', 'moto', 'bike', 'scoot'], NM = { car: 'car', moto: 'motorcycle', bike: 'bicycle', scoot: 'scooter' };
  const BASE = { car: 500, moto: 350, bike: 120, scoot: 150 }, MULT = [1, 2.5, 5], NEEDLV = [1, 3, 6], MAXT = 3;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const acctId = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  let cur = '', D = {}, dirty = false;
  const blank = () => ({ use: 'std', off: 0, slick: 0 });
  const clean = o => { const b = blank(); if (!o || typeof o !== 'object') return b; b.off = Math.max(0, Math.min(MAXT, Math.floor(+o.off) || 0)); b.slick = Math.max(0, Math.min(MAXT, Math.floor(+o.slick) || 0)); b.use = (o.use === 'off' && b.off) ? 'off' : (o.use === 'slick' && b.slick) ? 'slick' : 'std'; return b };
  const get = t => D[t] || (D[t] = blank());
  const load = () => { cur = 'gc_tires_' + acctId(); let d = null; try { d = JSON.parse(localStorage.getItem(cur)) } catch (e) {} D = {}; TY.forEach(t => D[t] = clean(d && d[t])); dirty = false; paintAll() };
  const save = () => { if (!cur) return; try { localStorage.setItem(cur, JSON.stringify(D)) } catch (e) {} dirty = false };
  const cost = (t, tier) => Math.round(BASE[t] * MULT[tier - 1] / 5) * 5;   // price of buying/upgrading TO this tier

  // ----- what the tires do. Read by gcOffRoad every few frames -----
  // wet (rain, storms) and snow, each 0 to 1, from the weather the game already runs (wxCur in 12-weather)
  const wx = () => { try { const w = (typeof wxCur !== 'undefined') ? wxCur : null; if (!w) return [0, 0]; return [Math.min(1, (w.rain || 0) * 1.2 + (w.storm || 0) * .5), Math.min(1, (w.snow || 0) * 1.2)] } catch (e) { return [0, 0] } };
  window.gcTireMods = t => {
    const d = D[t]; if (!d || d.use === 'std') return null; const [wet, snow] = wx(), bad = Math.min(1, wet + snow);
    if (d.use === 'off') { const n = d.off; return { onSpd: 1 - .02 * n, onGrip: 1 + .04 * n * bad, offSpd: 1 + .10 * n, offGrip: 1 + .15 * n } }
    const n = d.slick; return { onSpd: 1 + .03 * n, onGrip: Math.max(.45, 1 + .03 * n - .20 * wet - .30 * snow), offSpd: 1 - .10 * n, offGrip: 1 - .12 * n };
  };
  window.gcTireFlatMul = t => { const d = D[t]; return (!d || d.use === 'std') ? 1 : d.use === 'off' ? 1 - .15 * d.off : 1 + .10 * d.slick };
  const pc = x => (x >= 0 ? '+' : '') + Math.round(x * 100) + '%';
  const info = (k, n) => k === 'off'
    ? 'off-road ' + pc(.10 * n) + ' speed, ' + pc(.15 * n) + ' grip \u00b7 road ' + pc(-.02 * n) + ' top speed'
    : 'road ' + pc(.03 * n) + ' top speed, pickup and braking \u00b7 off-road ' + pc(-.10 * n) + ' speed, ' + pc(-.12 * n) + ' grip';

  // ----- Garage screen section -----
  window.gcTiresHtml = tab => {
    if (!TY.includes(tab)) return '';
    const d = get(tab), L = (window.GARAGE && GARAGE.lv) ? GARAGE.lv(tab) : 1, w = (window.GARAGE && GARAGE.funds) ? GARAGE.funds() : 0;
    const row = (k, title) => {
      const n = d[k]; let h = '<div class="gup"><div><b>' + title + '</b> <span class="gsm">' + (n ? 'tier ' + n + '/' + MAXT + ' \u00b7 ' + info(k, n) : 'not owned \u00b7 tier 1: ' + info(k, 1)) + '</span></div>';
      if (!n) { const c = cost(tab, 1); h += '<button data-g="tire" data-k="' + k + '" data-m="buy"' + (w < c ? ' disabled' : '') + '>BUY \u00b7 $' + c.toLocaleString() + '</button>' }
      else h += '<button data-g="tire" data-k="' + k + '" data-m="fit"' + (d.use === k ? ' disabled' : '') + '>' + (d.use === k ? 'FITTED' : 'FIT') + '</button>';
      h += '</div>';
      if (n && n < MAXT) { const c = cost(tab, n + 1), need = NEEDLV[n], lock = L < need; h += '<div class="gup"><div class="gsm">Upgrade to tier ' + (n + 1) + ': ' + info(k, n + 1) + '</div><button data-g="tire" data-k="' + k + '" data-m="up"' + (lock || w < c ? ' disabled' : '') + '>' + (lock ? 'Needs Lv ' + need : 'UPGRADE \u00b7 $' + c.toLocaleString()) + '</button></div>' }
      return h;
    };
    return '<div class="gbox"><b>Tires</b><div class="gsm">Fitted on your ' + NM[tab] + ': <b>' + (d.use === 'off' ? 'Off-road tier ' + d.off : d.use === 'slick' ? 'Slick tier ' + d.slick : 'Stock') + '</b>. Off-road tires grip dirt and grass but cost a little road speed. Slicks are fastest on the road but slide badly off it. <b>Weather:</b> slicks lose grip on wet and snowy roads, off-road tires hold it. <b>Flats:</b> off-road tires get fewer flat tires, slicks more. Swap any time you own both.</div>'
      + '<div class="gup"><div><b>Stock tires</b> <span class="gsm">how it always drove</span></div><button data-g="tire" data-k="std" data-m="fit"' + (d.use === 'std' ? ' disabled' : '') + '>' + (d.use === 'std' ? 'FITTED' : 'FIT') + '</button></div>'
      + row('off', 'Off-road tires') + row('slick', 'Slick tires') + '</div>';
  };
  window.gcTireAct = (b, tab) => {
    if (!TY.includes(tab)) return; const d = get(tab), k = b.dataset.k, m = b.dataset.m, G = window.GARAGE; if (!G) return;
    if (m === 'fit') { if (k !== 'std' && !d[k]) return; d.use = k; ae('stat', 'tire_swaps', 1); say('\ud83d\udd27 ' + (k === 'off' ? 'Off-road tires' : k === 'slick' ? 'Slick tires' : 'Stock tires') + ' fitted on your ' + NM[tab] + '.') }
    else if (m === 'buy' || m === 'up') {
      if (k !== 'off' && k !== 'slick') return; const n = d[k]; if (m === 'buy' && n) return; if (m === 'up' && (!n || n >= MAXT)) return;
      const to = n + 1; if (G.lv(tab) < NEEDLV[to - 1]) { say('Raise this vehicle\u2019s level first'); return }
      if (!G.spend(cost(tab, to))) return; d[k] = to; d.use = k; ae('stat', 'tire_buys', 1); ae('max', 'tire_tier', to);;
      say('\ud83d\udd27 ' + (k === 'off' ? 'Off-road' : 'Slick') + ' tires tier ' + to + ' fitted on your ' + NM[tab] + '.');
    } else return;
    dirty = true; save(); paintAll(); try { G.rerender() } catch (e) {}
  };

  // ----- look: wheels change a little (slicks wide and jet black, off-road a bit taller and dusty brown) -----
  // tire tag: 0 stock, 1-3 off-road tier, 4-6 slick tier. Sent to other players with the vehicle so they see the same wheels (v224)
  const tagOf = t => { const d = D[t]; return (!d || d.use === 'std') ? 0 : d.use === 'off' ? d.off : 3 + d.slick };
  window.gcTireTag = tagOf;
  function wheels(v, tag) {
    if (!v || !v.wh) return; const use = tag >= 4 ? 'slick' : tag >= 1 ? 'off' : 'std';
    v.wh.forEach(p => { const m = p.children && p.children[0]; if (!m || !m.material || !m.geometry) return;
      if (m.userData.gcT == null) m.userData.gcT = m.material.color.getHex();
      m.scale.set(use === 'off' ? 1.1 : 1, use === 'slick' ? 1.5 : 1, use === 'off' ? 1.1 : 1);
      m.material.color.setHex(use === 'off' ? 0x2b2218 : use === 'slick' ? 0x050505 : m.userData.gcT) });
  }
  window.gcTireLook = (v, tag) => { if (v && TY.includes(v.t)) wheels(v, tag | 0) };
  function paint(v) {
    if (!v || !v.wh || !TY.includes(v.t)) return; const tag = tagOf(v.t);
    if (v._tk === tag) return; v._tk = tag; wheels(v, tag);
  }
  function paintAll() { try { (typeof vs !== 'undefined' ? vs : []).forEach(v => { v._tk = null; paint(v) }) } catch (e) {} }
  setInterval(() => { try { if ('gc_tires_' + acctId() !== cur) { if (dirty) save(); load(); return } (typeof vs !== 'undefined' ? vs : []).forEach(paint) } catch (e) {} }, 1500);

  // ----- stats for achievements -----
  let lx = null, lz = null, wxT = 0;
  setInterval(() => {
    try {
      const v = (typeof drv !== 'undefined') ? drv : null; if (!v || !TY.includes(v.t)) { lx = null; return }
      const x = v.g.position.x, z = v.g.position.z, d = D[v.t]; if (lx != null && d && d.use !== 'std') {
        const m = Math.hypot(x - lx, z - lz); if (m > 0 && m < 60 && Math.abs(v.v) > 2) {
          if (d.use === 'off' && v._off) v._tm = (v._tm || 0) + m; else if (d.use === 'slick' && !v._off && Math.abs(v.v) > 15) v._ts = (v._ts || 0) + m;
          const [wt, sn] = wx(); if (d.use === 'off' && wt + sn > .3) { v._tw = (v._tw || 0) + m; if (v._tw >= 100) { ae('stat', 'tire_wet_m', Math.floor(v._tw)); v._tw = 0 } }
          if (d.use === 'slick' && !v._off && Math.abs(v.v) > 8 && wt + sn > .3 && Date.now() - wxT > 90000) { wxT = Date.now(); say(sn > wt ? '\u2744\ufe0f Slick tires slide on snow. Slow down, or fit off-road tires in the Garage.' : '\ud83c\udf27\ufe0f Slick tires slide on wet roads. Slow down, or fit off-road tires in the Garage.') }
          if ((v._tm || 0) >= 100) { ae('stat', 'tire_off_m', Math.floor(v._tm)); v._tm = 0 } if ((v._ts || 0) >= 100) { ae('stat', 'tire_slick_m', Math.floor(v._ts)); v._ts = 0 } } }
      lx = x; lz = z;
    } catch (e) {}
  }, 500);
  window.addEventListener('pagehide', () => { if (dirty) save() });
  load();
})();
