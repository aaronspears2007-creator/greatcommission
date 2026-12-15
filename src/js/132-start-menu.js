// ================= v269 START MENU: just Story and Longplay, then pick a city or get a random one =================
// Replaces the old start screen buttons (listed cities, home, my location, random, address search). Those elements stay in the page but are hidden,
// so nothing else breaks. Story = one goal, then a new person. Longplay = same, but your person and people carry on after each ending (gcStory.get().longplay).
// Explore mode is still one tap away in the story panel (Switch to Explore). Uses startAt() and CITIES from the teleport code (bundle-03).
(() => {
  const card = document.getElementById('startCard'); if (!card || !window.gcStory || typeof CITIES === 'undefined' || typeof startAt !== 'function') return;
  ['startChoices', 'startActions', 'startCustom'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none' });
  const intro = card.querySelector('p'); const err = document.getElementById('startError');
  const box = document.createElement('div'); box.id = 'gcStartFlow'; card.insertBefore(box, err);
  const css = document.createElement('style');
  css.textContent = '#gcStartFlow{display:grid;gap:10px}#gcStartFlow button{min-height:64px;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid #ffffff55;background:#263d34;color:#fff;font-weight:800;font-size:16px;cursor:pointer}#gcStartFlow button small{display:block;color:#c5d9ce;font-weight:500;margin-top:4px;font-size:12px}#gcStartFlow button:hover{background:#35664d}#gcStartFlow .gcMain{background:#245d43}#gcStartFlow .gcGrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}#gcStartFlow .gcGrid button{min-height:54px;font-size:13px}';
  document.head.appendChild(css);
  let longplay = 0;
  function modeStep() {
    if (intro) intro.textContent = 'Choose how you want to play.';
    box.innerHTML = '<button type="button" class="gcMain" id="gcStoryBtn">✝️ STORY<small>One goal, then a new person. About 15 to 30 minutes.</small></button><button type="button" id="gcLongBtn">♾️ LONGPLAY<small>Keep your person and your people. One goal leads to the next.</small></button>';
    // v283: Story and Longplay have separate belongings (00a-save-slots.js). Switching slot needs one page reload; the choice is remembered across it.
    const pick = lp => { longplay = lp; const want = lp ? 'long' : 'story'; if (window.gcSlots && gcSlots.active() !== want) { try { sessionStorage.setItem('gc_resume', want) } catch (e) {} if (gcSlots.switchTo(want)) return } cityStep() };
    document.getElementById('gcStoryBtn').onclick = () => pick(0);
    document.getElementById('gcLongBtn').onclick = () => pick(1);
  }
  function go(c) {
    try { const s = gcStory.get(); s.longplay = longplay; if (longplay) achEvent('stat', 'longplay_on', 1); gcStory.save() } catch (e) {}
    startAt(c[1], c[2]);
    try { if (gcStory.get().mode !== 'story') gcStory.setMode('story') } catch (e) {}
  }
  function cityStep() {
    if (intro) intro.textContent = 'Where does your story begin?';
    box.innerHTML = '<button type="button" class="gcMain" id="gcRandBtn">🎲 RANDOM CITY<small>Let the game choose.</small></button><div class="gcGrid"></div><button type="button" id="gcBackBtn" style="min-height:44px;text-align:center">← Back</button>';
    const g = box.querySelector('.gcGrid');
    CITIES.slice(0, 10).forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.onclick = () => go(c); g.appendChild(b) });
    document.getElementById('gcRandBtn').onclick = () => go(CITIES[Math.floor(Math.random() * CITIES.length)]);
    document.getElementById('gcBackBtn').onclick = modeStep;
  }
  let resume = ''; try { resume = sessionStorage.getItem('gc_resume') || ''; sessionStorage.removeItem('gc_resume') } catch (e) {}
  if (resume && window.gcSlots && gcSlots.active() === (resume === 'long' ? 'long' : 'story')) { longplay = resume === 'long' ? 1 : 0; cityStep() } else modeStep();
})();
