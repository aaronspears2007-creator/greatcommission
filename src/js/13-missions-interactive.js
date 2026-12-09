// ================= INTERACTIVE MISSIONS =================
// (moved here from the mission-desk file when index.html was split into src/js files: these functions are defined in this file)
$('acceptMission').onclick=acceptSelectedMission;$('activityBtn').onclick=mInteract;
const S_=(t,txt,o)=>Object.assign({t,txt},o),BACK=S_('go','Return to the church',{p:'base'}),REP='Report to the mission desk inside the church';
const MSTEPS={
 bibles:()=>[S_('collect','Load the Bible boxes at the church',{n:3,p:'base',r:26,col:0x7a4a2a}),S_('veh','Get a vehicle to carry the Bibles (C car · B bike)'),S_('go','Drive to the community center',{p:'A',veh:1}),S_('talk','Hand Bibles to the people waiting',{n:3,p:'A',r:9,say:['“Thank you — I have wanted a Bible.”','“God bless you for coming.”','“I will read it tonight.”']}),{...BACK},S_('report',REP)],
 missionary:()=>[S_('go','Walk to the pickup point',{p:'A'}),S_('talk','Greet the two missionaries',{n:2,p:'A',r:6,follow:1,say:['“Ready to go — lead the way!”','“Thank you for the ride.”']}),S_('veh','Get a vehicle (C car · B bike)'),S_('go','Take the missionaries to their assignment',{p:'B',veh:1}),S_('talk','Meet the local pastor',{n:1,p:'B',r:5,release:1,say:['“Welcome! We have been praying for you.”']}),S_('collect','Help unload the supplies',{n:3,p:'B',r:12,col:0x2f6f9f}),{...BACK},S_('report',REP)],
 preach:()=>[S_('go','Walk to the town plaza',{p:'A'}),S_('talk','Invite people to the gathering',{n:4,p:'A',r:16,gather:1,say:['“I will come listen.”','“Sure, what is it about?”','“Count me in.”','“I have time.”']}),S_('hold','Stand on the stage and preach',{p:'A',sec:20,r:10,stage:1}),S_('talk','Pray with those who ask',{n:2,p:'A',r:8,say:['“Thank you for praying with me.”','“I needed that today.”']}),{...BACK},S_('report',REP)],
 tracts:()=>[S_('collect','Pick up the tract boxes at the church',{n:3,p:'base',r:24,col:0xd8b04a}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Hand a gospel tract to each house (walk up to a house, press E)',{n:25,p:'A',say:['“Oh, thank you — I’ll read it.”','“Come back any time.”','“Please pray for my family.”','“Thanks for stopping by.”','“God bless.”','“I’d like to hear more.”','“Is this from the church down the road?”','“Thank you, I’ll give it to my wife.”']}),{...BACK},S_('report',REP)],
 xmas:()=>[S_('collect','Load the Christmas gift bags at the church',{n:3,p:'base',r:24,col:0xc0392b}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Deliver a Christmas gift bag to each house (walk up to a house, press E)',{n:15,p:'A',gift:1,noun:'gift bag',nouns:'gifts',stat:'gifts_given',run:'xmas_runs',lbl:'GIVE GIFT \u00B7 E',say:['\u201cOh, how kind \u2014 Merry Christmas!\u201d','\u201cThank you, this made my day.\u201d','\u201cGod bless you this Christmas.\u201d','\u201cWould you like to come in for cocoa?\u201d','\u201cWe will see you at the Christmas Eve service!\u201d','\u201cThank you for thinking of us.\u201d']}),{...BACK},S_('report',REP)],
 food:()=>[S_('collect','Load the Thanksgiving food boxes at the church',{n:3,p:'base',r:24,col:0xb5651d}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Deliver a food box to each house (walk up to a house, press E)',{n:12,p:'A',gift:1,noun:'food box',nouns:'boxes',stat:'food_given',run:'food_runs',lbl:'GIVE FOOD BOX \u00B7 E',say:['\u201cThank you \u2014 this will feed my whole family.\u201d','\u201cHappy Thanksgiving to you too!\u201d','\u201cWe were not sure how we would manage this year.\u201d','\u201cGod bless your church.\u201d','\u201cWould you like to stay for a bite?\u201d']}),{...BACK},S_('report',REP)],
 egg:()=>[S_('collect','Load the Easter baskets at the church',{n:3,p:'base',r:24,col:0xe48fc1}),S_('go','Walk to the neighborhood',{p:'A'}),S_('tract','Hand an egg basket to each family (walk up to a house, press E)',{n:12,p:'A',gift:1,noun:'egg basket',nouns:'baskets',stat:'eggs_given',run:'egg_runs',lbl:'GIVE BASKET \u00B7 E',say:['\u201cThe kids will love this!\u201d','\u201cHe is risen! Happy Easter.\u201d','\u201cMay we come to your Easter service?\u201d','\u201cLook, a basket just for us!\u201d','\u201cThank you for the surprise.\u201d']}),{...BACK},S_('report',REP)],
 build:()=>[S_('collect','Gather lumber and bricks at the church',{n:4,p:'base',r:28,col:0x9a6a3a}),S_('veh','Get a vehicle to haul the materials (C car · B bike)'),S_('go','Drive to the church planting site',{p:'A',veh:1}),S_('work','Build the church: foundation, walls, roof',{n:3,p:'A',stages:['Foundation laid!','Walls raised!','Roof and steeple finished!']}),S_('hold','Hold the dedication prayer service',{p:'A',sec:15,r:14}),{...BACK},S_('report',REP)],
 aid:()=>[S_('collect','Load food, water and medicine at the church',{n:3,p:'base',r:26,col:0x3a9a5a}),S_('veh','Get a vehicle to carry the aid (C car · B bike)'),S_('go','Drive to the village in need',{p:'A',veh:1}),S_('talk','Give aid to the families',{n:4,p:'A',r:14,say:['“Thank you — we had nothing.”','“God bless your church.”','“This will feed us for days.”','“Thank you for caring.”']}),{...BACK},S_('report',REP)]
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
function stepText(){const s=mission.steps[mission.i],st=mission.st;let t='['+(mission.i+1)+'/'+mission.steps.length+'] '+s.txt;if(s.n)t+=' ('+st.n+'/'+s.n+')';if(s.t==='hold')t+=' — '+Math.round(st.prog)+'%';if(s.t==='airport'&&!s.dest)t+=s.fail?' — no airport data; explore to find one':' — locating…';if(s.dest&&['go','hold','work','airport','fly','tract'].includes(s.t))t+=' · '+Math.round(Math.hypot(s.dest.x-P.position.x,s.dest.z-P.position.z))+' m';return t}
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
 $('navA').style.transform='rotate('+Math.atan2(r,f)+'rad)';$('navT').textContent=(dist>=1000?(dist/1000).toFixed(1)+' km':Math.round(dist)+' m')+(s.t==='airport'?' · AIRPORT':s.t==='fly'?' · MISSION FIELD':'');nav.style.display='block'}
async function findAirport(m,s){const ll=toLL(P.position.x,P.position.z);
 for(const R of [40000,120000,300000]){const q='[out:json][timeout:25];way["aeroway"="runway"](around:'+R+','+ll[0].toFixed(5)+','+ll[1].toFixed(5)+');out geom 60;';let els=null;
  for(const u of DIRECT){const ac=new AbortController(),to=setTimeout(()=>ac.abort(),20000);try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:ac.signal});if(!r.ok)continue;const j=await r.json();if(/error|timed out/i.test(j.remark||''))continue;els=j.elements||[];break}catch(e){}finally{clearTimeout(to)}}
  if(mission!==m||m.steps[m.i]!==s)return;if(els===null){s.fail=1;return}
  let best=null,bd=1e18;for(const el of els){const g=el.geometry;if(!g||g.length<2)continue;let len=0;for(let i=1;i<g.length;i++)len+=Math.hypot((g[i].lat-g[i-1].lat)*111000,(g[i].lon-g[i-1].lon)*111000*Math.cos(g[0].lat*RAD));if(len<350)continue;const c=g[Math.floor(g.length/2)],d=Math.hypot(lx(c.lon)-P.position.x,lz(c.lat)-P.position.z);if(d<bd){bd=d;best=[c.lat,c.lon]}}
  if(best){s.ll=best;s.dest={x:lx(best[1]),z:lz(best[0])};setMissionDestination(s.dest);say('Nearest airport found — follow the arrow');return}}
 s.fail=1}

reset();requestAnimationFrame(tick);
