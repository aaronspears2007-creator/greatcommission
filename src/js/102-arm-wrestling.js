// ================= v207 ARM WRESTLING: friendly NPC challengers and a daily gym tournament =================
// Open it from the gym menu (98-gym-strength.js, button ARM WRESTLING; needs the day pass). Tap PUSH while the marker is in the green zone: a good push moves the
// bar your way, a miss lets them gain. Your strength level makes your pushes bigger and the green zone wider (skill still matters). Each match costs a little energy.
// Challengers: Old Pete, Maria, Big Tony, Coach Dan (free matches). Tournament: $10 entry, 3 rounds (Maria, Big Tony, the champion Reggie), once per real day,
// $60 for the title, $20 for reaching the final. No betting. After each match you choose to shake hands (counts as good sportsmanship) or gloat (no reward).
// Saved as gc_armwrestle_<id> = {tour: 'YYYY-MM-DD' last tournament, beat: {name: wins}}. Stats: arm_matches, arm_wins, arm_tourney, sportsmanship. Multiplayer arm wrestling is still to do.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const pk = a => a[Math.floor(Math.random() * a.length)];
  const NPC = { pete: ['Old Pete', 1, '🧓'], maria: ['Maria', 4, '👩'], tony: ['Big Tony', 7, '🧔'], dan: ['Coach Dan', 10, '🧑‍🏫'], reggie: ['Reggie, the champion', 13, '🏆'] };
  const FREE = ['pete', 'maria', 'tony', 'dan'], TOUR = ['maria', 'tony', 'reggie'], ENTRY = 10, EN = 5;
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest', KEY = () => 'gc_armwrestle_' + uid();
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY()) || 'null') || { beat: {} } } catch (e) { return { beat: {} } } };
  const save = d => { try { localStorage.setItem(KEY(), JSON.stringify(d)); window.cpDirty && window.cpDirty() } catch (e) {} };
  const today = () => new Date().toISOString().slice(0, 10);
  const funds = () => Math.floor(typeof missionReward === 'number' ? missionReward : 0);
  const str = () => (window.gcStrength ? gcStrength() : 0);
  const energy = () => window.gcEnergyGet ? gcEnergyGet() : 100;
  let pop = null, raf = 0, g = null, tour = null, note = '';
  function ensure() {
    if (pop) return;
    pop = document.createElement('div'); pop.className = 'pop'; pop.id = 'armPop'; pop.style.zIndex = 9400; document.body.appendChild(pop);
    pop.addEventListener('click', e => { if (e.target === pop && !g) { close(); return } const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a) });
  }
  const card = h => { pop.innerHTML = '<div class="popCard" style="max-width:380px"><h2>💪 Arm wrestling <button class="x" data-a="x">Close</button></h2>' + (note ? '<div style="background:#2b5240;border-radius:8px;padding:8px;margin-bottom:8px;font-size:13px">' + note + '</div>' : '') + h + '</div>' };
  const btn = (a, t, on) => '<button data-a="' + a + '"' + (on === false ? ' disabled style="opacity:.45;display:block;width:100%;margin:4px 0;text-align:left"' : ' style="display:block;width:100%;margin:4px 0;text-align:left"') + '>' + t + '</button>';
  function menu() {
    const d = load(), done = d.tour === today(), en = energy();
    let h = '<div style="font-size:13px;opacity:.9">Friendly matches only: no betting, good sportsmanship. 💪 Strength level ' + str() + ' helps, but timing wins. Energy: ' + Math.round(en) + '%</div><h3 style="margin:10px 0 2px">Challengers</h3>';
    for (const k of FREE) { const n = NPC[k]; h += btn('m:' + k, n[2] + ' ' + n[0] + ' · strength ' + n[1] + (d.beat[k] ? ' · beaten ×' + d.beat[k] : ''), en >= EN) }
    h += '<h3 style="margin:10px 0 2px">🏆 Gym tournament</h3><div style="font-size:12px;opacity:.85">3 rounds, entry $' + ENTRY + ', once a day. $60 for the title, $20 for the final.</div>'
      + btn('t', done ? 'Come back tomorrow for the next tournament' : '🏆 Enter the tournament ($' + ENTRY + ')', !done && funds() >= ENTRY && en >= EN * 3);
    card(h);
  }
  function open() { ensure(); note = ''; tour = null; g = null; paused = true; menu(); pop.style.display = 'flex' }
  function close() { cancelAnimationFrame(raf); g = null; tour = null; paused = false; if (pop) pop.style.display = 'none' }
  function act(a) {
    if (a === 'x') { close(); return }
    if (a === 'menu') { note = ''; tour = null; menu(); return }
    if (a.startsWith('m:')) { start(a.slice(2)); return }
    if (a === 't') { const d = load(); if (d.tour === today() || funds() < ENTRY) return; d.tour = today(); save(d); missionReward -= ENTRY; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + funds().toLocaleString(); tour = { r: 0 }; note = 'Entry paid. Good luck!'; start(TOUR[0]); return }
    if (a === 'push') { push(); return }
    if (a === 'shake' || a === 'gloat') { sport(a === 'shake'); return }
    if (a === 'next') { tour.r++; note = ''; start(TOUR[tour.r]); }
  }
  // ---------- the match ----------
  function start(k) {
    if (energy() < EN) { note = 'You are too tired. Rest and eat first.'; menu(); return }
    try { gcEnergyAdd(-EN) } catch (e) {}
    const n = NPC[k], s = str();
    g = { k, n, bar: 50, t0: performance.now(), last: performance.now(), z0: 0, z1: 0, mt: performance.now(), msg: 'Grip, steady... GO!', hits: 0, miss: 0, end: 0, w: .26 + Math.min(.12, s * .006), pw: 9 + s * .5 + 0, pull: 2.4 + n[1] * .85 };
    newZone(); ae('stat', 'arm_matches', 1); draw(); loop();
  }
  function newZone() { const c = .2 + Math.random() * .6; g.z0 = Math.max(0, c - g.w / 2); g.z1 = Math.min(1, c + g.w / 2); g.mt = performance.now() }
  const mpos = () => { const f = ((performance.now() - g.mt) / 1000 / 1.3) % 2; return f < 1 ? f : 2 - f };
  function push() {
    if (!g || g.end) return; const p = mpos();
    if (p >= g.z0 && p <= g.z1) { g.bar = Math.min(100, g.bar + g.pw); g.hits++; g.msg = pk(['Strong push!', 'You are gaining!', 'Nice timing!']); try { gcSfx('door') } catch (e) {} }
    else { g.bar = Math.max(0, g.bar - 5); g.miss++; g.msg = 'Slipped! Find the green zone.' }
    newZone(); check();
  }
  function check() { if (g.bar >= 100) fin(true); else if (g.bar <= 0) fin(false) }
  function loop() {
    cancelAnimationFrame(raf);
    const f = () => { if (!g || g.end) return; const now = performance.now(), dt = Math.min(.1, (now - g.last) / 1000); g.last = now; g.bar = Math.max(0, g.bar - g.pull * dt);
      if (now - g.t0 > 40000) { fin(g.bar > 50); return } check(); if (!g || g.end) return;
      const m = document.getElementById('armMark'), b = document.getElementById('armBar'); if (m) m.style.left = 'calc(' + mpos() * 100 + '% - ' + mpos() * 6 + 'px)'; if (b) b.style.width = g.bar + '%'; raf = requestAnimationFrame(f) };
    raf = requestAnimationFrame(f);
  }
  function draw() {
    const n = g.n;
    card('<h3 style="margin:6px 0">' + n[2] + ' vs ' + n[0] + (tour ? ' · round ' + (tour.r + 1) + ' of 3' : '') + '</h3><div style="font-size:12px;opacity:.85">' + g.msg + '</div>'
      + '<div style="height:16px;background:#7a2a2a;border:2px solid #fff;border-radius:8px;margin:8px 0;overflow:hidden"><div id="armBar" style="height:100%;width:' + g.bar + '%;background:#2f9e4a"></div></div><div style="font-size:11px;display:flex;justify-content:space-between"><span>Them</span><span>You</span></div>'
      + '<div style="position:relative;height:30px;background:#1a2230;border:2px solid #fff;border-radius:8px;margin:8px 0;overflow:hidden"><div style="position:absolute;top:0;bottom:0;left:' + g.z0 * 100 + '%;width:' + (g.z1 - g.z0) * 100 + '%;background:#2f9e4a"></div><div id="armMark" style="position:absolute;top:0;bottom:0;width:6px;background:#fff"></div></div>'
      + '<button data-a="push" style="width:100%;padding:16px;font-weight:900;font-size:18px">PUSH!</button>');
    // the zone and message change on each tap, so redraw after every push (cheap)
    pop.querySelector('[data-a=push]').addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); push(); if (g && !g.end) draw() }, { once: true });
  }
  function fin(win) {
    g.end = 1; cancelAnimationFrame(raf); const d = load(), k = g.k, n = g.n; g.win = win;
    if (win) { d.beat[k] = (d.beat[k] || 0) + 1; ae('stat', 'arm_wins', 1); try { window.gcStrengthXP && gcStrengthXP(4 + Math.round(n[1] / 2)) } catch (e) {} }
    save(d);
    card('<h3>' + (win ? '🎉 You won!' : 'So close!') + '</h3><p style="font-size:14px">' + (win ? n[0] + ' grins and rubs a sore wrist. “Good arm.”' : n[0] + ' wins this one. “Nice try. Train and come back.”') + '</p>'
      + btn('shake', '🤝 Shake hands: “Great match!”') + btn('gloat', win ? '😏 Gloat about it' : '😤 Complain about it'));
  }
  function sport(kind) {
    const win = g.win; let out = '';
    if (kind) { ae('stat', 'sportsmanship', 1); out = '🤝 Good sportsmanship. Everyone around nods.' } else out = pk(['People look away. Winning is better when you are kind about it.', 'That did not feel great. Next time, shake hands.']);
    g = null;
    if (tour) {
      if (win && tour.r < TOUR.length - 1) { note = out + ' On to round ' + (tour.r + 2) + '.'; card(btn('next', '➡️ Round ' + (tour.r + 2) + ': ' + NPC[TOUR[tour.r + 1]][0])); return }
      const final = tour.r === TOUR.length - 1, prize = win && final ? 60 : (tour.r === TOUR.length - 1 ? 20 : 0);
      if (prize) { missionReward += prize; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + funds().toLocaleString(); try { window.cpDirty && cpDirty(); gcSfx('cash') } catch (e) {} }
      if (win && final) { ae('stat', 'arm_tourney', 1); out += ' 🏆 You are the gym champion! Prize: $60.' } else if (final) out += ' You reached the final. Prize: $20.'; else out += ' You are out of the tournament. Thanks for playing.';
      tour = null;
    }
    note = out; menu();
  }
  window.gcArm = { open };
})();
