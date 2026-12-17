// ================= v295 CABLE CONNECT: powering the mast means matching coloured cables to sockets =================
// window.gcCables(ok): tap a cable, then the socket with the same shape and colour. Sockets are shuffled, and reshuffle
// after each good plug. A wrong socket sparks: heat goes up. STEP BACK leaves it for later.
(() => {
  const KINDS = ['🔴', '🟦', '🔶', '🟢', '⭐'];
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  window.gcCables = ok => {
    if (document.getElementById('etModal')) return;
    let cables = mix(KINDS), sockets = mix(KINDS), held = null, done = [], msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'min-height:48px;border-radius:8px;font:24px system-ui;color:#fff;background:#33455f;border:3px solid ';
    const row = (list, type) => '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:8px 0">' +
      list.map(k => '<button data-' + type + '="' + k + '" style="' + btn + (type === 'c' && k === held ? '#fff' : 'transparent') +
        (done.includes(k) ? ';opacity:.25' : '') + '">' + k + '</button>').join('') + '</div>';
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🔌 Mast cables</h3>' +
        '<p style="margin:0">How it works: tap a cable, then the socket that matches it.</p>' +
        '<p style="margin:10px 0 0">Cables</p>' + row(cables, 'c') + '<p style="margin:0">Sockets</p>' + row(sockets, 's') +
        '<p style="min-height:20px">' + (msg || done.length + ' of 5 plugged in') + '</p>' +
        '<button data-back style="' + btn + 'transparent;font-size:15px;padding:0 24px">Step back</button></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.back !== undefined) return close();
      msg = '';
      if (d.c) { if (!done.includes(d.c)) held = d.c; }
      else if (!held) msg = 'Pick a cable first.';
      else if (!done.includes(d.s)) {
        if (d.s === held) {
          done.push(held); held = null; sockets = mix(sockets);
          if (window.gcSfx) gcSfx('click');
          if (done.length === 5) { close(); if (window.achEvent) achEvent('stat', 'cable_wins', 1); return ok(); }
        } else {
          held = null; msg = '💥 Sparks. Someone saw that.';
          window.gcStory.addHeat(5); if (window.gcSfx) gcSfx('buzz');
        }
      }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
