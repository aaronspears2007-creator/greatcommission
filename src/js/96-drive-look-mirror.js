// ================= v201 DRIVE LOOK MIRROR: free look and a rearview mirror while driving =================
// FREE LOOK: while you drive (or ride as a passenger), drag on the screen (mouse or finger) to look all the way around, up and down.
//   Hold Z, or press and hold the mirror, to look straight behind you. Let go and the view slides back behind your vehicle after a moment.
// REARVIEW MIRROR: a small mirror at the top of the screen shows what is behind your vehicle (flipped, like a real mirror).
//   It is a second, small render of the scene into a render target, drawn into the corner of the canvas after the main frame.
//   Shown for every vehicle except planes; hidden indoors and with the HIDE button (body.hv-all). Stats: look_arounds, look_backs.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

  // ---------- free look ----------
  let lookYaw = 0, lookPitch = 0, idle = 9, backKey = false, backTap = false, usedThisTrip = false, backedThisTrip = false, lastV = null;
  const ptrs = new Map();
  cv.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }) });
  const endP = e => { ptrs.delete(e.pointerId); idle = 0 };
  window.addEventListener('pointerup', endP); window.addEventListener('pointercancel', endP);
  window.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (!(typeof drv !== 'undefined' && drv) && !(typeof pax !== 'undefined' && pax)) return;
    if (ptrs.size >= 2) return;                 // two fingers = pinch zoom, handled by the game
    yaw += dx * .005;                           // undo the game's own drag turn: the driving camera takes its heading from the vehicle
    lookYaw = wrapA(lookYaw - dx * .005); lookPitch = clamp(lookPitch - dy * .004, -.6, 1.1); idle = 0;
    if (!usedThisTrip && Math.abs(lookYaw) > 1.2) { usedThisTrip = true; ae('stat', 'look_arounds', 1) }
  }, { passive: true });
  document.addEventListener('keydown', e => {
    if (e.code !== 'KeyZ' || e.repeat || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    backKey = true;
  });
  document.addEventListener('keyup', e => { if (e.code === 'KeyZ') { backKey = false; idle = 0 } });
  window.addEventListener('blur', () => { backKey = false; backTap = false });

  function updateLook(dt) {
    const back = backKey || backTap;
    if (back) {
      const tgt = lookYaw < 0 ? -Math.PI : Math.PI;
      lookYaw += (tgt - lookYaw) * Math.min(1, dt * 9); lookPitch += (.28 - lookPitch) * Math.min(1, dt * 6); idle = 0;
      if (!backedThisTrip && Math.abs(lookYaw) > 2.6) { backedThisTrip = true; ae('stat', 'look_backs', 1) }
    } else if (ptrs.size === 0) {
      idle += dt;
      if (idle > 1.1) { const k = Math.exp(-dt * 5); lookYaw = wrapA(lookYaw) * k; lookPitch *= k; if (Math.abs(lookYaw) < .002) lookYaw = 0; if (Math.abs(lookPitch) < .002) lookPitch = 0 }
    }
  }
  const origCam = window.chaseCam;
  const dir = new THREE.Vector3();
  window.chaseCam = function (dt, vv) {
    origCam.apply(this, arguments);
    try {
      const v = vv || drv;
      if (v !== lastV) { lastV = v; lookYaw = 0; lookPitch = 0; idle = 9; usedThisTrip = false; backedThisTrip = false }
      updateLook(dt);
      if (lookYaw || lookPitch) {
        cam.getWorldDirection(dir);
        const y = Math.atan2(dir.x, dir.z) + lookYaw, p = clamp(Math.asin(clamp(dir.y, -1, 1)) + lookPitch, -1.35, 1.35), cp = Math.cos(p);
        cam.lookAt(cam.position.x + Math.sin(y) * cp * 10, cam.position.y + Math.sin(p) * 10, cam.position.z + Math.cos(y) * cp * 10);
      }
    } catch (e) {}
  };

  // ---------- rearview mirror ----------
  const MW = 512, MH = 150, ASPECT = MW / MH;
  const rt = new THREE.WebGLRenderTarget(MW, MH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  const mcam = new THREE.PerspectiveCamera(27, ASPECT, .5, cam.far);
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const qg = new THREE.PlaneGeometry(2, 2), uv = qg.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));   // flip left-right, like a real mirror
  uv.needsUpdate = true;
  qs.add(new THREE.Mesh(qg, new THREE.MeshBasicMaterial({ map: rt.texture, depthTest: false, depthWrite: false })));

  const box = document.createElement('div'); box.id = 'gcMirror';
  const st = document.createElement('style');
  st.textContent = '#gcMirror{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);z-index:6;display:none;box-sizing:border-box;border:3px solid #15181d;border-radius:12px;box-shadow:0 2px 8px #0009,inset 0 0 0 1px #ffffff33;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}'
    + '#gcMirror span{position:absolute;right:6px;bottom:2px;font:700 9px system-ui,sans-serif;color:#fff;opacity:.55;text-shadow:0 0 3px #000;pointer-events:none}'
    + 'body.hv-all #gcMirror{display:none!important}'
    + 'body.gc-mirror #achBar{top:calc(env(safe-area-inset-top,0px) + var(--gcm-h,0px) + 12px)!important}body.gc-mirror #achToast{top:calc(env(safe-area-inset-top,0px) + var(--gcm-h,0px) + 58px)!important}';
  document.head.appendChild(st);
  box.innerHTML = '<span>REAR · hold to look back</span>';
  document.body.appendChild(box);
  box.addEventListener('pointerdown', e => { backTap = true; e.stopPropagation(); try { box.setPointerCapture(e.pointerId) } catch (_) {} });
  const upTap = () => { backTap = false; idle = 0 };
  box.addEventListener('pointerup', upTap); box.addEventListener('pointercancel', upTap); box.addEventListener('lostpointercapture', upTap);

  let shown = false, frame = 0, rect = null, rectT = 0;
  const size = () => {
    const w = Math.round(clamp(innerWidth * .34, 170, 340)), h = Math.round(w / ASPECT);
    box.style.width = w + 'px'; box.style.height = h + 'px'; document.body.style.setProperty('--gcm-h', h + 'px'); rect = null;
  };
  size(); addEventListener('resize', size);
  const v4 = new THREE.Vector4(), s4 = new THREE.Vector4();
  const orig = R.render;
  R.render = function (s, c) {
    orig.call(this, s, c);
    if (s !== sc || c !== cam) return;
    try { mirror(this) } catch (e) { setShown(false) }
  };
  function setShown(on) { if (on !== shown) { shown = on; box.style.display = on ? 'block' : 'none'; document.body.classList.toggle('gc-mirror', on) } }
  function mirror(r) {
    const v = typeof drv !== 'undefined' ? drv : null;
    const ok = v && v.t !== 'plane' && !window.HIN && !(typeof over !== 'undefined' && over) && !(typeof paused !== 'undefined' && paused) && !document.body.classList.contains('hv-all');
    setShown(!!ok); if (!ok) return;
    const now = performance.now(); if (!rect || now - rectT > 500) { rect = box.getBoundingClientRect(); rectT = now }
    const cr = cv.getBoundingClientRect(); if (!rect.width) return;
    // refresh the mirror image every other frame (cheap), draw it every frame (the main frame clears the canvas)
    if ((frame++ & 1) === 0) {
      const g = v.g.position, h = v.h, hy = v.t === 'car' ? 1.55 : v.t === 'ski' ? 1.6 : 1.9;
      mcam.position.set(g.x - Math.sin(h) * .3, g.y + hy, g.z - Math.cos(h) * .3);
      mcam.lookAt(g.x - Math.sin(h) * 20, g.y + hy - .5, g.z - Math.cos(h) * 20);
      const vis = v.g.visible, pv = P.visible; v.g.visible = false; P.visible = false;
      const ac = r.autoClear; r.autoClear = true;
      r.setRenderTarget(rt); r.render(sc, mcam); r.setRenderTarget(null);
      r.autoClear = ac; v.g.visible = vis; P.visible = pv;
    }
    const x = rect.left - cr.left + 3, y = cr.height - (rect.top - cr.top + rect.height) + 3, w = rect.width - 6, hh = rect.height - 6;
    r.getViewport(v4); r.getScissor(s4); const st0 = r.getScissorTest(), ac0 = r.autoClear;
    r.setViewport(x, y, w, hh); r.setScissor(x, y, w, hh); r.setScissorTest(true); r.autoClear = false;
    r.clearDepth(); r.render(qs, qc);
    r.autoClear = ac0; r.setScissorTest(st0); r.setScissor(s4.x, s4.y, s4.z, s4.w); r.setViewport(v4.x, v4.y, v4.z, v4.w);
  }
})();
