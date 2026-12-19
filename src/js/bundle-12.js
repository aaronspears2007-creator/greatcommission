// ===== bundle-12.js: 11 game files joined in load order (66-supply-runs.js ... 76-salvation.js). Each original file starts at its "#### file" line. =====

// #### 66-supply-runs.js
// ================= v132 SUPPLY RUNS: carry Bibles, food or medicine to villages that need them =================
// Phone > Church & Ministry > Supply runs (data-a="supply", window.gcSupply). Three requests a day, the same for every player that day (so friends can
// do them together): a neighbor run (about 1.5 to 3 km, any way you like), a remote village (4 to 8 km, you must be in a car or on a bike when you accept)
// and a far mission field (18 to 32 km, you must be in a plane). Each can be done once a day. The village is placed that distance away in the day's direction
// from where you accept. A time limit runs (it pauses while the game is paused or you are indoors); medicine is rushed (shorter limit, better pay). Deliver by
// reaching the crates (within 28 m; by plane within 120 m and below 150 m, which is an air drop). Pay is cash: base + per km, x1.25 in rain, storm or snow, x gcRewardMul().
// If time runs out the cargo is lost and nothing is paid. An amber arrow (not hidden, unlike smuggling) shows the village, distance and time left.
// Saved per account or guest: gc_supply_<id> = {run:{...}|null, done:{dayKey:[slots]}} (prefix in CPRE). Tuning: TIERS, CARGO, SPEED.
// A daily text (gcPhoneMsg, key supply-<day>) tells the player which village is asking.
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const sy=t=>{try{say(t)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const KEY='gc_supply_';
// tiers: distance range (m), seconds allowed = LIM0 + distance / SPEED, pay = BASE + km * PERKM, what you must be in to accept
const TIERS=[{id:'local',nm:'Neighbor run',d:[1500,3000],lim0:90,spd:3.2,base:40,km:15,need:'',ic:'🚶'},
 {id:'remote',nm:'Remote village',d:[4000,8000],lim0:120,spd:9,base:100,km:20,need:'veh',ic:'🚗'},
 {id:'far',nm:'Far mission field',d:[18000,32000],lim0:180,spd:32,base:220,km:10,need:'plane',ic:'✈️'}];
const CARGO={bibles:{n:'Bibles',e:'📖',ask:'Our people are asking for Bibles in their own language.',done:'The Bibles were passed from hand to hand before you left.',pm:1,tm:1},
 food:{n:'Food boxes',e:'🥫',ask:'The harvest failed and families are running low on food.',done:'Families came out to help unload the boxes.',pm:1,tm:1},
 med:{n:'Medicine',e:'💊',ask:'Several children are sick and the clinic has run out of medicine. Please hurry.',done:'The nurse took the medicine straight to the clinic.',pm:1.2,tm:.8}};
const CK=['bibles','food','med'];
const VA=['Ka','Mo','Ta','Ri','Be','Su','Na','Lu','Ma','Ko','Zi','Ha','Pe','Do','Sa'],VB=['lan','wen','bru','ndo','kiri','mba','sel','tuk','vana','rho','dai','lem'],VC=['','','a','o','ia','ou'];
const PN=['Pastor Daniel','Pastor Gabriel','Mama Ruth','Elder Samuel','Pastor Josiah','Brother Peter','Sister Lydia','Pastor Mark'];
const hh=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h};
const dayKey=()=>{try{return gcDayKey()}catch(e){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}};
let D=null,lf='';
function ld(){const u=uid();if(D&&lf===u)return D;lf=u;try{D=JSON.parse(localStorage.getItem(KEY+u))||{}}catch(e){D={}}
 if(!D.done||typeof D.done!=='object')D.done={};if(D.run&&!(D.run.la&&D.run.lo&&D.run.left>0))D.run=null;return D}
function sv(){try{localStorage.setItem(KEY+uid(),JSON.stringify(D));if(window.cpDirty)window.cpDirty()}catch(e){}}
// today's three requests (same for everyone)
function board(){const k=dayKey();return TIERS.map((t,i)=>{const h=hh(k+'|'+i),c=CK[h%3],v=VA[hh(k+'v'+i)%VA.length]+VB[hh(k+'w'+i)%VB.length]+VC[hh(k+'x'+i)%VC.length];
 const dist=Math.round(t.d[0]+(hh(k+'d'+i)%1000)/1000*(t.d[1]-t.d[0]));const ang=(hh(k+'a'+i)%3600)/10;
 const lim=Math.round((t.lim0+dist/t.spd)*CARGO[c].tm),km=dist/1000,pay=Math.round((t.base+km*t.km)*CARGO[c].pm);
 return{i,t,c,v:v.charAt(0).toUpperCase()+v.slice(1),who:PN[hh(k+'p'+i)%PN.length],dist,ang,lim,pay}})}
const compass=a=>['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(a/45)%8];
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtD=m=>gcDist(m);
const pos=()=>(typeof drv!=='undefined'&&drv&&drv.g)?drv.g.position:P.position;
const inPlane=()=>typeof drv!=='undefined'&&drv&&drv.t==='plane';
const inVeh=()=>typeof drv!=='undefined'&&drv&&(drv.t==='car'||drv.t==='moto');
const wet=()=>{try{return wxCur.rain>.25||wxCur.storm>.2||wxCur.snow>.25}catch(e){return false}};
const done=(k,i)=>(ld().done[k]||[]).includes(i);

// ---- accepting a run
function accept(i){
 const d=ld(),b=board()[i],k=dayKey();
 if(d.run){sy('Finish or abandon your current run first.');return}
 if(done(k,i)){sy('You already did this one today.');return}
 if(b.t.need==='veh'&&!inVeh()){sy('This village is too far to walk. Get in a car or on a bike first.');return}
 if(b.t.need==='plane'&&!inPlane()){sy('This one needs a plane. Take off from an airport, then accept.');return}
 if(window.HIN){sy('Go outside first.');return}
 const p=pos();let x=p.x,z=p.z,a=b.ang,ok=false;
 for(let n=0;n<8&&!ok;n++){const r=a*Math.PI/180;x=p.x+Math.sin(r)*b.dist;z=p.z-Math.cos(r)*b.dist;let w=false;try{w=b.t.need!=='plane'&&typeof inWater==='function'&&inWater(x,z)}catch(e){}if(!w)ok=true;else a=(a+45)%360}
 const ll=toLL(x,z);
 d.run={slot:i,day:k,c:b.c,v:b.v,who:b.who,t:b.t.id,la:ll[0],lo:ll[1],left:b.lim,pay:b.pay,dist:b.dist,start:[p.x,p.z],nm:b.t.nm};sv();
 jr('Loaded '+CARGO[b.c].n.toLowerCase()+' for '+b.v+' ('+b.who+' asked for help)');
 try{banner('SUPPLY RUN',esc(CARGO[b.c].e+' '+CARGO[b.c].n+' for '+b.v+' — '+fmtD(b.dist)+' '+compass(a)+'. You have '+fmtT(b.lim)+'.'),5200)}catch(e){}
 try{gcSfx('ding')}catch(e){}
 closePop();tickArrow()}
function abandon(){const d=ld();if(!d.run)return;if(!true)return;d.run=null;sv();clearMarker();tickArrow();ae('stat','supply_abandoned',1);sy('Supply run abandoned.');render()}
function finish(ok){
 const d=ld(),r=d.run;if(!r)return;const c=CARGO[r.c];d.run=null;
 (d.done[r.day]=d.done[r.day]||[]).push(r.slot);Object.keys(d.done).forEach(k=>{if(k!==dayKey())delete d.done[k]});
 if(!ok){sv();clearMarker();tickArrow();ae('stat','supply_fail',1);jr('I ran out of time taking '+c.n.toLowerCase()+' to '+r.v);
  try{banner('OUT OF TIME',esc('The '+c.n.toLowerCase()+' for '+r.v+' did not arrive in time. You can try a different request.'),6000)}catch(e){}
  try{window.gcPhoneMsg&&gcPhoneMsg(r.who,'We waited but the supplies did not come. Please try again when you can.')}catch(e){}return}
 let pay=r.pay,bonus='';if(wet()){pay=Math.round(pay*1.25);bonus=' (+25% for the weather)';ae('stat','supply_rain',1)}
 let rm=1;try{const m=window.gcRewardMul&&gcRewardMul();if(typeof m==='number'&&m>0)rm=m}catch(e){}pay=Math.round(pay*rm);
 try{missionReward=Math.max(0,missionReward+pay);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();try{gcSfx('cash')}catch(e){}}catch(e){}
 sv();clearMarker();tickArrow();
 ae('stat','supply_runs',1);ae('stat','supply_km',Math.round(r.dist/1000));if(r.t==='far')ae('stat','supply_far',1);if(r.c==='med')ae('stat','supply_med',1);
 jr('Delivered '+c.n.toLowerCase()+' to '+r.v+'. '+c.done);
 try{banner('DELIVERED',esc(c.e+' '+c.n+' reached '+r.v+'. '+c.done+' Paid $'+pay+bonus+'.'),6500)}catch(e){}
 try{window.gcPhoneMsg&&gcPhoneMsg(r.who,'Thank you! '+c.done+' God bless you for coming all this way.')}catch(e){}}

// ---- the crates at the village
let mk=null;
function mkMarker(){const g=new THREE.Group();
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,70,10,1,true),new THREE.MeshBasicMaterial({color:0xffb84a,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=35;g.add(beam);
 const bx=new THREE.MeshLambertMaterial({color:0x9a6a3a});[[0,.5,0],[1.2,.5,.3],[-.2,1.4,.1],[.7,.4,-1.1]].forEach(q=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),bx);m.position.set(q[0],q[1],q[2]);m.rotation.y=q[0];g.add(m)});
 g.userData.beam=beam;sc.add(g);return g}
function clearMarker(){if(!mk)return;sc.remove(mk);mk.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});mk=null}
const d3=new THREE.Vector3();
const ah=document.createElement('div');ah.id='supArrow';ah.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 156px);z-index:6;background:#241a08ea;border:2px solid #ffb84a;border-radius:12px;padding:5px 10px;color:#fff;font:700 12px system-ui;align-items:center;gap:8px;max-width:min(340px,92vw)';
ah.innerHTML='<svg id="supAr" width="30" height="30" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#ffb84a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><div style="min-width:0"><div id="supNm"></div><div id="supDs" style="font-weight:600;opacity:.92"></div></div><button id="supX" style="padding:4px 8px;font-weight:800" aria-label="Abandon run">✕</button>';
document.body.appendChild(ah);$('supX').onclick=abandon;
function tickArrow(){try{const r=ld().run;if(!r||window.HIN||(typeof paused!=='undefined'&&paused)){ah.style.display=(r&&!window.HIN)?'flex':'none';if(!r||window.HIN)return}
 const p=pos(),tx=lx(r.lo),tz=lz(r.la),dx=tx-p.x,dz=tz-p.z,dist=Math.hypot(dx,dz);
 ah.style.display='flex';cam.getWorldDirection(d3);const h=Math.atan2(d3.x,d3.z),f=dx*Math.sin(h)+dz*Math.cos(h),rr=-dx*Math.cos(h)+dz*Math.sin(h);
 $('supAr').style.transform='rotate('+Math.atan2(rr,f)+'rad)';const c=CARGO[r.c];
 $('supNm').textContent=c.e+' '+r.v+' · $'+r.pay;$('supDs').textContent=fmtD(dist)+' · '+fmtT(r.left)+' left'+(r.t==='far'?' · air drop below 150 m':'');
 ah.style.borderColor=r.left<60?'#ff5a4a':'#ffb84a'}catch(e){}}
// ---- main loop: time, marker, delivery
let last=Date.now(),sA=0;
setInterval(()=>{try{
 const now=Date.now(),dt=Math.min(1,(now-last)/1000);last=now;const d=ld(),r=d.run;if(!r){if(mk)clearMarker();ah.style.display='none';return}
 if(window.HIN||(typeof paused!=='undefined'&&paused)){tickArrow();return}
 r.left-=dt;sA+=dt;if(sA>=5){sA=0;sv()}
 if(r.left<=0){finish(false);return}
 const p=pos(),tx=lx(r.lo),tz=lz(r.la),dist=Math.hypot(tx-p.x,tz-p.z);
 // crates only exist near the player (terrain and the camera range)
 if(dist<900){
  if(!mk)mk=mkMarker();
  let x=tx,z=tz;
  if(dist<450&&r.t!=='far'&&!r.snap){try{if(typeof inWater==='function'&&inWater(x,z)){for(let n=0;n<16&&inWater(x,z);n++){const l=Math.hypot(p.x-x,p.z-z)||1;x+=(p.x-x)/l*25;z+=(p.z-z)/l*25}const ll=toLL(x,z);r.la=ll[0];r.lo=ll[1]}}catch(e){}r.snap=1}
  mk.position.set(lx(r.lo),gH(lx(r.lo),lz(r.la)),lz(r.la));mk.userData.beam.material.opacity=.28+Math.sin(now/300)*.08
 }else if(mk)clearMarker();
 const pl=inPlane(),R=pl?120:28;
 if(dist<R&&(!pl||agl(drv)<150))finish(true)
}catch(e){}},250);
setInterval(tickArrow,200);

// ---- the board
const pop=document.createElement('div');pop.id='spPop';pop.className='pop';
pop.innerHTML='<div class="popCard"><h2>📦 Supply runs <button class="x" data-x>Close</button></h2><div id="spBody"></div></div>';document.body.appendChild(pop);
{const st=document.createElement('style');st.textContent='.spc{border:1px solid #ffffff2a;border-radius:12px;padding:10px 12px;margin:0 0 9px;background:#0f1d19;font-size:13px;line-height:1.45}.spc b{font-size:15px}.spc small{display:block;opacity:.75;margin-top:3px}.spc button{margin-top:8px;border:0;border-radius:9px;padding:10px 14px;background:#2f8f5b;color:#fff;font-weight:800;font-size:13px;cursor:pointer;width:100%}.spc button:disabled{background:#3a4a44;color:#aab;cursor:default}.spc.dn{opacity:.6}.spc .need{display:inline-block;background:#33405a;border-radius:8px;padding:1px 7px;font-size:11px;margin-top:4px}';document.head.appendChild(st)}
function render(){const d=ld(),k=dayKey(),B=board(),r=d.run;let h='<p style="font-size:13px;line-height:1.4;margin:0 0 10px">Villages far from any store are asking for help. Carry the cargo there before time runs out. Three new requests every day, the same for everyone, so you can do them with friends.</p>';
 if(r){const c=CARGO[r.c];h+='<div class="spc" style="border-color:#ffb84a"><b>'+c.e+' On the road: '+esc(r.v)+'</b><small>'+esc(c.n)+' · '+fmtT(r.left)+' left · pays $'+r.pay+'. Follow the amber arrow at the top of the screen.</small><button data-ab="1" style="background:#8a3a2a">Abandon this run</button></div>'}
 h+=B.map(b=>{const dn=done(k,b.i),c=CARGO[b.c],need=b.t.need==='plane'?'Needs a plane':b.t.need==='veh'?'Needs a car or bike':'';
  return '<div class="spc'+(dn?' dn':'')+'"><b>'+c.e+' '+esc(c.n)+' for '+esc(b.v)+'</b><small>'+esc(b.t.ic+' '+b.t.nm)+' · about '+fmtD(b.dist)+' '+compass(b.ang)+' · '+fmtT(b.lim)+' allowed · pays $'+b.pay+'</small>'
   +'<div style="margin-top:6px">“'+esc(c.ask)+'” <i style="opacity:.7">— '+esc(b.who)+'</i></div>'+(need?'<span class="need">'+need+'</span>':'')
   +'<button data-go="'+b.i+'"'+(dn||r?' disabled':'')+'>'+(dn?'Done today ✓':r?'Finish your current run first':'Load up and go')+'</button></div>'}).join('');
 $('spBody').innerHTML=h}
