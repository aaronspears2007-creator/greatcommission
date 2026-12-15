// ===== bundle-04.js: 6 game files joined in load order (15-npcs-police.js ... 20-small-extras.js). Each original file starts at its "#### file" line. =====

// #### 15-npcs-police.js
// ================= NPCs: pedestrians + traffic (lightweight: 1 mesh each, shared geometry, hard caps, distance despawn) =================
(()=>{let on=true,low=0;const peds=[],cars=[],RC=16;let MAXP=12,MAXC=9,densT=0;
 // v106: how many people and cars appear depends on how built-up the loaded map is (buildings per 400 m area): empty countryside ~2 cars/4 people, a dense downtown ~24 cars/40 people
 const popTick=()=>{let nb=0,nd=0;chunks.forEach(c=>{if(c.done){nd++;nb+=c.polys.length}});if(!nd)return;const f=Math.max(0,Math.min(1,(nb/nd-8)/420));MAXP=Math.round(3+37*f);MAXC=Math.round(2+22*f)};
 const hv=()=>{try{const I=gcDateInfo();return I&&I.hols&&I.hols.length?1.5:1}catch(e){return 1}};
const mat=new THREE.MeshLambertMaterial({vertexColors:true});const MKG=new THREE.OctahedronGeometry(.2),MKF=gcCBreg(new THREE.MeshBasicMaterial({color:0xffa31a}),0xffa31a,0xe69f00),MKW=gcCBreg(new THREE.MeshBasicMaterial({color:0x39a0ff}),0x39a0ff,0x56b4e9);
function mk(parts){const pos=[],col=[];for(const [x,y,z,sx,sy,sz,c] of parts){const x0=x-sx/2,x1=x+sx/2,y0=y,y1=y+sy,z0=z-sz/2,z1=z+sz/2,V=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
 for(const f of[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]]){for(const k of[0,2,1,0,3,2]){const v=V[f[k]];pos.push(v[0],v[1],v[2]);col.push(c[0],c[1],c[2])}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));g.computeVertexNormals();return g}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SK=[[.84,.64,.49],[.55,.35,.22],[.95,.78,.6],[.42,.26,.17]],SH=[[.8,.2,.2],[.2,.45,.8],[.2,.6,.35],[.9,.75,.2],[.9,.9,.9],[.5,.3,.6],[.15,.15,.18]],PA=[[.15,.2,.35],[.2,.2,.22],[.35,.3,.2],[.4,.45,.55]],HR=[[.15,.1,.07],[.08,.08,.08],[.55,.4,.2],[.7,.65,.5]];
const pg=[];for(let i=0;i<10;i++){const sk=pick(SK),sh=pick(SH),pa=pick(PA),hr=pick(HR);pg.push(gcBody.staticGeo({skin:sk,shirt:sh,pants:pa,hair:hr},.758,{look:gcBody.randomLook(i%2?'f':'m')}))} // v245: same body as every other person
const CC=[[.75,.1,.1],[.15,.3,.7],[.85,.85,.87],[.1,.1,.12],[.5,.52,.55],[.15,.45,.3],[.9,.75,.15],[.6,.35,.15]];
const cgs=[];CC.forEach((c,i)=>{const wh=[.08,.08,.09],gl=[.45,.62,.75];const body=(top)=>[[0,.32,0,1.9,.62,4.3,c],[0,.94,-.15,1.62,.55,2.3,gl],[0,1.49,-.15,1.66,.07,2.34,c],[-.95,0,1.35,.26,.62,.62,wh],[.95,0,1.35,.26,.62,.62,wh],[-.95,0,-1.35,.26,.62,.62,wh],[.95,0,-1.35,.26,.62,.62,wh],[-.62,.5,2.16,.4,.16,.05,[1,.95,.7]],[.62,.5,2.16,.4,.16,.05,[1,.95,.7]],[-.62,.5,-2.16,.4,.16,.05,[.9,.1,.1]],[.62,.5,-2.16,.4,.16,.05,[.9,.1,.1]],[0,.18,2.17,1.84,.2,.1,[.12,.12,.14]],[0,.18,-2.17,1.84,.2,.1,[.12,.12,.14]],[0,.5,2.17,.7,.22,.04,[.1,.1,.12]],[0,.36,-2.19,.5,.2,.03,[.95,.95,.9]],[-1.0,1.05,.72,.14,.1,.22,c],[1.0,1.05,.72,.14,.1,.22,c],[-.96,.72,.1,.02,.5,.03,[.1,.1,.12]],[.96,.72,.1,.02,.5,.03,[.1,.1,.12]],[-.96,.72,-1.1,.02,.5,.03,[.1,.1,.12]],[.96,.72,-1.1,.02,.5,.03,[.1,.1,.12]],[-.8,1.35,.34,.12,.03,.4,[.1,.1,.12]],[.8,1.35,.34,.12,.03,.4,[.1,.1,.12]]];
 cgs.push(mk(body()));
 cgs.push(mk([[0,.32,0,2.0,1.5,4.6,c],[0,1.0,1.3,1.84,.55,1.3,gl],[-1.0,0,1.4,.26,.62,.62,wh],[1.0,0,1.4,.26,.62,.62,wh],[-1.0,0,-1.4,.26,.62,.62,wh],[1.0,0,-1.4,.26,.62,.62,wh],[-.65,.5,2.31,.4,.16,.05,[1,.95,.7]],[.65,.5,2.31,.4,.16,.05,[1,.95,.7]],[-.65,.55,-2.31,.4,.16,.05,[.9,.1,.1]],[.65,.55,-2.31,.4,.16,.05,[.9,.1,.1]]]))});
// v85: police cruiser (dark body, white doors and roof, light bar with flashing red and blue lamps added per car)
const COPG=mk([[0,.32,0,1.9,.62,4.3,[.08,.09,.12]],[0,.94,-.15,1.62,.55,2.3,[.45,.62,.75]],[0,1.49,-.15,1.66,.07,2.34,[.95,.95,.97]],[-.955,.36,0,.05,.5,1.7,[.95,.95,.97]],[.955,.36,0,.05,.5,1.7,[.95,.95,.97]],[0,1.56,-.15,.95,.1,.34,[.1,.1,.12]],[-.95,0,1.35,.26,.62,.62,[.08,.08,.09]],[.95,0,1.35,.26,.62,.62,[.08,.08,.09]],[-.95,0,-1.35,.26,.62,.62,[.08,.08,.09]],[.95,0,-1.35,.26,.62,.62,[.08,.08,.09]],[-.62,.5,2.16,.4,.16,.05,[1,.95,.7]],[.62,.5,2.16,.4,.16,.05,[1,.95,.7]],[-.62,.5,-2.16,.4,.16,.05,[.9,.1,.1]],[.62,.5,-2.16,.4,.16,.05,[.9,.1,.1]],[0,.18,2.17,1.84,.2,.1,[.12,.12,.14]],[0,.36,-2.19,.5,.2,.03,[.95,.95,.9]],[-1.0,1.05,.72,.14,.1,.22,[.08,.09,.12]],[1.0,1.05,.72,.14,.1,.22,[.08,.09,.12]],[-.5,1.64,-.15,.3,.08,.3,[.9,.1,.1]],[.5,1.64,-.15,.3,.08,.3,[.1,.2,.9]]]);
const LAMPG=new THREE.BoxGeometry(.42,.16,.3),LAMPR=new THREE.MeshBasicMaterial({color:0xff2a2a}),LAMPB=new THREE.MeshBasicMaterial({color:0x2a6bff});
// ---- road access: every chunk keeps its road index (ch.RS) ----
function nearRoads(x,z,R){const out=[],seen=new Set(),ci=Math.floor(x/RC),cj=Math.floor(z/RC),n=Math.ceil(R/RC)+1;
 for(const c of chunks.values()){if(!c.RS)continue;for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const a=c.RS.get((ci+i)+','+(cj+j));if(!a)continue;for(const s of a){if(seen.has(s))continue;seen.add(s);let u=(x-s[0])*s[5]+(z-s[1])*s[6];u=Math.max(0,Math.min(s[7],u));const px=s[0]+s[5]*u,pz=s[1]+s[6]*u,d=Math.hypot(x-px,z-pz);if(d<=R)out.push({s,d,u})}}}return out.sort((a,b)=>a.d-b.d)}
const okCar=s=>s[8]===1&&s[4]>=2.2,okPed=s=>s[4]<7&&s[4]>=1.5;
function place(n,dt){const s=n.s,d=n.d,hw=s[4],x=s[0]+s[5]*n.t,z=s[1]+s[6]*n.t,rx=-s[6],rz=s[5],lat=n.car?d*(hw*.5-(n.dg||0)):n.side*(hw+1.5); /* v185: n.dg = metres shifted toward the road centre to steer around a stopped vehicle */
 n.tx=x+rx*lat;n.tz=z+rz*lat;const th=Math.atan2(s[5]*d,s[6]*d);return th}
function nextSeg(n){const s=n.s,ex=n.d>0?s[2]:s[0],ez=n.d>0?s[3]:s[1],ok=n.car?okCar:okPed;
 const c=nearRoads(ex,ez,4).filter(q=>q.s!==s&&ok(q.s)&&Math.min(Math.hypot(q.s[0]-ex,q.s[1]-ez),Math.hypot(q.s[2]-ex,q.s[3]-ez))<4);
 if(!c.length){n.d=-n.d;return}const q=pick(c).s,a=Math.hypot(q[0]-ex,q[1]-ez),b=Math.hypot(q[2]-ex,q[3]-ez);n.s=q;if(a<=b){n.d=1;n.t=0}else{n.d=-1;n.t=q[7]}
 if(!n.car&&Math.random()<.5)n.side=-n.side}
function spawn(car,cop,chase){const P_=P.position,an=Math.random()*6.283,r=chase?55+Math.random()*35:35+Math.random()*80,x=P_.x+Math.cos(an)*r,z=P_.z+Math.sin(an)*r;
 const q=nearRoads(x,z,30).filter(o=>(car?okCar:okPed)(o.s))[0];if(!q)return;const s=q.s,t=Math.max(1,Math.min(s[7]-1,q.u));
 const px=s[0]+s[5]*t,pz=s[1]+s[6]*t;if(Math.hypot(px-P_.x,pz-P_.z)<30)return;if(car&&cars.some(c=>Math.hypot(c.m.position.x-px,c.m.position.z-pz)<10))return;
 const n={car,s,t,d:Math.random()<.5?1:-1,side:Math.random()<.5?1:-1,sp:0,top:car?(cop?8+Math.random()*3:7+Math.random()*7):1.2+Math.random()*.7,ph:Math.random()*9,m:new THREE.Mesh(car?(cop?COPG:pick(cgs)):pick(pg),mat),h:0,tx:0,tz:0,cop:!!cop,chase:!!chase,pull:false};if(cop){n.lr=new THREE.Mesh(LAMPG,LAMPR);n.lr.position.set(-.26,1.68,-.15);n.lb=new THREE.Mesh(LAMPG,LAMPB);n.lb.position.set(.26,1.68,-.15);n.m.add(n.lr);n.m.add(n.lb);if(chase)n.sp=12}if(!car&&Math.random()<.25){n.need=Math.random()<.6?'food':'water';n.mk=new THREE.Mesh(MKG,n.need==='food'?MKF:MKW);n.mk.position.y=2.2;n.m.add(n.mk)}
 if(!car&&blocked(px,pz,.5))return;n.h=place(n,0);n.m.rotation.order='YXZ';n.m.position.set(n.tx,gH(n.tx,n.tz),n.tz);n.m.rotation.y=n.h;if(!car)n.m.scale.setScalar(.95);sc.add(n.m);(car?cars:peds).push(n);if(car&&window.gcNpcDress)window.gcNpcDress(n)}
function kill(n,arr){sc.remove(n.m);arr.splice(arr.indexOf(n),1)}
// v185: traffic steers AROUND a stopped vehicle (yours or another car) when the road is wide enough and the lane beside it is clear; otherwise it stops as before.
let PLXo=null;const PLX=()=>{if(!PLXo)PLXo={m:{position:P.position},pl:1};PLXo.m.position=P.position;return PLXo};
const bspd=o=>o.pl?(drv?Math.abs(drv.v||0):0):Math.abs(o.sp||0);
function dodgePlan(n,o,bl,fx,fz){const hw=n.s[4];if(n.dgO===o)return true;
 if(hw<3.2||bspd(o)>1.5||!(o.pl||Math.cos((o.h||0)-n.h)>.5))return false;
 const need=Math.max(2.9,bl+2.9);if(need>1.5*hw-1.3)return false;
 for(const q of cars){if(q===n||q===o)continue;const ex=q.m.position.x-n.m.position.x,ez=q.m.position.z-n.m.position.z;if(ex*fx+ez*fz>-3&&ex*ex+ez*ez<1024&&Math.abs((ex*fz-ez*fx)-need)<2.6)return false}
 n.dgO=o;n.dgT=need;return true}
function step(n,arr,dt,now){const P_=P.position,m=n.m,dx=m.position.x-P_.x,dz=m.position.z-P_.z;if(dx*dx+dz*dz>160*160&&!n.chase&&!n.pull){kill(n,arr);return}
 if(n.downT>0){n.downT-=dt;if(n.downT<=0){m.rotation.x=0;m.position.y=gH(m.position.x,m.position.z)}return}
 if(n.hold>Date.now())return; /* v174: stopped to talk */
  if(n.cop&&(n.chase||n.pull)){chaseStep(n,dt);return}
 let tgt=n.top;
 if(n.car){const fx=Math.sin(n.h),fz=Math.cos(n.h);let blk=null,bl=0;for(const o of[...cars,PLX()]){if(o===n)continue;const ex=o.m.position.x-m.position.x,ez=o.m.position.z-m.position.z,dd=Math.hypot(ex,ez);if(dd<11&&dd>.1&&(ex*fx+ez*fz)/dd>.8&&Math.abs(ex*fz-ez*fx)<2.4){blk=o;bl=ex*fz-ez*fx;tgt=0;break}}
  if(blk){if(dodgePlan(n,blk,bl,fx,fz))tgt=Math.min(n.top,5);else n.dgO=null}
  if(n.dgO){const o=n.dgO,dd=Math.hypot(o.m.position.x-m.position.x,o.m.position.z-m.position.z);if(dd>8||(!o.pl&&!o.m.parent)||bspd(o)>1.5)n.dgO=null;else tgt=Math.min(tgt,6)}
  n.dg=(n.dg||0)+Math.max(-dt*2.5,Math.min(dt*2.5,(n.dgO?n.dgT:0)-(n.dg||0)));
  if(n.stun>0){n.stun-=dt;tgt=0}}
 else if(n.t>=0){const fx=Math.sin(n.h),fz=Math.cos(n.h),px=m.position.x+fx*.7,pz=m.position.z+fz*.7;if(blocked(px,pz,.3)||inWater(px,pz)){n.d=-n.d}}
 if(n.car&&drv&&!n.dgO){const vx=P.position.x-n.m.position.x,vz=P.position.z-n.m.position.z,s=Math.sin(n.h),c=Math.cos(n.h),a=vx*s+vz*c;if(a>0&&a<16&&Math.abs(vx*c-vz*s)<3){if(a<9){tgt=0;n.sp*=Math.exp(-4*dt)}else tgt=Math.min(tgt,n.top*.35)}}n.sp+=(tgt-n.sp)*Math.min(1,dt*(n.car?1.8:4));n.t+=n.d*n.sp*dt;
 if(n.t>=n.s[7]){n.t=n.s[7];nextSeg(n)}else if(n.t<=0){n.t=0;nextSeg(n)}
 const th=place(n,dt);let da=th-n.h;da=Math.atan2(Math.sin(da),Math.cos(da));n.h+=da*Math.min(1,dt*(n.car?4:7));
 const k=Math.min(1,dt*(n.car?6:8));m.position.x+=(n.tx-m.position.x)*k;m.position.z+=(n.tz-m.position.z)*k;m.rotation.y=n.h;
 if(n.mk)n.mk.rotation.y+=dt*2.5;if(!n.car){n.ph+=dt*n.sp*5.5;m.position.y=gH(m.position.x,m.position.z)+(n.sp>.2?Math.abs(Math.sin(n.ph))*.06:0);m.rotation.z=n.sp>.2?Math.sin(n.ph)*.04:0}}

