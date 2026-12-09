// ================= v138 ROADSIDE HELP (Good Samaritan): now and then a driver is stranded on the road ahead =================
// Every 75 s or so outdoors (not while police are after you) there is a 40% chance a traffic car 45 to 120 m away breaks down: it stops, an amber beacon spins above it and its hazard lights blink.
// Walk or drive up (within 10 m, vehicle nearly stopped) and press E. Help them (3 s), they insist on a thank-you gift, and you can offer to pray with them. Stats road_help and road_prayed.
// v147: see the separate v147 OUT OF GAS block below: your own car or motorbike out of gas can get help.
// v146: a driver with an empty gas tank can also be driven to the nearest gas station (you must be in a car): follow the marker, they pay for a gas can and thank you. Stat road_gasrides.
(function(){
const N=()=>window.gcNPC,ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
const WHO=['Daniel','Maria','Samuel','Grace','Ruth','Joel','Anna','Peter'];
const PROB=[['a flat tire','You change the tire together.'],['an empty gas tank','You bring a little gas and pour it in.'],['a dead battery','You find the cables and jump-start the engine.'],['an overheated engine','You wait for it to cool down and add some water.'],['a dead engine','',1]];
const mkG=new THREE.OctahedronGeometry(.55),mkM=new THREE.MeshBasicMaterial({color:0xffb000}),hzG=new THREE.BoxGeometry(.3,.2,.12);
const bt=document.createElement('button');bt.id='roadBtn';bt.style.cssText='display:none;background:#8a5a00;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='🚗 HELP THE DRIVER · E';
const st=document.getElementById('actStack');if(st)st.appendChild(bt);
let ev=null,tm=0,busy=false,pp=null,cbs={};window.gcRoadBusy=()=>!!ev||busy;
function ok(){const n=N();return !!n&&!window.HIN&&!paused&&!over&&!busy&&!(typeof drv!=='undefined'&&drv&&(drv.t==='plane'||drv.t==='ski'))&&!n.POL.wanted&&!n.POL.search&&!n.POL.hold&&!(typeof insideChurch!=='undefined'&&insideChurch)}
function near(){if(!ev||ev.tow||ev.truck||!ok())return false;const c=ev.c,d=Math.hypot(c.m.position.x-P.position.x,c.m.position.z-P.position.z);return d<10&&!(typeof drv!=='undefined'&&drv&&Math.abs(drv.v)>=4)}
function start(){const n=N();if(!n||ev||(window.gcHitchBusy&&gcHitchBusy()))return;const px=P.position.x,pz=P.position.z;
 const f=n.cars.filter(c=>c.m&&!c.cop&&!c.chase&&!c.pull&&!c.strand&&!(c.downT>0)).filter(c=>{const d=Math.hypot(c.m.position.x-px,c.m.position.z-pz);return d>45&&d<120});if(!f.length)return;
 const c=pk(f),who=pk(WHO),pr=Math.random()<.2?PROB[4]:pk(PROB.slice(0,4));c.strand=true;c.sp=0;c.stun=9;
 const mk=new THREE.Mesh(mkG,mkM);mk.position.y=3.2;c.m.add(mk);const hz=[];for(const x of[-.7,.7]){const h=new THREE.Mesh(hzG,mkM);h.position.set(x,.9,-2.3);c.m.add(h);hz.push(h)}
 ev={c,who,pr,mk,hz,t:0};sy('🚗 '+who+' is stranded up the road with '+pr[0]+'. Walk or drive over and press E to help.')}
function end(msg){if(!ev)return;const c=ev.c;c.strand=false;c.stun=0;try{c.m.remove(ev.mk);ev.hz.forEach(h=>c.m.remove(h))}catch(e){}ev=null;bt.style.display='none';if(msg)sy(msg)}
function card(html){if(!pp){pp=document.createElement('div');pp.id='roadPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&cbs[b.dataset.r])cbs[b.dataset.r]()})}pp.innerHTML='<div class="popCard">'+html+'</div>';pp.style.display='flex'}
function close(){if(pp)pp.style.display='none';paused=false;busy=false}
function give(a){try{missionReward+=a;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}}
const car2=()=>typeof drv!=='undefined'&&drv&&drv.t==='car';
function offer(){if(!near())return;busy=true;paused=true;bt.style.display='none';cbs={y:help,g:gasRide,t:callTow,n:close};
 card('<h2>🚗 Stranded driver</h2><p style="font-size:14px">'+ev.who+' has '+ev.pr[0]+' and has been waiting a while. '+(ev.pr[2]?'The engine is beyond a roadside fix, so they need a tow truck.':'Will you stop and help?')+'</p>'+(ev.pr[2]?'<button data-r="t">📞 Call a tow truck for them</button> ':'<button data-r="y">🤝 Help</button> ')+(ev.pr[0]==='an empty gas tank'&&car2()?'<button data-r="g">⛽ Drive them to a gas station</button> ':'')+'<button data-r="n">Not now</button>')}
function help(){const e=ev;cbs={};card('<h2>🔧 Helping '+e.who+'...</h2><p style="font-size:14px">'+e.pr[1]+'</p><p style="font-weight:800">Almost done...</p>');
 setTimeout(()=>{if(!ev){close();return}const r=20+Math.floor(Math.random()*41);give(r);ae('stat','road_help',1);if(window.gcOweHelp){window.gcOweHelp=false;ae('stat','pay_forward',1);sy('🔁 Pay it forward: someone jump-started you, and now you helped '+e.who+'.')}cbs={p:pray,w:wave};
  card('<h2>😊 All fixed</h2><p style="font-size:14px">'+e.who+' cannot thank you enough and insists on giving you <b>$'+r+'</b> for your trouble.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')},3000)}
// ---- v146: drive the stranded driver to a gas station ----
let thud=null;
function towFind(){let best=null,bd=1e12;const g=drv.g?drv.g.position:P.position;try{chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.x0===undefined||p.bk!=='fuel')continue;const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,d=Math.hypot(x-g.x,z-g.z);if(d<bd){bd=d;best={x,z,d}}}})}catch(x){}return best}
function towClear(){if(ev&&ev.tow&&ev.tow.mk){try{sc.remove(ev.tow.mk)}catch(x){}ev.tow.mk=null}if(thud)thud.style.display='none'}
function gasRide(){const e=ev;if(!e||!car2()){close();return}const f=towFind();if(!f||f.d>1500){close();sy('⛽ No gas station is mapped close enough. You could bring '+e.who+' a little gas instead (choose Help).');return}
 const mk=new THREE.Mesh(new THREE.OctahedronGeometry(1.6),new THREE.MeshBasicMaterial({color:0xffd000}));let y=0;try{y=gH(f.x,f.z)}catch(x){}mk.position.set(f.x,y+12,f.z);sc.add(mk);
 e.tow={x:f.x,z:f.z,t:0,mk,car:drv};try{e.c.m.remove(e.mk);e.hz.forEach(h=>e.c.m.remove(h))}catch(x){}bt.style.display='none';close();sy('⛽ '+e.who+' hops in. Drive to the gas station marker (about '+Math.round(f.d)+' m). Their car will wait.')}
