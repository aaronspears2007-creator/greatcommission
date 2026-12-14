// ================= v252 LIVING PEOPLE: real walking, blinking, moods and faces for everybody =================
// Bodies (00b-human-body.js) now have knees, elbows, a waist, a neck and a live face (eyelids, gaze, brows, a bendy mouth, a blush).
// This file moves them. It runs just before every frame is drawn and works out how fast each person is really moving, so it does
// not matter which part of the game moves them (pedestrians, church members, staff, guards, mission helpers, other players):
//   - WALK: hips swing, knees bend, feet roll heel to toe, the pelvis bounces and sways, shoulders counter-twist, elbows bend, the head stays steady.
//   - IDLE: breathing, weight shifting, glances. People who sit get bent knees.
//   - FACE: blinks (rate depends on mood), eyes dart around, head turns to watch you when you are near, mouth moves when they talk.
//   - MOOD: every person has a mood (happy, content, neutral, sad, angry, scared, tired, worried, stern ...). It changes their face, posture and walk.
//     Moods drift now and then. Police / wanted level, being knocked down, speeding cars and needs (food, water) change moods too.
//   - PEDESTRIANS: street pedestrians are one merged mesh. The ones near you are swapped for full walking figures (and back when they are far).
// API: window.gcLife = { setMood(figure, mood, seconds), getMood(figure), moods, talk(figure, seconds), count() }.  window.gcLifeOff = true switches it all off.
(() => {
  const B = window.gcBody;
  if (!B || !B.make || typeof THREE === 'undefined' || typeof R === 'undefined' || typeof sc === 'undefined' || typeof P === 'undefined') return;
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const wrap = a => { a %= TAU; if (a > PI) a -= TAU; else if (a < -PI) a += TAU; return a };
  const bump = (ph, c, w) => { const d = wrap(ph - c) / w; return Math.exp(-d * d) };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pickW = tbl => { let t = 0; for (const k in tbl) t += tbl[k]; let r = Math.random() * t; for (const k in tbl) { r -= tbl[k]; if (r <= 0) return k } return 'neutral' };

  // ---- faces: how each mood looks (brow -1..1 up, tilt -1 sad .. 1 angry, lid 0..1 closed, curve -1 frown .. 1 smile, open 0..1, width, wide eyes, blush, gy eyes up/down)
  const EXPR = {
    neutral:   { curve: .08 },
    content:   { curve: .45, brow: .08, lid: .08, blush: .05 },
    happy:     { curve: .95, brow: .22, lid: .16, open: .2, width: 1.15, blush: .25 },
    excited:   { curve: 1, brow: .5, open: .55, width: 1.2, wide: .25, blush: .3 },
    sad:       { brow: .1, tilt: -.85, lid: .3, curve: -.8, width: .85, gy: -.7 },
    angry:     { brow: -.5, tilt: 1, lid: .32, curve: -.55, width: 1.05 },
    scared:    { brow: 1, tilt: -.5, wide: 1, curve: -.25, open: .5, width: .85 },
    surprised: { brow: 1, wide: .9, open: .65, width: .6 },
    tired:     { brow: -.12, tilt: -.25, lid: .55, curve: -.12, width: .95, gy: -.35 },
    worried:   { brow: .3, tilt: -.7, lid: .1, curve: -.3, width: .92, gy: -.1 },
    stern:     { brow: -.25, tilt: .55, lid: .12, curve: -.15 },
    pain:      { brow: .15, tilt: -.8, lid: .85, curve: -.6, open: .45, width: 1.1 },
    shy:       { brow: .2, tilt: -.35, curve: .3, blush: .9, gy: -.5, lid: .1 }
  };
  // ---- posture and walk style per mood: lean (torso forward), head (chin down), bounce, arm swing, stride, knee bend, elbow bend, blink seconds (min,max)
  const STYLE = {
    neutral:   { lean: 0, head: 0, bounce: 1, arm: 1, stride: 1, knee: 1, elbow: 1, blink: [2.5, 6] },
    content:   { lean: -.01, head: -.02, bounce: 1.1, arm: 1.05, stride: 1, knee: 1, elbow: 1, blink: [2.5, 6] },
    happy:     { lean: -.03, head: -.06, bounce: 1.6, arm: 1.2, stride: 1.05, knee: 1.1, elbow: 1.1, blink: [2.2, 5.5] },
    excited:   { lean: -.02, head: -.05, bounce: 2, arm: 1.35, stride: 1.12, knee: 1.15, elbow: 1.2, blink: [1.8, 4] },
    sad:       { lean: .13, head: .24, bounce: .55, arm: .55, stride: .85, knee: .8, elbow: 1, blink: [2.2, 5] },
    angry:     { lean: .05, head: .08, bounce: 1.15, arm: 1.3, stride: 1.12, knee: .9, elbow: 1.35, blink: [4, 9] },
    scared:    { lean: .1, head: .02, bounce: .85, arm: .8, stride: .9, knee: 1, elbow: 1.7, blink: [1, 2.4] },
    surprised: { lean: -.06, head: -.05, bounce: .8, arm: .8, stride: .9, knee: 1, elbow: 1.2, blink: [3, 6] },
    tired:     { lean: .1, head: .17, bounce: .45, arm: .65, stride: .78, knee: .7, elbow: 1, blink: [2, 4.5] },
    worried:   { lean: .06, head: .1, bounce: .85, arm: .8, stride: .95, knee: 1, elbow: 1.25, blink: [1.4, 3.2] },
    stern:     { lean: -.03, head: .03, bounce: .9, arm: .9, stride: 1.05, knee: 1, elbow: 1.1, blink: [4, 8] },
    pain:      { lean: .22, head: .16, bounce: .4, arm: .5, stride: .6, knee: .8, elbow: 1.6, blink: [.8, 1.6] },
    shy:       { lean: .06, head: .14, bounce: .8, arm: .7, stride: .92, knee: 1, elbow: 1.2, blink: [1.6, 3.6] }
  };
  const BASE_PED = { neutral: 34, content: 20, happy: 14, tired: 10, worried: 8, sad: 6, angry: 5, shy: 3 };
  const BASE_NPC = { content: 34, neutral: 22, happy: 24, tired: 6, worried: 5, sad: 4, shy: 4, angry: 1 };
  const DRIFT = {   // a mood sometimes changes for a while
    neutral: ['content', 'happy', 'tired', 'worried'], content: ['happy', 'neutral', 'shy'], happy: ['excited', 'content', 'shy'], excited: ['happy'],
    sad: ['worried', 'tired', 'neutral'], angry: ['stern', 'neutral'], tired: ['neutral', 'sad'], worried: ['sad', 'neutral', 'scared'], shy: ['content', 'neutral'],
    stern: ['neutral', 'angry'], scared: ['worried'], surprised: ['content'], pain: ['worried']
  };

  // ---- per-figure state
  function state(g, kind) {
    const ud = g.userData;
    if (ud.life) return ud.life;
    const cop = !!ud.capOn, k = kind || (cop ? 'cop' : 'npc');
    const base = k === 'cop' ? 'stern' : k === 'ped' ? pickW(BASE_PED) : pickW(BASE_NPC);
    const s = ud.life = {
      kind: k, base, mood: base, drift: null, driftT: rnd(15, 50), ev: null, evT: 0, seed: Math.random() * 100, ex: rnd(.75, 1.2),
      px: NaN, pz: NaN, v: 0, ph: Math.random() * TAU, gw: 0, run: 0, owned: false, seated: false,
      bt: rnd(.5, 5), bp: -1, bd: .22, att: Math.random() < .5 ? 1 : 0, attT: rnd(1, 6), glT: rnd(.3, 2), gtx: 0, gty: 0, gex: 0, gey: 0,
      hy: 0, hp: 0, ex_: 0, ey_: 0, talk: 0, talkT: 0, talkNext: rnd(6, 30), tp: rnd(0, 100), laughT: -1, yawnT: -1, evNext: rnd(15, 60),
      cur: { brow: 0, tilt: 0, lid: 0, curve: .08, open: 0, width: 1, gx: 0, gy: 0, wide: 0, blush: 0 }, sleeved: false, lo: -1, fast: 0, lean: 0
    };
    return s;
  }

  // ---- the walk
  function gait(g, s, dt, t, seated) {
    const R_ = g.userData.rg, st = STYLE[s.mood] || STYLE.neutral, k = s.gw, run = s.run, v = s.v;
    const aL = g.aL, aR = g.aR, lL = g.lL, lR = g.lR, kL = R_.kn.lL, kR = R_.kn.lR, fL = R_.ft.lL, fR = R_.ft.lR, eL = R_.el.aL, eR = R_.el.aR;
    const rig = R_.rig, torso = R_.torso;
    if (seated) {   // sitting: thighs forward (set by the seat code), shins hang down, feet flat
      for (const [l, kn, ft] of [[lL, kL, fL], [lR, kR, fR]]) { kn.rotation.x += (1.35 - kn.rotation.x) * Math.min(1, dt * 12); ft.rotation.x = -(l.rotation.x + kn.rotation.x) + .05 }
      rig.position.y *= .8; s.owned = false; return;
    }
    if (k > .003) {
      s.owned = true;
      const A = clamp((.12 + .36 * Math.min(v, 3.4)) * st.stride, .14, .95);
      const K = lerp(.8, 1.55, run) * st.knee * (.6 + .4 * A / .8);
      const Ar = (.3 * A + .12) * st.arm * (1 + .5 * run), z = g.zom;
      const bobW = (.02 + .06 * run) * st.bounce;
      const legs = [[lL, kL, fL, aL, eL, s.ph], [lR, kR, fR, aR, eR, s.ph + PI]];
      for (const [l, kn, ft, ar, el, ph] of legs) {
        const hip = A * Math.sin(ph);
        const kf = K * Math.pow(Math.max(0, Math.cos(ph - .15)), 1.3) + .1 * st.knee * bump(ph, 2.0, .45);
        const tp = -.3 * bump(ph, 1.75, .55) + .6 * bump(ph, 4.5, .6) - .1 * bump(ph, .4, .9);   // target foot pitch: toe up at heel strike, toe down at push-off
        l.rotation.x = -hip * k; kn.rotation.x = kf * k; ft.rotation.x = (tp * k) - (l.rotation.x + kn.rotation.x);
        if (!z) {
          const ax = Ar * Math.sin(ph); ar.rotation.x = ax * k;
          const eb = (.14 + .9 * Math.max(0, -ax) + run * .8) * st.elbow * (s.sleeved ? .25 : 1);
          el.rotation.x = -eb * k; ar.rotation.z = 0;
        }
      }
      const tw = (.05 + .05 * A) * k;
      torso.rotation.y = -tw * 1.5 * Math.sin(s.ph); rig.rotation.y = tw * .5 * Math.sin(s.ph);
      rig.position.y = bobW * Math.cos(2 * s.ph) * k; rig.position.x = .012 * Math.cos(s.ph) * k;
      s.lean = (st.lean + run * .12 + Math.min(v, 4) * .012) * k + st.lean * (1 - k);
    } else {
      if (s.owned) { for (const l of [aL, aR, lL, lR]) l.rotation.x = 0; for (const e of [R_.el.aL, R_.el.aR, R_.kn.lL, R_.kn.lR, R_.ft.lL, R_.ft.lR]) e.rotation.x = 0; s.owned = false }
      else { R_.kn.lL.rotation.x = R_.kn.lR.rotation.x = R_.ft.lL.rotation.x = R_.ft.lR.rotation.x = 0 }
      torso.rotation.y = rig.rotation.y = 0; rig.position.y = 0;
      rig.position.x = .008 * Math.sin(t * .35 + s.seed);   // standing: weight slowly shifts from foot to foot
      s.lean = st.lean;
    }
  }

  // ---- faces and heads
  const KEYS = ['brow', 'tilt', 'lid', 'curve', 'open', 'width', 'wide', 'blush', 'gy'];
  function face(g, s, dt, t, ctx) {
    const R_ = g.userData.rg, fc = g.userData.face, E = EXPR[s.mood] || EXPR.neutral, st = STYLE[s.mood] || STYLE.neutral, cur = s.cur;
    // -- blink
    s.bt -= dt;
    if (s.bp < 0 && s.bt <= 0) { s.bp = 0; s.bd = s.mood === 'tired' ? .4 : .2 + Math.random() * .06 }
    let bl = 0;
    if (s.bp >= 0) { s.bp += dt; const u = s.bp / s.bd; bl = u < .35 ? u / .35 : 1 - (u - .35) / .65; if (u >= 1) { s.bp = -1; bl = 0; s.bt = Math.random() < .13 ? .15 : rnd(st.blink[0], st.blink[1]) } }
    // -- one-off moments: a laugh for happy people, a yawn for tired ones
    let open = 0, laugh = 0, yawn = 0;
    s.evNext -= dt;
    if (s.evNext <= 0) {
      s.evNext = rnd(20, 70);
      if ((s.mood === 'happy' || s.mood === 'excited') && s.kind !== 'cop') s.laughT = 0;
      else if (s.mood === 'tired' && s.v < .3) s.yawnT = 0;
    }
    if (s.laughT >= 0) { s.laughT += dt; const u = s.laughT / 1.6; if (u >= 1) s.laughT = -1; else { laugh = Math.sin(u * PI); open = .35 + .3 * Math.abs(Math.sin(s.laughT * 17)) } }
    if (s.yawnT >= 0) { s.yawnT += dt; const u = s.yawnT / 2.6; if (u >= 1) s.yawnT = -1; else { yawn = Math.sin(u * PI); open = Math.pow(yawn, .6) } }
    // -- talking
    s.talkNext -= dt;
    if (s.talk <= 0 && s.talkNext <= 0) {
      s.talkNext = rnd(8, 35);
      if (s.v < .3 && s.kind !== 'cop' && ctx.dist < 9 && ['content', 'happy', 'neutral', 'excited', 'shy'].indexOf(s.mood) >= 0 && !s.seated) s.talk = rnd(1.5, 4);
    }
    let talking = 0;
    if (s.talk > 0) { s.talk -= dt; talking = Math.min(1, s.talk * 3); const w = Math.abs(Math.sin(t * 11.3 + s.seed)) * (.55 + .45 * Math.sin(t * 5.1 + s.seed * 2)); open = Math.max(open, talking * (.1 + .42 * w)) }
    // -- target expression
    const ex = s.ex, tg = {};
    for (const k of KEYS) { const d = (k === 'width') ? 1 : 0; tg[k] = d + ((E[k] === undefined ? d : E[k]) - d) * ex }
    tg.brow += .07 * Math.sin(t * .9 + s.seed * 3) + (laugh * .3) + yawn * .3 + talking * .12 * Math.sin(t * 6 + s.seed);
    tg.curve += .06 * Math.sin(t * .5 + s.seed) + laugh * (1 - tg.curve) + (talking ? .25 : 0);
    tg.lid = Math.max(tg.lid, laugh * .55, yawn * .85);
    tg.open = Math.max(tg.open || 0, open);
    tg.width += laugh * .15 - yawn * .3;
    tg.blush += laugh * .15;
    const rate = s.fast > 0 ? 22 : 7; if (s.fast > 0) s.fast -= dt;
    for (const k of KEYS) cur[k] += (tg[k] - cur[k]) * Math.min(1, dt * (k === 'open' && (talking || laugh) ? 26 : rate));
    // -- eyes and head: look at the person near you for a while, then away
    s.attT -= dt;
    if (s.attT <= 0) {
      s.att = s.att ? 0 : 1;
      const hostile = s.mood === 'angry' || s.mood === 'stern' || s.mood === 'scared' || s.mood === 'surprised', meek = s.mood === 'sad' || s.mood === 'shy' || s.mood === 'tired';
      s.attT = s.att ? rnd(2, 5.5) * (hostile ? 2 : meek ? .5 : 1) : rnd(2.5, 8) * (hostile ? .4 : meek ? 1.5 : 1);
    }
    s.glT -= dt;
    if (s.glT <= 0) {   // a new place to glance at
      const w = s.v > .3 ? .3 : .55, scared = s.mood === 'scared' || s.mood === 'worried';
      s.glT = scared ? rnd(.25, .9) : rnd(.5, 2.8);
      s.gtx = rnd(-w, w) * (scared ? 1.6 : 1); s.gty = rnd(-.12, .1); s.gex = rnd(-.9, .9); s.gey = rnd(-.5, .4);
    }
    let hyT = s.gtx * .6, hpT = s.gty, exT = s.gex, eyT = s.gey, watching = false;
    if (ctx.dist < 14 && (s.att || s.talk > 0 || s.fast > 0) && Math.abs(ctx.rel) < 2.1) {
      watching = true;
      hyT = clamp(ctx.rel * .78, -.95, .95); hpT = clamp(-ctx.pitch * .7, -.3, .3); exT = clamp((ctx.rel - s.hy) * 1.4, -1, 1); eyT = clamp(-ctx.pitch * 2, -.6, .6);
      if (s.mood === 'sad' || s.mood === 'shy' || s.mood === 'tired') { hpT += .12; eyT -= .25 }
    }
    const hr = Math.min(1, dt * (watching ? 6 : 3));
    s.hy += (hyT - s.hy) * hr; s.hp += (hpT - s.hp) * hr;
    s.ex_ += (exT - s.ex_) * Math.min(1, dt * 20); s.ey_ += (eyT - s.ey_) * Math.min(1, dt * 20);
    const gy = clamp(cur.gy + s.ey_, -1, 1);
    fc.set({ brow: cur.brow, tilt: cur.tilt, lid: Math.max(cur.lid, bl), curve: cur.curve, open: cur.open, width: cur.width, gx: s.ex_, gy, wide: cur.wide, blush: cur.blush });
    // -- the head sits on the neck: it keeps steady while the body bounces, turns to look, and drops for sad or tired people
    const head = R_.head, hs = s.gw;
    head.rotation.y = s.hy - R_.torso.rotation.y * .7 * hs;
    head.rotation.x = st.head + s.hp - s.lean * .55 + (-.1 * laugh + .05 * yawn * 0 - .12 * yawn) + .012 * Math.cos(2 * s.ph) * hs + .006 * Math.sin(t * 1.3 + s.seed);
    head.rotation.z = .01 * Math.sin(t * .6 + s.seed) + (s.mood === 'sad' || s.mood === 'worried' ? .04 : 0) * Math.sin(t * .3 + s.seed) + (s.mood === 'shy' ? .06 : 0);
    // -- the torso: lean for mood, breathing, laughing shakes
    R_.torso.rotation.x = s.lean + .008 * Math.sin(t * 1.7 + s.seed) * (1 - .5 * hs) + laugh * .02 * Math.sin(t * 22);
    R_.torso.position.y = TORSO + laugh * .008 * Math.abs(Math.sin(t * 11));
    R_.torso.rotation.z = .01 * Math.sin(t * .8 + s.seed);
  }
  const TORSO = .8;

  // ---- context: where is the player, what is happening around (a few times a second)
  function moodFor(g, s, ctx, now) {
    if (s.evT > 0 && s.ev) return s.ev;
    if (s.drift && s.driftT > 0) return s.drift;
    return s.base;
  }
  function setEvent(s, mood, secs, fast) { s.ev = mood; s.evT = secs; if (fast) s.fast = .6 }
  function context(g, s, ctx, dt, now) {
    if (s.evT > 0) { s.evT -= dt; if (s.evT <= 0) s.ev = null }
    s.driftT -= dt;
    if (s.driftT <= 0) {
      if (s.drift) { s.drift = null; s.driftT = rnd(20, 70) }
      else { s.driftT = rnd(8, 22); const o = DRIFT[s.base]; s.drift = Math.random() < .55 && o ? o[Math.floor(Math.random() * o.length)] : null; if (!s.drift) s.driftT = rnd(15, 50) }
    }
    const ref = s.ref;
    if (s.kind === 'cop') { if (ctx.wanted > 0 && ctx.dist < 70) setEvent(s, 'angry', .8) }
    if (s.kind === 'ped' && ref) {
      if (ref.downT > 0) { if (s.ev !== 'pain') setEvent(s, 'pain', 5.2, true); s.hurt = true }
      else if (s.hurt) { s.hurt = false; setEvent(s, 'scared', 3, true) }
      else if (ctx.wanted > 0 && ctx.dist < 50) { if (s.ev !== 'scared' && s.ev !== 'worried') setEvent(s, ((s.seed * 7) % 1) < .55 ? 'scared' : 'worried', 2.5, true) }
      else if (ctx.pSpeed > 11 && ctx.dist < 11 && ctx.closing && s.cool <= 0) { setEvent(s, 'surprised', 1.3, true); s.cool = 8; s.att = 1; s.attT = 3 }
      else if (ref.hold > Date.now()) { s.talk = Math.max(s.talk, .5); if (s.base !== 'angry' && !s.ev && s.mood === 'neutral') setEvent(s, 'content', 1) }
      else if (ref.need && !s.ev && ctx.dist < 30 && s.base !== 'sad') setEvent(s, ((s.seed * 3) % 1) < .5 ? 'sad' : 'worried', 2)
    }
    if (s.cool > 0) s.cool -= dt;
    s.mood = moodFor(g, s, ctx, now);
  }

  // ---- the registry of people and the main update
  let last = 0, ctxT = 0;
  const _v = new THREE.Vector3();
  function figures() {
    const a = window.gcFigs, out = [];
    for (let i = a.length - 1; i >= 0; i--) { const g = a[i].deref(); if (!g) a.splice(i, 1); else out.push(g) }
    return out;
  }
  function rootOf(g) { let r = g; while (r.parent) r = r.parent; return r }
  function shown(g) { for (let o = g; o; o = o.parent) if (!o.visible) return false; return true }
  function reparent(g, s) {   // hats and glasses ride on the head, coats and ties on the torso (cosmetics are made on the figure root)
    const lo = g.userData.lookObjs; if (!lo) { if (s.lo !== 0) { s.lo = 0; s.sleeved = false } return }
    if (s.loRef === lo && s.lo === lo.length) return;
    s.lo = lo.length; s.loRef = lo; s.sleeved = false;
    const R_ = g.userData.rg;
    for (const q of lo) {
      const o = q[1];
      if (q[0] === g.aL || q[0] === g.aR) s.sleeved = true;
      if (q[0] !== g || !o || o.userData.hd) continue;
      o.userData.hd = 1;
      if (o.position.y > 1.95) { R_.head.add(o); o.position.y -= 1.86; q[0] = R_.head }
      else { R_.torso.add(o); o.position.y -= TORSO; q[0] = R_.torso }
    }
  }
  function update(now) {
    if (window.gcLifeOff) return;
    const dt = Math.min(.06, (now - last) / 1000); if (dt < .002) return; last = now;
    const t = now / 1000, px = P.position.x, pz = P.position.z, camY = (typeof cam !== 'undefined' && cam.position) ? cam.position.y : 1.6;
    const pSpeed = P.userData.lifeSpeed || 0;
    ctxT -= dt; const doCtx = ctxT <= 0; if (doCtx) ctxT = .2;
    const wanted = (typeof POL !== 'undefined' && POL) ? (POL.wanted || 0) : 0;
    // how fast is the player moving (a car counts)
    { const ps = P.userData; if (ps.lpx !== undefined) { const d = Math.hypot(px - ps.lpx, pz - ps.lpz) / dt; ps.lifeSpeed = d < 80 ? lerp(ps.lifeSpeed || 0, d, Math.min(1, dt * 6)) : 0 } ps.lpx = px; ps.lpz = pz }
    for (const g of figures()) {
      const ud = g.userData; if (!ud.rg || !ud.face) continue;
      if (!shown(g)) { const s0 = ud.life; if (s0) s0.px = NaN; continue }
      const e = g.matrixWorld.elements, wx = e[12], wz = e[14], main = rootOf(g) === sc;
      let dist = main ? Math.hypot(wx - px, wz - pz) : 0;
      const s = state(g);
      if (main && dist > 75) { s.px = NaN; continue }
      if (!(s.cool > 0)) s.cool = 0;
      // speed from where the person really is (so every part of the game that moves people gets a real walk)
      if (s.px === s.px) { const d = Math.hypot(wx - s.px, wz - s.pz) / dt; s.v = d > 40 ? 0 : lerp(s.v, d, Math.min(1, dt * 8)) } else s.v = 0;
      s.px = wx; s.pz = wz;
      const moving = s.v > .35;
      s.gw += ((moving ? 1 : 0) - s.gw) * Math.min(1, dt * (moving ? 10 : 8));
      if (s.gw < .01 && !moving) s.gw = 0;
      s.run += ((s.v > 3.4 ? 1 : 0) - s.run) * Math.min(1, dt * 5);
      if (s.gw > .01) s.ph += dt * clamp(.75 + .22 * s.v, .8, 2.3) * TAU;
      s.seated = g.lL.rotation.x < -.7;
      reparent(g, s);
      // where is the player relative to this person
      const yaw = Math.atan2(e[8], e[10]);
      const rel = main ? wrap(Math.atan2(px - wx, pz - wz) - yaw) : 0, headY = (ud.rg.head.matrixWorld.elements[13]) || 1.6;
      const ctx = { dist: main ? dist : 3, rel, pitch: Math.atan2(camY - headY, Math.max(1, dist)), wanted, pSpeed, closing: pSpeed > 6 };
      if (doCtx) {
        if (s.kind === 'ped' && s.ref && (!s.ref.m || s.ref.m !== g)) s.ref = null;
        ctx.closing = pSpeed > 6 && Math.abs(rel) < 2.2;
        context(g, s, ctx, .2, now);
      }
      if (s.kind === 'ped' && s.ref && !(s.ref.downT > 0)) { g.rotation.z = 0; g.position.y = (typeof gH === 'function') ? gH(g.position.x, g.position.z) : g.position.y }   // the walk bounces now, not the whole person
      gait(g, s, dt, t, s.seated);
      face(g, s, dt, t, ctx);
    }
    lodTick(dt, now);
  }

  // ---- street pedestrians: the closest ones become full walking figures
  const NEAR_IN = 26, NEAR_OUT = 34, MAXF = 12;
  const pool = [], promoted = [];
  let lodT = 0;
  const hex = a => new THREE.Color(a[0], a[1], a[2]).getHex();
  function acquire(spec) {
    const c = spec.c, look = spec.look;
    let f = pool.pop();
    if (!f) f = B.make(hex(c.shirt), { skin: hex(c.skin), pants: hex(c.pants), hair: hex(c.hair), look });
    else { f.mat.color.setHex(hex(c.shirt)); f.skinMat.color.setHex(hex(c.skin)); f.pantsMat.color.setHex(hex(c.pants)); f.hairMat.color.setHex(hex(c.hair)); B.restyle(f, look); f.userData.life = null }
    f.visible = true; f.rotation.order = 'YXZ'; return f;
  }
  function release(f) {
    if (f.parent) f.parent.remove(f);
    const R_ = f.userData.rg; for (const l of [f.aL, f.aR, f.lL, f.lR, R_.el.aL, R_.el.aR, R_.kn.lL, R_.kn.lR, R_.ft.lL, R_.ft.lR, R_.head, R_.torso, R_.rig]) l.rotation.set(0, 0, 0);
    R_.rig.position.set(0, 0, 0); f.rotation.set(0, 0, 0); f.position.set(0, 0, 0); f.userData.life = null;
    if (pool.length < 16) pool.push(f);
  }
  function promote(n) {
    const old = n.m, spec = old.geometry.userData.gcSpec, par = old.parent; if (!spec || !par) return;
    const f = acquire(spec);
    f.position.copy(old.position); f.rotation.set(old.rotation.x, old.rotation.y, old.rotation.z); f.scale.setScalar(spec.scale * old.scale.x);
    par.remove(old); par.add(f);
    if (n.mk) { const wy = n.mk.position.y * old.scale.y, ws = old.scale.x; f.add(n.mk); n.mk.position.y = wy / f.scale.y; n.mk.scale.setScalar(ws / f.scale.x) }
    n.lodS = old; n.m = f; n.lodF = f; promoted.push(n);
    const s = state(f, 'ped'); s.kind = 'ped'; s.ref = n; s.px = NaN;
  }
  function demote(n) {
    const f = n.lodF, old = n.lodS; if (!f || !old) return;
    old.position.copy(f.position); old.rotation.set(f.rotation.x, f.rotation.y, 0); old.position.y = (typeof gH === 'function') ? gH(f.position.x, f.position.z) : f.position.y;
    const par = f.parent;
    if (par) { par.add(old) }
    if (n.mk) { old.add(n.mk); n.mk.position.y = 2.2; n.mk.scale.setScalar(1) }
    n.m = old; n.lodF = null; const i = promoted.indexOf(n); if (i >= 0) promoted.splice(i, 1);
    release(f);
  }
  function lodTick(dt, now) {
    lodT -= dt; if (lodT > 0) return; lodT = .3;
    if (typeof peds === 'undefined') return;
    for (let i = promoted.length - 1; i >= 0; i--) {   // people who were removed from the game give their figure back
      const n = promoted[i];
      if (peds.indexOf(n) < 0) { promoted.splice(i, 1); const f = n.lodF; n.lodF = null; if (f) { if (f.userData.face) { /* geometry is tiny; keep it for the next person */ } release(f) } }
    }
    const px = P.position.x, pz = P.position.z, near = [];
    for (const n of peds) {
      if (n.car || n.cop || !n.m || !n.m.parent) continue;
      const d = Math.hypot(n.m.position.x - px, n.m.position.z - pz);
      if (n.lodF) { if (d > NEAR_OUT) demote(n) }
      else if (d < NEAR_IN && n.m.isMesh && n.m.geometry && n.m.geometry.userData.gcSpec) near.push([d, n]);
    }
    near.sort((a, b) => a[0] - b[0]);
    for (const [d, n] of near) { if (promoted.length >= MAXF) break; promote(n) }
  }

  // ---- hook in just before each frame is drawn (all game logic has moved everybody by then)
  const _render = R.render.bind(R);
  let failed = 0;
  R.render = function (a, b) {
    if (a === sc) { try { update(performance.now()) } catch (e) { if (failed++ < 3) console.warn('gcLife', e) } }
    return _render(a, b);
  };
  // the old per-limb walk calls are replaced by the real gait above (it reads how fast the person actually moves)
  try { walk = function () {} } catch (e) {}

  window.gcLife = {
    moods: Object.keys(EXPR),
    setMood(g, mood, secs) { const s = state(g); if (!EXPR[mood]) return; setEvent(s, mood, secs || 5, true); s.mood = mood },
    getMood(g) { const s = g && g.userData && g.userData.life; return s ? s.mood : null },
    talk(g, secs) { state(g).talk = secs || 3 },
    count() { return { figures: figures().length, walkers: promoted.length } }
  };
})();
