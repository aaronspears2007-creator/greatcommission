// ================= v187 UNITS: imperial (default) or metric, one setting for every distance and speed shown =================
// Game physics stay in metres and m/s. Only the TEXT shown to the player is converted here. Saved on this device as gc_units ('imperial' or 'metric').
// Helpers (all return strings): gcDist(m, step) a distance from metres, gcSpd(mps) a speed, gcAlt(m) a height, gcFar(km) a long distance given in km, gcSpdN(mps) the speed number only, gcSpdU() the speed unit.
(()=>{
const KEY='gc_units',FT=3.28084,MI=1609.344;
let sys='imperial';try{const v=localStorage.getItem(KEY);if(v==='metric'||v==='imperial')sys=v}catch(e){}
const imp=()=>sys==='imperial',loc=n=>Math.round(n).toLocaleString();
window.gcUnitSys=()=>sys;
window.gcSpdU=()=>imp()?'mph':'km/h';
window.gcSpdN=mps=>Math.round(Math.abs(mps)*(imp()?2.23694:3.6));
window.gcSpd=mps=>gcSpdN(mps)+' '+gcSpdU();
// step = rounding step for short distances, in metres (5 = nearest 5 m, or nearest 10 ft)
window.gcDist=(m,step)=>{m=Math.max(0,m);const st=step||1;
 if(imp()){if(m<MI/10){const f=m*FT,s=st>=5?10:st>=2?5:1;return Math.round(f/s)*s+' ft'}const mi=m/MI;return (mi>=100?loc(mi):mi.toFixed(mi>=10?0:1))+' mi'}
 if(m<1000)return Math.round(m/st)*st+' m';const k=m/1000;return (k>=100?loc(k):k.toFixed(k>=10?0:1))+' km'};
window.gcAlt=m=>imp()?loc(m*FT)+' ft':Math.round(m)+' m';
window.gcFar=km=>gcDist(km*1000);
window.gcRoundFar=m=>gcDist(m); // alias
window.gcUnitsToggle=()=>{sys=imp()?'metric':'imperial';try{localStorage.setItem(KEY,sys)}catch(e){}lab();try{say('Units: '+(imp()?'imperial (mph, miles, feet)':'metric (km/h, kilometres, metres)'))}catch(e){}try{achEvent('stat','units_set',1)}catch(e){}};
function lab(){const b=document.querySelector('[data-a=units]');if(b)b.textContent='📏 Units: '+(imp()?'IMPERIAL':'METRIC')}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lab);else lab();
})();
