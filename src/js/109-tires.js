// ================= v223 TIRES: buy and upgrade off-road or slick tires for your car, motorcycle, bicycle and scooter (Garage > Tires) =================
// One tire setup per vehicle type (same as the Garage), so it fits every model of that type. Jet skis and planes have no tires.
//   Stock tires:    how vehicles have always driven (nothing changes).
//   Off-road tires: tier 1-3. Off-road you keep more speed and grip. The price: a little less top speed on the road (-2% per tier).
//   Slick tires:    tier 1-3. On the road more top speed, pickup and braking (+3% per tier). The price: off-road they are much slower and slide a lot.
// v225 WEATHER: slicks lose grip on the road in rain (up to -20%) and snow (up to -30%); off-road tires hold it (+4% per tier in bad weather). FLATS: the 90-second breakdown roll in 38-flat-tire-overheating.js
// asks window.gcTireFlatMul(type): off-road tires make a flat tire less likely (-15% per tier), slicks more likely (+10% per tier). Stat tire_wet_m: metres driven on off-road tires in rain or snow.
// v226 WINTER TIRES (3rd set, tiers 1-3): road grip +6%/tier in snow and +3%/tier in rain, a little less top speed on dry road (-2%/tier), and a bit better off-road (+3% speed, +5% grip per tier). TIRE WEAR: every set (stock too) wears with distance
// (life per vehicle type; slicks wear 2x fast on the road, off-road tires 1.6x on the road, winter tires 2x on dry road). Past 60% worn you lose grip (up to -25%) and flats get likelier (up to x3). New set: Garage > Tires > REPLACE.
// SPIKE STRIPS: window.gcTireSpike(type) is called by 91-police-roadblocks-air.js: slick tires take extra damage and cost more to swap, off-road and winter tires hold up better. Stats: tire_renews, winter_m, spike_slick.
// v227 TIRE PRESSURE: each vehicle type has pressure p (1 = full). It leaks 1% per 800 m (2x off-road); under 70% you lose up to 20% grip, wear 50% faster and flats get up to 2.5x likelier. AIR UP in Garage > Tires ($1% of the base tire price). A spike strip drops it to 30%. Stat tire_air.
// v228 AIR PUMP: gas station panel shows an Air pump row ($1) for cars and motorcycles (gcTireAirRow / gcTireAirFill). Stat tire_pump.
// v229 DASH LIGHT: #tireLight pill under the fuel readout when air <50% or the fitted set is 80%+ worn. Stat tire_heed (fix a lit warning).
// Both sets can be owned at once and swapped for free in the Garage (you must be out of the vehicle). Tier 2 needs vehicle Lv 3, tier 3 needs Lv 6.
// Hooks: window.gcTireMods(type) is read by gcOffRoad (103-off-road.js); the Garage screen (16-garage in bundle-04.js) calls gcTiresHtml(tab) and gcTireAct(button, tab).
// Saved per account (or guest) as gc_tires_<id>. Stats: tire_buys, tire_swaps, tire_off_m (metres off-road on off-road tires), tire_slick_m (metres on the road on slicks).
(() => {
  const TY = ['car', 'moto', 'bike', 'scoot'], NM = { car: 'car', moto: 'motorcycle', bike: 'bicycle', scoot: 'scooter' };
  const BASE = { car: 500, moto: 350, bike: 120, scoot: 150 }, MULT = [1, 2.5, 5], NEEDLV = [1, 3, 6], MAXT = 100;
  // v235 NO END: tiers go on past 3. Price x1.7 per tier after 3, vehicle level needed +2 per tier, and each tier adds 10% less than the one before (dmT). Other players still see the tier-3 look.
  const dmT = n => n <= 3 ? n : 3 + .9 * (1 - Math.pow(.9, n - 3)) / .1, mulT = t => t <= 3 ? MULT[t - 1] : 5 * Math.pow(1.7, t - 3), needT = n => n < 3 ? NEEDLV[n] : 6 + 2 * (n - 2);
  const KS = ['off', 'slick', 'win'], KN = { off: 'Off-road', slick: 'Slick', win: 'Winter' }, KM = { off: 1, slick: 1, win: 1.1 };
  const LIFE = { car: 60000, moto: 45000, bike: 25000, scoot: 30000 };   // metres a set lasts before it is 100% worn (tier 2 +15%, tier 3 +30%)
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const acctId = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  let cur = '', D = {}, dirty = false;
  const blank = () => ({ p: 1, use: 'std', off: 0, slick: 0, win: 0, w: { std: 0, off: 0, slick: 0, win: 0 } });
  const clean = o => { const b = blank(); if (!o || typeof o !== 'object') return b; b.off = Math.max(0, Math.min(MAXT, Math.floor(+o.off) || 0)); b.slick = Math.max(0, Math.min(MAXT, Math.floor(+o.slick) || 0)); b.win = Math.max(0, Math.min(MAXT, Math.floor(+o.win) || 0)); b.p = o.p == null ? 1 : Math.max(0, Math.min(1, +o.p || 0)); b.use = (o.use === 'off' && b.off) ? 'off' : (o.use === 'slick' && b.slick) ? 'slick' : (o.use === 'win' && b.win) ? 'win' : 'std'; if (o.w && typeof o.w === 'object') ['std', 'off', 'slick', 'win'].forEach(k => b.w[k] = Math.max(0, Math.min(1, +o.w[k] || 0))); return b };
  const get = t => D[t] || (D[t] = blank());
  const load = () => { cur = 'gc_tires_' + acctId(); let d = null; try { d = JSON.parse(localStorage.getItem(cur)) } catch (e) {} D = {}; TY.forEach(t => D[t] = clean(d && d[t])); dirty = false; paintAll() };
  const save = () => { if (!cur) return; try { localStorage.setItem(cur, JSON.stringify(D)) } catch (e) {} dirty = false };
  const cost = (t, tier, k) => Math.round(BASE[t] * mulT(tier) * (KM[k] || 1) / 5) * 5;
  const renewCost = (t, k, d) => k === 'std' ? Math.max(10, Math.round(BASE[t] * .12 / 5) * 5) : Math.round(cost(t, d[k], k) * .4 / 5) * 5;   // a fresh set of the tier you own
  const wearOf = d => (d.w && d.w[d.use]) || 0;
  const low = d => Math.max(0, (.7 - (d.p == null ? 1 : d.p)) / .7);   // 0 until pressure drops under 70%, then 0 to 1 (v227)
  const airCost = t => Math.max(1, Math.round(BASE[t] * .01));
  const warnOn = d => (d.p != null && d.p < .5) || wearOf(d) >= .8;   // v229 dash light
  const worn = w => Math.max(0, (w - .6) / .4);   // 0 until 60% worn, then 0 to 1   // price of buying/upgrading TO this tier

  // ----- what the tires do. Read by gcOffRoad every few frames -----
  // wet (rain, storms) and snow, each 0 to 1, from the weather the game already runs (wxCur in 12-weather)
  const wx = () => { try { const w = (typeof wxCur !== 'undefined') ? wxCur : null; if (!w) return [0, 0]; return [Math.min(1, (w.rain || 0) * 1.2 + (w.storm || 0) * .5), Math.min(1, (w.snow || 0) * 1.2)] } catch (e) { return [0, 0] } };
  window.gcTireMods = t => {
    const d = D[t]; if (!d) return null; const [wet, snow] = wx(), bad = Math.min(1, wet + snow), wm = (1 - .25 * worn(wearOf(d))) * (1 - .2 * low(d));
    if (d.use === 'std') return wm < 1 ? { onSpd: 1, onGrip: wm, offSpd: 1, offGrip: wm } : null;
    if (d.use === 'off') { const n = dmT(d.off); return { onSpd: 1 - .02 * n, onGrip: (1 + .04 * n * bad) * wm, offSpd: 1 + .10 * n, offGrip: (1 + .15 * n) * wm } }
    if (d.use === 'win') { const n = dmT(d.win); return { onSpd: 1 - .02 * n * (1 - bad), onGrip: (1 + .06 * n * snow + .03 * n * wet) * wm, offSpd: 1 + .03 * n, offGrip: (1 + .05 * n) * wm } }
    const n = dmT(d.slick); return { onSpd: 1 + .03 * n, onGrip: Math.max(.45, 1 + .03 * n - .20 * wet - .30 * snow) * wm, offSpd: (1 - .10 * n), offGrip: (1 - .12 * n) * wm };
  };
  window.gcTireFlatMul = t => { const d = D[t]; if (!d) return 1; const wf = (1 + 2 * worn(wearOf(d))) * (1 + 1.5 * low(d)); return wf * (d.use === 'std' ? 1 : d.use === 'off' ? Math.max(.25, 1 - .15 * dmT(d.off)) : d.use === 'win' ? 1 : 1 + .10 * dmT(d.slick)) };
  const pc = x => (x >= 0 ? '+' : '') + Math.round(x * 100) + '%';
  const info = (k, n) => info0(k, dmT(n)), info0 = (k, n) => k === 'off'
    ? 'off-road ' + pc(.10 * n) + ' speed, ' + pc(.15 * n) + ' grip \u00b7 road ' + pc(-.02 * n) + ' top speed'
    : k === 'win' ? 'snow grip ' + pc(.06 * n) + ', rain grip ' + pc(.03 * n) + ' \u00b7 dry road ' + pc(-.02 * n) + ' top speed \u00b7 off-road ' + pc(.03 * n) + ' speed, ' + pc(.05 * n) + ' grip'
    : 'road ' + pc(.03 * n) + ' top speed, pickup and braking \u00b7 off-road ' + pc(-.10 * n) + ' speed, ' + pc(-.12 * n) + ' grip';

  // ----- Garage screen section -----
  window.gcTiresHtml = tab => {
    if (!TY.includes(tab)) return '';
    const d = get(tab), L = (window.GARAGE && GARAGE.lv) ? GARAGE.lv(tab) : 1, w = (window.GARAGE && GARAGE.funds) ? GARAGE.funds() : 0;
    const bar = w => { const p = Math.round(w * 100), c = w < .6 ? '#4caf50' : w < .85 ? '#e0a030' : '#d04040'; return '<div class="gbar"><div style="width:' + Math.max(2, p) + '%;height:100%;background:' + c + ';border-radius:6px"></div></div><div class="gsm">' + p + '% worn' + (w >= .6 ? ' \u00b7 grip is dropping, flats are likelier' : '') + '</div>' };
    const renew = k => { const c = renewCost(tab, k, d); return (d.w[k] || 0) > .05 ? '<div class="gup"><div class="gsm">New ' + (k === 'std' ? 'stock' : KN[k].toLowerCase()) + ' set (wear back to 0%)</div><button data-g="tire" data-k="' + k + '" data-m="renew"' + (w < c ? ' disabled' : '') + '>REPLACE \u00b7 $' + c.toLocaleString() + '</button></div>' : '' };
    const row = (k, title) => {
      const n = d[k]; let h = '<div class="gup"><div><b>' + title + '</b> <span class="gsm">' + (n ? 'tier ' + n + ' \u00b7 ' + info(k, n) : 'not owned \u00b7 tier 1: ' + info(k, 1)) + '</span></div>';
      if (!n) { const c = cost(tab, 1, k); h += '<button data-g="tire" data-k="' + k + '" data-m="buy"' + (w < c ? ' disabled' : '') + '>BUY \u00b7 $' + c.toLocaleString() + '</button>' }
      else h += '<button data-g="tire" data-k="' + k + '" data-m="fit"' + (d.use === k ? ' disabled' : '') + '>' + (d.use === k ? 'FITTED' : 'FIT') + '</button>';
      h += '</div>';
      if (n) h += bar(d.w[k] || 0) + renew(k);
      if (n && n < MAXT) { const c = cost(tab, n + 1, k), need = needT(n), lock = L < need; h += '<div class="gup"><div class="gsm">Upgrade to tier ' + (n + 1) + ': ' + info(k, n + 1) + '</div><button data-g="tire" data-k="' + k + '" data-m="up"' + (lock || w < c ? ' disabled' : '') + '>' + (lock ? 'Needs Lv ' + need : 'UPGRADE \u00b7 $' + c.toLocaleString()) + '</button></div>' }
      return h;
    };
    const air = (d.p != null && d.p < .98) ? '<div class="gup"><div class="gsm">Tire pressure ' + Math.round(d.p * 100) + '%' + (d.p < .7 ? ' \u00b7 low: less grip, faster wear, more flats' : '') + '</div><button data-g="tire" data-k="air" data-m="air"' + (w < airCost(tab) ? ' disabled' : '') + '>AIR UP \u00b7 $' + airCost(tab) + '</button></div>' : '<div class="gsm">Tire pressure 100%. Tires slowly lose air as you drive (faster off-road).</div>';
    const cn = d.use === 'std' ? 'Stock' : KN[d.use] + ' tier ' + d[d.use];
    return '<div class="gbox"><b>Tires</b><div class="gsm">Fitted on your ' + NM[tab] + ': <b>' + cn + '</b>. Off-road tires grip dirt and grass but cost a little road speed. Slicks are fastest on the road but slide badly off it and tear on spike strips. Winter tires grip snow and rain best. <b>Wear:</b> every set wears as you drive (slicks fastest on the road); past 60% worn you lose grip and get more flats. <b>Flats:</b> off-road tires get fewer flat tires, slicks and worn tires more. Swap any time you own more than one set.</div>'
      + '<div class="gup"><div><b>Stock tires</b> <span class="gsm">how it always drove</span></div><button data-g="tire" data-k="std" data-m="fit"' + (d.use === 'std' ? ' disabled' : '') + '>' + (d.use === 'std' ? 'FITTED' : 'FIT') + '</button></div>'
      + air + bar(d.w.std || 0) + renew('std')
      + row('off', 'Off-road tires') + row('slick', 'Slick tires') + row('win', 'Winter tires') + '</div>';
  };
  window.gcTireAct = (b, tab) => {
    if (!TY.includes(tab)) return; const d = get(tab), k = b.dataset.k, m = b.dataset.m, G = window.GARAGE; if (!G) return;
    const nm = k === 'std' ? 'Stock tires' : KN[k] + ' tires';
    if (m === 'air') { if (d.p >= .98) return; const lit = warnOn(d); if (!G.spend(airCost(tab))) return; if (lit && !warnOn(Object.assign({}, d, { p: 1 }))) ae('stat', 'tire_heed', 1); d.p = 1; d.pw = 0; ae('stat', 'tire_air', 1); say('\ud83d\udca8 Tires filled to full pressure on your ' + NM[tab] + '.') }
    else if (m === 'fit') { if (k !== 'std' && !d[k]) return; d.use = k; ae('stat', 'tire_swaps', 1); say('\ud83d\udd27 ' + nm + ' fitted on your ' + NM[tab] + '.') }
    else if (m === 'renew') {
      if (k !== 'std' && !d[k]) return; if ((d.w[k] || 0) <= .05) return; const lit = warnOn(d) && d.use === k; if (!G.spend(renewCost(tab, k, d))) return; if (lit) ae('stat', 'tire_heed', 1);
      d.w[k] = 0; d.warn = 0; ae('stat', 'tire_renews', 1); say('\ud83d\udd27 Fresh ' + nm.toLowerCase() + ' on your ' + NM[tab] + '. Wear is back to 0%.');
    }
    else if (m === 'buy' || m === 'up') {
      if (!KS.includes(k)) return; const n = d[k]; if (m === 'buy' && n) return; if (m === 'up' && (!n || n >= MAXT)) return;
      const to = n + 1; if (G.lv(tab) < NEEDLV[to - 1]) { say('Raise this vehicle\u2019s level first'); return }
      if (!G.spend(cost(tab, to, k))) return; d[k] = to; d.use = k; d.w[k] = 0; ae('stat', 'tire_buys', 1); ae('max', 'tire_tier', to);
      say('\ud83d\udd27 ' + KN[k] + ' tires tier ' + to + ' fitted on your ' + NM[tab] + '.');
    } else return;
    dirty = true; save(); paintAll(); try { G.rerender() } catch (e) {}
  };

  // ----- look: wheels change a little (slicks wide and jet black, off-road a bit taller and dusty brown) -----
  // tire tag: 0 stock, 1-3 off-road tier, 4-6 slick tier, 7-9 winter tier (v226). Sent to other players with the vehicle so they see the same wheels (v224)
  const tagOf = t => { const d = D[t]; return (!d || d.use === 'std') ? 0 : d.use === 'off' ? Math.min(3, d.off) : d.use === 'win' ? 6 + Math.min(3, d.win) : 3 + Math.min(3, d.slick) };
  window.gcTireTag = tagOf;
  function wheels(v, tag) {
    if (!v || !v.wh) return; const use = tag >= 7 ? 'win' : tag >= 4 ? 'slick' : tag >= 1 ? 'off' : 'std';
    v.wh.forEach(p => { const m = p.children && p.children[0]; if (!m || !m.material || !m.geometry) return;
      if (m.userData.gcT == null) m.userData.gcT = m.material.color.getHex();
      m.scale.set(use === 'off' ? 1.1 : use === 'win' ? 1.05 : 1, use === 'slick' ? 1.5 : 1, use === 'off' ? 1.1 : use === 'win' ? 1.05 : 1);
      m.material.color.setHex(use === 'off' ? 0x2b2218 : use === 'slick' ? 0x050505 : use === 'win' ? 0x1c2a3a : m.userData.gcT) });
  }
  window.gcTireLook = (v, tag) => { if (v && TY.includes(v.t)) wheels(v, tag | 0) };
  function paint(v) {
    if (!v || !v.wh || !TY.includes(v.t)) return; const tag = tagOf(v.t);
    if (v._tk === tag) return; v._tk = tag; wheels(v, tag);
  }
  function paintAll() { try { (typeof vs !== 'undefined' ? vs : []).forEach(v => { v._tk = null; paint(v) }) } catch (e) {} }
  setInterval(() => { try { if ('gc_tires_' + acctId() !== cur) { if (dirty) save(); load(); return } (typeof vs !== 'undefined' ? vs : []).forEach(paint) } catch (e) {} }, 1500);

  // ----- wear, stats for achievements -----
  let lx = null, lz = null, wxT = 0, snT = 0, svT = 0;
  const wearRate = (d, off, wet, snow) => {   // how fast the fitted set wears per metre (1 = stock on a road)
    if (d.use === 'slick') return off ? 3 : 2; if (d.use === 'off') return off ? .8 : 1.6;
    if (d.use === 'win') return (wet + snow > .3) ? 1 : 2; return off ? 1.2 : 1;
  };
  setInterval(() => {
    try {
      const v = (typeof drv !== 'undefined') ? drv : null; if (!v || !TY.includes(v.t)) { lx = null; return }
      const x = v.g.position.x, z = v.g.position.z, d = D[v.t]; if (lx != null && d) {
        const m = Math.hypot(x - lx, z - lz); if (m > 0 && m < 60 && Math.abs(v.v) > 2) {
          const [wt, sn] = wx(), off = !!v._off;
          // wear: tier 2 lasts 15% longer, tier 3 30% longer
          { const k = d.use, tier = k === 'std' ? 0 : d[k], before = d.w[k] || 0; d.w[k] = Math.min(1, before + m * wearRate(d, off, wt, sn) * (1 + .5 * low(d)) / (LIFE[v.t] * (1 + .15 * dmT(Math.max(0, tier - 1))))); dirty = true;
            const was = before >= .9 ? 2 : before >= .7 ? 1 : 0, now = d.w[k] >= .9 ? 2 : d.w[k] >= .7 ? 1 : 0;
            if (now > was) say(now === 2 ? '\ud83d\udee0\ufe0f Your tires are almost bald. Grip is low and flats are likely. Replace them in the Garage > Tires.' : '\ud83d\udee0\ufe0f Your tires are getting worn. Replace them in the Garage > Tires soon.');
            if (Date.now() - svT > 20000) { svT = Date.now(); save() } }
          { const was = d.p == null ? 1 : d.p; d.p = Math.max(0, was - m * (off ? 2 : 1) / 80000); const b = d.p < .25 ? 2 : d.p < .5 ? 1 : 0, a = was < .25 ? 2 : was < .5 ? 1 : 0; if (b > a) say(b === 2 ? '\ud83d\udca8 Your tires are nearly flat. Air up in the Garage > Tires before you drive on.' : '\ud83d\udca8 Tire pressure is getting low. Air up in the Garage > Tires.') }
          if (d.use !== 'std') {
            if (d.use === 'off' && v._off) v._tm = (v._tm || 0) + m; else if (d.use === 'slick' && !v._off && Math.abs(v.v) > 15) v._ts = (v._ts || 0) + m;
            if (d.use === 'off' && wt + sn > .3) { v._tw = (v._tw || 0) + m; if (v._tw >= 100) { ae('stat', 'tire_wet_m', Math.floor(v._tw)); v._tw = 0 } }
            if (d.use === 'win' && sn > .3 && !off) { v._tn = (v._tn || 0) + m; if (v._tn >= 100) { ae('stat', 'winter_m', Math.floor(v._tn)); v._tn = 0 } }
            if (d.use === 'slick' && !v._off && Math.abs(v.v) > 8 && wt + sn > .3 && Date.now() - wxT > 90000) { wxT = Date.now(); say(sn > wt ? '\u2744\ufe0f Slick tires slide on snow. Slow down, or fit winter or off-road tires in the Garage.' : '\ud83c\udf27\ufe0f Slick tires slide on wet roads. Slow down, or fit off-road or winter tires in the Garage.') }
            if ((v._tm || 0) >= 100) { ae('stat', 'tire_off_m', Math.floor(v._tm)); v._tm = 0 } if ((v._ts || 0) >= 100) { ae('stat', 'tire_slick_m', Math.floor(v._ts)); v._ts = 0 }
          } else if (sn > .4 && !off && !d.win && Date.now() - snT > 240000) { snT = Date.now(); say('\u2744\ufe0f Snowy road. Winter tires from the Garage grip snow best.') } } }
      lx = x; lz = z;
    } catch (e) {}
  }, 500);

  // ----- spike strips (91-police-roadblocks-air.js): slicks tear and cost more to swap; off-road and winter tires hold up better -----
  let spikeExtra = 0;
  window.gcTireSpike = t => {
    try {
      const d = D[t]; spikeExtra = 0; if (!d) return; const k = d.use; d.p = Math.min(d.p == null ? 1 : d.p, .3);
      if (k === 'slick') { const n = dmT(d.slick); spikeExtra = 25 * n; try { window.gcDamage && gcDamage.add(t, 3 * n) } catch (e) {} d.w.slick = Math.min(1, (d.w.slick || 0) + .15 + .05 * n); ae('stat', 'spike_slick', 1); say('\ud83d\udca5 Slick tires tear badly on spikes: extra damage and a pricier swap.') }
      else if (k === 'off') { const n = dmT(d.off); spikeExtra = -10 * n }
      else if (k === 'win') spikeExtra = -5 * d.win;
      dirty = true;
    } catch (e) {}
  };
  window.gcTireSpikeExtra = () => spikeExtra;

  // ----- v228 AIR PUMP at gas stations: $1 flat, cheaper than the Garage. Called from the gas station panel (28-gas-pumps in bundle-06.js) -----
  const PUMP = 1, funds = () => (typeof missionReward !== 'undefined') ? Math.floor(missionReward) : 0;
  window.gcTireAirRow = t => {
    if (!TY.includes(t)) return ''; const d = get(t), p = Math.round((d.p == null ? 1 : d.p) * 100), full = p >= 98;
    return '<div class="srow"><span class="si">\ud83d\udca8</span><span class="sn">Air pump <small>tire pressure ' + p + '%' + (full ? ' &middot; full' : p < 70 ? ' &middot; low, fill up' : '') + '</small></span><button data-air="' + t + '"' + (full || funds() < PUMP ? ' style="opacity:.5"' : '') + '>' + (full ? 'FULL' : '$' + PUMP) + '</button></div>';
  };
  window.gcTireAirFill = t => {
    if (!TY.includes(t)) return false; const d = get(t); if ((d.p == null ? 1 : d.p) >= .98) { say('Tires are already full.'); return false }
    const lit = warnOn(d); if (!window.GARAGE || !GARAGE.spend(PUMP)) { say('Not enough money for air.'); return false } if (lit && !warnOn(Object.assign({}, d, { p: 1 }))) ae('stat', 'tire_heed', 1);
    d.p = 1; dirty = true; save(); ae('stat', 'tire_air', 1); ae('stat', 'tire_pump', 1); try { gcSfx('click') } catch (e) {} say('\ud83d\udca8 Filled your ' + NM[t] + ' tires at the pump.'); return true;
  };
  // ----- v229 DASH LIGHT: a small pill under the fuel readout while you drive a car, motorcycle, bicycle or scooter with low air (<50%) or tires 80%+ worn -----
  const lt = document.createElement('div'); lt.id = 'tireLight';
  lt.style.cssText = 'display:none;position:fixed;z-index:20;left:10px;top:70px;background:#000a;border-radius:12px;padding:4px 9px;font:700 12px system-ui;pointer-events:none';
  document.body.appendChild(lt);
  setInterval(() => {
    try {
      const v = (typeof drv !== 'undefined') ? drv : null, d = v && TY.includes(v.t) ? D[v.t] : null;
      if (!d || window.HIN || !warnOn(d)) { lt.style.display = 'none'; return }
      const lowAir = d.p < .5, w = Math.round(wearOf(d) * 100), crit = d.p < .25 || wearOf(d) >= .9;
      lt.style.color = crit ? '#ff6b5e' : '#ffd27a'; lt.innerHTML = '\ud83d\udee0\ufe0f Tires: ' + (lowAir ? 'air ' + Math.round(d.p * 100) + '%' : '') + (lowAir && wearOf(d) >= .8 ? ' \u00b7 ' : '') + (wearOf(d) >= .8 ? w + '% worn' : '');
      const f = document.getElementById('fuelHud'), r = f && f.style.display !== 'none' ? f.getBoundingClientRect() : null;
      if (r && r.width) { lt.style.left = Math.round(r.left) + 'px'; lt.style.top = Math.round(r.bottom + 4) + 'px' } else { lt.style.left = '10px'; lt.style.top = '70px' }
      lt.style.display = 'block';
    } catch (e) {}
  }, 700);
  window.addEventListener('pagehide', () => { if (dirty) save() });
  load();
})();
