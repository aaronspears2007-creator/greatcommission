// ================= v255 END TIMES STORY: Story or Explore mode, regime heat, the Mark, the believer network and the Left Behind opening =================
// First slice of "The Story: End Times" (docs/GAME_VISION.md). Self-contained: it only listens to achievement stats, so no old file had to change.
// - Mode: Story or Explore, picked once per profile (tap the ✝️ line under the place name to switch). Explore = the game exactly as before v255.
// - Regime heat (0-100) per area (1° lat/lon grid). Ministry acts raise it a little, time lowers it, the believer network lowers it faster.
// - The Mark: in Story mode every shop purchase (stats *_spent / *_bought) can trigger a Mark scan. A scan raises heat; at high heat an informant
//   calls it in and the regime police come (POL.wanted, gcLastCrime='regime'). Real crimes still work exactly as before.
// - Believer network: people you reach (gospel talks, Bible deliveries, prayer, churches) join. Members lower scan risk and heat, and from 10
//   members a believer can hide you from a REGIME pursuit only (never from a real crime), once every 10 minutes.
// - Left Behind opening: four short story cards the first time Story mode is picked (can replay from the panel).
// Saved as gc_story_<id> = {mode, net, heat:{area:n}, seen, scans, hides, lastHide} (prefix in CPRE so it syncs).
// Stats: story_mode, mark_refused, network_size (max), regime_hides, heat_cooled. Tuning: SCAN, HEAT_*, NET_*.
(() => {
  const $ = id => document.getElementById(id);
  const sy = t => { try { say(t) } catch (e) {} };
  const sfx = n => { try { gcSfx(n) } catch (e) {} };
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest', KEY = () => 'gc_story_' + uid();
  const SCAN = 0.18, HEAT_SCAN = 9, HEAT_MIN = 2.5, HEAT_DECAY = 0.9 /* per minute */, INFORMANT = 65, NET_HIDE = 10, HIDE_CD = 600000;
  const SHOP = /_(spent)$|^(groceries_bought|outfits_bought|combos_bought|coat_bought|cans_bought)$/;
  const SKIPSHOP = /^(biz_spent|church_autogive|house_spent|house_decor_spent|garage_spent)$/;   // own businesses, giving, real estate, own garage
  const MINISTRY = { gospel_talks: [4, 0.5], smug_deliver: [6, 0.6], church_doors: [3, 0.25], churches_joined: [5, 1], prayers_prayed: [1.5, 0.15],
    needy_prayed: [1.5, 0.3], cashier_prayed: [2, 0.3], patients_prayed: [1.5, 0.3], own_tracts_used: [2, 0.15] };
  let S = null, k0 = '';
  const blank = () => ({ mode: '', net: 0, heat: {}, seen: 0, scans: 0, hides: 0, lastHide: 0 });
  function load() { k0 = KEY(); try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(k0) || 'null') || {}) } catch (e) { S = blank() } }
  function save() { try { localStorage.setItem(KEY(), JSON.stringify(S)); if (window.cpDirty) window.cpDirty() } catch (e) {} }
  load();
  const story = () => S && S.mode === 'story';
  const pm = (k, d) => { try { const v = window.gcPerson && gcPerson.mod(k); return typeof v === 'number' && isFinite(v) ? v : d } catch (e) { return d } };   // v263: the dealt person and the area personality
  const late = () => { try { return !!(window.gcMarkLate && gcMarkLate()) } catch (e) { return false } }, INF = () => (late() ? 40 : INFORMANT) + pm('inf', 0);
  function area() {
    try { const ll = toLL(P.position.x, P.position.z); return Math.round(ll[0]) + ',' + Math.round(ll[1]) } catch (e) { return 'here' }
  }
  const heat = () => S.heat[area()] || 0;
  function addHeat(n) { const a = area(); S.heat[a] = Math.max(0, Math.min(100, (S.heat[a] || 0) + n)); }
  // v269: the believer network is named people (S.contacts), never a counter with tiers. S.net is kept only so old saves and achievements still work.
  const ROLE_NAMES = ['baker', 'mechanic', 'night clerk', 'gardener', 'retired nurse', 'student', 'bus driver', 'carpenter', 'librarian', 'cook'];
  const CN = ['Mara', 'Daniel', 'Esther', 'Tomas', 'Grace', 'Kofi', 'Lena', 'Isaac', 'Priya', 'Mateo', 'Ruth', 'Samuel', 'Anya', 'Joel', 'Nadia', 'Elias', 'Hana', 'Caleb', 'Ines', 'Jonah'];
  const contacts = () => S.contacts || (S.contacts = []);
  function join(n, how, who) {
    const c = contacts(), added = [];
    for (let i = 0; i < n && c.length < 500; i++) {
      const name = (i === 0 && who && who.name) || CN[Math.floor(Math.random() * CN.length)] + ' ' + 'ABCDEFGHJKLMNPRSTW'[Math.floor(Math.random() * 18)] + '.';
      const p = { name, role: (i === 0 && who && who.role) || ROLE_NAMES[Math.floor(Math.random() * ROLE_NAMES.length)], how: how || 'You met them on the way', ts: Date.now() };
      c.push(p); added.push(p);
    }
    S.net = Math.max(S.net || 0, c.length); if (added.length) { try { achEvent('max', 'network_size', S.net) } catch (e) {} save(); }
    return added;
  }

  // ---------- HUD line under the place name
  const top = $('top'); let chip = null;
  if (top) {
    chip = document.createElement('div'); chip.id = 'etHeat'; chip.style.cssText = 'cursor:pointer;font-size:13px;pointer-events:auto;padding:6px 0;touch-action:manipulation;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    chip.title = 'End Times story'; chip.onclick = () => openPanel(); ['pointerdown', 'touchstart'].forEach(t => chip.addEventListener(t, e => e.stopPropagation(), { passive: true })); top.appendChild(chip);
  }
  function hud() {
    if (!chip) return;
    if (!story()) { chip.textContent = S.mode === 'explore' ? '🧭 Explore mode' : ''; return }
    chip.textContent = '✝️ Story';   // v269: no heat number, network count or day counter on screen
  }

  // ---------- modal helper (same look as What's new)
  let ov = null;
  function modal(html, btns) {
    close();
    ov = document.createElement('div'); ov.id = 'etModal'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    const box = document.createElement('div');
    box.style.cssText = 'width:min(440px,92vw);max-height:85vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#141414;color:#eee;border:1px solid #444;border-radius:14px;padding:20px;line-height:1.5;font-size:15px';
    box.innerHTML = html;
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:14px';
    btns.forEach(([t, f, main]) => {
      const b = document.createElement('button'); b.textContent = t;
      b.style.cssText = 'flex:1 1 130px;min-height:46px;padding:11px;touch-action:manipulation;border-radius:10px;border:1px solid #666;font-size:15px;cursor:pointer;' + (main ? 'background:#c9a227;color:#111;font-weight:700' : 'background:#262626;color:#eee');
      b.onclick = () => { sfx('click'); f() }; row.appendChild(b);
    });
    box.appendChild(row); ov.appendChild(box); ['pointerdown','touchstart','touchmove','wheel','mousedown'].forEach(t => ov.addEventListener(t, e => e.stopPropagation(), { passive: true })); document.body.appendChild(ov);
  }
  function close() { if (ov) { ov.remove(); ov = null } }

  // ---------- mode picker
  function pick() {
    modal('<h2 style="margin:0 0 8px">✝️ Great Commission: End Times</h2>' +
      '<p><b>Story</b>: the rapture has happened. A new world leader has banned every faith but his one-world religion. Share the gospel, build the underground church and stay one step ahead of the regime.</p>' +
      '<p><b>Explore</b>: the open world as you know it. No regime, no Mark, just drive, fly and help people.</p>' +
      '<p style="opacity:.7;font-size:13px">You can switch any time: tap the ✝️ line under the place name.</p>',
      [['Explore', () => setMode('explore')], ['Story', () => setMode('story'), true]]);
  }
  function setMode(m) {
    if (m === 'explore' && window.gcOpening && gcOpening.locked()) { sy('✝️ Your story is already under way. It stays Story mode until it ends.'); return }   // v270: Story is locked in
    const was = S.mode; S.mode = m; save(); close(); hud();
    if (m === 'story') { try { achEvent('stat', 'story_mode', 1) } catch (e) {} if (!S.seen) opening(0); else sy('✝️ Story mode. Watch the street, and keep your people close.') }
    else if (was) sy('🧭 Explore mode. The regime is gone from your world.');
  }

  // ---------- the Left Behind opening
  const CARDS = [
    ['🌅 The morning after', 'You wake up to sirens. Cars sit empty in the road with their engines still running. Your neighbours, your friends, millions of people: gone overnight.'],
    ['📺 A new voice', 'Within weeks one leader unites the world as the Accord. Peace, he says. One government, one faith. Every Bible, every church, every other belief is now against the law. Soon everyone must take his Mark: a chip under the skin of the right hand or forehead, with a number you can see. No Mark, no buying or selling.'],
    ['📖 An empty house', 'In a house down the street you find a worn Bible on a nightstand, a note tucked inside: "If you are reading this, it is not too late." Someone you trust whispers that others are meeting in secret.'],
    ['🤝 Your mission', 'Find people who are searching. Deliver Bibles. Build the underground church. Refuse the Mark, so shops can be risky, and lean on the believers you meet. If you get caught, your friends can still help. Go carefully, and go with hope.']
  ];
  function opening(i) {
    const c = CARDS[i], last = i === CARDS.length - 1;
    modal('<div style="opacity:.6;font-size:12px">' + (i + 1) + ' / ' + CARDS.length + '</div><h2 style="margin:4px 0 10px">' + c[0] + '</h2><p>' + c[1] + '</p>',
      [[last ? 'Begin' : 'Next', () => { if (last) { S.seen = 1; save(); close(); if (window.gcPerson) gcPerson.deal(); else sy('✝️ Your story begins.') } else opening(i + 1) }, true]]);
  }

  // ---------- story panel
  function openPanel() {
    if (!S.mode) return pick();
    const h = heat();
    const state = h >= INF() ? 'Informants are watching. A Mark scan here will bring the regime.' : h >= 30 ? 'Patrols are paying attention. Lie low for a while.' : 'Quiet. A good place to work.';
    const c = story() ? contacts() : [];
    const who = c.length ? '<ul style="margin:4px 0;padding-left:18px">' + c.slice(-6).reverse().map(p => '<li><b>' + p.name + '</b>, ' + p.role + '<br><span style="opacity:.7;font-size:13px">' + p.how + '</span></li>').join('') + '</ul>' : '<div style="opacity:.7">Nobody yet. Share your faith, pray with someone, or light a relay.</div>';
    modal('<h2 style="margin:0 0 8px">' + (story() ? '✝️ Story mode' : '🧭 Explore mode') + '</h2>' +
      (story() ? '<p><b>This area:</b> <span style="opacity:.85">' + state + '</span></p><p style="margin-bottom:2px"><b>Your people</b></p>' + who
        : '<p>No regime, no Mark. Switch to Story mode for the End Times campaign.</p>'),
      [...(story() && window.gcOpening && gcOpening.locked() ? [] : [[story() ? 'Switch to Explore' : 'Switch to Story', () => setMode(story() ? 'explore' : 'story')]]), ...(story() ? [['Your person', () => window.gcPerson && gcPerson.card()], ...(S.longplay ? [['Goal', () => window.gcGoals && gcGoals.menu()]] : []), ['Highlight reel', () => window.gcReel && gcReel.show()], ['Replay opening', () => opening(0)]] : []), ['Close', close, true]]);
  }

  // ---------- regime pursuit (informant)
  function informant() {
    const N = window.gcNPC; if (!N || !N.POL || !N.POL.mode) return;
    if ((window.gcJailed && gcJailed()) || N.POL.wanted > 0) return;
    window.gcLastCrime = 'regime'; N.POL.wanted = 1; N.POL.loseT = 0; N.POL.catchT = 0; N.POL.hideT = 0; N.POL.fine = (N.POL.fine || 0) + 150;
    try { N.dispatch() } catch (e) {}
    sfx('siren'); sy('🚨 Someone reported a believer without the Mark. Regime patrols are on their way. Lose them!');
  }
  function tryHide() {   // a believer hides you, only from a regime pursuit
    const N = window.gcNPC; if (!N || !N.POL || !(N.POL.wanted > 0) || window.gcLastCrime !== 'regime') return false;
    if (contacts().length < 3 || Date.now() - S.lastHide < HIDE_CD) return false;
    if (Math.random() > 0.006) return false;   // rolled every frame, so a hide comes within a short while
    S.lastHide = Date.now(); S.hides++; addHeat(-10); save();
    try { N.clearWanted(false) } catch (e) { N.POL.wanted = 0 }
    try { achEvent('stat', 'regime_hides', 1) } catch (e) {}
    const who = contacts()[Math.floor(Math.random() * contacts().length)];
    sy('🤝 ' + who.name + ', the ' + who.role + ', waves you into a garage and pulls the door down. The patrols drive past.'); return true;
  }

  // ---------- listen to the game: purchases and ministry
  const prev = window._ach;
  window._ach = function (n, a, b) {
    if (prev) prev(n, a, b);
    if (n !== 'stat' || !story() || typeof a !== 'string') return;
    try {
      if (SHOP.test(a) && !SKIPSHOP.test(a) && !(window.gcJailed && gcJailed())) {
        if (Math.random() < SCAN * pm('scan', 1) * (1 + heat() / 100)) {
          S.scans++; addHeat(HEAT_SCAN); save();
          setTimeout(() => {
            achEvent('stat', 'mark_refused', 1);
            if (heat() >= INF()) informant();
            else sy('⚠️ The card reader wants a Mark scan on your right hand. You pay cash and slip out. The clerk watches you go.');
          }, 600);
        }
      } else if (MINISTRY[a]) {
        const [h, grow] = MINISTRY[a], c = Math.max(1, +b || 1);
        addHeat(h * Math.min(c, 3) * pm('mheat', 1));
        let joined = 0; for (let i = 0; i < Math.min(c, 5); i++) if (Math.random() < grow * pm('grow', 1)) joined++;
        if (joined) { const p = join(1, 'Came to faith after you talked')[0]; if (p) setTimeout(() => sy('🤝 ' + p.name + ', the ' + p.role + ', joins you.'), 900) }
        save();
      }
    } catch (e) {}
  };

  // ---------- tick: cooling, hiding, account changes
  let last = performance.now(), saveT = 0, warned = 0;
  function tick() {
    requestAnimationFrame(tick);
    const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
    if (KEY() !== k0) { load(); hud() }
    if (!story()) { if (chip && Math.random() < 0.02) hud(); return }
    if (typeof paused !== 'undefined' && paused) return;
    const N = window.gcNPC, chased = N && N.POL && N.POL.wanted > 0;
    if (chased) tryHide();
    const a = area(), h = S.heat[a] || 0;
    if (h > 0 && !chased) {
      const cool = HEAT_DECAY * pm('cool', 1) / 60 * dt; S.heat[a] = Math.max(0, h - cool);
      if (h >= 20 && S.heat[a] < 20) { try { achEvent('stat', 'heat_cooled', 1) } catch (e) {} sy('🟢 Things have quieted down around here.') }
    }
    if (h >= INF() && !warned) { warned = 1; sy('🟠 Informants are watching this area. Shopping here is risky now.') } else if (h < INFORMANT - 10) warned = 0;
    saveT += dt; if (saveT > 5) { saveT = 0; save(); hud() }
  }
  hud(); requestAnimationFrame(tick);

  // ---------- first launch: ask once, after the What's new popup closes
  function ask() { if (S.mode || ov) return; { const sm = $('startMenu'); if (sm && getComputedStyle(sm).display !== 'none') return setTimeout(ask, 1000) } /* v269: the start menu picks the mode now */ if ($('whatsNew')) return setTimeout(ask, 1500); pick() }
  setTimeout(ask, 4000);
  window.gcStory = { get: () => S, setMode, story, heat, addHeat, pick, openPanel, save, modal, close, hud, join, contacts };
})();