function closePop(){pop.style.display='none'}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.hasAttribute('data-x')){closePop();return}
 const g=e.target.closest('[data-go]');if(g){accept(+g.dataset.go);return}if(e.target.closest('[data-ab]'))abandon()});
window.gcSupply=()=>{render();pop.style.display='flex'};
// daily text from the village that is asking (once per day)
function text(){try{if(typeof paused!=='undefined'&&paused)return;if(!window.gcPhoneMsg)return;const b=board()[1],c=CARGO[b.c];
 gcPhoneMsg(b.who,c.ask+' Could someone bring '+c.n.toLowerCase()+' to '+b.v+'?','supply-'+dayKey(),'supply')}catch(e){}}
setInterval(text,12000);setTimeout(text,6000);
})();
;

// #### 67-deep-fishing.js
// ================= v142 DEEP FISHING: read the water, gear and bait, cast / wait / fight, fishing log =================
// Part 1 (25%; part 2 is the 50% step, part 3 the 75% step, part 4 the finish): the engine (water type, conditions score with reasons, species table, spot memory) and the "Read the water" report.
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k+uid()))||d}catch(e){return d}},wj=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v));window.cpDirty&&cpDirty()}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const DAY=864e5,HR=36e5,OLD=window.gcFishing;
const foot=()=>{if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return false}return true};
// species: name, min lb, max lb, water kinds (p pond, r river, o open water), best bait (w worms, m minnows, d dough, l lure), feeds (x dawn/dusk, d day, n night, a any), fight (run, jump, dive, heavy), weight, zone (0 shallows, 1 drop-off, 2 deep), size limit lb
const SP=[['Bluegill',.3,1,'pr','w','a','run',10,0,.5],['Sunfish',.3,.9,'pr','w','d','run',8,0,.5],['Perch',.4,1.5,'pro','wm','x','run',8,0,.5],['Crappie',.8,2.5,'pr','m','x','run',6,0,.5],['Bullhead',.5,2.5,'pr','wd','n','heavy',5,0,.5],['Carp',3,12,'pr','d','d','heavy',5,0,.5],['Largemouth Bass',2,8,'po','lm','x','jump',6,1,1],['Smallmouth Bass',1.5,6,'ro','lm','x','jump',5,1,1],['Channel Catfish',3,15,'ro','wd','n','heavy',4,1,.5],['Rainbow Trout',1,6,'r','wl','x','jump',5,1,.75],['Walleye',2,9,'ro','m','n','dive',4,1,1.5],['Northern Pike',4,20,'o','lm','d','run',3,2,3],['Salmon',6,25,'ro','l','x','jump',1.5,2,5],['Muskie',8,30,'o','l','d','dive',1,2,8]];
const KIND={p:'pond or small lake',r:'river or creek',o:'big lake or open water'};
const ROD=[null,['Cane pole',8,15],['Spinning rod',20,45],['Heavy rod',45,120]];
const od=()=>{const d=rj('gc_outdoor_',{});d.fish=d.fish||{};d.safari=d.safari||{};d.bait=d.bait|0;d.rodL=d.rodL||(d.rod?1:0);d.b=d.b||{w:0,m:0,d:0};if(d.bait){d.b.w+=d.bait;d.bait=0}d.log=d.log||{};d.sp=d.sp||{};return d},sd=d=>wj('gc_outdoor_',d);
const wetN=(x,z,r)=>{let n=0;for(let i=0;i<12;i++){const a=i*Math.PI/6;if(inWater(x+Math.cos(a)*r,z+Math.sin(a)*r))n++}return n};
// read the nearest water: null if none close; otherwise its kind from how much water lies around (a rough guess from the map)
function water(){const p=P.position;if(inWater(p.x,p.z))return null;let near=0;for(const r of[3,6,9])for(let a=0;a<8;a++)if(inWater(p.x+Math.cos(a*.785)*r,p.z+Math.sin(a*.785)*r))near=1;if(!near)return null;
 const b=wetN(p.x,p.z,35),c=wetN(p.x,p.z,70);return{k:b>=7?'o':(b>=2&&c>=2)?'r':'p',key:Math.round(p.x/25)+','+Math.round(p.z/25)}}
const hr=()=>typeof tod!=='undefined'?tod:12,wxk=()=>typeof wxKey!=='undefined'?wxKey:'clear';
const isDawn=()=>{const h=hr();return(h>=5&&h<8)||(h>=17&&h<20)},isNight=()=>{const h=hr();return h>=21||h<4.5};
const season=()=>{const m=new Date().getMonth();let lat=0;try{lat=toLL(P.position.x,P.position.z)[0]}catch(e){}const n=lat>=0?m:(m+6)%12;return n<=1||n===11?'winter':n<=4?'spring':n<=7?'summer':'fall'};
// conditions: a 5 to 95 score and a list of [reason, points] so the player can see why
function cond(){const w=water();if(!w)return null;const d=od(),f=[];let s=50;const add=(t,v)=>{s+=v;f.push([t,v])},h=hr(),wx=wxk();
 if(isDawn())add('Dawn or dusk: fish feed',20);else if(isNight())add('Night: quiet water, few bites',-8);else if(h>=11&&h<15)add('Midday glare: fish go deep',-12);else add('Daytime: steady but slow',0);
 if(wx==='cloudy')add('Cloud cover helps',10);else if(wx==='rain')add('Light rain hides you',12);else if(wx==='storm')add('Thunderstorm: unsafe, fish hide',-40);else if(wx==='fog')add('Fog: calm and quiet',4);else if(wx==='snow')add('Snow and cold: fish are slow',-18);else add('Clear sky',0);
 const se=season();if(se==='winter')add('Winter: cold water',-14);else if(se==='spring'||se==='fall')add('Spring and fall feeding',8);
 const sp=d.sp[w.key];if(sp&&Date.now()-sp.t<HR){const pen=Math.min(30,sp.c*8);add('You fished here recently (fish are wary)',-pen)}
 const tips=[];if(wx==='storm')tips.push('Wait out the storm. Lightning and fishing do not mix.');if(!isDawn()&&wx!=='storm')tips.push('Dawn and dusk bite best.');if(sp&&Date.now()-sp.t<HR)tips.push('Move 50 m along the shore, or come back in an hour.');if(se==='winter')tips.push('Go slow and use small bait in cold water.');
 return{s:cl(Math.round(s),5,95),f,tips,w,se}}
const rate=s=>s<35?['Poor','#c0392b']:s<55?['Fair','#d4a017']:s<75?['Good','#4caf50']:['Great','#1fb5a0'];
// what is likely biting right now: each species weighted by water kind, time of day and weather
function likely(w,bait){const t=isDawn()?'x':isNight()?'n':'d',wx=wxk();return SP.filter(s=>s[3].includes(w.k)).map(s=>{let q=s[7];q*=s[5]==='a'||s[5]===t?(s[5]==='a'?1:2.2):.45;if(wx==='rain'||wx==='cloudy')q*=1.15;if(bait)q*=s[4].includes(bait)?2.5:.5;return[s,q]})}
let cur=null;
function panel(title,bg){if(cur)return null;const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:12;background:'+bg+';color:#fff;font:600 14px sans-serif;overflow:auto;-webkit-overflow-scrolling:touch';const top=document.createElement('div');top.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(0,0,0,.4);position:sticky;top:0;z-index:2';top.innerHTML='<b style="font-size:17px">'+title+'</b>';const x=document.createElement('button');x.textContent='✕ Leave';x.style.cssText='padding:8px 14px;border-radius:8px;border:2px solid #fff;background:#a33;color:#fff;font:800 14px sans-serif';top.appendChild(x);const body=document.createElement('div');body.style.cssText='padding:14px;max-width:560px;margin:0 auto;box-sizing:border-box';el.append(top,body);document.body.appendChild(el);const o={el,body,closed:0,onclose:null,tm:[],close(){if(o.closed)return;o.closed=1;cur=null;o.tm.forEach(t=>{clearTimeout(t);clearInterval(t)});try{o.onclose&&o.onclose()}catch(e){}el.remove()}};x.onclick=()=>o.close();cur=o;return o}
const BS='margin:4px 4px 4px 0;padding:10px 14px;font:800 14px sans-serif;border-radius:8px;border:2px solid #fff;background:#1d4a5a;color:#fff',B=(t,a,x)=>'<button data-f="'+a+'" style="'+BS+';'+(x||'')+'">'+t+'</button>';
const card=h=>'<div style="background:rgba(0,0,0,.3);border-radius:10px;padding:10px 12px;margin:8px 0">'+h+'</div>';
window.__fd={SP,ROD,od,sd,water,cond,rate,likely,season,isDawn,isNight,panel,B,BS,card,sy,ae,sfx,en,jr,R,pk,cl,foot,DAY,HR,KIND,get cur(){return cur},set cur(v){cur=v},OLD};
// ---------- the Read the water report (part 1); later parts add gear and the new cast and fight scenes ----------
window.gcFishing=()=>{try{if(cur)return;if(!foot())return;const o=panel('🎣 Fishing','#12303a');if(!o)return;
 function show(){const c=cond();let h='';
  if(!c)h=card('<div style="font-size:16px">🌊 No water close enough.</div><div style="opacity:.85;margin-top:6px">Walk to a shore, dock, pier or bank (within about 9 m of water), then open Fishing again. Ponds, rivers and lakes all work, and each holds different fish.</div>');
  else{const [rn,rc]=rate(c.s);
   h=card('<div style="font-size:13px;opacity:.85">You are at a</div><div style="font-size:19px;font-weight:800">'+KIND[c.w.k]+'</div>')
   +card('<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:13px;opacity:.85">Fishing here right now</span><span style="background:'+rc+';padding:4px 12px;border-radius:14px;font-weight:800">'+rn+' · '+c.s+'</span></div><div style="height:10px;background:#0a1a20;border-radius:6px;margin:8px 0;overflow:hidden"><div style="height:100%;width:'+c.s+'%;background:'+rc+'"></div></div>'
    +c.f.map(x=>'<div style="display:flex;justify-content:space-between;padding:2px 0"><span>'+x[0]+'</span><b style="color:'+(x[1]>0?'#7be07b':x[1]<0?'#ff9a8a':'#ccc')+'">'+(x[1]>0?'▲ +':x[1]<0?'▼ ':'• ')+x[1]+'</b></div>').join(''))
   +(c.tips.length?card('<b>Ways to improve your odds</b>'+c.tips.map(t=>'<div style="padding:2px 0">💡 '+t+'</div>').join('')):'')
   +card('<b>Likely biting</b><div style="opacity:.9;margin-top:4px">'+likely(c.w,null).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0][0]).join(' · ')+'</div>');}
  h+=B(c?'🎣 Cast a line':'OK','go','background:#2a8a4a');o.body.innerHTML=h}
 o.show=show;o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;if(!cond()){o.close();return}if(window.__fd.gear)window.__fd.gear(o);else{o.close();if(OLD)OLD()}};
 show()}catch(e){}};
})();

// Part 2 (50%): gear and bait choices with a real preview, a license and the rules (size limits, daily limit), and the catch result (keep, release, give) with the fishing log being written.
// The cast and wait here are a simple first version; part 3 replaces F.cast with the skill scene.
(function(){const F=window.__fd,{od,sd,cond,rate,likely,B,card,sy,ae,sfx,en,jr,R,pk,cl,ROD,SP,HR,DAY}=F;
const dk=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const BAITS={w:['Worms','🪱',10,5],m:['Minnows','🐠',6,8],d:['Dough balls','🍞',10,4],l:['Lure','🎣',1,15]};
const bag=d=>{if(!d.bagd||d.bagd.k!==dk())d.bagd={k:dk(),n:0};return d.bagd};
const left=t=>{const n=Math.ceil((t-Date.now())/DAY);return n>0?n+' day'+(n>1?'s':'')+' left':'expired'};
const has=(d,b)=>b==='l'?!!d.lure:(d.b[b]|0)>0,pay=n=>{if(missionReward<n){sy('You need $'+n+' for that.');return false}missionReward-=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}sfx('cash');return true};
Object.assign(F,{BAITS,bag,has,pay,left});
// pick a fish from what suits this water, time, weather and bait (zone narrows it to shallows, drop-off or deep)
F.pickFish=(w,bait,zone)=>{let L=likely(w,bait).filter(x=>zone==null||x[0][8]===zone);if(!L.length)L=likely(w,bait);let t=0;L.forEach(x=>t+=x[1]);let r=Math.random()*t,s=L[0][0];for(const x of L){r-=x[1];if(r<=0){s=x[0];break}}
 const big=Math.random()<.07,lb=s[1]+(s[2]-s[1])*(big?R(.85,1):Math.pow(Math.random(),1.7));return{n:s[0],w:Math.round(lb*10)/10,s,big}};
function gear(o){const c=cond();if(!c){o.close();return}const d=od();if(!d.sel||!has(d,d.sel))d.sel=Object.keys(BAITS).find(b=>has(d,b))||'w';sd(d);
 const rod=ROD[d.rodL],bg=bag(d),w=c.w,ill=!(d.lic>Date.now()),tot=b=>likely(w,b).reduce((a,x)=>a+x[1],0);
 let h='<div style="font-size:13px;opacity:.85">'+(F.KIND[w.k])+' · '+rate(c.s)[0]+' ('+c.s+')</div>';
 h+=card('<b>🎣 Rod:</b> '+(rod?rod[0]+' (lands fish up to about '+rod[1]+' lb)':'none yet. You need one to fish.')+'<div style="margin-top:4px">'+[1,2,3].filter(n=>d.rodL<n).map(n=>B(ROD[n][0]+' $'+ROD[n][2],'rod'+n)).join('')+'</div>');
 h+=card('<b>Bait</b> (tap to choose; the odds show what it is likely to bring in right now)'+Object.keys(BAITS).map(b=>{const t=tot(b),top=likely(w,b).sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x[0][0]+' '+Math.round(100*x[1]/t)+'%').join(' · '),sel=d.sel===b,B0=BAITS[b];
   return '<div data-f="sel:'+b+'" style="margin:6px 0;padding:8px;border-radius:8px;border:2px solid '+(sel?'#7be07b':'transparent')+';background:rgba(255,255,255,'+(sel?.12:.05)+')"><div style="display:flex;justify-content:space-between"><b>'+B0[1]+' '+B0[0]+(sel?' ✓':'')+'</b><span>'+(b==='l'?(d.lure?'owned (reusable)':''):'have '+(d.b[b]|0))+'</span></div><div style="font-size:12px;opacity:.9">'+top+'</div>'+((b==='l'?!d.lure:(d.b[b]|0)<40)?B('Buy '+(b==='l'?'':B0[2]+' ')+'$'+B0[3],'buy:'+b,'padding:5px 10px;font-size:12px'):'')+'</div>'}).join(''));
 const lim=SP.filter(s=>s[3].includes(w.k)&&s[9]>.5).map(s=>s[0]+' '+s[9]+' lb').join(' · ');
 h+=card('<b>🪪 License:</b> '+(ill?'none':left(d.lic))+' '+B('7-day license $10','lic','padding:5px 10px;font-size:12px')+'<div style="font-size:12px;opacity:.85;margin-top:4px">Fishing without one can get you a ticket.</div><div style="margin-top:6px"><b>📏 Rules here:</b> keep up to 5 a day (kept today: '+bg.n+'/5). Fish under the size limit go back: '+(lim?lim+'; ':'')+'everything else 0.5 lb.</div>');
 h+=B('🎣 Cast here','cast','background:#2a8a4a;font-size:16px;padding:12px 22px')+B('← Read the water','back')+(F.log?B('📖 Fishing log','log'):'')+(window.gcPackGet&&gcPackGet('fish')?B('Donate a fish to the food bank','don'):'');
 o.body.innerHTML=h;
 o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f,d=od();e.stopPropagation();
  if(a==='back')return o.show();if(a==='log')return F.log(o);
  if(a[0]==='r'&&a.startsWith('rod')){const n=+a[3];if(pay(ROD[n][2])){d.rodL=n;d.rod=1;sd(d)}}
  else if(a.startsWith('sel:')){d.sel=a.slice(4);sd(d)}
  else if(a.startsWith('buy:')){const k=a.slice(4);if(k==='l'){if(pay(15)){d.lure=1;d.sel='l';sd(d)}}else if((d.b[k]|0)<40&&pay(BAITS[k][3])){d.b[k]=(d.b[k]|0)+BAITS[k][2];d.sel=k;sd(d)}else if((d.b[k]|0)>=40)sy('You can carry 40.')}
  else if(a==='lic'){if(pay(10)){d.lic=Math.max(Date.now(),d.lic||0)+7*DAY;sd(d)}}
  else if(a==='don'){if(window.gcPackTake&&gcPackTake('fish')){ae('stat','food_donated',1);sy('🥫 You donate a fresh fish to the local food bank. Thank you!')}}
  else if(a==='cast'){if(!d.rodL){sy('You need a rod first.');return}if(!has(d,d.sel)){sy('You need bait. Buy some or pick another.');return}
   let il=!(d.lic>Date.now());if(il&&!(sy('You need a fishing license first. Buy one before you cast.'),false))return;
   if(cond().tips.length&&cond().w&&F.wxk()==='storm'&&!(sy('A thunderstorm is overhead. Wait for it to pass before you fish.'),false))return;return F.cast(o,{ill:il,bait:d.sel})}
  gear(o)}}
