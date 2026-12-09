// ================= GAS PUMPS (v49): buy fuel for cars, bikes and jet skis at gas stations =================
// Every car, motorbike and jet ski has a tank (v.fuel, 0-100). Driving burns it by distance; at 0 the engine cuts out and you coast to a stop.
// Pull up near any gas station (or stand next to your vehicle there) and press E, or tap the gas button, to refuel. Pumps work any hour.
// Tuning: RANGE_M (km of driving on a full tank), RATE ($ per 1% of tank), WARN (low fuel warning level), NEAR (distance to a station).
// v68: planes have a tank too (RANGE_M.plane) but refuel at airports (airBtn), not at gas stations.
(()=>{
const $=id=>document.getElementById(id);
const RANGE_M={car:50000,moto:75000,ski:30000,plane:375000}, /* v110: metres on a full tank, 2.5x longer than before (20000, 30000, 12000, 150000) */ RATE={car:.25,moto:.12,ski:.15,plane:.5},WARN=15,NEAR=14,VNEAR=12,AIR_NEAR=120;
const NAME={car:'Car',moto:'Motorcycle',ski:'Jet ski',plane:'Airplane'};
const fm=t=>{try{return window.GARAGE&&GARAGE.fuelMul?GARAGE.fuelMul(t):1}catch(e){return 1}};
// v67: fuel cans (out of fuel help). Buy one at a station, carry up to CAN_MAX, and pour one into a vehicle on foot to add CAN_PCT percent.
const CAN_PCT=30,CAN_MAX=5,CAN_MARK=1.25;
const cnKey=()=>'gc_fuelcan_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const canRead=()=>{try{return Math.max(0,Math.min(CAN_MAX,Math.floor(+localStorage.getItem(cnKey()))||0))}catch(e){return 0}};
function canWrite(n){try{localStorage.setItem(cnKey(),String(Math.max(0,Math.min(CAN_MAX,n))));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}}
// v58: fuel prices change by country (1 = the US price). Countries not listed pay the base price.
const CMUL={gb:1.9,de:1.9,fr:1.8,it:2,nl:2.1,no:2,dk:2,se:1.8,fi:2,ch:1.8,be:1.9,at:1.7,ie:1.8,pt:1.7,es:1.5,gr:1.9,pl:1.3,cz:1.5,hu:1.5,ro:1.3,tr:.9,jp:1.2,kr:1.3,au:1.2,nz:1.4,ca:1.1,mx:.95,br:1.3,ar:.9,cl:1.2,co:.8,pe:1.1,in:1.2,pk:.9,bd:.9,id:.7,my:.45,th:.9,vn:.9,sg:2,ph:1,ng:.5,gh:.9,ke:1.2,ug:1.3,tz:1.2,za:.95,eg:.35,et:.5,sa:.3,ru:.6,ua:1.1,ec:.7,ve:.05,bo:.7};
// v64: tank levels are saved per account or guest (gc_tank_<id> = {car,moto,ski}); a new vehicle starts with the fuel you left in the last one of its type
const tkKey=()=>'gc_tank_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
function tankRead(){try{return JSON.parse(localStorage.getItem(tkKey())||'{}')||{}}catch(e){return{}}}
function tankInit(v){const o=tankRead(),f=o[v.t];if(typeof f==='number'&&f>=0&&f<100){v.fuel=Math.max(v.t==='plane'?25:0,Math.min(100,f));v.fw=v.fuel<=WARN?1:0;ae('stat','tank_resumed',1)}else v.fuel=100;v.fd=1}
function tankSave(){try{const o=tankRead();let ch=false;vs.forEach(v=>{if(v.fd&&v.fuel!=null&&RANGE_M[v.t]&&!v.crashed){v.fd=0;o[v.t]=Math.round(v.fuel*10)/10;ch=true}});if(ch){localStorage.setItem(tkKey(),JSON.stringify(o));if(window.gcCloudSave)window.gcCloudSave()}}catch(e){}}
setInterval(tankSave,3000);window.addEventListener('pagehide',tankSave);
const cMul=()=>{try{return CMUL[(typeof placeCC!=='undefined'&&placeCC)||'']||1}catch(e){return 1}};window.gcFuelMul=cMul; // v74: shops use a milder version of the same country price level
const rateOf=t=>RATE[t]*cMul();
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const funds=()=>Math.floor(missionReward);
function setFunds(d){missionReward=Math.max(0,missionReward+d);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
// fuel use, called from driveStep every frame for the driven vehicle; returns the throttle to use (0 when the tank is empty)
window.gcFuelUse=function(v,dt,f){
 if(!RANGE_M[v.t])return f;
 if(v.fuel==null)tankInit(v);
 if(v.fuel>0){v.fuel=Math.max(0,v.fuel-Math.abs(v.v)*dt*100/(RANGE_M[v.t]*fm(v.t)));v.fd=1;
  if(v.fuel<=WARN&&!v.fw){v.fw=1;say(v.t==='plane'?'Low fuel! Land at an airport to refuel.':'Low fuel! Find a gas station.')}
  if(v.fuel<=0){say('Out of fuel! The engine cuts out.');ae('stat','ran_dry',1)}}
 else if(Math.abs(v.v)<.3&&f!==0&&!v.fe){v.fe=1;say(v.t==='plane'?'Out of fuel. Refuel at an airport or use a fuel can.':'Out of fuel. Find a gas station or use a fuel can (walk or push on)...')}
 return v.fuel<=0?0:f};
// ---------- HUD ----------
const fh=document.createElement('div');fh.id='fuelHud';fh.style.cssText='font-size:12px;font-weight:800;margin-top:2px;display:none';{const top=$('top');if(top)top.appendChild(fh)}
function hud(){const v=window.drv||(typeof drv!=='undefined'?drv:null);
 if(v&&RANGE_M[v.t]){const f=Math.round(v.fuel==null?100:v.fuel);fh.style.display='block';fh.innerHTML='<span style="color:'+(f<=0?'#ff6b5e':f<=WARN?'#ffd27a':'#fff')+'">⛽ Fuel '+f+'%</span>'}
 else fh.style.display='none'}
setInterval(()=>{try{hud()}catch(e){}},250);
// ---------- finding a station and a vehicle ----------
function distTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
let sd=0;
// on foot right at the shop door E enters the store, so the pumps only answer a little further away (or while driving)
function nearStation(){if(window.HIN)return null;let b=null,bd=NEAR;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.bk!=='fuel')continue;if(x<p.x0-NEAR||x>p.x1+NEAR||z<p.z0-NEAR||z>p.z1+NEAR)continue;const d=distTo(p,x,z);if(d<bd){bd=d;b=p}}});sd=bd;return b}
let mode='gas';const kindOK=v=>!!RANGE_M[v.t]&&((mode==='air')===(v.t==='plane'));
function target(){const d=typeof drv!=='undefined'?drv:null;if(d)return kindOK(d)?d:null;let b=null,bd=VNEAR;vs.forEach(v=>{if(v.crashed||!kindOK(v))return;const k=vdist(v);if(k<bd){bd=k;b=v}});return b}
// ---------- panel ----------
const gp=document.createElement('div');gp.id='gasPop';gp.className='pop';gp.innerHTML='<div class="popCard"><h2><span id="gasTitle">⛽ Gas station</span> <button class="x" data-x>Close</button></h2><div id="gasBody"></div></div>';document.body.appendChild(gp);
let stName='Gas station';
function render(){const v=target();if(!v){$('gasTitle').textContent=(mode==='air'?'✈️ ':'⛽ ')+stName;$('gasBody').innerHTML='<p style="font-size:13px">No vehicle at the pumps. Bring a car, motorcycle or jet ski here to refuel, or buy a fuel can to carry to an empty vehicle.</p>'+canRow();return}
 if(v.fuel==null)tankInit(v);const f=Math.round(v.fuel),miss=Math.floor(100-v.fuel),r=rateOf(v.t),rows=[[10,'+10%'],[25,'+25%'],[miss,'Fill up']];
 $('gasTitle').textContent=(mode==='air'?'✈️ ':'⛽ ')+stName;
 $('gasBody').innerHTML='<div style="font-size:13px;margin-bottom:6px">'+NAME[v.t]+' tank: <b>'+f+'%</b> &nbsp; Wallet <b>$'+funds().toLocaleString()+'</b></div><div style="height:14px;border-radius:7px;background:#0007;border:1px solid #fff4;overflow:hidden;margin-bottom:10px"><div style="height:100%;width:'+f+'%;background:'+(f<=WARN?'#d9534f':'#4caf50')+'"></div></div>'
  +(miss<1?'<p style="font-size:13px">The tank is full.</p>':rows.map(([n,l],i)=>{const q=Math.min(n,miss);if(i<2&&q<1)return'';const c=Math.max(1,Math.ceil(q*r));return'<div class="srow"><span class="si">⛽</span><span class="sn">'+l+(i<2&&q<n?' (to full)':'')+' <small>$'+r.toFixed(2)+' per 1%'+(cMul()!==1?' ('+(cMul()>1?'pricey':'cheap')+' here, '+Math.round(cMul()*100)+'% of the US price)':'')+'</small></span><button data-gas="'+q+'"'+(funds()<c?' style="opacity:.5"':'')+'>$'+c+'</button></div>'}).join(''))+canRow()}
