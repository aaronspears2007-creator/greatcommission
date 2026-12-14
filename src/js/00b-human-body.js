// ================= v245 REALISTIC PEOPLE: one human body for everybody (v246: boy or girl, hairstyles, clothes) =================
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
  const PIV_M = { aL: [-.38, 1.75, 0], aR: [.38, 1.75, 0], lL: [-.15, .8, 0], lR: [.15, .8, 0] };
  const PIV_F = { aL: [-.35, 1.75, 0], aR: [.35, 1.75, 0], lL: [-.15, .8, 0], lR: [.15, .8, 0] };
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

  const PM = [[.300, .96], [.292, 1.04], [.276, 1.14], [.272, 1.24], [.288, 1.36], [.318, 1.50], [.334, 1.62], [.318, 1.72], [.255, 1.785], [.15, 1.82], [.11, 1.83]];
  const PF = [[.305, .96], [.292, 1.04], [.266, 1.14], [.248, 1.24], [.262, 1.36], [.288, 1.50], [.300, 1.62], [.286, 1.72], [.235, 1.785], [.145, 1.82], [.11, 1.83]];

  // ---- every part of the body, in standing pose, in world units. lo = fewer polygons (for crowds)
  function defs(capOn, lo, look) {
    look = norm(look);
    const out = [], F = look.sex === 'f', top = look.top, hs = look.hair, dr = dressy(look), bot = dr ? 'none' : look.bot;
    const seg = n => lo ? Math.max(5, Math.round(n * .55)) : n;
    const add = (role, limb, geo, x, y, z, s, r, sub) => {
      if (s) geo.scale(s[0], s[1], s[2]);
      if (r) { if (r[0]) geo.rotateX(r[0]); if (r[1]) geo.rotateY(r[1]); if (r[2]) geo.rotateZ(r[2]) }
      geo.translate(x, y, z); out.push({ role, limb, sub: sub || '', geo });
    };
    const cyl = (a, b, h, n) => new T.CylinderGeometry(a, b, h, seg(n || 10), 1, false);
    const sph = (n, m) => new T.SphereGeometry(1, seg(n || 10), seg(m || 8));
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);
    const tor = (r, t, n) => new T.TorusGeometry(r, t, 6, seg(n || 14));
    const chunky = top === 'hoodie' || top === 'sweater', tz = chunky ? 1.07 : 1;
    const AW = F ? .9 : 1, fz = (F ? .3 : .334) * .92 * tz;   // arm width, and how far the chest sticks out in front

    // torso: a shaped shirt (narrow waist, broad chest, sloping shoulders), collar, neck
    const prof = (F ? PF : PM).map(p => new T.Vector2(p[0], p[1]));
    add('shirt', 'body', new T.LatheGeometry(prof, seg(16)), 0, 0, 0, [(F ? 1 : 1.03) * tz, 1, .92 * tz]);
    if (top === 'polo') {
      add('white', 'body', tor(.135, .036), 0, 1.815, 0, [1, 1, .95], [PI / 2, 0, 0]);
      add('white', 'body', box(.035, .2, .012), 0, 1.69, fz - .01);
      add('dark', 'body', box(.02, .02, .008), 0, 1.74, fz - .002); add('dark', 'body', box(.02, .02, .008), 0, 1.64, fz + .005);
    } else if (top === 'sweater') {
      add('shirt', 'body', cyl(.128, .135, .13, 12), 0, 1.835, 0);
      add('white', 'body', tor((F ? .298 : .296) * (F ? 1 : 1.03) * tz, .032), 0, .985, 0, [1, 1, .92 * tz], [PI / 2, 0, 0]);
    } else if (top === 'hoodie') {
      add('shirt', 'body', sph(10, 8), 0, 1.82, -.15, [.21, .13, .15]);   // hood bunched behind the neck
      add('white', 'body', tor(.115, .018), 0, 1.835, 0, [1, 1, .95], [PI / 2, 0, 0]);
      for (const s of [-1, 1]) add('white', 'body', cyl(.012, .012, .24, 5), s * .05, 1.58, fz + .003);
          } else if (top === 'blouse') {
      add('white', 'body', tor(.14, .04), 0, 1.815, 0, [1, 1, .95], [PI / 2, 0, 0]);
      for (const s of [-1, 1]) add('pants', 'body', box(.11, .06, .03), s * .06, 1.72, F ? .272 : .29, null, [0, 0, s * .45]);
      add('pants', 'body', sph(6, 5), 0, 1.72, F ? .276 : .292, [.035, .035, .03]);
    } else if (top === 'gown') {
      add('white', 'body', tor(.13, .034), 0, 1.82, 0, [1, 1, .95], [PI / 2, 0, 0]);
    } else {
      add('shirt', 'body', tor(.125, .028), 0, 1.825, 0, [1, 1, .95], [PI / 2, 0, 0]);
    }
    add('skin', 'body', cyl(.098, .11, .2, 10), 0, 1.84, 0);

    // hips and what covers them
    const belted = bot === 'long' || bot === 'shorts' || bot === 'cargo';
    if (!(bot === 'none' || bot === 'skirt' || bot === 'maxi')) add('pants', 'body', cyl(F ? .315 : .3, F ? .29 : .275, belted ? .26 : .34, 14), 0, belted ? .78 : .8, 0, [1.02, 1, .86]);   // no belt: reach up to the shirt hem
    if (belted) {
      add('belt', 'body', cyl(F ? .32 : .305, F ? .32 : .305, .07, 14), 0, .93, 0, [1.02, 1, .88]);
      add('gold', 'body', box(.07, .06, .02), 0, .93, F ? .282 : .272);
    }
    if (bot === 'skirt') add('pants', 'body', cyl(.29, .45, .54, 16), 0, .7, 0, [1.02, 1, .9]);
    if (bot === 'maxi') add('pants', 'body', cyl(.29, .52, .88, 16), 0, .54, 0, [1.02, 1, .92]);
    if (top === 'dress') add('shirt', 'body', cyl(.29, .47, .56, 16), 0, .7, 0, [1.02, 1, .9]);
    if (top === 'gown') add('shirt', 'body', cyl(.29, .54, .9, 16), 0, .53, 0, [1.02, 1, .94]);
    if (dr) add('pants', 'body', cyl(.312, .312, .07, 16), 0, 1.0, 0, [1.02, 1, .92]);   // sash in the "pants" colour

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
    add('mouth', 'body', F ? box(.11, .02, .016) : box(.1, .013, .014), 0, 1.92, .236);

    // hair: the default is one short style for everybody (front raised, covers the back and sides)
    const cap = (sx, sy, sz, y, z, tilt) => add('hair', 'body', new T.SphereGeometry(1, seg(16), seg(10), 0, PI * 2, 0, 1.66), 0, y || 2.075, z == null ? -.025 : z, [sx, sy, sz], [tilt == null ? -.515 : tilt, 0, 0]);
    const ell = (x, y, z, sx, sy, sz, r, role) => add(role || 'hair', 'body', sph(10, 8), x, y, z, [sx, sy, sz], r);
    const tie = (x, y, z, r) => ell(x, y, z, r, r, r, null, 'gold');
    switch (hs) {
      case 'buzz': cap(.255, .298, .278); break;
      case 'spiky': {
        cap(.262, .305, .29);
        for (const p of [[0, 2.36, 0, 0, 0], [.12, 2.34, .04, .15, -.4], [-.12, 2.34, .04, .15, .4], [.1, 2.33, -.12, -.3, -.3], [-.1, 2.33, -.12, -.3, .3], [0, 2.33, .15, .5, 0], [0, 2.29, -.2, -.6, 0], [.2, 2.26, -.03, 0, -.7], [-.2, 2.26, -.03, 0, .7]])
          add('hair', 'body', new T.ConeGeometry(.065, .22, seg(5)), p[0], p[1], p[2], null, [p[3], 0, p[4]]);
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
        break;
      }
      case 'afro':
        add('hair', 'body', new T.SphereGeometry(1, seg(18), seg(10), 0, PI * 2, 0, 1.3), 0, 2.12, -.04, [.37, .36, .37], [-.4, 0, 0]);   // big round top
        add('hair', 'body', new T.SphereGeometry(1, seg(18), seg(12), PI * .74, PI * 1.52, 0, 1.95), 0, 2.0, -.05, [.37, .4, .37]);          // sides and back, open at the face
        break;
      case 'shaggy': {
        cap(.272, .312, .3);
        ell(0, 1.99, -.15, .26, .15, .14);
        for (const s of [-1, 1]) ell(s * .25, 2.04, -.01, .045, .1, .12);
        ell(.07, 2.2, .2, .17, .045, .09, [0, 0, -.2]);
        break;
      }
      case 'long': {
        cap(.27, .31, .295);
        ell(0, 1.64, -.27, .29, .6, .125);
        for (const s of [-1, 1]) ell(s * .245, 1.9, .02, .05, .2, .11);
        break;
      }
      case 'ponytail': {
        cap(.268, .31, .295);
        tie(0, 2.17, -.285, .045); ell(0, 1.86, -.37, .085, .33, .085, [.28, 0, 0]);
        break;
      }
      case 'pigtails': {
        cap(.268, .31, .295);
        for (const s of [-1, 1]) { tie(s * .285, 2.1, -.07, .042); ell(s * .33, 1.84, -.08, .08, .3, .08, [0, 0, s * .12]) }
        break;
      }
      case 'bob': {
        cap(.275, .315, .3);
        add('hair', 'body', new T.SphereGeometry(1, seg(16), seg(12), PI * .86, PI * 1.28, 0, 2.2), 0, 2.0, -.03, [.3, .37, .315]);
        break;
      }
      case 'bun': {
        cap(.268, .31, .295);
        ell(0, 2.4, -.1, .14, .13, .14); tie(0, 2.32, -.1, .09);
        break;
      }
      case 'braid': {
        cap(.268, .31, .295);
        ell(0, 1.95, -.27, .17, .24, .12);
        for (const y of [1.78, 1.55, 1.32]) ell(0, y, -.36, .075, .15, .075);
        tie(0, 1.15, -.36, .045);
        break;
      }
      case 'pixie': {
        cap(.262, .305, .29);
        ell(.08, 2.2, .19, .17, .05, .09, [0, 0, -.25]);
        for (const s of [-1, 1]) ell(s * .24, 2.02, .02, .04, .1, .09);
        break;
      }
      default: cap(.262, .305, .29);
    }
    if (capOn) {   // flat uniform cap with a brim and a gold badge
      add('cap', 'body', cyl(.27, .31, .12, 14), 0, 2.37, 0, [1, 1, 1.05]);
      add('cap', 'body', cyl(.305, .305, .06, 14), 0, 2.31, 0, [1, 1, 1.05]);
      add('cap', 'body', box(.36, .025, .22), 0, 2.29, .29);
      add('gold', 'body', box(.08, .08, .02), 0, 2.36, .325);
    }

    // arms: shoulder cap, upper arm, elbow, forearm, hand with thumb (long or short sleeves)
    const shortSl = top === 'tee' || top === 'polo' || top === 'dress';
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'aL' : 'aR', px = s * (F ? .35 : .38), py = 1.75, w = AW * (chunky ? 1.12 : 1);
      add('shirt', L, sph(10, 8), px, py, 0, [.098 * w, .098 * w, .098 * w]);
      if (shortSl) {
        add('shirt', L, cyl(.108 * w, .098 * w, .27, 10), px, py - .135, 0);
        add('skin', L, cyl(.09 * w, .082 * w, .19, 10), px, py - .365, 0);
        add('skin', L, cyl(.082 * w, .062 * w, .4, 10), px, py - .66, 0, null, null, 'lo');
      } else {
        add('shirt', L, cyl(.105 * w, .082 * w, .46, 10), px, py - .23, 0);
        add('shirt', L, cyl(.082 * w, .062 * w, .4, 10), px, py - .66, 0, null, null, 'lo');
        if (top === 'sweater') add('white', L, tor(.07 * w, .026, 10), px, py - .87, 0, null, [PI / 2, 0, 0], 'lo');
      }
      add('skin', L, sph(8, 6), px, py - .94, .005, [.058 * AW, .1, .042 * AW], null, 'lo');
      add('skin', L, sph(6, 5), px - s * .05 * AW, py - .9, .02, [.022, .045, .022], null, 'lo');
    }
    // legs: thigh, knee, calf (trousers, shorts or bare), shoe with sole
    const bare = bot === 'none' || bot === 'skirt' || bot === 'maxi', LW = F ? .95 : 1;
    let tW = LW, cW = LW; if (bot === 'cargo') { tW *= 1.14; cW *= 1.14 } if (bot === 'leggings') { tW *= .9; cW *= .88 }
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'lL' : 'lR', lx = s * .15, ly = .8, role = bare ? 'skin' : 'pants';
      if (bot === 'shorts') {
        add('pants', L, cyl(.15 * LW, .135 * LW, .4, 10), lx, ly - .2, 0, null, null, 'up');
        add('skin', L, cyl(.1 * LW, .07 * LW, .4, 10), lx, ly - .6, 0, null, null, 'lo');
      } else {
        add(role, L, cyl(.138 * (bare ? LW : tW), .104 * (bare ? LW : tW), .42, 10), lx, ly - .21, 0, null, null, 'up');
        add(role, L, cyl(.104 * (bare ? LW : cW), .072 * (bare ? LW : cW), .38, 10), lx, ly - .61, 0, null, null, 'lo');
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