F.gear=gear;
// ---- provisional cast (replaced in part 3): wait for a bite, then hook it in time ----
F.cast=(o,x)=>{const d=od(),c=cond();if(!c)return o.close();if(x.bait!=='l'){d.b[x.bait]--}const k=c.w.key,sp=d.sp[k];d.sp[k]={c:(sp&&Date.now()-sp.t<HR?sp.c:0)+1,t:Date.now()};sd(d);ae('stat','fish_casts',1);sfx('splash');
 o.body.innerHTML='<div style="text-align:center;padding:40px 0"><div style="font-size:64px">🎣</div><div style="font-size:18px">Waiting for the bobber to dip...</div></div>';
 o.tm.push(setTimeout(()=>{if(o.closed)return;sfx('splash');o.body.innerHTML='<div style="text-align:center;padding:40px 0"><div style="font-size:30px">🐟 A bite!</div>'+B('HOOK IT!','hook','background:#c0392b;font-size:28px;padding:22px 40px')+'</div>';let hooked=0;
   o.body.onclick=e=>{if(!e.target.closest('[data-f]'))return;hooked=1;F.result(o,F.pickFish(c.w,x.bait),x)};
   o.tm.push(setTimeout(()=>{if(o.closed||hooked)return;sy('🎣 It got away. Be quicker next time.');gear(o)},1400))},R(2.5,7)*(1.6-c.s/100)*1000))};
// ---- the catch: log it, then keep, release or give it away ----
F.result=(o,f,x)=>{const d=od(),w=f.w,lim=f.s[9],small=w<lim,bg=bag(d),full=bg.n>=5,e=d.fish[f.n]||(d.fish[f.n]={n:0,max:0}),first=!d.log[f.n];
 e.n++;e.max=Math.max(e.max,w);const L=d.log[f.n]||(d.log[f.n]={n:0,max:0,first:Date.now(),k:0});L.n++;L.max=Math.max(L.max,w);L.last=Date.now();const c=cond();if(c){L.kinds=L.kinds||{};L.kinds[c.w.k]=(L.kinds[c.w.k]|0)+1}
 sd(d);ae('stat','fish_caught',1);ae('max','fish_types',Object.keys(d.fish).length);ae('max','fish_best',Math.round(w));if(f.big)ae('stat','fish_trophy',1);en(f.big?10:w>5?7:5);sfx('ach');
 if(x&&x.ill&&window.gcTicketLater){gcTicketLater(60,'for fishing without a license');x.ill=false}
 if(first)jr('🎣 First '+f.n+' caught, '+w.toFixed(1)+' lb.');
 o.body.innerHTML=card('<div style="font-size:19px">🐟 You caught a <b>'+f.n+'</b>, '+w.toFixed(1)+' lb'+(f.big?' ⭐ trophy size!':'')+'.'+(first?'<div style="color:#ffd76a;font-size:14px">New for your fishing log!</div>':'')+(small?'<div style="font-size:14px;margin-top:6px">Under the '+lim+' lb size limit, so it must go back.</div>':full?'<div style="font-size:14px;margin-top:6px">You have kept 5 today, the daily limit. It must go back.</div>':'')+'</div>')
  +(small||full?'':B('Keep it','keep'))+B('Release it','rel')+B('Give to someone hungry','give')+'<div style="margin-top:10px">'+B('🎣 Cast again','again','background:#2a8a4a')+'</div>';
 o.body.onclick=ev=>{const b=ev.target.closest('[data-f]');if(!b)return;const a=b.dataset.f;
  if(a==='keep'){if(window.gcPackAdd)gcPackAdd('fish',1);const dd=od();bag(dd).n++;sd(dd);ae('stat','fish_kept',1);sy('🐟 '+f.n+' added to your pack. Cook it in a house you own.');gear(o)}
  else if(a==='rel'){ae('stat','fish_released',1);sy('🐟 You gently release the '+f.n+'. Gentle hands!');gear(o)}
  else if(a==='give'){const p=window.gcPedNeed&&gcPedNeed(10);if(p&&p.need==='food'&&!small){p.clear();ae('stat','fish_given',1);jr('🐟 Gave a '+f.n+' to someone hungry.');sy('🐟 You hand your '+f.n+' to a hungry person. They thank you with tears in their eyes.');gear(o)}else sy(small?'That fish is too small to keep.':'Nobody hungry is close by. Look for an orange marker within 10 m.')}
  else if(a==='again')gear(o)}};
F.wxk=()=>typeof wxKey!=='undefined'?wxKey:'clear';
})();

// Part 3 (75%): the skill scene. Choose where to cast (shallows, drop-off, deep) and time the cast; wait through nibbles (do not hook early) and surprises (snag, wind, turtle, a neighbor);
// hook the bite in time; fight a fish that behaves like its kind (runner, jumper, diver, heavy) against your rod's strength.
(function(){const F=window.__fd,{od,sd,cond,likely,B,card,sy,ae,sfx,en,jr,R,pk,cl,ROD,SP,HR}=F;
const ZN=['Shallows','Drop-off','Deep water'],ZC=[.17,.5,.85],now=()=>performance.now();
const top=(c,b,z)=>{const L=likely(c.w,b).filter(x=>x[0][8]===z).sort((a,b)=>b[1]-a[1]);return L.length?L.slice(0,3).map(x=>x[0][0]).join(', '):'little lives here'};
function mark(c){const d=od(),k=c.w.key,sp=d.sp[k];d.sp[k]={c:(sp&&Date.now()-sp.t<HR?sp.c:0)+1,t:Date.now()};sd(d)}
F.cast=(o,x)=>{const d=od(),c=cond();if(!c)return o.close();if(x.bait!=='l'){d.b[x.bait]--;sd(d)}mark(c);ae('stat','fish_casts',1);aim(o,x,c)};
// ---- 1. aim and time the cast ----
function aim(o,x,c){const d=od(),half=.1+.02*d.rodL;let tz=1,t=0,iv;
 const zr=()=>[0,1,2].map(z=>'<div data-f="z'+z+'" style="margin:5px 0;padding:8px;border-radius:8px;border:2px solid '+(tz===z?'#7be07b':'transparent')+';background:rgba(255,255,255,'+(tz===z?.13:.05)+')"><b>'+ZN[z]+(tz===z?' ✓':'')+'</b><div style="font-size:12px;opacity:.9">'+top(c,x.bait,z)+(z===2&&d.rodL<2?' · big fish can break a '+ROD[d.rodL][0].toLowerCase():'')+'</div></div>').join('');
 const band=()=>'left:'+((ZC[tz]-half)*100)+'%;width:'+(half*200)+'%';
 o.body.innerHTML=card('<b>Where do you cast?</b> Tap a spot, then stop the marker inside the green band.')+'<div id="zr">'+zr()+'</div><div style="position:relative;height:30px;background:#0a1a20;border:2px solid #fff;border-radius:6px;margin:12px 0;overflow:hidden"><div id="bn" style="position:absolute;top:0;bottom:0;background:rgba(80,255,80,.35);border-left:2px solid #6f6;border-right:2px solid #6f6;'+band()+'"></div><div id="mk" style="position:absolute;top:0;bottom:0;width:6px;background:#fff;left:0"></div><div style="position:absolute;inset:0;display:flex;justify-content:space-around;align-items:center;font-size:11px;opacity:.6;pointer-events:none"><span>Shallows</span><span>Drop-off</span><span>Deep</span></div></div>'+B('🎣 CAST!','go','background:#2a8a4a;font-size:22px;padding:14px 40px')+B('Cancel (keeps your bait)','no');
 const mk=o.body.querySelector('#mk');const pos=()=>.5+.5*Math.sin(t);iv=setInterval(()=>{if(o.closed)return clearInterval(iv);t+=.14;mk.style.left=(pos()*98)+'%'},30);o.tm.push(iv);
 o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f;
  if(a[0]==='z'){tz=+a[1];o.body.querySelector('#zr').innerHTML=zr();o.body.querySelector('#bn').style.cssText='position:absolute;top:0;bottom:0;background:rgba(80,255,80,.35);border-left:2px solid #6f6;border-right:2px solid #6f6;'+band()}
  else if(a==='no'){clearInterval(iv);const dd=od();if(x.bait!=='l'){dd.b[x.bait]++;sd(dd)}F.gear(o)}
  else if(a==='go'){clearInterval(iv);const p=pos(),hit=Math.abs(p-ZC[tz])<=half,z=hit?tz:(p<.34?0:p<.67?1:2);sfx('splash');
   if(!hit)sy('Off target: your line lands in the '+ZN[z].toLowerCase()+'.');else sy('🎯 Good cast!');wait(o,x,c,z,hit)}}}
// ---- 2. wait: nibbles, surprises, then the real bite ----
function wait(o,x,c,z,perf){const tot=R(4,10)*(1.7-c.s/100)*(perf?.85:1)*1000;let S={st:'wait',el:0,tot,dl:0,kind:'',n:0},last=now();
 const nibs=[R(.2,.45),R(.55,.8)].map(f=>f*tot).filter(()=>Math.random()<.7),evs=Math.random()<.6?[R(.3,.7)*tot]:[];
 const scene=(msg,sub,btns)=>{o.body.innerHTML='<div style="text-align:center;padding:18px 0"><div style="font-size:56px">🎣</div><div style="font-size:17px;margin:6px 0">'+msg+'</div><div style="opacity:.8;font-size:13px;margin-bottom:8px">'+sub+'</div>'+btns+'</div>'};
 const base=()=>scene(ZN[z]+': waiting for the bobber to dip...','Be patient. Hooking too early spooks the fish.',B('Set the hook','hook')+B('Reel in','pull'));
 const lose=m=>{clearInterval(iv);sy(m);F.gear(o)};
 const evt=()=>{const k=pk(['snag','gust','turtle','neighbor','neighbor']);S.st='event';S.kind=k;S.n=0;
  if(k==='snag'){S.dl=now()+2600;scene('🪵 Your line is snagged on a log!','Free it before the line breaks.',B('Free it','free'))}
  else if(k==='turtle'){S.dl=now()+3600;S.n=3;scene('🐢 A turtle is stealing your bait!','Shoo it away: tap fast (3 taps).',B('Shoo!','shoo'))}
  else if(k==='gust'){scene('💨 A gust of wind drags your line.','Re-cast to fix it, or let it drift and wait longer.',B('Re-cast','recast')+B('Let it drift','drift'))}
  else{scene('🧓 A neighbor stops by with a thermos: "Any luck?"','You can talk while you wait.',B('Chat and share your hope in Christ','chat')+B('Nod politely','nod'))}};
 const iv=setInterval(()=>{if(o.closed)return clearInterval(iv);const n=now(),dt=n-last;last=n;
  if(S.st==='wait'){S.el+=dt;if(nibs.length&&S.el>=nibs[0]){nibs.shift();S.st='nib';S.dl=n+1100;scene('〰️ Tiny nibble...','Wait for it. Do not hook yet.',B('Set the hook','hook')+B('Reel in','pull'));sfx('splash')}
   else if(evs.length&&S.el>=evs[0]){evs.shift();evt()}
   else if(S.el>=S.tot){S.st='bite';S.dl=n+1250;scene('🐟 A BITE!','Hook it now!',B('HOOK IT!','hook','background:#c0392b;font-size:30px;padding:24px 44px'));sfx('splash');try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}}
  else if(S.st==='nib'&&n>S.dl){S.st='wait';base()}
  else if(S.st==='bite'&&n>S.dl)lose('🎣 It got away. Be quicker next time.');
  else if(S.st==='event'&&S.dl&&n>S.dl){if(S.kind==='snag'){if(x.bait==='l'&&od().lure&&Math.random()<.5){const dd=od();dd.lure=0;sd(dd);lose('💥 The line snapped and you lost your lure.')}else lose('The line broke free but your bait is gone.')}else lose('🐢 The turtle took your bait.')}},100);o.tm.push(iv);
 o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f;
  if(a==='hook'){if(S.st==='bite'){clearInterval(iv);fight(o,x,c,z)}else{S.tot+=2500;S.st='wait';sy('You jerked too early and the fish bolted. Wait a bit longer.');base()}}
  else if(a==='pull'){clearInterval(iv);sy('You reel in the empty line.');F.gear(o)}
  else if(a==='free'){S.st='wait';S.dl=0;sy('You work the line free.');base()}
  else if(a==='shoo'){if(--S.n<=0){S.st='wait';S.dl=0;sy('🐢 The turtle swims away.');base()}}
  else if(a==='recast'){clearInterval(iv);const dd=od();aim(o,x,c)}
  else if(a==='drift'){S.tot+=3000;S.st='wait';base()}
  else if(a==='chat'){ae('stat','fish_talks',1);jr('🎣 Shared the gospel with a neighbor at the water.');sy('🧓 You talk about faith while the line sits. The neighbor says thank you for listening.');en(4);S.st='wait';base()}
  else if(a==='nod'){S.st='wait';base()}};
 base()}
