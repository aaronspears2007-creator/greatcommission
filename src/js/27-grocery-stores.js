// ================= GROCERY STORES (v47): walk inside, buy food and water, eat and drink from your pack =================
// Press E at the door of any grocery store, convenience store, gas station or bank to go in, walk to a shelf, cooler or the checkout and press E to shop.
// Tuning: HOURS (opening hours per building type on the game clock, same as the jobs block), ITEMS (name, price, food and water restored, department),
// DECAY_* (minutes of play for a full bar to run empty), PENALTY (walk speed multiplier when a bar is empty).
// Pack and needs are saved per account or guest in localStorage (gc_pack_..., gc_needs_...) and synced for accounts.
(()=>{
const $=id=>document.getElementById(id);
const SX=-30000,SZ=-37000,H=3.6,RANGE=4.5,HOURS={groc:[7,22],conv:[7,22],fuel:[6,23],bank:[9,17]};
let kind='groc',W=20,D=14,HW=10,HD=7;
const setDims=k=>{kind=k;W=k==='groc'?20:k==='bank'?14:12;D=k==='groc'?14:k==='bank'?10:9;HW=W/2;HD=D/2};
const DECAY_FOOD=150,DECAY_WATER=100,DECAY_ENERGY=300,PENALTY=.85; // v110: minutes from full to empty (were 60, 40 and 120)
const ITEMS=[
 {c:1,id:'water',n:'Bottled water',e:'💧',p:2,f:0,w:30,d:'drinks'},
 {id:'jug',n:'Large water jug',e:'🫙',p:5,f:0,w:70,d:'drinks'},
 {c:1,id:'juice',n:'Orange juice',e:'🧃',p:4,f:8,w:25,d:'drinks'},
 {c:1,id:'coffee',n:'Coffee',e:'☕',p:3,f:0,w:10,en:30,d:'drinks'},
 {c:1,id:'milk',n:'Milk',e:'🥛',p:4,f:12,w:20,d:'drinks'},
 {id:'apple',n:'Apple',e:'🍎',p:1,f:10,w:4,d:'food'},
 {id:'banana',n:'Banana',e:'🍌',p:1,f:12,w:3,d:'food'},
 {c:1,id:'bread',n:'Loaf of bread',e:'🍞',p:3,f:25,w:0,d:'food'},
 {c:1,id:'bar',n:'Snack bar',e:'🍫',p:2,f:15,w:0,d:'food'},
 {c:1,id:'sandwich',n:'Deli sandwich',e:'🥪',p:6,f:40,w:0,d:'food'},
 {id:'meal',n:'Ready meal',e:'🍱',p:10,f:65,w:5,d:'food'},
 // v71: ingredients (sold at grocery stores only, cannot be eaten raw) and home-cooked meals (cooked in a house you own, never sold; 'in' lists what each needs)
 {id:'eggs',n:'Eggs',e:'🥚',p:3,f:0,w:0,d:'food',ing:1},
 {id:'rice',n:'Bag of rice',e:'🍚',p:3,f:0,w:0,d:'food',ing:1},
 {id:'veg',n:'Fresh vegetables',e:'🥦',p:3,f:0,w:0,d:'food',ing:1},
 {id:'pasta',n:'Pasta',e:'🍝',p:3,f:0,w:0,d:'food',ing:1},
 {id:'sauce',n:'Tomato sauce',e:'🥫',p:2,f:0,w:0,d:'food',ing:1},
 {id:'chicken',n:'Chicken',e:'🍗',p:6,f:0,w:0,d:'food',ing:1},
 {id:'petfood',n:'Pet food (one meal)',e:'🦴',p:2,f:0,w:0,d:'food',ing:1},
 {id:'fish',n:'Fresh fish',e:'🐟',f:0,w:0,d:'food',ing:1,h:1},{id:'game',n:'Game meat',e:'🥩',f:0,w:0,d:'food',ing:1,h:1},
 {id:'omelet',n:'Vegetable omelet',e:'🍳',f:55,w:0,d:'food',h:1,in:[['eggs',2],['veg',1]]},
 {id:'eggsand',n:'Egg sandwich',e:'🥪',f:50,w:0,d:'food',h:1,in:[['eggs',1],['bread',1]]},
 {id:'ricebowl',n:'Rice and vegetables',e:'🍛',f:65,w:5,d:'food',h:1,in:[['rice',1],['veg',1]]},
 {id:'pastadish',n:'Pasta with sauce',e:'🍝',f:70,w:0,d:'food',h:1,in:[['pasta',1],['sauce',1]]},
 {id:'soup',n:'Chicken soup',e:'🍲',f:60,w:25,d:'food',h:1,in:[['chicken',1],['veg',1]]},
 {id:'roast',n:'Chicken and rice',e:'🍽️',f:90,w:5,d:'food',h:1,in:[['chicken',1],['rice',1],['veg',1]]},
 {id:'fishrice',n:'Fish and rice',e:'🍽️',f:75,w:5,d:'food',h:1,in:[['fish',1],['rice',1]]},{id:'fishveg',n:'Grilled fish with vegetables',e:'🐟',f:70,w:5,d:'food',h:1,in:[['fish',1],['veg',1]]},{id:'gamestew',n:'Game stew',e:'🍲',f:85,w:15,d:'food',h:1,in:[['game',1],['veg',1]]}];
const BYID={};ITEMS.forEach(i=>BYID[i.id]=i);
// v57: holiday sale. On any day with a holiday in the calendar, shop prices drop about 20% (never below $1).
function holName(){try{const I=gcDateInfo();return I&&I.hols&&I.hols.length?I.hols[0].n:''}catch(e){return''}}
// v73: one weekly special (25% off) picked from the items every shop sells, changes each week; stacks with the holiday sale.
const weekNo=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2024,0,1))/(7*864e5))};
const SPECL=()=>ITEMS.filter(i=>i.c&&!i.h&&i.p>=3);
const isSpec=i=>{const l=SPECL();return l.length&&l[weekNo()%l.length].id===i.id};
// v74: shop prices follow the country: 70% of the base price plus 30% of the fuel price level (gcFuelMul, 1 = US), so a pricey country is up to about 30% dearer and a cheap one about 20% cheaper.
const shopMul=()=>{try{const m=window.gcFuelMul?gcFuelMul():1;return Math.max(.7,Math.min(1.5,.7+.3*m))}catch(e){return 1}};
const priceNote=()=>{const m=shopMul();return Math.abs(m-1)>=.05?'<div style="font-size:12px;opacity:.85;margin-bottom:6px">🌍 Local prices here: '+(m>1?'+':'')+Math.round((m-1)*100)+'% compared with the US</div>':''};
const onSale=()=>!!holName(),pr=i=>{let p=i.p*shopMul();if(isSpec(i))p*=.75;if(onSale())p*=.8;return Math.max(1,Math.round(p))};
const saleBanner=()=>onSale()?'<div style="background:#7a3b1b;border-radius:8px;padding:6px 8px;margin-bottom:8px;font-size:13px">🏷️ Holiday sale: 20% off today ('+esc(holName())+')</div>':'';
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
const kPack=()=>'gc_pack_'+uid(),kNeeds=()=>'gc_needs_'+uid();
let pack={},N={food:100,water:100,energy:100},loadedFor='',warned={f:0,w:0,e:0},hardS=0;
function load(){const u=uid();if(u===loadedFor)return;loadedFor=u;
 try{pack=JSON.parse(localStorage.getItem(kPack())||'{}')||{}}catch(e){pack={}}
 try{const n=JSON.parse(localStorage.getItem(kNeeds())||'null');N=n&&typeof n.food==='number'?{food:n.food,water:n.water,energy:typeof n.energy==='number'?n.energy:100}:{food:100,water:100,energy:100}}catch(e){N={food:100,water:100,energy:100}}}