// ================= v85: running into people and cars, and the POLICE =================
// Collisions: driving into a pedestrian knocks them down (they get up after 5 s); driving into a traffic or police car bounces you off and stops it for 2 s;
// walking into people or cars pushes you out of the way. Crimes (hitting a person or a car) are reported at once and send police after you.
// Speeding (over SPEEDLIM) while a patrol car is within 70 m gets you pulled over: stop within 14 s for a ticket, or keep going and the police chase you.
// WANTED 1 to 3 stars: cops chase you across the map. Stop near them (or get boxed in) and you are ARRESTED: fine, vehicle impounded, a short hold, then released.
// v136: you only shake them by getting 130 m away for 22 to 30 s (longer at higher levels), or by staying inside a building for 14 s. Losing them is not the end: the police keep SEARCHING the last place they saw you (see startSearch/searchTick) and the chase starts again if they spot you. Settings > Police: ON, LENIENT (tickets only, never arrested) or OFF (saved on this device).
// Tuning: SPEEDLIM, FINES, CHASE speeds in chaseStep(), hold time in arrest(). A jail building and jail ministry are still in FUTURE_PLANS.md (this version has no jail building yet).
const POL={mode:(()=>{try{const v=localStorage.getItem('gc_police');return v===null?2:Math.max(0,Math.min(2,+v||0))}catch(e){return 2}})(),wanted:0,fine:0,speedT:0,loseT:0,catchT:0,hideT:0,cleanM:0,cd:0,hold:false,ml:0};
const SPEEDLIM={car:34,moto:40};
// v196: fines climb with your record (see 90-police-chase-plus.js, window.gcFineMul): every ticket and arrest makes the next fine bigger.
const FM=()=>{try{return window.gcFineMul?window.gcFineMul():1}catch(e){return 1}};
const FINES={get hitped(){return Math.round(250*FM())},get hitcar(){return Math.round(120*FM())},get hitcop(){return Math.round(250*FM())},get speed(){return Math.round(75*FM())}};
const gid=id=>document.getElementById(id);
const polLab=()=>{const b=document.querySelector('[data-a=police]');if(b)b.textContent='🚓 Police: '+['OFF','LENIENT','ON'][POL.mode]};
window.gcPolice=()=>{POL.mode=(POL.mode+2)%3;try{localStorage.setItem('gc_police',String(POL.mode))}catch(e){}if(!POL.mode)clearWanted(false);polLab();try{achEvent('stat','police_set',1)}catch(e){}say('Police: '+['off','lenient (tickets only)','on'][POL.mode])};
polLab();
const ph=document.createElement('div');ph.id='polHud';ph.style.cssText='font-size:12px;font-weight:800;margin-top:2px;display:none';{const top=gid('top');if(top)top.appendChild(ph)}
function me(){if(pax||window.HIN||(typeof insideChurch!=='undefined'&&insideChurch))return null;if(drv){if(drv.t==='plane'||drv.t==='ski')return null;return{x:drv.g.position.x,z:drv.g.position.z,spd:Math.abs(drv.v),v:drv}}return{x:P.position.x,z:P.position.z,spd:0,v:null}}
function pay(a){let want=Math.max(0,Math.round(a));try{const tot=Math.floor(missionReward)+(window.gcAtm?gcAtm.bal():0);want=Math.min(want,Math.max(25,Math.round(tot*.4)))}catch(e){} /* v208: police never take more than 40% of your wallet plus savings (at least $25) */ let onCard=0;a=Math.max(0,Math.min(Math.floor(missionReward),want));try{const s=Math.min(want-a,window.gcAtm?gcAtm.bal():0);if(s>=1&&gcAtm.pay(s)){onCard=s;achEvent('stat','fines_card',1);achEvent('stat','fines_paid',s)}}catch(e){}window.gcCardPart=onCard;if(a>0){missionReward-=a;const f=gid('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&window.cpDirty()}catch(e){}try{gcSfx('cash')}catch(e){}achEvent('stat','fines_paid',a)}return a+onCard}
function toRoad(n){const m=n.m,q=nearRoads(m.position.x,m.position.z,45).filter(o=>okCar(o.s))[0];n.chase=false;n.pull=false;n.stun=0;n.hl=false;if(n.lr){n.lr.visible=true;n.lb.visible=true}
 if(!q){kill(n,cars);return}n.s=q.s;n.t=Math.max(0,Math.min(q.s[7],q.u));n.d=1;n.sp=Math.min(n.sp,6);n.top=8+Math.random()*3}
function clearWanted(esc){const had=POL.wanted>0,lv=POL.wanted,fn=POL.fine;POL.hitOnly=0;POL.wanted=0;POL.fine=0;POL.loseT=0;POL.catchT=0;POL.hideT=0;POL.speedT=0;
 if(esc&&had&&POL.mode===2){startSearch(lv,fn);return}
 POL.search=null;for(const n of cars.slice())if(n.cop&&(n.chase||n.pull)){n.srch=false;toRoad(n)}if(had&&esc){say('You lost the police.');achEvent('stat','escapes',1)}}
// v136: SEARCH. After you lose the police they do not go home: for 2 to 5 minutes the patrol cars sweep the area around the last place they saw you.
// If one gets within about 55 m (40 m on foot) while you are in the open, the chase is back on at the same level. Staying inside a building does not clear the search.
function startSearch(lv,fn){const q=me(),x=q?q.x:P.position.x,z=q?q.z:P.position.z;lv=Math.max(1,Math.min(3,lv|0||1));
 POL.search={x,z,lvl:lv,fine:fn||0,t:0,dur:Math.min(300,90+45*lv+15*Math.min(4,POL.prior||0)),grace:3};POL.sp_=0;
 for(const n of cars)if(n.cop&&n.chase){n.srch=true;n.wp=null}
 say('You lost them for now, but the police are still searching the area. Tip: you can always turn yourself in at a police station. It is the honest way out.');achEvent('stat','escapes',1)}
function endSearch(){POL.search=null;for(const n of cars.slice())if(n.cop&&(n.chase||n.pull)){n.srch=false;toRoad(n)}}
function searchTick(dt,q){const S=POL.search;if(!S)return;S.t+=dt;if(S.grace>0)S.grace-=dt;
 let chasers=0,sd=1e9;for(const n of cars)if(n.cop&&n.chase){chasers++;n.srch=true;if(q){const d=Math.hypot(n.m.position.x-q.x,n.m.position.z-q.z);if(d<sd)sd=d}}
 if(q&&S.grace<=0&&sd<(q.v?55:40)){const lv=S.lvl;POL.search=null;for(const n of cars)if(n.cop)n.srch=false;POL.wanted=lv;POL.loseT=0;POL.catchT=0;POL.hideT=0;dispatch();achEvent('stat','respotted',1);say('🚨 They spotted you! The chase is back on.');return}
 POL.sp_=(POL.sp_||0)-dt;if(chasers<1&&POL.sp_<=0&&Math.hypot(P.position.x-S.x,P.position.z-S.z)<400){POL.sp_=3;S.grace=4;spawn(true,true,true)}
 if(S.t>S.dur){endSearch();achEvent('stat','search_won',1);say('The police gave up the search. You are in the clear. Keep your nose clean!')}}
function chaseStep(n,dt){const m=n.m;let px=P.position.x,pz=P.position.z;
 if(n.srch&&POL.search){const S=POL.search;n.wt=(n.wt||0)-dt;if(!n.wp||n.wt<=0||Math.hypot(n.wp[0]-m.position.x,n.wp[1]-m.position.z)<10){const a=Math.random()*6.283,r=Math.random()*(40+Math.min(160,S.t*1.2));n.wp=[S.x+Math.cos(a)*r,S.z+Math.sin(a)*r];n.wt=12+Math.random()*8}px=n.wp[0];pz=n.wp[1]}
 const dx=px-m.position.x,dz=pz-m.position.z,dist=Math.hypot(dx,dz),pspd=drv?Math.abs(drv.v):0;
 let ta=Math.atan2(dx,dz);if(window.gcCopSteer){try{ta=window.gcCopSteer(n,ta,dist)}catch(e){}} /* v218: route around buildings */ let da=ta-n.h;da=Math.atan2(Math.sin(da),Math.cos(da));n.h+=da*Math.min(1,dt*3.2);
 const rb=(!n.pull&&!n.srch&&dist>60)?1.25:1,mx=n.pull?22:(n.srch?17:(POL.wanted>=3?32:POL.wanted===2?29:25)*rb*(n.sportCop?1.7:1)),tg=n.pull?(dist<12?0:Math.min(mx,pspd+7)):(dist<4.5?0:mx);
 n.sp+=(tg-n.sp)*Math.min(1,dt*(tg>n.sp?1.4:3));
 const nx=m.position.x+Math.sin(n.h)*n.sp*dt,nz=m.position.z+Math.cos(n.h)*n.sp*dt;
 if(!blocked(nx,nz,1.8)&&!inWater(nx,nz)){m.position.x=nx;m.position.z=nz}else{n.sp*=.6;n.h+=dt*2.2*(n.td||(n.td=Math.random()<.5?1:-1))}
 m.rotation.y=n.h}
function dispatch(){for(const n of cars)if(n.cop&&!n.chase&&!n.pull&&Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z)<400){n.chase=true;n.sp=Math.max(n.sp,8)}}
function crime(type,cop){if(!POL.mode)return;window.gcLastCrime=type;if(cop&&type==='hitcar')window.gcHitCopAt=Date.now();POL.cleanM=0;let lvl=1;
 if(type==='hitped'){POL.fine+=FINES.hitped;lvl=2}else if(type==='hitcar'){POL.fine+=cop?FINES.hitcop:FINES.hitcar;lvl=cop?2:1}
 if(POL.mode===1)lvl=1;const was=POL.wanted;if(type==='hitcar'&&!cop){if(!was){POL.hitOnly=1;POL.hitAt=Date.now()}}else POL.hitOnly=0;POL.wanted=Math.max(POL.wanted,lvl);POL.loseT=0;dispatch();
 if(!was)say(POL.mode===1?'Police are coming to write you a ticket.':'🚨 Police are after you! Get away or give up.')}
const witness=(d)=>cars.some(c=>c.cop&&Math.hypot(c.m.position.x-P.position.x,c.m.position.z-P.position.z)<d);
function hitPed(n,q){window.gcHits=(window.gcHits||0)+1;n.downT=5;if(q.v&&window.gcHurt)try{gcHurt(q.spd>12?2:1,'You were shaken up hitting someone')}catch(e){}n.sp=0;n.m.rotation.x=-1.4;n.m.position.y=gH(n.m.position.x,n.m.position.z)+.2;q.v.v*=.7;try{gcSfx('crash')}catch(e){}say('You knocked someone down! Slow down and watch for people.');if(q.spd>12||witness(80))crime('hitped')}
function hitCar(n,q){if(n.cop&&n.pitT>performance.now()){n.sp=0;return} /* v196: contact during a police PIT is handled by 90-police-chase-plus.js */
window.gcHits=(window.gcHits||0)+1;q.v.v*=-.25;n.sp=0;n.stun=2;try{gcSfx('crash')}catch(e){}if(!(n.hitCD>0)){n.hitCD=3;achEvent('stat','cars_hit',1);if(q.v&&q.spd>8&&window.gcHurt)try{gcHurt(q.spd>24?3:q.spd>14?2:1,'You crashed')}catch(e){}say(n.cop?'You hit a police car!':'You hit a car!');if((n.cop||q.spd>14||witness(80))&&!(n.pitT>performance.now()))crime('hitcar',n.cop)}} // v196: a police PIT contact is the police's doing, not a new crime
function collide(dt){for(const n of cars)if(n.hitCD>0)n.hitCD-=dt;const q=me();if(!q||POL.hold)return;
 for(const n of peds){const dx=n.m.position.x-q.x,dz=n.m.position.z-q.z,d=Math.hypot(dx,dz),R=q.v?(q.v.t==='moto'?1.2:1.9):.75;
  if(d<R){if(q.v&&q.spd>3&&!(n.downT>0))hitPed(n,q);else{const k=(R-d)/(d||.01); /* v185: people are solid at any speed (slow vehicles and knocked-down people no longer pass through) */
   if(q.v){q.v.g.position.x-=dx*k;q.v.g.position.z-=dz*k;P.position.x=q.v.g.position.x;P.position.z=q.v.g.position.z}else{P.position.x-=dx*k;P.position.z-=dz*k}}}}
 for(const n of cars){const m=n.m.position,ex=q.x-m.x,ez=q.z-m.z;if(ex*ex+ez*ez>36)continue;const fx=Math.sin(n.h),fz=Math.cos(n.h),al=ex*fx+ez*fz,la=ex*fz-ez*fx,pr=q.v?(q.v.t==='moto'?.6:1.1):.4,hl=2.4+pr,hw=1.15+pr;
  if(Math.abs(al)<hl&&Math.abs(la)<hw){const pa=hl-Math.abs(al),pl=hw-Math.abs(la);let ox,oz;if(pa<pl){ox=fx*Math.sign(al||1)*(pa+.05);oz=fz*Math.sign(al||1)*(pa+.05)}else{ox=fz*Math.sign(la||1)*(pl+.05);oz=-fx*Math.sign(la||1)*(pl+.05)}
   if(q.v){const gp=q.v.g.position,S_=window.GARAGE?GARAGE.eff(q.v.t):VS[q.v.t],rr=(S_&&S_.rad)||1.2;
    /* v219: if the push would shove you into a building, wall or water, the other car is pushed back instead */
    if(q.v.t!=='plane'&&(blocked(gp.x+ox,gp.z+oz,rr)||inWater(gp.x+ox,gp.z+oz)&&q.v.t!=='ski')){m.x-=ox;m.z-=oz;n.sp=Math.min(n.sp||0,2)}else{gp.x+=ox;gp.z+=oz;P.position.x=gp.x;P.position.z=gp.z}
    if(q.spd>4&&!(n.cop&&q.v&&((m.x-q.x)*Math.sin(q.v.h)+(m.z-q.z)*Math.cos(q.v.h))<-1))hitCar(n,q)} /* v209: a cop touching you from behind is not your crash and no longer stops you */
   else{if(blocked(P.position.x+ox,P.position.z+oz,.4)){m.x-=ox;m.z-=oz}else{P.position.x+=ox;P.position.z+=oz}if(n.sp>3&&!(n.hitCD>0)){n.hitCD=2;n.sp=0;n.stun=1.5;say('A car bumped you! Stay out of the road.');if(window.gcHurt)try{gcHurt(1,'A car knocked you down')}catch(e){}}}}}}
function ticketNow(amt,why){const a=pay(amt);achEvent('stat','tickets',1);POL.cleanM=0;try{window.gcRecord&&window.gcRecord('ticket')}catch(e){}say('📝 Ticket: '+why+'. You paid $'+a+(window.gcCardPart?' ($'+window.gcCardPart+' by debit card)':'')+'.')}
function arrest(){const q=me(),lvl=POL.wanted;POL.hold=true;POL.catchT=0;
 if(POL.hitOnly&&Date.now()-(POL.hitAt||0)<45000&&window.gcTicketLater){const f=POL.fine||FINES.hitcar;POL.hold=false;clearWanted(false);gcTicketLater(f,'for hitting a vehicle');return}
 if(drv){const v=drv;exitVeh();try{killVeh(v);vs=vs.filter(x=>x!==v)}catch(e){}}
 const owed=POL.fine+Math.round(100*lvl*FM()),paid=pay(owed),onCard=window.gcCardPart||0;achEvent('stat','arrests',1);POL.cleanM=0;try{window.gcRecord&&window.gcRecord('arrest')}catch(e){}
 POL.prior=(POL.prior||0)+1;if((lvl>=2||POL.prior>=3||(window.gcStoryCapture&&gcStoryCapture()))&&window.gcJailGo&&gcJailGo(Math.max(1,lvl),paid,({regime:'Refusing the Mark',hitped:'Hit and run',hitcar:'Reckless driving'})[window.gcLastCrime]||'Fleeing police')){for(const n of cars.slice())if(n.cop&&(n.chase||n.pull))toRoad(n);POL.wanted=0;POL.fine=0;POL.loseT=0;POL.speedT=0;POL.hideT=0;POL.hold=false;return}
 const was=paused;paused=true;let secs=Math.min(20,8+4*lvl);const ARRL=['Everyone gets a second chance. Use this one well, and treat people on the road like neighbors.','\u201cLove your neighbor as yourself\u201d applies on the highway too. Slow down and look out for people.','Mistakes happen. What matters is what you do next. Make it right.','Honesty and patience cost less than a chase. Take a breath and start fresh.'][Math.floor(Math.random()*4)];
 let pp=gid('polPop');if(!pp){pp=document.createElement('div');pp.id='polPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{if(e.target.id==='polOk'){pp.style.display='none';paused=false;POL.hold=false}})}
 const draw=()=>{pp.innerHTML='<div class="popCard"><h2>🚓 You were arrested</h2><p style="font-size:14px">The police stopped you. You paid <b>$'+paid+'</b> in fines'+(onCard?' ($'+onCard+' of it by debit card)':'')+(paid<owed?' (the most the police can take; they never take everything)':'')+(q&&q.v?' and your vehicle was impounded (spawn a new one from the menu)':'')+'.</p><p style="font-size:13px;opacity:.9">'+ARRL+'</p>'+(secs>0?'<p style="font-size:15px;font-weight:800">Released in '+secs+'...</p>':'<button id="polOk">I will drive safely</button>')+'</div>'};
 draw();pp.style.display='flex';
 const iv=setInterval(()=>{secs--;draw();if(secs<=0)clearInterval(iv)},1000);
 for(const n of cars.slice())if(n.cop&&(n.chase||n.pull))toRoad(n);
 POL.wanted=0;POL.fine=0;POL.loseT=0;POL.speedT=0;POL.hideT=0}
function policeTick(dt,now){if(!POL.mode||POL.hold)return;const q=me();
 for(const n of cars)if(n.cop&&n.lr){const on_=(n.chase||n.pull)?((now/170|0)%2===0):true;n.lr.visible=on_;n.lb.visible=(n.chase||n.pull)?!on_:true}
 POL.sirT=(POL.sirT||0)-dt;if(POL.sirT<=0){const c=cars.find(n=>n.cop&&(n.chase||n.pull)&&n.m&&Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z)<90);if(c){POL.sirT=.85;window.gcSirV=.25+.75*Math.max(0,1-Math.hypot(c.m.position.x-P.position.x,c.m.position.z-P.position.z)/90);try{gcSfx('siren')}catch(e){}if(!POL.sirOn){POL.sirOn=1;try{achEvent('stat','sirens',1)}catch(e){}}}else{POL.sirT=.3;if(!POL.wanted&&!cars.some(n=>n.cop&&n.pull))POL.sirOn=0}}
 let near=null,nd=1e9;for(const n of cars){if(!n.cop)continue;const d=Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z);if(d<nd){nd=d;near=n}}
 // clean driving counter
 if(q&&q.v&&POL.wanted===0){POL.cleanM+=q.spd*dt;if(POL.cleanM>=1000){POL.ml+=1;POL.cleanM-=1000;achEvent('max','clean_km',POL.ml)}}else if(POL.wanted>0)POL.ml=0;
 if(POL.wanted>0){
  if(POL.search){POL.search=null;for(const n of cars)if(n.cop)n.srch=false}
  let chasers=0,minD=1e9;for(const n of cars)if(n.cop&&n.chase){chasers++;const d=Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z);if(d<minD)minD=d}
  const need=POL.mode===1?1:Math.min(5,POL.wanted+1);POL.sp_=(POL.sp_||0)-dt;if(chasers<need&&POL.sp_<=0){POL.sp_=1;spawn(true,true,true)}
  if(!q){POL.hideT+=dt;if(POL.hideT>14){clearWanted(true)}}
  else{POL.hideT=0;
   if(minD<9&&(q.v?q.spd<6:(POL.mode===1&&minD<6.5))){ /* v220: on foot in full police mode, only the officers on foot (93-police-surrender-foot.js) can catch you */POL.catchT+=dt*(q.v?1:2);if(POL.catchT>2.2){if(POL.mode===1){const f=POL.fine,lt=POL.hitOnly&&window.gcTicketLater;if(lt){clearWanted(false);gcTicketLater(f,'for hitting a vehicle')}else{ticketNow(f,'for the crash');clearWanted(false)}}else arrest();return}}else POL.catchT=Math.max(0,POL.catchT-dt);
   if(q.v&&q.spd>=4&&minD<5.5)q.v.v*=Math.exp(-1.5*dt);
   if(minD>100+35*POL.wanted)POL.loseT+=dt;else POL.loseT=0;if(POL.loseT>8+6*POL.wanted)clearWanted(true)} /* v210: the more stars, the farther and longer you must stay away (1 star: 135 m for 14 s; 4 stars: 240 m for 32 s) */
 }else{
  if(POL.search)searchTick(dt,q);
  // speeding: a patrol car within 70 m sees you, then pulls you over
  const pulling=cars.find(n=>n.cop&&n.pull);
  if(pulling){const d=Math.hypot(pulling.m.position.x-P.position.x,pulling.m.position.z-P.position.z);pulling.pt-=dt;
   if(!q||!q.v){pulling.pull=false;toRoad(pulling);POL.speedT=0}
   else if(q.spd<2.5&&d<18){pulling.pull=false;ticketNow(FINES.speed,'for speeding');toRoad(pulling);POL.speedT=0}
   else if(pulling.pt<=0){if(POL.mode===1){pulling.pull=false;ticketNow(FINES.speed*2,'mailed to you for not stopping');toRoad(pulling)}else{pulling.pull=false;pulling.chase=true;POL.hitOnly=0;POL.fine+=FINES.speed*2;POL.wanted=1;POL.cleanM=0;say('🚨 You did not stop! The police are chasing you.')}POL.speedT=0}}
  else if(q&&q.v&&near&&!near.chase&&nd<50&&q.spd>(SPEEDLIM[q.v.t]||22)*1.15){POL.speedT+=dt;if(POL.speedT>3.5){near.pull=true;near.pt=14;near.sp=Math.max(near.sp,8);POL.speedT=0;say('🚓 Police: pull over! Slow down and stop.')}}
  else POL.speedT=Math.max(0,POL.speedT-dt*.5)}
 // HUD
 let t='';if(POL.wanted>0)t=''; // v88: the wanted level is hidden (the logic still runs)
 else{const pl=cars.find(n=>n.cop&&n.pull);if(pl)t='🚓 PULL OVER! '+Math.max(0,Math.ceil(pl.pt))+'s'}
 if(t){ph.style.display='block';ph.innerHTML='<span style="color:#ff8a80">'+t+'</span>'}else ph.style.display='none'}