// ---- 3. the fight: each kind of fish pulls differently ----
function fight(o,x,c,z){const d=od(),rod=ROD[d.rodL],f=F.pickFish(c.w,x.bait,z),sp=f.s,beh=sp[6],big=f.w/30,q=f.w/rod[1],match=sp[4].includes(x.bait);
 const zl=[[.35,.7],[.3,.75],[.27,.8]][d.rodL-1]||[.3,.75],BH={run:'It RUNS in bursts. Let go when it surges.',jump:'It leaps. Ease off the instant it jumps.',dive:'It dives. Do not reel while it is deep.',heavy:'A heavy, slow fighter. Stay patient.'}[beh];
 const bar=(id,col,zn)=>'<div style="height:22px;background:#0a1a20;border:2px solid #fff;border-radius:6px;position:relative;overflow:hidden;margin:4px 0 10px"><div id="'+id+'" style="height:100%;width:50%;background:'+col+'"></div>'+(zn?'<div style="position:absolute;left:'+zl[0]*100+'%;width:'+(zl[1]-zl[0])*100+'%;top:0;bottom:0;border-left:2px solid #6f6;border-right:2px solid #6f6;background:rgba(80,255,80,.15)"></div>':'')+'</div>';
 o.body.innerHTML='<div style="text-align:center"><div id="fm" style="font-size:17px;min-height:46px;padding:8px 0">Hooked! '+BH+(q>1?'<br>⚠️ It is heavy for your '+rod[0].toLowerCase()+'.':'')+'</div><div style="text-align:left;font-size:13px">Line tension</div>'+bar('ft','#e8b800',1)+'<div style="text-align:left;font-size:13px">Fish distance</div>'+bar('fp','#4ac',0)+'<button id="rl" style="'+F.BS+';background:#2a8a4a;font-size:26px;padding:24px 46px;touch-action:none;user-select:none">🎣 HOLD TO REEL</button></div>';
 const btn=o.body.querySelector('#rl'),fm=o.body.querySelector('#fm'),ft=o.body.querySelector('#ft'),fp=o.body.querySelector('#fp');let ten=.5,prog=.15,rl=0,pull=0,np=R(.8,1.4),low=0,dv=0,dvn=R(2.5,4),jn=R(2.5,4.5),last=now(),done=0;
 const on=e=>{e&&e.preventDefault();rl=1;btn.style.background='#1a6a30'},off=()=>{rl=0;btn.style.background='#2a8a4a'},kd=e=>{if(e.code==='Space'){e.preventDefault();on()}},ku=e=>{if(e.code==='Space')off()};
 btn.onpointerdown=on;btn.onpointerup=off;btn.onpointerleave=off;btn.onpointercancel=off;document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
 const fin=()=>{done=1;clearInterval(iv);document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku)},flash=t=>{fm.textContent=t;fm.style.color='#ff9a8a';setTimeout(()=>{fm.style.color=''},700)};
 const prevClose=o.onclose;o.onclose=()=>{fin();prevClose&&prevClose()};
 const iv=setInterval(()=>{if(o.closed)return fin();const n=now(),dt=Math.min(.1,(n-last)/1000);last=n;
  if(beh==='run'){np-=dt;if(np<=0){pull=R(.35,.7);np=Math.max(.5,R(1,2)-.6*big);sfx('splash');flash('⚠️ THE FISH RUNS! Let go!')}}
  else if(beh==='jump'){jn-=dt;if(jn<=0){jn=R(3,5);pull=.5;ten+=.28;sfx('splash');flash('💦 It leaps! Ease off!')}}
  else if(beh==='dive'){dvn-=dt;if(dvn<=0&&dv<=0){dv=R(1,1.6);dvn=R(3,4.5);flash('🌊 It dives deep! Ease off!')}if(dv>0){dv-=dt;if(rl)ten+=1.0*dt;else prog-=.05*dt}}
  else if(rl)ten+=.08*dt;
  if(pull>0){pull-=dt;ten+=(.5+.5*big)*dt*1.1}
  ten+=rl?.55*dt:-.4*dt;if(q>1&&rl)ten+=.15*(q-1)*dt;ten=cl(ten,0,1);const good=ten>=zl[0]&&ten<=zl[1];
  const rate=(.2-.09*big)*(beh==='heavy'?.6:1)*(match?1.1:1)/Math.max(1,q);
  if(rl&&good)prog+=rate*dt;else if(rl)prog+=.03*dt;else prog-=.03*dt;prog=cl(prog,0,1);
  ft.style.width=ten*100+'%';ft.style.background=good?'#e8b800':'#d33';fp.style.width=prog*100+'%';
  if(ten>=1){fin();sfx('buzz');const dd=od();let m='💥 The line snapped! The fish is gone.';if(x.bait==='l'&&dd.lure&&Math.random()<.4){dd.lure=0;sd(dd);m+=' You lost your lure.'}sy(m);F.gear(o);return}
  if(ten<=.03&&!rl)low+=dt;else low=0;if(low>2.5){fin();sy('The line went slack and the fish swam off.');F.gear(o);return}
  if(prog>=1){fin();F.result(o,f,x)}},40);o.tm.push(iv)}
})();

// Part 4 (100%, finish): the fishing log page (every species, biggest, first catch, where), the spot planner (best hours today, your recent spots), a quiet moment at the water, and fishing buddies (a neighbor joins you; talk, share your faith or pray, never pushy).
(function(){
const D=window.__fd;if(!D||!window.gcFishing)return;
const {SP,od,sd,water,cond,rate,likely,season,isDawn,isNight,B,card,sy,ae,sfx,en,jr,R,pk,cl,KIND,HR}=D;
const hr=()=>typeof tod!=='undefined'?tod:12,wxk=()=>typeof wxKey!=='undefined'?wxKey:'clear';
const KN={p:'ponds',r:'rivers',o:'big lakes'};
const dt=t=>{const d=new Date(t);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})};
const G=(t,a,x)=>'<button data-g="'+a+'" style="'+'margin:4px 4px 4px 0;padding:10px 14px;font:800 14px sans-serif;border-radius:8px;border:2px solid #fff;background:#1d4a5a;color:#fff;'+(x||'')+'">'+t+'</button>';
const back=()=>G('← Back','back');
// ---- the same scoring as cond(), but for any hour (weather is the current weather; it can change) ----
function scoreAt(h,k){let s=50;const dawn=(h>=5&&h<8)||(h>=17&&h<20),night=h>=21||h<4.5,wx=wxk(),se=season();
 if(dawn)s+=20;else if(night)s-=8;else if(h>=11&&h<15)s-=12;
 if(wx==='cloudy')s+=10;else if(wx==='rain')s+=12;else if(wx==='storm')s-=40;else if(wx==='fog')s+=4;else if(wx==='snow')s-=18;
 if(se==='winter')s-=14;else if(se==='spring'||se==='fall')s+=8;
 return cl(Math.round(s),5,95)}
const hl=h=>{h=((h%24)+24)%24;const a=h>=12?'PM':'AM',x=Math.floor(h)%12||12;return x+' '+a};
// ---- the log page ----
function logPage(o){const d=od(),n=Object.keys(d.log).length;let tc=0,tk=0;Object.values(d.log).forEach(l=>tc+=l.n);
 let h=card('<div style="font-size:18px;font-weight:800">📖 Your fishing log</div><div style="opacity:.9;margin-top:4px">'+n+' of '+SP.length+' kinds found · '+tc+' caught in all</div><div style="height:10px;background:#0a1a20;border-radius:6px;margin-top:8px;overflow:hidden"><div style="height:100%;width:'+Math.round(n/SP.length*100)+'%;background:#1fb5a0"></div></div>');
 const tier=['Common','Uncommon','Rare'];
 h+=SP.map(s=>{const l=d.log[s[0]];if(!l)return card('<b>❔ ???</b><div style="opacity:.8;font-size:13px">Lives in '+[...s[3]].map(k=>KN[k]).join(', ')+'. Not caught yet.</div>');
  const wh=Object.keys(l.kinds||{}).map(k=>KN[k]).join(', ')||'unknown';
  return card('<div style="display:flex;justify-content:space-between"><b>🐟 '+s[0]+'</b><span style="opacity:.85">'+l.n+' caught</span></div><div style="font-size:13px;opacity:.9;margin-top:3px">Biggest '+l.max.toFixed(1)+' lb · first caught '+dt(l.first)+' · found in '+wh+'</div>')}).join('');
 if(n>=SP.length)h+=card('<b style="color:#ffd76a">⭐ Every fish in your log. Well done!</b>');
 o.body.innerHTML=h+back();ae('stat','fish_log_views',1);if(n>=SP.length)ae('max','fish_log_full',1)}
// ---- the spot planner ----
function planPage(o){const c=cond();if(!c){o.body.innerHTML=card('Walk to the water first, then open the planner.')+back();return}
 const now=hr(),rows=[];for(let i=0;i<8;i++){const h=(now+i*3)%24;rows.push([h,scoreAt(h),i])}
 const best=rows.slice().sort((a,b)=>b[1]-a[1])[0],d=od();
 let h=card('<div style="font-size:18px;font-weight:800">🗺️ Spot planner</div><div style="opacity:.9;margin-top:4px">This '+KIND[c.w.k]+', next 24 hours</div>')
 +card('<b>Best time to come back</b><div style="font-size:17px;margin:4px 0">'+(best[2]===0?'Right now':hl(best[0]))+' · '+rate(best[1])[0]+' ('+best[1]+')</div><div style="font-size:12px;opacity:.75">Uses the season and the current weather. Weather can change, so check again when you arrive.</div>')
 +card(rows.map(r=>{const q=rate(r[1]);return '<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="width:62px">'+(r[2]===0?'Now':hl(r[0]))+'</span><div style="flex:1;height:12px;background:#0a1a20;border-radius:6px;overflow:hidden"><div style="height:100%;width:'+r[1]+'%;background:'+q[1]+'"></div></div><b style="width:44px;text-align:right">'+r[1]+'</b></div>'}).join(''));
 const mk=(t,l)=>{const L=likely(c.w,null).filter(x=>true);return L};
 const set=['x','d','n'],nm={x:'Dawn and dusk',d:'Daytime',n:'Night'};
 h+=card('<b>What bites when</b>'+set.map(t=>'<div style="padding:3px 0"><span style="opacity:.8">'+nm[t]+':</span> '+(SP.filter(s=>s[3].includes(c.w.k)&&(s[5]===t||s[5]==='a')).map(s=>s[0]).join(', ')||'little')+'</div>').join(''));
 const sp=Object.entries(d.sp).sort((a,b)=>b[1].t-a[1].t).slice(0,5),P_=P.position;
 h+=card('<b>Your recent spots</b>'+(sp.length?sp.map(([k,v])=>{const [gx,gz]=k.split(',').map(Number),m=Math.round(Math.hypot(gx*25-P_.x,gz*25-P_.z)),rest=Date.now()-v.t<HR;return '<div style="padding:3px 0;display:flex;justify-content:space-between"><span>'+m+' m away · '+v.c+' cast'+(v.c>1?'s':'')+'</span><span style="opacity:.85">'+(rest?'⏳ resting, fish are wary':'✅ rested')+'</span></div>'}).join(''):'<div style="opacity:.8">No spots yet. Cast a line and it will be remembered.</div>'));
 o.body.innerHTML=h+back();ae('stat','fish_planner',1)}
// ---- a quiet moment at the water ----
function quiet(o){const d=od(),n=Date.now();if(d.qt&&n-d.qt<3e5){o.body.innerHTML=card('The water is still, and so are you. Come back in a few minutes for another quiet moment.')+back();return}
 d.qt=n;sd(d);en(6);ae('stat','fish_quiet',1);sfx('ding');
 const L=['The water is calm. You breathe out and thank God for the day.','A bird skims the surface. You remember that not one sparrow falls without the Father knowing.','You sit and listen. For a while nothing needs fixing, and that is a gift.','The ripples spread out and fade. You pray for someone you love by name.'];
 jr('🌊 A quiet moment of prayer by the water.');
 o.body.innerHTML=card('<div style="font-size:16px">🙏 '+pk(L)+'</div><div style="opacity:.85;margin-top:6px">⚡ Rested a little.</div>')+back()}
// ---- fishing buddies ----
const NAMES=['Walt','Maria','Deshawn','Priya','Tom','Ana','Gus','Lena','Samir','Ruth'];
const OPEN=['Mind if I fish next to you? The bite has been slow today.','Morning. I come here when my head gets too loud.','Nice spot. My dad brought me here when I was a kid.','You catch anything? I have been out here an hour and got nothing.'];
function buddy(o){const d=od(),n=Date.now(),w=water();if(!w){o.body.innerHTML=card('Walk to the water first.')+back();return}
 if(d.bt&&n-d.bt<6e5){o.body.innerHTML=card('Nobody new has come by yet. Fishing buddies show up now and then, so try again in a few minutes.')+back();return}
 d.bt=n;sd(d);
 if(Math.random()<.3){o.body.innerHTML=card('You look up and down the shore, but nobody is fishing nearby. Dawn, evenings and weekends are busier.')+back();return}
 const nm=pk(NAMES);ae('stat','fish_buddies',1);
 let st={nm,t:0};
 const talks={
  ask:['I lost my job last spring. This is the one place I do not think about it.','My wife is sick. Some days the quiet is the only thing that helps.','Honestly, I have not been to church in years, but I still think about it.','I just like it out here. No phone, no rush.'],
  share:['I used to be like that. Something changed when I started praying every day. Not magic, just peace.','A friend invited me to church when I was at a low point. That one invite turned my life around.','I do not have it all figured out, but I know I am loved. That is enough to get up each morning.']};
 const intro=()=>{o.body.innerHTML=card('<div style="font-size:17px"><b>🎣 '+nm+'</b> walks up with a rod and a thermos.</div><div style="margin-top:6px">"'+pk(OPEN)+'"</div>')+G('💬 Ask how they are doing','ask')+G('✝️ Share a bit of your faith','share')+G('🙏 Offer to pray together','pray')+G('🎣 Just fish together quietly','quiet')+G('Say goodbye','bye')};
 st.intro=intro;intro();
 o.body.onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const a=b.dataset.g;if(a==='back'){o.body.onclick=null;window.gcFishing&&(o.close(),window.gcFishing());return}
  const done=t=>{o.body.innerHTML=card(t)+G('💬 Keep talking','more')+G('Say goodbye','bye')};
  if(a==='more'){intro();return}
  if(a==='ask'){st.t++;ae('stat','fish_buddy_chats',1);done('<b>'+nm+':</b> "'+pk(talks.ask)+'"<div style="opacity:.8;margin-top:6px">You listen. Being heard matters more than being clever.</div>')}
  else if(a==='share'){st.t++;ae('stat','fish_buddy_chats',1);done('<b>'+nm+':</b> "'+(Math.random()<.5?'I would like to hear more about that sometime.':'Hm. I will think about that.')+'"<div style="opacity:.8;margin-top:6px">You told your story and left the door open. Nobody was pressured.</div><div style="opacity:.8;margin-top:4px">You said: '+pk(talks.share)+'</div>')}
  else if(a==='pray'){if(Math.random()<.78){ae('stat','fish_buddy_prayers',1);ae('stat','fish_buddy_chats',1);jr('🙏 Prayed with '+nm+' at the water.');en(8);sfx('ach');done('<b>'+nm+'</b> bows their head. "Thank you," they whisper afterward. "I needed that."<div style="opacity:.85;margin-top:6px">⚡ Peace fills you both.</div>')}else done('<b>'+nm+':</b> "That is kind, but not right now." You smile and say it is no problem. They seem glad you asked gently.')}
  else if(a==='quiet'){st.t++;en(5);ae('stat','fish_buddy_chats',1);done('You and '+nm+' fish side by side. Neither of you says much, and it is a good silence.')}
  else if(a==='bye'){o.body.onclick=null;o.body.innerHTML=card('"See you around," says '+nm+'. You wave goodbye.')+back()}
 }}
// ---- hook the new buttons into the Read the water panel ----
const old=window.gcFishing;
window.gcFishing=function(){old.apply(this,arguments);try{const o=D.cur;if(!o||o.__p4)return;o.__p4=1;
 const add=()=>{if(o.body.querySelector('[data-g="plan"]'))return;o.body.insertAdjacentHTML('beforeend','<div style="margin-top:6px">'+G('📖 Fishing log','log')+G('🗺️ Spot planner','plan')+G('🙏 Quiet moment','quiet')+G('🤝 Fishing buddy','buddy')+'</div>')};add();
 o.body.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;e.stopPropagation();const a=b.dataset.g;
  if(a==='log')logPage(o);else if(a==='plan')planPage(o);else if(a==='quiet')quiet(o);else if(a==='buddy')buddy(o);
  else if(a==='back'){o.close();window.gcFishing()}},true);
 }catch(e){}};
})();

;

