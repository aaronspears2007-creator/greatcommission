// ================= v142 DEEP FISHING: read the water, gear and bait, cast / wait / fight, fishing log =================
// Part 1 (25%; part 2 is the 50% step, part 3 the 75% step, part 4 the finish): the engine (water type, conditions score with reasons, species table, spot memory) and the "Read the water" report.
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k+uid()))||d}catch(e){return d}},wj=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v));window.cpDirty&&cpDirty()}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const DAY=864e5,HR=36e5,OLD=window.gcFishing;
const foot=()=>{if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return false}return true};
// species: name, min lb, max lb, water kinds (p pond, r river, o open water), best bait (w worms, m minnows, d dough, l lure), feeds (x dawn/dusk, d day, n night, a any), fight (run, jump, dive, heavy), weight, zone (0 shallows, 1 drop-off, 2 deep), size limit lb
const SP=[['Bluegill',.3,1,'pr','w','a','run',10,0,.5],['Sunfish',.3,.9,'pr','w','d','run',8,0,.5],['Perch',.4,1.5,'pro','wm','x','run',8,0,.5],['Crappie',.8,2.5,'pr','m','x','run',6,0,.5],['Bullhead',.5,2.5,'pr','wd','n','heavy',5,0,.5],['Carp',3,12,'pr','d','d','heavy',5,0,.5],['Largemouth Bass',2,8,'po','lm','x','jump',6,1,1],['Smallmouth Bass',1.5,6,'ro','lm','x','jump',5,1,1],['Channel Catfish',3,15,'ro','wd','n','heavy',4,1,.5],['Rainbow Trout',1,6,'r','wl','x','jump',5,1,.75],['Walleye',2,9,'ro','m','n','dive',4,1,1.5],['Northern Pike',4,20,'o','lm','d','run',3,2,3],['Salmon',6,25,'ro','l','x','jump',1.5,2,5],['Muskie',8,30,'o','l','d','dive',1,2,8]];
const KIND={p:'pond or small lake',r:'river or creek',o:'big lake or open water'};
const ROD=[null,['Cane pole',8,15],['Spinning rod',20,45],['Heavy rod',45,120]];
const od=()=>{const d=rj('gc_outdoor_',{});d.fish=d.fish||{};d.safari=d.safari||{};d.bait=d.bait|0;d.rodL=d.rodL||(d.rod?1:0);d.b=d.b||{w:0,m:0,d:0};if(d.bait){d.b.w+=d.bait;d.bait=0}d.log=d.log||{};d.sp=d.sp||{};return d},sd=d=>wj('gc_outdoor_',d);
const wetN=(x,z,r)=>{let n=0;for(let i=0;i<12;i++){const a=i*Math.PI/6;if(inWater(x+Math.cos(a)*r,z+Math.sin(a)*r))n++}return n};
// read the nearest water: null if none close; otherwise its kind from how much water lies around (a rough guess from the map)
function water(){const p=P.position;if(inWater(p.x,p.z))return null;let near=0;for(const r of[3,6,9])for(let a=0;a<8;a++)if(inWater(p.x+Math.cos(a*.785)*r,p.z+Math.sin(a*.785)*r))near=1;if(!near)return null;
 const b=wetN(p.x,p.z,35),c=wetN(p.x,p.z,70);return{k:b>=7?'o':(b>=2&&c>=2)?'r':'p',key:Math.round(p.x/25)+','+Math.round(p.z/25)}}
const hr=()=>typeof tod!=='undefined'?tod:12,wxk=()=>typeof wxKey!=='undefined'?wxKey:'clear';
const isDawn=()=>{const h=hr();return(h>=5&&h<8)||(h>=17&&h<20)},isNight=()=>{const h=hr();return h>=21||h<4.5};
const season=()=>{const m=new Date().getMonth();let lat=0;try{lat=toLL(P.position.x,P.position.z)[0]}catch(e){}const n=lat>=0?m:(m+6)%12;return n<=1||n===11?'winter':n<=4?'spring':n<=7?'summer':'fall'};
// conditions: a 5 to 95 score and a list of [reason, points] so the player can see why
function cond(){const w=water();if(!w)return null;const d=od(),f=[];let s=50;const add=(t,v)=>{s+=v;f.push([t,v])},h=hr(),wx=wxk();
 if(isDawn())add('Dawn or dusk: fish feed',20);else if(isNight())add('Night: quiet water, few bites',-8);else if(h>=11&&h<15)add('Midday glare: fish go deep',-12);else add('Daytime: steady but slow',0);
 if(wx==='cloudy')add('Cloud cover helps',10);else if(wx==='rain')add('Light rain hides you',12);else if(wx==='storm')add('Thunderstorm: unsafe, fish hide',-40);else if(wx==='fog')add('Fog: calm and quiet',4);else if(wx==='snow')add('Snow and cold: fish are slow',-18);else add('Clear sky',0);
 const se=season();if(se==='winter')add('Winter: cold water',-14);else if(se==='spring'||se==='fall')add('Spring and fall feeding',8);
 const sp=d.sp[w.key];if(sp&&Date.now()-sp.t<HR){const pen=Math.min(30,sp.c*8);add('You fished here recently (fish are wary)',-pen)}
 const tips=[];if(wx==='storm')tips.push('Wait out the storm. Lightning and fishing do not mix.');if(!isDawn()&&wx!=='storm')tips.push('Dawn and dusk bite best.');if(sp&&Date.now()-sp.t<HR)tips.push('Move 50 m along the shore, or come back in an hour.');if(se==='winter')tips.push('Go slow and use small bait in cold water.');
 return{s:cl(Math.round(s),5,95),f,tips,w,se}}
