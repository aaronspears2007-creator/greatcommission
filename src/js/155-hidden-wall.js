// ================= v309 HIDDEN WALL: The Haven's walls are a board-fitting puzzle =================
// window.gcWall(ok): each board has a mark on both edges. Fit all five so touching marks match, from the old beam to the corner post.
// A wrong board knocks loudly (heat +4). TAKE ONE BACK and STEP BACK are always there.
(() => {
  window.gcWall = ok => {
    if (document.getElementById('etModal')) return;
    const marks = ['●', '▲', '■', '◆', '★', '✚'].sort(() => Math.random() - .5);   // six different joints, so only one order fits
    const boards = [0, 1, 2, 3, 4].map(i => ({ l: marks[i], r: marks[i + 1] })), shuffled = [...boards].sort(() => Math.random() - .5);
    const laid = []; let msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'display:block;width:100%;min-height:44px;margin:5px 0;border:0;border-radius:8px;font:600 17px system-ui;color:#fff;background:';
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🔨 The false wall</h3><p style="margin:0 0 8px">How it works: tap the boards in order. Touching edges must have the same mark. Start at the old beam.</p>' +
        '<p style="margin:6px 0;font-size:16px">Beam ' + marks[0] + ' ' + laid.map(b => '[' + b.l + ' ' + b.r + ']').join('') + '</p><p style="margin:0 0 6px;opacity:.8">Corner post: ' + marks[5] + '</p>' +
        shuffled.map((b, i) => laid.includes(b) ? '' : '<button data-i="' + i + '" style="' + btn + '#6b4a2b">' + b.l + ' ━━━━ ' + b.r + '</button>').join('') +
        (laid.length ? '<button data-a="undo" style="' + btn + '#33455f">Take one back</button>' : '') +
        '<button data-a="back" style="' + btn + 'transparent">Step back</button><p style="min-height:20px">' + msg + '</p></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      msg = '';
      if (b.dataset.a === 'undo') laid.pop();
      else {
        const p = shuffled[+b.dataset.i], need = laid.length ? laid[laid.length - 1].r : marks[0];
        if (p.l !== need) { msg = '💥 It does not fit. The knock carries down the street.'; window.gcStory.addHeat(4); if (window.gcSfx) gcSfx('buzz'); }
        else { laid.push(p); if (window.gcSfx) gcSfx('ding'); if (laid.length === 5) { close(); if (window.achEvent) achEvent('stat', 'wall_wins', 1); return ok(); } }
      }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
