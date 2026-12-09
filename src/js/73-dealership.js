// ================= v170 DEALERSHIP: vehicles are bought, not spawned free =================
// Wraps window.spawnVeh: the bicycle is free; car, motorcycle, scooter and jet ski must be owned. Planes are unchanged.
// Buy or test drive within RANGE of a mapped car dealer, or of the pop-up lot placed nearby when the map has none.
// Owned vehicles are saved as gc_veh_<id> = {type:'new'|'used'}. Used ones are cheaper with 90% top speed. Stats: veh_buys, test_drives.
(() => {
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
// v171 models: [id, name, new, used, top speed x, accel x, turn x, [width,height,length], extra parts [w,h,d,x,y,z,color?]]
const CARS={
 moto:['🏍️ Motorcycles',[['mini','Small motorcycle',700,350,.7,.7,1.15,[.8,.8,.72]],['std','Standard motorcycle',1500,800,1,1,1,[1,1,1]],
  ['cruiser','Cruiser',3800,2000,1.05,.9,.85,[1.05,.9,1.22],[[.12,.12,1.2,-.24,.45,-.6,0xcccccc],[.12,.12,1.2,.24,.45,-.6,0xcccccc],[.3,.5,.1,0,1.25,-.82,0x111111]]],
  ['sport','Sport bike',7000,3800,1.4,1.5,1.1,[1,.96,1.05],[[.46,.48,.36,0,.98,.86],[.28,.18,.5,0,1.1,-.85]]]]],
 car:['🚗 Cars',[['mini','Small hatchback',3500,1800,.85,.9,1.18,[.9,1,.72]],['std','Sedan',6000,3000,1,1,1,[1,1,1]],
  ['pickup','Pickup truck',8500,4500,.92,.9,.9,[1.08,1.12,1.1],[[.12,.45,.85,-.9,1.3,-1.72],[.12,.45,.85,.9,1.3,-1.72],[1.9,.45,.12,0,1.3,-2.12]]],
  ['sports','Sports car',22000,12000,1.5,1.6,1.15,[1.08,.72,1.02],[[2,.1,.45,0,1.75,-2.05],[.12,.6,.12,-.7,1.45,-2.05],[.12,.6,.12,.7,1.45,-2.05],[2,.08,.4,0,.35,2.2,0x15151a]]]]],
 scoot:['🛴 Electric scooters',[['std','Scooter',300,150,1,1,1,[1,1,1]],['pro','Pro scooter',800,400,1.3,1.25,1,[1.15,1.05,1.12]]]],
 ski:['🌊 Jet skis',[['mini','Small jet ski',1600,850,.8,.85,1.2,[.82,.9,.74]],['std','Jet ski',2500,1300,1,1,1,[1,1,1]],
  ['race','Racing jet ski',6500,3500,1.35,1.4,1.15,[.95,.9,1.15],[[.1,.55,.6,0,.95,-1.25]]]]]};
const RANGE=60,LOT_RANGE=8,TEST_S=60;
const key=()=>'gc_veh_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const owned=()=>{let o={};try{o=JSON.parse(localStorage.getItem(key())||'{}')||{}}catch(e){}for(const t in o)if(typeof o[t]==='string')o[t]={use:'std',have:{std:o[t]}};return o};
const save=o=>{try{localStorage.setItem(key(),JSON.stringify(o));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
let pick=null; // model being test driven
const model=(t,id)=>CARS[t][1].find(m=>m[0]===id)||CARS[t][1].find(m=>m[0]==='std');
const active=t=>model(t,pick&&pick.t===t?pick.id:(owned()[t]||{}).use);
// each new vehicle of yours gets its model's shape
const mk=window.mkVeh;window.mkVeh=function(t,x,z,h){const v=mk(t,x,z,h);if(window.__mpMk||!CARS[t])return v;
 const m=active(t),[w,ht,l]=m[7];v.model=m[0];v.body.scale.set(w,ht,l);v.rider.scale.set(v.rider.scale.x/w,v.rider.scale.y/ht,v.rider.scale.z/l);
 let paint=null;v.body.traverse&&v.body.traverse(o=>{if(!paint&&o.userData&&o.userData.role==='paint')paint=o});
 for(const[a,b,c,px,py,pz,col]of m[8]||[]){const hex=col!==undefined?col:paint?paint.material.color.getHex():0xc0392b;const part=vbox(v.body,a,b,c,px,py,pz,hex);if(col===undefined)part.userData={role:'paint',def:paint?paint.userData.def:hex}}
 return v};
if(window.GARAGE){const eff=GARAGE.eff;GARAGE.eff=t=>{const e=eff(t);if(!CARS[t])return e;const m=active(t);return Object.assign({},e,{max:e.max*m[4],ac:e.ac*m[5],turn:e.turn*m[6]})}}
const money=()=>Math.floor(missionReward);
let lot=null,test=null;
const here=()=>[P.position.x,P.position.z];
function mappedDealer(){const[x,z]=here();let hit=false;try{chunks.forEach(c=>{for(const p of c.polys||[]){if(p.bk!=='dealer'||p.x0===undefined)continue;
 if(Math.hypot(Math.max(p.x0-x,0,x-p.x1),Math.max(p.z0-z,0,z-p.z1))<=RANGE)hit=true}})}catch(e){}return hit}
const lotDist=()=>lot?Math.hypot(lot.g.position.x-P.position.x,lot.g.position.z-P.position.z):1e9;
const atDealer=()=>mappedDealer()||lotDist()<=LOT_RANGE;
function makeLot(){if(lot&&lotDist()<600)return true;
 let s=null;const[px,pz]=here();for(const d of[18,25,35,50,70]){for(let i=0;i<8&&!s;i++){const a=yaw+i*Math.PI/4,x=px+Math.sin(a)*d,z=pz+Math.cos(a)*d;if(lOK(x,z,3))s=[x,z]}if(s)break}
 if(!s)return false;if(lot)sc.remove(lot.g);
 const g=new THREE.Group(),box=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m)};
 box(.2,4,.2,-2.4,2,0,0x555a66);box(.2,4,.2,2.4,2,0,0x555a66);
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;const q=cv.getContext('2d');q.fillStyle='#1d5ab8';q.fillRect(0,0,512,128);q.fillStyle='#fff';q.font='bold 62px sans-serif';q.textAlign='center';q.fillText('DEALERSHIP',256,86);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.4,1.35),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));sign.position.y=4.2;g.add(sign);
 g.position.set(s[0],gH(s[0],s[1]),s[1]);g.rotation.y=Math.atan2(px-s[0],pz-s[1]);sc.add(g);lot={g,ll:toLL(s[0],s[1])};return true}
