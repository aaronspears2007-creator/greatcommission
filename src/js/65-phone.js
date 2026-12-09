// ================= v131 PHONE: calendar, map, messages, prayer requests and your bank balance in one pocket screen =================
// MENU > Me & My Stuff > Phone (data-a="phone", shows the unread count). The home screen shows the time, date, wallet and savings, and has app icons that open
// the game's own screens (Maps = GPS, Calendar, Prayer, Letters, Journal, News, Passport). Messages is the one new app: a list of texts saved per account or guest
// (gc_phone_<id> = {m:[{id,t,f,x,a}], read:lastReadId, seen:{key:1}}, prefix in CPRE, cloud synced, newest 40 kept).
// Other code can send a text with window.gcPhoneMsg(from, text, key, action): `key` makes it send only once, `action` is one of ACTS (a button on the text).
// Automatic texts: a welcome, the daily mission each day, the weekly mission each week. Supply runs (v132) send their requests here.
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const KEY='gc_phone_',MAXM=40;
let D=null,loadedFor='';
function ld(){const u=uid();if(D&&loadedFor===u)return D;loadedFor=u;try{D=JSON.parse(localStorage.getItem(KEY+u))||{}}catch(e){D={}}
 if(!Array.isArray(D.m))D.m=[];if(!D.seen||typeof D.seen!=='object')D.seen={};D.read=Math.max(0,+D.read||0);D.next=Math.max(+D.next||0,...D.m.map(x=>+x.id||0))+0;return D}
function sv(){try{localStorage.setItem(KEY+uid(),JSON.stringify(D));if(window.cpDirty)window.cpDirty()}catch(e){}}
// actions a text may carry: label and the window function it opens
const ACTS={supply:['Open supply runs','gcSupply'],gps:['Open maps','gcGps'],mission:['Open mission desk',null],cal:['Open calendar','gcCal'],pray:['Open prayer list','gcPrayers']};
const unread=()=>{const d=ld();return d.m.filter(x=>x.id>d.read).length};
function paintBtn(){document.querySelectorAll('button[data-a="phone"]').forEach(b=>{const n=unread();b.textContent='💬 Messages & Bank'+(n?' ('+n+')':'')})}
window.gcPhoneMsg=(from,text,key,act)=>{try{const d=ld();if(key){if(d.seen[key])return false;d.seen[key]=Date.now();
  const ks=Object.keys(d.seen);if(ks.length>200)ks.sort((a,b)=>d.seen[a]-d.seen[b]).slice(0,ks.length-200).forEach(k=>delete d.seen[k])}
 const id=(d.m.length?Math.max(...d.m.map(x=>x.id)):0)+1;d.m.push({id,t:Date.now(),f:String(from||'').slice(0,40),x:String(text||'').slice(0,400),a:ACTS[act]?act:''});
 if(d.m.length>MAXM)d.m=d.m.slice(-MAXM);sv();paintBtn();if(pop.style.display==='flex'&&view==='msgs')draw();
 try{gcSfx('ding')}catch(e){}try{if(typeof say==='function')say('📱 New text from '+from)}catch(e){}return true}catch(e){return false}};
// ---- automatic texts
function autoMsgs(){try{
 if(typeof paused!=='undefined'&&paused)return;const d=ld();
 if(!d.seen.welcome)gcPhoneMsg('Mission Desk','Welcome to your phone. Texts from the mission desk and from people you help show up here. Tap an icon to open maps, the calendar, your prayer list and more.','welcome');
 if(typeof gcDailyId==='function'&&typeof missionTypes!=='undefined'){
  const dm=missionTypes.find(m=>m.id===gcDailyId()),k='daily-'+gcDayKey();
  if(dm&&!d.seen[k])gcPhoneMsg('Mission Desk','Today’s starred assignment: '+dm.name+'. Finish all three of today’s assignments for a bonus.',k,'mission');
  if(typeof gcWeeklyId==='function'&&typeof gcWeekKey==='function'){const wm=missionTypes.find(m=>m.id===gcWeeklyId()),wk='weekly-'+gcWeekKey(0);
   if(wm&&!d.seen[wk])gcPhoneMsg('Mission Desk','This week’s starred mission: '+wm.name+'. Keep your weekly streak going.',wk,'mission')}}
 }catch(e){}}
setInterval(autoMsgs,8000);setTimeout(autoMsgs,3000);setInterval(paintBtn,5000);setTimeout(paintBtn,1500);