const rate=s=>s<35?['Poor','#c0392b']:s<55?['Fair','#d4a017']:s<75?['Good','#4caf50']:['Great','#1fb5a0'];
// what is likely biting right now: each species weighted by water kind, time of day and weather
function likely(w,bait){const t=isDawn()?'x':isNight()?'n':'d',wx=wxk();return SP.filter(s=>s[3].includes(w.k)).map(s=>{let q=s[7];q*=s[5]==='a'||s[5]===t?(s[5]==='a'?1:2.2):.45;if(wx==='rain'||wx==='cloudy')q*=1.15;if(bait)q*=s[4].includes(bait)?2.5:.5;return[s,q]})}
let cur=null;
function panel(title,bg){if(cur)return null;const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:12;background:'+bg+';color:#fff;font:600 14px sans-serif;overflow:auto;-webkit-overflow-scrolling:touch';const top=document.createElement('div');top.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(0,0,0,.4);position:sticky;top:0;z-index:2';top.innerHTML='<b style="font-size:17px">'+title+'</b>';const x=document.createElement('button');x.textContent='✕ Leave';x.style.cssText='padding:8px 14px;border-radius:8px;border:2px solid #fff;background:#a33;color:#fff;font:800 14px sans-serif';top.appendChild(x);const body=document.createElement('div');body.style.cssText='padding:14px;max-width:560px;margin:0 auto;box-sizing:border-box';el.append(top,body);document.body.appendChild(el);const o={el,body,closed:0,onclose:null,tm:[],close(){if(o.closed)return;o.closed=1;cur=null;o.tm.forEach(t=>{clearTimeout(t);clearInterval(t)});try{o.onclose&&o.onclose()}catch(e){}el.remove()}};x.onclick=()=>o.close();cur=o;return o}
const BS='margin:4px 4px 4px 0;padding:10px 14px;font:800 14px sans-serif;border-radius:8px;border:2px solid #fff;background:#1d4a5a;color:#fff',B=(t,a,x)=>'<button data-f="'+a+'" style="'+BS+';'+(x||'')+'">'+t+'</button>';
const card=h=>'<div style="background:rgba(0,0,0,.3);border-radius:10px;padding:10px 12px;margin:8px 0">'+h+'</div>';
window.__fd={SP,ROD,od,sd,water,cond,rate,likely,season,isDawn,isNight,panel,B,BS,card,sy,ae,sfx,en,jr,R,pk,cl,foot,DAY,HR,KIND,get cur(){return cur},set cur(v){cur=v},OLD};
// ---------- the Read the water report (part 1); later parts add gear and the new cast and fight scenes ----------
window.gcFishing=()=>{try{if(cur)return;if(!foot())return;const o=panel('🎣 Fishing','#12303a');if(!o)return;
 function show(){const c=cond();let h='';
  if(!c)h=card('<div style="font-size:16px">🌊 No water close enough.</div><div style="opacity:.85;margin-top:6px">Walk to a shore, dock, pier or bank (within about 9 m of water), then open Fishing again. Ponds, rivers and lakes all work, and each holds different fish.</div>');
  else{const [rn,rc]=rate(c.s);
   h=card('<div style="font-size:13px;opacity:.85">You are at a</div><div style="font-size:19px;font-weight:800">'+KIND[c.w.k]+'</div>')
   +card('<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:13px;opacity:.85">Fishing here right now</span><span style="background:'+rc+';padding:4px 12px;border-radius:14px;font-weight:800">'+rn+' · '+c.s+'</span></div><div style="height:10px;background:#0a1a20;border-radius:6px;margin:8px 0;overflow:hidden"><div style="height:100%;width:'+c.s+'%;background:'+rc+'"></div></div>'
    +c.f.map(x=>'<div style="display:flex;justify-content:space-between;padding:2px 0"><span>'+x[0]+'</span><b style="color:'+(x[1]>0?'#7be07b':x[1]<0?'#ff9a8a':'#ccc')+'">'+(x[1]>0?'▲ +':x[1]<0?'▼ ':'• ')+x[1]+'</b></div>').join(''))
   +(c.tips.length?card('<b>Ways to improve your odds</b>'+c.tips.map(t=>'<div style="padding:2px 0">💡 '+t+'</div>').join('')):'')
   +card('<b>Likely biting</b><div style="opacity:.9;margin-top:4px">'+likely(c.w,null).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0][0]).join(' · ')+'</div>');}
  h+=B(c?'🎣 Cast a line':'OK','go','background:#2a8a4a');o.body.innerHTML=h}
 o.show=show;o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;if(!cond()){o.close();return}if(window.__fd.gear)window.__fd.gear(o);else{o.close();if(OLD)OLD()}};
 show()}catch(e){}};
})();

