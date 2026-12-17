// ================= v299 VOICE TALK: before the Voice decides, listen and answer three worries =================
// window.gcTalk(name, ok): two casual replies each, one that listens and one that pushes. Two pushes and they shut the
// door for now (you can knock again). STEP BACK leaves it for later.
(() => {
  // [worry, reply that listens, reply that pushes]
  const WORRIES = [
    ['What if they recognise my voice?', 'They might. We can talk about that.', 'Nobody will. Trust me.'],
    ['I am not a brave person.', 'You do not have to feel brave tonight.', 'You have to be. People need you.'],
    ['What happens to my family?', 'Tell me about them.', 'Do not think about that now.'],
    ['I would not know what to say.', 'Say what kept you going.', 'Just read what we give you.'],
    ['I said yes to something once. It went badly.', 'I am sorry. What happened?', 'This time is different.'],
    ['Why me?', 'You do not have to. I came to ask.', 'Because there is nobody else.']
  ];
  const alertLine = t => {   // a short banner that removes itself
    const d = document.createElement('div'); d.textContent = t;
    d.style.cssText = 'position:fixed;left:8px;right:8px;top:20%;z-index:9999;background:#1e2b3d;color:#eee;padding:10px;border-radius:8px;text-align:center';
    document.body.appendChild(d); setTimeout(() => d.remove(), 3500);
  };
  window.gcTalk = (name, ok) => {
    if (document.getElementById('etModal')) return;
    const list = WORRIES.slice().sort(() => Math.random() - .5).slice(0, 3);
    let at = 0, pushes = 0, first = Math.random() < .5 ? 1 : 2;
    const box = document.createElement('div');
    box.id = 'etModal';   // the story treats this id as busy
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.9);display:flex;align-items:center;justify-content:center;color:#eee;font:15px system-ui;text-align:center';
    const watch = setInterval(() => { if (!box.isConnected || window.gcShared.jailed()) close(); }, 500);
    const close = () => { clearInterval(watch); box.remove(); };
    const btn = 'display:block;width:100%;min-height:52px;margin:6px 0;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;padding:8px';
    const draw = () => {
      const w = list[at], opt = i => '<button data-a="' + i + '" style="' + btn + '">' + w[i] + '</button>';
      box.innerHTML = '<div style="width:min(340px,92vw)"><h3 style="margin:0 0 6px">💬 <span data-n></span></h3>' +
        '<p style="margin:0 0 8px">How it works: answer like someone who is listening.</p>' +
        (pushes ? '<p style="margin:0 0 6px;color:#f0c060">They glance at the door.</p>' : '') +
        '<p style="font-size:18px"><i>“' + w[0] + '”</i></p>' + opt(first) + opt(3 - first) +
        '<button data-a="back" style="' + btn + 'background:transparent">Step back</button></div>';
      const n = box.querySelector('[data-n]'); if (n) n.textContent = name;
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'back') return close();
      if (a === '2' && ++pushes === 2) {
        close();
        alertLine(name + ' closes the door. Knock again in a moment.');
        return;
      }
      if (++at === 3) { close(); if (window.achEvent && !pushes) achEvent('stat', 'good_listens', 1); return ok(); }
      first = Math.random() < .5 ? 1 : 2; draw();
    };
    document.body.appendChild(box); draw();
  };
})();
