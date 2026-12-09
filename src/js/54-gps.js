// ================= v116 GPS: MENU > GPS takes you to the nearest church, store, gas station, your house or your Home point =================
// It looks first at the map around you, then asks the map server for a wider area (about 10 km). A blue beacon stands at the place, an arrow and distance sit at the top of the screen
// (the arrow follows where the camera faces, on foot or in a vehicle), a blue dot shows on the minimap, and it switches off when you arrive. Far away? Tap Travel to jump there.
// Tuning: KINDS (arrival distance), STORE (which map places count as a store), WQ (the wide search), SPEED (for the time estimate).
(()=>{
const $=id=>document.getElementById(id);
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KINDS={church:{r:14,nm:'Church'},store:{r:18,nm:'Store'},gas:{r:20,nm:'Gas station'},house:{r:20,nm:'Your house'},home:{r:20,nm:'Home'},hosp:{r:22,nm:'Hospital or clinic'},bank:{r:18,nm:'Bank'},school:{r:22,nm:'School'},post:{r:16,nm:'Post office'},air:{r:45,nm:'Airport'},cross:{r:60,nm:'Border crossing'},fav:{r:20,nm:'Saved place'},name:{r:20,nm:'Place'}};
const BK={store:['groc','conv','shop','mall','hard','pharm'],gas:['fuel'],hosp:['hosp','clin'],bank:['bank'],school:['school','univ'],post:['post'],air:['air']}; // v125: which map building kinds count for each GPS choice
const FARK=['air']; // wider search for these (airports are far apart)
const STORE=['groc','conv','shop','mall','hard','pharm'];
const WQ={church:'nwr["amenity"="place_of_worship"]["religion"="christian"];nwr["building"="church"]',gas:'nwr["amenity"="fuel"]',hosp:'nwr["amenity"~"^(hospital|clinic)$"]',bank:'nwr["amenity"="bank"]',school:'nwr["amenity"~"^(school|college|university)$"]',post:'nwr["amenity"="post_office"]',air:'nwr["aeroway"~"^(aerodrome|terminal)$"]',store:'nwr["shop"~"^(supermarket|convenience|general|department_store|mall|variety_store)$"]'};
let dest=null,beam=null,busy=false,tk=0,qtxt='';
const pos=()=>(typeof drv!=='undefined'&&drv&&drv.g)?drv.g.position:P.position;
const xz=d=>({x:lx(d.lon),z:lz(d.lat)});
const dist=d=>{const q=xz(d),p=pos();return Math.hypot(q.x-p.x,q.z-p.z)};
const fmtD=m=>m>=1000?(m/1000).toFixed(m>=10000?0:1)+' km':Math.round(m/5)*5+' m';
function eta(m){const v=(typeof drv!=='undefined'&&drv)?Math.max(8,Math.abs(drv.v||0)):4.5,s=m/v;return s<60?'under a minute':s<5400?'about '+Math.round(s/60)+' min':'about '+(s/3600).toFixed(1)+' h'}
// ---- finding places
function findLocal(k){const p0=pos();let best=null,bd=1e12;
 if(k==='church')chunks.forEach(c=>(c.churches||[]).forEach(p=>{const x=p.doorX!==undefined?p.doorX+p.outX*2.2:p.x,z=p.doorZ!==undefined?p.doorZ+p.outZ*2.2:p.z;if(x===undefined)return;const d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:p.name||'Local church'}}}));
 else chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.x0===undefined||!(BK[k]||[]).includes(p.bk))continue;const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:p.nm||(typeof BZ!=='undefined'&&BZ[p.bk]?BZ[p.bk][0]:KINDS[k].nm)}}}});
 if(k==='air')chunks.forEach(c=>(c.airports||[]).forEach(a=>{const x=(a.x1+a.x2)/2,z=(a.z1+a.z2)/2,d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:'Airport runway'}}}));
 if(!best)return null;const ll=toLL(best.x,best.z);return{lat:ll[0],lon:ll[1],name:best.name}}