function canPrice(){return Math.max(5,Math.ceil(CAN_PCT*RATE.car*cMul()*CAN_MARK))}
function canRow(){const n=canRead(),c=canPrice();return '<div class="srow" style="margin-top:10px;border-top:1px solid #fff3;padding-top:8px"><span class="si">🛢️</span><span class="sn">Fuel can <small>adds '+CAN_PCT+'% to any vehicle when you pour it in on foot &middot; you carry '+n+'/'+CAN_MAX+'</small></span><button data-can="1"'+(funds()<c||n>=CAN_MAX?' style="opacity:.5"':'')+'>'+(n>=CAN_MAX?'FULL':'$'+c)+'</button></div>'}
function buyCan(){const n=canRead(),c=canPrice();if(n>=CAN_MAX){say('You can only carry '+CAN_MAX+' fuel cans');return}if(funds()<c){say('Not enough money for a fuel can');return}setFunds(-c);canWrite(n+1);try{gcSfx('cash')}catch(e){}ae('stat','gas_spent',c);ae('stat','cans_bought',1);say('Bought a fuel can for $'+c+'. You carry '+(n+1));render()}
function canTarget(){if(typeof drv!=='undefined'&&drv)return null;if(window.HIN||canRead()<1)return null;let b=null,bd=8;vs.forEach(v=>{if(v.crashed||!RANGE_M[v.t])return;const k=vdist(v);if(k>=bd)return;if(v.fuel==null)tankInit(v);if(v.fuel>=99.5)return;bd=k;b=v});return b}
function useCan(v){const n=canRead();if(n<1)return;const add=Math.min(CAN_PCT,100-v.fuel);v.fuel=Math.min(100,v.fuel+add);v.fw=0;v.fe=0;v.fd=1;canWrite(n-1);try{gcSfx('cash')}catch(e){}ae('stat','cans_used',1);say('Poured in a fuel can: '+NAME[v.t]+' tank '+Math.round(v.fuel)+'%. '+(n-1)+' left')}
function buy(q){const v=target();if(!v)return;if(v.fuel==null)tankInit(v);const r=rateOf(v.t);q=Math.min(+q,Math.floor(100-v.fuel));if(q<1)return;
 let c=Math.max(1,Math.ceil(q*r));if(funds()<c){q=Math.floor(funds()/r);c=Math.max(1,Math.ceil(q*r));if(q<1||funds()<c){say('Not enough money for gas');return}}
 setFunds(-c);v.fuel=Math.min(100,v.fuel+q);v.fw=0;v.fe=0;v.fd=1;try{gcSfx('cash')}catch(e){}
 ae('stat','gas_spent',c);ae('stat','fillups',1);if(v.t==='plane')ae('stat','plane_fills',1);if(cMul()>=1.7)ae('stat','pricey_fill',1);if(cMul()<=.6)ae('stat','cheap_fill',1);say('Pumped '+q+'% for $'+c+'. Tank '+Math.round(v.fuel)+'%');render()}
