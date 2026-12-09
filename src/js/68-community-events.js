// ================= v159 COMMUNITY EVENTS: church potluck, VBS, Easter egg hunt and Christmas outreach at a church you joined =================
// Stand at a church you joined (the same 55 m used for services) while an event is on and a "COMMUNITY EVENT" button appears in the action stack. Events follow the game calendar and clock:
//   Potluck: Sundays 12:00-14:00 ($10 for a dish) | VBS (kids' Bible school): weekdays Jun-Aug 9:00-12:00 (free)
//   Easter egg hunt: Saturday in Easter week 10:00-13:00 (free) | Christmas outreach: Dec 20-25 10:00-17:00 ($15 for gift bags) | Thanksgiving food drive: the 4th Thursday of November 10:00-14:00 ($20 for boxes).
// One time per event, church and day (saved per account as gc_comm_<id>). Each gives a little energy (gcLeisure). Stats comm_events and comm_kinds (achievements Community Heart, Every Season).
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),key=()=>'gc_comm_'+uid();
const EV=[
 {k:'potluck',e:'\uD83C\uDF72',n:'Church potluck',cost:10,en:15,on:(I,h)=>I.wd===0&&h>=12&&h<14,t:'You bring a dish and sit with people you do not know yet. Someone says, "Taste and see." The food is good and the table is full.'},
 {k:'vbs',e:'\uD83C\uDFA8',n:'Vacation Bible school',cost:0,en:10,on:(I,h)=>I.wd>=1&&I.wd<=5&&I.m>=6&&I.m<=8&&h>=9&&h<12,t:'You help a table of kids with a craft and a Bible story. One of them asks you a very good question about Jesus. You get to answer.'},
 {k:'egg',e:'\uD83E\uDD5A',n:'Easter egg hunt',cost:0,en:10,on:(I,h)=>I.seasons&&I.seasons.easter&&I.wd===6&&h>=10&&h<13,t:'Kids race across the lawn with baskets. You hide the last few eggs well, then share why Easter matters. He is risen.'},
 {k:'drive',e:'\uD83E\uDD6B',n:'Thanksgiving food drive',cost:20,en:10,on:(I,h)=>I.m===11&&I.wd===4&&I.d>=22&&I.d<=28&&h>=10&&h<14,t:'You fill boxes with canned food, rice and bread and carry them to the trucks. Families will eat well tonight. It is good to give thanks by giving.'},
 {k:'xmas',e:'\uD83C\uDF81',n:'Christmas outreach',cost:15,en:10,on:(I,h)=>I.m===12&&I.d>=20&&I.d<=25&&h>=10&&h<17,t:'You pack gift bags and hand them to neighbors on the church steps. A man who has not smiled in a while says thank you.'}];
const ld=()=>{let o={};try{o=JSON.parse(localStorage.getItem(key()))||{}}catch(e){}o.done=o.done||{};o.kinds=o.kinds||{};return o},sv=o=>{try{localStorage.setItem(key(),JSON.stringify(o));window.cpDirty&&cpDirty()}catch(e){}};
const bt=document.createElement('button');bt.id='commBtn';bt.style.cssText='display:none;background:#7a4a2a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
let cur=null,lastTxt='';
function now(){const I=gcDateInfo(),m=String(I.time||'').match(/(\d+):(\d+)\s*(AM|PM)?/i);let h=typeof tod!=='undefined'?tod:12;return{I,h}}
function find(){if(typeof P==='undefined'||!window.gcChurchMenuState||!window.gcDateInfo||window.HIN||paused||over||(typeof drv!=='undefined'&&drv))return null;
 const s=gcChurchMenuState();if(!s||!s.mem)return null;const{I,h}=now(),o=ld(),day=I.y+'-'+I.m+'-'+I.d;
 for(const ev of EV){if(!ev.on(I,h))continue;const id=ev.k+'|'+day+'|'+s.nm;if(o.done[id])continue;return{ev,id,nm:s.nm}}return null}
setInterval(()=>{try{cur=find();if(cur){const t=cur.ev.e+' '+cur.ev.n.toUpperCase()+(cur.ev.cost?' ($'+cur.ev.cost+')':'');if(t!==lastTxt){bt.textContent=t;lastTxt=t}bt.style.display='block'}else bt.style.display='none'}catch(e){bt.style.display='none'}},700);
bt.onclick=()=>{if(!cur)return;const c=cur,ev=c.ev;
 if(ev.cost&&Math.floor(missionReward)<ev.cost){sy('You need $'+ev.cost+' for this ('+ev.n.toLowerCase()+').');return}
 const o=ld();if(o.done[c.id])return;
 if(ev.cost){missionReward=Math.max(0,missionReward-ev.cost);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward)}
 o.done[c.id]=1;const keys=Object.keys(o.done);if(keys.length>60)keys.slice(0,keys.length-60).forEach(k=>delete o.done[k]);o.kinds[ev.k]=1;sv(o);
 try{gcLeisure(ev.en)}catch(e){}try{gcSfx('ding')}catch(e){}
 ae('stat','comm_events',1);ae('max','comm_kinds',Object.keys(o.kinds).length);
 try{banner(ev.e+' '+ev.n.toUpperCase(),c.nm,4500)}catch(e){}sy(ev.t+' (+'+ev.en+' energy)');bt.style.display='none';cur=null};
})();
