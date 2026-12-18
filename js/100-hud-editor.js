// ================= v205 SCREEN EDITOR: drag, resize or hide the items on screen =================
// Saved as gc_layout_<id> = {elementId:{x,y,s,off}}; x and y are fractions of the screen so it carries across devices (in CPRE, so it syncs).
// Uses the CSS "translate" and "scale" properties, which do not disturb each item's own transform or show/hide settings.
(() => {
  const ITEMS = { top: 'Info panel', funds: 'Wallet', needs: 'Needs', fuelHud: 'Fuel', missionStatus: 'Mission text', mini: 'Minimap', achBar: 'Achievement bar', actStack: 'Action buttons', menuBtn: 'Menu button', hudToggle: 'Hide button', js: 'Joystick', gcMirror: 'Mirror', tireLight: 'Tire light' };
  const KEEP = { menuBtn: 1 }; // never hideable, or the phone could not be opened again
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  const load = () => { try { return JSON.parse(localStorage.getItem('gc_layout_' + uid())) || {} } catch (e) { return {} } };
  let L = load(), key = uid(), editing = false, sel = null, ov = null;
  const save = () => { try { localStorage.setItem('gc_layout_' + uid(), JSON.stringify(L)); window.cpDirty && window.cpDirty() } catch (e) {} };
  const st = document.createElement('style'); st.textContent = '.gcOff{visibility:hidden!important;pointer-events:none!important}.gcOff *{visibility:hidden!important;pointer-events:none!important}'; document.head.appendChild(st);
  function apply() {
    for (const id in ITEMS) { const el = document.getElementById(id); if (!el) continue; const v = L[id] || {};
      const t = v.x || v.y ? Math.round((v.x || 0) * innerWidth) + 'px ' + Math.round((v.y || 0) * innerHeight) + 'px' : '', s = v.s && v.s !== 1 ? String(v.s) : '';
      if (el.style.translate !== t) el.style.translate = t; if (el.style.scale !== s) el.style.scale = s; el.classList.toggle('gcOff', !!v.off) }
  }
  const rect = id => { const el = document.getElementById(id); if (!el) return null; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null };
  const item = id => L[id] || (L[id] = { x: 0, y: 0, s: 1 });
  function draw() {
    ov.innerHTML = '';
    for (const id in ITEMS) { const r = rect(id); if (!r) continue; const d = document.createElement('div'), off = L[id] && L[id].off; d.dataset.id = id;
      d.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;box-sizing:border-box;touch-action:none;cursor:move;color:#fff;font:800 11px system-ui;text-shadow:0 1px 3px #000;border:2px ' + (off ? 'dashed #f77' : 'solid ' + (sel === id ? '#ffe27a' : '#7fd4ff')) + ';background:' + (sel === id ? '#ffe27a33' : '#7fd4ff22');
      d.textContent = ITEMS[id] + (off ? ' (hidden)' : ''); ov.appendChild(d) }
    const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:#1b2530;border:2px solid #fff;border-radius:12px;padding:10px;color:#fff;font:600 13px system-ui;text-align:center;width:max-content;max-width:88vw';
    const b = (a, t) => '<button data-a2="' + a + '" style="margin:3px;padding:9px 12px">' + t + '</button>';
    bar.innerHTML = '<div>' + (sel ? ITEMS[sel] : 'Drag an item. Tap it to resize or hide.') + '</div>' + (sel ? b('minus', '➖ Smaller') + b('plus', '➕ Bigger') + (KEEP[sel] ? '' : b('off', (L[sel] && L[sel].off) ? '👁 Show' : '🙈 Hide')) + b('one', 'Reset item') + '<br>' : '') + b('all', 'Reset all') + b('done', '✅ Done');
    ov.appendChild(bar);
  }
  function btn(a) {
    if (a === 'done') { editing = false; ov.remove(); save(); try { achEvent('stat', 'hud_edit', 1) } catch (e) {} return }
    if (a === 'all') { L = {}; sel = null } else if (a === 'one') delete L[sel]; else { const v = item(sel); if (a === 'off') v.off = !v.off; else v.s = Math.round(Math.min(1.8, Math.max(.6, (v.s || 1) + (a === 'plus' ? .1 : -.1))) * 10) / 10 }
    save(); apply(); draw();
  }
  function start() {
    const m = document.getElementById('menuPop'); if (m) m.style.display = 'none';
    editing = true; sel = null; ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:70;background:#0004;touch-action:none'; document.body.appendChild(ov);
    ov.addEventListener('pointerdown', e => {
      e.stopPropagation(); const d = e.target.closest('[data-id]'); if (!d) return; e.preventDefault();
      const id = d.dataset.id, v = item(id), r = rect(id), x0 = e.clientX, y0 = e.clientY, vx = v.x || 0, vy = v.y || 0; sel = id;
      const move = ev => { const dx = Math.min(innerWidth - r.right, Math.max(-r.left, ev.clientX - x0)), dy = Math.min(innerHeight - r.bottom, Math.max(-r.top, ev.clientY - y0)); v.x = vx + dx / innerWidth; v.y = vy + dy / innerHeight; apply(); d.style.left = r.left + dx + 'px'; d.style.top = r.top + dy + 'px' };
      const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); save(); if (editing) draw() };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    ov.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-a2]'); if (b) btn(b.dataset.a2) });
    draw();
  }
  window.gcLayoutReset = () => { L = {}; sel = null; save(); apply(); if (editing) draw() }; // used by the hold-the-Hide-button reset (01-hud-toggles.js)
  const b = document.querySelector('[data-a=hudedit]'); if (b) b.addEventListener('click', start);
  apply(); setInterval(() => { if (key !== uid()) { key = uid(); L = load() } else if (!editing) L = load(); apply() }, 1500); // account sign-in, cloud sync, late-built items
  addEventListener('resize', () => { apply(); if (editing) draw() });
})();
