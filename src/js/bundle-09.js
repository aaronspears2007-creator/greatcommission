// ===== bundle-09.js: 6 game files joined in load order (43-coin-hunt-picnic.js ... 48-leisure-upgrade.js). Each original file starts at its "#### file" line. =====

// #### 43-coin-hunt-picnic.js
// ================= v97 SMALL UPDATES: coin hunt (a coin from the country you stand in) and picnic; both give a little energy (gcLeisure) =================
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},jr=t=>{try{if(window.gcJrAdd)gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rd=k=>{try{return JSON.parse(localStorage.getItem(k+uid()))||{}}catch(e){return{}}},wr=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v))}catch(e){}};
const free=()=>{if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return false}return true};
const flag=cc=>{try{return String.fromCodePoint(...[...cc.toUpperCase()].map(c=>127397+c.charCodeAt(0)))}catch(e){return''}};
const cname=cc=>{try{return new Intl.DisplayNames(['en'],{type:'region'}).of(cc.toUpperCase())||cc.toUpperCase()}catch(e){return cc.toUpperCase()}};
let busy=0,cd=0,pb=0,pcd=0;
// COIN HUNT: stand still 6 s, find a coin from the country you are in. d = {countryCode: count}; rare coins are counted in stat coin_rare.
window.gcCoins=()=>{if(busy||!free())return;if(Date.now()<cd){sy('Give it a few seconds.');return}
 const cc=(typeof placeCC!=='undefined'&&placeCC)||'';if(!cc){sy('Wait for the place name to load at the top of the screen, then search for coins.');return}
 busy=1;const x0=P.position.x,z0=P.position.z;sy('🪙 Searching the ground for coins...');
 setTimeout(()=>{busy=0;cd=Date.now()+15000;if(Math.hypot(P.position.x-x0,P.position.z-z0)>3){sy('You wandered off. Stay in one spot while you search.');return}
  const x=Math.random(),t=x<.6?0:x<.9?1:2,d=rd('gc_coins_'),fresh=!d[cc];d[cc]=(d[cc]||0)+1;wr('gc_coins_',d);
  const what=['a worn coin','an old coin','a rare silver coin'][t],nm=cname(cc);
  ae('stat','coin_looks',1);if(t===2)ae('stat','coin_rare',1);ae('max','coin_types',Object.keys(d).length);try{gcLeisure(5);gcSfx('ding')}catch(e){}
  if(fresh)jr('Found my first coin from '+nm+'.');
  sy('🪙 You found '+what+' from '+flag(cc)+' '+nm+'. '+(fresh?'New country! ':'')+Object.keys(d).length+' countr'+(Object.keys(d).length===1?'y':'ies')+' in your collection. (+5 energy)')},6000)};
// PICNIC: $5 basket, daytime, dry, stand still 8 s: +25 hunger, +25 thirst, +15 energy.
const PL=['You share a sandwich and say a quiet thank-you prayer.','Lemonade and fresh fruit on a blanket. A good, slow afternoon.','\"Come and dine,\" Jesus told His friends by the sea. John 21:12','A little rest in the sun, and you feel ready for the day.'];
window.gcPicnic=()=>{try{if(pb||!free())return;if(Date.now()<pcd){sy('Give it a moment.');return}
 if(!(tod>=9&&tod<19)){sy('Picnics are best in the daytime, between 9 AM and 7 PM.');return}
 if(typeof wxCur!=='undefined'&&wxCur&&wxCur.rain>.2){sy('Too rainy for a picnic.');return}
 if(missionReward<5){sy('A picnic basket costs $5, and your wallet is a little short.');return}
 pb=1;const x0=P.position.x,z0=P.position.z;sy('🧺 You spread out a blanket and open the basket...');
 setTimeout(()=>{pb=0;if(Math.hypot(P.position.x-x0,P.position.z-z0)>3){sy('You left your blanket behind. Stay in one spot for your picnic.');return}
  if(missionReward<5){sy('Your wallet is too low for the basket now.');return}pcd=Date.now()+30000;
  missionReward-=5;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&window.cpDirty()}catch(e){}
  try{gcFeedAll(25,25);gcLeisure(15);gcSfx('cash')}catch(e){}
  const p=rd('gc_picnic_'),n=(p.n||0)+1;p.n=n;wr('gc_picnic_',p);ae('stat','picnics',1);if(n===1)jr('Had my first picnic and thanked God for the day.');
  sy('🧺 '+PL[Math.floor(Math.random()*PL.length)]+' (-$5, +25 hunger and thirst, +15 energy)')},8000)}catch(e){pb=0}};
// the Nature log also lists the coin collection
const oN=window.gcNature;
if(oN)window.gcNature=function(){oN.apply(this,arguments);try{const p=document.getElementById('natPop'),card=p&&p.firstElementChild;if(!card)return;const d=rd('gc_coins_'),ks=Object.keys(d).sort((a,b)=>cname(a).localeCompare(cname(b)));
 const h=document.createElement('div');h.innerHTML='<h3 style="margin:10px 0 4px">🪙 Coins ('+ks.length+' countries)</h3><div style="font-size:13px;margin:2px 0">'+(ks.length?ks.map(k=>flag(k)+' '+cname(k)+(d[k]>1?' ×'+d[k]:'')).join(' · '):'None yet. Menu > World > Coin hunt.')+'</div>';card.insertBefore(h,card.querySelector('p'))}catch(e){}};
})();
;

// #### 44-photo-challenges.js
// ================= v98 PHOTO CHALLENGES: photos taken in photo mode count toward 8 scenes; the Journal lists pastimes =================
(function(){
const C=[['sunrise','🌅 Sunrise','5:00 to 7:30 AM'],['golden','🌇 Golden hour','5:00 to 7:30 PM'],['stars','🌌 Starry night','after 9 PM, not cloudy'],['storm','⛈️ Storm','rain or a thunderstorm'],['snow','❄️ Snowy day','while it snows'],['fog','🌫️ Foggy morning','in thick fog'],['road','🚗 On the road','from a car, bike or jet ski'],['sky','✈️ From the sky','while flying a plane'],['wonder','🏛️ At a wonder','within 400 m of one of the seven wonders'],['crowd','👥 With people','a person within 8 m'],['animal','🦌 Wildlife','an animal in front of you within 30 m']];
const key=()=>'gc_photos_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),ld=()=>{try{return JSON.parse(localStorage.getItem(key()))||{}}catch(e){return{}}};
window.gcPhotoTag=()=>{const w=typeof wxCur!=='undefined'?wxCur:{},d=typeof drv!=='undefined'&&drv,t=typeof tod!=='undefined'?tod:12,hit=[];
 if(t>=5&&t<7.5)hit.push('sunrise');if(t>=17&&t<19.5)hit.push('golden');if((t>=21||t<4)&&(w.cloud||0)<.5)hit.push('stars');if((w.storm||0)>.2||(w.rain||0)>.4)hit.push('storm');if((w.snow||0)>.2)hit.push('snow');if((w.fog||0)>.3)hit.push('fog');
 if(d&&d.t!=='plane')hit.push('road');if(d&&d.t==='plane')hit.push('sky');
 try{const p=P.position;if((window.SEVEN_WONDERS||[]).some(w=>Math.hypot(lx(w[2])-p.x,lz(w[1])-p.z)<400))hit.push('wonder')}catch(e){}
 try{const p=P.position;if(window.gcNPC&&gcNPC.peds.some(n=>n.m&&Math.hypot(n.m.position.x-p.x,n.m.position.z-p.z)<8))hit.push('crowd')}catch(e){}
 try{if(window.gcWildNear&&gcWildNear(30))hit.push('animal')}catch(e){}
 if(!hit.length)return;
 const m=ld(),fresh=hit.filter(k=>!m[k]);hit.forEach(k=>m[k]=(m[k]||0)+1);try{localStorage.setItem(key(),JSON.stringify(m))}catch(e){}
 try{achEvent('max','photo_types',Object.keys(m).length)}catch(e){}
 if(fresh.length){const n=C.find(c=>c[0]===fresh[0])[1];try{say('📸 Photo challenge done: '+n+'! ('+Object.keys(m).length+' of '+C.length+')')}catch(e){}}};
window.gcPhotoLog=()=>{const m=ld();let p=document.getElementById('phChPop');if(!p){p=document.createElement('div');p.id='phChPop';p.style.cssText='position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';p.onclick=e=>{if(e.target===p||e.target.tagName==='BUTTON')p.style.display='none'};document.body.appendChild(p)}
 p.innerHTML='<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;max-width:520px;width:92%;max-height:80vh;overflow:auto;padding:14px 16px"><h2 style="margin:0">📸 Photo challenges ('+Object.keys(m).length+'/'+C.length+')</h2><p style="font-size:13px;opacity:.85">Take a photo in photo mode while the scene matches. Every challenge you finish is saved.</p>'+C.map(c=>'<div style="margin:6px 0;font-size:14px">'+(m[c[0]]?'✅ ':'▫️ ')+'<b>'+c[1]+'</b> <span style="opacity:.75">'+c[2]+(m[c[0]]>1?' ×'+m[c[0]]:'')+'</span></div>').join('')+'<button style="margin-top:8px;padding:10px 16px;font-weight:800">Close</button></div>';p.style.display='flex'};
})();
;

// #### 45-uno-neighbor.js
// ================= v99/v100 UNO WITH A NEIGHBOR: stand near any person, play a quick (simulated) game of Uno, talk, rest. A real playable Uno is in FUTURE_PLANS =================
(function(){let busy=0,cd=0;
const TALK=['\"I have been praying about a few things lately.\"','\"Do you go to church around here?\"','\"It is nice to just sit and talk for a while.\"','\"My family could use some good news.\"','\"Thank you for taking the time.\"'];
window.gcCards=()=>{try{if(busy)return;if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){say('Get out of the vehicle and stay outside to play Uno.');return}
 if(Date.now()<cd){say('Give it a moment before the next game.');return}
 const p=P.position;let b=null,bd=16;if(window.gcNPC)for(const n of gcNPC.peds){if(!n.m)continue;const d=Math.hypot(n.m.position.x-p.x,n.m.position.z-p.z);if(d<bd){bd=d;b=n}}
 if(!b){say('Find a neighbor first: stand within about 4 m of a person.');return}
 busy=1;say('🃏 You ask a neighbor to play a quick game of Uno...');const x0=p.x,z0=p.z;
 setTimeout(()=>{busy=0;if(Math.hypot(p.x-x0,p.z-z0)>4){say('You walked away. Stay near your neighbor.');return}cd=Date.now()+25000;
  const win=Math.random()<.5;try{achEvent('stat','card_games',1);if(win)achEvent('stat','card_wins',1);gcLeisure(10);gcSfx('ding')}catch(e){}
  say('🃏 Uno! '+(win?'You played your last card first and won.':'Your neighbor played their last card first.')+' They say: '+TALK[Math.floor(Math.random()*TALK.length)]+' (+10 energy)')},8000)}catch(e){}};
})();
;

