// ================= v102 FISHING AND HUNTING (first version): MENU > World > Fishing, and Safari & hunting =================
// Fishing: rod, bait and a 7-day license from the panel; cast near water, reel when the float dips; keep, release or give a fish away.
// Safari: a free photo safari (the default). Hunting is optional: safety quiz, license and gear first, seasons by month, no people within 60 m; mistakes give a ticket (gcTicketLater).
(function(){
const DAY=864e5,K=()=>'gc_outdoor_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const ld=()=>{let d={};try{d=JSON.parse(localStorage.getItem(K()))||{}}catch(e){}d.fish=d.fish||{};d.safari=d.safari||{};d.bait=d.bait|0;return d};
const sv=d=>{try{localStorage.setItem(K(),JSON.stringify(d));window.cpDirty&&cpDirty()}catch(e){}};
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.random()*(b-a);
const money=n=>{if(missionReward<n){sy('You need $'+n+' for that.');return false}missionReward-=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty();gcSfx('cash')}catch(e){}return true};
const foot=()=>{if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return false}return true};
const pop=(id,col)=>{let p=document.getElementById(id);if(!p){p=document.createElement('div');p.id=id;p.style.cssText='position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center';p.innerHTML='<div style="background:'+col+';color:#fff;border:2px solid #fff;border-radius:12px;max-width:520px;width:92%;max-height:82vh;overflow:auto;padding:14px 16px"></div>';document.body.appendChild(p)}return p};
const BT=(t,a,x)=>'<button '+a+' style="margin:4px 4px 0 0;padding:9px 12px;font-weight:800;'+(x||'')+'">'+t+'</button>';
const have=id=>window.gcPackGet?gcPackGet(id):0,give1=id=>window.gcPackTake&&gcPackTake(id);
const left=t=>{const d=Math.ceil((t-Date.now())/DAY);return d>0?d+' day'+(d>1?'s':'')+' left':'expired'};
function donate(id,lab){if(!give1(id)){sy('You have none to donate.');return false}ae('stat','food_donated',1);sy('🥫 You donate '+lab+' to the local food bank. Families will eat well. Thank you!');return true}
// ---------------- fishing ----------------
const FISH=[[['Bluegill',.3,1],['Perch',.4,1.5],['Sunfish',.3,.9],['Carp',3,12]],[['Largemouth Bass',2,8],['Channel Catfish',3,15],['Crappie',.8,2.5],['Rainbow Trout',1,6]],[['Walleye',2,9],['Northern Pike',4,20],['Salmon',6,25],['Muskie',8,30]]],MINLB=.5;
const fs={st:0,t:0,fish:null,ill:false};
const nearWater=()=>{const p=P.position;if(inWater(p.x,p.z))return 0;for(const r of[3,6,9])for(let a=0;a<8;a++)if(inWater(p.x+Math.cos(a*.785)*r,p.z+Math.sin(a*.785)*r))return 1;return 0};
function fRender(){const p=pop('fishPop','#12303a'),d=ld(),c=p.firstElementChild,spec=Object.keys(d.fish).length,tot=FISH.flat().length;
 let m='';if(fs.st===0)m=BT('🎣 Cast your line','data-f="cast"','background:#2a8a4a;color:#fff');
 else if(fs.st===1)m='<p>🎣 Waiting for a bite...</p>'+BT('Reel in','data-f="reel"');
 else if(fs.st===2)m='<p><b>The float dipped!</b></p>'+BT('REEL!','data-f="reel"','background:#c0392b;color:#fff;font-size:22px;padding:16px 26px');
 else if(fs.fish){const f=fs.fish,small=f.w<MINLB;m='<p style="font-size:17px">🐟 You caught a <b>'+f.n+'</b>, '+f.w.toFixed(1)+' lb'+(f.t===2?' (rare!)':'')+'.'+(small?' It is under the size limit, so it must go back.':'')+'</p>'+(small?'':BT('Keep it','data-f="keep"'))+BT('Release it','data-f="rel"')+BT('Give to someone hungry','data-f="give"')}
 c.innerHTML='<h2 style="margin:0">🎣 Fishing</h2><p style="font-size:13px;opacity:.85">Stand on a shore, dock or bank near water. Dawn and dusk bite best. Rod: '+(d.rod?'✅':'none')+' · Bait: '+d.bait+' · License: '+(d.lic>Date.now()?left(d.lic):'none')+'</p>'
  +(d.rod?'':BT('Buy a rod $25','data-f="rod"'))+BT('10 bait $5','data-f="bait"')+BT('7-day license $10','data-f="lic"')+'<div style="margin:10px 0;min-height:70px">'+m+'</div>'
  +'<p style="font-size:13px">Fish kinds: '+spec+'/'+tot+(spec?' · '+Object.keys(d.fish).map(n=>n+' (best '+d.fish[n].max.toFixed(1)+' lb)').join(', '):'')+'</p>'
  +(have('fish')?'<p style="font-size:13px">Fresh fish in pack: '+have('fish')+' (cook it at home) '+BT('Donate 1 to the food bank','data-f="don"')+'</p>':'')+BT('Close','data-f="x"');p.style.display='flex'}
