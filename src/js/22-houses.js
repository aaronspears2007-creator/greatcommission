// ---------- Houses: buy a home and walk inside ----------
// Walk up to any ordinary house and press H to buy it. After that, press E at its door to go in.
// The interior is a small room built far off-map (nothing is streamed while you're inside).
// Furniture sits in the FURN list so a future store can add/move items. Owned houses are saved per account (gc_houses_<id>).
(function(){
const PRICE_BASE=15000,PRICE_PER_M2=160,RANGE=4.2; // v95: homes cost far more (tier, size and a local market factor)
const TIERS=[[60,'Starter'],[90,'Cozy'],[140,'Family'],[220,'Estate'],[1e9,'Mansion']];
const hx=c=>parseInt(String(c).slice(1),16),okc=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const CX=-30000,CZ=-30000,W=12,D=10,H=3.2,HW=W/2,HD=D/2;
const acctKey=()=>'gc_houses_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
let owned={},loadedFor='';
function load(){const k=acctKey();if(k===loadedFor)return;loadedFor=k;try{owned=JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){owned={}}}
function save(){try{localStorage.setItem(acctKey(),JSON.stringify(owned))}catch(e){}}
function hkey(p){const c=toLL((p.x0+p.x1)/2,(p.z0+p.z1)/2);return Math.round(c[0]*20000)+','+Math.round(c[1]*20000)}
function area(p){return Math.max(35,Math.round((p.x1-p.x0)*(p.z1-p.z0)*.6))}
function mkt(p){let h=0;const k=hkey(p);for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return .85+(h%1000)/1000*.5}
function price(p){const a=area(p);return Math.round((PRICE_BASE+a*PRICE_PER_M2*(1+a/200))*mkt(p)/500)*500} // v126 economy: price grows faster than size (60 m2 about $28k, 140 m2 about $53k, 220 m2 about $89k, 400 m2 about $207k, times the local market 0.85 to 1.35)
function tier(p){const a=area(p);for(const t of TIERS)if(a<=t[0])return t[1];return 'Mansion'}
function refund(p,o){return Math.round(((o&&o.price)||price(p))*.6/50+((o&&o.spent)||0)*.3/50)*50}
function distTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
window.gcHomeOwned=p=>{try{load();return owned[hkey(p)]||null}catch(e){return null}};window.gcHomeDoorCol=p=>{try{load();const o=owned[hkey(p)];return o&&o.dec&&okc(o.dec.ed)?hx(o.dec.ed):null}catch(e){return null}};   // v118: the door system asks who owns a house and what colour its door is painted
function nearestHome(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!p.home)continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=distTo(p,x,z);if(d<bd){bd=d;b=p}}});return b}
const funds=()=>Math.floor(missionReward);
function setFunds(d){missionReward=Math.max(0,missionReward+d);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};

