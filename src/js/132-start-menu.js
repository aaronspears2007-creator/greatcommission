// ================= v291 START MENU: one BEGIN button (Story is the only mode; the game picks a big city, v288) =================
// The old start screen buttons stay in the page but are hidden, so nothing else breaks. Uses startAt() and CITIES from the teleport code (bundle-03).
(() => {
  const card = document.getElementById('startCard'); if (!card || !window.gcStory || typeof CITIES === 'undefined' || typeof startAt !== 'function') return;
  ['startChoices', 'startActions', 'startCustom'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none' });
  const intro = card.querySelector('p'); const err = document.getElementById('startError');
  const box = document.createElement('div'); box.id = 'gcStartFlow'; card.insertBefore(box, err);
  const css = document.createElement('style');
  css.textContent = '#gcStartFlow{display:grid;gap:10px}#gcStartFlow button{min-height:64px;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid #ffffff55;background:#263d34;color:#fff;font-weight:800;font-size:16px;cursor:pointer}#gcStartFlow button small{display:block;color:#c5d9ce;font-weight:500;margin-top:4px;font-size:12px}#gcStartFlow button:hover{background:#35664d}#gcStartFlow .gcMain{background:#245d43}#gcStartFlow .gcGrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}#gcStartFlow .gcGrid button{min-height:54px;font-size:13px}';
  document.head.appendChild(css);
  function go(c) {
    try { achEvent('stat', 'big_city_starts', 1); gcStory.save() } catch (e) {}
    startAt(c[1], c[2]);
    try { if (!gcStory.get().seen) gcStory.setMode('story') } catch (e) {}
    try { window.gcOpening && gcOpening.kick && gcOpening.kick() } catch (e) {}   // v288: the briefing opens now, not after a wait
  }
  // v288: you cannot pick a city any more. The game drops you into a big, busy one (lots of real streets, hospitals, schools and churches around you).
  const BIG = [['Chicago', 41.8827, -87.6233], ['New York', 40.758, -73.9855], ['Los Angeles', 34.0522, -118.2437], ['London', 51.5007, -.1246], ['Paris', 48.8584, 2.2945], ['Tokyo', 35.6595, 139.7005], ['Sydney', -33.8568, 151.2153], ['Rome', 41.8902, 12.4922], ['Nairobi', -1.2864, 36.8172], ['Rio de Janeiro', -22.9711, -43.1822], ['Dubai', 25.1972, 55.2744], ['Singapore', 1.2834, 103.8607], ['Cape Town', -33.9628, 18.4098], ['Houston', 29.7604, -95.3698], ['Dallas', 32.7767, -96.797], ['Atlanta', 33.749, -84.388], ['Seattle', 47.6062, -122.3321], ['Toronto', 43.6532, -79.3832], ['Mexico City', 19.4326, -99.1332], ['Berlin', 52.52, 13.405], ['Madrid', 40.4168, -3.7038], ['Manila', 14.5995, 120.9842], ['Seoul', 37.5665, 126.978], ['Sao Paulo', -23.5505, -46.6333], ['Buenos Aires', -34.6037, -58.3816], ['Mumbai', 19.076, 72.8777]];
  function begin() {   // one big button: Story is the whole game (v291) and the city is chosen for you
    if (intro) intro.textContent = 'One hopeful End Times story, one goal, about 15 to 30 minutes. It begins in a big city, chosen for you.';
    box.innerHTML = '<button type="button" class="gcMain" id="gcRandBtn">▶ BEGIN<small>The game picks the city.</small></button>';
    document.getElementById('gcRandBtn').onclick = () => go(BIG[Math.floor(Math.random() * BIG.length)]);
  }
  try { sessionStorage.removeItem('gc_resume') } catch (e) {}
  begin();
})();