// #### 68-community-events.js
// ================= v159 COMMUNITY EVENTS: church potluck, VBS, Easter egg hunt and Christmas outreach at a church you joined =================
// Stand at a church you joined (the same 55 m used for services) while an event is on and a "COMMUNITY EVENT" button appears in the action stack. Events follow the game calendar and clock:
//   Potluck: Sundays 12:00-14:00 ($10 for a dish) | VBS (kids' Bible school): weekdays Jun-Aug 9:00-12:00 (free)
//   Easter egg hunt: Saturday in Easter week 10:00-13:00 (free) | Christmas outreach: Dec 20-25 10:00-17:00 ($15 for gift bags) | Thanksgiving food drive: the 4th Thursday of November 10:00-14:00 ($20 for boxes).
// One time per event, church and day (saved per account as gc_comm_<id>). Each gives a little energy (gcLeisure). Stats comm_events and comm_kinds (achievements Community Heart, Every Season).
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),key=()=>'gc_comm_'+uid();
const EV=[
 {k:'potluck',e:'\uD83C\uDF72',n:'Church potluck',cost:10,en:15,on:(I,h)=>I.wd===0&&h>=12&&h<14,t:'You bring a dish and sit with people you do not know yet. Someone says, "Taste and see." The food is good and the table is full.'},
 {k:'vbs',e:'\uD83C\uDFA8',n:'Vacation Bible school',cost:0,en:10,on:(I,h)=>I.wd>=1&&I.wd<=5&&I.m>=6&&I.m<=8&&h>=9&&h<12,t:'You help a table of kids with a craft and a Bible story. One of them asks you a very good question about Jesus. You get to answer.'},
 {k:'egg',e:'\uD83E\uDD5A',n:'Easter egg hunt',cost:0,en:10,on:(I,h)=>I.seasons&&I.seasons.easter&&I.wd===6&&h>=10&&h<13,t:'Kids race across the lawn with baskets. You hide the last few eggs well, then share why Easter matters. He is risen.'},
 {k:'drive',e:'\uD83E\uDD6B',n:'Thanksgiving food drive',cost:20,en:10,on:(I,h)=>I.m===11&&I.wd===4&&I.d>=22&&I.d<=28&&h>=10&&h<14,t:'You fill boxes with canned food, rice and bread and carry them to the trucks. Families will eat well tonight. It is good to give thanks by giving.'},
 {k:'xmas',e:'\uD83C\uDF81',n:'Christmas outreach',cost:15,en:10,on:(I,h)=>I.m===12&&I.d>=20&&I.d<=25&&h>=10&&h<17,t:'You pack gift bags and hand them to neighbors on the church steps. A man who has not smiled in a while says thank you.'}];
const ld=()=>{let o={};try{o=JSON.parse(localStorage.getItem(key()))||{}}catch(e){}o.done=o.done||{};o.kinds=o.kinds||{};return o},sv=o=>{try{localStorage.setItem(key(),JSON.stringify(o));window.cpDirty&&cpDirty()}catch(e){}};
const bt=document.createElement('button');bt.id='commBtn';bt.style.cssText='display:none;background:#7a4a2a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
let cur=null,lastTxt='';
function now(){const I=gcDateInfo(),m=String(I.time||'').match(/(\d+):(\d+)\s*(AM|PM)?/i);let h=typeof tod!=='undefined'?tod:12;return{I,h}}
function find(){if(typeof P==='undefined'||!window.gcChurchMenuState||!window.gcDateInfo||window.HIN||paused||over||(typeof drv!=='undefined'&&drv))return null;
 const s=gcChurchMenuState();if(!s||!s.mem)return null;const{I,h}=now(),o=ld(),day=I.y+'-'+I.m+'-'+I.d;
 for(const ev of EV){if(!ev.on(I,h))continue;const id=ev.k+'|'+day+'|'+s.nm;if(o.done[id])continue;return{ev,id,nm:s.nm}}return null}
setInterval(()=>{try{cur=find();if(cur){const t=cur.ev.e+' '+cur.ev.n.toUpperCase()+(cur.ev.cost?' ($'+cur.ev.cost+')':'');if(t!==lastTxt){bt.textContent=t;lastTxt=t}bt.style.display='block'}else bt.style.display='none'}catch(e){bt.style.display='none'}},700);
bt.onclick=()=>{if(!cur)return;const c=cur,ev=c.ev;
 if(ev.cost&&Math.floor(missionReward)<ev.cost){sy('You need $'+ev.cost+' for this ('+ev.n.toLowerCase()+').');return}
 const o=ld();if(o.done[c.id])return;
 if(ev.cost){missionReward=Math.max(0,missionReward-ev.cost);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward)}
 o.done[c.id]=1;const keys=Object.keys(o.done);if(keys.length>60)keys.slice(0,keys.length-60).forEach(k=>delete o.done[k]);o.kinds[ev.k]=1;sv(o);
 try{gcLeisure(ev.en)}catch(e){}try{gcSfx('ding')}catch(e){}
 ae('stat','comm_events',1);ae('max','comm_kinds',Object.keys(o.kinds).length);
 try{banner(ev.e+' '+ev.n.toUpperCase(),c.nm,4500)}catch(e){}sy(ev.t+' (+'+ev.en+' energy)');bt.style.display='none';cur=null};
})();
;

// #### 69-random-events.js
// ================= v165 RANDOM EVENTS: one category and one director that keeps surprises rare =================
// Phone > Random Events holds every setting for the surprises in the world: natural disasters (earthquake, tornado, wildfire, blizzard), stranded drivers, hitchhikers and breakdowns on your own vehicle.
// All of them now ask this director first: window.gcEvents.can(kind) says whether one is allowed right now, and gcEvents.used(kind) counts it once it really starts.
// Frequency (saved as gc_evfreq): RARE (default) = nothing in the first 4 minutes, then at most 1 event every 8 minutes, 4 a session and 1 disaster a session; NORMAL = first after 2 min, 1 every 4 min, 8 a session, 2 disasters; OFF = none.
// A "session" is one time the game is open. Kinds: 'disaster', 'stranded', 'hitch', 'breakdown'. (Running out of gas is not random, so it is not limited.) Disasters other players start near you still happen.
(()=>{
const sy=t=>{try{say(t)}catch(e){}};
const MODES=['off','rare','normal'],LBL={off:'OFF',rare:'RARE',normal:'NORMAL'};
const CFG={off:{tot:0,dis:0,gap:0,first:0},rare:{tot:4,dis:1,gap:480,first:240},normal:{tot:8,dis:2,gap:240,first:120}};
let mode='rare';try{const m=localStorage.getItem('gc_evfreq');if(CFG[m])mode=m}catch(e){}
const S={n:0,dis:0,last:0,t0:Date.now()/1000};
const secs=()=>Date.now()/1000;
function can(kind){const c=CFG[mode];if(!c.tot)return false;if(secs()-S.t0<c.first)return false;if(S.n>=c.tot)return false;if(kind==='disaster'&&S.dis>=c.dis)return false;if(S.last&&secs()-S.last<c.gap)return false;return true}
function used(kind){S.n++;if(kind==='disaster')S.dis++;S.last=secs();paint()}
window.gcEvents={can,used,mode:()=>mode,left:()=>Math.max(0,CFG[mode].tot-S.n)};
// ---------- the menu group ----------
const anchor=document.querySelector('[data-d=toggle]'),wg=anchor&&anchor.closest('.mg');
let fb=null,sb=null;
function paint(){if(fb)fb.textContent='\uD83C\uDFB2 Random events: '+LBL[mode];if(sb){const c=CFG[mode];sb.textContent=c.tot?'\uD83D\uDCCA This session: '+S.n+' of '+c.tot:'\uD83D\uDCCA Random events are off'}
 const t=document.querySelector('[data-d=toggle]');if(t&&mode==='off')t.title='Random events are off, so no disasters start on their own'}
if(wg){
 const g=document.createElement('div');g.className='mg';g.innerHTML='<button class="mh" type="button">\uD83C\uDFB2 Random Events</button><div class="pg"></div>';const pg=g.querySelector('.pg');
 fb=document.createElement('button');fb.type='button';fb.setAttribute('data-a','evfreq');fb.onclick=()=>{mode=MODES[(MODES.indexOf(mode)+1)%3];try{localStorage.setItem('gc_evfreq',mode)}catch(e){}paint();sy(mode==='off'?'Random events are off: no stranded drivers, hitchhikers or breakdowns.':mode==='rare'?'Random events are RARE: only a few in a session.':'Random events are NORMAL: a few more, but still spaced out.')};
 sb=document.createElement('button');sb.type='button';sb.setAttribute('data-a','evstat');sb.onclick=()=>sy('Random events cover stranded drivers, hitchhikers and breakdowns on your own vehicle. Natural disasters only happen when a goal starts one. Counts reset each time you open the game.');
 pg.appendChild(fb);pg.appendChild(sb);
 // the old disaster buttons live here now (moved, not copied, so they keep working)
 document.querySelectorAll('[data-d]').forEach(b=>pg.appendChild(b));
 wg.parentNode.insertBefore(g,wg.nextSibling);
 g.querySelector('.mh').onclick=()=>{const was=g.classList.contains('open');wg.parentNode.querySelectorAll('.mg').forEach(x=>x.classList.remove('open'));if(!was)g.classList.add('open')};
 paint()}
})();
;

