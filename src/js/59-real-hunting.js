// ================= v124 REAL HUNTING: hunting happens in the world with the real animals (replaces the "stand still and roll" hunt from v102) =================
// MENU > World > Safari and hunting > Go hunting starts a hunt (safety class, license and gear first, same as before). Then: follow tracks to an animal, stalk it (crouch, stay
// downwind, keep still), raise your aim, steady it (hold your breath) and take a clean, legal shot. A poor shot means following its trail. Name and season show on the aim readout.
// Rules: legal animals only (deer, rabbits and hares, wild turkey and game birds, boar) and only in season, never near people or buildings, never in the dark, 3 a day.
// v158: all hunt buttons sit in a column on the RIGHT edge (never near the crosshair, mirrored when left-handed); a gun shop (rifle, bow, shotgun, bolt-action, precision) and
// scopes (red dot 1.5x, 4x, 8x) with a real zoom; easier aiming (aim assist, aim settles when you stand still, ring turns green on a target); binoculars (Spot) tag animals nearby.
// Tuning: WP (guns), SC (scopes), GROUPS (legal animals and months), SWAY (aim shake), RANGE, the stealth numbers in gcHuntMul(). Kept non-graphic: an animal that is hit lies down and its meat goes to the pack.
(()=>{
const $=id=>document.getElementById(id);
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),K=()=>'gc_outdoor_'+uid();
const ld=()=>{let d={};try{d=JSON.parse(localStorage.getItem(K()))||{}}catch(e){}d.fish=d.fish||{};d.safari=d.safari||{};d.bait=d.bait|0;return d};
const sv=d=>{try{localStorage.setItem(K(),JSON.stringify(d));window.cpDirty&&cpDirty()}catch(e){}};
const owned=(d,k)=>k==='rifle'||!!(d.wown&&d.wown[k]);
const gearOf=d=>{d=d||ld();const k=WP[d.wsel]&&owned(d,d.wsel)?d.wsel:'rifle';let sc=d.sc|0;if(d.scope&&sc<2)sc=2;sc=Math.max(0,Math.min(3,sc));const W=WP[k],S=SC[sc];return{k,W,sc,S,zoom:Math.min(S.z,W.mag),rng:W.rng*S.r}};
const AN=()=>(window.gcWildTest&&gcWildTest.AN)||[];
const GROUPS=[[/deer|elk|moose/i,'deer or elk',[10,11,12,1]],[/rabbit|hare/i,'rabbit or hare',[9,10,11,12,1,2]],[/turkey|pheasant|grouse|quail|partridge/i,'game bird',[4,5,10,11]],[/boar/i,'boar',[10,11,12,1,2]]];
const SWAY=.03,TRACKR=240,ASSIST=1.35;
const WP={rifle:{n:'Hunting rifle',e:'\uD83D\uDD2B',p:0,rng:70,sway:1,forg:1,noise:8,mag:8,info:'Balanced. Good all-round.'},
 bow:{n:'Compound bow',e:'\uD83C\uDFF9',p:90,rng:50,sway:.7,forg:1.3,noise:2,mag:2,info:'Quiet: animals stay calm. Short range.'},
 shotgun:{n:'Shotgun',e:'\uD83D\uDD2B',p:120,rng:40,sway:1.1,forg:2.1,noise:9,mag:2,info:'Wide spread, very easy to hit up close.'},
 bolt:{n:'Bolt-action rifle',e:'\uD83D\uDD2B',p:220,rng:130,sway:.6,forg:1.1,noise:8,mag:8,info:'Long range and a steady aim.'},
 pro:{n:'Precision rifle',e:'\uD83D\uDD2B',p:450,rng:200,sway:.4,forg:1.25,noise:8,mag:8,info:'Best range and the steadiest aim.'}};
const WORD=['rifle','bow','shotgun','bolt','pro'];
const SC=[{n:'Iron sights',z:1,p:0,sw:1,r:1},{n:'Red-dot sight',z:1.5,p:40,sw:.9,r:1.15},{n:'4x hunting scope',z:4,p:90,sw:.8,r:1.5},{n:'8x long-range scope',z:8,p:200,sw:.7,r:2}];
const MON=['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function status(a){const mo=new Date().getMonth()+1,n=a.d.n;for(const g of GROUPS)if(g[0].test(n))return g[2].includes(mo)?'open':'closed';return'protected'}
const H={on:0,crouch:0,aim:0,breath:0,tired:0,cool:0,noise:0,sx:0,sy:0,t:0,wa:Math.random()*6.283,W:{x:0,z:1},track:0,px:0,pz:0,pspd:0,camo:0,scope:0,sp:0,sparkT:0,lost:0,settle:0,spotT:0,spotCd:0,lock:0,gk:'rifle',zoom:1,rng:70,wp:WP.rifle,sc:SC[0],forg:1};
const vF=new THREE.Vector3(),vP=new THREE.Vector3();
const dayTotal=()=>{const d=ld(),day=new Date().toDateString();if(d.bd!==day){d.bd=day;d.bn=0;sv(d)}return d};
// ---------- stealth, used by the wildlife code to size how far away an animal notices you ----------
window.gcHuntMul=(a)=>{if(!H.on)return 1;let m=H.crouch?.6:1;const dx=a.x-P.position.x,dz=a.z-P.position.z,l=Math.hypot(dx,dz)||1,dot=(H.W.x*dx+H.W.z*dz)/l;
 m*=dot>.3?1+.9*dot:dot<-.3?.8:1;if(H.noise>0)m*=3;if(H.camo)m*=.85;return m};
// ---------- the on-screen controls ----------
let ui=null,cross=null;
function build(){if(ui)return;
 if(!document.getElementById('huntCss')){const st=document.createElement('style');st.id='huntCss';
  st.textContent='#huntUi{display:none;position:fixed;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:7;width:min(172px,34vw);max-height:calc(100vh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 170px);overflow-y:auto;overflow-x:hidden;scrollbar-width:none;color:#fff;font:700 11px system-ui;display:none;flex-direction:column;gap:5px}#huntUi::-webkit-scrollbar{display:none}#huntUi.on{display:flex}#huntUi #huBt{display:flex;flex-direction:column;gap:5px}#huntUi #huBt button{width:100%;padding:9px 6px;font-weight:800;font-size:12px;line-height:1.15;border-radius:9px;border:2px solid #fff;color:#fff;touch-action:manipulation}#huntUi #huBt button.big{padding:15px 6px;font-size:14px}@media (orientation:landscape){#huntUi{width:min(236px,36vw)}#huntUi #huBt{display:grid;grid-template-columns:1fr 1fr}#huntUi #huBt button.wide{grid-column:1/3}}body.lefty #huntUi{right:auto;left:8px}body.hunting #actStack{display:none!important}#huSpot{position:fixed;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none}#huSpot div{position:absolute;transform:translate(-50%,-100%);background:#000a;border:1px solid #fff9;border-radius:8px;padding:2px 6px;font:700 11px system-ui;color:#fff;white-space:nowrap}';
  document.head.appendChild(st)}
 ui=document.createElement('div');ui.id='huntUi';
 ui.innerHTML='<div id="huC" style="background:#1d2a14ee;border:2px solid #8fcf6a;border-radius:12px;padding:5px 7px;display:flex;gap:6px;align-items:center"><svg id="huAr" width="26" height="26" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#8fcf6a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><div style="min-width:0;flex:1;line-height:1.25"><div id="huA"></div><div id="huB" style="font-weight:600;opacity:.92;font-size:10.5px"></div><div id="huD" style="font-weight:600;opacity:.92;font-size:10.5px"></div><div id="huG" style="font-weight:600;opacity:.8;font-size:10px"></div></div><svg id="huW" width="18" height="18" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#7fc4ff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div><div id="huBt"></div>';
 document.body.appendChild(ui);
 spotEl=document.createElement('div');spotEl.id='huSpot';document.body.appendChild(spotEl);
 zn=document.createElement('div');zn.style.cssText='display:none;position:fixed;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 30vmin,rgba(0,0,0,.82) 44vmin)';document.body.appendChild(zn);
 cross=document.createElement('div');cross.style.cssText='display:none;position:fixed;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;z-index:7;pointer-events:none;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #000;transition:border-color .12s,box-shadow .12s';cross.innerHTML='<div style="position:absolute;left:50%;top:-8px;bottom:-8px;width:2px;margin-left:-1px;background:#fff"></div><div style="position:absolute;top:50%;left:-8px;right:-8px;height:2px;margin-top:-1px;background:#fff"></div>';document.body.appendChild(cross);
 ui.querySelector('#huBt').addEventListener('click',e=>{const b=e.target.closest('[data-hu]');if(!b)return;act(b.dataset.hu)})}
let spotEl=null;
const BTN=(k,t,c,cl)=>'<button data-hu="'+k+'" class="'+(cl||'')+'" style="background:'+(c||'#35502a')+'">'+t+'</button>';
function buttons(rec){const b=ui.querySelector('#huBt'),s=(H.crouch?'on':'off')+'|'+H.aim+'|'+(rec?1:0)+'|'+H.gk+'|'+(H.spotCd>0?1:0)+'|'+owns();if(H.bs===s)return;H.bs=s;
 b.innerHTML=(H.aim?BTN('fire','\uD83D\uDD25 FIRE','#8a2a1a','big wide'):'')+BTN('aim','\uD83C\uDFAF Aim: '+(H.aim?'on':'off'),H.aim?'#7a5a1a':'',H.aim?'':'big wide')+(H.aim?BTN('breath','\uD83D\uDCA8 Hold breath','#1d4a6a','wide'):'')+(rec?BTN('rec','\uD83E\uDDFA Recover','#1d6a3a','big wide'):'')
  +BTN('crouch','\uD83E\uDDCE Crouch: '+(H.crouch?'on':'off'),H.crouch?'#5a7a2a':'')+BTN('spot','\uD83D\uDD2D Spot'+(H.spotCd>0?' ...':''),H.spotCd>0?'#333':'#2a4a6a')+(owns()>1?BTN('swap','\uD83D\uDD04 '+H.wp.n,'#4a3a6a','wide'):'')+BTN('end','\u2715 End hunt','#444','wide')}
const owns=()=>{const d=ld();return WORD.filter(k=>owned(d,k)).length};
function applyGear(){const g=gearOf();H.gk=g.k;H.wp=g.W;H.sc=g.S;H.zoom=g.zoom;H.rng=g.rng;H.forg=g.W.forg*g.S.r}
function act(k){if(!H.on)return;
 if(k==='crouch'){H.crouch=H.crouch?0:1;sy(H.crouch?'You crouch low and still. Animals notice you later.':'You stand up.')}
 else if(k==='aim'){H.aim=H.aim?0:1;if(!H.aim)H.breath=0;H.settle=0;if(H.aim)applyGear()}
 else if(k==='swap'){const d=ld(),ks=WORD.filter(x=>owned(d,x)),i=ks.indexOf(H.gk);d.wsel=ks[(i+1)%ks.length];sv(d);applyGear();H.bs='';sy(H.wp.e+' '+H.wp.n+'. '+H.wp.info)}
 else if(k==='spot')spot()
 else if(k==='breath'){if(H.tired>0){sy('Catch your breath first.');return}H.breath=3}
 else if(k==='fire')fire();
 else if(k==='rec')recover();
 else if(k==='end')endHunt('You end the hunt.')}
// ---------- start and end ----------
window.gcHuntStart=function(){
 const d=dayTotal();if(!(d.hon&&d.quiz&&d.hlic>Date.now()&&d.gear)){sy('You need the safety class, a license and gear first.');return}
 if(H.on)return;if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return}
 if(d.bn>=3){sy('You reached today\u2019s limit of 3 animals.');return}
 build();H.on=1;H.crouch=0;H.aim=0;H.breath=0;H.tired=0;H.noise=0;H.cool=0;H.camo=d.camo?1:0;applyGear();H.settle=0;H.spotT=0;H.spotCd=0;document.body.classList.add('hunting');H.sx=H.sy=0;H.bs='';H.sp=0;H.lost=0;H.t=0;H.px=P.position.x;H.pz=P.position.z;
 ui.classList.add('on');ae('stat','hunt_trips',1);
 sy('\uD83C\uDF32 Hunting with your '+H.wp.n.toLowerCase()+'. Use Spot to find animals, stay downwind, crouch, then Aim. The ring turns green on a target.')};
function rm(a){try{sc.remove(a.g);a.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});const i=AN().indexOf(a);if(i>=0)AN().splice(i,1)}catch(e){}}
function endHunt(msg){if(!H.on)return;H.on=0;H.aim=0;window.gcZ=1;document.body.classList.remove('hunting');if(ui)ui.classList.remove('on');if(cross)cross.style.display='none';if(zn)zn.style.display='none';if(spotEl)spotEl.innerHTML='';AN().filter(a=>a.hunt).forEach(rm);H.track=0;if(msg)sy(msg)}
window.gcHuntEnd=endHunt;window.gcHuntOn=()=>!!H.on;
// ---------- aiming ----------
function ray(){cam.getWorldDirection(vF);cam.getWorldPosition(vP);const l=Math.hypot(vF.x,vF.z)||1,rx=-vF.z/l,rz=vF.x/l,tx=Math.tan(H.sx),ty=Math.tan(H.sy);let x=vF.x+rx*tx,y=vF.y+ty,z=vF.z+rz*tx;const m=Math.hypot(x,y,z)||1;return{x:x/m,y:y/m,z:z/m,cx:vP.x,cy:vP.y,cz:vP.z}}
function trace(r){let best=null;for(const a of AN()){if(a.out||a.hunt||a.fade<.5)continue;const k=a.d.k==='b',cy=gH(a.x,a.z)+(k?(a.d.H||.3)+(a.d.S||.2):(a.d.H||.5)+(a.d.bh||.4)*.5),vx=a.x-r.cx,vy=cy-r.cy,vz=a.z-r.cz,t=vx*r.x+vy*r.y+vz*r.z;if(t<3)continue;
  const px=vx-r.x*t,py=vy-r.y*t,pz=vz-r.z*t,pd=Math.hypot(px,py,pz),rad=Math.max(.22,k?(a.d.S||.2)*1.3:(a.d.L||.8)*.3)*H.forg*ASSIST;if(pd<rad&&(!best||t<best.t))best={a,t,pd,rad}}return best}
