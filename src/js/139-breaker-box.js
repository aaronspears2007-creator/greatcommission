// ================= v293 BREAKER BOX: the Light the Signal power task is a real switch puzzle, not a hold button =================
// window.gcBreaker(label, ok): five lights, five switches; each switch flips its own light and its neighbours. All green wins.
// Too many flips trips the box: heat goes up and the box reshuffles. STEP BACK leaves it for later.
(() => {
  const N = 5, MAX = 9;
  const flip = (l, i) => l.map((v, j) => Math.abs(i - j) <= 1 ? !v : v);
  function scramble() {
    let l;
    do { l = Array(N).fill(true); for (let i = 0; i < N; i++) if (Math.random() < .5) l = flip(l, i); } while (l.filter(v => !v).length < 2);
    return l;
  }
  window.gcBreaker = (label, ok) => {
    if (document.getElementById('etModal')) return;
    let lights = scramble(), used = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy, so no other action button shows behind it
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f';
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">⚡ Breaker box</h3>' +
        '<p style="margin:0 0 10px">How it works: each switch flips its own light and the ones beside it. Turn all five green.</p>' +
        '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' +
        lights.map(v => '<div style="font-size:30px">' + (v ? '🟢' : '🔴') + '</div>').join('') +
        lights.map((v, i) => '<button data-i="' + i + '" style="' + btn + '">' + (i + 1) + '</button>').join('') +
        '</div><p style="min-height:20px">' + (msg || 'Flips left: ' + (MAX - used)) + '</p>' +
        '<button data-back style="' + btn + ';padding:0 24px">Step back</button></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.back !== undefined) return close();
      lights = flip(lights, +b.dataset.i); used++; msg = '';
      if (window.gcSfx) gcSfx('lift');
      if (lights.every(Boolean)) {
        close();
        if (window.achEvent) achEvent('stat', 'breaker_wins', 1);
        return ok();
      }
      if (used >= MAX) {
        lights = scramble(); used = 0; msg = '💥 The box trips. Someone heard that.';
        window.gcStory.addHeat(10); if (window.gcSfx) gcSfx('buzz');
      }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
