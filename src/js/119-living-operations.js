// ================= v259 LIVING OPERATIONS: endless in-world events, choices, risks and outcomes in Story mode =================
// A director keeps sending INTEL (top strip, not a popup): raid warnings, courier runs, defectors, families on the run, secret worship,
// a sedan tailing you, the wounded, prisoners, and judgments that change the world (blood-red water, darkness, earthquakes, scorching heat, sores).
// Accept it and a light pillar marks the spot in the 3D world, with people, houses and enforcers built there. Get there in time and choose
// from big in-world buttons; each shows its risk. Risk grows with your tier, local heat and the Mark deadline, and shrinks with allies.
// Outcomes chain: a raid you missed leaves a prisoner to help; a defector you trust becomes an ally who quietly cools the heat.
// NOTORIETY rises with bold choices; at 70 the Accord starts a MANHUNT (survive or reach a safe house). Network TIERS: House church > Cell >
// City > Regional > Nation; each tier makes ops harder, rewards bigger and unlocks new kinds. Nonviolent only: no sabotage, no bribes.
// Saved in gc_story_<id>: ops, noto, allies, log[], q[] (follow-ups), tier. Stats: ops_done, ops_bold, ops_lost, op_allies, judg_helped, manhunts_survived.
(() => {
  const G = () => window.gcStory, kit = () => window.gcNpcKit;
  if (!G()) return;
  const $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const R = a => a[Math.floor(Math.random() * a.length)], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const story = () => G().story(), jailed = () => !!(window.gcJailed && gcJailed());
  const NPC = () => window.gcNPC, chased = () => { const N = NPC(); return !!(N && N.POL && N.POL.wanted > 0) };
  const S = () => { const s = G().get(); s.ops = s.ops || 0; s.noto = s.noto || 0; s.allies = s.allies || 0; s.log = s.log || []; s.q = s.q || []; s.tier = s.tier || 0; return s };
  const save = () => G().save();
  const me = () => (typeof drv !== 'undefined' && drv && drv.g) ? drv.g.position : P.position;
  const driving = () => typeof drv !== 'undefined' && !!drv;

  // ---------- names, places
  const NAMES = ['Mara', 'Daniel', 'Esther', 'Tomas', 'Grace', 'Kofi', 'Lena', 'Isaac', 'Priya', 'Mateo', 'Ruth', 'Samuel', 'Anya', 'Joel', 'Nadia', 'Elias', 'Hana', 'Caleb', 'Ines', 'Jonah'];
  const PLACES = ['laundromat', 'grain silo', 'school gym', 'auto garage', 'orchard barn', 'parking deck', 'bakery basement', 'bus depot', 'old cinema', 'boathouse', 'print shop', 'storage units'];
  const TIERS = [['House church', 0], ['Cell network', 10], ['City network', 25], ['Regional network', 75], ['Nation network', 200]];
  const tierOf = n => { let t = 0; TIERS.forEach((x, i) => { if (n >= x[1]) t = i }); return t };
  const mult = () => 1 + S().tier * 0.3;
  const gain = n => Math.max(1, Math.round(n * mult() * (window.gcCrew ? gcCrew.gainMul() : 1)));
  function risk(base) {
    const s = S();
    return Math.max(5, Math.min(85, Math.round(base + s.tier * 3 + G().heat() / 10 + (window.gcMarkLate && gcMarkLate() ? 5 : 0) - s.allies * 2 - (window.gcCrew ? gcCrew.riskCut() : 0))));
  }
  function addNet(n, why) { const s = S(); s.net = (s.net || 0) + n; ae('max', 'network_size', s.net); G().hud(); return n }
  function noto(n) { const s = S(); s.noto = Math.max(0, Math.min(100, s.noto + n)) }
  function chase(lvl, msg) {
    const N = NPC(); if (!N || !N.POL || !N.POL.mode) { G().addHeat(15); sy(msg); return }
    window.gcLastCrime = 'regime'; N.POL.wanted = Math.max(N.POL.wanted || 0, lvl); N.POL.loseT = 0; N.POL.catchT = 0; N.POL.hideT = 0;
    try { N.dispatch() } catch (e) {} sfx('siren'); sy(msg);
  }
  function detain(why) { if (window.gcJailGo) { try { gcJailGo(1, 0, why) } catch (e) {} } else chase(2, '🚨 ' + why) }
  function log(t) { const s = S(); s.log.unshift(t); s.log.length = Math.min(s.log.length, 8); save() }
  function follow(type, data, delayS) { S().q.push({ type, data, at: Date.now() + (delayS || 120) * 1000 }); save() }

  // ---------- 3D: beacon and props
  let beaconMat = null;
  function beacon(col) {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide });
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 140, 12, 1, true), m); pil.position.y = 70; g.add(pil);
    const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6.2, 32), m); ring.rotation.x = -Math.PI / 2; ring.position.y = .15; g.add(ring);
    g.userData.m = m; return g;
  }
  let GEO = null;
  const geos = () => GEO || (GEO = (() => {
    const mk = kit().mk, B = window.gcBody;
    const DK = [.16, .17, .19], GR = [.55, .56, .58], WD = [.45, .3, .16], WL = [.78, .74, .66], RF = [.35, .22, .18], WH = [.95, .95, .92];
    return {
      house: mk([[0, 0, 0, 6, 3, 5, WL], [0, 3, 0, 6.6, .3, 5.6, RF], [0, 3.3, 0, 4.4, .9, 4, RF], [0, 0, 2.52, 1.1, 2.1, .08, WD], [-1.1, 1.9, 2.53, .5, .25, .03, WH]]),
      van: mk([[0, .5, 0, 2, 1.6, 4.6, GR], [0, 2.1, -.4, 1.9, .1, 3.4, DK], [0, 1.4, 2.32, 1.7, .6, .05, DK], [.95, .3, 1.4, .2, .6, .6, DK], [-.95, .3, 1.4, .2, .6, .6, DK], [.95, .3, -1.5, .2, .6, .6, DK], [-.95, .3, -1.5, .2, .6, .6, DK]]),
      sedan: mk([[0, .4, 0, 1.8, .8, 4.2, [.42, .43, .45]], [0, 1.2, -.2, 1.6, .6, 2.2, [.3, .31, .33]], [.9, .3, 1.3, .2, .6, .6, DK], [-.9, .3, 1.3, .2, .6, .6, DK], [.9, .3, -1.3, .2, .6, .6, DK], [-.9, .3, -1.3, .2, .6, .6, DK]]),
      crate: mk([[0, 0, 0, 1, .7, .8, WD], [0, .7, 0, 1.1, .08, .9, [.2, .38, .2]]]),
      rubble: mk([[0, 0, 0, 3, .8, 2.4, [.5, .48, .45]], [.8, .8, .2, 1.2, .6, 1, [.42, .4, .38]], [-.9, .5, -.6, 1.4, .5, .9, [.55, .5, .46]], [0, 1.2, 0, .2, 1.4, .2, WD]]),
      enf: B.staticGeo({ skin: [.82, .64, .5], shirt: GR, pants: DK, hair: [.12, .1, .08], cap: DK }, .72),
      c1: B.staticGeo({ skin: [.7, .52, .4], shirt: [.4, .45, .6], pants: [.25, .25, .3], hair: [.2, .14, .1] }, .72),
      c2: B.staticGeo({ skin: [.9, .74, .6], shirt: [.6, .3, .3], pants: [.3, .3, .35], hair: [.5, .35, .2] }, .72),
      c3: B.staticGeo({ skin: [.45, .32, .24], shirt: [.85, .75, .4], pants: [.2, .22, .3], hair: [.08, .06, .05] }, .62)
    };
  })());
  function put(grp, g, x, z, h) { const m = new THREE.Mesh(g, kit().mat); m.position.set(x, gy(x, z), z); m.rotation.y = h || 0; grp.add(m); return m }
  function build(op) {
    const p = op.at, grp = new THREE.Group(), g = geos(), ax = p.ax || 1, az = p.az || 0, bx = -az, bz = ax; // ax/az: away from road
    const off = (a, b) => [p.x + ax * a + bx * b, p.z + az * a + bz * b];
    (op.props || []).forEach(k => {
      if (k === 'house') { const q = off(6, 0); put(grp, g.house, q[0], q[1], p.h + Math.PI) }
      if (k === 'crowd') for (let i = 0; i < 4; i++) { const q = off(1 + Math.random() * 2, -2 + i * 1.3); put(grp, R([g.c1, g.c2, g.c3]), q[0], q[1], p.h) }
      if (k === 'family') { [g.c1, g.c2, g.c3, g.c3].forEach((m, i) => { const q = off(1, -1 + i * .8); put(grp, m, q[0], q[1], p.h) }) }
      if (k === 'one') { const q = off(1, 0); put(grp, R([g.c1, g.c2]), q[0], q[1], p.h) }
      if (k === 'enf') { const q = off(1, 0); put(grp, g.enf, q[0], q[1], p.h) }
      if (k === 'van') { const q = off(-1, 6); put(grp, g.van, q[0], q[1], Math.atan2(bx, bz)) }
      if (k === 'crate') { const q = off(1.5, 1.5); put(grp, g.crate, q[0], q[1], 0) }
      if (k === 'rubble') { const q = off(3, 0); put(grp, g.rubble, q[0], q[1], p.h) }
    });
    const b = beacon(op.col); b.position.set(p.x, gy(p.x, p.z), p.z); grp.add(b); op.bm = b.userData.m;
    sc.add(grp); op.grp = grp;
  }
  function unbuild(op) { if (op && op.grp) { sc.remove(op.grp); op.grp = null } }

  // ---------- operation types. Each: when(), make() -> {icon,title,intel,col,props,dist:[a,b],timer,choices:[...],miss,stage2?}
  // A choice: {l:label, r:base risk (0 = safe), need:()=>bool, needT:'why not', go:win=>{...}}
  const T = {
    raid: {
      when: () => true, make: () => {
        const pl = R(PLACES), nm = R(NAMES), n = ri(5, 12);
        return {
          icon: '📡', title: 'Raid warning', col: 0xff4433, props: ['house', 'crowd'], dist: [250, 600], timer: ri(80, 115),
          intel: 'Enforcers will raid a house church behind the ' + pl + '. ' + n + ' people are inside.',
          choices: [
            { l: '🚪 Lead them out the back', r: 25, go: w => w ? (addNet(gain(3)), G().addHeat(5), '🌙 You slip everyone out through the yard just as the vans pull up. They will not forget you.') : (addNet(1), chase(1, '🚨 A flashlight catches you at the fence. Run!'), 'You got some of them out before the lights hit.') },
            { l: '🗣️ Stall the enforcers at the door', r: 45, bold: 1, go: w => w ? (addNet(gain(6)), noto(12), '🛡️ You keep the officer talking about paperwork for ten long minutes. Every last person gets away.') : (addNet(gain(4)), noto(8), detain('Obstructing an Accord raid'), 'They take you instead. Everyone else gets away.') },
            { l: '🚐 Pack them into your vehicle', r: 20, need: () => near(20), needT: 'Bring a vehicle within 20 m', go: w => w ? (addNet(gain(5)), G().addHeat(10), '🚐 Doors shut, lights off, and you roll out the back alley with a full car of grateful people.') : (chase(2, '🚨 A patrol spots the overloaded car. Drive!'), addNet(2), 'They saw the car. Lose them!') }],
          miss: () => { follow('prisoner', { nm, pl }, 150); return '😔 The house behind the ' + pl + ' was raided. ' + nm + ' was taken.' }
        };
      }
    },
    courier: {
      when: () => true, make: () => {
        const pl = R(PLACES), pl2 = R(PLACES.filter(x => x !== pl)), n = ri(10, 40);
        return {
          icon: '📦', title: 'Courier run', col: 0xffcc33, props: ['crate', 'one'], dist: [200, 500], timer: null,
          intel: 'A satchel with ' + n + ' Bible pages waits at the ' + pl + '. A cell at the ' + pl2 + ' needs it.',
          choices: [{ l: '🎒 Take the satchel', r: 0, go: () => { stage2({ icon: '📦', title: 'Deliver the satchel', col: 0x66ddff, props: ['crowd'], dist: [300, 650], timer: ri(110, 160), carry: 1, intel: 'Get the pages to the ' + pl2 + '. Patrols are out.', choices: [{ l: '📖 Hand over the pages', r: 0, go: () => { addNet(gain(2)); try { missionReward += Math.round(60 * mult()); $('funds').textContent = 'Wallet: $' + Math.floor(missionReward) } catch (e) {} return '📖 Hands reach out of the dark. The cell will copy these by hand tonight. They press gas money on you.' } }], miss: () => (noto(4), '⌛ The cell moved on before you got there. The pages will have to wait.') }); return '🎒 Satchel under your jacket. Go.' } }],
          miss: () => 'The satchel was moved by someone else.'
        };
      }
    },
    defector: {
      when: () => S().tier >= 1, make: () => {
        const nm = R(NAMES), pl = R(PLACES);
        return {
          icon: '🕵️', title: 'A defector', col: 0xb38cff, props: ['enf'], dist: [250, 550], timer: ri(120, 170),
          intel: 'An Accord enforcer named ' + nm + ' wants out. Meet at the ' + pl + '. It could be a trap.',
          choices: [
            { l: '🤝 Trust ' + nm, r: 35, bold: 1, go: w => w ? (S().allies++, ae('stat', 'op_allies', 1), noto(-10), '🤝 ' + nm + ' pulls off the armband. "I will warn you before they move." You have an ally inside.') : (G().addHeat(20), chase(2, '🚨 It was a trap! Vans block the street.'), 'It was a trap.') },
            { l: '🧪 Test ' + nm + ' first', r: 12, need: () => missionReward >= 100, needT: 'Costs $100', go: w => { try { missionReward -= 100 } catch (e) {} return w ? (S().allies++, ae('stat', 'op_allies', 1), '🧪 You feed ' + nm + ' a fake meeting place. No raid comes. ' + nm + ' is real, and now an ally.') : ('🧪 The fake meeting place gets raided. ' + nm + ' was a plant. Good thing you checked.') } },
            { l: '🚶 Walk away', r: 0, go: () => '🚶 You leave ' + nm + ' standing in the rain. Maybe it was the safe call.' }],
          miss: () => '🕵️ ' + nm + ' waited, then left.'
        };
      }
    },
    family: {
      when: () => true, make: () => {
        const nm = R(NAMES);
        return {
          icon: '🏃', title: 'Family on the run', col: 0x55ee88, props: ['family'], dist: [200, 500], timer: ri(90, 130),
          intel: 'The ' + nm + ' family refused the Mark. Enforcers are going door to door. Reach them first.',
          choices: [
            { l: '🧭 Guide them out yourself', r: 0, go: () => { stage2({ icon: '🏃', title: 'Get the family to safety', col: 0x55ee88, props: ['house'], dist: [300, 600], timer: ri(120, 170), carry: 1, intel: 'Get the ' + nm + ' family to the safe house. Avoid patrols.', choices: [{ l: '🏠 Knock twice, pause, knock once', r: 0, go: () => (addNet(gain(4)), '🏠 The door opens. The kids are asleep before you leave. You will see their faces again.') }], miss: () => (follow('prisoner', { nm, pl: 'checkpoint' }, 120), '😔 A patrol caught up with the ' + nm + ' family.') }); return '🏃 "Follow me. Walk, don\'t run."' } },
            { l: '📞 Hand them to the network', r: 30, need: () => (S().net || 0) >= 10, needT: 'Needs a network of 10', go: w => w ? (addNet(gain(2)), '📞 A farmer picks them up in a hay truck. They are gone by morning.') : (follow('prisoner', { nm, pl: 'checkpoint' }, 120), '😔 The hay truck was stopped at a checkpoint.') }],
          miss: () => (follow('prisoner', { nm, pl: 'their home' }, 150), '😔 Enforcers reached the ' + nm + ' family first.')
        };
      }
    },
    meeting: {
      when: () => true, make: () => {
        const pl = R(PLACES), n = ri(12, 60);
        return {
          icon: '🕯️', title: 'Secret worship', col: 0xffe9a8, props: ['house', 'crowd', 'crowd'], dist: [250, 600], timer: ri(130, 180),
          intel: n + ' people are gathering in secret in the ' + pl + '. They asked if you will come.',
          choices: [
            { l: '🎙️ Preach to them', r: 35, bold: 1, go: w => w ? (addNet(gain(ri(5, 9))), noto(15), '🎙️ Nobody moves while you speak. Afterward, strangers hug you and ask how to help.') : (addNet(2), chase(2, '🚨 Someone talked. Sirens outside! Scatter!'), 'Someone talked.') },
            { l: '👀 Keep watch outside', r: 10, go: w => w ? (addNet(gain(3)), '👀 A patrol rolls by twice. You whistle, the singing stops, and they drive on.') : (chase(1, '🚨 The patrol spotted you watching. Lead them away.'), 'You drew the patrol away from the meeting.') },
            { l: '🙏 Just worship with them', r: 0, go: () => { try { gcFeedAll(20, 20) } catch (e) {} G().addHeat(-10); addNet(1); return '🙏 Soft singing, bread passed around, a long quiet prayer. You leave lighter.' } }],
          miss: () => '🕯️ The gathering ended without you.'
        };
      }
    },
    tail: {
      when: () => driving() && S().tier >= 1, make: () => ({
        icon: '🚗', title: 'You are being followed', col: 0x999999, props: [], here: 1, timer: 75, tail: 1,
        intel: 'A grey sedan has been behind you for blocks. Lose it before it reports where you sleep.', choices: [],
        miss: () => (G().addHeat(25), noto(10), '📝 The sedan peels off. Somewhere, a report is being typed. Heat +25.')
      })
    },
    wounded: {
      when: () => true, make: () => {
        const nm = R(NAMES);
        return {
          icon: '🩹', title: 'Wounded believer', col: 0xff88aa, props: ['one'], dist: [200, 450], timer: ri(110, 150),
          intel: nm + ' was beaten for refusing the Mark and is hiding behind a dumpster. ' + nm + ' needs food and water.',
          choices: [
            { l: '🥫 Give your food and water', r: 0, go: () => { try { gcFeedAll(-25, -25) } catch (e) {} addNet(gain(2)); return '🥫 ' + nm + ' eats like it is the first meal in days. "Why would you give me yours?"' } },
            { l: '🙏 Pray and bandage the cuts', r: 0, go: () => (addNet(1), '🙏 You tear your sleeve for a bandage and pray. ' + nm + ' squeezes your hand.') }],
          miss: () => '🩹 Someone else found ' + nm + ' first. You hope.'
        };
      }
    },
    prisoner: {
      when: () => false, make: d => ({
        icon: '⛓️', title: 'A prisoner', col: 0xcc7744, props: ['enf', 'van'], dist: [300, 650], timer: null,
        intel: d.nm + ' (taken at the ' + d.pl + ') is held at an Accord detention center. The family asks for help.',
        choices: [
          { l: '✉️ Smuggle in a letter and a Bible page', r: 30, bold: 1, go: w => w ? (addNet(gain(3)), log('⛓️ ' + d.nm + ' is leading cellmates in prayer.'), '✉️ The page goes in folded inside a sock. Weeks later, word comes back: ' + d.nm + ' is leading prayer in the cells.') : (detain('Passing letters to an Accord detainee'), 'The guard found the letter.') },
          { l: '🙏 Hold a prayer vigil outside', r: 25, go: w => w ? (addNet(gain(4)), G().addHeat(15), '🕯️ Forty candles on the sidewalk. The guards watch and do nothing. One of them takes off his cap.') : (chase(1, '🚨 Enforcers break up the vigil.'), 'Enforcers broke up the vigil.') },
          { l: '💌 Send food to the family', r: 0, need: () => missionReward >= 80, needT: 'Costs $80', go: () => { try { missionReward -= 80 } catch (e) {} addNet(1); return '💌 The family cries on the porch. "We thought everyone forgot him."' } }],
        miss: () => 'The family will ask again.'
      })
    },
    water: {
      when: () => false, make: () => ({
        icon: '💧', title: 'Thirsty neighbors', col: 0x44aaff, props: ['crowd'], dist: [150, 400], timer: ri(100, 140),
        intel: 'Marked neighbors are begging for clean water at the ' + R(PLACES) + '. They took the Mark. They are still people.',
        choices: [
          { l: '💧 Share your water', r: 0, go: () => { try { gcFeedAll(0, -30) } catch (e) {} ae('stat', 'judg_helped', 1); const n = Math.random() < .5 ? addNet(1) : 0; return '💧 A woman with the Mark on her hand cries as she drinks. "You don\'t even know me."' + (n ? ' She asks where you get your hope.' : '') } },
          { l: '🚶 Keep moving', r: 0, go: () => '🚶 You keep your head down and walk past.' }],
        miss: () => 'The crowd scattered.'
      })
    },
    rubble: {
      when: () => false, make: () => ({
        icon: '🌍', title: 'Trapped in rubble', col: 0xffaa55, props: ['rubble', 'crowd'], dist: [150, 400], timer: ri(90, 120),
        intel: 'The quake brought down a building near the ' + R(PLACES) + '. People are trapped. Hurry.',
        choices: [
          { l: '🪨 Dig with your hands', r: 0, go: () => { ae('stat', 'judg_helped', 1); addNet(gain(2)); return '🪨 Twenty minutes of bloody fingers, then a hand grabs yours. You pull out a boy and his grandfather.' } },
          { l: '📞 Call the network to help', r: 15, need: () => (S().net || 0) >= 10, needT: 'Needs a network of 10', go: w => { ae('stat', 'judg_helped', 1); return w ? (addNet(gain(4)), '📞 Believers arrive with crowbars and a jack. Everyone comes out alive, and the crowd sees who came.') : (addNet(2), G().addHeat(20), '📞 Everyone gets out, but cameras caught the crowd of unmarked faces. Heat +20.') } }],
        miss: () => 'Rescuers got there after you.'
      })
    },
    clinic: {
      when: () => false, make: () => ({
        icon: '🏥', title: 'Overwhelmed clinic', col: 0xff6688, props: ['house', 'crowd'], dist: [200, 450], timer: ri(110, 150),
        intel: 'Painful sores have broken out on people with the Mark. A clinic by the ' + R(PLACES) + ' is overwhelmed.',
        choices: [
          { l: '🧺 Bring supplies and help', r: 15, go: w => { ae('stat', 'judg_helped', 1); return w ? (addNet(gain(2)), '🧺 You fetch water, hold hands and pray quietly with anyone who asks. Several do.') : (G().addHeat(15), '🧺 You helped all afternoon, but a nurse reported your bare hand. Heat +15.') } },
          { l: '🚶 Stay away', r: 0, go: () => '🚶 You stay away from the clinic.' }],
        miss: () => 'The clinic closed its doors for the night.'
      })
    }
  };
  const JUDG = [
    { t: '🩸 The water has turned blood red. Clean water is rare now.', op: 'water', fx: 'thirst' },
    { t: '🌑 A strange darkness falls over the region. Accord cameras see less.', op: null, fx: 'dark' },
    { t: '🌍 EARTHQUAKE! Buildings shake and dust fills the streets.', op: 'rubble', fx: 'quake' },
    { t: '☀️ The sun is scorching. Food and water go fast.', op: 'water', fx: 'scorch' },
    { t: '🤒 Painful sores break out on everyone who took the Mark.', op: 'clinic', fx: null }];

  // ---------- UI: intel strip (top), choice bar (bottom), danger edge
  const css = document.createElement('style');
  css.textContent = '@keyframes etPulse{0%,100%{box-shadow:inset 0 0 60px rgba(255,30,30,.15)}50%{box-shadow:inset 0 0 120px rgba(255,30,30,.55)}}' +
    '#etIntel{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);z-index:21;width:min(480px,94vw);display:none;background:rgba(14,16,20,.88);border:1px solid rgba(255,255,255,.25);border-left:5px solid #f43;border-radius:12px;color:#fff;font:14px system-ui,sans-serif;padding:9px 11px;touch-action:manipulation;box-sizing:border-box}' +
    '#etIntel b{font-size:15px}#etIntel .r{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}#etIntel button,#etChoice button{min-height:46px;touch-action:manipulation;border-radius:10px;border:1px solid rgba(255,255,255,.35);color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;padding:8px 12px}' +
    '#etIntel button{flex:1 1 110px;background:#2c3440}#etIntel button.go{background:#a8322a}' +
    '#etChoice{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 140px);z-index:22;width:min(480px,94vw);display:none;flex-direction:column;gap:7px}' +
    '#etChoice button{background:rgba(20,24,30,.92);text-align:left;display:flex;justify-content:space-between;align-items:center;gap:8px}#etChoice button[disabled]{opacity:.45}#etChoice .rk{font-size:12px;opacity:.85;white-space:nowrap}' +
    '#etEdge{position:fixed;inset:0;pointer-events:none;z-index:18;display:none;animation:etPulse 1s infinite}';
  document.head.appendChild(css);
  const intel = document.createElement('div'); intel.id = 'etIntel';
  const choice = document.createElement('div'); choice.id = 'etChoice';
  const edge = document.createElement('div'); edge.id = 'etEdge';
  [intel, choice].forEach(el => ['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true })));
  document.body.append(intel, choice, edge);

  let op = null, gap = 60, judg = null;
  const near = r => { try { const p = P.position; for (const v of (typeof vs !== 'undefined' ? vs : [])) { if (v.t === 'plane') continue; if (Math.hypot(v.g.position.x - p.x, v.g.position.z - p.z) < r) return true } } catch (e) {} return driving() || !!(window.gcCrew && gcCrew.has('driver')) };
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function arrow(x, z) {
    try { const d = new THREE.Vector3(); cam.getWorldDirection(d); const a = Math.atan2(x - me().x, z - me().z) - Math.atan2(d.x, d.z); return ['⬆️', '↖️', '⬅️', '↙️', '⬇️', '↘️', '➡️', '↗️'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8] } catch (e) { return '' }
  }
  function offer(type, data) {
    const t = T[type]; const o = t.make(data); o.type = type; o.state = 'offer'; o.offerT = 25;
    op = o; sfx('banner'); drawIntel(1);
  }
  function accept() {
    if (!op) return;
    if (op.here) { op.state = 'go'; op.t = op.timer; if (op.tail) startTail(); drawIntel(1); sy(op.icon + ' ' + op.intel); return }
    const p = window.gcStorySpot && gcStorySpot(me().x, me().z, op.dist[0], op.dist[1]);
    if (!p) { sy('📡 The contact went quiet. Intel will come again.'); op = null; gap = 30; hideAll(); return }
    op.at = p; op.state = 'go'; op.t = op.timer; build(op); drawIntel(1); if (window.gcCrew) gcCrew.moved(op);
    try { if (window.gcGpsTo && window.toLL) { const ll = toLL(p.x, p.z); gcGpsTo(ll[0], ll[1], op.title) } } catch (e) {}
  }
  function ignore() {
    if (!op) return;
    const m = op.type === 'raid' || op.type === 'family' ? op.miss() : '📡 You let that one go.';
    sy(m); log(m); end(0, 1);
  }
  function stage2(o) {
    const keep = op; unbuild(keep);
    op = Object.assign(o, { type: keep.type + '2', state: 'go', t: o.timer, carried: o.carry }); op.at = window.gcStorySpot && gcStorySpot(me().x, me().z, o.dist[0], o.dist[1]);
    if (!op.at) { sy('📡 The drop point went dark. Lay low.'); end(0); return }
    build(op); drawIntel(1);
    try { if (window.gcGpsTo && window.toLL) { const ll = toLL(op.at.x, op.at.z); gcGpsTo(ll[0], ll[1], op.title) } } catch (e) {}
    op.patrolT = ri(18, 30); op.keep = 1; if (window.gcCrew) gcCrew.moved(op);
  }
  function end(won, quiet) {
    if (window.gcCrew) gcCrew.ended(won);
    if (op) { unbuild(op); if (op.sedan) { sc.remove(op.sedan); op.sedan = null } }
    op = null; hideAll(); gap = ri(80, 170) - S().tier * 10;
    try { if (window.gcGpsStop) gcGpsStop() } catch (e) {}
    if (won) { S().ops++; ae('stat', 'ops_done', 1) }
    save(); G().hud();
  }
  function hideAll() { intel.style.display = 'none'; choice.style.display = 'none'; edge.style.display = 'none'; choice.innerHTML = ''; window.gcOpChoice = 0 }
  let lastIntel = '';
  function drawIntel(force) {
    if (!op) return;
    let h;
    if (op.state === 'offer') h = '<b>' + op.icon + ' INTEL: ' + op.title + '</b><div style="margin-top:3px;opacity:.9">' + op.intel + '</div><div class="r"><button class="go" data-k="a">Go</button><button data-k="i">Ignore (' + Math.ceil(op.offerT) + ')</button></div>';
    else {
      const d = op.at ? Math.hypot(op.at.x - me().x, op.at.z - me().z) : 0;
      h = '<b>' + op.icon + ' ' + op.title + '</b>' + (op.t != null ? ' <span style="float:right;font-weight:800;color:' + (op.t < 20 ? '#ff6655' : '#fff') + '">⏱ ' + fmt(Math.max(0, op.t)) + '</span>' : '') +
        '<div style="margin-top:3px;opacity:.9">' + (op.tail ? '🚗 Get 150 m away from the grey sedan. ' + Math.round(op.sd || 0) + ' m now.' : (op.at ? arrow(op.at.x, op.at.z) + ' ' + Math.round(d) + ' m · follow the light pillar' : '')) + '</div>' +
        '<div class="r">' + (window.gcCrew && gcCrew.btn() ? '<button data-k="crew">' + gcCrew.btn() + '</button>' : '') + '<button data-k="x">Abandon</button></div>';
    }
    if (force || h !== lastIntel) { lastIntel = h; intel.innerHTML = h }
    intel.style.borderLeftColor = '#' + (op.col || 0xff4433).toString(16).padStart(6, '0');
    intel.style.display = 'block';
  }
  intel.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return; e.stopPropagation(); sfx('click');
    const k = b.dataset.k;
    if (k === 'a') accept(); else if (k === 'i') ignore(); else if (k === 'crew') { if (window.gcCrew) gcCrew.invite(op) } else if (k === 'x') { const m = op.miss ? op.miss() : ''; if (m) { sy(m); log(m) } ae('stat', 'ops_lost', 1); end(0) }
  });
  function showChoices() {
    op.state = 'choose'; window.gcOpChoice = 1; sfx('ding');
    choice.innerHTML = '<div style="background:rgba(14,16,20,.88);color:#fff;border-radius:10px;padding:8px 11px;font:14px system-ui,sans-serif">' + op.icon + ' <b>' + op.title + '</b>: what do you do?' + (window.gcCrew ? gcCrew.line() : '') + '</div>' +
      op.choices.map((c, i) => { const ok = !c.need || c.need(); const rk = c.r ? risk(c.r) + '% risk' : 'safe'; return '<button data-c="' + i + '"' + (ok ? '' : ' disabled') + '><span>' + c.l + '</span><span class="rk">' + (ok ? rk : c.needT) + '</span></button>' }).join('');
    choice.style.display = 'flex';
  }
  choice.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b || b.disabled || !op || op.state !== 'choose') return; e.stopPropagation();
    const c = op.choices[+b.dataset.c]; op.state = 'rolling';
    choice.innerHTML = '<div style="background:rgba(14,16,20,.92);color:#fff;border-radius:10px;padding:14px;text-align:center;font:600 15px system-ui,sans-serif">' + c.l + ' …</div>';
    sfx(c.r ? 'lowbar' : 'click');
    setTimeout(() => {
      try {
        const win = !c.r || Math.random() * 100 >= risk(c.r);
        const before = op;
        if (c.bold) { ae('stat', 'ops_bold', 1); noto(6) }
        const n0 = S().net || 0; const msg = c.go(win);
        if (window.gcCrew && op === before) gcCrew.result(win, msg, (S().net || 0) - n0);
        if (msg) { sy(msg); log(msg) }
        sfx(win ? 'fanfare' : 'siren');
        if (op === before) end(win);       // stage2 replaced the op: keep going
        else { choice.style.display = 'none'; window.gcOpChoice = 0 }
      } catch (er) { end(0) }
    }, 1300);
  });

  // ---------- the tail (a grey sedan follows you)
  function startTail() {
    const p = me(), d = new THREE.Vector3(); try { cam.getWorldDirection(d) } catch (e) { d.set(0, 0, 1) }
    const m = new THREE.Mesh(geos().sedan, kit().mat); m.position.set(p.x - d.x * 45, gy(p.x, p.z), p.z - d.z * 45); sc.add(m); op.sedan = m; op.sd = 45;
  }
  function tailStep(dt) {
    const m = op.sedan; if (!m) return; const p = me();
    const dx = p.x - m.position.x, dz = p.z - m.position.z, d = Math.hypot(dx, dz); op.sd = d;
    const sp = Math.min(24 + S().tier * 1.5, Math.max(0, d - 30) * 1.2);
    if (d > 1) { m.position.x += dx / d * sp * dt; m.position.z += dz / d * sp * dt; m.position.y = gy(m.position.x, m.position.z); m.rotation.y = Math.atan2(dx, dz) }
    if (d > 150) { noto(-5); const t = '🚗 You lost the grey sedan in traffic. Whoever sent it gets nothing tonight.'; sy(t); log(t); sfx('fanfare'); end(1) }
  }

  // ---------- director
  function nextType() {
    const s = S(), now = Date.now();
    const qi = s.q.findIndex(x => x.at <= now); if (qi >= 0) { const x = s.q.splice(qi, 1)[0]; save(); return [x.type, x.data] }
    if (judg && judg.op && !judg.used && Math.random() < .6) { judg.used = 1; return [judg.op] }
    const pool = Object.keys(T).filter(k => T[k].when()); const w = { raid: 3, courier: 3, family: 2, meeting: 2, wounded: 2, defector: 1.5, tail: 1.2 };
    let sum = 0; pool.forEach(k => sum += w[k] || 1); let r = Math.random() * sum; for (const k of pool) { r -= w[k] || 1; if (r <= 0) return [k] } return [pool[0]];
  }
  let judgT = 600 + Math.random() * 300, fxT = 0, allyT = 0, manhunt = null;
  function startManhunt() {
    manhunt = { t: 120 }; ae('stat', 'manhunts', 1); noto(-15);
    chase(2, '🚨 MANHUNT! Your face is on every Accord screen. Survive two minutes or reach a safe house.');
    edge.style.display = 'block';
  }
  let last = performance.now(), uiT = 0;
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!story() || !S().seen) { if (op) end(0, 1); return }
      if (typeof paused !== 'undefined' && paused) return;
      const s = S();
      // tiers
      const t = tierOf(s.net || 0); if (t > s.tier) { s.tier = t; save(); sfx('fanfare'); sy('📈 Your church is now a ' + TIERS[t][0] + '. The Accord is paying attention, and the operations get bigger.'); ae('max', 'net_tier', t) }
      // allies quietly cool the heat; notoriety fades slowly
      allyT += dt; if (allyT > 60) { allyT = 0; if (s.allies) G().addHeat(-Math.min(6, s.allies * 1.5)); noto(-1); save() }
      // manhunt
      if (manhunt) {
        if (jailed()) { manhunt = null; edge.style.display = 'none'; noto(-20); log('🚔 The manhunt ended in a cell.') }
        else { manhunt.t -= dt; if (manhunt.t <= 0 || !chased()) { manhunt = null; edge.style.display = 'none'; noto(-35); ae('stat', 'manhunts_survived', 1); const m = '🌫️ The manhunt goes cold. The Accord has no idea where you are.'; sy(m); log(m); try { const N = NPC(); N.POL.wanted = 0 } catch (e) {} } }
      } else if (s.noto >= 70 && !op && !jailed()) startManhunt();
      // judgments
      judgT -= dt;
      if (judgT <= 0 && !jailed()) { judgT = 720 + Math.random() * 480; judg = Object.assign({}, R(JUDG), { left: 360 }); sy(judg.t); sfx(judg.fx === 'quake' ? 'crash' : 'thunder'); if (judg.op) gap = Math.min(gap, 20) }
      if (judg) {
        judg.left -= dt; fxT += dt;
        if (fxT > 30) { fxT = 0; try { if (judg.fx === 'thirst') gcFeedAll(0, -3); if (judg.fx === 'scorch') gcFeedAll(-2, -3); if (judg.fx === 'dark') G().addHeat(-2) } catch (e) {} }
        if (judg.left <= 0) { judg = null; sy('🌤️ The world steadies, for now.') }
      }
      if (jailed() || window.HIN) { if (op && op.state !== 'offer') { intel.style.display = 'none'; choice.style.display = 'none' } return }
      // director
      if (!op && !manhunt && window.gcCrew && gcCrew.guest()) return;
      if (!op && !manhunt) { gap -= dt; if (gap <= 0) { const [ty, d] = nextType(); offer(ty, d) } return }
      if (!op) return;
      if (op.state === 'offer') { op.offerT -= dt; if (op.offerT <= 0) ignore(); else if ((uiT += dt) > .25) { uiT = 0; drawIntel() } return }
      if (op.bm) op.bm.opacity = .18 + .14 * (1 + Math.sin(now / 250));
      if (op.state === 'go') {
        if (op.t != null) { op.t -= dt; edge.style.display = op.t < 20 || manhunt ? 'block' : 'none'; if (op.t <= 0) { const m = op.miss(); sy(m); log(m); ae('stat', 'ops_lost', 1); sfx('lowbar'); end(0); return } }
        if (op.tail) tailStep(dt);
        else if (op.at && Math.hypot(op.at.x - me().x, op.at.z - me().z) < 9) { edge.style.display = 'none'; showChoices() }
        if (op && op.carried) { op.patrolT -= dt; if (op.patrolT <= 0) { op.patrolT = ri(22, 38); patrolPick() } }
      }
      if (op && (uiT += dt) > .25) { uiT = 0; drawIntel() }
    } catch (e) {}
  }
  // patrol as a short separate choice set that returns to the run
  function patrolPick() {
    if (window.gcCrew && gcCrew.has('lookout')) return;
    if (Math.random() * 100 >= risk(14)) return;
    const run = op; run.state = 'patrol'; window.gcOpChoice = 1; sfx('siren');
    choice.innerHTML = '<div style="background:rgba(60,14,14,.92);color:#fff;border-radius:10px;padding:8px 11px;font:14px system-ui,sans-serif">🚔 <b>A patrol car slows beside you.</b></div>' +
      '<button data-p="0"><span>😐 Stay calm and keep going</span><span class="rk">' + risk(30) + '% risk</span></button><button data-p="1"><span>↪️ Take a side street</span><span class="rk">loses 15 s</span></button>';
    choice.style.display = 'flex';
    const h = e => {
      const b = e.target.closest('[data-p]'); if (!b) return; e.stopPropagation(); choice.removeEventListener('click', h, true);
      if (b.dataset.p === '0') { if (Math.random() * 100 < risk(30)) chase(1, '🚨 The patrol lights up behind you! Lose them and keep going.'); else sy('😮‍💨 The patrol car slows beside you, then speeds off.') }
      else { run.t = Math.max(15, (run.t || 60) - 15); G().addHeat(5); sy('↪️ You cut down an alley. It cost you time.') }
      choice.style.display = 'none'; choice.innerHTML = ''; window.gcOpChoice = 0; if (op === run) run.state = 'go';
    };
    choice.addEventListener('click', h, true);
  }
  requestAnimationFrame(loop);

  // ---------- for the Story Path panel and goal line
  window.gcOps = {
    line: () => op && op.state !== 'offer' ? op.icon + ' ' + op.title : '📈 ' + TIERS[S().tier][0] + (S().noto >= 40 ? ' · 👁️ Notoriety ' + Math.round(S().noto) : '') + ' · watch for intel',
    panelHtml: () => {
      const s = S();
      return '<div style="font-weight:800;margin-top:12px;color:#e6c35c">Your story so far</div><div style="font-size:13px;opacity:.85;margin:2px 0 6px">' + TIERS[s.tier][0] + ' · ' + (s.net || 0) + ' believers · ' + s.ops + ' operations · ' + s.allies + ' allies inside · notoriety ' + Math.round(s.noto) + '/100' + '</div>' +
        (s.log.length ? '<ul style="margin:0;padding-left:16px;font-size:13px">' + s.log.slice(0, 6).map(x => '<li style="margin-bottom:3px">' + x + '</li>').join('') + '</ul>' : '<div style="font-size:13px;opacity:.7">Intel will start coming in soon.</div>');
    },
    active: () => !!op, tier: () => S().tier, cur: () => op, addNet, gain
  };
})();
