// ================= v318 WATCHED TASK: the opening's first task is done while someone might be looking =================
// window.gcWatched(title, secs, ok): HOLD to work while the watcher looks away. Still holding when they look: heat up, half the work lost.
(() => {
  window.gcWatched = (title, secs, ok) => {
    if (document.getElementById('etModal')) return;
    const need = secs + 2, box = document.createElement('div'); box.id = 'etModal';
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.92);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center;user-select:none;-webkit-user-select:none';
    const btn = 'border:0;border-radius:10px;font:700 17px system-ui;color:#fff;background:#33455f;width:100%;margin-top:8px;touch-action:none';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 data-t></h3><p>How it works: hold WORK while they look away. Let go when they start to turn.</p><div data-e style="font-size:56px"></div><p data-s style="min-height:20px"></p>' +
      '<div style="height:14px;border-radius:7px;background:#1e2b3d;overflow:hidden"><div data-p style="height:100%;width:0;background:#4f8a3a"></div></div>' +
      '<button data-a="work" style="' + btn + ';min-height:80px;background:#2f6fd6">WORK (hold)</button><button data-a="back" style="' + btn + ';min-height:48px">Step back</button></div>';
    const q = s => box.querySelector(s); q('[data-t]').textContent = title;
    // phases: 0 looking away, 1 turning (warning), 2 looking
    let phase = 0, left = 2, done = 0, held = false, timer = 0, msg = '';
    const close = () => { clearInterval(timer); box.remove(); };
    const step = () => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      if ((left -= .1) <= 0) { phase = (phase + 1) % 3; left = [1.2 + Math.random() * 2, .7, 1 + Math.random()][phase]; if (!phase) msg = ''; }
      if (held && phase === 2) { held = false; done /= 2; msg = 'They saw you move.'; window.gcStory.addHeat(4); if (window.gcSfx) gcSfx('buzz'); }
      else if (held) done += .1;
      q('[data-e]').textContent = ['🙈', '🤨', '👀'][phase];
      q('[data-s]').textContent = msg || ['They are looking away.', 'They are turning...', 'They are watching. Wait.'][phase];
      q('[data-p]').style.width = Math.min(100, done / need * 100) + '%';
      if (done >= need) { close(); if (window.gcSfx) gcSfx('ding'); if (window.achEvent) achEvent('stat', 'watched_wins', 1); ok(); }
    };
    box.onpointerdown = e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (b.dataset.a === 'back') return close(); held = true; };
    box.onpointerup = box.onpointercancel = () => { held = false; };
    q('[data-a="work"]').onpointerleave = () => { held = false; };
    box.oncontextmenu = e => e.preventDefault();
    document.body.appendChild(box); step(); timer = setInterval(step, 100);
  };
})();