gp.addEventListener('click',e=>{if(e.target===gp||e.target.hasAttribute('data-x')){gp.style.display='none';return}const cn=e.target.closest('[data-can]');if(cn){buyCan();return}const b=e.target.closest('[data-gas]');if(b)buy(b.dataset.gas)});
function open(p){const v=target();if(!v){if(typeof drv!=='undefined'&&drv&&drv.t==='plane'){say('Planes cannot refuel at gas stations');return}
  if(typeof drv!=='undefined'&&drv)return}
 mode='gas';stName=p.nm||'Gas station';render();gp.style.display='flex'}
// ---------- button and key ----------
const bb=document.createElement('button');bb.id='gasBtn';bb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 306px);z-index:5;background:#a8321f;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bb);
const cb=document.createElement('button');cb.id='canBtn';cb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 360px);z-index:5;background:#7a5a1e;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(cb);
cb.onclick=()=>{const v=canTarget();if(v)useCan(v)};
// v68: airplanes refuel at any mapped airport (near a runway, on the ground and almost stopped)
const ab=document.createElement('button');ab.id='airBtn';ab.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 414px);z-index:5;background:#1b4f7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(ab);
function airPlane(){if(window.HIN||typeof nearestAirportRunway!=='function')return null;const a=nearestAirportRunway();if(!a||a.dist>AIR_NEAR)return null;let b=null;
 if(typeof drv!=='undefined'&&drv){if(drv.t!=='plane'||agl(drv)>2.5||Math.abs(drv.v)>8)return null;b=drv}
 else{let bd=VNEAR;vs.forEach(v=>{if(v.t!=='plane'||v.crashed)return;const k=vdist(v);if(k<bd){bd=k;b=v}})}
 if(!b)return null;if(b.fuel==null)tankInit(b);return b.fuel<99.5?b:null}
