// ================= v245 REALISTIC PEOPLE: one human body for everybody (v246: boy or girl, hairstyles, clothes; v247: arms joined to the torso; v248: whole body reshaped; v249: new hair) =================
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
    const add = (role, limb, geo, x, y, z, s, r, sub, bd) => {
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
    for (const s of [-1, 1]) add('shirt', 'body', sph(8, 6), s * .17, 1.785, -.02, [.15, .06, .13], [0, 0, -s * .18]);   // trapezius: the slope from neck to shoulder
    if (F) for (const s of [-1, 1]) add('shirt', 'body', sph(10, 8), s * .098, 1.5, rz(1.5) - .07, [.112, .1, .1]);       // bust
    else for (const s of [-1, 1]) add('shirt', 'body', sph(8, 6), s * .115, 1.56, rz(1.56) - .075, [.15, .09, .07]);     // chest muscle

    // hips and what covers them
    const belted = bot === 'long' || bot === 'shorts' || bot === 'cargo';
    if (!(bot === 'none' || bot === 'skirt' || bot === 'maxi')) add('pants', 'body', cyl(F ? .315 : .3, F ? .29 : .275, belted ? .26 : .34, 14), 0, belted ? .78 : .8, 0, [1.02, 1, HZ]);   // no belt: reach up to the shirt hem
    if (!dr && (belted || bot === 'leggings')) for (const s of [-1, 1]) add('pants', 'body', sph(10, 8), s * .12, .79, -.125, [.15, .14, .105]);   // seat (side view)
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
    add('skin', 'body', sph(16, 12), 0, 2.05, 0, [.245, .29, .265]);
    add('skin', 'body', sph(8, 6), 0, 2.0, .248, [.03, .048, .035]);
    if (!lo) {
      for (const s of [-1, 1]) {
        add('skin', 'body', sph(8, 6), s * .243, 2.03, -.01, [.02, .05, .035]);
        add('white', 'body', sph(8, 6), s * .095, 2.085, .236, [.042, .03, .02]);
        add('dark', 'body', sph(8, 6), s * .095, 2.085, .246, [.022, .022, .012]);
        add('hair', 'body', box(.085, F ? .012 : .016, .02), s * .095, 2.145, .232, null, [0, 0, -s * .08]);
        if (F) add('dark', 'body', box(.07, .011, .016), s * .098, 2.115, .243, null, [0, 0, -s * .22]);   // eyelashes
      }
      if (hs === 'short' || hs === 'spiky' || hs === 'curly' || hs === 'shaggy') add('hair', 'body', sph(10, 8), 0, 1.96, -.19, [.2, .16, .12]);   // hair at the back of the neck
    } else {
      for (const s of [-1, 1]) { add('dark', 'body', box(.05, .035, .02), s * .095, 2.085, .245); add('hair', 'body', box(.085, .016, .02), s * .095, 2.145, .232) }
    }
    add('skin', 'body', sph(10, 8), 0, 1.865, .11, [F ? .12 : .14, .095, .125]);   // jaw and chin
    add('mouth', 'body', F ? box(.11, .02, .016) : box(.1, .013, .014), 0, 1.92, .236);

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

    // arms: shoulder, upper arm, elbow (slightly bent), forearm, hand with palm, fingers and thumb (long or short sleeves)
    const shortSl = top === 'tee' || top === 'polo' || top === 'dress';
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'aL' : 'aR', px = s * (F ? .345 : .385), py = 1.68, w = AW * (chunky ? 1.12 : 1), EY = py - .46, bd = [EY, -.2];
      add('shirt', L, sph(10, 8), px, py, 0, [.108 * w, .112 * w, .108 * w]);   // shoulder joint, sunk into the torso
      if (shortSl) {
        add('shirt', L, cyl(.108 * w, .098 * w, .27, 10), px, py - .135, 0);
        add('skin', L, cyl(.09 * w, .082 * w, .19, 10), px, py - .365, 0);
        add('skin', L, sph(8, 6), px, EY, 0, [.082 * w, .082 * w, .082 * w]);                                  // elbow
        add('skin', L, cyl(.082 * w, .056 * w, .4, 10), px, py - .66, 0, null, null, 'lo', bd);
      } else {
        add('shirt', L, cyl(.105 * w, .082 * w, .46, 10), px, py - .23, 0);
        add('shirt', L, sph(8, 6), px, EY, 0, [.085 * w, .085 * w, .085 * w]);                                  // elbow
        add('shirt', L, cyl(.082 * w, .06 * w, .4, 10), px, py - .66, 0, null, null, 'lo', bd);
        if (top === 'sweater') add('white', L, tor(.07 * w, .026, 10), px, py - .87, 0, null, [PI / 2, 0, 0], 'lo', bd);
      }
      add('skin', L, sph(8, 6), px, py - .905, .005, [.052 * AW, .062, .032 * AW], null, 'lo', bd);            // palm
      if (lo) add('skin', L, sph(8, 6), px, py - .975, .01, [.05 * AW, .09, .03 * AW], null, 'lo', bd);
      else {
        for (const f of [-1.5, -.5, .5, 1.5]) add('skin', L, cyl(.0125 * AW, .0095 * AW, .105 - Math.abs(f) * .008, 5), px + f * .0225 * AW, py - .99, .014, null, [-.2, 0, 0], 'lo', bd);   // four fingers
      }
      add('skin', L, sph(6, 5), px - s * .05 * AW, py - .9, .025, [.02, .05, .021], [0, 0, s * .35], 'lo', bd);
    }
    // legs: thigh, knee, calf (trousers, shorts or bare), ankle, shoe with sole
    const bare = bot === 'none' || bot === 'skirt' || bot === 'maxi', LW = F ? .95 : 1;
    let tW = LW, cW = LW; if (bot === 'cargo') { tW *= 1.14; cW *= 1.14 } if (bot === 'leggings') { tW *= .9; cW *= .88 }
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'lL' : 'lR', lx = s * .15, ly = .8, role = bare ? 'skin' : 'pants';
      if (bot === 'shorts') {
        add('pants', L, cyl(.152 * LW, .136 * LW, .4, 10), lx, ly - .2, 0, null, null, 'up');
        add('skin', L, cyl(.118 * LW, .098 * LW, .06, 10), lx, ly - .43, 0, null, null, 'up');
        add('skin', L, sph(8, 6), lx, ly - .45, .008, [.1 * LW, .098 * LW, .1 * LW], null, 'lo');       // knee
        add('skin', L, cyl(.098 * LW, .062 * LW, .36, 10), lx, ly - .62, 0, null, null, 'lo');
        if (!lo) add('skin', L, sph(8, 6), lx, ly - .54, -.028, [.085 * LW, .125, .085 * LW], null, 'lo');   // calf muscle
      } else {
        add(role, L, cyl(.152 * (bare ? LW : tW), .112 * (bare ? LW : tW), .42, 10), lx, ly - .21, 0, null, null, 'up');
        add(role, L, sph(8, 6), lx, ly - .42, .008, [.1 * (bare ? LW : tW), .1, .1 * (bare ? LW : tW)], null, 'lo');   // knee
        add(role, L, cyl(.1 * (bare ? LW : cW), .064 * (bare ? LW : cW), .38, 10), lx, ly - .61, 0, null, null, 'lo');
        if (!lo) add(role, L, sph(8, 6), lx, ly - .54, -.026, [.086 * (bare ? LW : cW), .125, .088 * (bare ? LW : cW)], null, 'lo');   // calf muscle
      }
      if (bot === 'cargo') add('pants', L, box(.05, .16, .12), lx + s * (.113 * tW), ly - .3, .02, null, null, 'up');
      add('shoe', L, sph(10, 8), lx, ly - .735, .075, [.092, .065, .19], null, 'lo');
      add('shoe', L, sph(8, 6), lx, ly - .7, -.0, [.076, .06, .085], null, 'lo');   // ankle collar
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

  // ---- animated figure (you, other players, NPCs, church, staff): cached merged geometry per limb and colour role
  const cache = {};
  function groups(capOn, look) {
    const k = keyOf(look, capOn); if (cache[k]) return cache[k];
    const by = {}, PV = pivOf(look);
    for (const p of defs(capOn, false, look)) {
      const piv = PV[p.limb]; if (piv) p.geo.translate(-piv[0], -piv[1], -piv[2]);
      ((by[p.limb] = by[p.limb] || {})[p.role] = by[p.limb][p.role] || []).push(p.geo);
    }
    const out = {};
    for (const L in by) { out[L] = {}; for (const r in by[L]) out[L][r] = merge(by[L][r]) }
    return cache[k] = out;
  }
  // put the meshes of one look onto a figure (called by make() and restyle())
  function fill(g, look) {
    const ud = g.userData, M = ud.bodyM, G = groups(ud.capOn, look), PV = pivOf(look), made = [], meshes = {};
    const mk = (parent, limb, r) => { const set = G[limb] || {}; if (!set[r]) return null; const m = new T.Mesh(set[r], M[r]); parent.add(m); made.push(m); return m };
    for (const r of ['shirt', 'skin', 'hair', 'pants', 'belt', 'white', 'dark', 'mouth', 'gold', 'cap']) meshes[r] = mk(g, 'body', r);
    for (const l of ['aL', 'aR', 'lL', 'lR']) {
      const grp = g[l]; grp.position.set(PV[l][0], PV[l][1], PV[l][2]);
      if (l[0] === 'a') { for (const r of ['shirt', 'white', 'skin']) mk(grp, l, r) }
      else {   // legs: children[0] = trousers (or bare leg / empty), children[1] = shoe (the cosmetics code relies on this)
        if (!mk(grp, l, 'pants')) { const e = new T.Object3D(); grp.add(e); made.push(e) }
        mk(grp, l, 'shoe'); mk(grp, l, 'skin');
      }
    }
    ud.bodyMeshes = made; ud.look = look; ud.lookKey = keyOf(look, ud.capOn);
    ud.parts = { shirt: meshes.shirt, head: meshes.skin, hair: meshes.hair };
  }
  function make(color, o) {
    o = o || {};
    const look = norm(o.look), L = c => new T.MeshLambertMaterial({ color: c });
    const shirt = L(color == null ? 0x4aa3ff : color), skin = L(o.skin == null ? 0xd6a27c : o.skin), pants = L(o.pants == null ? 0x26364f : o.pants), hair = L(o.hair == null ? 0x34251d : o.hair), shoe = L(o.shoe == null ? 0x1b1b1f : o.shoe);
    const M = { shirt, skin, pants, hair, shoe, belt: L(0x2a1d12), white: L(0xf2f2ee), dark: L(0x151515), mouth: L(0x8a4a45), gold: L(0xc9a43a), cap: L(o.cap || 0x14264f) };
    const g = new T.Group();
    g.userData.bodyM = M; g.userData.capOn = !!o.cap;
    for (const l of ['aL', 'aR', 'lL', 'lR']) { const grp = new T.Group(); g.add(grp); g[l] = grp }
    fill(g, look);
    g.mat = shirt; g.skinMat = skin; g.pantsMat = pants; g.hairMat = hair; g.shoeMat = shoe;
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
    return g;
  }

  window.gcBody = { make, restyle, staticGeo, merge, paint, defs, PIV: PIV_M, pivOf, norm, LISTS, randomLook, rideSafe };
})();