// #### 46-tickets.js
// ================= v101 TICKETS: a crash into a vehicle where you stop gives a ticket due in 3 days (real time), not jail =================
(function(){const DAY=864e5,key=()=>'gc_tickets_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const ld=()=>{try{const v=JSON.parse(localStorage.getItem(key()));return Array.isArray(v)?v:[]}catch(e){return[]}},sv=a=>{try{localStorage.setItem(key(),JSON.stringify(a));window.cpDirty&&cpDirty()}catch(e){}};
const late=a=>{let c=false;const n=Date.now();for(const t of a)if(!t.late&&n>t.due){t.late=1;t.amt=Math.round(t.amt*1.5);c=true}return c};
const fd=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),sy=t=>{try{say(t)}catch(e){}};
window.gcTicketLater=(amt,why)=>{const a=ld(),t={amt:Math.max(1,Math.round(amt)),why,due:Date.now()+3*DAY,late:0};a.push(t);sv(a);try{achEvent('stat','tickets',1)}catch(e){}sy('📝 Ticket '+why+': $'+t.amt+', due in 3 days ('+fd(t.due)+'). You are free to go. Pay it in Phone > World > Tickets.')};
function render(){const p=document.getElementById('tkPop');if(!p)return;const a=ld();if(late(a))sv(a);
 p.firstElementChild.innerHTML='<h2 style="margin:0">🎫 Tickets</h2><p style="font-size:13px;opacity:.85">Pay a ticket within 3 days. After that a 50% late fee is added.</p>'+(a.length?a.map((t,i)=>'<div style="margin:8px 0;padding:8px;border:1px solid #ffffff44;border-radius:8px;font-size:14px"><b>$'+t.amt+'</b> '+t.why+'<br><span style="opacity:.8">'+(t.late?'⚠️ OVERDUE (late fee added)':'Due '+fd(t.due))+'</span><br><button data-i="'+i+'" style="margin-top:6px;padding:8px 14px;font-weight:800">Pay $'+t.amt+'</button> <button data-c="'+i+'" style="margin-top:6px;padding:8px 14px;font-weight:800">💳 Debit card</button></div>').join(''):'<p>No unpaid tickets. Keep driving safely!</p>')+'<button data-x style="margin-top:8px;padding:10px 16px;font-weight:800">Close</button>'}
window.gcTickets=()=>{let p=document.getElementById('tkPop');if(!p){p=document.createElement('div');p.id='tkPop';p.style.cssText='position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';p.innerHTML='<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;max-width:480px;width:92%;max-height:80vh;overflow:auto;padding:14px 16px"></div>';
  p.onclick=e=>{if(e.target===p||e.target.hasAttribute('data-x')){p.style.display='none';return}const b=e.target.closest('[data-i],[data-c]');if(!b)return;const card=b.hasAttribute('data-c'),ix=+(card?b.dataset.c:b.dataset.i),a=ld(),t=a[ix];if(!t)return;
   if(card){if(!window.gcAtm||gcAtm.bal()<t.amt||!gcAtm.pay(t.amt)){sy('Your debit card was declined. Savings are below $'+t.amt+'.');return}try{achEvent('stat','fines_card',1)}catch(er){}}else{if(missionReward<t.amt){sy('You do not have $'+t.amt+' in cash yet.');return}missionReward-=t.amt}const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{gcSfx('cash')}catch(er){}
   try{achEvent('stat','fines_paid',t.amt);if(!t.late)achEvent('stat','tickets_ontime',1)}catch(er){}a.splice(ix,1);sv(a);sy('✅ Ticket paid: $'+t.amt+'. Thank you.');render()};document.body.appendChild(p)}
 render();p.style.display='flex'};
setTimeout(()=>{const a=ld();if(!a.length)return;if(late(a))sv(a);const o=a.filter(t=>t.late).length;sy('📝 You have '+a.length+' unpaid ticket'+(a.length>1?'s':'')+(o?' ('+o+' overdue, late fee added)':'')+'. Phone > World > Tickets.')},9000);
setInterval(()=>{const a=ld();if(a.length&&late(a)){sv(a);sy('⏰ A ticket is overdue. A 50% late fee was added.')}},3e5);
})();
;

// #### 47-fishing-hunting-v1.js
// ================= v102 FISHING AND HUNTING (first version): Phone > World > Fishing, and Safari & hunting =================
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
 let ill=false;if(!(d.lic>Date.now())){if(!(sy('You need a fishing license first. Buy one before you cast.'),false))return;ill=true}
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
  if(!ok){if(false){if(window.gcTicketLater)gcTicketLater(150,'for hunting out of season');ae('stat','hunt_illegal',1)}else sy('You hold your fire. Good choice.');return}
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
;

// #### 48-leisure-upgrade.js
// ================= v103 LEISURE UPGRADE: every pastime is now a small game you play (stars, birds, rocks, quiet time, fireworks, coins, picnic, Uno, fishing, photo safari) =================
// Shared helpers first: open() makes a full-screen game with a Leave button, canv()/loop() give a canvas and a frame loop, sum() shows the result card.
// Each game replaces the old window.gcXxx function (the menu calls them by name), keeps the same save keys and stat names, and pays energy through gcLeisure.
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k+uid()))||d}catch(e){return d}},wj=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v));window.cpDirty&&cpDirty()}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),tier=()=>{const x=Math.random();return x<.6?0:x<.9?1:2};
const foot=()=>{if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return false}return true};
const pay=n=>{if(missionReward<n){sy('You need $'+n+' for that.');return false}missionReward-=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}sfx('cash');return true};
const pedNear=r=>{const p=P.position;let b=null,bd=r;if(window.gcNPC)for(const n of gcNPC.peds){if(!n.m)continue;const d=Math.hypot(n.m.position.x-p.x,n.m.position.z-p.z);if(d<bd){bd=d;b=n}}return b};
const dawnNow=()=>{const h=typeof tod!=='undefined'?tod:12;return(h>=5&&h<8)||(h>=17&&h<20)};
let cur=null;
function open(title,bg,hint){if(cur)return null;const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:12;background:'+bg+';color:#fff;font:700 15px sans-serif;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none';
 el.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(0,0,0,.35)"><span>'+title+'</span><span class="ls" style="font-weight:600"></span><button class="lx" style="padding:8px 14px;font-weight:800">✕ Leave</button></div><div class="lb" style="flex:1;position:relative;overflow:hidden"></div><div class="lh" style="padding:8px 14px;background:rgba(0,0,0,.35);font-weight:600;text-align:center;min-height:20px">'+hint+'</div>';
 document.body.appendChild(el);const o={el,body:el.querySelector('.lb'),closed:0,over:0,timers:[],onclose:null,stat:t=>{el.querySelector('.ls').textContent=t},hint:t=>{el.querySelector('.lh').textContent=t}};
 o.every=(f,ms)=>{const id=setInterval(()=>{if(!o.closed)f()},ms);o.timers.push(id);return id};o.after=(f,ms)=>{const id=setTimeout(()=>{if(!o.closed)f()},ms);o.timers.push(id)};
 o.close=()=>{if(o.closed)return;o.closed=1;o.timers.forEach(t=>{clearInterval(t);clearTimeout(t)});cancelAnimationFrame(o.raf);try{o.onclose&&o.onclose()}catch(e){}el.remove();cur=null};
 el.querySelector('.lx').onclick=()=>o.close();cur=o;return o}
