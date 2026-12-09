// ================= v139 HITCHHIKERS: a traveler on the sidewalk asks for a ride (or just a kind word) =================
// About every 110 s outdoors there is a 30% chance a pedestrian 40 to 110 m away stops and a blue marker appears. Press E within 9 m.
// Give a ride (in a car): drive about 250 to 700 m and they thank you at their stop. Or talk a minute, pray, or buy a meal ($10). Stats hitch_rides, hitch_talks, hitch_meals; prayers add to road_prayed.
(function(){
const N=()=>window.gcNPC,ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
const WHO=['Tom','Lena','Marco','Priya','Jonah','Sofia','Caleb','Naomi'];
const GO=['the next town to see family','a job interview across town','the bus station','a friend\'s church','a farm where a relative lives','the hospital to visit a parent'];
const TALK=['\u201cI have been walking since sunrise. It is good to hear a friendly voice.\u201d','\u201cMy ride fell through this morning. Most people just drive past, you know.\u201d','\u201cI lost my job last month. I am trying not to lose hope.\u201d','\u201cI used to go to church as a kid. I have been thinking about it lately.\u201d'];
const mkG=new THREE.OctahedronGeometry(.4),mkM=new THREE.MeshBasicMaterial({color:0x3aa0ff});
const bt=document.createElement('button');bt.id='hitchBtn';bt.style.cssText='display:none;background:#1a4a7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='🎒 MEET THE TRAVELER · E';
const st=document.getElementById('actStack');if(st)st.appendChild(bt);
let ev=null,tm=0,busy=false,pp=null,cbs={},rd=null;
window.gcHitchBusy=()=>!!ev||!!rd||busy;
const car=()=>typeof drv!=='undefined'&&drv&&drv.t==='car';
function ok(){const n=N();return !!n&&!window.HIN&&!paused&&!over&&!busy&&!(typeof drv!=='undefined'&&drv&&(drv.t==='plane'||drv.t==='ski'))&&!n.POL.wanted&&!n.POL.search&&!n.POL.hold&&!(typeof insideChurch!=='undefined'&&insideChurch)}
function near(){if(!ev||!ok())return false;const m=ev.p.m.position,d=Math.hypot(m.x-P.position.x,m.z-P.position.z);return d<9&&!(typeof drv!=='undefined'&&drv&&Math.abs(drv.v)>=4)}
function start(){const n=N();if(!n||ev||rd||(window.gcRoadBusy&&gcRoadBusy()))return;const px=P.position.x,pz=P.position.z;
 const f=n.peds.filter(p=>p.m&&!(p.downT>0)&&!p.hitch).filter(p=>{const d=Math.hypot(p.m.position.x-px,p.m.position.z-pz);return d>40&&d<110});if(!f.length)return;
 const p=pk(f),who=pk(WHO),go=pk(GO);p.hitch=true;p.top=0;p.sp=0;const mk=new THREE.Mesh(mkG,mkM);mk.position.y=2.5;p.m.add(mk);
 ev={p,who,go,mk,t:0};sy('🎒 '+who+' is waiting by the road ahead with a backpack. Walk or drive over and press E.')}
function end(msg){if(!ev)return;try{ev.p.m.remove(ev.mk)}catch(e){}ev.p.top=1.5;ev.p.hitch=false;ev=null;bt.style.display='none';if(msg)sy(msg)}
function card(html){if(!pp){pp=document.createElement('div');pp.id='hitchPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&cbs[b.dataset.r])cbs[b.dataset.r]()})}pp.innerHTML='<div class="popCard">'+html+'</div>';pp.style.display='flex'}
function close(){if(pp)pp.style.display='none';paused=false;busy=false}
function give(a){try{missionReward+=a;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}}
function offer(){if(!near())return;busy=true;paused=true;bt.style.display='none';cbs={r:ride,t:talk,n:close};
 card('<h2>🎒 '+ev.who+', traveler</h2><p style="font-size:14px">'+ev.who+' is heading to '+ev.go+' and asks if you could spare a little help.</p>'+(car()?'<button data-r="r">🚗 Give a ride</button> ':'')+'<button data-r="t">💬 Talk a minute</button> <button data-r="n">Not now</button>')}
function ride(){if(!ev||!car()){close();return}const e=ev,n=N();try{sc.remove(e.p.m);const i=n.peds.indexOf(e.p);if(i>=0)n.peds.splice(i,1)}catch(x){}
 ev=null;bt.style.display='none';rd={who:e.who,go:e.go,dist:0,need:Math.round(250+Math.random()*450),car:drv};close();sy('🚗 '+e.who+' hops in and says thank you. Drive about '+rd.need+' m to their stop.')}
function talk(){const e=ev;ae('stat','hitch_talks',1);cbs={p:pray,m:meal,w:bye};
 card('<h2>💬 '+e.who+'</h2><p style="font-size:14px">'+pk(TALK)+'</p><button data-r="p">🙏 Offer to pray</button> <button data-r="m">🥪 Buy a meal ($10)</button> <button data-r="w">👋 Goodbye</button>')}
function pray(){const e=ev;cbs={w:bye};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+e.who+' closes both eyes while you pray. \u201cThank you. Nobody has prayed for me in a long time.\u201d</p><button data-r="w">👋 Goodbye</button>')}
function meal(){const e=ev;cbs={w:bye};if(missionReward>=10){give(-10);ae('stat','hitch_meals',1);card('<h2>🥪 Hot meal</h2><p style="font-size:14px">You buy '+e.who+' a hot meal at the next stop. \u201cGod bless you. I will not forget this.\u201d</p><button data-r="w">👋 Goodbye</button>')}else card('<h2>🥪 Not enough cash</h2><p style="font-size:14px">You only have a few coins left, but you wish '+e.who+' well and share what you have.</p><button data-r="w">👋 Goodbye</button>')}
function bye(){const w=ev?ev.who:'';end('🎒 '+w+' waves and heads on down the road. A little kindness goes a long way.');close()}
function arrive(){const r=rd;busy=true;paused=true;ae('stat','hitch_rides',1);const g=10+Math.floor(Math.random()*21);give(g);cbs={p:rpray,s:rshare,w:rbye};
 card('<h2>📍 This is the stop</h2><p style="font-size:14px">'+r.who+': \u201cThank you so much. People do not stop for strangers anymore.\u201d They insist on helping with your gas: <b>$'+g+'</b>.</p><button data-r="p">🙏 Offer to pray</button> <button data-r="s">✝️ Share why you stopped</button> <button data-r="w">👋 Goodbye</button>')}
function rpray(){cbs={w:rbye};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+rd.who+' bows a head in the passenger seat. \u201cThank you. I feel lighter already.\u201d</p><button data-r="w">👋 Goodbye</button>')}
function rshare(){cbs={w:rbye};card('<h2>✝️ Why you stopped</h2><p style="font-size:14px">\u201cBecause Jesus stopped for me.\u201d '+rd.who+' smiles. \u201cMaybe I will visit a church this week.\u201d</p><button data-r="w">👋 Goodbye</button>')}
function rbye(){const w=rd?rd.who:'';rd=null;close();sy('🎒 '+w+' hops out with a wave. You made someone\'s day.')}
const old=window.cpInteract;window.cpInteract=function(){if(near()){offer();return true}return old?old.apply(this,arguments):false};
bt.onclick=()=>offer();
setInterval(()=>{const n=N();if(!n||typeof P==='undefined')return;
 if(rd){if(busy)return;if(typeof drv==='undefined'||drv!==rd.car){sy('🎒 '+rd.who+' thanks you for the lift and hops out early.');rd=null;return}if(!paused){rd.dist+=Math.abs(drv.v||0)*.3;if(rd.dist>=rd.need)arrive()}return}
 if(ev){if(!n.peds.includes(ev.p)){ev=null;bt.style.display='none';return}
  ev.p.top=0;ev.p.sp=0;ev.t+=.3;ev.mk.rotation.y+=.12;ev.mk.position.y=2.5+Math.sin(ev.t*4)*.12;
  if(ev.t>240&&!busy){end(ev.who+' found another ride.');return}
  bt.style.display=near()?'block':'none'}
 else{if(!ok())return;tm+=.3;if(tm>110){tm=0;if(Math.random()<.3&&(!window.gcEvents||gcEvents.can('hitch'))){const b0=ev;start();if(ev&&ev!==b0&&window.gcEvents)gcEvents.used('hitch')}}}},300);
})();
