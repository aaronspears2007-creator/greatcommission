// ================= v269 HIGHLIGHT REEL: Story build step 7b. A few swipeable cards of what happened, with share or save as picture =================
// Events are recorded as the story goes (gc_story_<id>.reel, newest last, at most 14). It opens from the ending, the story panel or the phone.
// A new story starts a new reel. Stats: reels_saved.
(() => {
  const G = () => window.gcStory;
  if (!G()) return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const list = () => { const s = G().get(); if (!Array.isArray(s.reel)) s.reel = []; return s };
  function add(icon, title, text) {
    const s = list(); if (s.reelDone) { s.reel = []; s.reelDone = 0 }
    if (!s.reel.length) { const w = who(); if (w) s.reel.push(w) }   // the reel starts with who you were, even if you are dealt someone new later
    const last = s.reel[s.reel.length - 1]; if (last && last.title === title && last.text === text) return;
    s.reel.push({ icon, title, text });
    while (s.reel.length > 14) s.reel.splice(1, 1);   // keep the first card (who you were)
    G().save();
  }
  function who() { const s = list(), p = s.person, j = p && window.gcPerson ? (gcPerson.PEOPLE.find(x => x.id === p.id) || {}) : {}; return p ? { icon: j.icon || '🪪', title: 'You were dealt', text: p.name + ', ' + String(j.job || '').toLowerCase() + '. ' + p.belief + '.' } : null }
  const cards = () => { const w = who(), l = list().reel; return (w && !l.some(c => c.title === w.title) ? [w] : []).concat(l) };
  function show() {
    const c = cards();
    G().modal('<h2 style="margin:0 0 8px">🎞️ Highlight reel</h2>' + (c.length ? '<div style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;-webkit-overflow-scrolling:touch;padding-bottom:6px">' +
      c.map((x, i) => '<div style="flex:0 0 85%;scroll-snap-align:center;background:#1e2b3d;border-radius:12px;padding:16px;text-align:center"><div style="font-size:40px">' + x.icon + '</div><b>' + esc(x.title) + '</b><p style="margin:8px 0">' + esc(x.text) + '</p><div style="opacity:.5;font-size:12px">' + (i + 1) + ' / ' + c.length + '</div></div>').join('') + '</div><div style="opacity:.6;font-size:12px;text-align:center">Swipe for more</div>' : '<p>Nothing yet. Your story is still being written.</p>'),
      (c.length ? [['Share / save picture', picture, true]] : []).concat([['Close', G().close]]));
  }
  function wrapText(x, t, cx, y, w) { let line = ''; for (const word of String(t).split(' ')) { if (x.measureText(line + word).width > w && line) { x.fillText(line.trim(), cx, y); y += 30; line = '' } line += word + ' ' } x.fillText(line.trim(), cx, y); return y + 30 }
  function draw() {
    const c = cards(), cv = document.createElement('canvas'); cv.width = 720; cv.height = 130 + c.length * 200;
    const x = cv.getContext('2d'); x.fillStyle = '#0d1522'; x.fillRect(0, 0, cv.width, cv.height); x.textAlign = 'center'; x.fillStyle = '#ffd060'; x.font = 'bold 36px system-ui,sans-serif'; x.fillText('Great Commission: my story', 360, 70);
    c.forEach((k, i) => { const top = 110 + i * 200; x.fillStyle = '#1e2b3d'; x.fillRect(30, top, 660, 184); x.fillStyle = '#fff'; x.font = 'bold 26px system-ui,sans-serif'; x.fillText(k.icon + '  ' + k.title, 360, top + 48); x.font = '21px system-ui,sans-serif'; x.fillStyle = '#cfe0ff'; wrapText(x, k.text, 360, top + 92, 610) });
    return cv;
  }
  function picture() {
    draw().toBlob(b => {
      if (!b) return sy('🎞️ Could not make the picture on this device.');
      const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-story.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); sy('🎞️ Picture saved.') };
      ae('stat', 'reels_saved', 1);
      try { const f = new File([b], 'my-story.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(e => { if (e && e.name !== 'AbortError') save() }); return } } catch (e) {}
      save();
    }, 'image/png');
  }
  // close calls and near misses are recorded from the game's own counters
  const prev = window._ach, said = {};
  window._ach = function (n, a, b) {
    if (prev) prev.apply(this, arguments);
    try {
      if (n !== 'stat' || !G().story()) return;
      const E = { danger_slipped: ['😰', 'Close call', 'Someone nearly had you, and looked away.'], vans_misled: ['🪤', 'Wrong number', 'The decoy fooled the locator van.'], relay_promises: ['🤝', 'A promise', 'You promised to look after their family.'], providence: ['🕊️', 'Providence', 'Help came from nowhere at the right moment.'] }[a];
      if (E) add(E[0], E[1], E[2]);
    } catch (e) {}
  };
  (function addApp() {
    const grp = [...document.querySelectorAll('#mnGroups .mg')].find(g => /Me\s*(&amp;|&)/.test((g.querySelector('.mh') || {}).textContent || ''));
    const pg = grp && grp.querySelector('.pg'); if (!pg) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'reelBtn'; b.textContent = '🎞️ Highlight reel';
    b.onclick = () => { const m = document.getElementById('menuPop'); if (m) m.style.display = 'none'; show() }; pg.appendChild(b);
  })();
  window.gcReel = { add, show, cards, draw, end: () => { list().reelDone = 1; G().save() } };
})();