const town=(x,z)=>{try{return !!(window.gcWildDens&&gcWildDens(x,z)>=28)}catch(e){return false}};
const peds=()=>(window.gcNPC&&gcNPC.peds)||[];
function unsafe(r,hit){const h=typeof tod!=='undefined'?tod:12;if(h>=21||h<5)return'It is too dark to see your target safely.';
 if(town(P.position.x,P.position.z))return'You are too close to buildings. Walk out to open land.';if(hit&&town(hit.a.x,hit.a.z))return'The target is too close to buildings.';
 for(const n of peds()){if(!n.m)continue;const q=n.m.position;if(Math.hypot(q.x-P.position.x,q.z-P.position.z)<60)return'People are too close (within 60 m).';
  const vx=q.x-r.cx,vy=(q.y||0)+1-r.cy,vz=q.z-r.cz,t=vx*r.x+vy*r.y+vz*r.z;if(t>0&&t<250){const px=vx-r.x*t,py=vy-r.y*t,pz=vz-r.z*t;if(Math.hypot(px,py,pz)<8)return'Someone is in your line of fire.'}}return''}
function fire(){
 const d=dayTotal();if(!H.aim){sy('Raise your aim first.');return}if(H.cool>0)return;
 const r=ray(),hit=trace(r),bad=unsafe(r,hit);
 if(bad){sy('\u26A0\uFE0F Safety check: '+bad+' You do not shoot.');ae('stat','hunt_refused',1);return}
 if(hit&&hit.t>H.rng){sy('Out of range ('+Math.round(hit.t)+' m, your '+H.wp.n.toLowerCase()+' reaches '+Math.round(H.rng)+' m). Get closer or buy a better scope.');return}
 if(!hit){H.cool=1.2;H.noise=H.wp.noise;ae('stat','hunt_miss',1);sy('The shot missed and the noise scares everything nearby. Steady your aim and try again.');return}
 const a=hit.a,st=status(a);let ill=0;
 if(st==='open'&&d.bn>=3){sy('You reached today\u2019s limit of 3 animals.');return}
 if(st!=='open'){if(!confirm('A '+a.d.n.toLowerCase()+' is '+(st==='closed'?'out of season':'a protected animal')+'. Take the shot anyway? (You would get a ticket and cannot keep it.)')){ae('stat','hunt_refused',1);sy('You hold your fire. Good choice.');return}ill=st}
 H.cool=1.2;H.noise=H.wp.noise;
 if(ill){ae('stat','hunt_illegal',1);if(window.gcTicketLater)gcTicketLater(ill==='closed'?150:300,ill==='closed'?'for hunting out of season':'for shooting a protected animal');rm(a);sy('Wardens take the animal. You cannot keep it.');return}
 const q=1-hit.pd/hit.rad+(.01*(d.skill|0)),clean=q>.45;a.hunt=clean?3:2;a.clean=clean;a.life=140;
 if(clean){down(a);sy('\uD83C\uDFAF A clean, legal shot. Walk up to it and recover it.')}
 else{a.wy=Math.atan2(a.x-P.position.x,a.z-P.position.z);a.wtime=5+Math.random()*3;H.track=a;sy('A poor shot: the '+a.d.n.toLowerCase()+' runs off. Follow its trail and recover it before it is lost.')}}
