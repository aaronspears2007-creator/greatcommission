// ================= v272 EPIC BRIEFING: a full-screen mission briefing at the start of a Story (FUTURE_PLANS item 10, part 3, first quarter: solo) =================
// Replaces the small opening card from v271. Black screen, a slow reveal of: the title, THE GOAL in plain words, THE PERSON, THE PLACE (name, distance,
// direction) and WHY IT MATTERS, then one big START THE MISSION button. Tap anywhere during the reveal to skip to the end. A soft pad of sound fades in
// and out (silent when Music is off). Nothing starts until the button is pressed: the blue lantern, the person waiting and the Notes red dot all begin then.
// State: gc_story_<id>.opening.brief = 1 while the briefing is still waiting to be read (so a reload brings it back), 0 once it was started.
// Hooks in 133-story-opening.js: show() calls gcBriefing.show(o, d, text); world(), the first-task button and the Notes marker wait while brief = 1.
// v275 (part 3b): crew briefing for guests, gcBriefing.crew(info), sent by 125-relay-crew.js when the host confirms a guest (message k move, icon brief).
// Still to do (parts 3c, 3d): the music file, a per-person illustration strip, longer goal text for the four other goals, a lobby briefing for crews formed before the first task.
(() => {
  const G = () => window.gcStory, gs = () => window.gcShared, $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const sfx = n => { try { gcSfx(n) } catch (e) {} };
  const sy = t => { try { say(t) } catch (e) {} };
  let ov = null, timers = [], snd = null, onStart = null;

  // The goal in plain words, one line, per goal id (the four newer goals reuse their own brief text from 131-more-goals.js)
  const GOAL_TXT = { signal: 'Light two hidden relays so the words can reach the people who are still listening, before the Accord finds them.' };
  // Why it matters, one short line per dealt person
  const WHY = {
    trucker: 'You have carried a thousand loads and never once been asked to carry something that mattered. This one does.',
    nurse: 'People tell a nurse what they tell no one else. Tonight someone trusted you with the thing they could not say out loud.',
    excop: 'You know how the list is made. You are the only one who can get ahead of it.',
    pastorkid: 'The doors are chained. The words are not. Someone has to carry them out of that building.',
    teacher: 'They can take the books. They cannot take what children have already learned to ask.',
    mechanic: 'You never trusted what you could not take apart. Now you have to trust a stranger with a van.',
    owner: 'You can keep everything you built, or you can give it away. The Mark leaves no third choice.',
    student: 'Nobody on campus has answers anymore. Somebody in a basement says they do.'
  };
  const rn = m => m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1) + ' km';
  const compass = (a, b) => { const d = Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI, n = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']; return n[Math.round(((d + 360) % 360) / 45) % 8] };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- a soft sound pad: three slow sine tones, faded in and out (no file needed). Silent when Music is off.
  function padOn() {
    try {
      if (localStorage.getItem('gc_music') === 'off' || snd) return;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = new AC(), m = c.createGain(); m.gain.value = 0; m.connect(c.destination);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(m);
      const os = [110, 164.81, 220, 277.18].map((f, i) => { const o = c.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (i - 1.5) * 5; const g = c.createGain(); g.gain.value = .22 / (1 + i * .5); o.connect(g); g.connect(lp); o.start(); return o });
      m.gain.linearRampToValueAtTime(.07, c.currentTime + 6);
      snd = { c, m, os };
    } catch (e) { snd = null }
  }
  function padOff() {
    const s = snd; snd = null; if (!s) return;
    try { s.m.gain.cancelScheduledValues(s.c.currentTime); s.m.gain.setValueAtTime(s.m.gain.value, s.c.currentTime); s.m.gain.linearRampToValueAtTime(0, s.c.currentTime + 1.2); setTimeout(() => { try { s.os.forEach(o => o.stop()); s.c.close() } catch (e) {} }, 1500) } catch (e) {}
  }

  const css = document.createElement('style');
  css.textContent = '#gcBrief{position:fixed;inset:0;z-index:10050;background:radial-gradient(ellipse at 50% 30%,#10203a 0%,#05070d 62%,#000 100%);color:#eee;font-family:Georgia,"Times New Roman",serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 22px max(16px,env(safe-area-inset-bottom));overflow:auto;-webkit-overflow-scrolling:touch;opacity:0;transition:opacity 1.6s}' +
    '#gcBrief.on{opacity:1}#gcBrief .bx{width:min(560px,100%);margin:auto;text-align:center}' +
    '#gcBrief .kick{font:600 12px system-ui,sans-serif;letter-spacing:6px;opacity:0;color:#7fb0ff;transition:opacity 2s}' +
    '#gcBrief h1{font-size:clamp(34px,9vw,58px);line-height:1.05;margin:10px 0 4px;font-weight:700;letter-spacing:1px;opacity:0;transform:translateY(10px);transition:opacity 2.4s,transform 2.4s;text-shadow:0 0 30px rgba(90,168,255,.45)}' +
    '#gcBrief .sub{font-size:16px;opacity:0;transition:opacity 2s;color:#c9a227;margin-bottom:14px;font-style:italic}' +
    '#gcBrief .rule{height:1px;width:0;margin:12px auto;background:linear-gradient(90deg,transparent,#5aa8ff,transparent);transition:width 2.2s}' +
    '#gcBrief .ln{text-align:left;margin:13px 0;opacity:0;transform:translateY(8px);transition:opacity 1.8s,transform 1.8s;font-size:clamp(15px,4.2vw,18px);line-height:1.5}' +
    '#gcBrief .ln b{display:block;font:700 11px system-ui,sans-serif;letter-spacing:3px;color:#7fb0ff;margin-bottom:2px}' +
    '#gcBrief .ln.goal{font-size:clamp(18px,5.2vw,23px);text-align:center;color:#fff;margin:16px 0}' +
    '#gcBrief .ln.goal b{color:#c9a227}' +
    '#gcBrief button.pk{display:block;width:100%;text-align:left;margin:7px 0;min-height:48px;padding:10px 12px;border-radius:10px;border:1px solid #ffffff44;background:#14233a;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer;touch-action:manipulation}#gcBrief button.pk.sel{border:2px solid #f1d36a;background:#3a3113}#gcBrief button.pk:disabled{opacity:.4}#gcBrief button.pk small{display:block;font-weight:400;opacity:.8}' +
    '#gcBrief button.more{display:block;width:100%;margin:6px 0;min-height:44px;border-radius:10px;border:1px solid #ffffff33;background:transparent;color:#9cc2ff;font:600 14px system-ui,sans-serif;cursor:pointer;touch-action:manipulation}' +
    '#gcBrief .show{opacity:1!important;transform:none!important}#gcBrief .rule.show{width:min(320px,70%)}' +
    '#gcBrief button.go{margin:18px auto 4px;display:block;min-height:58px;width:min(360px,100%);border-radius:14px;border:2px solid #f1d36a;background:linear-gradient(#d8b33a,#a8851a);color:#111;font:800 19px system-ui,sans-serif;letter-spacing:3px;cursor:pointer;touch-action:manipulation;opacity:0;pointer-events:none;transition:opacity 1.6s;box-shadow:0 0 26px rgba(216,179,58,.35)}' +
    '#gcBrief button.go.show{pointer-events:auto;animation:gcGo 2.2s infinite}#gcBrief button.go:disabled{opacity:.55!important;animation:none}#gcBrief .ln .v{display:block}@keyframes gcGo{50%{box-shadow:0 0 40px rgba(241,211,106,.7)}}' +
    '#gcBrief .skip{position:absolute;right:16px;top:max(12px,env(safe-area-inset-top));font:12px system-ui,sans-serif;opacity:.45;background:none;border:0;color:#fff;padding:10px;touch-action:manipulation}';
  document.head.appendChild(css);

  const clear = () => { timers.forEach(clearTimeout); timers = [] };
  const at = (ms, f) => timers.push(setTimeout(f, ms));

  // v288: the briefing opens the moment the story starts, a little faster, and spells out the plan (every task of the goal in order) and the first task.
  // text = the "how it begins" scene, as a string or a function (the place may still be loading when the briefing opens). refresh() fills the place in.
  const PLAN_SIG = '📄 Read the note → 🔧 Take the radio parts → ⚡ Get power → 💬 Meet the Voice → 📡 Raise the mast and go on air';
  const WORLD = 'The Accord rules the world. Bibles and churches are banned, and nobody can buy or sell without the Mark. You refuse it, so every street is a risk.';
  let cur = null;
  const planOf = (goalId, gd) => {
    if (goalId === 'signal') { let n = 2; try { n = gcRelay.CFG.goal || 2 } catch (e) {} return PLAN_SIG + '. Do it for ' + n + ' relays, then the finale night.' }
    return gd && gd.steps ? gd.steps.map(x => x[1]).join(' → ') : '';
  };
  function parts(o, d, text) {
    d = gcOpening.defOf(o) || d;
    const where = (() => { try { const t = { x: lx(o.ll[1]), z: lz(o.ll[0]) }, m = gs().me(); return rn(gs().dist(m, t)) + ' to the ' + compass(m, t) } catch (e) { return '' } })();
    const place = o.ll ? esc(o.name ? o.name.replace(/^the /, 'The ') : 'A quiet spot near you') + (where ? ' · ' + where : '') : 'Finding where it begins…';
    const first = o.ll ? 'Walk to ' + esc(o.name ? o.name.replace(/^the /, 'the ') : 'the blue lantern') + (where ? ' (' + where + ')' : '') + '. When you are there, <b style="display:inline;font:inherit;letter-spacing:0;color:#f1d36a">hold the button: ' + esc(d.task) + '</b>. You decide what to do once you have met them.' : (o.task != null ? 'Your task: ' + esc(d.task) + '. Walking there starts as soon as the place is found.' : 'Pick your task below. The place is still being found.');
    return { place, first, how: o.ll ? esc(typeof text === 'function' ? text() : text) : esc(d.title) + '…' };
  }
  function show(o, d, text, replay) {
    if (ov) return;
    const s = G().get(), pl = window.gcPerson && gcPerson.PEOPLE.find(p => p.id === s.person.id);
    const goalId = (window.gcGoals && gcGoals.id && gcGoals.id()) || s.goal || 'signal', gd = window.gcGoals && gcGoals.GOALS && gcGoals.GOALS[goalId];
    const goalT = GOAL_TXT[goalId] || (gd && gd.brief) || GOAL_TXT.signal, plan = planOf(goalId, gd), q = parts(o, d, text);
    cur = { o, d, text, replay };
    // v358 (plan #8): the first screen is short: the goal, your person, the place, your first task and your picks. The plan, the world,
    // the person's story, how it begins and why it matters are behind a MORE button. Reading the briefing again from the Notes shows everything.
    const L = (id, label, body, cls) => '<div class="ln' + (cls || '') + '" id="' + id + '"><b>' + label + '</b>' + body + '</div>';
    const back = [
      plan ? L('gbN', 'THE PLAN, STEP BY STEP', esc(plan)) : '',
      L('gbX', 'THE WORLD', esc(WORLD)),
      L('gbP', 'THE PERSON', esc(s.person.belief || '') + '. ' + esc(pl ? pl.bio : '')),
      L('gbS2', 'HOW IT BEGINS', '<span class="v">' + q.how + '</span>'),
      L('gbW', 'WHY IT MATTERS', esc(WHY[s.person.id] || 'Someone is waiting for you, and they are running out of time.'))
    ];
    const head = '<div class="kick" id="gbK">' + (replay ? 'THE BRIEFING' : 'A STORY BEGINS') + '</div>' +
      '<h1 id="gbT">' + esc((d.title || '').toUpperCase()) + '</h1>' +
      '<div class="sub" id="gbS">' + d.icon + ' ' + esc(s.person.name) + ' · ' + esc(pl ? pl.job : '') + '</div>' +
      '<div class="rule" id="gbR"></div>' +
      L('gbG', 'THE GOAL', esc(goalT), ' goal');
    const place = L('gbL', 'THE PLACE', '<span class="v">' + q.place + '</span>') + L('gbF', 'YOUR FIRST TASK', '<span class="v">' + q.first + '</span>');
    const go = '<button class="go" id="gbGo">' + (replay ? 'CLOSE' : o.ll ? 'START THE MISSION' : 'FINDING THE PLACE…') + '</button>';
    if (replay) {
      mount('<div class="bx">' + head + back.slice(0, 3).join('') + place + back[3] + back[4] + go + '</div>', replay, () => finish(o, replay),
        ['gbK', 'gbT', 'gbS', 'gbR', 'gbG', 'gbN', 'gbX', 'gbP', 'gbL', 'gbS2', 'gbF', 'gbW', 'gbGo']);
    } else {
      mount('<div class="bx">' + head + place + '<div class="ln" id="gbC"></div>' +
        '<div class="ln" id="gbM"><button class="more" id="gbMore">MORE: the plan, the world and the story ▾</button><div id="gbMB" style="display:none">' + back.join('').replace(/class="ln"/g, 'class="ln show"') + '</div></div>' + go + '</div>',
        replay, () => finish(o, replay), ['gbK', 'gbT', 'gbS', 'gbR', 'gbG', 'gbL', 'gbF', 'gbC', 'gbM', 'gbGo']);
      const mb = ov && ov.querySelector('#gbMore');
      if (mb) mb.onclick = e => { e.stopPropagation(); const b = ov.querySelector('#gbMB'), open = b.style.display === 'none'; b.style.display = open ? 'block' : 'none'; mb.textContent = open ? 'LESS ▴' : 'MORE: the plan, the world and the story ▾'; sfx('click') };
    }
    if (!replay) { ae('stat', 'briefings_seen', 1); picker() }
  }
  // the place was found after the briefing opened: fill in the three place lines and unlock the button
  function refresh() {
    if (!ov || !cur) return;
    keepPicks();
    const q = parts(cur.o, cur.d, cur.text), set = (id, h) => { const e = ov.querySelector('#' + id + ' .v'); if (e) e.innerHTML = h };
    if (cur.o.ll) { set('gbL', q.place); set('gbS2', q.how) }
    set('gbF', q.first);   // v337: also before the place is found, so the line follows the task picked below
    sync();
  }
  // ---------- v292: every choice is made here, before the mission starts: the task, how to handle it, and (if wanted) the route
  const routeNeeded = () => !!(window.gcId && !G().get().person.route);
  function sync() {
    const g = ov && ov.querySelector('#gbGo'); if (!g || !cur || cur.replay) return;
    const o = cur.o, ready = o.task != null && !routeNeeded();
    g.disabled = !(o.ll && ready);
    g.textContent = !ready ? 'PICK YOUR TASK ABOVE' : o.ll ? 'START THE MISSION' : 'FINDING THE PLACE…';
  }
  // v347 (fix #4, choices resetting): if the saved state was reloaded or reset while the briefing is open (for example the cloud save
  // arriving, or the place being found), the opening object can be a new one with the picks gone. Follow the live object and put
  // the player's last picks back, so a pick the player already made is never lost.
  function keepPicks() {
    if (!cur || cur.replay) return;
    try { const n = window.gcOpening && gcOpening.cur && gcOpening.cur(); if (n && n !== cur.o && n.pid === cur.o.pid) cur.o = n } catch (e) {}
    const o = cur.o, k = cur.pk;
    if (k && k.pid === o.pid && o.stage === 'go' && (o.task == null || (k.choice && !o.choice))) {
      if (o.task == null) o.task = k.task;
      if (!o.choice && k.choice && o.task === k.task) o.choice = k.choice;
      G().save(); picker();
    }
  }
  function picker() {
    const box = ov && ov.querySelector('#gbC'); if (!box) return;
    const o = cur.o, P0 = G().get().person;
    const btn = (k, v, on, label, off) => '<button class="pk' + (on ? ' sel' : '') + '" data-k="' + k + '" data-v="' + v + '"' + (off ? ' disabled' : '') + '>' + label + '</button>';
    let h = '<b>CHOOSE YOUR TASK</b>' + gcOpening.tasksOf(o.id).map((t, i) => btn('task', i, o.task === i, esc(t.task))).join('');
    // v355: no moral choice here any more. It is asked after the task, when the person is standing in front of you (133-story-opening.js result()).
    if (o.task != null) h += '<p style="opacity:.8">When the task is done you will meet them, and then you decide what to do.</p>';
    if (window.gcId && gcId) h += '<b>YOU ARE ' + esc(gcId.WANT[gcId.level()].name.toUpperCase()) + '. CHOOSE YOUR ROUTE</b>' + Object.keys(gcId.ROUTE).map(k => btn('route', k, P0.route === k, gcId.ROUTE[k].icon + ' ' + gcId.ROUTE[k].name + ' <small>' + esc(gcId.routeText ? gcId.routeText(k) : gcId.ROUTE[k].t) + '</small>')).join('');
    box.innerHTML = h;
    box.querySelectorAll('button.pk').forEach(b => b.onclick = () => {
      const k = b.dataset.k, v = b.dataset.v;
      if (k === 'task') { o.task = +v; o.choice = ''; refresh() }
      else if (k === 'choice') o.choice = v;
      else { P0.route = v; P0.routeAsk = 0; P0.routeT = Date.now(); ae('stat', 'routes_picked', 1) }
      cur.pk = { pid: o.pid, task: o.task, choice: o.choice };
      G().save(); sfx('click'); picker();
    });
    sync();
  }
  setInterval(() => { try { if (ov && cur && cur.o.ll) refresh() } catch (e) {} }, 1000);   // keeps the distance and direction fresh while it is read

  // the shared screen: html with the ids gbK gbT gbS gbR gbG gbP gbL gbS2 gbW gbGo (any may be missing); done() runs when the big button is pressed
  function mount(html, replay, done, ids) {
    ov = document.createElement('div'); ov.id = 'gcBrief'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = html + (replay ? '' : '<button class="skip" id="gbSk">Tap to skip ▸▸</button>');
    ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'mousedown', 'keydown'].forEach(t => ov.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov && ov.classList.add('on'));
    const q = id => ov && ov.querySelector('#' + id), rev = id => { const e = q(id); if (e) e.classList.add('show') };
    const ids2 = ids || ['gbK', 'gbT', 'gbS', 'gbR', 'gbG', 'gbP', 'gbL', 'gbS2', 'gbW', 'gbGo'], t0 = [250, 600, 1150, 1400, 1800, 2600, 3300, 4000, 4700, 5400, 6100, 6900, 7700];
    const steps = ids2.map((id, i) => [id, t0[i] || 7700]);
    if (replay) steps.forEach(([id], i) => at(300 + i * 220, () => rev(id)));
    else { padOn(); sfx('ding'); steps.forEach(([id, ms]) => at(ms, () => { rev(id); if (id === 'gbT') sfx('click') })) }
    const skip = () => { clear(); steps.forEach(([id]) => rev(id)); const k = q('gbSk'); if (k) k.remove() };
    ov.addEventListener('click', e => { if (e.target.id !== 'gbGo') skip() });
    ov.querySelector('#gbGo').onclick = e => { e.stopPropagation(); if (e.currentTarget.disabled) return; done() };
  }

  // ---------- co-op (v275): the briefing a friend reads when the host confirms them into the crew
  // i = { host, pid, pname, goal, role, roleName, roleIcon, roleLine, x, z } (x, z = where the host's mast is). Their own story is not touched.
  const ROLEWHY = {
    engineer: 'A mast that is raised too slowly is a mast that is found. Your hands make the difference between a signal and a silence.',
    runner: 'Parts and power do not carry themselves. Every minute you save is a minute the van does not get.',
    lookout: 'Everyone else is looking at the work. You are the one looking at the street.',
    keeper: 'Somebody has to hold the voice steady while the whole city listens.',
    decoy: 'You will be the one they chase. Make it a long way for them, and make it count.'
  };
  function crew(i, replay) {
    if (ov) return;
    const pl = window.gcPerson && gcPerson.PEOPLE.find(p => p.id === i.pid), job = pl ? pl.job : 'your friend';
    let where = ''; try { const m = gs().me(), t = { x: i.x, z: i.z }; where = rn(gs().dist(m, t)) + ' to the ' + compass(m, t) } catch (e) {}
    const goalT = GOAL_TXT[i.goal] || GOAL_TXT.signal;
    mount('<div class="bx">' +
      '<div class="kick" id="gbK">' + (replay ? 'THE BRIEFING' : 'YOU HAVE BEEN CALLED') + '</div>' +
      '<h1 id="gbT">' + esc(((i.host || 'A friend') + '\'s mission').toUpperCase()) + '</h1>' +
      '<div class="sub" id="gbS">' + (i.roleIcon || '') + ' You are the ' + esc(i.roleName || 'crew') + '</div>' +
      '<div class="rule" id="gbR"></div>' +
      '<div class="ln goal" id="gbG"><b>THE GOAL</b>' + esc(goalT) + '</div>' +
      '<div class="ln" id="gbP"><b>THE PERSON YOU ARE HELPING</b>' + esc(i.pname || i.host || 'Your friend') + ', a ' + esc(String(job).toLowerCase()) + ' who is risking everything for this.</div>' +
      '<div class="ln" id="gbL"><b>YOUR ROLE</b>' + esc(i.roleLine || '') + '</div>' +
      '<div class="ln" id="gbS2"><b>THE PLACE</b>The mast is ' + (where || 'close by') + '. Follow the beacon on your screen.</div>' +
      '<div class="ln" id="gbW"><b>WHY IT MATTERS</b>' + esc(ROLEWHY[i.role] || 'One person cannot do this alone.') + ' Use the signal wheel in 📣 CREW to speak without a word.</div>' +
      '<button class="go" id="gbGo">' + (replay ? 'CLOSE' : "I'M IN") + '</button></div>', replay, () => {
      clear(); padOff(); const e = ov; ov = null; if (e) { e.style.transition = 'opacity .9s'; e.classList.remove('on'); setTimeout(() => e.remove(), 1000) }
      if (!replay) { sfx('fanfare'); ae('stat', 'crew_briefings', 1); sy('👥 You are in. Follow the beacon.') }
    });
    if (!replay) ae('stat', 'briefings_seen', 1);
  }

  function finish(o, replay) {
    clear(); padOff();
    const e = ov; ov = null; if (e) { e.style.transition = 'opacity .9s'; e.classList.remove('on'); setTimeout(() => e.remove(), 1000) }
    if (replay) return;
    try {
      o.brief = 0; G().save();
      window.gcOpening && gcOpening.raise && gcOpening.raise();
      sfx('fanfare'); ae('stat', 'missions_started', 1);
      sy('🔵 The mission begins. Follow the blue lantern. Your Notes have the details.'); window.gcClock && gcClock.start();
    } catch (err) {}
    if (onStart) { try { onStart() } catch (er) {} }
  }

  window.gcBriefing = { show, crew, refresh, active: () => !!ov, replay: (o, d, t) => show(o, d, t, true), WHY, set onStart(f) { onStart = f } };
})();
