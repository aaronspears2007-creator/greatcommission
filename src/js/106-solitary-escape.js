// ================= v215 SOLITARY ESCAPE: Hard escape from solitary: changing puzzles, sneak past guards, keycard, breaker, exit gate =================
// The solitary complex itself (cell, hallway, guard office, breaker room, exit gate, patrolling guards, getting caught = +15 minutes) lives in 30-jail.js (bundle-07.js).
// This file only holds the three puzzles it opens. Every puzzle is random each time:
//   gcSoloGame('lock', cb)  Code breaker: 4 colours out of 6 (a colour can repeat), 8 guesses. v222: same difficulty as before, but clues are in plain words (✅ right colour in the right spot, 🔄 right colour in the wrong spot) with a How it works box.
//   gcSoloGame('key',  cb)  Guard's drawer lock: watch a 6-step light pattern, then repeat it.
//   gcSoloGame('pow',  cb)  Breaker box: 4x4 lights-out board, press a switch and its neighbours flip; turn them all off.
// cb(true) = solved, cb(false) = failed, cb(null) = closed without finishing. A half-finished 'lock' or 'pow' is kept for this stay (no re-rolling by closing).
// window.gcSoloReset() throws away the saved puzzles (called when a new solitary stay or a new escape attempt starts).
(() => {
  const pk = a => a[Math.floor(Math.random() * a.length)], rnd = n => Math.floor(Math.random() * n);
  let ov = null, keep = {};
  window.gcSoloReset = () => { keep = {}; if (ov) { ov.remove(); ov = null } };
  window.gcSoloBusy = () => !!ov;
  const COL = [['R', '#e5483d', 'Red'], ['B', '#3a7bd5', 'Blue'], ['G', '#2fa35a', 'Green'], ['Y', '#f0c43a', 'Yellow'], ['P', '#9a5bd0', 'Purple'], ['O', '#ee8a2e', 'Orange']];
  const css = 'background:#1b2a3d;color:#fff;border:2px solid #fff;border-radius:16px;padding:14px;width:min(380px,100%);max-height:92vh;overflow:auto;text-align:center;font-family:system-ui,sans-serif';
  const bs = 'border:0;border-radius:10px;font:700 14px system-ui;cursor:pointer;padding:10px 14px;margin:4px;background:#fff;color:#14264f';
  function open(title, tip) {
    if (ov) return null;
    ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9100;background:#000c;display:flex;align-items:center;justify-content:center;padding:12px';
    const box = document.createElement('div'); box.style.cssText = css;
    box.innerHTML = '<div style="font:800 18px system-ui">' + title + '</div><p style="margin:6px 0 8px;font-size:13px;line-height:1.35;opacity:.9">' + tip + '</p><div data-b></div>';
    ov.appendChild(box); ov.addEventListener('pointerdown', e => e.stopPropagation()); document.body.appendChild(ov);
    return box.querySelector('[data-b]');
  }
  const end = (r, cb) => { if (ov) { ov.remove(); ov = null } try { cb(r) } catch (e) { console.warn(e) } };
  const dot = (c, s) => '<span style="display:inline-block;width:' + s + 'px;height:' + s + 'px;border-radius:50%;background:' + c + ';border:2px solid #fff4"></span>';

  // ---------- 1. code breaker (v222: same rules as v215, clearer wording and a built-in example) ----------
  function lock(cb) {
    const MAX = 8;
    const S = keep.lock || (keep.lock = { code: [rnd(6), rnd(6), rnd(6), rnd(6)], hist: [], help: 1 });
    const body = open('Cell lock', 'The lock hides a secret code of <b>4 colours</b> (a colour can be used more than once). Pick 4 colours and press <b>Try this code</b>. The lock tells you how close you are. The code is new every time.');
    if (!body) return; let cur = [];
    const clue = f => f[0] === 4 ? '<b style="color:#7dff9a">✅ All 4 right!</b>' : (f[0] + f[1] === 0 ? '<span style="opacity:.8">✖ none of these colours</span>'
      : (f[0] ? '✅ ' + f[0] + ' right spot' : '') + (f[0] && f[1] ? '<br>' : '') + (f[1] ? '🔄 ' + f[1] + ' wrong spot' : ''));
    const draw = () => {
      const row = (g, fb, n) => '<div style="display:flex;align-items:center;gap:6px;margin:3px 0;padding:4px 6px;background:#0003;border-radius:10px"><span style="width:18px;font-size:11px;opacity:.7">' + n + '</span>'
        + g.map(i => dot(COL[i][1], 24)).join('') + '<span style="margin-left:6px;flex:1;text-align:left;font-size:12px;line-height:1.25">' + clue(fb) + '</span></div>';
      const help = '<details data-h' + (S.help ? ' open' : '') + ' style="text-align:left;font-size:12px;line-height:1.4;background:#0003;border-radius:10px;padding:6px 10px;margin-bottom:8px"><summary style="cursor:pointer;font-weight:700">How it works</summary>'
        + '<div style="margin-top:4px"><b>✅ right spot</b> = a right colour in the right place.<br><b>🔄 wrong spot</b> = a right colour, but in a different place.<br>Nothing shown = that colour is not in the code.</div>'
        + '<div style="margin-top:6px;opacity:.9">Example: if the secret is ' + [0, 1, 2, 3].map(i => dot(COL[i][1], 14)).join(' ') + ' and you try ' + [0, 2, 1, 4].map(i => dot(COL[i][1], 14)).join(' ') + ', you get <b>✅ 1</b> (Red is in the right spot) and <b>🔄 2</b> (Blue and Green are in the code but swapped). Purple is not in the code.</div>'
        + '<div style="margin-top:6px;opacity:.9">Tip: use each try to learn, then swap colours around using the clues.</div></details>';
      const slots = [0, 1, 2, 3].map(i => cur[i] != null ? '<button type="button" data-s="' + i + '" aria-label="Remove ' + COL[cur[i]][2] + '" style="padding:0;border:0;background:none;cursor:pointer">' + dot(COL[cur[i]][1], 32) + '</button>' : '<span style="display:inline-block;width:32px;height:32px;border-radius:50%;border:2px dashed #fff6"></span>').join('');
      body.innerHTML = help
        + (S.hist.length ? S.hist.map((h, n) => row(h.g, h.f, n + 1)).join('') : '<div style="font-size:12px;opacity:.75;margin:4px 0">No tries yet. Pick your first 4 colours below.</div>')
        + '<div style="margin:10px 0 4px;font-size:12px;opacity:.85">Your try ' + (S.hist.length + 1) + ' (tap a colour to remove it):</div>'
        + '<div style="margin:4px 0 8px;min-height:34px;display:flex;justify-content:center;gap:8px">' + slots + '</div>'
        + '<div>' + COL.map((c, i) => { const used = false; return '<button type="button" data-c="' + i + '" aria-label="' + c[2] + '" style="width:46px;height:52px;border-radius:12px;border:2px solid #fff;margin:3px;background:' + c[1] + ';color:#000;font:800 11px system-ui;opacity:' + (used ? .3 : 1) + ';display:inline-flex;align-items:flex-end;justify-content:center;padding-bottom:3px">' + c[2] + '</button>' }).join('') + '</div>'
        + '<div style="font-size:12px;margin:4px 0">Tries left: <b>' + (MAX - S.hist.length) + '</b> of ' + MAX + '</div>'
        + '<button type="button" data-ok style="' + bs + ';opacity:' + (cur.length === 4 ? 1 : .4) + '">Try this code</button><button type="button" data-del style="' + bs + ';background:#3a4a60;color:#fff">Undo</button><button type="button" data-x style="' + bs + ';background:#3a4a60;color:#fff">Step away</button>';
      body.querySelector('[data-h]').ontoggle = e => { S.help = e.target.open ? 1 : 0 };
      body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const i = +b.dataset.c; if (cur.length < 4) { cur.push(i); draw() } });
      body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { cur.splice(+b.dataset.s, 1); draw() });
      body.querySelector('[data-del]').onclick = () => { cur.pop(); draw() };
      body.querySelector('[data-x]').onclick = () => end(null, cb);
      body.querySelector('[data-ok]').onclick = () => {
        if (cur.length < 4) return;
        let bl = 0; const cc = [0, 0, 0, 0, 0, 0], gc = [0, 0, 0, 0, 0, 0];
        for (let i = 0; i < 4; i++) { if (cur[i] === S.code[i]) bl++; else { cc[S.code[i]]++; gc[cur[i]]++ } }
        let wh = 0; for (let i = 0; i < 6; i++) wh += Math.min(cc[i], gc[i]);
        S.hist.push({ g: cur.slice(), f: [bl, wh] }); cur = []; S.help = 0;
        if (bl === 4) { delete keep.lock; end(true, cb) }
        else if (S.hist.length >= MAX) { delete keep.lock; end(false, cb) }
        else draw();
      };
    };
    draw();
  }

  // ---------- 2. light pattern ----------
  function key(cb) {
    const body = open('Drawer lock', 'Watch the lights, then repeat the pattern. One wrong press and the drawer rattles.');
    if (!body) return;
    const PADS = ['#e5483d', '#3a7bd5', '#2fa35a', '#f0c43a'], seq = Array.from({ length: 6 }, () => rnd(4)); let busy = true, pos = 0, dead = false;
    body.innerHTML = '<div data-g style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:240px;margin:6px auto">' + PADS.map((c, i) => '<button type="button" data-p="' + i + '" aria-label="Light ' + (i + 1) + '" style="height:90px;border:3px solid #fff;border-radius:14px;background:' + c + ';opacity:.35"></button>').join('') + '</div><div data-s style="font-size:13px;min-height:18px">Watch…</div><button type="button" data-x style="' + bs + ';background:#3a4a60;color:#fff">Step away</button>';
    const pads = [...body.querySelectorAll('[data-p]')], say = body.querySelector('[data-s]');
    const flash = (i, ms) => { pads[i].style.opacity = 1; setTimeout(() => { if (pads[i]) pads[i].style.opacity = .35 }, ms) };
    body.querySelector('[data-x]').onclick = () => { dead = true; end(null, cb) };
    seq.forEach((p, n) => setTimeout(() => { if (!dead) flash(p, 420) }, 900 + n * 650));
    setTimeout(() => { if (!dead) { busy = false; say.textContent = 'Your turn: repeat all 6.' } }, 900 + seq.length * 650);
    pads.forEach(b => b.onclick = () => {
      if (busy || dead) return; const i = +b.dataset.p; flash(i, 160);
      if (i !== seq[pos]) { dead = true; setTimeout(() => end(false, cb), 250); return }
      if (++pos >= seq.length) { dead = true; setTimeout(() => end(true, cb), 250) } else say.textContent = pos + ' / ' + seq.length;
    });
  }

  // ---------- 3. breaker box (4x4 lights-out) ----------
  function pow(cb) {
    let S = keep.pow; if (!S) { const g = Array(16).fill(0), tog = i => { const x = i % 4, y = (i / 4) | 0; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && a < 4 && b >= 0 && b < 4) g[b * 4 + a] ^= 1 } };
      do { g.fill(0); const n = 9 + rnd(4); for (let k = 0; k < n; k++) tog(rnd(16)) } while (g.every(v => !v)); S = keep.pow = { start: g.slice(), g, moves: 0 } }
    const body = open('Breaker box', 'Each switch also flips the ones next to it (up, down, left, right). Turn every switch OFF to cut the power. The board is new every time.');
    if (!body) return;
    const draw = () => {
      body.innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,56px);gap:7px;justify-content:center;margin:6px 0">' + S.g.map((v, i) => '<button type="button" data-i="' + i + '" aria-label="Switch ' + (i + 1) + (v ? ' on' : ' off') + '" style="height:56px;border-radius:10px;border:2px solid #fff;background:' + (v ? '#ffd24a' : '#26323f') + ';color:' + (v ? '#000' : '#789') + ';font:800 12px system-ui">' + (v ? 'ON' : 'off') + '</button>').join('') + '</div>'
        + '<div style="font-size:12px">Presses: ' + S.moves + '</div><button type="button" data-r style="' + bs + '">Reset board</button><button type="button" data-x style="' + bs + ';background:#3a4a60;color:#fff">Step away</button>';
      body.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        const i = +b.dataset.i, x = i % 4, y = (i / 4) | 0;
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, c = y + dy; if (a >= 0 && a < 4 && c >= 0 && c < 4) S.g[c * 4 + a] ^= 1 }
        S.moves++; if (S.g.every(v => !v)) { delete keep.pow; end(true, cb) } else draw();
      });
      body.querySelector('[data-r]').onclick = () => { S.g = S.start.slice(); S.moves = 0; draw() };
      body.querySelector('[data-x]').onclick = () => end(null, cb);
    };
    draw();
  }
  window.gcSoloGame = (k, cb) => { try { (k === 'lock' ? lock : k === 'key' ? key : pow)(cb) } catch (e) { console.warn('[solo game]', e) } };
})();