function down(a){a.hunt=3;a.g.rotation.z=1.4;a.g.position.set(a.x,gH(a.x,a.z)+(a.d.w||.3)*.5,a.z);if(a.clean)H.track=a}
function recover(){const a=AN().find(x=>x.hunt===3&&Math.hypot(x.x-P.position.x,x.z-P.position.z)<4);if(!a)return;const d=dayTotal();d.bn++;d.skill=Math.min(25,(d.skill|0)+1);sv(d);
 if(window.gcPackAdd)gcPackAdd('game',1);ae('stat','hunt_success',1);if(a.clean)ae('stat','hunt_clean',1);else ae('stat','hunt_track',1);rm(a);if(H.track===a)H.track=0;
 sy('\uD83C\uDF32 You recover the '+a.d.n.toLowerCase()+'. The meat goes to your pack. Cook it at home or donate it. ('+d.bn+'/3 today)');
 if(d.bn>=3)endHunt('That is your limit for today. The hunt ends.')}
// ---------- binoculars: Spot tags animals within 200 m for a few seconds ----------
const vQ=new THREE.Vector3();
function spot(){if(H.spotCd>0){sy('Your binoculars need a moment.');return}H.spotT=7;H.spotCd=10;H.bs='';ae('stat','hunt_spot',1);
 const n=AN().filter(a=>!a.out&&!a.hunt&&Math.hypot(a.x-P.position.x,a.z-P.position.z)<200).length;
 sy(n?'\uD83D\uDD2D You spot '+n+' animal'+(n>1?'s':'')+' nearby. Labels show the name, the season (\uD83D\uDFE2 open, \uD83D\uDFE1 closed, \uD83D\uDD34 protected) and the distance.':'\uD83D\uDD2D Nothing in view. Walk quietly to another spot.')}