// ----- interior -----
const FURN=[],wins=[];let clk=null; // {name,x,z,w,d} collision boxes (room-relative); the store will fill/move these later
let room=null,state=null,lampL=null;
function shade(c,f){const r=Math.round(((c>>16)&255)*f),g=Math.round(((c>>8)&255)*f),b=Math.round((c&255)*f);return(r<<16)|(g<<8)|b}
function mat(c,e){return new THREE.MeshLambertMaterial({color:c,emissive:e||0x000000})}
function box(g,w,h,d,x,y,z,c,e){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,e));m.position.set(x,y,z);g.add(m);return m}
function solid(g,name,w,h,d,x,z,c,y0){box(g,w,h,d,CX+x,(y0||0)+h/2,CZ+z,c);FURN.push({name,x:CX+x,z:CZ+z,w,d})}
function build(seed,dc){dc=dc||{};const ic=(k,d)=>okc(dc[k])?hx(dc[k]):d,xs_=dc.x||{};
 if(room){sc.remove(room);room.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
 FURN.length=0;lampL=null;
 const g=new THREE.Group(),walls=[0x555a60,0x5b6066,0x50565d,0x62666b,0x555b61,0x5c5e60],wc=ic('iw',walls[seed%walls.length]);
 // floor, ceiling
 box(g,W,.2,D,CX,-.1,CZ,ic('ifl',0x41464c));box(g,W,.2,D,CX,H+.1,CZ,0x454a50);
 // rug
 box(g,4.2,.03,3,CX+1.8,.02,CZ+.4,ic('ir',0x8a2f3a));
 // walls (south wall has a doorway gap at the middle)
 box(g,W,H,.25,CX,H/2,CZ-HD-.125,wc);box(g,.25,H,D,CX-HW-.125,H/2,CZ,wc);box(g,.25,H,D,CX+HW+.125,H/2,CZ,wc);
 box(g,W/2-1.1,H,.25,CX-HW/2-.55,H/2,CZ+HD+.125,wc);box(g,W/2-1.1,H,.25,CX+HW/2+.55,H/2,CZ+HD+.125,wc);box(g,2.2,H-2.4,.25,CX,2.4+(H-2.4)/2,CZ+HD+.125,wc);
 box(g,2.2,.04,.8,CX,.03,CZ+HD-.3,0x5b3a21); // welcome mat at the door
 // baseboards
 box(g,W,.15,.06,CX,.08,CZ-HD+.03,0x6d5a45);box(g,.06,.15,D,CX-HW+.03,.08,CZ,0x6d5a45);box(g,.06,.15,D,CX+HW-.03,.08,CZ,0x6d5a45);
 // windows (bright panes) on the north and east walls
 wins.length=0;for(const wx of[-3.2,3.2])wins.push(box(g,2,1.3,.05,CX+wx,1.8,CZ-HD+.03,0x667783,0x202a33));
 wins.push(box(g,.05,1.3,2,CX+HW-.03,1.8,CZ-1.5,0x667783,0x202a33));
 // picture frame
 box(g,1.1,.8,.05,CX,1.9,CZ-HD+.04,0x4a3426);box(g,.95,.65,.06,CX,1.9,CZ-HD+.05,0x5d8fb3);
 // bedroom corner (north-west): bed + nightstand
 solid(g,'bed',2.1,.55,2.5,-HW+1.35,-HD+1.55,ic('ib',0x4a6fa5));box(g,2.1,.12,.5,CX-HW+1.35,.75,CZ-HD+.55,0xa6a8ac);box(g,2.1,.5,.12,CX-HW+1.35,.55,CZ-HD+.3,0x6b4a2b);
 solid(g,'nightstand',.6,.55,.6,-HW+2.9,-HD+.5,0x7a5230);
 // kitchen (west wall): counter + fridge
 solid(g,'counter',.8,.95,3,-HW+.55,.7,0x8f8b82);box(g,.82,.06,3.05,CX-HW+.55,.97,CZ+.7,0x3b3b3b);
 solid(g,'fridge',.9,2,.9,-HW+.6,2.6,0x9aa0a4);
 // light switch on the east wall by the front door (v56)
 box(g,.08,.28,.18,CX+HW-.14,1.3,CZ+HD-1.7,0xa8a79f,0x333328);
 // living area (east): sofa facing the middle, coffee table
 solid(g,'sofa',1,.8,2.6,HW-1,1.2,ic('is',0x7a3b3b));box(g,.3,.9,2.6,CX+HW-.4,.45,CZ+1.2,okc(dc.is)?shade(hx(dc.is),.85):0x6a3030);
 solid(g,'coffee table',1,.45,1.5,HW-2.6,1.2,0x6d4b2c);
 // dining table + chairs (middle-south)
 solid(g,'table',1.6,.78,1.1,-1.2,2.2,0x8b5e34);
 for(const cx of[-1.9,-.5])solid(g,'chair',.45,.5,.45,cx,3.2,0x5c3d22);
 // bookshelf (empty for now) on the north wall
 solid(g,'shelf',1.6,1.9,.4,2.4,-HD+.35,0x6b4a2b);for(let i=0;i<4;i++)box(g,1.5,.05,.38,CX+2.4,.4+i*.45,CZ-HD+.35,0x3d2b19);
 mkClock(g);decor(g);
 // v95 interior extras (bought in the decorate panel)
 if(xs_.plants)for(const[px,pz]of[[HW-.6,-HD+.6],[-HW+.6,HD-.6]]){box(g,.42,.36,.42,CX+px,.18,CZ+pz,0x8a4b2a);box(g,.12,.5,.12,CX+px,.6,CZ+pz,0x3d6b2e);for(const[lx,lz,ly]of[[.14,.05,.95],[-.14,-.06,1.1],[.02,.14,1.25],[-.05,-.14,.85]])box(g,.34,.2,.34,CX+px+lx,ly,CZ+pz+lz,0x2f8a3e)}
 if(xs_.art){const cv=[[0xd9534f,0xf0ad4e],[0x5bc0de,0x337ab7],[0x5cb85c,0xf7e08a]];[[-HW+.14,.7,0,1.9],[-HW+.14,2.5,0,1.9]].forEach(([ax,az,,ay],i)=>{box(g,.06,.85,.7,CX+ax,ay,CZ+az-0.2,0x3a2a1c);box(g,.07,.7,.55,CX+ax+.01,ay+.07,CZ+az-0.2,cv[i][0]);box(g,.08,.28,.4,CX+ax+.02,ay+.14,CZ+az-0.2,cv[i][1])});box(g,.9,.7,.06,CX-3.4,1.7,CZ+HD-.18,0x3a2a1c);box(g,.78,.58,.07,CX-3.4,1.76,CZ+HD-.19,cv[2][0]);box(g,.5,.2,.08,CX-3.4,1.86,CZ+HD-.2,cv[2][1])}
 if(xs_.lamp){box(g,.08,1.5,.08,CX+HW-.7,.75,CZ+3.5,0x2c2c2c);box(g,.4,.34,.4,CX+HW-.7,1.65,CZ+3.5,0xfff0b8,0xffd77a);box(g,.3,.05,.3,CX+HW-.7,.03,CZ+3.5,0x2c2c2c);lampL=new THREE.PointLight(0xffe2a0,.5,9);lampL.position.set(CX+HW-.9,1.7,CZ+3.5);g.add(lampL)}
 // lights
 const a=gcAmb();g.add(a);hl={a:a,p:[],off:false};if(lampL){hl.p.push(lampL);lampL=null}
 for(const[lx,lz]of[[-2.5,-1.5],[2.5,1]]){const l=new THREE.PointLight(0xc4cbd2,.28,13);hl.p.push(l);l.position.set(CX+lx,2.8,CZ+lz);g.add(l);box(g,.5,.08,.5,CX+lx,H-.04,CZ+lz,0x777e85,0x15191e)}
 sc.add(g);room=g;
}

// ----- wall clock, seasonal decorations, window light -----
function mkClock(g){clk=null;if(!document.createElement)return;try{const cv=document.createElement('canvas');cv.width=256;cv.height=96;const t=new THREE.CanvasTexture(cv);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.56),new THREE.MeshBasicMaterial({map:t}));m.position.set(CX,2.75,CZ-HD+.07);g.add(m);clk={cv:cv,t:t};drawClock()}catch(e){clk=null}}
function drawClock(){if(!clk)return;const x=clk.cv.getContext('2d'),I=window.gcDateInfo?window.gcDateInfo():null;x.fillStyle='#10161c';x.fillRect(0,0,256,96);x.textAlign='center';x.fillStyle='#7dffb0';x.font='bold 44px monospace';x.fillText(I?I.time:'--:--',128,50);x.fillStyle='#cfe8ff';x.font='bold 22px sans-serif';x.fillText(I?I.dateStr+(I.hols.length?' '+I.hols[0].i:''):'',128,84);clk.t.needsUpdate=true}
function decor(g){
 const I=window.gcDateInfo?window.gcDateInfo():null;if(!I)return;
 if(I.seasons.xmas){const tx=4.6,tz=-3.4;box(g,.22,.4,.22,CX+tx,.2,CZ+tz,0x5a3a1f);box(g,1.1,.5,1.1,CX+tx,.65,CZ+tz,0x1e6b2f);box(g,.8,.45,.8,CX+tx,1.12,CZ+tz,0x25803a);box(g,.5,.4,.5,CX+tx,1.52,CZ+tz,0x2d9645);box(g,.16,.16,.16,CX+tx,1.82,CZ+tz,0xffe066,0xffd23f);
  const lc=[0xff4040,0x40a0ff,0xffd23f,0xff8cf0];for(let i=0;i<10;i++){const a=i*2.4,r=.18+.07*(i%4),y=.55+.12*i;box(g,.07,.07,.07,CX+tx+Math.cos(a)*r*2,y,CZ+tz+Math.sin(a)*r*2,lc[i%4],lc[i%4])}
  for(const[gx,gz,c]of[[-.5,.55,0xc23b3b],[.45,.6,0x3b7fc2],[.05,.7,0xd6b13a]])box(g,.22,.2,.22,CX+tx+gx,.1,CZ+tz+gz,c);
  FURN.push({name:'tree',x:CX+tx,z:CZ+tz,w:1.1,d:1.1})}
 if(I.seasons.halloween){box(g,.38,.3,.38,CX+HW-2.6,.6,CZ+1.2,0xe8741c,0x3a1a00);box(g,.07,.1,.07,CX+HW-2.6,.8,CZ+1.2,0x2e7d32)}
 if(I.seasons.easter){const ec=[0xff8fb1,0x8fd3ff,0xfff176,0xb39ddb];for(let i=0;i<4;i++)box(g,.12,.16,.12,CX-1.7+i*.22,.86,CZ+2.2,ec[i])}
}
function tint(){if(!wins.length)return;const h=tod;let c,e;if(h>=8&&h<17){c=0xbfe4ff;e=0x6fa8d8}else if((h>=6&&h<8)||(h>=17&&h<19.5)){c=0xffc890;e=0xc77a3a}else{c=0x0d1a33;e=0x0a1430}for(const w of wins){w.material.color.setHex(c);w.material.emissive.setHex(e)}}
setInterval(()=>{if(window.HIN&&room){try{drawClock();tint()}catch(e){}}},1000);
function blk(x,z,r){
 if(x<CX-HW+.3+r||x>CX+HW-.3-r||z<CZ-HD+.3+r||z>CZ+HD-.3-r){
  // let the player stand in the doorway to leave
  if(!(Math.abs(x-CX)<1&&z>CZ+HD-.9&&z<CZ+HD+1.2))return true
 }
 for(const f of FURN){if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true}
 return false
}
function camClamp(){cam.position.x=Math.max(CX-HW+.3,Math.min(CX+HW-.3,cam.position.x));cam.position.z=Math.max(CZ-HD+.3,Math.min(CZ+HD-.3,cam.position.z));cam.position.y=Math.max(.4,Math.min(H-.3,cam.position.y))}