function openAir(){mode='air';stName=((typeof nearestAirportRunway==='function'&&nearestAirportRunway())||{}).name||'Airport';stName+=' fuel';render();gp.style.display='flex'}
ab.onclick=()=>{if(airPlane())openAir()};
let cur=null;
setInterval(()=>{try{if(gp.style.display!=='flex')mode='gas';let t='';cur=null;if(typeof paused!=='undefined'&&!paused&&!over&&gp.style.display!=='flex'){const p=nearStation();if(p&&(target()||!drv)&&(drv||sd>4.6)){cur=p;t=target()?'⛽ BUY GAS · E':'🛢️ BUY FUEL CAN · E'}}bb.style.display=t?'block':'none';if(t)bb.textContent=t;const ct=(!cur&&typeof paused!=='undefined'&&!paused&&!over)?canTarget():null;cb.style.display=ct?'block':'none';if(ct)cb.textContent='🛢️ USE FUEL CAN ('+canRead()+') · E';const ap=(!cur&&!ct&&typeof paused!=='undefined'&&!paused&&!over&&gp.style.display!=='flex')?airPlane():null;ab.style.display=ap?'block':'none';if(ap)ab.textContent='✈️ REFUEL PLANE · E'}catch(e){}},250);
bb.onclick=()=>{if(cur)open(cur)};
const old=window.cpInteract;window.cpInteract=function(){
 if(!paused&&!over&&gp.style.display==='flex')return true;
 const p=nearStation();if(p&&(target()||!drv)&&!(window.HIN)&&(drv||sd>4.6)){open(p);return true}
 const ap=airPlane();if(ap){openAir();return true}
 const ct=canTarget();if(ct){useCan(ct);return true}
 return old?old():false};
})();
// ================= v69: give food or water to people in need =================
// About one pedestrian in four is hungry (orange marker) or thirsty (blue marker). Stand close, and with food or water in your pack press E (or the GIVE button).
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const THX=['Thank you so much. God bless you.','I really needed that. Thank you.','You are very kind. Thank you!','Thank you. Why are you helping me?','Bless you, friend.'];
const AMEN=['Amen. I will not forget this.','Nobody has prayed for me in a long time. Thank you.','Amen. Maybe I should visit a church again.','That means a lot. God bless you.'];
let pend=0,px=0,pz=0;
const canPray=()=>pend>Date.now()&&Math.hypot(P.position.x-px,P.position.z-pz)<8&&!(typeof drv!=='undefined'&&drv)&&!window.HIN;
function pray(){pend=0;ae('stat','needy_prayed',1);try{gcSfx('click')}catch(e){}say('You pray with them for a moment. They say: \u201C'+AMEN[Math.floor(Math.random()*AMEN.length)]+'\u201D')}
// v71: E after helping opens a longer conversation (window.gcTalk, in the v71 block below); without it the old one-line prayer still works
function talk(){if(window.gcNeedyTalk){pend=0;window.gcNeedyTalk(THX[Math.floor(Math.random()*THX.length)])}else pray()}
const btn=document.createElement('button');btn.id='shareBtn';btn.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 468px);z-index:5;background:#8a4a1b;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(btn);
function find(){try{if(typeof drv!=='undefined'&&drv)return null;if(window.HIN||(typeof paused!=='undefined'&&(paused||over))||!window.gcPedNeed)return null;return window.gcPedNeed(3.2)}catch(e){return null}}
setInterval(()=>{try{const o=find();let t='';if(o){const has=window.gcPackHas&&gcPackHas(o.need);t=has?(o.need==='food'?'🍞 GIVE FOOD · E':'💧 GIVE WATER · E'):(o.need==='food'?'🍞 HUNGRY · no food in pack':'💧 THIRSTY · no water in pack')}if(!o&&canPray())t='💬 TALK WITH THEM · E';btn.style.display=t?'block':'none';if(t)btn.textContent=t}catch(e){}},250);
function give(){const o=find();if(!o){if(canPray()){talk();return true}return false}const food=o.need==='food',it=window.gcPackGive&&gcPackGive(o.need);
 if(!it){say('This person is '+(food?'hungry':'thirsty')+'. You have no '+(food?'food':'water')+' in your pack. Grocery stores sell some.');return true}
 o.clear();try{gcSfx('cash')}catch(e){}
 pend=Date.now()+12000;px=P.position.x;pz=P.position.z;
 ae('stat','needy_helped',1);ae('stat',food?'needy_fed':'needy_watered',1);
 say('You give '+it.n.toLowerCase()+' to someone in need. They say: \u201C'+THX[Math.floor(Math.random()*THX.length)]+'\u201D (E to talk with them)');return true}
