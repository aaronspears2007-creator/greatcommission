// ===== bundle-01.js: 3 game files joined in load order (02-map-terrain-3d.js ... 04-roads-and-building-details.js). Each original file starts at its "#### file" line. =====

// #### 02-map-terrain-3d.js
// ---------- MAP: worldwide coordinates at true 1:1 scale (1 unit = 1 meter) ----------
// The starting menu selects the initial location. +x east, +z south. Works anywhere on Earth.
// Base layer is streamed satellite tiles: only the few tiles around the player are ever
// loaded (sharp near, coarse far), old ones are freed. No giant canvas, no big download.
let LAT0=41.8827,LON0=-87.6233;const CIR=40075016.686,RAD=Math.PI/180;
let M=CIR*Math.cos(LAT0*RAD);                       // real meters across the whole world in Web-Mercator units
const nx=lon=>(lon+180)/360, ny=lat=>(1-Math.asinh(Math.tan(lat*RAD))/Math.PI)/2;
let OX=0,OY=0,CH=400,HX=0,HZ=0,TS=16;
// World origin snaps to the global Web-Mercator tile grid so chunk (i,j) always maps to the same geographic tile (= same cache key) wherever you teleport from.
function snap(la,lo){LAT0=la;LON0=lo;M=CIR*Math.cos(la*RAD);const A=Math.abs(la);TS=A<62?16:A<78?15:14;const N=2**TS;OX=Math.floor(nx(lo)*N)/N;OY=Math.floor(ny(la)*N)/N;CH=M/N;HX=(nx(lo)-OX)*M;HZ=(ny(la)-OY)*M}
snap(LAT0,LON0);
const wrapLon=l=>((l+540)%360+360)%360-180;
const toLL=(x,z)=>[Math.atan(Math.sinh(Math.PI*(1-2*(OY+z/M))))/RAD,wrapLon((OX+x/M)*360-180)];
// lon/lat -> local metres; longitude takes the short way round the date line
const lx=lon=>{let d=nx(lon)-OX;if(d>.5)d-=1;else if(d<-.5)d+=1;return d*M};
const lz=lat=>(ny(lat)-OY)*M;
const tileURL=(z,x,y)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
// ---------- TERRAIN (v105): real elevation ----------
// Heights come from the free AWS "Terrarium" elevation tiles (same Web-Mercator tile grid as the map, ~14 m per pixel at z13).
// gH(x,z) = ground height in metres RELATIVE to where you teleported (so the world around you still starts at y=0).
// Real altitude above sea level = y + ELEV0 (shown in the HUD). Everything that stands on the ground asks gH(x,z).
// If the elevation servers can't be reached, gH() stays 0 and the world is flat exactly like before.
const DEMZ=13,DEMN=2**DEMZ,DEM=new Map(),DEMR=2500;let ELEV0=null,ELEVF=-1e9,demBad=0,demOff=0,demPref=0,dK=-1,dT=null;
const DEMSRC=(x,y)=>['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+DEMZ+'/'+x+'/'+y+'.png','/.netlify/functions/terrain?z='+DEMZ+'&x='+x+'&y='+y];
function demDecode(img){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,256,256);const d=x.getImageData(0,0,256,256).data,a=new Float32Array(65536);
 for(let i=0;i<65536;i++)a[i]=d[i*4]*256+d[i*4+1]+d[i*4+2]/256-32768;
 // one light 1-2-1 blur pass removes stair-steps and roof/tree noise without flattening real hills
 const b=new Float32Array(65536);for(let y=0;y<256;y++){const r=y*256,r0=(y?y-1:0)*256,r1=(y<255?y+1:255)*256;for(let q=0;q<256;q++){const l=q?q-1:0,e=q<255?q+1:255;b[r+q]=(a[r0+l]+2*a[r0+q]+a[r0+e]+2*a[r+l]+4*a[r+q]+2*a[r+e]+a[r1+l]+2*a[r1+q]+a[r1+e])/16}}return b}
function demTile(tx,ty){const k=ty*DEMN+tx;let t=DEM.get(k);if(t&&t.st===3&&performance.now()>t.retry){DEM.delete(k);t=null}if(t)return t;
 if(DEM.size>40)for(const[kk,v]of DEM){if(v.st===2){DEM.delete(kk);if(DEM.size<=30)break}}
 t={st:0,a:null,retry:0};DEM.set(k,t);
 (async()=>{const src=DEMSRC(tx,ty);for(let q=0;q<src.length;q++){const i=(q+demPref)%src.length;try{const r=await fetch(src[i]);if(!r.ok)continue;const bl=await r.blob(),url=URL.createObjectURL(bl),im=new Image();
  await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=url});t.a=demDecode(im);URL.revokeObjectURL(url);t.st=2;demBad=0;demPref=i;return}catch(e){}}
  t.st=3;t.retry=performance.now()+20000;if(++demBad>=6)demOff=performance.now()+60000})();return t}
function dpx(ix,iy){const ty=iy>>8;if(ty<0||ty>=DEMN)return NaN;const k=ty*DEMN+((((ix>>8)%DEMN)+DEMN)%DEMN);if(k!==dK||!dT){dK=k;dT=DEM.get(k)}return dT&&dT.a?dT.a[((iy&255)<<8)|(ix&255)]:NaN}
// raw elevation above sea level (metres), bilinear; NaN where no data is loaded
function gE(x,z){let u=OX+x/M;u-=Math.floor(u);const v=OY+z/M;if(v<0||v>=1)return NaN;const fx=u*DEMN*256-.5,fy=v*DEMN*256-.5,ix=Math.floor(fx),iy=Math.floor(fy),dx=fx-ix,dy=fy-iy;
 let a=dpx(ix,iy),b=dpx(ix+1,iy),c=dpx(ix,iy+1),d=dpx(ix+1,iy+1);
 if(a!==a||b!==b||c!==c||d!==d){const f=[a,b,c,d].find(q=>q===q);if(f===undefined)return NaN;if(a!==a)a=f;if(b!==b)b=f;if(c!==c)c=f;if(d!==d)d=f}
 return a+(b-a)*dx+(c-a)*dy+(a-b-c+d)*dx*dy}
function gH(x,z){if(ELEV0===null)return 0;const e=gE(x,z);if(e!==e)return 0;return(e<ELEVF?ELEVF:e)-ELEV0}
// steepness (rise over run) in the direction (dx,dz), measured over 3 m
const gSlope=(x,z,dx,dz)=>(gH(x+dx*1.5,z+dz*1.5)-gH(x-dx*1.5,z-dz*1.5))/3;
function demEnsure(px,pz,r){if(performance.now()<demOff)return true;const u0=OX+(px-r)/M,u1=OX+(px+r)/M,v0=OY+(pz-r)/M,v1=OY+(pz+r)/M;let ok=true;
 for(let ty=Math.floor(v0*DEMN);ty<=Math.floor(v1*DEMN);ty++){if(ty<0||ty>=DEMN)continue;for(let tx=Math.floor(u0*DEMN);tx<=Math.floor(u1*DEMN);tx++)if(demTile(((tx%DEMN)+DEMN)%DEMN,ty).st===0)ok=false}return ok}
// true once the elevation data around the player is in memory (or the servers are unreachable, so the world stays flat)
function terrainOK(){if(!demEnsure(P.position.x,P.position.z,DEMR))return false;
 if(ELEV0===null&&performance.now()>=demOff){const e=gE(P.position.x,P.position.z);if(e===e){ELEV0=e;ELEVF=e>1?0:e-30}}return true}
function terrainWait(){return new Promise(res=>{const t0=performance.now(),f=()=>{if(terrainOK()||performance.now()-t0>9000)res();else setTimeout(f,120)};f()})}
const agl=v=>v.g.position.y-gH(v.g.position.x,v.g.position.z);
const slopeMul=(dx,dz)=>{if(ELEV0===null||window.HIN)return 1;const sl=gSlope(P.position.x,P.position.z,dx,dz);return Math.max(.35,Math.min(1.15,1-1.3*Math.max(0,sl)-.5*Math.min(0,sl)))};
const LDIR=(()=>{const a=[-.5,.8,-.4],l=Math.hypot(...a);return a.map(v=>v/l)})();
// ground tile: a (seg x seg) grid draped over the elevation, lightly hill-shaded with vertex colours (flat ground stays 100% bright)
function terrGeo(cx,cz,size,seg){const n=seg+1,P3=new Float32Array(n*n*3),UV=new Float32Array(n*n*2),CO=new Float32Array(n*n*3),H=new Float32Array(n*n),st=size/seg;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,x=(i/seg-.5)*size,z=(j/seg-.5)*size;H[k]=gH(cx+x,cz+z);P3[k*3]=x;P3[k*3+1]=H[k];P3[k*3+2]=z;UV[k*2]=i/seg;UV[k*2+1]=1-j/seg}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const i0=Math.max(0,i-1),i1=Math.min(seg,i+1),j0=Math.max(0,j-1),j1=Math.min(seg,j+1),dx=(H[j*n+i1]-H[j*n+i0])/((i1-i0)*st),dz=(H[j1*n+i]-H[j0*n+i])/((j1-j0)*st),
  sh=(-dx*LDIR[0]+LDIR[1]-dz*LDIR[2])/Math.sqrt(dx*dx+1+dz*dz),f=Math.max(.55,Math.min(1.12,1+1.15*(sh-LDIR[1]))),k=(j*n+i)*3;CO[k]=CO[k+1]=CO[k+2]=f}
 const IX=new Uint16Array(seg*seg*6);let q=0;for(let j=0;j<seg;j++)for(let i=0;i<seg;i++){const a=j*n+i,b=(j+1)*n+i,c=a+1,d=b+1;IX[q++]=a;IX[q++]=b;IX[q++]=c;IX[q++]=c;IX[q++]=b;IX[q++]=d}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P3,3));g.setAttribute('uv',new THREE.BufferAttribute(UV,2));g.setAttribute('color',new THREE.BufferAttribute(CO,3));g.setIndex(new THREE.BufferAttribute(IX,1));g.computeBoundingSphere();return g}
// ---------- 3D ----------
const cv=document.getElementById('g'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
const sc=new THREE.Scene();sc.background=new THREE.Color(0x9ec5e8);sc.fog=new THREE.Fog(0x9ec5e8,50,260);
const dayMats=new Set();let curTint=1;const cam=new THREE.PerspectiveCamera(65,1,0.3,700);
// Keep the camera in the scene graph so Three.js also renders its attached first-person weapon model.
sc.add(cam);
const amb=new THREE.AmbientLight(0xffffff,.75);sc.add(amb);const dl=new THREE.DirectionalLight(0xffffff,.6);dl.position.set(30,60,20);sc.add(dl);
// v55: interior brightness (Settings) and text size (Settings). Both are device settings saved in localStorage.
window.gcAmbs=[];const GC_INM=[.32,.42,.55],GC_INN=['DIM','NORMAL','BRIGHT'];
window.gcIntIdx=()=>{try{const i=localStorage.getItem('gc_intlight');return i===null?1:Math.max(0,Math.min(2,+i||0))}catch(e){return 1}};
window.gcAmb=()=>{const a=new THREE.AmbientLight(0x9da3aa,.55*GC_INM[gcIntIdx()]);gcAmbs.push(a);if(gcAmbs.length>6)gcAmbs.shift();return a};
// v64: interior light follows the time of day: cooler and brighter at midday, warmer and dimmer at night (tints the colour, so the light switch still works)
setInterval(()=>{try{if(!window.HIN||!window.gcAmbs||!gcAmbs.length)return;const s=.5+.5*Math.cos((tod-13)*Math.PI/12),m=.72+.38*s,w=1-s;
 gcAmbs.forEach(a=>a.color.setRGB(.768*m*(1+.12*w),.776*m*(1+.02*w),.784*m*(1-.18*w)));
 if(s<.3)achEvent('stat','night_in',2)}catch(e){}},2000);
window.gcIntLabel=()=>{const b=document.querySelector('[data-a=intlight]');if(b)b.textContent='\uD83D\uDCA1 Interior light: '+GC_INN[gcIntIdx()]};
window.gcIntLight=()=>{const n=(gcIntIdx()+1)%3;try{localStorage.setItem('gc_intlight',String(n))}catch(e){}gcAmbs.forEach(a=>{a.intensity=.55*GC_INM[n]});gcIntLabel();try{achEvent('stat','int_light',1)}catch(e){}say('Interior light: '+GC_INN[n].toLowerCase())};
const GC_TXN=['NORMAL','LARGE','EXTRA LARGE'];
window.gcTxtIdx=()=>{try{const i=localStorage.getItem('gc_txtsize');return i===null?0:Math.max(0,Math.min(2,+i||0))}catch(e){return 0}};
window.gcTxtApply=()=>{const i=gcTxtIdx();if(document.body){document.body.classList.remove('tx1','tx2');if(i)document.body.classList.add('tx'+i)}const b=document.querySelector('[data-a=txtsize]');if(b)b.textContent='\uD83D\uDD24 Text size: '+GC_TXN[i]};
window.gcTxtSize=()=>{const n=(gcTxtIdx()+1)%3;try{localStorage.setItem('gc_txtsize',String(n))}catch(e){}gcTxtApply();try{achEvent('stat','txt_size',1)}catch(e){}say('Text size: '+GC_TXN[n].toLowerCase())};
{const st=document.createElement('style');st.textContent='body.tx1 #top,body.tx1 .popCard,body.tx1 #msg,body.tx1 #missionPanel{zoom:1.15}body.tx2 #top,body.tx2 .popCard,body.tx2 #msg,body.tx2 #missionPanel{zoom:1.3}body.tx1 .popCard,body.tx2 .popCard{max-height:88vh;overflow:auto}';document.head.appendChild(st)}
gcIntLabel();gcTxtApply();document.addEventListener('DOMContentLoaded',()=>{gcIntLabel();gcTxtApply()});

// flat fallback ground so there are never holes while tiles load
const under=new THREE.Mesh(new THREE.PlaneGeometry(60000,60000),new THREE.MeshBasicMaterial({color:0x56633f}));under.rotation.x=-Math.PI/2;under.position.y=-0.4;sc.add(under);const underTick=()=>{/* v108: sit at the lowest possible terrain height (the elevation floor), never at the player's height, or it covers every valley lower than where you stand and shows as a green layer on mountains */under.position.y=(window.HIN||ELEV0===null?0:ELEVF-ELEV0)-2.4};
// tile streaming
const loader=new THREE.TextureLoader();loader.crossOrigin='anonymous';
const aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
function Layer(z,r,y,seg){const n=2**z,L={z,size:M/n,tiles:new Map(),busy:0,fail:new Map(),generation:0};
const drop=t=>{if(t.done)clearTimeout(t.to);if(t.mesh){sc.remove(t.mesh);dayMats.delete(t.mesh.material);t.mesh.material.map.dispose();t.mesh.material.dispose();t.mesh.geometry.dispose();t.mesh=null}};
L.clear=()=>{L.generation++;L.busy=0;for(const t of L.tiles.values()){t.done=true;clearTimeout(t.to);drop(t)}L.tiles.clear();L.fail.clear()};
L.update=(px,pz)=>{if(!terrainOK())return;const size=L.size=M/n,cx=Math.floor((OX+px/M)*n),cy=Math.floor((OY+pz/M)*n),now=performance.now();
for(const[k,t]of L.tiles)if(Math.abs(t.tx-cx)>r+1||Math.abs(t.ty-cy)>r+1){drop(t);L.tiles.delete(k)}
const want=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)want.push([cx+dx,cy+dy,dx*dx+dy*dy]);want.sort((a,b)=>a[2]-b[2]);
for(const[tx,ty]of want){if(ty<0||ty>=n)continue;const k=tx+'_'+ty;if(L.tiles.has(k)||L.busy>=6||(L.fail.get(k)||0)>now)continue;
const t={tx,ty,mesh:null,done:false,to:0},gen=L.generation;L.tiles.set(k,t);L.busy++;
// settle(): exactly-once accounting for this tile; a stale generation never touches the new busy counter
const settle=()=>{if(t.done)return false;t.done=true;clearTimeout(t.to);if(gen===L.generation)L.busy--;return true};
// watchdog: a tile request that never answers must not hold one of the 6 slots forever
t.to=setTimeout(()=>{if(!settle())return;if(L.tiles.get(k)===t)L.tiles.delete(k);L.fail.set(k,performance.now()+5000)},15000);
loader.load(tileURL(z,((tx%n)+n)%n,ty),tex=>{if(!settle()||gen!==L.generation||L.tiles.get(k)!==t){tex.dispose();return}
tex.anisotropy=aniso;const tm=new THREE.MeshBasicMaterial({map:tex,vertexColors:true});tm.color.setScalar(curTint);dayMats.add(tm);const gx=((tx+.5)/n-OX)*M,gz=((ty+.5)/n-OY)*M,m=new THREE.Mesh(terrGeo(gx,gz,size*1.003,seg),tm);
m.position.set(gx,y,gz);sc.add(m);t.mesh=m},undefined,()=>{if(!settle())return;if(L.tiles.get(k)===t)L.tiles.delete(k);L.fail.set(k,performance.now()+5000)})}};
return L}
const base=Layer(15,2,-1.2,32);   // ~910 m tiles, 5x5: wide coarse backdrop + minimap
const detail=Layer(17,2,0,16);     // ~228 m tiles, 5x5: sharp ground around the player
;

// #### 03-buildings-chunks-geo.js
// ---------- BUILDINGS: real footprints (OpenStreetMap), streamed in 400 m chunks ----------
// Each chunk is ONE merged mesh (walls + roofs), freed when you walk away. Footprints also drive collision.
const OVERPASS_PROXY='/.netlify/functions/overpass';let bErr='';const bNet={fails:0,until:0}; // bNet = global map-server backoff
const bmat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),wmat=new THREE.MeshBasicMaterial({color:0x3f86c6,side:THREE.DoubleSide});
const wgrid=new Map();
const wAdd=p=>{if(((p.x1-p.x0)/GC+1)*((p.z1-p.z0)/GC+1)>4000)return;gridEach(p,k=>{let a=wgrid.get(k);if(!a)wgrid.set(k,a=[]);a.push(p)})};
const wDel=p=>gridEach(p,k=>{const a=wgrid.get(k);if(!a)return;const i=a.indexOf(p);if(i>=0)a.splice(i,1);if(!a.length)wgrid.delete(k)});
function inWater(x,z){const a=wgrid.get(gk(Math.floor(x/GC),Math.floor(z/GC)));if(!a)return false;for(const p of a)if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1&&inPoly(p,x,z)){let h=false;if(p.holes)for(const q of p.holes)if(inPoly(q,x,z)){h=true;break}if(!h)return true}return false}
const same=(a,b)=>a.lat===b.lat&&a.lon===b.lon;
function stitch(ws){const rings=[];ws=ws.map(w=>w.slice());while(ws.length){let r=ws.pop(),go=true;while(go&&!same(r[0],r[r.length-1])){go=false;for(let i=0;i<ws.length;i++){const w=ws[i];
if(same(w[0],r[r.length-1])){r=r.concat(w.slice(1))}else if(same(w[w.length-1],r[r.length-1])){r=r.concat(w.slice(0,-1).reverse())}else if(same(w[w.length-1],r[0])){r=w.slice(0,-1).concat(r)}else if(same(w[0],r[0])){r=w.slice().reverse().slice(0,-1).concat(r)}else continue;
ws.splice(i,1);go=true;break}}if(r.length>3&&same(r[0],r[r.length-1]))rings.push(r)}return rings}
const grid=new Map(),GC=32,chunks=new Map(),failT=new Map(),failC=new Map();let qBusy=0,bEpoch=0;const bControllers=new Set();
const gk=(i,j)=>i*100003+j;
function gridEach(p,f){for(let i=Math.floor(p.x0/GC);i<=Math.floor(p.x1/GC);i++)for(let j=Math.floor(p.z0/GC);j<=Math.floor(p.z1/GC);j++)f(gk(i,j))}
const gridAdd=p=>gridEach(p,k=>{let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(p)});
const gridDel=p=>gridEach(p,k=>{const a=grid.get(k);if(!a)return;const i=a.indexOf(p);if(i>=0)a.splice(i,1);if(!a.length)grid.delete(k)});
function inPoly(p,x,z){let c=false;const q=p.pts;for(let i=0,j=q.length-2;i<q.length;j=i,i+=2)if((q[i+1]>z)!==(q[j+1]>z)&&x<(q[j]-q[i])*(z-q[i+1])/(q[j+1]-q[i+1])+q[i])c=!c;return c}
function hit(x,z){const a=grid.get(gk(Math.floor(x/GC),Math.floor(z/GC)));if(!a)return false;for(const p of a){if(x<p.x0-.7||x>p.x1+.7||z<p.z0-.7||z>p.z1+.7)continue;
 if(p.isChurch&&p.door){const q=p.pts,n=q.length/2,d=p.door;for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[i*2],az=q[i*2+1],bx=q[j*2],bz=q[j*2+1],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz;if(l2<1e-8)continue;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));if(i===d.edgeIndex&&d.open&&t>=d.t0-.65/Math.sqrt(l2)&&t<=d.t1+.65/Math.sqrt(l2))continue;const ex=ax+t*dx,ez=az+t*dz;if(Math.hypot(x-ex,z-ez)<.38)return true}continue}
 if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1&&inPoly(p,x,z))return true}return false}