function towEnd(msg){towClear();if(!ev)return;const c=ev.c;c.strand=false;c.stun=0;ev=null;bt.style.display='none';if(msg)sy(msg)}
function towTick(){const t=ev.tow,c=ev.c;c.stun=Math.max(c.stun||0,5);c.sp=0;t.mk.rotation.y+=.15;
 if(!car2()||drv!==t.car){towEnd('You left your car, so '+ev.who+' found another way to the gas station.');return}
 t.t+=.3;if(t.t>420){towEnd(ev.who+' got a ride from someone else.');return}
 const g=drv.g?drv.g.position:P.position,d=Math.hypot(t.x-g.x,t.z-g.z);
 if(!thud){thud=document.createElement('div');thud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);z-index:6;background:#8a5a00e6;border:2px solid #fff;border-radius:12px;padding:6px 12px;color:#fff;font:700 13px system-ui;pointer-events:none';document.body.appendChild(thud)}
 thud.style.display='block';thud.textContent='⛽ Taking '+ev.who+' to the gas station: '+(d>=1000?(d/1000).toFixed(1)+' km':Math.round(d/5)*5+' m');
 if(d<28&&Math.abs(drv.v)<4&&ok())towArrive()}
function towArrive(){const e=ev,r=30+Math.floor(Math.random()*51);towClear();busy=true;paused=true;ae('stat','road_gasrides',1);ae('stat','road_help',1);give(r);
 if(window.gcOweHelp){window.gcOweHelp=false;ae('stat','pay_forward',1);sy('🔁 Pay it forward: someone jump-started you, and now you helped '+e.who+'.')}
 cbs={p:tpray,w:towBye};card('<h2>⛽ Made it</h2><p style="font-size:14px">'+e.who+' buys a gas can and fills it. \u201cYou did not have to do that. Most people just drove by.\u201d They press <b>$'+r+'</b> into your hand for the gas and your trouble.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')}
