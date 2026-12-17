// ================= v312 INK POUR: pour two tins of ink, stopping at the line =================
// window.gcInk(ok): HOLD POUR to fill the tin, let go inside the green band at the top. Over the line spills ink:
// heat goes up and the tin empties. Two tins fill the job. Each tin pours at a different speed. STEP BACK leaves it.
(() => {
  window.gcInk = ok => {
    if (document.getElementById('etModal')) return;
    let level = 0, tin = 0, pouring = false, last = 0, raf = 0, msg = '', rate = 34 + Math.random() * 20;
    const LO = 82, HI = 94;   // the green band, in percent
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 18px;margin:4px;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🛢️ Take the ink</h3>' +
      '<p style="margin:0 0 10px">How it works: hold POUR to fill the tin. Let go while the ink is inside the green band. Too much spills.</p>' +
      '<div style="position:relative;width:110px;height:180px;margin:0 auto;background:#1e2b3d;border-radius:6px;overflow:hidden">' +
      '<div style="position:absolute;left:0;right:0;bottom:' + LO + '%;height:' + (HI - LO) + '%;background:#2e8b57;opacity:.6"></div>' +
      '<div data-l style="position:absolute;left:0;right:0;bottom:0;background:#0b0b12"></div></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="pour" style="' + btn + 'width:100%;margin:0 0 8px;min-height:64px;background:#2f6fd6">HOLD TO POUR</button>' +
      '<button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const stop = () => {
      if (!pouring) return; pouring = false;
      if (level >= LO && level <= HI) {
        tin++; level = 0; rate = 34 + Math.random() * 20; msg = '';
        if (window.gcSfx) gcSfx('ding');
        if (tin === 2) { close(); if (window.achEvent) achEvent('stat', 'ink_wins', 1); ok(); }
      } else if (level > HI) { spill(); }
      else msg = 'Not full enough. Keep pouring.';
    };
    const spill = () => { pouring = false; level = 0; msg = '💥 Ink everywhere. The tin is empty again.'; window.gcStory.addHeat(3); if (window.gcSfx) gcSfx('buzz'); };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 50) / 1000; last = now;
      if (pouring) { level += rate * dt; if (level > 100) spill(); }
      q('[data-l]').style.height = Math.min(level, 100) + '%';
      q('[data-s]').textContent = msg || 'Tin ' + (tin + 1) + ' of 2';
      raf = requestAnimationFrame(move);
    };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      if (b.dataset.a === 'pour') { pouring = true; msg = ''; }
    };
    box.onpointerup = box.onpointercancel = stop;
    document.body.appendChild(box); raf = requestAnimationFrame(move);
  };
})();