// v125: search by name (the maps already loaded first, then one wider request)
const cleanName=t=>String(t||'').replace(/[^\p{L}\p{N} '\-&]/gu,' ').replace(/\s+/g,' ').trim().slice(0,40);
function findLocalName(t){const p0=pos(),re=t.toLowerCase();let best=null,bd=1e12;
 chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.x0===undefined||!p.nm||p.nm.toLowerCase().indexOf(re)<0)continue;const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:p.nm}}}
  for(const p of ch.churches||[]){if(!p.name||p.name.toLowerCase().indexOf(re)<0||p.x===undefined)continue;const d=Math.hypot(p.x-p0.x,p.z-p0.z);if(d<bd){bd=d;best={x:p.x,z:p.z,name:p.name}}}});
 if(!best)return null;const ll=toLL(best.x,best.z);return{lat:ll[0],lon:ll[1],name:best.name}}
// v125: saved favorite places (up to 8), kept per account or guest and synced with the cloud save
const FK=()=>'gc_gpsfav_'+uid();
function favs(){try{const v=JSON.parse(localStorage.getItem(FK()));return Array.isArray(v)?v.filter(x=>x&&isFinite(x.lat)&&isFinite(x.lon)&&x.name).slice(0,8):[]}catch(e){return[]}}
function saveFavs(a){try{localStorage.setItem(FK(),JSON.stringify(a.slice(0,8)));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}try{if(window.cpDirty)window.cpDirty()}catch(e){}}
// ---- v155: wide search. It keeps growing the search area (ring after ring of map tiles, then very big areas) until the place is found.
// Tuning: RINGS (how many tile rings per kind, each ring is about 10 km wider), FAR (big-area steps in degrees, 1 degree is about 111 km).
let runId=0;
const RD=Math.PI/180;
const hav=(la1,lo1,la2,lo2)=>{const a=Math.sin((la2-la1)*RD/2)**2+Math.cos(la1*RD)*Math.cos(la2*RD)*Math.sin((lo2-lo1)*RD/2)**2;return 12742000*Math.asin(Math.min(1,Math.sqrt(a)))};
const RINGS={church:3,store:3,gas:3,bank:3,school:3,post:3,hosp:3,air:1,name:3};
const FAR=[.5,1.2,3,6];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let proxyOff=0; // v166: when our own proxy answered 502, skip it for a minute instead of waiting for it on every tile
async function qNear(q){ // small area: our proxy first (unless it just failed), then the browser-direct mirror pool
 if(performance.now()>proxyOff){try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),12000);try{const r=await fetch('/.netlify/functions/overpass',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q}),signal:ac.signal});if(r.ok){const j=await r.json();if(Array.isArray(j.elements))return j.elements}else if(r.status>=500||r.status===429)proxyOff=performance.now()+60000}finally{clearTimeout(to)}}catch(e){proxyOff=performance.now()+60000}}
 if(typeof directFetch==='function'){try{return await directFetch(q,12000)}catch(e){}}
 return null}
async function qFar(q){ // big area: the proxy only allows small areas, so use the mirror pool with more time
 if(typeof directFetch==='function'){try{return await directFetch(q,25000)}catch(e){}}
 return null}
// v166: backup when every Overpass mirror is busy: Nominatim (the OpenStreetMap search service) is separate infrastructure. It finds places by type or name inside a box.
const NOMT={church:['church'],store:['supermarket','convenience store'],gas:['gas station'],hosp:['hospital'],bank:['bank'],school:['school'],post:['post office'],air:['airport']};
let nomLast=0;
async function qNom(term,la,lo,h,hl){
 const w=Math.max(0,1100-(performance.now()-nomLast));if(w)await sleep(w);nomLast=performance.now();
 const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15000);
 try{const vb=[lo-hl,la+h,lo+hl,la-h].map(v=>v.toFixed(5)).join(',');
  const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&bounded=1&viewbox='+vb+'&q='+encodeURIComponent(term),{signal:ac.signal,headers:{'Accept':'application/json'}});
  if(!r.ok)return null;const j=await r.json();if(!Array.isArray(j))return null;
  return j.map(x=>({lat:+x.lat,lon:+x.lon,tags:{name:x.name||String(x.display_name||'').split(',')[0]||term}})).filter(x=>isFinite(x.lat)&&isFinite(x.lon))}
 catch(e){return null}finally{clearTimeout(to)}}