btn.onclick=()=>{give()};
const old=window.cpInteract;window.cpInteract=function(){if(give())return true;return old?old():false};
})();
// ================= v70: stay the night at a hotel or motel (sleep somewhere other than your own bed) =================
// Walk up to any mapped hotel or motel and press E (or the STAY button). A room costs PRICE dollars, then you rest like in your own bed (energy full, and the clock skips to 7 AM unless it runs in real time).
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const PRICE={hotel:70,motel:35},NEAR=6;
const funds=()=>Math.floor(missionReward);
const btn=document.createElement('button');btn.id='hotelBtn';btn.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 522px);z-index:5;background:#3b4f7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(btn);
function dist(p,x,z){if(typeof inPoly==='function'&&inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
function nearHotel(){try{if(window.HIN||(typeof drv!=='undefined'&&drv)||(typeof pax!=='undefined'&&pax)||(typeof paused!=='undefined'&&(paused||over)))return null;let b=null,bd=NEAR;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.bk!=='hotel'&&p.bk!=='motel')continue;if(x<p.x0-NEAR||x>p.x1+NEAR||z<p.z0-NEAR||z>p.z1+NEAR)continue;const d=dist(p,x,z);if(d<bd){bd=d;b=p}}});return b}catch(e){return null}}
function stay(p){const c=PRICE[p.bk];if(funds()<c){say('A room costs $'+c+'. You have $'+funds()+'.');return}
 if(!window.confirm('Stay the night at '+(p.nm||'this '+p.bk)+' for $'+c+'?'))return;
 if(!window.gcSleepIn){say('The room is not ready yet');return}
 window.gcSleepIn(()=>{if(funds()<c)return false;missionReward=Math.max(0,missionReward-c);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();ae('stat','hotel_stays',1);ae('stat','hotel_spent',c);try{gcSfx('door')}catch(e){}return true})}