const blocked=(x,z,r)=>window.HIN?window.HIN.blk(x,z,r):hit(x,z)||(r>0&&(hit(x+r,z)||hit(x-r,z)||hit(x,z+r)||hit(x,z-r)));
function structH(x,z){const a=grid.get(gk(Math.floor(x/GC),Math.floor(z/GC)));let m=0;if(a)for(const p of a){if(!p.h||x<p.x0||x>p.x1||z<p.z0||z>p.z1)continue;if(inPoly(p,x,z))m=Math.max(m,(p.by||0)+p.h)}return m}
const hs=id=>{let h=Math.imul((id%2147483647)|0,0x9E3779B1);h^=h>>>15;h=Math.imul(h,0x85EBCA6B);h^=h>>>13;return(h>>>0)/4294967296};
const WALL=[[.86,.82,.72],[.92,.9,.85],[.75,.62,.5],[.62,.42,.34],[.7,.72,.76],[.82,.76,.6],[.55,.58,.62],[.9,.86,.78]];
const ROOF=[[.35,.3,.28],[.28,.3,.34],[.45,.32,.27],[.22,.22,.24]];
// ---------- GEO CACHE: raw Overpass result per global tile. Memory LRU + IndexedDB (30 days) => revisiting an area never re-downloads ----------
const CVER='v5',CTTL=30*864e5,rawC=new Map(),inflight=new Map();let idbP=null;
const idbOpen=()=>idbP||(idbP=new Promise(res=>{try{const q=indexedDB.open('zgeo',1);q.onupgradeneeded=()=>q.result.createObjectStore('c');q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);q.onblocked=()=>res(null)}catch(e){res(null)}}));
const rawSet=(k,e)=>{rawC.delete(k);rawC.set(k,e);if(rawC.size>12)rawC.delete(rawC.keys().next().value)};
async function cGet(k){if(rawC.has(k)){const v=rawC.get(k);rawSet(k,v);return v}const db=await idbOpen();if(!db)return null;
return new Promise(res=>{try{const q=db.transaction('c').objectStore('c').get(k);q.onsuccess=()=>{const v=q.result;if(v&&Date.now()-v.t<CTTL){rawSet(k,v.e);res(v.e)}else res(null)};q.onerror=()=>res(null)}catch(e){res(null)}})}
function cPut(k,e){rawSet(k,e);idbOpen().then(db=>{if(db)try{db.transaction('c','readwrite').objectStore('c').put({t:Date.now(),e},k)}catch(x){}})}
// ONE query per tile fetches every feature category together (global [bbox:] keeps the URL short)
const SEL=['way["amenity"="parking"]','rel["amenity"="parking"]','way["building"]','rel["building"]','way["natural"="water"]','rel["natural"="water"]','way["landuse"="reservoir"]','way["waterway"="riverbank"]','way["waterway"~"^(river|stream|canal|drain|ditch)$"]','way["leisure"="swimming_pool"]','way["leisure"~"^(park|garden|playground|pitch|recreation_ground|golf_course|nature_reserve)$"]','rel["leisure"~"^(park|garden|nature_reserve)$"]','node["leisure"="playground"]',
'way["landuse"~"^(grass|forest|cemetery|recreation_ground|village_green|orchard|vineyard|meadow|military|industrial|retail)$"]','rel["landuse"="forest"]',
'way["natural"~"^(wood|scrub|grassland|heath|wetland|sand|beach|desert|bare_rock|scree|shingle|tree_row)$"]','rel["natural"~"^(wood|scrub|grassland|heath|wetland|sand|beach|bare_rock|scree)$"]','node["natural"~"^(tree|rock|stone)$"]',
'way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track|pedestrian|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"]','way["barrier"~"^(fence|wall|hedge|retaining_wall)$"]','node["highway"~"^(street_lamp|traffic_signals|stop)$"]','node["railway"="level_crossing"]',
'nw["amenity"="fountain"]','nw["water"="fountain"]','nw["historic"~"^(monument|memorial|statue)$"]','nw["tourism"="artwork"]["artwork_type"~"^(statue|sculpture|installation|bust)$"]',
'nw["man_made"~"^(obelisk|water_tower|tower|mast|chimney|lighthouse|silo|storage_tank|works)$"]','nw["tower:type"~"^(communication|cellular|radio)$"]','nw["power"~"^(plant|tower)$"]','node["generator:source"="wind"]',
'nw["shop"]','nw["office"]','nw["leisure"~"^(fitness_centre|sports_centre)$"]','nw["amenity"~"^(fuel|restaurant|fast_food|cafe|bar|pub|pharmacy|bank|hospital|clinic|doctors|dentist|police|fire_station|prison|school|kindergarten|college|university|place_of_worship|townhall|courthouse|post_office|bus_station|marketplace|cinema|theatre|library|food_court|community_centre|community_centre|car_wash|car_rental|veterinary|arts_centre)$"]','nw["tourism"~"^(hotel|motel|hostel|guest_house)$"]','nw["aeroway"~"^(terminal|aerodrome|hangar)$"]','way["aeroway"="runway"]','way["landuse"="cemetery"]','way["amenity"="grave_yard"]','nw["railway"="station"]','nw["military"]','nw["leisure"="stadium"]'];
// ---------- BUSINESS / BUILDING CLASSES: [label, wall, roof, sign colour, [base height, random extra] used only when OSM has no height/levels] ----------
const BZ={fuel:['Gas station',[.9,.9,.88],[.3,.3,.33],[.9,.2,.15],[4,0]],conv:['Convenience store',[.88,.85,.75],[.3,.3,.33],[.1,.55,.3],[4,.5]],groc:['Grocery store',[.88,.88,.85],[.5,.5,.52],[.15,.5,.25],[6,1.5]],
fast:['Fast food',[.9,.78,.3],[.4,.2,.18],[.85,.15,.12],[4.5,.5]],food:['Restaurant',[.8,.62,.45],[.3,.25,.22],[.9,.3,.15],[4.5,1]],mall:['Shopping mall',[.78,.74,.68],[.5,.5,.52],[.2,.4,.8],[9,3]],
shop:['Store',[.78,.72,.64],[.45,.45,.48],[.25,.45,.85],[5,1.5]],hard:['Hardware store',[.85,.5,.25],[.45,.45,.48],[.9,.45,.1],[7,1.5]],pharm:['Pharmacy',[.9,.9,.92],[.5,.5,.52],[.1,.65,.4],[5,1]],
bank:['Bank',[.7,.68,.62],[.3,.3,.33],[.15,.3,.6],[6,1.5]],hosp:['Hospital',[.92,.92,.94],[.55,.55,.58],null,[14,6]],clin:['Clinic',[.9,.92,.95],[.5,.5,.55],[.2,.6,.8],[5,1.5]],
pol:['Police station',[.4,.48,.65],[.25,.25,.3],[.15,.25,.6],[6,2]],fire:['Fire station',[.75,.25,.2],[.3,.3,.33],[.9,.2,.1],[7,1.5]],jail:['Prison',[.6,.6,.6],[.4,.4,.42],null,[8,2]],
school:['School',[.72,.4,.32],[.35,.35,.38],null,[8,2]],univ:['University',[.65,.45,.38],[.35,.35,.38],null,[12,6]],church:['Church',[.88,.86,.8],[.35,.3,.3],null,[8,3]],
gov:['Government building',[.82,.8,.74],[.4,.4,.42],null,[10,4]],post:['Post office',[.75,.7,.65],[.3,.3,.35],[.15,.25,.65],[5,1.5]],ware:['Warehouse',[.62,.64,.68],[.45,.46,.5],null,[9,3]],
fact:['Factory',[.55,.55,.58],[.4,.4,.42],null,[10,5]],power:['Power plant',[.6,.6,.62],[.4,.4,.42],null,[14,6]],mil:['Military',[.42,.46,.36],[.3,.33,.28],null,[5,2]],
bunk:['Bunker',[.5,.5,.48],[.45,.45,.43],null,[3,.5]],air:['Airport',[.8,.82,.86],[.55,.57,.6],null,[10,3]],rail:['Train station',[.7,.6,.5],[.4,.35,.32],null,[8,3]],
bus:['Bus station',[.7,.74,.78],[.4,.4,.45],null,[5,1]],park:['Parking garage',[.66,.66,.64],[.5,.5,.5],null,[9,6]],arena:['Stadium',[.72,.72,.76],[.5,.5,.55],null,[18,6]],
hotel:['Hotel',[.8,.7,.6],[.35,.33,.35],[.5,.2,.6],[12,10]],motel:['Motel',[.8,.75,.65],[.35,.3,.3],[.9,.3,.5],[6,1]],barn:['Barn',[.62,.2,.16],[.35,.3,.3],null,[7,2]],
office:['Office',[.6,.7,.8],[.4,.42,.46],null,[16,20]],sky:['Skyscraper',[.55,.68,.82],[.4,.42,.46],null,[80,60]],
house:['House',[.86,.78,.64],[.42,.2,.16],null,[5.5,2]],apt:['Apartments',[.72,.68,.62],[.35,.35,.38],null,[13,8]],town:['Townhouses',[.78,.68,.57],[.45,.25,.2],null,[7,2]],mobile:['Mobile home',[.78,.78,.72],[.45,.45,.48],null,[3.2,.5]],
coffee:['Coffee shop',[.72,.48,.32],[.3,.22,.17],[.35,.18,.1],[4.5,.8]],diner:['Diner',[.78,.82,.82],[.45,.45,.48],[.85,.15,.12],[4.5,.7]],auto:['Auto repair',[.62,.66,.7],[.35,.36,.38],[.9,.45,.08],[6,2]],dealer:['Car dealership',[.72,.8,.86],[.45,.48,.5],[.12,.35,.72],[7,2]],
library:['Library',[.72,.57,.4],[.35,.25,.18],[.2,.35,.6],[8,3]],community:['Community center',[.78,.76,.68],[.4,.4,.42],[.2,.5,.35],[7,2]],gym:['Gym',[.65,.72,.78],[.35,.38,.42],[.15,.4,.75],[8,3]],cinema:['Movie theater',[.35,.35,.42],[.2,.2,.25],[.8,.12,.12],[8,3]],sports:['Sports facility',[.65,.72,.62],[.35,.4,.35],[.15,.4,.2],[9,4]],cemetery:['Cemetery building',[.72,.72,.68],[.38,.38,.38],null,[4,1]],strip:['Strip mall',[.78,.72,.64],[.42,.42,.44],[.2,.4,.8],[5,1]]};
const HOUSE_BT=/^(house|detached|semidetached_house|residential|terrace|townhouse|bungalow|cabin|mobile_home|static_caravan|yes)$/,HOUSE_ONLY=/^(house|detached|semidetached_house|residential|terrace|townhouse|bungalow|cabin|mobile_home|static_caravan)$/,TALLK=/^(office|apt|hotel|hosp|univ|mall|sky|park|ware|fact|power|arena|gov|shop)$/;
function parseH(v){if(v==null)return NaN;v=String(v).trim().toLowerCase();let m=v.match(/^(\d+(?:\.\d+)?)\s*'\s*(?:(\d+(?:\.\d+)?)\s*")?/);if(m)return(+m[1]+(+m[2]||0)/12)*.3048;m=v.match(/^(\d+(?:[.,]\d+)?)\s*(m|ft|feet|foot)?\b/);if(!m)return NaN;const x=parseFloat(m[1].replace(',','.'));return /^(ft|feet|foot)$/.test(m[2]||'')?x*.3048:x}
function bizKey(t){const a=t.amenity||'',s=t.shop||'',b=t.building||'',u=t.landuse||'';
if(a==='fuel')return'fuel';if(s==='convenience'||s==='kiosk')return'conv';
if(/^(supermarket|greengrocer|grocery)$/.test(s)||a==='marketplace'||b==='supermarket')return'groc';
if(a==='fast_food')return'fast';if(a==='cafe')return'coffee';if(/^(restaurant|bar|pub|food_court)$/.test(a))return'food';
if(s==='mall'||s==='department_store')return'mall';if(/^(hardware|doityourself|trade)$/.test(s))return'hard';
if(a==='pharmacy'||s==='chemist')return'pharm';if(a==='bank')return'bank';
if(a==='hospital'||b==='hospital')return'hosp';if(/^(clinic|doctors|dentist)$/.test(a))return'clin';
if(a==='police')return'pol';if(a==='fire_station')return'fire';if(a==='prison')return'jail';
if(/^(school|kindergarten)$/.test(a)||/^(school|kindergarten)$/.test(b))return'school';
if(/^(college|university)$/.test(a)||/^(college|university)$/.test(b))return'univ';
if(/^(church|cathedral|chapel)$/.test(b)||(b==='religious'&&(t.religion||'').toLowerCase()==='christian'))return'church';
if(a==='place_of_worship'&&((t.religion||'').toLowerCase()==='christian'||/church|cathedral|chapel/i.test(t.name||'')))return'church';
if(/^(townhall|courthouse|public_building)$/.test(a)||/^(civic|government|public)$/.test(b))return'gov';
if(a==='post_office')return'post';if(a==='bus_station')return'bus';
if(t.railway==='station'||b==='train_station')return'rail';
if(/^(terminal|aerodrome|hangar)$/.test(t.aeroway||''))return'air';
if(t.power==='plant'||(t.power==='generator'&&t['generator:source']!=='wind'&&b))return'power';
if(t.military==='bunker'||b==='bunker')return'bunk';if(t.military||u==='military')return'mil';
if(b==='factory'||t.man_made==='works')return'fact';
if(/^(warehouse|industrial)$/.test(b)||u==='industrial')return'ware';
if(b==='parking'||(a==='parking'&&t.parking==='multi-storey'))return'park';
if(t.leisure==='stadium'||b==='stadium')return'arena';
if(/^(hotel|hostel|guest_house)$/.test(t.tourism||'')||b==='hotel')return'hotel';
if(t.tourism==='motel'||b==='motel')return'motel';
if(/^(barn|stable|cowshed|livestock)$/.test(b))return'barn';
if(t.office||b==='office')return'office';
if(s==='car_repair'||s==='car_parts'||a==='car_repair')return'auto';if(s==='car'||s==='car_dealer')return'dealer';
if(a==='library'||b==='library')return'library';if(a==='community_centre'||a==='arts_centre')return'community';if(t.leisure==='fitness_centre'||t.leisure==='sports_centre')return'gym';if(a==='cinema'||a==='theatre')return'cinema';if(t.leisure==='stadium'||t.leisure==='sports_centre'||b==='stadium')return'sports';
if(t.landuse==='cemetery'||a==='grave_yard'||b==='cemetery')return'cemetery';
if(/^(apartments|dormitory)$/.test(b)||(b==='residential'&&parseFloat(t['building:levels'])>=4))return'apt';if(b==='residential')return'house';if(/^(terrace|townhouse)$/.test(b))return'town';if(/^(mobile_home|static_caravan)$/.test(b))return'mobile';if(/^(house|detached|semidetached_house|bungalow|cabin)$/.test(b))return'house';
if(s||/^(retail|commercial)$/.test(b)||u==='retail')return'shop';
return null}
// ---------- TREE / PROP SPECIES: one shared geometry per species (high + low detail), drawn with GPU instancing + LOD ----------
const imat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),dum=new THREE.Object3D(),tc=new THREE.Color(),LODD=110;
function mkG(parts){const p=[],c=[];for(const[y0,y1,r0,r1,seg,cl]of parts)for(let i=0;i<seg;i++){const a0=i/seg*6.2832,a1=(i+1)/seg*6.2832,
A=[Math.cos(a0)*r0,y0,Math.sin(a0)*r0],B=[Math.cos(a1)*r0,y0,Math.sin(a1)*r0],D=[Math.cos(a0)*r1,y1,Math.sin(a0)*r1],E=[Math.cos(a1)*r1,y1,Math.sin(a1)*r1];
const T=(u,v,w)=>{p.push(u[0],u[1],u[2],v[0],v[1],v[2],w[0],w[1],w[2]);for(let k=0;k<3;k++)c.push(cl[0],cl[1],cl[2])};if(r1>0){T(A,B,E);T(A,E,D)}else T(A,B,[0,y1,0])}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(c),3));g.computeVertexNormals();return g}
const TRK=[.36,.25,.16],G1=[.2,.44,.17],G2=[.17,.38,.15],PGR=[.11,.3,.17],CAC=[.3,.5,.3];
const SPG={oak:[mkG([[0,1.9,.26,.2,5,TRK],[1.6,4.6,2.7,2.1,7,G1],[4.6,7,2.1,0,7,G2]]),mkG([[0,7,2.5,0,5,G1]])],
pine:[mkG([[0,1.3,.24,.2,5,TRK],[1,3.8,2.1,.9,6,PGR],[3.2,6.4,1.7,.6,6,PGR],[5.6,9.2,1.2,0,6,PGR]]),mkG([[0,9.2,2,0,5,PGR]])],
palm:[mkG([[0,8.2,.32,.2,5,[.5,.4,.27]],[7.4,8.4,3.2,0,6,[.2,.5,.2]],[7.9,8.7,2,0,6,[.25,.55,.2]]]),mkG([[0,8.4,1.6,0,4,[.28,.5,.22]]])],
shrub:[mkG([[0,1.1,.95,.55,6,[.24,.42,.18]],[1.1,1.7,.55,0,6,[.2,.38,.16]]]),mkG([[0,1.7,.9,0,4,[.22,.4,.17]]])],
cactus:[mkG([[0,3.4,.32,.3,6,CAC],[3.4,3.9,.3,0,6,CAC],[1.4,2.2,.2,.18,4,CAC]]),mkG([[0,3.9,.32,0,3,CAC]])],
reed:[mkG([[0,1.9,.5,0,5,[.5,.55,.3]]]),mkG([[0,1.9,.5,0,3,[.5,.55,.3]]])],
rock:[mkG([[0,1,1.3,.8,5,[.5,.5,.52]],[1,1.6,.8,0,5,[.46,.46,.48]]]),mkG([[0,1.6,1.2,0,4,[.5,.5,.52]]])]};
// Sutherland-Hodgman clip: giant forest/lake polygons are cut down to the chunk before any per-point test
function clipR(P,x0,z0,x1,z1){for(const[ax,v,sg]of[[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){const o=[],n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ia=(a[ax]-v)*sg>=0,ib=(b[ax]-v)*sg>=0;if(ia)o.push(a);if(ia!==ib){const t=(v-a[ax])/(b[ax]-a[ax]),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];q[ax]=v;o.push(q)}}P=o;if(!P.length)return P}return P}
;

// #### 04-roads-and-building-details.js
// ---------- ROADS: OSM highways drawn as flat road meshes (asphalt, joints, dashed centre lines); bridges stay drivable ----------
const ROADW={motorway:14,trunk:12,primary:11,secondary:10,tertiary:9,unclassified:7,residential:7,living_street:6,pedestrian:5,service:4.5,track:3.5,motorway_link:7,trunk_link:7,primary_link:7,secondary_link:7,tertiary_link:7};
const ROADC={track:[.45,.38,.27],service:[.3,.3,.32],pedestrian:[.56,.54,.5]},ROADD=[.2,.2,.22],ROADL=[.92,.8,.3],SIDEWALK=[.57,.57,.55],CURBC=[.72,.71,.67];
const rmat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
// v253 CLEAN INTERSECTIONS: curbs and sidewalks are trimmed wherever they would lie on another road's asphalt.
// cutPoly splits a flat convex polygon [[x,z],...] by the line a*x+b*z=c and keeps the side where s*(a*x+b*z-c)<=0.
function cutPoly(P,a,b,c,s){const o=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dp=s*(a*p[0]+b*p[1]-c),dq=s*(a*q[0]+b*q[1]-c);if(dp<=0)o.push(p);if((dp<0&&dq>0)||(dp>0&&dq<0)){const f=dp/(dp-dq);o.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}}return o}
const polyArea=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
// Every road segment of the chunk as a rectangle of asphalt (4 half planes), in a 16 m grid, plus every road node with the directions leaving it.
function roadPlan(RD,loc){const grid=new Map(),nodes=new Map(),C=16;
 for(const[g,t]of RD){if(t.tunnel&&t.tunnel!=='no'&&t.tunnel!=='building_passage')continue;
  const hw=ROADW[t.highway]/2,br=!!t.bridge&&t.bridge!=='no',lv=br?(parseInt(t.layer,10)||1):0,p=g.map(loc);
  for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(l>.05))continue;
   const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,au=ux*a[0]+uz*a[1],av=-uz*a[0]+ux*a[1],e=hw-.02;
   const R={lv,x0:Math.min(a[0],b[0])-hw,x1:Math.max(a[0],b[0])+hw,z0:Math.min(a[1],b[1])-hw,z1:Math.max(a[1],b[1])+hw,
    H:[[ux,uz,au+l],[-ux,-uz,-au],[-uz,ux,av+e],[uz,-ux,e-av]]};
   for(let i_=Math.floor(R.x0/C);i_<=Math.floor(R.x1/C);i_++)for(let j=Math.floor(R.z0/C);j<=Math.floor(R.z1/C);j++){const k=i_+','+j;let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(R)}
   for(const[pt,s]of[[a,1],[b,-1]]){const k=Math.round(pt[0]*10)+','+Math.round(pt[1]*10);let n=nodes.get(k);if(!n)nodes.set(k,n={x:pt[0],z:pt[1],arms:[]});
    n.arms.push({dx:ux*s,dz:uz*s,s,hw,br,t})}}}
 // the parts of a polygon that are not on any road of the same level
 const trim=(P,lv)=>{let x0=1e12,x1=-1e12,z0=1e12,z1=-1e12;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
  const near=new Set();for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++)for(const R of grid.get(i+','+j)||[])if(R.lv===lv&&R.x1>x0&&R.x0<x1&&R.z1>z0&&R.z0<z1)near.add(R);
  let parts=[P];for(const R of near){const next=[];for(const Q of parts){let inside=Q;for(const h of R.H){inside=cutPoly(inside,h[0],h[1],h[2],1);if(inside.length<3)break}
     if(inside.length<3||polyArea(inside)<.002){next.push(Q);continue}
     let rest=Q;for(const h of R.H){const out=cutPoly(rest,h[0],h[1],h[2],-1);if(out.length>2&&polyArea(out)>.002)next.push(out);rest=cutPoly(rest,h[0],h[1],h[2],1);if(rest.length<3)break}}
    parts=next;if(!parts.length)break}
  return parts};
 return{trim,nodes}}