// opt: {body: overpass filter text, nameOf(el), rings, far:[degrees], prog(text)}  ->  {r: place or null, reach: meters searched, cancelled, offline}
async function wideSearch(opt){
 const my=++runId,p0=pos(),c=toLL(p0.x,p0.z),la0=c[0],lo0=c[1],cs=Math.max(.2,Math.cos(la0*RD));
 const sLat=.09,sLon=Math.min(.099,.09/cs),tileM=Math.min(sLat*111320,sLon*111320*cs);
 let best=null,okc=0,reach=0;
 const consider=els=>{for(const el of els){const la=el.lat!==undefined?el.lat:el.center&&el.center.lat,lo=el.lon!==undefined?el.lon:el.center&&el.center.lon;if(la===undefined||lo===undefined)continue;const d=hav(la0,lo0,la,lo);if(!best||d<best.d)best={lat:la,lon:lo,name:opt.nameOf(el),d}}};
 const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const box=(la,lo,hl,ho)=>[cl(la-hl,-84,84),cl(lo-ho,-180,180),cl(la+hl,-84,84),cl(lo+ho,-180,180)].map(v=>v.toFixed(6)).join(',');
 const mk=(bx,t,lim)=>'[out:json][timeout:'+t+'][bbox:'+bx+'];('+opt.body+');out center '+lim+';';
 const rings=opt.rings===undefined?3:opt.rings;
 for(let r=0;r<=rings;r++){
  const tiles=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))===r){const la=la0+i*sLat,lo=lo0+j*sLon;if(Math.abs(la)>84||lo<-179.9||lo>179.9)continue;tiles.push([la,lo,i*i+j*j])}
  tiles.sort((a,b)=>a[2]-b[2]);
  if(opt.prog)opt.prog('🔎 '+opt.label+' · searching within '+fmtD((r+.5)*tileM)+'…');
  let idx=0;const worker=async()=>{while(idx<tiles.length){if(my!==runId)return;const t=tiles[idx++],q=mk(box(t[0],t[1],sLat/2,sLon/2),10,400);let els=await qNear(q);if(!els&&my===runId){await sleep(500);els=await qNear(q)}if(els){okc++;consider(els)}}};
  await Promise.all([worker(),worker()]);
  if(my!==runId)return{cancelled:true};
  reach=(r+.5)*tileM;
  if(best&&best.d<=reach)return{r:best,reach}; // nothing in a bigger ring can be closer than this
  if(r===0&&okc===0&&opt.nom&&opt.nom.length){ // every mirror failed for the closest tiles: try the backup search service right away
   for(const h of [.1,.5,2]){if(opt.prog)opt.prog('🔎 '+opt.label+' · map servers are busy, trying a backup search…');let any=false;
    for(const t of opt.nom){const els=await qNom(t,la0,lo0,h,h/cs);if(my!==runId)return{cancelled:true};if(els){any=true;consider(els)}}
    if(any){okc++;reach=h*111320;if(best)return{r:best,reach}}}
  }
 }
 if(!opt.noFar){
  for(const h of (opt.far||FAR)){
   if(opt.prog)opt.prog('🔎 '+opt.label+' · still looking, now within about '+fmtD(h*111320)+'…');
   const els=await qFar(mk(box(la0,lo0,h,h/cs),25,300));if(my!==runId)return{cancelled:true};
   if(els){okc++;consider(els);reach=h*111320;if(best)break}
  }
 }
 if(best)return{r:best,reach};
 return okc?{r:null,reach}:{r:null,reach,offline:true};
}

