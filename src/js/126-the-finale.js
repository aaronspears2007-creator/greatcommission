// ================= v268 THE FINALE: Story build step 7. Every lit relay goes live at once, you choose the passage, and the story ends hopefully =================
// Vision: docs/GAME_VISION.md ("The finale", "Endings"). Starts by itself when the goal's relays are lit (2 in a solo story, see gcRelay.CFG.goal), after a short quiet.
// 1. A paper note asks which passage goes out tonight (3 of 5, chosen at random). Each passage has a real, spelled-out effect:
//    Psalm 23 Peace: every false signal holds a van 10 s longer.   John 1 Light: vans start 15% farther away.   Romans 8 Love: each relay that holds brings 1 more believer.
//    Isaiah 40 Strength: the night is 10 s shorter.                 Matthew 5 City on a hill: neighbours at a mast hold a van off 25 s instead of 15 s.
// 2. THE LONG NIGHT (120 s): one locator van drives at EVERY lit mast. Solo, NPC cell members keep each mast on air; you choose which to save. At each mast you can
//    "Send a false signal" (v317: tap three times with the needle in the green, within 14 m, on foot): the van loses 40 s, then 25 s, then 15 s there (three uses per mast). If a van reaches a mast while you stand within 30 m,
//    the neighbours gather round and it backs off (15 s, longer with Matthew 5); otherwise that relay goes DARK. At the end the relay nearest you always holds (the neighbours relight it).
// 3. Endings (all hopeful): FULL SIGNAL (every relay held), FLICKERS (some went dark), LAST LIGHT (one held). Each has an epilogue about a family that heard the chosen passage.
//    Pay $200 / $100 / $50, plus 2 believers per held relay. Then you may start a new story (a newly dealt person) or keep playing as you are. Relays and Voices of the old story are cleared.
// Phone friendly: one thin chip ("2/2 lit 1:12"), a small sign over each mast (📡 holding, 🚐 van close, 🌑 dark), one timing button near a mast. Nothing else on screen.
// Saved: gc_story_<id>.rly.ends = [{ending, held, total, passage, voices, ts, who, job, back}] and .rly.stories. The running night is not saved (a reload restarts it).
// Stats: stories_done, ending_full, ending_flick, ending_last, relays_held, passages_aired, false_signals; max endings_seen (3 kinds). Test hooks: gcFinale.start(i), gcFinale.skip(secs), gcFinale.state().
// Needs 115 (gcStory), 117 (gcStorySpot), 122 (gcRelay with lit and clearLit), 121 (gcPerson, optional).
(() => {
  const G = () => window.gcStory, RL = () => window.gcRelay;
  if (!G() || !RL() || typeof THREE === 'undefined') return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const CFG = { night: 120, vanSpeed: 9, farMin: 520, farMax: 780, delays: [40, 25, 15], reach: 14, near: 30, stall: 15, vanCatch: 26, warnAt: 330, quiet: 30000, payFull: 200, payFlick: 100, payLast: 50, netPer: 2 };
  const PASSAGES = [
    { id: 'psalm', ref: 'Psalm 23', verse: 'Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me.', title: 'Peace', fx: 'Every false signal holds a van 10 s longer.', epi: 'In a basement, a grandmother who had not spoken in a week whispers the words along with the radio, and her grandson stops shaking.' },
    { id: 'john', ref: 'John 1:5', verse: 'And the light shineth in darkness; and the darkness comprehended it not.', title: 'Light', fx: 'Vans start 15% farther away.', epi: 'In a dark apartment, a boy holds up his cupped hands to the glow of a tiny speaker as if it were a candle, and his mother lets him.' },
    { id: 'rom', ref: 'Romans 8:38-39', verse: 'Neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come... shall be able to separate us from the love of God.', title: 'Love', fx: 'Each relay that holds brings 1 more believer.', epi: 'In a truck stop kitchen, a cook who has not prayed in twenty years turns the grill off and just stands there listening with her eyes closed.' },
    { id: 'isa', ref: 'Isaiah 40:31', verse: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.', title: 'Strength', fx: 'The night is 10 s shorter.', epi: 'In a hospital stairwell, a night nurse sits down on the steps for the first time in twelve hours and lets the words hold her up.' },
    { id: 'mat', ref: 'Matthew 5:14', verse: 'Ye are the light of the world. A city that is set on an hill cannot be hid.', title: 'City on a hill', fx: 'Neighbours at a mast hold a van off 25 s instead of 15 s.', epi: 'On a rooftop three streets over, two neighbours who never spoke find they are both listening, and one of them waves.' }
  ];
  const ENDS = {
    full: { icon: '🌟', name: 'Full Signal', line: 'Every light held. By morning the whole city knew someone was still speaking.', pay: CFG.payFull },
    flick: { icon: '💡', name: 'Flickers', line: 'Some lights went dark, and some did not. The ones that held were enough to be found.', pay: CFG.payFlick },
    last: { icon: '🕯️', name: 'Last Light', line: 'One light held. One is all it takes for someone in the dark to turn toward it.', pay: CFG.payLast }
  };
  const RS = () => { const s = G().get(); if (!s.rly) s.rly = { plan: null, done: [], burned: [], promises: [], fall: 0, lastEnd: 0 }; return s.rly };
  const story = () => { try { return G().story() && G().get().seen && G().get().mode === 'story' } catch (e) { return false } };
  const jailed = () => window.gcJailed && gcJailed();
  const px = ll => ({ x: lx(ll[1]), z: lz(ll[0]) }), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const pp = () => ({ x: P.position.x, z: P.position.z });
  const first = n => String(n || '').split(' ')[0];
  const compass = (a, b) => { const d = Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI, n = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']; return n[Math.round(((d + 360) % 360) / 45) % 8] };
  const paper = (html, btns) => G().modal('<div style="background:#efe6c8;color:#2a2110;border-radius:8px;padding:16px 18px;font-family:Georgia,serif;line-height:1.5;box-shadow:0 2px 14px #000a">' + html + '</div>', btns);
  const W = new THREE.Group(); sc.add(W);
  let F = null, choices = null, pending = false, last = performance.now(), quiet = 0;
  const T = {};
  function tex(ch) { if (T[ch]) return T[ch]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = 'rgba(10,14,22,.82)'; x.beginPath(); x.arc(64, 64, 60, 0, 6.283); x.fill(); x.font = '78px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 70); return T[ch] = new THREE.CanvasTexture(c) }
  const vanMat = new THREE.MeshLambertMaterial({ color: 0x5b6470 }), darkMat = new THREE.MeshLambertMaterial({ color: 0x23272e }), lampMat = new THREE.MeshBasicMaterial({ color: 0x4a7bff });
  function mkVan() { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 5), vanMat); b.position.y = 1.5; g.add(b); const d = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .2, 10), darkMat); d.position.set(0, 3, -.6); g.add(d); const l = new THREE.Mesh(new THREE.SphereGeometry(.22, 6, 6), lampMat); l.position.set(0, 2.8, 1.8); g.add(l); g.userData.dish = d; g.userData.lamp = l; return g }
  // ---------- chip + hold button
  const chip = document.createElement('div');
  chip.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 74px);transform:translateX(-50%);z-index:60;padding:4px 12px;border-radius:999px;font:700 13px system-ui,sans-serif;color:#fff;background:rgba(20,24,32,.82);pointer-events:none;display:none;white-space:nowrap';
  const btn = document.createElement('button');
  btn.style.cssText = 'position:fixed;left:50%;bottom:128px;transform:translateX(-50%);z-index:61;padding:12px 18px;border-radius:12px;border:2px solid #ffd23f;background:#2b3f5c;color:#fff;font:700 15px system-ui,sans-serif;display:none;touch-action:none;user-select:none';
  document.body.append(chip, btn);
  // v317: the false signal is a timing game on the button itself: tap while the needle is in the green, three times.
  let act = null, at = null, hits = 0, zone = 40, pos = 0, sweep = 0;
  const ZONE = 20;
  btn.addEventListener('pointerdown', e => {
    e.preventDefault(); if (!act) return;
    if (pos < zone || pos > zone + ZONE) { hits = 0; sfx('buzz'); return }
    zone = 5 + Math.random() * 70; sfx('click'); if (++hits < 3) return;
    hits = 0; const gain = CFG.delays[act.uses] + (F.pas.id === 'psalm' ? 10 : 0); act.uses++; act.van.pause = Math.max(act.van.pause, 0) + gain; act.warned = 0; ae('stat', 'false_signals', 1); sfx('ding'); sy('📻 A false signal goes out. The van turns the wrong way and loses ' + gain + ' s' + (act.uses >= CFG.delays.length ? '. The regime will not fall for that again here.' : '.'));
  });
  // ---------- start
  function ready() {
    const R = RS(); pending = true; sfx('banner');
    sy('📻 Every lamp is lit. Tonight the Accord answers. A folded note is waiting for you.');
    const pool = PASSAGES.slice().sort(() => Math.random() - .5).slice(0, 3); choices = pool;
    paper('<p style="margin:0 0 8px"><i>Tonight every mast goes on air at once.</i></p><p style="margin:0 0 8px">The Accord knows. Vans are coming for <b>every</b> mast, and our people at each one will hold the line as long as they can. You cannot be everywhere. <b>Go where you are needed.</b> A false signal buys a mast time. If you stand with the neighbours at a mast, the van backs off.</p><p style="margin:0 0 10px"><b>One thing is left to choose: the words we send out.</b></p>' +
      pool.map(p => '<p style="margin:0 0 6px"><b>' + p.ref + ' (' + p.title + ')</b>: ' + p.fx + '</p>').join(''),
      pool.map((p, i) => [p.ref, () => { G().close(); start(PASSAGES.indexOf(p)) }, i === 0]));
  }
  function start(pi) {
    const R = RS(), pas = PASSAGES[pi] || PASSAGES[0], n = R.done.length; if (!n) { pending = false; return }
    const rel = R.done.map(rec => {
      const m = px(rec.ll), far = (CFG.farMin + Math.random() * (CFG.farMax - CFG.farMin)) * (pas.id === 'john' ? 1.15 : 1), a = Math.random() * 6.283;
      let x = m.x + Math.sin(a) * far, z = m.z + Math.cos(a) * far;
      try { const s = window.gcStorySpot && gcStorySpot(x, z, 0, 60); if (s) { x = s.x; z = s.z } } catch (e) {}
      const g = mkVan(); g.position.set(x, gy(x, z), z); W.add(g);
      const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('📡'), depthTest: false, transparent: true })); sg.scale.set(5, 5, 1); sg.position.set(m.x, gy(m.x, m.z) + 36, m.z); W.add(sg);
      return { rec, m, van: { g, x, z, h: 0, pause: 0, s: 0, back: 0 }, uses: 0, dark: false, sg, sgc: '📡', warned: 0, said: 0 };
    });
    F = { t: CFG.night - (pas.id === 'isa' ? 10 : 0), pas, rel, held: 0 }; pending = false; sfx('siren');
    ae('stat', 'passages_aired', 1);
    sy('📻 ON AIR, everywhere. ' + pas.ref + ' goes out. Hold the line until the night is over.');
  }
  // ---------- end
  function endNight() {
    const R = RS(), me = pp(), pas = F.pas;
    let best = null; for (const r of F.rel) { const d = dist(r.m, me); if (!best || d < best.d) best = { r, d } }
    if (best && best.r.dark) { best.r.dark = false; sy('🔆 The neighbours relight ' + (best.r.rec.name || 'the nearest mast') + ' as you arrive.') }
    const total = F.rel.length, held = F.rel.filter(r => !r.dark).length, kind = held >= total ? 'full' : held <= 1 ? 'last' : 'flick', E = ENDS[kind];
    const rt = window.gcId ? gcId.ending(held) : { net: 0, pay: 0, line: '' }, net = held * CFG.netPer + (pas.id === 'rom' ? held : 0) + rt.net;
    try { missionReward += E.pay + rt.pay; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); window.cpDirty && window.cpDirty() } catch (e) {}
    const s = G().get(); G().join(net, 'Heard the broadcast');
    const voices = R.done.map(d => d.voice).filter(Boolean);
    try { window.gcReel && (gcReel.add(E.icon, E.name, held + ' of ' + total + ' relays held. ' + pas.ref + ': ' + pas.epi), gcReel.end()) } catch (e) {}
    const stillHeld = (s.held || []).map(h => h.name);
    R.ends = R.ends || []; R.ends.push({ ending: kind, held, total, passage: pas.id, voices, ts: Date.now(), who: (s.person && s.person.name) || '', job: (() => { try { const p = gcPerson.PEOPLE.find(x => x.id === s.person.id); return p ? p.job : '' } catch (e) { return '' } })() });   // v361: who, so 171-come-back.js can have them write later R.stories = (R.stories || 0) + 1;
    try { window.gcClock && gcClock.stop(true) } catch (e) {} ae('stat', 'stories_done', 1); ae('stat', 'ending_' + kind, 1); ae('stat', 'relays_held', held);
    try { const seen = JSON.parse(localStorage.getItem('gc_endings_seen') || '{}'); seen[kind] = 1; localStorage.setItem('gc_endings_seen', JSON.stringify(seen)); ae('max', 'endings_seen', Object.keys(seen).length) } catch (e) {}
    clearNight(); try { window.gcGoals && gcGoals.next() } catch (e) {} R.done = []; R.burned = []; R.promises = []; R.fall = 0; R.lastEnd = Date.now(); R.plan = null; try { RL().clearLit() } catch (e) {}
    G().save(); G().hud(); sfx(kind === 'full' ? 'fanfare' : 'ding');
    const vn = voices.length ? first(voices[voices.length - 1]) : 'The Voice';
    paper('<div style="text-align:center;font-size:34px;margin-bottom:2px">' + E.icon + '</div><h2 style="margin:0 0 6px;text-align:center">' + E.name + '</h2>' +
      '<p style="margin:0 0 8px;text-align:center"><i>' + pas.ref + ': “' + pas.verse + '”</i></p>' +
      '<p style="margin:0 0 8px">' + E.line + '</p><p style="margin:0 0 8px">' + pas.epi + '</p><p style="margin:0 0 8px">' + vn + ' switches off the microphone and, for the first time in a long while, sleeps.</p>' +
      (rt.line ? '<p style="margin:0 0 8px">' + rt.line + '</p>' : '') + (stillHeld.length ? '<p style="margin:0 0 8px">' + stillHeld.join(', ') + (stillHeld.length > 1 ? ' are' : ' is') + ' still held. You will not forget.</p>' : '') +
      '<p style="margin:0"><b>' + held + ' of ' + total + ' relays held.</b> +$' + (E.pay + rt.pay) + ', ' + net + ' people join you.</p>',
      [['Highlight reel', () => { window.gcReel && gcReel.show() }], ['Start a new story', () => { G().close(); try { window.gcPerson && gcPerson.deal(true) } catch (e) {} }, true]]);
  }
  function clearNight() { while (W.children.length) W.remove(W.children[0]); F = null; chip.style.display = 'none'; btn.style.display = 'none' }
  // ---------- loop
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!story()) { W.visible = false; chip.style.display = 'none'; btn.style.display = 'none'; return }
      if (typeof paused !== 'undefined' && paused) return;
      W.visible = true; const R = RS(), me = pp();
      if (!F) {
        chip.style.display = 'none'; btn.style.display = 'none';
        if (pending && !document.getElementById('etModal')) pending = false;   // the note was dismissed: it comes back
        const sm = document.getElementById('startMenu');
        const ok = R.done.length >= (RL().CFG.goal || 2) && !R.plan && !pending && !jailed() && !window.HIN && !document.getElementById('etModal') && !document.getElementById('whatsNew') && !(sm && sm.style.display !== 'none') && Date.now() - (R.lastEnd || 0) > CFG.quiet;
        if (ok) { quiet += dt; if (quiet > 6) { quiet = 0; ready() } } else quiet = 0;
        return;
      }
      if (jailed()) return;
      F.t -= dt;
      const lit = RL().lit || {};
      let nLit = 0;
      for (const r of F.rel) {
        const v = r.van, d = dist(v, r.m), foot = typeof drv === 'undefined' || !drv;
        // van drives at the mast (steers round walls and water); paused vans sit with the dish turning
        if (v.pause > 0) v.pause -= dt;
        else if (!r.dark) {
          let a = Math.atan2(r.m.x - v.x, r.m.z - v.z); const bad = (x, z) => { try { return blocked(x, z, 1.8) || inWater(x, z) } catch (e) { return false } };
          const clear = ang => { for (const f of [8, 16, 26]) { if (f > d - 3) break; if (bad(v.x + Math.sin(ang) * f, v.z + Math.cos(ang) * f)) return false } return true };
          if (d > 9 && !clear(a)) { const s = v.s || (Math.random() < .5 ? 1 : -1); let ok = false; for (const o of [.5, 1, 1.5]) { if (clear(a + o * s)) { a += o * s; v.s = s; ok = true; break } if (clear(a - o * s)) { a -= o * s; v.s = -s; ok = true; break } } if (!ok) a += 1.5 * (v.s || 1) }
          let dh = a - v.h; while (dh > Math.PI) dh -= 6.283; while (dh < -Math.PI) dh += 6.283; v.h += dh * Math.min(1, dt * 4);
          v.x += Math.sin(v.h) * CFG.vanSpeed * dt; v.z += Math.cos(v.h) * CFG.vanSpeed * dt;
        }
        v.g.position.set(v.x, gy(v.x, v.z), v.z); v.g.rotation.y = v.h; v.g.userData.dish.rotation.y += dt * 3; v.g.userData.lamp.visible = Math.sin(now / 150) > 0; v.g.visible = true;
        if (!r.dark && !r.warned && d < CFG.warnAt) { r.warned = 1; sfx('siren'); sy('🚐 A van is closing on ' + (r.rec.name || 'a mast') + ' from the ' + compass(r.m, v) + '.') }
        if (!r.dark && d < CFG.vanCatch && v.pause <= 0) {
          if (dist(me, r.m) < CFG.near) { v.pause = CFG.stall + (F.pas.id === 'mat' ? 10 : 0); v.x -= Math.sin(v.h) * 70; v.z -= Math.cos(v.h) * 70; r.warned = 0; sfx('ding'); if (!r.said) { r.said = 1; sy('🤝 The neighbours gather round the mast. The van backs away.') } }
          else { r.dark = true; sfx('buzz'); sy('🌑 ' + (r.rec.name || 'A mast') + ' went dark.'); try { if (lit[r.rec.id]) lit[r.rec.id].visible = false } catch (e) {} }
        }
        if (!r.dark) nLit++;
        const sgc = r.dark ? '🌑' : d < 220 ? '🚐' : '📡'; if (sgc !== r.sgc) { r.sgc = sgc; r.sg.material.map = tex(sgc); r.sg.material.needsUpdate = true }
        r.sg.visible = dist(me, r.m) < 2500;
      }
      // the chip
      const left = Math.max(0, Math.ceil(F.t)), mm = Math.floor(left / 60), ss = ('0' + (left % 60)).slice(-2);
      chip.textContent = '🕯️ ' + nLit + '/' + F.rel.length + ' lit · ' + mm + ':' + ss; chip.style.background = nLit < F.rel.length ? 'rgba(150,50,40,.88)' : 'rgba(20,24,32,.82)'; chip.style.display = 'block';
      // the hold button at a mast
      act = null; const foot = typeof drv === 'undefined' || !drv;
      if (foot && !window.HIN && !document.getElementById('etModal')) for (const r of F.rel) if (!r.dark && r.uses < CFG.delays.length && dist(me, r.m) < CFG.reach) { act = r; break }
      if (act !== at) { at = act; hits = 0 }
      if (act) {
        sweep += dt * (70 + act.uses * 25); pos = sweep % 200; if (pos > 100) pos = 200 - pos;
        const n = 'transparent ', g = '#4f8a3a ';
        btn.style.display = 'block'; btn.style.width = 'min(320px,88vw)';
        btn.style.background = 'linear-gradient(to right,' + n + (pos - 1.5) + '%,#fff ' + (pos - 1.5) + '%,#fff ' + (pos + 1.5) + '%,' + n + (pos + 1.5) + '%),linear-gradient(to right,#2b3f5c ' + zone + '%,' + g + zone + '%,' + g + (zone + ZONE) + '%,#2b3f5c ' + (zone + ZONE) + '%)';
        const t = '📻 Tap in the green · ' + hits + '/3'; if (btn.textContent !== t) btn.textContent = t;
      } else btn.style.display = 'none';
      if (F.t <= 0) endNight();
    } catch (e) { window.gcFinale && (window.gcFinale.err = String(e && e.stack || e).slice(0, 400)) }
  }
  requestAnimationFrame(loop);
  window.gcFinale = { CFG, PASSAGES, ENDS, err: '', state: () => F, start: i => { const R = RS(); if (!F && R.done.length) start(i || 0) }, skip: s => { if (F) F.t -= s || 30 } };
})();