function save(){try{localStorage.setItem(kPack(),JSON.stringify(pack));localStorage.setItem(kNeeds(),JSON.stringify({food:N.food,water:N.water,energy:N.energy}))}catch(e){}}
const funds=()=>Math.floor(missionReward);
function setFunds(d){missionReward=Math.max(0,missionReward+d);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hr=h=>((h%12)||12)+(h>=12?' PM':' AM');

// ---------- hunger and thirst ----------
// v55: weather changes how fast the bars drop. Hot sun (clear midday sky, June to August) makes thirst 1.5x faster; storms and snow make hunger 1.25x faster.
function needMul(){let f=1,w=1;try{if(typeof wxCur!=='undefined'&&wxCur&&!window.HIN){const x=wxCur,h=(typeof tod==='number')?tod:12;
 if((x.storm||0)>.5||(x.snow||0)>.5)f=1.25;
  try{if(window.gcColdNoCoat&&gcColdNoCoat())f*=1.3}catch(e){} // v153: no coat in the cold
 if((x.rain||0)<.1&&(x.storm||0)<.1&&(x.snow||0)<.1&&(x.cloud||0)<.5&&h>=11&&h<=17){const mo=new Date().getMonth();if(mo>=5&&mo<=7)w=1.5}}}catch(e){}return{f:f,w:w}}
const nd=document.createElement('div');nd.id='needs';nd.style.cssText='font-size:12px;font-weight:800;margin-top:2px';
{const top=$('top');if(top)top.appendChild(nd)}
function needsUI(){const f=Math.round(N.food),w=Math.round(N.water),e=Math.round(N.energy),c=v=>v<=0?'#ff6b5e':v<20?'#ffd27a':'#fff';
 nd.innerHTML='<span style="color:'+c(f)+'">🍞 '+f+'%</span> &nbsp; <span style="color:'+c(w)+'">💧 '+w+'%</span> &nbsp; <span style="color:'+c(e)+'">🔋 '+e+'%</span>';
 window.gcNeedMul=(f<=0||w<=0||e<=0)?PENALTY:1}
setInterval(()=>{try{load();if(typeof paused!=='undefined'&&(paused||over)){return}
 const m=needMul();N.food=clamp(N.food-m.f*100/(DECAY_FOOD*60),0,100);N.water=clamp(N.water-m.w*100/(DECAY_WATER*60),0,100);
 const t=Date.now();
 if(m.w>1&&t-(warned.h||0)>600000){warned.h=t;say('The hot sun is making you thirsty faster');ae('stat','hot_days',1)}
 if(m.f>1&&t-(warned.c||0)>600000){warned.c=t;say('The harsh weather is making you hungry faster')}
 if(N.food<20&&t-warned.f>240000){warned.f=t;say(N.food<=0?'You are starving: you move slower. Buy food at a grocery store.':'You are getting hungry. Grocery stores sell food.');try{gcSfx('lowbar')}catch(e){}}
 if(N.water<20&&t-warned.w>240000){warned.w=t;say(N.water<=0?'You are parched: you move slower. Buy water at a grocery store.':'You are getting thirsty. Grocery stores sell water.');try{gcSfx('lowbar')}catch(e){}}
 // v58: effort makes you tire faster: running x1.8, working a shift x1.5 (v168: driving does not) (they stack)
 let em=1;try{if(typeof isRun!=='undefined'&&isRun)em*=1.8;/* v168: driving no longer tires you; only pedaling a bicycle does (71-bike-scooter.js) */if(window.gcOnShift&&gcOnShift())em*=1.5}catch(e){}
 window.gcEnergyMul=em;
 if(em>1){hardS++;if(hardS>=10){ae('stat','hard_secs',hardS);hardS=0}if(em>=1.7&&t-(warned.x||0)>900000){warned.x=t;say('Running, driving fast and working make you tired faster')}}
 N.energy=clamp(N.energy-em*(window.gcHealthEn||1)*100/(DECAY_ENERGY*60),0,100);
 if(N.energy<20&&t-(warned.e||0)>240000){warned.e=t;say(N.energy<=0?'You are exhausted: you move slower. Rest in your own bed at home.':'You are getting tired. Rest in your own bed at home, or drink some coffee.');try{gcSfx('lowbar')}catch(e){}if(N.energy<=0)ae('stat','tired_out',1)}
 needsUI()}catch(e){}},1000);
setInterval(()=>{try{load();save()}catch(e){}},10000);addEventListener('pagehide',()=>{try{save()}catch(e){}});

// ---------- pack (eat and drink) ----------
const pk=document.createElement('div');pk.id='packPop';pk.className='pop';pk.innerHTML='<div class="popCard"><h2>🎒 Pack <button class="x" data-x>Close</button></h2><div id="packBody"></div></div>';document.body.appendChild(pk);
function packRender(){load();const rows=ITEMS.filter(i=>pack[i.id]>0).map(i=>{const fx=(i.f?'🍞+'+i.f+' ':'')+(i.w?'💧+'+i.w+' ':'')+(i.en?'🔋+'+i.en:'');
  return '<div class="srow"><span class="si">'+i.e+'</span><span class="sn">'+esc(i.n)+' <small>×'+pack[i.id]+'<br>'+fx+'</small></span>'+(i.ing?'<small style="opacity:.7">to cook</small>':'<button data-use="'+i.id+'">'+(i.w>i.f?'Drink':'Eat')+'</button>')+'</div>'}).join('');
 $('packBody').innerHTML='<div style="margin-bottom:8px"><button class="x" data-quick>⚡ Quick use (V): eat or drink what you need most</button></div><div style="font-size:13px;margin-bottom:8px">🍞 Food <b>'+Math.round(N.food)+'%</b> &nbsp; 💧 Water <b>'+Math.round(N.water)+'%</b></div>'+(rows||'<p style="font-size:13px;opacity:.85">Your pack is empty. Buy food and water at a grocery store.</p>')+kitchenHTML()}
function quick(){load();if(typeof paused!=='undefined'&&(paused||over))return;
 const needF=N.food<=N.water,gap=100-(needF?N.food:N.water),list=ITEMS.filter(i=>pack[i.id]>0&&!i.en&&(needF?(i.f>0&&i.f>=i.w):i.w>i.f)).sort((a,b)=>(needF?a.f-b.f:a.w-b.w));
 if(gap<5){say(needF?'You are not hungry right now':'You are not thirsty right now');return}
 if(!list.length){say(needF?'No food in your pack. Grocery stores sell food.':'No water in your pack. Grocery stores sell water.');return}
 const best=list.filter(i=>(needF?i.f:i.w)<=gap+5).pop()||list[0];use(best.id);ae('stat','quick_use',1);packRender()}
window.gcQuickUse=quick;
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)quick()});
// ---------- v71: cook at home ----------
// Inside a house you own (fridge or MENU > Pack) the pack shows a kitchen: pick a recipe and, with the ingredients in your pack, cook a meal that restores more than raw food.
// Recipes are the ITEMS entries that have an 'in' list. Cooked meals go in the pack like any item (so they can also be given to people in need). Distinct recipes made are saved in gc_cooked_<id>.
const kCook=()=>'gc_cooked_'+uid();
const inKitchen=()=>!!(window.HIN&&!window.HIN.wp&&!window.HIN.store);
const canCook=r=>r.in.every(([id,n])=>(pack[id]||0)>=n);
const inText=r=>r.in.map(([id,n])=>(n>1?n+'× ':'')+BYID[id].n.toLowerCase()).join(' + ');
function kitchenHTML(){if(!inKitchen())return'<div style="margin-top:12px;font-size:12px;opacity:.8">👨‍🍳 Cook hot meals from groceries in the kitchen of a house you own (open the fridge).</div>';
 return'<div style="margin:14px 0 4px;font-size:12px;letter-spacing:2px;color:#a9d8b8;font-weight:900">👨‍🍳 KITCHEN</div><div style="font-size:12px;opacity:.85;margin-bottom:4px">Buy ingredients at a grocery store. A cooked meal restores more than the same food raw.</div>'
  +ITEMS.filter(i=>i.in).map(r=>'<div class="srow"><span class="si">'+r.e+'</span><span class="sn">'+esc(r.n)+' <small>🍞+'+r.f+' '+(r.w?'💧+'+r.w+' ':'')+'<br>needs '+esc(inText(r))+'</small></span><button data-cook="'+r.id+'"'+(canCook(r)?'':' style="opacity:.45"')+'>Cook</button></div>').join('')}
function cook(id){load();const r=BYID[id];if(!r||!r.in)return;
 if(!inKitchen()){say('Cook in the kitchen of a house you own');return}
 if(!canCook(r)){say('You need '+inText(r)+' in your pack. Grocery stores sell ingredients.');return}
 r.in.forEach(([i,n])=>{pack[i]-=n;if(pack[i]<=0)delete pack[i]});pack[r.id]=(pack[r.id]||0)+1;save();
 try{gcSfx('click')}catch(e){}
 ae('stat','meals_cooked',1);
 try{let a=JSON.parse(localStorage.getItem(kCook())||'[]');if(!Array.isArray(a))a=[];if(!a.includes(r.id)){a.push(r.id);localStorage.setItem(kCook(),JSON.stringify(a));if(window.cpDirty)window.cpDirty()}ae('max','recipes_made',a.length)}catch(e){}
 say('You cook '+r.n.toLowerCase()+'. It is in your pack.');packRender()}
function use(id){load();const i=BYID[id];if(!i||!(pack[id]>0))return;
 if(i.ing){say('Cook this in the kitchen of a house you own');return}
 const needF=i.f>=i.w,cur=i.en?Math.min(needF?N.food:N.water,N.energy):(needF?N.food:N.water);
 if(cur>=95){say(needF?'You are not hungry right now':'You are not thirsty right now');return}
 pack[id]--;if(!pack[id])delete pack[id];
 N.food=clamp(N.food+i.f,0,100);N.water=clamp(N.water+i.w,0,100);N.energy=clamp(N.energy+(i.en||0),0,100);save();needsUI();
 try{gcSfx('click')}catch(e){}
 say((i.w>i.f?'You drink ':'You eat ')+i.n.toLowerCase()+'. Food '+Math.round(N.food)+'%, water '+Math.round(N.water)+'%'+(i.en?', energy '+Math.round(N.energy)+'%':''));
 if(i.id==='coffee')ae('stat','coffees',1);
 ae('stat',i.w>i.f?'drinks_drunk':'meals_eaten',1);packRender()}
