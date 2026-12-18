const GC_HV={top:['Info panel','\uD83E\uDDFE'],funds:['Wallet','\uD83D\uDCB5'],needs:['Needs & fuel','\u2764\uFE0F'],mis:['Mission text','\uD83D\uDCCB'],mini:['Minimap','\uD83D\uDDFA\uFE0F'],ach:['Achievement bar','\uD83C\uDFC6'],clock:['Story clock','\u23F3']};
function gcHVGet(){try{return JSON.parse(localStorage.getItem('gc_hidehud')||'{}')||{}}catch(e){return {}}}
function gcHVApply(){const h=gcHVGet();for(const k in GC_HV){const off=!!h[k];if(document.body)document.body.classList.toggle('hv-'+k,off);const b=document.querySelector('[data-a=hv_'+k+']');if(b)b.textContent=GC_HV[k][1]+' '+GC_HV[k][0]+': '+(off?'HIDDEN':'SHOWN')}}
function gcHV(k){const h=gcHVGet();h[k]=!h[k];try{localStorage.setItem('gc_hidehud',JSON.stringify(h))}catch(e){}gcHVApply();try{say(GC_HV[k][0]+(h[k]?' hidden':' shown'))}catch(e){}}
document.addEventListener('DOMContentLoaded',gcHVApply);
// v75: one-tap HIDE / SHOW for all the top-of-screen details (info panel, wallet, needs, mission text, minimap, achievement bar) under the MENU button. Saved as gc_hideall; the per-item choices in Phone > Settings are kept as they are.
function gcHideAllApply(){let off=false;try{off=localStorage.getItem('gc_hideall')==='1'}catch(e){}if(document.body)document.body.classList.toggle('hv-all',off);const b=document.getElementById('hudToggle');if(b)b.textContent=off?'SHOW':'HIDE'}
function gcHideAll(){let off=false;try{off=localStorage.getItem('gc_hideall')==='1';localStorage.setItem('gc_hideall',off?'0':'1')}catch(e){off=document.body.classList.contains('hv-all');document.body.classList.toggle('hv-all')}gcHideAllApply()}
document.addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('hudToggle');if(b)b.addEventListener('click',gcHideAll);gcHideAllApply()});

// v213: hold the HIDE / SHOW button for 6 seconds -> a confirmation pops up in the game; YES puts every moved/resized/hidden screen item (joystick, buttons, minimap...) back to normal and shows all the HUD again.
(function(){
  const HOLD=6000;let timer=0,fired=false,sx=0,sy=0;
  function reset(){
    try{if(window.gcLayoutReset)window.gcLayoutReset();else{localStorage.removeItem('gc_layout_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'))}}catch(e){}
    try{localStorage.setItem('gc_hideall','0');localStorage.removeItem('gc_hidehud')}catch(e){}
    try{gcHideAllApply();gcHVApply()}catch(e){}
    try{window.cpDirty&&window.cpDirty()}catch(e){}
    try{say('Screen reset')}catch(e){}
  }
  function confirmBox(){
    if(document.getElementById('gcResetAsk'))return;
    const o=document.createElement('div');o.id='gcResetAsk';
    o.style.cssText='position:fixed;inset:0;z-index:200;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif';
    o.innerHTML='<div role="alertdialog" aria-modal="true" aria-label="Reset screen" style="background:#1b2530;border:2px solid #fff;border-radius:16px;padding:18px;color:#fff;max-width:340px;width:100%;text-align:center"><div style="font:800 18px system-ui;margin-bottom:8px">Reset the screen?</div><div style="font:600 14px/1.4 system-ui;margin-bottom:14px">This puts the joystick, buttons and everything else back to where they started and shows all the HUD again.</div><button type="button" data-y style="margin:4px;padding:11px 18px;font:800 15px system-ui;border:0;border-radius:10px;background:#e5483d;color:#fff;cursor:pointer">Yes, reset</button><button type="button" data-n style="margin:4px;padding:11px 18px;font:800 15px system-ui;border:0;border-radius:10px;background:#fff;color:#1b2530;cursor:pointer">Cancel</button></div>';
    const close=()=>o.remove();
    o.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-y]')){close();reset()}else if(e.target.closest('[data-n]')||e.target===o)close()});
    o.addEventListener('pointerdown',e=>e.stopPropagation());
    document.body.appendChild(o);const n=o.querySelector('[data-n]');if(n)n.focus();
  }
  function stop(){clearTimeout(timer);timer=0}
  document.addEventListener('DOMContentLoaded',()=>{
    const b=document.getElementById('hudToggle');if(!b)return;
    b.style.userSelect='none';b.style.webkitUserSelect='none';b.style.webkitTouchCallout='none';
    b.addEventListener('contextmenu',e=>e.preventDefault());
    b.addEventListener('pointerdown',e=>{fired=false;sx=e.clientX;sy=e.clientY;stop();timer=setTimeout(()=>{timer=0;fired=true;try{navigator.vibrate&&navigator.vibrate(60)}catch(x){}confirmBox()},HOLD)});
    b.addEventListener('pointermove',e=>{if(timer&&Math.hypot(e.clientX-sx,e.clientY-sy)>24)stop()});
    ['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,stop));
    b.addEventListener('click',e=>{if(fired){fired=false;e.stopImmediatePropagation();e.preventDefault()}},true); // the long hold must not also hide/show
  });
})();
