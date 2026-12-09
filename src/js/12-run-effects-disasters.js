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
 if(!dis){if(disOn&&(disNext-=dt)<=0){if(window.gcEvents&&!gcEvents.can('disaster')){disNext=150+Math.random()*150;return}const cold=Math.abs(toLL(P.position.x,P.position.z)[0])>40;if(drv&&drv.t==='plane'&&agl(drv)>1.5){disNext=60;return}const bag=cold?['quake','blizzard','blizzard']:['quake','tornado','tornado','fire','fire'];if(disStart(bag[Math.floor(Math.random()*bag.length)])&&window.gcEvents)gcEvents.used('disaster')}return}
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