pk.addEventListener('click',e=>{if(e.target===pk||e.target.hasAttribute('data-x')){pk.style.display='none';return}if(e.target.closest('[data-quick]')){quick();return}const ck=e.target.closest('[data-cook]');if(ck){cook(ck.dataset.cook);return}const b=e.target.closest('[data-use]');if(b)use(b.dataset.use)});
window.gcFeedAll=(f,w)=>{load();N.food=clamp(N.food+f,0,100);N.water=clamp(N.water+w,0,100);save();needsUI()};
window.gcEnergyAdd=n=>{load();N.energy=clamp(N.energy+n,0,100);save();needsUI()};
window.gcEnergyGet=()=>{load();return N.energy}; // v168: the bicycle reads your energy
window.gcLeisure=n=>{try{gcEnergyAdd(n);achEvent('stat','leisure',1)}catch(e){}};
window.gcRest=()=>{load();N.energy=100;save();needsUI();ae('stat','rests',1)};
window.gcPack=()=>{packRender();pk.style.display='flex'};
// v69: give food or water from the pack to someone in need (see the NPC block and the "people in need" block)
const giveList=k=>ITEMS.filter(i=>pack[i.id]>0&&!i.en&&(k==='food'?(i.f>0&&i.f>=i.w):i.w>i.f)).sort((a,b)=>k==='food'?a.f-b.f:a.w-b.w);
window.gcPackHas=k=>{load();return giveList(k).length>0};
window.gcPackGive=k=>{load();const l=giveList(k);if(!l.length)return null;const i=l[0];pack[i.id]--;if(!pack[i.id])delete pack[i.id];save();return i};
window.gcPackAdd=(id,n)=>{load();pack[id]=(pack[id]||0)+(n||1);save()};window.gcPackGet=id=>{load();return pack[id]||0};window.gcPackTake=id=>{load();if(!pack[id])return false;pack[id]--;if(!pack[id])delete pack[id];save();return true};

// ---------- shop panel ----------
const sp=document.createElement('div');sp.id='shopPop';sp.className='pop';sp.innerHTML='<div class="popCard"><h2><span id="shopTitle">Grocery</span> <button class="x" data-x>Close</button></h2><div id="shopBody"></div></div>';document.body.appendChild(sp);
let tab='all',storeName='Grocery store';const sold=()=>ITEMS.filter(i=>!i.h&&(kind==='groc'||i.c));
let cart={},receipt='';
function shopRender(){load();if(receipt){$('shopTitle').textContent='🧾 '+storeName;$('shopBody').innerHTML=receipt;return}
 const list=sold().filter(i=>tab==='all'||i.d===tab);
 const tb=['all','food','drinks'].map(t=>'<button data-tab="'+t+'"'+(t===tab?' class="on"':'')+'>'+({all:'All',food:'Food',drinks:'Drinks & water'})[t]+'</button>').join('');
 $('shopTitle').textContent='🛒 '+storeName;
 $('shopBody').innerHTML=saleBanner()+priceNote()+'<div style="font-size:13px;margin-bottom:8px">Wallet <b>$'+funds().toLocaleString()+'</b> &nbsp; 🍞 '+Math.round(N.food)+'% &nbsp; 💧 '+Math.round(N.water)+'%</div><div class="stabs">'+tb+'</div>'
  +list.map(i=>'<div class="srow"><span class="si">'+i.e+'</span><span class="sn">'+esc(i.n)+' <small>'+(i.f?'🍞+'+i.f+' ':'')+(i.w?'💧+'+i.w+' ':'')+(i.en?'🔋+'+i.en:'')+(pack[i.id]?' · you have '+pack[i.id]:'')+(cart[i.id]?' · in basket '+cart[i.id]:'')+'</small>'+(isSpec(i)?'<br><small style="color:#ffd27a;font-weight:800">⭐ Weekly special: 25% off</small>':'')+'</span><button data-buy="'+i.id+'"'+(funds()<pr(i)?' style="opacity:.5"':'')+'>'+(onSale()&&pr(i)<i.p?'<s style="opacity:.6">$'+i.p+'</s> ':'')+'$'+pr(i)+'</button></div>').join('')
  +basketHTML()+'<div style="margin-top:10px"><button class="x" data-pack>🎒 Open pack to eat or drink</button> <button class="x" data-chat>💬 Chat with the cashier</button></div>'}
// v73: shopping basket. The price buttons add to the basket; Pay checks out once and shows a receipt.
function addCart(id){const i=BYID[id];if(!i)return;cart[id]=(cart[id]||0)+1;try{gcSfx('click')}catch(e){}shopRender()}
const cartIds=()=>Object.keys(cart).filter(id=>cart[id]>0&&BYID[id]);
const cartTotal=()=>cartIds().reduce((t,id)=>t+pr(BYID[id])*cart[id],0);
// v157: pay by bank card (takes the money from your savings; no fee). Shown once you have any savings.
function cardBtn(tot){const b=window.gcAtm?gcAtm.bal():0;return b>0?'<button class="x" data-card'+(b<tot?' style="opacity:.55"':'')+'>🏦 Pay by card $'+tot+' <small>(savings $'+b.toLocaleString()+')</small></button> ':''}
function basketHTML(){const ids=cartIds();if(!ids.length)return'<div style="margin-top:10px;font-size:12px;opacity:.8">🧺 Tap a price to put it in your basket, then pay once.</div>';
 const tot=cartTotal(),n=ids.reduce((t,id)=>t+cart[id],0);
 return'<div style="margin-top:10px;background:#0004;border-radius:10px;padding:8px 10px"><div style="font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">🧺 BASKET ('+n+')</div>'
  +ids.map(id=>{const i=BYID[id];return'<div class="srow" style="margin:3px 0"><span class="sn" style="font-size:13px">'+i.e+' '+esc(i.n)+' ×'+cart[id]+'</span><span style="font-size:13px">$'+pr(i)*cart[id]+'</span><button data-rem="'+id+'" style="min-width:36px;padding:6px 10px;min-height:32px;background:#7a3b1b">−</button></div>'}).join('')
  +'<div style="display:flex;justify-content:space-between;font-weight:900;margin:6px 0"><span>Total</span><span>$'+tot+'</span></div><button class="x" data-pay'+(funds()<tot?' style="opacity:.55"':'')+'>💵 Pay cash $'+tot+'</button> '+cardBtn(tot)+'<button class="x" data-clear>Empty basket</button></div>'}
function payCart(card){load();const ids=cartIds();if(!ids.length)return;const tot=cartTotal();
 if(card){if(!window.gcAtm||gcAtm.bal()<tot){say('Not enough in savings for the card: your basket costs $'+tot);return}if(!gcAtm.pay(tot))return}
 else if(funds()<tot){say('Not enough money: your basket costs $'+tot+', you have $'+funds());return}
 let cnt=0,disc=0,spec=0;const lines=ids.map(id=>{const i=BYID[id],q=cart[id],c=pr(i);cnt+=q;if(c<i.p)disc+=q;if(isSpec(i))spec+=q;pack[id]=(pack[id]||0)+q;
  return'<div style="display:flex;justify-content:space-between;font-size:13px;padding:2px 0"><span>'+i.e+' '+esc(i.n)+' ×'+q+(isSpec(i)?' ⭐':'')+'</span><span>$'+c*q+'</span></div>'}).join('');
 if(!card)setFunds(-tot);save();try{gcSfx('cash')}catch(e){}
 if(card)ae('stat','card_payments',1);
 ae('stat','groceries_bought',cnt);ae('stat','grocery_spent',tot);ae('stat','baskets_paid',1);ae('max','basket_items',cnt);if(disc)ae('stat','sale_buys',disc);if(Math.abs(shopMul()-1)>=.05)ae('stat','abroad_baskets',1);if(spec)ae('stat','special_buys',spec);
 const d=new Date();
 receipt='<div style="font-family:monospace;background:#f3efe2;color:#222;border-radius:6px;padding:12px"><div style="text-align:center;font-weight:900">'+esc(storeName)+'</div><div style="text-align:center;font-size:11px;margin-bottom:6px">'+d.toLocaleDateString()+' '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'</div>'+lines
  +(onSale()?'<div style="font-size:12px;margin-top:4px">🏷️ Holiday sale: 20% off ('+esc(holName())+')</div>':'')+'<div style="border-top:1px dashed #555;margin-top:6px;padding-top:4px;display:flex;justify-content:space-between;font-weight:900"><span>TOTAL ('+cnt+' items)</span><span>$'+tot+'</span></div><div style="font-size:12px;margin-top:2px">'+(card?'🏦 Paid by card · savings left: $'+gcAtm.bal().toLocaleString():'Wallet left: $'+funds())+'</div><div style="text-align:center;font-size:12px;margin-top:8px">Thank you! God bless you.</div></div><div style="margin-top:10px"><button class="x" data-cont>🛒 Keep shopping</button> <button class="x" data-pack>🎒 Open pack</button></div>';
 cart={};say((card?'Paid by card: $':'Paid $')+tot+' for '+cnt+' item'+(cnt>1?'s':''));shopRender()}
sp.addEventListener('click',e=>{if(e.target===sp||e.target.hasAttribute('data-x')){sp.style.display='none';cart={};receipt='';return}
 const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;shopRender();return}
 const b=e.target.closest('[data-buy]');if(b){addCart(b.dataset.buy);return}
 const rm=e.target.closest('[data-rem]');if(rm){const id=rm.dataset.rem;if(cart[id]>1)cart[id]--;else delete cart[id];shopRender();return}
 if(e.target.closest('[data-card]')){payCart(true);return}
 if(e.target.closest('[data-pay]')){payCart();return}
 if(e.target.closest('[data-clear]')){cart={};shopRender();return}
 if(e.target.closest('[data-cont]')){receipt='';shopRender();return}
 if(e.target.closest('[data-chat]')){if(window.gcCashierChat)window.gcCashierChat(storeName);return}
 if(e.target.closest('[data-pack]')){sp.style.display='none';window.gcPack()}});