// ---- the phone
const pop=document.createElement('div');pop.id='phPop';pop.className='pop';
pop.innerHTML='<div id="phBody"><div id="phTop"><span id="phTime"></span><span id="phDate"></span></div><div id="phScr"></div><div id="phBar"><button data-h="1" aria-label="Home">●</button><button data-x aria-label="Close phone">✕</button></div></div>';
document.body.appendChild(pop);
{const st=document.createElement('style');st.textContent='#phBody{width:min(320px,94vw);height:min(560px,88vh);background:#0b1118;border:3px solid #6f7f90;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 14px 50px #000c;color:#fff;font:600 14px system-ui}#phTop{display:flex;justify-content:space-between;padding:10px 18px 4px;font-size:12px;opacity:.85}#phScr{flex:1;overflow:auto;padding:8px 14px}#phBar{display:flex;justify-content:center;gap:30px;padding:8px 0 12px}#phBar button{width:44px;height:44px;border-radius:50%;border:1px solid #ffffff44;background:#1b2733;color:#fff;font-size:15px;cursor:pointer}.phCard{background:#15222f;border-radius:14px;padding:10px 12px;margin:0 0 10px}.phCard b{font-size:20px}.phCard small{display:block;opacity:.65;font-size:11px;font-weight:600}.phGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.phApp{border:0;background:#15222f;color:#fff;border-radius:16px;padding:12px 4px 8px;font:700 11px system-ui;cursor:pointer;position:relative;min-height:74px}.phApp span{display:block;font-size:28px;line-height:1.2}.phApp i{position:absolute;top:4px;right:8px;background:#e5483d;border-radius:9px;min-width:18px;height:18px;line-height:18px;font:800 11px system-ui;font-style:normal}.phMsg{background:#15222f;border-radius:14px 14px 14px 4px;padding:9px 12px;margin:0 0 9px;font-size:13px;line-height:1.4;font-weight:500}.phMsg.nw{border-left:4px solid #4aa3ff}.phMsg small{display:block;opacity:.6;font-size:11px;margin-bottom:3px;font-weight:700}.phMsg button{margin-top:7px;border:0;border-radius:9px;padding:8px 12px;background:#2f8f5b;color:#fff;font-weight:800;font-size:12px;cursor:pointer}';document.head.appendChild(st)}
const APPS=[['🧭','Maps',()=>window.gcGps&&gcGps()],['📅','Calendar',()=>window.gcCal&&gcCal()],['💬','Messages',null],['🙏','Prayer',()=>window.gcPrayers&&gcPrayers()],
 ['✉️','Letters',()=>window.gcLetters&&gcLetters()],['📖','Journal',()=>window.gcJournal&&gcJournal()],['📰','News',()=>window.gcNews&&gcNews()],['🛂','Passport',()=>window.gcPassport&&gcPassport()],['📦','Supply runs',()=>window.gcSupply&&gcSupply()]];
let view='home',tick=null;
const bank=()=>{try{const o=JSON.parse(localStorage.getItem('gc_bank_'+uid())||'null');return o&&typeof o.bal==='number'?Math.floor(o.bal):0}catch(e){return 0}};
const wallet=()=>{try{return Math.floor(missionReward)}catch(e){return 0}};
const money=n=>'$'+Number(n).toLocaleString('en-US');
function clock(){try{const i=gcDateInfo();$('phTime').textContent=i.time;$('phDate').textContent=i.dateStr}catch(e){}}
function draw(){clock();const S=$('phScr');
 if(view==='msgs'){const d=ld(),L=d.m.slice().reverse(),rd=d.read;
  S.innerHTML='<div class="phCard" style="background:none;padding:0 0 6px"><b style="font-size:17px">💬 Messages</b></div>'+(L.length?L.map(x=>'<div class="phMsg'+(x.id>rd?' nw':'')+'"><small>'+esc(x.f)+' · '+esc(new Date(x.t).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))+'</small>'+esc(x.x)+(x.a&&ACTS[x.a]?'<br><button data-act="'+x.a+'">'+esc(ACTS[x.a][0])+'</button>':'')+'</div>').join(''):'<p style="opacity:.7;font-weight:500">No messages yet.</p>');
  const top=L.length?L[0].id:0;if(top>d.read){ae('stat','phone_msgs',L.filter(x=>x.id>d.read).length);d.read=top;sv();paintBtn()}return}
 const n=unread();
 S.innerHTML='<div class="phCard"><small>Wallet</small><b>'+money(wallet())+'</b><small style="margin-top:6px">Savings at the bank</small><b>'+money(bank())+'</b></div><div class="phGrid">'+APPS.map((a,i)=>a[1]==='Supply runs'&&!window.gcSupply?'':'<button class="phApp" data-i="'+i+'"><span>'+a[0]+'</span>'+a[1]+(a[1]==='Messages'&&n?'<i>'+n+'</i>':'')+'</button>').join('')+'</div>'}
function openPhone(v){view=v||'home';draw();pop.style.display='flex';clearInterval(tick);tick=setInterval(()=>{if(pop.style.display!=='flex'){clearInterval(tick);return}clock();if(view==='home')draw()},2000)}
function closePhone(){pop.style.display='none';clearInterval(tick)}
pop.addEventListener('click',e=>{
 if(e.target===pop||e.target.closest('[data-x]')){closePhone();return}
 if(e.target.closest('[data-h]')){view='home';draw();return}
 const ap=e.target.closest('[data-i]');if(ap){const a=APPS[+ap.dataset.i];ae('stat','phone_apps',1);if(!a[2]){view='msgs';draw()}else{closePhone();a[2]()}return}
 const ac=e.target.closest('[data-act]');if(ac){const k=ac.dataset.act;closePhone();if(k==='mission'){const b=$('missionBtn');if(b)b.click()}else{const f=window[ACTS[k][1]];if(f)f()}}});
window.gcPhone=()=>{ae('stat','phone_opens',1);openPhone('home')};
window.gcPhoneN=unread;
})();
