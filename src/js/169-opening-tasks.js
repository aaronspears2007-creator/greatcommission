// ================= v356 OPENING TASKS: the first tasks stop all playing as the same hold-while-they-look-away game =================
// Plan: FUTURE_PLANS.md "IDEAS AFTER v338" #3. window.gcOpenTask(title, secs, ok) picks a minigame from the task's name:
//   Knock ...            -> the SECRET KNOCK rhythm game (148-secret-knock.js, copy the pattern back)
//   Ring the small bell  -> one well-timed tap (the clapper swings, tap while it is in the green)
//   Find ... Bible / Search your old desk -> search a dark room (warm or cold hints, 4 searches, then they hear you)
//   Check the trailer seal -> compare the paper with the tag, tap the digit that differs (3 checks)
//   Fix the engine       -> hold to build pressure, let go in the green (twice)
//   anything else        -> the old hold-while-they-look-away game (164-watched-task.js)
// 133-story-opening.js calls gcOpenTask instead of gcWatched. A mistake is heat (gcStory.addHeat) and never ends the task: try again or step back.
// Stats: opening_bell, opening_search, opening_seal, opening_engine, opening_games.
(() => {
  const sfx = n => { try { gcSfx(n) } catch (e) {} };
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const heat = n => { try { window.gcStory.addHeat(n) } catch (e) {} };
  const BOX = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.92);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center;user-select:none;-webkit-user-select:none';
  const BTN = 'border:0;border-radius:10px;font:700 17px system-ui;color:#fff;background:#33455f;width:100%;margin-top:8px;touch-action:manipulation;min-height:48px';
  function shell(title, html) {
    const box = document.createElement('div'); box.id = 'etModal'; box.style.cssText = BOX;   // the story treats this id as busy
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px"></h3>' + html + '<button data-back style="' + BTN + '">Step back</button></div>';
    box.querySelector('h3').textContent = title;
    box.oncontextmenu = e => e.preventDefault();
    const q = s => box.querySelector(s);
    let timer = 0, onKey = null; const offs = [];
    const close = () => { clearInterval(timer); if (onKey) removeEventListener('keydown', onKey); offs.forEach(f => f()); box.remove() };
    const watch = setInterval(() => { try { if (!box.isConnected || window.gcShared.jailed()) { clearInterval(watch); close() } } catch (e) {} }, 500);
    q('[data-back]').onclick = () => { clearInterval(watch); close() };
    document.body.appendChild(box);
    return { box, q, close: () => { clearInterval(watch); close() }, loop: (f, ms) => { timer = setInterval(f, ms) }, key: f => { onKey = f; addEventListener('keydown', onKey) }, off: f => offs.push(f) };
  }
  const win = (stat, ok, ui, delay) => { sfx('ding'); ae('stat', stat, 1); ae('stat', 'opening_games', 1); setTimeout(() => { ui.close(); ok() }, delay) };

  // ---------- the bell: one tap, in the green
  function bell(title, ok) {
    if (document.getElementById('etModal')) return;
    const ui = shell(title, '<p>The clapper swings. Tap RING while it is inside the green, so the bell only whispers.</p><div data-e style="font-size:56px">🔔</div><p data-s style="min-height:24px"></p>' +
      '<div data-t style="position:relative;height:26px;border-radius:13px;background:#1e2b3d;overflow:hidden"><div data-z style="position:absolute;top:0;height:100%;background:#4f8a3a"></div><div data-c style="position:absolute;top:2px;width:6px;height:22px;border-radius:3px;background:#fff"></div></div>' +
      '<button data-ring style="' + BTN + ';min-height:80px;background:#2f6fd6">RING</button>');
    const { q } = ui; let pos = 0, dir = 1, speed = 1.1, zw = 16, zx = 42, misses = 0;
    const setZone = () => { zx = 15 + Math.random() * (70 - zw); q('[data-z]').style.left = zx + '%'; q('[data-z]').style.width = zw + '%' };
    setZone();
    ui.loop(() => { pos += dir * speed * 1.1; if (pos >= 98) { pos = 98; dir = -1 } if (pos <= 0) { pos = 0; dir = 1 } q('[data-c]').style.left = pos + '%' }, 16);
    const ring = () => {
      if (pos >= zx && pos <= zx + zw) { q('[data-s]').textContent = 'A single soft note. Nobody stirs.'; q('[data-e]').textContent = '🔕'; return win('opening_bell', ok, ui, 700) }
      misses++; heat(4); sfx('buzz'); speed = Math.min(2, speed + .15); q('[data-s]').textContent = 'CLANG. Too loud. Somewhere a window opens.'; zw = Math.max(11, zw - 1); setZone();
    };
    q('[data-ring]').onclick = ring;
    ui.key(e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); ring() } });
  }

  // ---------- the search: a dark room, warm or cold hints
  const SPOTS = [['🛏️', 'the bed'], ['📚', 'the shelf'], ['🧰', 'the chest'], ['🕰️', 'the clock'], ['🪑', 'the chair'], ['🧺', 'the basket'], ['🖼️', 'the picture'], ['🗄️', 'the drawer'], ['🧥', 'the coat']];
  function search(title, ok) {
    if (document.getElementById('etModal')) return;
    const bible = /Bible/i.test(title), thing = bible ? 'the Bible' : 'the note';
    const ui = shell(title, '<p>It is dark. Search where you think ' + thing + ' is hidden. Each search tells you warm or cold. You get 4 before they hear you.</p><p data-s style="min-height:44px"></p><div data-g style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"></div><p data-n style="margin:8px 0 0;opacity:.8"></p>');
    const { q } = ui; let at, left, tried;
    const fresh = () => { at = Math.floor(Math.random() * 9); left = 4; tried = {}; draw() };
    const draw = () => {
      q('[data-g]').innerHTML = SPOTS.map((s, i) => '<button data-i="' + i + '" style="' + BTN + ';margin:0;font-size:30px;min-height:64px;background:' + (tried[i] ? '#222c3a;opacity:.55' : '#33455f') + '">' + (tried[i] ? '\u2022' : s[0]) + '</button>').join('');
      q('[data-n]').textContent = 'Searches left: ' + left;
    };
    q('[data-g]').onclick = e => {
      const b = e.target.closest('button[data-i]'); if (!b) return; const i = +b.dataset.i; if (tried[i]) return;
      tried[i] = 1; sfx('click');
      if (i === at) { q('[data-s]').textContent = 'Behind ' + SPOTS[i][1] + ' you feel it: ' + thing + '.'; return win('opening_search', ok, ui, 900) }
      left--;
      const d = Math.max(Math.abs(Math.floor(i / 3) - Math.floor(at / 3)), Math.abs(i % 3 - at % 3));
      q('[data-s]').textContent = SPOTS[i][1].replace(/^./, c => c.toUpperCase()) + ': ' + (d === 1 ? 'warm. You are close.' : 'cold. Nothing here.');
      if (left <= 0) { heat(4); sfx('buzz'); q('[data-s]').textContent = 'A floorboard creaks. Someone heard you. Start again, quietly.'; fresh(); return }
      draw();
    };
    fresh();
  }


  // ---------- the trailer seal: compare the paper with the tag, tap the digit that does not match (3 rounds)
  function seal(title, ok) {
    if (document.getElementById('etModal')) return;
    const ui = shell(title, '<p>The paper says one thing. Check the tag on the trailer. Tap the digit on the TAG that does not match the paper. 3 checks.</p><p data-s style="min-height:24px"></p><div style="opacity:.8">PAPER</div><div data-p style="font:700 30px monospace;letter-spacing:8px;margin:2px 0 10px"></div><div style="opacity:.8">TAG</div><div data-t style="display:flex;gap:6px;justify-content:center;margin-top:4px"></div><p data-n style="opacity:.8"></p>');
    const { q } = ui; let round = 0, bad = 0;
    const next = () => {
      const paper = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)); bad = Math.floor(Math.random() * 6);
      const tag = paper.slice(); tag[bad] = (paper[bad] + 1 + Math.floor(Math.random() * 8)) % 10;
      q('[data-p]').textContent = paper.join('');
      q('[data-t]').innerHTML = tag.map((d, i) => '<button data-i="' + i + '" style="' + BTN + ';width:44px;margin:0;min-height:52px;font:700 24px monospace">' + d + '</button>').join('');
      q('[data-n]').textContent = 'Check ' + (round + 1) + ' of 3';
    };
    q('[data-t]').onclick = e => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      if (+b.dataset.i === bad) { round++; sfx('click'); if (round >= 3) { q('[data-s]').textContent = 'The tag was swapped. You know it now.'; return win('opening_seal', ok, ui, 900) } q('[data-s]').textContent = 'Found it. Check the next one.'; next() }
      else { heat(3); sfx('buzz'); q('[data-s]').textContent = 'That one matches. You stood there too long.' }
    };
    next();
  }

  // ---------- the engine: hold to build pressure, let go in the green (twice)
  function engine(title, ok) {
    if (document.getElementById('etModal')) return;
    const ui = shell(title, '<p>Hold TURN to build pressure. Let go while the needle is in the green. Too far and the engine roars. Do it twice.</p><div data-e style="font-size:56px">\uD83D\uDD27</div><p data-s style="min-height:24px"></p><div style="position:relative;height:26px;border-radius:13px;background:#1e2b3d;overflow:hidden"><div style="position:absolute;top:0;left:62%;width:18%;height:100%;background:#4f8a3a"></div><div style="position:absolute;top:0;left:90%;right:0;height:100%;background:#8a3a3a"></div><div data-c style="position:absolute;top:0;left:0;height:100%;width:0;background:#ffffff66"></div></div><button data-turn style="' + BTN + ';min-height:80px;background:#2f6fd6;touch-action:none">TURN (hold)</button><p data-n style="opacity:.8"></p>');
    const { q } = ui; let v = 0, held = false, got = 0, cool = 0;
    q('[data-n]').textContent = 'Fixed: 0 of 2';
    ui.loop(() => {
      if (cool > 0) { cool -= .05; return }
      if (held) { v += 1.6; if (v >= 100) { v = 100; held = false; heat(3); sfx('buzz'); q('[data-s]').textContent = 'The engine ROARS. Everyone heard that.'; cool = 1; setTimeout(() => { v = 0 }, 1000) } }
      else v = Math.max(0, v - 2.5);
      q('[data-c]').style.width = v + '%';
    }, 50);
    const down = e => { e.preventDefault(); if (cool <= 0) { held = true; q('[data-s]').textContent = '' } };
    const up = () => {
      if (!held) return; held = false;
      if (v >= 62 && v <= 80) { got++; v = 0; sfx('click'); q('[data-n]').textContent = 'Fixed: ' + got + ' of 2'; q('[data-s]').textContent = got < 2 ? 'It catches. Once more.' : 'It turns over. Quiet as a cat.'; if (got >= 2) win('opening_engine', ok, ui, 900) }
      else if (v > 5) { q('[data-s]').textContent = v < 62 ? 'Not enough. It needs more pressure.' : 'Too much. It coughs.'; if (v > 80) heat(2); v = 0 }
    };
    const t = q('[data-turn]'); t.onpointerdown = down; t.onpointerup = t.onpointercancel = t.onpointerleave = up;
    ui.key(e => { if (e.code === 'Space') { e.preventDefault(); if (e.type === 'keydown' && !e.repeat) down(e) } });
    const ku = e => { if (e.code === 'Space') up() }; addEventListener('keyup', ku); ui.off(() => removeEventListener('keyup', ku));
  }

  window.gcOpenTask = (title, secs, ok) => {
    try {
      if (document.getElementById('etModal')) return;
      if (/knock/i.test(title) && window.gcKnock) return gcKnock(() => { ae('stat', 'opening_games', 1); ok() });
      if (/bell/i.test(title)) return bell(title, ok);
      if (/Bible|old desk/i.test(title)) return search(title, ok);
      if (/trailer seal/i.test(title)) return seal(title, ok);
      if (/Fix the engine/i.test(title)) return engine(title, ok);
    } catch (e) {}
    return window.gcWatched(title, secs, ok);
  };
})();