function cast(){const d=ld();if(!foot())return;if(!d.rod){sy('Buy a rod first.');return}if(d.bait<1){sy('You need bait.');return}if(!nearWater()){sy('Stand on a shore, dock or bank near water.');return}
 let ill=false;if(!(d.lic>Date.now())){if(!confirm('You have no fishing license, and fishing without one can get you a ticket. Cast anyway?'))return;ill=true}
 d.bait--;sv(d);ae('stat','fish_casts',1);fs.st=1;fs.ill=ill;const h=typeof tod!=='undefined'?tod:12,dawn=(h>=5&&h<8)||(h>=17&&h<20);
 fs.t=setTimeout(()=>{if(fs.st!==1)return;fs.st=2;try{gcSfx('splash')}catch(e){}try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}fRender();fs.t=setTimeout(()=>{if(fs.st===2){fs.st=0;sy('🎣 It got away. Be quicker next time.');fRender()}},1300)},rnd(2.5,8)*(dawn?.6:1)*1000);fRender()}
function reel(){clearTimeout(fs.t);if(fs.st===1){fs.st=0;sy('You reeled in too early. Nothing yet.');fRender();return}if(fs.st!==2)return;
 const h=typeof tod!=='undefined'?tod:12,dawn=(h>=5&&h<8)||(h>=17&&h<20),x=Math.random()-(dawn?.08:0),t=x<.6?0:x<.9?1:2,sp=pk(FISH[t]),w=rnd(sp[1],sp[2]),d=ld(),e=d.fish[sp[0]]||(d.fish[sp[0]]={n:0,max:0});e.n++;e.max=Math.max(e.max,w);sv(d);
 fs.st=3;fs.fish={n:sp[0],w,t};ae('stat','fish_caught',1);ae('max','fish_types',Object.keys(d.fish).length);ae('max','fish_best',Math.round(w));
 if(fs.ill&&window.gcTicketLater)gcTicketLater(60,'for fishing without a license');fs.ill=false;fRender()}