// ----- enter / leave -----
let hl={a:null,p:[],off:false};
function atDoor(){return window.HIN&&Math.abs(P.position.x-CX)<1.6&&P.position.z>CZ+HD-1.4}
function enter(p){
 if(drv){say('Get out of your vehicle first');return}
 if(window.GCD&&!p._gt){GCD.gate(p,()=>{p._gt=1;try{enter(p)}finally{p._gt=0}},{tp:1});return}   // v118: the front door swings open first
 let seed=0;const k=hkey(p);for(let i=0;i<k.length;i++)seed=(seed*31+k.charCodeAt(i))>>>0;
 load();build(seed,(owned[k]||{}).dec);
 state={x:P.position.x,z:P.position.z,yaw:yaw,p:p,seed:seed,out:{x:P.position.x,z:P.position.z}};
 window.HIN={blk,cam:camClamp};try{tint()}catch(e){}
 P.position.set(CX,0,CZ+HD-1.6);yaw=Math.PI;pitch=0;
 ae('stat','house_in',1);try{gcSfx('door')}catch(e){};say('Welcome home! Walk back to the door and press E to leave.')
}
function leave(){
 if(!state)return;const s=state;
 window.HIN=null;try{gcSfx('door')}catch(e){};
 // step out in front of the house (the spot you entered from)
 P.position.set(s.out.x,0,s.out.z);yaw=s.yaw;
 if(room){sc.remove(room);room.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});room=null}
 state=null;say('You left your house')
}
function sell(p){
 load();const k=hkey(p),o=owned[k];if(!o)return;
 const c=refund(p,o);
 if(!window.confirm('Sell this house for $'+c.toLocaleString()+'? (60% of the price plus 30% of what you spent decorating)'))return;
 delete owned[k];save();setFunds(c);ae('stat','house_sold',1);ae('stat','house_sale_inc',c);flagTick();
 banner('HOUSE SOLD','You received $'+c.toLocaleString(),3500)
}
function switchNear(){return window.HIN&&room&&state&&Math.hypot(P.position.x-(CX+HW-.6),P.position.z-(CZ+HD-1.7))<1.7}
function fridgeNear(){return window.HIN&&room&&state&&Math.hypot(P.position.x-(CX-HW+.6),P.position.z-(CZ+2.6))<2.2}
function toggleLights(){hl.off=!hl.off;if(hl.a)hl.a.intensity=hl.off?.12:.7*[.8,1,1.3][window.gcIntIdx?gcIntIdx():1];hl.p.forEach(l=>{l.intensity=hl.off?0:.9});try{gcSfx('click')}catch(e){}if(hl.off)ae('stat','lights_off',1);say(hl.off?'Lights off':'Lights on')}
function openFridge(){ae('stat','fridge_opens',1);try{gcSfx('door')}catch(e){}say('You open the fridge. Eat, drink or cook from your pack.');if(window.gcPack)gcPack()}
function bedNear(){return window.HIN&&room&&state&&Math.hypot(P.position.x-(CX-HW+1.35),P.position.z-(CZ-HD+1.55))<2.6}
 window.gcSleepIn=sleep;
