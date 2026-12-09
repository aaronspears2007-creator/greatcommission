// ---------- WORLD: recenter + teleport ----------
let placeCC='',placeName='...',lastNameT=0,nlx=1e9,nlz=1e9,paused=true,nameSeq=0;
function bClear(){insideChurch=null;bEpoch++;for(const ac of bControllers)ac.abort();bControllers.clear();inflight.clear();qBusy=0;for(const ch of chunks.values())freeVis(ch);chunks.clear();failT.clear();failC.clear();grid.clear();wgrid.clear();bErr='';bNet.fails=0;bNet.until=0}
function recenter(la,lo,keep){const pll=toLL(P.position.x,P.position.z),zl=zs.map(z=>toLL(z.position.x,z.position.z)),vl=vs.map(v=>toLL(v.g.position.x,v.g.position.z)),rl=vs.map(v=>v.runway?toLL(v.runway.position.x,v.runway.position.z):null);
snap(la,lo);if(!keep)ELEV0=null;base.clear();detail.clear();bClear();
if(keep){const f=ll=>[lx(ll[1]),lz(ll[0])];let q=f(pll);P.position.x=q[0];P.position.z=q[1];zs.forEach((z,i)=>{q=f(zl[i]);z.position.x=q[0];z.position.z=q[1]});vs.forEach((v,i)=>{q=f(vl[i]);v.g.position.x=q[0];v.g.position.z=q[1];if(v.runway&&rl[i]){q=f(rl[i]);v.runway.position.x=q[0];v.runway.position.z=q[1]}})}
else{clearVehs();zs.forEach(killMan);zs=[];P.position.x=HX;P.position.z=HZ}
base.update(P.position.x,P.position.z);detail.update(P.position.x,P.position.z);bUpdate(P.position.x,P.position.z)}
function gcJailed(){return !!(window.HIN&&window.HIN.jail)}
function teleport(la,lo){if(gcJailed()){say('⛓️ You can\'t teleport while you\'re in jail.');return}achEvent('tp');if(mission)mAbort('Mission cancelled — you teleported away');if(!isFinite(la)||!isFinite(lo)){$('pc').textContent='Invalid coordinates';return}la=Math.max(-84,Math.min(84,la));lo=wrapLon(lo);recenter(la,lo,false);placeName='...';lastNameT=0;nlx=1e9;nameSeq++;hideTp()}
function lookupName(){const my=++nameSeq,ep=bEpoch;lastNameT=performance.now();nlx=P.position.x;nlz=P.position.z;const ll=toLL(nlx,nlz);
fetch('https://nominatim.openstreetmap.org/reverse?format=json&zoom=14&accept-language=en&lat='+ll[0]+'&lon='+ll[1]).then(r=>r.json()).then(d=>{if(my!==nameSeq||ep!==bEpoch)return;const a=d.address||{};
const parts=[a.neighbourhood||a.suburb||a.hamlet||a.village||a.town||a.city||a.county,a.state||a.country].filter((v,i,arr)=>v&&arr.indexOf(v)===i);
placeName=parts.join(', ')||(d.display_name||'').split(',').slice(0,2).join(',')||'Unknown';placeCC=(a.country_code||'').toLowerCase()}).catch(()=>{})}
const mini=document.getElementById('mini'),mc=mini.getContext('2d'),WIN=1200;
function man(color){const g=new THREE.Group();
const shirt=new THREE.MeshLambertMaterial({color:color??0x4aa3ff}),skin=new THREE.MeshLambertMaterial({color:0xd6a27c}),pants=new THREE.MeshLambertMaterial({color:0x26364f}),hair=new THREE.MeshLambertMaterial({color:0x34251d});
const b=new THREE.Mesh(new THREE.CylinderGeometry(.32,.29,1,10),shirt);b.position.y=1.3;g.add(b);
const h=new THREE.Mesh(new THREE.SphereGeometry(.3,12,10),skin);h.position.y=2.05;g.add(h);
const cap=new THREE.Mesh(new THREE.SphereGeometry(.305,12,8,0,Math.PI*2,0,Math.PI*.48),hair);cap.position.y=2.12;g.add(cap);
const limb=(x,y,l,mat,r=.1)=>{const p=new THREE.Group();p.position.set(x,y,0);const e=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,7),mat);e.position.y=-l/2;p.add(e);g.add(p);return p};
g.aL=limb(-.38,1.75,.9,shirt);g.aR=limb(.38,1.75,.9,shirt);g.lL=limb(-.15,.8,.8,pants,.13);g.lR=limb(.15,.8,.8,pants,.13);
const shoeM=new THREE.MeshLambertMaterial({color:0x1b1b1f}),eyeM=new THREE.MeshBasicMaterial({color:0x151515});
[g.aL,g.aR].forEach(a=>{const hd=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),skin);hd.position.y=-.92;a.add(hd)});
[g.lL,g.lR].forEach(l=>{const sh=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.4),shoeM);sh.position.set(0,-.78,.07);l.add(sh)});
[-.1,.1].forEach(ex=>{const e=new THREE.Mesh(new THREE.BoxGeometry(.06,.07,.03),eyeM);e.position.set(ex,2.08,.29);g.add(e)});
const belt=new THREE.Mesh(new THREE.CylinderGeometry(.325,.325,.08,10),new THREE.MeshLambertMaterial({color:0x2a1d12}));belt.position.y=.86;g.add(belt);
g.mat=shirt;g.skinMat=skin;g.pantsMat=pants;g.hairMat=hair;g.userData.parts={shirt:b,head:h,hair:cap};return g}
function killMan(g){sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});if(g.mat)g.mat.dispose()}
function walk(g,t,a){const s=Math.sin(t)*a;g.lL.rotation.x=s;g.lR.rotation.x=-s;if(!g.zom){g.aL.rotation.x=-s;g.aR.rotation.x=s}}
const $=id=>document.getElementById(id);
const P=man(0x4aa3ff);const CS=.72;P.scale.setScalar(CS);P.visible=false;sc.add(P);
let thirdPerson=false;
function setAvatarColor(kind,value){const mat={skin:P.skinMat,shirt:P.mat,pants:P.pantsMat,hair:P.hairMat}[kind];if(mat)mat.color.set(value)}
function setViewMode(third){third=false;thirdPerson=false;P.visible=thirdPerson;$('reticle').style.display=thirdPerson?'none':'block';$('viewBtn').textContent=thirdPerson?'FIRST PERSON · V':'THIRD PERSON · V';$('hudView').textContent='View: '+(thirdPerson?'THIRD PERSON':'FIRST PERSON')}
function openCustomization(){if(drv){say('Exit your vehicle before customizing');return}$('customPanel').style.display='flex'}
$('viewBtn').onclick=()=>{if(drv){say('Exit your vehicle to change camera view');return}setViewMode(!thirdPerson)};$('customBtn').onclick=openCustomization;$('closeCustom').onclick=()=>$('customPanel').style.display='none';
['skin','shirt','pants','hair'].forEach(k=>{$(k+'Color').addEventListener('input',e=>setAvatarColor(k,e.target.value))});
$('randomLook').onclick=()=>{const pick=a=>a[Math.floor(Math.random()*a.length)];const vals={skin:pick(['#d6a27c','#8d5524','#f1c27d','#6b3f2a']),shirt:pick(['#4aa3ff','#2e8b57','#b94a48','#e0a52b','#eeeeee','#594b8d']),pants:pick(['#26364f','#343434','#596b45','#8b6848']),hair:pick(['#34251d','#171717','#8a603b','#b9a27a'])};Object.entries(vals).forEach(([k,v])=>{$(k+'Color').value=v;setAvatarColor(k,v)})};
setViewMode(false);