function houseList(){const o=[];try{const h=JSON.parse(localStorage.getItem('gc_houses_'+uid())||'{}')||{};for(const k in h){const[a,b]=k.split(',').map(Number);if(isFinite(a)&&isFinite(b))o.push({lat:a/20000,lon:b/20000,name:'Your house'})}}catch(e){}return o}
function homePt(){try{const v=JSON.parse(localStorage.getItem('gc_home_'+uid()));if(Array.isArray(v)&&isFinite(v[0])&&isFinite(v[1]))return{lat:v[0],lon:v[1],name:'Home'}}catch(e){}return null}
const hav2=d=>{const p0=pos(),c=toLL(p0.x,p0.z);return hav(c[0],c[1],d.lat,d.lon)};
const nearest=l=>l.reduce((b,x)=>(!b||dist(x)<dist(b))?x:b,null);
// ---- guidance
const hud=document.createElement('div');hud.id='gpsHud';hud.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 46px);z-index:6;background:#101820e6;border:2px solid #2cf;border-radius:12px;padding:6px 10px;color:#fff;font:700 13px system-ui;align-items:center;gap:9px;max-width:min(360px,92vw)';
hud.innerHTML='<svg id="gpsArr" width="38" height="38" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#2cf" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><div style="min-width:0;flex:1"><div id="gpsNm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></div><div id="gpsDs" style="font-weight:600;font-size:12px;opacity:.9"></div></div><button id="gpsTv" style="display:none;padding:6px 8px;font-weight:800">Travel</button><button id="gpsFv" title="Save this place" style="padding:6px 8px;font-weight:800">⭐</button><button id="gpsX" style="padding:6px 9px;font-weight:800">✕</button>';
document.body.appendChild(hud);
function makeBeam(){beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,90,10),new THREE.MeshBasicMaterial({color:0x33ccff,transparent:true,opacity:.4,depthWrite:false,fog:false}));sc.add(beam)}
const DK=()=>'gc_gpsdest_'+uid();
function stop(){dest=null;try{localStorage.removeItem(DK())}catch(e){}hud.style.display='none';if(beam){sc.remove(beam);beam.geometry.dispose();beam.material.dispose();beam=null}}
function go(d,k,quiet){dest={lat:d.lat,lon:d.lon,name:d.name,r:KINDS[k].r,k};try{localStorage.setItem(DK(),JSON.stringify({lat:d.lat,lon:d.lon,name:d.name,k}))}catch(e){}if(!beam)makeBeam();if(!quiet){ae('stat','gps_uses',1);sy('🧭 GPS on: '+d.name+' · '+fmtD(dist(dest)))}}
// v155: a trip in progress comes back after a reload
setTimeout(()=>{try{if(dest)return;const v=JSON.parse(localStorage.getItem(DK()));if(v&&isFinite(v.lat)&&isFinite(v.lon)&&v.name&&KINDS[v.k]){go(v,v.k,true);sy('🧭 GPS picked up where you left off: '+v.name)}}catch(e){}},4000);
hud.querySelector('#gpsX').onclick=()=>{stop();sy('GPS off')};
hud.querySelector('#gpsFv').onclick=()=>{if(!dest)return;const a=favs();if(a.some(f=>Math.abs(f.lat-dest.lat)<1e-4&&Math.abs(f.lon-dest.lon)<1e-4)){sy('Already saved');return}if(a.length>=8){sy('You can save up to 8 places. Remove one in MENU > GPS.');return}a.push({lat:dest.lat,lon:dest.lon,name:dest.name});saveFavs(a);ae('stat','gps_fav',1);sy('⭐ Saved '+dest.name)};
hud.querySelector('#gpsTv').onclick=()=>{if(!dest)return;if(true){const d=dest;try{teleport(d.lat,d.lon)}catch(e){}}};
const d3=new THREE.Vector3();
const compass=(dx,dz)=>['N','NE','E','SE','S','SW','W','NW'][Math.round((Math.atan2(dx,-dz)/RD+360)%360/45)%8]; // v155: which way, in plain words (north is up the map)
setInterval(()=>{try{if(!dest){return}if(window.HIN){hud.style.display='none';return}hud.style.display='flex';const q=xz(dest),p=pos(),d=Math.hypot(q.x-p.x,q.z-p.z);
 if(beam){const FARD=480;if(d<=FARD){const k=Math.max(1,d/160);beam.scale.set(k,k,k);beam.position.set(q.x,(typeof gH==='function'?gH(q.x,q.z):0)+45*k,q.z)}else{const k=FARD/110,ux=(q.x-p.x)/d,uz=(q.z-p.z)/d;beam.scale.set(k,k*1.6,k);beam.position.set(p.x+ux*FARD,(p.y||0)+45*k*1.6,p.z+uz*FARD)}} // v155: far away it is a tall pillar in the right direction
 cam.getWorldDirection(d3);const h=Math.atan2(d3.x,d3.z),dx=q.x-p.x,dz=q.z-p.z,f=dx*Math.sin(h)+dz*Math.cos(h),r=-dx*Math.cos(h)+dz*Math.sin(h),a=Math.atan2(r,f);
 const ar=$('gpsArr');if(ar)ar.style.transform='rotate('+a+'rad)';
 if(d<dest.r){const n=dest.name;stop();ae('stat','gps_arrive',1);try{banner('YOU HAVE ARRIVED',n,3500)}catch(e){}return}
 if((tk++%3)===0){$('gpsNm').textContent='🧭 '+dest.name;$('gpsDs').textContent=fmtD(d)+' '+compass(dx,dz)+' · '+eta(d);$('gpsTv').style.display=d>3000?'block':'none'}}catch(e){}},150);