function sleep(pay){if(typeof pay!=='function')pay=null;
 if(Math.abs(rateMin-1/60)<1e-9){if(pay&&!pay())return; // real-time clock: rest to refill energy, the clock does not skip
  const o2=document.createElement('div');o2.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity .8s;z-index:50;pointer-events:none';document.body.appendChild(o2);requestAnimationFrame(()=>{o2.style.opacity='1'});
  setTimeout(()=>{if(window.gcRest)gcRest();o2.style.opacity='0';setTimeout(()=>o2.remove(),900);say(pay?'You rest in your room. Energy is full again.':'You rest in your bed. Energy is full again.')},1400);return}
 if(!pay&&!window.confirm('Sleep until 7:00 AM?'))return;if(pay&&!pay())return;
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity .8s;z-index:50;pointer-events:none';document.body.appendChild(ov);
 requestAnimationFrame(()=>{ov.style.opacity='1'});
 setTimeout(()=>{if(tod>=7&&window.gcDayRoll)gcDayRoll(1);tod=7;if(window.gcRest)gcRest();ae('stat','sleeps',1);ov.style.opacity='0';setTimeout(()=>ov.remove(),900);say('Good morning! It is 7:00 AM')},1000)
}
function buy(p){
 load();const k=hkey(p);if(owned[k]){say('You already own this house');return}
 const c=price(p);
 if(funds()<c){say('This house costs $'+c.toLocaleString()+' \u2014 you have $'+funds().toLocaleString()+' in your wallet');return}
 if(!window.confirm('Buy this '+tier(p)+' house for $'+c.toLocaleString()+'?'))return;
 setFunds(-c);owned[k]={price:c,t:Date.now(),spent:0,dec:{}};save();
 ae('stat','house_buy',1);ae('stat','house_spent',c);ae('stat','house_flag',1);if(tier(p)==='Estate'||tier(p)==='Mansion')ae('stat','house_big',1);
 banner('HOUSE PURCHASED','You paid $'+c.toLocaleString()+' \u2014 press E at the door to go inside. Tap DECORATE to paint it and make it yours',5500)
}

// ----- owned-house flag (v37) -----
// A white pole with a green flag stands at the front corner of every house you own (built when its map chunk loads, removed when it unloads).
const xlG=new THREE.SphereGeometry(.11,6,6),xlM=[0xff3b3b,0x3bff6a,0xffd23f,0x3ba8ff].map((c,i)=>gcCBreg(new THREE.MeshBasicMaterial({color:c}),c,[0xe69f00,0x56b4e9,0xf0e442,0xcc79a7][i]));let xlOn=false;
const FL=new Map(),flPoleM=new THREE.MeshLambertMaterial({color:0xdddddd}),flM=new THREE.MeshLambertMaterial({color:0x2e9e5b,side:THREE.DoubleSide}),flKnobM=new THREE.MeshLambertMaterial({color:0xf2c14e});
function mkFlag(p){const g=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,6,6),flPoleM);pole.position.y=3;g.add(pole);const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.95),flM);fl.position.set(.8,5.45,0);g.add(fl);const kn=new THREE.Mesh(new THREE.SphereGeometry(.12,6,6),flKnobM);kn.position.y=6.05;g.add(kn);g.userData.fl=fl;g.position.set(p.x1+.9,0,p.z1+.9);
 const lg=new THREE.Group(),w=p.x1-p.x0,n=Math.max(4,Math.min(18,Math.round(w/.9)));
 for(let i=0;i<=n;i++){const b=new THREE.Mesh(xlG,xlM[i%4]);b.userData.i=i;b.position.set(p.x0-p.x1-.9+w*i/n,2.5+(i%2?.12:0),-.75);lg.add(b)}
 lg.visible=false;g.add(lg);g.userData.lg=lg;sc.add(g);return g}
