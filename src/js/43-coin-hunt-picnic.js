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
