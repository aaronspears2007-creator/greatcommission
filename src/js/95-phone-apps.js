// ================= v200 PHONE APPS: the phone menu looks like a real phone (app icons, folders, Home button) =================
// The old menu buttons stay in #menuPop (hidden) with all their handlers. This file only draws app icons from them and calls their click(),
// so a new button added to any .mg group (or #phApps) shows up by itself. To place or rename one, see MOVE and NAME below (keys: a:<data-a> m:<data-m> d:<data-d> i:<id>).
(() => {
  const menu = document.getElementById('menuPop'), act = document.getElementById('actPop'), open = document.getElementById('menuBtn');
  const card = menu && menu.querySelector('.popCard'), q = document.getElementById('mnQ'), res = document.getElementById('mnRes');
  if (!card || !q || !open) return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const esc = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  // folder id: [name, icon, colour, extra search words]
  const F = {
    act: ['Actions', '🤝', '#3d63c9', 'do'], travel: ['Travel', '🧭', '#2680c2', 'map move go'], church: ['Ministry', '⛪', '#7b5cc4', 'church'],
    me: ['My stuff', '🎒', '#c27329', 'me items'], shop: ['Shops', '🛍️', '#17916a', 'buy sell money'], veh: ['Vehicles', '🚗', '#c4475a', 'drive ride'],
    out: ['Outdoors', '🌲', '#4a8a35', 'nature'], fun: ['Friends', '🃏', '#c24a8e', 'games play online'], world: ['World', '⛅', '#238fa6', 'weather events'],
    set: ['Settings', '⚙️', '#5d6b7e', 'options'], help: ['Help', '❓', '#a87c12', 'support']
  };
  const MOVE = {
    'a:phone': 'me', 'i:bank': 'me', 'a:calendar': 'me', 'a:journal': 'me', 'a:passport': 'me', 'a:news': 'world',
    'i:mktBtn': 'shop', 'i:dealerBtn': 'shop', 'i:planeShopBtn': 'shop',
    'a:howto': 'help', 'a:suggest': 'help', 'a:bug': 'help', 'a:inbox': 'help'
  };
  const NAME = {
    'a:phone': 'Messages', 'i:bank': 'Bank', 'a:gps': 'Maps', 'a:cards': 'Uno nearby', 'a:unoonline': 'Uno online', 'a:voice': 'Voice chat',
    'i:planeShopBtn': 'Plane shop', 'i:dealerBtn': 'Dealership', 'i:mktBtn': 'Market', 'a:interact': 'Interact', 'a:veh': 'Get in / out',
    'a:copy': 'Copy coords', 'a:share': 'Share link', 'a:sethome': 'Set home', 'a:savespot': 'Save spot', 'a:spots': 'Saved spots', 'm:clearv': 'Remove all',
    'a:sfxvol': 'Effects', 'a:musicvol': 'Music level', 'a:hv_needs': 'Needs & fuel', 'a:hv_ach': 'Awards bar', 'a:hv_clock': 'Story clock', 'a:colorblind': 'Colorblind', 'a:reduce': 'Less motion', 'a:hud': 'Hide HUD'
  };
  const DOCK = ['a:gps', 'm:tp', 'a:phone', 'i:invBtn'];

  const st = document.createElement('style');
  st.textContent = `
#menuPop#menuPop .popCard{width:min(360px,94vw);height:min(680px,92vh);max-height:92vh;padding:0;overflow:hidden;display:flex;flex-direction:column;background:#101a2b;border:3px solid #56657a;border-radius:34px;color:#fff}
#menuPop#menuPop .popCard>*{display:none!important}
#menuPop#menuPop .popCard>#apUI{display:flex!important;flex-direction:column;flex:1;min-height:0;font-family:system-ui,sans-serif}
#apUI .apStat{display:flex;justify-content:space-between;padding:11px 22px 5px;font-size:12px;font-weight:700}
#apUI #mnQ{width:auto;margin:5px 16px 7px;border:0;border-radius:22px;background:#223049;color:#fff;font:600 16px system-ui;padding:11px 16px}
#apUI .apBody{flex:1;min-height:0;overflow:auto;padding:6px 12px 12px}
#apUI h3{letter-spacing:0;margin:12px 6px 8px;font-size:13px;font-weight:700;color:#aab8cf}
#menuPop#menuPop #apUI h2{position:static;display:block;background:none;padding:0;margin:2px 6px 10px;font-size:22px}
#apUI .apGrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 4px}
#apUI .apApp{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;padding:0;margin:0;min-height:0;color:#fff;font:600 11px/1.25 system-ui;cursor:pointer;text-align:center;position:relative}
#apUI .apIc{width:56px;height:56px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:28px;position:relative}
#apUI .apGridT{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#apUI .apTxt{flex-direction:row;justify-content:space-between;gap:6px;background:#223049;border-radius:14px;padding:12px 12px;min-height:46px;font:700 13px/1.25 system-ui;text-align:left}
#apUI .apTxt .apLbl{flex:1;min-width:0}
#apUI .apTxt b{margin-left:6px;background:#e5483d;border-radius:10px;padding:1px 7px;font:800 11px system-ui}
#apUI .apApp small{font-size:10px;color:#aab8cf;font-weight:700}
#apUI .apApp small.on{color:#7ee2a0}
#apUI .apIc b{position:absolute;top:-5px;right:-5px;background:#e5483d;border-radius:10px;min-width:20px;height:20px;line-height:20px;font:800 11px/20px system-ui}
#apUI .apApp:active .apIc{transform:scale(.92)}
#apUI button:focus-visible,#apUI #mnQ:focus-visible{outline:3px solid #ffd77a;outline-offset:2px}
#apUI .apDock{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:0 10px;padding:9px 2px;border-radius:24px;background:#223049}
#apUI .apNav{display:flex;justify-content:center;align-items:center;gap:34px;padding:9px 0 12px}
#apUI .apNav button{width:46px;height:40px;border-radius:14px;border:0;background:none;color:#fff;font-size:20px;min-height:0;margin:0;padding:0;cursor:pointer}
#apUI .apNav .apHome{width:58px;height:46px;border-radius:23px;background:#fff;color:#101a2b;font-size:22px}
#apUI #phIn{display:none;margin:0 4px}
.scr #apUI #phIn{display:block}
.scr #apUI #mnQ,.scr #apUI .apList,.scr #apUI .apDock{display:none}
@media (max-height:520px){#apUI .apDock{display:none}#apUI .apIc{width:46px;height:46px;font-size:23px}}`;
  document.head.appendChild(st);

  const ui = document.createElement('div'); ui.id = 'apUI';
  ui.innerHTML = '<div class="apStat"><span class="apTime"></span><span class="apCash"></span></div><div class="apBody"><div class="apList"></div></div><div class="apDock"></div>'
    + '<div class="apNav"><button type="button" data-nav="back" aria-label="Back">‹</button><button type="button" class="apHome" data-nav="home" aria-label="Home">🏠</button><button type="button" data-nav="close" aria-label="Close phone">✕</button></div>';
  card.appendChild(ui);
  const body = ui.querySelector('.apBody'), list = ui.querySelector('.apList'), dock = ui.querySelector('.apDock');
  ui.insertBefore(q, body); q.placeholder = '🔎 Search apps';
  const phIn = document.getElementById('phIn'); if (phIn) body.appendChild(phIn);

  // ---------- read the real buttons ----------
  const keyOf = b => b.dataset.a ? 'a:' + b.dataset.a : b.dataset.m ? 'm:' + b.dataset.m : b.dataset.d ? 'd:' + b.dataset.d : b.id ? 'i:' + b.id : 't:' + b.textContent.trim();
  function folderOfGroup(title) {
    const t = title.toLowerCase();
    return /travel/.test(t) ? 'travel' : /church|ministry/.test(t) ? 'church' : /stuff/.test(t) ? 'me' : /vehicle/.test(t) ? 'veh' : /outdoor/.test(t) ? 'out'
      : /games|friends/.test(t) ? 'fun' : /weather|world|event|disaster/.test(t) ? 'world' : /sound|screen|help/.test(t) ? 'set' : 'me';
  }
  function section(k, title) {
    if (/sound|music/i.test(title)) return 'Sound';
    if (/^a:hv_|^a:hud$/.test(k)) return 'Show on screen';
    if (/screen/i.test(title)) return 'Screen';
    return /help/i.test(title) ? 'Game' : '';
  }
  // v263 STORY PHONE: in Story mode the phone only shows what a story needs (plan: FUTURE_PLANS.md "Streamlined phone for Story mode").
  // Nothing is deleted, so Explore mode and every handler keep working; the hidden apps simply are not drawn while Story mode is on.
  const STORY_HIDE = new Set(['m:tp', 'a:copy', 'a:share', 'a:home', 'a:sethome', 'a:manage', 'a:plant', 'a:letters', 'a:supply', 'a:smuggle', 'a:news', 'a:calendar',
    'i:bank', 'i:mktBtn', 'a:pets', 'a:tickets', 'a:photochal', 'a:photo', 'i:sprintBtn', 'i:planeShopBtn', 'i:dealerBtn', 'a:garage',
    'a:fish', 'a:wild', 'a:camp', 'a:picnic', 'a:stars', 'a:birds', 'a:rocks', 'a:shells', 'a:coins', 'a:nature', 'a:fireworks', 'a:cards', 'a:unoonline',
    'i:myPersonBtn', 'd:toggle', 'd:quake', 'd:tornado', 'd:fire', 'd:blizzard', 'a:police']);
  const STORY_ONLY = new Set(['i:relayNotesBtn', 'i:relayMapBtn', 'i:idCardBtn']);   // v264: Notes and Signal map exist only in Story mode
  const sty = () => { try { return !!(window.gcStory && gcStory.story()) } catch (e) { return false } };
  const lp = () => { try { return !!gcStory.get().longplay } catch (e) { return false } };
  function read() {
    const out = [], seen = new Set(), st = sty();
    F.fun[0] = st ? 'Crew' : 'Friends'; F.fun[1] = st ? '👥' : '🃏';
    const add = (b, f, sec) => {
      if (b.style.display === 'none') return;
      let k = keyOf(b); const raw = b.textContent.trim();
      if (b.parentNode.id === 'phApps' && !b.dataset.a) { if (/bank/i.test(raw)) { k = 'i:bank'; f = 'me' } else f = 'shop' }
      if (st && STORY_HIDE.has(k)) return;
      if (st && k === 'i:goalBtn' && !lp()) return;   // v281: changing the goal is Longplay only
      if (!st && STORY_ONLY.has(k)) return;
      if (seen.has(k)) return; seen.add(k);
      const m = /^([^\p{L}\p{N}\s]+)\s*(.*)$/u.exec(raw), icon = m ? m[1] : '▫️';
      let name = m ? m[2] : raw, state = '', badge = '';
      const n = /\((\d+)\)\s*$/.exec(name); if (n) badge = n[1];
      name = name.replace(/\s*\([^)]*\)/g, '');
      const s = /^(.*?):\s*(.+)$/.exec(name); if (s) { name = s[1]; state = s[2] }
      if (k === 'a:npc') name = 'People';
      f = MOVE[k] || f;
      if (st && k === 'a:quiet') f = 'church';   // Quiet time is all that is left of Outdoors, so it joins Ministry
      out.push({ b, k, f, sec: f === 'set' ? sec || '' : '', icon, name: NAME[k] || name, state, badge, home: st && (k === 'i:relayNotesBtn' || k === 'i:idCardBtn') });   // v270: Notes lives on the home screen in Story mode
    };
    menu.querySelectorAll('#phApps button').forEach(b => add(b, 'me'));
    menu.querySelectorAll('#mnGroups .mg').forEach(g => {
      const title = (g.querySelector('.mh') || {}).textContent || '', f = folderOfGroup(title);
      g.querySelectorAll('.pg button').forEach(b => add(b, f, section(keyOf(b), title)));
    });
    if (act) act.querySelectorAll('.pg button').forEach(b => add(b, 'act'));
    return out;
  }

  // ---------- draw ----------
  let view = '', apps = [];
  const recent = () => { try { return JSON.parse(localStorage.getItem('gc_apprecent')) || [] } catch (e) { return [] } };
  const tile = a => '<button type="button" class="apApp" data-app="' + esc(a.k) + '"><span class="apIc" style="background:' + F[a.f][2] + '">' + esc(a.icon) + (a.badge ? '<b>' + a.badge + '</b>' : '') + (a.k === 'i:relayNotesBtn' && window.gcOpening && gcOpening.marker() ? '<i class="apDot"></i>' : '') + '</span><span>' + esc(a.name) + '</span>'
    + (a.state ? '<small class="' + (/^(on|shown)/i.test(a.state) ? 'on' : '') + '">' + esc(a.state) + '</small>' : '') + '</button>';
  // inside a folder (and in search) the apps are plain text buttons, no emoji
  const row = a => '<button type="button" class="apApp apTxt" data-app="' + esc(a.k) + '"><span class="apLbl">' + esc(a.name) + (a.badge ? '<b>' + a.badge + '</b>' : '') + '</span>'
    + (a.state ? '<small class="' + (/^(on|shown)/i.test(a.state) ? 'on' : '') + '">' + esc(a.state) + '</small>' : '') + '</button>';
  const grid = l => '<div class="apGrid apGridT">' + l.map(row).join('') + '</div>';
  const gridIcons = l => '<div class="apGrid">' + l.map(tile).join('') + '</div>';
  const pick = keys => keys.map(k => apps.find(a => a.k === k)).filter(Boolean);
  let last = '';
  function draw(top) {
    apps = read();
    const v = q.value.trim().toLowerCase(); let h = '';
    if (v) {
      const words = v.split(/\s+/), found = new Set(Array.from(res.querySelectorAll('[data-k]'), e => e.dataset.k));   // keyword matches from the menu finder
      const hits = apps.filter(a => found.has(a.k) || words.every(w => (a.name + ' ' + F[a.f][0] + ' ' + F[a.f][3]).toLowerCase().includes(w)));
      h = hits.length ? grid(hits) : '<p style="margin:12px 6px;font-size:14px">No app matches “' + esc(v) + '”. Try a shorter word like job, map or fish.</p>';
    } else if (view) {
      const mine = apps.filter(a => a.f === view && !a.home), secs = [...new Set(mine.map(a => a.sec))];
      h = '<h2>' + F[view][0] + '</h2>' + secs.map(s => (s ? '<h3>' + s + '</h3>' : '') + grid(mine.filter(a => a.sec === s))).join('');
    } else {
      h = (apps.some(a => a.home) ? '<div class="apGrid">' + apps.filter(a => a.home).map(tile).join('') + '</div>' : '') + '<div class="apGrid">' + Object.keys(F).map(id => {
        const mine = apps.filter(a => a.f === id && !a.home); if (!mine.length) return '';
        const badge = mine.reduce((n, a) => n + (+a.badge || 0), 0);
        return '<button type="button" class="apApp apFold" data-folder="' + id + '"><span class="apIc" style="background:' + F[id][2] + '">' + esc(F[id][1]) + (badge ? '<b>' + badge + '</b>' : '') + '</span><span>' + F[id][0] + '</span></button>';
      }).join('') + '</div>';
      const r = pick(recent()).filter(a => !DOCK.includes(a.k)).slice(0, 4);
      if (r.length) h += '<h3>Recently used</h3>' + gridIcons(r);
    }
    const d = pick(DOCK).map(tile).join('');
    if (h + d !== last) { last = h + d; list.innerHTML = h; dock.innerHTML = d }
    if (top) body.scrollTop = 0;
  }
  function status() { try { ui.querySelector('.apTime').textContent = gcDateInfo().time } catch (e) {} try { ui.querySelector('.apCash').textContent = '$' + Math.floor(missionReward).toLocaleString() } catch (e) {} }
  function go(v) { view = v; q.value = ''; q.dispatchEvent(new Event('input')); card.classList.remove('scr'); draw(true) }

  ui.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || (phIn && phIn.contains(b))) return;
    e.stopPropagation();
    if (b.dataset.nav) {
      if (b.dataset.nav === 'close') menu.style.display = 'none';
      else { if (b.dataset.nav === 'home') ae('stat', 'phone_home', 1); go('') }
      return;
    }
    if (b.dataset.folder) { go(b.dataset.folder); return }
    const a = apps.find(x => x.k === b.dataset.app); if (!a) return;
    try { localStorage.setItem('gc_apprecent', JSON.stringify([a.k, ...recent().filter(k => k !== a.k)].slice(0, 8))) } catch (x) {}
    if (act && act.contains(a.b)) menu.style.display = 'none';
    a.b.click();
    if (a.state && a.f === 'set') menu.style.display = 'flex';   // switches keep the phone open and show their new state
    setTimeout(() => { if (menu.style.display === 'flex') draw() }, 60);
  });
  q.addEventListener('input', () => draw(true));
  open.addEventListener('click', () => { view = ''; q.value = ''; card.classList.remove('scr'); status(); draw(true) });
  setInterval(() => { if (menu.style.display === 'flex') { status(); draw() } }, 1000);
  window.gcPhoneApps = { draw, go, list: () => read().map(a => [a.k, a.f, a.name]) };
})();
