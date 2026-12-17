// ================= v304 STAMP ALIGN: the travel papers need each stamp lined up with its mark =================
// window.gcStamp(ok): nudge the stamp over the dashed circle, then press STAMP. Three family members, three papers.
// A crooked stamp spoils the sheet: heat goes up. STEP BACK leaves it for later.
(() => {
  window.gcStamp = ok => {
    if (document.getElementById('etModal')) return;
    let done = 0, x, y, tx, ty, msg = '';
    const rnd = () => 2 + Math.floor(Math.random() * 7);   // grid 0..10
    const fresh = () => { tx = rnd(); ty = rnd(); do { x = rnd(); y = rnd(); } while (Math.abs(x - tx) + Math.abs(y - ty) < 3); };
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 18px system-ui;color:#fff;background:#33455f;touch-action:manipulation';
    const mark = (a, b, css) => '<div style="position:absolute;left:' + a * 10 + '%;top:' + b * 10 + '%;width:44px;height:44px;margin:-22px;border-radius:50%;' + css + '"></div>';
    const draw = () => {
      box.innerHTML = '<div style="width:min(300px,90vw)"><h3 style="margin:0 0 6px">📄 Stamp the papers</h3>' +
        '<p style="margin:0 0 8px">How it works: move the red stamp exactly onto the dashed circle, then press STAMP.</p>' +
        '<div style="position:relative;height:200px;background:#e8dfc8;border-radius:6px">' + mark(tx, ty, 'border:2px dashed #333') + mark(x, y, 'border:4px solid rgba(170,30,30,.8)') + '</div>' +
        '<p style="min-height:20px">' + (msg || 'Paper ' + (done + 1) + ' of 3') + '</p>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
        '<span></span><button data-a="u" style="' + btn + '">▲</button><span></span>' +
        '<button data-a="l" style="' + btn + '">◀</button><button data-a="s" style="' + btn + ';background:#2f6fd6">STAMP</button><button data-a="r" style="' + btn + '">▶</button>' +
        '<button data-a="back" style="' + btn + ';font-size:14px">Step back</button><button data-a="d" style="' + btn + '">▼</button></div></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      msg = '';
      if (a === 'l') x = Math.max(0, x - 1);
      else if (a === 'r') x = Math.min(10, x + 1);
      else if (a === 'u') y = Math.max(0, y - 1);
      else if (a === 'd') y = Math.min(10, y + 1);
      else if (x === tx && y === ty) {
        if (window.gcSfx) gcSfx('click');
        if (++done === 3) { close(); if (window.achEvent) achEvent('stat', 'stamp_wins', 1); return ok(); }
        fresh(); msg = '✅ Clean. Next paper.';
      } else {
        fresh(); msg = '💥 Crooked. That sheet is spoiled.';
        window.gcStory.addHeat(6); if (window.gcSfx) gcSfx('buzz');
      }
      draw();
    };
    fresh(); draw(); document.body.appendChild(box);
  };
})();
