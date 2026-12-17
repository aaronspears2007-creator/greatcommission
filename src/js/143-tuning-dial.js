// ================= v297 TUNING DIAL: setting up the microphone means finding a clear frequency =================
// window.gcTune(ok): drag the dial until the signal bar is full, then hold it there for 2 seconds. The frequency drifts.
// The Mark's van scans while you are on the air: 25 seconds without a lock raises heat and moves the frequency.
(() => {
  window.gcTune = ok => {
    if (document.getElementById('etModal')) return;
    const pick = () => 10 + Math.random() * 80;
    let target = pick(), drift = 1.5, held = 0, left = 25, last = 0, raf = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🎙️ Tune the microphone</h3>' +
      '<p style="margin:0 0 10px">How it works: slide the dial until the bar is full and green, then keep it there.</p>' +
      '<div style="height:28px;background:#1e2b3d;border-radius:6px;overflow:hidden"><div data-b style="height:100%;width:0"></div></div>' +
      '<input data-d type="range" min="0" max="100" step="0.5" value="0" style="width:100%;height:48px">' +
      '<p data-s style="min-height:20px"></p>' +
      '<button data-a="back" style="min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 24px">Step back</button></div>';
    const q = s => box.querySelector(s);
    const close = () => { cancelAnimationFrame(raf); box.remove(); };
    const move = now => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      const dt = Math.min(now - (last || now), 50) / 1000; last = now;
      target += drift * dt; if (target > 92 || target < 8) drift = -drift;
      const off = Math.abs(q('[data-d]').value - target), strength = Math.max(0, 100 - off * 5);
      held = off < 4 ? held + dt : 0; left -= dt;
      if (held >= 2) { close(); if (window.achEvent) achEvent('stat', 'dial_tunes', 1); return ok(); }
      if (left <= 0) {
        left = 25; target = pick(); msg = '💥 The scanner swept past! ';
        window.gcStory.addHeat(10); if (window.gcSfx) gcSfx('buzz');
      }
      q('[data-b]').style.width = strength + '%';
      q('[data-b]').style.background = off < 4 ? '#2e8b57' : '#b08a2e';
      q('[data-s]').textContent = msg + (off < 4 ? 'Hold it…' : 'Static. ' + Math.ceil(left) + 's before the next sweep.');
      raf = requestAnimationFrame(move);
    };
    box.onclick = e => { if (e.target.closest('button')) close(); };
    document.body.appendChild(box); raf = requestAnimationFrame(move);
  };
})();
