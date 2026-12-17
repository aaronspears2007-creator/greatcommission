// ================= v302 SECRET KNOCK: the Exodus family only opens to the right knock =================
// window.gcKnock(ok): a random pattern of SOFT and LOUD knocks is shown, then hidden. Knock it back. A wrong knock
// stirs the neighbours: heat goes up and a new pattern is chosen. SHOW AGAIN and STEP BACK are always there.
(() => {
  window.gcKnock = ok => {
    if (document.getElementById('etModal')) return;
    const make = () => Array.from({ length: 5 }, () => Math.random() < .5 ? 'soft' : 'LOUD');
    let want = make(), got = 0, seen = false, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'min-height:56px;border:0;border-radius:8px;font:600 16px system-ui;color:#fff;background:#33455f;padding:0 14px;margin:4px;touch-action:manipulation';
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🚪 The knock</h3>' +
        '<p style="margin:0 0 8px">How it works: learn the pattern, then knock it back from memory.</p>' +
        '<p style="font-size:18px;min-height:48px;background:#1e2b3d;border-radius:6px;padding:10px">' + (seen ? '✊ '.repeat(got) || 'Your turn.' : want.join(' · ')) + '</p>' +
        (seen ? '<button data-a="soft" style="' + btn + '">Knock softly</button><button data-a="LOUD" style="' + btn + '">Knock LOUD</button><br><button data-a="show" style="' + btn + '">Show again</button>' :
          '<button data-a="ready" style="' + btn + 'background:#2f6fd6">I have it</button>') +
        '<button data-a="back" style="' + btn + '">Step back</button><p style="min-height:20px">' + msg + '</p></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      msg = '';
      if (a === 'ready') seen = true;
      else if (a === 'show') { seen = false; got = 0; }
      else if (a === want[got]) {
        if (window.gcSfx) gcSfx('click');
        if (++got === want.length) { close(); if (window.achEvent) achEvent('stat', 'knock_wins', 1); return ok(); }
      } else {
        want = make(); got = 0; seen = false; msg = '💥 A neighbour’s light comes on. New knock.';
        window.gcStory.addHeat(6); if (window.gcSfx) gcSfx('buzz');
      }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
