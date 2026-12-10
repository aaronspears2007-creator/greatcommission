// ================= v197 BAIL DEBIT CARD: pay bail with cash or your debit card (savings account) =================
// The jail door (30-jail.js, station "door") calls window.gcBailPay(fee, msLeft, onPaid). Bail is $50 per minute left, times your fine multiplier (window.gcFineMul from 90-police-chase-plus.js),
// so a repeat offender pays more. Cash comes from the wallet; the debit card takes the money from the savings account (same account as the bank, ATM and "Pay by card" in shops: window.gcAtm).
// Stats: bail_card (paid by card), jail_bail and fines_paid are counted by the jail code.
(() => {
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} }, sy = t => { try { say(t) } catch (e) {} };
  window.gcBailFee = ms => Math.max(1, Math.ceil(ms / 60000)) * Math.round(50 * (window.gcFineMul ? window.gcFineMul() : 1));
  const wallet = () => Math.floor(missionReward), card = () => { try { return window.gcAtm ? gcAtm.bal() : 0 } catch (e) { return 0 } };
  let ov = null;
  const close = () => { if (ov) { ov.remove(); ov = null } };
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
  window.gcBailPay = (fee, ms, done) => {
    if (ov) return;
    const w = wallet(), b = card(), mul = window.gcFineMul ? window.gcFineMul() : 1;
    ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    const bs = on => 'display:block;width:100%;margin:8px 0 0;padding:12px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:' + (on ? '#1f6f43' : '#4a4f58') + ';opacity:' + (on ? 1 : .55);
    ov.innerHTML = '<div style="background:#1b2530;color:#fff;border-radius:14px;padding:16px;width:min(340px,92vw)">'
      + '<h2 style="margin:0 0 6px;font-size:20px">🚪 Post bail</h2>'
      + '<p style="margin:0;font-size:14px">Time left on your sentence: <b>' + fmt(ms) + '</b><br>Bail: <b>$' + fee.toLocaleString() + '</b>' + (mul > 1.01 ? ' <small>(repeat offender ×' + mul.toFixed(1) + ')</small>' : '') + '</p>'
      + '<button data-k="cash" style="' + bs(w >= fee) + '">💵 Pay cash <small>(wallet $' + w.toLocaleString() + ')</small></button>'
      + '<button data-k="card" style="' + bs(b >= fee) + '">💳 Pay with debit card <small>(savings $' + b.toLocaleString() + ')</small></button>'
      + (w < fee && b < fee ? '<p style="font-size:13px;margin:8px 0 0">You cannot cover bail yet. Serve your time, or earn and save a little more.</p>' : '')
      + '<button data-k="no" style="' + bs(true).replace('#1f6f43', '#7a3b1b') + '">Stay and serve my time</button></div>';
    ov.addEventListener('click', e => {
      const k = e.target.closest('[data-k]'); if (!k) { if (e.target === ov) close(); return }
      const t = k.dataset.k;
      if (t === 'no') { close(); return }
      if (t === 'cash') {
        if (wallet() < fee) { sy('Not enough cash for bail: $' + fee); return }
        missionReward -= fee; const f = document.getElementById('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward);
        try { window.cpDirty && cpDirty(); gcSfx('cash') } catch (x) {}
        sy('💵 Bail paid in cash: $' + fee + '.');
      } else {
        if (!window.gcAtm || card() < fee || !gcAtm.pay(fee)) { sy('Your debit card was declined: savings $' + card() + ', bail $' + fee + '.'); return }
        try { window.cpDirty && cpDirty(); gcSfx('cash') } catch (x) {}
        ae('stat', 'bail_card', 1); sy('💳 Bail paid by debit card: $' + fee + '. Savings left: $' + card().toLocaleString() + '.');
      }
      close(); done();
    });
    document.body.appendChild(ov);
  };
})();
