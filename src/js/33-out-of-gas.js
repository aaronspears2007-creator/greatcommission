// ================= v147 OUT OF GAS: when your own car or motorbike runs dry, help can come =================
// When the tank hits 0 and you have stopped, a button appears (or press E): wave down a passing driver (4 to 8 s wait, 80% someone stops, they give about 25% of a tank for free and you
// owe a kindness, window.gcOweHelp, so the next stranded driver you help fires Pay It Forward), or call roadside service ($35 car, $25 motorbike; a truck drives up in about 13 s and adds 35%).
// Nobody is ever pressured: you can pray with them, insist on paying a stranger $10, or just thank them. If your wallet is short, the truck charges what you have. Walk away more than 80 m and the help turns around (no charge).
// Stats: gas_stranger, gas_service, gas_repaid (achievements Kind Stranger, Help Is on the Way, Make It Right); prayers add to road_prayed.
(function(){
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
const WHO=['Daniel','Maria','Samuel','Grace','Ruth','Joel','Anna','Peter','Naomi','Caleb'],FEE={car:35,moto:25};
const bt=document.createElement('button');bt.id='gasHelpBtn';bt.style.cssText='display:none;background:#8a5a00;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='⛽ OUT OF GAS: GET HELP · E';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
const cb=document.createElement('button');cb.id='callProBtn';cb.style.cssText='display:none;background:#5a2a2a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';cb.textContent='📞 CALL A MECHANIC ($20)';if(stk)stk.appendChild(cb);
let busy=false,pp=null,cbs={},svc=null,cd=0,thud=null;const leaving=[];const BK={tire:'a flat tire',heat:'an overheated engine',batt:'a dead battery'};
const drvOK=()=>typeof drv!=='undefined'&&drv&&(drv.t==='car'||drv.t==='moto');
const calm=()=>{const n=window.gcNPC;return !!n&&!n.POL.wanted&&!n.POL.search&&!n.POL.hold};
function avail(){return drvOK()&&drv.fuel!=null&&drv.fuel<=0&&!drv.crashed&&Math.abs(drv.v)<1&&!window.HIN&&!paused&&!over&&!busy&&!svc&&Date.now()>=cd&&calm()&&!(typeof insideChurch!=='undefined'&&insideChurch)}
function card(html){if(!pp){pp=document.createElement('div');pp.id='gasHelpPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&!b.disabled&&cbs[b.dataset.r])cbs[b.dataset.r]()})}pp.innerHTML='<div class="popCard">'+html+'</div>';pp.style.display='flex'}
function close(){if(pp)pp.style.display='none';paused=false;busy=false}
function give(a){try{missionReward+=a;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}}
function refuel(v,add){v.fuel=Math.min(100,(v.fuel||0)+add);v.fw=0;v.fe=0;v.fd=1}
function rig(kind){const g=new THREE.Group(),B=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m};
 if(kind==='truck'){B(2.3,.5,6.4,0,.75,-.4,0x333333);B(2.2,.18,3.8,0,1.1,-1.5,0xd9a400);B(2.2,1.5,1.9,0,1.55,2.1,0xf0b400);B(1.9,.6,.08,0,1.95,3.07,0x8fd0ff);B(.9,.5,.6,0,1.45,-2.2,0xc0392b);
  for(const x of[-1.1,1.1])for(const z of[-2.2,2.4])B(.35,.9,.9,x,.45,z,0x111111);
  const bc=new THREE.Mesh(new THREE.OctahedronGeometry(.3),new THREE.MeshBasicMaterial({color:0xffb000}));bc.position.set(0,2.5,2.1);g.add(bc);g.userData.bc=bc}
 else{const c=pk([0x2a6ab0,0xb03a3a,0x3a8a4a,0x777777,0xd0d0d0]);B(1.9,.7,4.2,0,.7,0,c);B(1.7,.6,2.2,0,1.3,-.2,c);B(1.5,.4,.08,0,1.35,.9,0x8fd0ff);for(const x of[-.95,.95])for(const z of[-1.3,1.3])B(.3,.7,.7,x,.35,z,0x111111)}
 return g}
window.gcRoadRig=rig;
function clearHud(){if(thud)thud.style.display='none'}
function menu(){if(!avail())return;busy=true;paused=true;bt.style.display='none';const v=drv,fee=FEE[v.t]||35,rich=missionReward>=fee;cbs={d:flag,s:()=>callSvc(fee),n:close};
 card('<h2>⛽ Out of gas</h2><p style="font-size:14px">The engine coughs and goes quiet. You will not be stuck for long. What would you like to do?</p><button data-r="d">👋 Wave down a passing driver</button> <button data-r="s"'+(rich?'':' disabled')+'>📞 Call roadside service ($'+fee+')'+(rich?'':' (not enough cash)')+'</button> <button data-r="n">I will handle it myself</button><p style="font-size:12px;opacity:.8">You can also walk to a gas station, or use a fuel can from a gas station shop.</p>')}
function callMenu(){const b=window.gcBrokenInfo&&gcBrokenInfo();if(!b||busy||svc)return;busy=true;paused=true;cb.style.display='none';const rich=missionReward>=20;cbs={y:()=>{close();spawn('truck',b.v,{who:pk(WHO),kind:'fix',fee:20})},n:close};
 card('<h2>📞 Call a mechanic</h2><p style="font-size:14px">You have '+(BK[b.kind]||'a breakdown')+'. You can fix it yourself (stop and press E, it is free), or have a mechanic come out for about <b>$20</b>.</p><button data-r="y"'+(rich?'':' disabled')+'>🚛 Send a mechanic ($20)'+(rich?'':' (not enough cash)')+'</button> <button data-r="n">I will fix it myself</button>')}
function flag(){const v=drv;close();busy=true;sy('👋 You step out and wave at the passing traffic...');
 setTimeout(()=>{busy=false;if(!drvOK()||drv!==v||window.HIN||over)return;
  if(Math.random()<.2){cd=Date.now()+15000;sy('🚗 A few cars zoom past. Nobody stopped this time. Try again in a moment.');return}
  spawn('car',v,{who:pk(WHO),kind:'stranger'})},4000+Math.random()*4000)}
function callSvc(fee){const v=drv;if(missionReward<fee){close();return}close();spawn('truck',v,{who:pk(WHO),kind:'service',fee});}
function spawn(kind,v,o){const vp=v.g.position,a=Math.random()*6.283,D=kind==='truck'?130:90,sx=vp.x+Math.cos(a)*D,sz=vp.z+Math.sin(a)*D,g=rig(kind);let y=0;try{y=gH(sx,sz)}catch(e){}
 g.position.set(sx,y,sz);g.rotation.y=Math.atan2(vp.x-sx,vp.z-sz);sc.add(g);busy=false;
 svc={g,v,kind:o.kind,who:o.who,fee:o.fee||0,t:0,sp:kind==='truck'?10:12};
 sy(kind==='truck'?'📞 Roadside service is on the way. Stay near your vehicle.':'🚗 A driver is pulling over to help. Stay near your vehicle.')}
function drop(){if(svc){try{sc.remove(svc.g)}catch(e){}svc=null}clearHud()}
function leave(g){leaving.push({g,t:0,a:g.rotation.y+Math.PI*.15})}
function arrive(){const s=svc;if(!s)return;s.arr=1;busy=true;paused=true;clearHud();
 if(s.kind==='stranger'){refuel(s.v,25);ae('stat','gas_stranger',1);window.gcOweHelp=true;cbs={p:()=>prayer(s),r:()=>repay(s),w:()=>bye(s)};
  card('<h2>🚗 A kind stranger</h2><p style="font-size:14px">'+s.who+' pulls over, pops the trunk and pours a can of gas into your tank. \u201cEveryone runs dry sometimes. Just do the same for someone else.\u201d That is about a quarter of a tank, and they will not take a penny.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="r"'+(missionReward>=10?'':' disabled')+'>💵 Insist on paying $10</button> <button data-r="w">👋 Thank them</button>')}
 else if(s.kind==='fix'){const pay=Math.max(0,Math.min(s.fee,Math.floor(missionReward)));if(pay>0)give(-pay);try{window.gcBrokenClear&&gcBrokenClear()}catch(e){}ae('stat','road_fixcalls',1);cbs={p:()=>prayer(s),w:()=>bye(s)};
  card('<h2>🔧 Roadside mechanic</h2><p style="font-size:14px">'+s.who+' gets under the hood and has you running again in a few minutes. '+(pay>=s.fee?'The fee is <b>$'+pay+'</b>.':pay>0?'You only had <b>$'+pay+'</b> on you, and '+s.who+' says that will do.':'You have no cash on you, and '+s.who+' waves it off. \u201cPay me back next time.\u201d')+'</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Thanks, I am good</button>')}
 else{const pay=Math.max(0,Math.min(s.fee,Math.floor(missionReward)));if(pay>0)give(-pay);refuel(s.v,35);ae('stat','gas_service',1);cbs={p:()=>prayer(s),w:()=>bye(s)};
  card('<h2>🚛 Roadside service</h2><p style="font-size:14px">'+s.who+' hops out of the truck, fills a can and tops you up by about a third of a tank. '+(pay>=s.fee?'The fee is <b>$'+pay+'</b>.':pay>0?'You only had <b>$'+pay+'</b> on you, and '+s.who+' says that will do.':'You have no cash on you, and '+s.who+' waves it off. \u201cPay me back next time.\u201d')+'</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Thanks, I am good</button>')}}
function prayer(s){cbs={w:()=>bye(s)};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+pk([s.who+' bows a head beside the road. \u201cThank you. I needed that today.\u201d',s.who+' takes off a cap and listens. \u201cNobody has prayed for me in years. Thank you.\u201d',s.who+' is quiet for a moment. \u201cI have been wondering if anyone was listening. Thank you for that.\u201d'])+'</p><button data-r="w">👋 Wave goodbye</button>')}
function repay(s){if(missionReward<10)return;give(-10);ae('stat','gas_repaid',1);cbs={p:()=>prayer(s),w:()=>bye(s)};card('<h2>💵 Making it right</h2><p style="font-size:14px">You press a ten into '+s.who+'\u2019s hand. They laugh and finally take it. \u201cThen I will pass it along to the next person who needs it.\u201d</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')}
function bye(s){const g=s.g;svc=null;leave(g);close();sy(s.kind==='stranger'?'🚗 '+s.who+' waves and drives off. Gas in the tank, and a little more faith in people. You owe a kindness to the next stranded driver.':'🚛 '+s.who+' waves and drives off. You are back on the road.')}
setInterval(()=>{for(let i=leaving.length-1;i>=0;i--){const l=leaving[i],g=l.g;l.t+=.05;g.rotation.y=l.a;g.position.x+=Math.sin(l.a)*.55;g.position.z+=Math.cos(l.a)*.55;try{g.position.y=gH(g.position.x,g.position.z)}catch(e){}if(l.t>6){try{sc.remove(g)}catch(e){}leaving.splice(i,1)}}
 if(!svc)return;const s=svc,vp=s.v.g.position,p=s.g.position,pl=(typeof drv!=='undefined'&&drv)?drv.g.position:P.position;s.t+=.05;
 if(s.kind==='fix'&&!s.arr&&!(window.gcBrokenInfo&&gcBrokenInfo())){const w=s.who;leave(s.g);svc=null;clearHud();if(busy)close();sy('🔧 You sorted it out yourself, so '+w+' turned around. No charge.');return}
 if(Math.hypot(pl.x-vp.x,pl.z-vp.z)>80||s.t>200||s.v.crashed){const w=s.who;leave(s.g);svc=null;clearHud();if(busy){close()}sy('🚗 '+w+' could not find you and turned around. No charge.');return}
 const dx=vp.x-p.x,dz=vp.z-p.z,d=Math.hypot(dx,dz);
 if(d>8){const k=Math.min(s.sp*.05,d-8);p.x+=dx/d*k;p.z+=dz/d*k;try{p.y=gH(p.x,p.z)}catch(e){}s.g.rotation.y=Math.atan2(dx,dz);const bc=s.g.userData.bc;if(bc){bc.rotation.y+=.3;bc.visible=((Date.now()/300)|0)%2===0}
  if(!thud){thud=document.createElement('div');thud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);z-index:6;background:#8a5a00e6;border:2px solid #fff;border-radius:12px;padding:6px 12px;color:#fff;font:700 13px system-ui;pointer-events:none';document.body.appendChild(thud)}
  thud.style.display='block';thud.textContent=(s.kind==='service'?'🚛 Roadside service arriving: ':s.kind==='fix'?'🔧 Mechanic arriving: ':'🚗 Help is on the way: ')+Math.round(d/5)*5+' m'}
 else if(!busy&&!paused&&!window.HIN&&!over)arrive()},50);
const old=window.cpInteract;window.cpInteract=function(){if(avail()){menu();return true}return old?old.apply(this,arguments):false};
bt.onclick=()=>menu();cb.onclick=()=>callMenu();
setInterval(()=>{if(typeof P==='undefined')return;const a=avail();bt.style.display=a?'block':'none';{const b=window.gcBrokenInfo&&gcBrokenInfo();cb.style.display=(b&&!a&&drvOK()&&Math.abs(drv.v)<3&&!busy&&!svc&&!paused&&!over&&!window.HIN&&calm())?'block':'none'}if(a&&!drv.gh){drv.gh=1;sy('📞 Out of gas? Press E to wave down a driver or call roadside service.')}},300);
})();
