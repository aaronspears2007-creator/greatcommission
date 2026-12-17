// ================= v310 TIMBER CART: load six beams and keep the cart level =================
(() => {
  window.gcTimber = ok => {
    if (document.getElementById('etModal')) return;
    const w = [2, 3, 4, 5, 6].sort(() => Math.random() - .5).slice(0, 3), beams = [...w, ...w].sort(() => Math.random() - .5);
    let used = [], sum = [0, 0], pick = -1;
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
      box.innerHTML = '<div style="width:min(340px,92vw)">' + '<h3>🪵 Load the cart</h3><p>How it works: tap a beam, then a side. If one side gets more than 6 heavier, the cart tips. Finish level.</p><p style="font-size:18px">Left <b>' + sum[0] + '</b> ⚖️ <b>' + sum[1] + '</b> Right</p>' +
        beams.map((v, i) => used.includes(i) ? '' : '<button data-i="' + i + '" style="' + btn + (pick === i ? '#2f6fd6' : '#6b4a2b') + '">Beam ' + v + '</button>').join('') +
        '<div><button data-s="0" style="' + btn + '#33455f">⬅ Left</button><button data-s="1" style="' + btn + '#33455f">Right ➡</button></div>' + '<p style="min-height:20px">' + msg + '</p><button data-a="back" style="' + btn + 'width:100%;background:transparent">Step back</button></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      msg = '';
      const reset = () => { used = []; sum = [0, 0]; };
      if (b.dataset.i) pick = +b.dataset.i;
      else if (pick < 0) msg = 'Tap a beam first.';
      else {
        sum[+b.dataset.s] += beams[pick]; used.push(pick); pick = -1;
        if (Math.abs(sum[0] - sum[1]) > 6) { fail('The cart tips and the beams crash down.'); reset(); }
        else if (used.length === 6) { if (sum[0] === sum[1]) return win('timber_wins'); msg = 'It leans and will not roll. Load it again.'; reset(); }
      }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