window.gcGpsXZ=()=>dest&&!window.HIN?xz(dest):null;
// ---- panel
const pop=document.createElement('div');pop.id='gpsPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(420px,100%)"><h2>🧭 GPS <button class="x" data-x>Close</button></h2><div id="gpsBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#gpsPop button.g{display:block;width:100%;text-align:left;margin-top:8px;padding:13px;font:800 15px system-ui;border-radius:10px;border:2px solid #fff;background:#1b4f7a;color:#fff}#gpsPop button.g small{display:block;font-weight:500;opacity:.85;font-size:12px;margin-top:2px}#gpsPop button.g.off{opacity:.55}#gpsPop .sq{display:flex;gap:6px;margin-top:10px}#gpsPop .sq input{flex:1;min-width:0;padding:10px;border-radius:8px;border:2px solid #8fb4d1;background:#0f1a24;color:#fff;font:600 14px system-ui}#gpsPop .sq button{padding:10px 12px;border-radius:8px;border:2px solid #fff;background:#2a6a3a;color:#fff;font:800 14px system-ui}#gpsPop .fr{display:flex;gap:6px;align-items:stretch}#gpsPop .fr button.g{flex:1}#gpsPop .fr button.rm{margin-top:8px;padding:0 12px;border-radius:10px;border:2px solid #fff;background:#6a2a2a;color:#fff;font:800 14px system-ui}#gpsPop h3{margin:12px 0 0;font:800 13px system-ui;color:#ffd77a}#gpsPop .jc{background:#1d2f2a;border-radius:10px;padding:10px;margin:8px 0;font-size:13px}';document.head.appendChild(css);
function favHtml(){const a=favs();if(!a.length)return'<div style="font-size:12px;opacity:.7;margin-top:10px">⭐ Tap the star on the GPS card to save a place here.</div>';return'<h3>⭐ Saved places</h3>'+a.map((f,i)=>'<div class="fr"><button class="g" data-k="fav:'+i+'">⭐ '+esc(f.name)+'<small>'+fmtD(dist(f))+' away</small></button><button class="rm" data-k="rm:'+i+'" title="Remove">✕</button></div>').join('')}
function render(msg){const hs=houseList(),hm=homePt();const B=(k,t,sub,off)=>'<button class="g'+(off?' off':'')+'" data-k="'+k+'">'+t+(sub?'<small>'+sub+'</small>':'')+'</button>';
 $('gpsBody').innerHTML='<div style="font-size:12px;opacity:.85">Pick a place. It searches farther and farther until it finds it. A blue arrow, a distance and a beacon will guide you, and a blue dot shows on the minimap.</div>'+(dest?'<div class="jc">Going to <b>'+esc(dest.name)+'</b> · '+fmtD(dist(dest))+'</div>':'')+(msg?'<div class="jc">'+esc(msg)+'</div>':'')
 +B('church','⛪ Nearest church')+B('store','🛒 Nearest store','Grocery, convenience, shops and malls')+B('gas','⛽ Nearest gas station')+B('hosp','🏥 Nearest hospital or clinic')+B('bank','🏦 Nearest bank')+B('school','🏫 Nearest school')+B('post','📮 Nearest post office')+B('air','✈️ Nearest airport','Searches as far as it takes')+B('cross','📍 Border crossings','Smuggling: find a crossing and see its risk')
 +'<div class="sq"><input id="gpsQ" maxlength="40" placeholder="Search a place by name" value="'+esc(qtxt)+'"><button data-k="find">Search</button></div>'+favHtml()
 +B('house','🏠 My house',hs.length?(hs.length>1?'Nearest of your '+hs.length+' houses':'You own 1 house'):'You do not own a house yet',!hs.length&&!hm)+(hm?B('home','📍 Home point','The spot you set with MENU > Set home here'):'')+(dest?B('stop','⛔ Stop GPS'):'')+(busy?B('cancel','✖ Cancel search','It keeps looking farther and farther until it finds one'):'')}
