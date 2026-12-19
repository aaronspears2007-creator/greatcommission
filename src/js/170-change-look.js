// ================= v359 CHANGE YOUR LOOK: what you wear is a way to cool the heat =================
// Plan: FUTURE_PLANS.md "IDEAS AFTER v338" #6 ("change your coat"). The wardrobe already exists (bundle-12.js, 70-clothing.js, window.gcLook).
// The people who watch the streets only remember what you looked like. When you put on or take off a hat, glasses, a scarf or a jacket,
// the heat in this area drops, shown on the heat bar (168-heat-bar.js) with a line saying why.
// Rules: only while there is heat to hide (8 or more), not while you are being chased (the police already have your description),
// and at most once every 3 minutes, so swapping hats back and forth does nothing. Stat: new_look.
(() => {
  const G = () => window.gcStory;
  if (!G() || !window.gcLook) return;
  const SLOTS = ['hat', 'face', 'neck', 'body'], MIN_HEAT = 8, CUT = 6, WAIT = 180000;
  const sy = t => { try { say(t) } catch (e) {} };
  const why = t => { try { if (window.gcHeatWhy) gcHeatWhy(t); else sy(t) } catch (e) {} };
  const worn = () => { try { const w = gcLook.S.worn || {}; return SLOTS.map(k => w[k] || '').join('|') } catch (e) { return '' } };
  let sig = worn(), last = 0, ready = false;
  setTimeout(() => { sig = worn(); ready = true }, 3000);   // the wardrobe loads a moment after the page does
  setInterval(() => {
    try {
      if (!ready || !G().story()) { sig = worn(); return }
      const now = worn(); if (now === sig) return; sig = now;
      const h = G().heat();
      if (h < MIN_HEAT) return;                                   // nothing to hide from: no effect, no message
      if (window.gcNPC && gcNPC.POL && gcNPC.POL.wanted > 0) { why('They already have your description. Lose them first.'); return }
      const wait = last + WAIT - Date.now();
      if (wait > 0) { why('You changed too soon. Give it about ' + Math.ceil(wait / 60000) + ' min before it helps again.'); return }
      last = Date.now();
      G().addHeat(-CUT);
      try { achEvent('stat', 'new_look', 1) } catch (e) {}
      try { gcSfx('ding') } catch (e) {}
      why('\uD83E\uDDE5 New look. -' + CUT + ' heat: the people watching remember what you wore.');
    } catch (e) {}
  }, 500);
})();
