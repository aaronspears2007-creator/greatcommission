// ================= v269 MORE GOALS: Story build step 9. Exodus, The Press, The Rescue, The Haven =================
// Each story has exactly ONE goal (Light the Signal lives in 122 and 126). Same ingredients: a note under a stone, a lantern marks the next real
// place, hold the button to do the work, guards watch the dangerous places, an ending with an epilogue and the highlight reel.
// Followers walk with you. Every time a patrol calls you in, one of them slips away (partial win). Goals can be picked from the story panel.
// LONGPLAY: after an ending you keep the same person and people, and the next goal's note appears by itself. Lit relays stay lit.
// Saved in gc_story_<id>: goal, g9 {plan, done, lastEnd}, longplay. Stats: goals_done, goal_exodus, goal_press, goal_rescue, goal_haven, saved_people.
// Test hooks: gcGoals.set(id), gcGoals.skip(), gcGoals.plan().
(() => {
  const G = () => window.gcStory, S = () => window.gcShared;
  if (!G() || !S() || typeof THREE === 'undefined') return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  // step: [next-stop name, button, hold seconds, place kinds (null = beside a road), min m, max m, line when done, extra]
  const GOALS = {
    signal: { name: 'Light the Signal', icon: '📡' },
    exodus: { name: 'Exodus', icon: '🚶', brief: 'The Hadleys are marked for arrest on Friday. Three of them. Get them across the line.', end: 'A border guard looks at the sky for a very long time while a family walks past him.', steps: [
      ['the family\'s house', '🚪 Knock quietly', 2, ['house', 'apt'], 140, 600, '🚶 "We are ready." Three of them follow you, one carrying a kettle.', { join: 3 }],
      ['food and blankets', '🎒 Pack supplies', 4, ['shop', 'strip', 'mall'], 150, 800, '🎒 Bread, blankets, batteries.', { guards: 1 }],
      ['the travel papers', '📄 Collect the papers', 4, ['office', 'house'], 150, 800, '📄 The stamps are still wet.', { guards: 1 }],
      ['the border crossing', '🚩 Cross together', 3, null, 600, 1000, '🚩 One by one they step over the line.', { guards: 3 }]] },
    press: { name: 'The Press', icon: '🖨️', brief: 'There are more people asking for a Bible than there are Bibles. Print them.', end: 'A woman reads the first page at a bus stop with the cover of a cookbook around it.', steps: [
      ['a stack of paper', '📦 Load the paper', 4, ['shop', 'mall', 'office'], 140, 800, '📦 Paper for two hundred copies.', { guards: 1, cargo: 1 }],
      ['the ink', '🛢️ Take the ink', 4, ['school', 'univ', 'office'], 150, 800, '🛢️ Black ink, two tins.', { guards: 1, cargo: 1 }],
      ['the press', '🔧 Set the type', 5, ['ware', 'fact', 'barn'], 200, 900, '🔧 Letter by letter, backwards.', { cargo: 1 }],
      ['the press again', '🖨️ Run the press', 12, 'same', 0, 0, '🖨️ Warm pages stack up. That was loud.', { guards: 2, cargo: 1, loud: 1 }],
      ['the first house', '📖 Leave a bundle', 3, ['house', 'apt'], 120, 500, '📖 A curtain moves.', { cargo: 1 }],
      ['the second house', '📖 Leave a bundle', 3, ['house', 'apt'], 120, 500, '📖 The door opens before you knock.', { cargo: 1, guards: 1 }],
      ['the last house', '📖 Leave a bundle', 3, ['house', 'apt'], 120, 500, '📖 The last bundle is gone.', { guards: 1 }]] },
    rescue: { name: 'The Rescue', icon: '🗝️', brief: 'Pastor Elias is held in a back office that is not on any map. Get him out without a hand raised.', end: 'That night thirty people hear his voice again in a basement, and nobody can stop crying.', steps: [
      ['a place to watch from', '👀 Watch the guards change', 20, ['office', 'hard'], 250, 700, '👀 They change every twenty minutes, and the back door waits unwatched.', { guards: 2, mark: 'hold' }],
      ['the forger', '📄 Forge a transfer order', 5, ['house', 'office'], 150, 700, '📄 A transfer order with a very convincing signature.', {}],
      ['a corner near the holding office', '📻 Set the noise box', 3, 'hold', 60, 90, '📻 In two minutes it will play a car alarm.', { guards: 1 }],
      ['the holding office', '🗝️ Walk him out', 8, 'back', 0, 0, '🗝️ "Is it really you?" He follows.', { guards: 2, join: 1 }],
      ['the safe house', '🐟 Bring him home', 3, null, 450, 800, '🐟 The door with the chalk fish opens.', { guards: 1 }]] },
    breakout: { name: 'Break Them Out', icon: '⛓️', brief: 'Believers are locked up for refusing the Mark. Get them out and fly them to the safe house before anyone notices. Your team: an ex-cop, a nurse, a mechanic and a pastor\'s kid.', end: 'At the safe house a family that had set three empty places at the table finally sits down to eat.', steps: [
      ['the uniform locker', '👮 Get the uniforms', 4, ['shop', 'office'], 150, 700, '👮 The ex-cop says these will pass.', { guards: 1 }],
      ['the pilot', '🛩️ Meet the pilot', 3, ['ware', 'barn', 'fact'], 250, 900, '🛩️ "Engine will be warm. Do not be long."', { mark: 'home' }],
      ['the jail', '🔭 Scout the jail', 5, ['office', 'hard'], 250, 800, '🔭 The nurse has the cell block. The mechanic has the breaker box.', { guards: 1, mark: 'hold' }],
      ['the jail', '⛓️ Break them out', 12, 'same', 0, 0, '⛓️ Out the back and into the dark.', { find: 1 }],
      ['the plane', '🛫 Get them aboard', 4, 'home', 0, 0, '🛫 Wheels up.', { guards: 1 }],
      ['the safe house', '🐟 Lead them in', 3, null, 450, 800, '🐟 The door with the chalk fish opens.', {}]] },
    haven: { name: 'The Haven', icon: '🏚️', brief: 'Families are sleeping in cars. Build them a hidden room that nobody will look for.', end: 'A child draws a door on the new wall in chalk, and then a fish on the door.', steps: [
      ['timber', '🪵 Load timber', 4, ['ware', 'barn', 'shop'], 150, 800, '🪵 Old beams, still strong.', { cargo: 1 }],
      ['tools', '🔨 Borrow tools', 4, ['auto', 'shop', 'fact'], 150, 800, '🔨 A hammer, a saw, and no questions.', { cargo: 1, guards: 1 }],
      ['the hidden site', '🧹 Clear the floor', 6, ['barn', 'ware', 'house'], 300, 900, '🧹 Under the straw there is room for twelve.', { mark: 'home', cargo: 1 }],
      ['the walls', '🔨 Raise the walls', 10, 'same', 0, 0, '🔨 A wall that looks like it has always been there.', { guards: 1 }],
      ['the first family', '🚪 Invite them', 2, ['house', 'apt'], 150, 600, '🚶 They bring everything they own in two bags.', { join: 3 }],
      ['the haven', '🕯️ Welcome them in', 4, 'home', 0, 0, '🕯️ Someone lights a candle.', { guards: 2 }]] }
  };
  const IDS = Object.keys(GOALS);
  const data = () => { const s = G().get(); s.g9 = s.g9 || { plan: null, done: 0, lastEnd: 0 }; if (!s.goal) s.goal = s.rly && (s.rly.plan || (s.rly.done || []).length) ? 'signal' : IDS[Math.floor(Math.random() * IDS.length)]; return s };
  const save = () => G().save();
  const cur = () => data().g9.plan;
  const step = pl => GOALS[pl.goal].steps[pl.step];
  // v281: only Longplay chains goals by itself. A Story gives its next goal only to a person dealt AFTER the last ending (a new story); closing an ending without "Start a new story" ends it there.
  const chain = () => { const s = data(); return !!(s.person && (s.person.dealt || 0) > (s.g9.lastEnd || 0)) };
  const next = () => { const s = data(), o = IDS.filter(i => i !== s.goal); s.goal = o[Math.floor(Math.random() * o.length)]; s.g9.plan = null; s.g9.lastEnd = Date.now(); save() };

  function target(pl) {   // where the current step happens (chosen once, saved as lat/lon)
    const st = step(pl); if (pl.at && pl.atStep === pl.step) return S().px(pl.at);
    const k = st[3]; let p;
    if (k === 'same') p = S().px(pl.at);
    else if (k === 'back') p = S().px(pl.hold);
    else if (k === 'home') p = S().px(pl.home);
    else if (k === 'hold') { const h = S().px(pl.hold), a = Math.random() * 6.283; p = { x: h.x + Math.sin(a) * 75, z: h.z + Math.cos(a) * 75 } }
    else { const lo = Math.max(60, Math.round(st[4] * 0.5)), hi = Math.max(lo + 60, Math.round(st[5] * 0.55)); p = S().place(k, lo, hi) }   // v342: steps about half as far apart (was 440 to 730 m walks)
    pl.at = S().ll(p); pl.atStep = pl.step; if (st[7].mark) pl[st[7].mark] = pl.at; save(); return p;
  }
  function start() {
    const s = data(), p = S().place(null, 55, 130);
    s.g9.plan = { id: 'g' + Date.now().toString(36), goal: s.goal, step: -1, note: S().ll(p), lost: 0, group: 0, at: null }; save();
    sy('📄 Something white under a stone, with a blue lantern hung over it. Go and look.');
  }
  function read(pl) {
    const g = GOALS[pl.goal];
    G().modal('<div style="background:#efe6c8;color:#2a2110;border-radius:8px;padding:16px 18px;font-family:Georgia,serif;line-height:1.5"><p style="margin:0 0 8px"><b>' + g.icon + ' ' + g.name + '</b></p><p style="margin:0">' + g.brief + '</p><p style="margin:8px 0 0;text-align:right"><i>A friend</i></p></div>',
      [['Take it', () => { pl.step = 0; target(pl); save(); G().close(); sy('🔵 A blue lantern marks ' + step(pl)[0] + '.') }, true]]);
  }
  function done(pl) {
    const st = step(pl), x = st[7]; sfx('ding'); sy(st[6]);
    if (x.join) pl.group += x.join;
    if (window.gcJbLost) { const l = window.gcJbLost; window.gcJbLost = 0; pl.group = Math.max(1, pl.group - l); pl.lost += l }
    if (x.find) { const n = window.gcJbFound == null ? 3 : window.gcJbFound; window.gcJbFound = null; pl.group += n; pl.lost += 3 - n }
    if (x.loud) { try { G().addHeat(15) } catch (e) {} }
    pl.step++; guards = null;
    if (pl.step >= GOALS[pl.goal].steps.length) return finish(pl);
    target(pl); save(); setTimeout(() => { if (cur() === pl) sy('🔵 Next: ' + step(pl)[0] + '.') }, 4500);
  }
  function finish(pl) {
    const s = data(), g = GOALS[pl.goal], total = pl.group + pl.lost, saved = pl.group, full = !pl.lost, pay = full ? 200 : saved || !total ? 100 : 50;
    try { missionReward += pay; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); window.cpDirty && window.cpDirty() } catch (e) {}
    G().join(Math.max(1, saved), 'From ' + g.name);
    ae('stat', 'goals_done', 1); ae('stat', 'goal_' + pl.goal, 1); ae('stat', 'stories_done', 1); if (saved) ae('stat', 'saved_people', saved);
    const held = (s.held || []).map(h => h.name);
    // v328: Break Them Out has its own epilogue for who got out (all, some, or one)
    let endTxt = g.end;
    if (pl.goal === 'breakout' && pl.lost) endTxt = saved > 1 ? 'At the safe house the family had set three empty places. ' + saved + ' sit down to eat, and one chair stays empty. The table keeps a place for the one who was left behind.' : 'At the safe house the family had set three empty places. Only one chair is filled tonight, and the others are left waiting, with a light kept on in the window.';
    try { window.gcClock && gcClock.stop(true) } catch (e) {}
    try { window.gcReel && (gcReel.add(g.icon, g.name, endTxt + (total ? ' ' + saved + ' of ' + total + ' made it.' : '')), gcReel.end()) } catch (e) {}
    try { window.gcSignalCrew && gcSignalCrew.onFinish('full') } catch (e) {}
    s.g9.plan = null; s.g9.done++; s.g9.lastEnd = Date.now(); save(); sfx('fanfare');
    G().modal('<div style="text-align:center;font-size:34px">' + g.icon + '</div><h2 style="margin:0 0 6px;text-align:center">' + g.name + ': ' + (full ? 'done' : 'partly done') + '</h2><p>' + endTxt + '</p>' +
      (total ? '<p><b>' + saved + ' of ' + total + '</b> made it with you.' + (pl.lost ? ' The others scattered into the dark, and someone is still looking for them.' : '') + '</p>' : '') +
      (held.length ? '<p>' + held.join(', ') + (held.length > 1 ? ' are' : ' is') + ' still held. You will not forget.</p>' : '') + '<p>+$' + pay + '.</p>',
      [['Highlight reel', () => { after(); window.gcReel && gcReel.show() }], ['Start a new story', () => { G().close(); after(); try { window.gcPerson && gcPerson.deal(true) } catch (e) {} }, true]]);
    let did = false; function after() { if (did) return; did = true; next() }
    after();   // the next goal is chosen now, so closing the card another way never repeats this one
  }

  // ---------- menu and notes
  function set(id) { const s = data(); if (!GOALS[id]) return; s.goal = id; s.g9.plan = null; s.g9.lastEnd = 0; if (id !== 'signal' && s.rly) s.rly.plan = null; save(); sy(GOALS[id].icon + ' Goal: ' + GOALS[id].name + '. Look for a note.') }
  function notes() {
    const pl = cur(), g = GOALS[data().goal]; let h = '<h2 style="margin:0 0 6px">📝 Notes</h2><p><b>' + g.icon + ' ' + g.name + '</b></p>';
    if (!pl || pl.step < 0) h += '<p>Look for a white note under a stone with a blue lantern over it.</p>';
    else { const t = target(pl), m = S().me(), d = Math.atan2(t.x - m.x, -(t.z - m.z)) * 180 / Math.PI; h += '<p>' + g.brief + '</p><p>Step ' + (pl.step + 1) + ' of ' + g.steps.length + ': <b>' + step(pl)[0] + '</b><br>' + Math.round(S().dist(m, t)) + ' m to the ' + ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((d + 360) % 360) / 45) % 8] + '.</p>' + (pl.group ? '<p>With you: ' + pl.group + (pl.lost ? ', lost on the way: ' + pl.lost : '') + '</p>' : '') }
    if (data().goal === 'breakout') { const at = pl && pl.step >= 0 ? pl.step : -1, ph = at < 0 ? 0 : at < 3 ? 1 : at === 3 ? 2 : at === 4 ? 4 : 5;
      h += '<p>' + ['Prepare', 'Get in', 'Find them', 'Escape', 'Safe house'].map((n, i) => (i + 1 < ph ? '✅ ' : i + 1 === ph ? '▶️ ' : '▫️ ') + (i + 1) + '. ' + n).join('<br>') + '</p>' }
    h += ((window.gcClock && gcClock.line && gcClock.line()) || '');
    G().modal(h, [['Close', G().close, true]]);
  }

  const MINI = { '👮 Get the uniforms': 'gcJbUniform', '🛩️ Meet the pilot': 'gcJbPilot', '🔭 Scout the jail': 'gcJbScout', '⛓️ Break them out': 'gcJbBreakIn', '🛫 Get them aboard': 'gcJbChase', '🐟 Lead them in': 'gcJbHome', '🐟 Bring him home': 'gcHome', '🚪 Invite them': 'gcBags', '🕯️ Welcome them in': 'gcCurtains' };
  S().addAct(() => {
    const pl = cur(); if (!pl || data().goal === 'signal' || S().jailed() || !S().foot()) return null;
    if (pl.step < 0) return S().dist(S().me(), S().px(pl.note)) < 5 ? { label: '📄 Read the note', secs: 0, run: () => read(pl) } : null;
    const st = step(pl);
    return S().dist(S().me(), target(pl)) < (st[7].mark === 'hold' ? 30 : 8) ? MINI[st[1]] ? { label: st[1], secs: 1, run: () => { const at = pl.step; window[MINI[st[1]]](() => { if (pl.step === at) done(pl) }) } } : st[1] === '🔨 Borrow tools' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcTools(() => { if (pl.step === at) done(pl) }) } } : st[1] === '📖 Leave a bundle' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcDrop(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🪵 Load timber' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcTimber(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🧹 Clear the floor' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcFloor(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🔨 Raise the walls' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcWall(() => { if (pl.step === at) done(pl) }) } } : st[1] === '📻 Set the noise box' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcNoise(() => { if (pl.step === at) done(pl) }) } } : st[1] === '📄 Forge a transfer order' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcForge(() => { if (pl.step === at) done(pl) }) } } : st[1] === '👀 Watch the guards change' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcWatch(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🚩 Cross together' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcBorder(() => { if (pl.step === at) done(pl) }) } } : st[1] === '📄 Collect the papers' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcStamp(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🎒 Pack supplies' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcPack(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🚪 Knock quietly' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcKnock(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🖨️ Run the press' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcPress(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🔧 Set the type' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcType(() => { if (pl.step === at) done(pl) }) } } : st[1] === '📦 Load the paper' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcPaper(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🛢️ Take the ink' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcInk(() => { if (pl.step === at) done(pl) }) } } : st[1] === '🗝️ Walk him out' ? { label: st[1], secs: 1, run: () => { const at = pl.step; gcWalkOut(() => { if (pl.step === at) done(pl) }) } } : { label: st[1], secs: st[2], run: () => done(pl) } : null;
  });

  // ---------- world
  let lan = null, guards = null, folk = [], wait = 0, last = performance.now();
  function clear() { if (lan) { sc.remove(lan); lan = null } folk.forEach(f => sc.remove(f)); folk = []; guards = null }
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!S().story()) { clear(); return }
      if (typeof paused !== 'undefined' && paused) return;
      const s = data();
      if (s.goal === 'signal') { clear(); return }
      const pl = s.g9.plan;
      if (!pl) { clear(); wait += dt; if (wait > 25 && chain() && (!window.gcOpening || gcOpening.ready()) && Date.now() - (s.g9.lastEnd || 0) > 45000 && s.person && !S().jailed() && !window.HIN && !S().busy()) { wait = 0; start() } return }
      if (S().jailed() || window.HIN) { if (lan) lan.visible = false; folk.forEach(f => f.visible = false); return }
      const t = pl.step < 0 ? S().px(pl.note) : target(pl), me = S().me();
      if (!lan) { lan = S().lantern(0x5aa8ff); sc.add(lan) } lan.visible = true; S().put(lan, t);
      // guards appear as you get near
      if (pl.step >= 0 && guards !== pl.step && S().dist(me, t) < 300) { guards = pl.step; const n = step(pl)[7].guards || 0; for (let i = 0; i < n; i++) { const a = i * 2.1 + 1; S().guard({ x: t.x + Math.sin(a) * 18, z: t.z + Math.cos(a) * 18 }) } }
      // the people following you
      while (folk.length < pl.group) { const f = S().figure(folk.length + 2, folk.length % 3 === 2 ? .5 : .72); f.position.set(me.x - 2, 0, me.z + 2); sc.add(f); folk.push(f) }
      while (folk.length > pl.group) sc.remove(folk.pop());
      folk.forEach((f, i) => { f.visible = S().foot(); if (S().foot()) S().follow(f, me.x - 1.6 - i * .9, me.z + 1.4 + i * 1.1, dt); else f.position.set(me.x, f.position.y, me.z) });
      const inGame = !!document.getElementById('etModal') || S().busy();   // v344: never lose a rescued person while a minigame is open; wait until it closes
      if (!inGame) for (const o of (window.gcDanger ? gcDanger.T : [])) if (o.called && !o.counted) { o.counted = 1; if (pl.group > 0) { pl.group--; pl.lost++; save(); sy('🌫️ In the panic one of them slips away from the group.') } }
    } catch (e) { window.gcGoals.err = String(e && e.stack || e).slice(0, 300) }
  }
  window.gcGoals = {
    is: id => data().goal === id, id: () => data().goal, chain, set, next, notes, plan: cur, GOALS, err: '',
    carrying: () => { const pl = cur(); return !!(pl && pl.step >= 0 && step(pl) && step(pl)[7].cargo) },
    skip: () => { const pl = cur(); if (!pl) return start(); if (pl.step < 0) { pl.step = 0; target(pl); save() } else done(pl) }
  };
  requestAnimationFrame(loop);
})();
