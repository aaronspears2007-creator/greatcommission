// ================= v202 GYM AND STRENGTH: work out at any mapped gym and grow your strength =================
// Walk up to a gym (any building the map marks as a fitness or sports centre) and tap GO TO THE GYM. A $5 day pass lasts 2 real hours.
// Pick a workout (bench press, dumbbells, push-ups, pull-ups). Each set costs energy and is a small timing game: tap LIFT while the marker is in the green zone.
// Good reps give more strength XP. Strength has levels 0 to 20; each level makes you tire 1% slower (max 20%).
// Saved per account or guest as gc_strength_<id> = {l, x, sets, pass} (prefix is in CPRE so it syncs). Stats: workouts, gym_visits, strength_lv (max), perfect_reps.
// Still to do (see FUTURE_PLANS.md): treadmill (speed), home treadmill, arm wrestling (v207 done, friends over multiplayer still to do).
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const FEE = 5, PASS_MS = 2 * 3600e3, MAXL = 20;
  const need = l => 25 + 15 * l;
  const COOL = 90e3; // treadmill rest between runs; speed saved as sp (level), sx (XP), tr (last run)
  const WORK = [
    ['bench', '🏋️', 'Bench press', 12, 5, 'Press it up, nice and steady.'],
    ['dumb', '💪', 'Dumbbell curls', 8, 6, 'Slow and controlled.'],
    ['push', '🤸', 'Push-ups', 6, 8, 'Chest to the floor.'],
    ['pull', '🧗', 'Pull-ups', 10, 5, 'Chin over the bar.'],
    ['tread', '🏃', 'Treadmill (running speed)', 12, 8, 'Keep your stride in the green zone.']
  ];
  const LINES = ['Take care of the body you were given. Good work.', 'Strength is for helping others carry their load.', 'Small steps every day add up.', 'Rest is part of training too.'];
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest', KEY = () => 'gc_strength_' + uid();
  let S = null, sk = '';
  function load() { const k = KEY(); if (S && sk === k) return S; sk = k; S = null; try { S = JSON.parse(localStorage.getItem(k) || 'null') } catch (e) {} if (!S || typeof S.l !== 'number') S = { l: 0, x: 0, sets: 0, pass: 0 }; return S }
  function save() { try { localStorage.setItem(KEY(), JSON.stringify(S)); window.cpDirty && window.cpDirty() } catch (e) {} }
  window.gcStrength = () => load().l;
  window.gcStrengthXP = xp => { load(); S.x += xp; let up = 0; while (S.l < MAXL && S.x >= need(S.l)) { S.x -= need(S.l); S.l++; up++ } if (S.l >= MAXL) S.x = 0; save(); ae('max', 'strength_lv', S.l); if (up) sy('💪 Strength level ' + S.l + '!') }; // v207: arm wrestling pays XP
  window.gcFitSpeed = () => 1 + Math.min(MAXL, load().sp || 0) * .01; // on-foot speed, up to +20%
  // stronger people tire slower: scale the energy drain that the needs code reads (gcHealthEn), whoever sets it
  { let base = window.gcHealthEn == null ? 1 : window.gcHealthEn;
    try { Object.defineProperty(window, 'gcHealthEn', { configurable: true, get: () => base * (1 - Math.min(MAXL, load().l) * .01), set: v => { base = v } }) } catch (e) {} }

  // ---------- finding a gym ----------
  const dTo = (p, x, z) => Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.z0 - z, 0, z - p.z1));
  function nearGym() {
    const x = P.position.x, z = P.position.z, r = 9; let best = null, bd = r;
    chunks.forEach(ch => { for (const p of ch.polys || []) { if (p.bk !== 'gym' || p.x0 === undefined) continue; if (x < p.x0 - r || x > p.x1 + r || z < p.z0 - r || z > p.z1 + r) continue; const d = dTo(p, x, z); if (d < bd) { bd = d; best = p } } });
    return best;
  }
  const ok = () => typeof P !== 'undefined' && typeof chunks !== 'undefined' && !window.HIN && !(typeof over !== 'undefined' && over) && !(typeof drv !== 'undefined' && drv) && !(typeof pax !== 'undefined' && pax) && !(typeof paused !== 'undefined' && paused && !popOpen);

  // ---------- UI ----------
  const bt = document.createElement('button'); bt.id = 'gymBtn';
  bt.style.cssText = 'display:none;background:#3a4a7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
  bt.textContent = '🏋️ GO TO THE GYM';
  { const stk = document.getElementById('actStack'); if (stk) stk.appendChild(bt) }
  let popOpen = false, pop = null, gym = null, note = '', game = null, raf = 0, last = 0;
  const funds = () => Math.floor(missionReward);
  const bar = (v, m, c) => '<div style="height:9px;background:#ffffff26;border-radius:5px;overflow:hidden;margin:4px 0"><div style="height:100%;width:' + Math.round(100 * v / m) + '%;background:' + c + '"></div></div>';
  function render() {
    load(); const en = window.gcEnergyGet ? Math.round(gcEnergyGet()) : 100, home = !!(gym && gym.home), pass = home || S.pass > Date.now();
    let h = '<div class="popCard"><h2>🏋️ ' + ((gym && gym.nm) || 'Gym') + ' <button class="x" data-g="x">Close</button></h2>';
    if (note) h += '<div style="background:#2b5240;border-radius:8px;padding:8px;margin-bottom:8px;font-size:13px">' + note + '</div>';
    h += '<div style="font-size:13px">💪 Strength level <b>' + S.l + '</b>' + (S.l >= MAXL ? ' (max)' : ' · ' + S.x + ' / ' + need(S.l) + ' XP') + '</div>' + (S.l >= MAXL ? '' : bar(S.x, need(S.l), '#7be08a'))
      + '<div style="font-size:13px;margin-top:4px">🏃 Speed level <b>' + (S.sp || 0) + '</b>' + ((S.sp || 0) >= MAXL ? ' (max)' : ' · ' + (S.sx || 0) + ' / ' + need(S.sp || 0) + ' XP') + ' · +' + (S.sp || 0) + '% on foot</div>'
      + '<div style="font-size:12px;opacity:.85">You tire ' + S.l + '% slower. Energy: ' + en + '% · Wallet: $' + funds().toLocaleString() + '</div>';
    if (game) {
      const w = game.w;
      h += '<h3 style="margin:10px 0 2px">' + w[1] + ' ' + w[2] + ' — rep ' + Math.min(game.rep + 1, w[4]) + ' of ' + w[4] + '</h3><div style="font-size:12px;opacity:.85">' + game.msg + '</div>'
        + '<div id="gymTrack" style="position:relative;height:30px;background:#1a2230;border:2px solid #fff;border-radius:8px;margin:8px 0;overflow:hidden"><div style="position:absolute;top:0;bottom:0;left:' + game.z0 * 100 + '%;width:' + (game.z1 - game.z0) * 100 + '%;background:#2f9e4a"></div><div id="gymMark" style="position:absolute;top:0;bottom:0;width:6px;background:#fff;left:0"></div></div>'
        + '<button data-g="lift" style="width:100%;padding:14px;font-weight:900;font-size:17px">' + (w[0] === 'tread' ? 'STEP!' : 'LIFT!') + '</button> <button data-g="stop" class="gsec" style="width:100%;margin-top:6px">Stop</button>';
    } else if (!pass) {
      h += '<div style="margin:10px 0">Day pass: <b>$' + FEE + '</b> (good for 2 hours).</div><button data-g="pay"' + (funds() < FEE ? ' disabled style="opacity:.45"' : '') + '>Buy day pass</button>';
    } else {
      h += '<h3 style="margin:10px 0 4px">Pick a workout</h3>' + WORK.filter(w => !home || w[0] === 'tread').map(w => '<button data-g="w:' + w[0] + '" style="display:block;width:100%;margin:4px 0;text-align:left"' + (en < w[3] ? ' disabled style="opacity:.45;display:block;width:100%;margin:4px 0;text-align:left"' : '') + '>' + w[1] + ' ' + w[2] + ' · ' + w[4] + ' reps · uses ' + w[3] + '% energy</button>').join('')
        + (home ? '' : '<button data-g="arm" style="display:block;width:100%;margin:8px 0 4px;text-align:left">💪 Arm wrestling · friendly matches and a daily tournament</button>')
        + (en < 6 ? '<div style="font-size:12px;margin-top:6px">You are worn out. Rest at home or eat something, then come back.</div>' : '');
    }
    h += '</div>'; pop.innerHTML = h;
  }
  function show(home) {
    gym = home ? { nm: 'Home treadmill', home: 1 } : nearGym(); if (!gym) return;
    if (!pop) { pop = document.createElement('div'); pop.id = 'gymPop'; pop.className = 'pop'; document.body.appendChild(pop); pop.addEventListener('click', e => { if (e.target === pop) { close(); return } const b = e.target.closest('[data-g]'); if (!b || b.disabled) return; act(b.dataset.g) }) }
    note = ''; game = null; popOpen = true; paused = true; bt.style.display = 'none'; load(); if (!home && S.pass > Date.now()) ae('stat', 'gym_visits', 1); render(); pop.style.display = 'flex';
  }
  function close() { stopGame(); paused = false; note = ''; if (pop) pop.style.display = 'none'; popOpen = false }
  function act(g) {
    if (g === 'x') { close(); return }
    if (g === 'pay') { if (funds() < FEE) return; missionReward -= FEE; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + funds().toLocaleString(); load(); S.pass = Date.now() + PASS_MS; save(); ae('stat', 'gym_visits', 1); try { gcSfx('door') } catch (e) {} note = 'Day pass bought. Have a good workout!'; render(); return }
    if (g === 'stop') { stopGame(); note = 'Workout stopped.'; render(); return }
    if (g === 'lift') { lift(); return }
    if (g === 'arm') { close(); window.gcArm && window.gcArm.open(); return }
    if (g.startsWith('w:')) startSet(g.slice(2));
  }
  // ---------- the set (timing game) ----------
  function startSet(id) {
    const w = WORK.find(x => x[0] === id); if (!w) return; load();
    if (S.pass <= Date.now() && !(gym && gym.home)) { note = 'Your pass ran out.'; render(); return }
    const en = window.gcEnergyGet ? gcEnergyGet() : 100; if (en < w[3]) { note = 'Too tired for that one. Try a lighter workout or rest.'; render(); return }
    const wait = Math.ceil(((S.tr || 0) + COOL - Date.now()) / 1000); if (id === 'tread' && wait > 0) { note = 'Catch your breath. The treadmill is ready in ' + wait + ' seconds.'; render(); return }
    if (id === 'tread') { S.tr = Date.now(); save() }
    try { gcEnergyAdd(-w[3]) } catch (e) {}
    game = { w, rep: 0, good: 0, xp: 0, t0: performance.now(), z0: 0, z1: 0, msg: w[5], speed: 1.1 + S.l * .02 }; newZone(); render(); loop();
  }
  function newZone() { const wd = Math.max(.16, .3 - game.w[4] * .004 - load().l * .003), c = .2 + Math.random() * .6; game.z0 = Math.max(0, c - wd / 2); game.z1 = Math.min(1, c + wd / 2); game.t0 = performance.now() }
  const pos = () => { const t = ((performance.now() - game.t0) / 1000) * game.speed * (1 + game.rep * .08), f = t % 2; return f < 1 ? f : 2 - f };
  function loop() { cancelAnimationFrame(raf); const f = () => { if (!game) return; const m = document.getElementById('gymMark'), tr = document.getElementById('gymTrack'); if (m && tr) m.style.left = 'calc(' + pos() * 100 + '% - ' + pos() * 6 + 'px)'; raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }
  function stopGame() { game = null; cancelAnimationFrame(raf) }
  function lift() {
    if (!game) return; const p = pos(), good = p >= game.z0 && p <= game.z1;
    if (good) { game.good++; game.xp += 3; game.msg = '✅ Strong rep!'; try { gcSfx('door') } catch (e) {} } else { game.xp += 1; game.msg = p < game.z0 ? 'Too early. Keep it controlled.' : 'A little late. You got it up.' }
    game.rep++;
    if (game.rep >= game.w[4]) return finish();
    newZone(); render(); loop();
  }
  function finish() {
    const g = game, xp = Math.max(1, Math.round((g.xp + (g.good === g.w[4] ? 5 : 0)) * (window.gcPace ? gcPace() : 1))); stopGame(); load();
    ae('stat', 'workouts', 1);
    if (g.w[0] === 'tread') {
      ae('stat', 'tread_runs', 1); if (gym && gym.home) ae('stat', 'home_tread_runs', 1); S.sp = S.sp || 0; S.sx = (S.sx || 0) + xp; let u = 0; while (S.sp < MAXL && S.sx >= need(S.sp)) { S.sx -= need(S.sp); S.sp++; u++ } if (S.sp >= MAXL) S.sx = 0;
      save(); ae('max', 'speed_lv', S.sp); note = 'Run done: ' + g.good + ' of ' + g.w[4] + ' good strides, +' + xp + ' speed XP.' + (u ? ' 🏃 Speed level ' + S.sp + '!' : '');
      if (u) sy('🏃 Speed level ' + S.sp + '! You move ' + S.sp + '% faster on foot.'); render(); return;
    }
    if (g.good) ae('stat', 'perfect_reps', g.good); S.sets++;
    S.x += xp; let up = 0; while (S.l < MAXL && S.x >= need(S.l)) { S.x -= need(S.l); S.l++; up++ } if (S.l >= MAXL) S.x = 0;
    save(); ae('max', 'strength_lv', S.l);
    note = 'Set done: ' + g.good + ' of ' + g.w[4] + ' good reps, +' + xp + ' XP.' + (g.good === g.w[4] ? ' Perfect set!' : '') + (up ? ' 💪 Strength level ' + S.l + '!' : '') + ' ' + LINES[Math.floor(Math.random() * LINES.length)];
    if (up) sy('💪 Strength level ' + S.l + '! You tire ' + S.l + '% slower now.');
    render();
  }
  window.gcHomeTread = () => { if (typeof paused !== 'undefined' && paused) return; if (window.HIN) show(true) };   // v218: treadmill bought for a house (bundle-05 calls this)
  bt.onclick = () => { if (ok() && nearGym()) show() };
  setInterval(() => { try { if (pop && pop.style.display === 'flex') return; bt.style.display = (ok() && nearGym()) ? 'block' : 'none' } catch (e) {} }, 600);
})();
