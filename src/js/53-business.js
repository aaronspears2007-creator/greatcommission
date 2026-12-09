// ================= v115 BUSINESS: buy the shop you work at (or any store, cafe or restaurant), hire staff, upgrade it, set prices and collect the profit =================
// MENU > My business. Buy from the JOBS panel at any store, gas station, cafe or restaurant. Profit builds up in real time (even while the game is closed) up to a limit; open the manager to collect it.
// Tuning: PRICE (what each kind of place costs; sales per hour at the start are PRICE/50), UP (upgrades), EV (random events), LV (profit needed for each level), MAXB (businesses you can own), calc() (the money formula).
(()=>{
const $=id=>document.getElementById(id);
const PRICE={coffee:9000,conv:12000,fast:14000,diner:15000,shop:16000,strip:16000,food:22000,hard:24000,fuel:26000,groc:30000,pharm:34000,mall:40000};
const LV=[0,2000,6000,14000,28000,50000,85000,140000,220000,350000],MAXB=6,MAXUP=5,HR=36e5;
const UP=[['equip','🍳 Equipment','+18% sales each'],['seat','🪑 Seating & decor','+14% sales each'],['sign','📣 Signage & ads','+12% sales each'],['safe','🔐 Back-office safe','holds 4 more hours of profit'],['deliv','🚚 Delivery service','+15% sales each (needs level 3)']];
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fm=n=>'$'+Math.floor(n).toLocaleString(),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),num=v=>Math.max(0,+v||0);
let D={bz:[]},ck='',sel=null,rc=0,full={};
const key=()=>'gc_biz_'+uid();
function clean(o){if(!o||!o.id||!PRICE[o.bk])return null;const u=o.up||{};return{id:String(o.id),name:String(o.name||'Business').slice(0,40),kind:String(o.kind||'store'),bk:o.bk,base:String(o.base||'Business').slice(0,30),lvl:cl(Math.floor(+o.lvl||1),1,10),bought:num(o.bought),last:num(o.last)||Date.now(),pend:num(o.pend),staff:cl(Math.floor(+o.staff||0),0,8),price:cl(Math.floor(+o.price||2),1,3),rep:cl(+o.rep||50,0,100),earned:num(o.earned),spent:num(o.spent),
 up:{equip:cl(u.equip|0,0,MAXUP),seat:cl(u.seat|0,0,MAXUP),sign:cl(u.sign|0,0,MAXUP),safe:cl(u.safe|0,0,MAXUP),deliv:cl(u.deliv|0,0,MAXUP)},mkt:num(o.mkt),slow:num(o.slow),evt:o.evt&&typeof o.evt.i==='number'?{i:o.evt.i|0}:null,evtAt:num(o.evtAt)||Date.now()+2*HR,log:Array.isArray(o.log)?o.log.slice(0,8).map(x=>String(x).slice(0,140)):[]}}
function load(){ck=key();D={bz:[]};try{const d=JSON.parse(localStorage.getItem(ck));if(d&&Array.isArray(d.bz))D.bz=d.bz.map(clean).filter(Boolean).slice(0,MAXB)}catch(e){}sel=D.bz[0]?D.bz[0].id:null}
function save(){try{localStorage.setItem(ck||key(),JSON.stringify({v:1,bz:D.bz}));window.cpDirty&&cpDirty()}catch(e){}}
const BASE=b=>PRICE[b.bk]/80,lvlOf=b=>{let l=1;for(let i=0;i<LV.length;i++)if(b.earned>=LV[i])l=i+1;return l},maxStaff=b=>Math.min(8,2+b.lvl);
const capH=b=>8+4*b.up.safe,upCost=(b,k)=>Math.round(BASE(b)*6*Math.pow(2,b.up[k])/50)*50,hireCost=b=>Math.round(BASE(b)*2/10)*10;
function calc(b){const B=BASE(b),now=Date.now(),lv=1+.12*(b.lvl-1),st=1+.6*b.staff,eq=1+.18*b.up.equip,se=1+.14*b.up.seat,sg=1+.12*b.up.sign,dl=1+.15*b.up.deliv;
 const pm=b.price===1?1.25:b.price===2?1:.6+.004*b.rep,mg=b.price===1?.45:b.price===2?.6:.78,rp=.7+.6*b.rep/100,mk=now<b.mkt?1.4:1,sl=now<b.slow?.7:1,ch=1+.05*Math.min(4,D.bz.length-1);
 const rev=B*lv*st*eq*se*sg*dl*pm*rp*mk*sl*ch,gross=rev*mg,wage=b.staff*B*.18;return{rev,gross,wage,net:Math.max(0,gross-wage),ch}}
function accrue(b){const now=Date.now();let dt=(now-b.last)/HR;if(dt<=0){b.last=now;return}dt=Math.min(dt,24);const r=calc(b).net,cap=r*capH(b);b.pend=Math.max(b.pend,Math.min(b.pend+r*dt,cap));b.rep=cl(b.rep+dt*(({1:.8,2:.25,3:-.2})[b.price]+.12*b.staff),0,100);b.last=now;
 if(!b.evt&&now>=b.evtAt)newEvt(b)}
const wallet=()=>Math.floor(missionReward);
function setW(){const f=$('funds');if(f)f.textContent='Wallet: $'+wallet();try{window.cpDirty&&cpDirty()}catch(e){}}
function spend(a,b){a=Math.round(a);if(wallet()<a){sy('You need '+fm(a)+' for that.');return false}missionReward-=a;setW();ae('stat','biz_spent',a);if(b)b.spent+=a;sfx('cash');return true}
function logb(b,t){b.log.unshift(new Date().toLocaleDateString()+' · '+t);b.log.length=Math.min(b.log.length,8)}
// ---- events
const EV=[
 {t:'🧑‍⚕️ Health inspector',d:'An inspector is walking through today.',c:(b,B)=>[['🧽 Deep clean first ('+fm(B*2)+')',()=>spend(B*2,b)?(b.rep=cl(b.rep+8,0,100),'The inspector is impressed. Reputation up.'):null],['🤞 Hope for the best',()=>Math.random()<.6?(b.rep=cl(b.rep+3,0,100),'You passed with no trouble.'):(b.pend=Math.max(0,b.pend-B*4),b.rep=cl(b.rep-10,0,100),'You failed the inspection. A fine of '+fm(B*4)+' came out of the register and reputation dropped.')]]},
 {t:'📦 Big catering order',d:'A company wants a very large order.',c:(b,B)=>[['✅ Accept it',()=>{if(b.staff>=2){b.pend+=B*5;return'Your team handled it. +'+fm(B*5)+' in the register.'}b.pend+=B*2;b.rep=cl(b.rep-3,0,100);return'You were short-staffed. +'+fm(B*2)+' but the customer was not happy.'}],['No thanks',()=>'You politely declined.']]},
 {t:'🔧 Equipment breakdown',d:'Something important stopped working.',c:(b,B)=>[['🔧 Repair it now ('+fm(B*3)+')',()=>spend(B*3,b)?'All fixed and running again.':null],['🩹 Patch it up',()=>Math.random()<.5?'The patch holds.':(b.slow=Date.now()+4*HR,'It broke again. Sales are down for 4 hours.')]]},
 {t:'📰 Local reviewer',d:'A food and shop reviewer stops in.',c:(b,B)=>[['🙂 Welcome them in',()=>b.rep>=55?(b.rep=cl(b.rep+10,0,100),'A glowing review! Reputation up.'):(b.rep=cl(b.rep-5,0,100),'The review was lukewarm. Reputation dipped.')],['🙈 Ignore it',()=>'Nothing happened.']]},
 {t:'🤝 A neighbor in need',d:'Someone nearby could use a little help.',c:(b,B)=>[['🍞 Donate to them ('+fm(B)+')',()=>spend(B,b)?(b.rep=cl(b.rep+6,0,100),jr('My business helped a neighbor in need.'),'They are very thankful. Reputation up.'):null],['Not now',()=>'Maybe next time.']]},
 {t:'💵 Raise request',d:'One of your workers asks for a raise.',need:b=>b.staff>=1,c:(b,B)=>[['💵 Give a raise ('+fm(B)+')',()=>spend(B,b)?(b.rep=cl(b.rep+2,0,100),'Your worker is happy and stays.'):null],['❌ Refuse',()=>Math.random()<.4?(b.staff--,'Your worker quit. Staff is down by one.'):'They grumble but stay.']]}];
function newEvt(b){const ok=EV.map((e,i)=>i).filter(i=>!EV[i].need||EV[i].need(b));b.evt={i:ok[Math.floor(Math.random()*ok.length)]};b.evtAt=Date.now()+(3+Math.random()*3)*HR;sy('🏪 News from '+b.name+': tap MENU > My business')}
function doEvt(b,ci){const e=EV[b.evt.i],ch=e.c(b,BASE(b))[ci];if(!ch)return;const r=ch[1]();if(r===null)return;b.evt=null;logb(b,e.t.replace(/^\S+\s/,'')+': '+r);ae('stat','biz_evt',1);sy('🏪 '+r);save()}
// ---- actions
function collect(b){accrue(b);const a=Math.floor(b.pend);if(a<1){sy('Nothing to collect yet.');return}b.pend-=a;missionReward+=a;setW();b.earned+=a;ae('max','biz_rep',Math.floor(b.rep));ae('stat','biz_income',a);sfx('cash');logb(b,'Collected '+fm(a));
 const l=lvlOf(b);if(l>b.lvl){b.lvl=l;ae('max','biz_lvl',l);try{banner('BUSINESS LEVEL '+l,b.name+' is growing! You can hire more staff and it earns more.',5000)}catch(e){}jr(b.name+' grew to level '+l+'.')}save()}
function buy(inf){if(!inf||!PRICE[inf.bk]){sy('Stand at a store, gas station, café or restaurant to buy it.');return}if(D.bz.length>=MAXB){sy('You can own up to '+MAXB+' businesses. Sell one first.');return}
 if(D.bz.some(x=>x.id===inf.id)){open(inf.id);return}let cost=PRICE[inf.bk],ji=window.gcJobInfo&&gcJobInfo(),disc=ji&&ji.id===inf.id&&ji.rank>=2;if(disc)cost=Math.round(cost*.9);
 if(!confirm('Buy '+inf.name+' for '+fm(cost)+(disc?' (10% employee discount)':'')+'?'))return;if(wallet()<cost){sy('You need '+fm(cost)+' (you have '+fm(wallet())+').');return}
 missionReward-=cost;setW();ae('stat','biz_spent',cost);sfx('cash');const now=Date.now();const b=clean({id:inf.id,name:inf.name,kind:inf.kind,bk:inf.bk,base:inf.base,lvl:1,bought:now,last:now,pend:0,staff:0,price:2,rep:50,earned:0,spent:cost,up:{},evtAt:now+2*HR});D.bz.push(b);sel=b.id;logb(b,'Bought for '+fm(cost));
 ae('stat','biz_buy',1);ae('max','biz_own',D.bz.length);jr('I bought '+inf.name+' and became a business owner.');try{banner('YOU OWN A BUSINESS!',inf.name+' is yours. Hire staff, upgrade it and collect the profit.',6000)}catch(e){}save();const jp=$('jobPop');if(jp)jp.style.display='none';open(b.id)}
function sell(b){const v=Math.round(b.spent*.7)+Math.floor(b.pend);if(!confirm('Sell '+b.name+' for '+fm(v)+'? You lose its level, staff and upgrades.'))return;missionReward+=v;setW();sfx('cash');D.bz=D.bz.filter(x=>x!==b);sel=D.bz[0]?D.bz[0].id:null;ae('stat','biz_sell',1);jr('I sold '+b.name+'.');save()}
// ---- panel
const pop=document.createElement('div');pop.id='bizPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(480px,100%)"><h2>🏪 My businesses <button class="x" data-x>Close</button></h2><div id="bizBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#bizPop .jc{background:#1d2f2a;border-radius:10px;padding:10px;margin:8px 0;font-size:13px;line-height:1.45}#bizPop .jbar{height:8px;border-radius:5px;background:#0006;margin:5px 0;overflow:hidden}#bizPop .jbar i{display:block;height:100%;background:linear-gradient(90deg,#7fd49a,#ffd447)}#bizPop .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#bizPop button.on{background:#35664d}#bizPop button:disabled{opacity:.5}';document.head.appendChild(css);
const bar=(v,m)=>'<div class="jbar"><i style="width:'+cl(v/m*100,0,100)+'%"></i></div>';
const btn=(t,a,x,extra)=>'<button data-a="'+a+'"'+(x!==undefined?' data-k="'+x+'"':'')+(extra||'')+'>'+t+'</button>';
function render(){const body=$('bizBody'),cd=pop.querySelector('.popCard'),st=cd?cd.scrollTop:0;let h='<div style="font-size:12px;opacity:.85">Wallet: <b>'+fm(wallet())+'</b> · '+D.bz.length+' of '+MAXB+' businesses'+(D.bz.length>1?' · chain bonus +'+Math.round(Math.min(4,D.bz.length-1)*5)+'% sales':'')+'</div>';
 if(D.bz.length)h+='<div class="row">'+D.bz.map(b=>'<button data-a="sel" data-k="'+esc(b.id)+'"'+(b.id===sel?' class="on"':'')+'>'+esc(b.name.slice(0,16))+(b.evt?' ❗':'')+'</button>').join('')+'</div>';
 const b=D.bz.find(x=>x.id===sel);
 if(!b){h+='<div class="jc"><b>Own a business</b><br>Walk up to a store, gas station, café or restaurant, open JOBS (E or Y) and choose <b>Buy</b>. You can buy the place you work at (10% off from the second rank). Then hire staff, upgrade it, set prices and collect the profit. Profit keeps building while the game is closed, up to a limit, so check back.</div>'}
 else{accrue(b);const c=calc(b),cap=c.net*capH(b),B=BASE(b),nx=b.lvl<10?LV[b.lvl]:0,pr=b.lvl>=10?100:Math.round((b.earned-LV[b.lvl-1])/(nx-LV[b.lvl-1])*100);
  h+='<div class="jc"><b>'+esc(b.name)+'</b> <span style="opacity:.75">· '+esc(b.base)+' · level '+b.lvl+(b.lvl>=10?' (max)':'')+'</span>'+bar(pr,100)+'<span style="font-size:12px;opacity:.85">'+(b.lvl>=10?'Top level.':'Next level at '+fm(nx)+' collected ('+fm(b.earned)+' so far).')+'</span>'
   +'<div style="margin-top:6px">⭐ Reputation: <b>'+Math.round(b.rep)+'</b> / 100'+bar(b.rep,100)+'</div>'
   +'<div style="font-size:12px">Sales '+fm(c.rev)+'/h · Wages '+fm(c.wage)+'/h · <b>Profit '+fm(c.net)+'/h</b>'+(Date.now()<b.mkt?' · 📣 campaign on':'')+(Date.now()<b.slow?' · 🔧 slowed':'')+'</div></div>';
  h+='<div class="jc"><b>Register</b>: '+fm(b.pend)+' of '+fm(cap)+bar(b.pend,cap||1)+'<div class="row">'+btn('💰 Collect '+fm(b.pend),'collect',undefined,b.pend<1?' disabled':'')+'</div>'+(b.pend>=cap-1&&cap>0?'<div style="font-size:12px;color:#ffd77a;margin-top:4px">The register is full. Profit stops building until you collect.</div>':'')+'</div>';
  if(b.evt){const e=EV[b.evt.i],cs=e.c(b,B);h+='<div class="jc" style="border:2px solid #ffd447"><b>'+e.t+'</b><br>'+e.d+'<div class="row">'+cs.map((x,i)=>btn(esc(x[0]),'evt',i)).join('')+'</div></div>'}
  h+='<div class="jc"><b>Prices</b><div class="row">'+[[1,'Low (more customers, builds reputation)'],[2,'Fair'],[3,'Premium (best with high reputation)']].map(([k,t])=>btn(t,'price',k,b.price===k?' class="on"':'')).join('')+'</div></div>';
  h+='<div class="jc"><b>Staff</b>: '+b.staff+' of '+maxStaff(b)+' <span style="opacity:.75">(each adds sales, costs '+fm(B*.18)+'/h)</span><div class="row">'+btn('➕ Hire · '+fm(hireCost(b)),'hire',undefined,b.staff>=maxStaff(b)?' disabled':'')+btn('➖ Let one go','fire',undefined,b.staff<1?' disabled':'')+'</div></div>';
  h+='<div class="jc"><b>Upgrades</b>'+UP.map(([k,t,d])=>{const lv=b.up[k],lock=k==='deliv'&&b.lvl<3;return'<div style="margin-top:7px"><b>'+t+'</b> · level '+lv+'/'+MAXUP+'<br><span style="font-size:12px;opacity:.85">'+d+'</span><div class="row">'+(lv>=MAXUP?'<span style="opacity:.8">Maxed</span>':btn(lock?'🔒 Level 3 needed':'⬆ Upgrade · '+fm(upCost(b,k)),'up',k,lock?' disabled':''))+'</div></div>'}).join('')+'</div>';
  h+='<div class="jc"><b>Marketing</b><br><span style="font-size:12px;opacity:.85">A 6 hour campaign: +40% sales.</span><div class="row">'+btn('📣 Run a campaign · '+fm(B*4),'mkt',undefined,Date.now()<b.mkt?' disabled':'')+'</div></div>';
  h+='<div class="jc"><b>History</b>'+(b.log.length?b.log.map(x=>'<div style="font-size:12px;margin-top:3px">'+esc(x)+'</div>').join(''):'<br>Nothing yet.')+'<div class="row">'+btn('Sell this business · '+fm(b.spent*.7+b.pend),'sell')+'</div></div>'}
 const here=window.gcBizHere&&gcBizHere();if(here&&!D.bz.some(x=>x.id===here.id)&&D.bz.length<MAXB)h+='<div class="jc"><b>'+esc(here.name)+'</b> is right here and for sale: <b>'+fm(PRICE[here.bk])+'</b><div class="row">'+btn('🏪 Buy it','buyhere')+'</div></div>';
 body.innerHTML=h;if(cd)cd.scrollTop=st}
function open(id){if(id)sel=id;render();pop.style.display='flex'}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const a=t.dataset.a,k=t.dataset.k,b=D.bz.find(x=>x.id===sel);
 if(a==='sel'){sel=k}else if(a==='buyhere'){buy(window.gcBizHere&&gcBizHere());return}else if(!b)return;
 else if(a==='collect')collect(b);
 else if(a==='price'){b.price=+k;save()}
 else if(a==='hire'){accrue(b);if(b.staff<maxStaff(b)&&spend(hireCost(b),b)){b.staff++;ae('stat','biz_hire',1);logb(b,'Hired a worker');save()}}
 else if(a==='fire'){if(b.staff>0){accrue(b);b.staff--;logb(b,'Let a worker go');save()}}
 else if(a==='up'){accrue(b);const c=upCost(b,k);if(b.up[k]<MAXUP&&spend(c,b)){b.up[k]++;ae('stat','biz_up',1);logb(b,'Upgraded '+k+' to level '+b.up[k]);save()}}
 else if(a==='mkt'){accrue(b);if(Date.now()>=b.mkt&&spend(BASE(b)*4,b)){b.mkt=Date.now()+6*HR;ae('stat','biz_mkt',1);logb(b,'Ran a marketing campaign');save()}}
 else if(a==='evt'){accrue(b);if(b.evt)doEvt(b,+k)}
 else if(a==='sell')sell(b);
 render()});