// Part 2 (50%): gear and bait choices with a real preview, a license and the rules (size limits, daily limit), and the catch result (keep, release, give) with the fishing log being written.
// The cast and wait here are a simple first version; part 3 replaces F.cast with the skill scene.
(function(){const F=window.__fd,{od,sd,cond,rate,likely,B,card,sy,ae,sfx,en,jr,R,pk,cl,ROD,SP,HR,DAY}=F;
const dk=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const BAITS={w:['Worms','🪱',10,5],m:['Minnows','🐠',6,8],d:['Dough balls','🍞',10,4],l:['Lure','🎣',1,15]};
const bag=d=>{if(!d.bagd||d.bagd.k!==dk())d.bagd={k:dk(),n:0};return d.bagd};
const left=t=>{const n=Math.ceil((t-Date.now())/DAY);return n>0?n+' day'+(n>1?'s':'')+' left':'expired'};
const has=(d,b)=>b==='l'?!!d.lure:(d.b[b]|0)>0,pay=n=>{if(missionReward<n){sy('You need $'+n+' for that.');return false}missionReward-=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}sfx('cash');return true};
Object.assign(F,{BAITS,bag,has,pay,left});
// pick a fish from what suits this water, time, weather and bait (zone narrows it to shallows, drop-off or deep)
F.pickFish=(w,bait,zone)=>{let L=likely(w,bait).filter(x=>zone==null||x[0][8]===zone);if(!L.length)L=likely(w,bait);let t=0;L.forEach(x=>t+=x[1]);let r=Math.random()*t,s=L[0][0];for(const x of L){r-=x[1];if(r<=0){s=x[0];break}}
 const big=Math.random()<.07,lb=s[1]+(s[2]-s[1])*(big?R(.85,1):Math.pow(Math.random(),1.7));return{n:s[0],w:Math.round(lb*10)/10,s,big}};
function gear(o){const c=cond();if(!c){o.close();return}const d=od();if(!d.sel||!has(d,d.sel))d.sel=Object.keys(BAITS).find(b=>has(d,b))||'w';sd(d);
 const rod=ROD[d.rodL],bg=bag(d),w=c.w,ill=!(d.lic>Date.now()),tot=b=>likely(w,b).reduce((a,x)=>a+x[1],0);
 let h='<div style="font-size:13px;opacity:.85">'+(F.KIND[w.k])+' · '+rate(c.s)[0]+' ('+c.s+')</div>';
 h+=card('<b>🎣 Rod:</b> '+(rod?rod[0]+' (lands fish up to about '+rod[1]+' lb)':'none yet. You need one to fish.')+'<div style="margin-top:4px">'+[1,2,3].filter(n=>d.rodL<n).map(n=>B(ROD[n][0]+' $'+ROD[n][2],'rod'+n)).join('')+'</div>');
 h+=card('<b>Bait</b> (tap to choose; the odds show what it is likely to bring in right now)'+Object.keys(BAITS).map(b=>{const t=tot(b),top=likely(w,b).sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x[0][0]+' '+Math.round(100*x[1]/t)+'%').join(' · '),sel=d.sel===b,B0=BAITS[b];
   return '<div data-f="sel:'+b+'" style="margin:6px 0;padding:8px;border-radius:8px;border:2px solid '+(sel?'#7be07b':'transparent')+';background:rgba(255,255,255,'+(sel?.12:.05)+')"><div style="display:flex;justify-content:space-between"><b>'+B0[1]+' '+B0[0]+(sel?' ✓':'')+'</b><span>'+(b==='l'?(d.lure?'owned (reusable)':''):'have '+(d.b[b]|0))+'</span></div><div style="font-size:12px;opacity:.9">'+top+'</div>'+((b==='l'?!d.lure:(d.b[b]|0)<40)?B('Buy '+(b==='l'?'':B0[2]+' ')+'$'+B0[3],'buy:'+b,'padding:5px 10px;font-size:12px'):'')+'</div>'}).join(''));
 const lim=SP.filter(s=>s[3].includes(w.k)&&s[9]>.5).map(s=>s[0]+' '+s[9]+' lb').join(' · ');
 h+=card('<b>🪪 License:</b> '+(ill?'none':left(d.lic))+' '+B('7-day license $10','lic','padding:5px 10px;font-size:12px')+'<div style="font-size:12px;opacity:.85;margin-top:4px">Fishing without one can get you a ticket.</div><div style="margin-top:6px"><b>📏 Rules here:</b> keep up to 5 a day (kept today: '+bg.n+'/5). Fish under the size limit go back: '+(lim?lim+'; ':'')+'everything else 0.5 lb.</div>');
 h+=B('🎣 Cast here','cast','background:#2a8a4a;font-size:16px;padding:12px 22px')+B('← Read the water','back')+(F.log?B('📖 Fishing log','log'):'')+(window.gcPackGet&&gcPackGet('fish')?B('Donate a fish to the food bank','don'):'');
 o.body.innerHTML=h;
 o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f,d=od();e.stopPropagation();
  if(a==='back')return o.show();if(a==='log')return F.log(o);
  if(a[0]==='r'&&a.startsWith('rod')){const n=+a[3];if(pay(ROD[n][2])){d.rodL=n;d.rod=1;sd(d)}}
  else if(a.startsWith('sel:')){d.sel=a.slice(4);sd(d)}
  else if(a.startsWith('buy:')){const k=a.slice(4);if(k==='l'){if(pay(15)){d.lure=1;d.sel='l';sd(d)}}else if((d.b[k]|0)<40&&pay(BAITS[k][3])){d.b[k]=(d.b[k]|0)+BAITS[k][2];d.sel=k;sd(d)}else if((d.b[k]|0)>=40)sy('You can carry 40.')}
  else if(a==='lic'){if(pay(10)){d.lic=Math.max(Date.now(),d.lic||0)+7*DAY;sd(d)}}
  else if(a==='don'){if(window.gcPackTake&&gcPackTake('fish')){ae('stat','food_donated',1);sy('🥫 You donate a fresh fish to the local food bank. Thank you!')}}
  else if(a==='cast'){if(!d.rodL){sy('You need a rod first.');return}if(!has(d,d.sel)){sy('You need bait. Buy some or pick another.');return}
   let il=!(d.lic>Date.now());if(il&&!confirm('You have no fishing license, and fishing without one can get you a ticket. Cast anyway?'))return;
   if(cond().tips.length&&cond().w&&F.wxk()==='storm'&&!confirm('A thunderstorm is overhead. Fishing now is risky. Cast anyway?'))return;return F.cast(o,{ill:il,bait:d.sel})}
  gear(o)}}
F.gear=gear;
// ---- provisional cast (replaced in part 3): wait for a bite, then hook it in time ----
F.cast=(o,x)=>{const d=od(),c=cond();if(!c)return o.close();if(x.bait!=='l'){d.b[x.bait]--}const k=c.w.key,sp=d.sp[k];d.sp[k]={c:(sp&&Date.now()-sp.t<HR?sp.c:0)+1,t:Date.now()};sd(d);ae('stat','fish_casts',1);sfx('splash');
 o.body.innerHTML='<div style="text-align:center;padding:40px 0"><div style="font-size:64px">🎣</div><div style="font-size:18px">Waiting for the bobber to dip...</div></div>';
 o.tm.push(setTimeout(()=>{if(o.closed)return;sfx('splash');o.body.innerHTML='<div style="text-align:center;padding:40px 0"><div style="font-size:30px">🐟 A bite!</div>'+B('HOOK IT!','hook','background:#c0392b;font-size:28px;padding:22px 40px')+'</div>';let hooked=0;
   o.body.onclick=e=>{if(!e.target.closest('[data-f]'))return;hooked=1;F.result(o,F.pickFish(c.w,x.bait),x)};
   o.tm.push(setTimeout(()=>{if(o.closed||hooked)return;sy('🎣 It got away. Be quicker next time.');gear(o)},1400))},R(2.5,7)*(1.6-c.s/100)*1000))};
