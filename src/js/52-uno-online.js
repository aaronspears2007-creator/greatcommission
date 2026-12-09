// ---------------- v112 UNO ONLINE: a real Uno table against other players over the multiplayer server ----------------
// The server (uno.mjs) owns the game and only sends each player their own hand. This block is just the screen.
// Messages: send {a:'watch'|'unwatch'|'create'|'join'|'start'|'again'|'reset'|'leave'|'play'|'draw'|'pass'|'uno'|'catch'}
// and receive {k:'lobby'|'table'|'left'|'err'} through window.gcUnoMsg (registered in connectMultiplayer).
(()=>{try{
const $=id=>document.getElementById(id),sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UC={r:'#d33',y:'#d9a800',g:'#2a9a3a',b:'#2a62d4',w:'#222'},SYM={r:'●',y:'◆',g:'▲',b:'■',w:'✦'},UL={S:'⊘',R:'⇄',D:'+2',W:'★',F:'+4'},CN={r:'red',y:'yellow',g:'green',b:'blue'};
let ov=null,pill=null,view='lobby',tables=[],tb=null,pick=null,err='',errT=0,lastEv=0,lastTurn=null,counted='',started='',wt=0,tk=0,connNote='';
const me=()=>MP_ID;
const send=p=>{try{if(typeof mpChannel!=='undefined'&&mpChannel&&mpConnected)mpChannel.send({event:'uno',payload:{...p,name:mpName()}})}catch(e){}};
const canPlay=c=>tb&&tb.top&&(c[0]==='w'||c[0]===tb.col||c[1]===tb.top[1]);
const card=(c,i,glow,dim,small)=>{const w=small?40:52,h=small?60:78;return '<div '+(i>=0?'data-k="'+i+'"':'')+' style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:'+w+'px;height:'+h+'px;margin:3px;border-radius:8px;border:3px solid #fff;background:'+UC[c[0]]+';font:900 '+(small?17:22)+'px sans-serif;color:#fff;flex:0 0 auto;'+(glow?'transform:translateY(-9px);box-shadow:0 0 12px #fff;cursor:pointer;':'')+(dim?'opacity:.5;':'')+'"><span style="position:absolute;left:4px;top:1px;font-size:10px">'+SYM[c[0]]+'</span>'+(UL[c[1]]||c[1])+'<span style="position:absolute;right:4px;bottom:1px;font-size:10px">'+SYM[c[0]]+'</span></div>'};
const btn=(a,txt,bg,extra)=>'<button data-a="'+a+'" '+(extra||'')+' style="padding:11px 16px;margin:4px;font:800 15px sans-serif;color:#fff;background:'+(bg||'#2a6a44')+';border:2px solid #fff;border-radius:10px">'+txt+'</button>';

function body(){
 if(!ov)return;const B=$('uoB');if(!B)return;
 const conn=(typeof mpConnected!=='undefined'&&mpConnected);
 let h='';
 const er=(err&&Date.now()<errT)?'<div style="margin:8px;padding:8px;background:#7a1f1f;border-radius:8px">'+esc(err)+'</div>':'';
 if(!conn){
  h='<div style="padding:18px;text-align:center">You are not connected to the multiplayer server.<br><br>'+btn('connect','Connect to multiplayer')+'<div style="margin-top:8px;font-weight:400;opacity:.8">Online Uno runs on the same server as the shared world.</div></div>';
 }else if(view==='lobby'||!tb){
  h='<div style="padding:12px;max-width:560px;margin:0 auto"><div style="font-size:18px;margin-bottom:6px">Open tables</div>'+er;
  if(!tables.length)h+='<div style="padding:14px;opacity:.8;font-weight:400">No tables yet. Create one and ask a friend to join, or wait for someone to open a table.</div>';
  for(const t of tables){const can=t.status==='lobby'&&t.n<t.max;h+='<div style="display:flex;align-items:center;gap:8px;margin:6px 0;padding:10px;background:#0b2016;border-radius:10px"><div style="flex:1">'+esc(t.name)+'<div style="font-weight:400;font-size:12px;opacity:.8">'+t.n+'/'+t.max+' players · '+(t.status==='lobby'?'waiting':'in a game')+'</div></div>'+(can?btn('join','Join','#2a6a44','data-t="'+esc(t.id)+'"'):'<span style="opacity:.6;font-weight:400">'+(t.n>=t.max?'full':'playing')+'</span>')+'</div>'}
  h+='<div style="text-align:center;margin-top:10px">'+btn('create','+ Create a table','#8a4a1b')+'</div><div style="font-weight:400;font-size:12px;opacity:.75;text-align:center;margin-top:8px">2 to 8 players. Match the top card by colour or number. Say UNO! on your next-to-last card, or someone can catch you.</div></div>';
 }else if(tb.status==='lobby'){
  const host=tb.host===me(),n=tb.seats.length;
  h='<div style="padding:12px;max-width:560px;margin:0 auto"><div style="font-size:18px">'+esc(tb.name)+'</div><div style="margin:6px 0;opacity:.85;font-weight:400">'+esc(tb.msg||'')+'</div>'+er;
  h+=tb.seats.map(s=>'<div style="margin:5px 0;padding:9px 12px;background:#0b2016;border-radius:10px">'+(s.id===tb.host?'👑 ':'🧑 ')+esc(s.name)+(s.id===me()?' (you)':'')+(s.wins?' · '+s.wins+' win'+(s.wins>1?'s':''):'')+'</div>').join('');
  h+='<div style="text-align:center;margin-top:10px">'+(host?(n>=tb.min?btn('start','Start the game','#2a6a44'):'<div style="opacity:.8;font-weight:400">Waiting for at least one more player…</div>'):'<div style="opacity:.8;font-weight:400">Waiting for the host to start…</div>')+btn('leave','Leave table','#7a1f1f')+'</div></div>';
 }else{
  const mine=tb.turn===me(),done=tb.status==='done',hand=tb.you.map((c,i)=>({c,i})).sort((a,b)=>(a.c[0]<b.c[0]?-1:a.c[0]>b.c[0]?1:0)||(a.c[1]<b.c[1]?-1:1));
  const meSeat=tb.seats.find(s=>s.id===me())||{},pend=tb.pend&&tb.pend!==me()?tb.seats.find(s=>s.id===tb.pend):null;
  h='<div style="display:flex;flex-direction:column;min-height:100%;padding:8px;text-align:center">';
  h+='<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">'+tb.seats.filter(s=>s.id!==me()).map(s=>'<div style="min-width:78px;padding:6px 8px;border-radius:10px;background:#0b2016;border:3px solid '+(tb.turn===s.id?'#ffe070':'transparent')+';'+(s.gone?'opacity:.35;':'')+'"><div style="font-size:13px;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(s.name)+'</div><div style="font-size:12px">'+(s.gone?'out':s.off?'away':s.n+' card'+(s.n===1?'':'s'))+(s.n===1&&!s.gone?' · <b style="color:#ffe070">UNO</b>':'')+'</div>'+(s.wins?'<div style="font-size:11px;opacity:.8">🏆 '+s.wins+'</div>':'')+'</div>').join('')+'</div>';
  h+='<div style="margin:8px 0 4px;min-height:36px;color:#ffe9a0">'+esc(tb.msg||'')+'</div>'+er;
  h+='<div style="display:flex;align-items:center;justify-content:center;gap:16px;margin:4px 0"><div data-a="draw" style="width:56px;height:84px;border-radius:8px;border:3px solid #fff;background:#333;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;cursor:pointer;'+(mine&&!tb.drew&&!done?'box-shadow:0 0 12px #ffe070;':'opacity:.7;')+'">DRAW<span style="font-size:10px;opacity:.8">'+tb.deck+' left</span></div>'+(tb.top?card(tb.top,-1):'')+'<div title="Current colour" style="width:30px;height:30px;border-radius:50%;background:'+UC[tb.col]+';border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:13px">'+SYM[tb.col]+'</div></div>';
  h+='<div style="font-size:12px;opacity:.85">'+(done?'Round over':(mine?'<b style="color:#ffe070">YOUR TURN</b>':'Waiting for '+esc((tb.seats.find(s=>s.id===tb.turn)||{name:'…'}).name))+' · ⏱ <span id="uoS">'+tb.sec+'</span>s')+' · '+(tb.dir>0?'⟳':'⟲')+' · colour '+CN[tb.col]+'</div>';
  if(pick!==null)h+='<div style="margin:8px">Pick a colour: '+'rygb'.split('').map(c=>'<button data-c="'+c+'" style="width:50px;height:50px;border-radius:50%;border:3px solid #fff;background:'+UC[c]+';margin:4px;color:#fff;font-size:16px">'+SYM[c]+'</button>').join('')+'</div>';
  else if(done){const wn=tb.seats.find(s=>s.id===tb.winner);h+='<div style="margin:10px;padding:12px;background:#0b2016;border-radius:12px"><div style="font-size:20px">🃏 '+(tb.winner===me()?'You win!':esc(wn?wn.name:'Nobody')+' wins')+'</div>'+(tb.host===me()?btn('again','Play again','#2a6a44')+btn('reset','Open the table','#8a4a1b'):'<div style="opacity:.8;font-weight:400;margin-top:4px">Waiting for the host to start another round…</div>')+btn('leave','Leave table','#7a1f1f')+'</div>'}
  else{h+='<div style="margin:6px">'+((meSeat.n<=2&&meSeat.n>0&&!meSeat.said&&!meSeat.gone)?btn('uno','UNO!','#d33'):'')+(pend?btn('catch','Catch '+esc(pend.name)+'!','#b85a00'):'')+(mine&&tb.drew?btn('pass','Pass','#444'):'')+'</div>'}
  h+='<div style="flex:1"></div><div style="max-width:620px;margin:0 auto;padding-top:14px">'+hand.map(x=>card(x.c,x.i,mine&&pick===null&&!done&&(!tb.drew||x.i===tb.drewIdx)&&canPlay(x.c),!(mine&&!done&&(!tb.drew||x.i===tb.drewIdx)&&canPlay(x.c)))).join('')+'</div>';
  if(!done)h+='<div style="margin-top:6px">'+btn('leave','Leave table','#5a2020')+'</div>';
  h+='</div>';
 }
 B.innerHTML=h;
 const t=$('uoT');if(t)t.textContent='🃏 Uno online'+(tb&&view==='table'?' · '+tb.name:'');
}
function pillUpdate(){
 if(!tb||(ov&&ov.style.display!=='none')){if(pill)pill.style.display='none';return}
 if(!pill){pill=document.createElement('button');pill.style.cssText='background:#2a6a44;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800;display:none';pill.onclick=()=>window.gcUnoOnline();document.getElementById('actStack').appendChild(pill)}
 const mine=tb.status==='play'&&tb.turn===me();pill.textContent=mine?'🃏 UNO: YOUR TURN':'🃏 Back to Uno table';pill.style.background=mine?'#b85a00':'#2a6a44';pill.style.display='block';
}
function build(){
 if(ov)return;ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:12;background:#12301f;color:#fff;font:700 15px sans-serif;display:none;flex-direction:column;user-select:none;-webkit-user-select:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
 ov.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:#0b2016"><span id="uoT" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🃏 Uno online</span><button data-a="hide" style="padding:8px 12px;font-weight:800;color:#fff;background:#333;border:2px solid #fff;border-radius:8px">'+'Hide'+'</button></div><div id="uoB" style="flex:1;overflow:auto"></div>';
 document.body.appendChild(ov);
 ov.addEventListener('click',e=>{
  const kc=e.target.closest('[data-k]');
  if(kc){if(!tb||tb.status!=='play'||tb.turn!==me()){sfx('buzz');return}const i=+kc.dataset.k,c=tb.you[i];if(!c||pick!==null)return;if(tb.drew&&i!==tb.drewIdx){sfx('buzz');return}if(!canPlay(c)){sfx('buzz');return}if(c[0]==='w'){pick=i;body();return}sfx('click');send({a:'play',i});return}
  const cc=e.target.closest('[data-c]');
  if(cc){const i=pick;pick=null;if(i===null)return;sfx('click');send({a:'play',i,ch:cc.dataset.c});body();return}
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='hide'){ov.style.display='none';if(!tb)send({a:'unwatch'});pillUpdate();return}
  if(a==='connect'){try{$('mpConnect').click()}catch(er){}return}
  if(a==='create'||a==='start'||a==='again'||a==='reset'||a==='pass'||a==='catch'){sfx('click');send({a});return}
  if(a==='join'){sfx('click');send({a:'join',tid:b.dataset.t});return}
  if(a==='draw'){if(tb&&tb.status==='play'&&tb.turn===me()&&!tb.drew){sfx('click');send({a:'draw'})}else sfx('buzz');return}
  if(a==='uno'){ae('stat','uno_mp_calls',1);send({a:'uno'});return}
  if(a==='leave'){if(tb&&tb.status==='play'&&!confirm('Leave this game? You will be out of the round.'))return;send({a:'leave'});return}
 });
 setInterval(()=>{if(ov&&ov.style.display!=='none'){if(tb&&tb.status==='play'&&tb.sec>0){tb.sec--;const s=$('uoS');if(s)s.textContent=tb.sec}
  if(++tk%5===0&&!tb&&view==='lobby'){wt++;send({a:'watch'})}
  if(err&&Date.now()>errT){err='';body()}}},1000);
}
window.gcUnoOnline=()=>{try{
 if(typeof drv!=='undefined'&&drv){sy('Park and get out of your vehicle to play Uno.');return}
 if(typeof mpConnected==='undefined'||!mpConnected){sy('Connect to multiplayer first, then open Uno online again.');try{$('mpPanel').style.display='block'}catch(e){}return}
 build();ov.style.display='flex';view=tb?'table':'lobby';if(!tb)send({a:'watch'});body();pillUpdate();ae('stat','uno_mp_opens',1)
}catch(e){}};
function result(){
 const key=tb.id+':'+tb.round;if(counted===key)return;counted=key;
 const won=tb.winner===me(),n=tb.seats.filter(s=>!s.gone).length;
 ae('stat','uno_mp_games',1);if(won)ae('stat','uno_mp_wins',1);
 sfx(won?'fanfare':'ding');en(won?15:8);
 jr((won?'Won':'Played')+' a game of Uno online with '+Math.max(1,tb.seats.length-1)+' other player'+(tb.seats.length>2?'s':'')+'.');
}
window.gcUnoMsg=m=>{try{if(!m)return;
 if(m.k==='lobby'){tables=m.tables||[];if(ov&&ov.style.display!=='none'&&!tb)body();return}
 if(m.k==='err'){err=m.m||'That did not work.';errT=Date.now()+4000;sfx('buzz');body();return}
 if(m.k==='left'){tb=null;view='lobby';pick=null;lastEv=0;lastTurn=null;pillUpdate();if(ov&&ov.style.display!=='none'){send({a:'watch'});body()}return}
 if(m.k==='table'){
  const prev=tb;tb=m;view='table';
  if(m.status==='play'&&started!==m.id+':'+m.round){started=m.id+':'+m.round;ae('max','uno_mp_table',m.seats.length);if(m.host===me())ae('stat','uno_mp_host',1);pick=null;sfx('bell')}
  if(m.ev&&m.ev.n!==lastEv){lastEv=m.ev.n;const e=m.ev;
   if(e.k==='catch'){if(e.by===me()){ae('stat','uno_mp_catch',1);sfx('fanfare')}else if(e.to===me()){sfx('buzz')}else sfx('click')}
   else if(e.k==='uno')sfx('bell')}
  if(m.status==='done')result();
  const mine=m.status==='play'&&m.turn===me();if(mine&&lastTurn!==true){sfx('ding');pick=null}lastTurn=mine;
  if(prev&&prev.status==='play'&&m.status==='play'&&m.turn!==me()&&pick!==null)pick=null;
  if(ov&&ov.style.display!=='none')body();
  pillUpdate();
 }
}catch(e){console.warn('[uno]',e)}};
}catch(e){}})();