// ----- v95: exterior paint and extras. One vertex-coloured mesh per owned house, laid 3.5 cm over the original walls (windows and door details sit above it) -----
const PT=new Map(),EXK=['ew','er','ed','et'],EXX=['fence','garden','mailbox','porch'];
function extSig(o){const d=(o&&o.dec)||{};const a=EXK.filter(k=>okc(d[k])).map(k=>k+d[k]);const x=d.x||{};EXX.forEach(k=>{if(x[k])a.push(k)});return a.join('|')}
function mkB(){const P=[],C=[];let c=[1,1,1];return{col(h){c=[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255]},qd(a,b,d,e){for(const v of[a,b,d,a,d,e]){P.push(v[0],v[1],v[2]);C.push(c[0],c[1],c[2])}},tri(a,b,d){for(const v of[a,b,d]){P.push(v[0],v[1],v[2]);C.push(c[0],c[1],c[2])}},
 mesh(mat){if(!P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return new THREE.Mesh(g,mat)}}}
function bxf(B,x,y0,z,sx,sy,sd,u,n){const hx2=sx/2,hd=sd/2,Cn=(i,j)=>[x+u[0]*hx2*i+n[0]*hd*j,z+u[1]*hx2*i+n[1]*hd*j],y1=y0+sy,V=(c,y)=>[c[0],y,c[1]],a=Cn(-1,-1),b=Cn(1,-1),c=Cn(1,1),d=Cn(-1,1);
 B.qd(V(a,y1),V(b,y1),V(c,y1),V(d,y1));B.qd(V(a,y0),V(b,y0),V(b,y1),V(a,y1));B.qd(V(b,y0),V(c,y0),V(c,y1),V(b,y1));B.qd(V(c,y0),V(d,y0),V(d,y1),V(c,y1));B.qd(V(d,y0),V(a,y0),V(a,y1),V(d,y1))}
function frameOf(p){const q=p.pts,n=q.length/2;let ei=0,el=0;for(let i=0;i<n;i++){const j=(i+1)%n,l=Math.hypot(q[2*j]-q[2*i],q[2*j+1]-q[2*i+1]);if(l>el){el=l;ei=i}}
 if(p.fe>=0&&p.fe<n){ei=p.fe;const j=(ei+1)%n;el=Math.hypot(q[2*j]-q[2*ei],q[2*j+1]-q[2*ei+1])}
 const j=(ei+1)%n,ax=q[2*ei],az=q[2*ei+1],bx_=q[2*j],bz=q[2*j+1],fl=Math.max(el,2),ux=(bx_-ax)/fl,uz=(bz-az)/fl,mx=(ax+bx_)/2,mz=(az+bz)/2,cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;let ox=uz,oz=-ux;if(ox*(mx-cx)+oz*(mz-cz)<0){ox=-ox;oz=-oz}
 return{fl,u:[ux,uz],n:[ox,oz],m:[mx,mz]}}
function mkPaint(p,d){const B=mkB(),L=mkB(),q=p.pts,n=q.length/2,h=p.h||4,fr=frameOf(p),F=(s,dd)=>[fr.m[0]+fr.u[0]*s+fr.n[0]*dd,fr.m[1]+fr.u[1]*s+fr.n[1]*dd],x=d.x||{};
 let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}const sg=A>0?1:-1;
 const edges=[];for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],az=q[2*i+1],bx_=q[2*j],bz=q[2*j+1],dx=bx_-ax,dz=bz-az,l=Math.hypot(dx,dz)||1;edges.push({ax,az,bx:bx_,bz,nx:sg*dz/l,nz:-sg*dx/l})}
 const band=(o,y0,y1)=>{for(const e of edges)B.qd([e.ax+e.nx*o,y0,e.az+e.nz*o],[e.bx+e.nx*o,y0,e.bz+e.nz*o],[e.bx+e.nx*o,y1,e.bz+e.nz*o],[e.ax+e.nx*o,y1,e.az+e.nz*o])};
 if(okc(d.ew)){B.col(hx(d.ew));band(.035,0,h)}
 if(okc(d.et)){B.col(hx(d.et));band(.06,0,.4);band(.06,Math.max(.5,h-.35),h)}
 if(okc(d.ed)){B.col(hx(d.ed));const a=F(-.5,.11),b=F(.5,.11);B.qd([a[0],0,a[1]],[b[0],0,b[1]],[b[0],2.3,b[1]],[a[0],2.3,a[1]]);B.col(0xd9b13a);const k=F(.32,.13);bxf(B,k[0],1.0,k[1],.12,.12,.08,fr.u,fr.n)}
 if(okc(d.er)||okc(d.ew)){
  if(p.rq){const r=p.rq,H=p.rrh,P_=i=>[r[i][0],h,r[i][1]],Av=[(r[1][0]+r[2][0])/2,h+H,(r[1][1]+r[2][1])/2],Bv=[(r[3][0]+r[0][0])/2,h+H,(r[3][1]+r[0][1])/2],up=v=>[v[0],v[1]+.05,v[2]];
   if(okc(d.er)){B.col(hx(d.er));B.qd(up(P_(0)),up(P_(1)),up(Av),up(Bv));B.qd(up(P_(2)),up(P_(3)),up(Bv),up(Av))}
   if(okc(d.ew)){B.col(hx(d.ew));const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;for(const[a,b,t]of[[P_(1),P_(2),Av],[P_(3),P_(0),Bv]]){let nx=(a[0]+b[0])/2-cx,nz=(a[2]+b[2])/2-cz;const l=Math.hypot(nx,nz)||1;nx=nx/l*.035;nz=nz/l*.035;B.tri([a[0]+nx,a[1],a[2]+nz],[b[0]+nx,b[1],b[2]+nz],[t[0]+nx,t[1],t[2]+nz])}}}
  else if(okc(d.er)){B.col(hx(d.er));const tr=THREE.ShapeUtils.triangulateShape(Array.from({length:n},(_,i)=>new THREE.Vector2(q[2*i],q[2*i+1])),[]);tr.forEach(t=>B.tri([q[2*t[0]],h+.06,q[2*t[0]+1]],[q[2*t[1]],h+.06,q[2*t[1]+1]],[q[2*t[2]],h+.06,q[2*t[2]+1]]))}}
 // extras
 const half=fr.fl/2;
 if(x.fence){B.col(0xf4f1e8);for(let s=-half-.8;s<=half+.8;s+=.55){if(Math.abs(s)<1.5)continue;const c=F(s,3.3);bxf(B,c[0],0,c[1],.12,.95,.06,fr.u,fr.n)}
  for(const[y,hh]of[[.25,.07],[.65,.07]]){for(const[a,b]of[[-half-.8,-1.5],[1.5,half+.8]]){const m=F((a+b)/2,3.3);bxf(B,m[0],y,m[1],Math.max(.2,b-a),hh,.05,fr.u,fr.n)}}}
 if(x.garden){const fc=[0xff6f91,0xffd23f,0xb48cff,0xffffff,0xff8c42];for(const sd of[-1,1]){B.col(0x5a3a1f);const c=F(sd*2.7,1.3);bxf(B,c[0],0,c[1],2.4,.28,.8,fr.u,fr.n);for(let i=0;i<7;i++){B.col(fc[(i+(sd>0?2:0))%5]);const f=F(sd*2.7-1+i*.33,1.3+((i%2)?.15:-.15));bxf(B,f[0],.28,f[1],.16,.18+(i%3)*.04,.16,fr.u,fr.n)}B.col(0x3f8f45);const g2=F(sd*2.7,1.3);bxf(B,g2[0],.28,g2[1],2.2,.08,.6,fr.u,fr.n)}}
 if(x.mailbox){const c=F(half*.85+.6,6);B.col(0x6b4a2b);bxf(B,c[0],0,c[1],.1,1.05,.1,fr.u,fr.n);B.col(0x2d5fa8);bxf(B,c[0],1.05,c[1],.55,.3,.34,fr.u,fr.n);B.col(0xd9302c);const f=F(half*.85+.6+.3,6);bxf(B,f[0],1.1,f[1],.04,.28,.06,fr.u,fr.n)}
 if(x.porch){L.col(0xfff0b0);for(const sd of[-1.35,1.35]){const c=F(sd,.16);bxf(L,c[0],2.35,c[1],.2,.3,.12,fr.u,fr.n)}}
 const g=new THREE.Group(),m1=B.mesh(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})),m2=L.mesh(new THREE.MeshBasicMaterial({vertexColors:true}));if(m1)g.add(m1);if(m2)g.add(m2);sc.add(g);return g}
