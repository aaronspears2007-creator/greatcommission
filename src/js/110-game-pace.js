// ================= v231 GAME PACE: Game pace setting (Quick, Realistic, Long haul): slower progression and speed-based fuel use =================
// window.gcPace() is a number: 1 = the old fast pace, .5 = Realistic (default, everything takes twice as long), .25 = Long haul (four times as long).
// It scales PROGRESSION, never prices or graphics:
//   - vehicle (Garage) XP per metre (addXp in the Garage block, bundle-04)       - job rank points and shift pay (end() in the jobs block, bundle-05)
//   - gym strength and running-speed XP (finish() in 98-gym-strength.js)          - business income (accrue() in 53-business, bundle-10)
//   - mission pay and daily mission pay: gcRewardMul() is wrapped below (it was already used by every mission payout)
// REALISM (everything except Quick): window.gcRealism() is true. Fuel use depends on speed (gentle cruising saves fuel, flat out burns up to 1.65x), see 28-gas-pumps in bundle-06.
// Saved per account (or guest) as gc_pace_<id>: 'quick' | 'real' | 'long'. Menu: Screen, Text & HUD > Game pace. Stat: pace_set.
(() => {
  const MODES = { quick: ['Quick', 1, 'Old fast pace.'], real: ['Realistic', .5, 'Levels, ranks, strength and pay take about twice as long. Fuel use depends on speed.'], long: ['Long haul', .25, 'Everything takes about four times as long. Fuel use depends on speed.'] };
  const ORDER = ['quick', 'real', 'long'];
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  const key = () => 'gc_pace_' + uid();
  let mode = 'real', k0 = '';
  const load = () => { k0 = key(); let m = null; try { m = localStorage.getItem(k0) } catch (e) {} mode = MODES[m] ? m : 'real' };
  const save = () => { try { localStorage.setItem(key(), mode); window.cpDirty && window.cpDirty() } catch (e) {} };
  const cur = () => { if (key() !== k0) load(); return mode };
  window.gcPace = () => MODES[cur()][1];
  window.gcRealism = () => cur() !== 'quick';
  // missions already ask gcRewardMul() for every payout: slow them down with the pace
  { const old = window.gcRewardMul; window.gcRewardMul = function () { let m = 1; try { m = old ? old.apply(this, arguments) : 1 } catch (e) {} return m * window.gcPace() } }
  const btn = document.querySelector('[data-a=pace]');
  const label = () => '\u23f3 Game pace: ' + MODES[cur()][0];
  const paint = () => { if (btn) btn.textContent = label() };
  if (btn) btn.addEventListener('click', () => {
    const i = ORDER.indexOf(cur()); mode = ORDER[(i + 1) % ORDER.length]; save(); paint();
    try { achEvent('stat', 'pace_set', 1) } catch (e) {}
    try { say('\u23f3 Game pace: ' + MODES[mode][0] + '. ' + MODES[mode][2]) } catch (e) {}
  });
  load(); paint();
  setInterval(() => { if (key() !== k0) { load(); paint() } }, 3000);
})();
