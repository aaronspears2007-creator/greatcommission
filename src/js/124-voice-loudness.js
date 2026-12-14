// ================= v266 VOICE LOUDNESS: Story build step 5. Noise is heard, words never are =================
// Vision: docs/GAME_VISION.md ("Voice chat is a risk and a tool. The game reads only HOW LOUD a player is (never what is said)... Whispering is safe").
// - Reads ONLY a loudness number from the microphone you already turned on in Proximity voice (a second analyser on the same stream).
//   No audio is recorded, stored, sent or turned into words. The number is used on your own device and is never sent to anyone.
// - Tiers: whisper (safe, 0 m), talking (heard within 10 m), loud (28 m), shouting (45 m). Indoors the same voice carries 1.5x as far.
// - Engines are heard too (step 3 leftover: patrols react to your vehicle): a fast vehicle is heard up to 30 m away. Walking and bicycles are quiet.
// - Heard = it fills a patrol's, drone's or informant's suspicion like standing in a sight cone (123-world-danger.js reads gcLoud.radius()).
// - Phone friendly: one thin chip, only while an enforcer is within 90 m and your mic is live (or you are driving fast). No meters otherwise.
// - Story mode only. Muted mic = silent. Explore mode never touches this. No mic = nothing changes (you simply cannot be heard).
// Stats: whisper_passes (stay a whisper while an enforcer is within 25 m for 4 s), voice_heard (an enforcer heard you; once per enforcer), engine_hushed (slow down after an engine was heard).
// Tuning: CFG. Test hook: gcLoud.fake(level 0..1 or null). Needs 115 (gcStory) and 123 (gcDanger); mic comes from bundle-11 (gcVoiceStart).
(() => {
  const G = () => window.gcStory;
  if (!G()) return;
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  const CFG = { talk: .035, loud: .09, shout: .18, rTalk: 10, rLoud: 28, rShout: 45, indoor: 1.5, carFrom: 12, carPer: 1.2, carMax: 30, near: 90, whisperNear: 25, whisperT: 4 };
  let actx = null, an = null, src = null, buf = null, lvl = 0, fake = null, tmr = null, mic = null;
  const shown = {};
  function stop() { try { clearInterval(tmr) } catch (e) {} tmr = null; try { src && src.disconnect() } catch (e) {} try { actx && actx.close() } catch (e) {} actx = an = src = buf = null; lvl = 0 }
  function start(stream) {
    stop(); mic = stream;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !stream) return;
      actx = new AC(); try { actx.resume() } catch (e) {}
      src = actx.createMediaStreamSource(stream); an = actx.createAnalyser(); an.fftSize = 1024; src.connect(an);   // not connected to speakers: you never hear yourself
      buf = new Uint8Array(an.fftSize);
      tmr = setInterval(() => {
        try {
          an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i += 2) { const q = (buf[i] - 128) / 128; s += q * q }
          const r = Math.sqrt(s / (buf.length / 2)); lvl = Math.max(r, lvl * .82);   // fast up, slow down
        } catch (e) {}
      }, 100);
    } catch (e) { stop() }
  }
  // wrap the voice start / stop that bundle-11 / 56-voice-part2 defined (loaded earlier), keeping their behaviour
  const s0 = window.gcVoiceStart, p0 = window.gcVoiceStop;
  window.gcVoiceStart = function (st) { try { start(st) } catch (e) {} return s0 && s0.apply(this, arguments) };
  window.gcVoiceStop = function () { try { stop() } catch (e) {} return p0 && p0.apply(this, arguments) };
  const storyOn = () => { try { return G().get().mode === 'story' } catch (e) { return false } };
  const micLive = () => { try { return !!(window.gcVoiceCfg && gcVoiceCfg().micOn) && !!(mic && mic.getAudioTracks().some(t => t.enabled && t.readyState === 'live')) } catch (e) { return false } };
  const level = () => fake != null ? fake : (micLive() ? lvl : 0);
  const tier = () => { const l = level(); return l >= CFG.shout ? 3 : l >= CFG.loud ? 2 : l >= CFG.talk ? 1 : 0 };
  const speed = () => { try { return (typeof drv !== 'undefined' && drv) ? Math.abs(drv.v || 0) : 0 } catch (e) { return 0 } };
  const inside = () => !!window.HIN;
  // voice radius only (no engine); engine radius only
  const voiceR = () => { const t = tier(); return (t === 3 ? CFG.rShout : t === 2 ? CFG.rLoud : t === 1 ? CFG.rTalk : 0) * (inside() ? CFG.indoor : 1) };
  const engineR = () => { const s = speed(); try { if (typeof drv === 'undefined' || !drv || (drv.kind || drv.type) === 'bicycle') return 0 } catch (e) { return 0 } return Math.max(0, Math.min(CFG.carMax, (s - CFG.carFrom) * CFG.carPer)) };
  const radius = () => { if (!storyOn()) return 0; return Math.max(voiceR(), engineR()) };
  // ----- one thin chip, only while an enforcer is near -----
  const chip = document.createElement('div');
  chip.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 74px);transform:translateX(-50%);z-index:60;padding:3px 10px;border-radius:999px;font:600 12px system-ui,sans-serif;color:#fff;background:rgba(20,24,32,.78);pointer-events:none;display:none;white-space:nowrap';
  document.body.appendChild(chip);
  function setChip(t, col) { if (!t) { if (chip.style.display !== 'none') chip.style.display = 'none'; return } if (chip.textContent !== t) chip.textContent = t; chip.style.background = col; chip.style.display = 'block' }
  let acc = 0, last = performance.now();
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    acc += dt; if (acc < .25) return; const step = acc; acc = 0;
    try {
      if (!storyOn() || (typeof paused !== 'undefined' && paused)) { setChip(''); return }
      const D = window.gcDanger; if (!D || !D.T) { setChip(''); return }
      const me = P.position, r = radius(), vr = voiceR(), er = engineR(), live = micLive() || fake != null, t = tier();
      let nearest = 1e9;
      for (const o of D.T) {
        const d = Math.hypot(o.x - me.x, o.z - me.z); if (d < nearest) nearest = d;
        // heard: once per enforcer until they lose interest
        if (r > 0 && d < r && !o.hv) { o.hv = 1; ae('stat', 'voice_heard', 1); if (!shown.h) { shown.h = 1; sy(vr >= er ? '🔊 They heard that. Quiet down, or move away.' : '🚗 They heard your engine. Ease off the gas.') } }
        else if (d > r + 12) o.hv = 0;
        // whisper pass: stayed a whisper next to a patrol
        if (live && t === 0 && o.kind !== 'informant' && d < CFG.whisperNear) { o.wq = (o.wq || 0) + step; if (o.wq >= CFG.whisperT && !o.wd) { o.wd = 1; ae('stat', 'whisper_passes', 1); if (!shown.w) { shown.w = 1; sy('🤫 Quiet as a mouse. They walked right past.') } } }
        else if (d > CFG.whisperNear + 10) { o.wq = 0; o.wd = 0 }
      }
      // engine hushed: was heard because of the engine, now slow again
      if (window.__gcEH && er === 0) { window.__gcEH = 0; ae('stat', 'engine_hushed', 1) } else if (er > 0 && nearest < er + 5) window.__gcEH = 1;
      if (nearest > CFG.near) { setChip(''); return }
      if (er > vr && er > 0) setChip(nearest < er ? '🚗 Engine heard!' : '🚗 Engine loud', nearest < er ? '#c0392b' : '#b9770e');
      else if (!live) setChip('');
      else if (t >= 2) setChip(nearest < r ? '🔊 Heard!' : '🔊 Too loud', nearest < r ? '#c0392b' : '#b9770e');
      else if (t === 1) setChip(nearest < r ? '🔉 Heard!' : '🔉 Voice carries ' + CFG.rTalk + ' m', nearest < r ? '#c0392b' : '#4a5568');
      else setChip('🤫 Whisper. Safe', '#2f7d4f');
    } catch (e) { window.gcLoud && (window.gcLoud.err = String(e && e.stack || e).slice(0, 300)) }
  }
  requestAnimationFrame(loop);
  window.gcLoud = { CFG, err: '', level, tier, radius, voiceR, engineR, fake: v => { fake = v == null ? null : +v } };
})();
