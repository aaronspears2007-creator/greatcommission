// ================= v269 MY CELL: Story build step 8. Solo, named people fill the crew roles. They can be caught and rescued later =================
// Send up to 2 of your contacts, each with one job (only when you have no human crew). Every effect is a real number, a bit weaker than a friend's:
//   Lookout: patrols notice you 20% slower and warns you when the van is 450 m out.   Runner: parts and power pick-ups 30% faster.
//   Engineer: mast work 30% faster.   Voice-keeper: broadcast needs 4 s less.   Decoy: sets the decoy box for you, about 160 m from the mast.
// When a task ends, each one may be caught (1 in 10, or 3 in 10 if the signal failed). Held people can be rescued from this screen.
// COMPROMISED FRIEND: sometimes one of them has been pressured to leak (a blue phone glows in their hand). Stand by them and ask what is wrong:
//   they are forgiven and warn you (the next van starts 60 m farther). Set up the microphone without asking and they make the call: two guards at the mast.
// Saved in gc_story_<id>: cell [{name,role,job}], g9/rly plans carry .friend. Stats: cell_sent, cell_caught, friends_redeemed.
(() => {
  const G = () => window.gcStory, S = () => window.gcShared;
  if (!G() || !S()) return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const data = () => { const s = G().get(); s.held = s.held || []; s.cell = s.cell || []; return s };
  const JOBS = { lookout: ['👀', 'Lookout', 'Patrols notice you 20% slower; early van warning'], runner: ['🚗', 'Runner', 'Pick-ups 30% faster'], engineer: ['🔧', 'Engineer', 'Mast work 30% faster'], keeper: ['🎙️', 'Voice-keeper', 'Broadcast needs 4 s less'], decoy: ['🪤', 'Decoy', 'Sets the decoy box for you'] };
  const first = n => String(n).split(' ')[0];
  const humans = () => { try { const c = gcSignalCrew; return c.guest() || c.crew.size > 0 } catch (e) { return false } };
  const has = job => !humans() && data().cell.some(m => m.job === job);
  const plan = () => { const s = data(); return s.rly && s.rly.plan };

  // ---------- effects: wrap the crew hooks the relay and danger code already read
  const C = window.gcSignalCrew;
  if (C) {
    const o = { holdMul: C.holdMul, keeperCut: C.keeperCut, fillMul: C.fillMul, onFinish: C.onFinish };
    C.holdMul = (stage, arm) => { const h = o.holdMul(stage, arm); if (h < 1) return h; return ((stage === 'parts' || stage === 'power') && has('runner')) || (stage === 'site' && arm <= 2 && has('engineer')) ? .7 : 1 };
    C.keeperCut = () => o.keeperCut() || (has('keeper') ? 4 : 0);
    C.fillMul = () => { const f = o.fillMul(); return f < 1 ? f : has('lookout') ? .8 : 1 };
    C.onFinish = how => { o.onFinish(how); if (!humans()) risk(how === 'static' ? .3 : .1) };
  }
  function risk(p) {
    const s = data();
    for (const m of s.cell.slice()) if (Math.random() < p) {
      s.cell = s.cell.filter(x => x !== m); s.held.push({ id: 'h' + Date.now() + m.name, name: m.name, role: m.role, kind: 'cell' }); ae('stat', 'cell_caught', 1);
      try { window.gcReel && gcReel.add('🚔', 'One of yours was taken', m.name + ', your ' + JOBS[m.job][1].toLowerCase() + '.') } catch (e) {}
      setTimeout(() => sy('🚔 ' + m.name + ' was caught on the way home. Open My cell to plan a rescue.'), 11000);
    }
    G().save();
  }

  // ---------- the screen
  function show() {
    const s = data(), close = G().close;
    const free = G().contacts().filter(c => !s.held.some(h => h.name === c.name) && !s.cell.some(m => m.name === c.name));
    const out = s.cell.map(m => '<div>' + JOBS[m.job][0] + ' <b>' + m.name + '</b> (' + JOBS[m.job][1] + ')</div>').join('') || '<div style="opacity:.7">Nobody is out.</div>';
    const held = s.held.map(h => '<div>⛓️ <b>' + h.name + '</b>, ' + h.role + '</div>').join('');
    const note = humans() ? '<p style="opacity:.8">Your friends fill the roles right now.</p>' : !free.length && !s.cell.length ? '<p style="opacity:.8">You need a named contact first. Share your faith, pray with someone, or light a relay.</p>' : '';
    const btns = [];
    if (!humans() && free.length && s.cell.length < 2) btns.push(['Send someone', () => pickJob(free[free.length - 1]), true]);
    if (s.cell.length) btns.push(['Call them home', () => { s.cell = []; G().save(); show() }]);
    if (s.held.length) btns.push(['Rescue ' + first(s.held[0].name), () => { close(); window.gcCapture && gcCapture.startRescue(s.held[0]) }]);
    btns.push(['Close', close]);
    G().modal('<h2 style="margin:0 0 8px">👥 My cell</h2>' + out + (held ? '<p style="margin:10px 0 2px"><b>Held</b></p>' + held : '') + note, btns);
  }
  function pickJob(c) {
    const s = data(), used = s.cell.map(m => m.job);
    G().modal('<h2 style="margin:0 0 6px">' + c.name + '</h2><p>What should they do?</p>' + Object.keys(JOBS).map(k => '<div style="font-size:13px">' + JOBS[k][0] + ' <b>' + JOBS[k][1] + '</b>: ' + JOBS[k][2] + '</div>').join(''),
      Object.keys(JOBS).filter(k => !used.includes(k)).map(k => [JOBS[k][1], () => { s.cell.push({ name: c.name, role: c.role, job: k }); ae('stat', 'cell_sent', 1); G().save(); sfx('ding'); show() }]).concat([['Back', show]]));
  }

  // ---------- figures, decoy, warnings, the compromised friend
  const figs = new Map(); let glow = null, warned = 0, rolled = '';
  const clear = () => { figs.forEach(m => sc.remove(m)); figs.clear(); if (glow) { sc.remove(glow); glow = null } };
  let last = performance.now();
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!S().story() || S().jailed() || humans() || window.HIN) { clear(); return }
      const s = data(), pl = plan(), other = s.g9 && s.g9.plan, task = pl || other;
      if (!task || !s.cell.length) { clear(); return }
      const me = S().me(), mast = pl && pl.read ? S().px(pl.site.ll) : null;
      // one of them may have been pressured
      if (rolled !== task.id) { rolled = task.id; if (task.friend === undefined && s.cell.length >= 2) { task.friend = Math.random() < .25 ? { name: s.cell[Math.floor(Math.random() * s.cell.length)].name, state: 'pressured' } : null; G().save() } }
      const fr = task.friend && task.friend.state === 'pressured' ? task.friend.name : '';
      s.cell.forEach((m, i) => {
        let f = figs.get(m.name); if (!f) { f = S().figure(i + 1); f.position.set(me.x + 2 + i, 0, me.z + 2); sc.add(f); figs.set(m.name, f) }
        const atMast = mast && S().dist(me, mast) < 90 && ['lookout', 'keeper', 'engineer'].includes(m.job);
        S().follow(f, atMast ? mast.x - 5 + i * 9 : me.x + 2.2 - i * 4.4, atMast ? mast.z + (m.job === 'lookout' ? 14 : 4) : me.z + 2.4, dt); f.visible = S().foot();
      });
      figs.forEach((f, n) => { if (!s.cell.some(m => m.name === n)) { sc.remove(f); figs.delete(n) } });
      const ff = fr && figs.get(fr);
      if (ff) { if (!glow) { glow = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 6), new THREE.MeshBasicMaterial({ color: 0x66ccff, fog: false })); sc.add(glow) } glow.visible = ff.visible; glow.position.set(ff.position.x + .3, ff.position.y + 1.35, ff.position.z + .3) } else if (glow) { sc.remove(glow); glow = null }
      if (pl && fr && pl.arm >= 3) { task.friend.state = 'leaked'; const m = S().px(pl.site.ll); S().guard({ x: m.x + 18, z: m.z }); S().guard({ x: m.x - 18, z: m.z + 8 }); G().save(); sfx('buzz'); sy('📞 ' + first(fr) + ' stepped away and made a call. Guards are coming to the mast.') }
      // the decoy sets the box
      if (pl && pl.arm >= 3 && !pl.decoy && has('decoy')) { const m = S().px(pl.site.ll), a = Math.random() * 6.283, p = { x: m.x + Math.sin(a) * 160, z: m.z + Math.cos(a) * 160 }; pl.decoy = S().ll(p); G().save(); ae('stat', 'relay_decoys', 1); sy('🪤 Your decoy set the box. The van will chase it first.') }
      // lookout warning
      const st = window.gcRelay && gcRelay.state(), v = st && st.L && st.L.van;
      if (v && mast && has('lookout') && now > warned && Math.hypot(v.x - mast.x, v.z - mast.z) < 450) { warned = now + 30000; sy('👀 Your lookout: "Van, ' + Math.round(Math.hypot(v.x - mast.x, v.z - mast.z) / 10) * 10 + ' metres out."') }
    } catch (e) { window.gcCell.err = String(e && e.stack || e).slice(0, 300) }
  }
  S().addAct(() => {
    const s = data(), task = plan() || (s.g9 && s.g9.plan), fr = task && task.friend;
    if (!fr || fr.state !== 'pressured' || !S().foot()) return null;
    const f = figs.get(fr.name); if (!f || S().dist(S().me(), { x: f.position.x, z: f.position.z }) > 5) return null;
    return { label: '💬 Ask ' + first(fr.name) + ' what is wrong', secs: 2, run: () => {
      fr.state = 'redeemed'; task.fall = (task.fall || 0) - 60; ae('stat', 'friends_redeemed', 1); G().save(); sfx('ding');
      try { window.gcReel && gcReel.add('🤝', 'Forgiven', fr.name + ' was pressured to leak, told the truth, and stayed.') } catch (e) {}
      G().modal('<h2 style="margin:0 0 6px">' + fr.name + '</h2><p>"They have my brother. They said one call and he comes home." A long silence. "I have not made it. I am sorry."</p><p>You tell them they are still one of you. They give you the van\'s route: it starts 60 m farther away.</p>', [['Stay with us', G().close, true]]);
    } };
  });

  (function addApp() {
    const grp = [...document.querySelectorAll('#mnGroups .mg')].find(g => /Me\s*(&amp;|&)/.test((g.querySelector('.mh') || {}).textContent || ''));
    const pg = grp && grp.querySelector('.pg'); if (!pg) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'myCellBtn'; b.textContent = '👥 My cell';
    b.onclick = () => { const m = document.getElementById('menuPop'); if (m) m.style.display = 'none'; show() }; pg.appendChild(b);
  })();
  window.gcCell = { show, risk, has, JOBS, err: '' };
  requestAnimationFrame(loop);
})();