// ---- the catch: log it, then keep, release or give it away ----
F.result=(o,f,x)=>{const d=od(),w=f.w,lim=f.s[9],small=w<lim,bg=bag(d),full=bg.n>=5,e=d.fish[f.n]||(d.fish[f.n]={n:0,max:0}),first=!d.log[f.n];
 e.n++;e.max=Math.max(e.max,w);const L=d.log[f.n]||(d.log[f.n]={n:0,max:0,first:Date.now(),k:0});L.n++;L.max=Math.max(L.max,w);L.last=Date.now();const c=cond();if(c){L.kinds=L.kinds||{};L.kinds[c.w.k]=(L.kinds[c.w.k]|0)+1}
 sd(d);ae('stat','fish_caught',1);ae('max','fish_types',Object.keys(d.fish).length);ae('max','fish_best',Math.round(w));if(f.big)ae('stat','fish_trophy',1);en(f.big?10:w>5?7:5);sfx('ach');
 if(x&&x.ill&&window.gcTicketLater){gcTicketLater(60,'for fishing without a license');x.ill=false}
 if(first)jr('🎣 First '+f.n+' caught, '+w.toFixed(1)+' lb.');
 o.body.innerHTML=card('<div style="font-size:19px">🐟 You caught a <b>'+f.n+'</b>, '+w.toFixed(1)+' lb'+(f.big?' ⭐ trophy size!':'')+'.'+(first?'<div style="color:#ffd76a;font-size:14px">New for your fishing log!</div>':'')+(small?'<div style="font-size:14px;margin-top:6px">Under the '+lim+' lb size limit, so it must go back.</div>':full?'<div style="font-size:14px;margin-top:6px">You have kept 5 today, the daily limit. It must go back.</div>':'')+'</div>')
  +(small||full?'':B('Keep it','keep'))+B('Release it','rel')+B('Give to someone hungry','give')+'<div style="margin-top:10px">'+B('🎣 Cast again','again','background:#2a8a4a')+'</div>';
 o.body.onclick=ev=>{const b=ev.target.closest('[data-f]');if(!b)return;const a=b.dataset.f;
  if(a==='keep'){if(window.gcPackAdd)gcPackAdd('fish',1);const dd=od();bag(dd).n++;sd(dd);ae('stat','fish_kept',1);sy('🐟 '+f.n+' added to your pack. Cook it in a house you own.');gear(o)}
  else if(a==='rel'){ae('stat','fish_released',1);sy('🐟 You gently release the '+f.n+'. Gentle hands!');gear(o)}
  else if(a==='give'){const p=window.gcPedNeed&&gcPedNeed(10);if(p&&p.need==='food'&&!small){p.clear();ae('stat','fish_given',1);jr('🐟 Gave a '+f.n+' to someone hungry.');sy('🐟 You hand your '+f.n+' to a hungry person. They thank you with tears in their eyes.');gear(o)}else sy(small?'That fish is too small to keep.':'Nobody hungry is close by. Look for an orange marker within 10 m.')}
  else if(a==='again')gear(o)}};
F.wxk=()=>typeof wxKey!=='undefined'?wxKey:'clear';
})();

