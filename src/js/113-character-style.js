// ================= v246 CHARACTER STYLE: boy or girl, hairstyles, tops and bottoms with a live preview in MENU > Character =================
// The body itself (shapes for every hairstyle and outfit) lives in 00b-human-body.js: gcBody.restyle(figure, look), look = {sex:'m'|'f', hair, top, bot}.
// This file owns the picker in the Character screen, saves the look with your colours (profile, account and multiplayer all carry
// colors.sex / hs / tp / bt next to skin, shirt, pants, hair) and shows a spinning preview, because the game is first person.
(() => {
  const B = window.gcBody;
  if (!B || !B.restyle || typeof P === 'undefined' || typeof THREE === 'undefined') return;
  const $ = id => document.getElementById(id);
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const NAME = {
    hair: { short: 'Short', buzz: 'Buzz cut', spiky: 'Spiky', curly: 'Curly', afro: 'Afro', shaggy: 'Shaggy', long: 'Long', ponytail: 'Ponytail', pigtails: 'Pigtails', bob: 'Bob', bun: 'Bun', braid: 'Braid', pixie: 'Pixie' },
    top: { long: 'Long sleeve', tee: 'T-shirt', polo: 'Polo', blouse: 'Blouse', hoodie: 'Hoodie', sweater: 'Sweater', dress: 'Sundress', gown: 'Sunday dress' },
    bot: { long: 'Long pants', shorts: 'Shorts', cargo: 'Cargo pants', skirt: 'Skirt', maxi: 'Long skirt', leggings: 'Leggings' }
  };
  let look = B.norm(null);

  // ---- saved with the rest of the look (colors object)
  const pack = () => ({ sex: look.sex, hs: look.hair, tp: look.top, bt: look.bot });
  const has = c => !!c && (c.sex != null || c.hs != null || c.tp != null || c.bt != null);
  const fromColors = c => B.norm({ sex: c.sex, hair: c.hs, top: c.tp, bot: c.bt });
  function applyAll() {
    try { B.restyle(P, look) } catch (e) {}
    try { if (typeof drv !== 'undefined' && drv && drv.rider) B.restyle(drv.rider, look, { ride: true }) } catch (e) {}
  }
  function set(c, keepIfMissing) {   // a profile, account or saved look was loaded
    if (!has(c)) { if (keepIfMissing) return; look = B.norm(null) } else look = fromColors(c);
    applyAll(); refreshUI();
  }
  function remote(g, c) { B.restyle(g, has(c) ? fromColors(c) : null) }   // another player's figure
  // the rider that sits in your vehicle copies your colours when you get in: copy the look too (nobody rides in a skirt)
  if (typeof syncRider === 'function') { const _s = syncRider; syncRider = function (r) { _s(r); try { B.restyle(r, look, { ride: true }) } catch (e) {} } }

  // ---- achievements: New Look (changes) and Fashion Show (different styles tried)
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  function track(changed) {
    if (changed) ae('stat', 'look_changes', 1);
    try {
      const k = 'gc_looktried_' + uid(); let s = []; try { s = JSON.parse(localStorage.getItem(k) || '[]') || [] } catch (e) {}
      for (const id of ['h:' + look.hair, 't:' + look.top, 'b:' + (look.top === 'dress' || look.top === 'gown' ? '' : look.bot), 's:' + look.sex]) if (id.length > 2 && s.indexOf(id) < 0) s.push(id);
      localStorage.setItem(k, JSON.stringify(s)); ae('max', 'looks_tried', s.length);
    } catch (e) {}
  }

  // ---- the picker
  const css = document.createElement('style');
  css.textContent = '#gcStyle{margin:10px 0 4px;text-align:left}#gcStyle .gcT{font-size:11px;letter-spacing:2px;font-weight:900;color:#a9d8b8;margin:12px 0 6px}' +
    '#gcStyle .gcChips{display:flex;flex-wrap:wrap;gap:6px}#customCard #gcStyle button.gcChip{background:#26352f;border:1px solid #fff4;border-radius:999px;padding:7px 11px;font-size:13px;font-weight:700}' +
    '#customCard #gcStyle button.gcChip.on{background:#287b4b;border-color:#fff;box-shadow:0 0 0 2px #fff3}#customCard #gcStyle .gcSex button.gcChip{flex:1;font-size:15px;padding:10px}' +
    '#gcStyle .gcPv{display:flex;justify-content:center;background:radial-gradient(#2b4a3d,#0f1d19);border-radius:12px;border:1px solid #8fc7a1;height:222px;overflow:hidden}' +
    '#gcStyle .gcPv canvas{width:150px;height:220px;touch-action:none;cursor:grab}#gcStyle .gcNote{font-size:12px;opacity:.75;margin-top:6px}';
  document.head.appendChild(css);
  const sec = document.createElement('div'); sec.id = 'gcStyle';
  sec.innerHTML = '<div class="gcT">YOUR LOOK</div><div class="gcPv" id="gcPv"></div><div class="gcNote">Drag the picture to turn around.</div>' +
    '<div class="gcT">CHARACTER</div><div class="gcChips gcSex"><button type="button" class="gcChip" data-sex="m">👦 Boy</button><button type="button" class="gcChip" data-sex="f">👧 Girl</button></div>' +
    '<div class="gcT">HAIRSTYLE</div><div class="gcChips" id="gcHair"></div>' +
    '<div class="gcT">TOP</div><div class="gcChips" id="gcTop"></div>' +
    '<div class="gcT" id="gcBotT">BOTTOM</div><div class="gcChips" id="gcBot"></div><div class="gcNote" id="gcBotNote" style="display:none">Your dress covers this. Its sash uses the pants colour.</div>';
  const bar = document.querySelector('#customCard .profBar');
  if (bar) bar.after(sec); else $('customCard').querySelector('p').after(sec);

  function chips(el, kind, list) {
    el.innerHTML = '';
    for (const id of list) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gcChip' + (look[kind === 'hair' ? 'hair' : kind] === id ? ' on' : '');
      b.textContent = NAME[kind][id]; b.onclick = () => commit({ [kind]: id }); el.appendChild(b);
    }
  }
  function refreshUI() {
    sec.querySelectorAll('[data-sex]').forEach(b => b.classList.toggle('on', b.dataset.sex === look.sex));
    chips($('gcHair'), 'hair', B.LISTS.hair[look.sex]); chips($('gcTop'), 'top', B.LISTS.top[look.sex]); chips($('gcBot'), 'bot', B.LISTS.bot[look.sex]);
    const dr = look.top === 'dress' || look.top === 'gown';
    $('gcBot').style.display = dr ? 'none' : 'flex'; $('gcBotT').style.display = dr ? 'none' : 'block'; $('gcBotNote').style.display = dr ? 'block' : 'none';
    const ls = document.querySelector('label[for=shirtColor]'), lp = document.querySelector('label[for=pantsColor]');
    if (ls) ls.textContent = dr ? 'Dress' : 'Shirt'; if (lp) lp.textContent = dr ? 'Sash' : (look.sex === 'f' ? 'Pants / skirt' : 'Pants');
  }
  sec.querySelectorAll('[data-sex]').forEach(b => b.onclick = () => commit({ sex: b.dataset.sex }));
  function commit(patch) {
    look = B.norm(Object.assign({}, look, patch)); applyAll(); refreshUI(); track(true);
    try { $('skinColor').dispatchEvent(new Event('input', { bubbles: true })) } catch (e) {}   // saves the profile / account and updates multiplayer
  }
  const rl = $('randomLook'); if (rl) rl.addEventListener('click', () => { look = B.randomLook(); applyAll(); refreshUI(); track(true) });
  refreshUI();
  // first load: the active saved profile (bundle-02 runs before this file exists)
  try { const d = JSON.parse(localStorage.getItem('gc_profiles')); const p = d && d.list && d.list.find(x => x.id === d.active); if (p && p.colors) set(p.colors) } catch (e) {}

  // ---- spinning preview (own small renderer, only while the Character screen is open)
  let pv = null;
  function startPreview() {
    if (pv) return; const holder = $('gcPv'); if (!holder) return;
    const cv = document.createElement('canvas'); holder.appendChild(cv);
    let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch (e) { holder.removeChild(cv); return }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(150, 220, false);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 150 / 220, .1, 60);
    cam.position.set(0, 1.3, 6.6); cam.lookAt(0, 1.18, 0);
    scene.add(new THREE.AmbientLight(0xffffff, .8)); const dl = new THREE.DirectionalLight(0xffffff, .7); dl.position.set(2, 4, 5); scene.add(dl);
    const fig = B.make(0x4aa3ff); fig.rotation.y = .5; scene.add(fig);
    const s = { renderer, cv, fig, drag: false, lx: 0, raf: 0 };
    cv.addEventListener('pointerdown', e => { s.drag = true; s.lx = e.clientX; try { cv.setPointerCapture(e.pointerId) } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (s.drag) { fig.rotation.y += (e.clientX - s.lx) * .012; s.lx = e.clientX } });
    const up = () => { s.drag = false }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const loop = () => {
      s.raf = requestAnimationFrame(loop);
      try {
        B.restyle(fig, look);
        fig.mat.color.copy(P.mat.color); fig.skinMat.color.copy(P.skinMat.color); fig.pantsMat.color.copy(P.pantsMat.color); fig.hairMat.color.copy(P.hairMat.color);
        if (!s.drag) fig.rotation.y += .012;
        renderer.render(scene, cam);
      } catch (e) {}
    };
    pv = s; loop();
  }
  function stopPreview() {
    if (!pv) return; cancelAnimationFrame(pv.raf);
    try { pv.renderer.dispose(); if (pv.renderer.forceContextLoss) pv.renderer.forceContextLoss() } catch (e) {}
    if (pv.cv.parentNode) pv.cv.parentNode.removeChild(pv.cv); pv = null;
  }
  const panel = $('customPanel');
  const sync = () => { if (panel.style.display && panel.style.display !== 'none') startPreview(); else stopPreview() };
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['style'] }); sync();

  window.gcLook = { pack, set, remote, get: () => look };
})();
