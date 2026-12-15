// ================= v269 SHARED CAPTURE AND THE JAIL CHAPTER: Story build step 6 =================
// - A regime arrest in Story mode always means a cell (at least 5 minutes), never just a fine.
// - If the Voice was walking with you, the Voice is taken too.
// - SHARED CELL: outside solitary you have a cellmate (the Voice, a friend from your crew, or a stranger). Stand by them and ask for help:
//   they pass you a tool, dig 2 spots, or distract the guards so you can lift the keycard. Once every 30 s.
// - GET OUT BY ESCAPE OR RESCUE: your cover holds and the Voice comes with you. Fallout: the next van starts 40 m closer.
//   SERVE OR PAY BAIL: your cover is burned. You are dealt a new person, the old one stays as a named contact, parts not yet on the mast are
//   confiscated, and a held Voice waits: RESCUE them, or FINISH THE JOB with a stand-in Voice (you can still rescue later from My cell).
// - CO-OP: if someone in your relay crew is caught you choose rescue or finish. If two of you are caught you help each other from your cells.
//   Messages use the server's "op" relay with title "SC". Nonviolent only.
// Saved in gc_story_<id>: cap (current stay), held [{id,name,role,kind}], rescue {id,ll}. Stats: story_captures, cell_escapes, held_rescued, friends_rescued.
(() => {
  const G = () => window.gcStory, S = () => window.gcShared;
  if (!G() || !S()) return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const data = () => { const s = G().get(); s.held = s.held || []; return s };
  const save = () => G().save();
  const story = () => S().story(), jailed = () => S().jailed();
  const regimeWhy = w => /Mark|Accord|Bibles|broadcast/i.test(String(w || ''));
  const first = n => String(n || '').split(' ')[0];
  const reel = (i, t, x) => { try { window.gcReel && gcReel.add(i, t, x) } catch (e) {} };
  window.gcStoryCapture = () => story() && window.gcLastCrime === 'regime';

  // ---------- co-op messages
  const myName = () => { try { return mpName() || 'A friend' } catch (e) { return 'A friend' } };
  const send = (to, icon, extra) => { try { if (mpConnected && mpChannel) mpChannel.send({ event: 'op', to, payload: Object.assign({ k: 'move', title: 'SC', icon, name: myName() }, extra || {}) }) } catch (e) {} };
  function partners() {
    const c = window.gcSignalCrew; if (!c || !c.crew) return [];
    const g = c.state().gst; return g && g.state === 'in' ? [g.host] : [...c.crew.keys()];
  }
  let mate = null;     // co-op: a crew member who is also in a cell {id,name}
  let coop = null;     // co-op: a crew member to break out {id,name,x,z,m}

  // ---------- a longer stay for the jail chapter
  const plan0 = window.gcJailPlan;
  window.gcJailPlan = (lvl, reason, opt) => {
    const p = plan0 ? plan0(lvl, reason, opt) : null;
    if (p && story() && (window.gcLastCrime === 'regime' || regimeWhy(reason))) p.secs = Math.max(300, p.secs);
    return p;
  };

  // ---------- jail events
  const ev0 = window.gcJailEv;
  window.gcJailEv = (kind, a, b, c) => {
    if (ev0) ev0(kind, a, b, c);
    try {
      if (kind === 'enter' && !a.moved && story() && regimeWhy(a.why)) booked();
      else if (kind === 'release') released(!!a);
    } catch (e) { window.gcCapture.err = String(e && e.stack || e).slice(0, 300) }
  };
  function booked() {
    const s = data(), pl = s.rly && s.rly.plan, p = s.person;
    s.cap = { ts: Date.now(), taken: 0 };
    if (pl && pl.voice.state === 'with') { pl.voice.state = 'held'; s.cap.taken = 1 }
    s.cap.mate = s.cap.taken ? pl.voice.name : ['Silas', 'Miriam', 'Old Bartholomew', 'Junia'][Math.floor(Math.random() * 4)];
    ae('stat', 'story_captures', 1); reel('⛓️', 'Caught', (p ? p.name : 'You') + ' was taken by the Accord.' + (s.cap.taken ? ' ' + pl.voice.name + ' was taken too.' : ''));
    save();
    const info = window.gcJailInfo && gcJailInfo();
    partners().forEach(id => send(id, 'sc_caught', info ? { lat: info.la, lon: info.lo } : {}));
    setTimeout(() => { if (jailed()) sy('🤝 ' + first(s.cap && s.cap.mate) + ' shares your cell block. Stand by them near cell 3 and ask for help. Escape and your cover holds.') }, 5000);
  }
  function released(escaped) {
    const s = data(), cap = s.cap; if (mateMesh) { sc.remove(mateMesh); mateMesh = null }
    if (mate) { if (escaped) send(mate.id, 'sc_out'); mate = null }
    if (!cap) return; s.cap = null;
    const pl = s.rly && s.rly.plan, free = escaped || cap.rescued;
    if (free) {
      ae('stat', 'cell_escapes', 1); reel('🏃', 'Out again', 'Out of the Accord cell without a file on you.');
      if (pl) { if (cap.taken && pl.voice.state === 'held') pl.voice.state = 'with'; pl.fall = (pl.fall || 0) + 40 }
      save(); setTimeout(() => sy('🕊️ Your cover holds.' + (cap.taken && pl ? ' ' + first(pl.voice.name) + ' got out with you.' : '') + (pl ? ' But they are looking now: the next van starts 40 m closer.' : '')), 6500);
      return;
    }
    // cover burned
    const old = s.person, job = old && window.gcPerson ? (gcPerson.PEOPLE.find(x => x.id === old.id) || {}).job : '';
    let lost = false;
    if (pl && pl.arm < 1 && ['power', 'voice', 'site'].includes(pl.stage)) { pl.resume = pl.stage; pl.stage = 'parts'; lost = true }
    if (old) G().join(1, 'Who you were before your cover burned', { name: old.name, role: (job || 'believer').toLowerCase() });
    let held = null;
    if (pl && cap.taken) { held = { id: 'h' + Date.now(), name: pl.voice.name, role: pl.voice.role, kind: 'voice', relay: pl.id }; s.held.push(held) }
    save();
    reel('🔥', 'Cover burned', (old ? old.name : 'You') + ' stays in the network as a contact. Someone new carries on.');
    setTimeout(() => {
      try { window.gcPerson && gcPerson.deal(true, true) } catch (e) {}
      sy('🔥 Your cover is burned.' + (lost ? ' The Accord kept the radio parts.' : ''));
      if (held) wait(() => choose(held));
    }, 2500);
  }
  function wait(fn) { const t = setInterval(() => { if (!S().busy() && !jailed()) { clearInterval(t); fn() } }, 1500) }

  // ---------- rescue or finish
  function choose(h) {
    if (!data().held.includes(h)) return;
    G().modal('<h2 style="margin:0 0 6px">Rescue or finish the job?</h2><p><b>' + h.name + '</b> is still held by the Accord.</p><p style="opacity:.85">Rescue them: a risky detour past two guards, and they speak on your relay.<br>Finish the job: find another Voice now. ' + first(h.name) + ' waits in a cell.</p>',
      [['Rescue ' + first(h.name), () => { G().close(); startRescue(h) }, true], ['Finish the job', () => { G().close(); finishWithout(h) }]]);
  }
  function startRescue(h) {
    const s = data(), pl = s.rly && s.rly.plan, p = S().place(['office', 'hard'], 150, 450);
    s.rescue = { id: h.id, ll: S().ll(p) };
    if (pl && h.relay === pl.id && pl.stage !== 'rescue') { if (pl.stage !== 'parts') pl.resume = pl.stage; pl.lost = pl.stage === 'parts'; pl.stage = 'rescue' }
    save(); sy('🗝️ A believer on the night shift marks a back door with a blue lantern. Two guards walk nearby.');
  }
  function finishWithout(h) {
    const s = data(), r = s.rly, pl = r && r.plan; if (!pl) return;
    if (r.burned.indexOf(h.name) < 0) r.burned.push(h.name);
    try { const fall = r.fall; const v = gcRelay.makePlan(pl.n).voice; r.fall = fall; pl.voice = v } catch (e) { return }
    if (pl.stage === 'parts') pl.resume = 'voice'; else pl.stage = 'voice';
    save(); sy('🎙️ Someone else may speak tonight: ' + pl.voice.name + ', at ' + pl.voice.home + '.');
  }
  let O = null;   // rescue lantern and guards {key, lan, g:[]}
  function clearO() { if (!O) return; sc.remove(O.lan); (O.g || []).forEach(o => { try { o.x = 1e7 } catch (e) {} }); O = null }
  function rescued(h) {
    const s = data(), pl = s.rly && s.rly.plan;
    s.held = s.held.filter(x => x !== h); s.rescue = null; ae('stat', 'held_rescued', 1); sfx('fanfare');
    if (pl && h.relay === pl.id && pl.stage === 'rescue') { pl.voice.state = 'with'; if (pl.lost) pl.stage = 'parts'; else pl.stage = pl.resume || 'site'; if (pl.lost) pl.resume = 'site'; pl.lost = false }
    else G().join(1, 'You got them out of a cell', { name: h.name, role: h.role });
    reel('🗝️', 'Rescue', h.name + ' walked out of an Accord cell.'); save(); sy('🗝️ ' + first(h.name) + ' slips out the back door. "I did not think anyone would come."');
  }
  S().addAct(() => {
    if (jailed() || !S().foot()) return null;
    const s = data();
    if (s.rescue) { const h = s.held.find(x => x.id === s.rescue.id); if (h && S().dist(S().me(), S().px(s.rescue.ll)) < 8) return { label: '🗝️ Slip ' + first(h.name) + ' out', secs: 6, run: () => rescued(h) } }
    if (coop && S().dist(S().me(), coop) < 25) return { label: '🗝️ Break ' + first(coop.name) + ' out', secs: 6, run: () => { send(coop.id, 'sc_free'); ae('stat', 'friends_rescued', 1); sy('🤝 ' + coop.name + ' is out.'); sc.remove(coop.m); coop = null } };
    return null;
  });

  // ---------- the cellmate
  const CELL = { x: -30000 - 23, z: -52000 + 3 };
  let mateMesh = null, cd = 0;
  function help() {
    cd = Date.now() + 30000;
    if (mate) { send(mate.id, 'sc_aid', { txt: 'dig' }); sy('🤝 You pass ' + mate.name + ' a hand through the wall: a tool and a turn at digging.'); return }
    const n = first(data().cap.mate);
    for (const k of ['tool', 'dig', 'distract']) { const r = window.gcJailAid && gcJailAid(k); if (r && r.ok) { sfx('click'); sy(k === 'tool' ? '🥄 ' + n + ' slides you a spoon under the blanket.' : k === 'dig' ? '⛏️ ' + n + ' digs while you watch. ' + r.txt.replace('Your friend dug', 'They dug') : '🗣️ ' + n + ' starts an argument about soup. The guards are busy for 45 seconds: lift a keycard now.'); return } }
    sy('🤝 ' + n + ': "Nothing more I can do right now."');
  }
  S().addAct(() => {
    const s = data(); if (!jailed() || !s.cap || Date.now() < cd || (window.gcJailTier && gcJailTier() === 'solo')) return null;
    return Math.hypot(P.position.x - CELL.x, P.position.z - CELL.z) < 4 ? { label: '🤝 Ask ' + first(mate ? mate.name : s.cap.mate) + ' for help', secs: 2, run: help } : null;
  });

  const om = window.gcOpMsg;
  window.gcOpMsg = function (p) {
    if (!p || p.title !== 'SC') return om && om.apply(this, arguments);
    try {
      if (typeof p.from !== 'string' || !story() || !partners().includes(p.from)) return;
      const nm = String(p.name || 'A friend').slice(0, 20);
      if (p.icon === 'sc_caught') {
        if (jailed()) { mate = { id: p.from, name: nm }; sy('⛓️ ' + nm + ' was taken too. You can help each other from your cells.'); send(p.from, 'sc_here'); return }
        const q = isFinite(+p.lat) && +p.lat ? { x: lx(+p.lon), z: lz(+p.lat) } : null;
        wait(() => G().modal('<h2 style="margin:0 0 6px">' + nm + ' was caught</h2><p>Rescue them, or finish the job and hope they find their own way out?</p>', [['Rescue ' + first(nm), () => { G().close(); if (!q) return; const m = S().lantern(0xff8844); S().put(m, q); sc.add(m); coop = { id: p.from, name: nm, x: q.x, z: q.z, m }; sy('🟠 An orange lantern marks where they are held. Get close and hold the button.') }, true], ['Finish the job', () => G().close()]]));
      } else if (p.icon === 'sc_here' && jailed()) mate = { id: p.from, name: nm };
      else if (p.icon === 'sc_aid' && jailed()) { const r = window.gcJailAid && (gcJailAid('dig')); if (r && r.ok) sy('⛏️ ' + nm + ' helped you dig. ' + r.txt.replace('Your friend dug', 'They dug')) }
      else if ((p.icon === 'sc_free' || p.icon === 'sc_out') && jailed()) { const s = data(); if (s.cap) s.cap.rescued = 1; if (window.gcJailFree) gcJailFree('🤝 ' + nm + (p.icon === 'sc_out' ? ' got out and left the way open for you.' : ' got you out.')) }
    } catch (e) { window.gcCapture.err = String(e && e.stack || e).slice(0, 300) }
  };

  // ---------- world objects
  setInterval(() => {
    try {
      if (!story()) { clearO(); if (mateMesh) { sc.remove(mateMesh); mateMesh = null } return }
      const s = data();
      if (jailed() && s.cap && !mateMesh && window.gcJailTier && gcJailTier() !== 'solo') { mateMesh = S().figure(3); mateMesh.position.set(CELL.x, 0, CELL.z); mateMesh.rotation.y = Math.PI / 2; sc.add(mateMesh) }
      if (mateMesh && (!jailed() || (window.gcJailTier && gcJailTier() === 'solo'))) { sc.remove(mateMesh); mateMesh = null }
      const key = s.rescue && s.rescue.id;
      if (O && O.key !== key) clearO();
      if (key && !O && !jailed()) { const p = S().px(s.rescue.ll); if (S().dist(p, S().me()) < 380) { const lan = S().lantern(0x5aa8ff); S().put(lan, p); sc.add(lan); O = { key, lan, g: [S().guard({ x: p.x + 14, z: p.z }), S().guard({ x: p.x - 8, z: p.z + 16 })].filter(Boolean) } } }
    } catch (e) {}
  }, 800);
  window.gcCapture = { choose, startRescue, help, err: '' };
})();
