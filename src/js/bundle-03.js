// ===== bundle-03.js: 6 game files joined in load order (09-missions-daily-weekly.js ... 14-ui-menu-controls.js). Each original file starts at its "#### file" line. =====

// #### 09-missions-daily-weekly.js
// ---------- GAME ----------

let zs=[],over=false,yaw=0,pitch=0,ph=0,zt=0;
const LIM=1e8;
const weaponGroup=new THREE.Group();cam.add(weaponGroup);weaponGroup.visible=false;
function reset(){clearVehs();insideChurch=null;P.position.set(HX+40,0,HZ+20);$('over').style.display='none';base.update(HX+40,HZ+20);detail.update(HX+40,HZ+20);bUpdate(HX+40,HZ+20);over=false;mission=null;updateMissionHud()}
const missionTypes=[
 {id:'bibles',name:'Deliver Bibles',desc:'Take a shipment of Bibles to a local church or community.'},
 {id:'missionary',name:'Transport Missionaries',desc:'Travel to the pickup point and escort missionaries to their assignment.'},
 {id:'preach',name:'Street Preaching',desc:'Reach a busy public area and hold an outreach gathering.'},
 {id:'tracts',name:'Distribute Gospel Tracts',desc:'Walk to a neighborhood and hand out 25 gospel tracts at real houses, door to door.'},
 {id:'build',name:'Build a Church',desc:'Deliver building supplies and help establish a new church.'},
 {id:'aid',name:'Humanitarian Aid',desc:'Deliver food, clean water and medical supplies to people in need.'}
];
const XMAS_M={id:'xmas',name:'Christmas Outreach',desc:'Seasonal (Dec 1\u201326): load gift bags at the church, then deliver 15 Christmas gift bags door to door at real houses.'};
const FOOD_M={id:'food',name:'Thanksgiving Food Drive',desc:'Seasonal (Nov 14\u201330): load food boxes at the church, then deliver 12 Thanksgiving food boxes door to door at real houses.'};
const EGG_M={id:'egg',name:'Easter Egg Hunt',desc:'Seasonal (the week before Easter): load Easter baskets at the church, then deliver 12 egg baskets to neighborhood families at real houses.'};
const SEAS=[[XMAS_M,I=>I.seasons.xmas],[FOOD_M,I=>I.m===11&&I.d>=14],[EGG_M,I=>I.seasons.easter]];
function xmasSync(){let I=null;try{I=window.gcDateInfo&&window.gcDateInfo()}catch(e){}if(!I)return;
 SEAS.forEach(([m,f])=>{const on=!!f(I),i=missionTypes.indexOf(m);if(on&&i<0)missionTypes.push(m);else if(!on&&i>=0){missionTypes.splice(i,1)}});
 if(selectedMission>=missionTypes.length)selectedMission=0}
window.gcCBc=(a,b)=>(document.body&&document.body.classList.contains('cb'))?b:a;window.gcCBmats=[];window.gcCBreg=(m,a,b)=>{window.gcCBmats.push([m,a,b]);if(document.body&&document.body.classList.contains('cb'))m.color.setHex(b);return m};
let selectedMission=0,mission=null,missionMarker=null,missionReward=0,insideChurch=null;
function removeMissionMarker(){if(missionMarker){sc.remove(missionMarker);missionMarker.geometry.dispose();missionMarker.material.dispose();missionMarker=null}}
function nearestChurch(){
 let best=null,bd=Infinity;
 chunks.forEach(c=>(c.churches||[]).forEach(p=>{const tx=p.doorX!==undefined?p.doorX+p.outX*2.2:p.x,tz=p.doorZ!==undefined?p.doorZ+p.outZ*2.2:p.z,d=Math.hypot(tx-P.position.x,tz-P.position.z);if(d<bd){bd=d;best={x:tx,z:tz,name:p.name||'Local church',church:p}}}));
 return best;
}
function setMissionDestination(dest){
 mission.dest=dest;removeMissionMarker();
 missionMarker=new THREE.Mesh(new THREE.ConeGeometry(3,9,8),new THREE.MeshBasicMaterial({color:gcCBc(0xffd447,0xcc79a7)}));
 missionMarker.position.set(dest.x,7,dest.z);sc.add(missionMarker);
}
function atChurchOffice(){return !!(insideChurch&&insideChurch.officeX!==undefined&&Math.hypot(insideChurch.officeX-P.position.x,insideChurch.officeZ-P.position.z)<4.2)}
// ---- Daily mission (v36): one mission type is starred each real day (same pick all day, by date). Finish it for a streak and achievements.
function gcDayKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function gcDailyId(){xmasSync();const k=gcDayKey();let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return missionTypes[h%missionTypes.length].id}
// ---- Weekly mission (v43): one of the six regular mission types is starred each real week (Monday to Sunday). Finish it for a weekly streak.
function gcWeekKey(off){const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7)-(off||0)*7);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function gcWeeklyId(){const k=gcWeekKey(0);let h=7;for(let i=0;i<k.length;i++)h=(h*37+k.charCodeAt(i))>>>0;return missionTypes[h%6].id}
const gcWKey=()=>'gc_weekly_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
function gcWeeklyState(){try{return JSON.parse(localStorage.getItem(gcWKey()))||{}}catch(e){return{}}}
function gcWeeklyDone(type){if(type.id!==gcWeeklyId())return;const o=gcWeeklyState(),k=gcWeekKey(0);if(o.last===k)return;
 o.streak=o.last===gcWeekKey(1)?(o.streak||0)+1:1;o.last=k;o.total=(o.total||0)+1;try{localStorage.setItem(gcWKey(),JSON.stringify(o))}catch(e){}
 try{achEvent('stat','weekly_done',1);achEvent('max','weekly_streak',o.streak)}catch(e){}
 setTimeout(()=>{try{banner('WEEKLY MISSION DONE','Streak: '+o.streak+' week'+(o.streak===1?'':'s')+' \u00B7 '+o.total+' total',4500)}catch(e){}},9500)}
function gcDailyState(){try{return JSON.parse(localStorage.getItem('gc_daily_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest')))||{}}catch(e){return{}}}
function gcDailySave(o){try{localStorage.setItem('gc_daily_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),JSON.stringify(o))}catch(e){}}
function gcDailyDone(type){if(type.id!==gcDailyId())return;const o=gcDailyState(),k=gcDayKey();if(o.last===k)return;
 const y=new Date();y.setDate(y.getDate()-1);const yk=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
 o.streak=o.last===yk?(o.streak||0)+1:1;o.last=k;o.total=(o.total||0)+1;gcDailySave(o);
 try{achEvent('stat','daily_done',1);achEvent('max','daily_streak',o.streak)}catch(e){}
 setTimeout(()=>{try{banner('DAILY MISSION DONE','Streak: '+o.streak+' day'+(o.streak===1?'':'s')+' · '+o.total+' total',4500)}catch(e){}},4700)}
// ---- Daily church assignments (v121): three different paid missions every day, the same three for every player that day (so friends can do them together).
// Each pays once per day; finishing all three pays a bonus. Tuning: DM_BASE (base pay per mission type), DM_BONUS (all-three bonus), the 0.9-1.25 spread in gcDMToday.
const DM_STREAK=20,DM_STREAK_MAX=7; // v125: all-three streak bonus = $40 per extra day in a row, up to 7 extra days
const DM_BASE={bibles:70,missionary:85,preach:60,tracts:80,build:130,aid:100,airlift:175,xmas:90,food:80,egg:75},DM_BONUS=100; // v126 economy: halved to sit next to the new job wages (an assignment is about as much work as a shift)
function gcDMToday(){xmasSync();const k=gcDayKey();let h=2166136261;for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)}h>>>=0;
 const rnd=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296};
 const pool=missionTypes.map(m=>m.id);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=pool[i];pool[i]=pool[j];pool[j]=t}
 const se=pool.find(id=>id==='xmas'||id==='food'||id==='egg');const ids=se?[se].concat(pool.filter(id=>id!==se)).slice(0,3):pool.slice(0,3);   // a seasonal mission, when there is one, is always among the three
 return ids.map(id=>({id,pay:Math.round((DM_BASE[id]||150)*(.9+rnd()*.35)/5)*5}))}
