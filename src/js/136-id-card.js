// ================= v279 ID CARD: the ID app on the Story phone, wanted levels, and the careful or risky route =================
// Plan: FUTURE_PLANS.md "ID cards, wanted people, and Accord patrol drones and cars" (slices 1 and 3, plus the route choice). Story mode only.
// - ID CARD (phone home screen in Story mode): name, portrait, age, job, cover story, belief background, money, papers, strength, weakness, area, wanted level, route.
//   It extends the v263 "My person" card (121-dealt-person.js); every line that changes play says the exact number.
// - WANTED LEVELS: Clear / Watched / Wanted / Priority, rolled when a person is dealt (the ex-cop and the pastor's kid are always at least Watched).
//   Effect: patrol and drone suspicion fills faster (x1.15 / x1.35 / x1.6) and Wanted and Priority add one patrol (123-world-danger.js reads gcId.fillMul() and gcId.extraPatrols()).
//   People saved before v279 stay Clear. Wanted is about faith and conscience, never about real crime.
// - ROUTE (everyone, v309): Careful or Risky, chosen from the card, shown with exact numbers; changing it later costs heat +10 and a 5 minute wait.
//   Careful: suspicion x0.8, one fewer patrol, people joining x0.85, finale +$50. Risky: suspicion x1.3, one more patrol, people joining x1.3, finale +1 person per relay that held.
// - FINALE (126-the-finale.js reads gcId.ending(held)): the route changes the ending, and the story's end cools the Accord's file on you by one level.
// Saved inside gc_story_<id>.person: age is derived from dealt; wanted (0-3), wreason, route ('' | careful | risky), routeAsk, routeT. Stats: id_cards_read, wanted_dealt, routes_picked.
(() => {
  const G = () => window.gcStory, $ = id => document.getElementById(id);
  if (!G() || !window.gcPerson) return;
  const sy = t => { try { say(t) } catch (e) {} }, ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const on = () => { try { return !!(G() && G().story()) } catch (e) { return false } };
  const CFG = { switchHeat: 10, switchWait: 300000, carefulPay: 50 };
  const WANT = [
    { name: 'Clear', icon: '✅', fill: 1, pat: 0, t: 'The Accord has no file on you. Patrols treat you like anyone else.' },
    { name: 'Watched', icon: '👁️', fill: 1.15, pat: 0, t: 'The Accord has a file on you. Patrol and drone suspicion fills 15% faster.' },
    { name: 'Wanted', icon: '🚨', fill: 1.35, pat: 1, t: 'The Accord is looking for you. Suspicion fills 35% faster and one more patrol walks the streets.' },
    { name: 'Priority', icon: '🎯', fill: 1.6, pat: 1, t: "You are on the Accord's priority list. Suspicion fills 60% faster and one more patrol walks the streets." }
  ];
  const ROUTE = {
    careful: { icon: '🌙', name: 'Careful route', fill: .8, pat: -1, grow: .85, t: 'Back roads, hiding and waiting. Suspicion fills 20% slower, one fewer patrol, and 15% fewer of the people you talk to join you. At the finale you keep $' + CFG.carefulPay + ' more.' },
    risky: { icon: '🔥', name: 'Risky route', fill: 1.3, pat: 1, grow: 1.3, t: 'Open roads and shortcuts. Suspicion fills 30% faster, one more patrol, and 30% more of the people you talk to join you. At the finale 1 more person joins you for every relay that held.' }
  };
  // v348: route text for the goal you are on. Only Light the Signal has relays and a finale, so the other goals say what the route really changes.
  const GOAL_ROUTE = {
    press: ['Back streets between the shop, the press and the houses.', 'Straight down the main roads with a box of paper.'],
    rescue: ['Alleys and side doors to the holding office.', 'The front streets, fast, past the guards\' own corner.'],
    breakout: ['Dark side roads to the jail and the plane.', 'The direct way, past the checkpoints.'],
    haven: ['Quiet lanes, timber moved at dusk.', 'Open roads in daylight, the quickest way to the site.'],
    exodus: ['Back roads and waiting, with the family kept out of sight.', 'Open roads and shortcuts, with the family in the car.']
  };
  const routeText = k => {
    const r = ROUTE[k]; let g = ''; try { g = window.gcGoals ? gcGoals.id() : '' } catch (e) {}
    const f = GOAL_ROUTE[g]; if (!r || !f) return r ? r.t : '';
    return k === 'careful' ? f[0] + ' Suspicion fills 20% slower, one fewer patrol, and 15% fewer of the people you talk to join you.'
      : f[1] + ' Suspicion fills 30% faster, one more patrol, and 30% more of the people you talk to join you.';
  };
  const COVER = { trucker: 'Delivery driver on a freight run', nurse: 'On shift at the clinic', excop: 'Retired and living quietly', pastorkid: 'Helping at a community pantry', teacher: 'Tutoring a neighbour\'s children',
    mechanic: 'Fixing a neighbour\'s car', owner: 'Meeting suppliers', student: 'Studying at the library' };
  const AGE = { trucker: [38, 58], nurse: [28, 52], excop: [35, 55], pastorkid: [19, 27], teacher: [30, 58], mechanic: [26, 55], owner: [35, 60], student: [19, 24] };
  const WHY = [[], ['a neighbour reported you', 'you skipped the loyalty center', 'you were seen at a quiet gathering'], ['you refused the Mark at a checkpoint', 'an informant named you on a list', 'you were seen working with the underground'], ['the Accord thinks you organize believers']];
  const SPECIAL = { excop: 'you left the Accord\'s service and they want to know why', pastorkid: 'your family\'s church was on a list' };
  const S = () => { const g = G(); return g ? g.get() : null; };
  const person = () => { const s = S(); return s && s.person ? s.person : null; };
  const def = () => { const p = person(); return p ? window.gcPerson.PEOPLE.find(x => x.id === p.id) : null; };
  const level = () => { const p = person(); return on() && p && p.wanted > 0 ? Math.min(3, p.wanted | 0) : 0; };
  const route = () => { const p = person(); return p && ROUTE[p.route] ? ROUTE[p.route] : null; };
  const ageOf = (p, d) => { const r = AGE[p.id] || [25, 50]; return r[0] + ((p.dealt || 0) % (r[1] - r[0] + 1)); };

  // ---------- numbers the story systems read
  const fillMul = () => { if (!on()) return 1; const r = route(); return WANT[level()].fill * (r ? r.fill : 1) };
  const extraPatrols = () => { if (!on()) return 0; const r = route(); return WANT[level()].pat + (r ? r.pat : 0) };
  const routeM = () => { const r = route(); return r ? { grow: r.grow } : null };

  // ---------- dealing: roll the wanted level for a new person
  function onDeal(s, p) {
    try { window.gcClock && gcClock.stop(false) } catch (e) {}   // a newly dealt person is a new story: the old clock ends
    const r = Math.random(); let lv = r < .6 ? 0 : r < .82 ? 1 : r < .96 ? 2 : 3;
    if (p.id === 'excop' || p.id === 'pastorkid') lv = Math.max(lv, 1);
    const pool = WHY[lv] || [], why = SPECIAL[p.id] && lv > 0 && Math.random() < .6 ? SPECIAL[p.id] : pool.length ? pool[Math.floor(Math.random() * pool.length)] : '';
    s.person.wanted = lv; s.person.wreason = why; s.person.route = ''; s.person.routeAsk = 1; s.person.routeT = 0;
    if (lv > 0) ae('stat', 'wanted_dealt', 1);
  }

  // ---------- the route
  function setRoute(k) {
    const p = person(); if (!p || !ROUTE[k]) return;
    if (p.route === k) { G().close(); return }
    if (p.route) {   // a later change costs something
      const wait = CFG.switchWait - (Date.now() - (p.routeT || 0));
      if (wait > 0) { G().close(); sy('⏳ You changed route a moment ago. Wait ' + Math.ceil(wait / 60000) + ' more minute' + (wait > 60000 ? 's' : '') + '.'); return }
      try { G().addHeat(CFG.switchHeat) } catch (e) {}
    }
    p.route = k; p.routeAsk = 0; p.routeT = Date.now(); ae('stat', 'routes_picked', 1);
    try { G().save(); G().hud() } catch (e) {}
    G().close(); try { gcSfx('ding') } catch (e) {}
    sy(ROUTE[k].icon + ' ' + ROUTE[k].name + ' chosen. Your ID card shows what it changes.');
  }
  function routePick() {
    const g = G(), p = person(); if (!g || !p || level() < 1) return;
    const cur = p.route, sw = cur ? '<p style="margin:8px 0;opacity:.8">Changing route now makes the streets a little hotter (a patrol may take notice) and you must wait 5 minutes between changes.</p>' : '';
    const part = k => '<p style="margin:8px 0"><b>' + ROUTE[k].icon + ' ' + ROUTE[k].name + (cur === k ? ' (now)' : '') + '</b><br><span style="opacity:.85">' + routeText(k) + '</span></p>';
    g.modal('<h2 style="margin:0 0 6px">🧭 Choose your route</h2><p style="margin:0 0 6px;opacity:.85">You are ' + WANT[level()].name.toLowerCase() + ', so how you move is your choice.</p>' + part('careful') + part('risky') + sw,
      [[ROUTE.careful.icon + ' Careful', () => setRoute('careful')], [ROUTE.risky.icon + ' Risky', () => setRoute('risky')], ['Not now', g.close]]);
  }

  // ---------- the card
  let redo = 0;
  const line = (icon, label, text) => '<p style="margin:8px 0"><b>' + icon + ' ' + label + '</b><br><span style="opacity:.85">' + text + '</span></p>';
  function card(first) {
    const g = G(), s = S(), p = person(), d = def(), P0 = window.gcPerson;
    if (!g || !s) return;
    if (!p || !d) { g.modal('<h2 style="margin:0 0 8px">🪪 ID card</h2><p>Switch to Story mode and you will be dealt a person with an ID card.</p>', [['Close', g.close, true]]); return }
    if (!first) ae('stat', 'id_cards_read', 1);
    const c = P0.city(), lv = level(), w = WANT[lv], r = route(), nm = p.name;
    const mny = d.money === 'comfortable' ? 'Comfortable' : d.money === 'broke' ? 'Broke' : 'Modest', wal = typeof missionReward !== 'undefined' ? Math.floor(missionReward) : 0;
    const papers = s.papers > 0 ? s.papers + ' set' + (s.papers > 1 ? 's' : '') + ' of forged papers' : 'Your real papers only';
    let h = '<div style="opacity:.6;font-size:12px;letter-spacing:2px">' + (first ? 'YOU HAVE BEEN DEALT' : 'ID CARD') + '</div>' +
      '<div style="display:flex;gap:12px;align-items:center;margin:6px 0 4px"><div style="width:58px;height:58px;border-radius:50%;background:#26364f;display:flex;align-items:center;justify-content:center;font-size:32px;flex:none">' + d.icon + '</div>' +
      '<div><h2 style="margin:0">' + nm + '</h2><div style="opacity:.85">' + d.job + ', age ' + ageOf(p) + '</div></div></div>' +
      '<p style="margin:6px 0;opacity:.9">' + d.bio + '</p>' +
      line('🧾', 'Cover story', (COVER[d.id] || 'Going about your day') + '. This is what you say if someone asks.') +
      line('🕊️', 'Faith', p.belief + '. Praying is always your choice.') +
      line('💵', 'Money', mny + '. In your wallet: $' + wal.toLocaleString() + (s.cashGiven && d.cash ? ' (started with $' + d.cash.toLocaleString() + ')' : '')) +
      line('📄', 'Papers', papers) + line('💪', 'Strength', d.S.t) + line('⚠️', 'Weakness', d.W.t) + line('📍', 'This area: ' + c.name, c.t) +
      line(w.icon, 'Accord file: ' + w.name + (lv && p.wreason ? ' (' + p.wreason + ')' : ''), w.t);
    h += line(r ? r.icon : '🧭', r ? r.name : 'Route: not chosen yet', r ? routeText(p.route) : 'Choose a careful or a risky route. Until you do, only the file above changes your risk.');
    h += ((window.gcClock && gcClock.line && gcClock.line()) || '');
    h += '<p style="opacity:.6;font-size:12px;margin-top:8px">Every area has its own personality. Move to another and your risks change.</p>';
    const b = [[redo ? 'Tap again: start over as someone new' : 'New person', () => { if (!redo) { redo = 1; card(first); return } redo = 0; P0.deal(true, false, true) }]];
    if (!first) b.push([p.route ? 'Change route' : 'Choose route', () => { redo = 0; routePick() }]);
    b.push([first ? 'Begin as ' + nm.split(' ')[0] : 'Close', () => { redo = 0; g.close(); if (first) { sy('✝️ ' + nm + ' steps out into a world that is closing in.'); if (!p.route) setTimeout(routePick, 400) } }, true]);
    g.modal(h, b);
  }

  // ---------- the finale: the route changes the ending, and the Accord's file cools one step
  function ending(held) {
    const p = person(); if (!on() || !p) return { net: 0, pay: 0, line: '' };
    const r = route(), out = { net: 0, pay: 0, line: '' };
    if (r && p.route === 'risky') { out.net = held; out.line = '🔥 Your risky road reached ' + held + ' more ' + (held === 1 ? 'person' : 'people') + ' than a careful one would have.' }
    else if (r && p.route === 'careful') { out.pay = CFG.carefulPay; out.line = '🌙 Because you stayed careful, you kept $' + CFG.carefulPay + ' more of what you carried.' }
    if (level() > 0) { p.wanted = level() - 1; p.routeAsk = 0; out.line += (out.line ? ' ' : '') + 'The Accord\'s file on you cools a step: ' + WANT[p.wanted].icon + ' ' + WANT[p.wanted].name + '.' }
    return out;
  }

  // ---------- phone app (Story mode only; it replaces "My person" there)
  (function addApp() {
    const grp = [...document.querySelectorAll('#mnGroups .mg')].find(g => /Me\s*(&amp;|&)/.test((g.querySelector('.mh') || {}).textContent || '')), pg = grp && grp.querySelector('.pg');
    if (!pg || $('idCardBtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'idCardBtn'; b.textContent = '🪪 ID card';
    b.onclick = () => { const m = $('menuPop'); if (m) m.style.display = 'none'; card(false) }; pg.appendChild(b);
  })();

  window.gcId = { routeText, card, onDeal, fillMul, extraPatrols, routeM, ending, routePick, level: () => level(), WANT, ROUTE, CFG };
})();
