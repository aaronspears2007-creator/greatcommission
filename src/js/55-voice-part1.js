// ================= v156 PROXIMITY VOICE (opt-in): talk to nearby players; they get quieter the farther away they are =================
// OFF every time the game opens. The player must press "turn voice on" (after reading the rules) and allow the microphone.
// You only hear players who ALSO turned voice on. Audio goes straight between players' devices (WebRTC); the game server only helps them connect.
// Tuning: RANGES (how far you can hear, in meters), LINK_EXTRA (connect a little before you can hear, so the voice is ready), REF_M (full volume up close).
(()=>{
const $=id=>document.getElementById(id);
const sy=t=>{try{say(t)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const SK=()=>'gc_voice_'+uid(), MK=()=>'gc_voicemute_'+uid();
const RANGES=[[30,'Close','about 30 m, like a small group'],[60,'Normal','about 60 m, like talking across a street'],[100,'Wide','about 100 m, a whole park']];
const LINK_EXTRA=30, REF_M=3;
let vOn=false,micStream=null,micMuted=false,range=60,vol=1,busy=false,note='';
const pref=()=>{try{return JSON.parse(localStorage.getItem(SK()))||{}}catch(e){return{}}};
const savePref=o=>{try{localStorage.setItem(SK(),JSON.stringify({...pref(),...o}))}catch(e){}};
const muted=()=>{try{const a=JSON.parse(localStorage.getItem(MK()));return Array.isArray(a)?a.filter(x=>x&&x.id):[]}catch(e){return[]}};
const saveMuted=a=>{try{localStorage.setItem(MK(),JSON.stringify(a.slice(0,60)))}catch(e){}};
{const p=pref();if(RANGES.some(r=>r[0]===p.range))range=p.range;if(p.vol>=.2&&p.vol<=1.5)vol=p.vol}
const pushFlag=()=>{try{mpLastSend=0;mpSendUpdate(performance.now()+1)}catch(e){}}; // tell the other players (and the server) right away that voice is on or off

// ---- panel
const pop=document.createElement('div');pop.id='vcPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(420px,100%)"><h2>🎙️ Proximity voice <button class="x" data-x>Close</button></h2><div id="vcBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#vcPop button.v{display:block;width:100%;text-align:left;margin-top:8px;padding:13px;font:800 15px system-ui;border-radius:10px;border:2px solid #fff;background:#1b4f7a;color:#fff}#vcPop button.v.go{background:#2a6a3a}#vcPop button.v.bad{background:#6a2a2a}#vcPop button.v.on{outline:3px solid #ffd77a}#vcPop button.v small{display:block;font-weight:500;opacity:.88;font-size:12px;margin-top:2px}#vcPop .jc{background:#1d2f2a;border-radius:10px;padding:10px;margin:8px 0;font-size:13px;line-height:1.45}#vcPop ul{margin:6px 0 0 18px;padding:0;font-size:13px;line-height:1.5}#vcPop h3{margin:12px 0 0;font:800 13px system-ui;color:#ffd77a}#vcPop input[type=range]{width:100%}#vcPop .row{display:flex;gap:6px}#vcPop .row button.v{flex:1;text-align:center;font-size:13px;padding:10px 4px}#vcPop .pl{display:flex;align-items:center;gap:8px;background:#1d2f2a;border-radius:10px;padding:8px 10px;margin-top:6px;font-size:13px}#vcPop .pl b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#vcPop .pl button{padding:7px 9px;border-radius:8px;border:1px solid #fff9;background:#2a3f38;color:#fff;font:800 12px system-ui}#vcPill{display:none;position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:6;background:#101820e6;border:2px solid #4c8;border-radius:16px;padding:5px 10px;color:#fff;font:800 12px system-ui;touch-action:manipulation}#vcPill.m{border-color:#c55}';document.head.appendChild(css);
const pill=document.createElement('button');pill.id='vcPill';pill.type='button';document.body.appendChild(pill);

function rulesHtml(){return '<div class="jc"><b>Talk to players near you, like a real call.</b> The farther away someone is, the quieter they sound. Past the range you cannot hear each other at all.</div>'
 +'<h3>Before you turn it on</h3><ul><li>It is <b>off</b> every time you open the game. Nothing happens until you turn it on.</li><li>You only hear players who <b>also</b> turned voice on, and only they can hear you.</li><li>Your voice goes <b>straight between devices</b>. The game does not record it, but another player could record what they hear.</li><li>A <b>LIVE</b> badge shows while your mic is on. You can mute your mic, or mute any player, any time.</li><li>Be kind. Never share your real name, address, phone number or school.</li></ul>'}
function nearList(){const o=[],p=P.position,m=muted();
 try{remotePlayers.forEach((r,id)=>{const dd=r.data||{};if(!dd.voice||!isFinite(+dd.lat)||!isFinite(+dd.lon))return;const d=Math.hypot(lx(+dd.lon)-p.x,lz(+dd.lat)-p.z);if(d<=range+LINK_EXTRA+60)o.push({id,name:dd.name||'Player',d,mu:m.some(x=>x.id===id)})})}catch(e){}
 return o.sort((a,b)=>a.d-b.d)}
function render(){const b=$('vcBody');if(!b)return;
 if(!vOn){const connected=typeof mpConnected!=='undefined'&&mpConnected;
  b.innerHTML=rulesHtml()+(note?'<div class="jc">'+esc(note)+'</div>':'')
   +'<button class="v go" data-v="on"'+(busy?' disabled':'')+'>'+(busy?'🎙️ Starting…':'✅ I understand — turn voice on')+'<small>'+(connected?'Your browser will ask to use the microphone.':'This also connects you to multiplayer first.')+'</small></button>';return}
 const near=nearList();
 b.innerHTML='<div class="jc">🟢 Voice is <b>on</b>. '+(micMuted?'Your mic is <b>muted</b>.':'Your mic is <b>live</b>.')+'</div>'
  +'<button class="v '+(micMuted?'go':'bad')+'" data-v="mute">'+(micMuted?'🎙️ Unmute my mic':'🔇 Mute my mic')+'</button>'
  +'<h3>How far you can hear</h3><div class="row">'+RANGES.map(r=>'<button class="v'+(r[0]===range?' on':'')+'" data-v="r'+r[0]+'">'+r[1]+'<small>'+r[0]+' m</small></button>').join('')+'</div>'
  +'<h3>Volume of other players</h3><input type="range" id="vcVol" min="20" max="150" value="'+Math.round(vol*100)+'">'
  +'<h3>Nearby with voice on</h3>'+(near.length?near.map(n=>'<div class="pl"><b>'+(window.gcVoiceSpeaking&&gcVoiceSpeaking(n.id)?'🔊 ':'')+esc(n.name)+(window.gcVoiceLinked&&!gcVoiceLinked(n.id)&&n.d<=range+LINK_EXTRA?' <small style="opacity:.7">connecting…</small>':'')+'</b><span>'+Math.round(n.d)+' m</span><button data-v="pm:'+esc(n.id)+'">'+(n.mu?'🔊 Unmute':'🔇 Mute')+'</button></div>').join(''):'<div class="jc">Nobody nearby has voice on right now.</div>')
  +'<button class="v bad" data-v="off">⛔ Turn voice off<small>Stops your microphone</small></button>'}
function open(){render();pop.style.display='flex'}
function refreshPill(){if(!vOn){pill.style.display='none';return}pill.style.display='block';pill.className=micMuted?'m':'';pill.textContent=micMuted?'🔇 MIC MUTED':'🎙️ LIVE'}
pill.onclick=()=>{if(vOn)setMute(!micMuted)};
function setMute(m){micMuted=!!m;if(micStream)micStream.getAudioTracks().forEach(t=>{t.enabled=!micMuted});refreshPill();if(pop.style.display==='flex')render();sy(micMuted?'🔇 Mic muted':'🎙️ Mic live')}

async function turnOn(){
 if(busy||vOn)return;busy=true;note='';render();
 try{
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){note='This browser cannot use the microphone here. Voice needs the game to be opened over https in a modern browser.';return}
  if(typeof mpConnected==='undefined'||!mpConnected){try{connectMultiplayer()}catch(e){}for(let i=0;i<30&&!mpConnected;i++)await new Promise(r=>setTimeout(r,200));if(!mpConnected){note='Could not connect to multiplayer yet. Check your connection and try again.';return}}
  try{micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})}
  catch(e){note=(e&&(e.name==='NotAllowedError'||e.name==='SecurityError'))?'The microphone was blocked. Allow the microphone for this site in your browser settings, then try again.':(e&&e.name==='NotFoundError'?'No microphone was found on this device.':'Could not start the microphone: '+((e&&e.message)||e));return}
  savePref({agreed:1});vOn=true;micMuted=false;pushFlag();refreshPill();sy('🎙️ Proximity voice on');
  try{window.gcVoiceStart&&gcVoiceStart(micStream)}catch(e){console.warn('[voice]',e)}
 }finally{busy=false;render()}}
function turnOff(){
 if(!vOn)return;vOn=false;try{window.gcVoiceStop&&gcVoiceStop()}catch(e){}
 if(micStream){micStream.getTracks().forEach(t=>t.stop());micStream=null}
 micMuted=false;pushFlag();refreshPill();render();sy('🎙️ Voice off — your microphone is stopped')}

pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}const b=e.target.closest('[data-v]');if(!b)return;const k=b.dataset.v;
 if(k==='on'){turnOn();return}if(k==='off'){turnOff();return}if(k==='mute'){setMute(!micMuted);return}
 if(k[0]==='r'&&/^r\d+$/.test(k)){range=+k.slice(1);savePref({range});pushFlag();try{window.gcVoiceTune&&gcVoiceTune()}catch(x){}render();return}
 if(k.startsWith('pm:')){const id=k.slice(3),a=muted(),i=a.findIndex(x=>x.id===id);if(i>=0)a.splice(i,1);else{const r=remotePlayers.get(id);a.push({id,name:(r&&r.data&&r.data.name)||'Player'})}saveMuted(a);try{window.gcVoiceTune&&gcVoiceTune()}catch(x){}render()}});
pop.addEventListener('input',e=>{if(e.target.id==='vcVol'){vol=+e.target.value/100;savePref({vol});try{window.gcVoiceTune&&gcVoiceTune()}catch(x){}}});
addEventListener('keydown',e=>{if(e.code==='Escape')pop.style.display='none'});
setInterval(()=>{if(pop.style.display==='flex'&&vOn)render()},700); // the nearby list keeps itself fresh while the panel is open
addEventListener('pagehide',()=>{if(micStream)micStream.getTracks().forEach(t=>t.stop())});
window.gcVoice=open;window.gcVoiceOn=()=>vOn;
window.gcVoiceCfg=()=>({range,vol,linkExtra:LINK_EXTRA,ref:REF_M,micOn:vOn&&!!micStream,muted:muted().map(x=>x.id)});
})();