let cur=null;
setInterval(()=>{try{cur=nearHotel();btn.style.display=cur?'block':'none';if(cur)btn.textContent='🛏️ STAY THE NIGHT · $'+PRICE[cur.bk]+' · E'}catch(e){}},300);
btn.onclick=()=>{const h=nearHotel();if(h)stay(h)};
const old=window.cpInteract;window.cpInteract=function(){const h=nearHotel();if(h){stay(h);return true}return old?old():false};
})();
// ================= v71: conversations (people you helped, shop cashiers) =================
// window.gcTalk({title, who, start, nodes}) shows a small dialogue: the other person's words, then buttons for what you say or do.
// A node is {t: text or function returning text, e: optional function run when the node opens, o: [[button label, next node id or null to end, optional function], ...]}.
// Scripts: gcNeedyTalk(thanks) after you give food or water; gcCashierChat(storeName) from the shop panel. Stats gospel_talks, talk_invited, needy_prayed, cashier_chats, cashier_prayed.
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
// ---- v72 prayer list: requests you collect in conversations, answers that come later. Saved per account or guest (gc_prayers_<id>, cloud synced).
// Entry: {id, who, place, req, ans, t (asked), d (answered, 0 = open), lp (last day prayed), auto (answers itself after AUTO_MS; used for people you cannot find again)}
// Cashier requests are answered when you chat with that cashier again after FOLLOW_MS; auto requests after AUTO_MS of play.
const FOLLOW_MS=10*60000,AUTO_MS=20*60000,PMAX=60;
const pk_=()=>'gc_prayers_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const pLoad=()=>{try{const o=JSON.parse(localStorage.getItem(pk_())||'null');return o&&Array.isArray(o.l)?{l:o.l,v:o.v&&typeof o.v==='object'?o.v:{}}:{l:[],v:{}}}catch(e){return{l:[],v:{}}}};
const pSave=o=>{try{if(o.l.length>PMAX)o.l.length=PMAX;localStorage.setItem(pk_(),JSON.stringify(o));if(window.cpDirty)window.cpDirty()}catch(e){}};
const dayStr=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function addPrayer(who,place,req,ans,auto){const o=pLoad();if(o.l.some(p=>!p.d&&p.who===who&&p.place===place&&p.req===req))return;
 o.l.unshift({id:Date.now(),who,place,req,ans,t:Date.now(),d:0,lp:'',auto:auto?1:0});pSave(o);ae('stat','prayer_requests',1);
 try{say('Added to your prayer list (MENU > My Ministry > Prayer list)')}catch(e){}}
function answerPrayer(id){const o=pLoad(),p=o.l.find(x=>x.id===id);if(!p||p.d)return;p.d=Date.now();pSave(o);ae('stat','prayers_answered',1);
 try{if(window.gcJrAdd)gcJrAdd('Prayer answered: '+p.req+' ('+p.who+')')}catch(e){}
 try{say('Prayer answered! '+p.ans)}catch(e){}try{gcSfx('fanfare')}catch(e){}}
setInterval(()=>{try{if(typeof paused!=='undefined'&&(paused||over))return;const o=pLoad(),n=Date.now(),p=o.l.find(x=>!x.d&&x.auto&&n-x.t>AUTO_MS);if(p)answerPrayer(p.id)}catch(e){}},30000);
{const st=document.createElement('style');st.textContent='.prr{background:#0004;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px}.prr small{opacity:.75;display:block}.prr button{margin-top:6px;border:0;border-radius:8px;padding:8px 12px;background:#287b4b;color:#fff;font-weight:800;min-height:38px}.prr.done{border-left:3px solid #ffd27a}';document.head.appendChild(st)}
const pp=document.createElement('div');pp.id='prayPop';pp.className='pop';pp.innerHTML='<div class="popCard how"><h2>\uD83D\uDE4F Prayer list <button class="x" data-x>Close</button></h2><div id="prBody"></div></div>';document.body.appendChild(pp);
function prRender(){const o=pLoad(),open=o.l.filter(p=>!p.d),done=o.l.filter(p=>p.d),today=dayStr();
 const row=p=>'<div class="prr'+(p.d?' done':'')+'"><b>'+esc(p.who)+'</b>'+(p.place?' <small style="display:inline">at '+esc(p.place)+'</small>':'')+'<br>'+esc(p.req)+(p.d?'<small>Answered: '+esc(p.ans)+'</small>':(p.lp===today?'<small>You prayed today</small>':'<br><button data-pr="'+p.id+'">\uD83D\uDE4F Pray now</button>')+(p.auto?'':'<small>Visit '+esc(p.who)+' again to ask how it went</small>'))+'</div>';
 document.getElementById('prBody').innerHTML='<h3>PRAYING FOR ('+open.length+')</h3>'+(open.length?open.map(row).join(''):'<p style="font-size:13px;opacity:.85">No open requests. Ask people how they are doing: shop cashiers and people you help will tell you.</p>')+'<h3 style="margin-top:12px">ANSWERED ('+done.length+')</h3>'+(done.length?done.map(row).join(''):'<p style="font-size:13px;opacity:.85">Answers show up here.</p>')}