function tpray(){const e=ev;cbs={w:towBye};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+e.who+' sets the gas can down and bows a head. \u201cThank you. I needed that more than the gas.\u201d</p><button data-r="w">👋 Wave goodbye</button>')}
function towBye(){const w=ev?ev.who:'';towEnd('⛽ '+w+' heads back to their car with the gas can. You made someone\'s day.');close()}
function pray(){const e=ev;cbs={w:wave};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style=\"font-size:14px\">'+e.who+' bows a head beside the road. \u201cThank you. I really needed that today.\u201d</p><button data-r="w">👋 Wave goodbye</button>')}
// ---- v149: a tow truck for a driver whose car cannot be fixed on the roadside ----
function callTow(){const e=ev;if(!e||!window.gcRoadRig){close();return}close();const g=gcRoadRig('truck'),c=e.c.m.position,a=Math.random()*6.283;let y=0;const sx=c.x+Math.cos(a)*120,sz=c.z+Math.sin(a)*120;try{y=gH(sx,sz)}catch(x){}
 g.position.set(sx,y,sz);sc.add(g);e.truck={g,ph:0,t:0};try{e.c.m.remove(e.mk);e.hz.forEach(h=>e.c.m.remove(h))}catch(x){}bt.style.display='none';sy('📞 You call a tow truck for '+e.who+'. It should be here in about 12 seconds. Stay nearby.')}
function truckEnd(){const e=ev;if(!e||!e.truck)return;try{sc.remove(e.truck.g)}catch(x){}e.c.strand=false;e.c.stun=0;ev=null;bt.style.display='none'}
function truckDone(){const e=ev,r=40+Math.floor(Math.random()*61);busy=true;paused=true;give(r);ae('stat','road_tows',1);ae('stat','road_help',1);
 if(window.gcOweHelp){window.gcOweHelp=false;ae('stat','pay_forward',1);sy('🔁 Pay it forward: someone helped you, and now you helped '+e.who+'.')}
 cbs={p:tpray2,w:twave};card('<h2>🚛 Towed away</h2><p style="font-size:14px">The tow truck hooks up '+e.who+'\u2019s car. \u201cI did not know who to call. Thank you for stopping.\u201d They insist on giving you <b>$'+r+'</b>.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')}
function tpray2(){const e=ev;cbs={w:twave};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+e.who+' bows a head by the tow truck. \u201cThank you. This day got a lot better.\u201d</p><button data-r="w">👋 Wave goodbye</button>')}
function twave(){const e=ev,w=e?e.who:'';if(e&&e.truck){try{const n=N();sc.remove(e.c.m);const i=n.cars.indexOf(e.c);if(i>=0)n.cars.splice(i,1)}catch(x){}const tk={g:e.truck.g,t:0};ev=null;bt.style.display='none';lv.push(tk)}close();sy('🚛 '+w+' rides off with the tow truck. A small kindness goes a long way.')}
const lv=[];
setInterval(()=>{for(let i=lv.length-1;i>=0;i--){const k=lv[i],g=k.g;k.t+=.05;g.position.x+=Math.sin(g.rotation.y)*.6;g.position.z+=Math.cos(g.rotation.y)*.6;try{g.position.y=gH(g.position.x,g.position.z)}catch(x){}if(k.t>6){try{sc.remove(g)}catch(x){}lv.splice(i,1)}}
 if(!ev||!ev.truck||busy)return;const e=ev,t=e.truck,c=e.c.m.position,g=t.g.position;e.c.stun=Math.max(e.c.stun||0,5);e.c.sp=0;t.t+=.05;
 if(t.t>120){truckEnd();sy('The tow truck could not get through. '+e.who+' found another way.');return}
 const dx=c.x-g.x,dz=c.z-g.z,d=Math.hypot(dx,dz);
 if(t.ph===0){if(d>9){const k=Math.min(10*.05,d-9);g.x+=dx/d*k;g.z+=dz/d*k;try{g.y=gH(g.x,g.z)}catch(x){}t.g.rotation.y=Math.atan2(dx,dz);const bc=t.g.userData.bc;if(bc){bc.rotation.y+=.3;bc.visible=((Date.now()/300)|0)%2===0}}else{t.ph=1;t.t=0}}
 else if(t.ph===1&&t.t>3)truckDone()},50);
function wave(){const w=ev?ev.who:'';end('🚗 '+w+' pulls back onto the road with a wave. A small kindness goes a long way.');close()}
const old=window.cpInteract;window.cpInteract=function(){if(near()){offer();return true}return old?old.apply(this,arguments):false};
bt.onclick=()=>offer();
setInterval(()=>{const n=N();if(!n||typeof P==='undefined')return;
 if(ev){if(!n.cars.includes(ev.c)){towClear();ev=null;bt.style.display='none';return}
  if(ev.tow){towTick();return}
  if(ev.truck){return}
  const c=ev.c;c.stun=Math.max(c.stun||0,5);c.sp=0;ev.t+=.3;ev.mk.rotation.y+=.15;const on=((Date.now()/450)|0)%2===0;ev.hz.forEach(h=>h.visible=on);
  if(ev.t>300&&!busy){end('Someone else stopped to help '+ev.who+'.');return}
  bt.style.display=near()?'block':'none'}
 else{if(!ok()){return}tm+=.3;if(tm>75){tm=0;if(Math.random()<.4&&(!window.gcEvents||gcEvents.can('stranded'))){const b0=ev;start();if(ev&&ev!==b0&&window.gcEvents)gcEvents.used('stranded')}}}},300);
})();