function dropPT(g){sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
function paintSync(p,o){const sg=extSig(o),e=PT.get(p);if(sg){if(!e||e.sg!==sg){if(e)dropPT(e.g);try{PT.set(p,{sg:sg,g:mkPaint(p,o.dec||{})})}catch(err){PT.delete(p)}}}else if(e){dropPT(e.g);PT.delete(p)}}
function flagTick(){load();if(!Object.keys(owned).length&&!FL.size&&!PT.size)return;const seen=new Set();
 if(!window.HIN)chunks.forEach(ch=>{for(const p of ch.polys||[]){const ow=p.home&&owned[hkey(p)];if(!ow)continue;seen.add(p);if(!FL.has(p))FL.set(p,mkFlag(p));paintSync(p,ow)}});
 PT.forEach((e,p)=>{if(!seen.has(p)){dropPT(e.g);PT.delete(p)}});
 let xm=false;try{const I=window.gcDateInfo&&window.gcDateInfo();xm=!!(I&&I.seasons.xmas)}catch(e){}
 FL.forEach(g=>{if(g.userData.lg)g.userData.lg.visible=xm});
 if(xm&&FL.size&&!xlOn){xlOn=true;ae('stat','xmas_lights',FL.size)}if(!xm)xlOn=false;
 FL.forEach((g,p)=>{if(!seen.has(p)){sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});FL.delete(p)}})}
