// ================= v301 PRESS RHYTHM: running the press means pulling the lever in time =================
// window.gcPress(ok): a roller sweeps across; tap PULL while it is in the green. Ten good pages finish the run.
// Every third bad pull bangs the press: heat goes up. SLOWER PRESS is the accessibility assist.
(() => {
  window.gcPress = ok => {
    if (document.getElementById('etModal')) return;
    let pages = 0, bad = 0, t = 0, at = 0, used = false, slow = false, last = 0, raf = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 18px;margin:4px';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🖨️ Run the press</h3>' +
      '<p style="margin:0 0 10px">How it works: tap PULL once each time the roller crosses the green.</p>' +
      '<div style="position:relative;height:36px;background:#1e2b3d;border-radius:6px;overflow:hidden"><div style="position:absolute;left:40%;width:20%;top:0;bottom:0;background:#2e8b57"></div>' +
      '<div data-r style="position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:#fff"></div></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="pull" style="' + btn + 'width:100%;margin:0 0 8px;min-height:64px;background:#2f6fd6;touch-action:manipulation">PULL</button>' +
      '<button data-a="slow" style="' + btn + '">Slower press</button><button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const show = () => { q('[data-s]').textContent = (msg ? msg + ' ' : '') + 'Pages ' + pages + ' of 10'; };
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      t += Math.min(now - (last || now), 50) / 1000 * (slow ? 0.45 : 0.8); last = now;
      const next = (t % 1) * 100;
      if (next < at) used = false;   // a new pass, one pull allowed
      at = next; q('[data-r]').style.left = at + '%';
      raf = requestAnimationFrame(move);
    };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      if (a === 'slow') { slow = !slow; b.textContent = slow ? 'Normal speed' : 'Slower press'; return; }
      if (!used && at >= 40 && at <= 60) {
        used = true; msg = '✅'; if (window.gcSfx) gcSfx('click');
        if (++pages === 10) { close(); if (window.achEvent) achEvent('stat', 'press_runs', 1); return ok(); }
      } else if (++bad % 3 === 0) {
        msg = '💥 The press bangs.'; window.gcStory.addHeat(8); if (window.gcSfx) gcSfx('buzz');
      } else msg = '❌ Off beat.';
      show();
    };
    document.body.appendChild(box); show(); raf = requestAnimationFrame(move);
  };
})();