function openShop(dept){if(kind==='bank'){openBank();return}cart={};receipt='';tab=dept==='food'||dept==='drinks'?dept:'all';shopRender();sp.style.display='flex'}
{const st=document.createElement('style');st.textContent='.srow{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:14px}.srow .si{font-size:24px;width:30px;text-align:center}.srow .sn{flex:1;min-width:0;font-weight:700}.srow small{font-weight:500;opacity:.85;font-size:11px}.srow button{border:0;border-radius:8px;padding:9px 14px;background:#287b4b;color:#fff;font-weight:800;min-width:64px;min-height:40px}.stabs{display:flex;gap:6px;margin-bottom:6px}.stabs button{flex:1;border:1px solid #ffffff44;border-radius:8px;padding:8px 4px;background:#263d34;color:#fff;font-weight:800;font-size:12px}.stabs button.on{background:#35664d;border-color:#a9d8b8}';document.head.appendChild(st)}

// ---------- bank account (v50) ----------
// A savings account that is safe in the bank and earns interest: BANK_RATE per real day (up to BANK_DAYS days are paid at once). Saved per account or guest (gc_bank_...).
const BANK_RATE=.001,BANK_CAP=50000,BANK_DAYS=14, // v126 economy: 0.1% a day on the first $50,000 (was 0.5% a day on everything)
kBank=()=>'gc_bank_'+uid();
let bk={bal:0,day:'',earned:0},bkFor='';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function bkLoad(){const u=uid();if(u===bkFor)return;bkFor=u;try{const o=JSON.parse(localStorage.getItem(kBank())||'null');bk=o&&typeof o.bal==='number'?{bal:o.bal,day:o.day||'',earned:o.earned||0}:{bal:0,day:'',earned:0}}catch(e){bk={bal:0,day:'',earned:0}}}
function bkSave(){try{localStorage.setItem(kBank(),JSON.stringify(bk))}catch(e){}}
function bkInterest(){bkLoad();const t=today();if(!bk.day){bk.day=t;bkSave();return 0}if(bk.day===t)return 0;
 const days=clamp(Math.round((new Date(t+'T12:00:00')-new Date(bk.day+'T12:00:00'))/864e5),0,BANK_DAYS);bk.day=t;
 if(days<1||bk.bal<1){bkSave();return 0}const g=Math.min(bk.bal,BANK_CAP)*(Math.pow(1+BANK_RATE,days)-1),nb=bk.bal+g;bk.bal=nb;bk.earned=(bk.earned||0)+g;bkSave();
 const gi=Math.floor(g);if(gi>0)ae('stat','bank_interest',gi);return g}
const bp=document.createElement('div');bp.id='bankPop';bp.className='pop';bp.innerHTML='<div class="popCard"><h2><span id="bankTitle">🏦 Bank</span> <button class="x" data-x>Close</button></h2><div id="bankBody"></div></div>';document.body.appendChild(bp);
let bankNote='',budT=0;
// v74: loans and credit score. One loan at a time, 8% in total interest, paid in 4 weekly installments collected when you visit the bank (wallet first, then savings).
// A paid installment gives +10 credit, a missed one -25 and a $5 fee, paying the loan off +30. The score (300 to 850, starts at 600) sets how much you can borrow. Saved in gc_loan_<id>.
const LOAN_OPTS=[100,250,500,1000,2500,5000],LOAN_RATE=.08,LOAN_WEEKS=4,LOAN_FEE=5,kLoan=()=>'gc_loan_'+uid();
let ln={bal:0,inst:0,last:'',score:600,left:0},lnFor='';
function lnLoad(){const u=uid();if(u===lnFor)return;lnFor=u;try{const o=JSON.parse(localStorage.getItem(kLoan())||'null');ln=o&&typeof o.score==='number'?{bal:o.bal||0,inst:o.inst||0,last:o.last||'',score:clamp(Math.round(o.score),300,850),left:o.left||0}:{bal:0,inst:0,last:'',score:600,left:0}}catch(e){ln={bal:0,inst:0,last:'',score:600,left:0}}}
function lnSave(){try{localStorage.setItem(kLoan(),JSON.stringify(ln));if(window.cpDirty)window.cpDirty()}catch(e){}}
const maxLoan=()=>clamp(Math.round((100+(ln.score-300)/550*4900)/50)*50,100,5000);
const scoreName=v=>v<580?'Poor':v<670?'Fair':v<740?'Good':v<800?'Very good':'Excellent';
function setScore(d){ln.score=clamp(ln.score+d,300,850);ae('max','credit_max',ln.score)}
function lnTake(x){bkLoad();if(funds()+Math.floor(bk.bal)<x)return false;let r=x;const w=Math.min(funds(),r);if(w>0){setFunds(-w);r-=w}if(r>0){bk.bal-=r;bkSave()}return true}
function lnDone(){if(ln.bal<=0){ln.bal=0;ln.inst=0;ln.left=0;setScore(30);ae('stat','loans_repaid',1);return true}return false}
function loanProcess(){lnLoad();if(ln.bal<=0||!ln.last)return'';const t=today(),days=Math.round((new Date(t+'T12:00:00')-new Date(ln.last+'T12:00:00'))/864e5),wk=clamp(Math.floor(days/7),0,8);if(wk<1)return'';
 let paid=0,missed=0;for(let i=0;i<wk&&ln.bal>0;i++){const x=Math.min(ln.inst,ln.bal);if(lnTake(x)){ln.bal-=x;paid+=x;setScore(10);ae('stat','loan_ontime',1);if(ln.left>0)ln.left--}else{ln.bal+=LOAN_FEE;missed++;setScore(-25)}}
 ln.last=t;const fin=lnDone();lnSave();
 return (paid?'Loan payment sent: $'+paid.toLocaleString()+(fin?'. Your loan is paid off!':'. You still owe $'+ln.bal.toLocaleString()+'.'):'')+(missed?(paid?' ':'')+'Missed '+missed+' loan payment'+(missed>1?'s':'')+': not enough money. A $'+LOAN_FEE+' fee was added and your credit score dropped.':'')}
function loanHTML(){lnLoad();ae('max','credit_max',ln.score);const h='<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">LOANS AND CREDIT SCORE</div><div style="font-size:13px">Credit score <b>'+ln.score+'</b> ('+scoreName(ln.score)+') &nbsp;·&nbsp; you can borrow up to <b>$'+maxLoan().toLocaleString()+'</b></div>';
 if(ln.bal>0){const days=Math.round((new Date(today()+'T12:00:00')-new Date(ln.last+'T12:00:00'))/864e5),due=Math.max(0,7-days),x=Math.min(ln.inst,ln.bal);
  return h+'<div style="font-size:13px;margin:6px 0">You owe <b>$'+ln.bal.toLocaleString()+'</b> &nbsp;·&nbsp; $'+ln.inst+' a week &nbsp;·&nbsp; next payment '+(due?'in '+due+(due===1?' day':' days'):'is due on your next bank visit')+'</div><div class="stabs"><button data-lpay>Pay $'+x+' now</button><button data-lall>Pay off $'+ln.bal.toLocaleString()+'</button></div>'}
 return h+'<div class="stabs">'+LOAN_OPTS.map(a=>'<button data-lb="'+a+'"'+(a>maxLoan()?' style="opacity:.45"':'')+'>$'+a+'</button>').join('')+'</div><div style="font-size:12px;opacity:.8;margin-top:4px">Borrow now (8% interest in all, paid in 4 weekly payments from your wallet or savings). Pay on time to raise your score and borrow more.</div>'}
bp.addEventListener('click',e=>{const lb=e.target.closest('[data-lb]'),lp=e.target.closest('[data-lpay]'),la=e.target.closest('[data-lall]');if(!lb&&!lp&&!la)return;lnLoad();
 if(lb){const a=+lb.dataset.lb;if(ln.bal>0)bankNote='Pay off your current loan first.';else if(a>maxLoan())bankNote='Your credit score allows up to $'+maxLoan().toLocaleString()+' for now.';
  else{const tot=Math.round(a*(1+LOAN_RATE));ln.bal=tot;ln.left=LOAN_WEEKS;ln.inst=Math.ceil(tot/LOAN_WEEKS);ln.last=today();lnSave();setFunds(a);ae('stat','loans_taken',1);try{gcSfx('cash')}catch(er){}bankNote='Loan approved: $'+a.toLocaleString()+' is in your wallet. You owe $'+tot.toLocaleString()+': $'+ln.inst+' a week for '+LOAN_WEEKS+' weeks.'}}
 else if(ln.bal>0){const x=lp?Math.min(ln.inst,ln.bal):ln.bal;if(!lnTake(x))bankNote='Not enough money (wallet and savings) to pay $'+x.toLocaleString()+'.';else{ln.bal-=x;const fin=lnDone();lnSave();try{gcSfx('cash')}catch(er){}bankNote=fin?'Loan paid off! Your credit score went up.':'Paid $'+x.toLocaleString()+'. You still owe $'+ln.bal.toLocaleString()+'.'}}
 bankRender()});
