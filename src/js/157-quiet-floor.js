// ================= v310 QUIET FLOOR: clear the straw, avoid the loose boards =================
(() => {
  window.gcFloor = ok => {
    if (document.getElementById('etModal')) return;
    const all = [...Array(16).keys()], loose = [...all].sort(() => Math.random() - .5).slice(0, 3), open = [], heard = [];
    const near = i => loose.filter(j => Math.abs(j % 4 - i % 4) < 2 && Math.abs((j >> 2) - (i >> 2)) < 2).length;
    const safe = all.filter(i => !loose.includes(i));
    open.push([...safe].sort((a, b) => near(a) - near(b))[0]);
    let msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'min-height:48px;margin:3px;border:0;border-radius:8px;font:600 16px system-ui;color:#fff;background:';
    const fail = t => { msg = '💥 ' + t; window.gcStory.addHeat(4); if (window.gcSfx) gcSfx('buzz'); };
    const win = stat => { close(); if (window.achEvent) achEvent('stat', stat, 1); ok(); };
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)">' + '<h3>🧹 Clear the floor</h3><p>How it works: clear every safe square. A number says how many loose boards touch it, corners too.</p><div style="display:grid;grid-template-columns:repeat(4,1fr)">' +
        all.map(i => '<button data-i="' + i + '" style="' + btn + (open.includes(i) ? '#33455f">' + near(i) : heard.includes(i) ? '#8a2f2f">✖' : '#8a7433">🌾') + '</button>').join('') + '</div>' + '<p style="min-height:20px">' + msg + '</p><button data-a="back" style="' + btn + 'width:100%;background:transparent">Step back</button></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      msg = '';
      const i = +b.dataset.i;
      if (open.includes(i) || heard.includes(i)) return;
      if (loose.includes(i)) { heard.push(i); fail('A loose board groans.'); }
      else { open.push(i); if (window.gcSfx) gcSfx('ding'); if (open.length === safe.length) return win('floor_wins'); }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
