// ================= v258 STORY PATH: a clear path of chapters and goals in Story mode, with free play any time =================
// One goal at a time shows under the heat line (🎯 ...). Tap it (or the heat line) for the Story Path: three acts, done ✅, current ▶ with a hint, later 🔒.
// FREE PLAY: nothing is forced. Ignore the goal and do anything (jobs, fishing, flying, churches, smuggling); heat, the Mark, checkpoints,
// safe houses and the network all keep working. The goal only moves when you happen to do its thing. You can hide the goal line.
// Each goal pays a small reward, each act a bigger one plus a story card. Goals count actions done while the goal is active;
// "reach" goals (network size) count what you already have.
// Saved in gc_story_<id>: ps (step index), pc (count for the current step), ph (goal line hidden). Stats: story_goals, story_acts, regime_escapes.
(() => {
  const G = () => window.gcStory;
  if (!G()) return;
  const $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  // [title, hint, stats (any of them counts), target, reach?]
  const ACTS = [
    { name: 'Act 1: Left Behind', pay: 300, end: ['🕯️ Not alone', 'Three families, a basement and one Bible passed from hand to hand. Somewhere above you, the Accord is counting the unmarked. Down here, people are singing quietly.'], steps: [
      ['Share the hope you found', 'Help someone in need, or chat with a cashier, then choose Share the gospel.', ['gospel_talks'], 1],
      ['Pray with someone', 'In a conversation, choose Pray with them.', ['needy_prayed', 'cashier_prayed', 'patients_prayed'], 1],
      ['Find a church', 'Walk up to a church on the map and open its door.', ['church_doors', 'churches_joined'], 1],
      ['Grow your network to 3', 'Everyone you reach can join the underground church. Keep sharing, praying and delivering Bibles.', ['network_size'], 3, 1],
      ['Find a safe house', 'Look for a door marked with a chalk fish near a road, then tap Knock.', ['safehouses_found'], 1]] },
    { name: 'Act 2: The Underground', pay: 600, end: ['📖 The network holds', 'Bibles cross borders in seat cushions and grain sacks. Papers pass. Caches stay full. The Accord has noticed the pattern, and the broadcasts are getting angrier.'], steps: [
      ['Get forged papers', 'Knock at a safe house and buy forged papers. They usually pass a scan.', ['papers_bought'], 1],
      ['Deal with a checkpoint', 'Where the heat is high, a checkpoint appears on the road. Stop for the scan or turn off before it.', ['checkpoints_passed', 'checkpoints_avoided'], 1],
      ['Open a supply cache', 'At 5 believers, crates under green tarps appear near roads. Walk up and tap Open cache.', ['caches_opened'], 1],
      ['Deliver 5 Bibles', 'MENU > Bible smuggling. Use the hidden compartment if you can.', ['smug_deliver'], 5],
      ['Warn the line', 'Walk up to the line at an Accord loyalty center and tap Warn the line. Then leave fast.', ['line_warnings'], 1]] },
    { name: 'Act 3: The Crackdown', pay: 1000, end: ['🔥 Still standing', 'The Accord tightened its grip, and the church grew anyway. From here the story is yours. Intel will keep coming, every choice changes what happens next, and the Accord will push back harder as you grow.'], steps: [
      ['Grow your network to 25', 'Keep reaching people. Warning the line at loyalty centers is the fastest way, and the riskiest.', ['network_size'], 25, 1],
      ['Lose a regime pursuit', 'When enforcers chase you, lose them, or get to a safe house or a believer who will hide you.', ['regime_escapes', 'regime_hides'], 1],
      ['Help 3 people turn from the Mark', 'Warn the line at loyalty centers.', ['line_turned'], 3],
      ['Deliver 50 Bibles', 'MENU > Bible smuggling.', ['smug_deliver'], 50],
      ['Join 3 churches', 'Visit churches and join their family.', ['churches_joined'], 3]] }
  ];
  const FLAT = []; ACTS.forEach((a, ai) => a.steps.forEach((s, si) => FLAT.push({ a: ai, i: si, t: s[0], h: s[1], st: s[2], n: s[3], reach: !!s[4] })));
  const S = () => { const s = G().get(); s.ps = s.ps || 0; s.pc = s.pc || 0; return s };
  const cur = () => FLAT[S().ps] || null;
  const story = () => G().story();
  const pay = n => { try { missionReward += n; const f = $('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); if (window.cpDirty) window.cpDirty() } catch (e) {} };
  function reachVal(st) { const s = S(); if (st === 'network_size') return s.net || 0; try { return gcStat(st) || 0 } catch (e) { return 0 } }
  function count() { const c = cur(); if (!c) return 0; return c.reach ? Math.max(...c.st.map(reachVal)) : S().pc }

  // ---------- goal line on screen
  const top = $('top'); let line = null;
  if (top) {
    line = document.createElement('div'); line.id = 'etGoal';
    line.style.cssText = 'cursor:pointer;font-size:13px;pointer-events:auto;padding:6px 0;touch-action:manipulation;max-width:100%;white-space:normal;line-height:1.3';
    line.onclick = panel; ['pointerdown', 'touchstart'].forEach(t => line.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    top.appendChild(line);
  }
  function draw() {
    if (!line) return;
    const s = S(), c = cur();
    if (!story() || !s.seen || s.ph) { line.textContent = ''; line.style.display = 'none'; return }
    line.style.display = 'block';
    line.textContent = c ? '🎯 ' + c.t + (c.n > 1 ? ' (' + Math.min(count(), c.n) + '/' + c.n + ')' : '') : '🎯 ' + (window.gcOps ? gcOps.line() : 'Watch for intel');
  }

  // ---------- progress
  function advance() {
    const s = S(), c = cur(); if (!c || count() < c.n) return;
    const actDone = !FLAT[s.ps + 1] || FLAT[s.ps + 1].a !== c.a;
    s.ps++; s.pc = 0; ae('stat', 'story_goals', 1); pay(100); sfx('cash');
    if (actDone) {
      const A = ACTS[c.a]; pay(A.pay); ae('stat', 'story_acts', 1); G().save(); draw();
      G().modal('<div style="opacity:.6;font-size:12px">' + A.name + ' complete</div><h2 style="margin:4px 0 10px">' + A.end[0] + '</h2><p>' + A.end[1] + '</p><p style="opacity:.8">Reward: $' + (A.pay + 100) + '</p>',
        [['Continue', () => { G().close(); const n = cur(); if (n) sy('▶ ' + ACTS[n.a].name + '. 🎯 ' + n.t) }, true]]);
    } else { G().save(); draw(); const n = cur(); sy('✅ ' + c.t + ' (+$100). Next 🎯 ' + n.t + '.') }
    setTimeout(advance, 50);   // a reach goal might already be met
  }
  const prev = window._ach;
  window._ach = function (n, a, b) {
    if (prev) prev(n, a, b);
    try {
      if (!story() || typeof a !== 'string') return;
      const c = cur(); if (!c || !c.st.includes(a)) return;
      if (!c.reach && n === 'stat') { S().pc += Math.max(1, +b || 1); G().save() }
      draw(); advance();
    } catch (e) {}
  };

  // ---------- the Story Path panel
  function panel() {
    if (!story()) return G().openPanel();
    const s = S(); let html = '<h2 style="margin:0 0 6px">🗺️ Story Path</h2><p style="opacity:.8;font-size:13px;margin:0 0 8px">Follow the goals, or play however you like. Everything you do in the world still counts, and the next goal waits for you.</p>';
    let k = 0;
    ACTS.forEach(A => {
      html += '<div style="font-weight:800;margin-top:10px;color:#e6c35c">' + A.name + '</div><ul style="margin:4px 0;padding-left:18px;font-size:14px">';
      A.steps.forEach(st => {
        const idx = k++, done = idx < s.ps, now = idx === s.ps;
        html += '<li style="margin-bottom:4px;list-style:none;margin-left:-16px">' + (done ? '✅ ' : now ? '▶ ' : '🔒 ') + (now ? '<b>' + st[0] + '</b>' + (st[3] > 1 ? ' (' + Math.min(count(), st[3]) + '/' + st[3] + ')' : '') + '<br><span style="opacity:.8;font-size:13px">' + st[1] + '</span>' : '<span style="opacity:' + (done ? .7 : .45) + '">' + st[0] + '</span>') + '</li>';
      });
      html += '</ul>';
    });
    if (!cur()) html += '<p>🎉 All three acts are done. The story keeps going with endless operations.</p>';
    if (window.gcOps) html += gcOps.panelHtml();
    G().modal(html, [[s.ph ? 'Show goal on screen' : 'Hide goal on screen', () => { s.ph = s.ph ? 0 : 1; G().save(); draw(); G().close() }], ['Story settings', () => G().openPanel()], ['Close', () => G().close(), true]]);
  }
  window.gcStoryPath = { panel, cur, count };

  // ---------- regime escapes (a regime chase that ends without jail)
  let wasRegime = 0, t = 0;
  function loop() {
    requestAnimationFrame(loop);
    try {
      const N = window.gcNPC, w = N && N.POL ? N.POL.wanted : 0;
      if (w > 0 && window.gcLastCrime === 'regime') wasRegime = 1;
      else if (wasRegime && !(w > 0)) { wasRegime = 0; setTimeout(() => { if (story() && !(window.gcJailed && gcJailed())) { ae('stat', 'regime_escapes', 1); if (Date.now() - (S().lastHide || 0) > 5000) sy('🏃 You slipped away from the enforcers.') } }, 1500) }
      if (++t % 60 === 0) { draw(); advance() }
    } catch (e) {}
  }
  requestAnimationFrame(loop);
  draw();
})();
