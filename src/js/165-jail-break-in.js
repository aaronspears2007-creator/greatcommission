// ================= v320 JAIL BREAK-IN: Break Them Out is played inside a jail you walk into =================
// window.gcJbBreakIn(ok): builds a small jail (yard, front door, side door, window, lobby, cell block, back door) far off the map and walks you in.
// v329: besides the back door there are two more ways out: a forged transfer order at the desk, and a boosted climb over the yard wall.
// Three ways in: the desk (needs the uniforms: answer small-talk questions), the breaker box (cuts the power: side door opens, guards see far less),
// the window (ease it open while nobody looks). Then pick the cell lock, let the three believers follow you and leave by the back door.
// Guards patrol with a light cone. Caught = thrown back to the street, heat up, nothing lost. LEAVE (south edge) steps back out.
(() => {
  if (typeof THREE === 'undefined' || !window.gcShared) return;
  const JX = -29800, JZ = -52000, HW = 24, HD = 20, H = 3.4;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const pk = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => a.map(x => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map(x => x[1]);
  const mats = {}, mt = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  let inm = [], room = null, FU = [], ST = [], GD = [], kin = [], S0 = null, done = null, ST0 = null, cur = null, cool = 0;

  const B = (g, w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt(c)); m.position.set(JX + x, y, JZ + z); g.add(m); return m };
  const W = (g, w, h, d, x, z, c) => { const m = B(g, w, h, d, x, h / 2, z, c); FU.push({ x: JX + x, z: JZ + z, w, d }); return m };
  const stn = (x, z, k, l) => ST.push({ x: JX + x, z: JZ + z, k, l });
  const blocker = (g, w, d, x, z, c, h) => { const m = B(g, w, h || H, d, x, (h || H) / 2, z, c), f = { x: JX + x, z: JZ + z, w, d }; FU.push(f); return { m, f } };
  const open = b => { b.m.visible = false; const i = FU.indexOf(b.f); if (i >= 0) FU.splice(i, 1) };
  const blk = (x, z, r) => {
    if (x < JX - HW + .3 + r || x > JX + HW - .3 - r || z < JZ - HD + .3 + r || z > JZ + HD - .3 - r) return true;
    for (const f of FU) if (Math.abs(x - f.x) < f.w / 2 + r && Math.abs(z - f.z) < f.d / 2 + r) return true;
    return false;
  };
  const camc = () => { cam.position.x = clamp(cam.position.x, JX - HW + .3, JX + HW - .3); cam.position.z = clamp(cam.position.z, JZ - HD + .3, JZ + HD - .3); cam.position.y = clamp(cam.position.y, .4, H - .3) };
  function sign(g, t, x, y, z, w, col) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d');
    c.fillStyle = col; c.fillRect(0, 0, 512, 96); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(4, 4, 504, 88);
    c.fillStyle = '#fff'; c.font = 'bold 46px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 256, 50);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 96 / 512), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
    m.position.set(JX + x, y, JZ + z); g.add(m);
  }
  function guardFig(g, x, z) { const p = gcBody.make(0x1f3f7a, { pants: 0x2b2f3a, cap: 0x14264f }); p.scale.setScalar(.72); p.position.set(JX + x, 0, JZ + z); g.add(p); return p }
  function patrol(g, x, z, a, b, range, route) {
    const p = guardFig(g, x, z), gm = new THREE.BufferGeometry();
    gm.setAttribute('position', new THREE.Float32BufferAttribute([0, .05, 0, -range * .7, .05, range, range * .7, .05, range], 3));
    const cone = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: .24, side: THREE.DoubleSide, depthWrite: false })); p.add(cone);
    GD.push({ m: p, cone, full: range, pts: [[JX + a, JZ + z], [JX + b, JZ + z]], i: 0, route: route ? route.map(r => [JX + r[0], JZ + r[1]]) : null, ri: 0 });
  }

  function build() {
    FU = []; ST = []; GD = []; kin = []; inm = [];
    const g = new THREE.Group(), wc = 0xa9a7a2;
    B(g, 2 * HW, .2, 2 * HD, 0, -.1, 0, 0x555c55); B(g, 2 * HW, .2, 26, 0, H + .1, -7, 0x2e2f31);
    B(g, 2 * HW, .04, 13, 0, .02, 13.5, 0x4a5a40);   // the street side is grass and gravel
    // outer wall (back, sides) and the front wall with three openings
    W(g, 2 * HW, 4, .3, 0, -HD + .2, wc); W(g, .3, 4, 2 * HD, -HW + .2, 0, wc); W(g, .3, 4, 2 * HD, HW - .2, 0, wc);
    const fz = 7;
    const seg = (x0, x1) => W(g, x1 - x0, H, .3, (x0 + x1) / 2, fz, wc);
    seg(-24, -15.2); seg(-12.8, -1.6); seg(1.6, 12.8); seg(15.2, 24);
    const doorB = blocker(g, 3.2, .3, 0, fz, 0x3a3d40, 2.6), sideB = blocker(g, 2.4, .3, -14, fz, 0x3a3d40, 2.6), winB = blocker(g, 2.4, .3, 14, fz, 0x6f9fd0, 2.6);
    winB.m.material = new THREE.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: .45 });
    B(g, 3.2, H - 2.6, .3, 0, 2.6 + (H - 2.6) / 2, fz, wc); B(g, 2.4, H - 2.6, .3, -14, 2.6 + (H - 2.6) / 2, fz, wc);
    // inside: lobby (z 0..7), dividing wall, cell block (z -20..-2)
    W(g, 21, H, .3, -13.5, -2, wc); W(g, 21, H, .3, 13.5, -2, wc);
    // the cell (north-east) with a locked door
    W(g, .3, H, 9, 8, -15.5, 0x9a9a96); W(g, 12, H, .3, 14, -20 + 1, 0x9a9a96); W(g, .3, H, 9, 20, -15.5, 0x9a9a96);
    W(g, 5, H, .3, 10.5, -11, 0x9a9a96); W(g, 5, H, .3, 17.5, -11, 0x9a9a96);
    const cellB = blocker(g, 4, .3, 14, -11, 0x3a3d40, 2.6); B(g, 4, H - 2.6, .3, 14, 2.6 + (H - 2.6) / 2, -11, 0x9a9a96);
    // furniture
    W(g, 5, 1, 1.2, 0, 3.4, 0x8a8f96); W(g, 3, .8, 1, -16, 3, 0x6b4a2b); W(g, 3, .8, 1, 16, 3, 0x6b4a2b);
    sign(g, 'COUNTY JAIL', 0, 3, 7.3, 3.6, '#14264f'); sign(g, 'FRONT DESK', 0, 3, 5.8, 2.6, '#14264f');
    sign(g, 'BREAKER BOX', -18, 2.6, 7.4, 2.4, '#6a4a14'); B(g, 1.6, 1.8, .3, -18, 1.4, 7.5, 0x555c63);
    B(g, .2, .2, .05, -18.3, 1.8, 7.7, 0xe5483d); B(g, .2, .2, .05, -17.7, 1.8, 7.7, 0x2fa35a);
    sign(g, 'CELL BLOCK', 0, 3, -1.8, 2.6, '#444'); sign(g, 'BACK DOOR', -20, 3, -19.7, 2.4, '#7a1f1f');
    const backB = blocker(g, 3, .3, -20, -HD + 1.2, 0x7a1f1f, 2.6);
    // light and people
    const a = gcAmb(); g.add(a); for (const [x, z] of [[0, 3], [-14, -10], [14, -14], [0, 14]]) { const l = new THREE.PointLight(0xc4cbd2, .35, 18); l.position.set(JX + x, 3, JZ + z); g.add(l) }
    room = g; sc.add(g);
    const dg = guardFig(g, 0, 1.6); dg.rotation.y = 0;
    patrol(g, -20, 11, -20, 20, 9); patrol(g, -18, 4.6, -22, -6, 8, [[0, 1.5], [0, -4], [17, -8]]); patrol(g, -16, -6, -20, 20, 9, [[17, -6.2]]);
    stn(0, 8.4, 'door', '👮 SPEAK TO THE GUARD · E'); stn(-18, 8.4, 'power', '⚡ OPEN THE BREAKER BOX · E'); stn(14, 8.4, 'window', '🪟 TRY THE WINDOW · E');
    sign(g, 'YARD WALL', HW - 1, 3, -4, 2.4, '#3d3d2a'); W(g, 1.4, 1.1, 1.8, HW - 2.4, -4, 0x7a5a32);   // a crate to climb from
    stn(HW - 4, -4, 'wall', '🧗 BOOST THEM OVER THE WALL · E'); stn(6, 1.6, 'order', '📄 SHOW THE TRANSFER ORDER · E');
    stn(0, 17.5, 'leave', '🚶 LEAVE · E'); stn(14, -9, 'cell', '🔓 PICK THE CELL LOCK · E'); stn(-20, -17.8, 'back', '🚪 BACK DOOR · E');
    inm = mix([1, 1, 1, 0, 0]).map((bel, i) => { const f = gcShared.figure(i + 1, .72); f.position.set(JX + 9.5 + i * 2.2, 0, JZ - 16.5); g.add(f); return { f, bel, i, joined: 0 } });
    for (const o of inm) stn(9.5 + o.i * 2.2, -16.3, 'in' + o.i, '💬 TALK TO THE INMATE · E');
    S0 = { t0: Date.now(), yardAnn: 0, warned: 0, doorB, sideB, winB, cellB, backB, cop: 0, dark: 0, free: 0, strikes: 0 };
  }
  // v331 yard time: every 60 s the inmates and half the guards go out to the yard for 20 s. Guard cones halve, and the wall boost is quicker.
  const yardNow = () => !!S0 && ((Date.now() - S0.t0) / 1000) % 60 >= 40;
  const yardLeft = () => Math.ceil(60 - ((Date.now() - S0.t0) / 1000) % 60), yardIn = () => Math.ceil(40 - ((Date.now() - S0.t0) / 1000) % 60);
  function destroy() {
    if (!room) return; sc.remove(room); room.traverse(o => { if (o.material && o.material.map) o.material.map.dispose() }); room = null;
    kin.forEach(k => sc.remove(k)); kin = [];
  }
  function leave(won) {
    if (!room) return; destroy(); window.HIN = null; P.position.set(ST0.x, 0, ST0.z); yaw = ST0.yaw; hud.style.display = 'none'; bt.style.display = 'none';
    try { gcSfx('door') } catch (e) {}
    const cb = done; done = null;
    if (won) { ae('stat', 'breakin_wins', 1); if (cb) cb() } else sy('You step back from the jail. Nobody saw you.');
  }
  function thrown(why) {
    ae('stat', 'breakin_caught', 1); try { gcStory.addHeat(10); gcSfx('buzz') } catch (e) {}
    P.position.set(JX, 0, JZ + 17); yaw = Math.PI; pitch = 0; S0.strikes++;
    sy('🚨 ' + why + ' A guard shoves you back into the street. Heat goes up. Whatever you opened stays open.');
  }

  // ---------- the desk: small talk, not an exam
  const QS = [
    ['Which shift are you on?', ['Night, same as always.', 'I just got here.', 'What shift is it?'], 0],
    ['Who sent you?', ['Dispatch, for the transfer paperwork.', 'Nobody sent me.', 'I do not remember.'], 0],
    ['Where is your partner?', ['Parking the car. He is right behind me.', 'I came alone, I think.', 'Why do you ask?'], 0],
    ['Badge?', ['Here. Quick, it is cold out.', 'I left it at home.', 'You do not need it.'], 0],
    ['Rough night?', ['Long one. Coffee first, then work.', 'Do not talk to me.', 'It is none of your business.'], 0],
    ['Is this about the cell block?', ['Yes, a routine check. It will not take long.', 'No.', 'I cannot say.'], 0]];
  function desk() {
    if (S0.cop || S0.doorB.m.visible === false) return sy('The door is already open.');
    const qs = mix(QS).slice(0, 3); let n = 0, wrong = 0;
    const box = document.createElement('div'); box.id = 'etModal';
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;background:rgba(5,10,16,.92);display:flex;color:#eee;font:15px system-ui;text-align:center';
    const btn = 'display:block;width:100%;min-height:52px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;margin:6px 0;padding:6px 10px';
    const draw = () => {
      const q = qs[n], ans = mix([0, 1, 2]);
      box.innerHTML = '<div style="width:min(340px,92vw);margin:auto"><h3>👮 The desk guard</h3><p>How it works: you are wearing a uniform. Answer like a tired officer would. Two odd answers and he calls it in.</p><p><b>"' + q[0] + '"</b></p>' +
        ans.map(i => '<button data-i="' + (i === q[2] ? 1 : 0) + '" style="' + btn + '">' + q[1][i] + '</button>').join('') + '<button data-b style="' + btn + ';min-height:44px">Step back</button></div>';
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.b !== undefined) return box.remove();
      if (b.dataset.i === '0') wrong++;
      if (wrong >= 2) { box.remove(); return thrown('He frowns. "Something is off about you."'); }
      if (++n >= qs.length) { box.remove(); S0.cop = 1; open(S0.doorB); try { gcSfx('door') } catch (e2) {} ae('stat', 'breakin_desk', 1); return sy('👮 "Go on through. Cell block is straight ahead." Guards inside will take you for staff.'); }
      draw();
    };
    document.body.appendChild(box); draw();
  }

  // ---------- v329 two more ways out: a forged transfer order at the desk, or over the yard wall
  const TQ = [
    ['Transfer? Nobody told me.', ['Dispatch sent it an hour ago. Here is the order.', 'It is a surprise to me too.', 'Ask somebody else.'], 0],
    ['Where are you taking them?', ['North block, it is on the order.', 'Somewhere warm.', 'I was not told.'], 0],
    ['Sign the book, please.', ['Sure. Date and time, there you go.', 'I forgot my pen. Forget the book.', 'You sign it.'], 0]];
  function leaveWith(kind) {
    window.gcJbFound = kin.length; window.gcJbHave = Math.max(1, kin.length); ae('stat', kind, 1); if (yardNow()) ae('stat', 'breakin_yardwin', 1); leave(true);
  }
  function transfer() {
    if (!S0.free || !kin.length) return sy('📄 You need people to transfer first. Open the cell and find the believers.');
    if (S0.orderBurned) return sy('The order is burned. Try another way out.');
    gcForge(() => {
      const qs = mix(TQ).slice(0, 2); let n = 0, wrong = 0;
      const box = document.createElement('div'); box.id = 'etModal';
      box.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;background:rgba(5,10,16,.92);display:flex;color:#eee;font:15px system-ui;text-align:center';
      const btn = 'display:block;width:100%;min-height:52px;border:0;border-radius:8px;font:600 15px system-ui;color:#fff;background:#33455f;margin:6px 0;padding:6px 10px';
      const draw = () => {
        const q = qs[n], ans = mix([0, 1, 2]);
        box.innerHTML = '<div style="width:min(340px,92vw);margin:auto"><h3>👮 The desk guard reads your order</h3><p>How it works: the order is good. Now sound like someone doing a boring job. Two odd answers and he calls it in.</p><p><b>"' + q[0] + '"</b></p>' +
          ans.map(i => '<button data-i="' + (i === q[2] ? 1 : 0) + '" style="' + btn + '">' + q[1][i] + '</button>').join('') + '</div>';
      };
      box.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.i === '0') wrong++;
        if (wrong >= 2) { box.remove(); S0.orderBurned = 1; return thrown('"This order looks wrong to me."') }
        if (++n >= qs.length) { box.remove(); sy('📄 He stamps the book and unlocks the front door. "Move them along." You walk out in a line.'); return leaveWith('breakin_order') }
        draw();
      };
      document.body.appendChild(box); draw();
    });
  }
  function overWall() {
    if (!S0.free || !kin.length) return sy('🧗 Nobody to boost yet. Open the cell and find the believers first.');
    const yd = yardNow(), secs = Math.max(2, 3 + kin.length * 2 - (yd ? 3 : 0));
    gcWatched('🧗 Boost them over the wall', secs, () => {
      try { gcStory.addHeat(4) } catch (e) {}
      sy('🧗 You boost each one up and over, then climb out after them. The rope scrapes the stone, and heat goes up a little.'); leaveWith('breakin_wall');
    });
  }

  // ---------- stations
  function act(s) {
    if (!room || !s || document.getElementById('etModal') || Date.now() < cool) return; cool = Date.now() + 400;
    const k = s.k;
    if (k === 'leave') return leave(false);
    if (k === 'door') return desk();
    if (k === 'order') return transfer();
    if (k === 'wall') return overWall();
    if (k === 'power') {
      if (S0.dark) return sy('The power is already out.');
      return gcBreaker('Cut the jail power', () => { S0.dark = 1; open(S0.sideB); GD.forEach(o => { o.cone.scale.set(.45, 1, .45) }); a0.intensity *= .35; ae('stat', 'breakin_dark', 1); sy('⚡ The lights die. The side door lock lets go, and the guards can hardly see.'); try { gcSfx('door') } catch (e) {} });
    }
    if (k === 'window') {
      if (!S0.winB.m.visible) return sy('The window is already open.');
      return gcWatched('🪟 Ease the window open', 4, () => { open(S0.winB); ae('stat', 'breakin_window', 1); sy('🪟 The window swings in. Climb through.') });
    }
    if (k === 'cell') {
      if (S0.free) return sy('The cell is empty now. Get them out the back.');
      return gcLockPick(() => {
        S0.free = 1; open(S0.cellB); open(S0.backB); try { gcSfx('door') } catch (e) {}
        sy('🔓 The cell opens. Five inmates look up. Talk to each one quietly: the believers are the ones who answer with a prayer. Then go out the back door.');
      }, '🔓 Cell lock');
    }
    if (k.startsWith('in')) {
      const o = inm[+k.slice(2)]; if (!S0.free) return sy('Behind the bars, someone watches you. The lock first.');
      if (o.joined) return sy('"Lead on," he whispers.');
      if (!o.bel) return sy(pk(['"Not me, friend. I am in for something else. Go, quietly."', '"Leave me. They would only come for me again."', '"Wrong cell. Keep your voice down."']));
      o.joined = 1; kin.push(o.f); ae('stat', 'breakin_found', 1);
      return sy(pk(['🙏 "The Lord is my shepherd." He steps up beside you.', '🙏 "I prayed someone would come. Take me."', '🙏 "Blessed are the ones who hold on." She takes your sleeve.']) + ' (' + kin.length + ' of 3)');
    }
    if (k === 'back') {
      if (!S0.free) return sy('🚪 The back door is locked from outside, and you have nobody with you yet.');
      if (kin.length < 3 && !S0.warned) { S0.warned = 1; return sy('⚠️ Only ' + kin.length + ' of 3 believers are with you. Press again to leave anyway, and the others stay behind.') }
      window.gcJbFound = kin.length; window.gcJbHave = Math.max(1, kin.length); if (yardNow()) ae('stat', 'breakin_yardwin', 1);
      leave(true);
    }
  }

  // ---------- chip, button, loop
  const hud = document.createElement('div');
  hud.style.cssText = 'display:none;position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);z-index:7;background:rgba(20,38,79,.9);color:#fff;border:2px solid #fff;border-radius:10px;padding:6px 12px;font:800 14px sans-serif;text-align:center;pointer-events:none';
  document.body.appendChild(hud);
  const bt = document.createElement('button'); bt.id = 'breakInBtn';
  bt.style.cssText = 'display:none;background:#14264f;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
  const as = document.getElementById('actStack'); if (as) as.appendChild(bt);
  bt.onclick = () => act(cur);
  const old = window.cpInteract; window.cpInteract = function () { if (room) { act(cur); return true } return old ? old.apply(this, arguments) : false };
  let a0 = { intensity: 1 };
  setInterval(() => {
    if (!room) { bt.style.display = 'none'; return }
    hud.style.display = 'block';
    hud.textContent = '⛓️ BREAK-IN · ' + (S0.cop ? '👮 desk ' : '') + (S0.dark ? '⚡ dark ' : '') + (!S0.winB.m.visible ? '🪟 open ' : '') + (S0.free ? '· believers ' + kin.length + '/3' : '· find the cell') + (yardNow() ? ' · 🔔 YARD TIME ' + yardLeft() + 's' : ' · 🔔 yard in ' + yardIn() + 's');
    const yn = yardNow(); if (yn && !S0.yardAnn) { S0.yardAnn = 1; ae('stat', 'breakin_yard', 1); sy('🔔 Yard time. Two guards walk out to the yard and stand watching the yard, and every light shrinks. Move now.') } else if (!yn) S0.yardAnn = 0;
    GD.forEach(o => { const k = (S0.dark ? .45 : 1) * (yn ? .5 : 1); o.cone.scale.set(k, 1, k) });
    let b = null, bd = 2.4;
    for (const s of ST) { const d = Math.hypot(P.position.x - s.x, P.position.z - s.z); if (d < bd) { bd = d; b = s } }
    if (b && b.k === 'door' && S0.cop) b = null;
    if (b && b.k.startsWith('in') && !S0.free) b = null;
    if (b && (b.k === 'order' || b.k === 'wall') && !(S0.free && kin.length)) b = null;
    cur = b; if (b) { bt.style.display = 'block'; bt.textContent = b.l } else bt.style.display = 'none';
  }, 250);
  setInterval(() => {
    if (!room) return;
    for (const o of GD) {
      const p = o.m.position, yd = yardNow();
      if (o.route) {   // v332: during yard time these two guards really walk to the yard, stand facing the cells, then walk back
        const n = o.route.length, w = yd ? (o.ri < n ? o.route[o.ri] : null) : (o.ri > 0 ? o.route[o.ri - 1] : null);
        if (w) { const ex = w[0] - p.x, ez = w[1] - p.z, ed = Math.hypot(ex, ez);
          if (ed < .3) o.ri += yd ? 1 : -1; else { p.x += ex / ed * .1; p.z += ez / ed * .1; o.m.rotation.y = Math.atan2(ex, ez); try { walk(o.m, performance.now() / 150, .6) } catch (e) {} }
          continue; }
        if (yd) { o.m.rotation.y = 0; continue; }
      }
      const t = o.pts[o.i], dx = t[0] - p.x, dz = t[1] - p.z, d = Math.hypot(dx, dz);
      if (d < .3) o.i = (o.i + 1) % 2; else { p.x += dx / d * .08; p.z += dz / d * .08; o.m.rotation.y = Math.atan2(dx, dz); try { walk(o.m, performance.now() / 170, .5) } catch (e) {} }
    }
    kin.forEach((f, i) => {   // the believers follow in a line
      const tx = P.position.x - Math.sin(yaw) * (1.4 + i * 1.1), tz = P.position.z - Math.cos(yaw) * (1.4 + i * 1.1), dx = tx - f.position.x, dz = tz - f.position.z, d = Math.hypot(dx, dz);
      if (d > 1.2) { const s = Math.min(d, .1); f.position.x += dx / d * s; f.position.z += dz / d * s; f.rotation.y = Math.atan2(dx, dz) }
    });
  }, 60);
  setInterval(() => {
    if (!room || document.getElementById('etModal')) return;
    const mul = (window.gcSightMul ? gcSightMul() : 1);
    for (const o of GD) {
      if (S0.cop && P.position.z - JZ < 7 && P.position.z - JZ > -2) continue;   // staff in the lobby are not stopped
      const dx = P.position.x - o.m.position.x, dz = P.position.z - o.m.position.z, d = Math.hypot(dx, dz), fx = Math.sin(o.m.rotation.y), fz = Math.cos(o.m.rotation.y);
      const reach = o.full * (S0.dark ? .45 : 1) * (yardNow() ? .5 : 1) * mul;
      if (d < 1.8 || (d < reach && (dx * fx + dz * fz) / (d || 1) > .82)) return thrown(d < 1.8 ? 'A guard bumped right into you.' : 'A guard spotted you.');
    }
  }, 120);

  window.gcJbBreakIn = ok => {
    if (room || window.HIN || document.getElementById('etModal')) return;
    ST0 = { x: P.position.x, z: P.position.z, yaw: yaw }; done = ok; build();
    a0 = gcAmbs && gcAmbs.length ? gcAmbs[gcAmbs.length - 1] : { intensity: 1 }; cool = Date.now() + 800;
    window.HIN = { blk, cam: camc }; P.position.set(JX, 0, JZ + 17); yaw = Math.PI; pitch = 0; try { gcSfx('door') } catch (e) {}
    sy('⛓️ The county jail. Three ways in: speak to the desk guard in your uniform, cut the power at the breaker box, or try the window. Stay out of the guards\' light.');
  };
})();