setInterval(()=>{try{flagTick()}catch(e){}},1500);
setInterval(()=>{if(!FL.size)return;const n=Date.now()/1000,ph=Math.floor(n*1.5);FL.forEach(g=>{g.userData.fl.rotation.y=Math.sin(n*2.2)*.3;const lg=g.userData.lg;if(lg&&lg.visible)lg.children.forEach(b=>{b.material=xlM[(b.userData.i+ph)%4]})})},100);


// ----- v95: DECORATE panel (paint, trim, roof, door, floors, furniture colours and extras). Costs scale with the house price. -----
const PAL=['#f4efe4','#e8d8b8','#d9b99b','#c9d9e8','#a8cfa8','#e9b8bc','#f2d56a','#dd8f60','#b5554b','#7ea2c6','#5f8a69','#8a6d9b','#6b7078','#2b2f36'];
const ROWS={ext:[['ew','Wall paint',1500],['et','Trim',600],['er','Roof',1800],['ed','Front door',400]],int:[['iw','Wall paint',900],['ifl','Floor',1500],['ir','Rug',300],['is','Sofa',500],['ib','Bedspread',500]]};
const XTRA={ext:[['fence','Picket fence',2500],['garden','Flower beds',1800],['mailbox','Mailbox',400],['porch','Porch lights',700]],int:[['plants','House plants',600],['art','Wall art',800],['lamp','Floor lamp',500]]};
const dp=document.createElement('div');dp.id='decPop';dp.className='pop';dp.innerHTML='<div class="popCard" style="width:min(480px,100%)"><h2>\uD83C\uDFA8 Decorate <button class="x" data-x>Close</button></h2><div id="decBody"></div></div>';document.body.appendChild(dp);
const dcss=document.createElement('style');dcss.textContent='#decPop .dr{background:#26222f;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px}#decPop .sw{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center}#decPop .sw i{width:26px;height:26px;border-radius:6px;border:2px solid #fff6;cursor:pointer;display:inline-block}#decPop .sw i.on{border-color:#fff;box-shadow:0 0 0 2px #ffd447}#decPop input[type=color]{width:34px;height:28px;padding:0;border:0;background:none}#decPop .tg{display:flex;justify-content:space-between;align-items:center;gap:8px}#decPop .tab{display:flex;gap:6px;margin:6px 0}#decPop .tab button{flex:1;opacity:.6}#decPop .tab button.on{opacity:1;outline:2px solid #ffd447}';document.head.appendChild(dcss);
let dTab='ext',dHome=null;
const cm=(p)=>Math.max(.6,Math.min(3,((owned[hkey(p)]||{}).price||price(p))/30000)),dcost=(p,b)=>Math.round(b*cm(p)/10)*10;
function decTarget(){if(window.HIN&&state)return state.p;load();const p=nearestHome(RANGE+3);return p&&owned[hkey(p)]?p:null}
function relook(){try{flagTick()}catch(e){}if(window.HIN&&room&&state){const o=owned[hkey(state.p)];build(state.seed,o&&o.dec)}}
function spend(p,o,c,what){if(funds()<c){say(what+' costs $'+c.toLocaleString()+' \u2014 you have $'+funds().toLocaleString());return false}setFunds(-c);o.spent=(o.spent||0)+c;ae('stat','house_decor_spent',c);return true}
function setPaint(k,v,b){const p=dHome;if(!p)return;load();const o=owned[hkey(p)];if(!o)return;o.dec=o.dec||{};if(v!==null&&!okc(v))return;if(v===null){delete o.dec[k]}else{if(o.dec[k]===v)return;if(!spend(p,o,dcost(p,b),'That'))return;o.dec[k]=v;ae('stat','house_paint',1)}
 save();relook();drender()}
function toggleX(k,b){const p=dHome;if(!p)return;load();const o=owned[hkey(p)];if(!o)return;o.dec=o.dec||{};o.dec.x=o.dec.x||{};if(o.dec.x[k]){delete o.dec.x[k]}else{if(!spend(p,o,dcost(p,b),'That'))return;o.dec.x[k]=1;ae('stat','house_extras',1)}
 save();relook();drender()}
function drender(){const p=dHome;if(!p){dp.style.display='none';return}load();const o=owned[hkey(p)]||{},d=o.dec||{},x=d.x||{};
 let h='<div style="font-size:12px;opacity:.85">'+tier(p)+' house \u00B7 Wallet <b>$'+funds().toLocaleString()+'</b> \u00B7 spent decorating <b>$'+(o.spent||0).toLocaleString()+'</b><br>Pick a colour to pay for the paint job. Tap the same row\u2019s \u2715 to go back to the original look for free.</div>';
 h+='<div class="tab"><button data-t="ext" class="'+(dTab==='ext'?'on':'')+'">\uD83C\uDFE0 Outside</button><button data-t="int" class="'+(dTab==='int'?'on':'')+'">\uD83D\uDECB\uFE0F Inside</button></div>';
 if(dTab==='int'&&!window.HIN)h+='<div class="dr" style="color:#ffd9a0">You can change the inside from here, and you will see it when you walk in.</div>';
 for(const[k,lab,b]of ROWS[dTab]){const c=dcost(p,b);h+='<div class="dr"><div class="tg"><b>'+lab+'</b><span>$'+c.toLocaleString()+' each change</span></div><div class="sw">'+PAL.map(cl=>'<i data-k="'+k+'" data-v="'+cl+'" data-b="'+b+'" style="background:'+cl+'" class="'+(String(d[k]).toLowerCase()===cl?'on':'')+'"></i>').join('')+'<input type="color" data-k="'+k+'" data-b="'+b+'" value="'+(okc(d[k])?d[k]:'#cccccc')+'" title="Any colour"><i data-k="'+k+'" data-v="" style="background:#0000;text-align:center;line-height:22px;font-size:14px;color:#fff">\u2715</i></div></div>'}
 h+='<div class="dr"><b>Extras</b>';for(const[k,lab,b]of XTRA[dTab]){const c=dcost(p,b);h+='<div class="tg" style="margin-top:6px"><span>'+lab+(x[k]?' \u2705':'')+'</span><button data-x2="'+k+'" data-b="'+b+'">'+(x[k]?'Remove':'Buy $'+c.toLocaleString())+'</button></div>'}h+='</div>';
 document.getElementById('decBody').innerHTML=h}
