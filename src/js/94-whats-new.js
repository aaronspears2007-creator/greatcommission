// ================= v199 WHAT'S NEW: shows once per profile, the first time the game is opened after an update =================
// EVERY UPDATE: add a new entry at the TOP of NOTES with the new gcVersion (npm run check fails if it is missing). Short, plain words for players.
// Seen version is saved as gc_whatsnew_u<account id> (cloud-synced) or gc_whatsnew_guest_<local profile id>.
(() => {
  const NOTES = [
    [205, ['🧩 Customize screen: in phone Settings, drag things where you want them, make them bigger or smaller, or hide them. Reset any time.']],
    [204, ['🖼️ Wallpapers: choose a background for your phone and the start screen, or use your own picture. Find it in phone Settings.']],
    [203, ['🏃 New treadmill at every gym: run it to raise your on-foot speed (up to +20%). It needs a day pass and a short rest between runs.',
      '🗺️ Tapping the minimap no longer teleports you. It is just a map now.']],
    [202, ['🏋️ Gyms are open: walk up to any gym and tap GO TO THE GYM. A $5 day pass lasts 2 hours.',
      '💪 Bench press, dumbbells, push-ups and pull-ups grow your strength. Tap LIFT when the marker is in the green zone.',
      '😮‍💨 Every strength level makes you tire 1% slower (up to level 20).']],
    [201, ['👀 Look all around while you drive: drag on the screen (or hold Z for straight behind you). The view slides back when you let go.',
      '🪞 A small rearview mirror at the top of the screen shows what is behind you. Press and hold it to look back.',
      '🌳 Trees, rocks, street lamps, signs, fences and walls are now solid. You cannot drive or walk through them.',
      '🏎️ Sports cars are back to their old speed. Police sports cars are now super fast, so think twice before running.']],
    [200, ['📱 The phone has a new look: app icons, folders and search.',
      '🏠 A Home button takes you back to the start of the phone from anywhere in it.']],
    [199, ['📰 This "What\'s new" list. It shows once after each update.']],
    [198, ['🤝 Give up during a police chase (button or G): 25% off the charges and you keep your vehicle.',
      '👮 Police officers can get out and chase you on foot.',
      '💳 Pay tickets with your debit card. If you are short on cash for a fine, your savings cover the rest.',
      '🚁 A hint shows where the police helicopter is and whether it can see you.']]
  ];
  const VER = NOTES[0][0];
  let guest = false, ov = null, shownFor = '';
  const signedIn = () => typeof acct !== 'undefined' && !!acct;
  function key() {
    if (signedIn()) return 'gc_whatsnew_u' + acct.id;
    if (!guest) return '';   // profile not chosen yet
    let p = ''; try { p = JSON.parse(localStorage.getItem('gc_profiles')).active || '' } catch (e) {}
    return 'gc_whatsnew_guest_' + p;
  }
  const seen = k => { try { return +localStorage.getItem(k) || 0 } catch (e) { return 0 } };
  const close = () => { if (ov) { ov.remove(); ov = null } };
  function show(k) {
    const last = seen(k), list = NOTES.filter(n => n[0] > last);
    ov = document.createElement('div'); ov.id = 'whatsNew'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', "What's new");
    ov.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    ov.innerHTML = '<div style="background:#1b2530;color:#fff;border:2px solid #8fc7a1;border-radius:14px;padding:16px;width:min(420px,92vw);max-height:80vh;overflow:auto;text-align:left">'
      + '<h2 style="margin:0 0 4px;font-size:21px">📰 What\'s new</h2>'
      + list.map(n => '<div style="font-size:12px;font-weight:900;color:#a9d8b8;margin-top:10px">UPDATE ' + n[0] + '</div><ul style="margin:6px 0 0;padding-left:18px;font-size:14px;line-height:1.4">' + n[1].map(t => '<li style="margin-bottom:6px">' + t + '</li>').join('') + '</ul>').join('')
      + '<button type="button" style="display:block;width:100%;margin-top:12px;padding:12px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6f43">GOT IT</button></div>';
    ov.querySelector('button').onclick = () => {
      try { localStorage.setItem(k, String(VER)) } catch (e) {}
      close();
      try { achEvent('stat', 'whatsnew_read', 1) } catch (e) {}
      try { window.gcCloudSave && window.gcCloudSave() } catch (e) {}
    };
    document.body.appendChild(ov); shownFor = k;
  }
  function check() {
    const k = key();
    if (ov) { if (k !== shownFor) close(); return }
    const rec = document.getElementById('authRec');
    if (!k || (rec && rec.style.display === 'flex') || seen(k) >= VER) return;   // not while choosing a new password
    show(k);
  }
  const g = document.getElementById('authGuest'); if (g) g.addEventListener('click', () => { guest = true; setTimeout(check, 0) });
  setInterval(check, 700);
  window.gcWhatsNew = { version: VER, check };
})();
