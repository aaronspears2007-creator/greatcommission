// ================= v256 CHECKPOINTS AND SAFE HOUSES: Story mode only (needs 115-end-times-story.js) =================
// Realism follows Revelation 13 (the Mark on the right hand or forehead, no buying or selling without it) and the feel of tribulation fiction
// (scanner checks, forged papers, house churches marked with a chalk fish like the early church), but every name is our own:
// the regime is "the Accord", its police are "Accord enforcers", the Mark is applied at "loyalty centers".
// - CHECKPOINT (area heat 30+, driving a car or motorcycle, no chase): barriers, a booth and two enforcers across a road ahead.
//   Stop at it: scanner check. Forged papers usually pass. No papers: a fine and more heat, and Bibles in the bag or seat can be found
//   (the hidden compartment is much safer) -> detained. Drive through it: the regime chases you (heat 2). Turn off before it: no cost.
// - SAFE HOUSE (network 3+): a door with a chalk fish near you (1 + network/15, max 3). Walk up, tap Knock. Hide out (heat -25 here, and a
//   regime chase ends; never a real crime), share a meal (free food and water, no Mark), buy forged papers ($250, carry up to 3).
// Saved inside gc_story_<id> as papers, sh {id:lastUse}. Stats: checkpoints_passed, papers_used, checkpoints_avoided, safehouses_found, safehouse_rests.
(() => {
  const G = () => window.gcStory, NPC = () => window.gcNPC, kit = () => window.gcNpcKit;
  if (!G() || typeof THREE === 'undefined') return;
  const $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  const CFG = { heat: 30, every: 80, papers: 250, maxPapers: 3, passPapers: 0.82, fine: 120, findBag: 0.55, findComp: 0.08, shCd: 240000, mealCd: 600000 };
  const RC = 16;
  const S = () => { const s = G().get(); s.papers = s.papers || 0; s.sh = s.sh || {}; return s };
  const save = () => { try { localStorage.setItem('gc_story_' + uid(), JSON.stringify(G().get())); if (window.cpDirty) window.cpDirty() } catch (e) {} };
  const story = () => G().story();
  const jailed = () => window.gcJailed && gcJailed();
  const chased = () => { const N = NPC(); return !!(N && N.POL && N.POL.wanted > 0) };
  function regimeChase(lvl, msg) {
    const N = NPC(); if (!N || !N.POL || !N.POL.mode) return;
    window.gcLastCrime = 'regime'; N.POL.wanted = Math.max(N.POL.wanted || 0, lvl); N.POL.loseT = 0; N.POL.catchT = 0; N.POL.hideT = 0;
    try { N.dispatch() } catch (e) {} sfx('siren'); sy(msg);
  }

  // ---------- roads (same index the traffic uses)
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
          if (d <= R) out.push({ s, d, u, px, pz });
        }
      }
    }
    return out.sort((a, b) => a.d - b.d);
  }

  // ---------- simple models
  const GR = [.42, .44, .47], DK = [.16, .17, .19], WH = [.92, .92, .9], RD = [.75, .12, .1], WD = [.42, .27, .15], CH = [.95, .95, .92];
  let GEO = null;
  const geos = () => GEO || (GEO = (() => {
    const mk = kit().mk;
    return {
      bar: mk([[0, .9, 0, 3.2, .18, .14, RD], [-1, .9, 0, .5, .19, .15, WH], [1, .9, 0, .5, .19, .15, WH], [-1.5, 0, 0, .14, .9, .14, DK], [1.5, 0, 0, .14, .9, .14, DK]]),
      booth: mk([[0, 0, 0, 1.6, 2.3, 1.6, GR], [0, 1.2, .81, 1.2, .7, .02, [.55, .7, .8]], [0, 2.3, 0, 1.9, .14, 1.9, DK]]),
      man: window.gcBody.staticGeo({ skin: [.82, .64, .5], shirt: GR, pants: DK, hair: [.12, .1, .08], cap: DK }, .72),
      door: mk([[0, 0, 0, 1.3, 2.3, .14, WD], [-.75, 0, 0, .18, 2.5, .2, [.3, .3, .3]], [.75, 0, 0, .18, 2.5, .2, [.3, .3, .3]], [0, 2.4, 0, 1.7, .18, .2, [.3, .3, .3]],
        [.15, 1.55, .08, .34, .04, .02, CH], [.05, 1.6, .08, .2, .04, .02, CH], [.05, 1.5, .08, .2, .04, .02, CH], [-.12, 1.55, .08, .1, .12, .02, CH]])   // chalk fish
    };
  })());
  const mesh = (g, x, z, h) => { const m = new THREE.Mesh(g, kit().mat); m.position.set(x, gy(x, z), z); m.rotation.y = h || 0; sc.add(m); return m };

  // ---------- CHECKPOINTS
  let cp = null, tCp = 40;
  function placeCheckpoint(q) {
    const fx = Math.sin(q.v.h), fz = Math.cos(q.v.h), D = Math.max(220, Math.min(380, q.spd * 9));
    for (const dd of [D, D * 1.3, D * .8]) {
      const cand = roadsNear(q.x + fx * dd, q.z + fz * dd, 45).filter(r => r.s[4] >= 2.2);
      for (const r of cand) {
        const ahead = (r.px - q.x) * fx + (r.pz - q.z) * fz; if (ahead < D * .6) continue;
        const s = r.s, hw = s[4], ax = -s[6], az = s[5], h = Math.atan2(ax, az), parts = [];
        const n = Math.max(1, Math.round(2 * hw / 3.2));
        for (let i = 0; i < n; i++) { const lat = n === 1 ? 0 : -(hw - 1.6) + i * (2 * hw - 3.2) / (n - 1); parts.push(mesh(geos().bar, r.px + ax * lat, r.pz + az * lat, h)) }
        parts.push(mesh(geos().booth, r.px + ax * (hw + 2), r.pz + az * (hw + 2), h));
        for (const sg of [-1, 1]) parts.push(mesh(geos().man, r.px + ax * sg * hw * .5 - s[5] * 2.5 * Math.sign((q.x - r.px) * s[5] + (q.z - r.pz) * s[6] || 1), r.pz + az * sg * hw * .5 - s[6] * 2.5 * Math.sign((q.x - r.px) * s[5] + (q.z - r.pz) * s[6] || 1), h));
        cp = { x: r.px, z: r.pz, parts, near: 0, done: 0, ax, az, hw };
        sy('🚧 Accord checkpoint ahead. Stop at the barrier for a scan, or turn off before you reach it.'); return true;
      }
    }
    return false;
  }
  function removeCp() { if (!cp) return; cp.parts.forEach(m => m.parent && m.parent.remove(m)); cp = null }
  function smug() { try { const o = JSON.parse(localStorage.getItem('gc_smug_' + uid()) || 'null') || {}; const pk = o.pk || {}; return { open: (+pk.bag || 0) + (+pk.seat || 0), comp: +pk.comp || 0 } } catch (e) { return { open: 0, comp: 0 } } }
  function stopAt() {
    cp.done = 1; const s = S(), b = smug();
    try { if (typeof drv !== 'undefined' && drv) drv.v = 0 } catch (e) {}
    const papers = s.papers > 0;
    box('<h2 style="margin:0 0 8px">🚧 Accord checkpoint</h2><p>An enforcer leans to your window and holds a scanner over your right hand. "Hand, please. Or forehead."</p>' +
      (b.open + b.comp > 0 ? '<p style="opacity:.8">You are carrying ' + (b.open + b.comp) + ' Bibles' + (b.comp ? ' (' + b.comp + ' in the hidden compartment)' : '') + '.</p>' : '') +
      '<p style="opacity:.8">Forged papers: ' + s.papers + '</p>',
      [...(papers ? [['Show forged papers', () => scan(true), true]] : []), ['Let them scan', () => scan(false), !papers]]);
  }
  function scan(withPapers) {
    close(); const s = S(), b = smug(), cut = Math.min(.6, (s.net || 0) * .012);
    if (withPapers) {
      s.papers--; ae('stat', 'papers_used', 1);
      if (Math.random() < CFG.passPapers + cut * .2 + (window.gcPerson ? gcPerson.mod('pass') : 0)) { pass('📄 The enforcer squints at your papers, hands them back and waves you on.'); return }
      sy('📄 "These are fakes." The papers are taken.');
    }
    G().addHeat(10);
    let found = 0;
    if (b.open && Math.random() < CFG.findBag * (1 - cut * .5)) found = 1; else if (b.comp && Math.random() < CFG.findComp) found = 1;
    if (found) {
      save(); sfx('siren');
      if (window.gcJailGo) { try { gcJailGo(1, 0, 'Bibles found at an Accord checkpoint') } catch (e) {} sy('🚨 They pull Bibles out of your car. You are detained.') }
      else regimeChase(2, '🚨 They found Bibles! Enforcers are coming after you.');
      cleanupSoon(); return;
    }
    const pay = Math.min(CFG.fine, Math.max(0, Math.floor(missionReward || 0)));
    try { missionReward = Math.max(0, missionReward - pay); const f = $('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward) } catch (e) {}
    save(); pass('⚠️ No Mark. "Report to a loyalty center within 30 days." A $' + pay + ' fine, and they take note of your face.');
  }
  function pass(t) { ae('stat', 'checkpoints_passed', 1); save(); sy(t); cleanupSoon() }
  function cleanupSoon() { const c = cp; setTimeout(() => { if (cp === c) removeCp() }, 15000); if (cp) cp.out = 1 }
  function pressure() {   // 30 at the start, +10 per lit relay (max 2), +10 while you carry cargo
    const r = G().get().rly || {}, pl = r.plan, carry = (pl && ['power', 'voice', 'site'].includes(pl.stage) && pl.arm < 1) || (window.gcGoals && gcGoals.carrying());
    return 30 + 10 * Math.min(2, (r.done || []).length) + (carry ? 10 : 0);
  }
  function cpTick(dt) {
    const N = NPC(); if (!N) return; const q = N.me();
    if (!cp) {
      if (!q || !q.v || typeof q.v.h !== 'number' || chased() || jailed()) return;
      if (pressure() < 40 + (window.gcPerson ? gcPerson.mod('cp') : 0) || q.spd < 6) return;   // v269: the city's personality and the story, not a heat number
      tCp -= dt; if (tCp > 0) return; tCp = CFG.every;
      if (!['plane', 'ski', 'boat', 'heli'].includes(q.v.t)) placeCheckpoint(q); return;
    }
    if (!q) return;
    const d = Math.hypot(q.x - cp.x, q.z - cp.z);
    if (cp.out) return;
    if (d > 450) { if (cp.near) ae('stat', 'checkpoints_avoided', 1); removeCp(); return }
    if (d < 120) cp.near = 1;
    if (cp.done || chased()) return;
    if (d < 9 && q.spd < 5) stopAt();
    else if (d < 4 && q.spd >= 5) {
      cp.done = 1; cp.out = 1; try { drv.v *= .3 } catch (e) {} G().addHeat(20); save();
      regimeChase(2, '🚨 You smash through the Accord checkpoint! Enforcers are after you. Lose them, or a safe house can hide you.'); cleanupSoon();
    }
  }

  // ---------- SAFE HOUSES
  const houses = [];   // {id, x, z, m}
  let shT = 0;
  function want() {   // v269: safe houses open up with the story, and a strong underground has one more
    const s = S(), r = s.rly || {}, started = (r.plan && r.plan.read) || (r.done || []).length || (s.g9 && s.g9.plan) || G().contacts().length;
    let under = 0; try { under = /underground/.test(gcPerson.city().name) ? 1 : 0 } catch (e) {}
    return started ? 1 + under : 0;
  }
  function placeHouse(px, pz) {
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 220, cand = roadsNear(px + Math.sin(a) * d, pz + Math.cos(a) * d, 40);
      for (const r of cand.slice(0, 4)) {
        const s = r.s, side = Math.random() < .5 ? 1 : -1, ax = -s[6] * side, az = s[5] * side, off = s[4] + 5;
        const x = r.px + ax * off, z = r.pz + az * off;
        try { if (blocked(x, z, .8)) continue } catch (e) {}
        if (houses.some(h => Math.hypot(h.x - x, h.z - z) < 120)) continue;
        const id = Math.round(x / 50) + '_' + Math.round(z / 50) + '_' + Math.round((P.position.x + P.position.z) / 997);
        houses.push({ id, x, z, m: mesh(geos().door, x, z, Math.atan2(-ax, -az)) }); return true;
      }
    }
    return false;
  }
  function clearHouses() { houses.splice(0).forEach(h => h.m.parent && h.m.parent.remove(h.m)) }
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'safeBtn'; btn.textContent = '🐟 Knock';
  btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:20;display:none;padding:12px 22px;min-height:46px;touch-action:manipulation;border-radius:22px;border:2px solid #fff;background:#6b4a1f;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer';
  document.body.appendChild(btn);
  let nearH = null;
  ['pointerdown','touchstart'].forEach(t => btn.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  btn.onclick = e => { e.stopPropagation(); btn.blur(); if (nearH) knock(nearH) };
  function knock(h) {
    const s = S(), now = Date.now(), last = s.sh[h.id] || 0;
    if (!s.sh[h.id]) { s.sh[h.id] = 1; ae('stat', 'safehouses_found', 1) }
    const rest = now - (s.sh[h.id + 'r'] || 0) > CFG.shCd, meal = now - (s.sh[h.id + 'm'] || 0) > CFG.mealCd;
    box('<h2 style="margin:0 0 8px">🐟 Safe house</h2><p>You knock twice, then once. The door opens a crack, and a woman pulls you inside. "Quick. Nobody followed you?"</p>' +
      '<p style="opacity:.8">Forged papers: ' + s.papers + ' · Wallet: $' + Math.floor(missionReward || 0) + '</p>',
      [[rest ? 'Hide out a while' : 'Hide out (rest later)', () => { if (!rest) return sy('🐟 "Not yet. Too many people coming and going today."'); hide(h) }, rest],
       [meal ? 'Share a meal' : 'Meal (later)', () => { if (!meal) return sy('🐟 "We just ate. Come back later."'); s.sh[h.id + 'm'] = Date.now(); try { gcFeedAll(35, 35) } catch (e) {} save(); close(); sy('🍲 Soup and bread around a small table. Nobody here has the Mark, and nobody asks for money.') }],
       ['Forged papers ($' + CFG.papers + ')', () => {
         if (s.papers >= CFG.maxPapers) return sy('📄 You already carry ' + CFG.maxPapers + ' sets. More would look suspicious.');
         if ((missionReward || 0) < CFG.papers) return sy('📄 Forged papers cost $' + CFG.papers + '.');
         missionReward -= CFG.papers; const f = $('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward);
         s.papers++; ae('stat', 'papers_bought', 1); save(); sfx('cash'); close(); sy('📄 A brother with ink-stained fingers hands you new papers. "They will pass most scanners. Most."') }],
       ['Leave', close]]);
  }
  function hide(h) {
    const s = S(); s.sh[h.id + 'r'] = Date.now(); G().addHeat(-25); ae('stat', 'safehouse_rests', 1);
    try { gcEnergyAdd(15) } catch (e) {}
    const N = NPC();
    if (chased() && window.gcLastCrime === 'regime') { try { N.clearWanted(false) } catch (e) {} sy('🐟 You wait in the cellar while boots pass outside. The patrols give up.') }
    else if (chased()) sy('🐟 "We cannot hide you from this. Go and make it right." (Real crimes still need to be dealt with.)');
    else sy('🐟 You rest and pray with the family. Things cool down outside.');
    save(); close();
  }
  function shTick(dt) {
    const w = story() ? want() : 0;
    if (!w || jailed() || window.HIN) { if (houses.length && !w) clearHouses(); btn.style.display = 'none'; nearH = null; return }
    const px = P.position.x, pz = P.position.z;
    for (const h of houses.slice()) if (Math.hypot(h.x - px, h.z - pz) > 1200) { h.m.parent && h.m.parent.remove(h.m); houses.splice(houses.indexOf(h), 1) }
    shT -= dt; if (houses.length < w && shT <= 0) { shT = 6; placeHouse(px, pz) }
    const onFoot = typeof drv === 'undefined' || !drv;
    nearH = onFoot ? houses.find(h => Math.hypot(h.x - px, h.z - pz) < 4) : null;
    btn.style.display = nearH ? 'block' : 'none';
  }

  // ---------- modal (same look as the story panel)
  let ov = null;
  function box(html, btns) {
    close(); ov = document.createElement('div'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    const b = document.createElement('div'); b.style.cssText = 'width:min(440px,92vw);max-height:85vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#141414;color:#eee;border:1px solid #444;border-radius:14px;padding:20px;line-height:1.5;font-size:15px';
    b.innerHTML = html; const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:14px';
    btns.forEach(([t, f, main]) => { const x = document.createElement('button'); x.textContent = t; x.style.cssText = 'flex:1 1 130px;min-height:46px;padding:11px;touch-action:manipulation;border-radius:10px;border:1px solid #666;font-size:15px;cursor:pointer;' + (main ? 'background:#c9a227;color:#111;font-weight:700' : 'background:#262626;color:#eee'); x.onclick = () => { sfx('click'); f() }; row.appendChild(x) });
    b.appendChild(row); ov.appendChild(b); ['pointerdown','touchstart','touchmove','wheel','mousedown'].forEach(t => ov.addEventListener(t, e => e.stopPropagation(), { passive: true })); document.body.appendChild(ov);
  }
  function close() { if (ov) { ov.remove(); ov = null } }

  // ---------- loop
  let last = performance.now();
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!story()) { if (cp) removeCp(); if (houses.length) clearHouses(); btn.style.display = 'none'; return }
      if ((typeof paused !== 'undefined' && paused) || ov) return;
      cpTick(dt); shTick(dt);
    } catch (e) {}
  }
  requestAnimationFrame(loop);
  window.gcCheckpoints = { place: () => { const q = NPC() && NPC().me(); return q && q.v ? placeCheckpoint(q) : false }, houses, remove: removeCp };
})();
