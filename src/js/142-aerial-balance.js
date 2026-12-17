// ================= v296 AERIAL BALANCE: raising the aerial means keeping it upright, not holding a button =================
// window.gcAerial(ok): the pole drifts to one side; tap the pull buttons to steady it. It rises only while it is near the
// middle. If it falls, heat goes up and it starts from the ground. GENTLE WIND is the accessibility assist.
(() => {
  window.gcAerial = ok => {
    if (document.getElementById('etModal')) return;
    let lean = 0, speed = 0, height = 0, wind = 0, gust = 0, easy = false, last = 0, raf = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:56px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 16px;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">📡 Raise the aerial</h3>' +
      '<p style="margin:0 0 8px">How it works: pull LEFT or RIGHT to keep the pole in the green. It only rises while upright.</p>' +
      '<div style="height:120px;display:flex;justify-content:center;align-items:flex-end;background:linear-gradient(90deg,#1e2b3d 30%,#1f4434 30% 70%,#1e2b3d 70%)">' +
      '<div data-pole style="width:6px;height:105px;background:#fff;transform-origin:bottom"></div></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button data-a="l" style="' + btn + '">⬅ PULL LEFT</button><button data-a="r" style="' + btn + '">PULL RIGHT ➡</button>' +
      '<button data-a="easy" style="' + btn + '">Gentle wind</button><button data-a="back" style="' + btn + '">Step back</button></div></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 50) / 1000; last = now;
      gust -= dt;
      if (gust <= 0) { gust = 1 + Math.random() * 1.5; wind = (Math.random() < .5 ? -1 : 1) * (20 + Math.random() * 20); }
      speed += (wind * (easy ? .5 : 1) + lean * .8) * dt; speed *= 1 - dt;
      lean += speed * dt;
      if (Math.abs(lean) < 18) height += dt * 10;   // about 10 seconds of steady work
      if (Math.abs(lean) >= 45) {
        lean = 0; speed = 0; height = 0; msg = '💥 It clatters down! ';
        window.gcStory.addHeat(10); if (window.gcSfx) gcSfx('buzz');
      }
      if (height >= 100) { close(); if (window.achEvent) achEvent('stat', 'aerial_raises', 1); return ok(); }
      q('[data-pole]').style.transform = 'rotate(' + lean + 'deg)';
      q('[data-s]').textContent = msg + 'Raised ' + Math.floor(height) + '%';
      raf = requestAnimationFrame(move);
    };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      if (a === 'easy') { easy = !easy; b.textContent = easy ? 'Normal wind' : 'Gentle wind'; return; }
      speed += a === 'l' ? -14 : 14; msg = '';
    };
    document.body.appendChild(box); raf = requestAnimationFrame(move);
  };
})();