// #### 70-clothing.js
// ================= v167 CLOTHING AND LOOKS: buy outfits and accessories, wear them on foot and in vehicles =================
// Items live in ITEMS (slot, name, price, color, shape). Slots: hat, face, neck, body, feet. One item per slot can be worn.
// Bought items and what you wear are saved per account/guest as gc_wear_<id> = {own:[ids], worn:{slot:id}} (cloud-synced through the CPRE list in 07-profiles-accounts.js).
// The look is built from small meshes added to the character (P) and to the vehicle rider (syncRider is wrapped so riders get dressed too).
// Your winter coat (35-winter-coat.js) shows on your character automatically while it is snowing, and is free to wear from the wardrobe once you own one.
// Tuning: ITEMS (prices are base prices, scaled by country like the coat), HOURS (when the clothing counters are open).
(() => {
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',key=()=>'gc_wear_'+uid();
const SLOTS=[['hat','Hats'],['face','Glasses'],['neck','Neck'],['body','Jackets and outfits'],['feet','Shoes']];
// shape names are drawn in build() below
const ITEMS=[
 {id:'cap_red',slot:'hat',nm:'Red baseball cap',p:18,c:0xc0392b,sh:'cap'},
 {id:'cap_blue',slot:'hat',nm:'Blue baseball cap',p:18,c:0x2457a6,sh:'cap'},
 {id:'beanie_black',slot:'hat',nm:'Black beanie',p:14,c:0x1c1c20,sh:'beanie'},
 {id:'beanie_gray',slot:'hat',nm:'Gray beanie',p:14,c:0x8a8f98,sh:'beanie'},
 {id:'cowboy',slot:'hat',nm:'Brown cowboy hat',p:32,c:0x7a4a22,sh:'cowboy'},
 {id:'straw',slot:'hat',nm:'Straw sun hat',p:16,c:0xd8bf72,sh:'straw'},
 {id:'glasses',slot:'face',nm:'Round glasses',p:22,c:0x2b2b2b,sh:'glasses'},
 {id:'shades',slot:'face',nm:'Sunglasses',p:26,c:0x111111,sh:'shades'},
 {id:'scarf_red',slot:'neck',nm:'Red scarf',p:15,c:0xb3242a,sh:'scarf'},
 {id:'scarf_green',slot:'neck',nm:'Green scarf',p:15,c:0x2e7d4f,sh:'scarf'},
 {id:'tie_navy',slot:'neck',nm:'Navy tie',p:12,c:0x1d2f5c,sh:'tie'},
 {id:'hoodie_gray',slot:'body',nm:'Gray hoodie',p:38,c:0x7b8088,sh:'hoodie'},
 {id:'hoodie_maroon',slot:'body',nm:'Maroon hoodie',p:38,c:0x6e1f2b,sh:'hoodie'},
 {id:'suit',slot:'body',nm:'Sunday suit jacket',p:70,c:0x1f2433,sh:'suit'},
 {id:'coat',slot:'body',nm:'Winter coat',p:0,c:0x8b2f2f,sh:'coat',coat:1}, // owned through the coat button in a shop (35-winter-coat.js)
 {id:'sneakers',slot:'feet',nm:'White sneakers',p:30,c:0xf0f0f0,sh:'shoe'},
 {id:'boots',slot:'feet',nm:'Brown boots',p:42,c:0x5a3a1c,sh:'shoe'},
 {id:'dress',slot:'feet',nm:'Black dress shoes',p:36,c:0x0c0c0e,sh:'shoe'}
];
const BYID={};ITEMS.forEach(i=>BYID[i.id]=i);
let S={own:[],worn:{}},loaded='';
function load(){const u=uid();if(u===loaded)return;loaded=u;S={own:[],worn:{}};
 try{const d=JSON.parse(localStorage.getItem(key())||'null');if(d){S.own=(d.own||[]).filter(i=>BYID[i]&&!BYID[i].coat);for(const k in (d.worn||{})){const it=BYID[d.worn[k]];if(it&&it.slot===k&&(it.coat||S.own.includes(it.id)))S.worn[k]=it.id}}}catch(e){}
 redress()}
function save(){try{localStorage.setItem(key(),JSON.stringify(S));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}try{if(window.cpDirty)window.cpDirty()}catch(e){}}
const hasCoat=()=>{try{return !!(window.gcHasCoat&&gcHasCoat())}catch(e){return false}};
const snowing=()=>{try{return !!(typeof wxCur!=='undefined'&&wxCur&&(wxCur.snow||0)>.3)}catch(e){return false}};
const owns=id=>{const it=BYID[id];return !!it&&(it.coat?hasCoat():S.own.includes(id))};
// what is actually shown: your choice per slot, plus the coat by itself in snow if the body slot is empty
function shown(){const o=Object.assign({},S.worn);if(!o.body&&hasCoat()&&snowing())o.body='coat';return o}
// ---- drawing
const M=(c)=>new THREE.MeshLambertMaterial({color:c});
function mesh(geo,mat,x,y,z,rx){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;return m}
function sleeves(g,mat,len,r){const out=[];[g.aL,g.aR].forEach(a=>{const m=mesh(new THREE.CylinderGeometry(r,r*.95,len,8),mat,0,-len/2-.02,0);a.add(m);out.push([a,m])});return out}
// returns [[parent,obj],...]
function build(g,it){const m=M(it.c),o=[];const add=(m2,par)=>{(par||g).add(m2);o.push([par||g,m2])};
 switch(it.sh){
  case 'cap':add(mesh(new THREE.SphereGeometry(.325,12,8,0,Math.PI*2,0,Math.PI*.5),m,0,2.1,0));add(mesh(new THREE.BoxGeometry(.4,.03,.3),m,0,2.13,.4));break;
  case 'beanie':add(mesh(new THREE.SphereGeometry(.325,12,8,0,Math.PI*2,0,Math.PI*.58),m,0,2.1,0));add(mesh(new THREE.SphereGeometry(.07,8,6),m,0,2.46,0));break;
  case 'cowboy':add(mesh(new THREE.CylinderGeometry(.58,.58,.03,16),m,0,2.2,0));add(mesh(new THREE.CylinderGeometry(.27,.32,.24,12),m,0,2.34,0));add(mesh(new THREE.CylinderGeometry(.325,.325,.05,12),M(0x2a1a0c),0,2.25,0));break;
  case 'straw':add(mesh(new THREE.CylinderGeometry(.62,.62,.025,16),m,0,2.2,0));add(mesh(new THREE.CylinderGeometry(.28,.31,.17,12),m,0,2.29,0));add(mesh(new THREE.CylinderGeometry(.315,.315,.05,12),M(0xb33a3a),0,2.25,0));break;
  case 'glasses':[-.095,.095].forEach(x=>add(mesh(new THREE.TorusGeometry(.07,.013,6,12),m,x,2.085,.262)));add(mesh(new THREE.BoxGeometry(.06,.014,.014),m,0,2.09,.262));break;
  case 'shades':[-.095,.095].forEach(x=>add(mesh(new THREE.BoxGeometry(.14,.085,.025),m,x,2.085,.262)));add(mesh(new THREE.BoxGeometry(.06,.02,.02),m,0,2.1,.262));break;
  case 'scarf':add(mesh(new THREE.TorusGeometry(.3,.075,6,14),m,0,1.78,0,Math.PI/2));add(mesh(new THREE.BoxGeometry(.11,.45,.06),m,.13,1.55,.31));break;
  case 'tie':add(mesh(new THREE.BoxGeometry(.075,.5,.03),m,0,1.4,.3));add(mesh(new THREE.BoxGeometry(.1,.08,.04),m,0,1.7,.285));break;
  case 'hoodie':add(mesh(new THREE.TorusGeometry(.3,.1,6,14),m,0,1.76,-.03,Math.PI/2));add(mesh(new THREE.BoxGeometry(.42,.16,.04),m,0,1.05,.275));sleeves(g,m,.8,.125).forEach(q=>o.push(q));break;
  case 'suit':add(mesh(new THREE.CylinderGeometry(.345,.31,.78,10),m,0,1.2,0));add(mesh(new THREE.BoxGeometry(.18,.5,.03),M(0xf2f2f2),0,1.42,.335));sleeves(g,m,.85,.125).forEach(q=>o.push(q));break;
  case 'coat':add(mesh(new THREE.CylinderGeometry(.4,.38,1.15,10),m,0,1.15,0));add(mesh(new THREE.TorusGeometry(.32,.09,6,14),M(0xe8e4dc),0,1.78,0,Math.PI/2));sleeves(g,m,.82,.15).forEach(q=>o.push(q));break;
  case 'shoe':break; // colors the shoes, see dress()
 }
 return o}
function dress(g,st){if(!g||!g.userData)return;const ud=g.userData;(ud.lookObjs||[]).forEach(q=>{q[0].remove(q[1]);try{if(q[1].geometry)q[1].geometry.dispose();if(q[1].material&&q[1].material.dispose)q[1].material.dispose()}catch(e){}});ud.lookObjs=[];
 const w=st||shown();let shoe=0x1b1b1f;
 for(const k in w){const it=BYID[w[k]];if(!it)continue;if(it.sh==='shoe'){shoe=it.c;continue}build(g,it).forEach(q=>ud.lookObjs.push(q))}
 if(g.shoeMat&&g.shoeMat.color)g.shoeMat.color.setHex(shoe);else [g.lL,g.lR].forEach(l=>{const s=l&&l.children[1];if(s&&s.material&&s.material.color)s.material.color.setHex(shoe)})}   /* v252: shoes live in the ankle joint now, so colour the shared shoe material */
let sig='';
function redress(){try{if(typeof P==='undefined')return;const w=shown();sig=JSON.stringify(w);dress(P,w);if(typeof drv!=='undefined'&&drv&&drv.rider)dress(drv.rider,w)}catch(e){}}
// riders: wrap syncRider (called when you get into a vehicle)
if(typeof syncRider==='function'){const _s=syncRider;syncRider=function(r){_s(r);try{dress(r,shown())}catch(e){}}}
setInterval(()=>{try{load();const s=JSON.stringify(shown());if(s!==sig)redress()}catch(e){}},900);
// ---- buying: the CLOTHING button shows beside an open mall or shop (same places and hours as the coat)
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const price=it=>{let m=1;try{m=window.gcFuelMul?gcFuelMul():1}catch(e){}return Math.max(5,Math.round(it.p*Math.max(.7,Math.min(1.5,.7+.3*m))))};
function spend(a){missionReward=Math.max(0,missionReward-a);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();try{gcSfx('cash')}catch(e){}}
const bt=document.createElement('button');bt.id='clothBtn';bt.style.cssText='display:none;background:#2f5d8a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='👕 CLOTHING STORE';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
const atShop=()=>{try{return !!(window.gcShopOpenNear&&gcShopOpenNear())}catch(e){return false}};
const pop=document.createElement('div');pop.id='clothPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(440px,100%)"><h2><span id="clTitle">👕 Clothing</span> <button class="x" data-x>Close</button></h2><div id="clBody"></div></div>';document.body.appendChild(pop);
let mode='store',note='';
function row(it){const own=owns(it.id),on=S.worn[it.slot]===it.id,sw='<span style="display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #fff8;background:#'+it.c.toString(16).padStart(6,'0')+';vertical-align:-2px;margin-right:6px"></span>';
 let btn='';
 if(own)btn='<button data-w="'+it.id+'" style="padding:6px 10px;font-weight:800">'+(on?'Take off':'Wear')+'</button>';
 else if(mode==='store'&&!it.coat)btn='<button data-b="'+it.id+'" style="padding:6px 10px;font-weight:800;background:#2f5d8a;color:#fff">Buy $'+price(it)+'</button>';
 else btn='<small style="opacity:.7">'+(it.coat?'Buy a coat at a shop':'Not owned')+'</small>';
 return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #ffffff22"><div style="min-width:0">'+sw+esc(it.nm)+(on?' <small style="color:#8fe3a8">· wearing</small>':own?' <small style="opacity:.7">· owned</small>':'')+'</div>'+btn+'</div>'}
function render(){load();document.getElementById('clTitle').textContent=mode==='store'?'👕 Clothing store':'👕 Wardrobe';
 let h='<p style="margin:0 0 6px;font-size:12px;opacity:.85">'+(mode==='store'?'Wallet: $'+Math.floor(missionReward)+'. Buy something, then wear it. You can change clothes any time in Phone > Wardrobe.':'Pick what to wear. Buy new things at a mall or shop.')+'</p>';
 if(note)h+='<p style="margin:4px 0 8px;font-weight:700;color:#ffe38a">'+esc(note)+'</p>';
 for(const [sl,lb] of SLOTS){const list=ITEMS.filter(i=>i.slot===sl&&(mode==='store'?!i.coat:true));if(!list.length)continue;h+='<h3>'+lb.toUpperCase()+'</h3>'+list.map(row).join('')}
 if(Object.keys(S.worn).length)h+='<div style="margin-top:12px"><button data-off="1" style="padding:8px 12px;font-weight:800">Take everything off</button></div>';
 document.getElementById('clBody').innerHTML=h}
function openStore(m){if(typeof drv!=='undefined'&&drv){sy('Get out of your vehicle first.');return}mode=m;note='';load();render();pop.style.display='flex'}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}
 const b=e.target.closest('[data-b]');
 if(b){const it=BYID[b.dataset.b];if(!it||owns(it.id))return;if(mode==='store'&&!atShop()){note='The store is closed or you walked away.';render();return}const p=price(it);if(missionReward<p){note='You need $'+p+' for the '+it.nm.toLowerCase()+'.';render();return}
  spend(p);S.own.push(it.id);S.worn[it.slot]=it.id;save();redress();ae('stat','outfits_bought',1);ae('max','outfit_pieces',S.own.length);note='Bought and put on: '+it.nm+'.';try{sy('👕 You bought '+it.nm.toLowerCase()+'.')}catch(e2){}render();return}
 if(e.target.closest('[data-off]')){S.worn={};save();redress();note='You are in your plain clothes again.';render();return}
 const w=e.target.closest('[data-w]');
 if(w){const it=BYID[w.dataset.w];if(!it||!owns(it.id))return;if(S.worn[it.slot]===it.id){delete S.worn[it.slot];note='Took off: '+it.nm+'.'}else{S.worn[it.slot]=it.id;note='Now wearing: '+it.nm+'.';ae('stat','outfit_changes',1)}save();redress();render()}});
bt.onclick=()=>{if(atShop())openStore('store')};
setInterval(()=>{try{bt.style.display=(!window.HIN&&atShop())?'block':'none'}catch(e){}},700);
window.gcWardrobe=()=>openStore('wardrobe');
window.gcLook={ITEMS,BYID,SLOTS,get S(){load();return S},owns,shown,redress,save,hasCoat};
setTimeout(()=>{try{load()}catch(e){}},600);
})();
;

// #### 71-bike-scooter.js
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
 if(f>.05&&e>0){v.ed=(v.ed||0)+BIKE.cost*(.6+sp/S.max)*(shift()?BIKE.shiftMul:1)*f*dt/(window.GARAGE&&GARAGE.fuelMul?GARAGE.fuelMul('bike'):1); // percent of energy; saved in small steps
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
 if(v.batt>0){v.batt=Math.max(0,v.batt-sp*dt*100/(SCOOT.range*(window.GARAGE&&GARAGE.fuelMul?GARAGE.fuelMul('scoot'):1)));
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
;

// #### 72-gears-kickstart.js
// ================= v169 GEARS AND KICK START =================
// Cars (5 gears) and motorcycles (6): double tap forward to shift up near the top of the gear; downshifting is automatic.
// v196: the "Auto" button is gone, gears are always manual. Electric scooter: each start from standstill is a kick.
// Hooks window.gcFuelUse (outermost). Stats: gear_shifts, gear_perfect, gear_top, kicks.
(() => {
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},snd=n=>{try{gcSfx(n)}catch(e){}};
const TOP={car:[.22,.38,.55,.75,1],moto:[.2,.33,.47,.62,.8,1]},KEY='gc_autogear';
const NEED=.75,PERFECT=.9,DOWN=.65,TAP_MS=600; // shares of the current gear's top speed; double tap window
const auto=false;try{localStorage.removeItem(KEY)}catch(e){} // v196: automatic transmission removed, gears are always manual
let down=false,lastTap=0;
const topOf=v=>{const S=window.GARAGE?GARAGE.eff(v.t):VS[v.t];const b=(K.ShiftLeft||(typeof sprint!=='undefined'&&sprint))?1.25:1;return S.max*b};
function shiftUp(v,r,manual){v.gr++;ae('stat','gear_shifts',1);snd('door');
 if(manual&&r>=PERFECT){ae('stat','gear_perfect',1);sy('⚙️ Perfect shift!')}
 if(v.gr===TOP[v.t].length)ae('stat','gear_top',1)}
function gears(v,f,tap){const T=TOP[v.t],max=topOf(v),sp=v.v||0;if(!v.gr)v.gr=1;
 while(v.gr>1&&sp<max*T[v.gr-2]*DOWN)v.gr--;
 const cap=max*T[v.gr-1],r=sp/cap;
 if(v.gr<T.length){
  if(auto){if(r>=.95)shiftUp(v,r,false)}
  else if(tap){if(r>=NEED)shiftUp(v,r,true);else{v.bog=Date.now()+700;sy('⚙️ Too early. Build up more speed before you shift.')}}
  else if(r>=.97&&!v.hint){v.hint=1;sy('⚙️ Double tap forward to shift up.')}}
 if(f>0){if(v.gr<T.length&&sp>=max*T[v.gr-1])f=0;else if(Date.now()<(v.bog||0))f*=.25}
 return f}
window.gcRpm=v=>v.gr&&TOP[v.t]?Math.min(1,Math.abs(v.v||0)/(topOf(v)*TOP[v.t][v.gr-1])):null;
const prev=window.gcFuelUse;
window.gcFuelUse=function(v,dt,f){
 const press=!down&&f>.5;if(press)down=true;else if(f<.2)down=false;
 let tap=false;if(press){const n=Date.now();if(n-lastTap<TAP_MS){tap=true;lastTap=0}else lastTap=n}
 if(v&&v.t==='scoot'&&press&&Math.abs(v.v||0)<.5&&(v.batt==null||v.batt>0)){v.v=1.8;ae('stat','kicks',1);snd('door')}
 let o=prev?prev(v,dt,f):f;
 if(v&&TOP[v.t]&&o>=0)o=gears(v,o,tap);
 return o};
// ---- gear number and RPM bar
const hud=document.createElement('div');hud.style.cssText='display:none;font-size:12px;font-weight:800;margin-top:2px;align-items:center;gap:6px;justify-content:center;pointer-events:auto';
const num=document.createElement('span'),bar=document.createElement('span'),fill=document.createElement('span'),btn=document.createElement('button');
bar.style.cssText='display:inline-block;width:80px;height:8px;border-radius:4px;background:rgba(0,0,0,.45);overflow:hidden';fill.style.cssText='display:block;height:100%';bar.appendChild(fill);
btn.style.cssText='font:inherit;padding:2px 8px;border-radius:8px;border:0;cursor:pointer';
hud.append(num,bar);{const t=document.getElementById('top');if(t)t.appendChild(hud)}
setInterval(()=>{try{const v=typeof drv!=='undefined'?drv:null;if(!v||!TOP[v.t]||window.HIN){hud.style.display='none';return}
 hud.style.display='flex';const g=v.gr||1,r=Math.min(1,Math.abs(v.v||0)/(topOf(v)*TOP[v.t][g-1]));
 num.textContent='⚙️ '+g;fill.style.width=Math.round(r*100)+'%';fill.style.background=r>=PERFECT?'#6be675':r>=NEED?'#ffd27a':'#fff'}catch(e){}},100);
})();
;

// #### 73-dealership.js
// ================= v170 DEALERSHIP: vehicles are bought, not spawned free =================
// Wraps window.spawnVeh: the bicycle is free; car, motorcycle, scooter and jet ski must be owned. Planes are unchanged.
// Buy or test drive within RANGE of a mapped car dealer, or of the pop-up lot placed nearby when the map has none.
// Owned vehicles are saved as gc_veh_<id> = {type:'new'|'used'}. Used ones are cheaper with 90% top speed. Stats: veh_buys, test_drives.
(() => {
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
// v171 models: [id, name, new, used, top speed x, accel x, turn x, [width,height,length], extra parts [w,h,d,x,y,z,color?]]
const CARS={
 moto:['🏍️ Motorcycles',[['mini','Small motorcycle',700,350,.7,.7,1.15,[.8,.8,.72]],['std','Standard motorcycle',1500,800,1,1,1,[1,1,1]],
  ['cruiser','Cruiser',3800,2000,1.05,.9,.85,[1.05,.9,1.22],[[.12,.12,1.2,-.24,.45,-.6,0xcccccc],[.12,.12,1.2,.24,.45,-.6,0xcccccc],[.3,.5,.1,0,1.25,-.82,0x111111]]],
  ['sport','Sport bike',7000,3800,1.9,1.9,1.1,[1,.96,1.05],[[.46,.48,.36,0,.98,.86],[.28,.18,.5,0,1.1,-.85]]]]],
 car:['🚗 Cars',[['mini','Small hatchback',3500,1800,.85,.9,1.18,[.9,1,.72]],['std','Sedan',6000,3000,1,1,1,[1,1,1]],
  ['pickup','Pickup truck',8500,4500,.92,.9,.9,[1.08,1.12,1.1],[[.12,.45,.85,-.9,1.3,-1.72],[.12,.45,.85,.9,1.3,-1.72],[1.9,.45,.12,0,1.3,-2.12]]],
  ['sports','Sports car',22000,12000,1.3,1.25,1.15,[1.08,.72,1.02],[[2,.1,.45,0,1.75,-2.05],[.12,.6,.12,-.7,1.45,-2.05],[.12,.6,.12,.7,1.45,-2.05],[2,.08,.4,0,.35,2.2,0x15151a]]]]],
 scoot:['🛴 Electric scooters',[['std','Scooter',300,150,1,1,1,[1,1,1]],['pro','Pro scooter',800,400,1.3,1.25,1,[1.15,1.05,1.12]]]],
 ski:['🌊 Jet skis',[['mini','Small jet ski',1600,850,.8,.85,1.2,[.82,.9,.74]],['std','Jet ski',2500,1300,1,1,1,[1,1,1]],
  ['race','Racing jet ski',6500,3500,1.35,1.4,1.15,[.95,.9,1.15],[[.1,.55,.6,0,.95,-1.25]]]]]};
window.gcCARS=CARS;
const RANGE=60,LOT_RANGE=8,TEST_S=60;
const key=()=>'gc_veh_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const owned=()=>{let o={};try{o=JSON.parse(localStorage.getItem(key())||'{}')||{}}catch(e){}for(const t in o)if(typeof o[t]==='string')o[t]={use:'std',have:{std:o[t]}};return o};
const save=o=>{try{localStorage.setItem(key(),JSON.stringify(o));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
let pick=null; // model being test driven
const model=(t,id)=>CARS[t][1].find(m=>m[0]===id)||CARS[t][1].find(m=>m[0]==='std');
const active=t=>model(t,pick&&pick.t===t?pick.id:(owned()[t]||{}).use);
// each new vehicle of yours gets its model's shape
const mk=window.mkVeh;
function applyModel(v,m){const [w,ht,l]=m[7];v.model=m[0];v.body.scale.set(w,ht,l);v.rider.scale.set(v.rider.scale.x/w,v.rider.scale.y/ht,v.rider.scale.z/l);
 let paint=null;v.body.traverse&&v.body.traverse(o=>{if(!paint&&o.userData&&o.userData.role==='paint')paint=o});
 for(const[a,b,c,px,py,pz,col]of m[8]||[]){const hex=col!==undefined?col:paint?paint.material.color.getHex():0xc0392b;const part=vbox(v.body,a,b,c,px,py,pz,hex);if(col===undefined)part.userData={role:'paint',def:paint?paint.userData.def:hex}}}
// v224: other players' vehicles get the same model shape their owner sees (gcApplyModel is called by mkRemoteVeh in bundle-03.js)
window.gcApplyModel=(v,id)=>{if(v&&CARS[v.t]&&id)applyModel(v,model(v.t,id))};
window.mkVeh=function(t,x,z,h){const v=mk(t,x,z,h);if(window.__mpMk||!CARS[t])return v;applyModel(v,active(t));return v};
if(window.GARAGE){const eff=GARAGE.eff;GARAGE.eff=t=>{const e=eff(t);if(!CARS[t])return e;const m=active(t);return Object.assign({},e,{max:e.max*m[4],ac:e.ac*m[5],turn:e.turn*m[6]})}}
const money=()=>Math.floor(missionReward);
let lot=null,test=null;
const here=()=>[P.position.x,P.position.z];
function mappedDealer(){const[x,z]=here();let hit=false;try{chunks.forEach(c=>{for(const p of c.polys||[]){if(p.bk!=='dealer'||p.x0===undefined)continue;
 if(Math.hypot(Math.max(p.x0-x,0,x-p.x1),Math.max(p.z0-z,0,z-p.z1))<=RANGE)hit=true}})}catch(e){}return hit}
const lotDist=()=>lot?Math.hypot(lot.g.position.x-P.position.x,lot.g.position.z-P.position.z):1e9;
const atDealer=()=>mappedDealer()||lotDist()<=LOT_RANGE;
function makeLot(){if(lot&&lotDist()<600)return true;
 let s=null;const[px,pz]=here();for(const d of[18,25,35,50,70]){for(let i=0;i<8&&!s;i++){const a=yaw+i*Math.PI/4,x=px+Math.sin(a)*d,z=pz+Math.cos(a)*d;if(lOK(x,z,3))s=[x,z]}if(s)break}
 if(!s)return false;if(lot)sc.remove(lot.g);
 const g=new THREE.Group(),box=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m)};
 box(.2,4,.2,-2.4,2,0,0x555a66);box(.2,4,.2,2.4,2,0,0x555a66);
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;const q=cv.getContext('2d');q.fillStyle='#1d5ab8';q.fillRect(0,0,512,128);q.fillStyle='#fff';q.font='bold 62px sans-serif';q.textAlign='center';q.fillText('DEALERSHIP',256,86);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.4,1.35),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));sign.position.y=4.2;g.add(sign);
 g.position.set(s[0],gH(s[0],s[1]),s[1]);g.rotation.y=Math.atan2(px-s[0],pz-s[1]);sc.add(g);lot={g,ll:toLL(s[0],s[1])};return true}