// Part 3 (75%): the skill scene. Choose where to cast (shallows, drop-off, deep) and time the cast; wait through nibbles (do not hook early) and surprises (snag, wind, turtle, a neighbor);
// hook the bite in time; fight a fish that behaves like its kind (runner, jumper, diver, heavy) against your rod's strength.
(function(){const F=window.__fd,{od,sd,cond,likely,B,card,sy,ae,sfx,en,jr,R,pk,cl,ROD,SP,HR}=F;
const ZN=['Shallows','Drop-off','Deep water'],ZC=[.17,.5,.85],now=()=>performance.now();
const top=(c,b,z)=>{const L=likely(c.w,b).filter(x=>x[0][8]===z).sort((a,b)=>b[1]-a[1]);return L.length?L.slice(0,3).map(x=>x[0][0]).join(', '):'little lives here'};
function mark(c){const d=od(),k=c.w.key,sp=d.sp[k];d.sp[k]={c:(sp&&Date.now()-sp.t<HR?sp.c:0)+1,t:Date.now()};sd(d)}
F.cast=(o,x)=>{const d=od(),c=cond();if(!c)return o.close();if(x.bait!=='l'){d.b[x.bait]--;sd(d)}mark(c);ae('stat','fish_casts',1);aim(o,x,c)};
// ---- 1. aim and time the cast ----
function aim(o,x,c){const d=od(),half=.1+.02*d.rodL;let tz=1,t=0,iv;
 const zr=()=>[0,1,2].map(z=>'<div data-f="z'+z+'" style="margin:5px 0;padding:8px;border-radius:8px;border:2px solid '+(tz===z?'#7be07b':'transparent')+';background:rgba(255,255,255,'+(tz===z?.13:.05)+')"><b>'+ZN[z]+(tz===z?' ✓':'')+'</b><div style="font-size:12px;opacity:.9">'+top(c,x.bait,z)+(z===2&&d.rodL<2?' · big fish can break a '+ROD[d.rodL][0].toLowerCase():'')+'</div></div>').join('');
 const band=()=>'left:'+((ZC[tz]-half)*100)+'%;width:'+(half*200)+'%';
 o.body.innerHTML=card('<b>Where do you cast?</b> Tap a spot, then stop the marker inside the green band.')+'<div id="zr">'+zr()+'</div><div style="position:relative;height:30px;background:#0a1a20;border:2px solid #fff;border-radius:6px;margin:12px 0;overflow:hidden"><div id="bn" style="position:absolute;top:0;bottom:0;background:rgba(80,255,80,.35);border-left:2px solid #6f6;border-right:2px solid #6f6;'+band()+'"></div><div id="mk" style="position:absolute;top:0;bottom:0;width:6px;background:#fff;left:0"></div><div style="position:absolute;inset:0;display:flex;justify-content:space-around;align-items:center;font-size:11px;opacity:.6;pointer-events:none"><span>Shallows</span><span>Drop-off</span><span>Deep</span></div></div>'+B('🎣 CAST!','go','background:#2a8a4a;font-size:22px;padding:14px 40px')+B('Cancel (keeps your bait)','no');
 const mk=o.body.querySelector('#mk');const pos=()=>.5+.5*Math.sin(t);iv=setInterval(()=>{if(o.closed)return clearInterval(iv);t+=.14;mk.style.left=(pos()*98)+'%'},30);o.tm.push(iv);
 o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f;
  if(a[0]==='z'){tz=+a[1];o.body.querySelector('#zr').innerHTML=zr();o.body.querySelector('#bn').style.cssText='position:absolute;top:0;bottom:0;background:rgba(80,255,80,.35);border-left:2px solid #6f6;border-right:2px solid #6f6;'+band()}
  else if(a==='no'){clearInterval(iv);const dd=od();if(x.bait!=='l'){dd.b[x.bait]++;sd(dd)}F.gear(o)}
  else if(a==='go'){clearInterval(iv);const p=pos(),hit=Math.abs(p-ZC[tz])<=half,z=hit?tz:(p<.34?0:p<.67?1:2);sfx('splash');
   if(!hit)sy('Off target: your line lands in the '+ZN[z].toLowerCase()+'.');else sy('🎯 Good cast!');wait(o,x,c,z,hit)}}}
// ---- 2. wait: nibbles, surprises, then the real bite ----
function wait(o,x,c,z,perf){const tot=R(4,10)*(1.7-c.s/100)*(perf?.85:1)*1000;let S={st:'wait',el:0,tot,dl:0,kind:'',n:0},last=now();
 const nibs=[R(.2,.45),R(.55,.8)].map(f=>f*tot).filter(()=>Math.random()<.7),evs=Math.random()<.6?[R(.3,.7)*tot]:[];
 const scene=(msg,sub,btns)=>{o.body.innerHTML='<div style="text-align:center;padding:18px 0"><div style="font-size:56px">🎣</div><div style="font-size:17px;margin:6px 0">'+msg+'</div><div style="opacity:.8;font-size:13px;margin-bottom:8px">'+sub+'</div>'+btns+'</div>'};
 const base=()=>scene(ZN[z]+': waiting for the bobber to dip...','Be patient. Hooking too early spooks the fish.',B('Set the hook','hook')+B('Reel in','pull'));
 const lose=m=>{clearInterval(iv);sy(m);F.gear(o)};
 const evt=()=>{const k=pk(['snag','gust','turtle','neighbor','neighbor']);S.st='event';S.kind=k;S.n=0;
  if(k==='snag'){S.dl=now()+2600;scene('🪵 Your line is snagged on a log!','Free it before the line breaks.',B('Free it','free'))}
  else if(k==='turtle'){S.dl=now()+3600;S.n=3;scene('🐢 A turtle is stealing your bait!','Shoo it away: tap fast (3 taps).',B('Shoo!','shoo'))}
  else if(k==='gust'){scene('💨 A gust of wind drags your line.','Re-cast to fix it, or let it drift and wait longer.',B('Re-cast','recast')+B('Let it drift','drift'))}
  else{scene('🧓 A neighbor stops by with a thermos: "Any luck?"','You can talk while you wait.',B('Chat and share your hope in Christ','chat')+B('Nod politely','nod'))}};
 const iv=setInterval(()=>{if(o.closed)return clearInterval(iv);const n=now(),dt=n-last;last=n;
  if(S.st==='wait'){S.el+=dt;if(nibs.length&&S.el>=nibs[0]){nibs.shift();S.st='nib';S.dl=n+1100;scene('〰️ Tiny nibble...','Wait for it. Do not hook yet.',B('Set the hook','hook')+B('Reel in','pull'));sfx('splash')}
   else if(evs.length&&S.el>=evs[0]){evs.shift();evt()}
   else if(S.el>=S.tot){S.st='bite';S.dl=n+1250;scene('🐟 A BITE!','Hook it now!',B('HOOK IT!','hook','background:#c0392b;font-size:30px;padding:24px 44px'));sfx('splash');try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}}
  else if(S.st==='nib'&&n>S.dl){S.st='wait';base()}
  else if(S.st==='bite'&&n>S.dl)lose('🎣 It got away. Be quicker next time.');
  else if(S.st==='event'&&S.dl&&n>S.dl){if(S.kind==='snag'){if(x.bait==='l'&&od().lure&&Math.random()<.5){const dd=od();dd.lure=0;sd(dd);lose('💥 The line snapped and you lost your lure.')}else lose('The line broke free but your bait is gone.')}else lose('🐢 The turtle took your bait.')}},100);o.tm.push(iv);
 o.body.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f;
  if(a==='hook'){if(S.st==='bite'){clearInterval(iv);fight(o,x,c,z)}else{S.tot+=2500;S.st='wait';sy('You jerked too early and the fish bolted. Wait a bit longer.');base()}}
  else if(a==='pull'){clearInterval(iv);sy('You reel in the empty line.');F.gear(o)}
  else if(a==='free'){S.st='wait';S.dl=0;sy('You work the line free.');base()}
  else if(a==='shoo'){if(--S.n<=0){S.st='wait';S.dl=0;sy('🐢 The turtle swims away.');base()}}
  else if(a==='recast'){clearInterval(iv);const dd=od();aim(o,x,c)}
  else if(a==='drift'){S.tot+=3000;S.st='wait';base()}
  else if(a==='chat'){ae('stat','fish_talks',1);jr('🎣 Shared the gospel with a neighbor at the water.');sy('🧓 You talk about faith while the line sits. The neighbor says thank you for listening.');en(4);S.st='wait';base()}
  else if(a==='nod'){S.st='wait';base()}};
 base()}