pp.addEventListener('click',e=>{if(e.target===pp||e.target.hasAttribute('data-x')){pp.style.display='none';return}const b=e.target.closest('[data-pr]');if(!b)return;
 const o=pLoad(),p=o.l.find(x=>x.id===+b.dataset.pr);if(!p||p.d||p.lp===dayStr())return;p.lp=dayStr();pSave(o);ae('stat','prayers_prayed',1);try{gcSfx('click')}catch(er){}try{say('You pray for '+p.who+'.')}catch(er){}prRender()});
window.gcPrayers=()=>{prRender();pp.style.display='flex'};window.gcAddPrayer=addPrayer;
{const st=document.createElement('style');st.textContent='#talkPop{z-index:40}.tkWho{font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900;margin-bottom:4px}.tkSay{background:#0005;border-left:3px solid #8fc7a1;border-radius:8px;padding:10px 12px;font-size:14px;line-height:1.45;margin-bottom:10px}.tkYou{background:#1d332b;border-left-color:#ffd27a;font-style:italic}.tkO button{display:block;width:100%;text-align:left;margin:6px 0;border:1px solid #ffffff44;border-radius:9px;padding:11px 12px;background:#263d34;color:#fff;font-weight:800;font-size:13px;min-height:44px;cursor:pointer}.tkO button:hover{background:#287b4b}';document.head.appendChild(st)}
const tp=document.createElement('div');tp.id='talkPop';tp.className='pop';tp.innerHTML='<div class="popCard"><h2><span id="tkTitle">Conversation</span> <button class="x" data-x>Leave</button></h2><div id="tkBody"></div></div>';document.body.appendChild(tp);
let cur=null,last='';
function show(id){const n=cur.nodes[id];if(!n){close();return}
 if(n.e){try{n.e()}catch(e){}}
 const t=typeof n.t==='function'?n.t():n.t;
 document.getElementById('tkBody').innerHTML=(last?'<div class="tkSay tkYou">'+esc(last)+'</div>':'')+'<div class="tkWho">'+esc(cur.who)+'</div><div class="tkSay">'+esc(t)+'</div><div class="tkO">'+n.o.map((o,i)=>'<button data-o="'+i+'">'+esc(o[0])+'</button>').join('')+'</div>';
 cur.at=id}
function close(){tp.style.display='none';cur=null;last=''}
tp.addEventListener('click',e=>{if(e.target===tp||e.target.hasAttribute('data-x')){close();return}
 const b=e.target.closest('[data-o]');if(!b||!cur)return;const o=cur.nodes[cur.at].o[+b.dataset.o];if(!o)return;
 try{if(o[2])o[2]()}catch(er){}try{gcSfx('click')}catch(er){}
 if(o[1]){last=o[0];show(o[1])}else close()});
window.gcTalk=c=>{if(!c||!c.nodes||!c.nodes[c.start])return;cur=c;last='';document.getElementById('tkTitle').textContent='💬 '+(c.title||'Conversation');tp.style.display='flex';show(c.start)};
// shared parts of both conversations: the gospel, an invitation and a prayer
const gospel=(who,hero)=>({
 e:()=>ae('stat','gospel_talks',1),
 t:()=>'You share simply: God made us and loves us. Our sin separates us from Him, but Jesus died and rose again so we can be forgiven and have new life. '+pick([hero+' listens quietly, then says: \u201CI have never heard it said like that. I would like to know more.\u201D',hero+' is quiet for a moment. \u201CI need to think about it. Thank you for telling me.\u201D',hero+' nods slowly. \u201CMy grandmother used to talk about this. I think I miss it.\u201D']),
 o:[['Invite them to church','inv'],['Pray with them','pray'],['Say goodbye',null]]});