window.gcRoadDist=(x,z)=>{let any=false;for(const c of chunks.values())if(c.RS){any=true;break}if(!any)return null;const q=nearRoads(x,z,20).filter(o=>o.s[4]>=1.5);return q.length?q[0].d-q[0].s[4]/2:99}; // v211: distance from the edge of the nearest road (null while no road data is loaded)
window.gcNPC={peds,cars,spawn,POL,dispatch,startSearch,pay,clearWanted,arrest,crime,me,toRoad}; // test hook (used by bug tests)
window.gcPoliceInfo=()=>({mode:POL.mode,wanted:POL.wanted,fine:POL.fine,cops:cars.filter(c=>c.cop).length});
let last=performance.now(),acc=0;
function tick(now){requestAnimationFrame(tick);const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;if(over||paused)return;
 if(raw>.045)low=Math.min(200,low+1);else low=Math.max(0,low-1);const cap=low>90?.4:1;
 if(!on){if(peds.length||cars.length){peds.slice().forEach(n=>kill(n,peds));cars.slice().forEach(n=>kill(n,cars))}POL.wanted=0;POL.fine=0;return}
 for(const n of peds.slice())step(n,peds,dt,now);for(const n of cars.slice()){step(n,cars,dt,now);if(n.m.parent){const p=n.m.position;p.y=gH(p.x,p.z);if(ELEV0!==null)n.m.rotation.x=-Math.atan(gSlope(p.x,p.z,Math.sin(n.h),Math.cos(n.h)))}}
 densT-=dt;if(densT<=0){densT=2;popTick()}
 try{collide(dt);policeTick(dt,now)}catch(e){}
 acc+=dt;if(acc>.35){acc=0;const hx=hv(),nc=cars.filter(c=>!c.cop).length,ncp=cars.filter(c=>c.cop&&!c.chase&&!c.pull).length;if(peds.length>MAXP*cap*hx)kill(peds[0],peds);else if(nc>MAXC*cap)kill(cars.find(c=>!c.cop),cars);else if(POL.mode&&ncp<1&&Math.random()<.35)spawn(true,true);else if(peds.length<MAXP*cap*hx&&(nc>=MAXC*cap||Math.random()<.55))spawn(false);else if(nc<MAXC*cap)spawn(true)}}
requestAnimationFrame(tick);
window.gcPedNeed=R=>{let b=null,bd=R*R;const P_=P.position;for(const n of peds){if(!n.need)continue;const dx=n.m.position.x-P_.x,dz=n.m.position.z-P_.z,d=dx*dx+dz*dz;if(d<bd){bd=d;b=n}}return b?{need:b.need,clear:()=>{b.need=null;if(b.mk){b.m.remove(b.mk);b.mk=null}}}:null};
const b=document.querySelector('[data-a=npc]');if(b)b.addEventListener('click',()=>{on=!on;say(on?'NPCs on':'NPCs off')});
window.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='KeyN'&&!e.repeat){on=!on;say(on?'NPCs on':'NPCs off')}});
window.gcNpcKit={mk,CC,pick,mat,LAMPG,LAMPR,LAMPB,POL,peds}; // v173: used by npc-variety
})();

;

// #### 16-garage.js
// ================= GARAGE: customize and level up your car, motorcycle, jet ski and plane =================
// Levels come from usage (distance driven / ridden / flown, or paying for training). Money buys performance upgrades (capped by the vehicle's level).
// Level unlocks: stripe Lv2, extra part Lv3, custom colour picker Lv4, underglow Lv5, premium paints Lv3/5/7/9. Saved per account (or guest) on this device.
(()=>{
const TY=['car','moto','ski','plane','bike','scoot'],NM={car:'Car',moto:'Motorcycle',ski:'Jet ski',plane:'Airplane',bike:'Bicycle',scoot:'Scooter'},IC={bike:'\u{1F6B2}',scoot:'\u{1F6F4}',car:'\u{1F697}',moto:'\u{1F3CD}\uFE0F',ski:'\u{1F6A4}',plane:'\u2708\uFE0F'};
const MAXL=500,UNL={stripe:2,extra:3,glow:5},CUSTOM_AT=4;
const XTRA={car:'Spoiler',moto:'Saddlebags',ski:'Tail fin',plane:'Wingtip tanks'};
const UPN=[['Engine','top speed'],['Acceleration','pickup'],['Handling','steering and braking'],['Fuel efficiency','fuel range']];
const UPB={bike:40,scoot:60,car:90,moto:80,ski:70,plane:200};          // base price of one upgrade tier
const XPM={bike:.2,scoot:.2,car:.15,moto:.15,ski:.15,plane:.04};       // XP earned per metre travelled
const PAL=[[null,'Default',1],[0xc0392b,'Red',1],[0xe67e22,'Orange',1],[0xf2c200,'Yellow',1],[0x2e8b57,'Green',1],[0x1abc9c,'Teal',1],[0x2d6cdf,'Blue',1],[0x8e44ad,'Purple',1],[0xe84393,'Pink',1],[0xdddddd,'Silver',1],[0xffffff,'White',1],[0x2b2b2b,'Charcoal',1],[0xffc300,'Gold',3],[0xf4f1e8,'Pearl',5],[0x39ff14,'Neon green',7],[0x0b0b0b,'Black ops',9]];
const SLOTS=[['paint','Paint'],['trim','Trim'],['light','Lights & glow'],['strC','Stripe']];
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
let G={},ES={},curKey='',dirty=false,tab='car';
const acctId=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
const key=()=>'gc_garage_'+acctId();
const blank=()=>({xp:0,lv:1,paint:null,trim:null,light:null,strC:null,stripe:0,extra:0,glow:0,up:[0,0,0,0]});
const col=v=>(v===null||v===undefined||!isFinite(+v))?null:Math.max(0,Math.min(0xffffff,Math.floor(+v)));
function clean(o){const b=blank();if(!o||typeof o!=='object')return b;b.lv=Math.max(1,Math.min(MAXL,Math.floor(+o.lv)||1));b.xp=Math.max(0,+o.xp||0);
 ['paint','trim','light','strC'].forEach(k=>b[k]=col(o[k]));['stripe','extra','glow'].forEach(k=>b[k]=o[k]?1:0);
 if(Array.isArray(o.up))b.up=[0,1,2,3].map(i=>Math.max(0,Math.min(MAXL,Math.floor(+o.up[i])||0)));return b}
const gar=t=>G[t]||(G[t]=blank());
const need=l=>l<=10?250*l*l:25000*Math.pow(1.3,l-10);
// v234 NO END: levels and upgrade tiers have no cap. Up to 10 every step adds the full amount; after that each step adds 7% less than the one before (dmG).
const dmG=n=>n<=10?n:10+.93*(1-Math.pow(.93,n-10))/.07;
const hex=c=>'#'+('000000'+c.toString(16)).slice(-6);
const funds=()=>Math.floor(missionReward);
function spend(c){if(funds()<c)return false;missionReward-=c;const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();ae('stat','garage_spent',c);return true}
function save(){if(!curKey)return;try{localStorage.setItem(curKey,JSON.stringify(G))}catch(e){}dirty=false}
function evts(){let m=1;TY.forEach(t=>{const l=gar(t).lv;m=Math.max(m,l);ae('max','glvl_'+t,l)});ae('max','veh_lvl',m)}
// effective stats (base + upgrade tiers + level bonus)
function eff(t){let e=ES[t];if(!e){const g=gar(t),S=VS[t],lb=.015*dmG(g.lv-1);e=ES[t]=Object.assign({},S,{max:S.max*(1+(t==='plane'?.04:.05)*dmG(g.up[0])+lb),ac:S.ac*(1+.06*dmG(g.up[1])+lb),turn:S.turn,br:S.br})}return e}
// paint a vehicle from its saved look
function look(v){if(!v||!v.body||v.crashed)return;const g=gar(v.t);lookG(v,g,g.lv)}
function lookG(v,g,L){
 v.body.traverse(o=>{const u=o.userData;if(!u||!u.role||!o.material)return;
  let on=true;if(u.opt)on=!!g[u.opt]&&L>=UNL[u.opt];o.visible=on;if(!on)return;
  let c;if(u.role==='paint')c=g.paint!==null?g.paint:u.def;
  else if(u.role==='accent')c=g.trim!==null?g.trim:(v.t==='car'&&g.paint!==null?g.paint:u.def);
  else if(u.role==='stripe')c=g.strC!==null?g.strC:u.def;
  else c=g.light!==null?g.light:u.def;
  o.material.color.setHex(c)})}
// v224 SAME LOOK FOR EVERYONE: lookKey is the resolved look of a vehicle [model, trim, light, stripe colour, flags (1 stripe, 2 extra, 4 glow), tire tag]; it is sent to the other players with the paint colour
// and lookRemote paints their copy of the vehicle exactly the same way look() paints yours.
function lookKey(v){const g=gar(v.t),L=g.lv;return[v.model||null,g.trim,g.light,g.strC,(g.stripe&&L>=UNL.stripe?1:0)|(g.extra&&L>=UNL.extra?2:0)|(g.glow&&L>=UNL.glow?4:0),window.gcTireTag?gcTireTag(v.t):0]}
function lookRemote(v,lk,pc){if(!v||!v.body||!Array.isArray(lk))return;const f=lk[4]|0,n=x=>(x===null||x===undefined||!isFinite(+x))?null:Math.max(0,Math.min(0xffffff,Math.floor(+x)));
 lookG(v,{paint:n(pc),trim:n(lk[1]),light:n(lk[2]),strC:n(lk[3]),stripe:f&1?1:0,extra:f&2?1:0,glow:f&4?1:0},99);try{if(window.gcTireLook)gcTireLook(v,lk[5]|0)}catch(e){}}
const relook=t=>{try{vs.forEach(v=>{if(v.t===t)look(v)})}catch(e){}};
function levelUp(t){const g=gar(t);let up=0;while(g.lv<MAXL&&g.xp>=need(g.lv)){g.xp-=need(g.lv);g.lv++;up++}if(g.lv>=MAXL)g.xp=0;if(!up)return;
 delete ES[t];relook(t);dirty=true;evts();
 const un=g.lv===2?' Racing stripe unlocked.':g.lv===3?' Extra part unlocked.':g.lv===4?' Custom colours unlocked.':g.lv===5?' Underglow unlocked.':'';
 say('\u{1F527} '+NM[t]+' reached level '+g.lv+'!'+un+' Open the Garage (G menu or K) to upgrade.');if($('garagePanel').style.display==='flex')render()}
function addXp(t,d){if(!(d>0)||d>60)return;const g=gar(t);if(g.lv>=MAXL)return;g.xp+=d*XPM[t]*(window.gcPace?gcPace():1);dirty=true;if(g.xp>=need(g.lv))levelUp(t)}
const upCost=(t,i)=>Math.max(5,Math.round(UPB[t]*Math.pow(gar(t).up[i]+1,1.6)/5)*5);
const pack=t=>{const l=gar(t).lv,n=Math.max(100,Math.round(need(l)*.1));return[n,Math.max(5,Math.round(n/2.5/5)*5)]};
// ---------- the garage screen ----------
const P_=$('garagePanel'),card=$('garageCard');
function render(){const g=gar(tab),L=g.lv,nx=L<MAXL?need(L):0,pk=pack(tab),sc0=card.scrollTop;
 let h='<h2>\u{1F527} Garage</h2><div class="gfunds">Wallet: <b>$'+funds().toLocaleString()+'</b></div><div class="gtabs">';
 TY.forEach(t=>{h+='<button data-g="tab" data-t="'+t+'" class="'+(t===tab?'on':'')+'">'+IC[t]+'<span>'+NM[t]+'</span><i>Lv '+gar(t).lv+'</i></button>'});
 h+='</div><div class="gbox"><b>'+NM[tab]+' \u00b7 Level '+L+''+'</b><div class="gbar"><i style="width:'+(L>=MAXL?100:Math.min(100,g.xp/nx*100))+'%"></i></div><div class="gsm">'+(L>=MAXL?'Max level reached.':Math.floor(g.xp).toLocaleString()+' / '+nx.toLocaleString()+' XP \u2014 earned by driving, riding or flying')+'</div>';
 if(L<MAXL)h+='<button data-g="train" class="gbuy"'+(funds()<pk[1]?' disabled':'')+'>TRAIN +'+pk[0].toLocaleString()+' XP \u00b7 $'+pk[1]+'</button>';
 h+='</div><div class="gbox"><b>Performance upgrades</b><div class="gsm">Each tier needs a matching vehicle level. Higher levels also add a small speed and pickup bonus.</div>';
 UPN.forEach((u,i)=>{if(i===2)return;const tr=g.up[i],cap=Math.min(MAXL,L),pct=i===0?(tab==='plane'?4:5)*dmG(tr)+1.5*dmG(L-1):i===1?6*dmG(tr)+1.5*dmG(L-1):i===3?8*dmG(tr):5*dmG(tr),c=upCost(tab,i);
  let lab,dis=true;if(tr>=MAXL)lab='MAXED';else if(tr>=cap)lab='Needs Lv '+(tr+1);else{lab='UPGRADE \u00b7 $'+c;dis=funds()<c}
  h+='<div class="gup"><div><b>'+u[0]+'</b> <span class="gsm">tier '+tr+' \u00b7 +'+(Math.round(pct*10)/10)+'% '+u[1]+'</span></div><button data-g="up" data-i="'+i+'"'+(dis?' disabled':'')+'>'+lab+'</button></div>'});
 h+='</div>'+(window.gcTiresHtml?gcTiresHtml(tab):'')+'<div class="gbox"><b>Look</b>';
 SLOTS.forEach(([s,n])=>{const cur=g[s];h+='<div class="grow"><label>'+n+'</label><div class="gsws">';
  PAL.forEach(([c,nm,ml])=>{const lock=L<ml,sel=cur===c;h+='<button class="gsw'+(sel?' sel':'')+(lock?' lock':'')+'" data-g="col" data-slot="'+s+'" data-c="'+(c===null?'':c)+'" title="'+nm+(lock?' (Lv '+ml+')':'')+'" style="'+(c===null?'':'background:'+hex(c))+'"'+(lock?' disabled':'')+'>'+(c===null?'\u21ba':lock?'\u{1F512}':'')+'</button>'});
  h+='<input type="color" class="gcol" data-slot="'+s+'" value="'+hex(cur!==null?cur:0x888888)+'"'+(L<CUSTOM_AT?' disabled title="Custom colours unlock at Lv '+CUSTOM_AT+'"':'')+'></div></div>'});
 h+='<div class="gopts">';[['stripe','Racing stripe'],['extra',XTRA[tab]],['glow','Underglow']].filter(o=>!(o[0]==='extra'&&(tab==='bike'||tab==='scoot'))).forEach(([o,n])=>{const lock=L<UNL[o];h+='<button data-g="opt" data-o="'+o+'" class="'+(g[o]&&!lock?'on':'')+'"'+(lock?' disabled':'')+'>'+(lock?'\u{1F512} '+n+' \u00b7 Lv '+UNL[o]:n+': '+(g[o]?'ON':'OFF'))+'</button>'});
 h+='</div></div><div style="display:flex;gap:8px;margin-top:12px"><button data-g="reset" class="gsec" style="flex:1">RESET LOOK</button><button data-g="close" style="flex:1">DONE</button></div>';
 card.innerHTML=h;card.scrollTop=sc0}
function open(){if(typeof drv!=='undefined'&&drv){say('Exit your vehicle before opening the garage');return}P_.style.display='flex';render()}
function close(){P_.style.display='none';if(dirty)save()}
card.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled)return;const a=b.dataset.g,g=gar(tab);
 if(a==='tab'){tab=b.dataset.t;render();return}
 if(a==='close'){close();return}
 if(a==='tire'){if(window.gcTireAct)gcTireAct(b,tab);return}
 if(a==='train'){const pk=pack(tab);if(g.lv>=MAXL||!spend(pk[1]))return;g.xp+=pk[0];levelUp(tab);dirty=true;render();return}
 if(a==='up'){const i=+b.dataset.i,cap=Math.min(MAXL,g.lv);if(g.up[i]>=cap){say('Raise this vehicle\u2019s level first');return}if(!spend(upCost(tab,i)))return;g.up[i]++;delete ES[tab];ae('stat','garage_up',1);if(i===3)ae('stat','fuel_eff',1);dirty=true;say(NM[tab]+' '+UPN[i][0].toLowerCase()+' upgraded to tier '+g.up[i]);render();return}
 if(a==='col'){const c=b.dataset.c===''?null:+b.dataset.c;g[b.dataset.slot]=c;ae('stat','garage_paint',1);dirty=true;relook(tab);render();return}
 if(a==='opt'){const o=b.dataset.o;if(g.lv<UNL[o])return;g[o]=g[o]?0:1;ae('stat','garage_paint',1);dirty=true;relook(tab);render();return}
 if(a==='reset'){const keep={xp:g.xp,lv:g.lv,up:g.up},n=blank();Object.assign(g,n,keep);dirty=true;relook(tab);render()}});
