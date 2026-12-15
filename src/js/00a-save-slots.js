// ================= v283 SAVE SLOTS: Story and Longplay keep their belongings apart (FUTURE_PLANS "Story vs Longplay cleanup" item 4) =================
// Belongings (wallet, pack, vehicles, houses, bank, tools, needs...) are saved under keys like gc_pack_<account|guest>. This file loads FIRST (in <head>) and wraps
// localStorage so that, while the STORY slot is active, every belongings key silently gets "~s" added: gc_pack_u12 becomes gc_pack_u12~s. No other file changes.
// - Active slot = the device value gc_slot ('long' by default, so everything a player owns today stays in Longplay). It only changes on a page load:
//   gcSlots.switchTo('story'|'long') stores gc_slot_next and reloads, so the old page can finish its normal saves in the old slot first.
// - gcSlots.newStory() = a finished Story: the Story slot keys this page touched are wiped on the next load (before any game code reads them), then the page reloads.
// - The cloud save (bundle-02.js) reads and writes both slots with gcSlots.raw (no mapping), under the keys <prefix> and <prefix>~s.
// - Not slotted (shared by both modes): gc_story_ (the story itself), settings, achievements, phone layout, looks, saved spots, prayers, journal.
(() => {
  const P = Storage.prototype, G = P.getItem, S = P.setItem, R = P.removeItem;
  const SLOT = ['gc_church_', 'gc_ledger_', 'gc_pack_', 'gc_tank_', 'gc_fuelcan_', 'gc_cooked_', 'gc_supply_', 'gc_smug_', 'gc_tracts_', 'gc_garage_', 'gc_veh_', 'gc_scoot_', 'gc_plane_', 'gc_market_',
    'gc_houses_', 'gc_home_', 'gc_bank_', 'gc_loan_', 'gc_payplan_', 'gc_outdoor_', 'gc_coins_', 'gc_tickets_', 'gc_job_', 'gc_biz_', 'gc_needs_', 'gc_health_'];
  const raw = { get: k => { try { return G.call(localStorage, k) } catch (e) { return null } }, set: (k, v) => { try { S.call(localStorage, k, v) } catch (e) {} }, del: k => { try { R.call(localStorage, k) } catch (e) {} } };
  // apply what the last page asked for, before anything reads a key
  try {
    const nx = raw.get('gc_slot_next'); if (nx === 'story' || nx === 'long') { raw.set('gc_slot', nx); raw.del('gc_slot_next') }
    const w = raw.get('gc_wipe_story'); if (w) { raw.del('gc_wipe_story'); JSON.parse(w).forEach(k => { if (/~s$/.test(k)) raw.del(k) }) }
  } catch (e) {}
  let active = raw.get('gc_slot') === 'story' ? 'story' : 'long';
  const slotted = k => typeof k === 'string' && !/~s$/.test(k) && SLOT.some(p => k.indexOf(p) === 0);
  const touched = new Set();
  const map = k => { if (active !== 'story' || !slotted(k)) return k; const m = k + '~s'; touched.add(m); return m };
  P.getItem = function (k) { return this === localStorage ? G.call(this, map(k)) : G.call(this, k) };
  P.setItem = function (k, v) { return this === localStorage ? S.call(this, map(k), v) : S.call(this, k, v) };
  P.removeItem = function (k) { return this === localStorage ? R.call(this, map(k)) : R.call(this, k) };
  const reload = () => { try { location.reload() } catch (e) {} };
  window.gcSlots = {
    active: () => active, raw, prefixes: SLOT,
    // keys the cloud save should carry for slot-able prefix p and profile suffix id
    switchTo(slot) { if (slot !== 'story' && slot !== 'long') return false; if (slot === active) return false; raw.set('gc_slot_next', slot); reload(); return true },
    newStory() { if (active !== 'story') return false; try { raw.set('gc_wipe_story', JSON.stringify(Array.from(touched))); raw.set('gc_slot_next', 'story'); sessionStorage.setItem('gc_resume', 'story') } catch (e) {} reload(); return true }
  };
})();
