// ================= v303 PACK SUPPLIES: take what is on the list while the guard looks away =================
// window.gcPack(ok): tap the four listed items on the shelf. Grabbing while the guard is looking, or grabbing something
// not on the list, raises heat. A warning shows just before the guard turns. STEP BACK leaves it for later.
(() => {
  const ITEMS = ['🍞', '🛏️', '🔋', '💧', '🩹', '🕯️', '🧦', '🥫', '🧸'];
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  window.gcPack = ok => {
    if (document.getElementById('etModal')) return;
    const shelf = mix(ITEMS), list = mix(ITEMS).slice(0, 4), got = [];
    let look = 'away', left = 3;
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:56px;border:0;border-radius:8px;font:26px system-ui;color:#fff;background:#33455f;touch-action:manipulation';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🎒 Pack supplies</h3>' +
      '<p style="margin:0 0 8px">How it works: take the listed items only while the guard looks away.</p>' +
      '<p data-g style="font:600 18px system-ui;border-radius:6px;padding:10px"></p><p data-l style="font-size:22px"></p>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' + shelf.map(k => '<button data-k="' + k + '" style="' + btn + '">' + k + '</button>').join('') + '</div>' +
      '<p data-s style="min-height:20px"></p><button data-back style="' + btn + ';font:600 15px system-ui;padding:0 24px">Step back</button></div>';
    const q = s => box.querySelector(s);
    const show = () => {
      q('[data-g]').textContent = look === 'away' ? '🙈 Guard looks away' : look === 'soon' ? '⚠️ He is turning…' : '👀 Guard is looking!';
      q('[data-g]').style.background = look === 'away' ? '#2e8b57' : look === 'soon' ? '#b08a2e' : '#9c3b3b';
      q('[data-l]').textContent = 'List: ' + list.map(k => got.includes(k) ? '✅' : k).join(' ');
    };
    const tick = () => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      if ((left -= .25) > 0) return;
      look = look === 'away' ? 'soon' : look === 'soon' ? 'looking' : 'away';
      left = look === 'away' ? 2 + Math.random() * 2 : look === 'soon' ? .75 : 1.5 + Math.random();
      show();
    };
    const timer = setInterval(tick, 250);
    const close = () => { clearInterval(timer); box.remove(); };
    box.onpointerdown = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.back !== undefined) return close();
      const k = b.dataset.k;
      if (got.includes(k)) return;
      let msg;
      if (look === 'looking') { msg = '💥 He saw your hand.'; window.gcStory.addHeat(8); if (window.gcSfx) gcSfx('buzz'); }
      else if (!list.includes(k)) { msg = '❌ Not on the list. Cans rattle.'; window.gcStory.addHeat(3); }
      else {
        got.push(k); b.style.opacity = .25; msg = '🎒 Packed.'; if (window.gcSfx) gcSfx('click');
        if (got.length === 4) { close(); if (window.achEvent) achEvent('stat', 'pack_wins', 1); return ok(); }
      }
      q('[data-s]').textContent = msg; show();
    };
    document.body.appendChild(box); show();
  };
})();