card.addEventListener('input',e=>{const t=e.target;if(!t.classList.contains('gcol'))return;const g=gar(tab);g[t.dataset.slot]=parseInt(t.value.slice(1),16);dirty=true;relook(tab)});
card.addEventListener('change',e=>{if(e.target.classList.contains('gcol')){ae('stat','garage_paint',1);render()}});
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&P_.style.display==='flex')close()});
// ---------- load / save per account ----------
function load(){curKey=key();let d=null;try{d=JSON.parse(localStorage.getItem(curKey))}catch(e){}G={};ES={};TY.forEach(t=>G[t]=clean(d&&d[t]));TY.forEach(relook);evts();if(P_.style.display==='flex')render()}
setInterval(()=>{if(key()!==curKey){if(curKey&&dirty)save();load()}},1000);
setInterval(()=>{if(dirty)save();evts()},4000);
window.addEventListener('pagehide',()=>{if(dirty)save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
load();
window.GARAGE={xp:addXp,eff,look,lookKey,lookRemote,lv:t=>gar(t).lv,fuelMul:t=>1+.08*dmG(gar(t).up[3]),spend,funds,rerender:render};
window.openGarage=open;
})();

;

// #### 17-seven-wonders.js
// ================= SEVEN WONDERS (New 7 Wonders) — simple low-poly models at their real coordinates, true 1:1 scale =================
// Built lazily the first time you come within range, added to the scene only while nearby, shared materials, no per-frame cost.
(function(){
const WON=[
 ['Great Wall of China',40.3547,116.0170,0,'Badaling'],
 ['Petra - The Treasury',30.3216,35.4513,0,''],
 ['Christ the Redeemer',-22.9519,-43.2105,0,''],
 ['Machu Picchu',-13.1631,-72.5450,0,''],
 ['Chichen Itza - El Castillo',20.6843,-88.5678,0,''],
 ['Colosseum',41.8902,12.4922,0,''],
 ['Taj Mahal',27.1751,78.0421,0,'']
];
const L=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
const MT={stone:L(0xb9ad94),dark:L(0x2a2420),sand:L(0xd9b98a),rose:L(0xc98f6a),rose2:L(0xdba47c),white:L(0xf1eee4),white2:L(0xdcd8cc),
 travertine:L(0xc9b98f),travertine2:L(0xb3a27a),green:L(0x5e7d3c),rock:L(0x7d7a6a),water:L(0x4aa3c8),gold:L(0xe0b040),grey:L(0xcfd2cf),brick:L(0x8b6a4a)};
const BG=new THREE.BoxGeometry(1,1,1),CG=new THREE.CylinderGeometry(1,1,1,16),CGo=new THREE.CylinderGeometry(1,1,1,48,1,true),SG=new THREE.SphereGeometry(1,14,10),CNG=new THREE.ConeGeometry(1,1,14);
function box(g,m,w,h,d,x,y,z){const o=new THREE.Mesh(BG,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o}
function cyl(g,m,r,h,x,y,z,geo){const o=new THREE.Mesh(geo||CG,m);o.scale.set(r,h,r);o.position.set(x,y,z);g.add(o);return o}
function sph(g,m,r,x,y,z,sy){const o=new THREE.Mesh(SG,m);o.scale.set(r,r*(sy||1),r);o.position.set(x,y,z);g.add(o);return o}
function cone(g,m,r,h,x,y,z){const o=new THREE.Mesh(CNG,m);o.scale.set(r,h,r);o.position.set(x,y+h/2,z);g.add(o);return o}

const B={
// ---- Great Wall: 1200 m of wall with parapets and a watchtower every 80 m ----
0(g){box(g,MT.stone,1200,8,6,0,4,0);box(g,MT.travertine2,1200,1.4,1,0,8.7,2.6);box(g,MT.travertine2,1200,1.4,1,0,8.7,-2.6);
 for(let x=-600;x<=600;x+=80){box(g,MT.stone,12,15,12,x,7.5,0);box(g,MT.travertine2,14,2,14,x,16,0);for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)box(g,MT.travertine2,2.5,2,2.5,x+i*5.5,18,j*5.5);box(g,MT.dark,3,4,.4,x,10,6.1);box(g,MT.dark,3,4,.4,x,10,-6.1)}
 cone(g,MT.green,160,120,0,-8,-170);cone(g,MT.green,200,160,-120,-8,150);cone(g,MT.green,180,140,380,-8,-190);cone(g,MT.green,210,170,-420,-8,-200);cone(g,MT.green,190,150,300,-8,170)},
// ---- Petra: rock-cut facade at the end of a narrow gorge, faces +z ----
1(g){box(g,MT.rose,70,60,36,0,30,-18);box(g,MT.rose,18,70,130,-30,35,60);box(g,MT.rose,18,70,130,30,35,60);
 box(g,MT.rose2,26,22,5,0,11,2);for(let i=0;i<6;i++)cyl(g,MT.rose2,1.1,18,-10+i*4,10,5.5);box(g,MT.rose2,28,3,7,0,23.5,3.5);
 box(g,MT.rose2,20,13,4,0,31,1);for(let i=-1;i<=1;i+=2)box(g,MT.rose2,5,13,4,i*7,31,1);cyl(g,MT.rose2,4.6,12,0,36,.5);cone(g,MT.rose2,5.2,5,0,42,.5);
 box(g,MT.dark,5,10,1,0,5,5);box(g,MT.dark,3,6,.6,-8,4,5.2);box(g,MT.dark,3,6,.6,8,4,5.2);for(let k=0;k<3;k++)box(g,MT.rose2,26-k*3,1,2,0,0.5+k*.5,6+k*2);
 // the Siq: a narrow winding gorge, about 330 m long, leading away from the Treasury (+z)
 box(g,MT.sand,40,.3,340,0,.15,295);
 for(let k=0;k<6;k++){const z0=125+k*55,off=k?(k%2?1:-1)*14:0,h=52+(k%3)*6;box(g,k%2?MT.rose:MT.rose2,20,h,58,off-18,h/2,z0+27);box(g,k%2?MT.rose2:MT.rose,20,h,58,off+18,h/2,z0+27);
  if(k)for(let j=-1;j<=1;j+=2)box(g,MT.rose,20,h,10,(off+(k%2?-14:14))/2+j*18,h/2,z0-2)}
 box(g,MT.rose,60,56,12,0,28,460)},
// ---- Christ the Redeemer on a pedestal and a rocky hill ----
2(g){cyl(g,MT.rock,26,5,0,2.5,0);cyl(g,MT.green,14,3,0,6,0);box(g,MT.grey,8,8,8,0,10,0);box(g,MT.grey,6,2,6,0,15,0);
 cyl(g,MT.white,2.6,22,0,26,0,new THREE.CylinderGeometry(.55,1,1,12));box(g,MT.white,28,2,2.2,0,35,0);box(g,MT.white,3,2.5,2.8,0,32.5,0);
 sph(g,MT.white,1.9,0,38.5,0);box(g,MT.white,3.6,.5,3.6,0,22,0)},
// ---- Machu Picchu: stepped terraces, little stone houses, Huayna Picchu behind ----
3(g){for(let i=0;i<6;i++)box(g,i%2?MT.green:MT.travertine2,150-i*18,4,80-i*9,0,2+i*4,-i*4);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<22;i++){const t=Math.floor(r()*5),w=6+r()*5,d=5+r()*4,x=(r()-.5)*(110-t*14),z=(r()-.5)*(48-t*6)-t*4,y=4+t*4;box(g,MT.stone,w,3.5,d,x,y+1.75,z);const rf=cone(g,MT.sand,Math.max(w,d)*.78,3,x,y+3.5,z);rf.rotation.y=Math.PI/4}
 cone(g,MT.green,140,210,-10,-8,-260);cone(g,MT.green,200,120,-190,-8,-90);cone(g,MT.green,200,150,190,-8,-100)},
// ---- Chichen Itza: nine-tier step pyramid, stairs on all four sides ----
4(g){for(let i=0;i<9;i++)box(g,MT.stone,55-i*5.2,3.2,55-i*5.2,0,1.6+i*3.2,0);
 box(g,MT.travertine,13,6.5,13,0,28.8+3.25,0);box(g,MT.dark,4,4.5,.5,0,28.8+2.5,6.8);box(g,MT.stone,14.5,1.2,14.5,0,28.8+7,0);
 const run=20.8,rise=28.8,len=Math.hypot(run,rise),th=Math.atan2(rise,run);
 for(let k=0;k<4;k++){const p=new THREE.Group();p.rotation.y=k*Math.PI/2;const st=box(p,MT.travertine2,8,1,len,0,rise/2,run/2+27.5-run);st.rotation.x=th;g.add(p)}
 box(g,MT.stone,70,.6,70,0,.3,0)},
// ---- Colosseum: oval, three arcaded tiers + attic, tapered seating bowl and sand arena ----
5(g){const X=94,Z=78;for(let t=0;t<3;t++){const o=new THREE.Mesh(CGo,t%2?MT.travertine2:MT.travertine);o.scale.set(X,12,Z);o.position.y=6+t*12;g.add(o)}
 const a=new THREE.Mesh(CGo,MT.travertine2);a.scale.set(X,10,Z);a.position.y=41;g.add(a);
 const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.74,.5,1,48,1,true),MT.travertine);bowl.scale.set(X,30,Z);bowl.position.y=15;g.add(bowl);
 const ar=new THREE.Mesh(new THREE.CircleGeometry(1,40),MT.sand);ar.rotation.x=-Math.PI/2;ar.scale.set(X*.5,Z*.5,1);ar.position.y=.2;g.add(ar);
 for(let i=0;i<40;i++){const an=i/40*Math.PI*2;box(g,MT.dark,3,6,.8,Math.cos(an)*X,5,Math.sin(an)*Z).rotation.y=-an}},
// ---- Taj Mahal: platform, dome, four minarets, small domes and the long reflecting pool (to the south, +z) ----
6(g){box(g,MT.white2,100,6,100,0,3,0);box(g,MT.white,54,26,54,0,19,0);
 for(let k=0;k<4;k++){const p=new THREE.Group();p.rotation.y=k*Math.PI/2;box(p,MT.dark,12,20,1,0,18,27.4);box(p,MT.white2,16,24,1.2,0,19,27.2);g.add(p)}
 cyl(g,MT.white,9,6,0,35,0);sph(g,MT.white,17,0,43,0,1.25);cyl(g,MT.gold,.7,10,0,66,0);sph(g,MT.gold,1.2,0,71.5,0);
 for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){cyl(g,MT.white,3.2,44,i*47,28,j*47,new THREE.CylinderGeometry(.8,1,1,12));sph(g,MT.white,4,i*47,51,j*47,.8);
  cyl(g,MT.white,2.6,6,i*21,34,j*21);sph(g,MT.white,3.6,i*21,39,j*21,1.1)}
 box(g,MT.water,14,.3,230,0,.2,170);box(g,MT.white2,20,.5,230,0,.1,170);box(g,MT.green,70,.2,230,0,.05,170)}
};
const objs=WON.map((w,i)=>({n:w[0],lat:w[1],lon:w[2],g:null,on:false,seen:false,i}));
const R_SHOW=900;
function upd(){let p;try{p=P.position}catch(e){return}
 for(const o of objs){const x=lx(o.lon),z=lz(o.lat),d=Math.hypot(x-p.x,z-p.z);
  if(d<R_SHOW){if(!o.g){o.g=new THREE.Group();B[o.i](o.g)}o.g.position.set(x,gH(x,z),z);if(!o.on){sc.add(o.g);o.on=true}
   if(o.i===0&&Math.abs(p.z-z)<80)try{achEvent('max','gw_reach',Math.round(Math.abs(p.x-x)))}catch(e){}
   if(o.i===1&&p.z-z>125&&p.z-z<460&&Math.abs(p.x-x)<45)try{achEvent('max','petra_siq',Math.round(p.z-z-125))}catch(e){}
   if(d<350&&!o.seen){o.seen=true;try{achEvent('wonder',o.n)}catch(e){}const m=document.getElementById('msg');if(m){m.textContent='Wonder of the World: '+o.n;setTimeout(()=>{if(m.textContent==='Wonder of the World: '+o.n)m.textContent=''},3500)}}}
  else{if(o.on){sc.remove(o.g);o.on=false}if(d>2500)o.seen=false}}}
setInterval(upd,700);setTimeout(upd,300);
window.SEVEN_WONDERS=WON;
})();
;

