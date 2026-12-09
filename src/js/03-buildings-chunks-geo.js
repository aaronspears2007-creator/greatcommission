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
const CVER='v4',CTTL=30*864e5,rawC=new Map(),inflight=new Map();let idbP=null;
const idbOpen=()=>idbP||(idbP=new Promise(res=>{try{const q=indexedDB.open('zgeo',1);q.onupgradeneeded=()=>q.result.createObjectStore('c');q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);q.onblocked=()=>res(null)}catch(e){res(null)}}));
const rawSet=(k,e)=>{rawC.delete(k);rawC.set(k,e);if(rawC.size>12)rawC.delete(rawC.keys().next().value)};
async function cGet(k){if(rawC.has(k)){const v=rawC.get(k);rawSet(k,v);return v}const db=await idbOpen();if(!db)return null;
return new Promise(res=>{try{const q=db.transaction('c').objectStore('c').get(k);q.onsuccess=()=>{const v=q.result;if(v&&Date.now()-v.t<CTTL){rawSet(k,v.e);res(v.e)}else res(null)};q.onerror=()=>res(null)}catch(e){res(null)}})}
function cPut(k,e){rawSet(k,e);idbOpen().then(db=>{if(db)try{db.transaction('c','readwrite').objectStore('c').put({t:Date.now(),e},k)}catch(x){}})}
// ONE query per tile fetches every feature category together (global [bbox:] keeps the URL short)
const SEL=['way["building"]','rel["building"]','way["natural"="water"]','rel["natural"="water"]','way["landuse"="reservoir"]','way["waterway"="riverbank"]','way["waterway"~"^(river|stream|canal|drain|ditch)$"]','way["leisure"="swimming_pool"]','way["leisure"~"^(park|garden|playground|pitch|recreation_ground|golf_course|nature_reserve)$"]','rel["leisure"~"^(park|garden|nature_reserve)$"]','node["leisure"="playground"]',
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
if(a==='fast_food')return'fast';if(/^(restaurant|bar|pub|food_court)$/.test(a))return'food';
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
