const GC_HV={top:['Info panel','\uD83E\uDDFE'],funds:['Wallet','\uD83D\uDCB5'],needs:['Needs & fuel','\u2764\uFE0F'],mis:['Mission text','\uD83D\uDCCB'],mini:['Minimap','\uD83D\uDDFA\uFE0F'],ach:['Achievement bar','\uD83C\uDFC6']};
function gcHVGet(){try{return JSON.parse(localStorage.getItem('gc_hidehud')||'{}')||{}}catch(e){return {}}}
function gcHVApply(){const h=gcHVGet();for(const k in GC_HV){const off=!!h[k];if(document.body)document.body.classList.toggle('hv-'+k,off);const b=document.querySelector('[data-a=hv_'+k+']');if(b)b.textContent=GC_HV[k][1]+' '+GC_HV[k][0]+': '+(off?'HIDDEN':'SHOWN')}}
function gcHV(k){const h=gcHVGet();h[k]=!h[k];try{localStorage.setItem('gc_hidehud',JSON.stringify(h))}catch(e){}gcHVApply();try{say(GC_HV[k][0]+(h[k]?' hidden':' shown'))}catch(e){}}
document.addEventListener('DOMContentLoaded',gcHVApply);
// v75: one-tap HIDE / SHOW for all the top-of-screen details (info panel, wallet, needs, mission text, minimap, achievement bar) under the MENU button. Saved as gc_hideall; the per-item choices in Phone > Settings are kept as they are.
function gcHideAllApply(){let off=false;try{off=localStorage.getItem('gc_hideall')==='1'}catch(e){}if(document.body)document.body.classList.toggle('hv-all',off);const b=document.getElementById('hudToggle');if(b)b.textContent=off?'SHOW':'HIDE'}
function gcHideAll(){let off=false;try{off=localStorage.getItem('gc_hideall')==='1';localStorage.setItem('gc_hideall',off?'0':'1')}catch(e){off=document.body.classList.contains('hv-all');document.body.classList.toggle('hv-all')}gcHideAllApply()}
document.addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('hudToggle');if(b)b.addEventListener('click',gcHideAll);gcHideAllApply()});