function open(){render();pop.style.display='flex'}
pop.addEventListener('input',e=>{if(e.target.id==='gpsQ')qtxt=e.target.value});
pop.addEventListener('keydown',e=>{if(e.target.id==='gpsQ'&&e.key==='Enter'){const b=pop.querySelector('[data-k="find"]');if(b)b.click()}});
pop.addEventListener('click',async e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
 if(k==='cancel'){runId++;busy=false;render('Search cancelled.');return}
 if(busy)return;
 if(k.startsWith('fav:')){const f=favs()[+k.slice(4)];if(f){go(f,'fav');pop.style.display='none'}return}
 if(k.startsWith('rm:')){const a=favs();a.splice(+k.slice(3),1);saveFavs(a);render('Removed from saved places.');return}
 if(k==='find'){const t=cleanName((pop.querySelector('#gpsQ')||{}).value);qtxt=t;if(t.length<2){render('Type at least 2 letters of a name.');return}busy=true;render('🔎 Searching for "'+t+'"…');let res=null;try{let r=findLocalName(t);if(!r){res=await wideSearch({body:'nwr["name"~"'+t+'",i]',nameOf:el=>(el.tags&&el.tags.name)||t,rings:RINGS.name,far:[.5,1.2],label:'"'+t+'"',prog:render,nom:[t]});if(res.cancelled)return;if(res.offline){render('Could not reach the map server to search. Check your connection and try again.');return}r=res.r}
  if(!r){render('Nothing named "'+t+'" found within about '+fmtD(res?res.reach:10000)+'. Try another spelling or a different part of the name.');return}ae('stat','gps_name',1);go(r,'name');pop.style.display='none'}finally{if(!(res&&res.cancelled))busy=false}return}
 if(k==='stop'){stop();render('GPS is off.');return}
 if(k==='cross'){pop.style.display='none';if(window.gcSmugCross)gcSmugCross();return}
 if(k==='house'){const hs=houseList();if(hs.length){go(nearest(hs),'house');pop.style.display='none';return}const hm=homePt();if(hm){go(hm,'home');pop.style.display='none';return}render('You do not own a house yet and no Home point is set. Buy a house, or use MENU > Set home here.');return}
 if(k==='home'){const hm=homePt();if(hm){go(hm,'home');pop.style.display='none'}return}
 if(!KINDS[k]||!WQ[k])return;
 busy=true;render('🔎 Looking for the nearest '+KINDS[k].nm.toLowerCase()+'…');let res=null;try{let r=findLocal(k);
  if(!r||dist(r)>1500){ // nothing close on the loaded map (or only something far): ask the wider map and keep whichever is nearer
   res=await wideSearch({body:WQ[k],nameOf:el=>(el.tags&&el.tags.name)||KINDS[k].nm,rings:RINGS[k],label:KINDS[k].nm,prog:render,noFar:!!r,nom:NOMT[k]});
   if(res.cancelled)return;
   if(res.r&&(!r||hav2(res.r)<hav2(r)))r=res.r;
   else if(!r&&res.offline){render('Could not reach the map server to search. Check your connection and try again.');return}}
  if(!r){render('No '+KINDS[k].nm.toLowerCase()+' found within about '+fmtD(res?res.reach:10000)+'. That is a long way from anything. Try again after moving, or use Travel in the menu.');return}go(r,k);pop.style.display='none'}finally{if(!(res&&res.cancelled))busy=false}});
addEventListener('keydown',e=>{if(e.code==='Escape')pop.style.display='none'});
window.gcGps=open;window.gcGpsStop=stop;window.gcGpsTo=(la,lo,nm)=>{go({lat:la,lon:lo,name:nm},'cross')};
})();
