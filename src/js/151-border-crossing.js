// ================= v305 BORDER CROSSING: the last step of Exodus is answering the guard, not holding a button =================
// window.gcBorder(ok): a family story card is shown first, then three timed questions. Answers must match the card.
// Two slips (wrong or too slow) and the guard waves you back: heat goes up and you can try again. STEP BACK any time.
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => a.slice().sort(() => Math.random() - .5);
  const FACTS = [
    ['Where are you going?', ['A wedding', 'Market day', 'To see a sick aunt']],
    ['How long will you be?', ['Two days', 'A week', 'Back tonight']],
    ['What is in the bags?', ['Clothes', 'Bread and blankets', 'A present']],
    ['Who is the child to you?', ['My nephew', 'My daughter', 'My neighbour’s son']]
  ];
  window.gcBorder = ok => {
    if (document.getElementById('etModal')) return;
    const story = mix(FACTS).slice(0, 3).map(f => ({ q: f[0], a: pick(f[1]), all: mix(f[1]) }));
    let at = -1, slips = 0, left = 8, msg = '';
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'display:block;width:100%;min-height:50px;margin:6px 0;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f';
    const draw = () => {
      const s = story[at];
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">🚩 The border</h3>' + (at < 0 ?
        '<p>How it works: remember your family’s story, then give the same answers to the guard.</p>' +
        story.map(f => '<p style="margin:6px 0">' + f.q + ' <b>' + f.a + '</b></p>').join('') + '<button data-a="go" style="' + btn + 'background:#2f6fd6">We are ready</button>' :
        '<p style="font-size:18px"><i>“' + s.q + '”</i></p>' + s.all.map((t, i) => '<button data-a="' + i + '" style="' + btn + '">' + t + '</button>').join('') +
        '<p data-t></p><p style="min-height:20px">' + msg + '</p>') + '<button data-a="back" style="' + btn + 'background:transparent">Step back</button></div>';
    };
    const answer = right => {
      msg = right ? 'He nods.' : 'He frowns at you.';
      if (window.gcSfx) gcSfx(right ? 'click' : 'buzz');
      if (!right && ++slips === 2) {
        close(); window.gcStory.addHeat(12);
        const d = document.createElement('div'); d.textContent = 'The guard waves you back. Try again when he has calmed down.';
        d.style.cssText = 'position:fixed;left:8px;right:8px;top:20%;z-index:9999;background:#1e2b3d;color:#eee;padding:10px;border-radius:8px;text-align:center';
        document.body.appendChild(d); setTimeout(() => d.remove(), 3500);
        return;
      }
      left = 8;
      if (++at === 3) { close(); if (window.achEvent && !slips) achEvent('stat', 'calm_crossings', 1); return ok(); }
      draw();
    };
    const tick = () => {
      if (!box.isConnected || window.gcShared.jailed()) return close();
      if (at < 0) return;
      if ((left -= .5) <= 0) return answer(false);
      const t = box.querySelector('[data-t]'); if (t) t.textContent = Math.ceil(left) + ' seconds';
    };
    const timer = setInterval(tick, 500);
    const close = () => { clearInterval(timer); box.remove(); };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      if (a === 'go') { at = 0; left = 8; return draw(); }
      answer(story[at].all[+a] === story[at].a);
    };
    draw(); document.body.appendChild(box);
  };
})();