// ---- 3. the fight: each kind of fish pulls differently ----
function fight(o,x,c,z){const d=od(),rod=ROD[d.rodL],f=F.pickFish(c.w,x.bait,z),sp=f.s,beh=sp[6],big=f.w/30,q=f.w/rod[1],match=sp[4].includes(x.bait);
 const zl=[[.35,.7],[.3,.75],[.27,.8]][d.rodL-1]||[.3,.75],BH={run:'It RUNS in bursts. Let go when it surges.',jump:'It leaps. Ease off the instant it jumps.',dive:'It dives. Do not reel while it is deep.',heavy:'A heavy, slow fighter. Stay patient.'}[beh];
 const bar=(id,col,zn)=>'<div style="height:22px;background:#0a1a20;border:2px solid #fff;border-radius:6px;position:relative;overflow:hidden;margin:4px 0 10px"><div id="'+id+'" style="height:100%;width:50%;background:'+col+'"></div>'+(zn?'<div style="position:absolute;left:'+zl[0]*100+'%;width:'+(zl[1]-zl[0])*100+'%;top:0;bottom:0;border-left:2px solid #6f6;border-right:2px solid #6f6;background:rgba(80,255,80,.15)"></div>':'')+'</div>';
 o.body.innerHTML='<div style="text-align:center"><div id="fm" style="font-size:17px;min-height:46px;padding:8px 0">Hooked! '+BH+(q>1?'<br>⚠️ It is heavy for your '+rod[0].toLowerCase()+'.':'')+'</div><div style="text-align:left;font-size:13px">Line tension</div>'+bar('ft','#e8b800',1)+'<div style="text-align:left;font-size:13px">Fish distance</div>'+bar('fp','#4ac',0)+'<button id="rl" style="'+F.BS+';background:#2a8a4a;font-size:26px;padding:24px 46px;touch-action:none;user-select:none">🎣 HOLD TO REEL</button></div>';
 const btn=o.body.querySelector('#rl'),fm=o.body.querySelector('#fm'),ft=o.body.querySelector('#ft'),fp=o.body.querySelector('#fp');let ten=.5,prog=.15,rl=0,pull=0,np=R(.8,1.4),low=0,dv=0,dvn=R(2.5,4),jn=R(2.5,4.5),last=now(),done=0;
 const on=e=>{e&&e.preventDefault();rl=1;btn.style.background='#1a6a30'},off=()=>{rl=0;btn.style.background='#2a8a4a'},kd=e=>{if(e.code==='Space'){e.preventDefault();on()}},ku=e=>{if(e.code==='Space')off()};
 btn.onpointerdown=on;btn.onpointerup=off;btn.onpointerleave=off;btn.onpointercancel=off;document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
 const fin=()=>{done=1;clearInterval(iv);document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku)},flash=t=>{fm.textContent=t;fm.style.color='#ff9a8a';setTimeout(()=>{fm.style.color=''},700)};
 const prevClose=o.onclose;o.onclose=()=>{fin();prevClose&&prevClose()};
 const iv=setInterval(()=>{if(o.closed)return fin();const n=now(),dt=Math.min(.1,(n-last)/1000);last=n;
  if(beh==='run'){np-=dt;if(np<=0){pull=R(.35,.7);np=Math.max(.5,R(1,2)-.6*big);sfx('splash');flash('⚠️ THE FISH RUNS! Let go!')}}
  else if(beh==='jump'){jn-=dt;if(jn<=0){jn=R(3,5);pull=.5;ten+=.28;sfx('splash');flash('💦 It leaps! Ease off!')}}
  else if(beh==='dive'){dvn-=dt;if(dvn<=0&&dv<=0){dv=R(1,1.6);dvn=R(3,4.5);flash('🌊 It dives deep! Ease off!')}if(dv>0){dv-=dt;if(rl)ten+=1.0*dt;else prog-=.05*dt}}
  else if(rl)ten+=.08*dt;
  if(pull>0){pull-=dt;ten+=(.5+.5*big)*dt*1.1}
  ten+=rl?.55*dt:-.4*dt;if(q>1&&rl)ten+=.15*(q-1)*dt;ten=cl(ten,0,1);const good=ten>=zl[0]&&ten<=zl[1];
  const rate=(.2-.09*big)*(beh==='heavy'?.6:1)*(match?1.1:1)/Math.max(1,q);
  if(rl&&good)prog+=rate*dt;else if(rl)prog+=.03*dt;else prog-=.03*dt;prog=cl(prog,0,1);
  ft.style.width=ten*100+'%';ft.style.background=good?'#e8b800':'#d33';fp.style.width=prog*100+'%';
  if(ten>=1){fin();sfx('buzz');const dd=od();let m='💥 The line snapped! The fish is gone.';if(x.bait==='l'&&dd.lure&&Math.random()<.4){dd.lure=0;sd(dd);m+=' You lost your lure.'}sy(m);F.gear(o);return}
  if(ten<=.03&&!rl)low+=dt;else low=0;if(low>2.5){fin();sy('The line went slack and the fish swam off.');F.gear(o);return}
  if(prog>=1){fin();F.result(o,f,x)}},40);o.tm.push(iv)}
})();

