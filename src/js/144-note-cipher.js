// ================= v298 NOTE CIPHER: the first note has a scrambled first line that must be decoded =================
// window.gcCipher(ok): turn the letter wheel until the line reads as words, then tap THAT'S IT. A wrong guess costs a
// little heat (you lingered in the open). HINT gives the first word. PUT IT AWAY leaves it for later.
(() => {
  const LINES = ['YOU ARE NOT ALONE', 'THE LIGHT STILL SHINES', 'DO NOT BE AFRAID', 'SEEK AND YOU WILL FIND', 'WATCH AND PRAY', 'HOLD FAST TO HOPE'];
  const shift = (s, n) => s.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + n + 26) % 26 + 65));
  window.gcCipher = ok => {
    if (document.getElementById('etModal')) return;
    const plain = LINES[Math.floor(Math.random() * LINES.length)], key = 3 + Math.floor(Math.random() * 20), code = shift(plain, key);
    let turn = 0, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'min-height:48px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:0 16px;margin:4px';
    const draw = () => {
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">📄 A coded line</h3>' +
        '<p style="margin:0 0 10px">How it works: turn the letter wheel until this reads as real words.</p>' +
        '<p style="font:700 20px monospace;background:#1e2b3d;border-radius:6px;padding:14px 6px">' + shift(code, -turn) + '</p>' +
        '<button data-a="-1" style="' + btn + '">◀ Turn</button><button data-a="1" style="' + btn + '">Turn ▶</button><br>' +
        '<button data-a="ok" style="' + btn + 'background:#2f6fd6;width:100%;margin:4px 0">THAT’S IT</button>' +
        '<button data-a="hint" style="' + btn + '">Hint</button><button data-a="back" style="' + btn + '">Put it away</button>' +
        '<p style="min-height:20px">' + msg + '</p></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      msg = '';
      if (a === 'hint') msg = 'The first word is ' + plain.split(' ')[0] + '.';
      else if (a === 'ok') {
        if (shift(code, -turn) === plain) { close(); if (window.achEvent) achEvent('stat', 'cipher_wins', 1); return ok(); }
        msg = 'That is not it. You are standing here too long.';
        window.gcStory.addHeat(3); if (window.gcSfx) gcSfx('buzz');
      } else { turn = (turn + +a + 26) % 26; if (window.gcSfx) gcSfx('click'); }
      draw();
    };
    draw(); document.body.appendChild(box);
  };
})();
