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
function mkRemoteVeh(t,pc){window.__mpMk=true;let v;try{v=mkVeh(t,0,0,0)}finally{window.__mpMk=false}v.rider.visible=false;paintV(v,pc);return v}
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
function spawnPlane(){if(paused||over)return;if(drv){say('Exit your current vehicle first');return}const a=nearestAirportRunway();if(!a||a.dist>220){say('You can only get an airplane at an airport. Go to a mapped airport runway.');return}if(a.length<350){say('This runway is too short for the airplane');return}vs=vs.filter(v=>{if(v.t==='plane'&&v!==drv){killVeh(v);return false}return true});const d1=Math.hypot(P.position.x-a.x1,P.position.z-a.z1),d2=Math.hypot(P.position.x-a.x2,P.position.z-a.z2),forward=d1<d2,dx=a.x2-a.x1,dz=a.z2-a.z1,h=forward?Math.atan2(dx,dz):Math.atan2(-dx,-dz),ux=Math.sin(h),uz=Math.cos(h),startX=(forward?a.x1:a.x2)+ux*24,startZ=(forward?a.z1:a.z2)+uz*24;const v=mkVeh('plane',startX,startZ,h);v.g.position.y=gH(startX,startZ);const runway=new THREE.Mesh(new THREE.BoxGeometry(a.width,.12,a.length),new THREE.MeshLambertMaterial({color:0x34383c}));{const h1=gH(a.x1,a.z1),h2=gH(a.x2,a.z2);runway.position.set((a.x1+a.x2)/2,(h1+h2)/2+.02,(a.z1+a.z2)/2);runway.rotation.order='YXZ';runway.rotation.y=Math.atan2(dx,dz);runway.rotation.x=-Math.atan2(h2-h1,a.length)}sc.add(runway);v.runway=runway;enterVeh(v);say('Airplane ready on '+a.name+'. W accelerate · Space take off / climb · Ctrl descend · A/D steer');}
function spawnVeh(t){if(paused||over)return;if(gcJailed()){say('⛓️ No vehicles while you\'re in jail.');return}if(drv){say('Exit first (F)');return}
 const S=VS[t],px=P.position.x,pz=P.position.z;let s=null;
 const front=ok=>{for(const d of[5,7,10,14,20,30,45])for(const o of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4]){const a=yaw+o,x=px+Math.sin(a)*d,z=pz+Math.cos(a)*d;if(ok(x,z))return[x,z]}return null};
 if(t==='ski'){s=front(wOK)||waterSpot();if(!s){say('No water found nearby (map may still be loading)');return}}
 else{s=front((x,z)=>lOK(x,z,S.rad))||landSpot(px,pz,3,30,S.rad);if(!s){say('No room to spawn here');return}}
 vs=vs.filter(v=>{if(v.t===t&&v!==drv){killVeh(v);return false}return true});
 const v=mkVeh(t,s[0],s[1],yaw+Math.PI/2),d=Math.hypot(s[0]-px,s[1]-pz);
 if(d<16)enterVeh(v);else say(S.n+' spawned '+Math.round(d)+' m '+compass(v)+' (dot on the minimap)')}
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
function driveStep(dt,f,r){const v=drv,S=window.GARAGE?GARAGE.eff(v.t):VS[v.t],g=v.g,bst=(K.ShiftLeft||sprint||(wRun&&K.KeyW))?1.25:1,mx=S.max*bst;if(v.t==='plane'){flightStep(dt,f,r);return}f=Math.max(-1,Math.min(1,f));r=Math.max(-1,Math.min(1,r));if(window.gcFuelUse)f=gcFuelUse(v,dt,f);
 if(f>.05){if(v.v<-.5)v.v+=S.br*dt;else v.v+=S.ac*bst*f*dt*Math.max(0,1-Math.max(0,v.v)/mx)}
 else if(f<-.05){if(v.v>.5)v.v-=S.br*dt;else v.v-=S.ac*.5*-f*dt*Math.max(0,1-Math.max(0,-v.v)/(S.max*.3))}
 else v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),S.drag*dt);
 if(K.Space)v.v*=Math.exp(-3.5*dt);
 if(v.v>mx)v.v-=Math.min(v.v-mx,20*dt);
 v.v=Math.max(-S.max*.3,v.v);
 if(ELEV0!==null&&Math.abs(v.v)>.5&&v.t!=='ski'){const sl=gSlope(g.position.x,g.position.z,Math.sin(v.h),Math.cos(v.h));v.v-=Math.max(-.35,Math.min(.35,sl))*6*dt}
 const sf=Math.max(-1,Math.min(1,v.v/5))/(1+Math.abs(v.v)/S.max*.9);v.h-=r*S.turn*sf*dt;
 const sh=Math.sin(v.h),ch=Math.cos(v.h),ok=(x,z)=>v.t==='ski'?(inWater(x,z)&&inWater(x+sh*1.6,z+ch*1.6)&&!hit(x,z)):(!blocked(x,z,S.rad)&&dry(x,z)&&dry(x+sh*S.rad*1.2,z+ch*S.rad*1.2));
 const ox=g.position.x,oz=g.position.z,dx=sh*v.v*dt,dz=ch*v.v*dt,was=!ok(ox,oz);
 if(was||ok(ox+dx,oz+dz)){g.position.x=ox+dx;g.position.z=oz+dz}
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
 if(drv){$('veh').textContent=VS[drv.t].n+' Lv'+(window.GARAGE?GARAGE.lv(drv.t):1)+': '+Math.round(Math.abs(drv.v)*3.6)+' km/h \u00b7 F exit \u00b7 Shift boost \u00b7 Space/FIRE brake'}
 else if(pax){$('veh').textContent='Riding with another player \u00b7 F to get out once stopped'}
 else{const out=[];['car','moto','ski','bike','scoot'].forEach(t=>{let bd=1e9,bv=null;vs.forEach(v=>{if(v.t===t){const d=vdist(v);if(d<bd){bd=d;bv=v}}});if(bv)out.push(VS[t].n+' '+Math.round(bd)+'m '+compass(bv))});$('veh').textContent=(out.length?out.join(' \u00b7 ')+' \u00b7 F to enter \u00b7 ':'')+'C car \u00b7 B bike \u00b7 J jet ski to spawn'}}