setInterval(()=>{if(!lot)return;try{const x=lx(lot.ll[1]),z=lz(lot.ll[0]);lot.g.position.set(x,gH(x,z),z)}catch(e){}},1000);
// ---- buying and test drives
const orig=window.spawnVeh;
function endTest(){pick=null;if(!test)return;const{v,at}=test;test=null;
 if(vs.includes(v)){const rode=drv===v;if(rode)exitVeh();killVeh(v);vs=vs.filter(x=>x!==v);
  if(rode){const x=lx(at[1]),z=lz(at[0]);P.position.set(x,gH(x,z),z)}sy('🔑 Test drive over.')}}
function testDrive(t,id){endTest();if(drv){sy('Get out of your vehicle first');return}const at=toLL(...here()),before=new Set(vs);
 pick={t,id};orig(t);const v=vs.find(x=>x.t===t&&!before.has(x));if(!v){pick=null;return}
 if(!drv)enterVeh(v);test={v,at};ae('stat','test_drives',1);sy('🔑 Test drive: '+TEST_S+' seconds.');
 const mine=test;setTimeout(()=>{if(test===mine)endTest()},TEST_S*1000)}
function ride(t,id){endTest();if(drv){sy('Get out of your vehicle first');return}const o=owned();if(!o[t]||!o[t].have[id])return;o[t].use=id;save(o);orig(t)}
function buy(t,id,kind){const m=model(t,id),price=m[kind==='new'?2:3];if(money()<price){sy('You need $'+price.toLocaleString()+'. Earn more with jobs and missions.');return}
 endTest();if(drv){sy('Get out of your vehicle first');return}missionReward-=price;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+money().toLocaleString();
 const o=owned();o[t]=o[t]||{have:{}};o[t].have[id]=kind;o[t].use=id;save(o);
 ae('stat','veh_buys',1);if(id==='sports'||id==='sport')ae('stat','sports_buys',1);try{gcSfx('door')}catch(e){}sy('🎉 You bought a '+kind+' '+m[1].toLowerCase()+'!');orig(t)}
window.spawnVeh=function(t){if(CARS[t]&&!owned()[t]){sy('You don\u2019t own that yet. Visit a dealership (bicycles are free).');open();return}pick=null;return orig(t)};
const prevFuel=window.gcFuelUse;
window.gcFuelUse=function(v,dt,f){let o=prevFuel?prevFuel(v,dt,f):f;
 if(v&&CARS[v.t]&&o>0&&!(test&&test.v===v)){const w=owned()[v.t];if(w&&w.have[v.model||w.use]==='used'&&v.v>=(window.GARAGE?GARAGE.eff(v.t):VS[v.t]).max*.9)o=0}return o};
// ---- the dealership panel
const ui=document.createElement('div');ui.style.cssText='display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9999;background:#14233d;color:#fff;border-radius:14px;padding:14px;width:min(360px,92vw);max-height:80vh;overflow:auto;font-size:14px';document.body.appendChild(ui);
const btn=(txt,fn,off)=>{const b=document.createElement('button');b.textContent=txt;b.disabled=!!off;b.style.cssText='margin:3px 4px 3px 0;padding:6px 10px;border:0;border-radius:8px;font:inherit;cursor:pointer;opacity:'+(off?.45:1);b.onclick=fn;return b};
const line=(txt,bold)=>{const d=document.createElement('div');d.textContent=txt;d.style.cssText='margin-top:8px;'+(bold?'font-weight:800':'');return d};
function open(){const here_=atDealer();let hint='Welcome! Pick a vehicle.';
 if(!here_)hint=makeLot()?'Walk to the blue DEALERSHIP sign ('+Math.round(lotDist())+' m away) or any car dealer to buy or test drive.':'Move somewhere more open, or find a car dealer.';
 const o=owned(),close=()=>ui.style.display='none',act=fn=>()=>{close();fn()};
 ui.replaceChildren(line('Dealership · Wallet $'+money().toLocaleString(),1),line(hint));
 for(const t in CARS){const[title,list]=CARS[t],w=o[t];ui.append(line(title,1));
  for(const[id,n,p,u,sp]of list){const has=w&&w.have[id];ui.append(line(n+' · speed '+Math.round(sp*100)+'%'+(has?' · yours ('+has+')':'')));
   if(has)ui.append(btn('Drive this one',act(()=>ride(t,id))));
   else ui.append(btn('Test drive',act(()=>testDrive(t,id)),!here_),btn('New $'+p.toLocaleString(),act(()=>buy(t,id,'new')),!here_),btn('Used $'+u.toLocaleString(),act(()=>buy(t,id,'used')),!here_))}}
 ui.append(line('Used vehicles are a bit slower. Bicycles are free.'),btn('Close',close));ui.style.display='block'}
const mb=document.getElementById('dealerBtn');if(mb)mb.addEventListener('click',open);
})();
