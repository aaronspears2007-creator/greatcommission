// ================= v257 LOYALTY CENTERS AND SUPPLY CACHES: Story mode only (needs 115 and 116) =================
// - THE 30-DAY DEADLINE: when Story mode starts, the Accord gives everyone 30 days to take the Mark (Rev 13:16-17). Days count on the game
//   calendar, and every 20 minutes of Story play also counts as a day, so it moves even on the real-date calendar. The HUD shows ⏳ days left.
//   After the deadline you are "unmarked": informants call at heat 40 (not 65) and checkpoints go up at heat 20 (not 30). It never ends the game.
// - LOYALTY CENTER: a grey Accord kiosk with a line of people and two enforcers, one near you per area (1° grid). Being within 60 m raises heat
//   (cameras). On foot next to the line you can "Warn the line": very risky (heat +15) but people can turn away from the Mark and join your network.
// - SUPPLY CACHE (network 5+): a crate under a green tarp near a road. Open it for food, water and 40% fuel in a vehicle within 15 m.
//   Each cache refills after 15 minutes. Believers stockpile because they cannot buy.
// Saved in gc_story_<id>: dl0 (start day), dlm (story minutes), lc (area: warned time), ca {id: last use}.
// Stats: line_warnings, line_turned, caches_opened, unmarked_days (max).
(() => {
  const G = () => window.gcStory, kit = () => window.gcNpcKit;
  if (!G() || typeof THREE === 'undefined') return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const CFG = { days: 30, minPerDay: 20, camR: 60, camHeat: 2.2 /* per minute */, warnHeat: 15, warnCd: 300000, cacheNet: 5, cacheCd: 900000, fuel: 40 };
  const RC = 16;
  const S = () => { const s = G().get(); s.ca = s.ca || {}; s.lc = s.lc || {}; return s };
  const story = () => G().story(), jailed = () => window.gcJailed && gcJailed();
  const onFoot = () => typeof drv === 'undefined' || !drv;
  function calDay() { try { const d = gcDateInfo(); return Math.floor(Date.UTC(d.y, d.m - 1, d.d) / 864e5) } catch (e) { return Math.floor(Date.now() / 864e5) } }

  // ---------- deadline
  function daysUsed() { const s = S(); if (s.dl0 == null) return 0; return Math.max(0, calDay() - s.dl0) + Math.floor((s.dlm || 0) / CFG.minPerDay) }
  const left = () => CFG.days - daysUsed();
  window.gcMarkLate = () => story() && S().dl0 != null && left() <= 0;
  window.gcMarkDays = () => { if (!story() || S().dl0 == null) return ''; const l = left(); return l > 0 ? '⏳ ' + l + 'd' : '⛔ Unmarked' };

  // ---------- roads
  function roadsNear(x, z, R) {
    const out = [], seen = new Set(), ci = Math.floor(x / RC), cj = Math.floor(z / RC), n = Math.ceil(R / RC) + 1;
    if (typeof chunks === 'undefined') return out;
    for (const c of chunks.values()) {
      if (!c.RS) continue;
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const a = c.RS.get((ci + i) + ',' + (cj + j)); if (!a) continue;
        for (const s of a) {
          if (seen.has(s)) continue; seen.add(s);
          let u = (x - s[0]) * s[5] + (z - s[1]) * s[6]; u = Math.max(0, Math.min(s[7], u));
          const px = s[0] + s[5] * u, pz = s[1] + s[6] * u, d = Math.hypot(x - px, z - pz);
          if (d <= R) out.push({ s, d, px, pz });
        }
      }
    }
    return out.sort((a, b) => a.d - b.d);
  }
  function spot(px, pz, dMin, dMax) {
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * Math.PI * 2, d = dMin + Math.random() * (dMax - dMin);
      for (const r of roadsNear(px + Math.sin(a) * d, pz + Math.cos(a) * d, 40).slice(0, 4)) {
        const s = r.s, sd = Math.random() < .5 ? 1 : -1, ax = -s[6] * sd, az = s[5] * sd, off = s[4] + 6, x = r.px + ax * off, z = r.pz + az * off;
        try { if (blocked(x, z, 2)) continue } catch (e) {}
        return { x, z, h: Math.atan2(-ax, -az), ax, az };
      }
    }
    return null;
  }

  window.gcStorySpot = spot;
  // ---------- models
  const GR = [.55, .56, .58], DK = [.16, .17, .19], WH = [.93, .93, .9], GD = [.8, .65, .2], TP = [.2, .38, .2], WD = [.45, .3, .16];
  let GEO = null;
  const geos = () => GEO || (GEO = (() => {
    const mk = kit().mk;
    return {
      lc: mk([[0, 0, 0, 7, 3.2, 4, GR], [0, 3.2, 0, 7.6, .25, 4.6, DK], [0, 3.5, 2.1, 5, 1.1, .1, WH], [0, 3.75, 2.16, 1.2, .5, .05, GD], [0, 0, 2.05, 1.6, 2.3, .1, DK]]),
      man: window.gcBody.staticGeo({ skin: [.82, .64, .5], shirt: GR, pants: DK, hair: [.12, .1, .08], cap: DK }, .72),
      civ: window.gcBody.staticGeo({ skin: [.7, .52, .4], shirt: [.4, .45, .6], pants: [.25, .25, .3], hair: [.2, .14, .1] }, .72),
      civ2: window.gcBody.staticGeo({ skin: [.9, .74, .6], shirt: [.6, .3, .3], pants: [.3, .3, .35], hair: [.5, .35, .2] }, .72),
      crate: mk([[0, 0, 0, 1.4, .9, 1, WD], [0, .9, 0, 1.6, .12, 1.2, TP], [.6, .3, .45, .3, .6, .2, TP], [-.5, .4, -.4, .4, .5, .3, TP]])
    };
  })());
  function put(g, x, z, h, grp) { const m = new THREE.Mesh(g, kit().mat); m.position.set(x, gy(x, z), z); m.rotation.y = h || 0; grp.add(m); return m }

  // ---------- loyalty centers
  let lc = null, lcT = 3;
  function area() { try { const ll = toLL(P.position.x, P.position.z); return Math.round(ll[0]) + ',' + Math.round(ll[1]) } catch (e) { return 'here' } }
  function placeLc() {
    const p = spot(P.position.x, P.position.z, 220, 600); if (!p) return;
    const grp = new THREE.Group(); sc.add(grp);
    put(geos().lc, p.x, p.z, p.h, grp);
    const fx = Math.sin(p.h), fz = Math.cos(p.h), sx = Math.cos(p.h), sz = -Math.sin(p.h);
    for (let i = 0; i < 6; i++) put(i % 2 ? geos().civ : geos().civ2, p.x + fx * (3.2 + i * 1.1) + sx * 1.4, p.z + fz * (3.2 + i * 1.1) + sz * 1.4, p.h + Math.PI, grp);
    for (const sg of [-1, 1]) put(geos().man, p.x + fx * 2.8 + sx * sg * 3, p.z + fz * 2.8 + sz * sg * 3, p.h, grp);
    lc = { x: p.x, z: p.z, lx: p.x + fx * 5.5 + sx * 1.4, lz: p.z + fz * 5.5 + sz * 1.4, grp, area: area(), seen: 0 };
  }
  function clearLc() { if (lc) { sc.remove(lc.grp); lc = null } }

  // ---------- caches
  const caches = []; let caT = 0;
  function placeCache() {
    const p = spot(P.position.x, P.position.z, 70, 260); if (!p) return;
    if (caches.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 120)) return;
    const grp = new THREE.Group(); sc.add(grp); put(geos().crate, p.x, p.z, p.h, grp);
    caches.push({ id: Math.round(p.x / 40) + '_' + Math.round(p.z / 40), x: p.x, z: p.z, grp });
  }
  function clearCaches() { caches.splice(0).forEach(c => sc.remove(c.grp)) }
  function openCache(c) {
    const s = S(), now = Date.now();
    if (now - (s.ca[c.id] || 0) < CFG.cacheCd) { sy('📦 Empty. Someone will restock it soon.'); return }
    s.ca[c.id] = now; ae('stat', 'caches_opened', 1);
    try { gcFeedAll(30, 30) } catch (e) {}
    let fuel = '';
    try {
      let best = null, bd = 15;
      for (const v of (typeof vs !== 'undefined' ? vs : [])) { if (v.fuel == null || v.t === 'plane') continue; const d = Math.hypot(v.g.position.x - P.position.x, v.g.position.z - P.position.z); if (d < bd) { bd = d; best = v } }
      if (best) { best.fuel = Math.min(100, best.fuel + CFG.fuel); best.fd = 1; best.fw = best.fuel <= 15 ? 1 : 0; best.fe = 0; fuel = ' and a jerry can for your tank' }
    } catch (e) {}
    G().save(); sfx('cash');
    sy('📦 Canned food, water bottles' + fuel + '. A note inside: "Take what you need. Psalm 23."');
  }

  // ---------- one button for both (phones and computers: tap it or click it)
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'storyActBtn';
  btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:20;display:none;padding:12px 22px;min-height:46px;touch-action:manipulation;border-radius:22px;border:2px solid #fff;background:#3c4a2a;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer';
  ['pointerdown', 'touchstart'].forEach(t => btn.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  document.body.appendChild(btn);
  let act = null;
  btn.onclick = e => { e.stopPropagation(); btn.blur(); if (act) act() };
  function warnLine() {
    const s = S(), now = Date.now();
    if (now - (s.lc[lc.area] || 0) < CFG.warnCd) { sy('👀 The enforcers are watching you now. Come back later.'); return }
    s.lc[lc.area] = now; G().addHeat(CFG.warnHeat); ae('stat', 'line_warnings', 1);
    const n = Math.random() < .55 ? 1 + (Math.random() < .3 ? 1 : 0) : 0;
    if (n) { s.net = (s.net || 0) + n; ae('max', 'network_size', s.net); ae('stat', 'line_turned', n); sy('🤝 "Once you take it, you can never take it back." ' + (n > 1 ? 'Two people' : 'A young man') + ' quietly step out of line and follow you. Heat +' + CFG.warnHeat + '.') }
    else sy('😟 People look away. One of them points you out to an enforcer. Heat +' + CFG.warnHeat + '.');
    G().save(); G().hud();
    if (G().heat() >= (window.gcMarkLate && gcMarkLate() ? 40 : 65)) { const N = window.gcNPC; if (N && N.POL && N.POL.mode && !(N.POL.wanted > 0)) { window.gcLastCrime = 'regime'; N.POL.wanted = 1; N.POL.loseT = 0; try { N.dispatch() } catch (e) {} sfx('siren'); sy('🚨 Enforcers move toward you. Walk away, fast.') } }
  }

  // ---------- loop
  let last = performance.now(), mAcc = 0, lateSaid = 0;
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!story()) { if (lc) clearLc(); if (caches.length) clearCaches(); btn.style.display = 'none'; return }
      if (typeof paused !== 'undefined' && paused) return;
      const s = S();
      if (s.dl0 == null && s.seen) { s.dl0 = calDay(); s.dlm = 0; G().save(); setTimeout(() => sy('📢 Accord broadcast: every citizen has 30 days to take the Mark at a loyalty center.'), 3000) }
      if (s.dl0 != null) {
        mAcc += dt; if (mAcc >= 60) { mAcc = 0; s.dlm = (s.dlm || 0) + 1; G().save() }
        const l = left();
        if (l <= 0) { if (mAcc === 0) ae('max', 'unmarked_days', -l + 1); if (!lateSaid) { lateSaid = 1; sy('⛔ The Mark deadline has passed. You are unmarked now: informants and checkpoints are quicker to act.') } }
        else if (l <= 3 && !lateSaid) { lateSaid = 1; sy('⏳ ' + l + ' days until the Mark deadline. Build your network and stock up on forged papers.') }
      }
      if (jailed() || window.HIN) { btn.style.display = 'none'; return }
      const px = P.position.x, pz = P.position.z;
      if (lc && (Math.hypot(lc.x - px, lc.z - pz) > 1500 || lc.area !== area())) clearLc();
      if (!lc) { lcT -= dt; if (lcT <= 0) { lcT = 8; placeLc() } }
      act = null; let label = '';
      if (lc) {
        const d = Math.hypot(lc.x - px, lc.z - pz);
        if (d < CFG.camR) { G().addHeat(CFG.camHeat / 60 * dt); if (!lc.seen) { lc.seen = 1; sy('📷 An Accord loyalty center. Cameras everywhere. Do not hang around.') } }
        if (onFoot() && Math.hypot(lc.lx - px, lc.lz - pz) < 5) { act = warnLine; label = '🗣️ Warn the line' }
      }
      const want = (s.net || 0) >= CFG.cacheNet ? Math.min(3, 1 + Math.floor((s.net || 0) / 20)) : 0;
      for (const c of caches.slice()) if (Math.hypot(c.x - px, c.z - pz) > 1200) { sc.remove(c.grp); caches.splice(caches.indexOf(c), 1) }
      if (!want && caches.length) clearCaches();
      caT -= dt; if (caches.length < want && caT <= 0) { caT = 7; placeCache() }
      if (!act && onFoot()) { const c = caches.find(c => Math.hypot(c.x - px, c.z - pz) < 3.5); if (c) { act = () => openCache(c); label = '📦 Open cache' } }
      const sb = document.getElementById('safeBtn'); if ((sb && sb.style.display === 'block') || window.gcOpChoice) act = null;
      if (btn.textContent !== label) btn.textContent = label; btn.style.display = act ? 'block' : 'none';
    } catch (e) {}
  }
  requestAnimationFrame(loop);
})();