// #### 18-doors.js
// ================= DOORS (v118): real doors that open; church insides only exist while the door is open =================
// Churches (mapped, point-mapped and planted), owned houses, stores (grocery, convenience, gas station, bank) and the workplace you are hired at get a real door on the wall that faces the street.
// A door is a leaf (double for churches) that swings, plus a frame on houses and shops. Press E at the door: it opens, then you step in. It closes by itself when you walk away.
// Church insides (pl.ib, stored by buildChunk) only become a mesh when the door opens and are removed again when it has closed. Off-map rooms (house, store, workplace) were already built on entry.
// Tuning: SW = seconds a door takes to swing, RANGE = how close a door must be to get built, OUT = how far you walk from a church door before it closes.
window.GCD=(()=>{
const SW=.45,RANGE=60,OUT=4.5;
const MT={},mt=c=>MT[c]||(MT[c]=new THREE.MeshLambertMaterial({color:c})),BG=new THREE.BoxGeometry(1,1,1),act=new Set(),DS=new Map();
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
function bx(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(BG,mt(c));m.scale.set(w,h,d);m.position.set(x,y+h/2,z);g.add(m);return m}
function apply(c){const e=c.ang*c.ang*(3-2*c.ang);for(const q of c.piv)q.p.rotation.y=e*c.max*(c.out?1:-1)*q.dir}
// A door leaf controller. root: local +X runs along the wall, local +Z points into the building. out=true swings outward (doors laid over a solid wall), otherwise inward.
function leaf(parent,o){
 const root=new THREE.Group();root.position.set(o.x,o.y,o.z);root.rotation.y=o.yaw;parent.add(root);
 const w=o.w,h=o.h,out=!!o.out,zl=out?-.12:0,th=.08,piv=[];
 const mk=(hx,dir,lw)=>{const p=new THREE.Group();p.position.set(hx,0,zl);root.add(p);bx(p,lw-.04,h-.03,th,dir*lw/2,.02,0,o.col||0x5a3a22);
  if(o.glass)bx(p,Math.max(.2,lw-.3),h*.42,th+.02,dir*lw/2,h*.4,0,o.glass);
  bx(p,.07,.07,th+.1,dir*(lw-.12),h*.45,0,0xd4b25a);piv.push({p,dir})};
 if(o.dbl){mk(-w/2,1,w/2);mk(w/2,-1,w/2)}else mk(-w/2,1,w);
 if(o.frame){const f=o.frame,zf=zl-.03;bx(root,.1,h+.1,.16,-w/2-.05,0,zf,f);bx(root,.1,h+.1,.16,w/2+.05,0,zf,f);bx(root,w+.2,.1,.16,0,h,zf,f);bx(root,w,h,.02,0,0,-.05,0x16120e)}   // dark doorway behind the leaf
 const c={root,piv,ang:0,tgt:0,out,max:o.max||1.7,onShut:null,
  open(){if(this.tgt!==1){this.tgt=1;act.add(this);try{gcSfx('dooropen')}catch(e){}}},
  close(){if(this.tgt!==0){this.tgt=0;act.add(this)}},
  set(v){this.ang=this.tgt=v;apply(this);act.delete(this)},
  dispose(){act.delete(this);if(root.parent)root.parent.remove(root)}};
 apply(c);return c}
setInterval(()=>{if(!act.size)return;for(const c of Array.from(act)){const st=.04/SW;if(c.ang<c.tgt)c.ang=Math.min(c.tgt,c.ang+st);else c.ang=Math.max(c.tgt,c.ang-st);apply(c);if(c.ang===c.tgt){act.delete(c);if(c.tgt===0&&c.onShut){try{c.onShut()}catch(e){}}}}},40);
// ---- doors on chunk buildings (pl.door on churches, pl.fd on houses, stores and workplaces) ----
function frame(pl){const isC=!!(pl.isChurch&&pl.door&&pl.door.x!==undefined),q=isC?pl.door:pl.fd;if(!q||q.x===undefined)return null;
 let ox=isC?q.outX:q.ox,oz=isC?q.outZ:q.oz,ux=q.ux,uz=q.uz;if(ox*uz-oz*ux<0){ux=-ux;uz=-uz}   // local +X must satisfy outward=(uz,-ux)
 return{k:isC?'church':q.k,x:q.x,z:q.z,ox,oz,ux,uz,w:isC?q.width:q.w,by:pl.by||0,h:isC?Math.min(2.4,(pl.h||10)-.6):2.25}}
function can(pl,f){if(f.k==='church')return true;if(pl.home)return !!(window.gcHomeOwned&&gcHomeOwned(pl));
 if(/^(groc|conv|fuel|bank|hosp|clin|pharm)$/.test(pl.bk||''))return true;const j=window.gcJobInfo&&gcJobInfo();return !!(j&&String(pl.hid)===j.id)}
const dcol=pl=>{try{return window.gcHomeDoorCol?gcHomeDoorCol(pl):null}catch(e){return null}};
function load(s){const ib=s.pl.ib;if(!ib||s.intM)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(ib.pos),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(ib.col),3));g.computeVertexNormals();s.intM=new THREE.Mesh(g,bmat);sc.add(s.intM)}
function unload(s){if(s.intM){sc.remove(s.intM);s.intM.geometry.dispose();s.intM=null}}
function mk(pl,f){const ch=f.k==='church',col=ch?0x4a2a14:f.k==='home'?(dcol(pl)||0x6b4a2e):0x2f3d4a;
 const ctl=leaf(sc,{x:f.x,y:f.by,z:f.z,yaw:Math.atan2(-f.uz,f.ux),w:f.w-(ch?.24:0),h:f.h,dbl:ch,out:!ch,col,glass:f.k==='shop'?0x8fb8d4:0,frame:ch?0:(f.k==='home'?0xf0ece4:0xe9e9e6),max:ch?1.7:1.6});
 const s={pl,f,ctl,open:false,hold:false,gp:false,intM:null,col:f.k==='home'?dcol(pl):null};
 ctl.onShut=()=>{s.open=false;if(ch&&pl.door)pl.door.open=false;unload(s)};return s}
function kill(s){try{s.ctl.dispose()}catch(e){}unload(s);if(s.f.k==='church'&&s.pl.door)s.pl.door.open=false}
function openIt(s,instant){s.open=true;if(s.f.k==='church'){s.pl.door.open=true;load(s)}if(instant)s.ctl.set(1);else s.ctl.open()}
function scan(){
 if(window.HIN||typeof P==='undefined'||typeof chunks==='undefined')return;   // inside an off-map room: leave the doors as they are
 const px=P.position.x,pz=P.position.z,seen=new Set();
 chunks.forEach(ch=>{for(const pl of ch.polys||[]){const q=(pl.isChurch&&pl.door&&pl.door.x!==undefined)?pl.door:pl.fd;if(!q||q.x===undefined||Math.abs(q.x-px)>RANGE||Math.abs(q.z-pz)>RANGE)continue;
  const f=frame(pl);if(!f||!can(pl,f))continue;seen.add(pl);let s=DS.get(pl);
  if(s&&s.f.k==='home'&&dcol(pl)!==s.col){kill(s);DS.delete(pl);s=null}
  if(!s)DS.set(pl,mk(pl,f))}});
 DS.forEach((s,pl)=>{if(!seen.has(pl)){kill(s);DS.delete(pl)}});
 DS.forEach(s=>{const f=s.f,d=Math.hypot(f.x-px,f.z-pz);
  if(f.k==='church'){const ins=inPoly(s.pl,px,pz);if(ins&&!s.open)openIt(s,true);else if(s.open&&!s.hold&&!ins&&d>OUT&&s.ctl.tgt===1)s.ctl.close()}
  else if(s.open&&!s.hold&&d>3.6&&s.ctl.tgt===1)s.ctl.close()})}
setInterval(()=>{try{scan()}catch(e){}},350);
// Opens the door of building pl, then runs cb. o.tp: first walk the player to the front of the door (used by off-map rooms, which teleport you in anyway).
function gate(pl,cb,o){o=o||{};let s=DS.get(pl);if(!s){try{scan()}catch(e){}s=DS.get(pl)}if(!s){cb();return}
 if(s.gp)return;const f=s.f;if(s.open&&s.ctl.ang>.85){cb();return}
 s.gp=true;s.hold=true;
 if(o.tp){P.position.x=f.x+f.ox*1.5;P.position.z=f.z+f.oz*1.5;yaw=Math.atan2(-f.ox,-f.oz);pitch=0}   // face the door while it opens
 openIt(s);ae('stat','doors_swung',1);if(f.k==='church')ae('stat','church_doors',1);
 setTimeout(()=>{s.gp=false;s.hold=false;if(o.tp)yaw=Math.atan2(f.ox,f.oz);cb()},430)}   // you leave facing away from the door
function free(ch){const set=new Set(ch.polys||[]);DS.forEach((s,pl)=>{if(set.has(pl)){kill(s);DS.delete(pl)}})}
// ---- on-screen prompt for church doors (houses, stores and workplaces already have their own buttons) ----
const stack=document.getElementById('actStack');let btn=null;
if(stack){btn=document.createElement('button');btn.id='doorBtn';btn.style.cssText='display:none;background:#5a3b1a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';stack.appendChild(btn);btn.onclick=()=>{try{interactChurch()}catch(e){}}}
setInterval(()=>{if(!btn)return;let t='';try{if(!window.HIN&&!insideChurch&&!drv&&!paused&&!over){const c=closestChurchDoor(3.4);if(c&&c.poly){const s=DS.get(c.poly);t=s&&s.open&&s.ctl.ang>.85?'\u26EA GO INSIDE \u00B7 E':'\uD83D\uDEAA OPEN DOOR \u00B7 E'}}}catch(e){}
 if(t){if(btn.textContent!==t)btn.textContent=t;btn.style.display='block'}else btn.style.display='none'},250);
return{leaf,gate,free,scan,state:DS};
})();

;

// #### 19-church-planting.js
// ================= CHURCH PLANTING v2: door-to-door invites, visitors, real interior, Sundays, offerings, self-sufficiency =================
(()=>{
// ---- tuning (all easy to change) ----
// Services follow the game calendar and clock (real date and time by default). Edit SVC to change days/times.
// wd: 0=Sunday..6=Saturday, h: start hour (24h), len: hours. 'S' = full Sunday service, 'W' = smaller midweek service.
const SVC=[{k:'S',wd:0,h:10,len:1,name:'Sunday service',day:'Sunday'},{k:'W',wd:3,h:19,len:1,name:'Wednesday service',day:'Wednesday'}];
const WED_ATT=.5,WED_OFF=.35;      // Wednesday turnout and offering compared with Sunday
let SCH=null,schT=0;
const COST=150,MAXS=5,CAP=200,KEY='gc_church_';
const PASTOR_AT=10,SELF_M=40,SELF_W=4,KNOCK_RANGE=450,OFF_PER=4.0;
const NM=['Grace','Hope','New Life','Living Water','Cornerstone','Harvest','Faith','Mercy','Redeemer','Shepherd','Trinity','Crossroads'];
const PAS=['Daniel','Samuel','Joshua','Caleb','Elijah','Mark','Peter','Andrew','Timothy','Silas','Barnabas','Titus','Luke','Philip'];
const FN=['Maria','James','Linda','Robert','Ana','David','Susan','Carlos','Emily','Michael','Grace','Tom','Priya','Luis','Hannah','Ben','Rosa','Walter','Jenny','Omar','Karen','Paul','Lena','Victor'];
const HOSTILE=['"We are not interested. Please don\'t come back." The door closes firmly.','The resident shakes their head and shuts the door without a word.','"No soliciting." The door closes.'];
const YES=['{n} listens, takes your invitation card and promises to come on Sunday.','{n} says "I\'ve been looking for a church \u2014 I\'ll try to come Sunday!"','{n} hesitates, then smiles: "Okay, I\'ll come see for myself."'];
const MAYBE=['"Maybe some other time, but thank you for stopping by."','"I\'m not sure about church\u2026 check back with me later."','"We\'re busy right now, but I appreciate the invitation."'];
const NO=['"No thank you, we\'re all set." They take a flyer anyway.','They listen politely but say church isn\'t for them.','"We\'re not really religious." The conversation ends kindly.'];
let CL=[],curKey='',saveT=5,hudT=0,btnT=0,uiT=0,mkT=0,dirty=false,busy=false,RES=[],MK=[],TX={};
const key=()=>KEY+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const funds=()=>Math.floor(missionReward);
const addF=d=>{missionReward=Math.max(0,missionReward+d);$('funds').textContent='Wallet: $'+Math.floor(missionReward)};
const slots=()=>1+CL.filter(c=>c.self).length;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const hf=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return((h>>>0)%10000)/10000};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ae=(a,b,c_)=>{try{achEvent(a,b,c_)}catch(e){}};
const stage=c=>c.members>=SELF_M?4:c.members>=25?3:c.members>=PASTOR_AT?2:1;
const STN=['','House church','Small congregation','Growing church','Established church'];
const lvl=c=>c.self?'Self-sufficient church':STN[stage(c)];
const attRate=c=>.55+.3*c.h/100,giveMul=c=>.75+.35*c.h/100;
const parts=c=>[['Rent & utilities',40+6*stage(c)],['Supplies & ministry',Math.round(c.members*.5)],['Pastor stipend',c.pastor?55:0]];
const cost=c=>parts(c).reduce((a,p)=>a+p[1],0);
const expOff=c=>Math.round(c.members*attRate(c)*OFF_PER*(c.pastor?1.15:1)*giveMul(c));
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const hrTxt=h=>((h%12)||12)+':00 '+(h>=12?'PM':'AM');
const fmtIn=m=>{m=Math.max(1,Math.round(m));const d=Math.floor(m/1440),h=Math.floor(m%1440/60),n=m%60;return d?d+'d '+h+'h':h?h+'h '+n+'m':n+'m'};
function special(di){const n=di.hols.map(h=>h.n),w=(a,b)=>tod>=a&&tod<b;
 if(n.includes('Good Friday')&&w(19,20))return{k:'G',name:'Good Friday service',day:'Good Friday',w:1};
 if(di.m===12&&di.d===24&&w(19,20))return{k:'X',name:'Christmas Eve candlelight service',day:'Christmas Eve',w:1};
 if(n.includes('Easter Sunday')&&w(6,7))return{k:'E',name:'Easter sunrise service',day:'Easter',w:1};
 return null}
function schedule(){const di=window.gcDateInfo?window.gcDateInfo():null;if(!di||typeof tod!=='number')return null;
 const wm=di.wd*1440+tod*60;let act=null,next=null,nm=1e9,pm=1e9;
 for(const s of SVC){const st=s.wd*1440+s.h*60,el=(wm-st+10080)%10080,un=(st-wm+10080)%10080;
  if(el<s.len*60){act=s;continue}
  if(un<nm){nm=un;next=s}if(el<pm)pm=el}
 if(!act)act=special(di);
 return{act,key:act?di.y+'-'+di.m+'-'+di.d+'-'+act.k:'',next,mins:nm,frac:pm<1e8&&nm<1e8?pm/(pm+nm):0}}
const Lm=(col,em,side)=>new THREE.MeshLambertMaterial({color:col,emissive:em||0,side:side||THREE.FrontSide});
// ---------- church objects, save / load ----------
function mkC(o){const n=v=>isFinite(+v)?+v:0;return{id:String(o.id||'c'+Date.now().toString(36)),name:String(o.name||'Church').slice(0,30),lat:n(o.lat),lon:n(o.lon),ry:n(o.ry),members:clamp(Math.floor(n(o.members)||3),1,CAP),pastor:o.pastor?String(o.pastor).slice(0,20):null,vol:o.vol?String(o.vol).slice(0,20):null,treasury:Math.floor(n(o.treasury)),debt:Math.floor(n(o.debt)),t:Math.max(0,n(o.t)),sur:Math.floor(n(o.sur)),self:!!o.self,auto:o.auto!==false,lo:n(o.lo),le:n(o.le),h:isFinite(+o.h)&&o.h!==null&&o.h!==undefined?clamp(+o.h,0,100):60,wk:Math.floor(n(o.wk)),ls:o.ls?String(o.ls).slice(0,20):'',wn:Math.floor(n(o.wn)),
 vis:Array.isArray(o.vis)?o.vis.slice(0,25).map(v=>({n:String(v&&v.n||'Guest').slice(0,16),t:n(v&&v.t),m:n(v&&v.m)})):[],hv:(o.hv&&typeof o.hv==='object')?o.hv:{},log:Array.isArray(o.log)?o.log.slice(0,8).map(s=>String(s).slice(0,160)):[],
 st:Object.assign({k:0,h:0,f:0,i:0,j:0},o.st&&typeof o.st==='object'?o.st:{})}}
function save(){try{localStorage.setItem(curKey||key(),JSON.stringify({v:2,f:Math.floor(missionReward),l:CL.map(c=>({id:c.id,name:c.name,lat:c.lat,lon:c.lon,ry:c.ry,members:c.members,pastor:c.pastor,vol:c.vol,treasury:c.treasury,debt:c.debt,t:c.t,sur:c.sur,self:c.self,auto:c.auto,lo:c.lo,le:c.le,h:c.h,wk:c.wk,ls:c.ls||'',wn:c.wn||0,vis:c.vis,hv:c.hv,log:c.log,st:c.st}))}))}catch(e){}dirty=false}
function load(){CL.forEach(dispose);CL=[];curKey=key();let d=null;try{d=JSON.parse(localStorage.getItem(curKey))}catch(e){}
 if(d&&Array.isArray(d.l)){d.l.slice(0,MAXS).forEach(o=>{if(!o||!isFinite(+o.lat)||!isFinite(+o.lon))return;const c=mkC(o);CL.push(c);build(c)});}addF(Math.floor(+(d&&d.f)||0)-Math.floor(missionReward));window.gcWalletFor=(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'}   // v120: tells the achievement payout that the saved wallet has been loaded
// ---------- the building (walkable interior) ----------
function prism(w,h,l,mat){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);return new THREE.Mesh(g,mat)}
function build(c){const g=new THREE.Group(),bx=(w,h,d,x,y,z,col,em)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),Lm(col,em));m.position.set(x,y+h/2,z);g.add(m);return m};
 const WALL=0x555a60,WE=0x16130e,WOOD=0x514638,GOLD=0xffd447;
 bx(.4,4.5,14.8,-5.2,0,0,WALL,WE);bx(.4,4.5,14.8,5.2,0,0,WALL,WE);bx(10.8,4.5,.4,0,0,-7.2,WALL,WE);
 bx(4.2,4.5,.4,-3.3,0,7.2,WALL,WE);bx(4.2,4.5,.4,3.3,0,7.2,WALL,WE);bx(2.4,1.8,.4,0,2.7,7.2,WALL,WE);
 const roof=prism(11.8,3.4,15.6,Lm(0x7a3b2a));roof.position.y=4.5;g.add(roof);
 bx(3,3,3,0,6.6,5.2,0xf4ecd6,WE);const sp=new THREE.Mesh(new THREE.ConeGeometry(2.1,3.5,4),Lm(0x5b2f22));sp.position.set(0,11.35,5.2);sp.rotation.y=Math.PI/4;g.add(sp);
 bx(.25,1.5,.25,0,13.1,5.2,GOLD,0x4a3a08);bx(1,.25,.25,0,13.85,5.2,GOLD,0x4a3a08);
 bx(2.2,.04,1.2,0,.09,8,0x5a3a2a);bx(3.2,.12,1.4,0,0,8.1,0xb9ad94);
 for(const s of[-1,1])for(const z of[-4.5,-1.5,1.5,4.5])bx(.5,1.5,1,s*5.2,1.3,z,0x6fa8dc,0x203a55);
 const cv=document.createElement('canvas');cv.width=512;cv.height=160;c.cv=cv;c.cx=cv.getContext('2d');c.tex=new THREE.CanvasTexture(cv);
 const lab=new THREE.Sprite(new THREE.SpriteMaterial({map:c.tex,transparent:true,depthTest:false}));lab.scale.set(10,3.1,1);lab.position.y=16.8;g.add(lab);
 c.g=g;g.visible=false;sc.add(g);label(c);mkDoor(c)}
