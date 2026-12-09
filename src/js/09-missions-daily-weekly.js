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
function gcRegPay(type){try{const o=gcDMState();if(!o.reg||typeof o.reg!=='object')o.reg={};const id=type.id,c=o.reg[id]||0,mul=gcDMMul(),pay=Math.max(5,Math.round((DM_BASE[id]||150)*(c?.15:.35)*mul/5)*5);o.reg[id]=c+1;missionReward+=pay;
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
 if(e.code==='KeyE'&&!e.repeat){if(!mInteract()&&!(window.cpInteract&&window.cpInteract()))interactChurch()}if(e.code==='KeyR'&&!e.repeat)toggleRun();if(e.code==='KeyF')toggleVeh();if(e.code==='KeyU'&&!e.repeat)openCustomization();if(e.code==='KeyK'&&!e.repeat&&window.openGarage)window.openGarage();if(e.code==='KeyM'&&!e.repeat)document.getElementById('menuBtn').click();if(e.code==='KeyC')spawnVeh('car');if(e.code==='KeyB')spawnVeh('moto');if(e.code==='KeyJ')spawnVeh('ski');if(e.code==='KeyP'&&!e.repeat)spawnPlane();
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
function moveLookPointer(e){const p=lookPointers.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(lookPointers.size>=2){const a=[...lookPointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(gcPD>0&&d>0)gcZoomBy(d/gcPD);gcPD=d;return}gcPD=0;yaw-=dx*.005;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*.004))}
cv.addEventListener('pointerdown',e=>{beginLookPointer(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
window.addEventListener('pointermove',moveLookPointer,{passive:true});
window.addEventListener('pointerup',endLookPointer);window.addEventListener('pointercancel',endLookPointer);
// tap the minimap to teleport (minimap is centered on you, ~1.2 km across)
mini.addEventListener('pointerdown',e=>{if(gcJailed()){e.stopPropagation();return}const r=mini.getBoundingClientRect(),k=WIN/r.width;P.position.x+=(e.clientX-r.left-r.width/2)*k;P.position.z+=(e.clientY-r.top-r.height/2)*k;if(drv){drv.g.position.x=P.position.x;drv.g.position.z=P.position.z}e.stopPropagation()});
$('re').onclick=reset;