setInterval(()=>{if(!lot)return;try{const x=lx(lot.ll[1]),z=lz(lot.ll[0]);lot.g.position.set(x,gH(x,z),z)}catch(e){}},1000);
// ---- buying and test drives
const orig=window.spawnVeh;
function endTest(){pick=null;if(!test)return;const{v,at}=test;test=null;
 if(vs.includes(v)){const rode=drv===v;if(rode)exitVeh();killVeh(v);vs=vs.filter(x=>x!==v);
  if(rode){const x=lx(at[1]),z=lz(at[0]);P.position.set(x,gH(x,z),z)}sy('🔑 Test drive over.')}}
function testDrive(t,id){endTest();if(drv){sy('Get out of your vehicle first');return}const at=toLL(...here()),before=new Set(vs);
 pick={t,id};orig(t);const v=vs.find(x=>x.t===t&&!before.has(x));if(!v){pick=null;return}
 if(!drv)enterVeh(v);test={v,at};ae('stat','test_drives',1);sy('🔑 Test drive: '+TEST_S+' seconds.');
 const mine=test;setTimeout(()=>{if(test===mine)endTest()},TEST_S*1000)}
function ride(t,id){endTest();if(drv){sy('Get out of your vehicle first');return}const o=owned();if(!o[t]||!o[t].have[id])return;o[t].use=id;save(o);orig(t)}
function buy(t,id,kind){const m=model(t,id),price=m[kind==='new'?2:3];if(money()<price){sy('You need $'+price.toLocaleString()+'. Earn more with jobs and missions.');return}
 endTest();if(drv){sy('Get out of your vehicle first');return}missionReward-=price;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+money().toLocaleString();
 const o=owned();o[t]=o[t]||{have:{}};o[t].have[id]=kind;o[t].use=id;save(o);
 ae('stat','veh_buys',1);if(id==='sports'||id==='sport')ae('stat','sports_buys',1);try{gcSfx('door')}catch(e){}sy('🎉 You bought a '+kind+' '+m[1].toLowerCase()+'!');orig(t)}
window.spawnVeh=function(t){if(CARS[t]&&!owned()[t]){sy('You don\u2019t own that yet. Visit a dealership (bicycles are free).');open();return}pick=null;return orig(t)};
const prevFuel=window.gcFuelUse;
window.gcFuelUse=function(v,dt,f){let o=prevFuel?prevFuel(v,dt,f):f;
 if(v&&CARS[v.t]&&o>0&&!(test&&test.v===v)){const w=owned()[v.t];if(w&&w.have[v.model||w.use]==='used'&&v.v>=(window.GARAGE?GARAGE.eff(v.t):VS[v.t]).max*.9)o=0}return o};
// ---- the dealership panel
const ui=document.createElement('div');ui.style.cssText='display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9999;background:#14233d;color:#fff;border-radius:14px;padding:14px;width:min(360px,92vw);max-height:80vh;overflow:auto;font-size:14px';document.body.appendChild(ui);
const btn=(txt,fn,off)=>{const b=document.createElement('button');b.textContent=txt;b.disabled=!!off;b.style.cssText='margin:3px 4px 3px 0;padding:6px 10px;border:0;border-radius:8px;font:inherit;cursor:pointer;opacity:'+(off?.45:1);b.onclick=fn;return b};
const line=(txt,bold)=>{const d=document.createElement('div');d.textContent=txt;d.style.cssText='margin-top:8px;'+(bold?'font-weight:800':'');return d};
// v179 selling back: half the price you paid (new or used). The parked copy in the world is removed too.
const resale=(m,kind)=>Math.floor(m[kind==='new'?2:3]*.5);
function sell(t,id){endTest();if(drv){sy('Get out of your vehicle first');return}const o=owned(),w=o[t];if(!w||!w.have[id])return;
 const got=resale(model(t,id),w.have[id]);delete w.have[id];const left=Object.keys(w.have);if(!left.length)delete o[t];else if(w.use===id)w.use=left[0];save(o);
 vs.filter(x=>x.t===t&&x.model===id).forEach(killVeh);vs=vs.filter(x=>!(x.t===t&&x.model===id));
 missionReward+=got;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+money().toLocaleString();try{window.cpDirty&&cpDirty()}catch(e){}
 ae('stat','veh_sales',1);sy('🔑 Sold for $'+got.toLocaleString()+'.');open()}
function open(){const here_=atDealer();let hint='Welcome! Pick a vehicle.';
 if(!here_)hint=makeLot()?'Walk to the blue DEALERSHIP sign ('+Math.round(lotDist())+' m away) or any car dealer to buy or test drive.':'Move somewhere more open, or find a car dealer.';
 const o=owned(),close=()=>ui.style.display='none',act=fn=>()=>{close();fn()};
 ui.replaceChildren(line('Dealership · Wallet $'+money().toLocaleString(),1),line(hint));
 for(const t in CARS){const[title,list]=CARS[t],w=o[t];ui.append(line(title,1));
  for(const[id,n,p,u,sp]of list){const has=w&&w.have[id];ui.append(line(n+' · speed '+Math.round(sp*100)+'%'+(has?' · yours ('+has+')':'')));
   if(has){let sure=false;const s=btn('Sell $'+resale(model(t,id),has).toLocaleString(),()=>{if(sure)sell(t,id);else{sure=true;s.textContent='Tap again to sell'}},!here_);
    ui.append(btn('Drive this one',act(()=>ride(t,id))),s)}
   else ui.append(btn('Test drive',act(()=>testDrive(t,id)),!here_),btn('New $'+p.toLocaleString(),act(()=>buy(t,id,'new')),!here_),btn('Used $'+u.toLocaleString(),act(()=>buy(t,id,'used')),!here_))}}
 ui.append(line('Used vehicles are a bit slower. Bicycles are free.'),btn('Close',close));ui.style.display='block'}
const mb=document.getElementById('dealerBtn');if(mb)mb.addEventListener('click',open);
})();
;

// #### 74-npc-variety.js
// ================= v172 NPC VARIETY: traffic matches the dealership models; police bikes, trucks, sports cars; NPC jet skis =================
// Wraps window.spawn (15-npcs-police.js) and swaps in another shared geometry. Jet skis are their own small list (max 4 civilian + 1 police).
(() => {
if(!window.gcNpcKit)return;const{mk,CC,pick,mat,LAMPG,LAMPR,LAMPB,POL}=window.gcNpcKit;
const K0=[.08,.08,.09],GL=[.45,.62,.75],W=[.95,.95,.97],NV=[.08,.09,.12],SK2=[.8,.6,.45],RED=[.9,.1,.1],LT=[1,.95,.7];
const wheels=(x,z,s)=>[[-x,0,z,.26,s,s,K0],[x,0,z,.26,s,s,K0],[-x,0,-z,.26,s,s,K0],[x,0,-z,.26,s,s,K0]];
const ends=(x,y,z)=>[[-x,y,z,.4,.16,.05,LT],[x,y,z,.4,.16,.05,LT],[-x,y,-z,.4,.16,.05,RED],[x,y,-z,.4,.16,.05,RED]];
// v245: riders are the same body as everybody else, seated (merged into the vehicle shape). rider() now returns no boxes; withRider() adds the person.
const rider=(c,y)=>[];
const withRider=(geo,c,y,police)=>{const col=police?{shirt:NV,pants:NV,cap:NV,hair:[.15,.1,.07]}:{shirt:c,pants:[.15,.2,.35],cap:null,hair:[.15,.1,.07]};if(!police)delete col.cap;return gcBody.merge([geo,gcBody.staticGeo(col,.72,{sit:true,at:[0,y-.58,-.2]})])};
const hatch=(c,t)=>mk([[0,.32,0,1.72,.62,3.1,c],[0,.94,-.2,1.5,.55,1.8,GL],[0,1.49,-.2,1.55,.08,1.84,t],...wheels(.86,1,.6),...ends(.55,.5,1.56)]);
const sports=(c,t)=>mk([[0,.26,0,2.02,.45,4.4,c],[0,.71,-.35,1.6,.4,1.7,GL],[0,1.11,-.35,1.62,.07,1.4,t],[0,1.02,-2.05,2,.09,.42,t],[-.7,.7,-2.05,.12,.32,.12,t],[.7,.7,-2.05,.12,.32,.12,t],...wheels(1.01,1.4,.62),...ends(.65,.45,2.21)]);
const pickup=(c,t)=>mk([[0,.45,0,2.05,.6,5,c],[0,1.05,.5,1.9,.65,1.7,GL],[0,1.7,.5,1.94,.1,1.74,t],[-.97,1.05,-1.5,.12,.4,2,c],[.97,1.05,-1.5,.12,.4,2,c],[0,1.05,-2.45,1.9,.4,.12,t],...wheels(1.05,1.6,.75),...ends(.68,.7,2.51)]);
const moto=(c,kind,police)=>{const big=kind!=='mini',l=kind==='cruiser'?1.25:big?1.05:.8,p=[[0,0,.8*l,.18,big?.7:.52,big?.7:.52,K0],[0,0,-.8*l,.24,big?.7:.52,big?.7:.52,K0],[0,.45,0,.28,.3,1.3*l,K0],[0,.75,.22,big?.38:.28,.28,.6,c],[0,1.1,.62*l,.85,.07,.07,K0],[0,.92,.86*l,.22,.22,.1,LT],...rider(police?NV:c,.85)];
 if(kind==='sport')p.push([0,.7,.8,.48,.45,.3,c],[0,.85,-.8,.3,.18,.45,c]);if(kind==='cruiser')p.push([-.24,.35,-.5,.12,.12,1.2,[.8,.8,.8]],[.24,.35,-.5,.12,.12,1.2,[.8,.8,.8]]);
 if(police)p.push([-.3,.65,-.75,.22,.35,.55,W],[.3,.65,-.75,.22,.35,.55,W]);return withRider(mk(p),c,.85,police)};
const CIV=[];CC.forEach(c=>{CIV.push(hatch(c,c),sports(c,K0),pickup(c,c),moto(c,'mini'),moto(c,'std'),moto(c,'cruiser'),moto(c,'sport'))});
// police: [geometry, lamp height, lamp z, speed multiplier]
const COPS=[[moto(NV,'std',true),1.3,-.8,1.15],[pickup(NV,W),1.87,.5,.92],[sports(NV,W),1.25,-.35,1.8,1]]; // v201: 4th = patrol speed multiplier, 5th = police sports car (much faster in a chase, see SPORTCOP in 90-police-chase-plus.js and chaseStep)
window.gcNpcDress=n=>{
 if(n.cop){n.sportCop=0;if(Math.random()<.65){const[g,y,z,sp,sc2]=pick(COPS);n.m.geometry=g;n.top*=sp;if(sc2)n.sportCop=1;if(n.lr){n.lr.position.set(-.26,y,z);n.lb.position.set(.26,y,z)}}}
 else if(Math.random()<.7)n.m.geometry=pick(CIV)};
// ---- jet skis on the water
const hull=(c,police)=>withRider(mk([[0,0,0,1.1,.5,2.7,c],[0,.1,1.6,.7,.35,.6,c],[0,.5,.5,.5,.35,.5,police?W:K0],[0,.5,-.5,.5,.18,1.1,K0],[0,.9,.5,.75,.07,.07,K0]]),police?NV:[.95,.5,.1],.75,police);
const SKI=[[.95,.76,0],[.75,.1,.1],[.1,.55,.8],[.85,.85,.87]].map(c=>hull(c)),PSKI=hull(NV,true),skis=[];
const wet=(x,z)=>inWater(x,z)&&!onBridge(x,z);
function addSki(police){const px=P.position.x,pz=P.position.z;for(let i=0;i<14;i++){const a=Math.random()*6.283,d=40+Math.random()*100,x=px+Math.sin(a)*d,z=pz+Math.cos(a)*d;
 if(!wet(x,z)||!wet(x+6,z)||!wet(x-6,z))continue;const m=new THREE.Mesh(police?PSKI:pick(SKI),mat);m.rotation.order='YXZ';m.position.set(x,gH(x,z)+.15,z);sc.add(m);
 if(police){const l=new THREE.Mesh(LAMPG,LAMPR),b=new THREE.Mesh(LAMPG,LAMPB);l.position.set(-.26,1.1,.5);b.position.set(.26,1.1,.5);m.add(l,b)}
 skis.push({m,police,h:Math.random()*6.283,sp:6+Math.random()*6});return}}
setInterval(()=>{try{if(skis.filter(s=>!s.police).length<4&&Math.random()<.5)addSki(false);if(!skis.some(s=>s.police)&&Math.random()<.12)addSki(true)}catch(e){}},2000);
let last=performance.now();
(function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 try{if(paused)return;for(let i=skis.length-1;i>=0;i--){const s=skis[i],p=s.m.position,dx=P.position.x-p.x,dz=P.position.z-p.z,d=Math.hypot(dx,dz);
  if(d>220){sc.remove(s.m);skis.splice(i,1);continue}
  const hunt=s.police&&POL.wanted>0&&drv&&drv.t==='ski';let sp=s.sp;
  if(hunt){const t=Math.atan2(dx,dz);s.h+=Math.atan2(Math.sin(t-s.h),Math.cos(t-s.h))*Math.min(1,dt*2.5);sp=d<7?0:20}
  const nx=p.x+Math.sin(s.h)*sp*dt,nz=p.z+Math.cos(s.h)*sp*dt;
  if(wet(nx+Math.sin(s.h)*5,nz+Math.cos(s.h)*5)){p.x=nx;p.z=nz;p.y=gH(nx,nz)+.15}else s.h+=dt*2.5;
  s.m.rotation.y=s.h}}catch(e){}})(last);
})();
;