function spotTick(pp){if(!spotEl)return;if(H.spotT<=0){if(spotEl.innerHTML)spotEl.innerHTML='';return}
 const w=innerWidth,h=innerHeight;let html='';
 for(const a of AN()){if(a.out||a.hunt)continue;const dd=Math.hypot(a.x-pp.x,a.z-pp.z);if(dd>200)continue;
  vQ.set(a.x,gH(a.x,a.z)+(a.d.H||.5)+(a.d.bh||.4)+.7,a.z).project(cam);if(vQ.z>1||vQ.z<-1)continue;
  const x=(vQ.x*.5+.5)*w,y=(-vQ.y*.5+.5)*h;if(x<10||x>w-10||y<24||y>h)continue;const st=status(a);
  html+='<div style="left:'+x.toFixed(0)+'px;top:'+y.toFixed(0)+'px">'+(a.d.e||'\uD83D\uDC3E')+' '+a.d.n+' \u00B7 '+Math.round(dd)+' m '+(st==='open'?'\uD83D\uDFE2':st==='closed'?'\uD83D\uDFE1':'\uD83D\uDD34')+'</div>'}
 spotEl.innerHTML=html}
// ---------- the clock: sway, wind, tracks, readout ----------
const ang=(tx,tz,noise)=>{cam.getWorldDirection(vF);const h=Math.atan2(vF.x,vF.z),dx=tx-P.position.x,dz=tz-P.position.z,f=dx*Math.sin(h)+dz*Math.cos(h),r=-dx*Math.cos(h)+dz*Math.sin(h);return Math.atan2(r,f)+(noise||0)};
let lt=performance.now(),spawnT=0;
setInterval(()=>{try{const n=performance.now(),dt=Math.min(.2,(n-lt)/1000);lt=n;if(!H.on)return;
 if(window.HIN||(typeof drv!=='undefined'&&drv)||(window.gcJailed&&gcJailed())){endHunt('You stop hunting.');return}if(paused||over)return;
 const d=ld(),pp=P.position;H.t+=dt;H.pspd=Math.min(20,Math.hypot(pp.x-H.px,pp.z-H.pz)/Math.max(dt,.001));H.px=pp.x;H.pz=pp.z;
 H.wa+=Math.sin(H.t*.07)*dt*.05;H.W.x=Math.sin(H.wa);H.W.z=Math.cos(H.wa);
 if(H.cool>0)H.cool-=dt;if(H.noise>0)H.noise-=dt;if(H.breath>0){H.breath-=dt;if(H.breath<=0){H.tired=2.5}}else if(H.tired>0)H.tired-=dt;
 // aim sway
 if(H.aim){if(H.pspd<.5)H.settle=Math.min(1,H.settle+dt/1.8);else H.settle=0}else H.settle=0;
 if(H.spotT>0)H.spotT-=dt;if(H.spotCd>0){H.spotCd-=dt;if(H.spotCd<=0)H.bs=''}
 window.gcZ=H.aim?H.zoom:1;
 if(zn){const on=H.aim&&H.zoom>=4;zn.style.display=on?'block':'none'}
 const amp=SWAY*H.wp.sway*H.sc.sw/Math.sqrt(H.zoom)*(1-.02*(d.skill|0))*(H.crouch?.55:1)*(H.pspd>.5?3:1)*(H.breath>0?.2:H.tired>0?1.5:1)*(1-.45*H.settle)*(H.lock?.65:1);
 H.sx=Math.sin(H.t*1.7)*amp+Math.sin(H.t*3.1)*amp*.4;H.sy=Math.cos(H.t*1.3)*amp;
 if(H.aim){const fov=(cam.fov||60)*Math.PI/180,f=innerHeight/2/Math.tan(fov/2);cross.style.display='block';cross.style.transform='translate('+(f*Math.tan(H.sx)).toFixed(1)+'px,'+(-f*Math.tan(H.sy)).toFixed(1)+'px)'}else cross.style.display='none';
 // wounded animals run, then lie down; lost if not found in time
 for(const a of AN().slice()){if(a.hunt===2){a.wtime-=dt;const nx=a.x+Math.sin(a.wy)*a.d.sp*.8*dt,nz=a.z+Math.cos(a.wy)*a.d.sp*.8*dt;let w=false;try{w=inWater(nx,nz)}catch(e){}if(!w){a.x=nx;a.z=nz}a.g.position.set(a.x,gH(a.x,a.z),a.z);a.g.rotation.y=a.wy;if(a.wtime<=0||w)down(a)}
  else if(a.hunt===3){a.life-=dt;if(a.life<=0){rm(a);if(H.track===a)H.track=0;ae('stat','hunt_lost',1);sy('You never found it. A poor shot is a lesson: wait for a clean one.')}}
  else if(!a.out&&Math.hypot(a.x-pp.x,a.z-pp.z)<25&&a.st!=='flee'&&!a.stk){a.stk=1;ae('stat','hunt_stalk',1)}}
 // more animals around while you hunt
 spawnT-=dt;if(spawnT<=0){spawnT=5;const live=AN().filter(a=>!a.out&&!a.hunt);if(window.gcWildTest&&gcWildTest.spawn&&live.length<(typeof low!=='undefined'&&low?4:6)&&live.filter(a=>Math.hypot(a.x-pp.x,a.z-pp.z)<TRACKR).length<2)gcWildTest.spawn()}
 // the tracking card
 let tgt=H.track&&AN().includes(H.track)?H.track:null,best=null,bd=1e9;
 if(!tgt)for(const a of AN()){if(a.out||a.hunt)continue;const dd=Math.hypot(a.x-pp.x,a.z-pp.z);if(dd<TRACKR&&dd<bd){bd=dd;best=a}}
 const down2=AN().find(x=>x.hunt===3&&Math.hypot(x.x-pp.x,x.z-pp.z)<4),tA=tgt||best,dist=tA?Math.hypot(tA.x-pp.x,tA.z-pp.z):0;
 const d1=dayTotal(),A=$('huA'),B=$('huB'),D=$('huD'),ar=$('huAr'),wd=$('huW');
 A.textContent='\uD83C\uDF32 Hunting \u00B7 today '+d1.bn+' / 3';
 if(wd)wd.style.transform='rotate('+ang(pp.x+H.W.x*10,pp.z+H.W.z*10)+'rad)';
 if(tgt){B.textContent=(tgt.hunt===3?'\uD83D\uDC63 Trail ends here: ':'\uD83D\uDC63 Follow the trail: ')+Math.round(dist)+' m';ar.style.transform='rotate('+ang(tgt.x,tgt.z,0)+'rad)'}
 else if(best){const nz=(dist>120?.5:dist>50?.25:0)*Math.sin((best.ph||1)*3);ar.style.transform='rotate('+ang(best.x,best.z,nz)+'rad)';
  const dx=best.x-pp.x,dz=best.z-pp.z,l=Math.hypot(dx,dz)||1,dot=(H.W.x*dx+H.W.z*dz)/l;
  B.textContent=(dist>120?'Faint tracks lead this way.':dist>50?'Fresh tracks. Move slowly.':'You hear movement close by. Stay low.')+' '+(dot>.3?'\u26A0\uFE0F Wind carries your scent to it.':'\u2705 Good wind.')}
 else{B.textContent='No sign here. Walk quietly to another spot.';ar.style.transform='rotate(0rad)';ar.style.opacity=.3}
 if(tA)ar.style.opacity=1;
 if(H.aim){const r=ray(),hit=trace(r),bad=unsafe(r,hit);D.textContent=(hit?'\uD83C\uDFAF '+hit.a.d.n+' \u00B7 '+({open:'In season \u2705',closed:'Out of season \u26A0\uFE0F',protected:'Protected \uD83D\uDEAB'})[status(hit.a)]+' \u00B7 '+Math.round(hit.t)+' m':'\uD83C\uDFAF No target')+' \u00B7 '+(bad?'\u26A0\uFE0F '+bad:'\u2705 Safe backstop');D.style.color=bad?'#ffb3a8':'#d8ffc8';let col='#fff';if(bad)col='#ff6a5a';else if(hit)col=hit.t>H.rng?'#ffd24a':'#5dff6a';cross.style.borderColor=col;cross.style.boxShadow='0 0 0 1px #000'+(col==='#5dff6a'?',0 0 12px #5dff6a':'');H.lock=hit&&!bad&&hit.t<=H.rng?1:0;if(hit&&hit.t>H.rng)D.textContent+=' \u00B7 too far'}
 else{D.textContent='Crouch and stay downwind to get close.';D.style.color='';H.lock=0}
 const G=$('huG');if(G)G.textContent=H.wp.e+' '+H.wp.n+' \u00B7 '+H.zoom+'x \u00B7 '+Math.round(H.rng)+' m'+(H.aim?' \u00B7 steady '+'\u25AE'.repeat(Math.round(H.settle*5))+'\u25AF'.repeat(5-Math.round(H.settle*5)):'');
 spotTick(pp);
 buttons(!!down2)}catch(e){}},80);
