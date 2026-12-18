// ================= v316 LAST GOAL TASKS: the last three hold buttons in the goals are now minigames =================
// gcHome(ok): Bring him home. gcBags(ok): Invite them. gcCurtains(ok): Welcome them in. STEP BACK leaves it for later.
(() => {
  const btn = 'min-height:56px;border:0;border-radius:8px;font:600 16px system-ui;color:#fff;background:#33455f;margin:4px;padding:0 12px;touch-action:manipulation';
  const b = (k, t, bg) => '<button data-k="' + k + '" style="' + btn + (bg ? ';background:' + bg : '') + '">' + t + '</button>';
  const mix = a => a.map(x => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map(x => x[1]);
  const heat = () => { window.gcStory.addHeat(4); if (window.gcSfx) gcSfx('buzz'); };
  function open(title, how) {
    if (document.getElementById('etModal')) return null;
    const box = document.createElement('div'); box.id = 'etModal';
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;background:rgba(5,10,16,.92);display:flex;color:#eee;font:15px system-ui;text-align:center';
    box.innerHTML = '<div style="width:min(340px,92vw);margin:auto"><h3>' + title + '</h3><p>How it works: ' + how + '</p><p data-s></p><div data-g></div>' + b('back', 'Step back') + '</div>';
    const g = { box, timers: [], grid: box.querySelector('[data-g]'), say: t => { box.querySelector('[data-s]').textContent = t; } };
    g.close = () => { g.timers.forEach(clearTimeout); box.remove(); };
    g.later = (f, ms) => g.timers.push(setTimeout(() => (!box.isConnected || window.gcShared.jailed()) ? g.close() : f(), ms));
    g.on = f => { const press = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.k === 'back') g.close(); else f(t.dataset.k); }; let pd = 0; box.onpointerdown = e => { pd = 1; press(e); }; box.onclick = e => { if (pd) { pd = 0; return; } press(e); }; };
    g.win = (ok, stat) => { g.close(); if (window.gcSfx) gcSfx('ding'); if (window.achEvent) achEvent('stat', stat, 1); ok(); };
    document.body.appendChild(box); return g;
  }

  window.gcHome = (ok, title) => {
    const g = open(title || '🐟 Bring him home', 'watch the headlights. Two streets get lit; take the one that stays dark. Three corners to go.'); if (!g) return;
    let n = 0, safe = 0, live = false;
    const draw = lit => { g.grid.innerHTML = ['⬅️ Left', '⬆️ Ahead', '➡️ Right'].map((t, i) => b(i, t, lit === i ? '#d9b23a' : '')).join(''); };
    const corner = msg => {
      live = false; safe = Math.floor(Math.random() * 3); draw(-1); g.say(msg || 'Corner ' + (n + 1) + ' of 3. Watch...');
      const lit = mix([0, 1, 2].filter(i => i !== safe));
      lit.forEach((s, i) => { g.later(() => draw(s), 900 + i * 800); g.later(() => draw(-1), 1400 + i * 800); });
      g.later(() => { live = true; g.say('Which way?'); }, 2400);
    };
    g.on(k => { if (!live) return; if (+k !== safe) { heat(); return corner('🚓 A patrol car. You double back.'); } if (++n === 3) return g.win(ok, 'home_wins'); corner(); });
    corner();
  };

  // v319 Break Them Out
  window.gcJbUniform = ok => gcWatched('👮 Take the uniforms', 4, ok);
  window.gcJbPilot = ok => gcWatched('🛩️ Slip onto the airfield', 3, ok);
  window.gcJbScout = ok => gcWatched('🔭 Count the guards', 5, ok);
  window.gcJbPower = ok => gcBreaker('Cut the jail power', ok);
  window.gcJbCell = ok => gcLockPick(ok, '🔓 Cell lock');
  window.gcJbBoard = ok => gcWatched('🛫 Get everyone aboard', 4, ok);
  window.gcJbHome = ok => gcHome(ok, '🐟 Lead them in');

  window.gcBags = ok => {
    const g = open('👜 Two bags', 'take every ⭐ item and fill the bags to exactly 10 kg.'); if (!g) return;
    const w = mix([[3, 2, 2, 2, 1], [4, 2, 2, 1, 1], [3, 3, 2, 1, 1]])[0];
    const items = mix(['💊 Medicine', '🍼 Baby things', '📄 Papers', '🧥 Coats', '📖 Bible', '📺 Television', '🖼️ Big frame', '🎸 Guitar']
      .map((t, i) => ({ t: (i < 3 ? '⭐ ' : '') + t, w: i < 5 ? w[i] : 2 + Math.floor(Math.random() * 4), star: i < 3, in: false })));
    const draw = () => {
      const kg = items.reduce((s, x) => s + (x.in ? x.w : 0), 0);
      g.say(kg + ' of 10 kg'); g.grid.innerHTML = items.map((x, i) => b(i, x.t + ' · ' + x.w + ' kg', x.in ? '#2f7d4f' : '')).join('') + b('go', 'Zip the bags', '#2f6fd6');
    };
    g.on(k => {
      if (k !== 'go') { items[k].in = !items[k].in; return draw(); }
      const kg = items.reduce((s, x) => s + (x.in ? x.w : 0), 0);
      if (kg === 10 && items.every(x => !x.star || x.in)) return g.win(ok, 'bags_wins');
      heat(); g.say(kg > 10 ? 'The zip bursts. Too heavy.' : kg < 10 ? 'There is room for more.' : 'Something they need is missing.');
    });
    draw();
  };

  window.gcCurtains = ok => {
    const g = open('🕯️ Keep the light in', 'curtains slip open. Tap one to close it before the patrol sees the candle. Hold out for 15 seconds.'); if (!g) return;
    let age = [0, 0, 0, 0], t = 0, gap = 0;   // age counts in quarter seconds
    const draw = () => { g.grid.innerHTML = age.map((a, i) => b(i, a ? (a > 4 ? '⚠️ Open!' : '🕯️ Open') : 'Closed', a ? (a > 4 ? '#b33' : '#d9962a') : '')).join(''); g.say(Math.ceil((60 - t) / 4) + ' seconds left'); };
    const tick = () => {
      t++; age = age.map(a => a ? a + 1 : 0);
      if (--gap <= 0) { const shut = [0, 1, 2, 3].filter(i => !age[i]); if (shut.length) age[mix(shut)[0]] = 1; gap = 4; }
      if (age.some(a => a > 8)) { heat(); age = [0, 0, 0, 0]; t = 0; }
      if (t >= 60) return g.win(ok, 'curtain_wins');
      draw(); g.later(tick, 250);
    };
    g.on(k => { age[k] = 0; draw(); }); draw(); g.later(tick, 250);
  };
})();
