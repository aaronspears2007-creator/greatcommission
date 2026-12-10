// ================= v195 ENGINE SOUNDS: every vehicle model has its own engine voice =================
// Before this, every car, bike and jet ski used the same single buzz. Now each model has its own synthesized engine (WebAudio, no files):
// sedan = smooth 4-cylinder, hatchback = buzzy 3-cylinder, pickup = deep V8 rumble, sports car = high-revving growl that crackles when you lift off.
// motorbikes: small 2-stroke ring, parallel twin, cruiser V-twin "potato" lope, sport bike 4-cylinder wail. Jet skis: 2-stroke + water spray.
// Electric scooters: a rising electric whine. Bicycles and planes keep their old sound. Pitch follows the gear RPM (window.gcRpm), so shifting is audible.
// Tuning: PROFILES below (fm = firing pulses per crankshaft turn, idle/red = RPM range, A/B = oscillator [wave, harmonic, mix], drive = growl, lp = filter [base, range] Hz, vol = loudness).
// Needs window.gcAudio() from 24-sound-effects.js (the shared audio context). Sound on/off and Effects volume apply automatically.
(() => {
  const PROFILES = {
    'car.mini':    {fm:1.5, idle:900,  red:6500,  A:['sawtooth',1,.5],   B:['square',2,.18,6],    sub:.2,  drive:.1,  lp:[520,2000],  noise:[900,.7,.012,0],   lope:[0,0],     vol:.085, crank:1},
    'car.std':     {fm:2,   idle:800,  red:6000,  A:['sawtooth',1,.5],   B:['square',1,.22,5],    sub:.32, drive:0,   lp:[340,1500],  noise:[600,.6,.010,0],   lope:[0,0],     vol:.09,  crank:1},
    'car.pickup':  {fm:4,   idle:600,  red:4500,  A:['sawtooth',1,.55],  B:['sawtooth',.5,.4,9], sub:.5,  drive:.45, lp:[230,1000],  noise:[400,.7,.012,0],   lope:[.32,7],   vol:.125, crank:1},
    'car.sports':  {fm:4,   idle:1000, red:8500,  A:['sawtooth',1,.45],  B:['sawtooth',2,.34,3], sub:.18, drive:.9,  lp:[900,5200],  noise:[2600,.8,.03,0],   lope:[.06,11],  vol:.15,  crank:1, crackle:1},
    'moto.mini':   {fm:1,   idle:1800, red:9000,  A:['square',1,.38],    B:['sawtooth',2,.3,8],  sub:.05, drive:.25, lp:[1100,3600], noise:[3000,.8,.03,0],   lope:[0,0],     vol:.08,  crank:1},
    'moto.std':    {fm:1,   idle:1200, red:9000,  A:['sawtooth',1,.5],   B:['square',2,.24,6],    sub:.15, drive:.3,  lp:[650,3200],  noise:[1800,.7,.02,0],   lope:[.08,9],   vol:.1,   crank:1},
    'moto.cruiser':{fm:1,   idle:900,  red:5500,  A:['sawtooth',1,.55],  B:['sawtooth',.5,.4,7], sub:.45, drive:.5,  lp:[260,1300],  noise:[500,.8,.015,0],   lope:[.42,5],   vol:.125, crank:1},
    'moto.sport':  {fm:2,   idle:1400, red:13500, A:['sawtooth',1,.42],  B:['sawtooth',3,.3,4],  sub:.08, drive:.6,  lp:[1400,7500], noise:[3800,.9,.035,0],   lope:[0,0],     vol:.12,  crank:1},
    'ski.mini':    {fm:1.5, idle:1800, red:7500,  A:['sawtooth',1,.4],   B:['square',2,.2,10],   sub:.1,  drive:.2,  lp:[700,2500],  noise:[1300,.6,.04,.1],  lope:[.1,13],   vol:.08,  crank:1},
    'ski.std':     {fm:1.5, idle:1800, red:8000,  A:['sawtooth',1,.45],  B:['square',2,.22,8],   sub:.14, drive:.3,  lp:[750,2800],  noise:[1300,.6,.05,.12], lope:[.1,13],   vol:.1,   crank:1},
    'ski.race':    {fm:2,   idle:2200, red:9500,  A:['sawtooth',1,.42],  B:['sawtooth',2,.34,5], sub:.1,  drive:.6,  lp:[1000,4200], noise:[1700,.7,.06,.16], lope:[.05,15],  vol:.13,  crank:1},
    'scoot.std':   {elec:1, whine:[260,1100,.9,.28], noise:[2200,.8,.006,0], vol:.04,  crank:0},
    'scoot.pro':   {elec:1, whine:[340,1500,.9,.36], noise:[2400,.8,.008,0], vol:.05,  crank:0}
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const curves = {};
  function curve(drive) { // soft clipping, more drive = more growl
    const k = Math.round(drive * 40), key = k;
    if (curves[key]) return curves[key];
    const n = 512, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i * 2 / (n - 1) - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
    return curves[key] = c;
  }
  const profileOf = v => v ? (PROFILES[v.t + '.' + (v.model || 'std')] || PROFILES[v.t + '.std'] || null) : null;

  // ---- the voice: oscillators -> growl -> filter -> lope -> out, plus noise, whine and crackle paths
  function build(A) {
    const ac = A.ac, out = ac.createGain();
    out.gain.value = 0; out.connect(A.master);
    const osc = (type, f) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; return o; };
    const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
    const a = osc('sawtooth', 50), b = osc('sawtooth', 50), s = osc('sine', 25), ga = gain(0), gb = gain(0), gs = gain(0);
    const bus = gain(1), sh = ac.createWaveShaper(), lp = ac.createBiquadFilter(), amp = gain(1);
    lp.type = 'lowpass'; lp.frequency.value = 400; lp.Q.value = .8;
    a.connect(ga); b.connect(gb); s.connect(gs); ga.connect(bus); gb.connect(bus); gs.connect(bus);
    bus.connect(sh); sh.connect(lp); lp.connect(amp); amp.connect(out);
    const lfo = osc('sine', 6), lfoD = gain(0); lfo.connect(lfoD); lfoD.connect(amp.gain);
    const nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nbuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ac.createBufferSource(); ns.buffer = nbuf; ns.loop = true;
    const nf = ac.createBiquadFilter(), gn = gain(0); nf.type = 'bandpass'; nf.frequency.value = 1500; nf.Q.value = .7;
    ns.connect(nf); nf.connect(gn); gn.connect(out);
    const cs = ac.createBufferSource(); cs.buffer = nbuf; cs.loop = true; cs.playbackRate.value = 1.3;
    const cf = ac.createBiquadFilter(), gc = gain(0); cf.type = 'highpass'; cf.frequency.value = 1400;
    cs.connect(cf); cf.connect(gc); gc.connect(out);
    const w1 = osc('sine', 300), w2 = osc('sine', 600), gw1 = gain(0), gw2 = gain(0);
    w1.connect(gw1); w2.connect(gw2); gw1.connect(out); gw2.connect(out);
    [a, b, s, lfo, ns, cs, w1, w2].forEach(n => n.start());
    return {ac, out, a, b, s, ga, gb, gs, sh, lp, amp, lfo, lfoD, nf, gn, cf, gc, w1, w2, gw1, gw2, key: ''};
  }

  // pick the waves, mixes and growl for a model (jumps straight to them, so a new vehicle sounds right at once)
  function setProfile(V, key, P) {
    V.key = key; const t = V.ac.currentTime;
    if (P.elec) {
      [V.ga, V.gb, V.gs].forEach(g => g.gain.setValueAtTime(0, t)); V.sh.curve = curve(0); return;
    }
    V.a.type = P.A[0]; V.b.type = P.B[0];
    V.ga.gain.setValueAtTime(P.A[2], t); V.gb.gain.setValueAtTime(P.B[2], t); V.gs.gain.setValueAtTime(P.sub, t);
    V.b.detune.setValueAtTime(P.B[3], t);
    V.sh.curve = curve(P.drive); // drive 0 = a straight line, no growl
    V.nf.frequency.setValueAtTime(P.noise[0], t); V.nf.Q.setValueAtTime(P.noise[1], t);
  }

  // one step of smoothing: state = {rpm (actual), norm 0..1, load 0..1, speed 0..1, on}
  function apply(V, P, st, t, tc) {
    const set = (p, v) => p.setTargetAtTime(v, t, tc);
    if (!P || !st.on) {
      set(V.out.gain, 0); set(V.gw1.gain, 0); set(V.gw2.gain, 0); set(V.gn.gain, 0); return;
    }
    const level = P.vol * (.3 + .45 * st.norm + .25 * st.load);
    if (P.elec) {
      const base = P.whine[0] + P.whine[1] * st.norm;
      set(V.w1.frequency, base); set(V.w2.frequency, base * 2.01);
      set(V.gw1.gain, P.whine[2] * (.25 + .75 * st.norm)); set(V.gw2.gain, P.whine[3] * (.1 + .9 * st.norm));
      set(V.gn.gain, P.noise[2] * st.speed * 4); set(V.out.gain, P.vol * (st.speed > .01 || st.load > .1 ? 1 : .35));
      set(V.amp.gain, 1); set(V.lfoD.gain, 0); set(V.ga.gain, 0); set(V.gb.gain, 0); set(V.gs.gain, 0);
      return;
    }
    const fire = Math.max(8, st.rpm / 60 * P.fm), n = st.norm;
    set(V.a.frequency, fire * P.A[1]); set(V.b.frequency, fire * P.B[1]); set(V.s.frequency, fire * .5);
    set(V.lp.frequency, P.lp[0] + P.lp[1] * (.15 + .85 * n) * (.55 + .45 * st.load));
    // idle lope: engine pulses are uneven at low RPM and smooth out as it revs
    const depth = P.lope[0] * clamp(1 - n * 1.4, 0, 1);
    set(V.amp.gain, 1 - depth); set(V.lfoD.gain, depth); set(V.lfo.frequency, P.lope[1] * (1 + n * 2.5));
    set(V.gw1.gain, 0); set(V.gw2.gain, 0);
    set(V.gn.gain, P.noise[2] * (.4 + .6 * n * st.load) + P.noise[3] * st.speed * .3);
    set(V.out.gain, level);
  }

  // exhaust pops for a sports car lifting off the throttle at high RPM
  function pop(V, t) {
    V.gc.gain.cancelScheduledValues(t); V.gc.gain.setValueAtTime(.28, t); V.gc.gain.exponentialRampToValueAtTime(.001, t + .06);
  }

  // ---- the game loop hook
  let V = null, lastDrv = null, prevSp = 0, prevT = 0, rpmS = 0, loadS = 0, crank = 0, pops = 0, nowT = 0, ready = false;
  function maxSpeed(v) { try { return (window.GARAGE ? GARAGE.eff(v.t) : VS[v.t]).max; } catch (e) { return 30; } }
  function tick() {
    try {
      const A = window.gcAudio && window.gcAudio();
      if (!A || !A.ac) return;
      if (!V || V.ac !== A.ac) { V = build(A); ready = true; window.gcEngineNew = true; }
      const ac = A.ac, t = ac.currentTime, now = performance.now(), dt = clamp((now - prevT) / 1000 || .06, .02, .3); prevT = now; nowT += dt;
      const dv = typeof drv !== 'undefined' ? drv : null;
      const quiet = (typeof paused !== 'undefined' && paused) || (typeof over !== 'undefined' && over === true);
      let P = dv ? profileOf(dv) : null;
      const dead = !!dv && ((dv.t !== 'plane' && dv.fuel != null && dv.fuel <= 0) || (dv.t === 'scoot' && dv.batt != null && dv.batt <= 0));
      const on = !!(P && !quiet && !dead && !dv.crashed);
      if (dv !== lastDrv) { lastDrv = dv; if (P) { crank = P.crank ? .9 : .35; rpmS = P.idle || 0; loadS = 0; pops = 0 } prevSp = dv ? Math.abs(dv.v || 0) : 0 }
      if (!P) { apply(V, null, {on: false}, t, .12); return; }
      const key = dv.t + '.' + (dv.model || 'std');
      if (V.key !== key) setProfile(V, key, P);
      const sp = Math.abs(dv.v || 0), acc = (sp - prevSp) / dt; prevSp = sp;
      const mx = maxSpeed(dv), speed = clamp(sp / (mx * 1.1), 0, 1);
      let norm = window.gcRpm ? window.gcRpm(dv) : null; if (norm == null) norm = speed; norm = clamp(norm, 0, 1);
      const loadT = acc > .5 ? clamp(.35 + acc / 12, 0, 1) : acc < -1.5 ? 0 : .25, was = loadS;
      loadS += (loadT - loadS) * (1 - Math.exp(-dt * 8));
      let rpmT = P.elec ? 0 : P.idle + (P.red - P.idle) * norm + Math.sin(nowT * 2.3) * (P.idle || 0) * .015;
      if (crank > 0) { // starter, then the engine catches and blips
        crank -= dt;
        if (!P.elec) rpmT = crank > .45 ? 220 : P.idle * (1 + .9 * clamp(crank / .45, 0, 1));
      }
      rpmS += (rpmT - rpmS) * (1 - Math.exp(-dt * (rpmT > rpmS ? 9 : 4)));
      if (P.crackle && was > .45 && loadT < .1 && norm > .5 && pops <= 0) pops = 3 + Math.floor(Math.random() * 3);
      if (pops > 0 && Math.random() < .55) { pop(V, t); pops--; }
      const crankNow = crank > .45 && !P.elec;
      apply(V, P, {on, rpm: rpmS, norm: crankNow ? 0 : norm, load: crankNow ? .9 : loadS, speed}, t, .06);
      if (P.elec && crank > 0) { V.w1.frequency.setTargetAtTime(160 + (1 - crank / .35) * 140, t, .05); } // soft power-up chirp
    } catch (e) { /* sound must never break the game */ }
  }
  setInterval(tick, 60);
  window.gcEngineVoices = {PROFILES, build, setProfile, apply, profileOf}; // used by tests
})();