// ---------- gun shop and gear (shown in the hunting panel: MENU > World > Safari and hunting) ----------
window.gcHuntShop=()=>{const d=ld();if(!d.gear)return'';const g=gearOf(d),B=(k,t)=>'<button data-h="'+k+'" style="padding:8px 10px;font-weight:800">'+t+'</button>',
 row=(l,b)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0;font-size:12px"><div>'+l+'</div><div style="flex:none">'+b+'</div></div>';
 let h='<hr style="opacity:.3"><h3 style="margin:4px 0">\uD83D\uDD2B Gun shop</h3><p style="font-size:12px;opacity:.85">In hand: <b>'+g.W.n+'</b> with <b>'+g.S.n+'</b> (zoom '+g.zoom+'x, reaches about '+Math.round(g.rng)+' m). A scope zooms in when you aim and steadies the shot.</p>';
 for(const k of WORD){const w=WP[k];h+=row('<b>'+w.e+' '+w.n+'</b><br><span style="opacity:.8">'+w.info+' Range '+w.rng+' m.</span>',owned(d,k)?(g.k===k?'\u2705 In hand':B('sel_'+k,'Use')):B('w_'+k,'Buy $'+w.p))}
 h+='<h3 style="margin:8px 0 4px">\uD83D\uDD2D Scopes</h3>';
 for(let i=1;i<SC.length;i++){const q=SC[i];h+=row('<b>'+q.n+'</b><br><span style="opacity:.8">Zoom '+q.z+'x, steadier aim, reaches '+Math.round((q.r-1)*100)+'% farther. (Bow and shotgun zoom up to 2x.)</span>',g.sc>=i?(g.sc===i?'\u2705 Fitted':'Owned'):B('s_'+i,'Buy $'+q.p))}
 h+=row('<b>\uD83C\uDF3F Camo outfit</b><br><span style="opacity:.8">Animals notice you later.</span>',d.camo?'\u2705 Owned':B('camo','Buy $35'));
 return h};