// Part 4 (100%, finish): the fishing log page (every species, biggest, first catch, where), the spot planner (best hours today, your recent spots), a quiet moment at the water, and fishing buddies (a neighbor joins you; talk, share your faith or pray, never pushy).
(function(){
const D=window.__fd;if(!D||!window.gcFishing)return;
const {SP,od,sd,water,cond,rate,likely,season,isDawn,isNight,B,card,sy,ae,sfx,en,jr,R,pk,cl,KIND,HR}=D;
const hr=()=>typeof tod!=='undefined'?tod:12,wxk=()=>typeof wxKey!=='undefined'?wxKey:'clear';
const KN={p:'ponds',r:'rivers',o:'big lakes'};
const dt=t=>{const d=new Date(t);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})};
const G=(t,a,x)=>'<button data-g="'+a+'" style="'+'margin:4px 4px 4px 0;padding:10px 14px;font:800 14px sans-serif;border-radius:8px;border:2px solid #fff;background:#1d4a5a;color:#fff;'+(x||'')+'">'+t+'</button>';
const back=()=>G('← Back','back');
// ---- the same scoring as cond(), but for any hour (weather is the current weather; it can change) ----
function scoreAt(h,k){let s=50;const dawn=(h>=5&&h<8)||(h>=17&&h<20),night=h>=21||h<4.5,wx=wxk(),se=season();
 if(dawn)s+=20;else if(night)s-=8;else if(h>=11&&h<15)s-=12;
 if(wx==='cloudy')s+=10;else if(wx==='rain')s+=12;else if(wx==='storm')s-=40;else if(wx==='fog')s+=4;else if(wx==='snow')s-=18;
 if(se==='winter')s-=14;else if(se==='spring'||se==='fall')s+=8;
 return cl(Math.round(s),5,95)}
const hl=h=>{h=((h%24)+24)%24;const a=h>=12?'PM':'AM',x=Math.floor(h)%12||12;return x+' '+a};
// ---- the log page ----
function logPage(o){const d=od(),n=Object.keys(d.log).length;let tc=0,tk=0;Object.values(d.log).forEach(l=>tc+=l.n);
 let h=card('<div style="font-size:18px;font-weight:800">📖 Your fishing log</div><div style="opacity:.9;margin-top:4px">'+n+' of '+SP.length+' kinds found · '+tc+' caught in all</div><div style="height:10px;background:#0a1a20;border-radius:6px;margin-top:8px;overflow:hidden"><div style="height:100%;width:'+Math.round(n/SP.length*100)+'%;background:#1fb5a0"></div></div>');
 const tier=['Common','Uncommon','Rare'];
 h+=SP.map(s=>{const l=d.log[s[0]];if(!l)return card('<b>❔ ???</b><div style="opacity:.8;font-size:13px">Lives in '+[...s[3]].map(k=>KN[k]).join(', ')+'. Not caught yet.</div>');
  const wh=Object.keys(l.kinds||{}).map(k=>KN[k]).join(', ')||'unknown';
  return card('<div style="display:flex;justify-content:space-between"><b>🐟 '+s[0]+'</b><span style="opacity:.85">'+l.n+' caught</span></div><div style="font-size:13px;opacity:.9;margin-top:3px">Biggest '+l.max.toFixed(1)+' lb · first caught '+dt(l.first)+' · found in '+wh+'</div>')}).join('');
 if(n>=SP.length)h+=card('<b style="color:#ffd76a">⭐ Every fish in your log. Well done!</b>');
 o.body.innerHTML=h+back();ae('stat','fish_log_views',1);if(n>=SP.length)ae('max','fish_log_full',1)}
// ---- the spot planner ----
function planPage(o){const c=cond();if(!c){o.body.innerHTML=card('Walk to the water first, then open the planner.')+back();return}
 const now=hr(),rows=[];for(let i=0;i<8;i++){const h=(now+i*3)%24;rows.push([h,scoreAt(h),i])}
 const best=rows.slice().sort((a,b)=>b[1]-a[1])[0],d=od();
 let h=card('<div style="font-size:18px;font-weight:800">🗺️ Spot planner</div><div style="opacity:.9;margin-top:4px">This '+KIND[c.w.k]+', next 24 hours</div>')
 +card('<b>Best time to come back</b><div style="font-size:17px;margin:4px 0">'+(best[2]===0?'Right now':hl(best[0]))+' · '+rate(best[1])[0]+' ('+best[1]+')</div><div style="font-size:12px;opacity:.75">Uses the season and the current weather. Weather can change, so check again when you arrive.</div>')
 +card(rows.map(r=>{const q=rate(r[1]);return '<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="width:62px">'+(r[2]===0?'Now':hl(r[0]))+'</span><div style="flex:1;height:12px;background:#0a1a20;border-radius:6px;overflow:hidden"><div style="height:100%;width:'+r[1]+'%;background:'+q[1]+'"></div></div><b style="width:44px;text-align:right">'+r[1]+'</b></div>'}).join(''));
 const mk=(t,l)=>{const L=likely(c.w,null).filter(x=>true);return L};
 const set=['x','d','n'],nm={x:'Dawn and dusk',d:'Daytime',n:'Night'};
 h+=card('<b>What bites when</b>'+set.map(t=>'<div style="padding:3px 0"><span style="opacity:.8">'+nm[t]+':</span> '+(SP.filter(s=>s[3].includes(c.w.k)&&(s[5]===t||s[5]==='a')).map(s=>s[0]).join(', ')||'little')+'</div>').join(''));
 const sp=Object.entries(d.sp).sort((a,b)=>b[1].t-a[1].t).slice(0,5),P_=P.position;
 h+=card('<b>Your recent spots</b>'+(sp.length?sp.map(([k,v])=>{const [gx,gz]=k.split(',').map(Number),m=Math.round(Math.hypot(gx*25-P_.x,gz*25-P_.z)),rest=Date.now()-v.t<HR;return '<div style="padding:3px 0;display:flex;justify-content:space-between"><span>'+m+' m away · '+v.c+' cast'+(v.c>1?'s':'')+'</span><span style="opacity:.85">'+(rest?'⏳ resting, fish are wary':'✅ rested')+'</span></div>'}).join(''):'<div style="opacity:.8">No spots yet. Cast a line and it will be remembered.</div>'));
 o.body.innerHTML=h+back();ae('stat','fish_planner',1)}