function buildInt(c){if(c.ig||!c.g)return;const ig=new THREE.Group(),bx=(w,h,d,x,y,z,col,em)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),Lm(col,em));m.position.set(x,y+h/2,z);ig.add(m);return m};   // v118: the inside only exists while the door is open
 const WOOD=0x514638,GOLD=0xffd447;
 bx(10.8,.08,14.8,0,.01,0,0x454a50,0x1a120a);
 const ceil=prism(10.6,3.0,14.6,Lm(0x454a50,0x1d1a14,THREE.BackSide));ceil.position.y=4.5;ig.add(ceil);
 bx(1.7,.03,10.5,0,.09,1.65,0x8b1a1a,0x2a0808);bx(10,.15,3.4,0,.09,-5.3,0x7a5a38,0x1a120a);bx(1.7,.03,3.2,0,.24,-5.3,0x8b1a1a,0x2a0808);
 bx(1,1.1,.7,0,.24,-5.9,WOOD,0x140d06);bx(1.15,.1,.85,0,1.34,-5.9,0x4a321c);bx(1.8,.85,.7,0,.24,-4.5,0xa8a498,0x1a1a18);
 bx(.28,3,.1,0,1.3,-6.95,GOLD,0x6b5510);bx(1.5,.28,.1,0,2.5,-6.95,GOLD,0x6b5510);
 for(const s of[-1,1])for(let r=0;r<6;r++){const z=5-r*1.5,x=s*3.1;bx(3.4,.1,.55,x,.42,z,WOOD,0x140d06);bx(3.4,.55,.08,x,.52,z+.3,WOOD,0x140d06);bx(.1,.42,.5,x-1.5,0,z,WOOD);bx(.1,.42,.5,x+1.5,0,z,WOOD)}
 bx(.5,.95,.5,-2.4,0,6.2,WOOD);bx(.7,.2,.7,-2.4,.95,6.2,GOLD,0x4a3a08);bx(.08,1.1,1.5,-4.95,1.0,5.4,0xc9a46a,0x1a1408);
 c.ig=ig;c.g.add(ig)}
function dropInt(c){if(!c.ig)return;const ig=c.ig;c.ig=null;c.g.remove(ig);ig.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});dropCong(c);dropFig(c.pg);c.pg=null;c.pn=null;dropFig(c.vg);c.vg=null;c.vn=null}
// real church door (v118): double leaves in the doorway at church-local (0, 7.2); E opens it, it closes when you walk away
const WALLS_C=[[-5.4,-5.0,-7.4,7.4],[5.0,5.4,-7.4,7.4],[-5.4,5.4,-7.4,-7.0],[-5.4,-1.2,7.0,7.4],[1.2,5.4,7.0,7.4],[-1.2,1.2,7.0,7.4]];
function mkDoor(c){if(c.dl||!window.GCD||!c.g)return;c.dl=GCD.leaf(c.g,{x:0,y:0,z:7.2,yaw:Math.PI,w:2.2,h:2.65,dbl:true,out:false,col:0x4a2a14,max:1.7});c.dOpen=false;c.dl.onShut=()=>{c.dOpen=false;dropInt(c)}}
function doorPos(c){return[c.x+Math.sin(c.ry)*7.2,c.z+Math.cos(c.ry)*7.2]}
function nearDoor(r){let b=null,bd=r;for(const c of CL){if(!c.g||!c.g.visible)continue;const q=doorPos(c),d=Math.hypot(q[0]-P.position.x,q[1]-P.position.z);if(d<bd){bd=d;b=c}}return b}
function openDoor(c,instant){if(!c.dl)mkDoor(c);if(!c.dl)return;c.dOpen=true;buildInt(c);if(instant)c.dl.set(1);else{c.dl.open();ae('stat','doors_swung',1);ae('stat','church_doors',1)}}

function label(c){const x=c.cx;x.clearRect(0,0,512,160);x.fillStyle='rgba(60,35,15,.9)';x.fillRect(4,4,504,152);x.strokeStyle=c.self?'#ffd447':'#f1d9a6';x.lineWidth=6;x.strokeRect(4,4,504,152);x.textAlign='center';x.fillStyle='#fff';x.font='bold 44px system-ui';x.fillText(c.name,256,64,480);x.font='bold 36px system-ui';x.fillStyle=c.self?'#ffd447':'#bfe8c9';x.fillText((c.self?'\u2605 ':'')+c.members+' members',256,122);c.tex.needsUpdate=true;c.lm=c.members;c.ls=c.self}
function dispose(c){if(!c.g)return;if(c.dl){try{c.dl.dispose()}catch(e){}c.dl=null}c.ig=null;sc.remove(c.g);c.g.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.isSprite)o.material.map.dispose();o.material.dispose()}})}
function place(c){const x=lx(c.lon),z=lz(c.lat);c.x=x;c.z=z;const d=Math.hypot(x-P.position.x,z-P.position.z);c.g.visible=d<3500;if(c.g.visible){c.g.position.set(x,gH(x,z),z);c.g.rotation.y=c.ry}}
// walls (church-local x/z rectangles) so you can't walk through them, but you can walk in through the doorway
const WALLS=[[-5.4,-5.0,-7.4,7.4],[5.0,5.4,-7.4,7.4],[-5.4,5.4,-7.4,-7.0],[-5.4,-1.2,7.0,7.4],[1.2,5.4,7.0,7.4]];
function toLocal(c,x,z){const dx=x-c.x,dz=z-c.z,co=Math.cos(c.ry),si=Math.sin(c.ry);return[dx*co-dz*si,dx*si+dz*co]}
function inside(c,x,z){const l=toLocal(c,x,z);return Math.abs(l[0])<5&&Math.abs(l[1])<7}
function collide(c){if(drv||!c.g.visible)return;const dx=P.position.x-c.x,dz=P.position.z-c.z;if(dx*dx+dz*dz>400)return;const co=Math.cos(c.ry),si=Math.sin(c.ry);let a=dx*co-dz*si,b=dx*si+dz*co;const R=.55;
 for(let it=0;it<2;it++)for(const[x0,x1,z0,z1]of(c.dOpen||!c.dl?WALLS:WALLS_C)){const nx=clamp(a,x0,x1),nz=clamp(b,z0,z1),ex=a-nx,ez=b-nz,d2=ex*ex+ez*ez;if(d2>=R*R)continue;
  if(d2<1e-8){const m=[a-x0,x1-a,b-z0,z1-b],k=m.indexOf(Math.min(...m));if(k===0)a=x0-R;else if(k===1)a=x1+R;else if(k===2)b=z0-R;else b=z1+R}else{const d=Math.sqrt(d2),f=(R-d)/d;a+=ex*f;b+=ez*f}}
 P.position.x=c.x+a*co+b*si;P.position.z=c.z-a*si+b*co}
// ---------- people inside: pastor, volunteer, congregation ----------
function fig(col){const f=man(col);f.scale.setScalar(CS);f.skinMat.color.set(pick([0xd6a27c,0x8d5a3b,0xf1c9a5,0x5c3a24]));f.hairMat.color.set(pick([0x34251d,0x1b1b1b,0x7a5a2a,0xb8b8b8]));return f}
function tag(text,col){const cv=document.createElement('canvas');cv.width=320;cv.height=80;const x=cv.getContext('2d');x.fillStyle='rgba(20,14,8,.85)';x.fillRect(2,2,316,76);x.strokeStyle=col;x.lineWidth=4;x.strokeRect(2,2,316,76);x.fillStyle='#fff';x.font='bold 32px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(text,160,42,300);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(3.4,.85,1);s.position.y=3.5;return s}
function dropFig(f){if(!f)return;if(f.parent)f.parent.remove(f);f.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}if(o.isSprite){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}
function seats(){const L=[];for(const s of[-1,1])for(let r=0;r<6;r++)for(const k of[-1.1,0,1.1])L.push([s*3.1+k,5-r*1.5,true]);for(let i=0;i<10;i++){const sx=i<5?-1:1;L.push([sx*(1.9+(i%5)*.65),6.1,false])}return L}
function buildCong(c){const n=Math.min(44,c.att+c.vshow.length),S=seats();const seat=S.slice(0,36).sort(()=>Math.random()-.5),st=S.slice(36);const L=seat.concat(st).slice(0,n);c.cong=new THREE.Group();c.g.add(c.cong);
 L.forEach(p=>{const f=fig(pick([0xc0392b,0x2e8b57,0xe0b020,0x8e44ad,0xdddddd,0x1abc9c,0x3b6ea5,0xb05a7a]));f.position.set(p[0],p[2]?-.1:0,p[1]);f.rotation.y=Math.PI;if(p[2]){f.lL.rotation.x=-1.45;f.lR.rotation.x=-1.45;f.aL.rotation.x=-.5;f.aR.rotation.x=-.5}c.cong.add(f)})}
function dropCong(c){if(!c.cong)return;const g=c.cong;c.cong=null;g.children.slice().forEach(dropFig);c.g.remove(g)}
function figures(c,T){if(!c.g.visible||!c.ig)return;
 if(c.pastor){if(c.pn!==c.pastor){dropFig(c.pg);c.pg=fig(0x3a2a55);c.pg.position.set(0,.24,-6.45);c.pg.add(tag('Pastor '+c.pastor,'#ffd447'));c.g.add(c.pg);c.pn=c.pastor}}else if(c.pg){dropFig(c.pg);c.pg=null;c.pn=null}
 if(c.pg){c.pg.aR.rotation.x=c.sv?-1.2+Math.sin(T*2.2)*.35:-.1;c.pg.aL.rotation.x=c.sv?-.5:-.1}
 if(c.vol&&!c.pastor){if(c.vn!==c.vol){dropFig(c.vg);c.vg=fig(0x3a7a55);c.vg.position.set(-3.6,.24,-4.3);c.vg.add(tag(c.vol+' (volunteer)','#8fe3a8'));c.g.add(c.vg);c.vn=c.vol}}else if(c.vg){dropFig(c.vg);c.vg=null;c.vn=null}
 const near=Math.hypot(c.x-P.position.x,c.z-P.position.z)<140;
 if(c.sv&&!c.cong&&near)buildCong(c);if((!c.sv||!near)&&c.cong)dropCong(c)}
// ---------- visitors, Sundays, offerings ----------
function addVis(c,n,src){if(c.vis.length>=25)return false;c.vis.push({n,t:0,m:0});return true}
function checkVol(c){if(!c.pastor&&!c.vol&&c.members>=PASTOR_AT&&c.wk>=3&&c.h>=40){c.vol=pick(PAS);banner('A VOLUNTEER STEPS FORWARD',c.vol+' feels called to pastor '+c.name+' \u2014 open My Churches to appoint him',6000)}}
function startService(c,sd,key){if(Math.hypot((c.x||0)-P.position.x,(c.z||0)-P.position.z)<600)try{gcSfx('bell')}catch(e){};const w=!!sd&&sd.k!=='S',sp=!!(sd&&sd.w);c.sv=true;c.sd=w?'W':'S';c.sn=w?sd.name:'';c.sx=sp;c.sk=key||'';c.pa=0;c.att=clamp(Math.round(c.members*attRate(c)*(sp?.85:w?WED_ATT:1)*(.9+Math.random()*.2)),1,c.members);c.vshow=c.vis.filter(()=>Math.random()<(w?.4:.65));
 const d=Math.hypot(c.x-P.position.x,c.z-P.position.z);const nmS=w?String(c.sn).toUpperCase():'SUNDAY SERVICE';if(d<900)banner(nmS,'The bell rings at '+c.name+' \u2014 '+(d<150?'go inside and join the service!':'people are gathering'),4500);else say('\u26ea '+(w?c.sn:'Sunday service')+' is starting at '+c.name)}
const EV=[c=>{const x=30+Math.floor(Math.random()*50);c.treasury-=x;return'The roof leaked \u2014 repairs cost $'+x},c=>{c.treasury-=40;return'The heater broke \u2014 $40 to fix it'},c=>{const x=50+Math.floor(Math.random()*60);c.treasury+=x;return'An anonymous gift of $'+x+' arrived'},c=>{const n=2+Math.floor(Math.random()*2);for(let i=0;i<n;i++)addVis(c,pick(FN));return'A visiting family of '+n+' came to the service'},c=>{c.h=Math.min(100,c.h+6);return'A church potluck lifted everyone\'s spirits'},c=>{c.h=Math.max(0,c.h-6);return'A disagreement among members hurt unity'}];
function endService(c){c.sv=false;dropCong(c);c.wk++;ae('stat','cp_sun',1);const sg0=stage(c),att=c.att||Math.max(1,Math.round(c.members*attRate(c)*(window.gcChurchMul?gcChurchMul():1))),vs=c.vshow||[],ata=(c.pa||0)>=15;if(ata)ae('stat','cp_att',1);c.pa=0;
 const o=Math.round((att+vs.length*.6)*OFF_PER*(c.pastor?1.15:1)*giveMul(c)*(ata?1.1:1)),e=cost(c);c.lo=o;c.le=e;c.treasury+=o-e;
 let evt=(window.gcChurchNote?gcChurchNote():'');if(c.wk>=2&&Math.random()<.22)evt=(evt?evt+' \u00b7 ':'')+pick(EV)(c);
 let cov=0;if(c.treasury<0&&c.auto&&funds()>0){cov=Math.min(funds(),-c.treasury);addF(-cov);c.treasury+=cov}
 const paid=c.treasury>=0;let lostExtra=0;
 if(paid)c.debt=0;else{c.debt++;if(c.debt>=2)lostExtra=Math.max(1,Math.ceil(c.members*.1))}
 let dh=paid?(cov?1:3):-10;if(c.pastor)dh+=2;else if(c.members>=12)dh-=2;if(ata)dh+=4;c.h=clamp(c.h+dh,0,100);
 const jset=new Set();for(const v of vs){v.t=(v.t||0)+1;v.m=0;const p=.2+(c.pastor?.1:0)+c.h*.0015+(ata?.08:0)+Math.min(.2,(v.t-1)*.08);if(Math.random()<p&&c.members+jset.size<CAP)jset.add(v)}
 c.vis=c.vis.filter(v=>{if(jset.has(v))return false;if(!vs.includes(v)){v.m=(v.m||0)+1;return v.m<3}return v.t<4});
 const j=jset.size;c.members=Math.min(CAP,c.members+j);c.st.j+=j;if(j)ae('stat','cp_join',j);
 let nf=0;for(let i=0;i<c.members;i++)if(Math.random()<.03&&addVis(c,pick(FN)))nf++;if(c.pastor&&Math.random()<.45&&addVis(c,pick(FN)))nf++;
 const p=.01+(!c.pastor&&c.members>=12?.02:0)+(c.h<35?.03:0)+(!paid?.03:0);let lost=lostExtra;for(let i=0;i<c.members;i++)if(Math.random()<p)lost++;c.members=Math.max(1,c.members-lost);ae('max','cp_mem',c.members);
 let sm='';if(!c.self){if(c.pastor&&c.members>=SELF_M&&o>=e&&c.treasury>=0&&!cov&&c.h>=55)c.sur++;else c.sur=0;if(c.sur>=SELF_W){c.self=true;sm='SELF-SUFFICIENT';ae('stat','cp_self',1);banner('SELF-SUFFICIENT!',c.name+' now pays its own way and gifts you part of its surplus. You can plant another church!',8000)}}
 else if(c.treasury>150){const t=Math.floor((c.treasury-150)*.3);if(t>0){c.treasury-=t;addF(t);evt+=(evt?' \u00b7 ':'')+'sent you a $'+t+' missions gift'}}
 checkVol(c);const sg1=stage(c);if(sg1>sg0&&!sm)banner('CHURCH GROWTH',c.name+' is now a '+STN[sg1].toLowerCase()+'!',5000);
 const line='Sunday '+c.wk+': '+att+' members'+(vs.length?' + '+vs.length+' visitor'+(vs.length>1?'s':''):'')+' \u00b7 offering $'+o+' vs bills $'+e+(cov?' (you covered $'+cov+')':'')+(ata?' \u00b7 you attended':'')+(j?' \u00b7 '+j+' joined':'')+(lost?' \u00b7 '+lost+' left':'');
 c.log.unshift(line);if(evt)c.log.unshift('   '+evt);c.log.length=Math.min(c.log.length,8);
 const near=Math.hypot(c.x-P.position.x,c.z-P.position.z)<900;if(near)banner('SUNDAY REPORT \u2014 '+c.name,att+' came \u00b7 offering $'+o+' \u00b7 bills $'+e+(j?' \u00b7 '+j+' joined!':'')+(paid?'':' \u00b7 UNPAID'),6500);else say('\u26ea '+line);
 if(evt)setTimeout(()=>say('\u26ea '+evt),near?6600:0);save()}
function endMidweek(c){c.sv=false;dropCong(c);c.wn=(c.wn||0)+1;ae('stat','cp_wed',1);
 const sn=c.sn||'Wednesday service',att=c.att||Math.max(1,Math.round(c.members*attRate(c)*WED_ATT)),vs=c.vshow||[],ata=(c.pa||0)>=10;if(ata)ae('stat','cp_wedatt',1);c.pa=0;
 const o=Math.round((att+vs.length*.6)*OFF_PER*(c.sx?.7:WED_OFF)*(c.pastor?1.15:1)*giveMul(c)*(ata?1.1:1));c.treasury+=o;
 c.h=clamp(c.h+(c.pastor?2:1)+(ata?2:0),0,100);
 const jset=new Set();for(const v of vs){v.t=(v.t||0)+1;v.m=0;const p=.12+(c.pastor?.08:0)+c.h*.001+(ata?.06:0)+Math.min(.15,(v.t-1)*.05);if(Math.random()<p&&c.members+jset.size<CAP)jset.add(v)}
 c.vis=c.vis.filter(v=>{if(jset.has(v))return false;if(vs.includes(v))return v.t<4;return true});
 const j=jset.size;c.members=Math.min(CAP,c.members+j);c.st.j+=j;if(j)ae('stat','cp_join',j);ae('max','cp_mem',c.members);
 if(c.pastor&&Math.random()<.25)addVis(c,pick(FN));
 checkVol(c);
 const line=sn+': '+att+' came'+(vs.length?' + '+vs.length+' visitor'+(vs.length>1?'s':''):'')+' \u00b7 offering $'+o+(ata?' \u00b7 you attended':'')+(j?' \u00b7 '+j+' joined':'');
 c.log.unshift(line);c.log.length=Math.min(c.log.length,8);
 const near=Math.hypot(c.x-P.position.x,c.z-P.position.z)<900;if(near)banner(sn.toUpperCase()+' \u2014 '+c.name,att+' came \u00b7 offering $'+o+(j?' \u00b7 '+j+' joined!':''),5500);else say('\u26ea '+line);
 save()}
function finishService(c){c.ls=c.sk||c.ls||'';if(c.sd==='W')endMidweek(c);else endService(c)}
function svcStatus(c){
 if(c.sv)return'<span class="ok">\u2022 '+(c.sd==='W'?(c.sn||'Wednesday service'):'Sunday service')+' is in progress'+(inside(c,P.position.x,P.position.z)?' \u2014 you are attending':' \u2014 go inside to attend (better offering, more people join)')+'</span>';
 if(!SCH||!SCH.next)return'';
 return'Next service: <b>'+SCH.next.day+' '+hrTxt(SCH.next.h)+'</b> (in '+fmtIn(SCH.mins)+')'}
const svcLine=()=>'Services: '+SVC.map(s=>s.day+' '+hrTxt(s.h)).join(' \u00b7 ');
// ---------- homes: go door to door ----------
function homesNear(x,z,R){const out=[];chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!p.home)continue;if(x<p.x0-R||x>p.x1+R||z<p.z0-R||z>p.z1+R)continue;out.push(p)}});return out}
function dPoly(p,x,z){if(inPoly(p,x,z))return{d:0,ex:x,ez:z};let bd=1e9,bx=0,bz=0;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;bx=px;bz=pz}}return{d:bd,ex:bx,ez:bz}}
function churchFor(x,z){let b=null,bd=KNOCK_RANGE;for(const c of CL){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;b=c}}return b}
function nearHome(r){let b=null,bd=r;for(const p of homesNear(P.position.x,P.position.z,r+1)){const q=dPoly(p,P.position.x,P.position.z);if(q.d<bd){bd=q.d;b=Object.assign(q,{p})}}return b}
function nearChurch(r){let b=null,bd=r;for(const c of CL){if(!c.g.visible)continue;const d=Math.hypot(c.x-P.position.x,c.z-P.position.z);if(d<bd){bd=d;b=c}}return b}
function insideC(){for(const c of CL)if(c.g.visible&&inside(c,P.position.x,P.position.z))return c;return null}
function resident(p,h){const g=mkNPC(),cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;let ox=h.ex-cx,oz=h.ez-cz;const l=Math.hypot(ox,oz)||1;ox/=l;oz/=l;const x=h.ex+ox*1.1,z=h.ez+oz*1.1;g.position.set(x,gH(x,z),z);g.rotation.y=Math.atan2(P.position.x-x,P.position.z-z);sc.add(g);RES.push({g,t:6})}
function dropRes(r){sc.remove(r.g);r.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
function knock(h){if(busy)return;try{gcSfx('knock');achEvent('stat','knocks',1)}catch(e){};const p=h.p,x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,c=churchFor(x,z);
 if(!c){say('This home is more than '+KNOCK_RANGE+' m from any of your churches. Plant one closer to this neighborhood.');return}
 const id=String(p.hid),r=c.hv[id]||(c.hv[id]=[0,-1,0,0]);
 if(r[2]===2){say('They made it clear they are not interested. Leave them be.');return}
 if(r[2]===3){say('You already invited them \u2014 they promised to visit on Sunday.');return}
 if(r[0]>0&&r[1]===c.wk){say('You already stopped by here this week \u2014 try again after Sunday.');return}
 const hr=tod;if(hr>=22||hr<6){say('The lights are off \u2014 everyone is asleep. Visit during the day or evening.');return}
 busy=true;say('Knock knock\u2026');setTimeout(()=>{busy=false;if(!CL.includes(c))return;answer(c,p,h,r)},1500)}
function answer(c,p,h,r){const hr=tod,d=hf(String(p.hid)+c.id);r[0]++;r[1]=c.wk;c.st.k++;ae('stat','cp_knock',1);
 const away=Math.min(.95,(hr<9?.35:hr<16?.62:hr<21.5?.28:.5)*(window.gcAwayMul?gcAwayMul():1));
 if(Math.random()<away){r[2]=0;if(!r[3]){r[3]=1;c.st.f++}say('No answer. You leave an invitation flyer in the door.');dirty=true;return}
 c.st.h++;try{gcDoorOpened()}catch(e){};resident(p,h);const hi=(window.gcGreeting?gcGreeting(true)+' ':'');
 if(d<.12){r[2]=2;say(hi+pick(HOSTILE));dirty=true;return}
 const pv=.12+d*.06+(c.pastor?.03:0)+(c.h>70?.03:0)+(r[3]?.04:0)+(r[0]>1?.05:0)+(c.members>=25?.02:0),roll=Math.random();
 if(roll<pv){const nm=pick(FN);r[2]=3;addVis(c,nm);c.st.i++;ae('stat','cp_inv',1);say(hi+pick(YES).replace('{n}',nm)+' ('+c.vis.length+' visitor'+(c.vis.length===1?'':'s')+' expected)')}
 else{r[2]=1;say(hi+(roll<pv+.3?pick(MAYBE):pick(NO)))}
 dirty=true}
function tx(k){if(TX[k])return TX[k];const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),M={new:['#4aa3ff','?'],ok:['#3fbf6a','\u2713'],no:['#e0903a','\u2026'],host:['#c0392b','!'],away:['#8a8f98','\u2302']}[k];x.fillStyle=M[0];x.beginPath();x.arc(32,32,28,0,6.283);x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();x.fillStyle='#fff';x.font='bold 40px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(M[1],32,35);return TX[k]=new THREE.CanvasTexture(cv)}
function markers(){if(!CL.length){MK.forEach(m=>m.visible=false);return}
 while(MK.length<14){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx('new'),transparent:true,depthTest:false}));m.scale.set(2.2,2.2,1);m.visible=false;sc.add(m);MK.push(m)}
 const L=homesNear(P.position.x,P.position.z,55).map(p=>{const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2;return{p,x,z,d:Math.hypot(x-P.position.x,z-P.position.z)}}).filter(o=>o.d<55&&churchFor(o.x,o.z)).sort((a,b)=>a.d-b.d);
 MK.forEach((m,i)=>{const o=L[i];if(!o){m.visible=false;return}const c=churchFor(o.x,o.z),r=c.hv[String(o.p.hid)],k=!r||!r[0]?'new':r[2]===3?'ok':r[2]===2?'host':r[2]===1?'no':'away';m.material.map=tx(k);m.position.set(o.x,(o.p.by!==undefined?o.p.by:gH(o.x,o.z))+(o.p.h||6)+2.2,o.z);m.visible=true})}