function fAct(a){const d=ld();
 if(a==='x'){clearTimeout(fs.t);fs.st=0;document.getElementById('fishPop').style.display='none';return}
 if(a==='rod'){if(money(25)){d.rod=1;sv(d)}}else if(a==='bait'){if(d.bait>=40){sy('You can carry 40 bait.');return}if(money(5)){d.bait+=10;sv(d)}}else if(a==='lic'){if(money(10)){d.lic=Math.max(Date.now(),d.lic||0)+7*DAY;sv(d)}}
 else if(a==='cast')cast();else if(a==='reel')reel();
 else if(a==='keep'&&fs.fish){if(fs.fish.w<MINLB){sy('That fish is under the size limit. Release it.');return}if(window.gcPackAdd)gcPackAdd('fish',1);ae('stat','fish_kept',1);sy('🐟 '+fs.fish.n+' added to your pack. Cook it in a house you own.');fs.st=0;fs.fish=null}
 else if(a==='rel'&&fs.fish){ae('stat','fish_released',1);sy('🐟 You gently release the '+fs.fish.n+'. Gentle hands!');fs.st=0;fs.fish=null}
 else if(a==='give'&&fs.fish){const o=window.gcPedNeed&&gcPedNeed(10);if(o&&o.need==='food'&&fs.fish.w>=MINLB){o.clear();ae('stat','fish_given',1);sy('🐟 You hand your '+fs.fish.n+' to a hungry person. They thank you with tears in their eyes.');fs.st=0;fs.fish=null}else sy(fs.fish.w<MINLB?'That fish is too small to keep.':'Nobody hungry is close by. Look for an orange marker within 10 m.')}
 else if(a==='don')donate('fish','a fresh fish');
 fRender()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#fishPop [data-f]');if(b)fAct(b.dataset.f)});
window.gcFishing=()=>{if(!foot())return;fs.st=0;fRender()};
// ---------------- safari and hunting ----------------
const WILD=[[['White-tailed deer','🦌'],['Cottontail rabbit','🐇'],['Squirrel','🐿️'],['Wild turkey','🦃'],['Raccoon','🦝']],[['Red fox','🦊'],['Great horned owl','🦉'],['Wild boar','🐗'],['Coyote','🐺']],[['Elk','🦌'],['Moose','🦌'],['Black bear','🐻'],['Bison','🦬']]];
const SEASON={'White-tailed deer':[10,11,12,1],'Cottontail rabbit':[9,10,11,12,1,2],'Wild turkey':[4,5,10,11]};
const QZ=[['Where should you point a firearm?',['In a safe direction, never at anything you do not mean to shoot','At the ground near your feet','Toward other hunters']],['Before you shoot, you must be sure of...',['Your target and what is beyond it','Only the target','Only the wind']],['When you are not about to shoot, your finger should be...',['Off the trigger and outside the guard','On the trigger','Holding the barrel']]];
const hs={q:-1,ord:[],busy:0};
const peopleNear=r=>{const p=P.position;return window.gcNPC&&gcNPC.peds.some(n=>n.m&&Math.hypot(n.m.position.x-p.x,n.m.position.z-p.z)<r)};
function hRender(){const p=pop('wildPop','#2a2a1a'),d=ld(),c=p.firstElementChild,mo=new Date().getMonth()+1,open=Object.keys(SEASON).filter(k=>SEASON[k].includes(mo)),spec=Object.keys(d.safari).length;
 let h='<h2 style="margin:0">🦌 Safari &amp; hunting</h2><p style="font-size:13px;opacity:.85">Stand still and watch quietly. Animals stay away from crowds. Dawn and dusk are best.</p>'+BT('📷 Photo safari (free)','data-h="safari"','background:#2a8a4a;color:#fff')+'<p style="font-size:13px">Animals seen: '+spec+'/'+WILD.flat().length+(spec?' · '+Object.keys(d.safari).map(n=>n+' ×'+d.safari[n]).join(', '):'')+'</p><hr style="opacity:.3">';
 if(!d.hon)h+='<p style="font-size:13px">Hunting is optional and follows the law. If you want it, turn it on first.</p>'+BT('Turn on hunting','data-h="on"');
 else if(!d.quiz){if(hs.q<0)h+='<p>Hunter safety class: 3 questions, all must be right.</p>'+BT('Start the class','data-h="quiz"');else{const q=QZ[hs.q];h+='<p><b>'+(hs.q+1)+'/3</b> '+q[0]+'</p>'+hs.ord.map(i=>BT(q[1][i],'data-h="ans" data-i="'+i+'"')+'<br>').join('')}}
 else{h+='<p style="font-size:13px">Safety class ✅ · License: '+(d.hlic>Date.now()?left(d.hlic):'none')+' · Gear: '+(d.gear?'✅':'none')+' · Skill: '+(d.skill|0)+' · Open now: '+(open.length?open.join(', '):'nothing')+'</p>'+(d.hlic>Date.now()?'':BT('7-day license $15','data-h="lic"'))+(d.gear?'':BT('Buy gear $40','data-h="gear"'))+BT('🌲 Go hunting','data-h="hunt"')+BT('Turn off hunting','data-h="off"')
  +'<p style="font-size:12px;opacity:.8">Rules: in season only, never near people (60 m), 3 animals a day. Breaking them gets a ticket.</p>'}
 if(have('game'))h+='<p style="font-size:13px">Game meat in pack: '+have('game')+' '+BT('Donate 1 to the food bank','data-h="don"')+'</p>';
 c.innerHTML=h+(window.gcHuntShop?gcHuntShop():'')+BT('Close','data-h="x"');p.style.display='flex'}
function safari(){if(hs.busy||!foot())return;if(peopleNear(25)){sy('Too many people close by. The animals stay hidden.');return}hs.busy=1;const x0=P.position.x,z0=P.position.z;sy('📷 Standing still, watching quietly...');
 setTimeout(()=>{hs.busy=0;if(Math.hypot(P.position.x-x0,P.position.z-z0)>3){sy('You moved and the animals ran off. Stay still.');return}
  const h=typeof tod!=='undefined'?tod:12,dawn=(h>=5&&h<8)||(h>=17&&h<20),x=Math.random()-(dawn?.1:0),t=x<.6?0:x<.9?1:2,a=pk(WILD[t]),d=ld();d.safari[a[0]]=(d.safari[a[0]]||0)+1;sv(d);
  ae('stat','safari_looks',1);ae('max','safari_types',Object.keys(d.safari).length);try{gcLeisure(5);gcSfx('ding')}catch(e){}sy(a[1]+' You photograph a '+a[0]+(t===2?' (rare!)':'')+'. ('+Object.keys(d.safari).length+' of '+WILD.flat().length+' animals, +5 energy)');if(document.getElementById('wildPop').style.display==='flex')hRender()},9000)}
function hunt(){const d=ld();if(!(d.hon&&d.quiz&&d.hlic>Date.now()&&d.gear)){sy('You need the safety class, a license and gear first.');return}if(hs.busy||!foot())return;
 const day=new Date().toDateString();if(d.bd!==day){d.bd=day;d.bn=0}if(d.bn>=3){sy('You reached today’s limit of 3 animals.');return}
 hs.busy=1;const x0=P.position.x,z0=P.position.z;sy('🌲 Moving quietly and tracking...');
 setTimeout(()=>{hs.busy=0;if(Math.hypot(P.position.x-x0,P.position.z-z0)>4){sy('You moved too much and lost the trail.');return}
  if(peopleNear(60)){sy('⚠️ Safety check: people are too close, so you do not shoot.');if(window.gcTicketLater)gcTicketLater(200,'for hunting too close to people');return}
  const a=pk(Object.keys(SEASON)),mo=new Date().getMonth()+1,ok=SEASON[a].includes(mo);
  if(!ok){if(confirm('A '+a.toLowerCase()+' is out of season. Take the shot anyway? (You would get a ticket.)')){if(window.gcTicketLater)gcTicketLater(150,'for hunting out of season');ae('stat','hunt_illegal',1)}else sy('You hold your fire. Good choice.');return}
  if(Math.random()<Math.min(.8,.35+.03*(d.skill|0))){d.bn++;d.skill=Math.min(25,(d.skill|0)+1);sv(d);if(window.gcPackAdd)gcPackAdd('game',1);ae('stat','hunt_success',1);sy('🌲 A clean, legal harvest: a '+a.toLowerCase()+'. The meat goes to your pack. Cook it at home or donate it. ('+d.bn+'/3 today)')}else sy('The '+a.toLowerCase()+' slipped away. Be patient and try again.');
  if(document.getElementById('wildPop').style.display==='flex')hRender()},10000)}
function hAct(a,i){const d=ld();
 if(a==='x'){document.getElementById('wildPop').style.display='none';return}
 if(a==='camo'||/^(w_|s_|sel_)/.test(a)){if(window.gcHuntBuy)gcHuntBuy(a);hRender();return}
 if(a==='safari'){safari();return}if(a==='hunt'){if(window.gcHuntStart){document.getElementById('wildPop').style.display='none';gcHuntStart()}else hunt();return}
 if(a==='on'){d.hon=1;sv(d)}else if(a==='off'){d.hon=0;sv(d)}
 else if(a==='quiz'){hs.q=0;hs.ord=[0,1,2].sort(()=>Math.random()-.5)}
 else if(a==='ans'){if(+i===0){if(hs.q>=2){d.quiz=1;sv(d);hs.q=-1;ae('stat','hunt_safe',1);sy('✅ You passed the hunter safety class.')}else{hs.q++;hs.ord=[0,1,2].sort(()=>Math.random()-.5)}}else{hs.q=-1;sy('Not quite. Read the safety rules and try the class again.')}}
 else if(a==='lic'){if(money(15)){d.hlic=Math.max(Date.now(),d.hlic||0)+7*DAY;sv(d)}}else if(a==='gear'){if(money(40)){d.gear=1;sv(d)}}
 else if(a==='don')donate('game','game meat');
 hRender()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#wildPop [data-h]');if(b)hAct(b.dataset.h,b.dataset.i)});
window.gcWild=()=>hRender();
})();