// ---- a quiet moment at the water ----
function quiet(o){const d=od(),n=Date.now();if(d.qt&&n-d.qt<3e5){o.body.innerHTML=card('The water is still, and so are you. Come back in a few minutes for another quiet moment.')+back();return}
 d.qt=n;sd(d);en(6);ae('stat','fish_quiet',1);sfx('ding');
 const L=['The water is calm. You breathe out and thank God for the day.','A bird skims the surface. You remember that not one sparrow falls without the Father knowing.','You sit and listen. For a while nothing needs fixing, and that is a gift.','The ripples spread out and fade. You pray for someone you love by name.'];
 jr('🌊 A quiet moment of prayer by the water.');
 o.body.innerHTML=card('<div style="font-size:16px">🙏 '+pk(L)+'</div><div style="opacity:.85;margin-top:6px">⚡ Rested a little.</div>')+back()}
// ---- fishing buddies ----
const NAMES=['Walt','Maria','Deshawn','Priya','Tom','Ana','Gus','Lena','Samir','Ruth'];
const OPEN=['Mind if I fish next to you? The bite has been slow today.','Morning. I come here when my head gets too loud.','Nice spot. My dad brought me here when I was a kid.','You catch anything? I have been out here an hour and got nothing.'];
function buddy(o){const d=od(),n=Date.now(),w=water();if(!w){o.body.innerHTML=card('Walk to the water first.')+back();return}
 if(d.bt&&n-d.bt<6e5){o.body.innerHTML=card('Nobody new has come by yet. Fishing buddies show up now and then, so try again in a few minutes.')+back();return}
 d.bt=n;sd(d);
 if(Math.random()<.3){o.body.innerHTML=card('You look up and down the shore, but nobody is fishing nearby. Dawn, evenings and weekends are busier.')+back();return}
 const nm=pk(NAMES);ae('stat','fish_buddies',1);
 let st={nm,t:0};
 const talks={
  ask:['I lost my job last spring. This is the one place I do not think about it.','My wife is sick. Some days the quiet is the only thing that helps.','Honestly, I have not been to church in years, but I still think about it.','I just like it out here. No phone, no rush.'],
  share:['I used to be like that. Something changed when I started praying every day. Not magic, just peace.','A friend invited me to church when I was at a low point. That one invite turned my life around.','I do not have it all figured out, but I know I am loved. That is enough to get up each morning.']};
 const intro=()=>{o.body.innerHTML=card('<div style="font-size:17px"><b>🎣 '+nm+'</b> walks up with a rod and a thermos.</div><div style="margin-top:6px">"'+pk(OPEN)+'"</div>')+G('💬 Ask how they are doing','ask')+G('✝️ Share a bit of your faith','share')+G('🙏 Offer to pray together','pray')+G('🎣 Just fish together quietly','quiet')+G('Say goodbye','bye')};
 st.intro=intro;intro();
 o.body.onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const a=b.dataset.g;if(a==='back'){o.body.onclick=null;window.gcFishing&&(o.close(),window.gcFishing());return}
  const done=t=>{o.body.innerHTML=card(t)+G('💬 Keep talking','more')+G('Say goodbye','bye')};
  if(a==='more'){intro();return}
  if(a==='ask'){st.t++;ae('stat','fish_buddy_chats',1);done('<b>'+nm+':</b> "'+pk(talks.ask)+'"<div style="opacity:.8;margin-top:6px">You listen. Being heard matters more than being clever.</div>')}
  else if(a==='share'){st.t++;ae('stat','fish_buddy_chats',1);done('<b>'+nm+':</b> "'+(Math.random()<.5?'I would like to hear more about that sometime.':'Hm. I will think about that.')+'"<div style="opacity:.8;margin-top:6px">You told your story and left the door open. Nobody was pressured.</div><div style="opacity:.8;margin-top:4px">You said: '+pk(talks.share)+'</div>')}
  else if(a==='pray'){if(Math.random()<.78){ae('stat','fish_buddy_prayers',1);ae('stat','fish_buddy_chats',1);jr('🙏 Prayed with '+nm+' at the water.');en(8);sfx('ach');done('<b>'+nm+'</b> bows their head. "Thank you," they whisper afterward. "I needed that."<div style="opacity:.85;margin-top:6px">⚡ Peace fills you both.</div>')}else done('<b>'+nm+':</b> "That is kind, but not right now." You smile and say it is no problem. They seem glad you asked gently.')}
  else if(a==='quiet'){st.t++;en(5);ae('stat','fish_buddy_chats',1);done('You and '+nm+' fish side by side. Neither of you says much, and it is a good silence.')}
  else if(a==='bye'){o.body.onclick=null;o.body.innerHTML=card('"See you around," says '+nm+'. You wave goodbye.')+back()}
 }}
// ---- hook the new buttons into the Read the water panel ----
const old=window.gcFishing;
window.gcFishing=function(){old.apply(this,arguments);try{const o=D.cur;if(!o||o.__p4)return;o.__p4=1;
 const add=()=>{if(o.body.querySelector('[data-g="plan"]'))return;o.body.insertAdjacentHTML('beforeend','<div style="margin-top:6px">'+G('📖 Fishing log','log')+G('🗺️ Spot planner','plan')+G('🙏 Quiet moment','quiet')+G('🤝 Fishing buddy','buddy')+'</div>')};add();
 o.body.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;e.stopPropagation();const a=b.dataset.g;
  if(a==='log')logPage(o);else if(a==='plan')planPage(o);else if(a==='quiet')quiet(o);else if(a==='buddy')buddy(o);
  else if(a==='back'){o.close();window.gcFishing()}},true);
 }catch(e){}};
})();