function canv(o){const cv=document.createElement('canvas'),w=o.body.clientWidth||innerWidth,h=o.body.clientHeight||innerHeight-100;cv.width=w;cv.height=h;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';o.body.appendChild(cv);return{cv,c:cv.getContext('2d'),w,h}}
const pt=(cv,e)=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
function loop(o,f){let t0=performance.now();const s=n=>{if(o.closed)return;const dt=Math.min(.05,(n-t0)/1000);t0=n;if(!o.over)f(dt);o.raf=requestAnimationFrame(s)};o.raf=requestAnimationFrame(s)}
function sum(o,html,again){o.over=1;const d=document.createElement('div');d.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:5';
 d.innerHTML='<div style="background:#1b2530;border:2px solid #fff;border-radius:12px;padding:16px 18px;max-width:420px;width:88%;text-align:center;font-size:15px;line-height:1.45">'+html+'<div style="margin-top:12px"><button class="sd" style="padding:10px 16px;font-weight:800">Done</button>'+(again?' <button class="sa" style="padding:10px 16px;font-weight:800;background:#2a8a4a;color:#fff">Play again</button>':'')+'</div></div>';
 o.body.appendChild(d);d.querySelector('.sd').onclick=()=>o.close();if(again)d.querySelector('.sa').onclick=()=>{o.close();setTimeout(again,60)}}
const float=(o,x,y,t,col)=>{const s=document.createElement('div');s.textContent=t;s.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;transform:translate(-50%,0);color:'+(col||'#fff')+';font:800 18px sans-serif;text-shadow:0 0 6px #000;transition:all 1.3s;pointer-events:none;z-index:4';o.body.appendChild(s);requestAnimationFrame(()=>{s.style.top=(y-60)+'px';s.style.opacity='0'});setTimeout(()=>s.remove(),1400)};

// ---------------- STARGAZING: connect real constellations, catch shooting stars to make a wish ----------------
const CONS=[['Big Dipper','Psalm 8:3',[[.12,.32],[.24,.37],[.36,.4],[.47,.46],[.52,.6],[.67,.62],[.7,.47]]],['Cassiopeia','Job 9:9',[[.2,.55],[.32,.35],[.45,.52],[.58,.34],[.72,.5]]],['Orion','Job 38:31',[[.3,.22],[.34,.5],[.44,.52],[.54,.5],[.58,.24],[.62,.76]]],['Southern Cross','Psalm 147:4',[[.5,.2],[.35,.5],[.5,.8],[.65,.5]]],['Lyra','Genesis 15:5',[[.4,.3],[.5,.4],[.6,.55],[.45,.6],[.38,.5]]]];
const CV={'Psalm 8:3':'When I consider thy heavens, the work of thy fingers, the moon and the stars.','Job 9:9':'Which maketh Arcturus, Orion, and Pleiades.','Job 38:31':'Canst thou bind the sweet influences of Pleiades, or loose the bands of Orion?','Psalm 147:4':'He telleth the number of the stars; he calleth them all by their names.','Genesis 15:5':'Look now toward heaven, and tell the stars, if thou be able to number them.'};
window.gcStars=()=>{try{if(cur)return;if(!foot())return;if(!(tod>=20.5||tod<4.5)){sy('Wait until night to stargaze (after 8:30 PM).');return}
 if(typeof wxCur!=='undefined'&&wxCur&&(wxCur.rain>.1||(wxCur.cloud||0)>.6)){sy('Too cloudy to see the stars tonight.');return}
 const o=open('🌠 Stargazing','#050a1c','Tap the pulsing star, then the next one, to draw the constellation. Tap shooting stars to make a wish.');if(!o)return;const{cv,c,w,h}=canv(o);
 const bg=[];for(let i=0;i<150;i++)bg.push([Math.random()*w,Math.random()*h,Math.random()*1.5+.4,Math.random()*6]);
 const list=CONS.slice().sort(()=>Math.random()-.5).slice(0,3);let ci=0,si=0,done=0,wishes=0,lines=[],T=0,shoot=null,nextShoot=4,log=rj('gc_sky_',{}),sx=0,sy0=0,seen=[];
 const place=()=>{const k=list[ci],ox=R(-.06,.06),oy=R(-.04,.04);return k[2].map(p=>[(.1+.8*(p[0]+ox))*w,(.12+.65*(p[1]+oy))*h])};let pts=place();
 const upd=()=>o.stat(done+'/3 constellations · '+wishes+' wishes');upd();
 cv.onpointerdown=e=>{const[x,y]=pt(cv,e);
  if(shoot&&Math.hypot(shoot.x-x,shoot.y-y)<48){wishes++;float(o,x,y,'🙏 Wish made!','#ffe9a0');sfx('ding');shoot=null;upd();return}
  const p=pts[si];if(Math.hypot(p[0]-x,p[1]-y)<32){if(si>0)lines.push([pts[si-1],p]);si++;sfx('click');float(o,p[0],p[1],'✨');
   if(si>=pts.length){const k=list[ci];done++;log[k[0]]=(log[k[0]]||0)+1;wj('gc_sky_',log);ae('max','constellations',Object.keys(log).length);sfx('ach');float(o,w/2,h*.2,'⭐ '+k[0]+'!','#ffe9a0');o.hint(k[1]+': \u201c'+CV[k[1]]+'\u201d');
    ci++;si=0;lines=lines.slice();upd();if(ci>=list.length){finish();return}setTimeout(()=>{if(!o.closed){pts=place();lines=[]}},1800)}}
  else if(pts.some((q,i)=>i!==si&&Math.hypot(q[0]-x,q[1]-y)<32)){sfx('buzz')}};
 const finish=()=>{const e=Math.min(20,done*4+wishes*2);if(done)ae('stat','stargazes',1);en(e);sum(o,'<h3 style="margin:0 0 6px">🌠 What a night sky</h3>You drew '+done+' constellation'+(done===1?'':'s')+' and made '+wishes+' wish'+(wishes===1?'':'es')+' on shooting stars.<br><i>\u201cThe heavens declare the glory of God.\u201d Psalm 19:1</i><br>(+'+e+' energy)',()=>window.gcStars())};
 o.onclose=()=>{if(!o.over&&done){const e=Math.min(20,done*4+wishes*2);ae('stat','stargazes',1);en(e);sy('🌠 +'+e+' energy from your stargazing.')}};
 loop(o,dt=>{T+=dt;c.clearRect(0,0,w,h);for(const s of bg){c.globalAlpha=.5+.5*Math.sin(T*1.5+s[3]);c.fillStyle='#fff';c.beginPath();c.arc(s[0],s[1],s[2],0,6.3);c.fill()}c.globalAlpha=1;
  c.strokeStyle='#9fc4ff';c.lineWidth=2;for(const l of lines){c.beginPath();c.moveTo(l[0][0],l[0][1]);c.lineTo(l[1][0],l[1][1]);c.stroke()}
  pts.forEach((p,i)=>{const nxt=i===si,r=nxt?7+2.5*Math.sin(T*6):i<si?6:5;c.fillStyle=i<si?'#ffe9a0':nxt?'#fff':'#cfe0ff';c.shadowColor='#bcd4ff';c.shadowBlur=nxt?18:8;c.beginPath();c.arc(p[0],p[1],r,0,6.3);c.fill();c.shadowBlur=0});
  nextShoot-=dt;if(nextShoot<=0&&!shoot){shoot={x:R(w*.5,w*.95),y:R(0,h*.25),vx:-R(260,380),vy:R(120,200),l:1.5};nextShoot=R(6,10)}
  if(shoot){shoot.x+=shoot.vx*dt;shoot.y+=shoot.vy*dt;shoot.l-=dt;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(shoot.x,shoot.y);c.lineTo(shoot.x-shoot.vx*.18,shoot.y-shoot.vy*.18);c.stroke();if(shoot.l<=0)shoot=null}})}catch(e){}};

// ---------------- BIRD WATCHING: aim binoculars, hold a bird in the circle until the ring fills ----------------
const BIRDS=[['Robin','Sparrow','Crow','Pigeon','Blue Jay','Mourning Dove','Starling','Chickadee'],['Cardinal','Goldfinch','Red-winged Blackbird','Woodpecker','Barn Swallow','Meadowlark','Mockingbird','Wren'],['Bald Eagle','Great Horned Owl','Red-tailed Hawk','Bluebird','Scarlet Tanager','Hummingbird','Great Blue Heron','Sandhill Crane']];
const ROCKS=[['Granite','Limestone','Sandstone','Flint','Shale','Quartz'],['Basalt','Slate','Mica','Obsidian','Jasper','Agate'],['Amethyst','Geode','Fossil','Petrified Wood']];
const natLog=()=>{const d=rj('gc_nature_',{});d.b=d.b||{};d.r=d.r||{};return d};
window.gcBirds=()=>{try{if(cur)return;if(!foot())return;if(!(tod>=5.5&&tod<19)){sy('Birds are quiet now. Try between 5:30 AM and 7 PM.');return}if(typeof wxCur!=='undefined'&&wxCur&&wxCur.rain>.2){sy('Too rainy for bird watching.');return}
 const o=open('🐦 Bird watching','#355a3a','Drag to aim the binoculars. Keep a bird inside the circle until its ring fills.');if(!o)return;const{cv,c,w,h}=canv(o);
 let aim=[w/2,h/2],T=40,bs=[],nx=.5,found=[],tm=0;const trees=[.12,.3,.5,.72,.9].map(f=>({x:f*w,h:h*R(.22,.32)})),tot=BIRDS.flat().length;
 cv.onpointermove=cv.onpointerdown=e=>{aim=pt(cv,e)};
 const spawn=()=>{const t=tier(),perch=Math.random()<.4,L=BIRDS[t];if(perch){const tr=pk(trees);bs.push({m:'p',x:tr.x+R(-30,30),y:h*.68-tr.h,t,n:pk(L),f:0,life:R(5,8),vx:0,vy:0,fl:1})}else{const dir=Math.random()<.5?1:-1;bs.push({m:'f',x:dir>0?-30:w+30,y:R(h*.1,h*.42),t,n:pk(L),f:0,life:99,vx:dir*R(70,120)*(1+t*.35),vy:0,fl:dir,ph:R(0,6)})}};
 loop(o,dt=>{T-=dt;tm+=dt;nx-=dt;if(nx<=0&&bs.length<4){spawn();nx=R(1.6,3)}
  const g=c.createLinearGradient(0,0,0,h*.7);g.addColorStop(0,'#7cc0ff');g.addColorStop(1,'#d8f0ff');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#4d8f4a';c.beginPath();c.ellipse(w*.3,h*.8,w*.55,h*.2,0,0,6.3);c.fill();c.beginPath();c.ellipse(w*.8,h*.82,w*.5,h*.18,0,0,6.3);c.fill();c.fillStyle='#3c7a3a';c.fillRect(0,h*.68,w,h*.32);
  for(const tr of trees){c.fillStyle='#5a3b22';c.fillRect(tr.x-6,h*.68-tr.h,12,tr.h);c.fillStyle='#2f6b2f';c.beginPath();c.arc(tr.x,h*.68-tr.h,tr.h*.4,0,6.3);c.fill()}
  c.font='30px serif';c.textAlign='center';
  for(let i=bs.length-1;i>=0;i--){const b=bs[i];if(b.m==='f'){b.x+=b.vx*dt;b.y+=Math.sin(tm*3+b.ph)*18*dt}else{b.life-=dt;b.x+=Math.sin(tm*5+b.t)*8*dt}
   if(b.x<-60||b.x>w+60||b.life<=0){bs.splice(i,1);continue}
   const d=Math.hypot(b.x-aim[0],b.y-aim[1]);if(d<56)b.f+=dt/((b.t===0?.9:b.t===1?1.3:1.7)*(b.m==='p'?.7:1));else b.f=Math.max(0,b.f-dt*.8);
   c.save();c.translate(b.x,b.y);c.scale(-b.fl,1);c.fillText('🐦',0,0);c.restore();
   if(b.f>0){c.strokeStyle=b.t===2?'#ffd34d':'#fff';c.lineWidth=4;c.beginPath();c.arc(b.x,b.y-10,26,-1.57,-1.57+6.283*Math.min(1,b.f));c.stroke()}
   if(b.f>=1){const d2=natLog(),fresh=!d2.b[b.n];d2.b[b.n]=(d2.b[b.n]||0)+1;wj('gc_nature_',d2);ae('stat','bird_looks',1);ae('max','birds_types',Object.keys(d2.b).length);sfx('bird');
    found.push(b.n);float(o,b.x,b.y,b.n+(b.t===2?' ⭐':'')+(fresh?' (new!)':''),b.t===2?'#ffd34d':'#fff');bs.splice(i,1)}}
  c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.rect(0,0,w,h);c.arc(aim[0],aim[1],56,0,6.283,true);c.fill('evenodd');c.strokeStyle='#111';c.lineWidth=3;c.beginPath();c.arc(aim[0],aim[1],56,0,6.3);c.stroke();
  o.stat('⏱ '+Math.max(0,Math.ceil(T))+'s · spotted '+found.length);
  if(T<=0||found.length>=6){const e=Math.min(25,found.length*5);en(e);const d3=natLog();sum(o,'<h3 style="margin:0 0 6px">🐦 Good watching</h3>'+(found.length?'You spotted: '+found.join(', ')+'.<br>Nature log: '+Object.keys(d3.b).length+' of '+tot+' birds.'+(found.some(n=>BIRDS[2].includes(n))?'<br><i>\u201cBehold the fowls of the air.\u201d Matthew 6:26</i>':''):'The birds stayed hidden this time.')+'<br>(+'+e+' energy)',()=>window.gcBirds())}})}catch(e){}};

// ---------------- ROCK HUNT: brush gently or swing the pick; the pick is fast but can crack a stone ----------------
window.gcRocks=()=>{try{if(cur)return;if(!foot())return;const o=open('🪨 Rock hunt','#3a2f26','Pick a tool, then tap the ground. 🖌️ is safe and slow, ⛏️ is fast but can crumble a stone. Tap uncovered stones to collect them.');if(!o)return;const{cv,c,w,h}=canv(o);
 const COLS=6,ROWS=4,bh=64,tw=w/COLS,th=(h-bh)/ROWS,tiles=[];for(let i=0;i<COLS*ROWS;i++)tiles.push({d:3,r:null,fl:0});
 const idx=tiles.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,5);idx.forEach(i=>{const t=tier();tiles[i].r={t,n:pk(ROCKS[t]),st:0}});
 let tool='brush',acts=28,found=[],crumbled=0;
 const bar=document.createElement('div');bar.style.cssText='position:absolute;left:0;right:0;bottom:0;height:'+bh+'px;display:flex;gap:10px;justify-content:center;align-items:center;background:rgba(0,0,0,.4);z-index:3';
 bar.innerHTML='<button data-t="brush" style="padding:10px 16px;font-weight:800">🖌️ Brush</button><button data-t="pick" style="padding:10px 16px;font-weight:800">⛏️ Pick</button>';o.body.appendChild(bar);
 const sel=()=>bar.querySelectorAll('button').forEach(b=>{b.style.background=b.dataset.t===tool?'#2a8a4a':'';b.style.color=b.dataset.t===tool?'#fff':''});sel();bar.onclick=e=>{const b=e.target.closest('button');if(b){tool=b.dataset.t;sel()}};
 const status=()=>o.stat('Taps left '+acts+' · stones '+found.length+'/5');status();
 const check=()=>{const open_=tiles.some(t=>t.r&&!t.r.st&&t.d<=0);const left=tiles.some(t=>t.r&&!t.r.st);if(!left||(acts<=0&&!open_))end()};
 function end(){const e=Math.min(25,found.length*5);en(e);const d=natLog();sum(o,'<h3 style="margin:0 0 6px">🪨 Rock hunt done</h3>'+(found.length?'You collected: '+found.join(', ')+'.':'No stones this time.')+(crumbled?'<br>'+crumbled+' crumbled under the pick.':'')+'<br>Nature log: '+Object.keys(d.r).length+' of '+ROCKS.flat().length+' stones.<br>(+'+e+' energy)',()=>window.gcRocks())}
 cv.onpointerdown=e=>{if(o.over)return;const[x,y]=pt(cv,e);if(y>=h-bh)return;const i=Math.floor(x/tw)+Math.floor(y/th)*COLS,t=tiles[i];if(!t)return;
  if(t.d>0){if(acts<=0)return;acts--;const was=t.d;t.d=Math.max(0,t.d-(tool==='pick'?2:1));sfx(tool==='pick'?'crash':'step');
   if(t.d<=0&&t.r){if(tool==='pick'&&Math.random()<.3){t.r.st=2;crumbled++;float(o,x,y,'💥 Crumbled!','#ffb0a0');sfx('buzz')}else{float(o,x,y,'Something shiny!','#ffe9a0');sfx('ding')}}
   status();check()}
  else if(t.r&&!t.r.st){t.r.st=1;const d=natLog(),fresh=!d.r[t.r.n];d.r[t.r.n]=(d.r[t.r.n]||0)+1;wj('gc_nature_',d);ae('stat','rock_looks',1);ae('max','rocks_types',Object.keys(d.r).length);found.push(t.r.n);float(o,x,y,t.r.n+(t.r.t===2?' ⭐':'')+(fresh?' (new!)':''),t.r.t===2?'#ffd34d':'#fff');sfx('ding');status();check()}};
 loop(o,dt=>{c.fillStyle='#241a12';c.fillRect(0,0,w,h);const shade=['#2a1f14','#6b4a2b','#86603a','#a1774a'];
  tiles.forEach((t,i)=>{const x=(i%COLS)*tw,y=Math.floor(i/COLS)*th;c.fillStyle=shade[t.d];c.fillRect(x+2,y+2,tw-4,th-4);
   if(t.d>0){c.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<4;k++)c.fillRect(x+6+((i*37+k*23)%Math.max(8,tw-18)),y+6+((i*53+k*31)%Math.max(8,th-18)),5,4)}
   if(t.r&&t.r.st===0){if(t.d<=1&&t.d>0){c.fillStyle='rgba(255,255,255,'+(.4+.4*Math.sin(performance.now()/250+i))+')';c.beginPath();c.arc(x+tw*.7,y+th*.3,3,0,6.3);c.fill()}
    if(t.d<=0){c.font=Math.min(tw,th)*.6+'px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t.r.t===2?'💎':'🪨',x+tw/2,y+th/2)}}
   if(t.r&&t.r.st===2){c.font=Math.min(tw,th)*.4+'px serif';c.textAlign='center';c.textBaseline='middle';c.fillText('💨',x+tw/2,y+th/2)}})})}catch(e){}};

// ---------------- QUIET TIME: rebuild the verse word by word, then pray for three things ----------------
const VERSES=[['Psalm 23:1','The LORD is my shepherd; I shall not want.'],['Psalm 46:1','God is our refuge and strength, a very present help in trouble.'],['Psalm 119:105','Thy word is a lamp unto my feet, and a light unto my path.'],['Philippians 4:13','I can do all things through Christ which strengtheneth me.'],['1 Peter 5:7','Casting all your care upon him; for he careth for you.'],['Psalm 118:24','This is the day which the LORD hath made; we will rejoice and be glad in it.'],['Psalm 121:1','I will lift up mine eyes unto the hills, from whence cometh my help.'],['Psalm 100:1','Make a joyful noise unto the LORD, all ye lands.'],['Romans 12:12','Rejoicing in hope; patient in tribulation; continuing instant in prayer.'],['Proverbs 3:5','Trust in the LORD with all thine heart; and lean not unto thine own understanding.']];
const PRAY=['🙏 Thanks','👨‍👩‍👧 Family','🏘️ Neighbors','✝️ Missionaries','💪 Strength','🕊️ Peace'];
window.gcQuiet=()=>{try{if(cur)return;if(!foot())return;const o=open('📖 Quiet time','#2a2418','Tap the words in the right order to rebuild the verse.');if(!o)return;const v=pk(VERSES),words=v[1].split(' ');let nxt=0,prayed=[];
 const wrap=document.createElement('div');wrap.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;text-align:center;overflow:auto';o.body.appendChild(wrap);
 const BS='margin:4px;padding:10px 14px;font:800 16px sans-serif;border-radius:8px;border:2px solid #fff;background:#3a3222;color:#fff';
 wrap.innerHTML='<div style="font-size:18px;color:#ffe9a0">'+v[0]+'</div><div class="ln" style="min-height:70px;max-width:520px;font:600 20px Georgia,serif;line-height:1.5"></div><div class="ch" style="max-width:520px"></div>';
 const ln=wrap.querySelector('.ln'),ch=wrap.querySelector('.ch');
 words.map((t,i)=>({t,i})).sort(()=>Math.random()-.5).forEach(w=>{const b=document.createElement('button');b.textContent=w.t;b.style.cssText=BS;b.onclick=()=>{if(b.disabled)return;if(w.t===words[nxt]){b.disabled=true;b.style.opacity='.25';nxt++;ln.textContent=words.slice(0,nxt).join(' ');sfx('click');if(nxt>=words.length)prayStep()}else{sfx('buzz');b.style.background='#7a2a2a';setTimeout(()=>{b.style.background='#3a3222'},350)}};ch.appendChild(b)});
 function prayStep(){o.hint('Pray for up to three things. Tap each one, then say Amen.');ch.innerHTML='';ln.style.color='#ffe9a0';sfx('ach');
  PRAY.forEach(t=>{const b=document.createElement('button');b.textContent=t;b.style.cssText=BS;b.onclick=()=>{if(b.disabled||prayed.length>=3)return;b.disabled=true;b.style.background='#2a6a3a';prayed.push(t);sfx('ding');const r=b.getBoundingClientRect();float(o,r.left+r.width/2,r.top-20,'🙏');am.style.display='inline-block';if(prayed.length>=3)am.textContent='Amen 🙏 (done)'};ch.appendChild(b)});
  const am=document.createElement('button');am.textContent='Amen 🙏';am.style.cssText=BS+';display:none;background:#2a8a4a';am.onclick=finish;wrap.appendChild(am)}
 function finish(){const m=rj('gc_quiet_',{});m[v[0]]=(m[v[0]]||0)+1;wj('gc_quiet_',m);ae('stat','quiet_times',1);ae('max','verse_types',Object.keys(m).length);en(12);sfx('bell');jr('Quiet time with '+v[0]+', praying for '+prayed.map(p=>p.replace(/^\S+\s/,'').toLowerCase()).join(', ')+'.');
  sum(o,'<h3 style="margin:0 0 6px">📖 '+v[0]+'</h3><i>\u201c'+v[1]+'\u201d</i><br>You prayed for: '+prayed.join(', ')+'.<br>You feel rested. (+12 energy)',()=>window.gcQuiet())}
}catch(e){}};

// ---------------- FIREWORKS: you launch the shells; hit 12 for a grand finale ----------------
const HOL=/New Year|Independence Day|Canada Day|Bastille|Australia Day|National Day|Diwali|Chinese New Year|Fourth of July|Victoria Day/i;
window.gcFireworks=()=>{try{if(cur)return;if(!foot())return;let ok=false;try{const I=gcDateInfo();ok=(I.hols||[]).some(h=>HOL.test(h.n))}catch(e){}
 if(!ok){sy('Fireworks light up on holidays like New Year\u2019s Day or Independence Day.');return}if(!(tod>=20||tod<1)){sy('Wait until after 8 PM for the fireworks.');return}
 const o=open('🎆 Fireworks','#02040f','Pick a shell, then tap the sky to launch it. Launch 12 for a grand finale.');if(!o)return;const{cv,c,w,h}=canv(o);let kind='peony',rk=[],ps=[],T=50,n=0,cd=0,fin=0;
 const bar=document.createElement('div');bar.style.cssText='position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;padding:8px;background:rgba(0,0,0,.4);z-index:3';
 bar.innerHTML=[['peony','✨ Peony'],['heart','❤️ Heart'],['ring','⭕ Ring'],['willow','🌧️ Willow']].map(k=>'<button data-k="'+k[0]+'" style="padding:9px 12px;font-weight:800">'+k[1]+'</button>').join('');o.body.appendChild(bar);
 const sel=()=>bar.querySelectorAll('button').forEach(b=>{b.style.background=b.dataset.k===kind?'#2a8a4a':'';b.style.color=b.dataset.k===kind?'#fff':''});sel();bar.onclick=e=>{const b=e.target.closest('button');if(b){kind=b.dataset.k;sel()}};
 const launch=(x,y,k)=>{rk.push({x:x+R(-25,25),y:h,tx:x,ty:y,t:0,k,hue:Math.floor(R(0,360))});sfx('click')};
 cv.onpointerdown=e=>{if(o.over||fin||cd>0)return;const[x,y]=pt(cv,e);if(y>h-60)return;cd=.35;launch(x,Math.min(y,h*.65),kind);n++};
 const burst=r=>{const hue=r.hue;if(r.k==='heart'){for(let i=0;i<60;i++){const t=i/60*6.283,vx=16*Math.pow(Math.sin(t),3)*7,vy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*7;ps.push({x:r.tx,y:r.ty,vx,vy,l:1.8,h:350})}}
  else if(r.k==='ring'){for(let i=0;i<50;i++){const a=i/50*6.283;ps.push({x:r.tx,y:r.ty,vx:Math.cos(a)*120,vy:Math.sin(a)*120,l:1.7,h:hue})}}
  else if(r.k==='willow'){for(let i=0;i<55;i++){const a=R(0,6.283),v=R(30,110);ps.push({x:r.tx,y:r.ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(2.4,3.2),h:45,g:1})}}
  else{for(let i=0;i<55;i++){const a=R(0,6.283),v=R(40,150);ps.push({x:r.tx,y:r.ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(1.4,2),h:hue})}}sfx('bell')};
 loop(o,dt=>{T-=dt;cd=Math.max(0,cd-dt);c.fillStyle='rgba(2,4,15,.25)';c.fillRect(0,0,w,h);
  for(let i=rk.length-1;i>=0;i--){const r=rk[i];r.t+=dt/.7;const k=Math.min(1,r.t),e=1-(1-k)*(1-k);const x=r.x+(r.tx-r.x)*e,y=r.y+(r.ty-r.y)*e;c.fillStyle='#ffd9a0';c.fillRect(x-1.5,y-1.5,3,3);if(r.t>=1){burst(r);rk.splice(i,1)}}
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.l-=dt;if(p.l<=0){ps.splice(i,1);continue}p.vy+=(p.g?55:35)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy*=.985;c.fillStyle='hsla('+p.h+',100%,'+(p.g?70:65)+'%,'+Math.min(1,p.l)+')';c.fillRect(p.x,p.y,2.6,2.6)}
  o.stat('⏱ '+Math.max(0,Math.ceil(T))+'s · launched '+n+'/12');
  if(!fin&&(n>=12||T<=0)){if(n>=12){fin=3;o.hint('🎆 GRAND FINALE!')}else{finish()}}
  if(fin>0){fin-=dt;if(Math.random()<.35)launch(R(w*.1,w*.9),R(h*.12,h*.55),pk(['peony','heart','ring','willow']));if(fin<=0){fin=-1;o.after(finish,2200)}}});
 function finish(){if(o.over)return;const e=n>=12?15:n>=5?7:2;ae('stat','fireworks',1);en(e);sum(o,'<h3 style="margin:0 0 6px">🎆 What a show!</h3>You launched '+n+' shell'+(n===1?'':'s')+(n>=12?' and lit the grand finale.':'. Launch 12 next time for the finale.')+'<br>(+'+e+' energy)',()=>window.gcFireworks())}
}catch(e){}};

// ---------------- COIN HUNT: sweep a metal detector, listen for the beeps, dig where the signal is strongest ----------------
const flag=cc=>{try{return String.fromCodePoint(...[...cc.toUpperCase()].map(c=>127397+c.charCodeAt(0)))}catch(e){return''}};
const cname=cc=>{try{return new Intl.DisplayNames(['en'],{type:'region'}).of(cc.toUpperCase())||cc.toUpperCase()}catch(e){return cc.toUpperCase()}};
window.gcCoins=()=>{try{if(cur)return;if(!foot())return;const cc=(typeof placeCC!=='undefined'&&placeCC)||'';if(!cc){sy('Wait for the place name to load at the top of the screen, then search for coins.');return}
 const o=open('🪙 Coin hunt','#4a3a28','Sweep the detector. Faster beeps and a fuller bar mean you are close. Tap to dig. 6 digs.');if(!o)return;const{cv,c,w,h}=canv(o);
 const coin=[R(w*.12,w*.88),R(h*.18,h*.85)],junk=[],holes=[];for(let i=0;i<3;i++)junk.push([R(w*.1,w*.9),R(h*.15,h*.9),pk(['🔩 a rusty nail','🥫 a bottle cap','🔑 a bent key','🧷 a pull tab','🪛 a bolt'])]);
 let aim=[w/2,h/2],digs=6,beep=0,got=0,dots=[];for(let i=0;i<160;i++)dots.push([Math.random()*w,Math.random()*h,Math.random()*3+1,Math.random()]);
 const MAXD=Math.min(w,h)*.55;let sig=0;
 cv.onpointermove=e=>{aim=pt(cv,e)};
 cv.onpointerdown=e=>{if(o.over)return;aim=pt(cv,e);digs--;const[x,y]=aim;holes.push([x,y]);
  if(Math.hypot(coin[0]-x,coin[1]-y)<38){const t=tier(),what=['a worn coin','an old coin','a rare silver coin'][t],d=rj('gc_coins_',{}),fresh=!d[cc];d[cc]=(d[cc]||0)+1;wj('gc_coins_',d);
   ae('stat','coin_looks',1);if(t===2)ae('stat','coin_rare',1);ae('max','coin_types',Object.keys(d).length);if(fresh)jr('Found my first coin from '+cname(cc)+'.');sfx('ach');got=1;const e2=t===2?12:t===1?8:6;en(e2);
   sum(o,'<h3 style="margin:0 0 6px">🪙 Found it!</h3>You dug up '+what+' from '+flag(cc)+' '+cname(cc)+'.<br>'+(fresh?'New country! ':'')+Object.keys(d).length+' countr'+(Object.keys(d).length===1?'y':'ies')+' in your collection.<br>(+'+e2+' energy)',()=>window.gcCoins());return}
  const j=junk.findIndex(q=>Math.hypot(q[0]-x,q[1]-y)<38);if(j>=0){float(o,x,y,'You dug up '+junk[j][2].slice(3),'#ffd0a0');junk.splice(j,1);sfx('buzz')}else{float(o,x,y,'Just dirt','#ddd');sfx('step')}
  if(digs<=0){en(2);sum(o,'<h3 style="margin:0 0 6px">🪙 Out of digs</h3>The coin is still down there somewhere. Listen closely for the strongest beep.<br>(+2 energy for the walk)',()=>window.gcCoins())}};
 loop(o,dt=>{c.fillStyle='#5a4630';c.fillRect(0,0,w,h);for(const d of dots){c.fillStyle='rgba(0,0,0,'+(.12+d[3]*.15)+')';c.fillRect(d[0],d[1],d[2],d[2])}
  for(const hl of holes){c.fillStyle='#2a1f14';c.beginPath();c.ellipse(hl[0],hl[1],18,11,0,0,6.3);c.fill()}
  sig=cl(1-Math.hypot(coin[0]-aim[0],coin[1]-aim[1])/MAXD,0,1);beep-=dt;if(sig>.12&&beep<=0){sfx(sig>.85?'ding':'click');beep=.75-.65*sig}
  c.strokeStyle='#999';c.lineWidth=5;c.beginPath();c.moveTo(aim[0],aim[1]);c.lineTo(aim[0]+60,h);c.stroke();const col='hsl('+Math.round(120-120*sig)+',80%,'+(40+sig*20)+'%)';c.fillStyle=col;c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.arc(aim[0],aim[1],30,0,6.3);c.fill();c.stroke();
  c.fillStyle='rgba(0,0,0,.5)';c.fillRect(w/2-110,10,220,16);c.fillStyle=col;c.fillRect(w/2-108,12,216*sig,12);
  o.stat('Digs left '+digs)})}catch(e){}};

// ---------------- PICNIC: choose a basket, spread it out, say grace, shoo the ants, eat, share ----------------
const FOODS=[['🥪','Sandwich',2,20,0],['🍎','Fruit',1,10,6],['🥤','Lemonade',1,0,25],['🍪','Cookies',1,8,0]];
window.gcPicnic=()=>{try{if(cur)return;if(!foot())return;if(!(tod>=9&&tod<19)){sy('Picnics are best in the daytime, between 9 AM and 7 PM.');return}if(typeof wxCur!=='undefined'&&wxCur&&wxCur.rain>.2){sy('Too rainy for a picnic.');return}
 if(missionReward<1){sy('A basket costs at least $1, and your wallet is empty.');return}
 const o=open('🧺 Picnic','#3f7a3a','Pick up to four foods for your basket.');if(!o)return;const wrap=document.createElement('div');wrap.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;overflow:auto';o.body.appendChild(wrap);
 const sel=new Set();const BS='margin:4px;padding:12px 14px;font:800 15px sans-serif;border-radius:8px;border:2px solid #fff;background:#2e5a2a;color:#fff';
 const menu=()=>{const cost=[...sel].reduce((a,i)=>a+FOODS[i][2],0);wrap.innerHTML='<div style="font-size:18px">Your basket</div>'+FOODS.map((f,i)=>'<button data-i="'+i+'" style="'+BS+';'+(sel.has(i)?'background:#2a8a4a':'')+'">'+f[0]+' '+f[1]+' $'+f[2]+'</button>').join('')+'<div>Total $'+cost+' · wallet $'+Math.floor(missionReward)+'</div><button class="go" style="'+BS+';background:#c47a1a">🧺 Spread the blanket</button>';
  wrap.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(sel.has(i))sel.delete(i);else if(sel.size<4)sel.add(i);menu()});
  wrap.querySelector('.go').onclick=()=>{if(!sel.size){sy('Choose at least one food.');return}if(!pay(cost))return;start([...sel].map(i=>FOODS[i]))}};menu();
 function start(foods){wrap.remove();o.hint('Tap the ants to shoo them. Tap food to take a bite (3 bites each). 🙏 Say grace first for a blessing.');const W=o.body.clientWidth,H=o.body.clientHeight,bx=W/2,by=H/2-10;
  const blk=document.createElement('div');blk.style.cssText='position:absolute;left:'+(bx-150)+'px;top:'+(by-95)+'px;width:300px;height:190px;border-radius:8px;background:repeating-linear-gradient(45deg,#d33 0 18px,#fff 18px 36px);box-shadow:0 4px 14px rgba(0,0,0,.5)';o.body.appendChild(blk);
  const items=foods.map((f,i)=>{const n=foods.length,x=bx+(n===1?0:-100+200*i/(n-1)),y=by+(i%2?28:-28),el=document.createElement('div');el.textContent=f[0];el.style.cssText='position:absolute;left:'+(x-24)+'px;top:'+(y-24)+'px;font-size:44px;cursor:pointer;z-index:2;width:48px;text-align:center';o.body.appendChild(el);const it={f,x,y,el,bites:0,gone:0,sh:0};el.onpointerdown=()=>bite(it);return it});
  let grace=0,sq=0,eaten=0,wasted=0,ants=[],nx=2,nb=null,shared=0,T=60;
  const nbr=pedNear(25),bar=document.createElement('div');bar.style.cssText='position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;padding:8px;background:rgba(0,0,0,.4);z-index:4';
  bar.innerHTML='<button class="g" style="padding:9px 12px;font-weight:800">🙏 Say grace</button>'+(nbr?'<button class="s" style="padding:9px 12px;font-weight:800">🧑 Share with a neighbor</button>':'')+'<button class="p" style="padding:9px 12px;font-weight:800">🧺 Pack up</button>';o.body.appendChild(bar);
  bar.querySelector('.g').onclick=e=>{if(grace)return;grace=1;e.target.disabled=true;en(5);sfx('bell');float(o,bx,by-110,'🙏 Thank you, Lord','#ffe9a0')};
  const sb=bar.querySelector('.s');if(sb)sb.onclick=()=>{const it=items.find(q=>!q.gone&&q.bites===0);if(!it){sy('Keep one untouched item to share.');return}it.gone=1;it.el.remove();shared++;ae('stat','picnic_shared',1);en(6);sfx('ding');const L=['\u201cThank you, I was hungry.\u201d','\u201cThis is so kind of you.\u201d','\u201cCome and dine.\u201d John 21:12'];float(o,it.x,it.y-30,pk(L),'#ffe9a0');jr('Shared my picnic with a neighbor.');check()};
  bar.querySelector('.p').onclick=finish;
  function bite(it){if(it.gone||o.over)return;it.bites++;sfx('click');try{gcFeedAll(it.f[3]/3,it.f[4]/3)}catch(e){}eaten++;it.el.style.opacity=String(1-it.bites*.3);it.el.style.transform='scale('+(1-it.bites*.18)+')';if(it.bites>=3){it.gone=1;it.el.remove()}check()}
  function check(){if(items.every(q=>q.gone))finish()}
  const tick=o.every(()=>{if(o.over)return;T-=.05;nx-=.05;o.stat('⏱ '+Math.max(0,Math.ceil(T))+'s · ants shooed '+sq);
   if(nx<=0&&ants.length<5){const tg=items.filter(q=>!q.gone);if(tg.length){const s=Math.floor(R(0,4)),x=s===0?-10:s===1?W+10:R(0,W),y=s===2?-10:s===3?H+10:R(0,H),t=pk(tg),el=document.createElement('div');el.textContent='🐜';el.style.cssText='position:absolute;font-size:26px;z-index:3;cursor:pointer;padding:8px';o.body.appendChild(el);const a={x,y,t,el};el.onpointerdown=ev=>{ev.stopPropagation();a.dead=1;sq++;ae('stat','ants_shooed',1);sfx('click');float(o,a.x,a.y,'Shoo!','#fff');el.remove()};ants.push(a)}nx=R(1.3,2.6)}
   for(let i=ants.length-1;i>=0;i--){const a=ants[i];if(a.dead){ants.splice(i,1);continue}if(a.t.gone){a.el.remove();ants.splice(i,1);continue}const dx=a.t.x-a.x,dy=a.t.y-a.y,d=Math.hypot(dx,dy);
    if(d<18){a.t.bites=Math.min(3,a.t.bites+1);wasted++;sfx('buzz');float(o,a.t.x,a.t.y-20,'An ant took a bite!','#ffb0a0');a.t.el.style.opacity=String(1-a.t.bites*.3);if(a.t.bites>=3){a.t.gone=1;a.t.el.remove()}a.el.remove();ants.splice(i,1);check()}
    else{a.x+=dx/d*3.2;a.y+=dy/d*3.2;a.el.style.left=(a.x-13)+'px';a.el.style.top=(a.y-13)+'px'}}
   if(T<=0)finish()},50);
  function finish(){if(o.over)return;ants.forEach(a=>a.el.remove());ants=[];const e=10+(grace?0:0);en(e);const n=(rj('gc_picnic_',{}).n||0)+1;wj('gc_picnic_',{n});ae('stat','picnics',1);if(n===1)jr('Had my first picnic and thanked God for the day.');
   sum(o,'<h3 style="margin:0 0 6px">🧺 What a picnic</h3>'+eaten+' bite'+(eaten===1?'':'s')+' eaten, '+sq+' ant'+(sq===1?'':'s')+' shooed'+(wasted?', '+wasted+' bite'+(wasted===1?'':'s')+' lost to ants':'')+(shared?', '+shared+' item'+(shared===1?'':'s')+' shared':'')+'.<br>(+10 energy'+(grace?', +5 for grace':'')+(shared?', +'+shared*6+' for sharing':'')+')',()=>window.gcPicnic())}}
}catch(e){}};

