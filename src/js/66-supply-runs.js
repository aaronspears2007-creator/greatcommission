// ================= v132 SUPPLY RUNS: carry Bibles, food or medicine to villages that need them =================
// MENU > Church & Ministry > Supply runs (data-a="supply", window.gcSupply). Three requests a day, the same for every player that day (so friends can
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
const PN=['Pastor Daniel','Pastor Grace','Mama Ruth','Elder Samuel','Pastor Joy','Brother Peter','Sister Lydia','Pastor Mark'];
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
const fmtD=m=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m)+' m';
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
function abandon(){const d=ld();if(!d.run)return;if(!confirm('Abandon this supply run? The cargo goes back to the depot and nothing is paid.'))return;d.run=null;sv();clearMarker();tickArrow();ae('stat','supply_abandoned',1);sy('Supply run abandoned.');render()}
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