// v73: full budget screen. Lifetime income from jobs and spending by category, read from the achievement counters (gcStat); missionary support from the giving record.
function budgetHTML(){const g=k=>window.gcStat?Math.round(gcStat(k)):0;gvLoad();
 const rows=[['🛒 Groceries',g('grocery_spent')],['⛽ Gas',g('gas_spent')],['🚓 Fines',g('fines_paid')],['🛏️ Hotels and motels',g('hotel_spent')],['🔧 Garage',g('garage_spent')],['🏠 Houses',g('house_spent')],['🏪 Business (buying, upgrades, staff)',g('biz_spent')],['⛪ Offerings ($25 each)',g('offerings_given')*25],['🌍 Missionary support',gv.total||0]];
 const tot=rows.reduce((t,r)=>t+r[1],0),inc=g('job_earn'),oth=g('bank_interest')+g('house_sale_inc'),t=Date.now();if(t-budT>60000){budT=t;ae('stat','budget_views',1)}
 return(window.gcLedgerHTML?gcLedgerHTML():'')+'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">FULL BUDGET (SINCE YOU STARTED)</div><div style="font-size:13px;margin-bottom:4px">Income <b>$'+(inc+oth).toLocaleString()+'</b> (jobs $'+inc.toLocaleString()+' · bank interest $'+g('bank_interest').toLocaleString()+' · house sales $'+g('house_sale_inc').toLocaleString()+') &nbsp;·&nbsp; Spending <b>$'+tot.toLocaleString()+'</b> &nbsp;·&nbsp; '+((inc+oth)>=tot?'Ahead by':'Behind by')+' <b>$'+Math.abs(inc+oth-tot).toLocaleString()+'</b></div>'
  +rows.map(r=>{const pc=tot?Math.round(r[1]/tot*100):0;return'<div style="font-size:12px;margin:3px 0"><div style="display:flex;justify-content:space-between"><span>'+r[0]+'</span><span>$'+r[1].toLocaleString()+' · '+pc+'%</span></div><div style="height:6px;background:#0006;border-radius:3px"><div style="height:6px;width:'+pc+'%;background:#8fc7a1;border-radius:3px"></div></div></div>'}).join('')+spHtml()}
