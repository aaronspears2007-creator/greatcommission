// ================= NPCs: pedestrians + traffic (lightweight: 1 mesh each, shared geometry, hard caps, distance despawn) =================
(()=>{let on=true,low=0;const peds=[],cars=[],RC=16;let MAXP=12,MAXC=9,densT=0;
 // v106: how many people and cars appear depends on how built-up the loaded map is (buildings per 400 m area): empty countryside ~2 cars/4 people, a dense downtown ~24 cars/40 people
 const popTick=()=>{let nb=0,nd=0;chunks.forEach(c=>{if(c.done){nd++;nb+=c.polys.length}});if(!nd)return;const f=Math.max(0,Math.min(1,(nb/nd-8)/420));MAXP=Math.round(3+37*f);MAXC=Math.round(2+22*f)};
 const hv=()=>{try{const I=gcDateInfo();return I&&I.hols&&I.hols.length?1.5:1}catch(e){return 1}};
const mat=new THREE.MeshLambertMaterial({vertexColors:true});const MKG=new THREE.OctahedronGeometry(.2),MKF=gcCBreg(new THREE.MeshBasicMaterial({color:0xffa31a}),0xffa31a,0xe69f00),MKW=gcCBreg(new THREE.MeshBasicMaterial({color:0x39a0ff}),0x39a0ff,0x56b4e9);
function mk(parts){const pos=[],col=[];for(const [x,y,z,sx,sy,sz,c] of parts){const x0=x-sx/2,x1=x+sx/2,y0=y,y1=y+sy,z0=z-sz/2,z1=z+sz/2,V=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
 for(const f of[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]]){for(const k of[0,1,2,0,2,3]){const v=V[f[k]];pos.push(v[0],v[1],v[2]);col.push(c[0],c[1],c[2])}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));g.computeVertexNormals();return g}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SK=[[.84,.64,.49],[.55,.35,.22],[.95,.78,.6],[.42,.26,.17]],SH=[[.8,.2,.2],[.2,.45,.8],[.2,.6,.35],[.9,.75,.2],[.9,.9,.9],[.5,.3,.6],[.15,.15,.18]],PA=[[.15,.2,.35],[.2,.2,.22],[.35,.3,.2],[.4,.45,.55]],HR=[[.15,.1,.07],[.08,.08,.08],[.55,.4,.2],[.7,.65,.5]];
const pg=[];for(let i=0;i<10;i++){const sk=pick(SK),sh=pick(SH),pa=pick(PA),hr=pick(HR);pg.push(mk([[-.12,0,0,.2,.82,.22,pa],[.12,0,0,.2,.82,.22,pa],[0,.82,0,.52,.68,.3,sh],[-.34,.86,0,.14,.58,.2,sh],[.34,.86,0,.14,.58,.2,sh],[0,1.52,0,.3,.3,.3,sk],[0,1.74,0,.32,.1,.32,hr],[0,1.5,-.1,.34,.28,.16,hr],[-.12,-.0,.04,.22,.08,.32,[.1,.1,.12]],[.12,-.0,.04,.22,.08,.32,[.1,.1,.12]],[-.34,.84,0,.13,.13,.13,sk],[.34,.84,0,.13,.13,.13,sk],[-.08,1.6,.16,.06,.06,.03,[.1,.1,.1]],[.08,1.6,.16,.06,.06,.03,[.1,.1,.1]]]))}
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
function place(n,dt){const s=n.s,d=n.d,hw=s[4],x=s[0]+s[5]*n.t,z=s[1]+s[6]*n.t,rx=-s[6],rz=s[5],lat=n.car?hw*.5*d:n.side*(hw+1.5);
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
function step(n,arr,dt,now){const P_=P.position,m=n.m,dx=m.position.x-P_.x,dz=m.position.z-P_.z;if(dx*dx+dz*dz>160*160&&!n.chase&&!n.pull){kill(n,arr);return}
 if(n.downT>0){n.downT-=dt;if(n.downT<=0){m.rotation.x=0;m.position.y=gH(m.position.x,m.position.z)}return}
 if(n.hold>Date.now())return; /* v174: stopped to talk */
  if(n.cop&&(n.chase||n.pull)){chaseStep(n,dt);return}
 let tgt=n.top;
 if(n.car){const fx=Math.sin(n.h),fz=Math.cos(n.h);for(const o of[...cars,{m:{position:P_}}]){if(o===n)continue;const ex=o.m.position.x-m.position.x,ez=o.m.position.z-m.position.z,dd=Math.hypot(ex,ez);if(dd<11&&dd>.1&&(ex*fx+ez*fz)/dd>.8&&Math.abs(ex*fz-ez*fx)<2.4){tgt=0;break}}if(n.stun>0){n.stun-=dt;tgt=0}}
 else if(n.t>=0){const fx=Math.sin(n.h),fz=Math.cos(n.h),px=m.position.x+fx*.7,pz=m.position.z+fz*.7;if(blocked(px,pz,.3)||inWater(px,pz)){n.d=-n.d}}
 n.sp+=(tgt-n.sp)*Math.min(1,dt*(n.car?1.8:4));n.t+=n.d*n.sp*dt;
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
const SPEEDLIM={car:34,moto:40},FINES={hitped:250,hitcar:120,hitcop:250,speed:75};
const gid=id=>document.getElementById(id);
const polLab=()=>{const b=document.querySelector('[data-a=police]');if(b)b.textContent='🚓 Police: '+['OFF','LENIENT','ON'][POL.mode]};
window.gcPolice=()=>{POL.mode=(POL.mode+2)%3;try{localStorage.setItem('gc_police',String(POL.mode))}catch(e){}if(!POL.mode)clearWanted(false);polLab();try{achEvent('stat','police_set',1)}catch(e){}say('Police: '+['off','lenient (tickets only)','on'][POL.mode])};
polLab();
const ph=document.createElement('div');ph.id='polHud';ph.style.cssText='font-size:12px;font-weight:800;margin-top:2px;display:none';{const top=gid('top');if(top)top.appendChild(ph)}
function me(){if(pax||window.HIN||(typeof insideChurch!=='undefined'&&insideChurch))return null;if(drv){if(drv.t==='plane'||drv.t==='ski')return null;return{x:drv.g.position.x,z:drv.g.position.z,spd:Math.abs(drv.v),v:drv}}return{x:P.position.x,z:P.position.z,spd:0,v:null}}
function pay(a){a=Math.max(0,Math.min(Math.floor(missionReward),Math.round(a)));if(a>0){missionReward-=a;const f=gid('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&window.cpDirty()}catch(e){}try{gcSfx('cash')}catch(e){}achEvent('stat','fines_paid',a)}return a}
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
 let da=Math.atan2(dx,dz)-n.h;da=Math.atan2(Math.sin(da),Math.cos(da));n.h+=da*Math.min(1,dt*3.2);
 const rb=(!n.pull&&!n.srch&&dist>60)?1.25:1,mx=n.pull?22:(n.srch?17:(POL.wanted>=3?32:POL.wanted===2?29:25)*rb),tg=n.pull?(dist<12?0:Math.min(mx,pspd+7)):(dist<4.5?0:mx);
 n.sp+=(tg-n.sp)*Math.min(1,dt*(tg>n.sp?1.4:3));
 const nx=m.position.x+Math.sin(n.h)*n.sp*dt,nz=m.position.z+Math.cos(n.h)*n.sp*dt;
 if(!blocked(nx,nz,1.8)&&!inWater(nx,nz)){m.position.x=nx;m.position.z=nz}else{n.sp*=.6;n.h+=dt*2.2*(n.td||(n.td=Math.random()<.5?1:-1))}
 m.rotation.y=n.h}
function dispatch(){for(const n of cars)if(n.cop&&!n.chase&&!n.pull&&Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z)<400){n.chase=true;n.sp=Math.max(n.sp,8)}}
function crime(type,cop){if(!POL.mode)return;window.gcLastCrime=type;POL.cleanM=0;let lvl=1;
 if(type==='hitped'){POL.fine+=FINES.hitped;lvl=2}else if(type==='hitcar'){POL.fine+=cop?FINES.hitcop:FINES.hitcar;lvl=cop?3:1}
 if(POL.mode===1)lvl=1;const was=POL.wanted;if(type==='hitcar'&&!cop){if(!was){POL.hitOnly=1;POL.hitAt=Date.now()}}else POL.hitOnly=0;POL.wanted=Math.max(POL.wanted,lvl);POL.loseT=0;dispatch();
 if(!was)say(POL.mode===1?'Police are coming to write you a ticket.':'🚨 Police are after you! Get away or give up.')}
const witness=(d)=>cars.some(c=>c.cop&&Math.hypot(c.m.position.x-P.position.x,c.m.position.z-P.position.z)<d);
function hitPed(n,q){n.downT=5;if(q.v&&window.gcHurt)try{gcHurt(q.spd>12?2:1,'You were shaken up hitting someone')}catch(e){}n.sp=0;n.m.rotation.x=-1.4;n.m.position.y=gH(n.m.position.x,n.m.position.z)+.2;q.v.v*=.7;try{gcSfx('crash')}catch(e){}say('You knocked someone down! Slow down and watch for people.');if(q.spd>12||witness(80))crime('hitped')}
function hitCar(n,q){q.v.v*=-.25;n.sp=0;n.stun=2;try{gcSfx('crash')}catch(e){}if(!(n.hitCD>0)){n.hitCD=3;achEvent('stat','cars_hit',1);if(q.v&&q.spd>8&&window.gcHurt)try{gcHurt(q.spd>24?3:q.spd>14?2:1,'You crashed')}catch(e){}say(n.cop?'You hit a police car!':'You hit a car!');if(n.cop||q.spd>14||witness(80))crime('hitcar',n.cop)}}
function collide(dt){for(const n of cars)if(n.hitCD>0)n.hitCD-=dt;const q=me();if(!q||POL.hold)return;
 for(const n of peds){if(n.downT>0)continue;const dx=n.m.position.x-q.x,dz=n.m.position.z-q.z,d=Math.hypot(dx,dz),R=q.v?(q.v.t==='moto'?1.2:1.9):.75;
  if(d<R){if(q.v&&q.spd>3)hitPed(n,q);else if(!q.v){const k=(R-d)/(d||.01);P.position.x-=dx*k;P.position.z-=dz*k}}}
 for(const n of cars){const m=n.m.position,ex=q.x-m.x,ez=q.z-m.z;if(ex*ex+ez*ez>36)continue;const fx=Math.sin(n.h),fz=Math.cos(n.h),al=ex*fx+ez*fz,la=ex*fz-ez*fx,pr=q.v?(q.v.t==='moto'?.6:1.1):.4,hl=2.4+pr,hw=1.15+pr;
  if(Math.abs(al)<hl&&Math.abs(la)<hw){const pa=hl-Math.abs(al),pl=hw-Math.abs(la);let ox,oz;if(pa<pl){ox=fx*Math.sign(al||1)*(pa+.05);oz=fz*Math.sign(al||1)*(pa+.05)}else{ox=fz*Math.sign(la||1)*(pl+.05);oz=-fx*Math.sign(la||1)*(pl+.05)}
   if(q.v){q.v.g.position.x+=ox;q.v.g.position.z+=oz;P.position.x=q.v.g.position.x;P.position.z=q.v.g.position.z;if(q.spd>4)hitCar(n,q)}
   else{P.position.x+=ox;P.position.z+=oz;if(n.sp>3&&!(n.hitCD>0)){n.hitCD=2;n.sp=0;n.stun=1.5;say('A car bumped you! Stay out of the road.');if(window.gcHurt)try{gcHurt(1,'A car knocked you down')}catch(e){}}}}}}
function ticketNow(amt,why){const a=pay(amt);achEvent('stat','tickets',1);POL.cleanM=0;say('📝 Ticket: '+why+'. You paid $'+a+'.')}
function arrest(){const q=me(),lvl=POL.wanted;POL.hold=true;POL.catchT=0;
 if(POL.hitOnly&&Date.now()-(POL.hitAt||0)<45000&&window.gcTicketLater){const f=POL.fine||FINES.hitcar;POL.hold=false;clearWanted(false);gcTicketLater(f,'for hitting a vehicle');return}
 if(drv){const v=drv;exitVeh();try{killVeh(v);vs=vs.filter(x=>x!==v)}catch(e){}}
 const owed=POL.fine+100*lvl,paid=pay(owed);achEvent('stat','arrests',1);POL.cleanM=0;
 POL.prior=(POL.prior||0)+1;if((lvl>=2||POL.prior>=3)&&window.gcJailGo&&gcJailGo(lvl,paid,({hitped:'Hit and run',hitcar:'Reckless driving'})[window.gcLastCrime]||'Fleeing police')){for(const n of cars.slice())if(n.cop&&(n.chase||n.pull))toRoad(n);POL.wanted=0;POL.fine=0;POL.loseT=0;POL.speedT=0;POL.hideT=0;POL.hold=false;return}
 const was=paused;paused=true;let secs=Math.min(20,8+4*lvl);const ARRL=['Everyone gets a second chance. Use this one well, and treat people on the road like neighbors.','\u201cLove your neighbor as yourself\u201d applies on the highway too. Slow down and look out for people.','Mistakes happen. What matters is what you do next. Make it right.','Honesty and patience cost less than a chase. Take a breath and start fresh.'][Math.floor(Math.random()*4)];
 let pp=gid('polPop');if(!pp){pp=document.createElement('div');pp.id='polPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{if(e.target.id==='polOk'){pp.style.display='none';paused=false;POL.hold=false}})}
 const draw=()=>{pp.innerHTML='<div class="popCard"><h2>🚓 You were arrested</h2><p style="font-size:14px">The police stopped you. You paid <b>$'+paid+'</b> in fines'+(paid<owed?' (all you had)':'')+(q&&q.v?' and your vehicle was impounded (spawn a new one from the menu)':'')+'.</p><p style="font-size:13px;opacity:.9">'+ARRL+'</p>'+(secs>0?'<p style="font-size:15px;font-weight:800">Released in '+secs+'...</p>':'<button id="polOk">I will drive safely</button>')+'</div>'};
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
   if(minD<9&&(q.v?q.spd<6:minD<6.5)){POL.catchT+=dt*(q.v?1:2);if(POL.catchT>2.2){if(POL.mode===1){const f=POL.fine,lt=POL.hitOnly&&window.gcTicketLater;if(lt){clearWanted(false);gcTicketLater(f,'for hitting a vehicle')}else{ticketNow(f,'for the crash');clearWanted(false)}}else arrest();return}}else POL.catchT=Math.max(0,POL.catchT-dt);
   if(q.v&&q.spd>=4&&minD<5.5)q.v.v*=Math.exp(-1.5*dt);
   if(minD>130)POL.loseT+=dt;else POL.loseT=0;if(POL.loseT>18+4*POL.wanted)clearWanted(true)}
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
window.gcNPC={peds,cars,spawn,POL,dispatch,startSearch,pay,clearWanted}; // test hook (used by bug tests)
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