function buildRoads(RD,loc,inCh,ch){
 ch.bpolys=[];if(!RD.length)return;const pos=[],col=[];let nseg=0,nd=0;
 // roads follow the terrain: every corner sits on the ground, long segments are cut into <=8 m pieces on hilly chunks, bridge decks run straight between their ends
 let hf=gH;const rel=(()=>{let lo=1e9,hi=-1e9;for(let i=0;i<3;i++)for(let j=0;j<3;j++){const h=gH(ch.x0+(ch.x1-ch.x0)*i/2,ch.z0+(ch.z1-ch.z0)*j/2);lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo})(),dn=rel>1.2,RL=ELEV0===null?0:.1;
 const dens=q=>{const o=[];for(let i=0;i<q.length;i++){o.push(q[i]);if(i<q.length-1){const a=q[i],b=q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(40,Math.floor(l/8));for(let j=1;j<=k;j++){const f=j/(k+1);o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,1])}}}return o};
 const tri=(a,b,c,y,cl)=>{pos.push(a[0],y+hf(a[0],a[1]),a[1],b[0],y+hf(b[0],b[1]),b[1],c[0],y+hf(c[0],c[1]),c[1]);for(let i=0;i<3;i++)col.push(cl[0],cl[1],cl[2])};
 const sidewalkRoads=new Set(['trunk','primary','secondary','tertiary','unclassified','residential','living_street','service','trunk_link','primary_link','secondary_link','tertiary_link']);
 const hasSidewalk=(t,side)=>{const v=t['sidewalk:'+side],mode=(t.sidewalk||'').toLowerCase();if(v!==undefined)return !/^(no|none|separate)$/i.test(v);if(/^(no|none|separate)$/.test(mode))return false;if(mode==='both'||mode==='yes')return true;if(mode==='left'||mode==='right')return mode===side;return sidewalkRoads.has(t.highway)};
 RD.sort((a,b)=>ROADW[a[1].highway]-ROADW[b[1].highway]);
 const plan=roadPlan(RD,loc),CW=.16,OUT=1.85;
 const paved=(P,y,cl,lv)=>{for(const Q of plan.trim(P,lv))for(let i=1;i<Q.length-1;i++)tri(Q[0],Q[i],Q[i+1],y,cl)};
 // junctions of three or more streets: a painted centre line stops before a cross street that is as wide or wider
 const street=a=>!ROADC[a.t.highway],JX=[...plan.nodes.values()].filter(n=>n.arms.filter(street).length>=3);
 for(const[g,t]of RD){const w=ROADW[t.highway],hw=w/2,cl=ROADC[t.highway]||ROADD,br=!!t.bridge&&t.bridge!=='no',y=br?.12:.03+w*.0015+RL;
  if(t.tunnel&&t.tunnel!=='no'&&t.tunnel!=='building_passage')continue;
  const p0=g.map(loc),p=dn?dens(p0):p0;if(br&&p0.length>1){const A0=p0[0],A1=p0[p0.length-1],h0=gH(A0[0],A0[1]),h1=gH(A1[0],A1[1]),ddx=A1[0]-A0[0],ddz=A1[1]-A0[1],L2=ddx*ddx+ddz*ddz||1;hf=(x,z)=>Math.max(gH(x,z),h0+(h1-h0)*Math.max(0,Math.min(1,((x-A0[0])*ddx+(z-A0[1])*ddz)/L2)))}else hf=gH;
  const lv=br?(parseInt(t.layer,10)||1):0,lines=!ROADC[t.highway]&&w>=7,swL=hasSidewalk(t,'left'),swR=hasSidewalk(t,'right');
  for(let k=0;k<p.length;k++){const a=p[k];if(!isFinite(a[0])||!isFinite(a[1]))continue;
   if(k<p.length-1){const b=p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    if(l>.05&&inCh((a[0]+b[0])/2,(a[1]+b[1])/2)&&nseg<24000){nseg++;const ux=dx/l,uz=dz/l,nx_=-uz*hw,nz_=ux*hw,
     A=[a[0]+nx_,a[1]+nz_],B=[a[0]-nx_,a[1]-nz_],C=[b[0]-nx_,b[1]-nz_],D=[b[0]+nx_,b[1]+nz_];tri(A,B,C,y,cl);tri(A,C,D,y,cl);
     if(br){const xs=[A[0],B[0],C[0],D[0]],zs_=[A[1],B[1],C[1],D[1]];ch.bpolys.push({pts:[A[0],A[1],B[0],B[1],C[0],C[1],D[0],D[1]],x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs_),z1:Math.max(...zs_)})}
     // Paved sidewalks with a raised curb run along walkable streets on the mapped sides.
     if(swL||swR){const nx=-uz,nz=ux,sy=y+.105,cy=y+.145;
      for(const sign of [1,-1]){if((sign===1&&!swL)||(sign===-1&&!swR))continue;
       const at=(pt,off)=>[pt[0]+nx*sign*off,pt[1]+nz*sign*off];
       const a1=at(a,hw+CW),b1=at(b,hw+CW);
       paved([at(a,hw),a1,b1,at(b,hw)],cy,CURBC,lv);
       paved([a1,at(a,hw+OUT),at(b,hw+OUT),b1],sy,SIDEWALK,lv);
      }}
     if(lines){const cross=[];for(const n of JX){const px=n.x-a[0],pz=n.z-a[1],u=px*ux+pz*uz;if(u<-12||u>l+12||Math.abs(px*uz-pz*ux)>.5)continue;let r=0;for(const q of n.arms)if(street(q)&&q.hw>=hw&&Math.abs(q.dx*ux+q.dz*uz)<.85)r=Math.max(r,q.hw);if(r)cross.push([u,r+.6])}
      for(let s=1;s+3.5<l&&nd<4000;s+=8){if(cross.some(([u,r])=>s<u+r&&s+3.5>u-r))continue;nd++;const p0=[a[0]+ux*s,a[1]+uz*s],p1=[a[0]+ux*(s+3.5),a[1]+uz*(s+3.5)],e=.13,
      q0=[p0[0]-uz*e,p0[1]+ux*e],q1=[p0[0]+uz*e,p0[1]-ux*e],q2=[p1[0]+uz*e,p1[1]-ux*e],q3=[p1[0]-uz*e,p1[1]+ux*e];tri(q0,q1,q2,y+.02,ROADL);tri(q0,q2,q3,y+.02,ROADL)}}}}
   if(!a[2]&&inCh(a[0],a[1])&&nseg<9000)for(let i=0;i<8;i++){const a0=i/8*6.2832,a1=(i+1)/8*6.2832;tri(a,[a[0]+Math.cos(a0)*hw,a[1]+Math.sin(a0)*hw],[a[0]+Math.cos(a1)*hw,a[1]+Math.sin(a1)*hw],y,cl)}}}
 // round the curb and sidewalk around the outside of bends and corners (any gap wider than a straight line between two roads)
 hf=gH;for(const n of plan.nodes.values()){if(n.arms.length<2||!inCh(n.x,n.z)||n.arms.some(a=>a.br))continue;
  const A=n.arms.map(a=>({a,g:Math.atan2(a.dz,a.dx)})).sort((u,v)=>u.g-v.g);
  for(let i=0;i<A.length;i++){const P=A[i],Q=A[(i+1)%A.length],gap=(Q.g-P.g+(i===A.length-1?6.283185:0)),span=gap-3.141593;if(!(span>.03)||span>2.9)continue;
   // the gap is counter-clockwise from arm P and clockwise from arm Q: that is P's left when P leaves the node forwards, Q's right when Q does
   const sP=hasSidewalk(P.a.t,P.a.s>0?'left':'right'),sQ=hasSidewalk(Q.a.t,Q.a.s>0?'right':'left');if(!sP||!sQ)continue;
   const steps=Math.ceil(span/.3),y=.03+Math.min(P.a.hw,Q.a.hw)*.003+RL,pt=(k,off)=>{const f=k/steps,g=P.g+1.570796+span*f,r=P.a.hw+(Q.a.hw-P.a.hw)*f+off;return[n.x+Math.cos(g)*r,n.z+Math.sin(g)*r]};
   for(let k=0;k<steps;k++){tri([n.x,n.z],pt(k,0),pt(k+1,0),y,ROADC[P.a.t.highway]||ROADD);paved([pt(k,0),pt(k,CW),pt(k+1,CW),pt(k+1,0)],y+.145,CURBC,0);paved([pt(k,CW),pt(k,OUT),pt(k+1,OUT),pt(k+1,CW)],y+.105,SIDEWALK,0)}}}
 if(pos.length){const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));gm.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));gm.computeVertexNormals();ch.rmesh=new THREE.Mesh(gm,rmat);sc.add(ch.rmesh)}}
const onBridge=(x,z)=>{for(const c of chunks.values())if(c.bpolys)for(const p of c.bpolys)if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1&&inPoly(p,x,z))return true;return false};
function freeVis(ch){try{if(window.GCD)GCD.free(ch)}catch(e){}if(ch.rmesh){sc.remove(ch.rmesh);ch.rmesh.geometry.dispose();ch.rmesh=null}if(ch.mesh){sc.remove(ch.mesh);ch.mesh.geometry.dispose();ch.mesh=null}if(ch.wmesh){sc.remove(ch.wmesh);ch.wmesh.geometry.dispose();ch.wmesh=null}
(ch.lods||[]).forEach(l=>{sc.remove(l);l.levels.forEach(v=>v.object.children.forEach(m=>{m.geometry.dispose();if(m.dispose)m.dispose()}))});ch.lods=[]}
function buildChunk(ch,els){let pos=[],col=[];let YO=0,nwin=0; // YO: ground height under the feature being built (every structure is lifted onto the terrain)
const tri=(a,b,c,cl)=>{pos.push(a[0],a[1]+YO,a[2],b[0],b[1]+YO,b[2],c[0],c[1]+YO,c[2]);for(let i=0;i<3;i++)col.push(cl[0],cl[1],cl[2])};
const quad=(a,b,c,d,cl)=>{tri(a,b,c,cl);tri(a,c,d,cl)};
function add(ring,id,t){if(!ring||ring.length<4)return;let pts=ring.map(q=>[lx(q.lon),lz(q.lat)]);
if(pts[0][0]===pts[pts.length-1][0]&&pts[0][1]===pts[pts.length-1][1])pts.pop();const n=pts.length;if(n<3)return;
let cx=0,cz=0,ar=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];cx+=a[0];cz+=a[1];ar+=a[0]*b[1]-b[0]*a[1]}cx/=n;cz/=n;ar=Math.abs(ar)/2;
if(cx<ch.x0||cx>=ch.x1||cz<ch.z0||cz>=ch.z1||ar<6)return;
if(onRd(cx,cz,0)||pts.filter(q=>onRd(q[0],q[1],-.6)).length>=2)return;      // never build on a road      // each building belongs to exactly one chunk
const r=hs(id),bt=t.building||'yes';let h=parseH(t.height);const lv=parseFloat(t['building:levels']);const isHouseTag=HOUSE_ONLY.test(bt);
let bk=bizKey(t),nm=t.name;
if(isHouseTag&&bk&&TALLK.test(bk)&&!(lv>=4)&&!(ar>1200))bk='house';
if(!bk&&bt==='yes'&&(PN.length||PA.length)){let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;for(const q of pts){if(q[0]<bx0)bx0=q[0];if(q[0]>bx1)bx1=q[0];if(q[1]<bz0)bz0=q[1];if(q[1]>bz1)bz1=q[1]}
const pq={pts:pts.flat()};for(const p of PN)if(p.x>=bx0&&p.x<=bx1&&p.z>=bz0&&p.z<=bz1&&inPoly(pq,p.x,p.z)){if(TALLK.test(p.k)&&ar<250&&!(lv>=4))continue;bk=p.k;nm=nm||p.n;break}
if(!bk)for(const a of PA)if(cx>=a.x0&&cx<=a.x1&&cz>=a.z0&&cz<=a.z1&&inPoly(a,cx,cz)){if(TALLK.test(a.k)&&ar<250&&!(lv>=4))continue;bk=a.k;break}}
if(!(h>0)){if(lv>0)h=lv*3.2+1;else if(bk)h=BZ[bk][4][0]+r*BZ[bk][4][1];else if(/^(garage|garages|shed|carport|roof|hut|cabin|greenhouse|barn|farm_auxiliary|service)$/.test(bt))h=3+r*1.5;
else if(/^(industrial|warehouse|retail|commercial|supermarket|factory)$/.test(bt)||ar>1500)h=7+r*4;
else if(/^(apartments|dormitory|hotel|office|hospital|university|college|school)$/.test(bt))h=9+r*6;
else if(ar>600)h=7+r*3;else h=5.5+r*2.5}
if(bk==='house'||bk==='town'||bk==='mobile'||(isHouseTag&&!bk&&!(lv>=4)))h=Math.min(h>0?h:6,bk==='mobile'?4.5:12);
h=Math.min(h,300);const ck=bk||((h>=45&&!isHouseTag&&ar>=120)?'sky':null),tv=.92+.12*hs(id+11),w=ck?BZ[ck][1].map(v=>Math.min(1,v*tv)):WALL[Math.floor(r*8)%8],rf=ck?BZ[ck][2]:ROOF[Math.floor(hs(id+7)*4)%4];
const xs=pts.map(q=>q[0]),zs_=pts.map(q=>q[1]);let churchDoor=null;
const fH=pts.map(q=>gH(q[0],q[1])),fMin=Math.min(...fH),fMax=Math.max(...fH),fAv=(fH.reduce((u,v)=>u+v,0)+gH(cx,cz))/(fH.length+1);YO=bk==='church'?Math.max(fMax,gH(cx,cz)):fAv;const fd=Math.max(0,YO-fMin)+.4;
if(bk==='church'&&ar<10000&&n>=3){let di=-1,dl=Infinity;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],ll=Math.hypot(b[0]-a[0],b[1]-a[1]);if(ll>3.2&&ll<dl){di=i;dl=ll}}
 if(di<0){for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],ll=Math.hypot(b[0]-a[0],b[1]-a[1]);if(ll>dl){di=i;dl=ll}}}
 if(di>=0&&dl>2.8){const a=pts[di],b=pts[(di+1)%n],ux=(b[0]-a[0])/dl,uz=(b[1]-a[1])/dl,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let ox=uz,oz=-ux;if(ox*(mx-cx)+oz*(mz-cz)<0){ox=-ox;oz=-oz}
 const dw=Math.min(2.35,Math.max(1.7,dl*.42)),t0=.5-dw/(2*dl),t1=.5+dw/(2*dl),ix=-ox,iz=-oz;let depth=0,sideMin=Infinity,sideMax=-Infinity;
 for(const q of pts){const dd=(q[0]-mx)*ix+(q[1]-mz)*iz,ss=(q[0]-mx)*ux+(q[1]-mz)*uz;depth=Math.max(depth,dd);sideMin=Math.min(sideMin,ss);sideMax=Math.max(sideMax,ss)}
 churchDoor={edgeIndex:di,t0,t1,x:mx,z:mz,outX:ox,outZ:oz,inX:ix,inZ:iz,ux,uz,width:dw,wallYaw:Math.atan2(uz,ux),depth,span:sideMax-sideMin};}}
const pl={by:YO,bk:bk||null,nm:nm||null,pts:pts.flat(),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs_),z1:Math.max(...zs_),isChurch:bk==='church',door:churchDoor,h:h,hid:id,home:!churchDoor&&bk!=='church'&&ar>=35&&ar<700&&h<=12&&(bk==='house'||bk==='town'||bk==='mobile'||(!bk&&(isHouseTag||(bt==='yes'&&ar>=60&&ar<450))))};
// v117: houses face the street. The front is the wall whose outward side looks at the nearest street (falls back to the longest wall).
const hl=!churchDoor&&(bk==='house'||bk==='town'||bk==='mobile'||pl.home);const dk=/^(fuel|conv|groc|shop|mall|hard|pharm|strip|food|diner|fast|coffee|bank|hosp|clin)$/.test(bk||''),fr=hl||dk;let fe=-1;
if(fr){const eo=i=>{const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let ox=dz/l,oz=-dx/l;if(ox*((a[0]+b[0])/2-cx)+oz*((a[1]+b[1])/2-cz)<0){ox=-ox;oz=-oz}return[a,dx,dz,l,ox,oz]};
 const nr=mw=>{let bd=1e9,bx=0,bz=0;const ci=Math.floor(cx/RCS),cj=Math.floor(cz/RCS),seen=new Set();for(let u1=-4;u1<=4;u1++)for(let v1=-4;v1<=4;v1++){const arr=RSEG.get(rk(ci+u1,cj+v1));if(!arr)continue;for(const sg of arr){if(seen.has(sg))continue;seen.add(sg);if(!sg[8]||sg[4]<mw)continue;let u=(cx-sg[0])*sg[5]+(cz-sg[1])*sg[6];u=Math.max(0,Math.min(sg[7],u));const px=sg[0]+sg[5]*u,pz=sg[1]+sg[6]*u,d=Math.hypot(cx-px,cz-pz);if(d<bd){bd=d;bx=px;bz=pz}}}return bd<64&&bd>.5?[(bx-cx)/bd,(bz-cz)/bd]:null};
 const rd=nr(3)||nr(0);
 if(rd){let bs=.2;for(let i=0;i<n;i++){const[a,dx,dz,l,ox,oz]=eo(i);if(!(l>=5))continue;const sc_=ox*rd[0]+oz*rd[1]+l*.002;if(sc_>bs){bs=sc_;fe=i}}}
 if(fe<0){let el_=0;for(let i=0;i<n;i++){const l=Math.hypot(pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]);if(l>el_){el_=l;fe=i}}}
 pl.fe=fe;
 if(fe>=0&&(dk||pl.home)){const a=pts[fe],b=pts[(fe+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let ox=dz/l,oz=-dx/l;if(ox*(mx-cx)+oz*(mz-cz)<0){ox=-ox;oz=-oz}pl.fd={x:mx,z:mz,ox:ox,oz:oz,ux:dx/l,uz:dz/l,w:dk?1.5:1.0,k:dk?'shop':'home'}}}
for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];if(churchDoor&&i===churchDoor.edgeIndex){const dx=b[0]-a[0],dz=b[1]-a[1],p0=[a[0]+dx*churchDoor.t0,a[1]+dz*churchDoor.t0],p1=[a[0]+dx*churchDoor.t1,a[1]+dz*churchDoor.t1],dh=Math.min(2.45,h-.5);
 quad([a[0],0,a[1]],[p0[0],0,p0[1]],[p0[0],h,p0[1]],[a[0],h,a[1]],w);quad([p1[0],0,p1[1]],[b[0],0,b[1]],[b[0],h,b[1]],[p1[0],h,p1[1]],w);
 if(dh<h)quad([p0[0],dh,p0[1]],[p1[0],dh,p1[1]],[p1[0],h,p1[1]],[p0[0],h,p0[1]],w);
 }else quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],h,b[1]],[a[0],h,a[1]],w)}
if(fd>.45)for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];quad([a[0],-fd,a[1]],[b[0],-fd,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],w)}   // foundation skirt down the slope
if(!churchDoor&&bk!=='church'&&(!bk||/^(house|town|mobile|apt|shop|groc|conv|gov|library|community|barn)$/.test(bk))&&h>=2.6){const gcol=[.42,.6,.74],fcol=[.95,.95,.92];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<4)continue;let ox=dz/l,oz=-dx/l;if(ox*((a[0]+b[0])/2-cx)+oz*((a[1]+b[1])/2-cz)<0){ox=-ox;oz=-oz}const ux=dx/l,uz=dz/l;
 const hs_=hl&&pl.fe>=0;if(hs_&&i===pl.fe){if(!bk||/^(house|town|mobile)$/.test(bk)){const m0=l/2,dc=[.32,.18,.1];quad([a[0]+ux*(m0-.5)+ox*.06,0,a[1]+uz*(m0-.5)+oz*.06],[a[0]+ux*(m0+.5)+ox*.06,0,a[1]+uz*(m0+.5)+oz*.06],[a[0]+ux*(m0+.5)+ox*.06,2.3,a[1]+uz*(m0+.5)+oz*.06],[a[0]+ux*(m0-.5)+ox*.06,2.3,a[1]+uz*(m0-.5)+oz*.06],dc);if(l>=6.5&&h>=3.2){const x0=a[0]+ux*(m0-3.2)+ox*.05,z0=a[1]+uz*(m0-3.2)+oz*.05,x1=x0+ux*1.1,z1=z0+uz*1.1;quad([x0-ux*.1,1.0,z0-uz*.1],[x1+ux*.1,1.0,z1+uz*.1],[x1+ux*.1,2.5,z1+uz*.1],[x0-ux*.1,2.5,z0-uz*.1],fcol);quad([x0+ox*.02,1.1,z0+oz*.02],[x1+ox*.02,1.1,z1+oz*.02],[x1+ox*.02,2.4,z1+oz*.02],[x0+ox*.02,2.4,z0+oz*.02],gcol)}}continue}
 for(let y=1.1;y+1.5<h&&y<42&&nwin<7000;y+=3.2){for(let s2=hs_?2.6:1.4;s2+1.2<l-.8;s2+=hs_?7.2:3.3){const x0=a[0]+ux*s2+ox*.05,z0=a[1]+uz*s2+oz*.05,x1=x0+ux*1.1,z1=z0+uz*1.1;nwin++;quad([x0-ux*.1,y-.1,z0-uz*.1],[x1+ux*.1,y-.1,z1+uz*.1],[x1+ux*.1,y+1.4,z1+uz*.1],[x0-ux*.1,y+1.4,z0-uz*.1],fcol);quad([x0+ox*.02,y,z0+oz*.02],[x1+ox*.02,y,z1+oz*.02],[x1+ox*.02,y+1.2,z1+oz*.02],[x0+ox*.02,y+1.2,z0+oz*.02],gcol)}}}}
