// ================= v270 STORY OPENING: a situation, a place and a first task (FUTURE_PLANS item 10) =================
// Built in four parts. Part 1 (v270, 25%): Story mode is locked in (no Switch to Explore once a story has started) and the 📝 Notes app sits on the
// phone home screen with a red marker whenever there is something new to read. State lives in gc_story_<id> as s.opening = { seen, flag }.
// Part 2 (v271, 50%): every dealt person gets their own opening: a situation at a real nearby place (hospital, depot, church, school ...), someone
// waiting there, a first task (hold the button), a result and ONE choice with its numbers spelled out. The relay note (goal 1) waits until the opening
// is done. Saved in s.opening = { pid (person.dealt), id, stage 'go'|'done', ll, name, real, choice, kinds[], doneAt }. Tuning: OPEN.
// Part 3 (75%): full-screen epic briefing (window.gcBriefing, 134-epic-briefing.js, built v272 solo; co-op still to do) + co-op. Part 4 (100%, not built): separate belongings per mode.
// Hooks: 115-end-times-story.js (openPanel and setMode read gcOpening.locked()), 95-phone-apps.js (home tile + marker on the phone button).
(() => {
  const G = () => window.gcStory, $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const story = () => { try { return !!(G() && G().story()) } catch (e) { return false } };
  const O = () => { const s = G().get(); s.opening = s.opening || { seen: '', flag: 0 }; return s.opening };

  // ---------- Story mode is locked in once a story has started
  const locked = () => { try { const s = G().get(); return s.mode === 'story' && !!s.seen } catch (e) { return false } };

  // ---------- the Notes signature: changes whenever a task, a note or a step changes
  function sig() {
    try {
      const s = G().get(), r = window.gcRelay && gcRelay.plan(), g = window.gcGoals && gcGoals.plan();
      return [s.goal || '', r ? [r.id, r.stage, r.read, r.arm, r.clue.p, r.clue.w, r.clue.v, r.voice && r.voice.state].join('.') : '', g ? [g.id, g.step].join('.') : ''].join('|');
    } catch (e) { return '' }
  }
  let lastSig = null;
  function tick() {
    if (!story() || !G().get().person) return;
    const o = O(), now = sig();
    if (lastSig === null) { lastSig = now; if (o.seen === '' && now.replace(/\|/g, '')) { o.seen = '#'; } return }
    if (now !== lastSig) { lastSig = now; if (now !== o.seen && now.replace(/\|/g, '')) { o.flag = 1; G().save() } }
  }
  const marker = () => { try { return story() && !!O().flag && !O().brief && !(window.gcBriefing && gcBriefing.active()) } catch (e) { return false } };
  function seen() { try { const o = O(); o.seen = sig(); o.flag = 0; G().save() } catch (e) {} }
  function raise() { try { O().flag = 1; G().save() } catch (e) {} }   // other parts call this when there is a new task

  // ---------- red dot on the phone button and on the home screen tile
  const css = document.createElement('style');
  css.textContent = '.apDot{position:absolute;top:-4px;right:-4px;width:15px;height:15px;border-radius:50%;background:#ff3b30;border:2px solid #fff;box-shadow:0 0 8px #ff3b30;animation:gcDot 1.4s infinite}@keyframes gcDot{50%{transform:scale(1.25)}}#menuBtn .apDot{top:2px;right:2px}';
  document.head.appendChild(css);
  function paint() {
    const b = $('menuBtn'); if (!b) return;
    const d = b.querySelector('.apDot');
    if (marker()) { if (!d) { const i = document.createElement('i'); i.className = 'apDot'; b.appendChild(i) } } else if (d) d.remove();
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-app="i:relayNotesBtn"],#relayNotesBtn'); if (b) { ae('stat', 'notes_opened', 1); setTimeout(seen, 0) } }, true);
  setInterval(() => { tick(); paint() }, 1000);

  // =====================================================================================================================
  // PART 2 (v271): a situation, a place and a first task for each dealt person
  // =====================================================================================================================
  // Every number in a choice is real and shown on its button. fx = { cash, join (believers), heat, papers }.
  const OPEN = {
    trucker: { icon: '🚛', title: 'The sealed load', kinds: ['ware', 'fact', 'fuel'], next: 'check the trailer at the depot', who: 2,
      scene: 'You are at the loading dock of {n} with a trailer you did not pack. The dispatcher will not look at you. "Do not scan it," he says. "Take it to the people who are waiting."',
      alt: 'You pull your rig onto a quiet shoulder. The dispatcher radios: "The load is sealed. Do not scan it. Take it to the people who are waiting." A man stands by the trailer.',
      task: '🚛 Check the trailer seal', secs: 3,
      res: 'Under the pallets: boxes of hand-copied pages, and a note in careful handwriting: "For whoever is still listening."',
      A: { t: 'Close it up and say nothing', fx: { cash: 20 }, line: 'You reseal the doors. The dispatcher slips you $20 and does not meet your eyes.' },
      B: { t: 'Carry one box to the people who need it', fx: { join: 1, heat: 6 }, line: 'You carry a box to a waiting man. He cries when he sees what is inside.' } },
    nurse: { icon: '🩺', title: 'Night shift', kinds: ['hosp', 'clin'], next: 'check on the patient at the hospital', who: 1,
      scene: 'It is 3 a.m. at {n}. A patient\'s daughter presses a folded paper into your hand. "Somebody has to get this to the people who listen," she whispers. "They say you are kind."',
      alt: 'You are walking home from a double shift when a stranger presses a folded paper into your hand. "Somebody has to get this to the people who listen," she whispers.',
      task: '🩺 Check on the patient', secs: 3,
      res: 'The patient is awake and quietly praying. "Do not be afraid," she whispers. "He is here, even now."',
      A: { t: 'Chart it and move on', fx: { cash: 15 }, line: 'You finish your rounds. The paper stays in your pocket. The night supervisor tips you $15 for covering the ward.' },
      B: { t: 'Pray with her and take the paper', fx: { join: 1, heat: 5 }, line: 'You pray together in the dark. The daughter is crying and smiling. She tells you where to find the others.' } },
    excop: { icon: '🚓', title: 'The list', kinds: ['pol', 'gov', 'park'], next: 'watch the station from across the street', who: 0,
      scene: 'You sit across from {n}, where you used to work. A rookie you trained comes out and stops by your bench. "They are building a list," he mutters. "You are on it."',
      alt: 'You sit on a bench where you can see the station you used to work at. A rookie you trained stops by you. "They are building a list," he mutters. "You are on it."',
      task: '🚓 Watch the station', secs: 4,
      res: 'Two cars pull out in a hurry. You know that route. You know exactly which street they are heading for, and who lives there.',
      A: { t: 'Warn the people on the list', fx: { join: 1, heat: 8 }, line: 'You run the back way and knock first. The family is gone before the cars turn the corner. One of them stays to thank you.' },
      B: { t: 'Slip away unseen', fx: { cash: 25 }, line: 'You walk away with your collar up. Your old locker partner passes you $25 without a word.' } },
    pastorkid: { icon: '⛪', title: 'The locked church', kinds: ['church'], next: 'go to the church', who: 3,
      scene: 'Your father\'s church, {n}, is chained shut. Through the door you can hear someone inside humming a hymn you know by heart.',
      alt: 'The street where your father\'s church used to stand is quiet. A man waits by the old steps, humming a hymn you know by heart.',
      task: '⛪ Knock the old pattern', secs: 2,
      res: 'The chain slides away. An old man in the dark says, "Your father said you would come." On the pew behind him lies the old hymnal.',
      A: { t: 'Stay and listen to what he has to say', fx: { join: 1 }, line: 'He tells you who is still meeting, and where. You are no longer the only one.' },
      B: { t: 'Take the old hymnal', fx: { papers: 1 }, line: 'Tucked in its spine you find a set of papers. The old man nods. "Use them well."' } },
    teacher: { icon: '🍎', title: 'The empty classroom', kinds: ['school', 'univ'], next: 'go to the school', who: 4,
      scene: 'You come back to {n} for your things. A student waits in the dark classroom. "They took our textbooks," she says. "Will you tell us the real story?"',
      alt: 'You are walking past an old school when a student steps out of an alley. "They took our textbooks," she says. "Will you tell us the real story?"',
      task: '🍎 Open the supply closet', secs: 3,
      res: 'Behind the rolled-up maps there is a box of old books the school never gave up. One of them has a worn black cover.',
      A: { t: 'Give her one book', fx: { join: 1, heat: 6 }, line: 'She hugs it to her chest and runs. Later you hear she has told two friends.' },
      B: { t: 'Lock it again and wait for a safer day', fx: { cash: 15 }, line: 'You lock the closet. The caretaker thanks you for your trouble and gives you $15.' } },
    mechanic: { icon: '🔧', title: 'The broken-down van', kinds: ['auto', 'fuel', 'hard'], next: 'fix the van', who: 0,
      scene: 'A van is dead at the curb near {n}, hood up. The driver will not say what is in the back. "Please," he says. "Before the patrol comes by."',
      alt: 'A van is dead at the side of the road, hood up. The driver will not say what is in the back. "Please," he says. "Before the patrol comes by."',
      task: '🔧 Fix the engine', secs: 5,
      res: 'It fires on the first try. The driver\'s hands are shaking. "I owe you," he says. "I do not know how to pay you."',
      A: { t: 'Take the money he offers', fx: { cash: 30 }, line: 'You take his $30. He drives off fast. You hope he makes it.' },
      B: { t: 'Refuse payment and ask where he is going tonight', fx: { join: 1 }, line: 'He hesitates, then tells you about a meeting in a basement. "Come," he says. "Bring nobody who talks."' } },
    owner: { icon: '💼', title: 'The two letters', kinds: ['shop', 'office', 'mall'], next: 'read the second note at your shop', who: 4,
      scene: 'A courier delivers a letter to {n}. It politely "invites" you to take the Mark by Friday. In the same envelope there is a second, handwritten note: "There is another way."',
      alt: 'A courier stops you outside your shop with a letter. It politely "invites" you to take the Mark by Friday. In the same envelope there is a second, handwritten note: "There is another way."',
      task: '💼 Read the second note', secs: 3,
      res: 'The note names a time and a basement. At the bottom is a small drawn fish, and "Bring what you can spare."',
      A: { t: 'Give $200 to the people on the note', fx: { cash: -200, join: 2 }, line: 'You leave the envelope at the door. Two people come out and quietly shake your hand. They are on your side now.' },
      B: { t: 'Keep the note and walk away with papers', fx: { papers: 1 }, line: 'A man outside the shop passes you a set of papers in a newspaper. "In case Friday comes early," he says.' } },
    student: { icon: '🎓', title: 'The flyer', kinds: ['univ', 'school'], next: 'take the flyer down', who: 3,
      scene: 'The dorms at {n} are half empty. A flyer on a vending machine says only: "Questions? Basement, 9 p.m. Bring no phone."',
      alt: 'You are walking back from campus. A flyer on a lamp post says only: "Questions? Basement, 9 p.m. Bring no phone."',
      task: '🎓 Take the flyer down', secs: 2,
      res: 'On the back, in pencil: "You are not the only one who is asking."',
      A: { t: 'Go to the basement tonight', fx: { join: 1, heat: 6 }, line: 'Eight people sit in a circle on boxes. Nobody asks you to say anything. You stay the whole night.' },
      B: { t: 'Keep the flyer for later', fx: { cash: 10 }, line: 'You fold it into your pocket. A friend sees you and gives you $10 for the cafeteria.' } }
  };
  // v292: two more first tasks per person. The player picks one of three, and how to handle it, in the briefing.
  const EXTRA = {"trucker": [{"task": "📦 Restack the pallets", "next": "go there and restack the pallets", "secs": 4, "res": "Behind the last pallet a family of three is hiding.", "A": {"t": "Drive them across town", "fx": {"join": 1, "heat": 8}, "line": "They ride in the sleeper cab and do not look back."}, "B": {"t": "Leave them food and cash", "fx": {"cash": -10, "join": 1}, "line": "The father grips your hand and will not forget it."}}, {"task": "🗺️ Check the manifest", "next": "go there and check the manifest", "secs": 3, "res": "Your name is printed beside a stop that is not on your route.", "A": {"t": "Tear off the page", "fx": {"papers": 1}, "line": "Under it is a clean set of papers someone slipped in."}, "B": {"t": "Follow the hidden stop", "fx": {"join": 1, "heat": 5}, "line": "A small group is waiting there, praying you would come."}}], "nurse": [{"task": "💊 Restock the supply cart", "next": "go there and restock the supply cart", "secs": 3, "res": "A patient has hidden a torn Gospel page under the gauze.", "A": {"t": "Return it to her quietly", "fx": {"join": 1, "heat": 4}, "line": "She asks you to read it to her."}, "B": {"t": "Finish your count", "fx": {"cash": 15}, "line": "You are paid for the extra hour."}}, {"task": "📋 Change the chart", "next": "go there and change the chart", "secs": 4, "res": "A man is listed for transfer to the Accord at dawn.", "A": {"t": "Lose the transfer form", "fx": {"join": 1, "heat": 10}, "line": "He slips out before sunrise and finds his family."}, "B": {"t": "Warn his family only", "fx": {"heat": 3, "papers": 1}, "line": "His brother presses a set of papers on you in thanks."}}], "excop": [{"task": "📻 Listen on the old radio", "next": "go there and listen on the old radio", "secs": 4, "res": "A patrol calls out an address you know.", "A": {"t": "Run and warn them", "fx": {"join": 1, "heat": 8}, "line": "The house is empty when the patrol arrives."}, "B": {"t": "Note the patrol times", "fx": {"cash": 20}, "line": "A neighbour pays you for knowing when to stay in."}}, {"task": "🗄️ Meet your old partner", "next": "go there and meet your old partner", "secs": 3, "res": "He is scared, and asks what you believe now.", "A": {"t": "Tell him honestly", "fx": {"join": 1, "heat": 6}, "line": "He listens to every word."}, "B": {"t": "Ask him for papers", "fx": {"papers": 1}, "line": "He hands you an envelope and walks away."}}], "pastorkid": [{"task": "📖 Find your father's Bible", "next": "go there and find your father's Bible", "secs": 4, "res": "His notes fill the margins, with names of people who prayed.", "A": {"t": "Visit the first name", "fx": {"join": 1, "heat": 5}, "line": "An old woman weeps and lets you in."}, "B": {"t": "Keep the names hidden", "fx": {"papers": 1}, "line": "Folded in the back cover are papers he saved for you."}}, {"task": "🔔 Ring the small bell", "next": "go there and ring the small bell", "secs": 2, "res": "Two neighbours come out, afraid and hopeful.", "A": {"t": "Pray with them in the open", "fx": {"join": 2, "heat": 12}, "line": "Both stay. Others were watching."}, "B": {"t": "Send them home safely", "fx": {"cash": 20}, "line": "They leave a little money for the work."}}], "teacher": [{"task": "📝 Search your old desk", "next": "go there and search your old desk", "secs": 3, "res": "A student left a note asking if God still hears.", "A": {"t": "Go and answer her", "fx": {"join": 1, "heat": 5}, "line": "You talk until dark."}, "B": {"t": "Sell your old supplies", "fx": {"cash": 25}, "line": "You will need the money soon."}}, {"task": "🖍️ Chalk the fish sign", "next": "go there and chalk the fish sign", "secs": 2, "res": "A parent sees the sign and stops.", "A": {"t": "Invite him to meet", "fx": {"join": 1, "heat": 7}, "line": "He says he will bring his wife."}, "B": {"t": "Wipe it and ask for help", "fx": {"papers": 1}, "line": "He works at the records office, and helps."}}], "mechanic": [{"task": "🛞 Change the flat tire", "next": "go there and change the flat tire", "secs": 4, "res": "The driver is carrying a crate of Bibles.", "A": {"t": "Help hide the crate", "fx": {"join": 1, "heat": 7}, "line": "He invites you to the meeting."}, "B": {"t": "Charge for the work", "fx": {"cash": 30}, "line": "He pays and leaves quickly."}}, {"task": "🔋 Jump the dead battery", "next": "go there and jump the dead battery", "secs": 3, "res": "A mother and son need to leave town tonight.", "A": {"t": "Ride along and pray", "fx": {"join": 1, "heat": 4}, "line": "The boy asks you to pray again."}, "B": {"t": "Trade the job for papers", "fx": {"papers": 1}, "line": "Her cousin makes very good papers."}}], "owner": [{"task": "🔒 Open the back safe", "next": "go there and open the back safe", "secs": 3, "res": "Your savings are there, and a list of staff to be marked.", "A": {"t": "Burn the list", "fx": {"join": 1, "heat": 9}, "line": "One of your staff saw, and thanks you with tears."}, "B": {"t": "Pay your staff early", "fx": {"cash": -100, "join": 2}, "line": "Two of them ask why you did it. You tell them."}}, {"task": "🧾 Close the books", "next": "go there and close the books", "secs": 4, "res": "The accounts show who has been reporting on the shop.", "A": {"t": "Forgive him to his face", "fx": {"join": 1, "heat": 6}, "line": "He breaks down and asks for help."}, "B": {"t": "Quietly take the cash box", "fx": {"cash": 60}, "line": "You leave nothing for the Accord to take."}}], "student": [{"task": "💻 Wipe the group chat", "next": "go there and wipe the group chat", "secs": 3, "res": "One last message asks if anyone still believes.", "A": {"t": "Reply that you do", "fx": {"join": 1, "heat": 7}, "line": "She meets you by the library steps."}, "B": {"t": "Delete it all", "fx": {"papers": 1}, "line": "A friend trades you a clean ID for the help."}}, {"task": "🚪 Knock on your roommate's door", "next": "go there and knock on your roommate's door", "secs": 2, "res": "He has been crying, and asks you to stay.", "A": {"t": "Stay and share your hope", "fx": {"join": 1}, "line": "He says he wants to hear more."}, "B": {"t": "Help him pack to go home", "fx": {"cash": 20}, "line": "His parents send you something for your trouble."}}]};
  const tasksOf = id => OPEN[id] ? [OPEN[id]].concat(EXTRA[id] || []) : [];
  const defOf = o => { const d = OPEN[o.id], x = tasksOf(o.id)[o.task || 0]; return d && x ? Object.assign({}, d, x) : d };
  const gs = () => window.gcShared;
  const pxl = a => ({ x: lx(a[1]), z: lz(a[0]) });
  const rn = m => m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1) + ' km';
  const cpass = (a, b) => { const d = Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI, n = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']; return n[Math.round(((d + 360) % 360) / 45) % 8] };
  const cashNow = () => { try { return Math.floor(missionReward) } catch (e) { return 0 } };
  function pay(n) { try { missionReward = Math.max(0, missionReward + n); const f = $('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); window.cpDirty && window.cpDirty() } catch (e) {} }
  const sfx = n => { try { gcSfx(n) } catch (e) {} };
  const sy = t => { try { say(t) } catch (e) {} };
  const fill = (t, o) => (t || '').replace(/\{n\}/g, o.name || 'the place');
  const textOf = (o, d) => fill(o.real ? d.scene : d.alt, o);
  function fxText(fx) {
    const a = [];
    if (fx.cash) a.push((fx.cash > 0 ? '+$' : '-$') + Math.abs(fx.cash));
    if (fx.join) a.push('+' + fx.join + ' believer' + (fx.join > 1 ? 's' : ''));
    if (fx.papers) a.push('+' + fx.papers + ' set of papers');
    if (fx.heat) a.push('heat +' + fx.heat);
    return a.join(', ');
  }
  const paperCard = (d, html) => '<div style="opacity:.6;font-size:12px;letter-spacing:2px">HOW IT BEGINS</div><h2 style="margin:4px 0 8px">' + d.icon + ' ' + d.title + '</h2>' + html;

  // ---------- finding the place: one of the three nearest buildings of the right kind (real map), else a spot beside a road
  function findPlace(kinds) {
    const m = gs().me(), out = [];
    if (typeof chunks === 'undefined') return null;
    const nm = k => { try { return 'the ' + BZ[k][0].toLowerCase() } catch (e) { return 'the building' } };
    chunks.forEach(ch => {
      if (kinds.includes('church')) for (const c of ch.churches || []) {
        let x = c.x, z = c.z; if (c.doorX !== undefined) { x = c.doorX + c.outX * 2.2; z = c.doorZ + c.outZ * 2.2 }
        const d = Math.hypot(x - m.x, z - m.z); if (d >= 40 && d <= 900) out.push({ x, z, d, name: c.name || 'the local church' });
      }
      for (const p of ch.polys || []) {
        if (p.x0 === undefined || !kinds.includes(p.bk) || p.x1 - p.x0 > 220 || p.z1 - p.z0 > 220) continue;
        const cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, d = Math.hypot(cx - m.x, cz - m.z); if (d < 40 || d > 900) continue;
        for (const q of [[cx, p.z0 - 3], [cx, p.z1 + 3], [p.x0 - 3, cz], [p.x1 + 3, cz]]) { let bad = true; try { bad = blocked(q[0], q[1], 1) || inWater(q[0], q[1]) } catch (e) {} if (!bad) { out.push({ x: q[0], z: q[1], d, name: p.nm || nm(p.bk) }); break } }
      }
    });
    if (!out.length) return null;
    out.sort((a, b) => a.d - b.d); return out[Math.floor(Math.random() * Math.min(3, out.length))];
  }
  const polys = () => { let n = 0; try { chunks.forEach(ch => { n += (ch.polys || []).length }) } catch (e) {} return n };

  // ---------- v288: choose the place (real building, else beside a road) and stand the person there
  function placeIt(o, d) {
    let f = findPlace(d.kinds), real = 1;
    if (!f) { real = 0; const sp = gs().place(null, 60, 300); f = { x: sp.x, z: sp.z, name: '' } }
    o.ll = toLL(f.x, f.z); o.name = f.name || ''; o.real = real;
    // the person starts the story standing at the place (only when walking and it is in the loaded map)
    try {
      const m = gs().me(), dd = Math.hypot(f.x - m.x, f.z - m.z);
      if (gs().foot() && !gs().jailed() && !window.HIN && dd > 30 && dd < 950) {
        for (const q of [[6, 5], [-6, 5], [6, -5], [-6, -5], [0, 7]]) { let bad = true; try { bad = blocked(f.x + q[0], f.z + q[1], 1) || inWater(f.x + q[0], f.z + q[1]) } catch (e) {} if (!bad) { P.position.set(f.x + q[0], 0, f.z + q[1]); break } }
      }
    } catch (e) {}
    G().save();
    try { window.gcBriefing && gcBriefing.refresh && gcBriefing.refresh() } catch (e) {}
  }
  function resolve() {   // runs every second while the briefing waits for the map
    const o = O(); if (!story() || o.stage !== 'go' || o.ll) return;
    const d = OPEN[o.id]; if (!d) return;
    if (polys() >= 8 || Date.now() - (o.wait || 0) > 20000) placeIt(o, d);
  }

  // ---------- making an opening for the person who was just dealt
  function create() {
    const s = G().get(), o = O(), d = OPEN[s.person.id], fresh = o.pid === undefined;
    o.kinds = Array.isArray(o.kinds) ? o.kinds : [];
    const r = s.rly || {}, g9 = s.g9 || {};
    // a story that was already under way before this update gets no opening (the first time only)
    if (!d || (fresh && (r.plan || (r.done && r.done.length) || g9.plan))) { o.pid = s.person.dealt; o.id = s.person.id; o.stage = 'done'; o.skipped = 1; o.doneAt = 0; G().save(); return }
    o.pid = s.person.dealt; o.id = s.person.id; o.stage = 'go'; o.brief = window.gcBriefing ? 1 : 0; o.ll = null; o.name = ''; o.real = 0; o.choice = ''; o.task = null; o.doneAt = 0; o.skipped = 0; o.wait = Date.now();
    // v288: the briefing opens at once. The place is found now if the map around you is loaded, otherwise the moment it loads (resolve(), at most 20 s)
    if (polys() >= 8) placeIt(o, d);
    G().save(); raise(); sfx('ding');
    ae('stat', 'openings_seen', 1);
    show(o, d);
  }
  // v272: the full-screen epic briefing (134-epic-briefing.js) replaces this card; the card stays as the fallback
  function show(o, d) {
    if (window.gcBriefing && gcBriefing.show) { try { gcBriefing.show(o, d, () => textOf(o, d)); return } catch (e) {} }
    G().modal(paperCard(d, '<p style="margin:0 0 8px">' + textOf(o, d) + '</p><p style="margin:8px 0 0;opacity:.8">A blue lantern marks the place. Your Notes keep the details.</p>'), [['Go', () => { G().close(); sy('🔵 Follow the blue lantern. Your Notes tell you how far it is.') }, true]]);
  }

  // ---------- the world: a blue lantern and someone waiting
  const W2 = new THREE.Group(); let wId = 0, lan = null, fig = null;
  try { sc.add(W2) } catch (e) {}
  function clearWorld() { while (W2.children.length) W2.remove(W2.children[0]); lan = null; fig = null; wId = 0 }
  function world() {
    const o = O();
    if (!story() || o.stage !== 'go' || o.brief || !o.ll || !gs()) { if (wId) clearWorld(); return }
    if (wId === o.pid) return;
    clearWorld(); wId = o.pid;
    const t = pxl(o.ll), d = OPEN[o.id] || {};
    lan = gs().lantern(0x5aa8ff); gs().put(lan, t); W2.add(lan);
    fig = gs().figure(d.who || 0, .72); gs().put(fig, { x: t.x + 1.6, z: t.z + 1.2 }); W2.add(fig);
  }

  // ---------- the first task: hold the shared button next to the person at the place
  if (gs()) gs().addAct(() => {
    const o = O(); if (!story() || o.stage !== 'go' || o.brief || !o.ll || !gs().foot() || gs().jailed() || window.HIN) return null;
    const d = defOf(o); if (!d) return null;
    return gs().dist(gs().me(), pxl(o.ll)) < 10 ? { label: d.task, secs: 1, run: () => (window.gcOpenTask || gcWatched)(d.task, d.secs, () => { if (o.stage === 'go') result(o, d) }) } : null;
  });
  function result(o, d) {
    sfx('ding'); ae('stat', 'opening_task', 1);
    if (d[o.choice]) { sy(d.res); setTimeout(() => choose(o, d, o.choice), 2500); return }   // v292: decided in the briefing. Since v355 the briefing no longer asks, so this only runs for a story saved before v355; everyone else gets the question below
    const opt = (k, x) => [x.t + ' (' + fxText(x.fx) + ')', () => choose(o, d, k)];
    G().modal(paperCard(d, '<p style="margin:0 0 10px">' + d.res + '</p><p style="margin:0;opacity:.8"><b>What do you do?</b></p>'), [opt('A', d.A), opt('B', d.B)]);
  }
  function choose(o, d, k) {
    if (o.stage !== 'go') return;
    const x = d[k], fx = x.fx;
    if (fx.cash < 0 && cashNow() < -fx.cash) { sy('💵 You do not have $' + (-fx.cash) + ' on you.'); o.choice = ''; return }
    if (fx.cash) pay(fx.cash);
    if (fx.join) G().join(fx.join, 'You met them on your first night');
    if (fx.heat) G().addHeat(fx.heat);
    if (fx.papers) { const s = G().get(); s.papers = Math.min(3, (s.papers || 0) + fx.papers) }
    o.stage = 'done'; o.choice = k; o.doneAt = Date.now();
    if (o.kinds.indexOf(o.id) < 0) o.kinds.push(o.id);
    G().save(); G().close(); clearWorld(); G().hud();
    ae('stat', 'openings_done', 1); ae('max', 'opening_kinds', o.kinds.length); if (fx.join) ae('stat', 'opening_kind', 1);
    sfx('fanfare'); sy('✅ ' + x.line);
    setTimeout(raise, 6500);
  }

  // ---------- Notes while the opening is under way, and the gate the relay and goals wait behind
  const active = () => { try { return story() && !!G().get().person } catch (e) { return false } };
  function ready() {   // true when the story's first goal may begin
    if (!active()) return true;
    const o = O(), s = G().get();
    if (o.pid !== s.person.dealt) return false;   // the opening for this person is being made (a second or two)
    return o.stage === 'done' && Date.now() - (o.doneAt || 0) > 6000;
  }
  const pending = () => { try { return active() && O().pid === G().get().person.dealt && O().stage === 'go' } catch (e) { return false } };
  function notes() {
    const o = O(), d = defOf(o); if (!d) return false;
    if (!o.ll) return false;
    const m = gs().me(), t = pxl(o.ll), dd = gs().dist(m, t);
    G().modal('<h2 style="margin:0 0 6px">📝 Notes</h2><p style="opacity:.8;margin:0 0 8px"><b>' + d.icon + ' ' + d.title + '</b> · how it begins</p><p style="margin:0 0 8px">' + textOf(o, d) + '</p>' +
      '<p style="margin:10px 0 0;padding:8px;border-radius:8px;background:#1e2b3d"><b>🔵 Next: ' + d.next + '</b><br>' + (dd < 10 ? 'You are here. Start the task, and work while nobody is looking.' : rn(dd) + ' to the ' + cpass(m, t) + '.') + '</p>' + ((window.gcClock && gcClock.line && gcClock.line()) || ''), [['Read the briefing again', () => { G().close(); if (window.gcBriefing) gcBriefing.replay(o, d, () => textOf(o, d)) }], ['Close', G().close, true]]);
    return true;
  }

  // ---------- what the loop does every second
  function tryCreate() {
    if (!active() || !G().get().seen || !gs()) return;
    const o = O(), s = G().get(), again = o.pid === s.person.dealt && o.stage === 'go' && o.brief && window.gcBriefing && !gcBriefing.active();
    if (o.pid === s.person.dealt && !again) return;
    if (jailedNow() || window.HIN || $('etModal') || (typeof paused !== 'undefined' && paused)) return;
    const sm = $('startMenu'); if (sm && sm.style.display !== 'none') return;
    if (again) { if (OPEN[o.id]) show(o, OPEN[o.id]); else { o.brief = 0; G().save() } } else create();
  }
  const jailedNow = () => { try { return !!(window.gcJailed && gcJailed()) } catch (e) { return false } };
  setInterval(() => { try { tryCreate(); resolve(); world() } catch (e) { window.gcOpening && (window.gcOpening.err = String(e && e.stack || e).slice(0, 300)) } }, 1000);

  window.gcOpening = { tasksOf, defOf, fxText, cash: cashNow, cur: O, locked, marker, seen, raise, sig, ready, pending, notes, OPEN, err: '', kick: () => { try { tryCreate(); resolve() } catch (e) {} }, textOf: o => textOf(o, OPEN[o.id]) };
})();
