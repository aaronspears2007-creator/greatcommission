// ================= v264 LIGHT THE SIGNAL: Story goal 1, one relay played solo, done in the world (build step 2 of the Story redesign) =================
// Vision: docs/GAME_VISION.md ("The new shape of Story mode"). Part of every story. No quest board and no popups for the goal itself:
// a folded note under a stone starts it, a blue lantern marks the next stop, and the Notes phone app keeps what you have pieced together.
// THE RELAY (about 5 to 8 minutes): note -> parts (a real nearby place) -> power (a real nearby place, 4 kinds) -> the Voice (a named person with a story,
// a hesitation and a family) -> the site (a mast beside a real church, roof, garage, silo yard or a generated water tower) -> raise the aerial, connect power,
// set the mic -> wait for a COVER WINDOW (lamp on the mast: red = closed, green = open) -> go on air while a locator van drives in. A decoy box you place
// beforehand sends the van to the wrong signal first. Full signal = relay lit (a gold column stays), Flicker = partly aired, Static = failed with fallout.
// EVERY EFFECT IS A REAL NUMBER spelled out in the clue: see POWERS (fuel $10 loud / solar slow / tapped line risky / battery $45 only 35 s of air),
// the honest talk (6 s less on air), cover (van starts 480 m away instead of 260 m and slower), decoy (the van loses 12 s plus the detour).
// Places come from the loaded map (chunk polys by kind: hosp, church, school, shop, power, fuel, hard, auto, park, barn, house ...). If the map has none nearby,
// a generated stand-in is used (truck, crate, hut, water tower), so the relay can always be played.
// Saved in gc_story_<id>.rly = {plan, done:[{id,ll,lit,name,voice}], burned:[names], promises:[...], fall, lastEnd}. Coordinates are saved as lat/lon.
// Stats: relays_lit, relay_cover, vans_misled, relay_flicker, voices_aired, relay_decoys. Tuning: CFG, POWERS, PARTS, SITES, VOICES, COVERS.
// Needs 115 (gcStory), 117 (gcStorySpot) and 121 (gcPerson, optional).
(() => {
  const G = () => window.gcStory, kit = () => window.gcNpcKit;
  if (!G() || typeof THREE === 'undefined' || !kit() || !window.gcBody) return;
  const $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} }, sfx = n => { try { gcSfx(n) } catch (e) {} };
  const gy = (x, z) => { try { return gH(x, z) } catch (e) { return 0 } };
  const CFG = {
    goal: 2,              // relays to light in one story (solo)
    air: 50,              // seconds on air for a full signal (battery: 35, honest Voice: -6)
    vanSpeed: 10, vanFar: 480, vanNear: 260, vanNearMul: 1.3, genMul: 1.15, genNear: 60,   // locator van: m/s, spawn distance covered / exposed, loudness penalties
    decoyHold: 12,        // seconds the van spends on the decoy
    cover: [25, 45, 80],  // closed wait min, max, open length (seconds)
    charge: 35,           // solar: seconds of sun needed at the site
    tapBlip: 0.35, tapHeat: 10, genHeat: 0.12 /* per second while the generator runs */, expHeat: 10,
    reachMast: 14, reachVoice: 18, hear: 45, vanCatch: 26,
    rewardFull: 75, rewardFlick: 25, netFull: 3, netFlick: 1, fallHeat: 20, fallVan: 40,
    cool: 45000, warm: 25  // ms between a finished plan and the next note, seconds of Story play before the first
  };
  const RS = () => { const s = G().get(); if (!s.rly) s.rly = { plan: null, done: [], burned: [], promises: [], fall: 0, lastEnd: 0 }; return s.rly };
  const story = () => G().story(), jailed = () => window.gcJailed && gcJailed(), onFoot = () => typeof drv === 'undefined' || !drv;
  const px = ll => ({ x: lx(ll[1]), z: lz(ll[0]) }), ll = (x, z) => toLL(x, z), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const pp = () => ({ x: P.position.x, z: P.position.z }), rnd = a => a[Math.floor(Math.random() * a.length)];
  const cash = () => { try { return Math.floor(missionReward) } catch (e) { return 0 } };
  function pay(n) { try { missionReward += n; const f = $('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); window.cpDirty && window.cpDirty() } catch (e) {} }
  const compass = (a, b) => { const d = Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI, n = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']; return n[Math.round(((d + 360) % 360) / 45) % 8] };
  const far = m => m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1) + ' km';

  // ---------- tables (what the clues say is exactly what the code does)
  const PARTS = [
    { id: 'hosp', kinds: ['hosp', 'clin'], label: 'the radio room at {n}' },
    { id: 'church', kinds: ['church'], label: 'the sound booth at {n}' },
    { id: 'school', kinds: ['school', 'univ'], label: 'the AV closet at {n}' },
    { id: 'shop', kinds: ['shop', 'mall', 'strip'], label: 'the back room of {n}' },
    { id: 'yard', kinds: ['power', 'ware', 'fact'], label: 'the utility yard at {n}' },
    { id: 'attic', kinds: ['house', 'apt'], label: "a radio hobbyist's attic: the house with the tall aerial", plain: 1 },
    { id: 'truck', gen: 1, label: 'a depot delivery truck parked by the road' }
  ];
  const SITES = [
    { id: 'bell', kinds: ['church'], label: 'the bell tower at {n}' },
    { id: 'roof', kinds: ['sky', 'office', 'hosp', 'apt', 'mall'], label: 'the roof of {n}' },
    { id: 'garage', kinds: ['park'], label: 'the garage roof at {n}' },
    { id: 'silo', kinds: ['barn', 'fact', 'ware'], label: 'the silo yard at {n}' },
    { id: 'tower', gen: 1, label: 'an old water tower off the road' }
  ];
  const POWERS = [
    { id: 'gen', cost: 10, kinds: ['fuel'], label: 'fuel for a generator at {n}', verb: '⛽ Fill the fuel can', fx: 'A generator is loud: the van closes in 15% faster, heat creeps up while it runs, and the fuel costs $10.' },
    { id: 'solar', cost: 0, kinds: ['hard', 'shop'], label: 'solar panels at {n}', verb: '☀️ Take the panels', fx: 'Solar panels are silent but slow: they need 35 seconds of sun at the site before the mic works. Free, a believer left them.' },
    { id: 'tap', cost: 0, kinds: ['power', 'ware', 'fact'], label: 'a splice kit at {n}', verb: '🔌 Take the splice kit', fx: 'Tapping the street line is free, but one time in three a breaker trips and heat jumps by 10.' },
    { id: 'batt', cost: 45, kinds: ['auto', 'dealer'], label: 'a car battery at {n}', verb: '🔋 Buy the car battery ($45)', fx: 'A car battery is quiet and quick, but it only holds 35 seconds of air. It costs $45.' },
    { id: 'crate', gen: 1, label: 'a supply crate hidden by the road', verb: '📦 Take the supplies' }
  ];
  const VOICES = [
    { role: 'night-shift nurse', kinds: ['hosp', 'clin'], story: 'She hums hymns in the break room when she thinks nobody is listening.', hes: 'My mother lives with me. The registry knows every nurse by name.', fam: 'her mother', f: 1 },
    { role: 'schoolteacher', kinds: ['school'], story: 'She used to read the morning announcements at a school that is closed now.', hes: 'My two kids are asleep down the hall. If this goes wrong, who tells them?', fam: 'her two kids', f: 1 },
    { role: 'former radio announcer', kinds: ['house', 'apt', 'office'], story: 'Fifteen years on the evening show. Half the city still knows that voice.', hes: 'My old station runs on Accord money. Someone there would know me by the first word.', fam: 'his wife', f: 0 },
    { role: 'choir director', kinds: ['church'], story: 'He led sixty singers. Now he hums so quietly the walls do not hear.', hes: 'They arrested two of my singers. I keep hearing their parts missing.', fam: 'his sister', f: 0 },
    { role: 'bus driver', kinds: ['house', 'apt'], story: 'Twenty years of calling out stops in a warm, steady voice.', hes: 'I drive a route the regime inspects. They would trace me by Friday.', fam: 'a daughter', f: 0 }
  ];
  const COVERS = [
    { id: 'rally', name: 'an Accord rally', desc: 'the Accord rally starts in the square: the streets empty and every patrol is called there' },
    { id: 'blackout', name: 'a scheduled blackout', desc: 'the scheduled blackout starts: the city goes dark and the locator vans lose their grid feed' },
    { id: 'festival', name: 'a street festival', desc: 'the festival crowds spill onto the streets: engines and radios hide your signal' },
    { id: 'storm', name: 'a storm', desc: 'the storm front hits: thunder and static cover your carrier wave' },
    { id: 'curfew', name: 'a curfew change', desc: 'the curfew shifts by an hour: the patrols are changing shifts and the roads are empty' }
  ];
  const FIRST = ['Ruth', 'Elena', 'Naomi', 'Grace', 'Hana', 'Anna', 'Priya', 'Marcus', 'Daniel', 'Isaac', 'Tomas', 'Samuel', 'Joel', 'Victor'], LAST = ['Okafor', 'Reyes', 'Haddad', 'Novak', 'Mills', 'Tanaka', 'Duarte', 'Wren', 'Brandt', 'Quinn', 'Foster', 'Kim'];
  const LINES = ['🎙️ "To anyone listening tonight: you are not alone."', '🎙️ "There are more of us than they told you. Keep this dial where it is."', '🎙️ "If you are afraid, so are we. We are here anyway."', '🎙️ "Do not take his word for what this world is worth. Listen."', '🎙️ "Light a candle in your window. Someone across the street is looking."'];
  const END = ['📻 Across the city a woman turns a dial a little louder. Her hands are shaking, and she is smiling.', '📻 In a basement three strangers stop talking and look at the speaker. One of them starts to cry.', '📻 A night guard turns his radio down, then up again.'];

  // ---------- places from the loaded map
  function outside(p, fx, fz) {
    const cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, o = 3;
    const c = [[cx, p.z0 - o], [cx, p.z1 + o], [p.x0 - o, cz], [p.x1 + o, cz]].sort((a, b) => Math.hypot(a[0] - fx, a[1] - fz) - Math.hypot(b[0] - fx, b[1] - fz));
    for (const q of c) { let bad = false; try { bad = blocked(q[0], q[1], 1) || inWater(q[0], q[1]) } catch (e) {} if (!bad) return { x: q[0], z: q[1] } }
    return null;
  }
  function scan(kinds, rMin, rMax) {
    const out = [], me = pp();
    if (typeof chunks === 'undefined') return out;
    const bz = k => { try { return BZ[k][0] } catch (e) { return 'Building' } };
    chunks.forEach(ch => {
      if (kinds.includes('church')) for (const c of ch.churches || []) {
        let x = c.x, z = c.z; if (c.doorX !== undefined) { x = c.doorX + c.outX * 2.2; z = c.doorZ + c.outZ * 2.2 }
        const d = Math.hypot(x - me.x, z - me.z); if (d < rMin || d > rMax) continue;
        out.push({ x, z, d, name: c.name || 'the local church', kind: 'church' });
      }
      for (const p of ch.polys || []) {
        if (p.x0 === undefined || !kinds.includes(p.bk) || p.x1 - p.x0 > 220 || p.z1 - p.z0 > 220) continue;
        const cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, d = Math.hypot(cx - me.x, cz - me.z); if (d < rMin || d > rMax) continue;
        const q = outside(p, me.x, me.z); if (!q) continue;
        out.push({ x: q.x, z: q.z, d, name: p.nm || 'the ' + bz(p.bk).toLowerCase(), kind: p.bk });
      }
    });
    return out.sort((a, b) => a.d - b.d);
  }
  function spot(near, dMin, dMax) {
    let p = null; try { p = window.gcStorySpot && gcStorySpot(near.x, near.z, dMin, dMax) } catch (e) {}
    if (p) return { x: p.x, z: p.z };
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, d = dMin + Math.random() * (dMax - dMin), x = near.x + Math.sin(a) * d, z = near.z + Math.cos(a) * d; let bad = false; try { bad = blocked(x, z, 2) || inWater(x, z) } catch (e) {} if (!bad) return { x, z } }
    return { x: near.x + dMin, z: near.z };
  }
  // choose one def with a real place, else the generated one. avoid = points the choice must stay away from.
  function choose(defs, rMin, rMax, avoid, minGap) {
    const ok = f => !(avoid || []).some(a => a && dist(f, a) < (minGap || 120)), opts = [];
    defs.forEach(d => { if (d.gen) return; const f = scan(d.kinds, rMin, rMax).filter(ok).slice(0, 3); if (f.length) opts.push({ d, f: rnd(f) }) });
    if (opts.length) { const o = rnd(opts), name = o.f.name; return { def: o.d, at: o.f, label: o.d.label.replace('{n}', name), name, gen: 0 } }
    const d = defs.find(x => x.gen) || defs[0], sp = spot(pp(), Math.max(rMin, 80), Math.min(rMax, 600));
    return { def: d, at: sp, label: d.label, name: '', gen: 1 };
  }

  // ---------- making a relay
  function makePlan(n) {
    const R = RS(), me = pp(), np = spot(me, 55, 130), ex = [np];
    const parts = choose(PARTS, 140, 1000, ex, 100); ex.push(parts.at);
    const site = choose(SITES, 250, 1300, ex, 220); ex.push(site.at);
    const aff = POWERS.filter(p => p.gen || !p.cost || p.cost <= cash());
    const power = choose(aff, 100, 900, ex, 80); ex.push(power.at);
    // the Voice: the same person returns at the next relay, unless they were burned
    let voice = null; const prev = R.done.length ? R.done[R.done.length - 1] : null;
    if (prev && prev.voiceRec && R.burned.indexOf(prev.voiceRec.name) < 0) { voice = Object.assign({}, prev.voiceRec, { state: 'unmet', back: 1 }) }
    else {
      const v = choose(VOICES.map(x => Object.assign({ gen: 0, label: '{n}' }, x)).concat([{ gen: 1, label: 'a small house with a lit window', role: 'bus driver', story: VOICES[4].story, hes: VOICES[4].hes, fam: 'a daughter', f: 0 }]), 120, 900, ex, 80);
      const base = v.def.kinds ? v.def : rnd(VOICES.filter(x => x.kinds.indexOf('house') >= 0)), gender = base.f ? 1 : 0;
      voice = { name: rnd(FIRST) + ' ' + rnd(LAST), role: base.role, story: base.story, hes: base.hes, fam: base.fam, f: gender, ll: ll(v.at.x, v.at.z), gen: v.gen, home: v.gen ? 'a small house with a lit window' : v.name, state: 'unmet', steady: 0, back: 0 };
    }
    const cover = rnd(COVERS), fall = R.fall || 0; R.fall = 0;
    return { id: 'r' + Date.now().toString(36), n, stage: 'note', read: 0, arm: 0, charge: 0, decoy: null, fall, vanDir: Math.random() * 6.283, cover: { id: cover.id, name: cover.name, desc: cover.desc }, clue: { p: 0, w: 0, v: 0 },
      note: { ll: ll(np.x, np.z) }, parts: { id: parts.def.id, name: parts.name, label: parts.label, ll: ll(parts.at.x, parts.at.z), gen: parts.gen },
      power: { id: power.def.id, name: power.name, label: power.label, ll: ll(power.at.x, power.at.z), gen: power.gen, cost: power.def.cost || 0 },
      site: { id: site.def.id, name: site.name, label: site.label, ll: ll(site.at.x, site.at.z), gen: site.gen }, voice };
  }
  const PD = id => POWERS.find(p => p.id === id) || POWERS[0];

  // ---------- models
  const C = { st: [.6, .62, .66], dk: [.14, .15, .17], wh: [.92, .92, .9], gd: [.85, .7, .25], bl: [.2, .38, .8], rd: [.8, .2, .15], wd: [.45, .3, .16], gr: [.55, .56, .58], or: [.9, .5, .15] };
  let GEO = null;
  const geos = () => GEO || (GEO = (() => {
    const mk = kit().mk, B = window.gcBody;
    return {
      mast: mk([[0, 0, 0, 3, .4, 3, C.gr], [0, 0, 0, .5, 26, .5, C.st], [0, 6, 0, 3.2, .15, .15, C.st], [0, 6, 0, .15, .15, 3.2, C.st], [0, 12, 0, 2.4, .15, .15, C.st], [0, 12, 0, .15, .15, 2.4, C.st], [0, 18, 0, 1.6, .15, .15, C.st], [0, 18, 0, .15, .15, 1.6, C.st], [0, 26, 0, .12, 5, .12, C.dk]]),
      van: mk([[0, .45, 0, 2.1, 1.8, 4.8, [.8, .82, .85]], [0, .95, 0, 2.14, .3, 4.8, [.2, .22, .26]], [0, 1.35, 2.41, 1.8, .65, .06, [.12, .17, .25]], [0, 2.25, -.5, .4, .3, .4, C.dk], [-.9, 0, 1.5, .3, .8, .8, C.dk], [.9, 0, 1.5, .3, .8, .8, C.dk], [-.9, 0, -1.5, .3, .8, .8, C.dk], [.9, 0, -1.5, .3, .8, .8, C.dk], [0, 2.25, 1.4, 1.2, .15, .3, C.bl]]),
      dish: mk([[0, 0, 0, 1.4, .08, 1.1, C.wh], [0, .08, -.5, .1, .5, .1, C.wh]]),
      truck: mk([[0, .5, 0, 2.3, 2.6, 6, [.55, .38, .2]], [0, .5, 3.6, 2.3, 1.6, 1.4, [.5, .5, .52]], [0, 0, 0, 2.4, .5, 7, C.dk]]),
      crate: mk([[0, 0, 0, 1.4, .9, 1, C.wd], [0, .9, 0, 1.6, .12, 1.2, [.2, .38, .2]], [.6, .3, .45, .3, .6, .2, [.2, .38, .2]]]),
      hut: mk([[0, 0, 0, 5, 3, 4, [.75, .7, .6]], [0, 3, 0, 5.6, .3, 4.6, [.4, .2, .18]], [0, 0, 2.02, 1, 2, .1, C.dk], [-1.6, 1.2, 2.02, .9, .8, .1, [.95, .8, .4]], [1.6, 1.2, 2.02, .9, .8, .1, [.95, .8, .4]]]),
      wtower: mk([[-1.6, 0, -1.6, .4, 12, .4, C.st], [1.6, 0, -1.6, .4, 12, .4, C.st], [-1.6, 0, 1.6, .4, 12, .4, C.st], [1.6, 0, 1.6, .4, 12, .4, C.st], [0, 12, 0, 5, 4, 5, [.7, .72, .74]], [0, 16, 0, 5.4, .5, 5.4, C.dk]]),
      genP: mk([[0, 0, 0, 1.2, .9, .8, C.or], [0, .9, 0, .5, .3, .5, C.dk]]), solarP: mk([[-1.2, .3, 0, 1.8, .1, 1.2, C.bl], [1.2, .3, 0, 1.8, .1, 1.2, C.bl], [-1.2, 0, 0, .1, .35, .1, C.st], [1.2, 0, 0, .1, .35, .1, C.st]]),
      battP: mk([[0, 0, 0, .8, .5, .5, C.dk], [-.25, .5, 0, .12, .1, .12, C.rd]]), tapP: mk([[0, 0, 0, .9, .5, .7, C.dk], [0, .5, 0, .3, .3, .3, C.gd]]),
      decoy: mk([[0, 0, 0, .5, .3, .35, C.dk], [0, .3, 0, .06, .5, .06, C.dk]]), paper: mk([[0, 0, 0, .5, .05, .38, C.wh], [.3, 0, .1, .3, .35, .3, C.gr]]),
      pole: mk([[0, 0, 0, .1, 1.5, .1, C.dk]])
    };
  })());
  const mesh = (g, grp, x, z, h) => { const m = new THREE.Mesh(g, kit().mat); m.position.set(x, gy(x, z), z); m.rotation.y = h || 0; grp.add(m); return m };
  const person = (look, sc) => window.gcBody.staticGeo(look, sc || .72);
  const SK = [[.82, .64, .5], [.7, .52, .4], [.9, .74, .6], [.55, .4, .3]], HR = [[.12, .1, .08], [.3, .2, .12], [.5, .35, .2], [.08, .08, .1]];
  const hsh = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h };
  const glowMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o == null ? 1 : o, fog: false, depthWrite: false });

  // ---------- world objects (rebuilt from the saved plan)
  const W = new THREE.Group(); let wplan = null, O = {};
  sc.add(W);
  function lantern() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geos().pole, kit().mat));
    const b = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), glowMat(0x5aa8ff)); b.position.y = 1.7; g.add(b);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 16, 10, 1, true), glowMat(0x4a9bff, .16)); col.position.y = 8; g.add(col);
    g.userData.bulb = b; g.userData.col = col; return g;
  }
  function clearWorld() { while (W.children.length) W.remove(W.children[0]); O = {}; wplan = null }
  function build(pl) {
    clearWorld(); wplan = pl.id; const nt = px(pl.note.ll), pt = px(pl.parts.ll), po = px(pl.power.ll), st = px(pl.site.ll), vo = px(pl.voice.ll);
    O.note = new THREE.Group(); mesh(geos().paper, O.note, nt.x, nt.z, 0); W.add(O.note);
    O.lan = lantern(); W.add(O.lan);
    if (pl.parts.gen) mesh(geos().truck, W, pt.x, pt.z, Math.random() * 6);
    if (pl.power.gen) mesh(geos().crate, W, po.x, po.z, Math.random() * 6);
    if (pl.site.gen) mesh(geos().wtower, W, st.x + 7, st.z, 0);
    if (pl.voice.gen) mesh(geos().hut, W, vo.x, vo.z, 0);
    // the mast, with a lamp: red = cover closed, green = open, gold = on air or lit
    O.mast = new THREE.Group(); const mm = mesh(geos().mast, O.mast, st.x, st.z, 0); O.mastM = mm;
    O.lamp = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), glowMat(0xff3b30)); O.lamp.position.set(st.x, gy(st.x, st.z) + 31.5, st.z); O.mast.add(O.lamp); W.add(O.mast);
    O.prop = new THREE.Group(); W.add(O.prop);
    O.air = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 140, 12, 1, true), glowMat(0xffd060, .22)); O.air.position.set(st.x, gy(st.x, st.z) + 70, st.z); O.air.visible = false; W.add(O.air);
    // the Voice and the family
    const sk = SK[hsh(pl.voice.name) % 4], hr = HR[hsh(pl.voice.name + 'h') % 4];
    O.voice = new THREE.Mesh(person({ skin: sk, shirt: pl.voice.f ? [.6, .3, .35] : [.3, .4, .55], pants: [.2, .2, .26], hair: hr }), kit().mat); O.voice.position.set(vo.x + 1.6, gy(vo.x, vo.z), vo.z + 3.4); W.add(O.voice);
    O.kid = new THREE.Mesh(person({ skin: SK[(hsh(pl.voice.name) + 1) % 4], shirt: [.8, .75, .3], pants: [.25, .25, .3], hair: HR[(hsh(pl.voice.name) + 2) % 4] }, .5), kit().mat); O.kid.position.set(vo.x - 1.2, gy(vo.x, vo.z), vo.z + 3.2); W.add(O.kid);
    O.vx = O.voice.position.x; O.vz = O.voice.position.z;
    O.pass = new THREE.Mesh(person({ skin: SK[1], shirt: [.4, .45, .6], pants: [.25, .25, .3], hair: HR[0] }), kit().mat); O.pass.visible = false; W.add(O.pass);
    O.decoy = new THREE.Mesh(geos().decoy, kit().mat); O.decoy.visible = false; W.add(O.decoy);
    O.dl = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 6), glowMat(0xff2020)); O.dl.visible = false; W.add(O.dl);
  }
  function setProp(pl) {
    if (!O.prop) return; while (O.prop.children.length) O.prop.remove(O.prop.children[0]);
    if (pl.arm < 2) return; const st = px(pl.site.ll), k = pl.power.id, g = k === 'gen' ? geos().genP : k === 'solar' ? geos().solarP : k === 'batt' ? geos().battP : geos().tapP;
    mesh(g, O.prop, st.x + 3.2, st.z + 1, 0);
  }

  // ---------- lit relays stay (gold column), rebuilt from saved ll when near
  const lit = {};
  function syncLit() {
    const R = RS(), me = pp();
    R.done.concat(R.kept || []).forEach(r => {
      const p = px(r.ll), d = dist(p, me), has = lit[r.id];
      if (d < 2500 && !has) {
        const g = new THREE.Group(); mesh(geos().mast, g, p.x, p.z, 0);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 160, 12, 1, true), glowMat(0xffd060, r.lit === 'full' ? .24 : .1)); col.position.set(p.x, gy(p.x, p.z) + 80, p.z); g.add(col);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), glowMat(0xffd060, r.lit === 'full' ? 1 : .55)); lamp.position.set(p.x, gy(p.x, p.z) + 31.5, p.z); g.add(lamp);
        sc.add(g); lit[r.id] = g;
      } else if (d > 3200 && has) { sc.remove(has); delete lit[r.id] }
    });
  }
  function clearLit() { Object.keys(lit).forEach(k => { sc.remove(lit[k]); delete lit[k] }) }

  // ---------- the action button (tap for a quick action, press and hold for the careful ones)
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'relayBtn';
  btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 190px);z-index:20;display:none;padding:8px 16px;min-height:44px;max-width:80vw;touch-action:none;border-radius:22px;border:2px solid #fff;background:#2b3f5c;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;user-select:none;-webkit-user-select:none';
  const stat = document.createElement('div'); stat.id = 'relayStat';
  stat.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 8px);z-index:20;display:none;padding:4px 12px;border-radius:14px;background:rgba(20,16,4,.78);border:1px solid #ffd060;color:#ffe8a0;font:700 12px system-ui,sans-serif;pointer-events:none;white-space:nowrap';
  ['pointerdown', 'touchstart', 'mousedown'].forEach(t => btn.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  document.body.appendChild(btn); document.body.appendChild(stat);
  let act = null, holding = false, prog = 0, hAct = null;
  btn.addEventListener('pointerdown', e => { if (act && act.secs > 0) { holding = true; try { btn.setPointerCapture(e.pointerId) } catch (x) {} } });
  const rel = () => { holding = false };
  ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach(t => btn.addEventListener(t, rel));
  btn.addEventListener('click', e => { e.stopPropagation(); btn.blur(); if (act && !(act.secs > 0)) { sfx('click'); act.fn() } });
  document.addEventListener('keydown', e => { if (e.code === 'KeyE' && act && act.secs > 0 && !e.repeat) holding = true }), document.addEventListener('keyup', e => { if (e.code === 'KeyE') holding = false });

  // ---------- reading the note, the clues, the Voice
  const first = n => String(n).split(' ')[0];
  function paper(html, btns) { G().modal('<div style="background:#efe6c8;color:#2a2110;border-radius:8px;padding:16px 18px;font-family:Georgia,serif;line-height:1.5;box-shadow:0 2px 14px #000a">' + html + '</div>', btns) }
  function readNote(pl) {
    pl.read = 1; pl.stage = 'parts'; G().save(); sfx('click');
    paper('<p style="margin:0 0 8px"><i>If you are reading this, you are already part of it.</i></p>' +
      '<p style="margin:0 0 8px">We are lighting a <b>signal</b>: one voice on one frequency, for the people who think they are the last ones.</p>' +
      '<p style="margin:0 0 8px"><b>Parts:</b> ' + pl.parts.label + '.<br><b>The site:</b> ' + pl.site.label + '. You will see the mast.<br><b>When:</b> go on air only when ' + pl.cover.desc + '. The lamp on the mast turns green.</p>' +
      '<p style="margin:0 0 8px">There is a <b>decoy box</b> in the envelope. A locator van comes the moment we are on air. Put the decoy far from the mast so it hunts the wrong signal first.</p>' +
      '<p style="margin:0;text-align:right"><i>A friend</i></p>', [['Take it', () => { G().close(); sy('📄 You fold the note into your jacket. Your Notes keep it.') }, true]]);
    ae('stat', 'relay_notes', 1);
  }
  function gotParts(pl) {
    pl.stage = pl.resume || 'power'; pl.resume = ''; pl.clue.p = 1;   // v269: parts fetched again after a capture go back to where you were G().save(); sfx('cash'); ae('stat', 'relay_parts', 1);
    sy('🔧 A coil of cable, a tuner, a microphone. You wrap them in a coat. A slip under the board: power, then the Voice.');
    setTimeout(() => paper('<p style="margin:0 0 8px"><b>Power:</b> ' + pl.power.label + '.</p><p style="margin:0">' + PD(pl.power.id).fx + '</p>', [['Got it', () => G().close(), true]]), 900);
  }
  function gotPower(pl) {
    const d = PD(pl.power.id); if (d.cost) { if (cash() < d.cost) { sy('💵 You are $' + (d.cost - cash()) + ' short. Come back with cash.'); return false } pay(-d.cost); ae('stat', 'relay_spent', d.cost) }
    pl.stage = 'voice'; pl.clue.w = 1; G().save(); sfx('cash');
    const v = pl.voice, they = v.f ? 'She' : 'He';
    sy('⚡ You have the power. One more thing: the Voice.');
    setTimeout(() => paper('<p style="margin:0 0 6px"><b>The Voice:</b> ' + v.name + ', ' + (v.back ? 'who spoke on the last relay.' : 'a ' + v.role + '.') + '</p><p style="margin:0 0 6px">' + (v.back ? 'You will find ' + (v.f ? 'her' : 'him') + ' at home again, at ' + v.home + '.' : v.story + ' Find ' + (v.f ? 'her' : 'him') + ' at ' + v.home + '. ' + they + ' has not said yes.') + '</p>', [['Got it', () => G().close(), true]]), 900);
    return true;
  }
  function talkVoice(pl) {
    const v = pl.voice, he = v.f ? 'she' : 'he', his = v.f ? 'her' : 'his', R = RS();
    const agree = (steady, promise) => {
      v.state = 'with'; v.steady = steady ? 1 : 0; pl.stage = 'site';
      if (promise) { R.promises.push(v.name + ': look after ' + v.fam); ae('stat', 'relay_promises', 1) }
      G().save(); G().close(); sfx('ding'); ae('stat', 'voices_aired', 0);
      sy('🎙️ ' + first(v.name) + ' says goodbye at the door. Keep ' + (v.f ? 'her' : 'him') + ' close, and take ' + (v.f ? 'her' : 'him') + ' to the mast.');
    };
    if (v.back) {
      G().modal('<h2 style="margin:0 0 6px">🎙️ ' + v.name + '</h2><p>"I heard it go out. I heard people answer. I am in again."</p><p style="opacity:.8;font-size:13px">Steady voice: 6 seconds less on air.</p>', [['Ride with me', () => agree(1, 0), true], ['Not yet', G().close]]); return;
    }
    G().modal('<h2 style="margin:0 0 4px">🎙️ ' + v.name + '</h2><div style="opacity:.8;margin-bottom:8px">' + v.role[0].toUpperCase() + v.role.slice(1) + '</div><p style="margin:6px 0">' + v.story + '</p>' +
      '<p style="margin:10px 0"><i>"' + v.hes + '"</i></p><p style="opacity:.75;font-size:13px">At the door: ' + v.fam + ' watches from the hall.</p>',
      [['Be honest about the risk', () => { G().close(); sy('💬 You tell ' + (v.f ? 'her' : 'him') + ' everything, including that ' + he + ' can say no. ' + (v.f ? 'She' : 'He') + ' breathes out, and says yes.'); setTimeout(() => agree(1, 0), 700) }],
        ['Promise a safe place for ' + v.fam, () => { G().close(); sy('🤝 You promise. It is written in your Notes. ' + (v.f ? 'She' : 'He') + ' says yes now.'); setTimeout(() => agree(0, 1), 700) }, true], ['Not now', G().close]]);
  }

  // ---------- the site: aerial, power, microphone, cover window, going on air
  let L = null, cv = null, passer = null;   // live broadcast, cover state, a passer-by
  function say2(t) { sy(t) }
  function startCover(pl) { cv = { phase: 'closed', t: CFG.cover[0] + Math.random() * (CFG.cover[1] - CFG.cover[0]) } }
  function vanOn(pl) { return L && L.van }
  function spawnVan(pl, exposed) {
    const m = px(pl.site.ll), gen = pl.power.id === 'gen', dMax = exposed ? CFG.vanNear : CFG.vanFar - (gen ? CFG.genNear : 0) - (pl.fall || 0);
    const a = pl.vanDir; let x = m.x + Math.sin(a) * dMax, z = m.z + Math.cos(a) * dMax;
    try { const s = window.gcStorySpot && gcStorySpot(x, z, 0, 60); if (s) { x = s.x; z = s.z } } catch (e) {}
    const g = new THREE.Group(), body = new THREE.Mesh(geos().van, kit().mat); g.add(body);
    const dish = new THREE.Mesh(geos().dish, kit().mat); dish.position.set(0, 2.6, -.5); g.add(dish);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.2, 6, 6), glowMat(0x4a7bff)); lamp.position.set(0, 2.5, 1.4); g.add(lamp);
    g.position.set(x, gy(x, z), z); sc.add(g);
    return { g, dish, lamp, x, z, h: 0, spd: CFG.vanSpeed * (exposed ? CFG.vanNearMul : 1) * (gen ? CFG.genMul : 1), pause: 0, tgt: pl.decoy ? 'decoy' : 'mast', stuck: 0, said: 0, dTot: dMax };
  }
  function removeVan() { if (L && L.van) { sc.remove(L.van.g); L.van = null } }
  function goLive(pl, exposed) {
    const need = (pl.power.id === 'batt' ? 35 : CFG.air) - (pl.voice.steady ? 6 : 0) - (window.gcSignalCrew ? gcSignalCrew.keeperCut() : 0);   // v267: a Voice-keeper at the mast takes 6 s off
    L = { t: 0, need, exposed, van: spawnVan(pl, exposed), sayT: 0, said: 0, lost: 0 };
    if (exposed) { G().addHeat(CFG.expHeat); sy('🚨 You are on air with no cover! The van is close.') }
    else { ae('stat', 'relay_cover', 1); sy('📡 ON AIR. The lamp turns gold. Keep ' + first(pl.voice.name) + ' at the mast until the signal is out.') }
    sfx('banner'); G().save();
  }
  function finish(pl, how) {
    try { window.gcSignalCrew && gcSignalCrew.onFinish(how) } catch (e) {}   // v267: tell the crew
    const R = RS(), v = pl.voice, st = px(pl.site.ll), sec = L ? L.t : 0, was = L; removeVan(); L = null;
    O.air && (O.air.visible = false);
    if (how === 'full' || how === 'flick') {
      const full = how === 'full', rec = { id: pl.id, ll: pl.site.ll, lit: full ? 'full' : 'flicker', name: pl.site.name || pl.site.label, voice: v.name, voiceRec: Object.assign({}, v, { state: 'unmet', steady: v.steady }) };
      R.done.push(rec); const g = new THREE.Group(); lit[pl.id] && sc.remove(lit[pl.id]);
      pay(full ? CFG.rewardFull : CFG.rewardFlick);
      const j = full ? CFG.netFull : CFG.netFlick; G().join(j, 'Heard the signal', { name: v.name, role: 'the Voice' });
      try { window.gcReel && gcReel.add(full ? '🌟' : '💡', full ? 'Full signal' : 'Flicker', v.name + ' spoke from ' + (pl.site.name || pl.site.label) + '.') } catch (e) {}
      ae('stat', 'relays_lit', 1); ae('stat', 'voices_aired', 1); if (!full) ae('stat', 'relay_flicker', 1);
      if (full) { G().addHeat(8); sfx('fanfare'); sy('🌟 FULL SIGNAL. ' + first(v.name) + ' lowers the microphone. Across the city, people answer. +$' + CFG.rewardFull + ', ' + j + ' people join you.') }
      else { sy('💡 FLICKER. The van is on you, but ' + sec + ' seconds went out. ' + first(v.name) + ' is gone into the dark. +$' + CFG.rewardFlick + ', ' + j + ' person joins you.'); regime() }
      setTimeout(() => sy(rnd(END)), 4200);
      if (v.family) {}
      pl.stage = 'done'; R.lastEnd = Date.now(); R.plan = null; clearWorld(); syncLit();
      const n = R.done.length;
      setTimeout(() => sy(n >= CFG.goal ? '🕯️ ' + n + ' lights burn in the dark. The signal carries. Hold on. Tonight the Accord answers.' : '🕯️ One light is lit. There will be a second note soon.'), 8000);
    } else {
      try { window.gcReel && gcReel.add('📻', 'Static', 'The van took the mast. ' + v.name + ' went into hiding.') } catch (e) {}
      R.burned.push(v.name); R.fall = CFG.fallVan; R.promises = R.promises.filter(p => p.indexOf(v.name) !== 0 || false);
      G().addHeat(CFG.fallHeat); regime();
      sy('📻 STATIC. Only ' + sec + ' seconds got out, and the van took the mast. ' + first(v.name) + ' is hiding, and ' + (v.f ? 'she' : 'he') + ' will not be back. The next van starts ' + CFG.fallVan + ' m closer.');
      R.lastEnd = Date.now(); R.plan = null; clearWorld(); ae('stat', 'relay_static', 1);
    }
    G().save(); G().hud();
  }
  function regime() {   // same regime pursuit the informants start in 115
    try { const N = window.gcNPC; if (!N || !N.POL || !N.POL.mode || (window.gcJailed && gcJailed()) || N.POL.wanted > 0) return; window.gcLastCrime = 'regime'; N.POL.wanted = 1; N.POL.loseT = 0; N.POL.catchT = 0; N.POL.hideT = 0; N.dispatch(); sfx('siren') } catch (e) {}
  }

  // ---------- the loop
  let last = performance.now(), warm = 0, saveT = 0, holdBlock = 0, risk = null, stuckMsg = 0;
  function objective(pl) {
    switch (pl.stage) { case 'note': return px(pl.note.ll); case 'parts': return px(pl.parts.ll); case 'power': return px(pl.power.ll); case 'voice': return px(pl.voice.ll); case 'rescue': { const r = G().get().rescue; return px(r ? r.ll : pl.site.ll) } default: return px(pl.site.ll) }
  }
  function actionFor(pl, me, foot) {
    const near = (o, r) => dist(o, me) < r, st = px(pl.site.ll), v = pl.voice;
    if (pl.stage === 'note') return foot && near(px(pl.note.ll), 4.5) ? { label: '📄 Decode the note', secs: 0, fn: () => gcCipher(() => { if (pl.stage === 'note') readNote(pl) }) } : null;
    if (pl.stage === 'parts') return foot && near(px(pl.parts.ll), 7) ? { label: '🔐 Pick the shelf lock', secs: 1, risk: 1, fn: () => gcLockPick(() => { if (pl.stage === 'parts') gotParts(pl) }) } : null;
    if (pl.stage === 'power') { if (!foot || !near(px(pl.power.ll), 7)) return null; const d = PD(pl.power.id); return { label: '⚡ Open the breaker box', secs: 1, risk: 1, fn: () => gcBreaker(pl.power.label, () => { if (pl.stage === 'power') gotPower(pl) }) } }
    if (pl.stage === 'voice') return foot && near(px(pl.voice.ll), 9) && v.state === 'unmet' ? { label: '💬 Talk to ' + first(v.name), secs: 0, fn: () => v.back ? talkVoice(pl) : gcTalk(v.name, () => { if (pl.stage === 'voice') talkVoice(pl) }) } : null;
    if (pl.stage !== 'site') return null;
    const atMast = near(st, CFG.reachMast), vNear = vp && dist(vp, me) < CFG.reachVoice || (!foot && atMast);
    if (L) return null;
    if (pl.arm >= 3) {
      const d = dist(st, me);
      if (!pl.decoy && foot && d > 90 && d < 420) return { label: '📻 Place the decoy here', secs: 3, fn: () => { pl.decoy = ll(me.x, me.z); ae('stat', 'relay_decoys', 1); G().save(); sy('📻 The decoy box starts to loop a recording. Get back to the mast before the cover opens.') } };
      if (foot && atMast) {
        if (cv && cv.phase === 'open') return { label: '📡 Go on air', secs: 0, fn: () => goLive(pl, false) };
        return { label: '📡 Go on air (no cover!)', secs: 2.5, fn: () => goLive(pl, true) };
      }
      return null;
    }
    if (!foot || !atMast) return null;
    if (!(vp && dist(vp, me) < CFG.reachVoice)) { if (stuckMsg < performance.now()) { stuckMsg = performance.now() + 6000; sy('🎙️ Wait for ' + first(v.name) + ' to catch up.') } return null }
    if (pl.arm === 0) return { label: '📡 Raise the aerial', secs: 1, fn: () => gcAerial(() => { if (pl.arm !== 0) return; pl.arm = 1; setProp(pl); G().save(); sfx('lift'); sy('📡 The aerial goes up, section by section. Now the power.') }) };
    if (pl.arm === 1) return { label: '🔌 Plug in the cables', secs: 1, fn: () => gcCables(() => {
      if (pl.arm !== 1) return; pl.arm = 2; setProp(pl); sfx('click');
      if (pl.power.id === 'tap' && Math.random() < CFG.tapBlip) { G().addHeat(CFG.tapHeat); sfx('buzz'); sy('⚡ The splice trips a breaker down the street and every dog barks.') }
      else sy(pl.power.id === 'gen' ? '⚡ The generator coughs awake. It is LOUD.' : pl.power.id === 'solar' ? '☀️ The panels drink the sun. Give them time.' : '🔋 The tuner lights up.');
      G().save() }) };
    if (pl.arm === 2) {
      if (pl.power.id === 'solar' && pl.charge < CFG.charge) return null;
      return { label: '🎙️ Set up the microphone', secs: 1, fn: () => gcTune(() => { if (pl.arm !== 2) return; pl.arm = 3; startCover(pl); G().save(); sfx('ding'); sy('🔴 Everything is ready. Wait for the cover: the lamp on the mast turns green when ' + pl.cover.name + ' starts. Place the decoy first.') }) };
    }
    return null;
  }
  let vp = null;   // the Voice's position {x,z} (null when not around)
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    try {
      if (!story()) { hideAll(); return }
      if (typeof paused !== 'undefined' && paused) return;
      const R = RS(), me = pp(), foot = onFoot(), pl = R.plan, S0 = G().get();
      if (!pl) {
        btn.style.display = 'none'; stat.style.display = 'none'; act = null;
        if (W.visible) W.visible = false; syncLit();
        warm += dt; const sm = $('startMenu');
        if ((!window.gcGoals || (gcGoals.is('signal') && gcGoals.chain())) && !(window.gcSignalCrew && gcSignalCrew.guest()) && S0.seen && S0.person && warm > CFG.warm && (!window.gcOpening || gcOpening.ready()) && R.done.length < CFG.goal && Date.now() - (R.lastEnd || 0) > CFG.cool && !jailed() && !window.HIN && !$('etModal') && !$('whatsNew') && !(sm && sm.style.display !== 'none')) {
          R.plan = makePlan(R.done.length + 1); R.plan.started = Date.now(); build(R.plan); W.visible = true; G().save();
          sy('📄 Something white under a stone, with a blue lantern hung over it. Go and look.');
        }
        return;
      }
      if (wplan !== pl.id) build(pl);
      W.visible = true;
      const near0 = dist(px(pl.note.ll), me); if (!jailed() && !window.HIN && near0 > 9000 && dist(px(pl.site.ll), me) > 9000) { /* v269: a jail cell is far off the map; it must not end the relay */ R.plan = null; clearWorld(); R.lastEnd = Date.now(); G().save(); return }   // you left the city: the story is over
      syncLit(); saveT += dt; if (saveT > 6) { saveT = 0; G().save() }
      const st = px(pl.site.ll), v = pl.voice, jh = jailed() || window.HIN;
      // objects
      O.note.visible = pl.stage === 'note';
      O.mast.visible = pl.read > 0; O.mastM.scale.y = pl.arm >= 1 || L ? 1 : .28; O.mastM.position.y = gy(st.x, st.z);
      const lampOn = pl.arm >= 3; O.lamp.visible = lampOn;
      if (lampOn) O.lamp.material.color.setHex(L ? 0xffd060 : cv && cv.phase === 'open' ? 0x30e060 : 0xff3b30);
      O.air.visible = !!L;
      const goal = objective(pl), showL = pl.stage !== 'site' && pl.stage !== 'rescue'; O.lan.visible = showL;
      if (showL) { O.lan.position.set(goal.x, gy(goal.x, goal.z), goal.z); const b = Math.sin(now / 300) * .5 + .5; O.lan.userData.bulb.scale.setScalar(1 + b * .25); O.lan.userData.col.material.opacity = .1 + b * .08 }
      const hut = px(v.ll); O.voice.visible = v.state === 'unmet' && !jh; O.kid.visible = v.state === 'unmet' && !v.back && (pl.stage === 'voice' || pl.stage === 'power' || pl.stage === 'parts' || pl.stage === 'note') && !jh;
      // the Voice walks with you
      vp = null;
      if (v.state === 'with') {
        const o = O.voice; o.visible = foot && !jh && !(L && false);
        const tx = L ? st.x + 2.5 : me.x - 1.8, tz = L ? st.z + 2.5 : me.z + 1.2, dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
        if (!foot) { o.position.set(me.x, gy(me.x, me.z), me.z) } else if (d > 40) { o.position.set(tx, gy(tx, tz), tz) } else if (d > 1.6) { const sp = Math.min(d, (d > 8 ? 9 : 4.8) * dt); o.position.x += dx / d * sp; o.position.z += dz / d * sp; o.position.y = gy(o.position.x, o.position.z); o.rotation.y = Math.atan2(dx, dz) }
        vp = { x: o.position.x, z: o.position.z };
        if (!foot) vp = { x: me.x, z: me.z };
      }
      // decoy
      if (pl.decoy) { const d = px(pl.decoy); O.decoy.visible = true; O.decoy.position.set(d.x, gy(d.x, d.z), d.z); O.dl.visible = Math.sin(now / 250) > 0; O.dl.position.set(d.x, gy(d.x, d.z) + .75, d.z) } else { O.decoy.visible = false; O.dl.visible = false }
      // cover cycle and the generator
      if (pl.arm >= 3 && !L && cv) {
        cv.t -= dt;
        if (cv.t <= 0) {
          if (cv.phase === 'closed') { cv.phase = 'open'; cv.t = CFG.cover[2]; sfx('bell'); sy('🟢 ' + pl.cover.name[0].toUpperCase() + pl.cover.name.slice(1) + ' has begun. The lamp is green. Go on air.') }
          else { cv.phase = 'closed'; cv.t = CFG.cover[0] + Math.random() * (CFG.cover[1] - CFG.cover[0]); sy('🔴 The cover is fading. The lamp is red again. Wait for the next window.') }
        }
      }
      if (pl.arm >= 2 && pl.power.id === 'gen' && !L && dist(st, me) < 400) G().addHeat(CFG.genHeat * dt);
      if (pl.arm === 2 && pl.power.id === 'solar' && dist(st, me) < 25 && pl.charge < CFG.charge) { pl.charge += dt; if (pl.charge >= CFG.charge) sy('☀️ The panels are full. Set up the microphone.') }
      // the broadcast
      if (L) {
        const heard = dist(st, me) < CFG.hear && (!vp || dist(st, vp) < CFG.hear + 10 + (window.gcSignalCrew ? gcSignalCrew.keeperReach() : 0));
        if (heard) { L.t += dt; L.lost = 0 } else { L.lost += dt; if (L.lost > 1.5 && !L.warn) { L.warn = 1; sy('📻 Static. The Voice needs you at the mast.') } if (heard) L.warn = 0 }
        if (heard) L.warn = 0;
        if (pl.power.id === 'gen') G().addHeat(CFG.genHeat * dt);
        L.sayT += dt; if (L.sayT > 11 && heard) { L.sayT = 0; sy(LINES[L.said++ % LINES.length]) }
        const vn = L.van; if (vn) {
          let tx = st.x, tz = st.z;
          if (vn.tgt === 'decoy' && pl.decoy) { const d = px(pl.decoy); tx = d.x; tz = d.z }
          const dx = tx - vn.x, dz = tz - vn.z, d = Math.hypot(dx, dz);
          if (vn.pause > 0) { vn.pause -= dt; if (vn.pause <= 0 && vn.tgt === 'decoy') { vn.tgt = 'mast'; sy('🚐 The van turns around. It knows now.') } }
          else if (vn.tgt === 'decoy' && d < 14) { vn.pause = CFG.decoyHold + (window.gcSignalCrew ? gcSignalCrew.decoyHold(pl) : 0); ae('stat', 'vans_misled', 1); sy('📻 The van stops at a black box looping a recording. Wrong number. It will lose ' + CFG.decoyHold + ' seconds.') }
          else {
            let a = Math.atan2(dx, dz); const bad = (x, z) => { try { return blocked(x, z, 1.8) || inWater(x, z) } catch (e) { return false } };
            const clear = ang => { for (const f of [8, 16, 26]) { if (f > d - 3) break; if (bad(vn.x + Math.sin(ang) * f, vn.z + Math.cos(ang) * f)) return false } return true };
            if (d > 9 && !clear(a)) { const s = vn.s || (Math.random() < .5 ? 1 : -1); let ok = false; for (const o of [.5, 1, 1.5]) { if (clear(a + o * s)) { a += o * s; vn.s = s; ok = true; break } if (clear(a - o * s)) { a -= o * s; vn.s = -s; ok = true; break } } if (!ok) a += 1.5 * (vn.s || 1) }
            let dh = a - vn.h; while (dh > Math.PI) dh -= 6.283; while (dh < -Math.PI) dh += 6.283; vn.h += dh * Math.min(1, dt * 4);
            vn.x += Math.sin(vn.h) * vn.spd * dt; vn.z += Math.cos(vn.h) * vn.spd * dt;
          }
          vn.g.position.set(vn.x, gy(vn.x, vn.z), vn.z); vn.g.rotation.y = vn.h; vn.dish.rotation.y += dt * 3; vn.lamp.visible = Math.sin(now / 150) > 0;
          const dm = dist({ x: vn.x, z: vn.z }, me);
          if (!vn.said && dm < 330) { vn.said = 1; sfx('siren'); sy('🚐 A grey van with a dish on its roof, coming from the ' + compass(me, { x: vn.x, z: vn.z }) + '.') }
          if (dist({ x: vn.x, z: vn.z }, st) < CFG.vanCatch) { const f = L.t / L.need; finish(pl, f >= .6 ? 'flick' : 'static'); return }
        }
        if (L && L.t >= L.need) { finish(pl, 'full'); return }
      }
      // buttons
      if (jh || window.gcOpChoice || $('etModal')) { btn.style.display = 'none'; holding = false; stat.style.display = L ? 'block' : 'none' } else {
        act = actionFor(pl, me, foot);
        if (act && act.secs > 0 && window.gcSignalCrew) act.secs *= gcSignalCrew.holdMul(pl.stage, pl.arm);   // v267: Engineer and Runner halve the work
        if (act && !(hAct && hAct.label === act.label)) { hAct = act; prog = 0 }
        if (!act) { hAct = null; prog = 0 }
        if (act && act.secs > 0) {
          // careful tasks at real places: someone may walk past. Let go until they are gone.
          if (act.risk && !passer && holding && prog > act.secs * .3 && prog < act.secs * .8 && Math.random() < dt * .35) {
            const t = px(pl.stage === 'parts' ? pl.parts.ll : pl.power.ll), a = Math.random() * 6.283;
            passer = { x0: t.x + Math.sin(a) * 16, z0: t.z + Math.cos(a) * 16, x1: t.x - Math.sin(a) * 16, z1: t.z - Math.cos(a) * 16, t: 0, tx: t.x, tz: t.z };
            sy('👀 Someone is walking this way. Let go and stay still.');
          }
          if (holding) { if (passer && passer.t > 0.2 && passer.t < 3.4 && Math.hypot(O.pass.position.x - me.x, O.pass.position.z - me.z) < 14) { prog = 0; holding = false; G().addHeat(8); sy('😰 They saw you fiddling with something. Start again when they are gone.'); sfx('buzz') } else { prog += dt; if (prog >= act.secs) { prog = 0; holding = false; const f = act.fn; f() } } }
        } else holding = false;
        if (act) { const pc = act.secs > 0 ? Math.min(100, prog / act.secs * 100) : 0; btn.style.background = act.secs > 0 ? 'linear-gradient(to right,#4f8a3a ' + pc + '%,#2b3f5c ' + pc + '%)' : '#2b3f5c'; const t = act.label + (act.secs > 0 ? (holding ? '' : ' ⏱') : ''); if (btn.textContent !== t) btn.textContent = t; btn.style.display = 'block' } else btn.style.display = 'none';
        let t = ''; if (L) t = '📡 ' + Math.min(L.need, Math.floor(L.t)) + '/' + L.need + 's' + (L.lost > 1.5 ? ' static!' : '');
        else if (pl.arm === 2 && pl.power.id === 'solar' && pl.charge < CFG.charge && dist(st, me) < 60) t = '☀️ ' + Math.floor(pl.charge) + '/' + CFG.charge + 's';
        stat.textContent = t; stat.style.display = t ? 'block' : 'none';
      }
      if (passer) {
        passer.t += dt; const k = Math.min(1, passer.t / 3.6); O.pass.visible = true; O.pass.position.set(passer.x0 + (passer.x1 - passer.x0) * k, gy(passer.x0, passer.z0), passer.z0 + (passer.z1 - passer.z0) * k); O.pass.rotation.y = Math.atan2(passer.x1 - passer.x0, passer.z1 - passer.z0);
        if (k >= 1) { passer = null; O.pass.visible = false; sy('👍 They are gone. Carry on.') }
      }
    } catch (e) { window.gcRelay && (window.gcRelay.err = String(e && e.stack || e).slice(0, 400)) }
  }
  function hideAll() { btn.style.display = 'none'; stat.style.display = 'none'; W.visible = false; clearLit(); if (L) { removeVan(); L = null } }

  // ---------- phone apps: Notes and Signal map (Story mode only)
  function notes() {
    if (window.gcOpening && gcOpening.pending() && gcOpening.notes()) return;   // v271: the story's opening comes first
    if (window.gcGoals && !gcGoals.is('signal')) return gcGoals.notes();
    const R = RS(), pl = R.plan, me = pp(); let h = '<h2 style="margin:0 0 6px">📝 Notes</h2>';
    if (!pl) {
      h += R.done.length >= CFG.goal ? '<p>Two relays are lit. The story goes on in a later update.</p>' : '<p>Nothing yet. Look for a white note under a stone with a blue lantern over it.</p>';
    } else {
      h += '<p style="opacity:.8;margin:0 0 8px"><b>Light the Signal</b> · relay ' + pl.n + ' of ' + CFG.goal + '</p>';
      if (pl.read) {
        h += '<p style="margin:6px 0"><b>📄 The note</b><br>Parts: ' + pl.parts.label + '.<br>Site: ' + pl.site.label + '.<br>Go on air when ' + pl.cover.desc + '. Lamp on the mast: red closed, green open.<br>Place the decoy 90 to 420 m from the mast.</p>';
        if (pl.clue.p) h += '<p style="margin:6px 0"><b>⚡ Power</b><br>' + pl.power.label + '. ' + PD(pl.power.id).fx + '</p>';
        if (pl.clue.w) h += '<p style="margin:6px 0"><b>🎙️ The Voice</b><br>' + pl.voice.name + ', ' + pl.voice.role + ', at ' + pl.voice.home + '.' + (pl.voice.state === 'with' ? ' <b>With you.</b>' : '') + '</p>';
      }
      const labels = { note: 'the note', parts: 'the radio parts', power: 'the power', voice: 'the Voice', site: 'the mast', rescue: 'the rescue' };
      if (pl.read || pl.stage === 'note') { const g = objective(pl); h += '<p style="margin:10px 0 0;padding:8px;border-radius:8px;background:#1e2b3d"><b>🔵 Next: ' + labels[pl.stage] + '</b><br>' + far(dist(g, me)) + ' to the ' + compass(me, g) + '.' + (pl.stage === 'site' && pl.arm < 3 ? ' ' + ['Raise the aerial.', 'Connect the power.', 'Set up the microphone.'][pl.arm] : '') + (pl.stage === 'site' && pl.arm >= 3 ? ' Cover: ' + (L ? 'on air' : cv && cv.phase === 'open' ? 'OPEN' : 'closed') + '.' : '') + '</p>' }
    }
    if (R.promises.length) h += '<p style="margin:10px 0 0"><b>🤝 Promises</b><br>' + R.promises.join('<br>') + '</p>';
    if (R.done.length) h += '<p style="margin:10px 0 0"><b>🕯️ Lit relays</b><br>' + R.done.map(r => (r.lit === 'full' ? '🌟 ' : '💡 ') + r.name + ' (' + r.voice + ')').join('<br>') + '</p>';
    h += ((window.gcClock && gcClock.line && gcClock.line()) || '');
    G().modal(h, [['Close', G().close, true]]);
  }
  let mapT = 0;
  function sigmap() {
    G().modal('<h2 style="margin:0 0 6px">📡 Signal map</h2><canvas id="sigCv" width="300" height="300" style="width:100%;max-width:300px;display:block;margin:0 auto;border-radius:12px;background:#0d1522"></canvas><p id="sigKey" style="font-size:12px;opacity:.75;margin:8px 0 0">🟡 lit relay · ⚪ dark · 🔵 your next stop · 🟥 van · North is up. Range 1.5 km.</p>', [['Close', () => { clearInterval(mapT); G().close() }, true]]);
    clearInterval(mapT); const draw = () => {
      const cv2 = $('sigCv'); if (!cv2) { clearInterval(mapT); return } const x = cv2.getContext('2d'), me = pp(), R = RS(), pl = R.plan, S = 300, M = 1500, k = S / 2 / M;
      x.clearRect(0, 0, S, S); x.strokeStyle = '#25364f'; x.lineWidth = 1; [500, 1000, 1500].forEach(r => { x.beginPath(); x.arc(S / 2, S / 2, r * k, 0, 6.283); x.stroke() });
      const pt = (p, c, r, t) => { const sx = S / 2 + (p.x - me.x) * k, sy2 = S / 2 + (p.z - me.z) * k; if (Math.hypot(sx - S / 2, sy2 - S / 2) > S / 2) return; x.fillStyle = c; x.beginPath(); x.arc(sx, sy2, r, 0, 6.283); x.fill(); if (t) { x.fillStyle = '#cfe0ff'; x.font = '11px system-ui'; x.fillText(t, sx + 7, sy2 + 4) } };
      R.done.forEach(r => pt(px(r.ll), r.lit === 'full' ? '#ffd060' : '#a88a3a', 6, r.name.slice(0, 16)));
      if (pl && pl.read) { pt(px(pl.site.ll), L ? '#ffd060' : '#888', 5, 'mast'); const g = objective(pl); if (pl.stage !== 'site') pt(g, '#5aa8ff', 5, ''); if (pl.decoy) pt(px(pl.decoy), '#cc4444', 3, 'decoy') }
      if (L && L.van && dist({ x: L.van.x, z: L.van.z }, me) < 450) pt({ x: L.van.x, z: L.van.z }, '#ff3b30', 5, 'van?');
      pt(me, '#ffffff', 4, '');
    }; draw(); mapT = setInterval(draw, 500);
  }
  function addApps() {
    const gs = [...document.querySelectorAll('#mnGroups .mg')], byTitle = re => gs.find(g => re.test((g.querySelector('.mh') || {}).textContent || ''));
    const me = byTitle(/Me\s*(&amp;|&)/), tr = byTitle(/Travel/i) || me;
    const mk = (grp, id, txt, fn) => { const pg = grp && grp.querySelector('.pg'); if (!pg || $(id)) return; const b = document.createElement('button'); b.type = 'button'; b.id = id; b.textContent = txt; b.onclick = () => { const m = $('menuPop'); if (m) m.style.display = 'none'; fn() }; pg.appendChild(b) };
    mk(me, 'relayNotesBtn', '📝 Notes', notes); mk(tr, 'relayMapBtn', '📡 Signal map', sigmap);
  }
  addApps();
  requestAnimationFrame(loop);
  window.gcRelay = { lit, clearLit, plan: () => RS().plan, state: () => ({ L, cv, passer }), notes, sigmap, makePlan, CFG, err: '', dbgCover: ph => { cv = { phase: ph, t: 60 } }, skip: st => { const pl = RS().plan; if (pl) { pl.stage = st; G().save() } } };
})();