const houseish=/^(yes|house|residential|detached|semidetached_house|terrace|bungalow|mobile_home|static_caravan)$/.test(bt)&&(!bk||/^(barn|shed|church|house|town|mobile)$/.test(bk));
if(n===4&&ar<400&&houseish&&h<9){let q=pts;if(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])<Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]))q=[q[1],q[2],q[3],q[0]];
const rh=2+r*1.5,A=[(q[1][0]+q[2][0])/2,h+rh,(q[1][1]+q[2][1])/2],Bp=[(q[3][0]+q[0][0])/2,h+rh,(q[3][1]+q[0][1])/2],P_=i=>[q[i][0],h,q[i][1]];
quad(P_(0),P_(1),A,Bp,rf);quad(P_(2),P_(3),Bp,A,rf);tri(P_(1),P_(2),A,w);tri(P_(3),P_(0),Bp,w);pl.rq=q;pl.rrh=rh}
else{const f=THREE.ShapeUtils.triangulateShape(pts.map(q=>new THREE.Vector2(q[0],q[1])),[]),rc=ar>400?[.5,.5,.52]:rf;
f.forEach(t3=>tri([pts[t3[0]][0],h+.02,pts[t3[0]][1]],[pts[t3[1]][0],h+.02,pts[t3[1]][1]],[pts[t3[2]][0],h+.02,pts[t3[2]][1]],rc))}
if(bk){const lb=BZ[bk];if(bk==='church'){let cp=ch.churches.find(q=>Math.hypot(q.x-cx,q.z-cz)<12);if(!cp&&ch.churches.length<100){cp={x:cx,z:cz,name:nm||'Local church'};ch.churches.push(cp)}if(cp&&churchDoor){const d=churchDoor,officeAlong=Math.min(Math.max(4.8,d.depth*.3),Math.max(4.8,d.depth-3.0)),officeSide=Math.min(Math.max(2.2,d.span*.32),Math.max(2.2,d.span*.5-1.55));Object.assign(cp,{doorX:d.x,doorZ:d.z,outX:d.outX,outZ:d.outZ,inX:d.inX,inZ:d.inZ,insideX:d.x+d.inX*1.8,insideZ:d.z+d.inZ*1.8,poly:pl,doorWidth:d.width,officeX:d.depth>8&&d.span>5?d.x+d.inX*officeAlong+d.ux*officeSide:undefined,officeZ:d.depth>8&&d.span>5?d.z+d.inZ*officeAlong+d.uz*officeSide:undefined,officeYaw:Math.atan2(d.uz,d.ux)});}}
 if(ch.pois.length<400&&(nm||/^(hosp|pol|fire|jail|school|univ|church|gov|post|air|rail|mil|power|arena|bunk|fact)$/.test(bk)))ch.pois.push([cx,cz,lb[0],nm||'']);
const sg=lb[3];if(sg&&h<=14&&n>=3){let bi=0,bl=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>bl){bl=l;bi=i}}
if(bl>5){const a=pts[bi],b=pts[(bi+1)%n],ux=(b[0]-a[0])/bl,uz=(b[1]-a[1])/bl;let ox=uz,oz=-ux;if(ox*((a[0]+b[0])/2-cx)+oz*((a[1]+b[1])/2-cz)<0){ox=-ox;oz=-oz}
const sw=Math.min(bl*.5,18),m0=(bl-sw)/2,m1=m0+sw,y0=Math.min(h-1.7,3.2),o=.07,P1=[a[0]+ux*m0+ox*o,a[1]+uz*m0+oz*o],P2=[a[0]+ux*m1+ox*o,a[1]+uz*m1+oz*o];
quad([P1[0],y0,P1[1]],[P2[0],y0,P2[1]],[P2[0],y0+1.2,P2[1]],[P1[0],y0+1.2,P1[1]],sg)}}
if(bk==='church'&&ar<10000){const th=Math.max(4.5,Math.min(9,h*.3)),gold=[.94,.82,.46];box(cx,h,cz,2.8,th,2.8,w);cyl(cx,cz,h+th*.72,h+th+3.4,1.95,0,rf,4,.785);const cy=h+th+2.9;box(cx,cy,cz,.42,3.5,.42,gold);box(cx,cy+2.45,cz,2.15,.46,.46,gold);
 if(churchDoor){const d=churchDoor,stone=[.72,.67,.57],woodDoor=[.29,.16,.08],woodLight=[.47,.29,.15],floorWood=[.38,.39,.41],pewWood=[.35,.22,.12],white=[.88,.85,.76];
 // Real opening in the front wall, with a stone frame and double doors folded open at the sides.
 const postOff=d.width/2,postY=2.55;box(d.x-d.ux*postOff,.02,d.z-d.uz*postOff,.2,postY,.28,stone,d.wallYaw);box(d.x+d.ux*postOff,.02,d.z+d.uz*postOff,.2,postY,.28,stone,d.wallYaw);box(d.x,postY-.14,d.z,d.width+.28,.22,.3,stone,d.wallYaw);
 const _sp=pos,_sc=col;pos=[];col=[];   // v118: everything below is the inside; it is stored, not drawn, until the door is opened
 // Warm wooden sanctuary floor follows the real church footprint.
 const floorTri=THREE.ShapeUtils.triangulateShape(pts.map(q=>new THREE.Vector2(q[0],q[1])),[]);floorTri.forEach(t3=>tri([pts[t3[0]][0],.055,pts[t3[0]][1]],[pts[t3[1]][0],.055,pts[t3[1]][1]],[pts[t3[2]][0],.055,pts[t3[2]][1]],floorWood));
 // Pews face the altar, leaving a clear central aisle.
 if(d.depth>8&&d.span>5){const rowRot=d.wallYaw,rowW=Math.max(1.15,Math.min(2.6,d.span*.28)),sideDist=Math.min(d.span*.27,Math.max(1.5,d.span*.25)),last=Math.max(3.4,d.depth-4.2),officeAlong=Math.min(Math.max(4.8,d.depth*.3),Math.max(4.8,d.depth-3.0)),officeSide=Math.min(Math.max(2.2,d.span*.32),Math.max(2.2,d.span*.5-1.55));
  for(let along=3.4;along<last;along+=2.15)for(const side of [-1,1]){if(side===1&&along>2.8&&along<officeAlong+2.4)continue;const px=d.x+d.inX*along+d.ux*side*sideDist,pz=d.z+d.inZ*along+d.uz*side*sideDist;box(px,.12,pz,rowW,.38,.62,pewWood,rowRot);box(px,.48,pz,rowW,.12,.13,woodLight,rowRot)}}
 // A dedicated church office sits beside the sanctuary entrance, with a desk, computer, chairs, storage, and a mission notice board.
 if(d.depth>8&&d.span>5){const oa=Math.min(Math.max(4.8,d.depth*.3),Math.max(4.8,d.depth-3.0)),os=Math.min(Math.max(2.2,d.span*.32),Math.max(2.2,d.span*.5-1.55)),pt=(along,side)=>[d.x+d.inX*along+d.ux*side,d.z+d.inZ*along+d.uz*side],o=pt(oa,os),sideYaw=Math.atan2(d.uz,d.ux),inYaw=Math.atan2(d.inZ,d.inX),rug=[.24,.19,.13],cabinet=[.3,.2,.12],screen=[.08,.12,.14],board=[.12,.22,.18],paper=[.88,.82,.64];
  box(o[0],.08,o[1],3.25,.08,4.2,rug,sideYaw);
  // Partial office partitions leave a broad opening toward the sanctuary aisle.
  let q=pt(oa+2.05,os);box(q[0],0,q[1],3.35,2.35,.16,w,sideYaw);q=pt(oa+1.0,os-1.62);box(q[0],0,q[1],2.15,2.15,.14,w,inYaw);
  // Mission desk and computer.
  q=pt(oa+.95,os+.05);box(q[0],.62,q[1],1.85,.16,.82,woodLight,sideYaw);for(const v of[-.72,.72]){let leg=pt(oa+.95,os+.05+v);box(leg[0],.0,leg[1],.12,.64,.12,cabinet,sideYaw)}
  q=pt(oa+1.18,os+.05);box(q[0],.82,q[1],.72,.48,.12,screen,sideYaw);box(q[0],1.07,q[1],.76,.055,.14,paper,sideYaw);q=pt(oa+.55,os-.65);box(q[0],.12,q[1],.65,.42,.62,pewWood,sideYaw);box(q[0],.5,q[1]-.18,.65,.12,.14,woodLight,sideYaw);
  // File cabinet and the large mission board on the back partition.
  q=pt(oa+1.92,os+.55);box(q[0],.05,q[1],.62,1.45,.72,cabinet,sideYaw);q=pt(oa+2.04,os);box(q[0],1.35,q[1],2.45,1.05,.12,board,sideYaw);q=pt(oa+2.04,os-.005);box(q[0],1.45,q[1],1.95,.68,.035,paper,sideYaw);for(let k=0;k<3;k++){q=pt(oa+1.83+k*.2,os-.045);box(q[0],1.42,q[1],.035,.48,.025,[.65,.35,.18],sideYaw)}
  // Cross and nameplate make the office easy to recognize.
  q=pt(oa+2.05,os+1.0);box(q[0],2.15,q[1],.16,.82,.12,gold,sideYaw);box(q[0],2.62,q[1],.62,.13,.12,gold,sideYaw);
 }
 // Altar and an interior cross at the far end of the sanctuary.
 const ad=Math.max(3.8,d.depth-2.5),ax=d.x+d.inX*ad,az=d.z+d.inZ*ad;box(ax,.12,az,2.35,.78,.9,woodLight,d.wallYaw);box(ax,.9,az,2.5,.1,1.02,white,d.wallYaw);const cxr=d.x+d.inX*Math.max(3.1,d.depth-1.05),czr=d.z+d.inZ*Math.max(3.1,d.depth-1.05);box(cxr,2.05,czr,.2,2.0,.22,gold,d.wallYaw);box(cxr,3.4,czr,1.12,.18,.22,gold,d.wallYaw);
 pl.ib={pos:pos,col:col};pos=_sp;col=_sc;
 }}

// ---- Category-specific detail pass (v2): oriented to the building's longest wall ("front"), low-poly props that make each place recognisable ----
const bw=Math.max(4,Math.min(36,Math.max(...xs)-Math.min(...xs))),bd=Math.max(4,Math.min(36,Math.max(...zs_)-Math.min(...zs_)));
let ei=0,el=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>el){el=l;ei=i}}
if(fr&&pl.fe>=0){ei=pl.fe;el=Math.hypot(pts[(ei+1)%n][0]-pts[ei][0],pts[(ei+1)%n][1]-pts[ei][1])}
const EA=pts[ei],EB=pts[(ei+1)%n],fl=Math.max(el,2),fux=(EB[0]-EA[0])/fl,fuz=(EB[1]-EA[1])/fl,fmx=(EA[0]+EB[0])/2,fmz=(EA[1]+EB[1])/2;let fox=fuz,foz=-fux;if(fox*(fmx-cx)+foz*(fmz-cz)<0){fox=-fox;foz=-foz}
const yaw=Math.atan2(fuz,fux),F=(s,d)=>[fmx+fux*s+fox*d,fmz+foz*d+fuz*s];
const FB=(s,d,y,sx,sy,sd,c)=>{const p=F(s,d);if(onRd(p[0],p[1],.5))return;box(p[0],y,p[1],sx,sy,sd,c,yaw)};                       // box on the front frame: sx along wall, sd outward
const FQ=(s0,s1,y0,y1,c,d)=>{d=d||.07;const a=F(s0,d),b=F(s1,d);quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],c)};   // vertical panel on the wall
const FC=(s,d,y0,y1,r0,r1,c,sg)=>{const p=F(s,d);if(onRd(p[0],p[1],.5))return;cyl(p[0],p[1],y0,y1,r0,r1,c,sg||8)};
const RB=(dx,dz,y,sx,sy,sz,c)=>box(cx+dx,y,cz+dz,sx,sy,sz,c,yaw);                                      // box on the roof around centre
const signCol=lb[3]||[.2,.35,.55],white=[.93,.93,.9],dark=[.14,.16,.18],metal=[.5,.52,.55],green=[.18,.45,.22],red=[.82,.14,.1],glass=[.2,.36,.5],asph=[.2,.2,.22],yel=[.95,.8,.15],blue=[.15,.3,.7],tire=[.1,.1,.11];
const fw=Math.min(fl*.46,20);
const car=(s,d,c,yw)=>{const p=F(s,d),r=yaw+(yw||0);if(onRd(p[0],p[1],1.5)||inLot(p[0],p[1]))return;box(p[0],.3,p[1],4.2,.75,1.9,c,r);box(p[0],1.05,p[1],2.3,.6,1.75,[.5,.65,.78],r)};
const truck=(s,d,c,cab,yw)=>{const p=F(s,d),r=yaw+(yw||0),ca=Math.cos(r),sa=Math.sin(r);if(onRd(p[0],p[1],2)||onRd(p[0]+ca*4,p[1]+sa*4,1.5)||inLot(p[0],p[1]))return;box(p[0],.45,p[1],6,2.6,2.3,c,r);box(p[0]+ca*3.9,.45,p[1]+sa*3.9,1.8,1.8,2.2,cab,r);box(p[0]+ca*4.1,1.5,p[1]+sa*4.1,.5,.7,2.0,[.55,.7,.8],r)};
const vbus=(s,d,c)=>{const p=F(s,d);if(onRd(p[0],p[1],5)||inLot(p[0],p[1]))return;box(p[0],.5,p[1],9,2.5,2.4,c,yaw);for(let j=-3;j<=3;j++){const q=F(s+j*1.15,d+1.22);box(q[0],1.5,q[1],.8,.7,.05,[.2,.3,.4],yaw)}box(p[0],3.0,p[1],8.8,.1,2.3,[.25,.25,.25],yaw)};
const lot=(s0,s1,d0,d1,n_)=>{const sw=s1-s0,dd=d1-d0,p=F((s0+s1)/2,(d0+d1)/2);for(const [ss,dq] of[[s0,d0],[s1,d0],[s0,d1],[s1,d1],[(s0+s1)/2,d0],[(s0+s1)/2,d1]]){const q=F(ss,dq);if(onRd(q[0],q[1],.8)||inLot(q[0],q[1]))return}if(inLot(p[0],p[1]))return;box(p[0],0,p[1],sw,.07,dd,asph,yaw);for(let k=0;k<=n_;k++){const q=F(s0+sw*k/n_,(d0+d1)/2);box(q[0],.07,q[1],.12,.02,dd*.7,white,yaw)}};
const cars=(s0,d,k,sp)=>{const cc=[[.7,.12,.1],[.15,.25,.6],[.85,.85,.85],[.15,.15,.17],[.55,.55,.58],[.2,.45,.3]];for(let j=0;j<k;j++)if(hs(id+j*7)>.35)car(s0+j*sp,d,cc[Math.floor(hs(id+j*3)*6)],1.5708)};
const awning=(c,c2,hh,dp)=>{hh=hh||3.1;dp=dp||1.5;const sw=fw*2*.85;for(let k=0;k<8;k++){FB(-sw/2+(k+.5)*sw/8,dp/2,hh,sw/8,.12,dp,k%2?c2:c)}};
const store=(c,c2,dr)=>{if(pl.fd&&fw*.9>1.2){FQ(-fw*.9,-.8,.5,2.7,glass);FQ(.8,fw*.9,.5,2.7,glass);FQ(-.75,.75,0,2.4,dark,.09)}else{FQ(-fw*.9,fw*.9,.5,2.7,glass);FQ(-.9,.9,0,2.4,dark,.09)}if(c)awning(c,c2||white)};
const ribbons=(gap,wc,ww)=>{const hh=Math.min(h,60);for(let y=1.4;y<hh-1;y+=gap)FQ(-fl*.42,fl*.42,y,y+(gap>3?1.5:1.1),wc||glass)};
const pole=(s,d,hg,pw,ph,c,c2)=>{FC(s,d,0,hg,.22,.22,metal,6);FB(s,d,hg,pw,ph,.5,c);if(c2)FB(s,d+.28,hg+ph*.25,pw*.8,ph*.5,.1,c2)};
const flag=(s,d,hg)=>{FC(s,d,0,hg||9,.1,.1,metal,5);FB(s+.9,d,(hg||9)-1.6,1.8,1.1,.05,[.75,.12,.15]);FB(s+.9,d+.02,(hg||9)-1.0,1.8,.3,.05,white)};
const door=(c)=>FQ(-.9,.9,0,2.3,c||dark,.09);
const roofSign=(c)=>{RB(0,0,h,Math.min(7,bw*.6),1.4,.5,c)};
const tree=(s,d)=>{FC(s,d,0,1.6,.18,.18,[.35,.22,.12],5);FC(s,d,1.3,3.8,1.4,.1,[.15,.42,.2],6)};
const tankc=[.82,.84,.86];

if(bk==='fuel'){let rc=0;for(let q=2;q<=16;q++){const p_=F(0,q);if(onRd(p_[0],p_[1],1.2)){rc=q;break}}   // v118: the shop front looks at the road; if the road is close, squeeze the forecourt in front of the shop
 const kf=rc?Math.max(.35,Math.min(1,(rc-1.6)/11.5)):1,Dd=v=>v*kf,cw=Math.min(14,Math.max(8,fl*.9));FB(0,Dd(7),4.3,cw,.45,Dd(7),signCol);FB(0,Dd(7),4.75,cw,.1,Dd(7.1),white);for(const sx of[-cw*.4,cw*.4])for(const dd of[4.6,9.4])FB(sx,Dd(dd),0,.35,4.3,.35,metal);
 for(let j=-1;j<=1;j+=2)for(let k=0;k<2;k++)FB(j*cw*.22,Dd(7),0,.9,1.35,.55,k?red:white),FB(j*cw*.22,Dd(7),1.35,.9,.4,.6,dark);FB(-cw*.22+.02,Dd(7),1.5,.1,.1,.1,signCol);
 pole(fl*.45,rc?Math.max(1.8,Math.min(Dd(10.5),rc-1.8)):10.5,7.5,2.6,2.6,signCol,yel);FB(0,12,0,0,0,0,dark);store(signCol,white);ribbons(99);FB(0,Math.max(1,Dd(1.5)),0,fl*.8,.08,Math.max(1.6,Dd(3)),[.55,.55,.55])}
if(bk==='conv'){store(signCol,white);pole(fl*.4,5,6,1.8,1.8,signCol,white);FB(-fw*.6,.7,0,1.6,1.1,.6,[.7,.85,.95]);FB(fw*.6,.7,0,1.2,.8,.6,[.2,.25,.3]);lot(-fw,fw,3,8,4);cars(-fw*.7,5.6,3,fw*.7)}
if(bk==='groc'||bk==='shop'||bk==='mall'||bk==='strip'||bk==='hard'||bk==='pharm'){store(signCol,white);
 FB(0,.3,3.4,Math.min(10,fw*1.2),.3,.8,[.6,.58,.55]);lot(-fw,fw,3,9,Math.round(fw/1.4));cars(-fw*.8,6,5,fw*.4);
 for(let j=-1;j<=1;j++)FB(j*1.4-fw*.5,.5,1,1.0,.8,.7,metal);
 if(bk==='groc'){pole(fl*.45,10,8,4,2.2,signCol,[.95,.95,.6]);RB(0,0,h,Math.min(8,bw*.6),.9,.5,signCol);FB(fw*.55,.9,2.6,.5,.3,.1,red)}
 if(bk==='mall'){FB(0,.5,2.5,10,.1,.1,white);FB(0,3.5,0,9,5,4,[.5,.65,.8]);FB(0,3.5,5,9.2,.3,4.2,signCol);RB(0,0,h,8,2.5,.6,signCol);RB(-bw*.3,-bd*.2,h,5,1.4,5,[.45,.45,.48])}
 if(bk==='strip'){for(let j=-2;j<=2;j++)FB(j*fw*.4,.12,0,.12,3.4,.5,dark);for(let k=0;k<3;k++)FB(-fw*.6+k*fw*.6,.95,3.5,fw*.5,.8,.1,[[.8,.2,.2],[.2,.5,.8],[.9,.7,.15]][k])}
 if(bk==='hard'){for(let k=0;k<3;k++)FB(-fw*.6+k*1.8,-1,3.2,1.6,.9,4.2,[.55,.38,.2]);FB(fw*.6,.4,5,3.5,1.3,2,[.35,.35,.4]);FB(fw*.55,2.2,5,.3,.9,.3,red);RB(0,0,h,5,1.1,.5,[.9,.5,.1])}
 if(bk==='pharm'){pole(fl*.4,5,6.5,2,2,white);FB(fl*.4,5.3,6.6,1.5,.5,.1,green);FB(fl*.4,5.3,6.9,.5,1.5,.1,green);FB(-fl*.2,.9,.4,3,.1,.4,white);RB(0,0,h,.9,1.9,.5,green);RB(0,0,h+.7,2,.5,.5,green)}}