const gcDMKey=()=>'gc_dm_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
function gcDMState(){let o=null;try{o=JSON.parse(localStorage.getItem(gcDMKey()))}catch(e){}const k=gcDayKey();if(!o||o.day!==k||typeof o.done!=='object'||!o.done)o={day:k,done:{},all:0,ls:(o&&o.ls)||'',sk:(o&&o.sk)||0};return o}
const gcDMMul=()=>{try{return window.gcRewardMul?gcRewardMul():1}catch(e){return 1}};
function gcDMComplete(type){const list=gcDMToday(),e=list.find(x=>x.id===type.id);if(!e)return null;const o=gcDMState();if(o.done[e.id])return null;
 const mul=gcDMMul(),pay=Math.round(e.pay*mul);o.done[e.id]=pay;let bonus=0;const n=list.filter(x=>o.done[x.id]).length;let sk=0,sb=0;if(n>=3&&!o.all){o.all=1;bonus=Math.round(DM_BONUS*mul);const y=new Date();y.setDate(y.getDate()-1);const yk=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');o.sk=o.ls===yk?(o.sk||0)+1:1;o.ls=gcDayKey();sk=o.sk;sb=sk>1?Math.round(Math.min(sk-1,DM_STREAK_MAX)*DM_STREAK*mul):0;bonus+=sb}
 missionReward+=pay+bonus;try{localStorage.setItem(gcDMKey(),JSON.stringify(o));if(window.gcCloudSave)window.gcCloudSave()}catch(x){}
 try{achEvent('stat','dm_done',1);achEvent('stat','dm_money',pay+bonus);if(bonus)achEvent('stat','dm_all',1);if(sk)achEvent('max','dm_streak',sk);if(sb)achEvent('stat','dm_streakpay',sb)}catch(x){}try{if(window.cpDirty)window.cpDirty()}catch(x){}
 return{pay,bonus,n,sk,sb}}
// v126: regular (not-assigned) missions pay a little too: 35% of the base pay the first time you finish that type each day, 15% after that
function gcRegPay(type){try{if(window.gcWeekday&&gcWeekday()===6)achEvent('stat','sat_missions',1);const o=gcDMState();if(!o.reg||typeof o.reg!=='object')o.reg={};const id=type.id,c=o.reg[id]||0,mul=gcDMMul(),pay=Math.max(5,Math.round((DM_BASE[id]||150)*(c?.15:.35)*mul/5)*5);o.reg[id]=c+1;missionReward+=pay;
 try{localStorage.setItem(gcDMKey(),JSON.stringify(o));if(window.gcCloudSave)window.gcCloudSave()}catch(x){}
 try{achEvent('stat','reg_done',1);achEvent('stat','reg_money',pay)}catch(x){}try{if(window.cpDirty)window.cpDirty()}catch(x){}
 return{pay,first:!c}}catch(e){return null}}
function openMissions(){xmasSync();if(mission&&mission.steps[mission.i].t==='report'&&atChurchOffice()){completeMission();return}
 if(!atChurchOffice()){say('Visit the mission desk inside a church to manage assignments');return}
 const panel=$('missionPanel');panel.style.display='block';
 const choices=$('missionChoices');choices.innerHTML='';
 {const td=gcDMToday(),st=gcDMState(),mu=gcDMMul(),hd=(t,c)=>{const h=document.createElement('div');h.style.cssText='font-weight:800;color:'+c+';margin:4px 0 2px;font-size:13px';h.textContent=t;choices.appendChild(h)};
  hd("TODAY'S CHURCH ASSIGNMENTS \u00B7 PAID",'#ffd77a');
  td.forEach(e=>{const i=missionTypes.findIndex(m=>m.id===e.id);if(i<0)return;const dn=st.done[e.id],b=document.createElement('button');b.textContent=(dn?'\u2705 ':'\uD83D\uDCB0 ')+missionTypes[i].name+(dn?' \u00B7 paid $'+dn:' \u00B7 pays $'+Math.round(e.pay*mu));b.style.cssText='text-align:left;padding:10px;background:'+(i===selectedMission?'#286b45':dn?'#2d3a33':'#3a3a1f')+';color:white;border:1px solid #ffd77a;border-radius:7px;font-weight:700';b.onclick=()=>{selectedMission=i;openMissions()};choices.appendChild(b)});
  hd('Finish all three today for a $'+Math.round(DM_BONUS*mu)+' bonus. New assignments every day.','#cfe8d6');{const yd=new Date();yd.setDate(yd.getDate()-1);const yk=yd.getFullYear()+'-'+String(yd.getMonth()+1).padStart(2,'0')+'-'+String(yd.getDate()).padStart(2,'0'),live=st.ls===gcDayKey()||st.ls===yk,cur=live?(st.sk||0):0;hd('\uD83D\uDD25 Streak: '+cur+' day'+(cur===1?'':'s')+' in a row'+(st.all?' (today is done)':'')+'. Finish all three on back-to-back days for up to +$'+Math.round(DM_STREAK*DM_STREAK_MAX*mu)+' extra.','#ffb27a')}hd('ALL MISSIONS (volunteer work, no pay)','#9fb8a8')}
 missionTypes.forEach((m,i)=>{const b=document.createElement('button');b.textContent=(m.id===gcDailyId()?'⭐ ':'')+(m.id===gcWeeklyId()?'🌟 ':'')+m.name+(m.id===gcDailyId()?(gcDailyState().last===gcDayKey()?' · daily done':' · DAILY'):'')+(m.id===gcWeeklyId()?(gcWeeklyState().last===gcWeekKey(0)?' · weekly done':' · WEEKLY'):'');b.style.cssText='text-align:left;padding:10px;background:'+(i===selectedMission?'#286b45':'#26332e')+';color:white;border:1px solid #8fc7a1;border-radius:7px;font-weight:700';b.onclick=()=>{selectedMission=i;openMissions()};choices.appendChild(b)});
 renderChurchBtns();
 {const e=gcDMToday().find(x=>x.id===missionTypes[selectedMission].id),dn=e&&gcDMState().done[e.id];$('missionDescription').textContent=(e?(dn?'\u2705 Done today (paid $'+dn+'). ':'\uD83D\uDCB0 Pays $'+Math.round(e.pay*gcDMMul())+' today. '):'')+missionTypes[selectedMission].desc+' ('+MSTEPS[missionTypes[selectedMission].id]().length+' steps — you must complete every one.)'}
}
function renderChurchBtns(){const box=$('churchBtns');if(!box)return;box.innerHTML='';const mk=(t,bg,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='text-align:left;padding:10px;background:'+bg+';color:white;border:1px solid #8fc7a1;border-radius:7px;font-weight:700';b.onclick=fn;box.appendChild(b)};
 mk('\u26EA My churches','#5a3b7a',()=>{$('missionPanel').style.display='none';if(window.cpOpen)cpOpen()});
 const st=window.gcChurchMenuState&&gcChurchMenuState();
 if(st){mk(st.mem?'\uD83D\uDE4F Give $'+st.offer+' offering \u00B7 '+st.nm:'\u26EA Join '+st.nm,'#5a3b7a',()=>{gcChurchJoinClick();setTimeout(renderChurchBtns,50)});if(st.mem)mk('Leave this church','#444',()=>{gcChurchLeaveClick();setTimeout(renderChurchBtns,50)})}}
$('missionBtn').onclick=()=>{if(!atChurchOffice()){say('Go to the mission desk inside a church');return}openMissions()};$('closeMissions').onclick=()=>$('missionPanel').style.display='none';
// Church entrances: press E or use the on-screen button to pass through the doorway.
function closestChurchDoor(maxD=6){let best=null,bd=maxD;chunks.forEach(c=>(c.churches||[]).forEach(p=>{if(p.doorX===undefined)return;const ox=p.doorX+p.outX*1.15,oz=p.doorZ+p.outZ*1.15,d=Math.hypot(ox-P.position.x,oz-P.position.z);if(d<bd){bd=d;best=p}}));return best}
function interactChurch(){if(paused||over)return;if(drv){say('Exit your vehicle before entering a church');return}
 if(insideChurch){if(atChurchOffice()){openMissions();return}const c=insideChurch;P.position.x=c.doorX+c.outX*2.25;P.position.z=c.doorZ+c.outZ*2.25;yaw=Math.atan2(c.outX,c.outZ);insideChurch=null;$('missionBtn').style.display='none';say('You left '+(c.name||'the church'));return}
 const c=closestChurchDoor(7);if(!c){say('Walk up to a church entrance first');return}
 if(window.GCD&&c.poly&&!c._gt){GCD.gate(c.poly,()=>{c._gt=1;try{interactChurch()}finally{c._gt=0}});return}insideChurch=c;P.position.x=c.insideX;P.position.z=c.insideZ;yaw=Math.atan2(c.inX,c.inZ);pitch=0;say('Welcome to '+(c.name||'the church')+'. Find the mission office desk.')}
function updateChurchPrompt(){const mb=$('missionBtn');if(drv){mb.style.display='none';return}mb.style.display=insideChurch&&atChurchOffice()?'block':'none'}
// input
const K={};let wRun=false,lastWT=0;addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;K[e.code]=1;if(e.code==='KeyW'&&!e.repeat){const t=performance.now();if(t-lastWT<350)wRun=true;lastWT=t}
 if(e.code==='Escape')$('missionPanel').style.display='none';
 if(e.code==='KeyE'&&!e.repeat){if(!(window.gcShared&&gcShared.actNow&&gcShared.actNow())&&!mInteract()&&!(window.cpInteract&&window.cpInteract()))interactChurch()}   /* v346: a story task at this spot wins over doors, banks and shops */if(e.code==='KeyR'&&!e.repeat)toggleRun();if(e.code==='KeyF')toggleVeh();if(e.code==='KeyU'&&!e.repeat)openCustomization();if(e.code==='KeyK'&&!e.repeat&&window.openGarage)window.openGarage();if(e.code==='KeyM'&&!e.repeat)document.getElementById('menuBtn').click();if(e.code==='KeyC')spawnVeh('car');if(e.code==='KeyB')spawnVeh('moto');if(e.code==='KeyJ')spawnVeh('ski');if(e.code==='KeyP'&&!e.repeat)spawnPlane();
});addEventListener('keyup',e=>{K[e.code]=0;if(e.code==='KeyW')wRun=false});addEventListener('blur',()=>{wRun=false});
let jx=0,jz=0,jid=null;
const js=$('js'),kn=$('kn');
function jmove(e){const r=js.getBoundingClientRect(),dx=e.clientX-(r.left+55),dy=e.clientY-(r.top+55),d=Math.min(45,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);jx=Math.cos(a)*d/45;jz=Math.sin(a)*d/45;kn.style.transform=`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`}
let sprint=false,lastJT=0;
js.addEventListener('pointerdown',e=>{jid=e.pointerId;js.setPointerCapture(jid);const t=performance.now();sprint=t-lastJT<400;lastJT=t;kn.style.background=sprint?'#ffb347':'';jmove(e)});
js.addEventListener('pointermove',e=>{if(e.pointerId==jid)jmove(e)});
const jend=e=>{if(e.pointerId==jid){jid=null;jx=jz=0;sprint=false;kn.style.background='';kn.style.transform=''}};js.addEventListener('pointerup',jend);js.addEventListener('pointercancel',jend);
// Look controls: drag the world view with the mouse or a free touch pointer.
const lookPointers=new Map();window.gcZ=1;let gcPD=0;function gcZoomBy(f){window.gcZ=1} // v84: zooming is turned off (camera and page)
cv.addEventListener('wheel',e=>{e.preventDefault()},{passive:false});
// v84: block browser page zoom (pinch on iOS, ctrl+wheel, ctrl +/-/0, double-tap)
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','=','-','_','0'].includes(e.key))e.preventDefault()});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1&&!e.target.closest('#pm'))e.preventDefault()},{passive:false});
let _lt=0;document.addEventListener('touchend',e=>{const t=Date.now();if(t-_lt<350&&!e.target.closest('input,textarea,#pm'))e.preventDefault();_lt=t},{passive:false});
function beginLookPointer(e){lookPointers.set(e.pointerId,{x:e.clientX,y:e.clientY})}
function endLookPointer(e){lookPointers.delete(e.pointerId);gcPD=0}
function moveLookPointer(e){const p=lookPointers.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(lookPointers.size>=2){const a=[...lookPointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(gcPD>0&&d>0)gcZoomBy(d/gcPD);gcPD=d;return}gcPD=0;if(window.gcOrbDrag&&gcOrbDrag(dx,dy))return;yaw-=dx*.005;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*.004))}
cv.addEventListener('pointerdown',e=>{beginLookPointer(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
window.addEventListener('pointermove',moveLookPointer,{passive:true});
window.addEventListener('pointerup',endLookPointer);window.addEventListener('pointercancel',endLookPointer);
// the minimap is a map only: swallow taps so they neither move the player nor start a look drag
mini.addEventListener('pointerdown',e=>{e.stopPropagation()});
$('re').onclick=reset;
;

// #### 10-vehicles-weather-sync.js
// ---------- VEHICLES: car, motorcycle (land only) and jet ski (water only). F / ENTER button to get in or out ----------
const VS={car:{n:'Car',max:30,ac:15,br:28,drag:5,turn:2.1,rad:1.7},moto:{n:'Motorcycle',max:36,ac:22,br:30,drag:4,turn:2.8,rad:.9},ski:{n:'Jet ski',max:26,ac:13,br:16,drag:2.2,turn:2.0,rad:1},plane:{n:'Airplane',max:230,ac:20,br:32,drag:1.2,turn:.42,rad:5},
 bike:{n:'Bicycle',max:8,ac:3.4,br:9,drag:1.5,turn:3.2,rad:.6},scoot:{n:'Electric scooter',max:6.9,ac:5,br:12,drag:2.2,turn:3,rad:.6}}; // v168: bicycle (pedal energy) and electric scooter (battery, 25 km/h), see 71-bike-scooter.js
let vs=[],drv=null,pax=null,vehT=0,skiT=0,vehGate=0,vhT=0;
const vbox=(g,w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m};
function mkVeh(t,x,z,h){if(!window.__mpMk)achEvent('veh',t);const g=new THREE.Group(),body=new THREE.Group(),wh=[];g.add(body);
 const W=(r,w,px,py,pz)=>{const p=new THREE.Group();p.position.set(px,py,pz);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,12),new THREE.MeshLambertMaterial({color:0x151515}));m.rotation.z=Math.PI/2;p.add(m);body.add(p);wh.push(p)};
 const rl=(m,role,def,opt)=>{m.userData={role,def,opt};return m},gl=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:0x66ccff}));m.position.set(x,y,z);body.add(m);return rl(m,'glow',0x66ccff,'glow')};
 if(t==='car'){const cols=[0xc0392b,0x2d6cdf,0xe0b020,0xdddddd,0x2e8b57,0x2b2b2b],c=cols[Math.floor(Math.random()*cols.length)];
  rl(vbox(body,1.9,.7,4.3,0,.75,0,c),'paint',c);const gs=vbox(body,1.72,.95,2.1,0,1.575,-.25,0x9fd3f0);gs.material.transparent=true;gs.material.opacity=.3;gs.material.depthWrite=false;rl(vbox(body,1.76,.1,2.14,0,2.1,-.25,c),'accent',c);[[-.82,.75],[.82,.75],[-.82,-1.25],[.82,-1.25]].forEach(q=>rl(vbox(body,.1,.95,.1,q[0],1.575,q[1],c),'accent',c));
  [-.6,.6].forEach(o=>{rl(vbox(body,.38,.2,.1,o,.85,2.16,0xfff2b0),'light',0xfff2b0);vbox(body,.38,.18,.1,o,.85,-2.16,0xd02020)});
  vbox(body,1.94,.2,.14,0,.45,2.2,0x1c1c20);vbox(body,1.94,.2,.14,0,.45,-2.2,0x1c1c20);vbox(body,.8,.25,.05,0,.85,2.2,0x111114);vbox(body,.5,.2,.03,0,.62,-2.24,0xf2f2ea);[-1,1].forEach(o=>{rl(vbox(body,.16,.12,.26,o*1.03,1.55,.8,c),'accent',c);vbox(body,.03,.55,.03,o*.96,.9,.15,0x15151a);vbox(body,.03,.55,.03,o*.96,.9,-1.2,0x15151a);vbox(body,.04,.05,.3,o*.97,1.1,.05,0x888890)});
  [[.4,.03,1.1,0,1.12,1.6],[.4,.03,1.0,0,1.12,-1.6],[.4,.03,2.1,0,2.16,-.25]].forEach(q=>rl(vbox(body,q[0],q[1],q[2],q[3],q[4],q[5],0xffffff),'stripe',0xffffff,'stripe'));
  rl(vbox(body,1.7,.08,.5,0,1.5,-2.05,0x222222),'accent',c,'extra');[-.7,.7].forEach(o=>rl(vbox(body,.08,.35,.1,o,1.3,-2.0,0x222222),'accent',c,'extra'));gl(1.7,.05,3.8,0,.2,0);
  [[-1,1.35],[1,1.35],[-1,-1.35],[1,-1.35]].forEach(q=>W(.4,.3,q[0],.4,q[1]))}
 else if(t==='moto'){W(.4,.18,0,.4,.85);W(.4,.24,0,.4,-.85);rl(vbox(body,.25,.35,1.4,0,.75,0,0x333333),'accent',0x333333);rl(vbox(body,.32,.32,.6,0,1.02,.25,0xc0392b),'paint',0xc0392b);
  vbox(body,.3,.12,.75,0,.98,-.4,0x111111);vbox(body,.08,.75,.08,0,.75,.85,0x999999);vbox(body,.85,.07,.07,0,1.22,.65,0x111111);rl(vbox(body,.22,.22,.1,0,1.08,.98,0xfff2b0),'light',0xfff2b0);
  rl(vbox(body,.12,.02,.55,0,1.185,.25,0xffffff),'stripe',0xffffff,'stripe');[-.3,.3].forEach(o=>rl(vbox(body,.2,.3,.6,o,.72,-.55,0x333333),'accent',0x333333,'extra'));gl(.5,.05,1.6,0,.15,0)}
 else if(t==='ski'){vbox(body,1.12,.2,2.9,0,.12,0,0x222222);rl(vbox(body,1.1,.45,2.9,0,.4,0,0xf2c200),'paint',0xf2c200);rl(vbox(body,.8,.35,.9,0,.45,1.7,0xf2c200),'paint',0xf2c200);
  vbox(body,.5,.18,1.1,0,.7,-.4,0x222222);rl(vbox(body,.5,.4,.5,0,.8,.55,0xf2c200),'paint',0xf2c200);vbox(body,.75,.06,.06,0,1.08,.45,0x222222);
  rl(vbox(body,.3,.02,2.7,0,.64,0,0xffffff),'stripe',0xffffff,'stripe');rl(vbox(body,.1,.5,.7,0,.85,-1.3,0x222222),'accent',0x222222,'extra');gl(1.0,.04,2.6,0,.03,0)}
 else if(t==='bike'){W(.34,.06,0,.34,.58);W(.34,.06,0,.34,-.58);const fc=0x2d6cdf;rl(vbox(body,.06,.06,1.15,0,.62,0),'paint',fc);rl(vbox(body,.05,.5,.05,0,.6,-.55),'accent',fc);vbox(body,.05,.5,.05,0,.62,.52);
  vbox(body,.14,.05,.26,0,.88,-.22,0x111111);vbox(body,.5,.04,.04,0,.97,.5,0x222222);vbox(body,.05,.3,.05,0,.75,-.2,0x999999);vbox(body,.18,.03,.18,0,.36,-.05,0x222222);rl(vbox(body,.09,.09,.06,0,.92,.58,0xfff2b0),'light',0xfff2b0);rl(vbox(body,.04,.02,1.1,0,.655,0,0xffffff),'stripe',0xffffff,'stripe')}
 else if(t==='scoot'){W(.16,.1,0,.16,.6);W(.16,.1,0,.16,-.55);const sc2=0x22a06b;rl(vbox(body,.32,.07,1.05,0,.24,0,sc2),'paint',sc2);vbox(body,.22,.08,.55,0,.15,0,0x1b1b1f);rl(vbox(body,.06,.95,.06,0,.7,.58,sc2),'accent',sc2);vbox(body,.52,.05,.05,0,1.18,.58,0x222222);
  rl(vbox(body,.1,.08,.05,0,1.05,.64,0xfff2b0),'light',0xfff2b0);vbox(body,.12,.02,.3,0,.29,-.62,0xd02020);rl(vbox(body,.1,.01,.9,0,.285,0,0xffffff),'stripe',0xffffff,'stripe')}
 else if(t==='plane'){const white=0xe8edf2,blue=0x28618e;rl(vbox(body,1.15,1.05,9.2,0,1,0,white),'paint',white);rl(vbox(body,20,.28,2.5,0,1.05,-.15,white),'paint',white);rl(vbox(body,5,.22,1.55,0,1.05,-3.65,white),'paint',white);rl(vbox(body,1.0,.2,2.1,0,1.65,-3.5,blue),'accent',blue);rl(vbox(body,1.05,.22,1.25,0,1.05,4.35,blue),'accent',blue);rl(vbox(body,.25,1.1,.25,0,1.05,-3.9,white),'paint',white);const cp=vbox(body,1.0,1.0,2.0,0,2.0,.9,0x9fd3f0);cp.material.transparent=true;cp.material.opacity=.3;cp.material.depthWrite=false;const prop=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,2.1,10),new THREE.MeshLambertMaterial({color:0x333333}));prop.position.set(0,1,4.8);prop.rotation.z=Math.PI/2;body.add(prop);vbox(body,2.2,.22,.35,0,.35,1.6,0x333333);vbox(body,2.2,.22,.35,0,.35,-1.6,0x333333);
  rl(vbox(body,1.2,.16,6.5,0,1.15,0,0xffffff),'stripe',0xffffff,'stripe');[-1,1].forEach(q=>rl(vbox(body,.4,.4,1.6,q*9.6,1.05,-.15,blue),'accent',blue,'extra'));gl(.9,.05,6,0,.45,0)}
 const rider=man(0x4aa3ff);rider.scale.setScalar(CS);const SEAT={car:[-.42,.32,-.2,-1.45,-1.3],moto:[0,.46,-.25,-.75,-1.1],ski:[0,.26,-.4,-.5,-.9],plane:[0,.62,.9,-1.45,-1.2],bike:[0,.3,-.22,-.95,-1.2],scoot:[0,.3,-.12,-.1,-.75]}[t];
 rider.position.set(SEAT[0],SEAT[1],SEAT[2]);rider.lL.rotation.x=rider.lR.rotation.x=SEAT[3];rider.aL.rotation.x=rider.aR.rotation.x=SEAT[4];rider.visible=false;body.add(rider);
 g.rotation.order='YXZ';g.position.set(x,gH(x,z)+(t==='ski'?.1:0),z);g.rotation.y=h;sc.add(g);const v={t,g,body,wh,rider,v:0,h,vy:0,runway:null};if(window.GARAGE&&!window.__mpMk)GARAGE.look(v);if(!window.__mpMk)vs.push(v);return v}
// ---------- v59 MULTIPLAYER VEHICLES: other players' vehicles are drawn for everyone, and car + plane have a passenger seat ----------
// MSEAT: [x, y, z, leg angle, arm angle] in vehicle space. Slot 0 is the driver, the other slots are passengers (car 3, plane 1, motorcycle 1, jet ski 1).
const MSEAT={car:[[-.42,.32,-.2,-1.45,-1.3],[.42,.32,-.2,-1.45,-1.3],[-.42,.32,-1.0,-1.45,-1.3],[.42,.32,-1.0,-1.45,-1.3]],moto:[[0,.46,-.25,-.75,-1.1],[0,.46,-.82,-.75,-1.1]],ski:[[0,.26,-.4,-.5,-.9],[0,.26,-1.0,-.5,-.9]],plane:[[0,.62,.9,-1.45,-1.2],[0,.62,-.3,-1.45,-1.2]],bike:[[0,.3,-.22,-.95,-1.2]],scoot:[[0,.3,-.12,-.1,-.75]]};
function vehPaint(v){const n=performance.now();if(v._pct&&n-v._pct<2000)return v._pc;let c=null;v.g.traverse(o=>{if(c===null&&o.userData&&o.userData.role==='paint'&&o.material)c=o.material.color.getHex()});v._pc=c;v._pct=n;return c}
function paintV(v,pc){if(pc==null||!Number.isFinite(+pc))return;let pd=null;v.g.traverse(o=>{if(pd===null&&o.userData&&o.userData.role==='paint')pd=o.userData.def});v.g.traverse(o=>{const u=o.userData;if(u&&o.material&&(u.role==='paint'||(u.role==='accent'&&u.def===pd)))o.material.color.setHex(+pc)})}
function mkRemoteVeh(t,pc,lk){window.__mpMk=true;let v;try{v=mkVeh(t,0,0,0)}finally{window.__mpMk=false}v.rider.visible=false;
 try{if(Array.isArray(lk)&&lk[0]&&window.gcApplyModel)gcApplyModel(v,lk[0])}catch(e){}
 paintV(v,pc);try{if(Array.isArray(lk)&&window.GARAGE&&GARAGE.lookRemote)GARAGE.lookRemote(v,lk,pc)}catch(e){}return v}
// the players riding with this driver, sorted by id (the seat is the position in this list; if the vehicle is over-full the highest ids lose out)
function ridersOf(did){const a=[];if(pax&&pax.id===did)a.push(MP_ID);for(const [id,r] of remotePlayers){if(r.data&&r.data.ride===did)a.push(id)}return a.sort()}
function mpFindRide(){if(!mpConnected||pax||drv||gcJailed())return null;let best=null,bd=6.5;
 for(const [id,r] of remotePlayers){const d=r.data;if(!d||!d.veh||!r.vv||!r.sm)continue;const t=d.veh.t;if(!MSEAT[t]||MSEAT[t].length<2)continue;
  if(Math.abs(+d.veh.v||0)>(t==='plane'?2:3)||(+d.veh.y||0)>1.5)continue;if(ridersOf(id).length>=MSEAT[t].length-1)continue;
  const dd=Math.hypot(r.sm.x-P.position.x,r.sm.z-P.position.z);if(dd<bd){bd=dd;best=id}}return best}
function boardPax(id){const r=remotePlayers.get(id);if(!r)return;pax={id};P.visible=false;weaponGroup.visible=false;$('reticle').style.display='none';try{gcSfx('door')}catch(e){}
 P.position.set(r.sm.x,r.sm.y,r.sm.z);say('You are riding with '+((r.data&&r.data.name)||'another player')+'. Press F to get out once it has stopped.');
 achEvent('stat','rides_taken',1);if(r.data.veh&&r.data.veh.t==='plane')achEvent('stat','shared_flights',1)}