// ---------------- UNO: a real game against a neighbor (match color or number, skip, reverse, +2, wild, +4; press UNO! on your second-to-last card) ----------------
const UC={r:'#d33',y:'#d9a800',g:'#2a9a3a',b:'#2a62d4',w:'#222'},UL={S:'⊘',R:'⇄',D:'+2',W:'★',F:'+4'},NAMES=['Sam','Maria','Joe','Grace','Luke','Ruth','Ben','Anna'];
const TALK=['\u201cI have been praying about a few things lately.\u201d','\u201cDo you go to church around here?\u201d','\u201cIt is nice to just sit and talk for a while.\u201d','\u201cMy family could use some good news.\u201d','\u201cThank you for taking the time.\u201d'];
window.gcCards=(opt)=>{try{opt=(opt&&opt.jail)?opt:null;if(cur)return;if(!opt){if(!foot())return;if(!pedNear(16)){sy('Find a neighbor first: stand within about 16 m of a person.');return}}
 const name=opt?opt.name:pk(NAMES),o=open('🃏 Uno with '+name,'#1f3a2a','Match the top card by color or number. Draw if you cannot. Press UNO! when you are down to one card.');if(!o)return;
 let deck=[];for(const c of 'rygb'){deck.push({c,v:'0'});for(let n=1;n<=9;n++)deck.push({c,v:''+n},{c,v:''+n});for(const v of 'SRD')deck.push({c,v},{c,v})}for(let i=0;i<4;i++)deck.push({c:'w',v:'W'},{c:'w',v:'F'});deck.sort(()=>Math.random()-.5);
 let hp=[],ha=[],disc=[],col='r',turn='p',drew=0,uno=0,called=0,msg='Your turn.',pick=null;
 const draw=()=>{if(!deck.length){const t=disc.pop();deck=disc.sort(()=>Math.random()-.5);disc=[t]}return deck.pop()||null},top=()=>disc[disc.length-1],ok=c=>c.c==='w'||c.c===col||c.v===top().v;
 for(let i=0;i<7;i++){hp.push(draw());ha.push(draw())}let f=draw();while(f.c==='w'||!/\d/.test(f.v)){deck.unshift(f);f=draw()}disc.push(f);col=f.c;
 const give=(h,n)=>{for(let i=0;i<n;i++){const c=draw();if(c)h.push(c)}};
 const wrap=document.createElement('div');wrap.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:12px;text-align:center';o.body.appendChild(wrap);
 const card=(c,i,play)=>'<div '+(i>=0?'data-k="'+i+'"':'')+' style="display:inline-flex;align-items:center;justify-content:center;width:50px;height:76px;margin:3px;border-radius:8px;border:3px solid #fff;background:'+UC[c.c]+';font:900 22px sans-serif;color:#fff;'+(play?'transform:translateY(-8px);box-shadow:0 0 10px #fff;cursor:pointer':i>=0?'opacity:.55':'')+'">'+(UL[c.v]||c.v)+'</div>';
 const render=()=>{if(o.closed)return;const t=top(),mine=turn==='p';
  wrap.innerHTML='<div><div style="font-size:16px">🧑 '+name+': '+ha.length+' card'+(ha.length===1?'':'s')+'</div><div style="min-height:22px;color:#ffe9a0;margin-top:4px">'+msg+'</div></div>'
  +'<div style="display:flex;align-items:center;gap:18px"><div data-d="1" style="width:56px;height:84px;border-radius:8px;border:3px solid #fff;background:#333;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:12px">DRAW</div>'+card(t,-1)+'<div style="width:26px;height:26px;border-radius:50%;background:'+UC[col]+';border:3px solid #fff"></div></div>'
  +(pick!==null?'<div>Pick a color: '+'rygb'.split('').map(c=>'<button data-c="'+c+'" style="width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:'+UC[c]+';margin:4px"></button>').join('')+'</div>':'<div>'+(uno&&!called?'<button data-u="1" style="padding:12px 20px;font:900 20px sans-serif;background:#d33;color:#fff;border:3px solid #fff;border-radius:10px">UNO!</button> ':'')+(drew&&mine?'<button data-p="1" style="padding:10px 16px;font-weight:800">Pass</button>':'')+'</div>')
  +'<div style="max-width:560px;max-height:40vh;overflow:auto">'+hp.map((c,i)=>card(c,i,mine&&pick===null&&ok(c))).join('')+'</div>'};
 const win=who=>{o.over=1;const w=who==='p';ae('stat','card_games',1);if(w)ae('stat','card_wins',1);const e=w?15:8;en(e);sfx(w?'fanfare':'ding');jr((w?'Won':'Lost')+' a game of Uno with '+name+' and had a good talk.');if(opt&&opt.done)try{opt.done(w)}catch(e){}
  sum(o,'<h3 style="margin:0 0 6px">🃏 '+(w?'You win!':name+' wins')+'</h3>'+(w?'You played your last card first.':name+' played the last card.')+'<br>'+name+' says: '+pk(TALK)+'<br>(+'+e+' energy)',()=>window.gcCards(opt))};
 const play=(who,i,ch)=>{const h=who==='p'?hp:ha,opp=who==='p'?'a':'p',oh=who==='p'?ha:hp,c=h.splice(i,1)[0];disc.push(c);col=c.c==='w'?ch:c.c;sfx('click');let again=0;
  if(c.v==='D'){give(oh,2);again=1;msg=(who==='p'?name:'You')+' draw 2.'}else if(c.v==='F'){give(oh,4);again=1;msg=(who==='p'?name:'You')+' draw 4.'}else if(c.v==='S'||c.v==='R'){again=1;msg=(who==='p'?name:'You')+' skip a turn.'}else msg=who==='p'?'You played.':name+' played.';
  if(c.c==='w')msg+=' Color is '+({r:'red',y:'yellow',g:'green',b:'blue'}[col])+'.';
  if(!h.length){render();win(who);return}
  if(who==='p'&&h.length===1){uno=1;called=0}if(who==='a'&&h.length===1)msg=name+': \u201cUNO!\u201d';
  turn=again?who:opp;drew=0;render();next()};
 const next=()=>{if(turn==='a')o.after(ai,(uno&&!called)?2700:1300)};
 const ai=()=>{if(o.closed||o.over)return;if(uno&&!called){give(hp,2);msg='You forgot to say UNO! Draw 2.';sfx('buzz')}uno=0;
  const pl=ha.map((c,i)=>({c,i})).filter(x=>ok(x.c));
  const go=x=>{let ch=col;if(x.c.c==='w'){const n={r:0,y:0,g:0,b:0};ha.forEach(q=>{if(q.c!=='w')n[q.c]++});ch=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]}play('a',x.i,ch)};
  if(pl.length){pl.sort((a,b)=>{const s=x=>(hp.length<=2&&/[SRDF]/.test(x.c.v)?3:0)+(x.c.c===col?1:0)+(x.c.c==='w'?-2:0)+(/\d/.test(x.c.v)?0:1);return s(b)-s(a)});go(pl[0]);return}
  const c=draw();if(c){ha.push(c);if(ok(c)){go({c,i:ha.length-1});return}}msg=name+' draws a card and passes.';turn='p';render()};
 wrap.onclick=e=>{if(o.over)return;const g=s=>e.target.closest(s);
  if(g('[data-u]')){called=1;uno=0;msg='You called UNO!';sfx('bell');render();return}
  if(g('[data-c]')){const ch=g('[data-c]').dataset.c,i=pick;pick=null;play('p',i,ch);return}
  if(turn!=='p')return;
  if(g('[data-p]')){turn='a';drew=0;msg='You pass.';render();next();return}
  if(g('[data-d]')){if(drew){sfx('buzz');return}const c=draw();if(!c)return;hp.push(c);sfx('click');if(ok(c)){drew=1;msg='You drew a playable card. Play it or pass.'}else{msg='No match. Turn passes.';turn='a';drew=0;next()}render();return}
  const k=g('[data-k]');if(k){const i=+k.dataset.k,c=hp[i];if(!c||pick!==null)return;if(!ok(c)){sfx('buzz');return}if(c.c==='w'){pick=i;render();return}play('p',i,col)}};
 render()}catch(e){}};

