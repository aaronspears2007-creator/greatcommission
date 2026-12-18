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
  // v324: medium-sized cities only. The biggest cities have too much going on (tunnels, underpasses, towers) for the story to work well. Add cities here (name, lat, lon of a downtown street).
  const BIG = [['Omaha', 41.2565, -95.9345], ['Louisville', 38.2527, -85.7585], ['Tulsa', 36.154, -95.9928], ['Richmond', 37.5407, -77.436], ['Boise', 43.615, -116.2023], ['Spokane', 47.6588, -117.426], ['Knoxville', 35.9606, -83.9207], ['Des Moines', 41.5868, -93.625], ['Little Rock', 34.7465, -92.2896], ['Birmingham', 33.5186, -86.8104], ['Madison', 43.0731, -89.4012], ['Chattanooga', 35.0456, -85.3097], ['Lincoln', 40.8136, -96.7026], ['Grand Rapids', 42.9634, -85.6681], ['Wichita', 37.6872, -97.3301], ['Greenville', 34.8526, -82.394], ['Dayton', 39.7589, -84.1916], ['Salem', 44.9429, -123.0351], ['Cork', 51.8985, -8.4756], ['Leeds', 53.8008, -1.5491], ['Bristol', 51.4545, -2.5879], ['Lyon', 45.764, 4.8357], ['Gothenburg', 57.7089, 11.9746], ['Wellington', -41.2866, 174.7756], ['Christchurch', -43.5321, 172.6362], ['Kisumu', -0.0917, 34.768], ['Cebu', 10.3157, 123.8854]];
  function begin() {   // one big button: Story is the whole game (v291) and the city is chosen for you
    if (intro) intro.textContent = 'One hopeful End Times story, one goal, usually 15 to 30 minutes, with a 60 minute clock so you are never rushed. It begins in a medium-sized city, chosen for you.';
    box.innerHTML = '<button type="button" class="gcMain" id="gcRandBtn">▶ BEGIN<small>The game picks the city.</small></button>';
    document.getElementById('gcRandBtn').onclick = () => go(BIG[Math.floor(Math.random() * BIG.length)]);
  }
  try { sessionStorage.removeItem('gc_resume') } catch (e) {}
  begin();
})();
