// ================= v130 DEVELOPER INBOX: the owner reads suggestions and bug reports inside the game =================
// Only accounts listed in the Supabase table public.game_admins (SUPABASE_INBOX_SETUP.sql) can read the two tables (row-level security), so for everyone
// else this block does nothing: it asks game_admins for the signed-in account's own row, and only if it exists adds MENU > Help > "Inbox" (data-a="inbox").
// The button is added and removed at run time (so it is not in the static menu HTML and the menu finder only lists it for the owner), and shows the
// number of open items. The inbox has two tabs (Suggestions, Bugs), newest first, an Open / All filter, and "Mark done" / "Reopen" (the `done` column).
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const client=()=>{try{return typeof mpClient!=='undefined'?mpClient:null}catch(e){return null}};
const me=()=>{try{return (typeof acct!=='undefined'&&acct)?acct.id:null}catch(e){return null}};
let adminFor=null,checkedFor=null,btn=null,openN=0,tab='suggestions',filt='open',rows=[],busy=false;
const menuPop=$('menuPop');

function setBtn(){if(btn)btn.textContent='📥 Inbox'+(openN?' ('+openN+')':'')}
function addBtn(){if(btn&&btn.isConnected)return;const h=menuPop&&menuPop.querySelector('button[data-a="howto"]');if(!h)return;
 btn=document.createElement('button');btn.dataset.a='inbox';btn.type='button';btn.onclick=()=>{menuPop.style.display='none';window.gcInbox()};h.parentNode.appendChild(btn);setBtn()}
function rmBtn(){if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null;openN=0}

async function check(){
 const id=me(),c=client();
 if(!id){if(adminFor){adminFor=null;rmBtn()}checkedFor=null;return}
 if(!c||checkedFor===id)return;checkedFor=id;
 try{const r=await c.from('game_admins').select('user_id').eq('user_id',id).limit(1);
  if(r&&!r.error&&r.data&&r.data.length){adminFor=id;addBtn();count()}else{adminFor=null;rmBtn()}}catch(e){checkedFor=null}}
async function count(){
 if(!adminFor)return;const c=client();if(!c)return;
 try{const a=await c.from('suggestions').select('id',{count:'exact',head:true}).eq('done',false),b=await c.from('bug_reports').select('id',{count:'exact',head:true}).eq('done',false);
  openN=(a.count||0)+(b.count||0);setBtn()}catch(e){}}
setInterval(check,3000);setInterval(count,60000);

const pop=document.createElement('div');pop.id='ibPop';pop.className='pop';
pop.innerHTML='<div class="popCard"><h2>📥 Developer inbox <button class="x" data-x>Close</button></h2>'
 +'<div id="ibTabs"><button data-t="suggestions">💡 Suggestions</button><button data-t="bug_reports">🐛 Bugs</button></div>'
 +'<div id="ibFilt"><button data-f="open">Open</button><button data-f="all">All</button><button data-f="refresh">↻ Refresh</button></div><div id="ibList"></div></div>';
document.body.appendChild(pop);
{const st=document.createElement('style');st.textContent='#ibTabs,#ibFilt{display:flex;gap:6px;margin:0 0 8px}#ibTabs button,#ibFilt button{flex:1;border:1px solid #ffffff44;border-radius:9px;padding:10px 6px;background:#263d34;color:#fff;font-weight:800;font-size:12px;cursor:pointer;min-height:42px}#ibTabs button.on,#ibFilt button.on{background:#2f8f5b;border-color:#9fe3b3}#ibTabs i{font-style:normal;opacity:.8}.ibc{border:1px solid #ffffff2a;border-radius:10px;padding:10px;margin:0 0 8px;font-size:13px;line-height:1.4;background:#0f1d19;word-break:break-word}.ibc.dn{opacity:.55}.ibc small{display:block;opacity:.7;font-size:11px;margin-bottom:4px}.ibc .k{font-size:11px;opacity:.7;margin-top:6px}.ibc .k b{opacity:1}.ibc button{margin-top:8px;border:1px solid #ffffff44;border-radius:8px;padding:8px 12px;background:#263d34;color:#fff;font-weight:800;font-size:12px;cursor:pointer}';document.head.appendChild(st)}

async function load(){
 const c=client(),L=$('ibList');if(!c||!adminFor){L.innerHTML='<p style="opacity:.8">Sign in with the owner account first.</p>';return}
 L.innerHTML='<p style="opacity:.8">Loading…</p>';
 try{let q=c.from(tab).select('*').order('created_at',{ascending:false}).limit(100);if(filt==='open')q=q.eq('done',false);
  const r=await q;if(r.error)throw new Error(r.error.message);rows=r.data||[];draw()}catch(e){L.innerHTML='<p style="color:#ffb0a0">Could not load: '+esc(e.message||e)+'</p>'}
}
function draw(){
 pop.querySelectorAll('#ibTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 pop.querySelectorAll('#ibFilt button[data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===filt));
 const L=$('ibList');if(!rows.length){L.innerHTML='<p style="opacity:.8">'+(filt==='open'?'Nothing open. All caught up!':'Nothing here yet.')+'</p>';return}
 const bug=tab==='bug_reports',kv=(k,v)=>v?'<div class="k"><b>'+k+':</b> '+esc(v)+'</div>':'';
 L.innerHTML=rows.map(r=>'<div class="ibc'+(r.done?' dn':'')+'" data-id="'+r.id+'"><small>'+esc(new Date(r.created_at).toLocaleString())+' · '+esc(r.username||'guest')+(bug?'':' · '+esc(r.kind||''))+(r.app_version?' · '+esc(r.app_version):'')+'</small>'
  +esc(r.message).replace(/\n/g,'<br>')+(bug?kv('Doing',r.steps)+kv('Where',r.place)+kv('Errors',r.errors)+kv('Screen',r.screen):'')+kv('Contact',r.contact)+kv('Player id',r.player_id)
  +'<br><button data-d="'+r.id+'">'+(r.done?'Reopen':'Mark done')+'</button></div>').join('')}
async function toggle(id){
 if(busy)return;const r=rows.find(x=>String(x.id)===String(id)),c=client();if(!r||!c)return;busy=true;
 try{const u=await c.from(tab).update({done:!r.done}).eq('id',r.id);if(u.error)throw new Error(u.error.message);r.done=!r.done;if(filt==='open')rows=rows.filter(x=>x!==r);draw();count()}
 catch(e){alert('Could not update: '+(e.message||e))}finally{busy=false}}
pop.addEventListener('click',e=>{
 if(e.target===pop||e.target.hasAttribute('data-x')){pop.style.display='none';return}
 const t=e.target.closest('[data-t]');if(t){tab=t.dataset.t;load();return}
 const f=e.target.closest('[data-f]');if(f){if(f.dataset.f==='refresh'){load();return}filt=f.dataset.f;load();return}
 const d=e.target.closest('[data-d]');if(d)toggle(d.dataset.d)});
window.gcInbox=()=>{if(!adminFor)return;pop.style.display='flex';load()};
setTimeout(check,2500);
})();
