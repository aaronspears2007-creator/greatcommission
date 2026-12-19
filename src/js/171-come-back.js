// ================= v361 THEY COME BACK: the person you saved writes to you after the ending (v362: and joins you to help) =================
// Plan: FUTURE_PLANS.md "IDEAS AFTER v338" #7 (part 1: the text and the friend; still open: showing up to help on a step, the highlight reel).
// 126-the-finale.js records who you saved in rly.ends[i].who. About 8 minutes of real time after an ending, if no minigame or menu is open,
// that person texts you from the phone (gcPhoneMsg) and says they brought a friend. The friend really joins your believers (gcStory.join),
// so the Notes list a new name. v362: the person you saved joins your believers as well, so you can send them out from My cell (129-cell.js)
// with a job (Lookout, Runner, Engineer, Voice-keeper or Decoy), and each job is a real number in the relay night. Once per ending: rly.ends[i].back = 1. Stat: come_back_texts.
(() => {
  const G = () => window.gcStory;
  if (!G() || typeof window.gcPhoneMsg !== 'function') return;
  const DELAY = 8 * 60 * 1000;
  const TEXT = {
    full: n => 'The whole street heard it. I told a friend, ' + n + ', where to find you. They want to help.',
    flick: n => 'Some of us lost the signal, but we kept meeting anyway. I brought ' + n + ' along. Please keep going.',
    last: n => 'It was only one light, but it was enough. ' + n + ' saw it too and asked about you.'
  };
  const busy = () => {
    try { return !!(document.getElementById('etModal') || (window.gcShared && gcShared.busy && gcShared.busy()) || (typeof paused !== 'undefined' && paused)) } catch (e) { return false }
  };
  function tick() {
    try {
      if (!G().story() || busy()) return;
      const R = G().get().rly; if (!R || !R.ends) return;
      for (const e of R.ends) {
        if (!e.who || e.back || !e.ts || Date.now() - e.ts < DELAY) continue;
        const added = G().join(1, 'Brought by ' + e.who), f = added && added[0]; if (!f) return;
        // v362: the person you saved joins too, unless a contact with that name is already there
        let came = false;
        try { if (!G().contacts().some(c => c.name === e.who)) { G().join(1, 'You saved them', { name: e.who, role: String(e.job || 'friend').toLowerCase() }); came = true } } catch (x) {}
        e.back = 1; G().save();
        const t = (TEXT[e.ending] || TEXT.full)(f.name + ', a ' + f.role) + (came ? ' I am staying with you now. Open My cell and send me out when you need a hand.' : '');
        gcPhoneMsg(e.who, t, 'back' + e.ts);
        try { achEvent('stat', 'come_back_texts', 1) } catch (x) {}
        return;   // one per check
      }
    } catch (e) {}
  }
  setInterval(tick, 10000); setTimeout(tick, 5000);
})();
