// ================= v283/v291 STORY SAVE SLOT: Story's belongings are saved under gc_<thing>_<account|guest>~s =================
// Loads FIRST (in <head>) and wraps localStorage. v291: Story is the only mode, so this slot is always active. The old un-suffixed
// (Longplay) keys are left untouched and unused: nothing is deleted, and the cloud save still carries both through gcSlots.raw.
// gcSlots.newStory() = a finished Story: the keys this page touched are wiped on the next load, then the page reloads.
(() => {
  const P = Storage.prototype, G = P.getItem, S = P.setItem, R = P.removeItem;
  const SLOT = ['gc_church_', 'gc_ledger_', 'gc_pack_', 'gc_tank_', 'gc_fuelcan_', 'gc_cooked_', 'gc_supply_', 'gc_smug_', 'gc_tracts_', 'gc_garage_', 'gc_veh_', 'gc_scoot_', 'gc_plane_', 'gc_market_',
    'gc_houses_', 'gc_home_', 'gc_bank_', 'gc_loan_', 'gc_payplan_', 'gc_outdoor_', 'gc_coins_', 'gc_tickets_', 'gc_job_', 'gc_biz_', 'gc_needs_', 'gc_health_'];
  const raw = { get: k => { try { return G.call(localStorage, k) } catch (e) { return null } }, set: (k, v) => { try { S.call(localStorage, k, v) } catch (e) {} }, del: k => { try { R.call(localStorage, k) } catch (e) {} } };
  // apply what the last page asked for, before anything reads a key
  try {
    const w = raw.get('gc_wipe_story'); if (w) { raw.del('gc_wipe_story'); JSON.parse(w).forEach(k => { if (/~s$/.test(k)) raw.del(k) }) }
  } catch (e) {}
  const active = 'story';
  const slotted = k => typeof k === 'string' && !/~s$/.test(k) && SLOT.some(p => k.indexOf(p) === 0);
  const touched = new Set();
  const map = k => { if (!slotted(k)) return k; const m = k + '~s'; touched.add(m); return m };
  P.getItem = function (k) { return this === localStorage ? G.call(this, map(k)) : G.call(this, k) };
  P.setItem = function (k, v) { return this === localStorage ? S.call(this, map(k), v) : S.call(this, k, v) };
  P.removeItem = function (k) { return this === localStorage ? R.call(this, map(k)) : R.call(this, k) };
  const reload = () => { try { location.reload() } catch (e) {} };
  window.gcSlots = {
    active: () => active, raw, prefixes: SLOT,
    // keys the cloud save should carry for slot-able prefix p and profile suffix id
    newStory() { try { raw.set('gc_wipe_story', JSON.stringify(Array.from(touched))); } catch (e) {} reload(); return true }
  };
})();
