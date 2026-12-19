// ================= v354 HEAT BAR: a visible heat bar with the reason it rose, and a way to lower it by lying low (crouch and stay still) =================
// Plan: FUTURE_PLANS.md "IDEAS AFTER v338" #6. Heat is per area (115-end-times-story.js). This file only DRAWS it and adds one way to cool it:
//   - a small bar under the Story chip (#etHeat), green > amber > red, with a line saying why it just rose ("+8 A guard came out")
//   - LIE LOW: crouch and stay still for a few seconds (no chase, not driving, no minigame open) and the heat in this area drains faster
// The reason comes from gcStory.addHeat callers: addHeat is wrapped and the calling file name is read from the stack, so no other file changes.
// Stat: lay_low (each 10 points of heat cooled by lying low).
(() => {
  const G = () => window.gcStory;
  if (!G() || typeof G().addHeat !== 'function') return;
  const REASONS = {
    116: 'Checkpoint trouble', 117: 'The Accord cameras saw you', 122: 'The signal drew attention', 123: 'An informant called it in',
    131: 'Loud work', 133: 'Sharing your faith', 136: 'Changing your route', 139: 'The breaker box tripped', 140: 'The lock jammed',
    141: 'Sparks flew', 142: 'Something clattered down', 143: 'The scanner swept past', 144: 'You stood there too long',
    146: 'The press clanked', 147: 'The press banged', 148: 'A neighbour\u2019s light came on', 149: 'A guard saw your hand',
    150: 'A sheet was spoiled', 151: 'The guard waved you back', 152: 'A guard came out', 153: 'A bad forgery',
    154: 'He heard you', 155: 'A knock carried', 156: 'Timber clattered', 157: 'The floor creaked', 158: 'A box slipped',
    159: 'Ink spilled', 160: 'He saw you', 161: 'The door thumped', 162: 'Tools clattered', 163: 'A mistake was noticed',
    164: 'They saw you move', 165: 'You were caught'
  };
  const LIE_RATE = 0.3 /* heat per second while lying low (normal cooling is about 0.015) */, LIE_WAIT = 4 /* seconds of staying still first */;
  const sy = t => { try { say(t) } catch (e) {} };
  const top = document.getElementById('top'), chip = document.getElementById('etHeat');
  if (!top) return;

  // ---- the bar
  const box = document.createElement('div');
  box.id = 'etHeatBar';
  box.style.cssText = 'display:none;pointer-events:none;font-size:12px;padding:0 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  box.innerHTML = '<div style="display:flex;align-items:center;gap:6px"><span>\uD83D\uDD25 Heat</span><span data-track style="flex:0 0 90px;height:7px;border-radius:4px;background:#ffffff33;overflow:hidden"><span data-fill style="display:block;height:100%;width:0;background:#2ecc71"></span></span><span data-state style="opacity:.85"></span></div><div data-why style="opacity:0;transition:opacity .4s;margin-top:2px"></div>';
  if (chip && chip.parentNode === top) chip.insertAdjacentElement('afterend', box); else top.appendChild(box);
  const fill = box.querySelector('[data-fill]'), stateEl = box.querySelector('[data-state]'), whyEl = box.querySelector('[data-why]');
  let whyT = 0, hinted = 0;

  const label = h => h >= 65 ? 'Hunted' : h >= 40 ? 'Watched' : h >= 15 ? 'Noticed' : 'Quiet';
  const color = h => h >= 65 ? '#e74c3c' : h >= 40 ? '#f39c12' : h >= 15 ? '#f1c40f' : '#2ecc71';
  function why(text) { whyEl.textContent = text; whyEl.style.opacity = '1'; clearTimeout(whyT); whyT = setTimeout(() => { whyEl.style.opacity = '0' }, 7000) }

  window.gcHeatWhy = why;   // v359: other files (170-change-look.js) can put a line under the bar
  // ---- why it rose: wrap addHeat and read the calling file from the stack
  const raw = G().addHeat;
  G().addHeat = function (n) {
    const before = (() => { try { return G().heat() } catch (e) { return 0 } })();
    const r = raw.apply(this, arguments);
    try {
      if (n > 0) {
        const st = String(new Error().stack || ''), m = [...st.matchAll(/(\d{3})-[a-z0-9-]+\.js/g)].map(x => +x[1]).find(k => REASONS[k]);
        const after = G().heat(), d = Math.round(after - before);
        if (d >= 1) { why('+' + d + ' ' + (m ? REASONS[m] : 'Someone noticed you')) }
      }
    } catch (e) {}
    return r;
  };

  // ---- lie low: crouch and stay still
  let lx = null, lz = null, still = 0, cooled = 0, lying = false;
  function busy() {
    try {
      if (document.getElementById('etModal')) return true;
      if (window.gcShared && gcShared.busy && gcShared.busy()) return true;
      const N = window.gcNPC; if (N && N.POL && N.POL.wanted > 0) return true;
      if (typeof drv !== 'undefined' && drv) return true;
      if (typeof paused !== 'undefined' && paused) return true;
      if (window.HIN) return true;
    } catch (e) {}
    return false;
  }
  let last = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
    try {
      if (!G().story()) { box.style.display = 'none'; return }
      let h = G().heat();
      // movement
      const x = P.position.x, z = P.position.z;
      const moved = lx === null ? 0 : Math.hypot(x - lx, z - lz); lx = x; lz = z;
      const crouching = !!(window.gcCrouching && gcCrouching());
      if (!busy() && crouching && moved / Math.max(dt, .05) < 0.4) still += dt; else still = 0;   // under 0.4 m/s counts as still
      lying = still >= LIE_WAIT && h > 0;
      if (lying) {
        const cut = Math.min(h, LIE_RATE * dt);
        // cool the area the player stands in, the same one heat() reads (raw addHeat, so it is not logged as a rise)
        const before = G().heat(); raw.call(G(), -cut); const gone = before - G().heat();
        cooled += gone; h = G().heat();
        if (cooled >= 10) { cooled -= 10; try { achEvent('stat', 'lay_low', 1) } catch (e) {} sy('\uD83E\uDD2B You lie low. The street forgets you a little.') }
      }
      // paint
      if (h < 0.5 && !lying) { box.style.display = 'none'; hinted = hinted && h > 0 ? 1 : 0; return }
      box.style.display = '';
      fill.style.width = Math.max(2, Math.min(100, h)) + '%'; fill.style.background = color(h);
      stateEl.textContent = lying ? 'Lying low\u2026' : label(h);
      if (h >= 30 && !hinted && !lying) { hinted = 1; why('Cool this area: crouch and stay still, change what you wear, or rest at a safehouse.') }
      if (h < 15) hinted = 0;
    } catch (e) {}
  }, 250);
})();
