// ================= v294 LOCK PICK: taking the radio parts means picking the shelf lock, not holding a button =================
// window.gcLockPick(ok): three pins. A pick sweeps across a bar; tap SET while it is in the green. Three misses jams the
// lock: heat goes up and all pins drop. SLOWER PICK is the accessibility assist. STEP BACK leaves it for later.
(() => {
  window.gcLockPick = (ok, title) => {
    if (document.getElementById('etModal')) return;
    let pin = 0, misses = 0, at = 0, zone = 0, slow = false, t = 0, last = 0, raf = 0;
    const width = () => 22 - pin * 4;   // percent of the bar; each pin is tighter
    const place = () => { zone = 5 + Math.random() * (90 - width()); };
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 20px;margin:4px';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">' + (title || '🔐 Shelf lock') + '</h3>' +
      '<p style="margin:0 0 10px">How it works: tap SET PIN while the white pick is inside the green. Set all three pins.</p>' +
      '<div style="position:relative;height:36px;background:#1e2b3d;border-radius:6px;overflow:hidden">' +
      '<div data-z style="position:absolute;top:0;bottom:0;background:#2e8b57"></div>' +
      '<div data-p style="position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#fff"></div></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="set" style="' + btn + ';width:100%;margin:0 0 8px;background:#2f6fd6;touch-action:manipulation">SET PIN</button>' +
      '<button data-a="slow" style="' + btn + '">Slower pick</button><button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const show = msg => {
      q('[data-z]').style.left = zone + '%'; q('[data-z]').style.width = width() + '%';
      q('[data-s]').textContent = (msg ? msg + ' ' : '') + 'Pin ' + (pin + 1) + ' of 3. Misses left: ' + (3 - misses);
    };
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      t += Math.min(now - (last || now), 50) / 1000 * (0.55 + pin * 0.15) * (slow ? 0.5 : 1); last = now;
      at = 100 * (1 - Math.abs(1 - (t % 2)));   // back and forth, 0..100
      q('[data-p]').style.left = at + '%';
      raf = requestAnimationFrame(move);
    };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      if (a === 'slow') { slow = !slow; b.textContent = slow ? 'Normal speed' : 'Slower pick'; return; }
      let msg;
      if (at >= zone && at <= zone + width()) {
        if (window.gcSfx) gcSfx('lift');
        if (++pin === 3) { close(); if (window.achEvent) achEvent('stat', 'lock_picks', 1); return ok(); }
        msg = '✅ Click.'; place();
      } else if (++misses === 3) {
        pin = 0; misses = 0; place(); msg = '💥 The lock jams. Someone heard that.';
        window.gcStory.addHeat(10); if (window.gcSfx) gcSfx('buzz');
      } else msg = '❌ Slipped.';
      show(msg);
    };
    place(); document.body.appendChild(box); show(); raf = requestAnimationFrame(move);
  };
})();