if(bk==='fast'||bk==='food'||bk==='coffee'||bk==='diner'){store(bk==='food'?null:signCol,white);
 if(bk==='fast'){FB(0,1.4,h+.0,0,0,0,red);RB(0,0,h,bw*.9,.5,.5,red);RB(0,0,h+.5,bw*.9,.25,.5,yel);
  // giant burger pole sign
  const sp=fl*.42;FC(sp,7.5,0,6.5,.25,.25,metal,6);FC(sp,7.5,6.5,7.2,1.6,1.6,[.85,.6,.25],10);FC(sp,7.5,7.2,7.5,1.7,1.7,[.3,.7,.2],10);FC(sp,7.5,7.5,8.0,1.65,1.65,[.5,.22,.12],10);FC(sp,7.5,8.0,8.6,1.6,1.3,[.85,.6,.25],10);
  // drive-thru lane with window, menu board and order speaker
  FB(0,6,0,fl*.9,.07,3.2,[.15,.15,.17]);FB(fl*.5,6.2,2.6,.5,.4,.1,white);FB(fl*.1,.5,0,1.8,2.2,.35,yel);FB(fl*.1,3.2,0,1.0,2.1,.3,[.25,.2,.15]);FB(fl*.1,3.2,2.0,1.6,1.1,.1,[.9,.5,.15]);
  car(-fl*.2,6,[.7,.12,.1]);cars(-fw*.8,10,3,fw*.55);FB(-fw*.5,.7,0,3.4,1.0,.4,[.55,.35,.2])}
 if(bk==='food'){awning([.8,.2,.15],white,3.1,1.4);for(let j=-1;j<=1;j+=2){FC(j*fw*.5,3.2,.0,.75,.06,.06,metal,4);FB(j*fw*.5,3.2,.75,.9,.06,.9,white);FC(j*fw*.5,3.2,.75,2.6,.05,.05,metal,4);FC(j*fw*.5,3.2,2.3,2.9,1.2,.1,[.8,.25,.2],6)}RB(bw*.2,-bd*.1,h,1.2,2.2,1.2,[.5,.5,.52])}
 if(bk==='coffee'){FB(-fw*.5,3,0,.35,.35,.35,[.35,.18,.1]);for(let j=0;j<2;j++){FC(-fw*.6+j*3,3.4,0,.8,.45,.45,metal,6);FB(-fw*.6+j*3,3.4,.8,1.1,.06,1.1,[.4,.25,.15])}
  pole(fl*.4,4.5,5,1.6,1.8,white);FC(fl*.4,4.8,5.1,6.5,.7,.9,[.9,.9,.88],8);FC(fl*.4,4.8,6.5,6.8,.8,.8,[.35,.18,.1],8);FB(0,.4,.2,4,.1,.4,[.4,.25,.15])}
 if(bk==='diner'){FQ(-fl*.46,fl*.46,2.8,3.5,red);FQ(-fl*.46,fl*.46,3.5,3.8,white);FQ(-fl*.46,fl*.46,.1,.45,[.78,.8,.82]);pole(fl*.4,6,7.5,3,1.4,red,white);FB(0,.3,.1,0,0,0,dark);RB(0,0,h,Math.min(6,bw*.6),1.8,.4,[.82,.1,.12]);for(let j=-1;j<=1;j++)FB(j*1.5,3.5,.2,.6,.9,.6,red)}
 if(bk==='food'||bk==='diner')cars(-fw*.7,9,3,fw*.7)}
if(bk==='bank'){for(let j=-2;j<=2;j++){FC(j*fw*.35,1.6,0,h*.75,.45,.45,white,8)}FB(0,1.6,h*.75,fw*1.6,.7,2.6,[.72,.72,.68]);FB(0,.1,0,fw*1.7,.4,.5,[.65,.65,.62]);for(let j=0;j<4;j++)FB(0,-.2-j*.1,.1,fw*1.8-j*.5,.2,3-j*.2,[.7,.7,.66]);
 FB(fw*.7,2.2,0,.9,1.9,.7,[.35,.37,.42]);FB(fw*.7,2.2,1.2,.6,.4,.08,[.3,.9,.4]);pole(fl*.45,5,6.5,2.2,1,[.1,.28,.55],white);RB(0,0,h,2.5,1.3,2.5,[.6,.6,.58]);door([.3,.2,.1])}
if(bk==='hosp'||bk==='clin'){const big=bk==='hosp';ribbons(big?3.4:99,[.28,.46,.62]);
 const rc=Math.min(bw,bd)*.28,rr=Math.max(1.6,Math.min(5,rc));RB(0,0,h,rr*2.6,.12,rr*.9,red);RB(0,0,h,rr*.9,.14,rr*2.6,red);
 FB(0,3.2,3.6,fw*1.2,.4,6.5,white);FB(0,1.5,3.1,fw*1.2,.4,.1,red);FB(-fw*.5,3,0,.4,3.6,.4,white);FB(fw*.5,3,0,.4,3.6,.4,white);FB(0,.1,0,fw*1.2,.1,6.5,[.45,.45,.45]);
 FB(0,1.4,0,2.6,2.4,.3,[.4,.62,.8]);
 if(big){// helipad
  const hx=bw*.22,hz=-bd*.18;RB(hx,hz,h,7,.25,7,[.2,.2,.22]);RB(hx,hz,h+.25,5.4,.04,.5,white);RB(hx-1.8,hz,h+.25,.5,.04,3.6,white);RB(hx+1.8,hz,h+.25,.5,.04,3.6,white);RB(-bw*.25,bd*.2,h,2.6,2.2,2.6,[.55,.55,.58]);
  // emergency bay with ambulance
  FB(fw*.9,5,0,6,3.4,.3,[.8,.15,.12]);FB(fw*.9,5,3.4,7,.3,7,white);truck(fw*.9+1.6,6,white,white,1.5708);FB(fw*.9+1.6,6.3,2.9,3.2,.15,.1,red);FB(fw*.9+1.6,6.3,3.2,.5,.2,.5,[.9,.15,.1])
  FB(-fw*.9,.2,0,.5,6,.5,metal);lot(-fw,fw*.4,12,18,6)}
 else{cars(-fw*.5,9,3,fw*.6);FB(0,.2,0,1,1,1,white);pole(fl*.4,5,5.5,1.8,1.8,white,red)}
 if(big)for(let j=-1;j<=1;j++)cars(-fw*.6,13,3,fw*.6)}
if(bk==='pol'){FQ(-fl*.46,fl*.46,2.4,3.1,[.1,.2,.55]);FQ(-fl*.46,fl*.46,3.1,3.3,white);FB(0,2.5,0,fw*.9,.15,2.6,[.2,.2,.24]);FB(0,.1,0,fw*.9,3.4,.4,[.62,.62,.66]);FB(-fw*.6,1,0,.15,2.8,.15,[.15,.2,.45]);FB(fw*.6,1,0,.15,2.8,.15,[.15,.2,.45]);
 door([.15,.2,.45]);flag(fw*.9,3,10);RB(0,0,h,3,1.2,.6,[.1,.22,.6]);RB(bw*.2,0,h+1.2,.9,.9,.9,[.85,.1,.1]);RB(-bw*.3,0,h,.3,6,.3,metal);
 for(let j=0;j<2;j++){const p=F(-fw*.4+j*5.5,8);if(onRd(p[0],p[1],1.5))continue;box(p[0],.3,p[1],4.4,.8,1.9,j?white:[.1,.1,.12],yaw+1.5);box(p[0],1.05,p[1],2.4,.6,1.7,[.4,.55,.7],yaw+1.5);box(p[0],1.6,p[1],1.3,.18,.45,[.2,.3,.95],yaw+1.5)}
 lot(-fw,fw,4,12,6)}
if(bk==='fire'){for(let j=-1;j<=1;j++){FQ(-fw*.8+(j+1)*fw*.8,-fw*.8+(j+1)*fw*.8+fw*.62,.0,3.6,[.75,.75,.78],.08);FQ(-fw*.8+(j+1)*fw*.8,-fw*.8+(j+1)*fw*.8+fw*.62,3.6,3.7,red,.09)}
 FQ(-fl*.46,fl*.46,h-1.6,h-.4,red);const tp=F(fl*.38,-bd*.0),tx=cx+fux*fl*.32,tz=cz+fuz*fl*.32;box(tx,h,tz,2.6,9,2.6,[.72,.28,.22],yaw);box(tx,h+9,tz,3,.5,3,[.3,.3,.33],yaw);cyl(tx,tz,h+9.5,h+11.5,1.8,0,[.35,.3,.3],4,.785);
 truck(-fw*.4,8,[.82,.12,.1],[.82,.12,.1],1.5708);FB(-fw*.4,8,2.9,5.2,.18,.5,[.8,.8,.82]);FB(-fw*.4,8,3.2,.5,.2,.5,[.95,.1,.1]);FB(fw*.45,3.5,0,1.1,.7,1.1,[.85,.1,.1]);FB(fw*.45,3.5,.7,.3,.5,.3,[.85,.1,.1]);lot(-fw,fw,3,10,0);FB(fw*.9,3,0,.2,6,.2,metal);flag(-fw*.95,3,8)}