const invite={e:()=>ae('stat','talk_invited',1),t:'\u201CI might come. When is it?\u201D You tell them: Sunday at 10 in the morning, and Wednesday evening at 7. They say they will think about it.',o:[['Pray with them','pray'],['Say goodbye',null]]};
// ---- people you helped with food or water (v69)
const NEEDY=[['I lost my job, and I am scared about next month.','finding work','Someone I helped found a job. They are working again.'],['My family and I have nowhere steady to stay.','a safe place to stay','Someone I helped found a place to stay for their family.'],['I have been sick for weeks and cannot afford a doctor.','healing and help with medical bills','Someone I helped is recovering well, and a clinic helped with the bills.']];
window.gcNeedyTalk=thanks=>{const ns=pick(NEEDY);let askedD=0;
 const nodes={
  a:{t:'\u201C'+thanks+' Why are you helping me?\u201D',o:[['Because God loves you.','b'],['Because someone once helped me.','b'],['I just saw that you needed it.',null]]},
  b:{t:'\u201CNobody has done something like that for me in a long time. What do you mean, God loves me?\u201D',o:[['Share the gospel','c'],['Pray with them','pray'],['Ask how they are doing','d']]},
  d:{e:()=>{askedD=1},t:'\u201CIt has been hard. '+ns[0]+'\u201D',o:[['Pray for them','pray'],['Share hope in Jesus','c'],['Say goodbye',null]]},
  c:gospel('them','They'),inv:invite,
  pray:{e:()=>{ae('stat','needy_prayed',1);if(askedD)addPrayer('Someone I helped','',ns[1],ns[2],1)},t:()=>'You pray together. They say: \u201C'+pick(['Amen. I will not forget this.','Nobody has prayed for me in a long time. Thank you.','Amen. Maybe I should visit a church again.','That means a lot. God bless you.'])+'\u201D',o:[['Say goodbye',null]]}};
 window.gcTalk({title:'Someone you helped',who:'THEM',start:'a',nodes})};
// ---- shop cashiers (v71): chat from the shop panel; one counted chat per cashier every 3 minutes
const NAMES=['Maria','Sam','Priya','Daniel','Grace','Luis','Amy','Tom','Aisha','Joon','Elena','Ben'];
const nameFor=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return NAMES[Math.abs(h)%NAMES.length]};
const lastChat={};
const STORIES=[['Long shift. My mom is in the hospital and I am worried about her.','my mother in the hospital','My mom is home from the hospital and getting stronger. The doctors were surprised!'],['Honestly, a bit rough. Money is tight this month.','money to pay the bills','A bill I was dreading got paid by a relative I had not heard from in years.'],['Pretty good! My daughter started school today and I am a proud mom.','my daughter\u2019s first year of school','My daughter loves school and already has a best friend.'],['Tired. I work two jobs and I have not slept much.','rest and a better schedule','I finally got a better schedule. I am sleeping again!']];
window.gcCashierChat=store=>{const nm=nameFor(store),WHO=nm.toUpperCase()+' \u00B7 CASHIER';
 const st=pick(STORIES),story=st[0],pr=pLoad(),visits=pr.v[store]||0,now=Date.now();
 const fu=pr.l.find(p=>!p.d&&!p.auto&&p.who===nm&&p.place===store&&now-p.t>FOLLOW_MS);
 const hi=fu?'\u201COh, it is you! I have to tell you what happened after you prayed. '+fu.ans+'\u201D':visits>=5?'\u201CMy favorite customer is back! Did you find everything you needed?\u201D':visits>=1?'\u201CWelcome back! Good to see you again. Did you find everything?\u201D':'\u201CHi, welcome in! Did you find everything you needed?\u201D';
 const nodes={
  a:{e:fu?()=>answerPrayer(fu.id):null,t:hi,o:fu?[['Praise God! I am so glad.','thx'],['Share what God has done','c']]:[['Yes, thank you. How is your day going?','b'],['Yes, thanks!',null]]},
  thx:{t:'\u201CThank you for caring about me. Please come back and visit.\u201D',o:[['Say goodbye',null]]},
  b:{e:()=>{const t=Date.now();if(t-(lastChat[store]||0)>180000){lastChat[store]=t;ae('stat','cashier_chats',1);const o=pLoad();o.v[store]=(o.v[store]||0)+1;pSave(o);ae('max','cashier_visits',o.v[store])}},t:'\u201C'+story+' Thanks for asking. Most people just pay and go.\u201D',o:[['Can I pray for you?','pray'],['Share hope in Jesus','c'],['Encourage them','enc']]},
  enc:{t:'\u201CThat really helped. You made my day better.\u201D',o:[['Say goodbye',null]]},
  c:gospel(nm,nm),inv:invite,
  pray:{e:()=>{ae('stat','cashier_prayed',1);if(!fu)addPrayer(nm,store,st[1],st[2],0)},t:'\u201CThank you. That means a lot. Really.\u201D '+nm+' blinks and smiles.',o:[['Say goodbye',null]]}};
 window.gcTalk({title:store,who:WHO,start:'a',nodes})};
})();
