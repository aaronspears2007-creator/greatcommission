// ================= v307 FORGE ORDER: the transfer order must match a real one, detail by detail =================
// window.gcForge(ok): study a real order, then fill in the copy from memory by tapping each line to change it.
// Submitting a mistake raises heat and tells how many lines are wrong. LOOK AGAIN and STEP BACK are always there.
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const FIELDS = [
    ['Unit', ['Unit 4', 'Unit 7', 'Unit 9']],
    ['Signed by', ['Capt. Rowe', 'Capt. Rowan', 'Cpt. Rowe']],
    ['Stamp', ['Blue round', 'Red round', 'Blue square']],
    ['Hour', ['21:00', '22:00', '23:00']],
    ['Send to', ['North block', 'North yard', 'East block']]
  ];
  window.gcForge = ok => {
    if (document.getElementById('etModal')) return;
    const want = FIELDS.map(f => pick(f[1])), mine = FIELDS.map(() => -1);
    let study = true, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'display:block;width:100%;min-height:46px;margin:5px 0;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f';
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">📄 ' + (study ? 'A real order' : 'Your copy') + '</h3>' +
        '<p style="margin:0 0 8px">How it works: ' + (study ? 'memorise these five lines.' : 'tap each line until it matches the real one.') + '</p>' +
        (study ? FIELDS.map((f, i) => '<p style="margin:6px 0">' + f[0] + ': <b>' + want[i] + '</b></p>').join('') + '<button data-a="study" style="' + btn + 'background:#2f6fd6">Start copying</button>' :
          FIELDS.map((f, i) => '<button data-i="' + i + '" style="' + btn + '">' + f[0] + ': ' + (f[1][mine[i]] || '…') + '</button>').join('') +
          '<button data-a="send" style="' + btn + 'background:#2f6fd6">Sign it</button><button data-a="study" style="' + btn + '">Look again</button>') +
        '<button data-a="back" style="' + btn + 'background:transparent">Step back</button><p style="min-height:20px">' + msg + '</p></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      msg = '';
      if (a === 'study') study = !study;
      else if (a === 'send') {
        const wrong = FIELDS.filter((f, i) => f[1][mine[i]] !== want[i]).length;
        if (!wrong) { close(); if (window.achEvent) achEvent('stat', 'forge_wins', 1); return ok(); }
        msg = '💥 ' + wrong + (wrong === 1 ? ' line is' : ' lines are') + ' wrong. The forger burns the sheet.';
        window.gcStory.addHeat(6); if (window.gcSfx) gcSfx('buzz');
      } else { const i = +b.dataset.i; mine[i] = (mine[i] + 1) % 3; }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