function openDec(){const p=decTarget();if(!p){say('Stand next to a house you own (or go inside it) to decorate it');return}dHome=p;drender();dp.style.display='flex'}
dp.addEventListener('click',e=>{if(e.target===dp||e.target.closest('[data-x]')){dp.style.display='none';return}const t=e.target.closest('[data-t]');if(t){dTab=t.dataset.t;drender();return}const sw=e.target.closest('i[data-k]');if(sw){const v=sw.dataset.v;setPaint(sw.dataset.k,v===''?null:v,+sw.dataset.b||0);return}const x2=e.target.closest('[data-x2]');if(x2)toggleX(x2.dataset.x2,+x2.dataset.b||0)});
dp.addEventListener('change',e=>{const i=e.target.closest('input[type=color]');if(i)setPaint(i.dataset.k,i.value.toLowerCase(),+i.dataset.b||0)});
addEventListener('keydown',e=>{if(e.code==='Escape')dp.style.display='none'});

// ----- UI -----
const bb=document.createElement('button');bb.id='houseBtn';bb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 198px);z-index:5;background:#1f5a3a;color:white;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bb);
const sb=document.createElement('button');sb.id='sellBtn';sb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 144px);z-index:5;background:#7a3b1b;color:white;border:2px solid #fff;border-radius:9px;padding:8px 12px;font-weight:800;font-size:13px';document.getElementById('actStack').appendChild(sb);sb.onclick=()=>{if(cur)sell(cur)};
const db=document.createElement('button');db.id='decBtn';db.textContent='\uD83C\uDFA8 DECORATE';db.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 252px);z-index:5;background:#6a3a8a;color:white;border:2px solid #fff;border-radius:9px;padding:10px 12px;font-weight:800;font-size:13px';document.getElementById('actStack').appendChild(db);db.onclick=openDec;
let cur=null,mode='';
function refreshBtn(){
 let t='',m='';
 if(!paused&&!over&&!drv){
  if(window.HIN){if(atDoor()){t='\uD83D\uDEAA LEAVE HOUSE \u00B7 E';m='leave'}else if(bedNear()){t='\uD83D\uDECF\uFE0F SLEEP \u00B7 E';m='sleep'}else if(switchNear()){t='\uD83D\uDCA1 LIGHTS \u00B7 E';m='lights'}else if(fridgeNear()){t='\uD83E\uDDCA FRIDGE \u00B7 E';m='fridge'}}
  else{load();const p=nearestHome(RANGE);if(p){cur=p;if(owned[hkey(p)]){t='\uD83C\uDFE0 ENTER YOUR HOUSE \u00B7 E';m='enter'}else{t='\uD83C\uDFE0 BUY '+tier(p).toUpperCase()+' HOUSE $'+price(p).toLocaleString()+' \u00B7 H';m='buy'}}}
 }
 mode=m;db.style.display=(m==='enter'||(window.HIN&&room&&state))?'block':'none';bb.style.display=t?'block':'none';if(t&&bb.textContent!==t)bb.textContent=t;sb.style.display=m==='enter'?'block':'none';if(m==='enter'&&cur){const c=refund(cur,owned[hkey(cur)]),tt='\uD83D\uDCB0 SELL $'+c.toLocaleString();if(sb.textContent!==tt)sb.textContent=tt}
}
setInterval(refreshBtn,250);
function act(){ // E
 if(paused||over)return false;
 if(window.HIN){if(atDoor())leave();else if(bedNear())sleep();else if(switchNear())toggleLights();else if(fridgeNear())openFridge();else say('Walk to the front door to leave, to your bed to sleep, to the fridge to eat, or to the switch for the lights');return true}
 if(drv)return false;
 load();const p=nearestHome(RANGE);if(p&&owned[hkey(p)]){enter(p);return true}
 return false
}
bb.onclick=()=>{if(mode==='buy'&&cur)buy(cur);else if(mode==='enter'&&cur)enter(cur);else if(mode==='leave')leave();else if(mode==='sleep')sleep();else if(mode==='lights')toggleLights();else if(mode==='fridge')openFridge()};
// E: house first, then the existing church / knock logic
const oldCp=window.cpInteract;window.cpInteract=function(){if(act())return true;return oldCp?oldCp():false};
// If the old church code isn't installed, E still reaches us through this wrapper
window.addEventListener('keydown',e=>{
 if(e.code==='KeyH'&&!e.repeat&&!paused&&!over&&!drv&&!window.HIN&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){load();const p=nearestHome(RANGE);if(p)buy(p)}
});
})();
