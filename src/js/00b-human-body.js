// ================= v245 REALISTIC PEOPLE: one human body for everybody =================
// Every person in the game (you, other players, pedestrians, church members, restaurant staff, police on foot, jail guards,
// cashiers, tellers, bikers, jet ski riders) is built from THIS one body. Only clothes and colours differ, never the shape.
// Loaded right after three.js, before bundle-01. Units match the old man(): about 2.35 tall, scaled by .72 in the game.
//   gcBody.make(shirtHex, {pants, skin, hair, shoe, cap})  -> THREE.Group, same API as the old man():
//        .aL .aR (arm pivots) .lL .lR (leg pivots, children[1] = shoe) .mat (shirt) .skinMat .pantsMat .hairMat .shoeMat
//   gcBody.staticGeo({skin,shirt,pants,hair,shoe,cap}, scale, {sit, at}) -> one merged vertex-coloured geometry (pedestrians,
//        officers, vehicle riders). Colours are [r,g,b] 0..1. Needs a THREE.MeshLambertMaterial({vertexColors:true}).
//   gcBody.merge(listOfGeos) -> merge geometries that have position + normal (+ optional color)
(() => {
  if (typeof THREE === 'undefined') return;
  const T = THREE, PI = Math.PI;
  const PIV = { aL: [-.38, 1.75, 0], aR: [.38, 1.75, 0], lL: [-.15, .8, 0], lR: [.15, .8, 0] };

  // ---- every part of the body, in standing pose, in world units. lo = fewer polygons (for crowds)
  function defs(capOn, lo) {
    const out = [];
    const seg = n => lo ? Math.max(5, Math.round(n * .55)) : n;
    const add = (role, limb, geo, x, y, z, s, r, sub) => {
      if (s) geo.scale(s[0], s[1], s[2]);
      if (r) { if (r[0]) geo.rotateX(r[0]); if (r[1]) geo.rotateY(r[1]); if (r[2]) geo.rotateZ(r[2]) }
      geo.translate(x, y, z); out.push({ role, limb, sub: sub || '', geo });
    };
    const cyl = (a, b, h, n) => new T.CylinderGeometry(a, b, h, seg(n || 10), 1, false);
    const sph = (n, m) => new T.SphereGeometry(1, seg(n || 10), seg(m || 8));
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);

    // torso: a shaped shirt (narrow waist, broad chest, sloping shoulders), collar, neck
    const prof = [[.300, .96], [.292, 1.04], [.276, 1.14], [.272, 1.24], [.288, 1.36], [.318, 1.50], [.334, 1.62], [.318, 1.72], [.255, 1.785], [.15, 1.82], [.11, 1.83]].map(p => new T.Vector2(p[0], p[1]));
    add('shirt', 'body', new T.LatheGeometry(prof, seg(16)), 0, 0, 0, [1.03, 1, .92]);
    add('shirt', 'body', new T.TorusGeometry(.125, .028, 6, seg(14)), 0, 1.825, 0, [1, 1, .95], [PI / 2, 0, 0]);
    add('skin', 'body', cyl(.098, .11, .2, 10), 0, 1.84, 0);
    // hips, belt, buckle
    add('pants', 'body', cyl(.3, .275, .26, 14), 0, .78, 0, [1.02, 1, .86]);
    add('belt', 'body', cyl(.305, .305, .07, 14), 0, .93, 0, [1.02, 1, .88]);
    add('gold', 'body', box(.07, .06, .02), 0, .93, .272);
    // head: egg shape, jaw, ears, nose, eyes (white + iris), brows, mouth
    add('skin', 'body', sph(16, 12), 0, 2.05, 0, [.245, .29, .265]);
    add('skin', 'body', sph(8, 6), 0, 2.0, .248, [.03, .048, .035]);
    if (!lo) {
      for (const s of [-1, 1]) {
        add('skin', 'body', sph(8, 6), s * .243, 2.03, -.01, [.02, .05, .035]);
        add('white', 'body', sph(8, 6), s * .095, 2.085, .236, [.042, .03, .02]);
        add('dark', 'body', sph(8, 6), s * .095, 2.085, .246, [.022, .022, .012]);
        add('hair', 'body', box(.085, .016, .02), s * .095, 2.145, .232, null, [0, 0, -s * .08]);
      }
      add('hair', 'body', sph(10, 8), 0, 1.96, -.19, [.2, .16, .12]);   // hair at the back of the neck
    } else {
      for (const s of [-1, 1]) { add('dark', 'body', box(.05, .035, .02), s * .095, 2.085, .245); add('hair', 'body', box(.085, .016, .02), s * .095, 2.145, .232) }
    }
    add('mouth', 'body', box(.1, .013, .014), 0, 1.92, .236);
    // hair: one short style for everybody (front raised, covers the back and sides)
    add('hair', 'body', new T.SphereGeometry(1, seg(16), seg(10), 0, PI * 2, 0, 1.66), 0, 2.075, -.025, [.262, .305, .29], [-.515, 0, 0]);
    if (capOn) {   // flat uniform cap with a brim and a gold badge
      add('cap', 'body', cyl(.27, .31, .12, 14), 0, 2.37, 0, [1, 1, 1.05]);
      add('cap', 'body', cyl(.305, .305, .06, 14), 0, 2.31, 0, [1, 1, 1.05]);
      add('cap', 'body', box(.36, .025, .22), 0, 2.29, .29);
      add('gold', 'body', box(.08, .08, .02), 0, 2.36, .325);
    }
    // arms: shoulder cap, upper arm, elbow, forearm, hand with thumb (long sleeves)
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'aL' : 'aR', px = s * .38, py = 1.75;
      add('shirt', L, sph(10, 8), px, py, 0, [.098, .098, .098]);
      add('shirt', L, cyl(.105, .082, .46, 10), px, py - .23, 0);
      add('shirt', L, cyl(.082, .062, .4, 10), px, py - .66, 0, null, null, 'lo');
      add('skin', L, sph(8, 6), px, py - .94, .005, [.058, .1, .042], null, 'lo');
      add('skin', L, sph(6, 5), px - s * .05, py - .9, .02, [.022, .045, .022], null, 'lo');
    }
    // legs: thigh, knee, calf (trousers), shoe with sole
    for (const s of [-1, 1]) {
      const L = s < 0 ? 'lL' : 'lR', lx = s * .15, ly = .8;
      add('pants', L, cyl(.138, .104, .42, 10), lx, ly - .21, 0, null, null, 'up');
      add('pants', L, cyl(.104, .072, .38, 10), lx, ly - .61, 0, null, null, 'lo');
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
  function groups(capOn) {
    const k = capOn ? 1 : 0; if (cache[k]) return cache[k];
    const by = {};
    for (const p of defs(capOn, false)) {
      const piv = PIV[p.limb]; if (piv) p.geo.translate(-piv[0], -piv[1], -piv[2]);
      ((by[p.limb] = by[p.limb] || {})[p.role] = by[p.limb][p.role] || []).push(p.geo);
    }
    const out = {};
    for (const L in by) { out[L] = {}; for (const r in by[L]) out[L][r] = merge(by[L][r]) }
    return cache[k] = out;
  }
  function make(color, o) {
    o = o || {};
    const G = groups(!!o.cap), L = c => new T.MeshLambertMaterial({ color: c });
    const shirt = L(color == null ? 0x4aa3ff : color), skin = L(o.skin == null ? 0xd6a27c : o.skin), pants = L(o.pants == null ? 0x26364f : o.pants), hair = L(o.hair == null ? 0x34251d : o.hair), shoe = L(o.shoe == null ? 0x1b1b1f : o.shoe);
    const M = { shirt, skin, pants, hair, shoe, belt: L(0x2a1d12), white: L(0xf2f2ee), dark: L(0x151515), mouth: L(0x8a4a45), gold: L(0xc9a43a), cap: L(o.cap || 0x14264f) };
    const g = new T.Group(), meshes = {};
    const put = (parent, limb, order) => { const set = G[limb] || {}; for (const r of order) if (set[r]) { const m = new T.Mesh(set[r], M[r]); parent.add(m); meshes[limb + '.' + r] = m } };
    put(g, 'body', ['shirt', 'skin', 'hair', 'pants', 'belt', 'white', 'dark', 'mouth', 'gold', 'cap']);
    for (const l of ['aL', 'aR', 'lL', 'lR']) {
      const grp = new T.Group(); grp.position.set(PIV[l][0], PIV[l][1], PIV[l][2]); g.add(grp); g[l] = grp;
      put(grp, l, l[0] === 'a' ? ['shirt', 'skin'] : ['pants', 'shoe']);   // legs: children[0] = trousers, children[1] = shoe (the cosmetics code relies on this)
    }
    g.mat = shirt; g.skinMat = skin; g.pantsMat = pants; g.hairMat = hair; g.shoeMat = shoe;
    g.userData.parts = { shirt: meshes['body.shirt'], head: meshes['body.skin'], hair: meshes['body.hair'] };
    return g;
  }

  // ---- merged vertex-coloured person (crowds, officers, riders)
  const FIX = { belt: [.16, .11, .07], white: [.95, .95, .93], dark: [.08, .08, .08], mouth: [.54, .29, .27], gold: [.79, .64, .23] };
  function staticGeo(c, scale, o) {
    o = o || {}; scale = scale || .72;
    const col = Object.assign({ skin: [.84, .64, .49], shirt: [.2, .45, .8], pants: [.15, .2, .35], hair: [.15, .1, .07], shoe: [.1, .1, .12], cap: [.1, .14, .3] }, c || {});
    const P = defs(!!(c && c.cap), true), list = [];
    const m4 = new T.Matrix4(), rotAbout = (geo, piv, ang) => { m4.makeTranslation(-piv[0], -piv[1], -piv[2]); geo.applyMatrix4(m4); geo.rotateX(ang); m4.makeTranslation(piv[0], piv[1], piv[2]); geo.applyMatrix4(m4) };
    for (const p of P) {
      if (o.sit) {   // seated on a bike or jet ski: thighs forward, shins down, arms reaching for the handlebars
        if (p.limb[0] === 'l') { const hip = PIV[p.limb]; if (p.sub === 'lo') rotAbout(p.geo, [hip[0], hip[1] - .42, 0], 1.3); rotAbout(p.geo, hip, -1.45) }
        else if (p.limb[0] === 'a') rotAbout(p.geo, PIV[p.limb], -1.0);
      }
      list.push(paint(p.geo, col[p.role] || FIX[p.role] || col.shirt));
    }
    const g = merge(list); g.scale(scale, scale, scale);
    if (o.at) g.translate(o.at[0], o.at[1], o.at[2]);
    return g;
  }

  window.gcBody = { make, staticGeo, merge, paint, defs, PIV };
})();
