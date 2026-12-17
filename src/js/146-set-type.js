// ================= v300 SET TYPE: The Press type is set letter by letter, backwards =================
// window.gcType(ok): type reads mirrored on a press, so tap each word's letters from LAST to FIRST. Three words.
// Every third slip smudges a sheet: heat goes up. STEP BACK leaves it for later.
(() => {
  const WORDS = ['GRACE', 'MERCY', 'LIGHT', 'PEACE', 'TRUTH', 'FAITH', 'BREAD', 'SHEPHERD', 'HOPE'];
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  window.gcType = ok => {
    if (document.getElementById('etModal')) return;
    const words = mix(WORDS).slice(0, 3);
    let w = 0, slips = 0, set, tray, msg = '';
    const fresh = () => { set = []; tray = mix([...words[w]]); };
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'min-width:44px;min-height:48px;margin:3px;border:0;border-radius:8px;font:700 20px monospace;color:#fff;background:#33455f';
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🔤 Set the type</h3>' +
        '<p style="margin:0 0 8px">How it works: type prints mirrored, so set the word from its LAST letter to its first.</p>' +
        '<p>Word ' + (w + 1) + ' of 3: <b>' + words[w] + '</b></p>' +
        '<p style="font:700 22px monospace;min-height:28px;background:#1e2b3d;border-radius:6px;padding:8px">' + set.join(' ') + '</p>' +
        tray.map((c, i) => '<button data-i="' + i + '" style="' + btn + '">' + c + '</button>').join('') +
        '<p style="min-height:20px">' + msg + '</p><button data-back style="' + btn + 'font:600 15px system-ui;padding:0 24px">Step back</button></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.back !== undefined) return close();
      const i = +b.dataset.i, word = words[w];
      msg = '';
      if (tray[i] === word[word.length - 1 - set.length]) {
        set.push(tray.splice(i, 1)[0]);
        if (window.gcSfx) gcSfx('click');
        if (!tray.length) {
          if (++w === 3) { close(); if (window.achEvent) achEvent('stat', 'type_sets', 1); return ok(); }
          msg = '✅ Locked in.'; fresh();
        }
      } else if (++slips % 3 === 0) {
        msg = '💥 A sheet smudges and the press clanks.';
        window.gcStory.addHeat(8); if (window.gcSfx) gcSfx('buzz');
      } else msg = '❌ Not that letter.';
      draw();
    };
    fresh(); draw(); document.body.appendChild(box);
  };
})();
