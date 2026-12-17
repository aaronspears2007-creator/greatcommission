// ================= v315 TOOL SHELF: remember the list, then take only those tools =================
// window.gcTools(ok): the list of 4 tools shows for 4 s, then hides. Take exactly those from the shelf.
// A wrong tool clatters (heat up) and the list is shown again. STEP BACK leaves it for later.
(() => {
  window.gcTools = ok => {
    if (document.getElementById('etModal')) return;
    let want = [], left = 0, open = false, t = 0;
    const all = ['🔨', '🪚', '🪛', '🔧', '📏', '🪓', '🔩', '🧰', '🪜', '🧹', '🪣', '🔦'];
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:56px;border:0;border-radius:8px;font:28px system-ui;color:#fff;background:#33455f;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🔨 Borrow tools</h3>' +
      '<p style="margin:0 0 10px">How it works: remember the list, then take only those four from the shelf.</p>' +
      '<p data-s style="min-height:40px;font-size:18px"></p><div data-g style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div>' +
      '<button data-a="back" style="' + btn + ';font-size:15px;margin-top:10px;padding:0 18px">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { clearTimeout(t); box.remove(); };
    const mix = a => a.map(x => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map(x => x[1]);
    const round = msg => {
      want = mix(all).slice(0, 4); left = 4; open = false;
      q('[data-g]').innerHTML = mix(all).map(x => '<button data-t="' + x + '" disabled style="' + btn + ';opacity:.4">' + x + '</button>').join('');
      q('[data-s]').textContent = (msg || 'The list:') + ' ' + want.join(' ');
      t = setTimeout(() => {
        if (!box.isConnected || window.gcShared.jailed()) return close();
        open = true; q('[data-s]').textContent = 'Now take them.';
        box.querySelectorAll('[data-t]').forEach(b => { b.disabled = false; b.style.opacity = 1; });
      }, 4000);
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      if (window.gcShared.jailed()) return close();
      if (!open) return;
      if (!want.includes(b.dataset.t)) {
        window.gcStory.addHeat(6); if (window.gcSfx) gcSfx('buzz');
        return round('💥 Clatter! New list:');
      }
      b.disabled = true; b.style.background = '#2f7d4f';
      if (!--left) { close(); if (window.achEvent) achEvent('stat', 'tools_wins', 1); ok(); }
    };
    document.body.appendChild(box); round();
  };
})();
