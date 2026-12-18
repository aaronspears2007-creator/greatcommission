// ================= v313 WALK OUT (rebuilt v343): lead Pastor Elias down the corridor past a guard who patrols it =================
// window.gcWalkOut(ok): a guard patrols up and down the corridor. You and Elias wait in a doorway (always safe) and TAP GO to dash
// to the next doorway (about 1.4 s in the open). If the guard's light reaches you in the open, he sees you: heat goes up and you
// are sent back to the doorway you left. Reach the exit door (4th doorway) and he is out. Different from the watched task (160 is
// about timing a dash against a moving guard; 164 is holding a button while someone looks away). STEP BACK leaves it for later.
(() => {
  window.gcWalkOut = ok => {
    if (document.getElementById('etModal')) return;
    const DOORS = [0, 33, 66, 100], SIGHT = 12, DASH = 1.4;
    let idx = 0, from = 0, prog = -1, pos = 0, g = 100, gd = -1, gv = 17 + Math.random() * 6, last = 0, raf = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 18px;margin:4px;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🗝️ Walk him out</h3>' +
      '<p style="margin:0 0 10px">How it works: a guard patrols the corridor. In a doorway you are hidden. Tap GO only when the guard is far away, to dash to the next doorway. If his light reaches you in the open, you go back.</p>' +
      '<div style="position:relative;height:70px;background:#1e2b3d;border-radius:6px;overflow:hidden">' +
      '<div data-l style="position:absolute;top:0;bottom:0;width:' + SIGHT * 2 + '%;background:rgba(255,220,90,.22)"></div>' +
      DOORS.map((d, i) => '<div style="position:absolute;left:' + (6 + d * .86) + '%;bottom:0;width:22px;margin-left:-11px;height:30px;background:#33455f;border-radius:4px 4px 0 0">' + (i === 3 ? '🚪' : '') + '</div>').join('') +
      '<div data-p style="position:absolute;bottom:4px;margin-left:-16px;font-size:28px">🚶</div>' +
      '<div data-g style="position:absolute;top:2px;margin-left:-14px;font-size:26px">👮</div></div>' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="go" style="' + btn + 'width:100%;margin:0 0 8px;min-height:64px;background:#2f6fd6">GO</button>' +
      '<button data-a="back" style="' + btn + '">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const caught = () => {
      prog = -1; pos = DOORS[idx]; msg = '💥 He saw you. Back to the doorway.';
      window.gcStory.addHeat(8); if (window.gcSfx) gcSfx('buzz');
    };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 1000) / 1000; last = now;   // real elapsed time
      g += gd * gv * dt;
      if (g <= 0) { g = 0; gd = 1; gv = 17 + Math.random() * 6; } else if (g >= 100) { g = 100; gd = -1; gv = 17 + Math.random() * 6; }
      if (prog >= 0) {
        prog += dt / DASH; pos = from + (DOORS[idx + 1] - from) * Math.min(1, prog);
        if (Math.abs(pos - g) < SIGHT) caught();
        else if (prog >= 1) {
          idx++; prog = -1; pos = DOORS[idx]; msg = '';
          if (idx === DOORS.length - 1) { close(); if (window.achEvent) achEvent('stat', 'walkout_wins', 1); return ok(); }
          if (window.gcSfx) gcSfx('click');
        }
      }
      q('[data-p]').style.left = 6 + pos * .86 + '%';
      q('[data-g]').style.left = 6 + g * .86 + '%';
      q('[data-l]').style.left = 6 + g * .86 - SIGHT + '%';
      q('[data-s]').textContent = msg || (prog >= 0 ? 'Move!' : 'Hidden. Wait for the light to pass.');
      raf = requestAnimationFrame(move);
    };
    const press = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      if (b.dataset.a === 'go' && prog < 0 && idx < DOORS.length - 1) { from = DOORS[idx]; prog = 0; msg = ''; }
    };
    let pd = 0; box.onpointerdown = e => { pd = 1; press(e); }; box.onclick = e => { if (pd) { pd = 0; return; } press(e); };   // touch, click and keyboard
    document.body.appendChild(box); raf = requestAnimationFrame(move);
  };
})();