window.gcHuntBuy=k=>{const d=ld();if(!d.gear)return;let p=0,nm='';
 if(k.indexOf('sel_')===0){const w=k.slice(4);if(WP[w]&&owned(d,w)){d.wsel=w;sv(d);sy(WP[w].e+' '+WP[w].n+' in hand.')}return}
 if(k==='camo'){if(d.camo)return;p=35;nm='camo outfit'}
 else if(k.indexOf('w_')===0){const w=k.slice(2);if(!WP[w]||owned(d,w))return;p=WP[w].p;nm=WP[w].n.toLowerCase()}
 else if(k.indexOf('s_')===0){const i=+k.slice(2);if(!SC[i]||gearOf(d).sc>=i)return;p=SC[i].p;nm=SC[i].n.toLowerCase()}
 else return;
 if(missionReward<p){sy('That costs $'+p+'.');return}
 missionReward-=p;const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);
 if(k==='camo')d.camo=1;else if(k.indexOf('w_')===0){d.wown=d.wown||{};d.wown[k.slice(2)]=1;d.wsel=k.slice(2)}else d.sc=+k.slice(2);
 sv(d);try{gcSfx('cash')}catch(e){}ae('stat','hunt_gear',1);sy('You bought the '+nm+'.');if(H.on){applyGear();H.bs=''}};
})();