// #### 75-phone-menu.js
// ================= v173 PHONE MENU: the MENU is now the phone =================
// #menuPop keeps every button, listener, search box and recent chips; it is only dressed as a phone. #menuBtn is a small round phone button
// (mirrored for left-handed layout). The old v131 phone screen is the "Messages & Bank" app, moved (not copied) to the top of this phone.
(() => {
const menu=document.getElementById('menuPop'),open=document.getElementById('menuBtn');if(!menu||!open)return;
const st=document.createElement('style');st.textContent=`
#menuBtn{width:52px;height:52px;padding:0;border-radius:50%;font-size:24px;letter-spacing:0}
body.lefty #menuBtn{right:auto;left:10px;top:calc(env(safe-area-inset-top,0px) + 200px)}
#menuPop .popCard{width:min(340px,94vw);height:min(640px,90vh);max-height:90vh;overflow:auto;box-sizing:border-box;background:#0b1118;border:3px solid #6f7f90;border-radius:30px;padding:10px 12px 18px}
#menuPop .popCard h2{position:sticky;top:-10px;z-index:2;background:#0b1118;margin:0 0 8px;padding:8px 6px;font-size:15px;display:flex;justify-content:space-between;align-items:center}
#menuPop #phApps{display:flex;margin:0 0 8px}#menuPop #phApps button{flex:1;padding:12px;border:0;border-radius:16px;background:#1d5ab8;color:#fff;font-weight:800;cursor:pointer}
#menuPop .mg.open .pg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#menuPop .mg.open .pg button{border-radius:16px;min-height:62px;margin:0;padding:6px 3px;font-size:11px;overflow-wrap:anywhere}
#menuPop .mh{border-radius:14px}`;
document.head.appendChild(st);
const card=menu.querySelector('.popCard'),h=card&&card.querySelector('h2'),wallet=document.createElement('span');
if(h){if(h.firstChild&&h.firstChild.nodeType===3)h.firstChild.remove();h.prepend(wallet)}
const msg=menu.querySelector('button[data-a="phone"]'),find=document.getElementById('mnFind');
if(msg&&find){const apps=document.createElement('div');apps.id='phApps';apps.appendChild(msg);find.parentNode.insertBefore(apps,find)}
function paint(){try{const n=msg&&/\((\d+)\)/.exec(msg.textContent);open.textContent=n?'📱'+n[1]:'📱';wallet.textContent='📱 $'+Math.floor(missionReward).toLocaleString()}catch(e){}}
open.setAttribute('aria-label','Open phone');paint();setInterval(paint,1000);
open.addEventListener('click',()=>{paint();try{achEvent('stat','phone_menu',1)}catch(e){}});
// the home dot on the messages screen goes back to this phone
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#phBar [data-h]');if(!b)return;const p=document.getElementById('phPop');if(p){p.style.display='none';menu.style.display='flex'}},true);
// older tips still say MENU
const _say=window.say;if(_say)window.say=function(t,...a){return _say.call(this,typeof t==='string'?t.replace(/\bMENU\b/g,'Phone'):t,...a)};
})();
;

// #### 76-salvation.js
// ================= v174 SALVATION: share the Gospel with people on the street; they ask questions; very rarely one is saved =================
// Doctrine follows Independent Fundamental Baptist teaching (KJV): saved by grace through faith in Christ alone, not by works, baptism or a prayer's words;
// the saved are kept forever; baptism by immersion follows as obedience. A salvation is only rolled AFTER the whole Gospel is shared.
// Odds: ODDS halves with each full share in a session (about 1 in 30 sessions in total; the very first share can succeed). Stats: gospel_shared, gospel_qs, souls_saved.
(() => {
const ODDS=1/60,RANGE=4,ae=(a)=>{try{achEvent('stat',a,1)}catch(e){}},peds=()=>(window.gcNpcKit&&gcNpcKit.peds)||[];
const STEPS=[['Everyone has sinned','Romans 3:23','For all have sinned, and come short of the glory of God;'],
['Sin has a penalty','Romans 6:23','For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord.'],
['Jesus paid it, and rose again','Romans 5:8','But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.'],
['It is a free gift, not earned','Ephesians 2:8-9','For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.'],
['Believe and call on Him','Romans 10:13','For whosoever shall call upon the name of the Lord shall be saved.']];
// [question, right answer, mistaken answer]
const QS=[['Can’t I just be a good person?','Good works can’t pay for sin. Salvation is by grace through faith (Ephesians 2:8-9).','If your good outweighs your bad, you’ll be fine.'],
['Do I have to be baptized to be saved?','No. Faith in Christ saves. Baptism comes after, to obey Him and show it.','Yes, the water is what washes your sins away.'],
['Could I lose it later?','No. Jesus said of His sheep that they shall never perish (John 10:28).','Yes, if you slip up you have to earn it back.'],
['Isn’t there more than one way to God?','Jesus said He is the way, and no one comes to the Father but by Him (John 14:6).','Any sincere path gets you there.'],
['Did Jesus really rise?','Yes. He died for our sins, was buried and rose the third day (1 Corinthians 15:3-4).','It is only a picture; it doesn’t matter.'],
['I’ve done terrible things. Is it too late?','Not while you can still come to Him. Christ died for sinners (Romans 5:8).','Clean up your life first, then come.'],
['What does it mean to repent?','To turn: a change of mind about your sin and about Christ, trusting Him instead of yourself.','To punish yourself until you feel forgiven.']];
const NO=['I’ll think about it. Thank you for caring.','That’s a lot to take in.','I’m not ready, but I’m glad you told me.','Not today, thanks.','Nobody ever explained it to me like that. Let me think.'];
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
let shares=0,cur=null,asker=null,askUntil=0;
const dist=n=>n.v?0:Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z);
const free=()=>!paused&&!drv&&!window.HIN&&!(window.gcNpcKit&&gcNpcKit.POL.wanted>0);
const near=()=>{let b=null,bd=RANGE;for(const n of peds()){const d=dist(n);if(d<bd&&!(n.downT>0)){bd=d;b=n}}return b};
// small talk: [what you say, their possible replies]. A reply starting with * is an opening toward faith.
const CHAT=[['How’s your day going?',['Pretty good, thanks!','Long one. I’m worn out.','*Honestly, rough. I’ve been wondering what it’s all for.']],
['Nice weather, isn’t it?',['It sure is.','I could do with less of it!','*Days like this make me wonder who made it all.']],
['How’s work?',['Busy, but it pays the bills.','Same old, same old.','*I work all the time and still feel empty.']],
['How’s your family?',['Doing well. The kids are growing fast.','We’re all right.','*My mom passed this year. I keep wondering where she is.']],
['Do you live around here?',['Born and raised!','Just moved in.','*Just moved. I’ve been thinking about finding a church.']]];
// openings that follow helping someone: achievement stat (or 'mission') -> [who, what they say]
const AFTER={road_help:['the driver','Most people drove right past. Why did you stop?'],road_tows:['the driver','Thank you. Why go to all that trouble?'],road_gasrides:['the driver','You didn’t have to drive me. Why did you?'],
hitch_rides:['your rider','Thanks for the ride. Not many people would do that.'],hitch_meals:['the traveler','Nobody’s bought me a meal in a long time.'],
smug_deliver:['a curious neighbor','You took a real risk bringing that book. What is in it that matters so much?'],smug_visit:['a visitor at the secret church','I came with a friend. I have questions.'],
supply_runs:['a villager','You came all this way for strangers?'],mission:['someone you served','Thank you for this. Why do you do it?'],job_shift:['a coworker','Good shift. You seem different from most people here. How come?']};
const bar=document.createElement('button');bar.style.cssText='display:none;position:fixed;z-index:7;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 96px);padding:10px 16px;border-radius:20px;border:1px solid #fff9;background:#1d5ab8;color:#fff;font-weight:800;cursor:pointer';
const ui=document.createElement('div');ui.id='gospelUi';ui.style.cssText='display:none;position:fixed;z-index:9998;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);width:min(380px,94vw);max-height:70vh;overflow:auto;box-sizing:border-box;background:#14233d;color:#fff;border-radius:16px;padding:14px;font:600 14px system-ui';
document.body.append(bar,ui);
const close=()=>{ui.style.display='none';if(cur)cur.hold=Date.now()+1500;cur=null};
function show(lines,btns){ui.replaceChildren();for(const t of lines){const d=document.createElement('div');d.textContent=t;d.style.marginBottom='8px';ui.append(d)}
 for(const[t,fn]of btns){const b=document.createElement('button');b.textContent=t;b.style.cssText='display:block;width:100%;margin-top:6px;padding:10px;border:0;border-radius:10px;font:inherit;cursor:pointer;text-align:left';b.onclick=()=>{if(cur)cur.hold=Date.now()+60000;fn()};ui.append(b)}
 ui.style.display='block'}
function question(next){const[q,good,bad]=QS[Math.random()*QS.length|0];
 const answer=ok=>{ae('gospel_qs');show([ok?'You: '+good:'You pause and check your Bible, then say: '+good],[['Continue',next]])};
 const a=[[good,()=>answer(true)],[bad,()=>answer(false)]];if(Math.random()<.5)a.reverse();
 show(['They ask: “'+q+'”'],a)}
function step(i){if(i>=STEPS.length)return decide();const[title,ref,verse]=STEPS[i];
 show(['✝️ '+title+' ('+(i+1)+' of '+STEPS.length+')',ref+': “'+verse+'”'],
  [['Share this',()=>{const go=()=>step(i+1);Math.random()<.25?question(go):go()}],['Stop here kindly',close]])}
function decide(){const n=cur;if(!n)return close();n.heard=true;ae('gospel_shared');
 const p=Math.max(1/600,ODDS*Math.pow(.5,shares++));
 if(Math.random()<p){n.saved=true;ae('souls_saved');try{const k='gc_saved_'+uid();localStorage.setItem(k,(+localStorage.getItem(k)||0)+1);if(window.gcCloudSave)gcCloudSave()}catch(e){}
  try{gcSfx('ding')}catch(e){}
  show(['They are quiet for a moment, then say: “I want to be saved.”','“God, I know I’m a sinner. I believe Jesus died for my sins and rose again. I’m trusting Him alone to save me.”',
   '🎉 They have trusted Christ! You tell them the words didn’t save them, Christ did, that they are His for good, and that believer’s baptism and a Bible-believing church come next.'],[['Praise the Lord!',close]])}
 else show(['They say: “'+NO[Math.random()*NO.length|0]+'”','You planted the seed. God gives the increase.'],[['God bless you',close]])}
const share=()=>step(0);
function invite(){show(['You: “Could I tell you what Jesus did for me?”'],[['Continue',()=>Math.random()<.8?show(['“Sure, I’m listening.”'],[['✝️ Share the Gospel',share],['Another time',close]]):show(['“Not right now, but thanks.”'],[['No problem, take care',close]])]])}
function chat(){const list=CHAT.slice().sort(()=>Math.random()-.5).slice(0,3);
 show(['What do you say?'],[...list.map(([q,rs])=>[q,()=>{ae('chats');const r=rs[Math.random()*rs.length|0],open=r[0]==='*';
  show(['They say: “'+(open?r.slice(1):r)+'”'],open?[['💬 Talk about faith',invite],['Listen and keep chatting',chat],['Say goodbye',close]]:[['Keep chatting',chat],['Say goodbye',close]])}]),['✝️ Bring up faith',invite],['Say goodbye',close]])}
function talk(n){cur=n;n.hold=Date.now()+60000;
 if(n.saved)return show(['“I’m so glad you stopped to tell me!”'],[['God bless you',close]]);
 if(n.heard)return show(['“I’m still thinking about what you said.”'],[['Take your time',close]]);
 if(asker===n){asker=null;return question(()=>show(['“Tell me more.”'],[['Share the Gospel',share],['Another time',close]]))}
 if(n.v){return show(['You chat with '+n.who+'.','They say: “'+n.line+'”'],[['💬 Tell them why',invite],['Just chat',chat],['Say goodbye',close]])}
 chat()}
let after=null,afterUntil=0;
function offer(k){const a=AFTER[k];if(!a||(k==='job_shift'&&Math.random()<.5))return;after={v:true,who:a[0],line:a[1]};afterUntil=Date.now()+60000}
const _ach=window.achEvent;window.achEvent=function(n,a,b){_ach(n,a,b);try{if(n==='mission')offer('mission');else if(n==='stat')offer(a)}catch(e){}};
const ready=()=>after&&!paused&&!window.HIN&&!(window.gcNpcKit&&gcNpcKit.POL.wanted>0);
bar.onclick=()=>{if(ready()){const n=after;after=null;return talk(n)}const n=asker&&dist(asker)<12?asker:near();if(n&&free())talk(n)};
setInterval(()=>{try{
 if(cur&&!cur.v&&(!free()||dist(cur)>14))close();
 if(after&&Date.now()>afterUntil)after=null;
 if(asker&&(Date.now()>askUntil||dist(asker)>12))asker=null;
 const a=!cur&&ready()?after:null,n=a||(!cur&&free()&&(asker||near()));bar.style.display=n?'block':'none';if(n)bar.textContent=a?'💬 Talk with '+a.who:asker?'❓ Someone has a question':'💬 Talk'}catch(e){}},400);
// now and then a passer-by speaks up first
setInterval(()=>{try{if(cur||asker||!free()||Math.random()>.1)return;const n=peds().find(n=>!n.heard&&!n.saved&&dist(n)<10);if(!n)return;
 asker=n;askUntil=Date.now()+20000;n.hold=askUntil;say('❓ “Excuse me, can I ask you something about God?”')}catch(e){}},20000);
})();
;