// ---------------- FISHING: wait for a bite, hook it in time, then fight it. Hold REEL to pull, let go when it surges, keep the line tension in the green ----------------
const FISH=[[['Bluegill',.3,1],['Perch',.4,1.5],['Sunfish',.3,.9],['Carp',3,12]],[['Largemouth Bass',2,8],['Channel Catfish',3,15],['Crappie',.8,2.5],['Rainbow Trout',1,6]],[['Walleye',2,9],['Northern Pike',4,20],['Salmon',6,25],['Muskie',8,30]]],MINLB=.5,DAY=864e5;
const od=()=>{const d=rj('gc_outdoor_',{});d.fish=d.fish||{};d.safari=d.safari||{};d.bait=d.bait|0;return d},sd=d=>wj('gc_outdoor_',d);
const have=id=>window.gcPackGet?gcPackGet(id):0,left=t=>{const d=Math.ceil((t-Date.now())/DAY);return d>0?d+' day'+(d>1?'s':'')+' left':'expired'};
const nearWater=()=>{const p=P.position;if(inWater(p.x,p.z))return 0;for(const r of[3,6,9])for(let a=0;a<8;a++)if(inWater(p.x+Math.cos(a*.785)*r,p.z+Math.sin(a*.785)*r))return 1;return 0};
window.gcFishing=()=>{try{if(cur)return;if(!foot())return;const o=open('🎣 Fishing','#12303a','Stand on a shore, dock or bank near water. Dawn and dusk bite best.');if(!o)return;
 const F={st:'idle',fish:null,ill:false,tm:0,ten:.5,prog:.15,rl:0,pull:0,np:1,low:0,w:0,sp:null,t:0,iv:0};
 const wrap=document.createElement('div');wrap.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;text-align:center;overflow:auto';o.body.appendChild(wrap);
 const BS='margin:4px;padding:10px 14px;font:800 15px sans-serif;border-radius:8px;border:2px solid #fff;background:#1d4a5a;color:#fff',B=(t,a,x)=>'<button data-f="'+a+'" style="'+BS+';'+(x||'')+'">'+t+'</button>';
 const st=document.createElement('style');st.textContent='@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(10px)}}';wrap.appendChild(st);
 const meter=(id,col)=>'<div style="width:min(80vw,340px);height:22px;background:#0a1a20;border:2px solid #fff;border-radius:6px;position:relative;overflow:hidden"><div id="'+id+'" style="height:100%;width:50%;background:'+col+'"></div>'+(id==='ft'?'<div style="position:absolute;left:30%;width:45%;top:0;bottom:0;border-left:2px solid #6f6;border-right:2px solid #6f6;background:rgba(80,255,80,.15)"></div>':'')+'</div>';
 function render(){const d=od();let h='';
  if(F.st==='idle'){const spec=Object.keys(d.fish).length;h='<div style="font-size:13px;opacity:.9">Rod: '+(d.rod?'✅':'none')+' · Bait: '+d.bait+' · License: '+(d.lic>Date.now()?left(d.lic):'none')+' · Kinds caught: '+spec+'/'+FISH.flat().length+'</div><div style="font-size:50px">🎣</div>'+B('🎣 Cast your line','cast','background:#2a8a4a')+'<div>'+(d.rod?'':B('Buy a rod $25','rod'))+B('10 bait $5','bait')+B('7-day license $10','lic')+(have('fish')?B('Donate a fish to the food bank','don'):'')+'</div>'+(spec?'<div style="font-size:12px;opacity:.85;max-width:480px">'+Object.keys(d.fish).map(n=>n+' (best '+d.fish[n].max.toFixed(1)+' lb)').join(' · ')+'</div>':'')}
  else if(F.st==='wait')h='<div style="font-size:64px;animation:bob 1.6s infinite">🎣</div><div style="font-size:18px">Waiting for the bobber to dip...</div>'+B('Reel in','pull');
  else if(F.st==='bite')h='<div style="font-size:30px">🐟 A bite!</div>'+B('HOOK IT!','hook','background:#c0392b;font-size:28px;padding:22px 40px');
  else if(F.st==='fight'){h='<div style="font-size:18px" id="fm">Hold REEL. Keep the tension in the green.</div>Line tension'+meter('ft','#e8b800')+'Fish distance'+meter('fp','#4ac')+'<button id="rl" style="'+BS+';background:#2a8a4a;font-size:26px;padding:22px 44px;touch-action:none">🎣 HOLD TO REEL</button>'}
  else if(F.st==='result'){const f=F.fish,small=f.w<MINLB;h='<div style="font-size:19px">🐟 You caught a <b>'+f.n+'</b>, '+f.w.toFixed(1)+' lb'+(f.t===2?' (rare!)':'')+'.'+(small?'<br>It is under the size limit, so it must go back.':'')+'</div>'+(small?'':B('Keep it','keep'))+B('Release it','rel')+B('Give to someone hungry','give')}
  wrap.innerHTML=h;wrap.appendChild(st);
  if(F.st==='fight'){const b=wrap.querySelector('#rl');const on=e=>{e.preventDefault();F.rl=1;b.style.background='#1a6a30'},off=()=>{F.rl=0;b.style.background='#2a8a4a'};b.onpointerdown=on;b.onpointerup=off;b.onpointerleave=off;b.onpointercancel=off}}
 const end=(msg)=>{clearInterval(F.iv);F.st='idle';F.rl=0;sy(msg);render()};
 function hook(){clearTimeout(F.tm);const x=Math.random()-(dawnNow()?.08:0),t=x<.6?0:x<.9?1:2,sp=pk(FISH[t]);F.sp=sp;F.t=t;F.w=R(sp[1],sp[2]);F.st='fight';F.ten=.5;F.prog=.15;F.rl=0;F.pull=0;F.np=R(.8,1.4);F.low=0;render();sfx('splash');
  const big=F.w/30;let lt=performance.now();F.iv=setInterval(()=>{if(o.closed||F.st!=='fight'){clearInterval(F.iv);return}const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;
   if(F.pull>0){F.pull-=dt;F.ten+=(.5+.5*big)*dt*1.1}F.np-=dt;if(F.np<=0){F.pull=R(.35,.7);F.np=Math.max(.5,R(1,2)-.6*big);sfx('splash');const m=wrap.querySelector('#fm');if(m){m.textContent='⚠️ THE FISH SURGES! Let go!';m.style.color='#ff9a8a';setTimeout(()=>{if(m)m.style.color=''},650)}}
   F.ten+=F.rl?.55*dt:-.4*dt;F.ten=cl(F.ten,0,1);const good=F.ten>=.3&&F.ten<=.75;
   if(F.rl&&good)F.prog+=(.2-.09*big)*dt;else if(F.rl)F.prog+=.03*dt;else F.prog-=.03*dt;F.prog=cl(F.prog,0,1);
   const a=wrap.querySelector('#ft'),b=wrap.querySelector('#fp');if(a){a.style.width=F.ten*100+'%';a.style.background=good?'#e8b800':'#d33'}if(b)b.style.width=F.prog*100+'%';
   if(F.ten>=1){sfx('buzz');end('💥 The line snapped! The fish is gone.');return}
   if(F.ten<=.03&&!F.rl)F.low+=dt;else F.low=0;if(F.low>2.5){end('The line went slack and the fish swam off.');return}
   if(F.prog>=1){clearInterval(F.iv);land()}},40)}
 function land(){const w=F.w,sp=F.sp,d=od(),e=d.fish[sp[0]]||(d.fish[sp[0]]={n:0,max:0});e.n++;e.max=Math.max(e.max,w);sd(d);F.fish={n:sp[0],w,t:F.t};F.st='result';F.rl=0;
  ae('stat','fish_caught',1);ae('max','fish_types',Object.keys(d.fish).length);ae('max','fish_best',Math.round(w));en(F.t===2?10:F.t===1?7:5);sfx('ach');
  if(F.ill&&window.gcTicketLater)gcTicketLater(60,'for fishing without a license');F.ill=false;render()}
 function cast(){const d=od();if(!d.rod){sy('Buy a rod first.');return}if(d.bait<1){sy('You need bait.');return}if(!nearWater()){sy('Stand on a shore, dock or bank near water.');return}
  let ill=false;if(!(d.lic>Date.now())){if(!(sy('You need a fishing license first. Buy one before you cast.'),false))return;ill=true}
  d.bait--;sd(d);ae('stat','fish_casts',1);F.st='wait';F.ill=ill;render();sfx('splash');
  F.tm=setTimeout(()=>{if(o.closed||F.st!=='wait')return;F.st='bite';sfx('splash');try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}render();F.tm=setTimeout(()=>{if(!o.closed&&F.st==='bite'){F.st='idle';sy('🎣 It got away. Be quicker next time.');render()}},1300)},R(2.5,8)*(dawnNow()?.6:1)*1000)}
 o.onclose=()=>{clearTimeout(F.tm);clearInterval(F.iv)};
 wrap.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f,d=od();
  if(a==='cast')cast();else if(a==='hook')hook();else if(a==='pull'){clearTimeout(F.tm);F.st='idle';sy('You reel in the empty line.');render()}
  else if(a==='rod'){if(pay(25)){d.rod=1;sd(d);render()}}else if(a==='bait'){if(d.bait>=40){sy('You can carry 40 bait.');return}if(pay(5)){d.bait+=10;sd(d);render()}}else if(a==='lic'){if(pay(10)){d.lic=Math.max(Date.now(),d.lic||0)+7*DAY;sd(d);render()}}
  else if(a==='keep'){if(window.gcPackAdd)gcPackAdd('fish',1);ae('stat','fish_kept',1);sy('🐟 '+F.fish.n+' added to your pack. Cook it in a house you own.');F.st='idle';render()}
  else if(a==='rel'){ae('stat','fish_released',1);sy('🐟 You gently release the '+F.fish.n+'. Gentle hands!');F.st='idle';render()}
  else if(a==='give'){const p=window.gcPedNeed&&gcPedNeed(10);if(p&&p.need==='food'&&F.fish.w>=MINLB){p.clear();ae('stat','fish_given',1);sy('🐟 You hand your '+F.fish.n+' to a hungry person. They thank you with tears in their eyes.');F.st='idle';render()}else sy(F.fish.w<MINLB?'That fish is too small to keep.':'Nobody hungry is close by. Look for an orange marker within 10 m.')}
  else if(a==='don'){if(window.gcPackTake&&gcPackTake('fish')){ae('stat','food_donated',1);sy('🥫 You donate a fresh fish to the local food bank. Thank you!');render()}else sy('You have none to donate.')}};
 render()}catch(e){}};