function ejectPax(msg){const r=pax&&remotePlayers.get(pax.id),sm=r&&r.sm?r.sm:{x:P.position.x,z:P.position.z,h:yaw};let spot=null;
 for(const rr of[2.8,4.5,7,11]){for(let a=0;a<8&&!spot;a++){const an=sm.h+Math.PI/2+a*Math.PI/4,x=sm.x+Math.sin(an)*rr,z=sm.z+Math.cos(an)*rr;if(!blocked(x,z,.7)&&!inWater(x,z))spot=[x,z]}if(spot)break}
 if(!spot)spot=[sm.x,sm.z];try{gcSfx('door')}catch(e){}P.position.set(spot[0],0,spot[1]);pax=null;P.visible=thirdPerson;pitch=0;weaponGroup.visible=false;$('reticle').style.display=thirdPerson?'none':'block';if(msg)say(msg)}
function leavePax(){const r=pax&&remotePlayers.get(pax.id),v=r&&r.data&&r.data.veh;if(v&&((v.t==='plane'&&(+v.y>1.5||Math.abs(+v.v)>2))||(v.t!=='plane'&&Math.abs(+v.v)>3))){say(v.t==='plane'?'Wait until the airplane has landed and stopped':'Wait until the car has stopped');return}ejectPax('')}
function paxStep(){const r=remotePlayers.get(pax.id),d=r&&r.data;
 if(!r||!d||!d.veh||!r.sm||!MSEAT[d.veh.t]||MSEAT[d.veh.t].length<2){ejectPax('The driver got out');return}
 {const ix=ridersOf(pax.id).indexOf(MP_ID);if(ix<0||ix>=MSEAT[d.veh.t].length-1){ejectPax('That vehicle is full');return}}
 P.position.set(r.sm.x,r.sm.y,r.sm.z)}
function paxView(){const r=pax&&remotePlayers.get(pax.id);if(!r||!r.sm||!r.data.veh)return null;return{h:r.sm.h,t:r.data.veh.t,g:{position:P.position}}}
// ---------- v60 WEATHER SYNC: on Auto weather you follow the lowest-id player within 30 km, so nearby players share one sky ----------
function mpWxHost(){if(!mpConnected)return null;let key=null,hid=MP_ID;
 for(const [id,r] of remotePlayers){const d=r.data;if(!d||typeof d.wxk!=='string'||!WX[d.wxk]||!(id<hid))continue;
  if(Math.hypot(lx(+d.lon)-P.position.x,lz(+d.lat)-P.position.z)>30000)continue;hid=id;key=d.wxk}
 return key}
function killVeh(v){sc.remove(v.g);if(v.runway)sc.remove(v.runway);v.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
function clearVehs(){drv=null;weaponGroup.visible=false;$('reticle').style.display=thirdPerson?'none':'block';vs.forEach(killVeh);vs=[];vehGate=0}
const vdist=v=>Math.hypot(v.g.position.x-P.position.x,v.g.position.z-P.position.z);
const compass=v=>['N','NE','E','SE','S','SW','W','NW'][(Math.round(Math.atan2(v.g.position.x-P.position.x,-(v.g.position.z-P.position.z))/(Math.PI/4))+8)%8];
const chDone=(x,z)=>{const c=chunks.get(Math.floor(x/CH)+'_'+Math.floor(z/CH));return !!(c&&c.done)};
function landSpot(cx,cz,r0,r1,rad){for(let i=0;i<30;i++){const a=Math.random()*6.283,d=r0+Math.random()*(r1-r0),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
 if(!blocked(x,z,rad+.8)&&!inWater(x,z)&&!inWater(x+rad,z)&&!inWater(x-rad,z)&&!inWater(x,z+rad)&&!inWater(x,z-rad))return[x,z]}return null}
function waterSpot(){let best=null,bd=1e9;const ok=(x,z)=>{for(const[dx,dz]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]])if(!inWater(x+dx,z+dz)||hit(x+dx,z+dz))return false;return true};
 chunks.forEach(c=>(c.wpolys||[]).forEach(p=>{const cand=[[(p.x0+p.x1)/2,(p.z0+p.z1)/2],[p.x0*.75+p.x1*.25,p.z0*.75+p.z1*.25],[p.x0*.25+p.x1*.75,p.z0*.25+p.z1*.75],[p.x0*.75+p.x1*.25,p.z0*.25+p.z1*.75],[p.x0*.25+p.x1*.75,p.z0*.75+p.z1*.25]];
  let sx=0,sz=0;const n=p.pts.length/2;for(let i=0;i<p.pts.length;i+=2){sx+=p.pts[i];sz+=p.pts[i+1]}cand.push([sx/n,sz/n]);
  for(const[x,z]of cand){const d=Math.hypot(x-P.position.x,z-P.position.z);if(d<bd&&d<700&&ok(x,z)){bd=d;best=[x,z]}}}));return best}
// player-triggered spawning (buttons or C / B / J): car and motorcycle appear on land in front of you, the jet ski on the nearest water
const wOK=(x,z)=>{for(const[dx,dz]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]])if(!inWater(x+dx,z+dz)||hit(x+dx,z+dz))return false;return true};
const lOK=(x,z,r)=>!blocked(x,z,r+.8)&&!inWater(x,z)&&!inWater(x+r,z)&&!inWater(x-r,z)&&!inWater(x,z+r)&&!inWater(x,z-r);
function say(t){const m=$('msg');m.textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>{m.textContent=''},2600)}
function cleanVeh(dt){vehT-=dt;if(vehT>0)return;vehT=2;vs=vs.filter(v=>{if(v!==drv&&vdist(v)>1500){killVeh(v);return false}return true})}
function nearestAirportRunway(){let best=null,bd=Infinity;chunks.forEach(c=>(c.airports||[]).forEach(a=>{const dx=a.x2-a.x1,dz=a.z2-a.z1,l2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((P.position.x-a.x1)*dx+(P.position.z-a.z1)*dz)/(l2||1))),x=a.x1+t*dx,z=a.z1+t*dz,d=Math.hypot(P.position.x-x,P.position.z-z);if(d<bd){bd=d;best={...a,nearX:x,nearZ:z,dist:d}}}));return best}
function spawnPlane(){if(paused||over)return;if(window.gcPlaneGate&&!gcPlaneGate())return;if(drv){say('Exit your current vehicle first');return}const a=nearestAirportRunway();if(!a||a.dist>220){say('You can only get an airplane at an airport. Go to a mapped airport runway.');return}if(a.length<350){say('This runway is too short for the airplane');return}vs=vs.filter(v=>{if(v.t==='plane'&&v!==drv){killVeh(v);return false}return true});const d1=Math.hypot(P.position.x-a.x1,P.position.z-a.z1),d2=Math.hypot(P.position.x-a.x2,P.position.z-a.z2),forward=d1<d2,dx=a.x2-a.x1,dz=a.z2-a.z1,h=forward?Math.atan2(dx,dz):Math.atan2(-dx,-dz),ux=Math.sin(h),uz=Math.cos(h),startX=(forward?a.x1:a.x2)+ux*24,startZ=(forward?a.z1:a.z2)+uz*24;const v=mkVeh('plane',startX,startZ,h);v.g.position.y=gH(startX,startZ);const runway=new THREE.Mesh(new THREE.BoxGeometry(a.width,.12,a.length),new THREE.MeshLambertMaterial({color:0x34383c}));{const h1=gH(a.x1,a.z1),h2=gH(a.x2,a.z2);runway.position.set((a.x1+a.x2)/2,(h1+h2)/2+.02,(a.z1+a.z2)/2);runway.rotation.order='YXZ';runway.rotation.y=Math.atan2(dx,dz);runway.rotation.x=-Math.atan2(h2-h1,a.length)}sc.add(runway);v.runway=runway;enterVeh(v);say('Airplane ready on '+a.name+'. W accelerate · Space take off / climb · Ctrl descend · A/D steer');}
function spawnVeh(t){if(paused||over)return;if(gcJailed()){say('⛓️ No vehicles while you\'re in jail.');return}if(drv){say('Exit first (F)');return}
 const S=VS[t],px=P.position.x,pz=P.position.z;let s=null;
 const front=ok=>{for(const d of[5,7,10,14,20,30,45])for(const o of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4]){const a=yaw+o,x=px+Math.sin(a)*d,z=pz+Math.cos(a)*d;if(ok(x,z))return[x,z]}return null};
 if(t==='ski'){s=front(wOK)||waterSpot();if(!s){say('No water found nearby (map may still be loading)');return}}
 else{s=front((x,z)=>lOK(x,z,S.rad))||landSpot(px,pz,3,30,S.rad);if(!s){say('No room to spawn here');return}}
 vs=vs.filter(v=>{if(v.t===t&&v!==drv){killVeh(v);return false}return true});
 const v=mkVeh(t,s[0],s[1],yaw+Math.PI/2),d=Math.hypot(s[0]-px,s[1]-pz);
 if(d<16)enterVeh(v);else say(S.n+' spawned '+gcDist(d)+' '+compass(v)+' (dot on the minimap)')}
['car','moto','ski'].forEach((t,i)=>$(['spC','spB','spS'][i]).addEventListener('click',()=>spawnVeh(t)));$('spP').addEventListener('click',spawnPlane);
function enterVeh(v){achEvent('enter');try{gcSfx('door')}catch(e){};drv=v;P.visible=false;P.position.x=v.g.position.x;P.position.y=v.g.position.y;P.position.z=v.g.position.z;weaponGroup.visible=false;$('reticle').style.display='none';syncRider(v.rider);v.rider.visible=true}
function exitVeh(){try{gcSfx('door')}catch(e){};const v=drv;if(!v)return;const c=v.g.position;let spot=null;
 for(const rr of[2.8,4.5,7,11]){for(let a=0;a<8&&!spot;a++){const an=v.h+Math.PI/2+a*Math.PI/4,x=c.x+Math.sin(an)*rr,z=c.z+Math.cos(an)*rr;if(!blocked(x,z,.7)&&!inWater(x,z))spot=[x,z]}if(spot)break}
 if(!spot)for(const rr of[2.8,4.5,7]){for(let a=0;a<8&&!spot;a++){const an=v.h+Math.PI/2+a*Math.PI/4,x=c.x+Math.sin(an)*rr,z=c.z+Math.cos(an)*rr;if(!blocked(x,z,.7))spot=[x,z]}if(spot)break}
 if(!spot)spot=[c.x,c.z];
 P.position.x=spot[0];P.position.y=gH(spot[0],spot[1]);P.position.z=spot[1];v.v=0;v.rider.visible=false;v.body.rotation.z=0;drv=null;P.visible=thirdPerson;pitch=0;
 weaponGroup.visible=false;$('reticle').style.display=thirdPerson?'none':'block'}
function toggleVeh(){if(paused||over)return;if(pax){leavePax();return}if(drv){if(drv.t==='plane'&&(agl(drv)>1.5||Math.abs(drv.v)>2)){say('Land and stop the airplane before exiting');return}exitVeh();return}let b=null,bd=5.5;vs.forEach(v=>{if(v.crashed)return;const d=vdist(v);if(d<bd){bd=d;b=v}});if(b)enterVeh(b);else{const id=mpFindRide();if(id)boardPax(id)}}
$('vehBtn').addEventListener('click',toggleVeh);
const dry=(x,z)=>!inWater(x,z)||onBridge(x,z);
function driveStep(dt,f,r){const v=drv,S=window.GARAGE?GARAGE.eff(v.t):VS[v.t],g=v.g,bst=(K.ShiftLeft||sprint||(wRun&&K.KeyW))?1.25:1,mx=S.max*bst*(window.gcOffRoad?gcOffRoad(v):1),tr=window.gcTraction?gcTraction(v):1;if(v.t==='plane'){flightStep(dt,f,r);return}f=Math.max(-1,Math.min(1,f));r=Math.max(-1,Math.min(1,r));if(window.gcFuelUse)f=gcFuelUse(v,dt,f);
 if(f>.05){if(v.v<-.5)v.v+=S.br*dt*(.4+.6*tr);else v.v+=S.ac*bst*f*dt*(.5+.5*tr)*Math.max(0,1-Math.max(0,v.v)/mx)}
 else if(f<-.05){if(v.v>.5)v.v-=S.br*dt*(.4+.6*tr);else v.v-=S.ac*.5*-f*dt*Math.max(0,1-Math.max(0,-v.v)/(S.max*.3))}
 else v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),S.drag*dt);
 if(K.Space)v.v*=Math.exp(-3.5*(.4+.6*tr)*dt);
 if(v.v>mx)v.v-=Math.min(v.v-mx,20*dt);
 v.v=Math.max(-S.max*.3,v.v);
 if(ELEV0!==null&&Math.abs(v.v)>.5&&v.t!=='ski'){const sl=gSlope(g.position.x,g.position.z,Math.sin(v.h),Math.cos(v.h));v.v-=Math.max(-.35,Math.min(.35,sl))*6*dt}
 const sf=Math.max(-1,Math.min(1,v.v/5))/(1+Math.abs(v.v)/S.max*.9);v.h-=r*S.turn*sf*dt*(.45+.55*tr);
 const sh=Math.sin(v.h),ch=Math.cos(v.h),ok=(x,z)=>v.t==='ski'?(inWater(x,z)&&inWater(x+sh*1.6,z+ch*1.6)&&!hit(x,z)):(!blocked(x,z,S.rad)&&dry(x,z)&&dry(x+sh*S.rad*1.2,z+ch*S.rad*1.2));
 const ox=g.position.x,oz=g.position.z,mh=window.gcSlide?gcSlide(v,dt):v.h,dx=Math.sin(mh)*v.v*dt,dz=Math.cos(mh)*v.v*dt,was=!ok(ox,oz),wetBlock=v.t==='ski'?(inWater(ox,oz)&&!inWater(ox+dx,oz+dz)):(dry(ox,oz)&&!dry(ox+dx,oz+dz)); /* v212: only jet skis go on water, and jet skis stay on water */
 if(!wetBlock&&(was||ok(ox+dx,oz+dz))){g.position.x=ox+dx;g.position.z=oz+dz}
 else if(ok(ox+dx,oz)){g.position.x=ox+dx*.7;v.v*=.98}
 else if(ok(ox,oz+dz)){g.position.z=oz+dz*.7;v.v*=.98}
 else{const s=Math.abs(v.v);if(s>1)v.v*=-.3}
 g.position.x=Math.max(-LIM,Math.min(LIM,g.position.x));g.position.z=Math.max(-LIM,Math.min(LIM,g.position.z));
 g.rotation.y=v.h;const sp=Math.abs(v.v);
 v.wh.forEach(w=>w.rotation.x+=v.v*dt/.4);
 const lean=(v.t==='moto'||v.t==='bike'||v.t==='scoot')?r*.4*Math.min(1,sp/10):v.t==='ski'?r*.18*Math.min(1,sp/10):r*.03*Math.min(1,sp/12);
 v.body.rotation.z+=(lean-v.body.rotation.z)*Math.min(1,dt*8);
 if(v.t==='ski'){v.body.position.y=Math.sin(performance.now()/300)*.05;v.body.rotation.x=-.1*v.v/S.max}
 {const gy=gH(g.position.x,g.position.z);g.position.y=gy+(v.t==='ski'?.1:0);P.position.y=g.position.y;if(ELEV0!==null&&v.t!=='ski'){const sl=gSlope(g.position.x,g.position.z,sh,ch);g.rotation.x+=(-Math.atan(sl)-g.rotation.x)*Math.min(1,dt*6)}}
 P.position.x=g.position.x;P.position.z=g.position.z;
}
function flightStep(dt,f,r){const v=drv,g=v.g,S=window.GARAGE?GARAGE.eff('plane'):VS.plane;f=Math.max(-1,Math.min(1,f));r=Math.max(-1,Math.min(1,r));if(window.gcFuelUse)f=gcFuelUse(v,dt,f);
 if(f>0)v.v=Math.min(S.max,v.v+S.ac*f*dt);else if(f<0)v.v=Math.max(0,v.v+S.br*f*dt);else v.v=Math.max(0,v.v-1.0*dt);
 v.h-=r*S.turn*Math.min(3.3,Math.max(.25,v.v/35))*dt;const tb=wxCur.storm*.9+wxCur.rain*.25,gy=gH(g.position.x,g.position.z),airborne=g.position.y>gy+1.2;
 if(airborne){
  if(K.Space)v.vy=Math.min(36,v.vy+15*dt);else if(K.ControlLeft||K.ControlRight)v.vy=Math.max(-24,v.vy-14*dt);else v.vy+=(0-v.vy)*Math.min(1,dt*.8);
  if(v.v<30)v.vy-=(30-v.v)*.5*dt;
  if(tb>0){v.vy+=(Math.random()-.5)*tb*28*dt;v.body.rotation.z+=(Math.random()-.5)*tb*.05}
  const ny=g.position.y+v.vy*dt;
  if(ny<=gy+1.2){const sl=gSlope(g.position.x,g.position.z,Math.sin(v.h),Math.cos(v.h));if(v.vy<-9||v.v>150||(sl>.3&&v.v>45)){crashPlane(v,sl>.3&&v.v>45?'Flew into a mountain':v.vy<-9?'Hit the ground too hard':'Landing too fast');return}
   if(inWater(g.position.x,g.position.z)&&!onBridge(g.position.x,g.position.z)){crashPlane(v,'Ditched in the water');return}
   g.position.y=gy+1.2;v.vy=0}else g.position.y=ny;
  v.body.rotation.x=-(v.vy/36)*.22;
  if(g.position.y-gy<80&&v.vy<-9){warnT-=dt;if(warnT<=0){say('PULL UP! PULL UP!');warnT=1.2}}
 }else{g.position.y=gy;v.vy=0;v.body.rotation.x=0;
  if(inWater(g.position.x,g.position.z)&&!onBridge(g.position.x,g.position.z)){crashPlane(v,'Rolled into the water');return}
  if(v.v>42&&K.Space){v.vy=7;g.position.y=gy+1.3;say('Takeoff! You are airborne.')}}
 g.position.x+=Math.sin(v.h)*v.v*dt;g.position.z+=Math.cos(v.h)*v.v*dt;
 const sh=structH(g.position.x,g.position.z);if(sh>0&&g.position.y<sh+1.2){crashPlane(v,'Flew into a building');return}
 if(!airborne&&v.v>6&&blocked(g.position.x,g.position.z,2)){crashPlane(v,'Hit an obstacle');return}
 g.rotation.y=v.h;v.body.rotation.z+=(r*.06-v.body.rotation.z)*Math.min(1,dt*3);P.position.x=g.position.x;P.position.y=g.position.y;P.position.z=g.position.z}
