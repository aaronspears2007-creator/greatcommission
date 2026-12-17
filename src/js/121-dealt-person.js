// ================= v263 DEALT PERSON: in Story mode you are dealt a person, and every area has a personality =================
// Vision: docs/GAME_VISION.md ("The new shape of Story mode"), build step 1. Part of every story.
// A person = a job, a belief background, a money level, ONE strength and ONE weakness. Every strength and weakness changes a real number in the
// story systems (Mark scans, how fast heat cools, how many people join, how soon informants and checkpoints show up, forged papers, cash),
// and the ID card says exactly what it does in plain words. No hidden effects.
// Hooks (small edits in 115-end-times-story.js and 116-checkpoints-safehouses.js read gcPerson.mod(key)):
//   multipliers (default 1): scan, cool, grow, mheat     additive (default 0): inf, cp, pass
// AREA PERSONALITY: each 1 degree area is "tightly controlled", "a strong underground" or "ordinary", always the same for the same area.
// Saved inside gc_story_<id>: person {id,name,belief,dealt}, played [ids], cashGiven. Stats: story_persons, persons_played (max).
// Tuning: PEOPLE, BELIEFS, CITY, CASH_CAP.
(() => {
  const G = () => window.gcStory, $ = id => document.getElementById(id);
  const sy = t => { try { say(t) } catch (e) {} }, ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const CASH_CAP = 2000;   // lifetime cap on money gifts from being dealt a comfortable person, so re-dealing cannot farm cash
  const MULT = { scan: 1, cool: 1, grow: 1, mheat: 1 }, ADD = { inf: 0, cp: 0, pass: 0 };
  const BELIEFS = ['Raised in church, but drifting away', 'An atheist until the day everything changed', 'A lapsed churchgoer', 'Raised in another faith, now searching', 'A skeptic who cannot stop wondering', 'Angry at God, but listening'];
  const FIRST = ['Marcus', 'Elena', 'Daniel', 'Ruth', 'Tomas', 'Grace', 'Isaac', 'Naomi', 'Caleb', 'Lena', 'Samuel', 'Maya', 'Joel', 'Anna', 'Victor', 'Dana', 'Owen', 'Priya', 'Gabriel', 'Hana', 'Noah', 'Selma', 'Luis', 'Tess'];
  const LAST = ['Hale', 'Moreno', 'Brandt', 'Okafor', 'Lindqvist', 'Reyes', 'Novak', 'Mills', 'Tanaka', 'Carver', 'Abara', 'Petrov', 'Ellis', 'Duarte', 'Wren', 'Haddad', 'Foster', 'Kim', 'Rivera', 'Stone', 'Bauer', 'Quinn', 'Nasser', 'Cole'];
  // m = what changes. Texts are shown on the card exactly as written, so keep them true to m.
  const PEOPLE = [
    { id: 'trucker', job: 'Truck driver', icon: '🚛', money: 'modest', bio: 'Twenty years of hauling freight. The roads you know best are the ones nobody watches.',
      S: { t: 'Knows every back road: regime checkpoints appear later in your story.', m: { cp: 12 } }, W: { t: 'Long, lonely hours: 25% fewer of the people you talk to join you.', m: { grow: 0.75 } } },
    { id: 'nurse', job: 'Nurse', icon: '🩺', money: 'modest', bio: 'Years on a hospital floor. People tell a nurse things they tell no one else.',
      S: { t: 'People trust a nurse: 40% more of the people you talk to join you.', m: { grow: 1.4 } }, W: { t: 'On the medical registry: Mark scans are 40% more likely.', m: { scan: 1.4 } } },
    { id: 'excop', job: 'Former police officer', icon: '🚓', money: 'modest', bio: 'You left the force when the Accord took over. You still know how patrols think.',
      S: { t: 'Reads patrols: the streets calm down 50% faster, and checkpoints appear later.', m: { cool: 1.5, cp: 8 } }, W: { t: 'Old colleagues recognize you: sharing your faith draws 40% more attention.', m: { mheat: 1.4 } } },
    { id: 'pastorkid', job: "Pastor's kid", icon: '⛪', money: 'modest', belief: 'Raised in a church that is gone now', net: 3, bio: 'You know the words by heart. Now you have to decide what they mean.',
      S: { t: 'A church family: you start with 3 named contacts, and 25% more people join you.', m: { grow: 1.25 } }, W: { t: 'Watched since childhood: informants call things in 12 points sooner.', m: { inf: -12 } } },
    { id: 'teacher', job: 'Teacher', icon: '🍎', money: 'modest', bio: 'You taught children for fifteen years. People still believe what you tell them.',
      S: { t: 'A trusted face: Mark scans are 30% less likely.', m: { scan: 0.7 } }, W: { t: 'Talks too much: sharing your faith draws 30% more attention.', m: { mheat: 1.3 } } },
    { id: 'mechanic', job: 'Mechanic', icon: '🔧', money: 'modest', papers: 2, bio: 'You can fix anything with an engine, and you never trusted anything you could not take apart.',
      S: { t: 'Knows a good forger: you start with 2 sets of papers, and papers pass 8% more often.', m: { pass: 0.08 } }, W: { t: 'A natural skeptic: 20% fewer of the people you talk to join you.', m: { grow: 0.8 } } },
    { id: 'owner', job: 'Business owner', icon: '💼', money: 'comfortable', cash: 1500, papers: 2, bio: 'You built a company from nothing. The Accord wants its biggest customers marked first.',
      S: { t: 'Deep pockets: you start with $1,500 and 2 sets of forged papers.', m: {} }, W: { t: 'Pressured to take the Mark: scans are 50% more likely, and informants call things in 8 points sooner.', m: { scan: 1.5, inf: -8 } } },
    { id: 'student', job: 'College student', icon: '🎓', money: 'broke', bio: 'Three semesters in, no savings, and a lot of questions nobody on campus can answer anymore.',
      S: { t: 'Nobody looks twice: informants wait 15 points longer before calling things in.', m: { inf: 15 } }, W: { t: 'Nowhere to lie low: the streets take 30% longer to calm down.', m: { cool: 0.7 } } }
  ];
  const BY = {}; PEOPLE.forEach(p => BY[p.id] = p);
  const CITY = {
    tight: { name: 'tightly controlled', icon: '🔒', m: { scan: 1.25, cp: -10 }, t: 'Mark scans are 25% more likely and checkpoints are up from the start.', msg: '📍 This area is tightly controlled. Expect scans and checkpoints.' },
    under: { name: 'a strong underground', icon: '🕯️', m: { scan: 0.8, grow: 1.25, cool: 1.2, cp: 8 }, t: 'Scans are 20% less likely, 25% more people join you, checkpoints appear later and streets calm 20% faster.', msg: '📍 The underground is strong here. Believers look out for each other.' },
    plain: { name: 'ordinary', icon: '', m: {}, t: 'No special effect.', msg: '' }
  };
  const S = () => { const g = G(); return g ? g.get() : null; };
  const on = () => { try { return !!(G() && G().story()) } catch (e) { return false } };
  const cur = () => { const s = S(); return s && s.person && BY[s.person.id] ? BY[s.person.id] : null; };
  function areaKey() { try { const ll = toLL(P.position.x, P.position.z); return Math.round(ll[0]) + ',' + Math.round(ll[1]) } catch (e) { return 'here' } }
  function kindOf(key) { let h = 7; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 1009; const r = h % 4; return r === 0 ? 'tight' : r === 1 ? 'under' : 'plain' }
  const city = () => CITY[kindOf(areaKey())];
  // the number the story systems read
  function mod(k) {
    const add = k in ADD; let v = add ? 0 : (k in MULT ? 1 : 1);
    if (!on()) return v;
    const p = cur(), parts = [city().m]; if (p) parts.push(p.S.m, p.W.m); if (window.gcId) parts.push(gcId.routeM());
    parts.forEach(m => { if (m && k in m) v = add ? v + m[k] : v * m[k] });
    return v;
  }
  const hudIcon = () => { if (!on()) return ''; const c = city(); return c.icon ? ' · ' + c.icon : '' };

  // ---------- the card
  let redo = 0;
  function line(icon, label, text) { return '<p style="margin:8px 0"><b>' + icon + ' ' + label + '</b><br><span style="opacity:.85">' + text + '</span></p>' }
  function card(first) {
    const g = G(), s = S(), p = cur(); if (!g || !s) return;
    if (!p) { g.modal('<h2 style="margin:0 0 8px">🪪 Your person</h2><p>Switch to Story mode and you will be dealt a person: a job, a past, a strength and a weakness.</p>', [['Close', g.close, true]]); return }
    const c = city(), nm = s.person.name, mny = p.money === 'comfortable' ? 'Comfortable' : p.money === 'broke' ? 'Broke' : 'Modest';
    g.modal('<div style="opacity:.6;font-size:12px;letter-spacing:2px">' + (first ? 'YOU HAVE BEEN DEALT' : 'YOUR PERSON') + '</div>' +
      '<h2 style="margin:4px 0 2px">' + p.icon + ' ' + nm + '</h2><div style="opacity:.85;margin-bottom:6px">' + p.job + '</div>' +
      '<p style="margin:6px 0;opacity:.9">' + p.bio + '</p>' +
      line('🕊️', 'Faith', s.person.belief + '. Praying is always your choice.') + line('💵', 'Money', mny + (s.cashGiven && p.cash ? ' (started with $' + p.cash.toLocaleString() + ')' : '')) +
      line('💪', 'Strength', p.S.t) + line('⚠️', 'Weakness', p.W.t) +
      line('📍', 'This area: ' + c.name, c.t) +
      '<p style="opacity:.6;font-size:12px;margin-top:8px">Every area has its own personality. Move to another and your risks change.</p>',
      [[redo ? 'Tap again: start over as someone new' : 'New person', () => { if (!redo) { redo = 1; card(first); return } redo = 0; deal(true, false, true) }], [first ? 'Begin as ' + nm.split(' ')[0] : 'Close', () => { redo = 0; g.close(); if (first) sy('✝️ ' + nm + ' steps out into a world that is closing in.') }, true]]);
  }

  // ---------- dealing
  // v281: a NEW STORY starts clean: your people, the Accord's attention, caches, held friends and your cell do not carry over.
  // A burned cover mid-story (128-capture.js) calls deal(true, true) and keeps all of it, because the old person stays in the network.
  function freshStory(s) {
    s.contacts = []; s.net = 0; s.heat = {}; s.lastHide = 0; s.ca = {}; s.lc = {}; s.held = []; s.cell = []; s.rescue = null;
  }
  // v283: a finished Story also starts with a FRESH KIT. The Story save slot (00a-save-slots.js) is wiped and the page reloads to the start menu; the new person
  // (and their kit) is dealt after the reload by dealIfNeeded(). inPlace = the card's "New person" re-roll: no reload, belongings stay.
  function deal(again, keep, inPlace) {
    const s = S(); if (!s) return;
    if (again && !keep) {
      freshStory(s);
      if (!inPlace && window.gcSlots && gcSlots.active() === 'story') {
        s.person = null; s.cashGiven = 0; s.papers = 0; try { G().save() } catch (e) {}
        if (gcSlots.newStory()) return;
      }
    }
    const old = s.person && s.person.id, pool = PEOPLE.filter(x => x.id !== old), p = pool[Math.floor(Math.random() * pool.length)];
    const nm = FIRST[Math.floor(Math.random() * FIRST.length)] + ' ' + LAST[Math.floor(Math.random() * LAST.length)];
    const belief = p.belief || BELIEFS[Math.floor(Math.random() * BELIEFS.length)];
    s.person = { id: p.id, name: nm, belief, dealt: Date.now() }; try { window.gcId && gcId.onDeal(s, p) } catch (e) {}
    s.played = Array.isArray(s.played) ? s.played : []; if (s.played.indexOf(p.id) < 0) s.played.push(p.id);
    // starting kit
    if (p.cash) { const give = Math.max(0, Math.min(p.cash, CASH_CAP - (s.cashGiven || 0))); if (give > 0) { s.cashGiven = (s.cashGiven || 0) + give; try { missionReward += give; const f = $('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); window.cpDirty && window.cpDirty() } catch (e) {} } }
    s.papers = Math.max(s.papers || 0, p.papers || 0); if (p.net) { const have = G().contacts().length; if (have < p.net) G().join(p.net - have, 'From the church you grew up in') }
    try { G().save(); G().hud() } catch (e) {}
    ae('stat', 'story_persons', 1); ae('max', 'persons_played', s.played.length);
    try { gcSfx('ding') } catch (e) {}
    // v288: the epic briefing is the first thing you see; the ID card stays one tap away in the phone. A re-roll from the card, or a burned cover, still shows the card.
    if (!inPlace && !keep && window.gcBriefing) return;
    if (window.gcId) gcId.card(true); else card(true);
  }
  function dealIfNeeded() { if (on() && !S().person) deal(false) }

  // ---------- new areas announce their personality; veterans who already had a Story get dealt once
  let lastA = '', said = {}, t0 = 0;
  setInterval(() => {
    try {
      if (!G()) return;
      if (!on()) return;
      const sm = $('startMenu'); if (sm && sm.style.display !== 'none') return;
      const s = S(); if (!s.person && s.seen && !$('etModal') && !$('whatsNew') && !(typeof paused !== 'undefined' && paused)) { deal(false); return }
      const a = areaKey(); if (a === lastA) return; lastA = a;
      const c = city(); if (c.msg && !said[a]) { said[a] = 1; setTimeout(() => { if (on() && !$('etModal')) sy(c.msg) }, 1500) }
      G().hud();
    } catch (e) {}
  }, 1500);

  // ---------- phone: a "My person" app in the Me folder
  (function addApp() {
    const grp = [...document.querySelectorAll('#mnGroups .mg')].find(g => /Me\s*&amp;\s*My Stuff|Me\s*&\s*My Stuff/.test((g.querySelector('.mh') || {}).textContent || '') || /Me &/.test((g.querySelector('.mh') || {}).textContent || ''));
    const pg = grp && grp.querySelector('.pg'); if (!pg || $('myPersonBtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'myPersonBtn'; b.textContent = '🪪 My person';
    b.onclick = () => { const m = $('menuPop'); if (m) m.style.display = 'none'; card(false) }; pg.appendChild(b);
  })();

  window.gcPerson = { mod, deal, dealIfNeeded, card, hudIcon, city, PEOPLE };
})();
