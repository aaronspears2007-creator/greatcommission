// ================= v168 BIKE AND SCOOTER: a bicycle that tires you out, an electric scooter that runs on a battery =================
// Hooks window.gcFuelUse (28-gas-pumps.js calls it every frame for the driven vehicle and uses the throttle it returns).
// Energy rules (v168): only pedaling the bicycle uses your energy. Cars, motorcycles, jet skis, planes and the scooter do not (27-grocery-stores.js no longer tires you for driving fast).
// Bicycle: pedaling costs energy (more when fast or with Shift), coasting and braking are free, below 15% energy you pedal weaker, at 0% you can only coast.
// Tuning: BIKE (energy cost), SCOOT (range, charging rates). Stats: bike_km, scoot_km, scoot_charges.
(() => {
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const BIKE={cost:.05,shiftMul:1.7,weakBelow:15};
let tiredAt=0;
const en=()=>{try{return window.gcEnergyGet?gcEnergyGet():100}catch(e){return 100}};
const shift=()=>{try{return !!((typeof K!=='undefined'&&K.ShiftLeft)||(typeof sprint!=='undefined'&&sprint))}catch(e){return false}};
function bikeStep(v,dt,f){
 const S=VS.bike,sp=Math.abs(v.v||0),e=en();
 v.bd=(v.bd||0)+sp*dt;if(v.bd>=1000){v.bd-=1000;ae('stat','bike_km',1)}
 if(f>.05&&e>0){v.ed=(v.ed||0)+BIKE.cost*(.6+sp/S.max)*(shift()?BIKE.shiftMul:1)*f*dt; // percent of energy; saved in small steps
  if(v.ed>=.5){try{gcEnergyAdd(-v.ed)}catch(x){}v.ed=0}}
 if(e<=0){if(f>0)f=0;const n=Date.now();if(n-tiredAt>20000){tiredAt=n;sy('🚲 You are too tired to pedal. Coast, walk, or rest in your bed at home.')}}
 else if(e<BIKE.weakBelow)f*=.6;
 return f}
// ---- the little status line under the speedometer: pedal energy for the bicycle (the scooter adds its battery below)
const hud=document.createElement('div');hud.id='bsHud';hud.style.cssText='font-size:12px;font-weight:800;margin-top:2px;display:none';{const top=document.getElementById('top');if(top)top.appendChild(hud)}
let line=()=>'';
setInterval(()=>{try{const v=(typeof drv!=='undefined')?drv:null;if(!v||window.HIN||!(v.t==='bike'||v.t==='scoot')){hud.style.display='none';return}
 hud.style.display='block';if(v.t==='bike'){const e=Math.round(en());hud.innerHTML='<span style="color:'+(e<=0?'#ff6b5e':e<15?'#ffd27a':'#fff')+'">🚲 Pedal energy '+e+'%</span>'}else hud.innerHTML=line(v)}catch(e){}},300);
window.gcBikeScooter={setLine:f=>{line=f}};
// ---- electric scooter: battery drains with distance (about 20 km on a full battery), top speed 25 km/h, no energy use
// Charges slowly while parked anywhere, quickly at your house or Home point, and at a gas station (charging spot). Battery % is saved per account/guest as gc_scoot_<id>.
const SCOOT={range:20000,slow:.08,home:2,gas:1.2,reach:40,gasReach:25};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',skey=()=>'gc_scoot_'+uid();
function sload(){try{const d=JSON.parse(localStorage.getItem(skey())||'null');return d&&typeof d.b==='number'?Math.max(0,Math.min(100,d.b)):100}catch(e){return 100}}
function ssave(b){try{localStorage.setItem(skey(),JSON.stringify({b:Math.round(b*10)/10}));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}}
const scooter=()=>{try{return vs.find(v=>v.t==='scoot'&&!v.crashed)||null}catch(e){return null}};
function scootStep(v,dt,f){
 if(v.batt==null)v.batt=sload();
 const S=window.GARAGE?GARAGE.eff('scoot'):VS.scoot,sp=Math.abs(v.v||0);
 if(v.v>S.max)v.v=S.max;
 v.sd=(v.sd||0)+sp*dt;if(v.sd>=1000){v.sd-=1000;ae('stat','scoot_km',1)}
 if(v.batt>0){v.batt=Math.max(0,v.batt-sp*dt*100/SCOOT.range);
  if(v.batt<=15&&!v.bw){v.bw=1;sy('🔋 Scooter battery is low. Charge it at home or at a gas station.')}
  if(v.batt>15)v.bw=0;
  if(v.batt<=0){sy('🔋 The battery is empty. You can only push the scooter slowly.')}}
 else{f=Math.min(f,.25);if(v.v>1.3)v.v=1.3}
 return f}
window.gcBikeScooter.scoot=scootStep;
window.gcBikeScooter.setLine(v=>{const b=Math.round(v.batt==null?100:v.batt);return '<span style="color:'+(b<=0?'#ff6b5e':b<=15?'#ffd27a':'#fff')+'">🔋 Battery '+b+'%</span>'});
// places where it charges fast
function homes(){const o=[];try{const h=JSON.parse(localStorage.getItem('gc_home_'+uid()));if(Array.isArray(h)&&isFinite(h[0])&&isFinite(h[1]))o.push([lx(h[1]),lz(h[0])])}catch(e){}
 try{const h=JSON.parse(localStorage.getItem('gc_houses_'+uid())||'{}')||{};for(const k in h){const[a,b]=k.split(',').map(Number);if(isFinite(a)&&isFinite(b))o.push([lx(b/20000),lz(a/20000)])}}catch(e){}return o}
function nearGas(x,z,r){let hit=false;try{chunks.forEach(ch=>{if(hit)return;for(const p of ch.polys||[]){if(p.bk!=='fuel'||p.x0===undefined)continue;const dx=Math.max(p.x0-x,0,x-p.x1),dz=Math.max(p.z0-z,0,z-p.z1);if(dx*dx+dz*dz<=r*r){hit=true;return}}})}catch(e){}return hit}
let lastSave=0,lastB=-1;
setInterval(()=>{try{const v=scooter();if(!v)return;if(v.batt==null)v.batt=sload();
 if(v!==drv&&v.batt<100){const x=v.g.position.x,z=v.g.position.z;let rate=SCOOT.slow,mode='';
  if(homes().some(h=>Math.hypot(h[0]-x,h[1]-z)<=SCOOT.reach)){rate=SCOOT.home;mode='home'}else if(nearGas(x,z,SCOOT.gasReach)){rate=SCOOT.gas;mode='gas'}
  if(mode&&v.cm!==mode){v.cm=mode;sy(mode==='home'?'🔌 Scooter charging at home.':'🔌 Scooter charging at the gas station.')}if(!mode)v.cm='';
  const was=v.batt;v.batt=Math.min(100,v.batt+rate);if(was<60&&v.batt>=100){ae('stat','scoot_charges',1);sy('🔋 Scooter fully charged.')}}
 const n=Date.now();if(n-lastSave>4000&&Math.abs(v.batt-lastB)>=.5){lastSave=n;lastB=v.batt;ssave(v.batt)}}catch(e){}},1000);
const _f=window.gcFuelUse;
window.gcFuelUse=function(v,dt,f){
 if(v&&v.t==='bike')return bikeStep(v,dt,f);
 if(v&&v.t==='scoot'&&window.gcBikeScooter.scoot)return window.gcBikeScooter.scoot(v,dt,f);
 return _f?_f(v,dt,f):f};
})();