// ---------- planting ----------
function plant(){if(paused||over)return;if(drv){say('Exit your vehicle first');return}
 if(CL.length>=slots()){say('Grow one church to self-sufficiency to unlock another');return}
 const price=CL.length?COST:0;if(funds()<price){say('You need $'+price+' in your wallet to plant another church');return}
 let spot=null,ry=0;for(let i=0;i<36&&!spot;i++){const a=yaw+(i%2?1:-1)*Math.ceil(i/2)*.35,d=18+Math.floor(i/12)*8,x=P.position.x+Math.sin(a)*d,z=P.position.z+Math.cos(a)*d,r=Math.atan2(P.position.x-x,P.position.z-z),co=Math.cos(r),si=Math.sin(r);let ok=true;
  for(const[lx_,lz_]of[[0,0],[5.5,7.5],[-5.5,7.5],[5.5,-7.5],[-5.5,-7.5],[0,10],[5.5,0],[-5.5,0]]){const wx=x+lx_*co+lz_*si,wz=z-lx_*si+lz_*co;if(blocked(wx,wz,1.2)||inWater(wx,wz)){ok=false;break}}
  if(ok){spot={x,z};ry=r}}
 if(!spot){say('Not enough open ground for a church here \u2014 try a field, park or empty lot');return}
 const ll=toLL(spot.x,spot.z),used=new Set(CL.map(c=>c.name.split(' Church')[0])),nm=NM.find(n=>!used.has(n))||pick(NM);
 const c=mkC({id:'c'+Date.now().toString(36),name:nm+' Church',lat:ll[0],lon:ll[1],ry,members:3,h:60});
 if(price)addF(-price);CL.push(c);build(c);place(c);ae('stat','cp_plant',1);ae('max','cp_mem',c.members);c.log.unshift('You planted '+c.name+' with 2 friends and yourself.');save();
 try{gcSfx('bell')}catch(e){};banner('CHURCH PLANTED',c.name+' \u2014 go door to door in the neighborhood and invite people',5500)}
// ---------- UI ----------
const css=document.createElement('style');css.textContent='.cpc{background:#1d3329;border:1px solid #ffffff33;border-radius:10px;padding:10px;margin:8px 0;font-size:13px;line-height:1.5}.cpc b.t{font-size:15px}.cpbar{height:7px;background:#ffffff26;border-radius:4px;overflow:hidden;margin:4px 0}.cpbar i{display:block;height:100%}.cpg{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:8px 0}.cpg div{background:#ffffff14;border-radius:7px;padding:5px 3px;text-align:center;font-size:11px}.cpg b{display:block;font-size:16px}.cph{font-size:10px;letter-spacing:2px;color:#a9d8b8;margin:10px 0 3px}.cpl{font-size:11px;opacity:.85;line-height:1.45;border-left:2px solid #ffffff33;padding-left:7px;margin:2px 0}.ok{color:#8fe3a8}.no{color:#ff9d8a}#cpPlant{width:100%;margin-top:6px;border:1px solid #ffffff44;border-radius:9px;padding:12px;background:#684321;color:#fff;font-weight:800;cursor:pointer}';document.head.appendChild(css);
const pop=document.createElement('div');pop.id='cpPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(480px,100%)"><h2>\u26ea My Churches <button class="x" data-x>Close</button></h2><div id="cpBody"></div></div>';document.body.appendChild(pop);
const isOpen=()=>pop.style.display==='flex',close=()=>{pop.style.display='none'};
function render(){const sc_=pop.querySelector('.popCard').scrollTop;let h='<div style="font-size:12px;opacity:.85">Wallet: <b>$'+funds()+'</b> \u00b7 Churches: '+CL.length+'/'+slots()+'</div>';
 if(!CL.length)h+='<div class="cpc">No church yet. Walk to open ground and plant one (the first is free). Then <b>go door to door</b> in the neighborhood to invite people (best in the evening). Invited people visit on Sunday or Wednesday night and may decide to join. When enough people come, a volunteer offers to be pastor. Cover the bills until the offerings can, and the church becomes self-sufficient.</div>';
 for(const c of CL){const e=cost(c),eo=expOff(c),neg=c.treasury<0,s=stage(c);
  h+='<div class="cpc"><b class="t">'+(c.self?'\u2605 ':'\u26ea ')+c.name+'</b> <span style="opacity:.75">\u00b7 '+lvl(c)+'</span>'
  +'<div class="cpg"><div><b>'+c.members+'</b>members</div><div><b>'+c.vis.length+'</b>visitors</div><div><b class="'+(c.h>=55?'ok':c.h<35?'no':'')+'">'+Math.round(c.h)+'%</b>health</div><div><b>'+(c.wk+1)+'</b>next Sunday #</div><div><b>'+(c.wn||0)+'</b>Wed. services</div></div>'
  +svcStatus(c)+'<div class="cpbar"><i style="width:'+Math.round((c.sv?1:(SCH?SCH.frac:0))*100)+'%;background:linear-gradient(90deg,#7fd49a,#ffd447)"></i></div><div style="font-size:11px;opacity:.7">'+svcLine()+'</div>'
  +'<div class="cph">LEADERSHIP</div>Pastor: '+(c.pastor?'<b>'+c.pastor+'</b>':'none')+(c.vol?'<br><i>'+c.vol+' volunteers to be pastor!</i>':(!c.pastor?'<br><span style="font-size:11px;opacity:.8">A volunteer steps forward at '+PASTOR_AT+'+ members, after 3 Sundays, with health 40%+ ('+c.members+' members, Sunday '+c.wk+', health '+Math.round(c.h)+'%)</span>':''))
  +'<div class="cph">FINANCES</div>Treasury: <b class="'+(neg?'no':'ok')+'">$'+c.treasury+'</b> \u00b7 last Sunday: offering $'+Math.round(c.lo)+' vs bills $'+Math.round(c.le)+'<br>Expected offering \u2248 <b>$'+eo+'</b> \u00b7 bills \u2248 <b>$'+e+'</b> <span style="opacity:.7">('+parts(c).filter(p=>p[1]).map(p=>p[0]+' $'+p[1]).join(' \u00b7 ')+')</span>'
  +'<div class="cph">OUTREACH</div>Doors knocked '+c.st.k+' \u00b7 answered '+c.st.h+' \u00b7 flyers left '+c.st.f+' \u00b7 invitations accepted '+c.st.i+' \u00b7 joined after visiting '+c.st.j
  +(c.vis.length?'<br><span style="font-size:12px">Expected visitors: '+c.vis.map(v=>v.n+(v.t?' (visit '+v.t+')':'')).join(', ')+'</span>':'')
  +(c.self?'<div class="cph">STATUS</div><span class="ok">Self-sufficient \u2014 it pays its own way and shares surplus with you.</span>':'<div class="cph">SELF-SUFFICIENCY</div><span style="font-size:12px"><span class="'+(c.pastor?'ok':'no')+'">pastor</span> \u00b7 <span class="'+(c.members>=SELF_M?'ok':'no')+'">'+SELF_M+'+ members ('+c.members+')</span> \u00b7 <span class="'+(c.h>=55?'ok':'no')+'">health 55%+</span> \u00b7 <span class="'+(eo>=e?'ok':'no')+'">offering \u2265 bills</span> \u00b7 surplus Sundays in a row <b>'+c.sur+'/'+SELF_W+'</b> <span style="opacity:.7">(Sundays where you cover bills do not count)</span></span>')
  +(c.log.length?'<div class="cph">CHURCH LOG</div>'+c.log.slice(0,6).map(l=>'<div class="cpl">'+l+'</div>').join(''):'')
  +'<div class="pg" style="margin-top:8px"><button data-a="g25" data-id="'+c.id+'">Give $25</button><button data-a="g100" data-id="'+c.id+'">Give $100</button>'+(c.vol?'<button data-a="app" data-id="'+c.id+'">Appoint '+c.vol+'</button>':'')+'<button data-a="auto" data-id="'+c.id+'">Auto-cover bills: '+(c.auto?'ON':'OFF')+'</button><button data-a="visit" data-id="'+c.id+'">Visit</button></div></div>'}
 const price=CL.length?COST:0;h+='<button id="cpPlant" data-a="plant">\u26ea Plant a church here \u2014 '+(price?'$'+price:'free')+(CL.length>=slots()?' (locked: grow one to self-sufficiency)':'')+'</button>';$('cpBody').innerHTML=h;pop.querySelector('.popCard').scrollTop=sc_}
function open(){pop.style.display='flex';render();uiT=1}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){close();return}const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,c=CL.find(x=>x.id===b.dataset.id);
 if(a==='plant'){close();plant();return}if(!c)return;
 if(a==='g25'||a==='g100'){const n=a==='g25'?25:100;if(funds()<n)say('Not enough money in your wallet');else{addF(-n);c.treasury+=n;ae('stat','cp_give',n);save()}}
 else if(a==='app'&&c.vol){c.pastor=c.vol;c.vol=null;c.h=Math.min(100,c.h+5);ae('stat','cp_pastor',1);banner('PASTOR APPOINTED','Pastor '+c.pastor+' now leads '+c.name+' \u2014 offerings grow, but his stipend costs $55 a week',6000);c.log.unshift('Pastor '+c.pastor+' was appointed.');save()}
 else if(a==='auto'){c.auto=!c.auto;save()}
 else if(a==='visit'){close();teleport(c.lat,c.lon)}
 render()});