function bankRender(){bkLoad();const bal=Math.floor(bk.bal),w=funds(),amts=[10,50,100,500];ae('max','net_worth',w+bal);
 $('bankTitle').textContent='🏦 '+storeName;
 const row=(lab,attr,list,have)=>'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">'+lab+'</div><div class="stabs">'+list.map(a=>'<button '+attr+'="'+a+'"'+(a!=='all'&&a>have?' style="opacity:.45"':'')+'>'+(a==='all'?'All':'$'+a)+'</button>').join('')+'</div>';
 $('bankBody').innerHTML=(bankNote?'<div style="background:#2b5240;border-radius:8px;padding:8px;margin-bottom:8px;font-size:13px">'+bankNote+'</div>':'')
  +'<div style="font-size:13px">Savings balance</div><div style="font-size:28px;font-weight:900;margin:2px 0 4px">$'+bal.toLocaleString()+'</div><div style="font-size:13px;opacity:.9">Wallet $'+w.toLocaleString()+' &nbsp; · &nbsp; Interest '+(BANK_RATE*100)+'% per day on the first $'+BANK_CAP.toLocaleString()+'</div>'
  +row('DEPOSIT','data-dep',amts.concat('all'),w)+row('WITHDRAW','data-wd',amts.concat('all'),bal)
  +(gvLoad(),'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">BUDGET</div><div style="font-size:13px;line-height:1.5">Net worth <b>$'+(w+bal).toLocaleString()+'</b> &nbsp;·&nbsp; Interest earned <b>$'+Math.floor(bk.earned||0).toLocaleString()+'</b> &nbsp;·&nbsp; Given to missionary <b>$'+gv.total.toLocaleString()+'</b></div>'+budgetHTML()+loanHTML()+'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">SUPPORT A MISSIONARY (PER WEEK, FROM SAVINGS)</div><div class="stabs">'+GIVE_OPTS.map(a=>'<button data-give="'+a+'"'+(gv.amt===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div><div style="font-size:12px;opacity:.85">Given so far: $'+gv.total.toLocaleString()+'</div>'+cgHtml())}
// ---------- v64: automatic church giving and a monthly giving goal ----------
// Church giving: CG_OPTS dollars per week from savings, split between the churches you joined (paid per full 7 days since the last bank visit, up to GIVE_WEEKS at once). Saved as gc_cgive_<id> = {amt,last,total}.
// Giving goal: gc_goal_<id> = {goal,m,given,hit}; counts missionary support, church giving and the $25 offerings given at church, for the current calendar month.
const CG_OPTS=[0,10,25,50],GOAL_OPTS=[0,100,250,500,1000];
let cg={amt:0,last:'',total:0},cgFor='',gl={goal:0,m:'',given:0,hit:0},glFor='';
const kCg=()=>'gc_cgive_'+uid(),kGl=()=>'gc_goal_'+uid(),monthOf=()=>today().slice(0,7);
function cgLoad(){const u=uid();if(u===cgFor)return;cgFor=u;try{const o=JSON.parse(localStorage.getItem(kCg())||'null');cg=o&&typeof o.amt==='number'?{amt:o.amt,last:o.last||'',total:o.total||0}:{amt:0,last:'',total:0}}catch(e){cg={amt:0,last:'',total:0}}}
function cgSave(){try{localStorage.setItem(kCg(),JSON.stringify(cg))}catch(e){}}
function glLoad(){const u=uid();if(u!==glFor){glFor=u;try{const o=JSON.parse(localStorage.getItem(kGl())||'null');gl=o&&typeof o.goal==='number'?{goal:o.goal,m:o.m||'',given:o.given||0,hit:o.hit||0}:{goal:0,m:'',given:0,hit:0}}catch(e){gl={goal:0,m:'',given:0,hit:0}}}
 if(gl.m!==monthOf()){gl.m=monthOf();gl.given=0;gl.hit=0}}
function glSave(){try{localStorage.setItem(kGl(),JSON.stringify(gl))}catch(e){}}
// ---------- v151: monthly spending goal ----------
// Counts personal spending (groceries, gas, fines, hotels, garage, houses, business) from the achievement counters, starting when the goal is set (and again each calendar month). Giving is never counted as spending. Saved as gc_spend_<id> = {goal,m,base,hit,w,o}.
const SP_OPTS=[0,250,500,1000,2500],kSp=()=>'gc_spend_'+uid();let spg={goal:0,m:'',base:0,hit:0,w:0,o:0},spFor=null;
function spTotal(){const g=k=>window.gcStat?Math.round(gcStat(k)):0;return g('grocery_spent')+g('gas_spent')+g('fines_paid')+g('hotel_spent')+g('garage_spent')+g('house_spent')+g('biz_spent')}
function spSave(){try{localStorage.setItem(kSp(),JSON.stringify(spg))}catch(e){}}
function spNext(m){const a=m.split('-'),d=new Date(+a[0],+a[1],1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function spLoad(){const u=uid();if(u!==spFor){spFor=u;try{const o=JSON.parse(localStorage.getItem(kSp())||'null');spg=o&&typeof o.goal==='number'?{goal:o.goal,m:o.m||'',base:o.base||0,hit:o.hit||0,w:o.w||0,o:o.o||0}:{goal:0,m:'',base:spTotal(),hit:0,w:0,o:0}}catch(e){spg={goal:0,m:'',base:spTotal(),hit:0,w:0,o:0}}}
 if(spg.m!==monthOf()){if(spg.m&&spg.goal&&spNext(spg.m)===monthOf()&&spTotal()-spg.base<=spg.goal){ae('stat','spend_goal_met',1);try{say('Last month you stayed under your spending goal. Well done!')}catch(e){}}spg.m=monthOf();spg.base=spTotal();spg.w=0;spg.o=0;spSave()}}
function spHtml(){spLoad();const lab='<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">MONTHLY SPENDING GOAL</div>',used=Math.max(0,spTotal()-spg.base),pc=spg.goal?Math.min(100,Math.round(used*100/spg.goal)):0,over=spg.goal&&used>spg.goal;
 return lab+'<div class="stabs">'+SP_OPTS.map(a=>'<button data-spg="'+a+'"'+(spg.goal===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div>'
 +(spg.goal?'<div style="height:12px;border-radius:6px;background:#0007;border:1px solid #fff4;overflow:hidden;margin:6px 0 3px"><div style="height:100%;width:'+pc+'%;background:'+(over?'#c0392b':pc>=80?'#d98a1c':'#4a90d9')+'"></div></div><div style="font-size:12px;opacity:.9">$'+used.toLocaleString()+' of $'+spg.goal.toLocaleString()+' spent this month ('+Math.round(used*100/spg.goal)+'%)'+(over?' &nbsp;⚠ Over your goal':'')+'</div>':'<div style="font-size:12px;opacity:.85">Set a limit for what you spend this month on food, gas, fines, hotels, repairs, houses and business. Giving does not count.</div>')}
setInterval(()=>{try{spLoad();if(!spg.goal)return;const u=spTotal()-spg.base;if(!spg.o&&u>spg.goal){spg.o=1;spg.w=1;spSave();say('⚠ You are over your monthly spending goal of $'+spg.goal+'.')}else if(!spg.w&&u>=spg.goal*.8){spg.w=1;spSave();say('💸 You have used 80% of your monthly spending goal ($'+u+' of $'+spg.goal+').')}}catch(e){}},4000);
window.gcGiveLog=function(n){glLoad();if(!(n>0))return;gl.given+=n;if(gl.goal&&!gl.hit&&gl.given>=gl.goal){gl.hit=1;ae('stat','goal_met',1);try{say('Giving goal reached for this month: $'+gl.goal+'. Well done!')}catch(e){}}glSave()};
function cgProcess(){cgLoad();if(!cg.amt||!cg.last)return'';const t=today(),days=Math.round((new Date(t+'T12:00:00')-new Date(cg.last+'T12:00:00'))/864e5),wk=clamp(Math.floor(days/7),0,GIVE_WEEKS);if(wk<1)return'';
 const n=window.gcChurchCount?gcChurchCount():0;if(!n)return'Your weekly church giving is waiting: join a church first.';
 bkLoad();let paid=0;for(let i=0;i<wk;i++){if(bk.bal>=cg.amt){bk.bal-=cg.amt;paid+=cg.amt}}cg.last=t;
 if(paid<1){cgSave();return'Your church giving could not be sent: not enough savings.'}
 gcChurchGive(paid);cg.total+=paid;bkSave();cgSave();ae('stat','church_autogive',paid);gcGiveLog(paid);return'Your church giving of $'+paid+' was sent from your savings to '+n+(n>1?' churches.':' church.')}
function cgHtml(){cgLoad();glLoad();const lab=t=>'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">'+t+'</div>',pct=gl.goal?Math.min(100,Math.round(gl.given*100/gl.goal)):0;
 return lab('GIVE TO YOUR CHURCH (PER WEEK, FROM SAVINGS)')+'<div class="stabs">'+CG_OPTS.map(a=>'<button data-cgive="'+a+'"'+(cg.amt===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div><div style="font-size:12px;opacity:.85">Split between the churches you joined. Given so far: $'+cg.total.toLocaleString()+'</div>'
 +lab('MONTHLY GIVING GOAL')+'<div class="stabs">'+GOAL_OPTS.map(a=>'<button data-goal="'+a+'"'+(gl.goal===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div>'
 +(gl.goal?'<div style="height:12px;border-radius:6px;background:#0007;border:1px solid #fff4;overflow:hidden;margin:6px 0 3px"><div style="height:100%;width:'+pct+'%;background:#4a90d9"></div></div><div style="font-size:12px;opacity:.9">$'+Math.floor(gl.given).toLocaleString()+' of $'+gl.goal.toLocaleString()+' given this month ('+pct+'%)'+(gl.hit?' &nbsp;✔ Goal reached':'')+'</div>':'<div style="font-size:12px;opacity:.85">Set a goal for missionary support, church giving and offerings this month.</div>')}
// ---------- support a missionary (v55) ----------
// Weekly giving from savings. Payments (one per full 7 days since the last bank visit, up to GIVE_WEEKS at once) are made when the bank is opened. Saved per account or guest (gc_give_...).
const GIVE_OPTS=[0,10,25,50],GIVE_WEEKS=4,kGive=()=>'gc_give_'+uid();
let gv={amt:0,last:'',total:0},gvFor='';
const LETTERS=['A letter from Pastor Daniel in Kenya: "Thank you. Your gift bought Bibles for three new village groups."','A letter from Maria in Peru: "The children\'s class doubled this month. We could not do it without you."','A letter from Joon in South Korea: "We started a Tuesday prayer night. Please keep praying for our neighbors."','A letter from Grace in Uganda: "The well is finished. People walk less than five minutes for clean water now."','A letter from Samuel in the Philippines: "A whole family joined church this week. Your support helped make room for them."','A letter from Anna in Poland: "We rented a small hall for Sunday services. It is almost full."','A letter from David in Ethiopia: "Three young men are learning to teach. Thank you for standing with us."','A letter from Lucia in Chile: "We visited every house on our street this month. Many doors opened."'];
function gvLoad(){const u=uid();if(u===gvFor)return;gvFor=u;try{const o=JSON.parse(localStorage.getItem(kGive())||'null');gv=o&&typeof o.amt==='number'?{amt:o.amt,last:o.last||'',total:o.total||0}:{amt:0,last:'',total:0}}catch(e){gv={amt:0,last:'',total:0}}}
function gvSave(){try{localStorage.setItem(kGive(),JSON.stringify(gv))}catch(e){}}
function gvProcess(){gvLoad();if(!gv.amt||!gv.last)return'';const t=today(),days=Math.round((new Date(t+'T12:00:00')-new Date(gv.last+'T12:00:00'))/864e5),wk=clamp(Math.floor(days/7),0,GIVE_WEEKS);if(wk<1)return'';
 bkLoad();let paid=0;for(let i=0;i<wk;i++){if(bk.bal>=gv.amt){bk.bal-=gv.amt;paid+=gv.amt}}gv.last=t;
 if(paid<1){gvSave();return'Your missionary support could not be sent: not enough savings.'}
 gv.total+=paid;bkSave();gvSave();ae('stat','missionary_given',paid);gcGiveLog(paid);ae('stat','letters_read',1);return'Your missionary support of $'+paid+' was sent from your savings.<br><i>'+LETTERS[gv.total%LETTERS.length]+'</i>'}
function bankDo(kind_,a){bkLoad();let n=a==='all'?(kind_==='dep'?funds():Math.floor(bk.bal)):+a;bankNote='';
 if(kind_==='dep'){n=Math.min(n,funds());if(n<1){say('You have no money in your wallet to deposit');bankRender();return}setFunds(-n);bk.bal+=n;ae('stat','bank_deposits',1);bankNote='Deposited $'+n.toLocaleString()}
 else{n=Math.min(n,Math.floor(bk.bal));if(n<1){say('Your savings balance is empty');bankRender();return}bk.bal-=n;setFunds(n);bankNote='Withdrew $'+n.toLocaleString()}
 bkSave();try{gcSfx('cash')}catch(e){}ae('max','bank_max',Math.floor(bk.bal));bankRender()}
// v154: cash machine access to the same savings (used by the ATM block)
window.gcAtm={pay:n=>{bkLoad();n=Math.floor(n);if(!(n>=1)||bk.bal<n)return false;bk.bal-=n;bkSave();return true},bal:()=>{bkLoad();return Math.floor(bk.bal)},dep:n=>{bkLoad();n=Math.min(Math.floor(n),funds());if(!(n>=1))return 0;setFunds(-n);bk.bal+=n;ae('stat','bank_deposits',1);bkSave();try{gcSfx('cash')}catch(e){}ae('max','bank_max',Math.floor(bk.bal));return n},wd:n=>{bkLoad();n=Math.min(Math.floor(n),Math.floor(bk.bal));if(!(n>=1))return 0;bk.bal-=n;setFunds(n);bkSave();try{gcSfx('cash')}catch(e){}return n}};
bp.addEventListener('click',e=>{if(e.target===bp||e.target.hasAttribute('data-x')){bp.style.display='none';return}const d=e.target.closest('[data-dep]'),w=e.target.closest('[data-wd]');const g3=e.target.closest('[data-cgive]'),g4=e.target.closest('[data-goal]');
 const g5=e.target.closest('[data-spg]');if(g5){spLoad();const v=+g5.dataset.spg;if(v&&v!==spg.goal){spg.base=spTotal();spg.hit=0;spg.w=0;spg.o=0}spg.goal=v;spSave();try{gcSfx('click')}catch(e2){}if(v)ae('stat','spend_goal_set',1);bankNote=v?'Monthly spending goal set to $'+v+'. Spending is counted from now.':'Spending goal turned off';bankRender();return}
 if(g3){cgLoad();cg.amt=+g3.dataset.cgive;if(cg.amt)cg.last=today();cgSave();try{gcSfx('click')}catch(e2){}bankNote=cg.amt?'Weekly church giving set to $'+cg.amt+'. It is sent from your savings to the churches you joined for each full week when you visit the bank (up to '+GIVE_WEEKS+' weeks at a time).'+((window.gcChurchCount&&gcChurchCount())?'':' You have not joined a church yet.'):'Church giving turned off';bankRender();return}
 if(g4){glLoad();gl.goal=+g4.dataset.goal;gl.hit=(gl.goal&&gl.given>=gl.goal)?1:0;glSave();try{gcSfx('click')}catch(e2){}if(gl.goal)ae('stat','goal_set',1);bankNote=gl.goal?'Monthly giving goal set to $'+gl.goal+'.':'Giving goal turned off';bankRender();return}
 const g2=e.target.closest('[data-give]');if(g2){gvLoad();gv.amt=+g2.dataset.give;if(gv.amt)gv.last=today();gvSave();try{gcSfx('click')}catch(e2){}bankNote=gv.amt?'Weekly missionary support set to $'+gv.amt+'. It is sent from your savings for each full week when you visit the bank (up to '+GIVE_WEEKS+' weeks at a time).':'Missionary support turned off';bankRender();return}
 if(d)bankDo('dep',d.dataset.dep);else if(w)bankDo('wd',w.dataset.wd)});
function openBank(){const g=bkInterest();bankNote=g>=1?'Interest paid since your last visit: $'+Math.floor(g).toLocaleString():'';const gm=gvProcess();if(gm)bankNote+=(bankNote?'<br>':'')+gm;const gc=cgProcess();if(gc)bankNote+=(bankNote?'<br>':'')+gc;const lp_=loanProcess();if(lp_)bankNote+=(bankNote?'<br>':'')+lp_;bankRender();bp.style.display='flex'}
// ---------- the building outside ----------
function distTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
function nearStore(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!HOURS[p.bk])continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=distTo(p,x,z);if(d<bd){bd=d;b=p}}});return b}

// ---------- the inside ----------
const FURN=[];let room=null,state=null,sx=[0];
const gC={},mC={};
const geo=(w,h,d)=>{const k=w+'|'+h+'|'+d;return gC[k]||(gC[k]=new THREE.BoxGeometry(w,h,d))};
const mt=(c,e)=>{const k=c+'|'+(e||0);return mC[k]||(mC[k]=new THREE.MeshLambertMaterial({color:c,emissive:e||0}))};
function box(g,w,h,d,x,y,z,c,e){const m=new THREE.Mesh(geo(w,h,d),mt(c,e));m.position.set(SX+x,y,SZ+z);g.add(m);return m}
function solid(g,dept,w,h,d,x,z,c){box(g,w,h,d,x,h/2,z,c);FURN.push({dept,x:SX+x,z:SZ+z,w,d})}
function sign(g,text,x,y,z,w,col,ry){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const c=cv.getContext('2d');c.fillStyle=col||'#1f6f43';c.fillRect(0,0,512,96);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(4,4,504,88);c.fillStyle='#fff';c.font='bold 52px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,50);
 const t=new THREE.CanvasTexture(cv),m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(SX+x,y,SZ+z);m.rotation.y=ry||0;g.add(m);
 for(const dx of[-w*.4,w*.4])box(g,.04,H-y-.1,.04,x+dx,(H+y)/2,z,0x555555)}
const PAL=[0xd94a3a,0xf2c14e,0x3b82c4,0x4caf50,0x9a9a94,0xff8a3d,0x8e5bb5,0xc9a36a];
function stock(g,x0,x1,z,levels,pal,seed){let k=seed;for(let x=x0+.2;x<=x1-.2;x+=.36)for(const s of[-.2,.2])for(const y of levels){k=(k*1103515245+12345)>>>0;box(g,.24,.3,.28,x,y+.15,z+s,pal[(k>>8)%pal.length])}}
function gondola(g,x0,x1,z,pal,seed){const l=x1-x0,cx=(x0+x1)/2;box(g,l,.12,.9,cx,.06,z,0x555a60);box(g,l,2,.06,cx,1.06,z,0x888d93);
 for(const y of[.45,.95,1.45])box(g,l,.05,.9,cx,y,z,0xb8bcc2);box(g,l,.1,.9,cx,2.05,z,0x2e7d4f);box(g,.08,2,.9,x0,1.06,z,0x666b72);box(g,.08,2,.9,x1,1.06,z,0x666b72);
 stock(g,x0,x1,z,[.5,1,1.5],pal,seed);FURN.push({dept:'food',x:SX+cx,z:SZ+z,w:l,d:.9})}
function build(k){
 setDims(k);FURN.length=0;const g=new THREE.Group();
 // floor (checker), ceiling, walls
 {const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');c.fillStyle='#b4b2aa';c.fillRect(0,0,64,64);c.fillStyle='#9d9b94';c.fillRect(0,0,32,32);c.fillRect(32,32,32,32);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(W/2,D/2);t.magFilter=THREE.NearestFilter;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshLambertMaterial({map:t}));f.rotation.x=-Math.PI/2;f.position.set(SX,.01,SZ);g.add(f)}
 box(g,W,.2,D,0,-.1,0,0x888888);box(g,W,.2,D,0,H+.1,0,0xbdbdbc,0x2a2a28);
 const wc=0xbebbb6;
 box(g,W,H,.25,0,H/2,-HD-.125,wc);box(g,.25,H,D,-HW-.125,H/2,0,wc);box(g,.25,H,D,HW+.125,H/2,0,wc);
 // front wall: glass storefront either side of a 2.4 m doorway
 box(g,HW-1.2,.9,.25,-(HW+1.2)/2,.45,HD+.125,wc);box(g,HW-1.2,.9,.25,(HW+1.2)/2,.45,HD+.125,wc);
 box(g,HW-1.2,H-.9-.5,.2,-(HW+1.2)/2,.9+(H-1.4)/2,HD+.125,0xbfe4ff,0x4a7aa0);box(g,HW-1.2,H-.9-.5,.2,(HW+1.2)/2,.9+(H-1.4)/2,HD+.125,0xbfe4ff,0x4a7aa0);
 box(g,HW-1.2,.5,.25,-(HW+1.2)/2,H-.25,HD+.125,wc);box(g,HW-1.2,.5,.25,(HW+1.2)/2,H-.25,HD+.125,wc);box(g,2.4,H-2.5,.25,0,2.5+(H-2.5)/2,HD+.125,wc);
 box(g,2.6,.04,1.4,0,.03,HD-.8,0x2b2b2e); // entrance mat
 // ceiling light strips
 for(const lz of[-D*.28,0,D*.28])for(const lx of[-W*.3,0,W*.3])box(g,3,.06,.35,lx,H-.03,lz,0xb8b09a,0xb8ae88);
 if(kind!=='bank'){ // coolers along the north wall: drinks and water
 {const cx=0,cz=-HD+.55,cw=W-2;box(g,cw,2.3,1,cx,1.15,cz,0x9aa2a8);box(g,cw-.4,1.7,.06,cx,1.15,cz+.5,0xbfe4ff,0x5a8fb5);
  for(const y of[.45,.95,1.45])box(g,cw-.6,.04,.8,cx,y,cz+.05,0x9aa2a8);
  let k=7;for(let x=-(cw/2-.5);x<=cw/2-.5;x+=.3)for(const y of[.5,1.0,1.5]){k=(k*1103515245+12345)>>>0;box(g,.14,.3,.14,x,y+.15,cz+.05,[0x7cc4ff,0x8aa0b0,0x4a90d9,0xffa94d,0xa6a8ac][(k>>8)%5])}
  FURN.push({dept:'drinks',x:SX+cx,z:SZ+cz,w:cw,d:1})}
 sign(g,'DRINKS & WATER',0,2.95,-HD+1.4,4.4,'#1d5c9e');
 }
 if(kind==='groc'){
 // grocery aisles
 gondola(g,-8,2,-2.8,PAL,3);gondola(g,-8,2,.4,PAL.slice().reverse(),11);
 sign(g,'GROCERY',-3,2.75,-1.2,3.4,'#1f6f43');
 // produce tables
 for(const pz of[-2.8,.4]){solid(g,'food',3.2,.85,1.4,6.5,pz,0x9a6b3f);let k=pz*7+13|0;for(let a=0;a<4;a++)for(let b=0;b<3;b++){k=(k*1103515245+12345)>>>0;box(g,.38,.22,.38,5.4+a*.72,.96,pz-.4+b*.4,[0xd94a3a,0x4caf50,0xf2c14e,0xff8a3d,0x8e5bb5][(k>>8)%5])}}
 sign(g,'FRESH PRODUCE',6.5,2.75,-1.2,3.6,'#b25e1f');
 // bakery table near the door
 solid(g,'food',3,.85,1,6.5,4.6,0xc99a62);for(let a=0;a<5;a++)box(g,.4,.18,.55,5.4+a*.55,.94,4.6,[0xd9a766,0xc98a4a,0xe8c27f][a%3]);
 sign(g,'BAKERY',6.5,2.75,3.4,2.4,'#8a4a1b');
 // checkout counter with register and cashier
 solid(g,'all',3.4,1,1.1,-6.5,4,0x9a968d);box(g,3.4,.06,1.1,-6.5,1.02,4,0x333638);box(g,.5,.4,.4,-5.9,1.25,4,0x2c3036);box(g,.42,.28,.05,-5.9,1.5,3.85,0x6dd6a0,0x2a8a5c);
 box(g,.6,.5,.35,-7.2,.25+.05,4.1,0x2e7d4f);
 box(g,.5,.9,.3,-6.5,.45+.35,5.15,0x2e7d4f);box(g,.3,.3,.3,-6.5,1.55,5.15,0xd6a27c); // cashier
 sign(g,'CHECKOUT',-6.5,2.75,3.2,2.6,'#6b3a8a');
 // baskets near the door
 for(let i=0;i<3;i++)box(g,.5,.25+.0,.4,3.4,.13+i*.2,6.1,0xd94a3a);
  }else if(kind==='bank'){
 // bank lobby: long teller counter with glass, three tellers, ATMs, vault door and a waiting area
 solid(g,'bank',9,1.1,1.2,0,-3,0xcdbf9f);box(g,9,.06,1.2,0,1.13,-3,0x3a3a3e);
 for(const tx of[-3,0,3]){box(g,.05,1.1,.05,tx-1.4,1.7,-3.4,0x777777);box(g,2.6,1.1,.05,tx,1.75,-3.45,0xbfe4ff,0x3a6e96);box(g,.5,.9,.3,tx,.8,-4.2,0x1f3f7a);box(g,.3,.3,.3,tx,1.55,-4.2,0xd6a27c);box(g,.4,.3,.3,tx+.6,1.3,-3.2,0x2c3036)}
 sign(g,'TELLERS',0,2.8,-2.2,3,'#1f3f7a');
 for(const az of[.8,2.2]){solid(g,'bank',.7,1.5,.9,-HW+.6,az,0x4a5058);box(g,.05,.5,.6,-HW+.97,1.2,az,0x6dd6a0,0x2a8a5c)}
 sign(g,'ATM',-HW+1.2,2.6,1.5,1.4,'#2a8a5c',Math.PI/2);
 solid(g,'bank',.5,2.4,2.2,HW-.4,-1.2,0x8c9096);box(g,.2,.9,.9,HW-.8,1.3,-1.2,0xb9bdc2);box(g,.12,.12,.9,HW-.9,1.3,-1.2,0x444);box(g,.12,.9,.12,HW-.9,1.3,-1.2,0x444);
 sign(g,'VAULT',HW-1.2,2.8,-1.2,1.4,'#444',Math.PI/2);
 solid(g,null,2.4,.5,.8,3.2,2.4,0x5b3a21);solid(g,null,2.4,.5,.8,-3.2,2.4,0x5b3a21);
 solid(g,null,.6,1,.6,HW-1,3.4,0x5a3a1f);box(g,.9,.9,.9,HW-1,1.45,3.4,0x2e7d4f);
 }else{
 // small shop (convenience store / gas station): one snack aisle, a snack rack and the counter
 gondola(g,-5,0,-1.4,PAL,5);sign(g,'SNACKS',-2.5,2.75,-.3,2.6,'#1f6f43');
 solid(g,'food',2.4,.85,1,3.8,-1.2,0xc99a62);{let k=21;for(let a=0;a<4;a++)for(let b=0;b<2;b++){k=(k*1103515245+12345)>>>0;box(g,.4,.22,.35,3.1+a*.5,.96,-1.4+b*.4,PAL[(k>>8)%PAL.length])}}
 solid(g,'all',3,1,1.1,-3.6,2.2,0x9a968d);box(g,3,.06,1.1,-3.6,1.02,2.2,0x333638);box(g,.5,.4,.4,-3.1,1.25,2.2,0x2c3036);box(g,.42,.28,.05,-3.1,1.5,2.05,0x6dd6a0,0x2a8a5c);
 box(g,.5,.9,.3,-3.6,.8,3.35,kind==='fuel'?0xc0392b:0x2e7d4f);box(g,.3,.3,.3,-3.6,1.55,3.35,0xd6a27c);
 sign(g,'CHECKOUT',-3.6,2.75,1.4,2.4,'#6b3a8a');
 for(let i=0;i<3;i++)box(g,.5,.25,.4,2.6,.13+i*.2,3.6,0xd94a3a);
 }
 // lights
 g.add(gcAmb());
 for(const[lx,lz]of(kind==='groc'?[[-5,-2],[5,-2],[0,3]]:kind==='bank'?[[-3,0],[3,0]]:[[-2.5,-1],[2.5,1]])){const l=new THREE.PointLight(0xc4cbd2,.28,14);l.position.set(SX+lx,3,SZ+lz);g.add(l)}
 sc.add(g);room=g}
function dispose(){if(!room)return;sc.remove(room);room.traverse(o=>{if(o.isMesh&&o.material&&o.material.map){o.material.map.dispose();o.material.dispose();if(o.geometry)o.geometry.dispose()}});room=null}
function blk(x,z,r){
 if(x<SX-HW+.3+r||x>SX+HW-.3-r||z<SZ-HD+.3+r||z>SZ+HD-.3-r){if(!(Math.abs(x-SX)<1&&z>SZ+HD-.9&&z<SZ+HD+1.2))return true}
 for(const f of FURN)if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true;
 return false}
function camClamp(){cam.position.x=clamp(cam.position.x,SX-HW+.3,SX+HW-.3);cam.position.z=clamp(cam.position.z,SZ-HD+.3,SZ+HD-.3);cam.position.y=clamp(cam.position.y,.4,H-.3)}
const inStore=()=>!!(window.HIN&&room&&state);
function atDoor(){return inStore()&&Math.abs(P.position.x-SX)<1.7&&P.position.z>SZ+HD-1.5}
function fixture(){if(!inStore())return null;let best=null,bd=1.7;for(const f of FURN){if(!f.dept)continue;const dx=Math.max(0,Math.abs(P.position.x-f.x)-f.w/2),dz=Math.max(0,Math.abs(P.position.z-f.z)-f.d/2),d=Math.hypot(dx,dz);if(d<bd){bd=d;best=f}}return best}
const hrs=k=>HOURS[k]||HOURS.groc,NAMES={groc:'Grocery store',conv:'Convenience store',fuel:'Gas station shop',bank:'Bank'};
// v57: banks are closed on Sundays and on public holidays (matched by name from the calendar).
const BANKHOL=/Christmas Day|New Year|Thanksgiving|Easter Sunday|Eid al-|Diwali|Good Friday|Independence Day|Memorial Day|Labor Day|Labour Day|Boxing Day|National Day|Republic Day/i;
function bankClosed(){try{const I=gcDateInfo();if(!I)return null;if(I.wd===0)return{m:'closed on Sundays',s:'back Monday'};const h=(I.hols||[]).find(x=>BANKHOL.test(x.n));return h?{m:'closed for '+h.n,s:'holiday'}:null}catch(e){return null}}
function openNow(k){const h=hrs(k);if(k==='bank'&&bankClosed())return false;return tod>=h[0]&&tod<h[1]}
function enter(p){
 if(drv){say('Get out of your vehicle first');return}
 if(window.HIN){return}
 if(!openNow(p.bk)){const h=hrs(p.bk),bc=p.bk==='bank'?bankClosed():null;if(bc)ae('stat','bank_closed',1);say((p.nm||'The store')+' is '+(bc?bc.m:'closed. Open '+hr(h[0])+' to '+hr(h[1])));return}
 if(window.GCD&&!p._gt){GCD.gate(p,()=>{p._gt=1;try{enter(p)}finally{p._gt=0}},{tp:1});return}   // v118: the door swings open first
 build(p.bk);storeName=p.nm||NAMES[p.bk]||'Store';
 state={out:{x:P.position.x,z:P.position.z},yaw:yaw};
 window.HIN={blk,cam:camClamp,store:1};
 P.position.set(SX,0,SZ+HD-1.6);yaw=Math.PI;pitch=0;
 try{gcSfx('door')}catch(e){}
 ae('stat','store_visits',1);say('Welcome to '+storeName+(kind==='bank'?'. Walk to a teller window or ATM and press E to bank.':'. Walk to a shelf, cooler or the checkout and press E to shop.'))}
function leave(){
 if(!inStore())return;const s=state;sp.style.display='none';bp.style.display='none';bp.style.display='none';
 window.HIN=null;try{gcSfx('door')}catch(e){}
 P.position.set(s.out.x,0,s.out.z);yaw=s.yaw;dispose();state=null;say('You left the store')}
// ---------- button and keys ----------
const bb=document.createElement('button');bb.id='storeBtn';bb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 252px);z-index:5;background:#8a4a1b;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bb);
let mode='',cur=null;
function refresh(){let t='',m='';
 if(typeof paused!=='undefined'&&!paused&&!over&&!drv){
  if(inStore()){if(atDoor()){t='🚪 LEAVE STORE · E';m='leave'}else if(fixture()){t=kind==='bank'?'🏦 BANKING · E':'🛒 SHOP · E';m='shop'}}
  else if(!window.HIN){const p=nearStore(RANGE);if(p){cur=p;const op=openNow(p.bk);t=op?(p.bk==='bank'?'🏦 ENTER BANK · E':'🛒 ENTER STORE · E'):(p.bk==='bank'?'🏦':'🛒')+' CLOSED · '+(p.bk==='bank'&&bankClosed()?bankClosed().s:'opens '+hr(hrs(p.bk)[0]));m=op?'enter':'closed'}}}
 mode=m;bb.style.display=t?'block':'none';if(t&&bb.textContent!==t)bb.textContent=t}
setInterval(()=>{try{refresh()}catch(e){}},250);
function act(){
 if(paused||over)return false;
 if(inStore()){if(sp.style.display==='flex'||pk.style.display==='flex'||bp.style.display==='flex')return true;if(atDoor())leave();else{const f=fixture();if(f)openShop(f.dept);else say('Walk to a shelf, cooler or the checkout to shop, or to the door to leave')}return true}
 if(window.HIN||drv)return false;
 const p=nearStore(RANGE);if(p){enter(p);return true}
 return false}
bb.onclick=()=>{if(mode==='enter'&&cur)enter(cur);else if(mode==='closed')say('This store is closed right now');else if(mode==='leave')leave();else if(mode==='shop'){const f=fixture();if(f)openShop(f.dept)}};
const old=window.cpInteract;window.cpInteract=function(){if(act())return true;return old?old():false};
load();needsUI();
})();
