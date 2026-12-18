// ================= v280 STORY CLOCK: a generous time limit for the story's goal =================
// Owner request (v280): a timer for the goal, with plenty of time: you would have to be pretty bad to run out.
// - Starts when START THE MISSION is pressed (134-epic-briefing.js calls gcClock.start()). Co-op guests have no clock.
// - 60 minutes of PLAY (the design length of a story is 15 to 30 minutes, so this is 2x to 4x). It only runs while you are really playing: it stops while the game is paused,
//   on the start menu, during the briefing, in a cell, and during the finale night. It does not stop for the phone (the world keeps going in Story mode).
// - One thin chip (hh:mm style, m:ss) near the top. White above 15 minutes, amber at 15, red at 5; one short line at 15, 5 and 1 minute left. No other meters.
// - Time up = a hopeful loss, never a game over: the story ends as "Too Late" (no pay, lit relays and the goal's task are cleared, the highlight reel keeps the moment),
//   then Start a new story deals a new person. Finishing (126-the-finale.js, 131-more-goals.js) calls gcClock.stop(true); finishing with half the time left counts for an achievement.
// Saved in gc_story_<id>.clock = { left, total, on }. Stats: time_to_spare, time_ups. Tuning: CFG.
(() => {
  const G = () => window.gcStory, $ = id => document.getElementById(id);
  if (!G()) return;
  const sy = t => { try { say(t) } catch (e) {} }, ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const CFG = { total: 3600, warn: [900, 300, 60], saveEvery: 10, spare: .5 };
  const S = () => { try { return G().get() } catch (e) { return null } };
  const storyOn = () => { try { return !!G().story() && S() && S().mode === 'story' } catch (e) { return false } };
  const C = () => { const s = S(); return s && s.clock && s.clock.on ? s.clock : null };
  const mmss = n => { n = Math.max(0, Math.ceil(n)); const m = Math.floor(n / 60), x = n % 60; return m + ':' + (x < 10 ? '0' : '') + x };

  const chip = document.createElement('div'); chip.id = 'storyClockChip';
  chip.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 48px);transform:translateX(-50%);z-index:59;padding:2px 10px;border-radius:999px;font:700 12px system-ui,sans-serif;color:#fff;background:rgba(20,28,40,.72);display:none;pointer-events:none;letter-spacing:.5px';
  document.body.appendChild(chip);

  function start() {
    const s = S(); if (!storyOn() || !s) return;
    if (window.gcSignalCrew && gcSignalCrew.guest && gcSignalCrew.guest()) return;
    s.clock = { left: CFG.total, total: CFG.total, on: 1, warned: 0 }; try { G().save() } catch (e) {}
    sy('⏳ You have ' + Math.round(CFG.total / 60) + ' minutes, and most stories take 15 to 30. The clock only runs while you play, never in a cell, a briefing or a pause.');
  }
  function stop(finished) {
    const s = S(), c = s && s.clock; if (!c || !c.on) { hide(); return }
    c.on = 0; hide();
    if (finished && c.left >= c.total * CFG.spare) ae('stat', 'time_to_spare', 1);
    try { G().save() } catch (e) {}
  }
  const hide = () => { chip.style.display = 'none' };

  function running() {
    try {
      if (!storyOn() || !S().seen) return false;
      if (typeof paused !== 'undefined' && paused) return false;
      const sm = $('startMenu'); if (sm && sm.style.display !== 'none') return false;
      if (window.gcBriefing && gcBriefing.active && gcBriefing.active()) return false;
      if (window.gcJailed && gcJailed()) return false;
      if (window.gcFinale && gcFinale.state && gcFinale.state()) return false;
      return true;
    } catch (e) { return false }
  }

  function expire() {
    const s = S(); stop(false); ae('stat', 'time_ups', 1);
    const gn = (window.gcGoals && gcGoals.GOALS && gcGoals.GOALS[(gcGoals.id && gcGoals.id()) || s.goal || 'signal'] || { name: 'the goal', icon: '⌛' });
    try { window.gcReel && (gcReel.add('⌛', 'Too late', 'The Accord closed in before ' + gn.name + ' was done.'), gcReel.end()) } catch (e) {}
    try { const R = s.rly; if (R) { R.plan = null; R.done = []; R.burned = []; R.promises = []; R.fall = 0; R.lastEnd = Date.now() } window.gcRelay && gcRelay.clearLit() } catch (e) {}
    try { window.gcGoals && gcGoals.next() } catch (e) {}
    try { G().save(); G().hud() } catch (e) {}
    sfx('siren');
    G().modal('<div style="text-align:center;font-size:34px">⌛</div><h2 style="margin:0 0 6px;text-align:center">Too late</h2>' +
      '<p>The hour ran out. The Accord closed in before <b>' + gn.name + '</b> was finished, and the work you started was swept away.</p>' +
      '<p>Nothing you did was wasted: the people you reached are still reached, and someone will take it up again. But this story is over, and there is no pay this time.</p>',
      [['Highlight reel', () => { window.gcReel && gcReel.show() }], ['Start a new story', () => { G().close(); try { window.gcPerson && gcPerson.deal(true) } catch (e) {} }, true]]);
  }

  let last = performance.now(), acc = 0;
  setInterval(() => {
    try {
      const now = performance.now(), dt = Math.min(2, (now - last) / 1000); last = now;
      const c = C(); if (!c) { hide(); return }
      if (!storyOn()) { hide(); return }
      if (!running()) { chip.style.opacity = '.45'; chip.style.display = 'block'; return }
      c.left -= dt; acc += dt; chip.style.opacity = '1';
      const t = c.left;
      chip.textContent = '⏳ ' + mmss(t); chip.style.display = 'block';
      chip.style.background = t <= 300 ? 'rgba(170,30,30,.85)' : t <= 900 ? 'rgba(170,110,20,.85)' : 'rgba(20,28,40,.72)';
      for (let i = 0; i < CFG.warn.length; i++) if (t <= CFG.warn[i] && (c.warned || 0) <= i) { c.warned = i + 1; sy(['⏳ 15 minutes left. You are fine, but do not wander.', '⏳ 5 minutes left. Finish what you started.', '⏳ One minute left.'][i]); if (i > 0) sfx('banner') }
      if (acc >= CFG.saveEvery) { acc = 0; G().save() }
      if (t <= 0) expire();
    } catch (e) { window.gcClock && (window.gcClock.err = String(e && e.stack || e).slice(0, 300)) }
  }, 1000);

  // v285: the time left, as a block for Notes and the ID card ('' when this story has no clock).
  function line() {
    const c = C(); if (!c || !storyOn()) return '';
    ae('stat', 'clock_checks', 1);
    return '<p style="margin:8px 0"><b>⏳ Story clock</b><br><span style="opacity:.85">' + mmss(c.left) + ' of play left to finish your goal.</span></p>';
  }

  window.gcClock = { line, start, stop, left: () => { const c = C(); return c ? c.left : null }, CFG, err: '' };
})();