// ---------------- PHOTO SAFARI: frame the animal and snap while it stands still (replaces the wait in Safari & hunting; hunting is unchanged) ----------------
const WILD=[[['White-tailed deer','🦌'],['Cottontail rabbit','🐇'],['Squirrel','🐿️'],['Wild turkey','🦃'],['Raccoon','🦝']],[['Red fox','🦊'],['Great horned owl','🦉'],['Wild boar','🐗'],['Coyote','🐺']],[['Elk','🦌'],['Moose','🦌'],['Black bear','🐻'],['Bison','🦬']]];
function safariGame(){try{if(cur)return;if(!foot())return;if(pedNear(25)){sy('Too many people close by. The animals stay hidden.');return}
 const wp=document.getElementById('wildPop');if(wp)wp.style.display='none';
 const o=open('📷 Photo safari','#3d6a38','Move the frame over an animal and tap to snap. Animals standing still make the best photos.');if(!o)return;const{cv,c,w,h}=canv(o);
 let aim=[w/2,h/2],T=45,as=[],nx=.6,shots=[],flash=0,tm=0;cv.onpointermove=e=>{aim=pt(cv,e)};
 const FW=170,FH=120,trees=[.1,.35,.6,.85].map(f=>({x:f*w,s:R(.6,1)}));
 cv.onpointerdown=e=>{if(o.over)return;aim=pt(cv,e);flash=.25;sfx('touch');const a=as.find(q=>Math.abs(q.x-aim[0])<FW/2&&Math.abs(q.y-aim[1])<FH/2);
  if(!a){float(o,aim[0],aim[1],'Nothing in the frame','#ddd');return}
  const cen=Math.hypot(a.x-aim[0],a.y-aim[1])<28,stars=(a.m==='g'?2:1)+(cen?1:0),d=od();d.safari[a.n]=(d.safari[a.n]||0)+1;sd(d);shots.push([a.n,stars,a.t]);
  ae('stat','safari_looks',1);ae('max','safari_types',Object.keys(d.safari).length);float(o,a.x,a.y-30,a.n+(a.t===2?' (rare!)':'')+' '+'⭐'.repeat(stars),a.t===2?'#ffd34d':'#fff');as.splice(as.indexOf(a),1)};
 loop(o,dt=>{T-=dt;tm+=dt;nx-=dt;flash=Math.max(0,flash-dt);if(nx<=0&&as.length<3){const t=tier()-(dawnNow()&&Math.random()<.2?0:0),sp=pk(WILD[Math.max(0,Math.min(2,t))]),dir=Math.random()<.5?1:-1;as.push({n:sp[0],e:sp[1],t:Math.max(0,Math.min(2,t)),x:dir>0?-30:w+30,y:R(h*.4,h*.78),vx:dir*R(40,75)*(1+t*.4),dir,m:'w',gt:R(1.5,4),life:0});nx=R(1.5,3)}
  const g=c.createLinearGradient(0,0,0,h*.55);g.addColorStop(0,'#8ac6ff');g.addColorStop(1,'#d6efff');c.fillStyle=g;c.fillRect(0,0,w,h*.55);c.fillStyle='#4f9a45';c.fillRect(0,h*.35,w,h*.65);c.fillStyle='#437f3a';c.fillRect(0,h*.6,w,h*.4);
  for(const t of trees){c.fillStyle='#5a3b22';c.fillRect(t.x-7,h*.15,14,h*.25);c.fillStyle='#2f6b2f';c.beginPath();c.arc(t.x,h*.15,50*t.s,0,6.3);c.fill()}
  c.font='42px serif';c.textAlign='center';c.textBaseline='middle';
  for(let i=as.length-1;i>=0;i--){const a=as[i];a.life+=dt;if(a.m==='w'){a.x+=a.vx*dt;a.gt-=dt;if(a.gt<=0){a.m='g';a.gt=R(2.5,4)}}else{a.gt-=dt;if(a.gt<=0){a.m='w';a.gt=R(2,4)}}
   if(a.x<-60||a.x>w+60){as.splice(i,1);continue}c.save();c.translate(a.x,a.y+(a.m==='w'?Math.sin(tm*8+i)*3:0));c.scale(-a.dir,1);c.fillText(a.e,0,0);c.restore();if(a.m==='g'){c.font='16px serif';c.fillText('💤'.length?'':'',a.x,a.y-30);c.font='42px serif'}}
  c.strokeStyle='#fff';c.lineWidth=3;const fx=aim[0]-FW/2,fy=aim[1]-FH/2,L=22;c.beginPath();[[fx,fy,1,1],[fx+FW,fy,-1,1],[fx,fy+FH,1,-1],[fx+FW,fy+FH,-1,-1]].forEach(q=>{c.moveTo(q[0],q[1]+q[3]*L);c.lineTo(q[0],q[1]);c.lineTo(q[0]+q[2]*L,q[1])});c.stroke();
  if(flash>0){c.fillStyle='rgba(255,255,255,'+flash*3+')';c.fillRect(0,0,w,h)}
  o.stat('⏱ '+Math.max(0,Math.ceil(T))+'s · photos '+shots.length+'/5');
  if(T<=0||shots.length>=5){const sc=shots.reduce((a,s)=>a+s[1],0),e=Math.min(25,shots.length*3+sc),d=od();en(e);sum(o,'<h3 style="margin:0 0 6px">📷 Safari photos</h3>'+(shots.length?shots.map(s=>s[0]+' '+'⭐'.repeat(s[1])).join('<br>')+'<br>Animals seen: '+Object.keys(d.safari).length+' of '+WILD.flat().length:'No photos this time. Be patient and frame the animal.')+'<br>(+'+e+' energy)',()=>safariGame())}})}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#wildPop [data-h="safari"]');if(b){e.stopPropagation();e.preventDefault();safariGame()}},true);

// ---------------- v113 JAIL ACTIVITIES: every jail station opens a small game. Finishing it runs the old station effect (stats, hunger, energy) through done() ----------------
// gcJailGame(kind, label, done) is called by the jail block in act(). It returns true when a game opened. Gym, hoops, pull-ups, yard walk, reading, TV, Bible study, meal tray, inmate talk and Uno.
window.gcJailBusy=()=>!!cur;
const JBS='margin:5px;padding:12px 16px;font:800 15px sans-serif;border-radius:9px;border:2px solid #fff;background:#35457a;color:#fff';
const jwrap=o=>{const w=document.createElement('div');w.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;text-align:center;overflow:auto';o.body.appendChild(w);return w};
const jb=(t,i,x)=>'<button data-j="'+i+'" style="'+JBS+(x||'')+'">'+t+'</button>';
const jbar='width:min(84vw,360px);height:26px;background:#111;border:3px solid #fff;border-radius:8px;position:relative;overflow:hidden';
const jfin=(o,html,done,ok,again)=>{if(o.over)return;if(ok){try{done()}catch(e){}}sum(o,html+(ok?'':'<br>Not quite. Give it another try.'),ok?null:again)};
function jTiming(o,done,P,again){const w=jwrap(o);let hit=0,n=0,pos=0,dir=1,sp=P.speed,zc=R(.2,.8);
 w.innerHTML='<div style="font-size:50px">'+P.icon+'</div><div class="jt" style="font-size:16px"></div><div style="'+jbar+'"><div class="jz" style="position:absolute;top:0;bottom:0;background:rgba(80,255,80,.45);border-left:2px solid #6f6;border-right:2px solid #6f6"></div><div class="jm" style="position:absolute;top:0;bottom:0;width:8px;background:#fff"></div></div>'+jb(P.verb,'go',';font-size:20px;padding:16px 34px;background:#2a8a4a');
 const Z=w.querySelector('.jz'),M=w.querySelector('.jm'),T=w.querySelector('.jt');
 const upd=()=>{T.textContent=P.noun+' '+hit+' · attempt '+Math.min(n+1,P.reps)+' of '+P.reps;Z.style.left=((zc-P.zone/2)*100)+'%';Z.style.width=(P.zone*100)+'%'};upd();
 w.querySelector('[data-j="go"]').onpointerdown=e=>{if(o.over)return;e.preventDefault();const ok=Math.abs(pos-zc)<=P.zone/2;n++;if(ok){hit++;sfx('ding');float(o,innerWidth/2,innerHeight/2,P.good,'#9f9')}else{sfx('buzz');float(o,innerWidth/2,innerHeight/2,P.bad,'#f99')}
  sp*=1.06;zc=R(.15,.85);upd();if(n>=P.reps){const win=hit>=Math.ceil(P.reps/2);jfin(o,'<h3 style="margin:0 0 6px">'+P.icon+' '+P.title+'</h3>'+hit+' of '+P.reps+' '+P.noun.toLowerCase()+'.',done,win,again)}};
 loop(o,dt=>{pos+=dir*sp*dt;if(pos>1){pos=1;dir=-1}if(pos<0){pos=0;dir=1}M.style.left='calc('+(pos*100)+'% - '+(pos*8)+'px)'})}
function jTap(o,done,again){const w=jwrap(o);let c=0,t=9,go=0;w.innerHTML='<div style="font-size:50px">🤸</div><div class="jt" style="font-size:17px">Tap PULL to start. Do 12 pull-ups in 9 seconds.</div>'+jb('PULL!','go',';font-size:24px;padding:22px 44px;background:#2a8a4a');
 const T=w.querySelector('.jt');w.querySelector('[data-j="go"]').onpointerdown=e=>{e.preventDefault();if(o.over)return;if(!go){go=1;o.every(()=>{t--;if(t<=0&&!o.over)jfin(o,'<h3 style="margin:0 0 6px">🤸 Pull-ups</h3>'+c+' pull-ups.',done,c>=12,again)},1000)}c++;sfx('click')};
 o.every(()=>{if(!o.over)T.textContent=(go?'⏱ '+Math.max(0,t)+'s · ':'')+c+' pull-ups'},120)}
function jYard(o,done,again){const w=jwrap(o);w.style.display='block';let got=0,t=20;const IC=['🥤','🍂','📄','🪙','🧦','🍃'];
 for(let i=0;i<7;i++){const b=document.createElement('button');b.textContent=pk(IC);b.style.cssText='position:absolute;left:'+R(6,84)+'%;top:'+R(14,82)+'%;font-size:34px;background:none;border:none;padding:8px';b.onpointerdown=e=>{e.preventDefault();if(o.over||b.dataset.x)return;b.dataset.x=1;b.remove();got++;sfx('ding');if(got>=7)jfin(o,'<h3 style="margin:0 0 6px">🌤️ Yard walk</h3>You tidied the whole yard. A guard nods.',done,1,again)};w.appendChild(b)}
 const T=document.createElement('div');T.style.cssText='position:absolute;left:0;right:0;top:6px;text-align:center;font-size:16px';w.appendChild(T);const u=()=>{T.textContent='Tap the litter · '+got+'/7 · ⏱ '+t+'s'};u();
 o.every(()=>{if(o.over)return;t--;u();if(t<=0)jfin(o,'<h3 style="margin:0 0 6px">🌤️ Yard walk</h3>You picked up '+got+' of 7.',done,got>=4,again)},1000)}
const JBOOKS=[['📖 Psalms',['The LORD is my shepherd; I shall not want.','He maketh me to lie down in green pastures: he leadeth me beside the still waters.','He restoreth my soul: he leadeth me in the paths of righteousness for his name\u2019s sake.']],['📜 Proverbs',['Trust in the LORD with all thine heart; and lean not unto thine own understanding.','In all thy ways acknowledge him, and he shall direct thy paths.','A soft answer turneth away wrath: but grievous words stir up anger.']],['📕 Worn paperback',['Chapter 1. The rain had not stopped for three days, and the old lighthouse keeper was out of tea.','Chapter 2. A small boat bumped the dock at midnight. Nobody was inside, only a lantern and a note.','Chapter 3. The note said: \u201cLight the lamp anyway.\u201d So he did, and by morning the whole bay had come home.']]];
function jRead(o,done){const w=jwrap(o);w.innerHTML='<div style="font-size:18px">Pick something from the library cart:</div>'+JBOOKS.map((b,i)=>jb(b[0],i)).join('');
 w.onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const bk=JBOOKS[+b.dataset.j];let p=0;w.onclick=null;
  const show=()=>{w.innerHTML='<div style="font-size:15px;opacity:.8">'+bk[0]+' · page '+(p+1)+' of 3</div><div style="font-size:20px;line-height:1.5;max-width:460px;font-family:Georgia,serif">'+bk[1][p]+'</div>'+jb(p<2?'Turn page ➜':'Finish reading','n')};show();
  w.onclick=e=>{if(!e.target.closest('[data-j]'))return;sfx('click');if(p<2){p++;show()}else jfin(o,'<h3 style="margin:0 0 6px">'+bk[0]+'</h3>You finished the book and feel calmer.',done,1)}}}
const JTV=[['📰 News',['Local news: a food drive is collecting cans downtown.','Weather: sunshine expected all week.','Report: the library is opening a new reading room.']],['🏀 Sports',['The home team is up by two with a minute left.','A last-second shot! The crowd goes wild.','Highlights from last night\u2019s game.']],['🦁 Nature',['A lion cub learns to climb a rock.','Whales travel thousands of miles every year.','A heron waits very still at the edge of the pond.']],['🎬 Old movie',['A black-and-white detective story is on.','\u201cThe butler did not do it,\u201d says the detective.','The music swells. Roll credits.']]];
function jTV(o,done){const w=jwrap(o);let ch=0,t=0,ln=0;w.innerHTML='<div class="jx" style="width:min(86vw,420px);min-height:120px;background:#10202c;border:6px solid #444;border-radius:12px;padding:16px;font-size:18px;display:flex;align-items:center;justify-content:center"></div><div>'+JTV.map((c,i)=>jb(c[0],i)).join('')+'</div><div style="'+jbar+'"><b class="jp" style="display:block;height:100%;width:0;background:#ffd447"></b></div><div style="font-size:13px;opacity:.8">Watch for 12 seconds. Tap a channel to change it.</div>';
 const X=w.querySelector('.jx'),Pg=w.querySelector('.jp'),sh=()=>{X.textContent=JTV[ch][0]+' — '+JTV[ch][1][ln%3]};sh();
 w.onclick=e=>{const b=e.target.closest('[data-j]');if(b){ch=+b.dataset.j;ln=0;sfx('click');sh()}};
 o.every(()=>{if(o.over)return;t+=.25;Pg.style.width=(t/12*100)+'%';if(Math.floor(t*4)%12===0){ln++;sh()}if(t>=12)jfin(o,'<h3 style="margin:0 0 6px">📺 TV time</h3>An hour goes by a little faster.',done,1)},250)}
const JBIB=[['For God so loved the world, that he gave his only begotten ___.','Son',['Son','Prophet','Angel'],'John 3:16'],['God is our refuge and ___, a very present help in trouble.','strength',['strength','shelter','power'],'Psalm 46:1'],['If we confess our sins, he is faithful and just to ___ us our sins.','forgive',['forgive','remember','hide'],'1 John 1:9'],['Trust in the LORD with all thine ___.','heart',['heart','strength','house'],'Proverbs 3:5'],['Be strong and of a good courage; be not afraid, neither be thou ___.','dismayed',['dismayed','weary','alone'],'Joshua 1:9']];
function jStudy(o,done,again){const w=jwrap(o),Q=JBIB.slice().sort(()=>Math.random()-.5).slice(0,3);let i=0,ok=0;
 const show=()=>{const q=Q[i];w.innerHTML='<div style="font-size:14px;opacity:.8">✝️ Bible study · '+(i+1)+' of 3 · '+q[3]+'</div><div style="font-size:19px;line-height:1.45;max-width:460px;font-family:Georgia,serif">'+q[0]+'</div><div>'+q[2].slice().sort(()=>Math.random()-.5).map(a=>jb(a,a)).join('')+'</div><div class="jr" style="min-height:22px"></div>'};show();
 w.onclick=e=>{const b=e.target.closest('[data-j]');if(!b||w.dataset.lock)return;const q=Q[i],r=b.dataset.j===q[1];w.dataset.lock=1;if(r){ok++;sfx('ding')}else sfx('buzz');w.querySelector('.jr').textContent=r?'✔ Right. '+q[3]:'The word was \u201c'+q[1]+'\u201d. '+q[3];
  o.after(()=>{delete w.dataset.lock;i++;if(i<3)show();else jfin(o,'<h3 style="margin:0 0 6px">✝️ Bible study</h3>You got '+ok+' of 3. The chaplain smiles and prays with you.',done,ok>=2,again)},1500)}}
const JMEAL=[['Main',['🍗 Chicken & rice','🧀 Mac & cheese','🥘 Veggie stew']],['Side',['🫛 Green beans','🍎 Apple slices','🍞 Bread roll']],['Drink',['💧 Water','🥛 Milk','🧃 Juice']]];
function jMeal(o,done){const w=jwrap(o),pick=[null,null,null];const show=()=>{w.innerHTML='<div style="font-size:18px">🍽️ Build your tray</div>'+JMEAL.map((g,gi)=>'<div style="font-size:13px;opacity:.8">'+g[0]+'</div><div>'+g[1].map((n,k)=>jb(n,gi+'.'+k,pick[gi]===k?';background:#2a8a4a':'')).join('')+'</div>').join('')+jb(pick.every(p=>p!==null)?'Eat your meal':'Pick one from each row','eat',pick.every(p=>p!==null)?';background:#b85a00':';opacity:.5')};show();
 w.onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const v=b.dataset.j;if(v==='eat'){if(pick.every(p=>p!==null))jfin(o,'<h3 style="margin:0 0 6px">🍽️ Chow time</h3>You ate '+pick.map((p,g)=>JMEAL[g][1][p].replace(/^\S+\s/,'').toLowerCase()).join(', ')+'.',done,1);return}const[g,k]=v.split('.').map(Number);pick[g]=k;sfx('click');show()}}
