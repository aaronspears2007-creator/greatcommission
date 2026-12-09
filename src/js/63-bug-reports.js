// ================= v128 BUG REPORTS: players report problems to the developer =================
// MENU > Help, Police & Save > Report a bug. One row per report in the Supabase table public.bug_reports (SUPABASE_BUGS_SETUP.sql).
// Same pattern as v127 suggestions: insert-only for players, owner reads in Supabase > Table Editor. Failed sends wait in gc_bug_queue and retry.
// Each report also attaches what the game knows: version, screen size, position (lat, lon, country) and the last script errors seen on this device
// (a ring buffer of 8, filled from the moment this block loads, and the player is told before sending). Limits: 30 s between sends, 5 a day, 1000 characters.
(function(){
const $=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const MAXLEN=1000,MINLEN=5,COOL_MS=30000,DAY_MAX=5,QK='gc_bug_queue',LK='gc_bug_log',VER='v135';
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const client=()=>{try{if(typeof mpClient!=='undefined'&&!mpClient&&window.supabase&&window.supabase.createClient)mpClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);return typeof mpClient!=='undefined'?mpClient:null}catch(e){return null}};
const who=()=>{try{return (typeof acct!=='undefined'&&acct&&acct.name)?acct.name:(($('mpName')&&$('mpName').value)||'').trim().slice(0,20)||'guest'}catch(e){return 'guest'}};
const pid=()=>{try{return String(typeof MP_ID!=='undefined'?MP_ID:'').slice(0,64)||null}catch(e){return null}};
const recent=()=>rd(LK,[]).filter(t=>Date.now()-t<864e5);
const ERR=[];
const addErr=t=>{t=String(t||'').replace(/\s+/g,' ').slice(0,240);if(!t)return;ERR.push(t);if(ERR.length>8)ERR.shift()};
window.addEventListener('error',e=>addErr((e.message||'error')+(e.lineno?' @'+e.lineno+':'+(e.colno||0):'')));
window.addEventListener('unhandledrejection',e=>addErr('promise: '+((e.reason&&e.reason.message)||e.reason)));
const errText=()=>ERR.join(' | ').slice(0,1900);
function place(){try{const c=toLL(P.position.x,P.position.z);return (+c[0]).toFixed(4)+','+(+c[1]).toFixed(4)+','+(typeof placeCC==='string'?placeCC:'')}catch(e){return ''}}

const pop=document.createElement('div');pop.id='bgPop';pop.className='pop';
pop.innerHTML='<div class="popCard"><h2>🐛 Report a bug <button class="x" data-x>Close</button></h2>'
 +'<p style="font-size:13px;line-height:1.4;margin:0 0 8px">Something broken or not working right? Tell the developer what happened.</p>'
 +'<textarea id="bgText" rows="4" maxlength="'+MAXLEN+'" placeholder="What went wrong?"></textarea>'
 +'<textarea id="bgSteps" rows="3" maxlength="'+MAXLEN+'" placeholder="Optional: what were you doing when it happened? Can you make it happen again?"></textarea>'
 +'<input id="bgContact" type="text" maxlength="120" placeholder="Optional: how to reach you (email or name)" autocomplete="off">'
 +'<div id="bgInfo"></div>'
 +'<button id="bgSend" type="button">SEND BUG REPORT</button><div id="bgMsg" role="status"></div></div>';
document.body.appendChild(pop);
{const st=document.createElement('style');st.textContent='#bgPop textarea,#bgPop input{width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;border-radius:10px;border:2px solid #4c7a63;background:#0c1613;color:#fff;font:inherit;font-size:16px}#bgPop textarea{resize:vertical}#bgInfo{font-size:11px;line-height:1.4;opacity:.75;margin:0 0 10px;word-break:break-word}#bgSend{display:block;width:100%;min-height:46px;border:0;border-radius:10px;background:#b5532f;color:#fff;font-weight:900;font-size:14px;letter-spacing:1px;cursor:pointer}#bgSend:disabled{opacity:.5;cursor:default}#bgMsg{font-size:13px;line-height:1.4;margin-top:8px;min-height:18px}#bgMsg.ok{color:#9fe3b3}#bgMsg.er{color:#ffb0a0}';document.head.appendChild(st)}
const T=$('bgText'),ST=$('bgSteps'),C=$('bgContact'),S=$('bgSend'),M=$('bgMsg'),I=$('bgInfo');
[T,ST,C].forEach(el=>['keydown','keyup','keypress'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation())));
const say_=(t,c)=>{M.textContent=t||'';M.className=c||''};
const info=()=>{I.textContent='Also sent with the report: game version '+VER+', your screen size, where you are on the map'+(ERR.length?', and the last error'+(ERR.length>1?'s':'')+' the game saw.':'.')};
async function post(row){
 const c=client();if(!c)throw new Error('offline');
 const r=await c.from('bug_reports').insert(row);
 if(r&&r.error)throw new Error(r.error.message||'failed');
}
let flushing=false;
async function flush(){
 if(flushing)return;const q=rd(QK,[]);if(!q.length)return;flushing=true;
 try{const left=[];for(const row of q){try{await post(row)}catch(e){left.push(row)}}wr(QK,left.slice(0,10))}finally{flushing=false}}
setTimeout(flush,9000);
async function send(){
 const text=T.value.trim();
 if(text.length<MINLEN){say_('Please describe the problem (at least '+MINLEN+' characters).','er');return}
 const log=recent();
 if(log.length&&Date.now()-log[log.length-1]<COOL_MS){say_('Please wait a few seconds before sending another one.','er');return}
 if(log.length>=DAY_MAX){say_('You have sent '+DAY_MAX+' reports today. Thank you! Please try again tomorrow.','er');return}
 const row={message:text.slice(0,MAXLEN),steps:ST.value.trim().slice(0,MAXLEN)||null,contact:C.value.trim().slice(0,120)||null,username:who().slice(0,40),player_id:pid(),app_version:VER,
  device:(navigator.userAgent||'').slice(0,200),screen:(innerWidth+'x'+innerHeight+'@'+(window.devicePixelRatio||1)).slice(0,40),place:place().slice(0,80),errors:errText()||null};
 S.disabled=true;say_('Sending…');
 let ok=false;
 try{await post(row);ok=true}catch(e){
  const q=rd(QK,[]);q.push(row);wr(QK,q.slice(-10));
  say_('Could not send it right now. It is saved on this device and will be sent automatically next time.','er')}
 log.push(Date.now());wr(LK,log);
 if(ok){T.value='';ST.value='';say_('Sent! Thank you, the developer will look into it.','ok');ae('stat','bugs_sent',1);try{gcSfx('ding')}catch(e){}}
 S.disabled=false}
S.addEventListener('click',send);
pop.addEventListener('click',e=>{if(e.target===pop||e.target.hasAttribute('data-x'))pop.style.display='none'});
window.gcBug=()=>{say_('');info();pop.style.display='flex';flush();setTimeout(()=>{try{T.focus()}catch(e){}},50)};
})();
