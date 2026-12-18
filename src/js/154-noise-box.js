// ================= v308 NOISE BOX: the decoy has a 3 second delay, so start it ahead of the guard =================
// window.gcNoise(ok): the guard walks back and forth. The alarm must sound while he is at the far LEFT (green), away
// from the door. Start it too early or late and he spots the box: heat goes up. STEP BACK leaves it for later.
(() => {
  window.gcNoise = ok => {
    if (document.getElementById('etModal')) return;
    let t = 0, fuse = 0, last = 0, raf = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 18px;margin:4px;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">📻 The noise box</h3>' +
      '<p style="margin:0 0 10px">How it works: it sounds 3 seconds after you start it. The guard must be in the green when it does.</p>' +
      '<div style="position:relative;height:44px;background:#1e2b3d;border-radius:6px"><div style="position:absolute;left:0;width:22%;top:0;bottom:0;background:#2e8b57"></div>' +
      '<div data-g style="position:absolute;top:6px;margin-left:-14px;font-size:26px">👮</div></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="go" style="' + btn + 'width:100%;margin:0 0 8px;min-height:64px;background:#2f6fd6">START TIMER</button>' +
      '<button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 1000) / 1000; last = now;   // real elapsed time (cap only guards a tab that was hidden)
      t += dt;
      const at = Math.abs(1 - ((t / 4) % 2)) * 100;   // 8 seconds there and back
      if (fuse > 0 && (fuse -= dt) <= 0) {
        if (at <= 22) { close(); if (window.achEvent) achEvent('stat', 'noise_wins', 1); return ok(); }
        msg = '💥 He heard it from too close.'; window.gcStory.addHeat(8); if (window.gcSfx) gcSfx('buzz');
      }
      q('[data-g]').style.left = at + '%';
      q('[data-s]').textContent = fuse > 0 ? 'Ticking… ' + Math.ceil(fuse) : msg || 'Watch his walk.';
      raf = requestAnimationFrame(move);
    };
    const press = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      if (fuse <= 0) { fuse = 3; msg = ''; if (window.gcSfx) gcSfx('click'); }
    };
    let pd = 0; box.onpointerdown = e => { pd = 1; press(e); }; box.onclick = e => { if (pd) { pd = 0; return; } press(e); };   // click and keyboard work too
    document.body.appendChild(box); raf = requestAnimationFrame(move);
  };
})();
