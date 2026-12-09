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