addEventListener('keydown',e=>{if(e.code==='Escape')pop.style.display='none'});
window.gcBiz=()=>open();window.gcBizBuy=buy;window.gcBizOwn=id=>D.bz.some(x=>x.id===id);
window.gcBizBtn=b=>{if(!b||!PRICE[b.bk])return'';if(D.bz.some(x=>x.id===b.id))return'<div class="jc">🏪 <b>You own this business.</b><div class="pg" style="margin-top:6px"><button data-a="bizopen">Open the manager</button></div></div>';return'<div class="jc"><b>Own it</b><br>Buy '+esc(b.name)+' for <b>'+fm(PRICE[b.bk])+'</b>, then hire staff, upgrade it and collect the profit.<div class="pg" style="margin-top:6px"><button data-a="bizbuy">🏪 Buy this business</button></div></div>'};
window.gcBizShift=(id,perfect)=>{const b=D.bz.find(x=>x.id===id);if(!b)return;accrue(b);b.rep=cl(b.rep+(perfect?6:3),0,100);logb(b,'You worked a shift here'+(perfect?' (perfect)':''));save();sy('🏪 Your hands-on shift at your own business raised its reputation.')};
// every second: add up profit, tell the player when a register is full, and reload when the account changes
setInterval(()=>{try{if(key()!==ck)load();if(typeof paused!=='undefined'&&paused&&pop.style.display!=='flex')return;for(const b of D.bz){accrue(b);const cap=calc(b).net*capH(b);if(cap>0&&b.pend>=cap-1){if(!full[b.id]){full[b.id]=1;sy('🏪 The register at '+b.name+' is full. Collect it in MENU > My business.')}}else full[b.id]=0}
 rc++;if(pop.style.display==='flex'&&rc%4===0)render();if(rc%30===0)save()}catch(e){}},1000);
addEventListener('pagehide',()=>{try{for(const b of D.bz)accrue(b);save()}catch(e){}});
load();
})();
