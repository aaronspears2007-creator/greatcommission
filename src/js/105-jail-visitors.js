// ================= v214 JAIL VISITORS: Visitor room in the jail and prison: glass counter, three visitors, prayer and encouragement =================
// The room itself (glass counter, visitors, the 'visit' station) is built in 30-jail.js (buildMain, inside bundle-07.js). Pressing E at the counter calls
// window.gcJailVisit(api) from here. api = { used(): bitmask of visitors already seen this stay, mark(i), cut(ms): shorten the sentence, tier }.
// Each visitor comes once per stay. Visits only shave a little time (family 15 s, pastor 20 s, church friend 30 s; half in prison): never a free pass.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const pk = a => a[Math.floor(Math.random() * a.length)];
  const V = [
    { ic: '👨‍👩‍👧', who: 'Your family', cut: 15000, hello: 'They sit across the glass. Your mom has been crying, and she is smiling anyway.',
      talk: [['Say sorry', 'You tell them you are sorry. Your mom presses her hand to the glass. "We love you. We are not going anywhere."'], ['Ask how everyone is', 'They tell you about home, and for a few minutes it feels like a normal Sunday. "Come home soon."']] },
    { ic: '🧔', who: 'Pastor Daniel', cut: 20000, hello: 'Your pastor picks up the phone on the other side of the glass. "I came as soon as I could."',
      talk: [['Ask what to do now', '"Serve your time well, make it right with the people you hurt, and come back to us. The door is open."'], ['Ask for prayer', 'He bows his head and prays for you, and for the people on the road that day. "Mercy is new every morning."']] },
    { ic: '🧑‍🤝‍🧑', who: 'A friend from church', cut: 30000, hello: 'A friend from church waves, then holds up a card the whole youth group signed.',
      talk: [['Read the card', 'Everyone wrote a line. One says: "You are not the worst thing you have done." You read it three times.'], ['Pray together', 'You both bow your heads. Through the glass, neither of you feels alone.']] }
  ];
  let ov = null;
  const close = () => { if (ov) { ov.remove(); ov = null } };
  window.gcJailVisitOpen = () => !!ov;
  window.gcJailVisit = api => {
    if (ov || !api) return;
    const used = api.used(), left = V.map((v, i) => i).filter(i => !(used & (1 << i)));
    if (api.tier === 'solo') { sy('Nobody can visit a solitary cell.'); return }
    ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9100;background:#000b;display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,sans-serif';
    const box = document.createElement('div');
    box.style.cssText = 'background:#1b2a3d;color:#fff;border:2px solid #fff;border-radius:16px;padding:16px;width:min(380px,100%);max-height:90vh;overflow:auto;text-align:center';
    const btn = (t, bg, fg) => '<button type="button" style="display:block;width:100%;margin:6px 0;padding:12px;border:0;border-radius:10px;font:700 15px system-ui;cursor:pointer;background:' + (bg || '#fff') + ';color:' + (fg || '#14264f') + '">' + t + '</button>';
    const pickScreen = () => {
      box.innerHTML = '<div style="font:800 19px system-ui">Visitor room</div><p style="margin:8px 0;font-size:14px;line-height:1.4">'
        + (left.length ? 'Visitors are waiting on the other side of the glass. Each one can come once while you are here.' : 'Everyone who could come has already visited. They will be back for you when you walk out.') + '</p>'
        + left.map(i => btn(V[i].ic + ' ' + V[i].who)).join('') + btn('Leave the visitor room', '#3a4a60', '#fff');
      const bs = box.querySelectorAll('button');
      left.forEach((i, n) => bs[n].onclick = () => talk(i)); bs[bs.length - 1].onclick = close;
    };
    const talk = i => {
      const v = V[i];
      box.innerHTML = '<div style="font:800 19px system-ui">' + v.ic + ' ' + v.who + '</div><p style="margin:8px 0;font-size:14px;line-height:1.4">' + v.hello + '</p>' + v.talk.map(t => btn(t[0])).join('');
      const bs = box.querySelectorAll('button');
      v.talk.forEach((t, n) => bs[n].onclick = () => finish(i, t[1]));
    };
    const finish = (i, line) => {
      const v = V[i], cut = Math.round(v.cut * (api.tier === 'prison' ? .5 : 1)); api.mark(i); api.cut(cut);
      ae('stat', 'jail_visits', 1); try { gcSfx('click') } catch (e) {}
      box.innerHTML = '<div style="font:800 19px system-ui">' + v.ic + ' ' + v.who + '</div><p style="margin:8px 0;font-size:14px;line-height:1.45">' + line + '</p><p style="margin:6px 0;font-size:13px;opacity:.85">Their visit lifted you up: ' + Math.round(cut / 1000) + ' seconds off your sentence.</p>' + btn('Thank you');
      box.querySelector('button').onclick = () => { close(); sy('🤝 ' + v.who + ' will be waiting when you get out.') };
    };
    ov.appendChild(box); ov.addEventListener('pointerdown', e => e.stopPropagation()); ov.addEventListener('click', e => { if (e.target === ov) close() });
    document.body.appendChild(ov); pickScreen();
  };
})();