function chaseCam(dt,vv){const v=vv||drv;let d=v.h-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=d*Math.min(1,dt*3.5);pitch+=(-.2-pitch)*Math.min(1,dt*3);
 const back=v.t==='plane'?24:v.t==='car'?8:6.5,x=P.position.x,z=P.position.z,alt=v.g.position.y;cam.position.set(x-Math.sin(yaw)*back,alt+(v.t==='plane'?10:3.4),z-Math.cos(yaw)*back);cam.lookAt(x+Math.sin(yaw)*4,alt+(v.t==='plane'?2:1.4),z+Math.cos(yaw)*4)}
function vehHud(dt){cleanVeh(dt);vhT-=dt;const b=$('vehBtn');let near=null,nd=5.5;if(!drv)vs.forEach(v=>{if(v.crashed)return;const d=vdist(v);if(d<nd){nd=d;near=v}});
 const rideId=(!drv&&!pax&&!near)?mpFindRide():null;b.style.display=(drv||near||pax||rideId)?'block':'none';if(drv)b.textContent='EXIT '+VS[drv.t].n.toUpperCase();else if(pax)b.textContent='GET OUT';else if(near)b.textContent='ENTER '+VS[near.t].n.toUpperCase();else if(rideId){const rr=remotePlayers.get(rideId);b.textContent='RIDE WITH '+String((rr.data&&rr.data.name)||'PLAYER').toUpperCase().slice(0,14)}
 if(vhT>0)return;vhT=.3;
 if(drv){$('veh').textContent=VS[drv.t].n+' Lv'+(window.GARAGE?GARAGE.lv(drv.t):1)+': '+gcSpd(drv.v)+' \u00b7 F exit \u00b7 Shift boost \u00b7 Space/FIRE brake'}
 else if(pax){$('veh').textContent='Riding with another player \u00b7 F to get out once stopped'}
 else{const out=[];['car','moto','ski','bike','scoot'].forEach(t=>{let bd=1e9,bv=null;vs.forEach(v=>{if(v.t===t){const d=vdist(v);if(d<bd){bd=d;bv=v}}});if(bv)out.push(VS[t].n+' '+Math.round(bd)+'m '+compass(bv))});$('veh').textContent=out.length?out.join(' \u00b7 ')+' \u00b7 F to enter':''}}

;

// #### 11-teleport-ui.js
// ---------- TELEPORT UI: search, quick places, map picker ----------
const CITIES=[['Chicago Loop',41.8827,-87.6233],['New York - Times Square',40.758,-73.9855],['Los Angeles - Downtown',34.0522,-118.2437],['London - Big Ben',51.5007,-.1246],['Paris - Eiffel Tower',48.8584,2.2945],['Tokyo - Shibuya',35.6595,139.7005],['Sydney Opera House',-33.8568,151.2153],['Rome - Colosseum',41.8902,12.4922],['Jerusalem - Old City',31.7781,35.2354],['Nairobi - City Centre',-1.2864,36.8172],['Rio - Copacabana',-22.9711,-43.1822],['Grand Canyon',36.0544,-112.1401],['Dubai - Burj Khalifa',25.1972,55.2744],['Giza Pyramids',29.9792,31.1342],['Golden Gate Bridge',37.8199,-122.4783],['Singapore - Marina Bay',1.2834,103.8607],['Cape Town',-33.9628,18.4098],['Mount Rushmore',43.8791,-103.4591],['Wonder - Great Wall (Badaling)',40.3547,116.0170],['Wonder - Petra Treasury',30.3216,35.4513],['Wonder - Christ the Redeemer',-22.9519,-43.2105],['Wonder - Machu Picchu',-13.1631,-72.5450],['Wonder - Chichen Itza',20.6843,-88.5678],['Wonder - Colosseum',41.8902,12.4922],['Wonder - Taj Mahal',27.1751,78.0421]];
// Startup menu and teleport quick places share the same verified world-location list.
const startChoices=$('startChoices');CITIES.slice(0,10).forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=c[0]+'<small>Start exploring here</small>';b.onclick=()=>startAt(c[1],c[2]);startChoices.appendChild(b)});
function startAt(lat,lon){$('startMenu').style.display='none';teleport(lat,lon);connectMultiplayer();$('msg').textContent='Welcome! Your world is loading.';setTimeout(()=>$('msg').textContent='',2600)}
$('startMyLocation').onclick=()=>{if(!navigator.geolocation){$('startError').textContent='Location services are not available in this browser.';return}$('startError').textContent='Finding your location...';navigator.geolocation.getCurrentPosition(p=>startAt(p.coords.latitude,p.coords.longitude),()=>{$('startError').textContent='Could not get your location. Choose a listed location instead.'},{enableHighAccuracy:false,timeout:10000})};
$('startRandom').onclick=()=>{const c=CITIES[Math.floor(Math.random()*CITIES.length)];startAt(c[1],c[2])};
// v144: TELEPORT HOME on the start screen: your Home point (Phone > Set home here) if you set one, otherwise the house you bought most recently
const startHome=$('startHome');
function homeSpot(){const id=(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
 try{const v=JSON.parse(localStorage.getItem('gc_home_'+id));if(Array.isArray(v)&&isFinite(+v[0])&&isFinite(+v[1])&&(+v[0]||+v[1]))return{lat:+v[0],lon:+v[1],what:'Your Home point'}}catch(e){}
 try{const o=JSON.parse(localStorage.getItem('gc_houses_'+id)||'{}')||{};let b=null;for(const k in o){const q=k.split(',').map(Number);if(q.length!==2||!isFinite(q[0])||!isFinite(q[1]))continue;const t=(o[k]&&o[k].t)||0;if(!b||t>=b.t)b={t,lat:q[0]/20000,lon:q[1]/20000}}if(b)return{lat:b.lat,lon:b.lon,what:'Your house'}}catch(e){}
 return null}
function homeRefresh(){const h=homeSpot();startHome.disabled=!h;startHome.style.opacity=h?'1':'.5';startHome.innerHTML='🏠 TELEPORT HOME<small style="display:block;color:#c5d9ce;font-weight:500;margin-top:3px;font-size:11px">'+(h?h.what+' is waiting':'Buy a house or set a home point first')+'</small>'}
startHome.onclick=()=>{const h=homeSpot();if(!h){$('startError').textContent='No home yet. Buy a house or use Phone > Set home here, then it will show up here.';return}try{achEvent('stat','home_starts',1)}catch(e){}startAt(h.lat,h.lon)};
homeRefresh();(function hr_(){if($('startMenu').style.display==='none')return;homeRefresh();setTimeout(hr_,1500)})();
$('startSearch').onclick=async()=>{const q=$('startPlace').value.trim();if(!q){$('startError').textContent='Enter a city, landmark, or address.';return}$('startError').textContent='Searching for location...';try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=en&q='+encodeURIComponent(q)),j=await r.json();if(!j.length){$('startError').textContent='No matching place found. Try another search.';return}startAt(+j[0].lat,+j[0].lon)}catch(e){$('startError').textContent='Search failed. Check your internet connection.'}};
$('startPlace').addEventListener('keydown',e=>{if(e.key==='Enter')$('startSearch').click()});
const ov=$('tpo'),pmc=$('pm'),px=pmc.getContext('2d'),timg=new Map(),ptr=new Map();let pv={lat:LAT0,lon:LON0,z:11},pdist=0,wt=0;
function chip(t,f){const b=document.createElement('button');b.textContent=t;b.onclick=f;$('chips').appendChild(b)}
chip('My location',()=>{if(!navigator.geolocation){$('pc').textContent='Location not available';return}navigator.geolocation.getCurrentPosition(p=>teleport(p.coords.latitude,p.coords.longitude),()=>{$('pc').textContent='Could not get your location'})});
chip('Random place',()=>{const c=CITIES[Math.floor(Math.random()*CITIES.length)];teleport(c[1],c[2])});
CITIES.forEach(c=>chip(c[0],()=>teleport(c[1],c[2])));
const TU=(z,x,y)=>'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/'+z+'/'+y+'/'+x;
function pdraw(){const d=Math.min(2,devicePixelRatio||1),w=pmc.clientWidth,h=pmc.clientHeight;pmc.width=w*d;pmc.height=h*d;px.setTransform(d,0,0,d,0,0);px.fillStyle='#bcc6d6';px.fillRect(0,0,w,h);
const z=pv.z,n=2**z,T=256,cx=nx(pv.lon)*n*T,cy=ny(pv.lat)*n*T;
for(let ty=Math.floor((cy-h/2)/T);ty<=Math.floor((cy+h/2)/T);ty++)for(let tx=Math.floor((cx-w/2)/T);tx<=Math.floor((cx+w/2)/T);tx++){if(ty<0||ty>=n)continue;
const xx=((tx%n)+n)%n,k=z+'/'+xx+'/'+ty;let im=timg.get(k);
if(!im){im=new Image();im.onload=()=>{if(ov.style.display==='flex')pdraw()};im.src=TU(z,xx,ty);timg.set(k,im);if(timg.size>300)timg.delete(timg.keys().next().value)}
if(im.complete&&im.naturalWidth)px.drawImage(im,Math.round(tx*T-cx+w/2),Math.round(ty*T-cy+h/2),T,T)}
$('pc').textContent=pv.lat.toFixed(4)+', '+pv.lon.toFixed(4)+'  (zoom '+pv.z+')'}
function ppan(dx,dy){const n=2**pv.z*256;let cx=nx(pv.lon)*n-dx,cy=Math.max(0,Math.min(n,ny(pv.lat)*n-dy));pv.lon=(((cx/n*360-180)+540)%360)-180;pv.lat=Math.atan(Math.sinh(Math.PI*(1-2*cy/n)))/RAD}
function pzoom(d){pv.z=Math.max(2,Math.min(18,pv.z+d));pdraw()}
pmc.addEventListener('pointerdown',e=>{pmc.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptr.size==2){const a=[...ptr.values()];pdist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}});
pmc.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;
if(ptr.size==1){ppan(dx,dy);pdraw()}else if(ptr.size==2){const a=[...ptr.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pdist&&d/pdist>1.5){pdist=d;pzoom(1)}else if(pdist&&d/pdist<.67){pdist=d;pzoom(-1)}}});
const pend=e=>{ptr.delete(e.pointerId);pdist=0};pmc.addEventListener('pointerup',pend);pmc.addEventListener('pointercancel',pend);
pmc.addEventListener('wheel',e=>{e.preventDefault();const t=performance.now();if(t-wt>120){wt=t;pzoom(e.deltaY<0?1:-1)}},{passive:false});
function openTp(){const ll=toLL(P.position.x,P.position.z);pv={lat:ll[0],lon:ll[1],z:11};paused=true;ov.style.display='flex';$('res').innerHTML='';requestAnimationFrame(pdraw)}
function hideTp(){ov.style.display='none';paused=false;jx=jz=0}
$('tp').onclick=()=>{};$('qx').onclick=hideTp;$('zi').onclick=()=>pzoom(1);$('zo').onclick=()=>pzoom(-1);$('pg').onclick=()=>teleport(pv.lat,pv.lon);
addEventListener('resize',()=>{if(ov.style.display==='flex')pdraw()});
async function doSearch(){const v=$('q').value.trim(),R_=$('res');if(!v)return;const m=v.match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);if(m){const a=+m[1],b=+m[2];if(Math.abs(a)>90||Math.abs(b)>180){R_.textContent='Latitude must be -90..90 and longitude -180..180';return}teleport(a,b);return}
R_.textContent='Searching...';
try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&accept-language=en&q='+encodeURIComponent(v)),j=await r.json();R_.textContent='';if(!j.length){R_.textContent='No results';return}
j.forEach(o=>{const b=document.createElement('button');b.textContent=o.display_name;b.onclick=()=>teleport(+o.lat,+o.lon);R_.appendChild(b)})}catch(x){R_.textContent='Search failed - check your connection'}}
$('qg').onclick=doSearch;$('q').addEventListener('keydown',e=>{if(e.key==='Enter')doSearch()});
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
function drawMini(){const s=130/WIN;mc.fillStyle='#1b2a1b';mc.fillRect(0,0,130,130);
base.tiles.forEach(t=>{if(!t.mesh)return;const w=base.size*s;mc.drawImage(t.mesh.material.map.image,(t.mesh.position.x-P.position.x)*s+65-w/2,(t.mesh.position.z-P.position.z)*s+65-w/2,w,w)});
mc.fillStyle='#f00';
const cbm=document.body&&document.body.classList.contains('cb');vs.forEach(v=>{const px=(v.g.position.x-P.position.x)*s+65,pz=(v.g.position.z-P.position.z)*s+65;if(cbm&&v.t==='ski'){mc.fillStyle='#56b4e9';mc.beginPath();mc.arc(px,pz,3,0,7);mc.fill()}else{mc.fillStyle=v.t==='ski'?'#4cf':(cbm?'#f0e442':'#fd0');mc.fillRect(px-2,pz-2,4,4)}});if(mission){const mx0=(mission.dest.x-P.position.x)*s+61,mz0=(mission.dest.z-P.position.z)*s+61;if(cbm){mc.fillStyle='#fff';mc.fillRect(mx0-1,mz0-1,9,9);mc.fillStyle='#cc79a7'}else mc.fillStyle='#ffd447';mc.fillRect(mx0,mz0,7,7)}if(window.gcGpsXZ){const g=gcGpsXZ();if(g){let gx=(g.x-P.position.x)*s+65,gz=(g.z-P.position.z)*s+65;const gdx=gx-65,gdz=gz-65,gd=Math.hypot(gdx,gdz);if(gd>58){gx=65+gdx/gd*58;gz=65+gdz/gd*58}mc.fillStyle='#2cf';mc.beginPath();mc.arc(gx,gz,4.5,0,7);mc.fill();mc.strokeStyle='#fff';mc.lineWidth=1.5;mc.stroke()}}
mc.fillStyle='#fff';mc.beginPath();mc.arc(65,65,3,0,7);mc.fill()}
// loop
let last=performance.now(),zn=0,tu=0;
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(over||paused){R.render(sc,cam);return}
const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=-Math.cos(yaw),rz=Math.sin(yaw);
let f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-jz,r=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+jx;
if(K.KeyQ)yaw+=dt*2;
const mx=fx*f+rx*r,mz=fz*f+rz*r,ml=Math.hypot(mx,mz),run=(K.ShiftLeft||sprint||runLock||(wRun&&K.KeyW))?1:0,spd=(run?8.6:3.8)*(ml>.05?slopeMul(mx/ml,mz/ml):1)*(inWater(P.position.x,P.position.z)?.5:1)*disSlow*(window.gcNeedMul||1)*(window.gcFitSpeed?gcFitSpeed():1)*(window.gcHealthMul||1)*(window.gcCrouchMul||1);
let face=null;isRun=false;
if(drv){const gx0=drv.g.position.x,gz0=drv.g.position.z;driveStep(dt,f,r);if(drv&&window.GARAGE)GARAGE.xp(drv.t,Math.hypot(drv.g.position.x-gx0,drv.g.position.z-gz0))}else if(pax){paxStep()}else if(ml>.05){const k=Math.min(1,ml);const ox=P.position.x,oz=P.position.z,pdx=mx/ml*spd*k*dt,pdz=mz/ml*spd*k*dt,was=blocked(ox,oz,.45);if(was||!blocked(ox+pdx,oz,.45))P.position.x+=pdx;if(was||!blocked(P.position.x,oz+pdz,.45))P.position.z+=pdz;face=Math.atan2(mx,mz);if(thirdPerson)P.rotation.y=face;ph+=dt*(run?15:9);walk(P,ph,run?1.3:.8);isRun=!!run}else walk(P,0,0);
P.position.x=Math.max(-LIM,Math.min(LIM,P.position.x));P.position.z=Math.max(-LIM,Math.min(LIM,P.position.z));
if(!drv&&!pax){if(window.HIN)P.position.y=0;else{const ty=(insideChurch&&insideChurch.poly&&insideChurch.poly.by!==undefined)?insideChurch.poly.by:gH(P.position.x,P.position.z);P.position.y=Math.abs(ty-P.position.y)>3?ty:P.position.y+(ty-P.position.y)*Math.min(1,dt*14)}}
underTick();
// Detect entering/exiting a mapped church through its doorway on foot.
if(insideChurch&&insideChurch.poly&&!inPoly(insideChurch.poly,P.position.x,P.position.z))insideChurch=null
if(!insideChurch&&!drv&&!pax){for(const c of chunks.values()){let found=null;for(const p of(c.churches||[])){if(p.poly&&inPoly(p.poly,P.position.x,P.position.z)){found=p;break}}if(found){insideChurch=found;break}}}
updateChurchPrompt();
mTick(dt,now);envTick(dt,now);disTick(dt);achTick(dt);fxTick(dt);if(window.cpTick)window.cpTick(dt);
// map streaming (few times a second)
tu-=dt;if(tu<=0&&window.HIN)tu=.25;if(tu<=0){tu=.25;if(Math.hypot(P.position.x,P.position.z)>50000){const ll=toLL(P.position.x,P.position.z);recenter(ll[0],ll[1],true)}base.update(P.position.x,P.position.z);detail.update(P.position.x,P.position.z);bUpdate(P.position.x,P.position.z)}
// Multiplayer: send geographic coordinates (not local scene coordinates) so teleporting/recentering stays synchronized.
mpSendUpdate(now);mpRenderRemotes();
// camera
if(drv)chaseCam(dt);else if(pax&&paxView())chaseCam(dt,paxView());else if(thirdPerson){const oy=yaw+(window.gcOrb||0),back=window.gcTPBack||4.6,camX=P.position.x-Math.sin(oy)*back,camZ=P.position.z-Math.cos(oy)*back;cam.position.set(camX,P.position.y+2.4+Math.sin(pitch)*2.4,camZ);if(window.HIN)window.HIN.cam();cam.lookAt(P.position.x,P.position.y+1.0+Math.sin(pitch)*1.6,P.position.z)}else cam.position.set(P.position.x,P.position.y+(window.gcEyeH||1.5),P.position.z);
cam.rotation.order='YXZ';
const lookX=P.position.x+Math.sin(yaw)*Math.cos(pitch),lookY=P.position.y+(window.gcEyeH||1.5)+Math.sin(pitch),lookZ=P.position.z+Math.cos(yaw)*Math.cos(pitch);
if(!drv&&!thirdPerson)cam.lookAt(lookX,lookY,lookZ);
if(!window.HIN&&ELEV0!==null){const cg=gH(cam.position.x,cam.position.z)+.6;if(cam.position.y<cg){cam.position.y=cg;if(drv||thirdPerson)cam.lookAt(P.position.x,P.position.y+1.2,P.position.z)}}
if(shake>0){shake=Math.max(0,shake-dt*1.2);if(!window.gcNoShake){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake}}
{const tf=Math.max(5,((isRun&&!drv)?80:65)/(window.gcZ||1));if(Math.abs(cam.fov-tf)>.1){cam.fov+=(tf-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix()}}


R.render(sc,cam);
vehHud(dt);
$('hudSpeed').textContent='Speed: '+gcSpd(drv?drv.v:0);$('hudAltitude').textContent='Altitude: '+gcAlt(P.position.y+(window.HIN?0:(ELEV0||0)));$('hudObjective').textContent='Objective: '+(mission?stepText():'Explore the world');
// hud

zn-=dt;if(zn<=0){zn=.5;if(!window.HIN&&ELEV0!==null&&!drv)try{achEvent('max','peak_elev',Math.max(0,Math.round(P.position.y+ELEV0)))}catch(e){}if(!window.HIN&&performance.now()-lastNameT>8000&&Math.hypot(P.position.x-nlx,P.position.z-nlz)>400)lookupName();const ll=toLL(P.position.x,P.position.z);let nr='',nd_=45;chunks.forEach(c=>(c.pois||[]).forEach(p=>{const d=Math.hypot(p[0]-P.position.x,p[1]-P.position.z);if(d<nd_){nd_=d;nr=p[3]?p[3]+' ('+p[2]+')':p[2]}}));$('zone').textContent=placeName+(inWater(P.position.x,P.position.z)?' - wading':'')+(nr?' | '+nr:'');$('pos').textContent=ll[0].toFixed(5)+', '+ll[1].toFixed(5);let dn=0,nb=0,nw=0,nt=0;chunks.forEach(c=>{if(c.done){dn++;nb+=c.polys.length;nw+=(c.wpolys||[]).length;nt+=c.trees||0}});$('bs').textContent='Structures: '+nb+' | Water: '+nw+' | Trees: '+nt+' ('+dn+'/9 areas'+(qBusy?', loading '+qBusy:'')+')'+(bErr&&dn<9?' | '+bErr.slice(0,160)+(bNet.until>performance.now()?' - retry in '+Math.ceil((bNet.until-performance.now())/1000)+'s':''):'')}
drawMini();
}
;