if(bk==='jail'){ribbons(3.2,[.25,.28,.3],.5);for(const [sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const tx=cx+sx*bw*.5,tz=cz+sz*bd*.5;box(tx,0,tz,2,9,2,[.5,.5,.5]);box(tx,9,tz,3.2,1.5,3.2,[.35,.4,.4]);box(tx,10.5,tz,3.6,.3,3.6,[.28,.28,.3])}
 FQ(-fl*.46,fl*.46,h-.5,h+1.5,[.35,.35,.35],.2);for(let j=-4;j<=4;j++)FB(j*fw*.2,.1,0,.1,2.7,.15,metal);FB(0,1,0,2.6,2.6,.5,[.18,.2,.22])}
if(bk==='school'||bk==='univ'){const un=bk==='univ';ribbons(3.3,[.35,.5,.65]);
 FB(0,2.5,0,fw*.7,.4,5,[.82,.8,.74]);for(const j of[-1,1])FB(j*fw*.3,3,0,.5,3.6,.5,white);FB(0,.1,0,fw*.5,.12,2,[.62,.62,.6]);
 flag(fw*.75,4,un?13:10);
 if(un){const tx=cx,tz=cz;box(tx,h,tz,4,11,4,[.7,.5,.4],yaw);box(tx,h+11,tz,4.6,.5,4.6,[.45,.45,.5],yaw);cyl(tx,tz,h+11.5,h+16,2.8,0,[.3,.4,.45],4,.785);const cp=FB;FB(0,.2,0,0,0,0,white);FB(0,5.7,h+6,0,0,0,white)}
 else{FB(-fw*.6,8,0,9,2.5,2.4,[.95,.75,.1]);for(let j=-3;j<=3;j++)FB(-fw*.6+j*1.15,9.22,1.5,.8,.7,.05,[.2,.3,.4]);FB(fw*.4,9,0,.15,1.6,.15,metal);FB(fw*.4+1.2,9,0,.15,1.6,.15,metal);FB(fw*.4+.6,9,1.6,1.6,.08,.15,metal);FB(fw*.4,12,0,1.1,.5,1.1,red);FB(fw*.4,12,.5,1.3,.1,1.3,[.9,.3,.2]);RB(0,0,h,1.2,1.8,1.2,[.78,.7,.55]);RB(0,0,h+1.8,1.5,.3,1.5,[.4,.2,.15])}
 for(let j=-1;j<=1;j++)tree(j*fw*.7,-1.0+8)}
if(bk==='gov'){for(let j=-3;j<=3;j++)FC(j*fw*.28,2.2,0,h*.8,.5,.5,white,8);FB(0,2.2,h*.8,fw*1.8,.7,3,[.8,.78,.72]);for(let k=0;k<4;k++)FB(0,-.3-k*.2,.1,fw*1.8-k*.6,.25,3.6-k*.4,[.78,.76,.7]);
 box(cx,h,cz,6,2.2,6,[.82,.8,.74],yaw);cyl(cx,cz,h+2.2,h+5.5,3,2.8,[.88,.88,.9],12);cyl(cx,cz,h+5.5,h+8,2.8,0,[.35,.5,.58],12);box(cx,h+8,cz,.15,2.2,.15,metal);flag(-fw*.95,6,9);flag(fw*.95,6,9);door()}
if(bk==='post'){store(null);for(let j=0;j<2;j++)FB(-fw*.6+j*1.3,3,0,.9,1.45,.7,blue),FB(-fw*.6+j*1.3,3,1.45,1.0,.15,.8,[.1,.2,.5]);truck(fw*.35,7.5,white,white,1.5708);FB(fw*.35,7.5,.7,5.6,.4,.1,blue);flag(fw*.9,3,8);FB(0,2.4,3.3,fw*.5,.7,.15,[.12,.25,.6]);FB(0,2.5,3.5,fw*.4,.35,.1,white);FB(0,.1,0,0,0,0,dark)}
if(bk==='ware'||bk==='fact'){const dk=Math.max(2,Math.floor(fl/9));for(let j=0;j<dk;j++){const s=-fl*.4+j*fl*.8/Math.max(1,dk-1)*(dk>1?1:0);FQ(s-1.6,s+1.6,.9,3.7,[.55,.58,.62],.08);FB(s,.5,0,3.3,.4,1.4,[.4,.4,.42]);if(j%2==0)truck(s,7,white,[.2,.35,.7],1.5708)}RB(bw*.2,bd*.1,h,2,1.6,2,metal);RB(-bw*.2,-bd*.1,h,2.4,1.1,2.4,metal);
 if(bk==='fact'){for(let j=0;j<2;j++){const sx=cx+(j?bw*.3:-bw*.3),sz=cz;cyl(sx,sz,h,h+16+j*5,1.6,1.1,[.55,.35,.3],10);cyl(sx,sz,h+16+j*5,h+17+j*5,1.1,1.2,[.9,.1,.1],10)}cyl(cx,cz-bd*.35,0,6,2.4,2.4,tankc,12);cyl(cx,cz-bd*.35,6,6.6,2.4,0,tankc,12)}
 else{FQ(-fl*.46,fl*.46,h-.5,h-.1,[.4,.4,.42],.1);lot(-fw,fw,10,16,0)}}
if(bk==='power'){for(const sx of[-1,1]){const ax=cx+sx*Math.min(bw*.25,8);cyl(ax,cz,h,h+22,5,3.4,[.7,.7,.72],14);cyl(ax,cz,h+22,h+22.5,3.4,3.6,[.45,.45,.48],14)}cyl(cx,cz-bd*.35,h,h+30,1.2,.9,[.5,.25,.2],8);cyl(cx,cz-bd*.35,h+26,h+27,.95,1,red,8);for(let j=-2;j<=2;j++){FB(j*fw*.35,5,0,2,2.2,1.6,[.35,.38,.4]);FB(j*fw*.35,5,2.2,.3,1.4,.3,[.8,.8,.2])}for(let j=0;j<2;j++)FB(-fw*.5+j*fw,9,0,.5,9,.5,metal),FB(-fw*.5+j*fw,9,8,5,.4,.4,metal)}
if(bk==='mil'||bk==='bunk'){const cam=[.28,.34,.24];if(bk==='mil'){ribbons(99);flag(fw*.8,4,11);truck(-fw*.4,7,[.3,.36,.25],[.3,.36,.25],1.5708);FB(fw*.2,6,0,4,1.4,2.4,[.3,.34,.26]);FB(fw*.2,6,1.4,1.8,.6,.4,[.25,.3,.22]);FB(fw*.2+.9,6.4,1.7,2.5,.2,.2,[.2,.22,.2]);for(let j=-3;j<=3;j++)FB(j*.9-fw*.6,3,0,.8,.55,.5,[.6,.5,.35]);RB(0,0,h,Math.min(bw*.6,5),2.5,.3,[.25,.3,.22]);FB(fw*.95,3,0,2,2.6,2,[.45,.5,.4])}
 else{FB(0,.2,0,fw,1.8,2,[.35,.36,.34]);FQ(-1.2,1.2,.2,1.8,[.1,.1,.1],.09);for(let j=-2;j<=2;j++)FB(j*1.3,3,0,.8,.7,.8,[.55,.48,.35])}}
if(bk==='air'){FB(0,3,0,fl*.6,2.6,2.2,[.5,.55,.62]);FQ(-fl*.46,fl*.46,1,h-1,[.2,.4,.55]);const tx=cx+fux*bw*.3,tz=cz+fuz*bw*.3;cyl(tx,tz,h,h+22,1.6,1.3,[.85,.85,.88],10);cyl(tx,tz,h+22,h+25,3.2,3.6,[.25,.5,.65],10);cyl(tx,tz,h+25,h+26,3.7,3.7,[.4,.4,.45],10);cyl(tx,tz,h+26,h+29,.2,.05,red,5);
 const p=F(0,22);const ca=Math.cos(yaw),sa=Math.sin(yaw);if(!onRd(p[0],p[1],10)){box(p[0],1.5,p[1],16,2.2,2.6,white,yaw);box(p[0]-ca*7,1.4,p[1]-sa*7,.4,.7,.4,[.3,.4,.7],yaw);box(p[0],1.7,p[1],2.4,.2,16,[.85,.85,.9],yaw);box(p[0]-ca*7.6,1.5,p[1]-sa*7.6,1.4,3,.2,[.2,.35,.7],yaw)}}
if(bk==='rail'){FB(0,3.5,3.8,fl*.8,.4,6,[.45,.38,.34]);for(let j=-2;j<=2;j++)FB(j*fl*.18,5.5,0,.3,3.8,.3,metal);FB(0,.1,0,fl*.8,.4,6.5,[.55,.55,.52]);const tx=cx+fux*bw*.3,tz=cz+fuz*bw*.3;box(tx,h,tz,2.2,6,2.2,[.7,.6,.5]);box(tx,h+4,tz,2.4,2.4,.15,white);cyl(tx,tz,h+6,h+9,1.8,0,[.35,.3,.28],4,.785);
 for(let j=0;j<3;j++)FB(-fl*.2+j*7.2,14,.45,7,2.8,2.7,j?[.25,.4,.65]:[.7,.15,.12]);FB(0,14,.1,fl*.7,.1,.3,metal);FB(0,17,.1,fl*.7,.1,.3,metal);FB(0,11,0,fl*.7,.08,3.5,[.42,.4,.38])}
if(bk==='bus'){FB(0,4,3.6,fl*.7,.35,5,[.3,.35,.4]);for(let j=-2;j<=2;j++)FB(j*fl*.17,5.5,0,.25,3.6,.25,metal);vbus(-fw*.4,11,[.2,.4,.7]);vbus(fw*.35,11,[.85,.85,.88]);FB(0,.9,0,0,0,0,white);pole(fl*.4,2.5,4,1.6,.9,blue,white)}
if(bk==='park'){for(let y=2.9;y<h-.5;y+=3)FQ(-fl*.46,fl*.46,y,y+.35,[.45,.45,.45],.12);for(let y=.4;y<h-2;y+=3)for(let j=-3;j<=3;j++)if(hs(id+j*13+Math.floor(y))>.4)FB(j*fl*.12,.12,y,2,.9,.2,[[.7,.1,.1],[.2,.3,.6],[.8,.8,.8],[.2,.2,.2]][Math.abs(j+Math.floor(y))%4]);RB(-bw*.25,bd*.2,h,3,2.4,3,[.5,.5,.52]);RB(0,0,h,Math.min(6,bw*.5),1.5,.4,[.1,.3,.7]);FB(fl*.4,2,0,.3,1.5,.3,yel);FB(fl*.4,2,1.5,2.5,.12,.12,[.9,.9,.2])}
if(bk==='arena'||bk==='sports'){const big=bk==='arena';for(const [sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const tx=cx+sx*bw*.42,tz=cz+sz*bd*.42,th=big?24:14;box(tx,0,tz,.8,th,.8,metal);box(tx,th,tz,3.6,1.6,.6,[1,1,.8],yaw);box(tx,th+.2,tz,.3,.3,.3,white)}
 if(big){box(cx,h-.3,cz,bw*.6,.4,bd*.6,[.2,.55,.25]);box(cx,h-.2,cz,bw*.62,.12,.4,white);FB(0,5,0,fw*1.1,3.2,3,signCol);FQ(-fl*.46,fl*.46,2,5,[.55,.6,.7],.12);for(let y=6;y<h;y+=3.3)FQ(-fl*.46,fl*.46,y,y+1.4,[.4,.45,.6])}
 else{FB(0,6,0,.3,3,.3,metal);FB(0,6,3,.3,.3,3,metal);FB(0,-6,0,.3,3,.3,metal);FB(0,-6,3,.3,.3,3,metal);RB(0,0,h,Math.min(bw*.5,10),.2,Math.min(bd*.5,8),[.2,.55,.25]);store(signCol)}}
if(bk==='hotel'||bk==='motel'){ribbons(bk==='hotel'?3.2:99,[.3,.45,.6]);FB(0,3.5,3.8,fw*1.1,.4,7,signCol);FB(-fw*.5,3.5,0,.4,3.8,.4,white);FB(fw*.5,3.5,0,.4,3.8,.4,white);FB(0,1.5,.1,fw*.8,.1,2.8,[.5,.1,.1]);
 if(bk==='hotel'){RB(0,0,h,Math.min(8,bw*.6),2.2,.6,signCol);RB(-bw*.25,0,h,3,1.4,3,[.5,.5,.52]);lot(-fw,fw,12,18,5);cars(-fw*.8,15,4,fw*.5)}
 else{for(let j=-3;j<=3;j++){FQ(j*fl*.12-.7,j*fl*.12+.7,0,2.2,[.45,.2,.15],.1);FB(j*fl*.12+1,.3,0,.7,.08,.7,white)}pole(fl*.42,7,7.5,2.6,2.2,signCol,[.95,.9,.4]);const pq=F(-fl*.2,14);if(!onRd(pq[0],pq[1],5))box(pq[0],.02,pq[1],9,.3,5,[.35,.65,.85],yaw);cars(-fw*.5,9,3,fw*.5)}}
if(bk==='apt'||bk==='town'){const bal=bk==='apt';if(bal){for(let y=3.6;y<Math.min(h,40)-1;y+=3.3)for(let j=-3;j<=3;j++){FB(j*fl*.13,y,0,2,.15,1.1,[.7,.7,.72]);FB(j*fl*.13,y+.15,.05,2,.8,.05,[.3,.4,.5]);FQ(j*fl*.13-.7,j*fl*.13+.7,y+.5,y+2.2,glass,.12)}FB(0,.9,0,2.2,2.2,.4,[.3,.35,.4])}
 else{for(let j=-2;j<=2;j++){FQ(j*fl*.17-.6,j*fl*.17+.6,0,2.3,[.35,.2,.12],.09);FB(j*fl*.17,.2,0,1.6,.2,1.2,[.6,.58,.55]);FQ(j*fl*.17-.9,j*fl*.17-.4,1.2,2.4,glass,.08);FQ(j*fl*.17+.4,j*fl*.17+.9,1.2,2.4,glass,.08);FB(j*fl*.17,1.4,0,.5,1.0,.5,[.2,.4,.2])}}
 if(bal){lot(-fw,fw,5,11,5);cars(-fw*.8,8,4,fw*.55)}}
if(bk==='office'||bk==='sky'){ribbons(bk==='sky'?3.6:3.3,[.18,.34,.5]);FB(0,3.5,3.4,fw*.8,.35,5,[.45,.5,.55]);FB(-fw*.3,3.5,0,.4,3.4,.4,metal);FB(fw*.3,3.5,0,.4,3.4,.4,metal);FQ(-fw*.5,fw*.5,.1,3.3,[.15,.3,.45],.1);
 RB(bw*.15,-bd*.1,h,bw*.35,2.4,bd*.35,[.55,.55,.58]);RB(-bw*.2,bd*.1,h,2,1.4,2,[.5,.5,.52]);if(bk==='sky'||h>60){RB(0,0,h,.3,Math.min(30,h*.2)+8,.3,metal);RB(0,0,h+Math.min(30,h*.2)+7,.4,1,.4,red)}}
if(bk==='house'||bk==='mobile'){const hm=bk==='house';door([.32,.18,.1]);FB(0,.15,0,1.6,.25,1.6,[.6,.58,.55]);FQ(-fl*.28-.7,-fl*.28+.7,1.1,2.2,[.45,.62,.75],.08);
 if(hm){FB(fl*.3,.1,0,3,.05,0,white);FB(fl*.3,3.5,0,fl*.33,2.4,.2,[.9,.9,.88]);FQ(fl*.3-1.4,fl*.3+1.4,0,2.3,[.8,.8,.78],.1);FB(fl*.3,8.5,.1,3,.05,6,[.35,.35,.37]);RB(bw*.25,-bd*.1,h+1.2,.8,2,.8,[.55,.3,.25]);tree(-fl*.38,5);if(hs(id+4)>.5)car(fl*.3,9,[.4,.4,.45],1.5708)}
 else{FQ(-fl*.46,fl*.46,0,.7,[.4,.4,.38],.1);FB(fl*.2,.2,0,3,.5,2,[.55,.45,.35])}}
if(bk==='barn'){FQ(-2,2,0,h*.7,[.9,.88,.8],.1);FQ(-2,0,0,h*.7,[.5,.12,.1],.12);FB(0,0,h*.7,.2,.2,.2,white);const sx=cx+fux*bw*.45,sz=cz+fuz*bw*.45;cyl(sx,sz,0,h*1.5,2.1,2.1,[.72,.72,.7],10);cyl(sx,sz,h*1.5,h*1.5+1.8,2.1,0,[.35,.4,.45],10);for(let j=0;j<3;j++)FB(-fw*.5+j*1.6,2.5,0,1.5,1.2,1.5,[.85,.72,.3])}
if(bk==='library'||bk==='community'){const lb_=bk==='library';for(let j=-2;j<=2;j++)FC(j*fw*.3,1.6,0,Math.min(h*.7,5),.35,.35,white,8);FB(0,1.6,Math.min(h*.7,5),fw*1.4,.6,2.6,[.7,.65,.6]);ribbons(3.6,[.3,.45,.6]);FB(0,.1,0,fw*1.4,.3,3,[.65,.62,.58]);if(lb_){FB(fw*.7,6,0,.2,1.2,.2,metal);FB(fw*.7,6,1.2,1.8,1,.2,[.55,.3,.15]);FB(fw*.7+.1,6.05,1.5,1.5,.1,.1,white);RB(0,0,h,1.5,1.6,1.5,[.55,.4,.3])}else{FB(-fw*.5,6,0,3,1.3,2,[.7,.2,.2]);FB(fw*.5,6,0,.2,2,.2,metal);FB(fw*.5,6,2,2,1,.2,[.2,.5,.35])}tree(-fw*.8,6);tree(fw*.8,6)}
if(bk==='gym'){store(signCol,white);for(let j=-1;j<=1;j+=2){FC(j*1.2+fl*.35,3,.1,.8,.35,.35,[.15,.15,.18],8);FC(j*1.2+fl*.35,3,.8,2.2,.1,.1,metal,6)}RB(0,0,h,Math.min(6,bw*.5),1.6,.4,signCol);FB(fl*.35,3.8,.1,2.8,.2,.2,metal);FB(fl*.35+1.6,3.8,.0,.7,.9,.7,[.2,.2,.24]);FB(fl*.35-1.6,3.8,.0,.7,.9,.7,[.2,.2,.24]);lot(-fw,fw*.4,7,13,4)}
if(bk==='cinema'){FB(0,3.2,3.8,fw*1.1,.2,5,signCol);FB(0,1.6,3.5,fw*1.1,1.2,.15,[.12,.12,.15]);for(let j=-4;j<=4;j++)FB(j*fw*.2,3.5,3.7,.35,.35,.08,[1,.9,.5]);for(let j=-1;j<=1;j++)FQ(j*fw*.5-.6,j*fw*.5+.6,.6,2.4,[.2,.2,.4],.1);RB(0,0,h,.8,Math.min(8,h*.5),.8,signCol);const vp=F(fw*1.1,3);if(!onRd(vp[0],vp[1],1.2)){box(vp[0],0,vp[1],.6,8,1.4,[.85,.1,.1],yaw);for(let k=0;k<5;k++)box(vp[0],1+k*1.4,vp[1],.7,.5,1.5,[1,.95,.6],yaw)}lot(-fw,fw,9,14,5);FB(-fw*.9,.7,.0,1,2,.2,metal)}
if(bk==='auto'||bk==='dealer'){const au=bk==='auto';if(au){for(let j=0;j<3;j++){FQ(-fl*.4+j*fl*.3,-fl*.4+j*fl*.3+fl*.24,0,2.8,[.5,.52,.56],.09);FQ(-fl*.4+j*fl*.3,-fl*.4+j*fl*.3+fl*.24,2.8,2.95,[.9,.45,.08],.1)}for(let j=0;j<4;j++)FC(-fw*.5+j*.8,5,0,.5,.45,.45,tire,8);FB(0,7,0,4,.3,2,red);car(fw*.5,8,[.5,.5,.55]);truck(-fw*.3,11,[.9,.5,.1],[.9,.5,.1],1.5708);pole(fl*.45,5,6,2.4,1.5,signCol,white)}
 else{FQ(-fl*.46,fl*.46,.4,2.8,[.55,.75,.9]);for(let j=-1;j<=1;j+=2)car(j*fw*.4,0.5,[[.8,.1,.1],[.15,.3,.7]][j>0?0:1],1.5708);lot(-fw,fw,3,14,0);for(let k=0;k<2;k++)for(let j=0;j<5;j++)car(-fw*.8+j*fw*.4,6+k*5,[[.8,.1,.1],[.15,.3,.7],[.85,.85,.85],[.15,.15,.17],[.9,.7,.15]][(j+k*2)%5],1.5708);for(let j=-6;j<=6;j++)FB(j*fw*.14,8.5,.1,.5,.4,.02,[[.85,.1,.1],white,yel][(j+6)%3]);flag(-fw*.95,3.5,9);flag(fw*.95,3.5,9);pole(fl*.45,12,8,3.4,1.5,signCol,white)}}
if(bk==='cemetery'){for(let j=-3;j<=3;j++)for(let k=0;k<2;k++){FB(j*1.6,.12,3+k*2.2,.55,.9,.15,[.6,.6,.58]);if(j%2==0)FB(j*1.6,.12,3+k*2.2+.3,.15,.5,.5,[.4,.55,.35])}FB(0,6,0,.25,2.4,.25,white);FB(0,7.6,0,1.2,.25,.25,white);FB(0,.1,0,0,0,0,white);tree(-fw*.6,5)}
if(bk==='church'&&ar<10000){const sd=F(fl*.3,3);}
}
YO=0;gridAdd(pl);ch.polys.push(pl)}
let nbc=0;const wp=[],WY=.08;ch.wpolys=[];
// v244: where the map has a real parking lot (112-parking.js), the made-up forecourt asphalt and parked vehicles beside buildings are left out
const PLOTS=[];for(const el of els){const t=el.tags;if(!t||t.amenity!=='parking'||t.building||/underground|multi-storey|rooftop|street_side|lane/.test(t.parking||''))continue;for(const g of el.geometry?[el.geometry]:(el.members||[]).filter(m=>m.role==='outer'&&m.geometry).map(m=>m.geometry))if(g.length>3){const q=g.map(p=>[lx(p.lon),lz(p.lat)]);PLOTS.push({pts:q.flat()})}}
const inLot=(x,z)=>!!window.gcParking&&PLOTS.some(p=>inPoly(p,x,z));
const loc=q=>[lx(q.lon),lz(q.lat)],bx=a=>({pts:a.flat(),x0:Math.min(...a.map(q=>q[0])),x1:Math.max(...a.map(q=>q[0])),z0:Math.min(...a.map(q=>q[1])),z1:Math.max(...a.map(q=>q[1]))});
const ring=g=>{const a=g.map(loc);if(a.length>1&&a[0][0]===a[a.length-1][0]&&a[0][1]===a[a.length-1][1])a.pop();return a};
function wPoly(outer,holes){const o=ring(outer);if(o.length<3)return;const hh=holes.map(ring).filter(a=>a.length>=3),all=o.concat(...hh);
const f=THREE.ShapeUtils.triangulateShape(o.map(q=>new THREE.Vector2(q[0],q[1])),hh.map(a=>a.map(q=>new THREE.Vector2(q[0],q[1]))));
const oh=o.map(q=>gH(q[0],q[1])),omn=Math.min(...oh),omx=Math.max(...oh),flat=omx-omn<3,lvl=oh.reduce((u,v)=>u+v,0)/oh.length;
f.forEach(t3=>t3.forEach(k=>wp.push(all[k][0],(flat?lvl:gH(all[k][0],all[k][1]))+WY,all[k][1])));const pl=bx(o);pl.holes=hh.map(bx);wAdd(pl);ch.wpolys.push(pl)}
function wLine(g,type){if(!g||g.length<2)return;const hw=(({river:14,canal:8,stream:3.5})[type]||2.5)/2,p=g.map(loc);if(/^(river|stream|canal)$/.test(type))RIP.push([p,hw]);
for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)continue;const ux=-dz/l*hw,uz=dx/l*hw;
const A=[a[0]+ux,a[1]+uz],B=[a[0]-ux,a[1]-uz],C=[b[0]-ux,b[1]-uz],D=[b[0]+ux,b[1]+uz];
const ya=gH(a[0],a[1])+WY+(ELEV0===null?0:.2),yb=gH(b[0],b[1])+WY+(ELEV0===null?0:.2);wp.push(A[0],ya,A[1],B[0],ya,B[1],C[0],yb,C[1],A[0],ya,A[1],C[0],yb,C[1],D[0],yb,D[1]);const pl=bx([A,B,C,D]);wAdd(pl);ch.wpolys.push(pl)}}
const inCh=(x,z)=>x>=ch.x0&&x<ch.x1&&z>=ch.z0&&z<ch.z1;
const C={stone:[.72,.72,.75],dark:[.3,.3,.33],bronze:[.38,.5,.4],white:[.93,.94,.95],jet:[.85,.93,1],wat:[.35,.62,.9],red:[.8,.25,.2],yel:[.95,.8,.2],blu:[.25,.45,.85],silver:[.78,.8,.84],brown:[.38,.27,.18],fg:[.15,.35,.2],fgr:[.55,.58,.6]};
function box(cx,y0,cz,sx,sy,sz,c,rot){rot=rot||0;const hx=sx/2,hz=sz/2,cs=Math.cos(rot),sn=Math.sin(rot),Q=(x,z)=>[cx+x*cs-z*sn,cz+x*sn+z*cs],pa=Q(-hx,-hz),pb=Q(hx,-hz),pd=Q(hx,hz),pe=Q(-hx,hz),y1=y0+sy,V=(q,y)=>[q[0],y,q[1]];
quad(V(pa,y0),V(pb,y0),V(pb,y1),V(pa,y1),c);quad(V(pb,y0),V(pd,y0),V(pd,y1),V(pb,y1),c);quad(V(pd,y0),V(pe,y0),V(pe,y1),V(pd,y1),c);quad(V(pe,y0),V(pa,y0),V(pa,y1),V(pe,y1),c);quad(V(pa,y1),V(pb,y1),V(pd,y1),V(pe,y1),c)}
function cyl(cx,cz,y0,y1,r0,r1,c,seg,rot){seg=seg||8;rot=rot||0;for(let i=0;i<seg;i++){const a0=rot+i/seg*6.2832,a1=rot+(i+1)/seg*6.2832,
A=[cx+Math.cos(a0)*r0,y0,cz+Math.sin(a0)*r0],Bq=[cx+Math.cos(a1)*r0,y0,cz+Math.sin(a1)*r0],Cc=[cx+Math.cos(a1)*r1,y1,cz+Math.sin(a1)*r1],D=[cx+Math.cos(a0)*r1,y1,cz+Math.sin(a0)*r1];
if(r1>0){quad(A,Bq,Cc,D,c);tri([cx,y1,cz],D,Cc,c)}else tri(A,Bq,[cx,y1,cz],c)}}
function blockC(cx,cz,r){const pts=[];for(let i=0;i<8;i++)pts.push(cx+Math.cos(i*.7854)*r,cz+Math.sin(i*.7854)*r);const xs=pts.filter((_,i)=>i%2==0),zq=pts.filter((_,i)=>i%2==1),pl={pts,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zq),z1:Math.max(...zq)};gridAdd(pl);ch.polys.push(pl)}
let ntr=0;
// v201 SOLID OBJECTS: trees, rocks, poles, fences and walls block you (see 97-solid-objects.js)
const solid=(x,z,r)=>{if(window.gcSolidAdd)window.gcSolidAdd(ch,x,z,r)},solidSeg=(a,b,r)=>{if(window.gcSolidSeg)window.gcSolidSeg(ch,a,b,r)};
const LC=CH/4,cells=new Map(),CAP=6000,clat=toLL((ch.x0+ch.x1)/2,(ch.z0+ch.z1)/2)[0],palmRe=/palm|phoenix|cocos|washingtonia|arecaceae|roystonea/i,pineRe=/pin(e|us)|picea|abies|spruce|\bfir\b|cedar|juniper|larix|cupress|conifer/i;
// species by OSM tags first (genus/species/leaf_type), otherwise a simple latitude/climate heuristic
function sp(t,id){const g=(t.genus||'')+' '+(t.species||'')+' '+(t['species:en']||''),lt=t.leaf_type,r=hs(id+17),A=Math.abs(clat);
if(palmRe.test(g))return'palm';if(lt==='needleleaved'||pineRe.test(g))return'pine';if(lt==='broadleaved')return A<20&&r<.2?'palm':'oak';
if(A>=58)return r<.88?'pine':'oak';if(A<23.5)return r<.3?'palm':'oak';if(A>=45)return r<.55?'pine':'oak';return r<.2?'pine':'oak'}
function tree(x,z,id,s,scl){if(ntr>=CAP||onRd(x,z,2.4))return;if(typeof s!=='string')s=s?'pine':'oak';if(!SPG[s])s='oak';ntr++;if(s!=='shrub'&&s!=='reed')solid(x,z,s==='rock'?.35+.45*(scl||1):s==='cactus'?.45:.55);const ci=Math.floor(x/LC),cj=Math.floor(z/LC),k=ci+','+cj;let c=cells.get(k);if(!c)cells.set(k,c={cx:(ci+.5)*LC,cz:(cj+.5)*LC,m:{}});(c.m[s]||(c.m[s]=[])).push(x,z,id,scl||1)}
let nfx=0;
function furn(x,z,ty,id){YO=gH(x,z);
if(ty==='street_lamp'){const p=offRd(x,z,1.7);if(!p)return;const n0=segNear(p[0],p[1],20)[0];let dx=0,dz=1;if(n0){dx=n0.px-p[0];dz=n0.pz-p[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
 solid(p[0],p[1],.3);cyl(p[0],p[1],0,6.4,.12,.07,C.dark,5);const yw=Math.atan2(dz,dx);box(p[0]+dx*.9,6.3,p[1]+dz*.9,1.9,.16,.26,C.silver,yw);box(p[0]+dx*1.7,6.12,p[1]+dz*1.7,.6,.14,.4,[1,.95,.7],yw)}
else if(ty==='traffic_signals'){signals(x,z)}
else if(ty==='stop'){const p=offRd(x,z,1.5);if(!p)return;const n0=segNear(p[0],p[1],20)[0];let dx=0,dz=1;if(n0){dx=n0.px-p[0];dz=n0.pz-p[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
 solid(p[0],p[1],.25);cyl(p[0],p[1],0,2.3,.04,.04,C.silver,4);box(p[0],2.2,p[1],.75,.75,.06,C.red,Math.atan2(-dx,dz));box(p[0]+dx*.04,2.35,p[1]+dz*.04,.5,.1,.07,C.white,Math.atan2(-dx,dz))}
else{const p=offRd(x,z,1.7);if(!p)return;solid(p[0],p[1],.25);cyl(p[0],p[1],0,3,.05,.05,C.silver,4);box(p[0],2.4,p[1],1.3,.14,.05,C.white,.78);box(p[0],2.4,p[1],1.3,.14,.05,C.white,-.78)}}
// Traffic lights: poles stand on the corners, OFF the asphalt; a mast arm reaches out over the lanes and the signal heads hang from it.
function sigHead(hx,hz,y,uyaw){box(hx,y,hz,.36,1.1,.42,C.dark,uyaw);const ca=Math.cos(uyaw),sa=Math.sin(uyaw);for(const sd of[-1,1]){const ox=ca*.19*sd,oz=sa*.19*sd;box(hx+ox,y+.82,hz+oz,.05,.22,.22,[.95,.12,.1],uyaw);box(hx+ox,y+.5,hz+oz,.05,.22,.22,[.95,.75,.1],uyaw);box(hx+ox,y+.18,hz+oz,.05,.22,.22,[.15,.85,.35],uyaw)}box(hx,y+1.1,hz,.5,.05,.5,C.dark,uyaw)}
function signals(x,z){const near=segNear(x,z,22).filter(q=>q.d<q.s[4]+5);if(!near.length)return;const cl=[];
 for(const q of near){const a=Math.atan2(q.s[6],q.s[5]);const f=cl.find(c=>{const d=(((a-c.a)%Math.PI)+Math.PI)%Math.PI;return d<.55||d>Math.PI-.55});if(!f)cl.push({a,s:q.s,px:q.px,pz:q.pz,d:q.d})}
 const arm=(ax,az,dirx,dirz,len,uyaw)=>{if(onRd(ax,az,.3))return false;solid(ax,az,.35);cyl(ax,az,0,7,.17,.11,C.dark,6);box(ax,0,az,.5,.35,.5,C.silver);const yw=Math.atan2(dirz,dirx);box(ax+dirx*len/2,6.5,az+dirz*len/2,len,.2,.2,C.dark,yw);
  for(const f of[.45,.85]){const hx=ax+dirx*len*f,hz=az+dirz*len*f;box(hx,5.95,hz,.08,.55,.08,C.dark);sigHead(hx,hz,4.85,uyaw)}box(ax+dirx*1.0,6.7,az+dirz*1.0,.4,.35,.4,C.dark);return true};
 if(cl.length===0)return;const A=cl[0],B=cl[1];const nA=[-A.s[6],A.s[5]],hwA=A.s[4]+1.6,uyA=Math.atan2(A.s[6],A.s[5]);
 if(!B){for(const sd of[1,-1]){const ax=A.px+nA[0]*hwA*sd,az=A.pz+nA[1]*hwA*sd;arm(ax,az,-nA[0]*sd,-nA[1]*sd,hwA+A.s[4]*.2,uyA)}return}
 const nB=[-B.s[6],B.s[5]],hwB=B.s[4]+1.6,uyB=Math.atan2(B.s[6],B.s[5]);
 // opposite corners: one pole serves road A, the other road B (poles of the other two corners if clear)
 for(const [sa,sb] of[[1,1],[-1,-1],[1,-1],[-1,1]]){const ax=A.px+nA[0]*hwA*sa+nB[0]*hwB*sb*.0+(B.px-A.px)+nB[0]*hwB*sb,az=A.pz+nA[1]*hwA*sa+(B.pz-A.pz)+nB[1]*hwB*sb;
  if(sa===sb)arm(ax,az,-nA[0]*sa,-nA[1]*sa,hwA+A.s[4]*.2,uyA);else arm(ax,az,-nB[0]*sb,-nB[1]*sb,hwB+B.s[4]*.2,uyB)}}
function canopy(x,z){YO=gH(x,z);let rt=0;const ns=segNear(x,z,40);if(ns.length){const sg=ns[0].s;rt=Math.atan2(sg[6],sg[5])}const cs=Math.cos(rt),sn=Math.sin(rt),Q=(a,b)=>[x+a*cs-b*sn,z+a*sn+b*cs];   // v118: long side parallel to the road
[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(o=>{const q=Q(o[0]*5,o[1]*3);box(q[0],0,q[1],.3,5,.3,C.silver)});box(x,5,z,12.5,.5,8,C.red,rt);[-2.5,2.5].forEach(o=>{const q=Q(o,0);box(q[0],0,q[1],.8,1.3,.6,C.yel,rt)})}
function fountain(cx,cz,rg){YO=gH(cx,cz);let ring_=rg;if(!ring_){ring_=[];for(let i=0;i<12;i++)ring_.push([cx+Math.cos(i/12*6.2832)*2.6,cz+Math.sin(i/12*6.2832)*2.6])}
const n=ring_.length;for(let i=0;i<n;i++){const q1=ring_[i],q2=ring_[(i+1)%n];quad([q1[0],0,q1[1]],[q2[0],0,q2[1]],[q2[0],.7,q2[1]],[q1[0],.7,q1[1]],C.stone);tri([cx,.55,cz],[q1[0],.55,q1[1]],[q2[0],.55,q2[1]],C.wat)}
cyl(cx,cz,0,.9,.5,.5,C.stone,8);cyl(cx,cz,.9,3.4,.18,.07,C.jet,6);cyl(cx,cz,1.8,3,1.2,.1,C.jet,8);
const xs=ring_.map(q=>q[0]),zq=ring_.map(q=>q[1]),pl={pts:ring_.flat(),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zq),z1:Math.max(...zq)};gridAdd(pl);ch.polys.push(pl)}
function monument(cx,cz,sz,t,id){YO=gH(cx,cz);const r=hs(id),mm=t.man_made||(t['tower:type']?'mast':''),mem=t.memorial||'',art=t.artwork_type||'';let h=parseFloat(t.height);
if(t.power==='tower'){const hh=h>0?h:32;cyl(cx,cz,0,hh,1.1,.35,C.silver,4,.785);box(cx,hh*.8,cz,7,.3,.3,C.silver);box(cx,hh*.9,cz,5,.3,.3,C.silver);blockC(cx,cz,1)}
else if(mm==='water_tower'){const R=Math.max(4,Math.min(9,sz/2)),hh=h>0?h:30;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(o=>cyl(cx+o[0]*R*.6,cz+o[1]*R*.6,0,hh*.7,.4,.3,C.silver,5));cyl(cx,cz,hh*.7,hh*.95,R,R,C.white,12);cyl(cx,cz,hh*.95,hh,R,0,C.white,12);blockC(cx,cz,R*.9)}
else if(mm==='silo'||mm==='storage_tank'){const R=Math.max(2,Math.min(14,sz/2)),hh=h>0?h:(mm==='silo'?16+r*8:9+r*4);cyl(cx,cz,0,hh,R,R,C.silver,12);if(mm==='silo')cyl(cx,cz,hh,hh+R*.5,R,0,C.silver,12);blockC(cx,cz,R)}
else if(mm==='tower'||mm==='mast'||mm==='lighthouse'||mm==='chimney'){const hh=h>0?h:(mm==='chimney'?30:mm==='lighthouse'?20:45),R=mm==='chimney'?2.2:mm==='lighthouse'?3:1.4;cyl(cx,cz,0,hh,R,mm==='chimney'?R*.7:R*.4,mm==='lighthouse'?C.white:mm==='chimney'?[.55,.3,.25]:C.red,mm==='mast'||mm==='tower'?4:10,.785);blockC(cx,cz,R)}
else if(mm==='obelisk'||mem==='obelisk'){const hh=h>0?h:12+r*8;box(cx,0,cz,3.2,.8,3.2,C.stone);cyl(cx,cz,.8,hh,1.2,.55,C.stone,4,.785);cyl(cx,cz,hh,hh+1.2,.55,0,C.stone,4,.785);blockC(cx,cz,1.8)}
else if(mem==='statue'||t.historic==='statue'||art==='statue'||art==='sculpture'||art==='bust'){box(cx,0,cz,2.2,2,2.2,C.stone);cyl(cx,cz,2,3.5,.42,.32,C.bronze,8);cyl(cx,cz,3.5,3.95,.28,.28,C.bronze,8);cyl(cx,cz,3.95,4.3,.28,0,C.bronze,8);blockC(cx,cz,1.5)}
else{const hh=h>0?h:5+r*5;box(cx,0,cz,5,.5,5,C.stone);box(cx,.5,cz,3.6,.5,3.6,C.stone);box(cx,1,cz,2.2,hh,2.2,C.stone);box(cx,1+hh,cz,2.8,.4,2.8,C.stone);blockC(cx,cz,2.8)}}
function turbine(cx,cz,id){YO=gH(cx,cz);const yaw=hs(id)*6.2832,hh=80,nn=[-Math.sin(yaw),Math.cos(yaw)],rv=[Math.cos(yaw),Math.sin(yaw)];cyl(cx,cz,0,hh,2.4,1.4,C.white,10);box(cx,hh-1.5,cz,3,3,9,C.white,yaw);
const hub=[cx+nn[0]*4.5,hh,cz+nn[1]*4.5],ph=hs(id+5)*6.2832;
for(let i=0;i<3;i++){const a=ph+i*2.0944,dx=rv[0]*Math.cos(a)*45,dy=Math.sin(a)*45,dz=rv[1]*Math.cos(a)*45;
quad([hub[0]+nn[0]*1.2,hub[1],hub[2]+nn[1]*1.2],[hub[0]-nn[0]*1.2,hub[1],hub[2]-nn[1]*1.2],[hub[0]+dx-nn[0]*.3,hub[1]+dy,hub[2]+dz-nn[1]*.3],[hub[0]+dx+nn[0]*.3,hub[1]+dy,hub[2]+dz+nn[1]*.3],C.white)}
blockC(cx,cz,2.4)}
function playground(cx,cz,w){YO=gH(cx,cz);const sw=(ox)=>{const px=cx+ox;[-2,2].forEach(q=>{box(px+q,0,cz-.9,.14,2.5,.14,C.red);box(px+q,0,cz+.9,.14,2.5,.14,C.red)});box(px,2.4,cz,4.3,.14,.14,C.red);[-.8,.8].forEach(q=>box(px+q,.5,cz,.45,.06,.25,C.dark))};
sw(-w*.25);const sx=cx+w*.25;[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]].forEach(o=>box(sx+o[0],0,cz+o[1],.12,2,.12,C.blu));box(sx,2,cz,1.8,.12,1.8,C.yel);quad([sx-.5,2.1,cz+.9],[sx+.5,2.1,cz+.9],[sx+.5,0,cz+3.6],[sx-.5,0,cz+3.6],C.yel)}
// a wall/fence segment that follows the ground (cut into <=8 m pieces, each end sits on the terrain)
function wallSeg(a,b,hg,c){YO=0;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(l/8));let px=a[0],pz=a[1],pg=gH(px,pz);for(let i=1;i<=k;i++){const x=a[0]+(b[0]-a[0])*i/k,z=a[1]+(b[1]-a[1])*i/k,g=gH(x,z);quad([px,pg,pz],[x,g,z],[x,g+hg,z],[px,pg+hg,pz],c);px=x;pz=z;pg=g}}
function fence(pts,hgt,c){const n=pts.length;for(let i=0;i<n;i++){wallSeg(pts[i],pts[(i+1)%n],hgt,c);solidSeg(pts[i],pts[(i+1)%n],.3)}}
const KD={forest:[7,.8,'wood'],scrub:[11,.5,'scrub'],park:[20,.3,'park'],garden:[22,.3,'park'],cem:[16,.35,'park'],golf:[28,.22,'park'],grass:[34,.1,'sparse'],rec:[26,.2,'park'],orch:[7,.9,'orch'],meadow:[30,.12,'sparse'],heath:[14,.35,'scrub'],wet:[8,.5,'wet'],sand:[22,.12,'desert'],rock:[16,.3,'rock']};
const kindOf=t=>t.landuse==='forest'||t.natural==='wood'?KD.forest:t.natural==='scrub'?KD.scrub:t.natural==='heath'?KD.heath:t.natural==='wetland'?KD.wet:/^(sand|beach|desert)$/.test(t.natural||'')?KD.sand:/^(bare_rock|scree|shingle)$/.test(t.natural||'')?KD.rock:(t.natural==='grassland'||t.landuse==='meadow')?KD.meadow:t.leisure==='park'||t.leisure==='nature_reserve'?KD.park:t.leisure==='garden'?KD.garden:t.landuse==='cemetery'?KD.cem:t.leisure==='golf_course'?KD.golf:(t.landuse==='orchard'||t.landuse==='vineyard')?KD.orch:(t.leisure==='recreation_ground'||t.landuse==='recreation_ground')?KD.rec:(t.landuse==='grass'||t.landuse==='village_green')?KD.grass:null;
const isMon=t=>(t.historic==='monument'||t.historic==='memorial'||t.historic==='statue'||(t.tourism==='artwork'&&/^(statue|sculpture|installation|bust)$/.test(t.artwork_type||''))||/^(obelisk|water_tower|tower|mast|chimney|lighthouse|silo|storage_tank)$/.test(t.man_made||''))&&!/^(plaque|stone|bench|tree|ghost_bike|stolperstein|plate|sign|cross|bust)$/.test(t.memorial||'');
const isMon2=t=>isMon(t)||t.power==='tower'||/^(communication|cellular|radio)$/.test(t['tower:type']||'');
const PN=[],PA=[];ch.pois=[];ch.churches=[];ch.airports=[];
for(const el of els){const t=el.tags;if(!t||t.building)continue;const k=bizKey(t);if(!k)continue;
if(el.type==='node'){if(el.lat!==undefined){const q=loc({lat:el.lat,lon:el.lon});PN.push({x:q[0],z:q[1],k,n:t.name});if(inCh(q[0],q[1])){if(k==='church'&&ch.churches.length<100)ch.churches.push({x:q[0],z:q[1],name:t.name||'Local church'});if(ch.pois.length<400)ch.pois.push([q[0],q[1],BZ[k][0],t.name||''])}}}
else if(el.type==='way'&&el.geometry&&el.geometry.length>3){const a=ring(el.geometry);if(a.length>=3){const b=bx(a);b.k=k;b.name=t.name||'';PA.push(b)}}}
for(const a of PA)if(a.k==='church'&&ch.churches.length<100){const x=(a.x0+a.x1)/2,z=(a.z0+a.z1)/2;if(inCh(x,z)&&!ch.churches.some(q=>Math.hypot(q.x-x,q.z-z)<12))ch.churches.push({x,z,name:a.name||'Local church'});}
const RIP=[],LN=[],CAN=[],RD=[],PK=[];
// ---- road lookup: every drivable road is known BEFORE anything else is placed, so props never land on asphalt ----
const RSEG=new Map(),RCS=16,rk=(a,b)=>a+','+b;ch.RS=RSEG;
for(const el of els){const t=el.tags||{};if(el.type!=='way'||!t.highway||!ROADW[t.highway]||!el.geometry||el.geometry.length<2)continue;if(t.tunnel&&t.tunnel!=='no'&&t.tunnel!=='building_passage')continue;
 const hw=ROADW[t.highway]/2,pp=el.geometry.map(loc);for(let i=0;i<pp.length-1;i++){const a=pp[i],b=pp[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.2)continue;const sg=[a[0],a[1],b[0],b[1],hw,(b[0]-a[0])/l,(b[1]-a[1])/l,l,/^(pedestrian|track)$/.test(t.highway)?0:1];
  for(let d=0;d<=l+7;d+=7){const f=Math.min(d,l)/l,k=rk(Math.floor((a[0]+(b[0]-a[0])*f)/RCS),Math.floor((a[1]+(b[1]-a[1])*f)/RCS));let arr=RSEG.get(k);if(!arr)RSEG.set(k,arr=[]);if(arr[arr.length-1]!==sg)arr.push(sg)}}}
function segNear(x,z,R){const out=[],seen=new Set(),ci=Math.floor(x/RCS),cj=Math.floor(z/RCS);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const arr=RSEG.get(rk(ci+i,cj+j));if(!arr)continue;for(const sg of arr){if(seen.has(sg))continue;seen.add(sg);let u=((x-sg[0])*sg[5]+(z-sg[1])*sg[6]);u=Math.max(0,Math.min(sg[7],u));const px=sg[0]+sg[5]*u,pz=sg[1]+sg[6]*u,d=Math.hypot(x-px,z-pz);if(d<=R)out.push({s:sg,d,px,pz})}}return out.sort((a,b)=>a.d-b.d)}
const onRd=(x,z,m)=>{m=m||0;for(const q of segNear(x,z,12))if(q.d<q.s[4]+m)return true;return false};
// nearest clear spot beside the road (for lamps / signs whose OSM node sits on the centreline); null = nowhere sensible
function offRd(x,z,gap){const n0=segNear(x,z,16);if(!n0.length||n0[0].d>=n0[0].s[4]+gap-.01&&!onRd(x,z,gap-.3))return[x,z];const b=n0[0],sg=b.s,nxv=-sg[6],nzv=sg[5],cands=[];
 for(const sd of[1,-1])for(const al of[0,4,-4,8,-8]){const X=b.px+nxv*sd*(sg[4]+gap)+sg[5]*al,Z=b.pz+nzv*sd*(sg[4]+gap)+sg[6]*al;cands.push([X,Z])}
 for(const c of cands)if(!onRd(c[0],c[1],gap-.4))return c;return null}
const TA=[],NOT=[],bbw=a=>{const xs=a.map(q=>q[0]),zq=a.map(q=>q[1]);return[Math.max(...xs)-Math.min(...xs),Math.max(...zq)-Math.min(...zq)]};
for(const el of els){const t=el.tags||{},isN=el.type==='node',g=el.geometry;let c0=null;
if(isN&&el.lat!==undefined)c0=loc({lat:el.lat,lon:el.lon});else if(g&&g.length){const a=ring(g);if(a.length){let sx=0,sz=0;a.forEach(q=>{sx+=q[0];sz+=q[1]});c0=[sx/a.length,sz/a.length]}}
if(el.type==='way'&&t.highway&&ROADW[t.highway]){if(g&&g.length>1)RD.push([g,t]);continue}
else if(el.type==='way'&&t.aeroway==='runway'&&g&&g.length>1){const pts=g.map(q=>loc({lat:q.lat,lon:q.lon}));let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);const a=pts[0],b=pts[pts.length-1],cx=pts.reduce((v,q)=>v+q[0],0)/pts.length,cz=pts.reduce((v,q)=>v+q[1],0)/pts.length;if(len>250&&inCh(cx,cz)&&ch.airports.length<20)ch.airports.push({x1:a[0],z1:a[1],x2:b[0],z2:b[1],x:cx,z:cz,length:len,width:Math.max(18,Math.min(100,parseFloat(t.width)||35)),name:t.ref||t.name||'Airport runway'});continue}
if(t.building){if(++nbc>2500)continue;if(el.type==='way')add(el.geometry,el.id,t);else if(el.type==='relation'&&el.members)el.members.forEach((m,i)=>{if(m.role==='outer'&&m.geometry)add(m.geometry,el.id+i*131,t)})}
else if(t.amenity==='parking'&&!/underground|multi-storey|rooftop|street_side|lane/.test(t.parking||'')){ // v244 lots (112-parking.js)
(el.type==='way'&&g&&g.length>3?[g]:el.type==='relation'&&el.members?stitch(el.members.filter(m=>m.role==='outer'&&m.geometry).map(m=>m.geometry)):[]).forEach(o=>{const a=ring(o);if(a.length>=3){NOT.push({pts:a.flat()});PK.push({a,t,id:el.id})}})}
else if(t.amenity==='fountain'||t.water==='fountain'){if(c0&&inCh(c0[0],c0[1])&&!onRd(c0[0],c0[1],2)){const rg=!isN&&g&&g.length>3?ring(g):null;fountain(c0[0],c0[1],rg&&rg.length>=3?rg:null)}}
else if(t.natural==='water'||t.landuse==='reservoir'||t.waterway==='riverbank'||t.leisure==='swimming_pool'){
if(el.type==='way'&&el.geometry)wPoly(el.geometry,[]);
else if(el.type==='relation'&&el.members){const outs=stitch(el.members.filter(m=>m.role==='outer'&&m.geometry).map(m=>m.geometry)),ins=stitch(el.members.filter(m=>m.role==='inner'&&m.geometry).map(m=>m.geometry));
outs.forEach(o=>{const of_={pts:ring(o).flat()};wPoly(o,ins.filter(h=>{const q=loc(h[0]);return inPoly(of_,q[0],q[1])}))})}}
else if(isMon2(t)){if(c0&&inCh(c0[0],c0[1])&&!onRd(c0[0],c0[1],2)){const a=!isN&&g&&g.length>3?ring(g):null;monument(c0[0],c0[1],a?Math.min(...bbw(a)):6,t,el.id)}}
else if(t['generator:source']==='wind'){if(c0&&inCh(c0[0],c0[1])&&!onRd(c0[0],c0[1],3))turbine(c0[0],c0[1],el.id)}
else if(t.leisure==='playground'){if(c0){const a=!isN&&g&&g.length>3?ring(g):null;if(a)NOT.push({pts:a.flat()});if(inCh(c0[0],c0[1])&&!onRd(c0[0],c0[1],4))playground(c0[0],c0[1],a?Math.max(12,Math.min(30,bbw(a)[0])):14)}}
else if(t.leisure==='pitch'){if(g&&g.length>3){const a=ring(g);if(a.length>=3){NOT.push({pts:a.flat()});let sx=0,sz=0;a.forEach(q=>{sx+=q[0];sz+=q[1]});if(inCh(sx/a.length,sz/a.length)){const sp=t.sport||'';if(/baseball|softball/.test(sp))fence(a,2.4,C.fg);else if(/tennis/.test(sp))fence(a,3,C.fgr)}}}}
else if(t.natural==='tree'){if(isN&&c0&&inCh(c0[0],c0[1]))tree(c0[0],c0[1],el.id,sp(t,el.id))}
else if(t.amenity==='fuel'){if(c0&&inCh(c0[0],c0[1]))CAN.push(c0)}
else if(isN&&/^(rock|stone)$/.test(t.natural||'')){if(c0&&inCh(c0[0],c0[1]))tree(c0[0],c0[1],el.id,'rock',.6+hs(el.id)*1.4)}
else if(isN&&(/^(street_lamp|traffic_signals|stop)$/.test(t.highway||'')||t.railway==='level_crossing')){if(c0&&inCh(c0[0],c0[1])&&nfx<450){nfx++;furn(c0[0],c0[1],t.highway||'xing',el.id)}}
else if(el.type==='way'&&g&&g.length>1&&(t.natural==='tree_row'||/^(fence|wall|hedge|retaining_wall)$/.test(t.barrier||''))){LN.push([g,t.natural==='tree_row'?0:t.barrier])}
else if(!isN&&g&&g.length>3&&(t.amenity==='prison'||t.landuse==='military')){const a=ring(g);if(a.length>=3&&c0&&inCh(c0[0],c0[1]))fence(a,3,C.fgr)}
else if(kindOf(t)){const k=kindOf(t);if(el.type==='way'&&g&&g.length>3)TA.push({a:ring(g),k,t});else if(el.type==='relation'&&el.members)stitch(el.members.filter(m=>m.role==='outer'&&m.geometry).map(m=>m.geometry)).forEach(o=>TA.push({a:ring(o),k,t}))}
else if(t.waterway&&el.type==='way')wLine(el.geometry,t.waterway)}
TA.forEach(ar=>{if(ntr>=CAP||ar.a.length<3)return;const pc=clipR(ar.a,ch.x0-1,ch.z0-1,ch.x1+1,ch.z1+1);if(pc.length<3)return;
const gs=ar.k[0],pr=ar.k[1],mx=ar.k[2],tt=ar.t||{},pf={pts:pc.flat()};let x0=1e12,x1=-1e12,z0=1e12,z1=-1e12;pc.forEach(q=>{if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1]});
x0=Math.max(ch.x0,x0);x1=Math.min(ch.x1,x1);z0=Math.max(ch.z0,z0);z1=Math.min(ch.z1,z1);
for(let gx=Math.floor(x0/gs);gx*gs<x1;gx++)for(let gz=Math.floor(z0/gs);gz*gs<z1;gz++){if(ntr>=CAP)return;const h1=hs((gx*73856093)^(gz*19349663)^(gs*131));if(h1>pr)continue;
const ja=hs(gx*31+gz*17+1),jb=hs(gx*13+gz*29+2),x=(gx+(mx==='orch'?.5+(ja-.5)*.2:ja))*gs,z=(gz+(mx==='orch'?.5+(jb-.5)*.2:jb))*gs;
if(!inCh(x,z)||hit(x,z)||inWater(x,z)||NOT.some(q=>inPoly(q,x,z))||!inPoly(pf,x,z))continue;
const id=gx*7919+gz*104729+gs,r2=hs(id+5);let s='oak',k=1;
if(mx==='wood'||mx==='park')s=mx==='park'&&r2<.1?'shrub':sp(tt,id);
else if(mx==='scrub'){s=r2<.85?'shrub':sp(tt,id);k=.8+r2*.5}
else if(mx==='orch'){if(tt.landuse==='vineyard'){s='shrub';k=.7}else k=.55}
else if(mx==='sparse'){s='shrub';k=.7}
else if(mx==='wet')s=/^(swamp|mangrove)$/.test(tt.wetland||'')&&r2<.5?sp(tt,id):(r2<.8?'reed':'shrub');
else if(mx==='desert'){const dry=tt.natural==='desert'?.45:tt.natural==='sand'&&Math.abs(clat)>=20&&Math.abs(clat)<38?.3:0;s=Math.abs(clat)<40&&r2<dry?'cactus':'shrub';k=s==='cactus'?.8+r2*.6:.6}
else if(mx==='rock'){s='rock';k=.5+r2*1.6}
tree(x,z,id,s,k)}});
// If OSM identifies a church as a point/area but gives no building footprint, create a modest walk-in church at that mapped location.
for(const cp of ch.churches){if(cp.doorX!==undefined)continue;const x=cp.x,z=cp.z,w=12,dep=20,x0=x-w/2,x1=x+w/2,z0=z-dep/2,z1=z+dep/2;
 const tests=[[x,z],[x0+1,z0+1],[x1-1,z0+1],[x1-1,z1-1],[x0+1,z1-1],[x,z0+6],[x,z1-6]],occupied=(qx,qz)=>{const a=grid.get(gk(Math.floor(qx/GC),Math.floor(qz/GC)));return !!(a&&a.some(p=>qx>=p.x0&&qx<=p.x1&&qz>=p.z0&&qz<=p.z1&&inPoly(p,qx,qz)))};if(tests.some(q=>occupied(q[0],q[1])||inWater(q[0],q[1])))continue;
 const cH=[[x0,z0],[x1,z0],[x1,z1],[x0,z1],[x,z]].map(q=>gH(q[0],q[1]));YO=Math.max(...cH);const fdc=YO-Math.min(...cH)+.4;
 const pts=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],pl={by:YO,pts:pts.flat(),x0,x1,z0,z1,isChurch:true,door:{edgeIndex:0,t0:.4,t1:.6},h:10};
 const doorW=2.4,dh=2.45,h=8,wall=[.88,.86,.8],roof=[.35,.3,.3],gold=[.94,.82,.46],wood=[.29,.16,.08],brown=[.4,.27,.16],floor=[.48,.36,.24];
 // Front, side and rear walls, with a real doorway cut into the front wall.
 if(fdc>.45){const wl=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];for(let i=0;i<4;i++){const a=wl[i],b=wl[(i+1)%4];quad([a[0],-fdc,a[1]],[b[0],-fdc,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],wall)}}
 quad([x0,0,z0],[x0+(w-doorW)/2,0,z0],[x0+(w-doorW)/2,h,z0],[x0,h,z0],wall);quad([x0+(w+doorW)/2,0,z0],[x1,0,z0],[x1,h,z0],[x0+(w+doorW)/2,h,z0],wall);quad([x0+(w-doorW)/2,dh,z0],[x0+(w+doorW)/2,dh,z0],[x0+(w+doorW)/2,h,z0],[x0+(w-doorW)/2,h,z0],wall);
 quad([x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1],wall);quad([x0,0,z0],[x0,0,z1],[x0,h,z1],[x0,h,z0],wall);quad([x1,0,z1],[x1,0,z0],[x1,h,z0],[x1,h,z1],wall);
 tri([x0,h,z0],[x1,h,z0],[x,h+2,z0],wall);tri([x1,h,z1],[x0,h,z1],[x,h+2,z1],wall);
 quad([x0,h,z0],[x,h+2,z0],[x,h+2,z1],[x0,h,z1],roof);quad([x,h+2,z0],[x1,h,z0],[x1,h,z1],[x,h+2,z1],roof);
 // Door frame (the real leaves are added by the door system).
 box(x0+w/2-doorW/2,.02,z0,.18,2.55,.28,C.stone);box(x0+w/2+doorW/2,.02,z0,.18,2.55,.28,C.stone);box(x,.0+2.42,z0,doorW+.25,.2,.3,C.stone);
 const _sp=pos,_sc=col;pos=[];col=[];   // v118: the inside is stored, not drawn, until the door is opened
 const shape=THREE.ShapeUtils.triangulateShape(pts.map(q=>new THREE.Vector2(q[0],q[1])),[]);shape.forEach(t=>tri([pts[t[0]][0],.055,pts[t[0]][1]],[pts[t[1]][0],.055,pts[t[1]][1]],[pts[t[2]][0],.055,pts[t[2]][1]],floor));
 // Simple pew rows leave the front-right corner clear for a separate church office.
 for(let zz=z0+4;zz<z1-5;zz+=2.8)for(const side of [-1,1]){if(side===1&&zz<z0+10)continue;box(x+side*2.65,.12,zz,2.5,.38,.62,brown,0);box(x+side*2.65,.48,zz,2.5,.12,.13,[.47,.29,.15],0)}
 // Church office: mission desk, computer, filing cabinet, visitor chair, partition and mission board.
 const officeX=x+2.65,officeZ=z0+6.3;box(officeX,.08,officeZ,3.25,.08,4.2,[.24,.19,.13]);box(x+2.65,0,z0+8.35,3.35,2.35,.16,wall);box(x+1.02,0,z0+6.9,.16,2.15,2.9,wall);
 box(officeX,.62,officeZ+.95,1.85,.16,.82,brown);box(officeX,.82,officeZ+1.15,.72,.48,.12,C.dark);box(officeX,1.07,officeZ+1.15,.76,.055,.14,[.88,.82,.64]);box(officeX-.25,.12,officeZ-.05,.65,.42,.62,brown);box(officeX+1.12,.05,officeZ+.2,.62,1.45,.72,[.3,.2,.12]);box(officeX,1.35,z0+8.2,2.45,1.05,.12,[.12,.22,.18]);box(officeX,1.45,z0+8.12,1.95,.68,.035,[.88,.82,.64]);box(officeX,2.15,z0+8.05,.16,.82,.12,gold);box(officeX,2.62,z0+8.05,.62,.13,.12,gold);
 box(x,.12,z1-3,2.4,.78,.9,brown);box(x,.9,z1-3,2.5,.1,1.02,[.88,.85,.76]);box(x,2.2,z1-1.7,.2,2,.22,gold);box(x,3.55,z1-1.7,1.1,.18,.22,gold);
 pl.ib={pos:pos,col:col};pos=_sp;col=_sc;
 box(x,h+.45,z,2.4,1.8,2.4,wall);cyl(x,z,h+1.1,h+4.3,1.25,0,roof,4,.785);box(x,h+4.6,z,.35,2.5,.35,gold);box(x,h+6.4,z,1.6,.35,.35,gold);
 Object.assign(cp,{doorX:x,doorZ:z0,outX:0,outZ:-1,inX:0,inZ:1,insideX:x,insideZ:z0+1.8,poly:pl,doorWidth:doorW,officeX,officeZ,officeYaw:0});pl.door={edgeIndex:0,t0:.4,t1:.6,x:x,z:z0,outX:0,outZ:-1,inX:0,inZ:1,ux:1,uz:0,width:doorW,wallYaw:0};YO=0;gridAdd(pl);ch.polys.push(pl);
}
// vegetation along rivers/streams (after the loop so buildings and water are known)
RIP.forEach(([p,hw])=>{for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5)continue;const ux=-(b[1]-a[1])/l,uz=(b[0]-a[0])/l;
for(let s=3;s<l;s+=10){const hh=hs(Math.floor((a[0]+s)*3)*131+Math.floor(a[1]*5));if(hh>.5)continue;const sd=hh<.25?1:-1,of=hw+2+hh*9,x=a[0]+(b[0]-a[0])*s/l+ux*sd*of,z=a[1]+(b[1]-a[1])*s/l+uz*sd*of;
if(inCh(x,z)&&!hit(x,z)&&!inWater(x,z)&&!NOT.some(q=>inPoly(q,x,z)))tree(x,z,Math.floor(x*5)*7919+Math.floor(z*5),hh<.18?'shrub':sp({},Math.floor(x)+Math.floor(z)))}}});
// tree rows, hedges (instanced shrubs), fences and walls (thin visual walls, not collidable so nobody gets trapped)
let nseg=0;LN.forEach(([g,ty])=>{const p=g.map(loc);
for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.3)continue;
if(ty===0||ty==='hedge'){const st=ty===0?7:1.8;for(let s=.5;s<l;s+=st){const x=a[0]+dx*s/l,z=a[1]+dz*s/l;if(inCh(x,z)&&!hit(x,z))ty===0?tree(x,z,Math.floor(x*3)*7919+Math.floor(z*3),sp({},Math.floor(x*3)+Math.floor(z*3))):tree(x,z,Math.floor(x*7)*7919+Math.floor(z*7),'shrub',1.15)}}
else{const mxp=(a[0]+b[0])/2,mzp=(a[1]+b[1])/2;if(inCh(mxp,mzp)&&!onRd(mxp,mzp,1)&&nseg++<900){const hg=ty==='fence'?1.8:ty==='wall'?2.2:2.6,cl=ty==='fence'?C.fgr:C.stone;wallSeg(a,b,hg,cl);solidSeg(a,b,.3)}}}});
if(window.gcParking){try{gcParking.build(ch,PK,{quad,tri,box,cyl,onRd,hit,inWater,inCh,solid,solidSeg,hs,segNear,setY:v=>{YO=v},clip:a=>clipR(a,ch.x0,ch.z0,ch.x1,ch.z1)})}catch(e){console.error('[parking]',e)}YO=0}
buildRoads(RD,loc,inCh,ch);
CAN.forEach(c=>{if(!hit(c[0],c[1])&&!onRd(c[0],c[1],7)&&!onRd(c[0]+5,c[1]+3,1)&&!onRd(c[0]-5,c[1]-3,1))canopy(c[0],c[1])});
// build one LOD (high/low detail) of instanced meshes per ~100 m cell: frustum culling + distance LOD stay cheap
ch.lods=[];cells.forEach(c=>{const lod=new THREE.LOD(),gh=new THREE.Group(),gl=new THREE.Group(),cy0=gH(c.cx,c.cz);let rlf=0;for(const s in c.m){const a=c.m[s];for(let i=0;i<a.length;i+=4)rlf=Math.max(rlf,Math.abs(gH(a[i],a[i+1])-cy0))}lod.position.set(c.cx,cy0,c.cz);
for(const s in c.m){const a=c.m[s],n=a.length/4;[gh,gl].forEach((grp,lv)=>{const g=SPG[s][lv].clone();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,6,0),LC*.75+12+rlf);const im=new THREE.InstancedMesh(g,imat,n);
for(let i=0;i<n;i++){const x=a[i*4],z=a[i*4+1],id=a[i*4+2],s2=a[i*4+3]*(.8+.5*hs(id+29));dum.position.set(x-c.cx,gH(x,z)-cy0,z-c.cz);dum.rotation.y=hs(id+23)*6.2832;dum.scale.set(s2,s2*(.85+.3*hs(id+31)),s2);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);const v=.78+.3*hs(id+37);tc.setRGB(v,v*(.96+.08*hs(id+41)),v);im.setColorAt(i,tc)}
im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;grp.add(im)})}
lod.addLevel(gh,0);lod.addLevel(gl,LODD);sc.add(lod);ch.lods.push(lod)});
ch.trees=ntr;
if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));g.computeVertexNormals();
ch.mesh=new THREE.Mesh(g,bmat);sc.add(ch.mesh)}
if(wp.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(wp),3));ch.wmesh=new THREE.Mesh(g,wmat);sc.add(ch.wmesh)}}
// Browser-direct fallback: used only when the Netlify proxy reports that every mirror failed (e.g. Netlify's shared IPs are throttled).
// Only CORS-enabled mirrors can be called from a browser. Once it works, it is preferred for 5 minutes.
const DIRECT=['https://overpass-api.de/api/interpreter','https://lz4.overpass-api.de/api/interpreter','https://z.overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];let fbPref=null,fbUntil=0,proxyOffUntil=0; // proxyOffUntil: v166, skip our own proxy for a minute after it reported that every mirror failed
// v166: a mirror that just said "too many requests" (429), "bad request" (400) or timed out is skipped for a while instead of being hit again at once.
// That repeated hammering is what kept every mirror rate-limiting us (429) and then answering 502 through the proxy.
const mirrorOff=new Map();
function mirrorFail(u,why){const h=u.split('/')[2];let ms=20000;if(/HTTP 429/.test(why))ms=45000;else if(/HTTP 400/.test(why))ms=600000;else if(/HTTP 50[234]/.test(why))ms=25000;mirrorOff.set(u,performance.now()+ms);console.info('[map] mirror '+h+' paused '+Math.round(ms/1000)+'s ('+why+')')}
const slimEls=els=>{for(const el of els){delete el.nodes;delete el.bounds;if(Array.isArray(el.geometry))el.geometry=el.geometry.filter(Boolean);if(Array.isArray(el.members))for(const m of el.members){if(Array.isArray(m.geometry))m.geometry=m.geometry.filter(Boolean)}}return els};
async function directFetch(q,ms){ms=ms||10000;let last='no mirror answered',tried=0;
for(const u of DIRECT){if((mirrorOff.get(u)||0)>performance.now())continue;tried++;const ac=new AbortController(),to=setTimeout(()=>ac.abort(),ms);bControllers.add(ac);
try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:ac.signal});
if(!r.ok){last=u.split('/')[2]+' HTTP '+r.status;mirrorFail(u,last);continue}const j=await r.json();if(/error|timed out|out of memory/i.test(j.remark||'')){last=u.split('/')[2]+': '+j.remark;mirrorFail(u,'HTTP 504 '+j.remark);continue}return slimEls(j.elements||[])}
catch(x){last=u.split('/')[2]+(x.name==='AbortError'?' no answer in '+Math.round(ms/1000)+' s':' '+(x.message||x));if(!(x.name==='AbortError'&&bControllers.has(ac)===false))mirrorFail(u,last)}finally{clearTimeout(to);bControllers.delete(ac)}}
throw new Error(tried?last:'all map mirrors are resting for a moment')}
// Last resort: the main OpenStreetMap API (separate infrastructure from Overpass, CORS-enabled, no key). It returns raw nodes/ways/relations,
// so rebuild Overpass-style "geometry" arrays here. Limits: 50,000 nodes per request; meant for small areas like these ~450 m tiles.
async function osmFetch(bb){const[s,w,n,e]=bb.split(',');const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15000);bControllers.add(ac);
try{const r=await fetch('https://api.openstreetmap.org/api/0.6/map.json?bbox='+[w,s,e,n].join(','),{signal:ac.signal});
if(!r.ok)throw new Error('api.openstreetmap.org HTTP '+r.status);const j=await r.json(),nodes=new Map(),ways=new Map(),out=[];
for(const el of j.elements||[]){if(el.type==='node')nodes.set(el.id,el);else if(el.type==='way')ways.set(el.id,el)}
const geom=w=>(w.nodes||[]).map(id=>nodes.get(id)).filter(Boolean).map(q=>({lat:q.lat,lon:q.lon}));
for(const el of j.elements||[]){if(!el.tags)continue;
if(el.type==='node')out.push({type:'node',id:el.id,lat:el.lat,lon:el.lon,tags:el.tags});
else if(el.type==='way'){const g=geom(el);if(g.length>1)out.push({type:'way',id:el.id,tags:el.tags,geometry:g})}
else if(el.type==='relation'){const ms=[];for(const m of el.members||[]){const w=m.type==='way'&&ways.get(m.ref);if(w){const g=geom(w);if(g.length>1)ms.push({role:m.role,geometry:g})}}if(ms.length)out.push({type:'relation',id:el.id,tags:el.tags,members:ms})}}
return out}
catch(x){throw new Error(x.name==='AbortError'?'api.openstreetmap.org no answer in 15 s':x.message||String(x))}finally{clearTimeout(to);bControllers.delete(ac)}}
// Try the fallback sources in order, remembering (5 min) whichever worked so later tiles skip the slow failures.
async function fallbackFetch(q,bb){const order=fbPref&&performance.now()<fbUntil?[fbPref,fbPref==='osm'?'overpass':'osm']:['overpass','osm'],errs=[];
for(const k of order){try{const els=k==='osm'?await osmFetch(bb):await directFetch(q);if(fbPref!==k)console.info('[map] using browser-direct source: '+k);fbPref=k;fbUntil=performance.now()+300000;return{els,via:'browser-'+k}}catch(x){errs.push(x.message)}}
fbUntil=0;throw new Error(errs.join(' | '))}
const tileLat=(j,N)=>Math.atan(Math.sinh(Math.PI*(1-2*j/N)))/RAD;
// Failure bookkeeping. Only ever called for the CURRENT epoch, so late answers from an old location cannot poison the new one.
function netFail(epoch,msg,wait){if(epoch!==bEpoch)return;bErr=msg;bNet.fails++;bNet.until=performance.now()+Math.max(wait||0,Math.min(60000,3000*2**(bNet.fails-1)));console.warn('[map] '+msg+' | next attempt in '+Math.round((bNet.until-performance.now())/1000)+'s')}
// Resolves to {els} | {err,wait,pause} | {stale}. Never rejects for network problems.
async function fetchChunk(ch,epoch){const N=2**TS,gi=((Math.round(OX*N)+ch.i)%N+N)%N,gj=Math.round(OY*N)+ch.j;
if(gj<0||gj>=N)return{els:[]};                                   // beyond the Web-Mercator poles: nothing to load
const key=CVER+'/'+TS+'/'+gi+'/'+gj;                              // global tile id (longitude wrapped at the date line)
const cached=await cGet(key);if(epoch!==bEpoch)return{stale:1};if(cached)return{els:cached};
if(inflight.has(key))return inflight.get(key);
if(performance.now()<bNet.until)return{err:bErr||'Map server busy',wait:bNet.until-performance.now(),pause:1};
const bb=[tileLat(gj+1,N),gi/N*360-180,tileLat(gj,N),(gi+1)/N*360-180].map(v=>v.toFixed(6)).join(','),
q='[out:json][timeout:7][bbox:'+bb+'];('+SEL.join(';')+';);out geom qt;';
const p=(async()=>{if((fbPref&&performance.now()<fbUntil)||performance.now()<proxyOffUntil){try{const f=await fallbackFetch(q,bb);cPut(key,f.els);return{els:f.els,ms:0,via:f.via}}catch(x){}}
const ac=new AbortController(),to=setTimeout(()=>ac.abort(),30000);bControllers.add(ac); // 30 s is only a safety net: the proxy answers within its own budget
try{const t0=performance.now(),r=await fetch(OVERPASS_PROXY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q}),signal:ac.signal});
if(!r.ok){let d=null;try{d=await r.json()}catch(_){}
if(d&&/^upstream_/.test(d.code||'')){proxyOffUntil=performance.now()+60000;try{const f=await fallbackFetch(q,bb);cPut(key,f.els);return{els:f.els,ms:Math.round(performance.now()-t0),via:f.via}}catch(x){d.directError=x.message}}
const det=d&&Array.isArray(d.details)?d.details.map(x=>x.endpoint+' '+(x.status||x.message)).join(', '):'';
return{err:'Map proxy HTTP '+r.status+(d&&d.code?' ['+d.code+']':'')+(det?' ('+det+')':'')+(d&&d.directError?' | direct: '+d.directError:''),wait:(+r.headers.get('retry-after')||0)*1000}}
const j=await r.json();if(j.error)return{err:String(j.error),wait:0};
const els=j.elements||[];cPut(key,els);return{els,ms:Math.round(performance.now()-t0),via:r.headers.get('x-overpass-endpoint')}}
catch(x){return{err:x.name==='AbortError'?'Map proxy did not answer in 30 s':'Network error: '+(x.message||x),wait:0}}
finally{clearTimeout(to);bControllers.delete(ac)}})();
inflight.set(key,p);const clr=()=>{if(inflight.get(key)===p)inflight.delete(key)};p.then(clr,clr);return p}
function bUpdate(px,pz){const ci=Math.floor(px/CH),cj=Math.floor(pz/CH);
for(const[k,ch]of chunks)if(Math.abs(ch.i-ci)>2||Math.abs(ch.j-cj)>2){freeVis(ch);ch.polys.forEach(gridDel);(ch.wpolys||[]).forEach(wDel);chunks.delete(k)}
const want=[];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)want.push([ci+di,cj+dj,di*di+dj*dj]);want.sort((a,b)=>a[2]-b[2]);
const now=performance.now();
for(const[i,j]of want){const k=i+'_'+j;if(chunks.has(k)||qBusy>=2||(failT.get(k)||0)>now)continue;
const ch={i,j,x0:i*CH,x1:(i+1)*CH,z0:j*CH,z1:(j+1)*CH,polys:[],mesh:null,lods:[],churches:[],airports:[]},epoch=bEpoch;chunks.set(k,ch);qBusy++;
// every continuation first checks the epoch: answers belonging to an earlier location are dropped and never touch counters or state
Promise.all([fetchChunk(ch,epoch),terrainWait()]).then(([res])=>{if(epoch!==bEpoch)return;qBusy--;if(chunks.get(k)!==ch)return;
if(res.err){chunks.delete(k);let w;if(res.pause)w=Math.max(250,res.wait);else{netFail(epoch,res.err,res.wait);const nf=(failC.get(k)||0)+1;failC.set(k,nf);w=Math.max(bNet.until-performance.now(),Math.min(60000,4000*2**(nf-1)))}failT.set(k,performance.now()+w);return}
failC.delete(k);if(res.ms!==undefined){bNet.fails=0;bNet.until=0;bErr=''}
try{buildChunk(ch,res.els);ch.done=true}catch(x){console.error('[map] build failed',x);bErr='build: '+(x.message||x);freeVis(ch);(ch.wpolys||[]).forEach(wDel);ch.wpolys=[];if(ch.wmesh){sc.remove(ch.wmesh);ch.wmesh.geometry.dispose();ch.wmesh=null}ch.polys.forEach(gridDel);ch.polys=[];if(ch.mesh){sc.remove(ch.mesh);ch.mesh.geometry.dispose();ch.mesh=null}chunks.delete(k);failT.set(k,performance.now()+30000)}},
err=>{if(epoch!==bEpoch)return;qBusy--;if(chunks.get(k)===ch)chunks.delete(k);bErr='map: '+(err&&err.message||err);failT.set(k,performance.now()+10000);console.error('[map] chunk error',err)})}}
;
