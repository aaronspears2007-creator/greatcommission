// ================= v323 PHONE ALWAYS: the 📱 button can never be hidden or lost off screen in Story =================
// Guards against a saved HUD layout (hidden or dragged away), a stray inline style or a class hiding #menuBtn.
(() => {
  const fix = () => {
    const b = document.getElementById('menuBtn'); if (!b) return;
    b.classList.remove('gcOff');
    if (b.style.display === 'none') b.style.display = '';
    if (b.style.visibility === 'hidden') b.style.visibility = '';
    if (b.style.opacity === '0') b.style.opacity = '';
    if (b.hidden) b.hidden = false;
    const cs = getComputedStyle(b);
    if (cs.position !== 'fixed') b.style.setProperty('position', 'fixed', 'important');   // v324: a stray position:relative once dropped it below the screen
    if (cs.display === 'none' || cs.visibility === 'hidden') { b.style.setProperty('display', 'block', 'important'); b.style.setProperty('visibility', 'visible', 'important') }
    const r = b.getBoundingClientRect();
    if (r.width < 4 || r.right < 10 || r.left > innerWidth - 10 || r.bottom < 10 || r.top > innerHeight - 10) { b.style.translate = ''; b.style.scale = '' }   // dragged away: put it home
  };
  setInterval(() => { try { fix() } catch (e) {} }, 1000); fix();
})();