// #### 12-run-effects-disasters.js
// ================= RUN / RIDER / BANNER =================
let runLock=false,isRun=false,warnT=0;
function toggleRun(){runLock=!runLock;try{say(runLock?'Run: ON':'Run: OFF')}catch(e){}}
function syncRider(r){r.skinMat.color.copy(P.skinMat.color);r.mat.color.copy(P.mat.color);r.pantsMat.color.copy(P.pantsMat.color);r.hairMat.color.copy(P.hairMat.color)}
const cbn=document.createElement('div');cbn.style.cssText='position:fixed;left:0;right:0;top:22%;text-align:center;color:#fff;font:900 38px system-ui;text-shadow:0 3px 10px #000;z-index:20;pointer-events:none;display:none';document.body.appendChild(cbn);
function banner(t,sub,ms){try{gcSfx('banner')}catch(e){};cbn.innerHTML=t+'<div style="font-size:16px;font-weight:700;margin-top:6px">'+sub+'</div>';cbn.style.display='block';clearTimeout(banner.t);banner.t=setTimeout(()=>cbn.style.display='none',ms||3500)}

// ================= EFFECTS + PLANE CRASH =================
const fxs=[],fxG=new THREE.BoxGeometry(1,1,1),fireL=new THREE.PointLight(0xff8a30,0,120);sc.add(fireL);let shake=0;
function puff(x,y,z,vx,vy,vz,life,s,col,grow){const m=new THREE.Mesh(fxG,new THREE.MeshBasicMaterial({color:col,transparent:true}));m.position.set(x,y,z);m.scale.setScalar(s);sc.add(m);fxs.push({m,vx,vy,vz,life,t:life,s,grow})}
function boom(x,y,z){shake=1.4;for(let i=0;i<45;i++){const a=Math.random()*6.28,e=Math.random()*1.2,sp=4+Math.random()*14;puff(x,y,z,Math.cos(a)*sp*Math.cos(e),Math.sin(e)*sp+4,Math.sin(a)*sp*Math.cos(e),.8+Math.random()*1.2,.5+Math.random()*1.2,[0xff8a1e,0xffc23a,0x333333,0xff4a12][i%4],1.8)}fireL.position.set(x,y+3,z);fireL.intensity=3}
function fxTick(dt){for(let i=fxs.length-1;i>=0;i--){const f=fxs[i];f.t-=dt;if(f.t<=0){sc.remove(f.m);f.m.material.dispose();fxs.splice(i,1);continue}f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.vy-=6*dt;f.m.scale.setScalar(f.s*(1+(1-f.t/f.life)*f.grow));f.m.material.opacity=f.t/f.life}
 if(fireL.intensity>0)fireL.intensity=Math.max(0,fireL.intensity-dt*.9);
 for(const v of vs)if(v.crashed&&v.smokeT>0){v.smokeT-=dt;const p=v.g.position;if(Math.random()<dt*14){puff(p.x+Math.random()*3-1.5,p.y+1.2,p.z+Math.random()*3-1.5,Math.random()-.5,3+Math.random()*2,Math.random()-.5,2.2,1+Math.random(),0x2a2a2a,3);if(Math.random()<.6)puff(p.x+Math.random()*2-1,p.y+.8,p.z+Math.random()*2-1,0,2,0,.6,.6,0xff7a1a,.5)}}}
function crashPlane(v,why){if(v.crashed)return;v.crashed=true;achEvent('crash');if(drv===v&&window.gcHurt)try{gcHurt(3,'Plane crash')}catch(e){}try{gcSfx('crash')}catch(e){};const g=v.g.position;boom(g.x,g.y+1.5,g.z);v.body.traverse(o=>{if(o.material&&o.material.color)o.material.color.multiplyScalar(.12)});v.body.rotation.set(.3,0,.45);g.y=gH(g.x,g.z);v.v=0;v.vy=0;v.smokeT=40;exitVeh();if(mission&&mission.type.id==='airlift'){mAbort();banner('PLANE CRASHED',why+' — airlift mission failed',4500)}else banner('PLANE CRASHED',why+' — walk away from the wreck!',4500)}

// ================= TIME & WEATHER =================
const WX={clear:{cloud:.12,rain:0,snow:0,fog:0,storm:0,n:'Clear'},cloudy:{cloud:.8,rain:0,snow:0,fog:.12,storm:0,n:'Cloudy'},rain:{cloud:1,rain:.7,snow:0,fog:.3,storm:0,n:'Rain'},storm:{cloud:1,rain:1,snow:0,fog:.4,storm:1,n:'Thunderstorm'},fog:{cloud:.5,rain:0,snow:0,fog:1,storm:0,n:'Fog'},snow:{cloud:.9,rain:0,snow:.9,fog:.35,storm:0,n:'Snow'}};
let tod=(()=>{const d=new Date();return d.getHours()+d.getMinutes()/60})(),rateMin=1/60,wxAuto=true,wxKey='clear',wxNext=60,flash=0,nextBolt=6,envT=0;
const wxCur={cloud:.12,rain:0,snow:0,fog:0,storm:0},sunDir=new THREE.Vector3(),tV=new THREE.Vector3();
const cDay=new THREE.Color(0x9ec5e8),cNight=new THREE.Color(0x1c2a52),cDusk=new THREE.Color(0xf08a5d),cGray=new THREE.Color(0x8a939c),cWhite=new THREE.Color(0xffffff),tC=new THREE.Color(),tG=new THREE.Color();
const mkBall=(r,col)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshBasicMaterial({color:col,fog:false}));sc.add(m);return m};
const sunM=mkBall(16,0xfff2c0),moonM=mkBall(10,0xdfe6f5);
const stG=new THREE.BufferGeometry(),stP=new Float32Array(900);for(let i=0;i<300;i++){const a=Math.random()*6.283,e=Math.random()*1.4,r=380;stP[i*3]=Math.cos(a)*Math.cos(e)*r;stP[i*3+1]=Math.sin(e)*r;stP[i*3+2]=Math.sin(a)*Math.cos(e)*r}
stG.setAttribute('position',new THREE.BufferAttribute(stP,3));const stars=new THREE.Points(stG,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,fog:false}));stars.frustumCulled=false;sc.add(stars);
const cloudMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,fog:false}),cloudG=new THREE.SphereGeometry(1,8,6),clouds=[],NC=40;
for(let i=0;i<NC;i++){const c=new THREE.Group();for(let k=0;k<3;k++){const s=new THREE.Mesh(cloudG,cloudMat);s.scale.set(26+Math.random()*18,7+Math.random()*4,18+Math.random()*10);s.position.set((k-1)*22,Math.random()*3,Math.random()*8-4);c.add(s)}c.userData={x:(Math.random()-.5)*640,z:(Math.random()-.5)*640,y:140+Math.random()*130};sc.add(c);clouds.push(c)}
const RN=1600,rainG=new THREE.BufferGeometry(),rainA=new Float32Array(RN*6),snowG=new THREE.BufferGeometry(),snowA=new Float32Array(RN*3),po=new Float32Array(RN*3);
for(let i=0;i<RN;i++){po[i*3]=(Math.random()-.5)*60;po[i*3+1]=Math.random()*30;po[i*3+2]=(Math.random()-.5)*60}
rainG.setAttribute('position',new THREE.BufferAttribute(rainA,3));snowG.setAttribute('position',new THREE.BufferAttribute(snowA,3));
const rainL=new THREE.LineSegments(rainG,new THREE.LineBasicMaterial({color:0xb8c8d8,transparent:true,opacity:.55,fog:false})),snowP=new THREE.Points(snowG,new THREE.PointsMaterial({color:0xffffff,size:2.4,sizeAttenuation:false,transparent:true,opacity:.9,fog:false}));
rainL.frustumCulled=snowP.frustumCulled=false;sc.add(rainL);sc.add(snowP);
const hl=new THREE.SpotLight(0xfff4d6,0,90,.55,.4),pLight=new THREE.PointLight(0xffe8c0,0,16);sc.add(hl);sc.add(hl.target);sc.add(pLight);
function precipTick(dt,W){const cx=cam.position.x,cy=cam.position.y-8,cz=cam.position.z,rv=38,sv=3.5,now=performance.now()*.001;
 if(W.rain>.04){for(let i=0;i<RN;i++){let y=po[i*3+1]-rv*dt;if(y<0){y+=30;po[i*3]=(Math.random()-.5)*60;po[i*3+2]=(Math.random()-.5)*60}po[i*3+1]=y;const x=cx+po[i*3],yy=cy+y,z=cz+po[i*3+2];{const j=i*6;rainA[j]=x;rainA[j+1]=yy;rainA[j+2]=z;rainA[j+3]=x+.25;rainA[j+4]=yy+1.1;rainA[j+5]=z}}rainG.setDrawRange(0,Math.floor(RN*2*Math.min(1,W.rain)));rainG.attributes.position.needsUpdate=true}
 if(W.snow>.04){for(let i=0;i<RN;i++){let y=po[i*3+1]-sv*dt;if(y<0){y+=30;po[i*3]=(Math.random()-.5)*60;po[i*3+2]=(Math.random()-.5)*60}po[i*3+1]=y;snowA[i*3]=cx+po[i*3]+Math.sin(now+i)*.6;snowA[i*3+1]=cy+y;snowA[i*3+2]=cz+po[i*3+2]+Math.cos(now*.8+i)*.6}snowG.setDrawRange(0,Math.floor(RN*Math.min(1,W.snow)));snowG.attributes.position.needsUpdate=true}
 rainL.visible=W.rain>.04;snowP.visible=W.snow>.04}
