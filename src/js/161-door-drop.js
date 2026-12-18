// ================= v314 DOOR DROP: toss the bundle onto the doormat while the window is dark =================
// window.gcDrop(ok): HOLD to wind up, let go to toss. The power bar picks the distance; land on the mat (random spot
// each house). Let go while the window is lit and someone sees. A miss or being seen adds heat; try again or step back.
(() => {
  window.gcDrop = ok => {
    if (document.getElementById('etModal')) return;
    let p = 0, dir = 1, hold = false, lit = false, timer = 2, last = 0, raf = 0, msg = '';
    const mat = 45 + Math.random() * 35, box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 18px;margin:4px;touch-action:none;user-select:none;-webkit-user-select:none';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">📖 Leave a bundle</h3>' +
      '<p style="margin:0 0 10px">How it works: hold to wind up, let go to toss it onto the mat. Only let go while the window is dark.</p>' +
      '<div data-w style="font-size:30px"></div>' +
      '<div style="position:relative;height:30px;background:#1e2b3d;border-radius:6px"><div style="position:absolute;top:0;bottom:0;background:#8a6a3a;width:14%;left:' + (mat - 7) + '%"></div>' +
      '<div data-m style="position:absolute;top:3px;margin-left:-11px;font-size:19px">📦</div></div><p data-s style="min-height:20px"></p>' +
      '<button data-a="toss" style="' + btn + 'width:100%;margin:0 0 8px;min-height:64px;background:#2f6fd6">HOLD, THEN LET GO</button>' +
      '<button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const toss = () => {
      if (!hold) return; hold = false;
      const seen = lit, hit = Math.abs(p - mat) <= 7;
      if (!seen && hit) { close(); if (window.achEvent) achEvent('stat', 'drop_wins', 1); return ok(); }
      msg = seen ? '💥 Someone at the window saw you.' : p < mat ? 'Short. It skidded on the path.' : 'Too hard. It thumped the door.';
      window.gcStory.addHeat(seen ? 8 : 4); if (window.gcSfx) gcSfx('buzz'); p = 0; dir = 1;
    };
    const tick = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 50) / 1000; last = now;
      if ((timer -= dt) <= 0) { lit = !lit; timer = lit ? .8 + Math.random() : 1.5 + Math.random() * 2; }
      if (hold) { p += dir * 70 * dt; if (p >= 100) { p = 100; dir = -1; } if (p <= 0) { p = 0; dir = 1; } }
      q('[data-m]').style.left = p + '%';
      q('[data-w]').textContent = lit ? '🏠💡' : '🏠🌑';
      q('[data-s]').textContent = msg || (lit ? 'A light is on. Wait.' : 'The window is dark.');
      raf = requestAnimationFrame(tick);
    };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      hold = true; msg = ''; p = 0; dir = 1;
    };
    box.onkeydown = e => { if (e.target.dataset && e.target.dataset.a === 'back') return; if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !hold) { e.preventDefault(); hold = true; msg = ''; p = 0; dir = 1; } };
    box.onkeyup = e => { if ((e.key === ' ' || e.key === 'Enter') && hold) { e.preventDefault(); toss(); } };   // keyboard: hold Space, let go
    box.onpointerup = toss; box.onpointercancel = () => { hold = false; };
    document.body.appendChild(box); box.tabIndex = -1; box.focus(); raf = requestAnimationFrame(tick);
  };
})();
