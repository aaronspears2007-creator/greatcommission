// ================= v127 SUGGESTIONS: players send feature ideas to the developer =================
// MENU > Help, Police & Save > Suggest a feature. Each suggestion is one row in the Supabase table public.suggestions
// (create it by running SUPABASE_SUGGESTIONS_SETUP.sql). Players can only insert; the owner reads them in Supabase > Table Editor.
// If sending fails (offline, table missing) the text is kept in localStorage (gc_suggest_queue) and retried on the next open / page load.
// Limits: 1000 characters, 1 send per 30 s and 5 per day on the device (gc_suggest_log); the database also caps 5 per player per hour.
(function(){
const $=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const MAXLEN=1000,MINLEN=5,COOL_MS=30000,DAY_MAX=5,QK='gc_suggest_queue',LK='gc_suggest_log',VER='v135';
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const client=()=>{try{if(typeof mpClient!=='undefined'&&!mpClient&&window.supabase&&window.supabase.createClient)mpClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);return typeof mpClient!=='undefined'?mpClient:null}catch(e){return null}};
const who=()=>{try{return (typeof acct!=='undefined'&&acct&&acct.name)?acct.name:(($('mpName')&&$('mpName').value)||'').trim().slice(0,20)||'guest'}catch(e){return 'guest'}};
const pid=()=>{try{return String(typeof MP_ID!=='undefined'?MP_ID:'').slice(0,64)||null}catch(e){return null}};
const recent=()=>rd(LK,[]).filter(t=>Date.now()-t<864e5);

const pop=document.createElement('div');pop.id='sgPop';pop.className='pop';
pop.innerHTML='<div class="popCard"><h2>💡 Suggest a feature <button class="x" data-x>Close</button></h2>'
 +'<p style="font-size:13px;line-height:1.4;margin:0 0 8px">Got an idea to make the game better? Tell the developer. Every suggestion is read.</p>'
 +'<select id="sgKind"><option value="feature">💡 A new feature or idea</option><option value="other">💬 Something else</option></select>'
 +'<textarea id="sgText" rows="6" maxlength="'+MAXLEN+'" placeholder="Describe your idea. What should it do, and why would it be fun?"></textarea>'
 +'<div id="sgCount">0 / '+MAXLEN+'</div>'
 +'<input id="sgContact" type="text" maxlength="120" placeholder="Optional: how to reach you (email or name)" autocomplete="off">'
 +'<button id="sgSend" type="button">SEND SUGGESTION</button><div id="sgMsg" role="status"></div></div>';
document.body.appendChild(pop);
{const st=document.createElement('style');st.textContent='#sgPop select,#sgPop textarea,#sgPop input{width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;border-radius:10px;border:2px solid #4c7a63;background:#0c1613;color:#fff;font:inherit;font-size:16px}#sgPop textarea{resize:vertical;min-height:110px}#sgCount{text-align:right;font-size:11px;opacity:.7;margin:-4px 2px 6px}#sgSend{display:block;width:100%;min-height:46px;border:0;border-radius:10px;background:#2f8f5b;color:#fff;font-weight:900;font-size:14px;letter-spacing:1px;cursor:pointer}#sgSend:disabled{opacity:.5;cursor:default}#sgMsg{font-size:13px;line-height:1.4;margin-top:8px;min-height:18px}#sgMsg.ok{color:#9fe3b3}#sgMsg.er{color:#ffb0a0}';document.head.appendChild(st)}
const T=$('sgText'),C=$('sgContact'),K=$('sgKind'),S=$('sgSend'),M=$('sgMsg'),N=$('sgCount');
// typing must not move the player or trigger game hotkeys
[T,C,K].forEach(el=>['keydown','keyup','keypress'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation())));
const say_=(t,c)=>{M.textContent=t||'';M.className=c||''};
T.addEventListener('input',()=>{N.textContent=T.value.length+' / '+MAXLEN});

async function post(row){
 const c=client();if(!c)throw new Error('offline');
 const r=await c.from('suggestions').insert(row);
 if(r&&r.error)throw new Error(r.error.message||'failed');
}
let flushing=false;
async function flush(){
 if(flushing)return;const q=rd(QK,[]);if(!q.length)return;flushing=true;
 try{const left=[];for(const row of q){try{await post(row)}catch(e){left.push(row)}}
  wr(QK,left.slice(0,10))}finally{flushing=false}}
setTimeout(flush,8000);

async function send(){
 const text=T.value.trim();
 if(text.length<MINLEN){say_('Please write a little more (at least '+MINLEN+' characters).','er');return}
 const log=recent();
 if(log.length&&Date.now()-log[log.length-1]<COOL_MS){say_('Please wait a few seconds before sending another one.','er');return}
 if(log.length>=DAY_MAX){say_('You have sent '+DAY_MAX+' today. Thank you! Please try again tomorrow.','er');return}
 const row={kind:K.value,message:text.slice(0,MAXLEN),contact:C.value.trim().slice(0,120)||null,username:who().slice(0,40),player_id:pid(),app_version:VER,device:(navigator.userAgent||'').slice(0,200)};
 S.disabled=true;say_('Sending…');
 let ok=false;
 try{await post(row);ok=true}catch(e){
  const q=rd(QK,[]);q.push(row);wr(QK,q.slice(-10));
  say_('Could not send it right now. It is saved on this device and will be sent automatically next time.','er')}
 log.push(Date.now());wr(LK,log);
 if(ok){T.value='';N.textContent='0 / '+MAXLEN;say_('Sent! Thank you, the developer will read it.','ok');ae('stat','suggestions_sent',1);try{gcSfx('ding')}catch(e){}}
 S.disabled=false}
S.addEventListener('click',send);
pop.addEventListener('click',e=>{if(e.target===pop||e.target.hasAttribute('data-x'))pop.style.display='none'});
window.gcSuggest=()=>{say_('');pop.style.display='flex';flush();setTimeout(()=>{try{T.focus()}catch(e){}},50)};
})();
