// ================= v306 GUARD WATCH: The Rescue starts by really watching the guards =================
// window.gcWatch(ok): guards check doors one at a time. One of the four doors is never checked: tap it afterwards.
// A wrong door means you misread the round: heat goes up and a new round starts. WATCH AGAIN and STEP BACK available.
(() => {
  const DOORS = ['Front', 'Side', 'Loading', 'Back'];
  const mix = a => a.slice().sort(() => Math.random() - .5);
  window.gcWatch = ok => {
    if (document.getElementById('etModal')) return;
    let skip, round, step, msg = '';
    const fresh = () => {
      skip = DOORS[Math.floor(Math.random() * 4)];
      const rest = DOORS.filter(d => d !== skip);
      round = [...mix(rest), ...mix(rest), ...mix(rest)]; step = 0;
    };
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'min-height:64px;border:0;border-radius:8px;font:600 16px system-ui;color:#fff;background:#33455f';
    const draw = () => {
      const done = step >= round.length;
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">👀 The guard round</h3>' +
        '<p style="margin:0 0 8px">How it works: watch which doors get checked. Tap the one nobody checks.</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + DOORS.map(d => '<button data-a="' + d + '" style="' + btn + '">' + d + ' door' + (!done && round[step] === d ? ' 👮' : '') + '</button>').join('') + '</div>' +
        '<p style="min-height:20px">' + (msg || (done ? 'Which door is unwatched?' : 'Watching…')) + '</p>' +
        '<button data-a="again" style="' + btn + ';min-height:48px;padding:0 16px;margin:4px">Watch again</button><button data-a="back" style="' + btn + ';min-height:48px;padding:0 16px;margin:4px">Step back</button></div>';
    };
    const tick = () => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      if (step < round.length) { step++; draw(); }
    };
    const timer = setInterval(tick, 800);
    const close = () => { clearInterval(timer); box.remove(); };
    const press = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      msg = '';
      if (a === 'again') step = 0;
      else if (step < round.length) return;
      else if (a === skip) { close(); if (window.achEvent) achEvent('stat', 'watch_wins', 1); return ok(); }
      else { fresh(); msg = '💥 A guard comes out of that door.'; window.gcStory.addHeat(8); if (window.gcSfx) gcSfx('buzz'); }
      draw();
    };
    let pd = 0; box.onpointerdown = e => { pd = 1; press(e); }; box.onclick = e => { if (pd) { pd = 0; return; } press(e); };   // click and keyboard work too
    fresh(); draw(); document.body.appendChild(box);
  };
})();
