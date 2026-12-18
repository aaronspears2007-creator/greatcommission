// ================= v206 JAIL TIERS: county jail, prison and solitary by crime; nearest jail; friends bail you out or help you escape =================
// The jail itself lives in 30-jail.js (inside bundle-07.js). It asks this file for a plan when someone is booked (window.gcJailPlan), and tells it about
// events (window.gcJailEv: enter / resume / caught / release). Multiplayer: 06-multiplayer.js passes "jail" messages to window.gcJailMsg and sends each player's
// jail info (window.gcJailInfo) inside the normal player update (field jl); server.mjs relays the small one-to-one "jail" messages.
//   County jail  (small crimes, 1 to 3 min): nearest police station or jail, cells, cafeteria, gym, yard, chapel, Uno.
//   State prison (high heat, hitting police, repeat offenders, 5 to 10 min): nearest mapped prison, more guards, a longer tunnel (15 digs), bail x1.5.
//   Solitary     (the worst, or getting arrested again after an escape, 10 to 15 min): small dark cell, no chaplain, almost nothing to do, bail x3. The only escape is the hard one in 106-solitary-escape.js / 30-jail.js (puzzle, sneak past guards, caught = +15 min).
// Second chance rules: giving yourself up shortens the sentence (x0.75); an escape record clears after you serve time or pay bail, or after 3 real days.
// Two failed escape attempts in prison move you to solitary. Helpers of a caught escape are arrested too (same jail, 5 min prison sentence).
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const pk = a => a[Math.floor(Math.random() * a.length)];
  const ESC = 'gc_jail_esc';
  const escRec = () => { try { const r = JSON.parse(localStorage.getItem(ESC) || 'null'); if (r && Date.now() - r.t < 3 * 864e5) return r; localStorage.removeItem(ESC) } catch (e) {} return null };
  const wallet = () => Math.floor(typeof missionReward === 'number' ? missionReward : 0);
  const stay = { caught: 0 }, helpers = new Set(), pendBail = {};
  window.gcJailBook = 1; // tells 30-jail.js that the booking card below replaces its plain "Booked for..." message

  // ---------- plan: which tier, how long, which jail ----------
  function nearest(kind) {
    let best = null, bd = 8000;
    try { chunks.forEach(c => (c.pois || []).forEach(p => { const lab = p[2]; if (!(lab === 'Prison' || (kind === 'county' && lab === 'Police station'))) return; const d = Math.hypot(p[0] - P.position.x, p[1] - P.position.z); if (d < bd) { bd = d; best = { x: p[0], z: p[1], name: p[3] || lab, d } } })) } catch (e) {}
    return best;
  }
  window.gcJailPlan = (lvl, reason, opt) => {
    opt = opt || {};
    const N = window.gcNPC, prior = Math.max(1, (N && N.POL && N.POL.prior) || 1);
    const hitCop = !!window.gcHitCopAt && Date.now() - window.gcHitCopAt < 20 * 60000; window.gcHitCopAt = 0;
    const esc = escRec();
    const s = Math.max(0, lvl - 1) + (prior >= 3 ? 1 : 0) + (prior >= 6 ? 1 : 0) + (hitCop ? 2 : 0);
    let tier = (s >= 5 || esc) ? 'solo' : s >= 2 ? 'prison' : 'county';
    if (opt.tier) tier = opt.tier;
    let secs;
    if (tier === 'county') secs = Math.max(60, Math.min(180, 60 + 45 * s + 30 * Math.min(3, prior - 1)));
    else if (tier === 'prison') secs = Math.max(300, Math.min(600, 300 + 60 * Math.max(0, s - 2) + 30 * Math.min(4, Math.max(0, prior - 3))));
    else secs = Math.max(600, Math.min(900, 660 + 60 * Math.max(0, s - 5) + (esc ? 120 : 0)));
    if (opt.gaveUp) secs = Math.max(60, Math.round(secs * .75 / 15) * 15);
    let exit = null, name = null;
    const fac = nearest(tier === 'county' ? 'county' : 'prison');
    if (opt.exit) exit = opt.exit;
    if (fac) { name = fac.name; if (!exit) { let dx = P.position.x - fac.x, dz = P.position.z - fac.z; const l = Math.hypot(dx, dz) || 1; exit = { x: fac.x + dx / l * 14, z: fac.z + dz / l * 14 } } }
    try { if (exit && inWater(exit.x, exit.z)) exit = null } catch (e) {}
    return { tier, secs, exit, name, esc: !!esc, gaveUp: !!opt.gaveUp };
  };

  // ---------- friends info (sent inside the normal player update) ----------
  const gi0 = window.gcJailInfo;
  window.gcJailInfo = () => { const i = gi0 && gi0(); if (!i) return null; let la = 0, lo = 0; try { const q = toLL(i.x, i.z); la = +q[0].toFixed(5); lo = +q[1].toFixed(5) } catch (e) {} return { t: i.t, w: String(i.w || '').slice(0, 40), e: i.e, f: i.f, la, lo } };
  const mpOn = () => { try { return !!(mpConnected && mpChannel) } catch (e) { return false } };
  const sendTo = (id, p) => { try { if (mpOn()) mpChannel.send({ event: 'jail', to: id, payload: p }) } catch (e) {} };
  const myName = () => { try { return mpName() } catch (e) { return 'A friend' } };

  // ---------- booking card: where you were taken, how long, and a kind line ----------
  const TT = { county: ['🚓', 'County jail'], prison: ['🏛️', 'State prison'], solo: ['🔒', 'Solitary confinement'] };
  const KIND = {
    county: ['Everyone gets a second chance. Use this one well.', 'A short stay now is easier than a long one later. Make it right.', 'Mistakes happen. What you do next is what counts.'],
    prison: ['A hard season is not the end of your story. Serve it well and you walk out lighter.', '“Mercy is new every morning.” The chaplain is here if you want to talk.', 'It is never too late to turn around. Start in here.'],
    solo: ['Even here you are not forgotten. Quiet can be a good place to turn around.', 'Nobody is beyond a second chance, not even here. Pray, rest, and wait it out.', 'This is the hardest road. The way out is simply to serve it and start fresh.']
  };
  let card = null, cardT = 0;
  const mins = s => (s / 60).toFixed(s % 60 ? 1 : 0) + ' min';
  function book(a) {
    try {
      if (card) card.remove(); clearTimeout(cardT);
      const t = a.tier, pl = a.pl || {}, info = window.gcJailInfo && gcJailInfo(), tt = TT[t] || TT.county;
      card = document.createElement('div');
      card.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 56px);transform:translateX(-50%);z-index:9000;width:min(380px,92vw);background:#14264f;color:#fff;border:2px solid #fff;border-radius:14px;padding:14px 16px;font:14px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)';
      if (t === 'solo') card.style.background = '#2a1a1a';
      card.innerHTML = '<div style="font:800 19px system-ui">' + tt[0] + ' ' + tt[1] + '</div>'
        + '<p style="margin:6px 0">' + (pl.name ? 'You were taken to <b>' + String(pl.name).replace(/[<>&]/g, '') + '</b>.' : 'You were taken to the station jail.') + ' Booked for <b>' + String(a.why || '').replace(/[<>&]/g, '') + '</b>.'
        + (a.paid != null ? ' Fine: <b>$' + a.paid + '</b>.' : '') + '</p>'
        + '<p style="margin:6px 0">Sentence: <b>' + mins(a.secs) + '</b>' + (pl.gaveUp ? ' <small>(shorter, because you gave yourself up)</small>' : '') + (info ? ' · Bail: <b>$' + info.f + '</b>' : '') + '</p>'
        + (t === 'solo' ? '<p style="margin:6px 0;font-size:13px">A small dark cell. No chaplain and very little to do. Serving your time is the easy road; the only other way out is a very hard escape, and if a guard catches you it costs 15 more minutes.' + (pl.esc ? ' You escaped before, so this is the hardest road.' : '') + '</p>'
          : t === 'prison' ? '<p style="margin:6px 0;font-size:13px">More guards and a longer tunnel here. The chaplain, the gym and the cafeteria are still open. Two failed escapes mean solitary.</p>'
          : '<p style="margin:6px 0;font-size:13px">Cafeteria, gym, yard, chapel and more are open. Serving your time is the easy road.</p>')
        + '<p style="margin:8px 0;font-size:13px;opacity:.92;font-style:italic">' + pk(KIND[t] || KIND.county) + '</p>'
        + '<button style="width:100%;padding:11px;border:0;border-radius:10px;background:#fff;color:#14264f;font:800 15px system-ui">Walk in</button>';
      card.querySelector('button').onclick = () => { card.remove(); card = null };
      document.body.appendChild(card);
      cardT = setTimeout(() => { if (card) { card.remove(); card = null } }, 14000);
    } catch (e) {}
  }
  function callFriends(a) {
    try { if (!mpOn()) return; const info = window.gcJailInfo && gcJailInfo(); let n = 0; for (const id of remotePlayers.keys()) { if (n++ > 30) break; sendTo(id, { k: 'call', name: myName(), why: String((a && a.why) || ''), amt: info ? info.f : 0 }) } } catch (e) {}
  }

  // ---------- events from the jail ----------
  window.gcJailEv = (kind, a, b, c) => {
    if (kind === 'enter') {
      if (!a.moved) { helpers.clear(); stay.caught = 0; book(a) }
      else { book({ tier: 'solo', pl: {}, why: a.why, secs: a.secs }); sy('🔒 Too many escape attempts. You were moved to solitary confinement.') }
      callFriends(a);
    } else if (kind === 'resume') { helpers.clear(); stay.caught = 0 }
    else if (kind === 'caught') {
      stay.caught++;
      const info = window.gcJailInfo && gcJailInfo();
      for (const id of helpers) sendTo(id, { k: 'busted', name: myName(), lat: info ? info.la : 0, lon: info ? info.lo : 0 });
      if (helpers.size) setTimeout(() => sy('🚨 Your helper was caught too. They were arrested as well.'), 2500);
      helpers.clear();
      if (a === 'prison' && stay.caught >= 2) setTimeout(() => { try { window.gcJailToSolo && gcJailToSolo() } catch (e) {} }, 3500);
    } else if (kind === 'release') {
      helpers.clear();
      if (a) { try { localStorage.setItem(ESC, JSON.stringify({ t: Date.now() })) } catch (e) {} setTimeout(() => sy('⚠️ If you are arrested again, it will be solitary confinement. Turning yourself in is easier.'), 4500) }
      else { try { localStorage.removeItem(ESC) } catch (e) {} }
    }
  };

  // ---------- messages from other players ----------
  window.gcJailMsg = p => {
    try {
      if (!p || typeof p.from !== 'string') return;
      const k = p.k, nm = String(p.name || 'A friend').slice(0, 20), tier = window.gcJailTier && gcJailTier();
      if (k === 'call') { sy('🚨 ' + nm + ' is in jail' + (p.why ? ' for ' + p.why : '') + '. MENU > Games & Friends > Friends in jail lets you pay bail or help.'); return }
      if (k === 'bail') {
        if (tier) { sendTo(p.from, { k: 'ack', of: 'bail', ok: 1 }); window.gcJailFree && gcJailFree('🤝 ' + nm + ' paid your bail! You walk out the front door. Say thanks, and make the most of the second chance.') }
        else sendTo(p.from, { k: 'ack', of: 'bail', ok: 0 });
        return;
      }
      if (k === 'tool' || k === 'dig' || k === 'distract') {
        const r = window.gcJailAid ? gcJailAid(k) : { ok: false, txt: '' };
        if (r.ok) { helpers.add(p.from); sy('🤝 ' + nm + ' is helping you: ' + r.txt) }
        sendTo(p.from, { k: 'ack', of: k, ok: r.ok ? 1 : 0, txt: r.txt }); return;
      }
      if (k === 'ack') {
        if (p.of === 'bail') {
          const fee = pendBail[p.from] || 0; delete pendBail[p.from];
          if (p.ok) { ae('stat', 'jail_friend_bail', 1); sy('🤝 Your friend walked free. Thank you for being a good friend.') }
          else if (fee) { try { missionReward += fee; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); window.cpDirty && cpDirty() } catch (e) {} sy('Your friend was not in jail any more. $' + fee + ' went back to your wallet.') }
        } else if (p.ok) {
          if (p.of === 'tool') { try { missionReward = Math.max(0, missionReward - 40); const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); window.cpDirty && cpDirty() } catch (e) {} }
          sy('✅ ' + (p.txt || 'It worked.') + ' If they are caught, you will be too.');
        } else sy('Could not help: ' + (p.txt || 'not now.'));
        return;
      }
      if (k === 'busted') {
        if (tier) return;
        sy('🚨 The guards traced the jailbreak back to you, ' + '' + 'and you were arrested for helping.');
        let exit = null;
        if (isFinite(+p.lat) && isFinite(+p.lon) && (+p.lat || +p.lon)) { const x = lx(+p.lon), z = lz(+p.lat); if (Math.hypot(x - P.position.x, z - P.position.z) < 15000) exit = { x, z } }
        let tries = 0; const go = () => { try { if (typeof drv !== 'undefined' && drv) exitVeh() } catch (e) {} let ok = false; try { ok = !!(window.gcJailGo && gcJailGo(2, 0, 'Helping a jailbreak', { tier: 'prison', exit })) } catch (e) {} if (!ok && ++tries < 6) setTimeout(go, 2500) };
        setTimeout(go, 1500);
      }
    } catch (e) { console.warn('[jail msg]', e) }
  };

  // ---------- "Friends in jail" panel ----------
  let pan = null, panIv = 0;
  const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const jailed = () => { const o = []; try { remotePlayers.forEach((r, id) => { const j = r.data && r.data.jl; if (j && j.e > Date.now() - 5000) o.push({ id, name: (r.data.name || 'Player'), j }) }) } catch (e) {} return o };
  const distTo = j => { try { return Math.hypot(lx(+j.lo) - P.position.x, lz(+j.la) - P.position.z) } catch (e) { return 1e9 } };
  const dirTxt = j => { try { const dx = lx(+j.lo) - P.position.x, dz = lz(+j.la) - P.position.z, a = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360; return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(a / 45) % 8] } catch (e) { return '' } };
  const fm = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
  function render() {
    if (!pan) return;
    const L = jailed(), mine = window.gcJailTier && gcJailTier();
    const bs = (on, c) => 'display:block;width:100%;margin:6px 0 0;padding:10px;border:0;border-radius:9px;font:800 13px system-ui;color:#fff;background:' + (on ? c : '#4a4f58') + ';opacity:' + (on ? 1 : .55);
    let h = '<div style="font:800 19px system-ui">🚔 Friends in jail</div>';
    if (!mpOn()) h += '<p>Turn on multiplayer (MENU > Multiplayer) to see friends who are in jail.</p>';
    else if (mine) h += '<p>You are in jail yourself right now. Help your friends once you are out.</p>';
    else if (!L.length) h += '<p>Nobody in the shared world is in jail right now. 🎉</p>';
    h += '<p style="font-size:12px;opacity:.85;margin:4px 0">Paying bail is a kind thing to do. Helping a jailbreak is a crime: if your friend is caught, you are arrested too.</p>';
    if (!mine) for (const f of L) {
      const j = f.j, d = distTo(j), near = d <= 80, solo = j.t === 'solo', tt = TT[j.t] || TT.county;
      h += '<div style="margin-top:10px;padding:10px;border:1px solid #fff5;border-radius:10px"><b>' + esc2(f.name) + '</b> · ' + tt[0] + ' ' + tt[1] + '<br><small>' + esc2(j.w || '') + ' · ' + fm(j.e - Date.now()) + ' left · ' + (d > 1e8 ? '' : (d >= 1000 ? (d / 1000).toFixed(1) + ' km ' : Math.round(d) + ' m ') + dirTxt(j)) + '</small>'
        + '<button data-k="bail" data-id="' + esc2(f.id) + '" style="' + bs(true, '#1f6f43') + '">💵 Pay bail $' + (+j.f || 0).toLocaleString() + '</button>';
      if (solo) h += '<small style="display:block;margin-top:6px">Solitary: nobody can reach this cell, but you can still pay bail.</small>';
      else {
        h += '<button data-k="tool" data-id="' + esc2(f.id) + '" style="' + bs(near && wallet() >= 40, '#7a4a1f') + '">🛠️ Smuggle a tool ($40)</button>'
          + '<button data-k="dig" data-id="' + esc2(f.id) + '" style="' + bs(near, '#7a4a1f') + '">⛏️ Dig from outside</button>'
          + '<button data-k="distract" data-id="' + esc2(f.id) + '" style="' + bs(near, '#7a4a1f') + '">🎭 Distract the guards</button>';
        if (!near) h += '<small style="display:block;margin-top:6px">Get within 80 m of the jail to help with an escape.</small>';
      }
      h += '</div>';
    }
    h += '<button data-k="close" style="' + bs(true, '#14264f') + ';border:1px solid #fff">Close</button>';
    pan.firstChild.innerHTML = h;
  }
  function act(k, id) {
    if (k === 'close') { closePan(); return }
    const f = jailed().find(x => x.id === id); if (!f) { sy('That friend is not in jail any more.'); return }
    if (window.gcJailTier && gcJailTier()) { sy('You are in jail yourself right now.'); return }
    const j = f.j;
    if (k === 'bail') {
      const fee = Math.max(1, Math.round(+j.f) || 1);
      if (!window.gcBailPay) { sy('Bail is not available right now.'); return }
      window.gcBailPay(fee, Math.max(0, j.e - Date.now()), () => { pendBail[id] = fee; sendTo(id, { k: 'bail', name: myName(), amt: fee }); sy('💸 Bail sent. Waiting for the jail to confirm...') });
      return;
    }
    if (j.t === 'solo') { sy('Nobody can reach a solitary cell.'); return }
    if (distTo(j) > 80) { sy('Get within 80 m of the jail walls first.'); return }
    if (k === 'tool' && wallet() < 40) { sy('A tool costs $40.'); return }
    sendTo(id, { k, name: myName() }); sy('🤫 Sneaking over to the wall...');
  }
  function closePan() { if (pan) { pan.remove(); pan = null } clearInterval(panIv) }
  function openPan() {
    if (pan) return;
    pan = document.createElement('div');
    pan.style.cssText = 'position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    pan.innerHTML = '<div style="background:#1b2530;color:#fff;border-radius:14px;padding:16px;width:min(360px,92vw);max-height:86vh;overflow:auto"></div>';
    pan.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { act(b.dataset.k, b.dataset.id); return } if (e.target === pan) closePan() });
    document.body.appendChild(pan); render(); panIv = setInterval(render, 1000);
  }
  const mb = document.querySelector('[data-a=jailfriends]'); if (mb) mb.addEventListener('click', openPan);
  window.gcJailFriends = openPan;
})();
