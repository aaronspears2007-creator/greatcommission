// ================= v311 PAPER STACK: load the paper by dropping each box straight on the pile =================
// window.gcPaper(ok): a box slides side to side above the pile. TAP DROP when it is over the box below. Land it more than
// a third off and the pile slips: that box is lost and heat goes up. Stack 5 and the load is ready. STEP BACK leaves it.
(() => {
  window.gcPaper = ok => {
    if (document.getElementById('etModal')) return;
    const W = 100, BW = 30, NEED = 5;   // track width and box width, in percent
    let pile = [35], x = 0, dir = 1, t = 0, last = 0, raf = 0, msg = '', speed = 38;
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 18px;margin:4px;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">📦 Load the paper</h3>' +
      '<p style="margin:0 0 10px">How it works: tap DROP when the moving box is over the pile. A box that lands far off slips and is lost.</p>' +
      '<div data-f style="position:relative;height:220px;background:#1e2b3d;border-radius:6px;overflow:hidden"></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="drop" style="' + btn + 'width:100%;margin:0 0 8px;min-height:64px;background:#2f6fd6">DROP</button>' +
      '<button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const cube = (left, bottom, c) => '<div style="position:absolute;left:' + left + '%;bottom:' + bottom + 'px;width:' + BW + '%;height:26px;background:' + c + ';border:1px solid #0006;border-radius:3px;box-sizing:border-box"></div>';
    const draw = () => {
      let h = '';
      pile.forEach((l, i) => { h += cube(l, 4 + i * 27, '#c9b27a'); });
      h += cube(x, 4 + pile.length * 27 + 44, '#e8d9a8');
      q('[data-f]').innerHTML = h;
      q('[data-s]').textContent = msg || (pile.length - 1) + ' of ' + (NEED - 1) + ' boxes stacked';
    };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 50) / 1000; last = now;
      x += dir * speed * dt;
      if (x > W - BW) { x = W - BW; dir = -1; } else if (x < 0) { x = 0; dir = 1; }
      draw(); raf = requestAnimationFrame(move);
    };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      if (b.dataset.a !== 'drop') return;
      const off = Math.abs(x - pile[pile.length - 1]);
      if (off > BW / 3) {
        msg = '💥 The box slips off the pile.'; if (pile.length > 1) pile.pop();
        window.gcStory.addHeat(4); if (window.gcSfx) gcSfx('buzz'); return;
      }
      msg = ''; pile.push(x); speed += 5; if (window.gcSfx) gcSfx('ding');
      if (pile.length === NEED) { close(); if (window.achEvent) achEvent('stat', 'paper_wins', 1); ok(); }
    };
    document.body.appendChild(box); raf = requestAnimationFrame(move);
  };
})();