addEventListener('keydown',e=>{if(e.code==='Escape')close()});
const btn=document.createElement('button');btn.id='cpBtn';btn.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 110px);z-index:6;background:#7a5a1e;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(btn);
const hud=document.createElement('div');hud.style.cssText='font-size:12px;color:#ffe9b0;max-width:290px';$('top').appendChild(hud);
btn.onclick=()=>window.cpInteract();
window.cpInteract=()=>{if(paused||over||drv||isOpen())return false;if(insideC()){open();return true}const dc=nearDoor(3.6);if(dc&&dc.dl&&!dc.dOpen){openDoor(dc);return true}const h=nearHome(3.4);if(h&&CL.length){knock(h);return true}if(nearChurch(18)){open();return true}return false};
window.cpCount=()=>CL.length;window.cpPlant=plant;window.cpOpen=open;window.cpDirty=()=>{dirty=true;save()};
window.cpTick=dt=>{
 if(key()!==curKey){if(curKey)save();load()}
 const T=performance.now()/1000;
 schT-=dt;if(schT<=0){schT=.25;try{SCH=schedule()}catch(e){SCH=null}}
 for(const c of CL){place(c);if(c.lm!==c.members||c.ls!==c.self)label(c);if(!c.dl)mkDoor(c);if(c.dl&&c.g.visible){const q=doorPos(c),dd=Math.hypot(q[0]-P.position.x,q[1]-P.position.z),ins=inside(c,P.position.x,P.position.z);if(!c.dOpen&&ins)openDoor(c,true);else if(c.dOpen&&!ins&&dd>5&&c.dl.tgt===1)c.dl.close()}collide(c);
  if(SCH){const ak=SCH.act?SCH.key:'';if(c.sv&&c.sk!==ak)finishService(c);if(!c.sv&&ak&&c.ls!==ak)startService(c,SCH.act,ak)}
  if(c.sv&&c.g.visible&&inside(c,P.position.x,P.position.z))c.pa=(c.pa||0)+dt;figures(c,T)}
 for(let i=RES.length-1;i>=0;i--){RES[i].t-=dt;if(RES[i].t<=0){dropRes(RES[i]);RES.splice(i,1)}}
 saveT-=dt;if(saveT<=0){saveT=5;if(dirty)save()}
 uiT-=dt;if(uiT<=0){uiT=1;if(isOpen())render()}
 mkT-=dt;if(mkT<=0){mkT=.5;markers()}
 btnT-=dt;if(btnT<=0){btnT=.25;let t='';if(!drv&&!paused&&!isOpen()){const dc_=!insideC()&&CL.length?nearDoor(3.6):null;if(dc_&&dc_.dl&&!dc_.dOpen)t='\ud83d\udeaa OPEN CHURCH DOOR \u00b7 E';else if(!insideC()&&CL.length&&nearHome(3.4))t='\ud83d\udeaa KNOCK \u00b7 E'}btn.style.display=t?'block':'none';if(t)btn.textContent=t}
 hudT-=dt;if(hudT<=0){hudT=.5;let b=null,bd=1e12;for(const c of CL){const d=Math.hypot(c.x-P.position.x,c.z-P.position.z);if(d<bd){bd=d;b=c}}
  hud.textContent=b?'\u26ea '+b.name+' \u00b7 '+b.members+' members \u00b7 $'+b.treasury+' \u00b7 '+(b.sv?'SERVICE NOW':(SCH&&SCH.next?SCH.next.day+' in '+fmtIn(SCH.mins):''))+(b.vol&&!b.pastor?' \u00b7 pastor ready!':''):''}};
addEventListener('pagehide',()=>{if(CL.length)save()});
})();
;

// #### 20-small-extras.js
// ================= SMALL EXTRAS: low-graphics toggle, photo mode, share links + saved spots =================
(()=>{
const gE=id=>document.getElementById(id),cvs=gE('g');
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function actBtn(k,txt){const b=document.querySelector('#menuPop [data-a="'+k+'"]');if(b)b.textContent=txt}
// ---- low graphics (phones) ----
let low=false;try{low=localStorage.getItem('gc_low')==='1'}catch(e){}
function applyLow(){R.setPixelRatio(low?.7:Math.min(devicePixelRatio,2));size();actBtn('low',low?'🪶 Low graphics: ON':'🪶 Low graphics: OFF')}
window.gcLow=()=>{low=!low;try{localStorage.setItem('gc_low',low?'1':'0')}catch(e){}applyLow();if(low)try{achEvent('stat','lowg',1)}catch(e){}say(low?'Low graphics ON — smoother on phones':'Low graphics OFF')};
applyLow();
// ---- photo mode ----
let photo=false;const hidden=[];
const ui=document.createElement('div');ui.id='photoUI';ui.style.cssText='display:none;position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);transform:translateX(-50%);z-index:40;gap:10px';
ui.innerHTML='<button type="button" id="phSnap" style="background:#fff;color:#111;border:0;border-radius:30px;padding:14px 22px;font-weight:900;font-size:15px">📸 TAKE PHOTO</button><button type="button" id="phExit" style="background:#222c;color:#fff;border:2px solid #fff;border-radius:30px;padding:14px 18px;font-weight:800">✕ EXIT</button>';document.body.appendChild(ui);
const keep=el=>el===cvs||el.contains(cvs)||el===ui||el.tagName==='SCRIPT'||el.tagName==='STYLE';
function setPhoto(on){photo=on;if(on){for(const el of document.body.children){if(keep(el)||el.style.visibility==='hidden')continue;hidden.push(el);el.style.visibility='hidden'}ui.style.display='flex';say('Photo mode — move around, then tap TAKE PHOTO')}else{hidden.forEach(el=>el.style.visibility='');hidden.length=0;ui.style.display='none'}}
window.gcPhoto=()=>setPhoto(!photo);
gE('phExit').onclick=()=>setPhoto(false);
gE('phSnap').onclick=()=>{try{R.render(sc,cam);cvs.toBlob(b=>{if(!b)return;try{achEvent('stat','photos',1)}catch(e){}try{window.gcPhotoTag&&gcPhotoTag()}catch(e){}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='great-commission-'+Date.now()+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)},'image/png')}catch(e){console.warn('photo failed',e)}};
addEventListener('keydown',e=>{if(e.code==='Escape'&&photo)setPhoto(false)});
// ---- share links + saved spots ----
const here=()=>{const c=toLL(P.position.x,P.position.z);return[+c[0].toFixed(5),+c[1].toFixed(5)]};
const link=(la,lo)=>location.origin+location.pathname+'?lat='+la+'&lon='+lo;
const copy=t=>{try{navigator.clipboard.writeText(t).then(()=>say('Link copied — send it to a friend'),()=>say(t))}catch(e){say(t)}};
window.gcShare=()=>{const c=here();copy(link(c[0],c[1]));try{achEvent('stat','shares',1)}catch(e){}};
let spots=[],spKey='';const skey=()=>'gc_spots_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const syncSpots=()=>{const k=skey();if(k===spKey)return;spKey=k;let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){}if(!v&&k==='gc_spots_guest'){try{v=JSON.parse(localStorage.getItem('gc_spots'))}catch(e){}}spots=Array.isArray(v)?v.filter(s=>s&&isFinite(+s.la)&&isFinite(+s.lo)).slice(0,20):[]};
const saveSpots=()=>{try{localStorage.setItem(spKey||skey(),JSON.stringify(spots))}catch(e){}};syncSpots();
window.gcSave=()=>{syncSpots();if(spots.length>=20){say('Saved spots are full (20) — delete one first');return}const c=here(),nm=(typeof placeName==='string'&&placeName&&placeName!=='...'?placeName:'Spot '+(spots.length+1)).slice(0,40);spots.push({n:nm,la:c[0],lo:c[1]});saveSpots();try{achEvent('stat','spots',1)}catch(e){}say('Saved: '+nm)};
const pop=document.createElement('div');pop.className='pop';pop.id='spotPop';pop.innerHTML='<div class="popCard"><h2>📌 Saved Spots <button class="x" data-x>Close</button></h2><div id="spotBody"></div></div>';document.body.appendChild(pop);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function renderSpots(){syncSpots();gE('spotBody').innerHTML=spots.length?spots.map((s,i)=>'<div style="display:flex;gap:6px;align-items:center;margin:6px 0;font-size:13px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(s.n)+'</span><button class="x" data-go="'+i+'">Go</button><button class="x" data-cp="'+i+'">Link</button><button class="x" data-del="'+i+'">✕</button></div>').join(''):'<p style="font-size:13px;opacity:.85">No saved spots yet. Use "Save this spot" in the Actions menu.</p>'}
window.gcSpots=()=>{renderSpots();pop.style.display='flex'};
pop.addEventListener('click',e=>{const t=e.target;if(t===pop||t.hasAttribute('data-x')){pop.style.display='none';return}
 const g=t.dataset.go,c=t.dataset.cp,d=t.dataset.del;
 if(g!==undefined&&spots[g]){pop.style.display='none';teleport(spots[g].la,spots[g].lo)}
 else if(c!==undefined&&spots[c])copy(link(spots[c].la,spots[c].lo));
 else if(d!==undefined){spots.splice(+d,1);saveSpots();renderSpots()}});
// shared link on the start screen
try{const q=new URLSearchParams(location.search),la=parseFloat(q.get('lat')),lo=parseFloat(q.get('lon'));
 if(isFinite(la)&&isFinite(lo)&&Math.abs(la)<=84&&Math.abs(lo)<=180){const a=gE('startActions');if(a){const b=document.createElement('button');b.type='button';b.textContent='GO TO SHARED LOCATION';b.style.cssText='background:#2f6fb5;color:#fff;font-weight:900';b.onclick=()=>startAt(la,lo);a.insertBefore(b,a.firstChild)}}}catch(e){}
})();
// ================= MORE SMALL EXTRAS: wonder compass + labels, local greetings, emotes =================
(()=>{
const gE=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s);
// ---- compass to the nearest wonder + floating labels ----
const WON=window.SEVEN_WONDERS||[];
const hud=document.createElement('div');hud.style.cssText='display:none;font-size:12px;color:#bfe3ff;max-width:290px';$('top').appendChild(hud);
const ARW=['\u2191','\u2197','\u2192','\u2198','\u2193','\u2199','\u2190','\u2196'],RAD_=Math.PI/180;
function hav(a,b,c,d){const p=(c-a)*RAD_,q=(d-b)*RAD_,x=Math.sin(p/2)**2+Math.cos(a*RAD_)*Math.cos(c*RAD_)*Math.sin(q/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(x)))}
function bear(a,b,c,d){const y=Math.sin((d-b)*RAD_)*Math.cos(c*RAD_),x=Math.cos(a*RAD_)*Math.sin(c*RAD_)-Math.sin(a*RAD_)*Math.cos(c*RAD_)*Math.cos((d-b)*RAD_);return Math.atan2(y,x)}
const labs=[];
function lab(i){if(labs[i])return labs[i];const cv=document.createElement('canvas');cv.width=512;cv.height=96;const x=cv.getContext('2d');x.fillStyle='rgba(10,20,40,.8)';x.fillRect(2,2,508,92);x.strokeStyle='#ffd447';x.lineWidth=5;x.strokeRect(2,2,508,92);x.fillStyle='#fff';x.font='bold 40px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('\u2605 '+WON[i][0],256,50,490);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(120,22.5,1);s.visible=false;sc.add(s);return labs[i]=s}
function wonderTick(){if(!WON.length)return;const ll=toLL(P.position.x,P.position.z);let bi=0,bd=1e9;
 WON.forEach((w,i)=>{const d=hav(ll[0],ll[1],w[1],w[2]);if(d<bd){bd=d;bi=i}
  const x=lx(w[2]),z=lz(w[1]),m=Math.hypot(x-P.position.x,z-P.position.z);if(m<4000){const s=lab(i);s.position.set(x,Math.max(90,m*.04+50)+gH(x,z),z);s.visible=true}else if(labs[i])labs[i].visible=false});
 const w=WON[bi];
 if(bd<.35){hud.textContent='\ud83e\udded You are at '+w[0]+'!';return}
 const cam=Math.atan2(Math.sin(yaw),-Math.cos(yaw)),rel=bear(ll[0],ll[1],w[1],w[2])-cam,k=((Math.round(rel/(Math.PI/4))%8)+8)%8;
 hud.textContent='\ud83e\udded Nearest wonder: '+w[0]+' \u00b7 '+gcFar(bd)+' '+ARW[k]}
setInterval(()=>{try{wonderTick()}catch(e){}},500);
// ---- local greetings ----
const ES=['Spanish','\u00a1Hola!'],AR=['Arabic','\u0645\u0631\u062d\u0628\u0627\u064b!'],EN=['English','Hello!'];
const GR={us:EN,gb:EN,au:EN,ca:EN,nz:EN,ie:EN,ng:EN,gh:EN,
 mx:ES,es:ES,ar:ES,co:ES,cl:ES,pe:ES,ve:ES,ec:ES,bo:ES,py:ES,uy:ES,cr:ES,pa:ES,gt:ES,hn:ES,sv:ES,ni:ES,do:ES,cu:ES,
 fr:['French','Bonjour !'],be:['French','Bonjour !'],de:['German','Guten Tag!'],at:['German','Guten Tag!'],ch:['German','Gr\u00fcezi!'],it:['Italian','Buongiorno!'],
 pt:['Portuguese','Ol\u00e1!'],br:['Portuguese','Ol\u00e1!'],ao:['Portuguese','Ol\u00e1!'],mz:['Portuguese','Ol\u00e1!'],nl:['Dutch','Hallo!'],
 ru:['Russian','\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435!'],ua:['Ukrainian','\u0414\u043e\u0431\u0440\u0438\u0439 \u0434\u0435\u043d\u044c!'],pl:['Polish','Dzie\u0144 dobry!'],cz:['Czech','Dobr\u00fd den!'],gr:['Greek','\u0393\u03b5\u03b9\u03b1 \u03c3\u03b1\u03c2!'],tr:['Turkish','Merhaba!'],
 cn:['Chinese','\u4f60\u597d\uff01'],tw:['Chinese','\u4f60\u597d\uff01'],jp:['Japanese','\u3053\u3093\u306b\u3061\u306f\uff01'],kr:['Korean','\uc548\ub155\ud558\uc138\uc694!'],
 in:['Hindi','\u0928\u092e\u0938\u094d\u0924\u0947!'],np:['Nepali','\u0928\u092e\u0938\u094d\u0924\u0947!'],pk:['Urdu','\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u06cc\u06a9\u0645!'],bd:['Bengali','\u09a8\u09ae\u09b8\u09cd\u0995\u09be\u09b0!'],
 th:['Thai','\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35!'],vn:['Vietnamese','Xin ch\u00e0o!'],id:['Indonesian','Halo!'],ph:['Filipino','Kumusta!'],my:['Malay','Selamat pagi!'],
 sa:AR,ae:AR,eg:AR,jo:AR,iq:AR,ma:AR,dz:AR,tn:AR,lb:AR,sy:AR,ye:AR,ly:AR,sd:AR,qa:AR,kw:AR,ir:['Persian','\u0633\u0644\u0627\u0645!'],il:['Hebrew','\u05e9\u05dc\u05d5\u05dd!'],
 ke:['Swahili','Jambo!'],tz:['Swahili','Jambo!'],ug:['Swahili','Jambo!'],et:['Amharic','\u1230\u120b\u121d!'],za:['Zulu','Sawubona!'],
 se:['Swedish','Hej!'],no:['Norwegian','Hei!'],dk:['Danish','Hej!'],fi:['Finnish','Hei!'],is:['Icelandic','Hall\u00f3!'],hu:['Hungarian','J\u00f3 napot!'],ro:['Romanian','Bun\u0103 ziua!'],bg:['Bulgarian','\u0417\u0434\u0440\u0430\u0432\u0435\u0439\u0442\u0435!'],hr:['Croatian','Dobar dan!'],ht:['Haitian Creole','Bonjou!']};
const cc=()=>(typeof placeCC==='string'?placeCC:'');
window.gcGreeting=(register)=>{const g=GR[cc()]||EN;if(register&&cc())ae('lang',cc());return g[1]};
window.gcGreet=()=>{const g=GR[cc()]||EN;if(cc())ae('lang',cc());say('\ud83d\udc4b '+g[1]+'  \u2014 '+g[0]+(GR[cc()]?'':' (no local greeting known here yet)'))};
// ---- emotes (shown to you and to other players) ----
const EMO=['\ud83d\udc4b','\ud83d\ude4f','\u2764\ufe0f','\ud83d\ude00','\ud83d\udc4d','\ud83c\udf89','\ud83d\ude02','\u26ea','\u271d\ufe0f','\ud83d\udd4a\ufe0f','\ud83d\udd25','\ud83d\ude2e'];
const css=document.createElement('style');css.textContent='@keyframes gcEmo{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}15%{opacity:1;transform:translate(-50%,0) scale(1.1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-40px) scale(1)}}.gcEmo{position:fixed;left:50%;top:32%;font-size:64px;z-index:30;pointer-events:none;animation:gcEmo 2.4s forwards}';document.head.appendChild(css);
const pop=document.createElement('div');pop.className='pop';pop.id='emoPop';pop.innerHTML='<div class="popCard"><h2>\ud83d\ude00 Emotes <button class="x" data-x>Close</button></h2><div class="pg">'+EMO.map(e=>'<button data-e="'+e+'" style="font-size:26px">'+e+'</button>').join('')+'</div><p style="font-size:11px;opacity:.75;margin:10px 0 0">Other players see your emote above your head when multiplayer is connected.</p></div>';document.body.appendChild(pop);
let lastE=0;
function showOwn(e){const d=document.createElement('div');d.className='gcEmo';d.textContent=e;document.body.appendChild(d);setTimeout(()=>d.remove(),2500)}
function sendEmote(e){const n=Date.now();if(n-lastE<1200){say('Slow down a little');return}lastE=n;showOwn(e);ae('stat','emotes',1);
 try{if(mpConnected&&mpChannel)mpChannel.send({type:'broadcast',event:'emote',payload:{id:MP_ID,e}}).catch(()=>{})}catch(x){}}
pop.addEventListener('click',ev=>{const t=ev.target;if(t===pop||t.hasAttribute('data-x')){pop.style.display='none';return}const b=t.closest('[data-e]');if(b){pop.style.display='none';sendEmote(b.dataset.e)}});
window.gcEmote=()=>{pop.style.display='flex'};
window.gcRemoteEmote=p=>{if(!p||p.id===MP_ID||!EMO.includes(p.e))return;const r=remotePlayers.get(p.id);if(!r||!r.g)return;
 const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.font='96px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(p.e,64,70);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(2.4,2.4,1);s.position.y=5.2;r.g.add(s);
 setTimeout(()=>{if(s.parent)s.parent.remove(s);s.material.map.dispose();s.material.dispose()},3500)};
})();
;