function envTick(dt,now){{const nt=tod+dt*rateMin/60;if(nt>=24&&window.gcDayRoll)gcDayRoll(Math.floor(nt/24));tod=nt%24}
 const hk=(wxAuto&&!(dis&&dis.wx))?mpWxHost():null;
 if(hk){if(hk!==wxKey){wxKey=hk;try{achEvent('stat','wx_synced',1)}catch(e){}}wxNext=20}
 else if(wxAuto&&(wxNext-=dt)<=0){const ll=toLL(P.position.x,P.position.z),bag=['clear','clear','clear','cloudy','cloudy','rain','rain','storm','fog'];if(Math.abs(ll[0])>38)bag.push('snow','snow');wxKey=bag[Math.floor(Math.random()*bag.length)];wxNext=90+Math.random()*150}
 const T=WX[wxKey];for(const k in wxCur)wxCur[k]+=(T[k]-wxCur[k])*Math.min(1,dt*.3);const W=wxCur;
 if(W.storm>.5&&(nextBolt-=dt)<=0){flash=1;nextBolt=4+Math.random()*9}
 const a=(tod-6)/24*6.2832,el=Math.sin(a),dd=Math.max(0,Math.min(1,(el+.12)/.42)),gray=Math.min(.85,Math.max(W.cloud*.45,W.rain*.5,W.snow*.4)+W.storm*.25),du=Math.max(0,1-Math.abs(el)/.3)*.65*(1-W.cloud*.5);
 tC.copy(cNight).lerp(cDay,dd).lerp(cDusk,du);tG.copy(cGray).multiplyScalar(.5+.5*dd);tC.lerp(tG,gray);if(flash>0){tC.lerp(cWhite,flash*.6);flash=Math.max(0,flash-dt*3)}
 sc.background.copy(tC);sc.fog.color.copy(tC);const fg=Math.min(.95,W.fog);sc.fog.near=50*(1-fg*.85);sc.fog.far=260*(1-fg*.8)*(1-W.rain*.3)*(1-W.snow*.25);
 const inK=window.HIN?1:(typeof insideChurch!=='undefined'&&insideChurch)?2:0;amb.intensity=inK===1?.2+.12*dd:(.5+.4*dd*(1-gray*.3)+flash*.6)*(inK?.5:1);sunDir.set(Math.cos(a)*.8,el,.35).normalize();const up=el>0;dl.position.copy(up?sunDir:tV.copy(sunDir).negate()).multiplyScalar(100);dl.intensity=inK===1?0:(up?.6*dd*(1-W.cloud*.55):.4*(1-dd))*(inK?.4:1);dl.color.setHex(up?(du>.3?0xffc890:0xffffff):0x9fb4ff);
 const b=Math.min(1,(.5+.5*dd)*(1-gray*.25)*(1+flash*.5));curTint=b;{const bi=b*(inK===2?.6:1);dayMats.forEach(m=>m.color.setScalar(bi))}wmat.color.setRGB(.247*b,.525*b,.776*b);under.material.color.setRGB(.337*b,.388*b,.247*b);
 const cx=P.position.x,cy=P.position.y,cz=P.position.z;sunM.position.set(cx+sunDir.x*330,cy+sunDir.y*330,cz+sunDir.z*330);sunM.visible=el>-.05&&W.cloud<.9;moonM.position.set(cx-sunDir.x*330,cy-sunDir.y*330,cz-sunDir.z*330);moonM.visible=el<.05&&W.cloud<.9;
 stars.position.set(cx,cy,cz);stars.material.opacity=Math.max(0,1-dd*2)*(1-W.cloud);stars.visible=stars.material.opacity>.02;
 cloudMat.color.setScalar((.25+.75*dd)*(1-W.storm*.45-W.rain*.2));cloudMat.opacity=.55+.4*W.cloud;
 clouds.forEach((c,i)=>{const u=c.userData;u.x+=6*dt;u.x=cx+(((u.x-cx+320)%640)+640)%640-320;u.z=cz+(((u.z-cz+320)%640)+640)%640-320;c.position.set(u.x,u.y+cy,u.z);c.visible=i<NC*(W.cloud*.95+.08)});
 precipTick(dt,W);
 const nt=1-dd;pLight.position.set(cx,cy+2.2,cz);pLight.intensity=drv?0:.9*nt;
 if(drv&&nt>.2){const v=drv,s=Math.sin(v.h),c=Math.cos(v.h);hl.position.set(v.g.position.x+s*2,v.g.position.y+1.3,v.g.position.z+c*2);hl.target.position.set(v.g.position.x+s*40,v.g.position.y+(v.t==='plane'?-2:0),v.g.position.z+c*40);hl.intensity=1.8*nt}else hl.intensity=0;
 envT-=dt;if(envT<=0){envT=.4;const h=Math.floor(tod),m=Math.floor((tod-h)*60);$('hudTime').textContent='Time: '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+' · '+T.n;if($('wxPanel').style.display==='block'&&document.activeElement!==$('wxSlider')){$('wxSlider').value=tod;$('wxTime').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')}}}
[['Real time',1/60],['Normal',1],['Fast',5],['Paused',0]].forEach(([n,r])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{rateMin=r};$('wxRates').appendChild(b)});
[['Auto',null],['Clear','clear'],['Cloudy','cloudy'],['Rain','rain'],['Storm','storm'],['Fog','fog'],['Snow','snow']].forEach(([n,k])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{if(k){wxAuto=false;wxKey=k}else{wxAuto=true;wxNext=0}};$('wxPick').appendChild(b)});
$('wxSlider').oninput=e=>{tod=parseFloat(e.target.value);if(window.gcSim)gcSim()};$('wxBtn').onclick=()=>{const p=$('wxPanel');p.style.display=p.style.display==='block'?'none':'block'};$('wxClose').onclick=()=>$('wxPanel').style.display='none';

// ================= NATURAL DISASTERS (rare: roughly one every 20-50 min of play; synced over multiplayer) =================
WX.blizzard={cloud:1,rain:0,snow:1,fog:.8,storm:0,n:'Blizzard'};
let disOn=true,disNext=600+Math.random()*1200,dis=null,disSlow=1,disSeen=[],disRemoteT=0;
const DIS_RANDOM=false;   // v363: natural disasters no longer start on their own. The mechanics stay: a goal starts one with gcDisaster.start('quake'|'tornado'|'fire'|'blizzard')
window.gcDisaster={start:t=>disStart(t),active:()=>!!dis,types:['quake','tornado','fire','blizzard']};
try{if(localStorage.getItem('gcDis')==='off')disOn=false}catch(e){}
const tnM=new THREE.MeshBasicMaterial({color:0x6b7078,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}),dbM=new THREE.MeshLambertMaterial({color:0x5a4a3a}),DN={quake:'earthquake',tornado:'tornado',fire:'wildfire',blizzard:'blizzard'},DR={quake:12000,blizzard:25000,tornado:3000,fire:3000};
const disRng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function disPush(dx,dz){const t=drv?drv.g.position:P.position;if(!blocked(t.x+dx,t.z,.45))t.x+=dx;if(!blocked(t.x,t.z+dz,.45))t.z+=dz;if(drv){P.position.x=t.x;P.position.z=t.z}}
function disWx(k,d){d.wx=1;d.prev={k:wxKey,a:wxAuto};wxKey=k;wxNext=d.dur+10}
// ev = event from another player (same seed => same disaster everywhere). Events are stored as lat/lon so teleporting/recentering never breaks them.
function disStart(type,ev){if(dis||paused||over)return false;const ll=toLL(P.position.x,P.position.z),e=ev||{eid:MP_ID+Date.now(),type,seed:Math.floor(Math.random()*1e9),lat:ll[0],lon:ll[1]};
 if(!DR[e.type])return false;const AX=lx(e.lon),AZ=lz(e.lat);if(Math.hypot(P.position.x-AX,P.position.z-AZ)>DR[e.type])return false;
 const rg=disRng(e.seed),d={type:e.type,lat:e.lat,lon:e.lon,R:DR[e.type],t:0,fx:0,dur:60,eid:e.eid,seed:e.seed};type=e.type;
 if(type==='quake'){d.dur=12+rg()*8;banner('EARTHQUAKE','Hold on — stay clear of buildings',5000)}
 else if(type==='tornado'){d.dur=80;const an=rg()*6.283;d.ox=Math.cos(an)*190;d.oz=Math.sin(an)*190;const aim=Math.atan2(-d.oz,-d.ox)+(rg()-.5)*.5;d.vx=Math.cos(aim)*7;d.vz=Math.sin(aim)*7;d.x=AX+d.ox;d.z=AZ+d.oz;
  const g=d.g=new THREE.Group();d.cy=[[22,2.5,95,2],[15,1.8,88,-3],[9,1,78,5]].map(([a,b,h,s])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,14,1,true),tnM);m.position.y=h/2;m.userData.s=s;g.add(m);return m});
  d.db=[];for(let i=0;i<30;i++){const m=new THREE.Mesh(fxG,dbM);m.userData={a:Math.random()*6.283,r:3+Math.random()*14,h:2+Math.random()*50,s:1.5+Math.random()*2};m.scale.setScalar(.4+Math.random()*1.1);g.add(m);d.db.push(m)}
  g.position.set(d.x,gH(d.x,d.z),d.z);sc.add(g);disWx('storm',d);banner('TORNADO WARNING','A tornado is nearby — get away from it!',6000)}
 else if(type==='fire'){d.dur=70;const an=rg()*6.283,r=60+rg()*50;d.cxo=Math.cos(an)*r;d.czo=Math.sin(an)*r;d.so=[];for(let i=0;i<9;i++)d.so.push([(rg()-.5)*45,(rg()-.5)*45]);d.so=d.so.filter(s=>!inWater(AX+d.cxo+s[0],AZ+d.czo+s[1]));if(!d.so.length)d.so.push([0,0]);disWx('fog',d);banner('WILDFIRE','Fire nearby — keep your distance',5000)}
 else if(type==='blizzard'){d.dur=75;disSlow=.6;disWx('blizzard',d);banner('BLIZZARD','Whiteout conditions — you move slower',5000)}
 if(ev&&+ev.el>0)d.t=Math.min(+ev.el,Math.max(0,d.dur-2)); // joined a disaster that was already going: skip ahead to where it is
 dis=d;disNext=1200+Math.random()*1800;achEvent('dis',type);
 if(!ev&&mpConnected&&mpChannel){disSeen.push(e.eid);mpChannel.send({type:'broadcast',event:'disaster',payload:{...e,from:MP_ID}}).catch(x=>console.warn('[disaster] send failed',x))}
 return true}
function disRemote(p){if(!disOn||!p||p.from===MP_ID||typeof p.eid!=='string'||dis||disSeen.includes(p.eid))return;const lat=+p.lat,lon=+p.lon,seed=+p.seed;if(!DR[p.type]||!isFinite(lat)||!isFinite(lon)||!isFinite(seed)||Math.abs(lat)>90||Math.abs(lon)>180)return;
 // v60: every player update carries the disaster that player is in (with how long it has been going), so someone who walks into range, or joins late, still gets it. An event is only marked as seen once it really starts here.
 const n=Date.now();if(n-disRemoteT<30000)return;
 if(disStart(null,{eid:p.eid,type:p.type,seed,lat,lon,el:+p.el||0})){disSeen.push(p.eid);if(disSeen.length>30)disSeen.shift();disRemoteT=n;try{achEvent('stat','dis_shared',1)}catch(e){}}}
function disEnd(){const d=dis;if(d.g){sc.remove(d.g);d.g.traverse(o=>{if(o.geometry&&o.geometry!==fxG)o.geometry.dispose()})}disSlow=1;if(d.wx){if(d.prev.a)wxNext=0;else wxKey=d.prev.k}dis=null;disNext=1200+Math.random()*1800;say('The '+DN[d.type]+' has passed')}
function disTick(dt){if(paused||over)return;
 if(!dis){if(DIS_RANDOM&&disOn&&(disNext-=dt)<=0){if(window.gcEvents&&!gcEvents.can('disaster')){disNext=150+Math.random()*150;return}const cold=Math.abs(toLL(P.position.x,P.position.z)[0])>40;if(drv&&drv.t==='plane'&&agl(drv)>1.5){disNext=60;return}const bag=cold?['quake','blizzard','blizzard']:['quake','tornado','tornado','fire','fire'];if(disStart(bag[Math.floor(Math.random()*bag.length)])&&window.gcEvents)gcEvents.used('disaster')}return}
 const d=dis,px=P.position.x,pz=P.position.z,AX=lx(d.lon),AZ=lz(d.lat),ad=Math.hypot(px-AX,pz-AZ),k=Math.max(0,Math.min(1,d.t/3,(d.dur-d.t)/3));d.t+=dt;if(d.t>d.dur||ad>d.R*1.5){disEnd();return}
 if(d.type==='quake'){const inf=Math.max(0,Math.min(1,1.3-ad/d.R));shake=Math.max(shake,.32*k*inf*(.7+.3*Math.sin(d.t*3)));if(inf>.1&&(d.fx-=dt)<=0){d.fx=.12;const a=Math.random()*6.283,r=3+Math.random()*25;puff(px+Math.cos(a)*r,0,pz+Math.sin(a)*r,Math.cos(a)*1.5,3+Math.random()*3,Math.sin(a)*1.5,1.6,.8+Math.random(),0x8a7d6a,2.5)}}
 else if(d.type==='tornado'){d.x=AX+d.ox+d.vx*d.t+2/.7*(1-Math.cos(.7*d.t));d.z=AZ+d.oz+d.vz*d.t+4*Math.sin(.5*d.t);d.g.position.set(d.x,gH(d.x,d.z),d.z);d.cy.forEach(m=>m.rotation.y+=m.userData.s*dt);
  d.db.forEach(m=>{const u=m.userData,rr=u.r*(.4+u.h/60);u.a+=u.s*dt;m.position.set(Math.cos(u.a)*rr,u.h,Math.sin(u.a)*rr);m.rotation.x+=dt*3;m.rotation.y+=dt*2});
  const dx=px-d.x,dz=pz-d.z,dist=Math.hypot(dx,dz)||1;d.hitT=Math.max(0,(d.hitT||0)-dt);
  if(dist<90)shake=Math.max(shake,.25*(1-dist/90));
  if(dist<55){const s=(1-dist/55)*14*dt;disPush(-dx/dist*s,-dz/dist*s)}
  if(drv&&drv.t==='plane'&&dist<28&&drv.g.position.y<95){crashPlane(drv,'Caught in a tornado');return}
  if(dist<14&&!d.hitT){d.hitT=6;shake=1;disPush(dx/dist*60-dz/dist*15,dz/dist*60+dx/dist*15);say('The tornado flung you aside!');achEvent('fling');if(window.gcHurt)try{gcHurt(2,'The tornado threw you down')}catch(e){}}}
 else if(d.type==='fire'){const cx=AX+d.cxo,cz=AZ+d.czo;if((d.fx-=dt)<=0){d.fx=.06;const s=d.so[Math.floor(Math.random()*d.so.length)],sx=cx+s[0],sz=cz+s[1];puff(sx+Math.random()*5-2.5,.5,sz+Math.random()*5-2.5,Math.random()-.5,12,Math.random()-.5,1.1,1.2+Math.random()*1.5,Math.random()<.5?0xff6a14:0xffb02e,-.4);if(Math.random()<.5)puff(sx,3,sz,1.5+Math.random(),18,Math.random()-.5,3.2,2+Math.random()*2,0x2a2a2a,3)}
  fireL.position.set(cx,6,cz);fireL.intensity=(2+Math.random()*1.2)*k;d.msgT=Math.max(0,(d.msgT||0)-dt);
  for(const s of d.so){const dx=px-cx-s[0],dz=pz-cz-s[1],dist=Math.hypot(dx,dz)||1;if(dist<9){disPush(dx/dist*10*dt,dz/dist*10*dt);if(!d.msgT){d.msgT=3;say('Too hot — back away from the fire!')}}}}
}
document.querySelectorAll('[data-d]').forEach(b=>{if(b.dataset.d==='toggle')b.textContent='🌪️ Disasters: '+(disOn?'RARE':'OFF');b.onclick=()=>{const k=b.dataset.d,c=document.querySelector('#actPop [data-close]');if(c)c.click();if(k==='toggle'){disOn=!disOn;try{localStorage.setItem('gcDis',disOn?'on':'off')}catch(e){}b.textContent='🌪️ Disasters: '+(disOn?'RARE':'OFF');say('Natural disasters '+(disOn?'on (rare, shared with nearby players)':'off'))}else if(!disStart(k))say(dis?'A disaster is already happening':'Not now')}});

;

