// ---------- TELEPORT UI: search, quick places, map picker ----------
const CITIES=[['Chicago Loop',41.8827,-87.6233],['New York - Times Square',40.758,-73.9855],['Los Angeles - Downtown',34.0522,-118.2437],['London - Big Ben',51.5007,-.1246],['Paris - Eiffel Tower',48.8584,2.2945],['Tokyo - Shibuya',35.6595,139.7005],['Sydney Opera House',-33.8568,151.2153],['Rome - Colosseum',41.8902,12.4922],['Jerusalem - Old City',31.7781,35.2354],['Nairobi - City Centre',-1.2864,36.8172],['Rio - Copacabana',-22.9711,-43.1822],['Grand Canyon',36.0544,-112.1401],['Dubai - Burj Khalifa',25.1972,55.2744],['Giza Pyramids',29.9792,31.1342],['Golden Gate Bridge',37.8199,-122.4783],['Singapore - Marina Bay',1.2834,103.8607],['Cape Town',-33.9628,18.4098],['Mount Rushmore',43.8791,-103.4591],['Wonder - Great Wall (Badaling)',40.3547,116.0170],['Wonder - Petra Treasury',30.3216,35.4513],['Wonder - Christ the Redeemer',-22.9519,-43.2105],['Wonder - Machu Picchu',-13.1631,-72.5450],['Wonder - Chichen Itza',20.6843,-88.5678],['Wonder - Colosseum',41.8902,12.4922],['Wonder - Taj Mahal',27.1751,78.0421]];
// Startup menu and teleport quick places share the same verified world-location list.
const startChoices=$('startChoices');CITIES.slice(0,10).forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=c[0]+'<small>Start exploring here</small>';b.onclick=()=>startAt(c[1],c[2]);startChoices.appendChild(b)});
function startAt(lat,lon){$('startMenu').style.display='none';teleport(lat,lon);connectMultiplayer();$('msg').textContent='Welcome! Your world is loading.';setTimeout(()=>$('msg').textContent='',2600)}
$('startMyLocation').onclick=()=>{if(!navigator.geolocation){$('startError').textContent='Location services are not available in this browser.';return}$('startError').textContent='Finding your location...';navigator.geolocation.getCurrentPosition(p=>startAt(p.coords.latitude,p.coords.longitude),()=>{$('startError').textContent='Could not get your location. Choose a listed location instead.'},{enableHighAccuracy:false,timeout:10000})};
$('startRandom').onclick=()=>{const c=CITIES[Math.floor(Math.random()*CITIES.length)];startAt(c[1],c[2])};
// v144: TELEPORT HOME on the start screen: your Home point (MENU > Set home here) if you set one, otherwise the house you bought most recently
const startHome=$('startHome');
function homeSpot(){const id=(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
 try{const v=JSON.parse(localStorage.getItem('gc_home_'+id));if(Array.isArray(v)&&isFinite(+v[0])&&isFinite(+v[1])&&(+v[0]||+v[1]))return{lat:+v[0],lon:+v[1],what:'Your Home point'}}catch(e){}
 try{const o=JSON.parse(localStorage.getItem('gc_houses_'+id)||'{}')||{};let b=null;for(const k in o){const q=k.split(',').map(Number);if(q.length!==2||!isFinite(q[0])||!isFinite(q[1]))continue;const t=(o[k]&&o[k].t)||0;if(!b||t>=b.t)b={t,lat:q[0]/20000,lon:q[1]/20000}}if(b)return{lat:b.lat,lon:b.lon,what:'Your house'}}catch(e){}
 return null}
function homeRefresh(){const h=homeSpot();startHome.disabled=!h;startHome.style.opacity=h?'1':'.5';startHome.innerHTML='🏠 TELEPORT HOME<small style="display:block;color:#c5d9ce;font-weight:500;margin-top:3px;font-size:11px">'+(h?h.what+' is waiting':'Buy a house or set a home point first')+'</small>'}
startHome.onclick=()=>{const h=homeSpot();if(!h){$('startError').textContent='No home yet. Buy a house or use MENU > Set home here, then it will show up here.';return}try{achEvent('stat','home_starts',1)}catch(e){}startAt(h.lat,h.lon)};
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
$('tp').onclick=openTp;$('qx').onclick=hideTp;$('zi').onclick=()=>pzoom(1);$('zo').onclick=()=>pzoom(-1);$('pg').onclick=()=>teleport(pv.lat,pv.lon);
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
const mx=fx*f+rx*r,mz=fz*f+rz*r,ml=Math.hypot(mx,mz),run=(K.ShiftLeft||sprint||runLock||(wRun&&K.KeyW))?1:0,spd=(run?8.6:3.8)*(ml>.05?slopeMul(mx/ml,mz/ml):1)*(inWater(P.position.x,P.position.z)?.5:1)*disSlow*(window.gcNeedMul||1)*(window.gcHealthMul||1);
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
if(drv)chaseCam(dt);else if(pax&&paxView())chaseCam(dt,paxView());else if(thirdPerson){const back=4.6,camX=P.position.x-Math.sin(yaw)*back,camZ=P.position.z-Math.cos(yaw)*back;cam.position.set(camX,P.position.y+2.4+Math.sin(pitch)*2.4,camZ);if(window.HIN)window.HIN.cam();cam.lookAt(P.position.x,P.position.y+1.0+Math.sin(pitch)*1.6,P.position.z)}else cam.position.set(P.position.x,P.position.y+1.5,P.position.z);
cam.rotation.order='YXZ';
const lookX=P.position.x+Math.sin(yaw)*Math.cos(pitch),lookY=P.position.y+1.5+Math.sin(pitch),lookZ=P.position.z+Math.cos(yaw)*Math.cos(pitch);
if(!drv&&!thirdPerson)cam.lookAt(lookX,lookY,lookZ);
if(!window.HIN&&ELEV0!==null){const cg=gH(cam.position.x,cam.position.z)+.6;if(cam.position.y<cg){cam.position.y=cg;if(drv||thirdPerson)cam.lookAt(P.position.x,P.position.y+1.2,P.position.z)}}
if(shake>0){shake=Math.max(0,shake-dt*1.2);if(!window.gcNoShake){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake}}
{const tf=Math.max(5,((isRun&&!drv)?80:65)/(window.gcZ||1));if(Math.abs(cam.fov-tf)>.1){cam.fov+=(tf-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix()}}


R.render(sc,cam);
vehHud(dt);
$('hudSpeed').textContent='Speed: '+(drv?Math.round(Math.abs(drv.v)*3.6):0)+' km/h';$('hudAltitude').textContent='Altitude: '+Math.round(P.position.y+(window.HIN?0:(ELEV0||0)))+' m';$('hudObjective').textContent='Objective: '+(mission?stepText():'Explore the world');
// hud

zn-=dt;if(zn<=0){zn=.5;if(!window.HIN&&ELEV0!==null&&!drv)try{achEvent('max','peak_elev',Math.max(0,Math.round(P.position.y+ELEV0)))}catch(e){}if(!window.HIN&&performance.now()-lastNameT>8000&&Math.hypot(P.position.x-nlx,P.position.z-nlz)>400)lookupName();const ll=toLL(P.position.x,P.position.z);let nr='',nd_=45;chunks.forEach(c=>(c.pois||[]).forEach(p=>{const d=Math.hypot(p[0]-P.position.x,p[1]-P.position.z);if(d<nd_){nd_=d;nr=p[3]?p[3]+' ('+p[2]+')':p[2]}}));$('zone').textContent=placeName+(inWater(P.position.x,P.position.z)?' - wading':'')+(nr?' | '+nr:'');$('pos').textContent=ll[0].toFixed(5)+', '+ll[1].toFixed(5);let dn=0,nb=0,nw=0,nt=0;chunks.forEach(c=>{if(c.done){dn++;nb+=c.polys.length;nw+=(c.wpolys||[]).length;nt+=c.trees||0}});$('bs').textContent='Structures: '+nb+' | Water: '+nw+' | Trees: '+nt+' ('+dn+'/9 areas'+(qBusy?', loading '+qBusy:'')+')'+(bErr&&dn<9?' | '+bErr.slice(0,160)+(bNet.until>performance.now()?' - retry in '+Math.ceil((bNet.until-performance.now())/1000)+'s':''):'')}
drawMini();
}
