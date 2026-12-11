// ================= v204 WALLPAPERS: pick the phone background and the start/menu screen wallpaper =================
// Choice saved as gc_wall_<id> = {ph, st} (in CPRE, so it syncs). A player's own picture stays on this device (gc_wallimg_<ph|st>_<id>).
(() => {
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const load = () => { try { return JSON.parse(get('gc_wall_' + uid())) || {} } catch (e) { return {} } };
  const grad = (a, b) => 'linear-gradient(160deg,' + a + ',' + b + ')';
  const SEASON = () => { const m = new Date().getMonth(); return m < 2 || m === 11 ? grad('#2b4a6f', '#0d1b2e') : m < 5 ? grad('#3f7d54', '#7a4a68') : m < 8 ? grad('#146c8c', '#a8661f') : grad('#8a3f1d', '#3a2413') };
  const P_ = { def: ['Original', ''], night: ['Night sky', grad('#1b1f4b', '#05060f')], sunrise: ['Sunrise', grad('#a8462f', '#3b2152')], forest: ['Forest', grad('#1f5136', '#0a1a12')],
    ocean: ['Ocean', grad('#0f5f86', '#06182b')], plum: ['Plum', '#40234f'], slate: ['Slate', '#2b333f'], black: ['Black', '#000000'], season: ['This season', ''] };
  const css = where => { const k = load()[where] || 'def'; if (k === 'own') { const d = get('gc_wallimg_' + where + '_' + uid()); return d ? 'linear-gradient(#0006,#0006),url("' + d + '") center/cover' : '' } return k === 'season' ? SEASON() : (P_[k] || P_.def)[1] };
  const st = document.createElement('style'); document.head.appendChild(st);
  let last = null;
  function apply() {
    const p = css('ph'), s = css('st'), t = (p ? '#menuPop#menuPop .popCard{background:' + p + '!important}' : '') + (s ? '#startMenu#startMenu{background:' + s + '!important}' : '');
    if (t !== last) st.textContent = last = t;
  }
  function set(where, k) {
    const v = load(); v[where] = k;
    try { localStorage.setItem('gc_wall_' + uid(), JSON.stringify(v)); window.cpDirty && window.cpDirty() } catch (e) {}
    try { achEvent('stat', 'wallpapers', 1) } catch (e) {} apply(); render();
  }
  function own(where, file) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const r = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      try { localStorage.setItem('gc_wallimg_' + where + '_' + uid(), c.toDataURL('image/jpeg', .75)); set(where, 'own') } catch (e) { note = 'That picture would not fit in storage. Try a smaller one.'; render() } };
    img.onerror = () => { URL.revokeObjectURL(url); note = 'That file is not a picture I can open.'; render() };
    img.src = url;
  }
  let pop = null, note = '';
  function render() {
    if (!pop) return; const v = load();
    const row = (w, title) => '<h3 style="margin:12px 0 6px">' + title + '</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' + Object.keys(P_).map(k => '<button data-w="' + w + ':' + k + '" style="height:54px;color:#fff;font-weight:700;border-radius:9px;background:' + (k === 'season' ? SEASON() : P_[k][1] || '#101a2b') + ';border:' + ((v[w] || 'def') === k ? '3px solid #ffe27a' : '1px solid #fff8') + '">' + P_[k][0] + '</button>').join('') + '</div>'
      + '<label style="display:block;margin-top:6px;font-size:13px">' + (v[w] === 'own' ? '✅ Using your picture. Change it: ' : 'Your own picture: ') + '<input type="file" accept="image/*" data-f="' + w + '"></label>';
    pop.innerHTML = '<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;width:min(420px,92vw);max-height:86vh;overflow:auto;padding:14px"><h2 style="margin:0">🖼️ Wallpapers <button data-x="1" style="float:right">Close</button></h2>' + (note ? '<p>' + note + '</p>' : '') + row('ph', 'Phone') + row('st', 'Start screen') + '<p style="font-size:12px;opacity:.8">Your own pictures stay on this device. Saved photo mode shots work here too.</p></div>';
  }
  function open() {
    if (!pop) { pop = document.createElement('div'); pop.id = 'wallPop'; pop.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0009;display:flex;align-items:center;justify-content:center';
      pop.addEventListener('click', e => { if (e.target === pop || e.target.dataset.x) { pop.style.display = 'none'; return } const b = e.target.closest('[data-w]'); if (b) { note = ''; set(...b.dataset.w.split(':')) } });
      pop.addEventListener('change', e => { const w = e.target.dataset.f, f = e.target.files && e.target.files[0]; if (w && f) { note = ''; own(w, f) } });
      document.body.appendChild(pop) }
    note = ''; render(); pop.style.display = 'flex';
  }
  const b = document.querySelector('[data-a=wallpaper]'); if (b) b.addEventListener('click', open);
  apply(); setInterval(apply, 2000); // the account can sign in after load
})();