// #### 13-missions-interactive.js
// ================= INTERACTIVE MISSIONS =================
// (moved here from the mission-desk file when index.html was split into src/js files: these functions are defined in this file)
$('acceptMission').onclick=acceptSelectedMission;$('activityBtn').onclick=mInteract;
const S_=(t,txt,o)=>Object.assign({t,txt},o),BACK=S_('go','Return to the church',{p:'base'}),REP='Report to the mission desk inside the church';
const MSTEPS={
 bibles:()=>[S_('collect','Load the Bible boxes at the church',{n:3,p:'base',r:26,col:0x7a4a2a}),S_('veh','Get a vehicle to carry the Bibles'),S_('go','Drive to the community center',{p:'A',veh:1}),S_('talk','Hand Bibles to the people waiting',{n:3,p:'A',r:9,say:['“Thank you — I have wanted a Bible.”','“God bless you for coming.”','“I will read it tonight.”']}),{...BACK},S_('report',REP)],
 missionary:()=>[S_('go','Walk to the pickup point',{p:'A'}),S_('talk','Greet the two missionaries',{n:2,p:'A',r:6,follow:1,say:['“Ready to go — lead the way!”','“Thank you for the ride.”']}),S_('veh','Get a vehicle'),S_('go','Take the missionaries to their assignment',{p:'B',veh:1}),S_('talk','Meet the local pastor',{n:1,p:'B',r:5,release:1,say:['“Welcome! We have been praying for you.”']}),S_('collect','Help unload the supplies',{n:3,p:'B',r:12,col:0x2f6f9f}),{...BACK},S_('report',REP)],
 preach:()=>[S_('go','Walk to the town plaza',{p:'A'}),S_('talk','Invite people to the gathering',{n:4,p:'A',r:16,gather:1,say:['“I will come listen.”','“Sure, what is it about?”','“Count me in.”','“I have time.”']}),S_('hold','Stand on the stage and preach',{p:'A',sec:20,r:10,stage:1}),S_('talk','Pray with those who ask',{n:2,p:'A',r:8,say:['“Thank you for praying with me.”','“I needed that today.”']}),{...BACK},S_('report',REP)],
 tracts:()=>[S_('collect','Pick up the tract boxes at the church',{n:3,p:'base',r:24,col:0xd8b04a}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Hand a gospel tract to each house (walk up to a house, press E)',{n:25,p:'A',say:['“Oh, thank you — I’ll read it.”','“Come back any time.”','“Please pray for my family.”','“Thanks for stopping by.”','“God bless.”','“I’d like to hear more.”','“Is this from the church down the road?”','“Thank you, I’ll give it to my wife.”']}),{...BACK},S_('report',REP)],
 xmas:()=>[S_('collect','Load the Christmas gift bags at the church',{n:3,p:'base',r:24,col:0xc0392b}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Deliver a Christmas gift bag to each house (walk up to a house, press E)',{n:15,p:'A',gift:1,noun:'gift bag',nouns:'gifts',stat:'gifts_given',run:'xmas_runs',lbl:'GIVE GIFT \u00B7 E',say:['\u201cOh, how kind \u2014 Merry Christmas!\u201d','\u201cThank you, this made my day.\u201d','\u201cGod bless you this Christmas.\u201d','\u201cWould you like to come in for cocoa?\u201d','\u201cWe will see you at the Christmas Eve service!\u201d','\u201cThank you for thinking of us.\u201d']}),{...BACK},S_('report',REP)],
 food:()=>[S_('collect','Load the Thanksgiving food boxes at the church',{n:3,p:'base',r:24,col:0xb5651d}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Deliver a food box to each house (walk up to a house, press E)',{n:12,p:'A',gift:1,noun:'food box',nouns:'boxes',stat:'food_given',run:'food_runs',lbl:'GIVE FOOD BOX \u00B7 E',say:['\u201cThank you \u2014 this will feed my whole family.\u201d','\u201cHappy Thanksgiving to you too!\u201d','\u201cWe were not sure how we would manage this year.\u201d','\u201cGod bless your church.\u201d','\u201cWould you like to stay for a bite?\u201d']}),{...BACK},S_('report',REP)],
 egg:()=>[S_('collect','Load the Easter baskets at the church',{n:3,p:'base',r:24,col:0xe48fc1}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Hand an egg basket to each family (walk up to a house, press E)',{n:12,p:'A',gift:1,noun:'egg basket',nouns:'baskets',stat:'eggs_given',run:'egg_runs',lbl:'GIVE BASKET \u00B7 E',say:['\u201cThe kids will love this!\u201d','\u201cHe is risen! Happy Easter.\u201d','\u201cMay we come to your Easter service?\u201d','\u201cLook, a basket just for us!\u201d','\u201cThank you for the surprise.\u201d']}),{...BACK},S_('report',REP)],
 build:()=>[S_('collect','Gather lumber and bricks at the church',{n:4,p:'base',r:28,col:0x9a6a3a}),S_('veh','Get a vehicle to haul the materials'),S_('go','Drive to the church planting site',{p:'A',veh:1}),S_('work','Build the church: foundation, walls, roof',{n:3,p:'A',stages:['Foundation laid!','Walls raised!','Roof and steeple finished!']}),S_('hold','Hold the dedication prayer service',{p:'A',sec:15,r:14}),{...BACK},S_('report',REP)],
 aid:()=>[S_('collect','Load food, water and medicine at the church',{n:3,p:'base',r:26,col:0x3a9a5a}),S_('veh','Get a vehicle to carry the aid'),S_('go','Drive to the village in need',{p:'A',veh:1}),S_('talk','Give aid to the families',{n:4,p:'A',r:14,say:['“Thank you — we had nothing.”','“God bless your church.”','“This will feed us for days.”','“Thank you for caring.”']}),{...BACK},S_('report',REP)]
};
const mObjs=[],mBuilt=[],mkG_=new THREE.ConeGeometry(.35,.8,6),mkM_=gcCBreg(new THREE.MeshBasicMaterial({color:0xffd447}),0xffd447,0xcc79a7);let muT=0;
const disp=o=>{sc.remove(o);o.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material)x.material.dispose()})};
const pickC=a=>a[Math.floor(Math.random()*a.length)];
function freeSpot(x,z){for(let i=0;i<40;i++){const a=Math.random()*6.283,d=i*1.6,tx=x+Math.cos(a)*d,tz=z+Math.sin(a)*d;if(!blocked(tx,tz,1.2)&&!inWater(tx,tz))return{x:tx,z:tz}}return{x,z}}
function mkCrate(col){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.7),new THREE.MeshLambertMaterial({color:col})),s=new THREE.Mesh(new THREE.BoxGeometry(.95,.1,.75),new THREE.MeshLambertMaterial({color:0xf5f0e0}));b.position.y=.35;s.position.y=.4;g.add(b);g.add(s);return g}
function mkNPC(){const g=man(pickC([0xc0392b,0x2e8b57,0xe0b020,0x8e44ad,0xdddddd,0x1abc9c]));g.scale.setScalar(CS);g.skinMat.color.set(pickC([0xd6a27c,0x8d5a3b,0xf1c9a5,0x5c3a24]));return g}
function mkDoor(){const g=new THREE.Group(),L=c=>new THREE.MeshLambertMaterial({color:c}),f=new THREE.Mesh(new THREE.BoxGeometry(1.3,2.3,.25),L(0xcfc6b0)),d=new THREE.Mesh(new THREE.BoxGeometry(.95,2.05,.3),L(0x5a3418));f.position.y=1.15;d.position.y=1.03;g.add(f);g.add(d);return g}
// ---- Tract mission: real houses ----
function tractEdge(p,x,z){if(inPoly(p,x,z))return{d:0,ex:x,ez:z};let bd=1e9,bx=0,bz=0;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2)),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;bx=px;bz=pz}}return{d:bd,ex:bx,ez:bz}}
function tractHomes(x,z,R){const out=[];chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!p.home)continue;if(x<p.x0-R||x>p.x1+R||z<p.z0-R||z>p.z1+R)continue;out.push(p)}});return out}
function tractNear(){if(!mission)return null;let b=null,bd=4.2;for(const o of mObjs){if(!o.tr||o.done)continue;const d=o.hp?tractEdge(o.hp,P.position.x,P.position.z).d:Math.hypot(o.x-P.position.x,o.z-P.position.z);if(d<bd){bd=d;b=o}}return b}
function tractAdd(x,z,hp,hy){const g=new THREE.Group(),mk=new THREE.Mesh(mkG_,mkM_);mk.rotation.x=Math.PI;g.position.set(x,gH(x,z),z);sc.add(g);sc.add(mk);mObjs.push({m:g,mk,x,z,done:false,tr:1,hp:hp||null,hy:hy})}
// Picks real mapped houses (the nearest ones to the player) until 25 are lined up; if the area has too few mapped houses, adds plain doors after 30 s so the mission can always be finished.
function tractFill(s,st,first){const have=mObjs.filter(o=>o.tr&&!o.done).length,need=s.n-st.n-have;if(need<=0)return;
 const px=P.position.x,pz=P.position.z,used=st.used||(st.used=new Set());
 let c=[];for(const R of [160,300]){c=tractHomes(px,pz,R).filter(p=>!used.has(p.hid));if(c.length>=need)break}
 c.forEach(p=>{p._td=Math.hypot((p.x0+p.x1)/2-px,(p.z0+p.z1)/2-pz)});c.sort((a,b)=>a._td-b._td);
 for(const p of c.slice(0,need)){used.add(p.hid);tractAdd((p.x0+p.x1)/2,(p.z0+p.z1)/2,p,(p.h||6)+2.5)}
 if(!first&&!st.fb&&c.length<need&&performance.now()-st.t0>30000){st.fb=1;const k=need-Math.min(c.length,need);for(let i=0;i<k;i++){const a=i/k*6.283,sp=freeSpot(px+Math.cos(a)*(14+i*2.5),pz+Math.sin(a)*(14+i*2.5)),m=mkDoor();m.position.set(sp.x,0,sp.z);m.rotation.y=Math.random()*6.28;sc.add(m);const mk=new THREE.Mesh(mkG_,mkM_);mk.rotation.x=Math.PI;sc.add(mk);mObjs.push({m,mk,x:sp.x,z:sp.z,done:false,tr:1,door:true})}
  say('Not many mapped houses here, so some doors were added nearby')}}
function tractTick(s,st,now){if(now-st.tf>2000){st.tf=now;tractFill(s,st,false)}
 let b=null,bd=1e9;for(const o of mObjs){if(!o.tr||o.done)continue;const d=Math.hypot(o.x-P.position.x,o.z-P.position.z);if(d<bd){bd=d;b=o}}
 if(b){s.dest={x:b.x,z:b.z};if(missionMarker)missionMarker.position.set(b.x,missionMarker.position.y,b.z)}}
function tractResident(o){const g=mkNPC();let x=o.x,z=o.z;if(o.hp){const q=tractEdge(o.hp,P.position.x,P.position.z);let dx=q.ex-(o.hp.x0+o.hp.x1)/2,dz=q.ez-(o.hp.z0+o.hp.z1)/2;const l=Math.hypot(dx,dz)||1;x=q.ex+dx/l*1.1;z=q.ez+dz/l*1.1}else{x=o.x+Math.sin(o.m.rotation.y)*1.4;z=o.z+Math.cos(o.m.rotation.y)*1.4}
 g.position.set(x,gH(x,z),z);g.rotation.y=Math.atan2(P.position.x-x,P.position.z-z);sc.add(g);setTimeout(()=>disp(g),5500)}
function stepText(){const s=mission.steps[mission.i],st=mission.st;let t='['+(mission.i+1)+'/'+mission.steps.length+'] '+s.txt;if(s.n)t+=' ('+st.n+'/'+s.n+')';if(s.t==='hold')t+=' — '+Math.round(st.prog)+'%';if(s.t==='airport'&&!s.dest)t+=s.fail?' — no airport data; explore to find one':' — locating…';if(s.dest&&['go','hold','work','airport','fly','tract'].includes(s.t))t+=' · '+gcDist(Math.hypot(s.dest.x-P.position.x,s.dest.z-P.position.z));return t}
function updateMissionHud(){$('missionStatus').textContent=mission?mission.type.name+' — '+stepText():''}
function mClear(){for(let i=mObjs.length-1;i>=0;i--){const o=mObjs[i];if(o.mk){sc.remove(o.mk);o.mk=null}if(!o.keep){disp(o.m);mObjs.splice(i,1)}}}
function mClearAll(){mObjs.forEach(o=>{if(o.mk)sc.remove(o.mk);disp(o.m)});mObjs.length=0;mBuilt.forEach(disp);mBuilt.length=0;$('activityBtn').style.display='none'}
function mAbort(msg){mClearAll();mission=null;removeMissionMarker();updateMissionHud();if(msg)say(msg)}
function mStart(i){mission.i=i;const s=mission.steps[i];mission.st={n:0,prog:0,hint:0,t0:performance.now(),tf:0};mClear();s.dest=s.t==='report'?mission.pts.base:(s.p?mission.pts[s.p]:null);const c=s.dest||mission.pts.base;
 if(s.t==='collect'||s.t==='talk')for(let k=0;k<s.n;k++){const a=k/s.n*6.283+Math.random()*.6,d=(s.r||10)*(.5+Math.random()*.5),sp=freeSpot(c.x+Math.cos(a)*d,c.z+Math.sin(a)*d),m=s.t==='collect'?mkCrate(s.col):(s.door?mkDoor():mkNPC()),mk=new THREE.Mesh(mkG_,mkM_);mk.rotation.x=Math.PI;m.position.set(sp.x,0,sp.z);m.rotation.y=Math.random()*6.28;sc.add(m);sc.add(mk);mObjs.push({m,mk,x:sp.x,z:sp.z,done:false,door:!!s.door})}
 if(s.t==='hold'&&s.stage){const m=new THREE.Mesh(new THREE.BoxGeometry(4,.5,3),new THREE.MeshLambertMaterial({color:0x7a5a3a}));m.position.set(c.x,gH(c.x,c.z)+.25,c.z);sc.add(m);mObjs.push({m,x:c.x,z:c.z,done:true,yb:.25})}
 if(s.release){mission.fol.forEach(o=>{const sp=freeSpot(c.x+Math.random()*6-3,c.z+Math.random()*6-3);o.m.position.set(sp.x,0,sp.z);o.follow=false;o.m.visible=true});mission.fol=[]}
 if(s.t==='tract')tractFill(s,mission.st,true);
 if(s.dest)setMissionDestination(s.dest);else if(s.t==='collect'||s.t==='talk')setMissionDestination(c);else removeMissionMarker();
 updateMissionHud();say(s.txt)}
function mNext(){const s=mission.steps[mission.i];if(mission.i+1>=mission.steps.length){completeMission();return}say('Step complete!');try{gcSfx('ding')}catch(e){};mStart(mission.i+1)}
function nearObj(r){let b=null,bd=r;for(const o of mObjs){if(o.done)continue;const d=Math.hypot(o.x-P.position.x,o.z-P.position.z);if(d<bd){bd=d;b=o}}return b}
function buildStage(k,c){const gb=gH(c.x,c.z),bx=(w,h,d,x,y0,z,col)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:col}));m.position.set(c.x+x,gb+y0+h/2,c.z+z);sc.add(m);mBuilt.push(m)};
 if(k===1)bx(10,.5,14,0,0,0,0x9a9a94);
 if(k===2){bx(10,4,.4,0,.5,-7,0xe8e1cf);bx(10,4,.4,0,.5,7,0xe8e1cf);bx(.4,4,14,-5,.5,0,0xe8e1cf);bx(.4,4,14,5,.5,0,0xe8e1cf)}
 if(k===3){bx(10.6,.4,14.6,0,4.5,0,0x5a3a2a);bx(2.4,4,2.4,0,4.9,-6.2,0xe8e1cf);bx(.35,3,.35,0,8.9,-6.2,0xf0d070);bx(1.5,.35,.35,0,11.05,-6.2,0xf0d070)}}
function mInteract(){if(!mission||paused)return false;const s=mission.steps[mission.i],st=mission.st;
 if(s.t==='tract'){if(drv){say('Get out of the vehicle first (F)');return true}const o=tractNear();if(!o)return false;if(st.busy)return true;st.busy=1;try{gcSfx('knock')}catch(e){};say('Knock knock…');const m0=mission,i0=mission.i;
  setTimeout(()=>{if(mission!==m0||mission.i!==i0)return;st.busy=0;if(o.done)return;o.done=true;st.n++;if(o.mk){sc.remove(o.mk);o.mk=null}
   if(Math.random()<.6){try{gcDoorOpened()}catch(e){};tractResident(o);say(pickC(s.say)+' ('+st.n+'/'+s.n+(s.gift?' '+s.nouns+')':' tracts)'))}else say(s.gift?'No answer. You leave the '+s.noun+' on the porch. ('+st.n+'/'+s.n+' '+s.nouns+')':'No answer. You tuck a tract in the door. ('+st.n+'/'+s.n+' tracts)');
   try{achEvent('stat',s.gift?s.stat:'tracts_given',1)}catch(e){}
   if(s.gift){try{if(window.gcGiftUse&&gcGiftUse(s.stat)){missionReward+=3;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);achEvent('stat','own_gifts_used',1);say('One of your own '+s.nouns+', used. The church pays you back $3.')}}catch(e){}}
   if(!s.gift){try{if(window.gcTractUse&&gcTractUse()){missionReward+=2;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);achEvent('stat','own_tracts_used',1);say('One of your own tracts, used. The church pays you back $2.')}}catch(e){}}
   if(st.n>=s.n)try{achEvent('stat',s.gift?s.run:'tract_runs',1)}catch(e){}},1200);return true}
 if(s.t==='report'){if(atChurchOffice()){completeMission();return true}return false}
 if(s.t==='work'&&s.dest&&Math.hypot(s.dest.x-P.position.x,s.dest.z-P.position.z)<14){if(drv){say('Get out of the vehicle first (F)');return true}st.n++;buildStage(st.n,s.dest);say(s.stages[st.n-1]);return true}
 if(s.t==='collect'||s.t==='talk'){const o=nearObj(s.door?4.2:3.6);if(!o)return false;if(drv){say('Get out of the vehicle first (F)');return true}
  o.done=true;st.n++;if(o.mk){sc.remove(o.mk);o.mk=null}
  if(s.t==='collect'){disp(o.m);mObjs.splice(mObjs.indexOf(o),1);try{gcSfx('click')}catch(e){};say('Picked up '+st.n+'/'+s.n)}
  else{try{gcSfx('click')}catch(e){};say(pickC(s.say));if(s.follow){o.follow=true;o.keep=true;mission.fol.push(o)}if(s.gather){const a=st.n/s.n*6.283;o.keep=true;o.tx=s.dest.x+Math.cos(a)*5;o.tz=s.dest.z+Math.sin(a)*5}}
  return true}
 return false}
const st_busy_=s=>mission&&mission.st&&mission.st.busy;
function mUpdate(dt){muT-=dt;if(muT>0)return;muT=.2;const b=$('activityBtn');if(!mission){b.style.display='none';return}const s=mission.steps[mission.i];let lab=null;
 if(!drv){if(s.t==='collect'&&nearObj(3.6))lab='PICK UP · E';else if(s.t==='talk'&&nearObj(s.door?4.2:3.6))lab=s.door?'KNOCK · E':'TALK · E';else if(s.t==='tract'&&tractNear())lab=st_busy_(s)?'KNOCKING…':(s.gift?(s.lbl||'GIVE GIFT · E'):'HAND TRACT · E');else if(s.t==='work'&&Math.hypot(s.dest.x-P.position.x,s.dest.z-P.position.z)<14)lab='BUILD · E';else if(s.t==='report'&&atChurchOffice())lab='REPORT · E'}
 b.style.display=lab?'block':'none';if(lab)b.textContent=lab;updateMissionHud()}
