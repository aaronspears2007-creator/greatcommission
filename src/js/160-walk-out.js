// ================= v313 WALK OUT: lead Pastor Imani down the corridor while the guard's back is turned =================
// window.gcWalkOut(ok): HOLD WALK to move the two of you along the corridor. The guard turns round at random; a ❗ shows
// half a second before he looks. If you are still moving when he looks, he sees you: heat goes up and you go back to the
// last doorway (every third of the corridor). Reach the exit door and she is out. STEP BACK leaves it for later.
(() => {
  window.gcWalkOut = ok => {
    if (document.getElementById('etModal')) return;
    let pos = 0, safe = 0, walking = false, look = false, warn = 0, timer = 2 + Math.random() * 2, last = 0, raf = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 18px;margin:4px;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🗝️ Walk her out</h3>' +
      '<p style="margin:0 0 10px">How it works: hold WALK only while the guard faces away. When he turns to look, let go at once.</p>' +
      '<div style="position:relative;height:60px;background:#1e2b3d;border-radius:6px"><div style="position:absolute;left:33%;top:0;bottom:0;border-left:2px dashed #fff4"></div><div style="position:absolute;left:66%;top:0;bottom:0;border-left:2px dashed #fff4"></div>' +
      '<div data-p style="position:absolute;top:12px;margin-left:-16px;font-size:28px">🚶</div><div style="position:absolute;right:4px;top:12px;font-size:28px">🚪</div>' +
      '<div data-g style="position:absolute;right:42px;top:-4px;font-size:22px"></div></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="walk" style="' + btn + 'width:100%;margin:0 0 8px;min-height:64px;background:#2f6fd6">HOLD TO WALK</button>' +
      '<button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const caught = () => {
      look = false; walking = false; pos = safe; timer = 2.5; msg = '💥 He saw you. Back to the last doorway.';
      window.gcStory.addHeat(8); if (window.gcSfx) gcSfx('buzz');
    };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 50) / 1000; last = now;
      timer -= dt;
      if (!look && !warn && timer <= 0) { warn = .5; }
      if (warn > 0 && (warn -= dt) <= 0) { warn = 0; look = true; timer = .8 + Math.random() * 1.2; if (walking) caught(); }
      else if (look && timer <= 0) { look = false; timer = 1.6 + Math.random() * 2.4; }
      if (walking && !look) pos += 11 * dt;
      if (pos >= 100) { close(); if (window.achEvent) achEvent('stat', 'walkout_wins', 1); return ok(); }
      safe = Math.floor(pos / 33) * 33;
      q('[data-p]').style.left = pos * .86 + 6 + '%';
      q('[data-g]').textContent = warn ? '❗👮' : look ? '👀👮' : '🙈👮';
      q('[data-s]').textContent = msg || (look ? 'He is looking. Stand still.' : warn ? 'He is turning!' : 'His back is turned.');
      raf = requestAnimationFrame(move);
    };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      if (b.dataset.a === 'walk') { walking = true; msg = ''; if (look) caught(); }
    };
    box.onpointerup = box.onpointercancel = () => { walking = false; };
    document.body.appendChild(box); raf = requestAnimationFrame(move);
  };
})();
