// v252: bodies are jointed (knees, elbows, waist, neck) with a live face (blink, gaze, moods): see "v252 JOINTS" and "v252 FACE" below and 114-living-people.js
// ================= v245 REALISTIC PEOPLE: one human body for everybody (v246: boy or girl, hairstyles, clothes; v247: arms joined to the torso; v248: whole body reshaped; v249: new hair; v251: simpler body again, no bust/muscle/finger/elbow details) =================
// Every person in the game (you, other players, pedestrians, church members, restaurant staff, police on foot, jail guards,
// cashiers, tellers, bikers, jet ski riders) is built from THIS one body. Only clothes and colours differ, never the shape.
// v246: a body can be a boy ('m') or a girl ('f') and wear a hairstyle, a top and a bottom (see LISTS). Everybody who does not pick
// a look is the same boy as before (short hair, long-sleeve shirt, long pants).
// Loaded right after three.js, before bundle-01. Units match the old man(): about 2.35 tall, scaled by .72 in the game.
//   gcBody.make(shirtHex, {pants, skin, hair, shoe, cap, look})  -> THREE.Group, same API as the old man():
//        .aL .aR (arm pivots) .lL .lR (leg pivots, children[1] = shoe) .mat (shirt) .skinMat .pantsMat .hairMat .shoeMat
//   gcBody.restyle(group, look, {ride})  -> change the look of a figure made by make() (colours and wardrobe items stay)
//   gcBody.staticGeo({skin,shirt,pants,hair,shoe,cap}, scale, {sit, at, look}) -> one merged vertex-coloured geometry (pedestrians,
//        officers, vehicle riders). Colours are [r,g,b] 0..1. Needs a THREE.MeshLambertMaterial({vertexColors:true}).
//   gcBody.merge(listOfGeos) -> merge geometries that have position + normal (+ optional color)
//   gcBody.norm(look) / gcBody.LISTS / gcBody.randomLook(sex) -> look = {sex:'m'|'f', hair, top, bot}
(() => {
  if (typeof THREE === 'undefined') return;
  const T = THREE, PI = Math.PI;
  const PIV_M = { aL: [-.385, 1.68, 0], aR: [.385, 1.68, 0], lL: [-.15, .8, 0], lR: [.15, .8, 0] };
  const PIV_F = { aL: [-.345, 1.68, 0], aR: [.345, 1.68, 0], lL: [-.15, .8, 0], lR: [.15, .8, 0] };
  const pivOf = look => look.sex === 'f' ? PIV_F : PIV_M;

  // ---- the looks you can pick (first entry of each list is the default for that sex)
  const LISTS = {
    hair: { m: ['short', 'buzz', 'spiky', 'curly', 'afro', 'shaggy'], f: ['long', 'ponytail', 'pigtails', 'bob', 'bun', 'braid', 'pixie'] },
    top: { m: ['long', 'tee', 'polo', 'hoodie', 'sweater'], f: ['long', 'tee', 'blouse', 'hoodie', 'sweater', 'dress', 'gown'] },
    bot: { m: ['long', 'shorts', 'cargo'], f: ['long', 'shorts', 'skirt', 'maxi', 'leggings'] }
  };
  const pickOf = (list, v) => list.indexOf(v) >= 0 ? v : list[0];
  function norm(l) {
    l = l || {}; const sex = l.sex === 'f' ? 'f' : 'm';
    return { sex, hair: pickOf(LISTS.hair[sex], l.hair), top: pickOf(LISTS.top[sex], l.top), bot: pickOf(LISTS.bot[sex], l.bot) };
  }
  const dressy = l => l.top === 'dress' || l.top === 'gown';
  const keyOf = (l, capOn) => l.sex + '|' + l.hair + '|' + l.top + '|' + (dressy(l) ? '-' : l.bot) + (capOn ? '|c' : '');
  // on a bike or jet ski nobody wears a skirt or dress
  function rideSafe(l) { l = norm(l); const o = { sex: l.sex, hair: l.hair, top: l.top, bot: l.bot }; if (dressy(l)) o.top = 'tee'; if (o.bot === 'skirt' || o.bot === 'maxi') o.bot = 'long'; return o }
  function randomLook(sex) {
    const r = a => a[Math.floor(Math.random() * a.length)]; const s = sex === 'f' || sex === 'm' ? sex : (Math.random() < .5 ? 'm' : 'f');
    return norm({ sex: s, hair: r(LISTS.hair[s]), top: r(LISTS.top[s]), bot: r(LISTS.bot[s]) });
  }

  // v247: the shoulders are broad and reach out to where the arms hang, so each arm joins the torso (no gap, no puffy shoulder pads)
  const PM = [[.300, .96], [.292, 1.04], [.276, 1.14], [.272, 1.24], [.292, 1.36], [.326, 1.50], [.346, 1.60], [.350, 1.67], [.330, 1.73], [.275, 1.785], [.15, 1.82], [.11, 1.83]];
  const PF = [[.305, .96], [.292, 1.04], [.266, 1.14], [.248, 1.24], [.262, 1.36], [.288, 1.50], [.310, 1.60], [.322, 1.67], [.304, 1.73], [.255, 1.785], [.145, 1.82], [.11, 1.83]];

  // ---- every part of the body, in standing pose, in world units. lo = fewer polygons (for crowds)
  function defs(capOn, lo, look) {
    look = norm(look);
    const out = [], F = look.sex === 'f', top = look.top, hs = look.hair, dr = dressy(look), bot = dr ? 'none' : look.bot;
    const seg = n => lo ? Math.max(5, Math.round(n * .55)) : n;
    let HEAD = false;   // v252: everything from the skull to the cap belongs to the 'head' limb so the head can turn, nod and tilt on its own
    const add = (role, limb, geo, x, y, z, s, r, sub, bd) => {
      if (HEAD && limb === 'body') limb = 'head';
      if (s) geo.scale(s[0], s[1], s[2]);
      if (r) { if (r[0]) geo.rotateX(r[0]); if (r[1]) geo.rotateY(r[1]); if (r[2]) geo.rotateZ(r[2]) }
      geo.translate(x, y, z);
      if (bd) { geo.translate(0, -bd[0], 0); geo.rotateX(bd[1]); geo.translate(0, bd[0], 0) }   // bend about the elbow
      out.push({ role, limb, sub: sub || '', geo });
    };
    const cyl = (a, b, h, n) => new T.CylinderGeometry(a, b, h, seg(n || 10), 1, false);
    const sph = (n, m) => new T.SphereGeometry(1, seg(n || 10), seg(m || 8));
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);
    const tor = (r, t, n) => new T.TorusGeometry(r, t, 6, seg(n || 14));
    const chunky = top === 'hoodie' || top === 'sweater', tz = chunky ? 1.07 : 1;
    const AW = F ? .9 : 1, DZ = .78, HZ = .8;   // arm width; torso depth (a real chest is about 2/3 as deep as it is wide); hip depth
    const PR = F ? PF : PM;
    const rz = y => { let r = PR[0][0]; for (let i = 1; i < PR.length; i++) if (y <= PR[i][1]) { const a = PR[i - 1], b = PR[i], t = Math.max(0, (y - a[1]) / (b[1] - a[1])); r = a[0] + (b[0] - a[0]) * t; break } return r * DZ * tz };   // how far the shirt sticks out in front at height y

    // torso: a shaped shirt (narrow waist, broad chest, sloping shoulders), collar, neck
    const prof = PR.map(p => new T.Vector2(p[0], p[1]));
    add('shirt', 'body', new T.LatheGeometry(prof, seg(16)), 0, 0, 0, [(F ? 1 : 1.03) * tz, 1, DZ * tz]);
    if (top === 'polo') {
      add('white', 'body', tor(.135, .036), 0, 1.815, 0, [1, 1, .95], [PI / 2, 0, 0]);
      add('white', 'body', box(.035, .2, .012), 0, 1.69, rz(1.69) + .002);
      add('dark', 'body', box(.02, .02, .008), 0, 1.74, rz(1.74) + .01); add('dark', 'body', box(.02, .02, .008), 0, 1.64, rz(1.64) + .01);
    } else if (top === 'sweater') {
      add('shirt', 'body', cyl(.128, .135, .13, 12), 0, 1.835, 0);
      add('white', 'body', tor((F ? .298 : .296) * (F ? 1 : 1.03) * tz, .032), 0, .985, 0, [1, 1, DZ * tz], [PI / 2, 0, 0]);
    } else if (top === 'hoodie') {
      add('shirt', 'body', sph(10, 8), 0, 1.82, -.15, [.21, .13, .15]);   // hood bunched behind the neck
      add('white', 'body', tor(.115, .018), 0, 1.835, 0, [1, 1, .95], [PI / 2, 0, 0]);
      for (const s of [-1, 1]) add('white', 'body', cyl(.012, .012, .24, 5), s * .05, 1.58, rz(1.58) + .006);
          } else if (top === 'blouse') {
      add('white', 'body', tor(.14, .04), 0, 1.815, 0, [1, 1, .95], [PI / 2, 0, 0]);
      for (const s of [-1, 1]) add('pants', 'body', box(.11, .06, .03), s * .06, 1.72, rz(1.72) + .004, null, [0, 0, s * .45]);
      add('pants', 'body', sph(6, 5), 0, 1.72, rz(1.72) + .008, [.035, .035, .03]);
    } else if (top === 'gown') {
      add('white', 'body', tor(.13, .034), 0, 1.82, 0, [1, 1, .95], [PI / 2, 0, 0]);
    } else {
      add('shirt', 'body', tor(.125, .028), 0, 1.825, 0, [1, 1, .95], [PI / 2, 0, 0]);
    }
    add('skin', 'body', cyl(F ? .086 : .1, F ? .1 : .116, .2, 10), 0, 1.84, -.025);

    // hips and what covers them
    const belted = bot === 'long' || bot === 'shorts' || bot === 'cargo';
    if (!(bot === 'none' || bot === 'skirt' || bot === 'maxi')) add('pants', 'body', cyl(F ? .315 : .3, F ? .29 : .275, belted ? .26 : .34, 14), 0, belted ? .78 : .8, 0, [1.02, 1, HZ]);   // no belt: reach up to the shirt hem
    if (belted) {
      add('belt', 'body', cyl(F ? .32 : .305, F ? .32 : .305, .07, 14), 0, .93, 0, [1.02, 1, HZ + .02]);
      add('gold', 'body', box(.07, .06, .02), 0, .93, (F ? .32 : .305) * (HZ + .02) + .004);
    }
    if (bot === 'skirt') add('pants', 'body', cyl(.29, .45, .54, 16), 0, .7, 0, [1.02, 1, HZ]);
    if (bot === 'maxi') add('pants', 'body', cyl(.29, .52, .88, 16), 0, .54, 0, [1.02, 1, HZ + .02]);
    if (top === 'dress') add('shirt', 'body', cyl(.29, .47, .56, 16), 0, .7, 0, [1.02, 1, HZ]);
    if (top === 'gown') add('shirt', 'body', cyl(.29, .54, .9, 16), 0, .53, 0, [1.02, 1, HZ + .03]);
    if (dr) add('pants', 'body', cyl(.312, .312, .07, 16), 0, 1.0, 0, [1.02, 1, HZ + .02]);   // sash in the "pants" colour

    // head: egg shape, jaw, ears, nose, eyes (white + iris), brows, mouth
    HEAD = true;
    add('skin', 'body', sph(16, 12), 0, 2.05, 0, [.245, .29, .265]);
    add('skin', 'body', sph(8, 6), 0, 2.0, .248, [.03, .048, .035]);
    if (!lo) {
      // v252: eyes, lids, brows and mouth are NOT baked in here any more: makeFace() builds them as moving parts (blink, gaze, moods)
      for (const s of [-1, 1]) add('skin', 'body', sph(8, 6), s * .243, 2.03, -.01, [.02, .05, .035]);   // ears
      if (hs === 'short' || hs === 'spiky' || hs === 'curly' || hs === 'shaggy') add('hair', 'body', sph(10, 8), 0, 1.96, -.19, [.2, .16, .12]);   // hair at the back of the neck
    } else {
      for (const s of [-1, 1]) { add('dark', 'body', box(.05, .035, .02), s * .095, 2.085, .245); add('hair', 'body', box(.085, .016, .02), s * .095, 2.145, .232) }
    }
    if (lo) add('mouth', 'body', F ? box(.11, .02, .016) : box(.1, .013, .014), 0, 1.92, .236);

    // hair (v249): a scalp shell for the shape, then (not in crowd figures) tapered locks for a real hairline, bangs, sideburns and flowing ends
    const cap = (sx, sy, sz, y, z, tilt) => add('hair', 'body', new T.SphereGeometry(1, seg(16), seg(10), 0, PI * 2, 0, 1.66), 0, y || 2.075, z == null ? -.025 : z, [sx, sy, sz], [tilt == null ? -.515 : tilt, 0, 0]);
    const ell = (x, y, z, sx, sy, sz, r, role) => add(role || 'hair', 'body', sph(10, 8), x, y, z, [sx, sy, sz], r);
    const tie = (x, y, z, r) => ell(x, y, z, r, r, r, null, 'gold');
    let sd = 7 + hs.length * 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const hpt = (a, e, k) => [.245 * k * Math.cos(e) * Math.sin(a), 2.05 + .29 * k * Math.sin(e), .265 * k * Math.cos(e) * Math.cos(a)];   // a point on the head: a = round (0 front), e = up
    const lock = (p, d, len, r0, r1, role) => {   // one tapered lock of hair from p, going in direction d
      const g = new T.CylinderGeometry(r0, r1, len, 5, 1, false), dv = new T.Vector3(d[0], d[1], d[2]).normalize();
      g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), dv)));
      add(role || 'hair', 'body', g, p[0] + dv.x * len / 2, p[1] + dv.y * len / 2, p[2] + dv.z * len / 2);
    };
    const chain = (pts, r0, r1, role) => { const n = pts.length - 1; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]), ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n; lock(a, d, L, ra, rb, role); ell(b[0], b[1], b[2], rb * 1.04, rb * 1.04, rb * 1.04, null, role) } };
    const burns = (len, r) => { for (const s of [-1, 1]) lock([s * .232, 2.12, .06], [s * .03, -1, .06], len || .15, r || .04, .018) };   // sideburns
    const fringe = (kind, len, n) => {   // bangs along the front hairline
      n = n || 9;
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) * 2 - 1) * 1.05, p = hpt(a, .84, 1.06); let dx;
        if (kind === 'side') dx = .55 * (1 - .3 * Math.abs(a)) + (rnd() - .5) * .22; else if (kind === 'part') dx = (a < 0 ? -1 : 1) * (.25 + Math.abs(a) * .5); else dx = (rnd() - .5) * .12;
        lock(p, [dx, -1, .3], len * (.8 + rnd() * .4), .052, .016);
      }
    };
    const nape = (len, n, r) => { for (let i = 0; i < n; i++) { const a = PI + (i / (n - 1) * 2 - 1) * .85, p = hpt(a, -.18, 1.04); lock(p, [Math.sin(a) * .3, -1, -.2], len * (.85 + rnd() * .3), r || .055, .02) } };
    const spike = (p, d, len, r) => lock(p, d, len, r || .06, .004);
    switch (hs) {
      case 'buzz':
        cap(.255, .298, .278);
        if (!lo) burns(.12, .034);
        break;
      case 'spiky': {
        cap(.262, .305, .29);
        for (const p of [[0, 2.36, 0, 0, 0], [.12, 2.34, .04, .15, -.4], [-.12, 2.34, .04, .15, .4], [.1, 2.33, -.12, -.3, -.3], [-.1, 2.33, -.12, -.3, .3], [0, 2.33, .15, .5, 0], [0, 2.29, -.2, -.6, 0], [.2, 2.26, -.03, 0, -.7], [-.2, 2.26, -.03, 0, .7]])
          add('hair', 'body', new T.ConeGeometry(.065, .22, seg(5)), p[0], p[1], p[2], null, [p[3], 0, p[4]]);
        if (!lo) {
          for (let i = 0; i < 7; i++) { const a = -.95 + i * .32, p = hpt(a, .86, 1.04); spike(p, [Math.sin(a) * .5, .45, .85], .17 + rnd() * .05, .05) }   // gelled front spikes
          for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, p = hpt(a, .5, 1.03); spike(p, [Math.sin(a) * 1.1, .85, Math.cos(a) * 1.1], .16 + rnd() * .06, .055) }   // spikes all round
          burns(.12, .034);
        }
        break;
      }
      case 'curly': {
        cap(.272, .315, .298);
        for (const ti of [0, .55, 1.0, 1.35]) {
          const n = ti === 0 ? 1 : ti < .7 ? 5 : ti < 1.1 ? 8 : 10;
          for (let k = 0; k < n; k++) {
            const ph = PI * 2 * k / n + ti, x = Math.sin(ti) * Math.cos(ph) * .29, y = 2.06 + Math.cos(ti) * .325, z = -.03 + Math.sin(ti) * Math.sin(ph) * .31;
            if (z > .1 && y < 2.27) continue;
            ell(x, y, z, .085, .085, .085);
          }
        }
        if (!lo) {
          for (let k = 0; k < 26; k++) { const a = rnd() * PI * 2, e = .05 + rnd() * 1.15, p = hpt(a, e, 1.2), r = .05 + rnd() * .03; if (Math.cos(a) > .3 && e < .8) continue; ell(p[0], p[1], p[2], r, r, r) }   // small tight curls between the big ones
          for (let i = 0; i < 6; i++) { const a = -.8 + i * .32, p = hpt(a, .86, 1.07), r = .05 + rnd() * .014; ell(p[0], p[1] - .02, p[2], r, r, r) }   // curls on the forehead
          for (let i = 0; i < 7; i++) { const a = PI + (i / 6 * 2 - 1) * .9, p = hpt(a, -.16, 1.1), r = .06; ell(p[0], p[1], p[2], r, r, r) }   // curls at the neck
          burns(.1, .04);
        }
        break;
      }
      case 'afro':
        add('hair', 'body', sph(18, 12), 0, 2.22, -.16, [.4, .38, .38]);
        if (!lo) {
          for (let k = 0; k < 70; k++) {   // coils all over the surface
            const a = rnd() * PI * 2, e = -.15 + rnd() * 1.4, u = [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)], r = .05 + rnd() * .02;
            if (u[2] > .55 && u[1] < .6) continue;
            ell(u[0] * .4, 2.22 + u[1] * .38, -.16 + u[2] * .38, r, r, r);
          }
          for (let i = 0; i < 7; i++) { const a = -.9 + i * .3, p = hpt(a, .95, 1.07); ell(p[0], p[1] + .01, p[2] - .02, .05, .05, .05) }   // soft hairline
        }
        break;
      case 'shaggy': {
        cap(.272, .312, .3);
        ell(0, 1.99, -.15, .26, .15, .14);
        for (const s of [-1, 1]) ell(s * .25, 2.04, -.01, .045, .1, .12);
        ell(.07, 2.2, .2, .17, .045, .09, [0, 0, -.2]);
        if (!lo) {
          fringe('side', .17, 11); burns(.17, .042); nape(.17, 7, .055);
          for (let i = 0; i < 6; i++) { const a = rnd() * PI * 2, p = hpt(a, .95, 1.04); lock(p, [Math.sin(a) * .9, 1, Math.cos(a) * .9], .1 + rnd() * .05, .05, .015) }   // messy tufts on top
        }
        break;
      }
      case 'long': {
        cap(.27, .31, .295);
        ell(0, 1.64, -.27, .29, .6, .125);
        for (const s of [-1, 1]) ell(s * .245, 1.9, .02, .05, .2, .11);
        if (!lo) {
          fringe('part', .24, 11);
          for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lock([s * (.245 + i * .004), 2.12 - i * .02, .06 + i * .04], [s * (.08 - i * .02), -1, .18], .62 - i * .06, .062, .03);   // long strands falling over the shoulders in front
          for (let i = 0; i < 9; i++) { const x = (i / 8 * 2 - 1) * .27, f = Math.abs(x) / .27; lock([x, 1.98, -.265], [x * .6, -1, -.14], .62 + (1 - f) * .1, .06, .028) }   // down the back
        }
        break;
      }
      case 'ponytail': {
        cap(.268, .31, .295);
        tie(0, 2.17, -.285, .045); ell(0, 1.86, -.37, .085, .33, .085, [.28, 0, 0]);
        if (!lo) {
          chain([[0, 2.17, -.285], [0, 2.02, -.39], [0, 1.82, -.43], [0, 1.6, -.4], [.04, 1.44, -.34]], .09, .03);
          chain([[.04, 2.17, -.28], [.05, 2.0, -.38], [.07, 1.8, -.42], [.09, 1.56, -.37]], .05, .02);
          chain([[-.04, 2.17, -.28], [-.05, 2.0, -.38], [-.07, 1.8, -.42], [-.09, 1.58, -.37]], .05, .02);
          fringe('side', .17, 9); burns(.2, .042);
        }
        break;
      }
      case 'pigtails': {
        cap(.268, .31, .295);
        for (const s of [-1, 1]) { tie(s * .285, 2.1, -.07, .042); ell(s * .33, 1.84, -.08, .08, .3, .08, [0, 0, s * .12]) }
        if (!lo) {
          for (const s of [-1, 1]) {
            chain([[s * .285, 2.1, -.07], [s * .34, 1.95, -.08], [s * .37, 1.75, -.07], [s * .36, 1.55, -.04], [s * .31, 1.43, .0]], .075, .03);
            ell(s * .3, 1.42, .02, .05, .05, .05);   // curled end
          }
          fringe('straight', .1, 9);
        }
        break;
      }
      case 'bob': {
        cap(.275, .315, .3);
        add('hair', 'body', new T.SphereGeometry(1, seg(16), seg(12), PI * .86, PI * 1.28, 0, 2.2), 0, 2.0, -.03, [.3, .37, .315]);
        if (!lo) {
          fringe('straight', .11, 11);
          for (let i = 0; i < 13; i++) { const a = PI * .5 + i / 12 * PI * 2 * .0 + (i / 12) * PI - PI * .0, p = hpt(a, -.05, 1.12); lock(p, [-Math.sin(a) * .25, -1, -Math.cos(a) * .05], .3, .06, .04) }   // chin-length layers, flicking in
          for (const s of [-1, 1]) lock([s * .27, 1.98, .05], [-s * .2, -1, .1], .22, .05, .035);
        }
        break;
      }
      case 'bun': {
        cap(.268, .31, .295);
        ell(0, 2.4, -.1, .14, .13, .14); tie(0, 2.32, -.1, .09);
        if (!lo) {
          add('gold', 'body', new T.TorusGeometry(.12, .02, 5, 12), 0, 2.31, -.1, null, [PI / 2, 0, 0]);   // hair band
          add('hair', 'body', new T.TorusGeometry(.1, .035, 6, 14), 0, 2.45, -.1, null, [PI / 2 - .3, 0, 0]);   // twist in the bun
          fringe('part', .18, 9); burns(.18, .04);
          for (const s of [-1, 1]) lock([s * .1, 2.3, -.02], [s * .6, .6, -.4], .15, .035, .01);   // loose wisps
        }
        break;
      }
      case 'braid': {
        cap(.268, .31, .295);
        ell(0, 1.98, -.22, .19, .2, .12);
        if (!lo) {
          for (let i = 0; i < 9; i++) { const sg = i % 2 ? 1 : -1, y = 1.98 - i * .095, w = 1 - i * .035; ell(sg * .03, y, -.33 - .02 * Math.sin(i), .062 * w, .07 * w, .055 * w, [0, 0, sg * .5]) }   // plait
          fringe('part', .2, 9); burns(.22, .042);
          for (const s of [-1, 1]) lock([s * .24, 2.1, .02], [s * .04, -1, -.2], .3, .05, .025);
        } else for (const y of [1.78, 1.55, 1.32]) ell(0, y, -.36, .075, .15, .075);
        tie(0, 1.12, -.36, .045);
        break;
      }
      case 'pixie': {
        cap(.262, .305, .29);
        ell(.08, 2.2, .19, .17, .05, .09, [0, 0, -.25]);
        for (const s of [-1, 1]) ell(s * .24, 2.02, .02, .04, .1, .09);
        if (!lo) { fringe('side', .13, 11); burns(.11, .033); nape(.09, 6, .045); for (let i = 0; i < 4; i++) spike(hpt(-.3 + i * .22, 1.05, 1.03), [.4 + i * .1, .7, .3], .13, .05) }
        break;
      }
      default:   // short boy hair (the default look): side part, lifted front, tidy back
        cap(.262, .305, .29);
        if (!lo) {
          ell(.05, 2.3, .06, .16, .06, .16, [-.3, 0, -.15]);   // lifted top
          fringe('side', .13, 11); burns(.13, .036); nape(.11, 7, .05);
        }
    }
    if (capOn) {   // flat uniform cap with a brim and a gold badge
      add('cap', 'body', cyl(.27, .31, .12, 14), 0, 2.37, 0, [1, 1, 1.05]);
      add('cap', 'body', cyl(.305, .305, .06, 14), 0, 2.31, 0, [1, 1, 1.05]);
      add('cap', 'body', box(.36, .025, .22), 0, 2.29, .29);
      add('gold', 'body', box(.08, .08, .02), 0, 2.36, .325);
    }
    HEAD = false;

    // arms: shoulder, upper arm, elbow (slightly bent), forearm, hand with palm, fingers and thumb (long or short sleeves)
    const shortSl = top === 'tee' || top === 'polo' || top === 'dress';
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'aL' : 'aR', px = s * (F ? .345 : .385), py = 1.68, w = AW * (chunky ? 1.12 : 1);
      add('shirt', L, sph(10, 8), px, py, 0, [.108 * w, .112 * w, .108 * w]);   // shoulder joint, sunk into the torso
      if (shortSl) {
        add('shirt', L, cyl(.108 * w, .098 * w, .27, 10), px, py - .135, 0);
        add('skin', L, cyl(.09 * w, .082 * w, .19, 10), px, py - .365, 0);
        add('skin', L, cyl(.082 * w, .056 * w, .4, 10), px, py - .66, 0, null, null, 'lo');
      } else {
        add('shirt', L, cyl(.105 * w, .082 * w, .46, 10), px, py - .23, 0);
        add('shirt', L, cyl(.082 * w, .06 * w, .4, 10), px, py - .66, 0, null, null, 'lo');
        if (top === 'sweater') add('white', L, tor(.07 * w, .026, 10), px, py - .87, 0, null, [PI / 2, 0, 0], 'lo');
      }
      add('skin', L, sph(8, 6), px, py - .94, .005, [.058 * AW, .1, .042 * AW], null, 'lo');
      add('skin', L, sph(6, 5), px - s * .05 * AW, py - .9, .02, [.022, .045, .022], null, 'lo');
    }
    // legs: thigh, knee, calf (trousers, shorts or bare), ankle, shoe with sole
    const bare = bot === 'none' || bot === 'skirt' || bot === 'maxi', LW = F ? .95 : 1;
    let tW = LW, cW = LW; if (bot === 'cargo') { tW *= 1.14; cW *= 1.14 } if (bot === 'leggings') { tW *= .9; cW *= .88 }
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'lL' : 'lR', lx = s * .15, ly = .8, role = bare ? 'skin' : 'pants';
      if (bot === 'shorts') {
        add('pants', L, cyl(.152 * LW, .136 * LW, .4, 10), lx, ly - .2, 0, null, null, 'up');
        add('skin', L, cyl(.118 * LW, .098 * LW, .06, 10), lx, ly - .43, 0, null, null, 'up');
        add('skin', L, cyl(.098 * LW, .062 * LW, .36, 10), lx, ly - .62, 0, null, null, 'lo');
      } else {
        add(role, L, cyl(.152 * (bare ? LW : tW), .104 * (bare ? LW : tW), .42, 10), lx, ly - .21, 0, null, null, 'up');
        add(role, L, cyl(.104 * (bare ? LW : cW), .066 * (bare ? LW : cW), .38, 10), lx, ly - .61, 0, null, null, 'lo');
      }
      if (bot === 'cargo') add('pants', L, box(.05, .16, .12), lx + s * (.113 * tW), ly - .3, .02, null, null, 'up');
      add('shoe', L, sph(10, 8), lx, ly - .735, .075, [.092, .065, .19], null, 'lo');
      add('shoe', L, box(.19, .035, .38), lx, ly - .783, .07, null, null, 'lo');
    }
    return out;
  }

  // ---- merging helpers
  function merge(list) {
    const arr = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0, withCol = arr.every(g => g.attributes.color);
    arr.forEach(g => n += g.attributes.position.count);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = withCol ? new Float32Array(n * 3) : null; let o = 0;
    for (const g of arr) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (col) col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(pos, 3)); r.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (col) r.setAttribute('color', new T.BufferAttribute(col, 3)); return r;
  }
  function paint(geo, c) {
    const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2] }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
  }

  // ---- v252 JOINTS: every animated figure is a small skeleton. g > rig (bounce, sway) > torso (turns and leans at the hips) > head (neck) and arms (shoulder > elbow);
  // rig > legs (hip > knee > ankle with the shoe). Old code still moves g.aL g.aR g.lL g.lR, which are the shoulder and hip joints.
  const TORSO_Y = .8, HEAD_Y = 1.86, ELB = .46, KNEE = .42, ANK = .24;

  // ---- v252 FACE: eyes with lids and a gaze, brows, a bendy mouth with teeth, and a blush. face.set({brow,tilt,lid,curve,open,width,gx,gy,wide,blush}) changes the look.
  const zs = (x, y) => { const u = x / .245, v = (y - 2.05) / .29; return .265 * Math.sqrt(Math.max(.02, 1 - u * u - v * v)) };   // how far the skull surface is in front at (x, y)
  const surfN = (x, y, z) => { const a = x / .06, b = (y - 2.05) / .0841, c = z / .0702, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l] };
  let UNIT_SPH = null, UNIT_BOX = null;
  function makeFace(M, head) {
    if (!UNIT_SPH) { UNIT_SPH = new T.SphereGeometry(1, 10, 8); UNIT_BOX = new T.BoxGeometry(1, 1, 1) }
    const Y = y => y - HEAD_Y, own = [];   // positions inside the head group are relative to the neck
    const mesh = (geo, mat, parent) => { const m = new T.Mesh(geo, mat); (parent || head).add(m); return m };
    const ex = { white: [], iris: [], lid: [], brow: [], lash: [], blush: [] };
    const lidMat = M.skin, inner = new T.MeshLambertMaterial({ color: 0x2b0c0f }), blushMat = new T.MeshLambertMaterial({ color: 0xe0707a, transparent: true, opacity: 0, depthWrite: false });
    for (const s of [-1, 1]) {
      const w = mesh(UNIT_SPH, M.white); w.position.set(s * .095, Y(2.085), .236); w.scale.set(.042, .03, .02); ex.white.push(w);
      const ir = mesh(UNIT_SPH, M.dark); ir.scale.set(.022, .022, .011); ex.iris.push(ir);
      const lid = new T.Group(); head.add(lid); const ls = mesh(UNIT_SPH, lidMat, lid); ls.scale.set(.05, .033, .017); lid.visible = false; ex.lid.push(lid);
      const lh = mesh(UNIT_BOX, M.dark, lid); lh.scale.set(.07, .009, .012); lh.position.set(0, -.03, .014); ex.lash.push(lh);   // lashes ride on the lid
      const sl = mesh(UNIT_BOX, M.dark); sl.scale.set(.07, .011, .016); sl.position.set(s * .098, Y(2.115), .243); sl.rotation.z = -s * .22; ex.lash.push(sl); sl.userData.still = true;   // girls: lashes at the top of the eye
      const br = mesh(UNIT_BOX, M.hair); br.scale.set(.085, .016, .02); ex.brow.push(br);
      const bl = mesh(UNIT_SPH, blushMat); bl.scale.set(.05, .03, .012); bl.rotation.y = s * .6; bl.position.set(s * .15, Y(1.985), zs(.15, 1.985) - .002); bl.visible = false; ex.blush.push(bl);
    }
    // mouth: four strips (upper lip, lower lip, inside, teeth) that follow the skull surface
    const MN = 11;
    const strip = (mat, order) => {
      const g = new T.BufferGeometry(), pos = new Float32Array(MN * 6), nor = new Float32Array(MN * 6), idx = [];
      for (let i = 0; i < MN - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c) }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx);
      const m = mesh(g, mat); m.frustumCulled = false; m.renderOrder = order || 0; own.push(g); return m;
    };
    const mUp = strip(M.mouth), mLo = strip(M.mouth), mIn = strip(inner), mTe = strip(M.white);
    own.push(inner, blushMat);
    const put = (m, f, off) => {   // f(u) -> [x, yTop, yBottom]
      const pa = m.geometry.attributes.position, na = m.geometry.attributes.normal;
      for (let i = 0; i < MN; i++) {
        const q = f(i / (MN - 1) * 2 - 1);
        for (let r = 0; r < 2; r++) { const y = r ? q[2] : q[1], z = zs(q[0], y) + off, n = surfN(q[0], y, z), k = (i * 2 + r); pa.setXYZ(k, q[0], Y(y), z); na.setXYZ(k, n[0], n[1], n[2]) }
      }
      pa.needsUpdate = na.needsUpdate = true;
    };
    const cur = {};
    const diff = (k, v, e) => { if (cur[k] === undefined || Math.abs(cur[k] - v) > (e || .004)) { cur[k] = v; return true } return false };
    let isF = false;
    const face = {
      meshes: { mUp, mLo, mIn, mTe },
      setSex(F) { isF = !!F; ex.lash.forEach(m => { m.visible = m.userData.still ? isF : m.visible }); cur._sex = null; for (const b of ex.brow) b.scale.y = isF ? .012 : .016 },
      set(e) {
        let any = false;
        const brow = e.brow || 0, tilt = e.tilt || 0, lid = Math.max(0, Math.min(1, e.lid || 0)), curve = e.curve || 0, open = Math.max(0, Math.min(1, e.open || 0)), width = e.width || 1, gx = e.gx || 0, gy = e.gy || 0, wide = e.wide || 0, blush = e.blush || 0;
        // eyes
        if (diff('lid', lid, .01) | diff('wide', wide) | diff('gx', gx, .01) | diff('gy', gy, .01) | diff('tilt', tilt, .01)) {
          for (let i = 0; i < 2; i++) {
            const s = i ? 1 : -1, w = ex.white[i], ir = ex.iris[i], ld = ex.lid[i], k = 1 + .22 * wide;
            w.scale.set(.042 * k, .03 * k, .02);
            const ix = w.position.x + gx * .014 * k, iy = w.position.y + gy * .009 * k;
            ir.position.set(ix, iy, .245 + .002 * wide); ir.scale.set(.022 * (1 + .1 * wide), .022 * (1 + .1 * wide), .011);
            const bottom = 2.116 + .005 * wide - .066 * lid, cy = bottom + .033;
            ld.visible = lid > .03; ld.position.set(s * .095, Y(cy), zs(s * .095, cy) + .002); ld.rotation.z = -s * Math.max(0, tilt) * .3 + s * Math.max(0, -tilt) * .12;
            ld.children[1].visible = lid > .5 && isF;   // lashes on the closed lid only for girls
          }
        }
        // brows
        if (diff('brow', brow) | diff('tilt2', tilt, .01)) {
          for (let i = 0; i < 2; i++) {
            const s = i ? 1 : -1, b = ex.brow[i], x = s * (.095 - tilt * .012), y = 2.145 + brow * .032 + Math.abs(tilt) * -.004 - Math.max(0, tilt) * .004;
            b.position.set(x, Y(y), zs(x, y) + .006); b.rotation.z = s * tilt * .42; b.rotation.y = -s * .12;
          }
        }
        // mouth
        if (diff('curve', curve) | diff('open', open) | diff('width', width, .01)) {
          const hw = .054 * width, y0 = 1.915 - open * .004;
          const yc = u => y0 + curve * .03 * u * u - Math.max(0, curve) * .004 * (1 - u * u) + Math.max(0, -curve) * .006 * (1 - u * u);
          const yU = u => yc(u) + open * .006 * (1 - u * u), yL = u => yc(u) - open * .056 * Math.pow(1 - u * u, .8) - open * .003;
          put(mUp, u => [u * hw, yU(u) + .0052, yU(u) - .0052], .004);
          put(mLo, u => [u * hw, yL(u) + .0042, yL(u) - .0095], .0035);
          mIn.visible = mTe.visible = open > .05;
          if (open > .05) {
            put(mIn, u => [u * hw * .96, yU(u) - .002, yL(u) + .002], .0015);
            put(mTe, u => { const d = Math.min(.013, (yU(u) - yL(u)) * .55); return [u * hw * .9, yU(u) - .002, yU(u) - .002 - d] }, .0022);
            mTe.visible = open > .1;
          }
        }
        if (diff('blush', blush, .02)) { blushMat.opacity = Math.min(.5, blush * .5); ex.blush.forEach(b => b.visible = blush > .04) }
      },
      dispose() { own.forEach(o => { try { o.dispose() } catch (x) {} }) }
    };
    face.set({}); face.setSex(false);
    return face;
  }

  // ---- animated figure (you, other players, NPCs, church, staff): cached merged geometry per body part and colour role
  const cache = {};
  const HEADP = [0, HEAD_Y, 0], TORSOP = [0, TORSO_Y, 0];
  function groups(capOn, look) {
    const k = keyOf(look, capOn); if (cache[k]) return cache[k];
    const by = {}, PV = pivOf(look);
    for (const p of defs(capOn, false, look)) {
      let key = p.limb, piv;
      if (key === 'body') piv = TORSOP;
      else if (key === 'head') piv = HEADP;
      else {
        piv = PV[key];
        if (p.sub === 'lo') {
          if (key[0] === 'a') { key += '2'; piv = [piv[0], piv[1] - ELB, piv[2]] }
          else if (p.role === 'shoe') { key += '3'; piv = [piv[0], piv[1] - KNEE - ANK, piv[2]] }
          else { key += '2'; piv = [piv[0], piv[1] - KNEE, piv[2]] }
        }
      }
      p.geo.translate(-piv[0], -piv[1], -piv[2]);
      ((by[key] = by[key] || {})[p.role] = by[key][p.role] || []).push(p.geo);
    }
    const out = {};
    for (const L in by) { out[L] = {}; for (const r in by[L]) out[L][r] = merge(by[L][r]) }
    return cache[k] = out;
  }
  // put the meshes of one look onto a figure (called by make() and restyle())
  function fill(g, look) {
    const ud = g.userData, M = ud.bodyM, G = groups(ud.capOn, look), PV = pivOf(look), R = ud.rg, made = [], mT = {}, mH = {};
    const mk = (parent, key, r) => { const set = G[key] || {}; if (!set[r]) return null; const m = new T.Mesh(set[r], M[r]); parent.add(m); made.push(m); return m };
    for (const r of ['shirt', 'skin', 'pants', 'belt', 'white', 'dark', 'gold', 'mouth']) mT[r] = mk(R.torso, 'body', r);
    for (const r of ['skin', 'hair', 'white', 'dark', 'gold', 'cap']) mH[r] = mk(R.head, 'head', r);
    for (const l of ['aL', 'aR', 'lL', 'lR']) {
      const grp = g[l];
      if (l[0] === 'a') {
        grp.position.set(PV[l][0], PV[l][1] - TORSO_Y, PV[l][2]);
        for (const r of ['shirt', 'white', 'skin']) { mk(grp, l, r); mk(R.el[l], l + '2', r) }
      } else {   // legs: upper leg in the hip joint, lower leg in the knee, shoe in the ankle
        grp.position.set(PV[l][0], PV[l][1], PV[l][2]);
        if (!mk(grp, l, 'pants')) { const e = new T.Object3D(); grp.add(e); made.push(e) }
        mk(grp, l, 'skin'); mk(R.kn[l], l + '2', 'pants'); mk(R.kn[l], l + '2', 'skin'); mk(R.ft[l], l + '3', 'shoe');
      }
    }
    ud.bodyMeshes = made; ud.look = look; ud.lookKey = keyOf(look, ud.capOn);
    ud.parts = { shirt: mT.shirt, head: mH.skin, hair: mH.hair };
    if (ud.face) ud.face.setSex(look.sex === 'f');
  }
  const FIGS = window.gcFigs = [];   // weak list of every animated figure ever made (114-living-people.js animates them)
  function make(color, o) {
    o = o || {};
    const look = norm(o.look), L = c => new T.MeshLambertMaterial({ color: c });
    const shirt = L(color == null ? 0x4aa3ff : color), skin = L(o.skin == null ? 0xd6a27c : o.skin), pants = L(o.pants == null ? 0x26364f : o.pants), hair = L(o.hair == null ? 0x34251d : o.hair), shoe = L(o.shoe == null ? 0x1b1b1f : o.shoe);
    const M = { shirt, skin, pants, hair, shoe, belt: L(0x2a1d12), white: L(0xf2f2ee), dark: L(0x151515), mouth: L(0x8a4a45), gold: L(0xc9a43a), cap: L(o.cap || 0x14264f) };
    const g = new T.Group();
    g.userData.bodyM = M; g.userData.capOn = !!o.cap;
    const rig = new T.Group(); g.add(rig);
    const torso = new T.Group(); torso.position.set(0, TORSO_Y, 0); rig.add(torso);
    const head = new T.Group(); head.position.set(0, HEAD_Y - TORSO_Y, 0); torso.add(head);
    const R = { rig, torso, head, el: {}, kn: {}, ft: {} };
    for (const l of ['aL', 'aR', 'lL', 'lR']) {
      const grp = new T.Group(); (l[0] === 'a' ? torso : rig).add(grp); g[l] = grp;
      if (l[0] === 'a') { const el = new T.Group(); el.position.set(0, -ELB, 0); grp.add(el); R.el[l] = el; g['e' + l.slice(1)] = el }
      else { const kn = new T.Group(); kn.position.set(0, -KNEE, 0); grp.add(kn); R.kn[l] = kn; const ft = new T.Group(); ft.position.set(0, -ANK, 0); kn.add(ft); R.ft[l] = ft; g['k' + l.slice(1)] = kn; g['f' + l.slice(1)] = ft }
    }
    g.userData.rg = R; g.rig = rig; g.torso = torso; g.head = head;
    g.userData.face = makeFace(M, head);
    fill(g, look);
    g.mat = shirt; g.skinMat = skin; g.pantsMat = pants; g.hairMat = hair; g.shoeMat = shoe;
    FIGS.push(typeof WeakRef === 'function' ? new WeakRef(g) : { deref: () => g });
    return g;
  }
  // change the look of a figure that make() built. Colours, wardrobe items and animation pivots are kept.
  function restyle(g, look, opt) {
    if (!g || !g.userData || !g.userData.bodyM) return g;
    look = (opt && opt.ride) ? rideSafe(look) : norm(look);
    const ud = g.userData; if (ud.lookKey === keyOf(look, ud.capOn)) return g;
    for (const m of ud.bodyMeshes || []) if (m.parent) m.parent.remove(m);   // geometry is shared and cached, so nothing is disposed
    fill(g, look); return g;
  }

  // ---- merged vertex-coloured person (crowds, officers, riders)
  const FIX = { belt: [.16, .11, .07], white: [.95, .95, .93], dark: [.08, .08, .08], mouth: [.54, .29, .27], gold: [.79, .64, .23] };
  function staticGeo(c, scale, o) {
    o = o || {}; scale = scale || .72;
    const look = o.sit ? rideSafe(o.look) : norm(o.look), PV = pivOf(look);
    const col = Object.assign({ skin: [.84, .64, .49], shirt: [.2, .45, .8], pants: [.15, .2, .35], hair: [.15, .1, .07], shoe: [.1, .1, .12], cap: [.1, .14, .3] }, c || {});
    const P = defs(!!(c && c.cap), true, look), list = [];
    const m4 = new T.Matrix4(), rotAbout = (geo, piv, ang) => { m4.makeTranslation(-piv[0], -piv[1], -piv[2]); geo.applyMatrix4(m4); geo.rotateX(ang); m4.makeTranslation(piv[0], piv[1], piv[2]); geo.applyMatrix4(m4) };
    for (const p of P) {
      if (o.sit) {   // seated on a bike or jet ski: thighs forward, shins down, arms reaching for the handlebars
        if (p.limb[0] === 'l') { const hip = PV[p.limb]; if (p.sub === 'lo') rotAbout(p.geo, [hip[0], hip[1] - .42, 0], 1.3); rotAbout(p.geo, hip, -1.45) }
        else if (p.limb[0] === 'a') rotAbout(p.geo, PV[p.limb], -1.0);
      }
      list.push(paint(p.geo, col[p.role] || FIX[p.role] || col.shirt));
    }
    const g = merge(list); g.scale(scale, scale, scale);
    if (o.at) g.translate(o.at[0], o.at[1], o.at[2]);
    g.userData.gcSpec = { c: col, scale, look };   // v252: lets 114-living-people.js build the same person as a walking figure
    return g;
  }

  window.gcBody = { make, restyle, makeFace, staticGeo, merge, paint, defs, PIV: PIV_M, pivOf, norm, LISTS, randomLook, rideSafe };
})();