function mTick(dt,now){if(!mission){nav.style.display='none';if(mObjs.length||mBuilt.length)mClearAll();return}
 {const s0=mission.steps[mission.i];if(s0.t==='airport'&&!mission.st.started){mission.st.started=1;findAirport(mission,s0)}
  if(s0.t==='fly'&&!s0.dest){const b=Math.random()*6.283,D=9000+Math.random()*5000,x=P.position.x+Math.sin(b)*D,z=P.position.z+Math.cos(b)*D;s0.ll=toLL(x,z);s0.dest=mission.pts.F={x,z};setMissionDestination(s0.dest);say('Fly to the mission field — follow the arrow')}
  if(s0.ll&&s0.dest){s0.dest.x=lx(s0.ll[1]);s0.dest.z=lz(s0.ll[0]);if(missionMarker)missionMarker.position.set(s0.dest.x,missionMarker.position.y,s0.dest.z)}}
 const s=mission.steps[mission.i],st=mission.st,px=P.position.x,pz=P.position.z,dd=s.dest?Math.hypot(s.dest.x-px,s.dest.z-pz):0;
 if(missionMarker){missionMarker.position.y=6+gH(missionMarker.position.x,missionMarker.position.z)+Math.sin(now*.003)*1.2;missionMarker.rotation.y+=dt*.8}
 for(const o of mObjs){const gb=gH(o.m.position.x,o.m.position.z);o.m.position.y=gb+(o.yb||0);if(o.mk){o.mk.position.set(o.x,(o.hy?o.hy+(o.hp&&o.hp.by!==undefined?o.hp.by:gb)-gb:(o.door?3.1:2.6))+gb+Math.sin(now*.004+o.x)*.25,o.z);o.mk.rotation.y+=dt*2}
  const m=o.m,dx=px-m.position.x,dz=pz-m.position.z,d=Math.hypot(dx,dz);
  if(o.follow){m.visible=!drv;if(drv){m.position.x=px;m.position.z=pz}else if(d>3.2){const sp=Math.min((isRun?8:4)*dt,d-3);m.position.x+=dx/d*sp;m.position.z+=dz/d*sp;m.rotation.y=Math.atan2(dx,dz);walk(m,now*.012,.8)}else walk(m,0,0)}
  else if(o.tx!==undefined&&Math.hypot(o.tx-m.position.x,o.tz-m.position.z)>.6){const ex=o.tx-m.position.x,ez=o.tz-m.position.z,e=Math.hypot(ex,ez);m.position.x+=ex/e*3*dt;m.position.z+=ez/e*3*dt;m.rotation.y=Math.atan2(ex,ez);walk(m,now*.012,.8);o.x=m.position.x;o.z=m.position.z}
  else if(!o.door&&o.m.lL&&d<14){m.rotation.y=Math.atan2(dx,dz);walk(m,0,0)}}
 if(s.t==='go'&&dd<14){if(s.veh&&!drv){if(now-st.hint>4000){st.hint=now;say('Arrive in a vehicle — press C (car) or B (bike) to get one')}}else mNext()}
 else if(s.t==='veh'&&drv)mNext();
 else if(s.t==='airport'){const a=nearestAirportRunway();if(a&&a.dist<200&&a.length>=350)mNext()}
 else if(s.t==='plane'){if(drv&&drv.t==='plane')mNext()}
 else if(s.t==='fly'){if(drv&&drv.t==='plane'&&agl(drv)>40)st.flew=1;
  if(!st.chk&&dd<1500&&chDone(s.dest.x,s.dest.z)){st.chk=1;if(inWater(s.dest.x,s.dest.z)||blocked(s.dest.x,s.dest.z,6)){fix:for(let r=40;r<=700;r+=40)for(let k=0;k<8;k++){const a=k/8*6.283,x=s.dest.x+Math.cos(a)*r,z=s.dest.z+Math.sin(a)*r;if(!inWater(x,z)&&!blocked(x,z,8)){s.dest.x=x;s.dest.z=z;s.ll=toLL(x,z);break fix}}}}
  if(st.flew&&dd<300&&(!drv||(drv.t==='plane'&&agl(drv)<2&&drv.v<6)))mNext()}
 else if(s.t==='hold'){const inn=dd<(s.r||12);st.prog=Math.max(0,Math.min(100,st.prog+(inn?dt/s.sec*100:-dt*5)));if(st.prog>=100)mNext()}
 else if((s.t==='collect'||s.t==='talk'||s.t==='work'||s.t==='tract')&&st.n>=s.n)mNext();
 if(s.t==='tract')tractTick(s,st,now);
 navUpdate();mUpdate(dt)}
function acceptSelectedMission(){
 if(!atChurchOffice()){say('You must be at the church mission desk');return}
 const type=missionTypes[selectedMission];let base=insideChurch?{x:insideChurch.doorX+insideChurch.outX*2.2,z:insideChurch.doorZ+insideChurch.outZ*2.2,name:insideChurch.name||'Local church',church:insideChurch}:nearestChurch();
 if(!base){base={x:P.position.x+Math.sin(yaw)*65,z:P.position.z+Math.cos(yaw)*65,name:'Temporary field base'}}
 if(mission)mAbort();
 const a0=yaw+1.2,pts={base:{x:base.x,z:base.z},A:freeSpot(base.x+Math.sin(a0)*150,base.z+Math.cos(a0)*150),B:freeSpot(base.x+Math.sin(a0+1.4)*300,base.z+Math.cos(a0+1.4)*300)};
 mission={type,base,pts,steps:MSTEPS[type.id](),i:0,st:null,fol:[],reward:Math.round((200+selectedMission*75)*(window.gcRewardMul?gcRewardMul():1))};
 $('missionPanel').style.display='none';mStart(0);banner('MISSION ACCEPTED',type.name+' — '+mission.steps.length+' steps',3000)}
function completeMission(){if(!mission)return;try{gcSfx('fanfare')}catch(e){};try{gcDailyDone(mission.type)}catch(e){};try{gcWeeklyDone(mission.type)}catch(e){};achEvent('mission',mission.type.id,mission.reward);const name=mission.type.name,r=mission.reward,dm=(()=>{try{return gcDMComplete(mission.type)}catch(e){return null}})(),rg=dm?null:gcRegPay(mission.type);mClearAll();mission=null;removeMissionMarker();$('funds').textContent='Wallet: $'+Math.floor(missionReward);updateMissionHud();banner('MISSION COMPLETE',dm?name+' \u2014 paid $'+dm.pay+(dm.bonus?' + $'+dm.bonus+' bonus for all three assignments today!'+(dm.sk>1?' \uD83D\uDD25 '+dm.sk+'-day streak (+$'+dm.sb+')':''):' \u00B7 '+dm.n+' of 3 assignments done today'):(rg?name+' \u2014 paid $'+rg.pay+(rg.first?' (a small thank-you; today\u2019s three church assignments pay more)':' (a smaller thank-you for a repeat today)'):name+' \u2014 finished'),dm&&dm.bonus?6500:4500)}

// ================= AIRLIFT MISSION + NAV ARROW =================
missionTypes.push({id:'airlift',name:'Airlift: Aid Flight',desc:'Load aid at the church, follow the arrow to the nearest airport, take an airplane, and land anywhere near a distant mission field to deliver it.'});
MSTEPS.airlift=()=>[S_('collect','Load the aid crates at the church',{n:3,p:'base',r:26,col:0x3a9a5a}),S_('airport','Go to the nearest airport — follow the arrow'),S_('plane','Get an airplane: leave your vehicle, then press + PLANE (or P)'),S_('fly','Fly to the mission field — land anywhere near it'),S_('talk','Greet the missionary',{n:1,p:'F',r:25,say:['“You made it! We have been waiting for this aid.”']}),S_('collect','Unload the aid crates',{n:3,p:'F',r:20,col:0x3a9a5a})];
const nav=document.createElement('div');nav.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 70px);transform:translateX(-50%);z-index:6;display:none;text-align:center;color:#ffe39a;font:800 13px system-ui;text-shadow:0 1px 4px #000;pointer-events:none';
nav.innerHTML='<div id="navA" style="width:0;height:0;margin:0 auto;border-left:20px solid transparent;border-right:20px solid transparent;border-bottom:52px solid #ffd447;filter:drop-shadow(0 2px 4px #000)"></div><div id="navT"></div>';document.body.appendChild(nav);
function navUpdate(){const s=mission&&mission.steps[mission.i],d=s&&s.dest&&['go','hold','work','airport','fly','report','tract'].includes(s.t)?s.dest:null;if(!d){nav.style.display='none';return}
 const dx=d.x-P.position.x,dz=d.z-P.position.z,dist=Math.hypot(dx,dz),f=dx*Math.sin(yaw)+dz*Math.cos(yaw),r=-dx*Math.cos(yaw)+dz*Math.sin(yaw);
 $('navA').style.transform='rotate('+Math.atan2(r,f)+'rad)';$('navT').textContent=gcDist(dist)+(s.t==='airport'?' · AIRPORT':s.t==='fly'?' · MISSION FIELD':'');nav.style.display='block'}
async function findAirport(m,s){const ll=toLL(P.position.x,P.position.z);
 for(const R of [40000,120000,300000]){const q='[out:json][timeout:25];way["aeroway"="runway"](around:'+R+','+ll[0].toFixed(5)+','+ll[1].toFixed(5)+');out geom 60;';let els=null;
  for(const u of DIRECT){const ac=new AbortController(),to=setTimeout(()=>ac.abort(),20000);try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:ac.signal});if(!r.ok)continue;const j=await r.json();if(/error|timed out/i.test(j.remark||''))continue;els=j.elements||[];break}catch(e){}finally{clearTimeout(to)}}
  if(mission!==m||m.steps[m.i]!==s)return;if(els===null){s.fail=1;return}
  let best=null,bd=1e18;for(const el of els){const g=el.geometry;if(!g||g.length<2)continue;let len=0;for(let i=1;i<g.length;i++)len+=Math.hypot((g[i].lat-g[i-1].lat)*111000,(g[i].lon-g[i-1].lon)*111000*Math.cos(g[0].lat*RAD));if(len<350)continue;const c=g[Math.floor(g.length/2)],d=Math.hypot(lx(c.lon)-P.position.x,lz(c.lat)-P.position.z);if(d<bd){bd=d;best=[c.lat,c.lon]}}
  if(best){s.ll=best;s.dest={x:lx(best[1]),z:lz(best[0])};setMissionDestination(s.dest);say('Nearest airport found — follow the arrow');return}}
 s.fail=1}

reset();requestAnimationFrame(tick);
;

// #### 14-ui-menu-controls.js
// ================= SIMPLIFIED UI: MENU + ACTION =================
(()=>{const $$=id=>document.getElementById(id),menu=$$('menuPop'),act=$$('actPop');let home=null,homeK='',hudHidden=false;const hKey=()=>'gc_home_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),hSync=()=>{const k=hKey();if(k===homeK)return;homeK=k;let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){}home=Array.isArray(v)&&isFinite(+v[0])&&isFinite(+v[1])?[+v[0],+v[1]]:null};
const open=p=>{p.style.display='flex'},shut=()=>{menu.style.display='none';act.style.display='none'};
[menu,act].forEach(p=>{p.addEventListener('click',e=>{if(e.target===p||e.target.hasAttribute('data-close'))shut()})});
$$('menuBtn').onclick=()=>open(menu);
menu.querySelectorAll('.mh').forEach(h=>h.onclick=()=>{const g=h.parentNode,was=g.classList.contains('open');menu.querySelectorAll('.mg').forEach(x=>x.classList.remove('open'));if(!was)g.classList.add('open')});
const veh={car:()=>spawnVeh('car'),moto:()=>spawnVeh('moto'),ski:()=>spawnVeh('ski'),bike:()=>spawnVeh('bike'),scoot:()=>spawnVeh('scoot'),plane:()=>spawnPlane()};
const toggleP=id=>{const p=$$(id);p.style.display=p.style.display==='block'?'none':'block'};
const ll=()=>toLL(P.position.x,P.position.z);
const acts={char:()=>openCustomization(),map:()=>$$('tp').click(),interact:()=>{if(!mInteract()&&!(window.cpInteract&&window.cpInteract()))interactChurch()},veh:()=>toggleVeh(),run:()=>toggleRun(),
 voice:()=>window.gcVoice&&gcVoice(),mission:()=>$$('missionBtn').click(),job:()=>window.gcJob&&gcJob(),biz:()=>window.gcBiz&&gcBiz(),gps:()=>window.gcGps&&gcGps(),wardrobe:()=>window.gcWardrobe&&gcWardrobe(),plant:()=>cpPlant(),pack:()=>window.gcPack&&gcPack(),prayers:()=>window.gcPrayers&&gcPrayers(),smuggle:()=>window.gcSmuggle&&gcSmuggle(),sound:()=>gcSoundToggle(),sfxvol:()=>gcSfxVol(),music:()=>gcMusicToggle(),musicvol:()=>gcMusicVol(),manage:()=>cpOpen(),calendar:()=>gcCal(),photo:()=>gcPhoto(),emote:()=>gcEmote(),greet:()=>gcGreet(),low:()=>gcLow(),intlight:()=>gcIntLight(),txtsize:()=>gcTxtSize(),hcontrast:()=>gcHC(),colorblind:()=>window.gcCB&&gcCB(),reduce:()=>gcReduce(),howto:()=>gcHowTo(),journal:()=>window.gcJournal&&gcJournal(),letters:()=>window.gcLetters&&gcLetters(),news:()=>window.gcNews&&gcNews(),passport:()=>window.gcPassport&&gcPassport(),phone:()=>window.gcPhone&&gcPhone(),supply:()=>window.gcSupply&&gcSupply(),suggest:()=>window.gcSuggest&&gcSuggest(),bug:()=>window.gcBug&&gcBug(),backup:()=>gcBackup(),share:()=>gcShare(),savespot:()=>gcSave(),spots:()=>gcSpots(),stars:()=>window.gcStars&&gcStars(),birds:()=>window.gcBirds&&gcBirds(),rocks:()=>window.gcRocks&&gcRocks(),nature:()=>window.gcNature&&gcNature(),quiet:()=>window.gcQuiet&&gcQuiet(),fireworks:()=>window.gcFireworks&&gcFireworks(),coins:()=>window.gcCoins&&gcCoins(),shells:()=>window.gcShells&&gcShells(),pets:()=>window.gcPets&&gcPets(),camp:()=>window.gcCamp&&gcCamp(),picnic:()=>window.gcPicnic&&gcPicnic(),photochal:()=>window.gcPhotoLog&&gcPhotoLog(),cards:()=>window.gcCards&&gcCards(),unoonline:()=>window.gcUnoOnline&&gcUnoOnline(),tickets:()=>window.gcTickets&&gcTickets(),fish:()=>window.gcFishing&&gcFishing(),wild:()=>window.gcWild&&gcWild(),sethome:()=>{hSync();home=ll();try{localStorage.setItem(homeK,JSON.stringify(home))}catch(e){}say('Home set here')},home:()=>{hSync();if(!home)say('No home set yet — use "Set home here"');else teleport(home[0],home[1])},
 where:()=>{const c=ll();say(c[0].toFixed(5)+', '+c[1].toFixed(5))},
 copy:()=>{const c=ll(),t=c[0].toFixed(6)+', '+c[1].toFixed(6);try{navigator.clipboard.writeText(t).then(()=>say('Copied '+t),()=>say(t))}catch(e){say(t)}},
 level:()=>{pitch=0;say('Looking level')},
 hv_top:()=>gcHV('top'),hv_funds:()=>gcHV('funds'),hv_needs:()=>gcHV('needs'),hv_mis:()=>gcHV('mis'),hv_mini:()=>gcHV('mini'),hv_ach:()=>gcHV('ach'),hv_clock:()=>gcHV('clock'),
 hud:()=>{hudHidden=!hudHidden;['top','mini','cr'].forEach(i=>{const e=$$(i);if(e)e.style.visibility=hudHidden?'hidden':'visible'})},
 police:()=>window.gcPolice&&gcPolice(),
 units:()=>window.gcUnitsToggle&&gcUnitsToggle(),
 refresh:()=>{if(!true)return;try{achEvent('stat','refreshes',1)}catch(e){}try{window.gcCloudSave&&gcCloudSave()}catch(e){}setTimeout(()=>location.reload(),400)},
 full:()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen();else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen()}};
menu.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=b.dataset.m;shut();
 if(k==='char')openCustomization();else if(k==='tp')$$('tp').click();else if(k==='wx')toggleP('wxPanel');else if(k==='mp')toggleP('mpPanel');else if(k==='cp')cpOpen();
 else if(k==='clearv'){clearVehs();say('Vehicles removed')}else if(veh[k])veh[k]()});
[act,menu].forEach(box=>box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const k=b.dataset.a;shut();
 if(k==='garage')return window.openGarage&&window.openGarage();if(acts[k])return acts[k]();if(veh[k])return veh[k]();
 if(/^t\d+$/.test(k)){tod=+k.slice(1);if(window.gcSim)gcSim();return}
 if(k.startsWith('w:')){const w=k.slice(2);if(w){wxAuto=false;wxKey=w}else wxAuto=true}}));
// first-person only
setViewMode(false);
})();
// ================= ON-SCREEN PLANE CONTROLS (phones) =================
(()=>{const $$=id=>document.getElementById(id),hud=$$('planeHud');let thr=false;
// joystick = steer (left/right) + throttle/brake (up/down); buttons add what the keyboard has: climb (Space), descend (Ctrl), brake (S), latched throttle (W)
const hold=(id,code)=>{const b=$$(id),on=e=>{e.preventDefault();K[code]=1;b.style.filter='brightness(1.5)';try{b.setPointerCapture(e.pointerId)}catch(_){}},off=()=>{K[code]=0;b.style.filter=''};
 b.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,off))};
hold('plClimb','Space');hold('plDive','ControlLeft');hold('plBrk','KeyS');
const setThr=v=>{thr=v;K.KeyW=v?1:0;$$('plThr').classList.toggle('on',v);$$('plThr').innerHTML=v?'THROTTLE<br>ON':'THROTTLE<br>HOLD'};
$$('plThr').addEventListener('pointerdown',e=>{e.preventDefault();setThr(!thr)});
$$('plBrk').addEventListener('pointerdown',()=>{if(thr)setThr(false)});
$$('plExit').addEventListener('pointerdown',e=>{e.preventDefault();setThr(false);toggleVeh()});
let was=false;
setInterval(()=>{const fl=!!(drv&&drv.t==='plane');
 if(fl!==was){was=fl;hud.style.display=fl?'block':'none';if(!fl){setThr(false);K.Space=0;K.ControlLeft=0;K.KeyS=0}}
 if(fl){const kmh=Math.round(Math.abs(drv.v)*3.6),alt=gcAlt(drv.g.position.y+(ELEV0||0)),air=agl(drv)>1.2;
  $$('plInfo').innerHTML='SPEED '+gcSpd(drv.v)+' · ALT '+alt+'<small>'+(air?'Stick: steer · Climb/Descend buttons':kmh<150?'Hold THROTTLE until '+gcSpd(150/3.6)+', then press CLIMB':'Press CLIMB to take off!')+'</small>'}},150);
})();
;
