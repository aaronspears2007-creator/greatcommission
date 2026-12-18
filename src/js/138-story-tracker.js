// ================= v288 STORY TRACKER: an always-visible GOAL and NOW panel for Story mode (owner request v288: "make the tasks more clear in story mode") =================
// One small card on the left, under the info panel: the goal, which step you are on ("STEP 2 OF 5"), what to do right now in plain words, an arrow
// that points the way, the distance and the compass direction. It follows the three places a task can live: the first task of the opening (133), the
// relay of "Light the Signal" (122) and the steps of the four other goals (131). Tap it to open the Notes. It hides itself in the briefing, the start
// menu, jail and cells, the finale night and while a story card is open, and obeys the HUD toggles (Mission text, and the big HIDE button).
// It only reads; it changes nothing in the story. Stat: task_tracker_taps.
(() => {
  const G = () => window.gcStory, gs = () => window.gcShared, $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rn = m => m < 950 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1) + ' km';
  const NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const bearing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);   // radians, 0 = +z (the way you face at yaw 0)
  const compass = (a, b) => { const d = Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI; return NAMES[Math.round(((d + 360) % 360) / 45) % 8] };
  const px = ll => gs().px(ll);
  const lc = t => String(t || '').replace(/^The /, 'the ');

  // ---------- what the task is right now: { goal, step, now, sub, t (target {x,z} or null), near (m) }
  function read() {
    const g = G(), sh = gs(); if (!g || !sh) return null;
    let s; try { if (!g.story()) return null; s = g.get() } catch (e) { return null }
    if (!s || !s.person) return null;
    const goalId = (window.gcGoals && gcGoals.id && gcGoals.id()) || s.goal || 'signal', gd = window.gcGoals && gcGoals.GOALS && gcGoals.GOALS[goalId];
    const gname = (gd && gd.name) || 'Light the Signal', gicon = (gd && gd.icon) || '📡';
    const me = sh.me(), o = s.opening;
    const mk = (goal, step, now, sub, ll, near) => {
      let t = null, d = null; try { if (ll) { t = px(ll); d = sh.dist(me, t) } } catch (e) {}
      return { goal, step, now, sub, t, d, near: near || 8 };
    };
    // 1. the opening's first task
    if (o && o.stage === 'go' && o.pid === s.person.dealt) {
      if (o.brief) return null;   // the briefing is (or is about to be) on screen
      const d = window.gcOpening && gcOpening.defOf && gcOpening.defOf(o);
      if (!o.ll || !d) return mk(gicon + ' ' + gname, 'FIRST TASK', 'Finding where your story begins…', '', null);
      const place = o.name ? lc(o.name) : 'the blue lantern';
      const r = mk(gicon + ' ' + gname, 'FIRST TASK', 'Go to ' + place, 'Follow the blue lantern. Then make one choice.', o.ll, 10);
      r.hold = d.task; return r;
    }
    // 2. Light the Signal
    if (goalId === 'signal' && window.gcRelay) {
      const R = s.rly || {}, done = (R.done || []).length, need = (gcRelay.CFG && gcRelay.CFG.goal) || 2, pl = gcRelay.plan();
      if (!pl) {
        if (done >= need) return null;   // the finale takes over
        return mk(gicon + ' ' + gname + ' · relay ' + (done + 1) + ' of ' + need, 'NEXT', 'Look around for a blue lantern over a white note', 'It lies under a stone, close to you. Open Notes for hints.', null);
      }
      if (pl.stage === 'done') return null;
      const ORDER = ['note', 'parts', 'power', 'voice', 'site'], st = pl.stage, i = ORDER.indexOf(st) + 1, goal = gicon + ' ' + gname + ' · relay ' + pl.n + ' of ' + need;
      const step = st === 'rescue' ? 'RESCUE' : 'STEP ' + (i || 5) + ' OF 5';
      if (st === 'note') return mk(goal, step, 'Find the white note under the blue lantern', 'Read it: it tells you the parts, the site and the cover.', pl.note && pl.note.ll, 5);
      if (st === 'parts') return mk(goal, step, 'Get the radio parts from ' + lc(pl.parts && pl.parts.label), 'Hold the button there to take them.', pl.parts && pl.parts.ll);
      if (st === 'power') return mk(goal, step, 'Get power: ' + lc(pl.power && pl.power.label), 'Hold the button there to take the supplies.', pl.power && pl.power.ll);
      if (st === 'voice') return mk(goal, step, 'Meet the Voice: ' + (pl.voice && pl.voice.name), 'Talk to them. They will come to the mast with you.', pl.voice && pl.voice.ll, 9);
      if (st === 'rescue') { const rs = s.rescue; return mk(goal, step, 'Rescue your friend', 'Go to where they are held.', rs && rs.ll || (pl.site && pl.site.ll)) }
      // the mast
      let live = false; try { live = !!gcRelay.state().L } catch (e) {}
      const arm = pl.arm || 0, sub = ['Raise the aerial', 'Connect the power', 'Set up the microphone'][arm];
      if (live) return mk(goal, step, '📡 You are ON AIR. Keep the Voice at the mast', 'Stay close until the signal is out.', pl.site && pl.site.ll, 14);
      if (arm < 3) return mk(goal, step, sub + ' at the mast (' + lc(pl.site && pl.site.label) + ')', 'Hold the button at the mast. Three jobs: aerial, power, microphone.', pl.site && pl.site.ll);
      return mk(goal, step, 'Go on air when ' + lc(pl.cover && pl.cover.desc), 'Lamp on the mast: red is closed, green is open. Then hold the button.', pl.site && pl.site.ll);
    }
    // 3. the four other goals
    if (gd && gd.steps && window.gcGoals) {
      const pl = gcGoals.plan(), goal = gicon + ' ' + gname;
      if (!pl || pl.step < 0) return mk(goal, 'NEXT', 'Look around for a blue lantern over a white note', 'Open Notes for hints.', null);
      const st = gd.steps[pl.step]; if (!st) return null;
      const r = mk(goal, 'STEP ' + (pl.step + 1) + ' OF ' + gd.steps.length, 'Go to ' + lc(st[0]), (pl.group ? 'With you: ' + pl.group + (pl.lost ? ' (lost: ' + pl.lost + ')' : '') + '. ' : '') + 'Hold the button there: ' + st[1], pl.at && pl.atStep === pl.step ? pl.at : null);
      r.hold = st[1]; return r;
    }
    return null;
  }

  // ---------- the card
  const css = document.createElement('style');
  css.textContent = '#gcTask{position:fixed;left:12px;z-index:19;width:min(300px,calc(100vw - 150px));box-sizing:border-box;padding:8px 10px 9px;border-radius:12px;background:rgba(10,18,30,.82);border:1px solid #5aa8ff;color:#fff;font:600 13px/1.3 system-ui,sans-serif;display:none;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 2px 12px rgba(0,0,0,.45)}' +
    '#gcTask .tg{font:800 10px system-ui,sans-serif;letter-spacing:1.5px;color:#7fb0ff;margin:0 0 3px;display:flex;justify-content:space-between;gap:8px}#gcTask .tg b{color:#f1d36a;white-space:nowrap}' +
    '#gcTask .tn{font:800 15px/1.25 system-ui,sans-serif;margin:0}#gcTask .tn.hold{color:#f1d36a}' +
    '#gcTask .td{display:flex;align-items:center;gap:7px;margin-top:5px;color:#cfe3ff}#gcTask .ar{display:inline-block;width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;background:#1e3b66;color:#7fe0a8;font-size:13px;transition:transform .2s}' +
    '#gcTask .ts{margin-top:4px;font-weight:500;font-size:12px;color:#b9c8dc}body.hv-mis #gcTask,body.hv-all #gcTask{display:none!important}';
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'gcTask'; box.setAttribute('role', 'button'); box.setAttribute('aria-label', 'Your goal and your task. Tap to open the Notes.');
  document.body.appendChild(box);
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => box.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  box.addEventListener('click', e => {
    e.stopPropagation(); ae('stat', 'task_tracker_taps', 1);
    const b = document.querySelector('[data-app="i:relayNotesBtn"],#relayNotesBtn');
    try {
      if (window.gcOpening && gcOpening.pending() && gcOpening.notes()) return;
      if (window.gcGoals && !gcGoals.is('signal')) { gcGoals.notes(); return }
      if (window.gcRelay && gcRelay.notes) { gcRelay.notes(); return }
    } catch (er) {}
    if (b) b.click();
  });

  const hidden = () => {
    try {
      const sm = $('startMenu'); if (sm && sm.style.display !== 'none') return true;
      if ($('etModal') || $('whatsNew') || $('gcBrief') || (window.gcBriefing && gcBriefing.active())) return true;
      if (window.gcJailed && gcJailed()) return true;
      if (gs().jailed && gs().jailed()) return true;
      if (window.gcFinale && gcFinale.state && gcFinale.state()) return true;
    } catch (e) {}
    return false;
  };
  let lastHtml = '';
  function paint() {
    let r = null; try { r = hidden() ? null : read() } catch (e) { r = null }
    if (!r) { if (box.style.display !== 'none') box.style.display = 'none'; return }
    let dist = '', rot = null;
    if (r.t && r.d != null) {
      const me = gs().me(); let yw = 0; try { yw = yaw } catch (e) {}
      rot = Math.round(-(bearing(me, r.t) - yw) * 180 / Math.PI);
      dist = r.d < r.near ? '<span style="color:#7fe0a8;font-weight:800">You are here</span>' : rn(r.d) + ' to the ' + compass(me, r.t);
    }
    const hold = r.hold && r.d != null && r.d < r.near;
    const now = hold ? 'Hold the button: ' + esc(r.hold) : esc(r.now);
    const html = '<div class="tg"><span>🎯 ' + esc(r.goal) + '</span><b>' + esc(r.step) + '</b></div><p class="tn' + (hold ? ' hold' : '') + '">' + now + '</p>' +
      (dist ? '<div class="td"><span class="ar" style="transform:rotate(' + (rot || 0) + 'deg)">▲</span><span>' + dist + '</span></div>' : '') + (r.sub && !hold ? '<div class="ts">' + esc(r.sub) + '</div>' : '');
    if (html !== lastHtml) { box.innerHTML = html; lastHtml = html }
    // sits just under the info panel, wherever that ends
    let top = 40; try { const t = $('top'); if (t && getComputedStyle(t).display !== 'none') top = Math.max(top, Math.round(t.getBoundingClientRect().bottom) + 6) } catch (e) {}
    box.style.top = top + 'px'; box.style.display = 'block';
  }
  setInterval(() => { try { paint() } catch (e) { window.gcTracker && (window.gcTracker.err = String(e && e.stack || e).slice(0, 300)) } }, 250);
  window.gcTracker = { read, paint, err: '' };
})();