const JINM=[['Marcus','speeding and a crash'],['Dana','unpaid tickets'],['Eli','running from the police'],['Rosa','a hit and run she regrets'],['Tom','reckless driving'],['Jay','a bad night with a stolen car']];
function jChat(o,done){const w=jwrap(o),q=pk(JINM);window.__jailInm=q;w.innerHTML='<div style="font-size:42px">💬</div><div style="font-size:19px;max-width:440px;line-height:1.45">'+q[0]+' sits down beside you: \u201cI am in for '+q[1]+'. What about you?\u201d</div><div>'+jb('🙂 Listen','l')+jb('✝️ Share your faith','f')+jb('🤝 Encourage him','e')+'</div>';
 const R2={l:'\u201cThanks for not judging me. Nobody just listens in here.\u201d',f:'\u201cI grew up in church. Maybe it is time I went back.\u201d',e:'\u201cYeah. I can do better when I get out. Thank you.\u201d'};
 w.onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;sfx('ding');w.onclick=null;jfin(o,'<h3 style="margin:0 0 6px">💬 '+q[0]+'</h3>'+R2[b.dataset.j],done,1)}}
const JGYM={BENCH:{icon:'🏋️',title:'Bench press',verb:'PUSH!',noun:'Reps',reps:8,zone:.2,speed:.9,good:'💪 Rep!',bad:'Missed'},TREAD:{icon:'🏃',title:'Treadmill',verb:'STRIDE',noun:'Strides on pace',reps:10,zone:.3,speed:1.3,good:'👟 On pace',bad:'Off pace'},PUNCH:{icon:'🥊',title:'Punching bag',verb:'PUNCH!',noun:'Clean hits',reps:8,zone:.22,speed:1.1,good:'🥊 Pow!',bad:'Missed'},DUMB:{icon:'💪',title:'Dumbbells',verb:'CURL',noun:'Reps',reps:8,zone:.25,speed:1,good:'💪 Rep!',bad:'Missed'},HOOPS:{icon:'🏀',title:'Hoops',verb:'SHOOT',noun:'Baskets',reps:5,zone:.24,speed:1,good:'🏀 Swish!',bad:'Brick'}};
window.gcJailGame=(k,label,done)=>{try{if(cur)return true;label=String(label||'').toUpperCase();const again=()=>window.gcJailGame(k,label,done);let o=null;
 if(k==='gym'||(k==='yard'&&label.includes('HOOPS'))){const key=Object.keys(JGYM).find(x=>label.includes(x));if(!key)return false;o=open('🏋️ '+JGYM[key].title,'#1c2430','Tap the button when the white marker is inside the green zone.');if(!o)return true;jTiming(o,done,JGYM[key],again)}
 else if(k==='yard'&&label.includes('PULL')){o=open('🤸 Pull-ups','#1c2430','Tap as fast as you can.');if(!o)return true;jTap(o,done,again)}
 else if(k==='yard'){o=open('🌤️ Walk the yard','#2b4a2a','Pick up the litter before time runs out.');if(!o)return true;jYard(o,done,again)}
 else if(k==='read'){o=open('📚 Library','#3a2c1c','Pick a book.');if(!o)return true;jRead(o,done)}
 else if(k==='tv'){o=open('📺 TV room','#1a1a2a','Tap a channel to change it.');if(!o)return true;jTV(o,done)}
 else if(k==='study'){o=open('✝️ Bible study','#2a2a4a','Choose the missing word.');if(!o)return true;jStudy(o,done,again)}
 else if(k==='meal'){o=open('🍽️ Cafeteria','#2a3a2a','Choose your tray.');if(!o)return true;jMeal(o,done)}
 else if(k==='chat'){o=open('💬 Talk to inmates','#2a2a2a','Choose how to respond.');if(!o)return true;jChat(o,done)}
 else if(k==='cards'){window.gcCards({jail:1,name:pk(JINM)[0],done:()=>{try{done()}catch(e){}}});return !!cur}
 else return false;
 return true}catch(e){console.warn('[jail game]',e);return false}};

})();
;
