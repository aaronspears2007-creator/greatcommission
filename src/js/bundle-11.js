// ===== bundle-11.js: 11 game files joined in load order (55-voice-part1.js ... 65-phone.js). Each original file starts at its "#### file" line. =====

// #### 55-voice-part1.js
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
;

// #### 56-voice-part2.js
// ================= v156 PROXIMITY VOICE, part 2: the voice connections and the "quieter the farther away" sound =================
// Each nearby player who also turned voice on gets one direct WebRTC audio link. Their voice goes through a 3D panner set to a LINEAR falloff:
// full volume within REF meters, fading to silence at the hearing range (the smaller of your range and theirs). It also pans left/right toward where they stand.
(()=>{
const peers=new Map(),cool=new Map();
let ac=null,mic=null,iceServers=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}],tM=null,tT=null;
const cfg=()=>window.gcVoiceCfg?gcVoiceCfg():{range:60,vol:1,linkExtra:30,ref:3,muted:[]};
const effRange=(c,d)=>Math.max(10,Math.min(c.range,+d.vr||60));
async function loadIce(){const base=window.GC_WS_URL?String(window.GC_WS_URL).replace(/^ws/,'http').replace(/\/ws\/?$/,''):'';
 try{const r=await fetch(base+'/ice',{cache:'no-store'});if(r.ok){const j=await r.json();if(Array.isArray(j.iceServers)&&j.iceServers.length)iceServers=j.iceServers}}catch(e){}
 if(Array.isArray(window.GC_ICE_SERVERS))iceServers=window.GC_ICE_SERVERS}
function actx(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;ac=new C()}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
addEventListener('pointerdown',()=>{if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})},{passive:true});
const dist=d=>{const p=P.position;return Math.hypot(lx(+d.lon)-p.x,lz(+d.lat)-p.z)};
function wanted(id){const r=remotePlayers.get(id),d=r&&r.data;if(!d||!d.voice||!isFinite(+d.lat)||!isFinite(+d.lon))return false;const c=cfg();return dist(d)<=effRange(c,d)+c.linkExtra+(peers.has(id)?25:0)}
function sendSig(id,p){try{if(mpConnected&&mpChannel)mpChannel.send({type:'broadcast',event:'rtc',to:id,payload:p}).catch(()=>{})}catch(e){}}
function mk(id){const pc=new RTCPeerConnection({iceServers}),pe={id,pc,q:[],lvl:0,t0:performance.now()};
 mic.getAudioTracks().forEach(t=>pc.addTrack(t,mic));
 pc.onicecandidate=e=>sendSig(id,{k:'ice',c:e.candidate?e.candidate.toJSON():null});
 pc.ontrack=e=>attach(pe,e);
 pc.onconnectionstatechange=()=>{if(peers.get(id)===pe&&(pc.connectionState==='failed'||pc.connectionState==='closed'))drop(id,true)};
 peers.set(id,pe);return pe}
function attach(pe,e){if(pe.src)return;const stream=(e.streams&&e.streams[0])||new MediaStream([e.track]),a=actx();
 try{pe.el=new Audio();pe.el.srcObject=stream;pe.el.muted=true;pe.el.play().catch(()=>{})}catch(x){} // some browsers only play a call's sound through Web Audio if the stream is also on an element
 pe.src=a.createMediaStreamSource(stream);
 const pn=a.createPanner();pn.panningModel='HRTF';pn.distanceModel='linear';pn.refDistance=cfg().ref;pn.maxDistance=cfg().range;pn.rolloffFactor=1;pn.coneInnerAngle=360;
 const g=a.createGain();g.gain.value=cfg().vol;const an=a.createAnalyser();an.fftSize=512;
 pe.src.connect(pn);pn.connect(g);g.connect(a.destination);pe.src.connect(an);pe.pn=pn;pe.g=g;pe.an=an;pe.buf=new Uint8Array(an.fftSize)}
function drop(id,cooldown){const pe=peers.get(id);if(!pe)return;peers.delete(id);if(cooldown)cool.set(id,performance.now()+3500);
 try{pe.pc.onicecandidate=pe.pc.ontrack=pe.pc.onconnectionstatechange=null;pe.pc.close()}catch(e){}
 try{pe.src&&pe.src.disconnect();pe.pn&&pe.pn.disconnect();pe.g&&pe.g.disconnect()}catch(e){}
 try{if(pe.el){pe.el.srcObject=null}}catch(e){}}
async function connect(id){const pe=mk(id);try{const o=await pe.pc.createOffer();await pe.pc.setLocalDescription(o);sendSig(id,{k:'offer',sdp:o.sdp})}catch(e){drop(id,true)}}
async function flush(pe){const q=pe.q;pe.q=[];for(const c of q){try{await pe.pc.addIceCandidate(c)}catch(e){}}}
window.gcVoiceSig=async p=>{if(!mic||!p||typeof p.from!=='string')return;const id=p.from;
 try{
  if(p.k==='offer'&&typeof p.sdp==='string'){if(!wanted(id))return;if(peers.has(id))drop(id);const pe=mk(id);await pe.pc.setRemoteDescription({type:'offer',sdp:p.sdp});await flush(pe);const a=await pe.pc.createAnswer();await pe.pc.setLocalDescription(a);sendSig(id,{k:'answer',sdp:a.sdp})}
  else if(p.k==='answer'&&typeof p.sdp==='string'){const pe=peers.get(id);if(pe&&pe.pc.signalingState==='have-local-offer'){await pe.pc.setRemoteDescription({type:'answer',sdp:p.sdp});await flush(pe)}}
  else if(p.k==='ice'&&p.c){const pe=peers.get(id);if(!pe)return;if(pe.pc.remoteDescription)await pe.pc.addIceCandidate(p.c).catch(()=>{});else pe.q.push(p.c)}
 }catch(e){console.warn('[voice]',e);drop(id,true)}};
// every half second: link up with players who came into range (the player with the smaller id makes the call), let go of those who left
function manage(){if(!mic)return;const now=performance.now();
 remotePlayers.forEach((r,id)=>{if(peers.has(id)||(cool.get(id)||0)>now)return;if(MP_ID<id&&wanted(id))connect(id)});
 peers.forEach((pe,id)=>{if(!wanted(id))drop(id)});
 // a call that never connected gets retried
 peers.forEach((pe,id)=>{if(pe.pc.connectionState!=='connected'&&now-pe.t0>20000)drop(id,true)})}
// 20 times a second: where everyone stands, which way you face, and how loud each voice is
function tick(){if(!ac||!mic)return;const c=cfg(),l=ac.listener,t=ac.currentTime,p=P.position,v=new THREE.Vector3();cam.getWorldDirection(v);
 if(l.positionX){l.positionX.value=p.x;l.positionY.value=p.y;l.positionZ.value=p.z;l.forwardX.value=v.x;l.forwardY.value=v.y;l.forwardZ.value=v.z;l.upX.value=0;l.upY.value=1;l.upZ.value=0}
 else{l.setPosition(p.x,p.y,p.z);l.setOrientation(v.x,v.y,v.z,0,1,0)}
 const mu=new Set(c.muted);
 peers.forEach((pe,id)=>{if(!pe.pn)return;const r=remotePlayers.get(id),d=r&&r.data;if(!d)return;
  let x,y,z;if(r.sm){x=r.sm.x;y=r.sm.y;z=r.sm.z}else{x=lx(+d.lon);z=lz(+d.lat);y=gH(x,z)}
  pe.pn.positionX.setTargetAtTime(x,t,.05);pe.pn.positionY.setTargetAtTime(y+1.6,t,.05);pe.pn.positionZ.setTargetAtTime(z,t,.05);
  pe.pn.refDistance=c.ref;pe.pn.maxDistance=effRange(c,d);
  pe.g.gain.setTargetAtTime(mu.has(id)?0:c.vol,t,.08);
  pe.an.getByteTimeDomainData(pe.buf);let s=0;for(let i=0;i<pe.buf.length;i+=4){const q=(pe.buf[i]-128)/128;s+=q*q}pe.lvl=Math.sqrt(s/(pe.buf.length/4))})}
window.gcVoiceStart=stream=>{mic=stream;actx();loadIce();clearInterval(tM);clearInterval(tT);tM=setInterval(manage,500);tT=setInterval(tick,50)};
window.gcVoiceStop=()=>{clearInterval(tM);clearInterval(tT);tM=tT=null;[...peers.keys()].forEach(id=>drop(id));cool.clear();mic=null};
window.gcVoiceTune=()=>{try{tick()}catch(e){}};
window.gcVoiceSpeaking=id=>{const pe=peers.get(id);return !!(pe&&pe.lvl>.04)};
window.gcVoiceLinked=id=>{const pe=peers.get(id);return !!(pe&&pe.pc.connectionState==='connected')};
})();
;

// #### 57-monthly-ledger.js
// ================= v157 MONTHLY LEDGER: this month vs last month on the bank's Budget screen =================
// Counts the money that moves through the achievement counters (the same ones the all-time Budget uses), per calendar month. Saved as gc_ledger_<id> = {m,c:{i,s},p:{m,i,s}} (i = income, s = spending) and cloud synced.
// A finished month with more income than spending counts toward the achievement In the Black. Tracking starts when this version is installed.
(()=>{
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',K=()=>'gc_ledger_'+uid();
const INC=new Set(['job_earn','bank_interest','house_sale_inc']);
const SP=new Set(['grocery_spent','gas_spent','fines_paid','hotel_spent','garage_spent','house_spent','biz_spent','missionary_given']);
const ym=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
let L=null,LU='',black=0;
const save=o=>{try{localStorage.setItem(K(),JSON.stringify(o))}catch(e){}};
function roll(o){const m=ym();if(o.m===m)return;const e=o.c;o.p={m:o.m,i:e.i,s:e.s};o.m=m;o.c={i:0,s:0};if(e.i>0&&e.i>e.s)black++;save(o)}
function load(){const u=uid();if(L&&LU===u){roll(L);return L}LU=u;let o=null;try{o=JSON.parse(localStorage.getItem(K())||'null')}catch(e){}
 if(!o||typeof o!=='object'||!o.c)o={m:ym(),c:{i:0,s:0},p:null};roll(o);L=o;return L}
function add(stat,n){n=+n;if(!(n>0))return;let i=0,s=0;if(INC.has(stat))i=n;else if(stat==='offerings_given')s=n*25;else if(SP.has(stat))s=n;else return;const o=load();o.c.i+=i;o.c.s+=s;save(o)}
// listen to the achievement counters (wraps the game's own event function once it exists)
const t=setInterval(()=>{const f=window._ach;if(typeof f!=='function'||f.__ledger)return;const w=function(n,a,b){try{if(n==='stat')add(a,b)}catch(e){}return f.apply(this,arguments)};w.__ledger=1;window._ach=w;clearInterval(t)},400);
setInterval(()=>{try{load();if(black>0){const n=black;black=0;achEvent('stat','months_black',n)}}catch(e){}},5000);
const mn=m=>{const p=m.split('-');return new Date(+p[0],+p[1]-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'})};
const $$=n=>'$'+Math.round(n).toLocaleString(),net=n=>(n>=0?'+':'-')+'$'+Math.abs(Math.round(n)).toLocaleString();
window.gcLedgerHTML=()=>{const o=load(),c=o.c,p=o.p;
 const row=(l,a,b)=>'<tr><td>'+l+'</td><td align="right">'+$$(a)+'</td><td align="right">'+(b===null?'—':$$(b))+'</td></tr>';
 return'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">THIS MONTH VS LAST MONTH</div><div style="font-size:12px;opacity:.85;margin-bottom:3px">'+mn(o.m)+(p?' compared with '+mn(p.m):'')+'. Counts jobs, bank interest and house sales as income; shops, gas, fines, hotels, garage, houses, business, offerings and missionary support as spending.</div>'
  +'<table style="width:100%;font-size:13px;border-collapse:collapse"><tr style="opacity:.8"><td></td><td align="right">This month</td><td align="right">Last month</td></tr>'
  +row('Income',c.i,p?p.i:null)+row('Spending',c.s,p?p.s:null)
  +'<tr style="font-weight:900"><td>Net</td><td align="right">'+net(c.i-c.s)+'</td><td align="right">'+(p?net(p.i-p.s):'—')+'</td></tr></table>'
  +(p?'':'<div style="font-size:12px;opacity:.8;margin-top:3px">Last month fills in once this month ends. Tracking began when this update was installed.</div>')};
})();
;

// #### 58-health.js
// ================= HEALTH (v119): injuries, colds, pharmacy, clinic and hospital =================
// Getting hurt: crashes (cars, bikes, planes), hitting people, being bumped by a car and tornado flings cause an injury (minor, serious or critical).
// Getting sick: a cold, more likely in rain, snow and storms, in winter, and when you are worn out.
// Effects: you walk slower (gcHealthMul) and tire faster (gcHealthEn). Injuries ease on their own, one level at a time.
// Recovery: sleep in your own bed (cures a cold, eases injuries by two levels), buy medicine at a pharmacy, or see the doctor at a clinic or hospital (cures everything).
// Hospitals and clinics also have a ward: visit patients, talk and pray with them (once per patient per day).
// Tuning: INJ_S (seconds each injury level lasts), SICK_S, COST (doctor fee), MED (pharmacy prices), HOURS (opening hours on the game clock), COLD_P (chance of a cold per 10 s).
(()=>{
const $=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const HX=-30000,HZ=-45000,RH=3.4,RANGE=4.5;
const INJ_S=[0,480,600,600],SICK_S=900,COOL_S=1200,COLD_P=.0004;
const HOURS={hosp:[0,24],clin:[8,18],pharm:[8,21]},COST={clin:40,hosp:120};
const MED={cold:{n:'Cold medicine',e:'\uD83D\uDC8A',p:8,d:'Cures a cold'},pain:{n:'Pain relievers',e:'\uD83E\uDE79',p:10,d:'Eases an injury by one level'},kit:{n:'First aid kit',e:'\uD83E\uDDF0',p:18,d:'Eases an injury by two levels'}};
const LV=['','Minor injury','Serious injury','Critical injury'],MUL=[1,.92,.78,.58];
const NAMES={hosp:'Hospital',clin:'Clinic',pharm:'Pharmacy'};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
const key=()=>'gc_health_'+uid();
let S={inj:0,injS:0,sick:0,sickS:0,cool:0,pv:{},pp:{}},loadedFor='',hurtCD=0;
function load(){const u=uid();if(u===loadedFor)return;loadedFor=u;let d=null;try{d=JSON.parse(localStorage.getItem(key()))}catch(e){}
 const n=v=>Math.max(0,Math.floor(+v)||0);S={inj:Math.min(3,n(d&&d.inj)),injS:n(d&&d.injS),sick:(d&&d.sick)?1:0,sickS:n(d&&d.sickS),cool:n(d&&d.cool),pv:(d&&d.pv&&typeof d.pv==='object')?d.pv:{},pp:(d&&d.pp&&typeof d.pp==='object')?d.pp:{}};fx()}
function save(){try{localStorage.setItem(key(),JSON.stringify(S));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}}
const funds=()=>Math.floor(missionReward);
function spend(a){missionReward=Math.max(0,missionReward-a);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
// ---- status, effects and the HUD line ----
const hh=document.createElement('div');hh.id='healthHud';hh.style.cssText='font-size:12px;font-weight:800;margin-top:2px;display:none';{const top=$('top');if(top)top.appendChild(hh)}
function fx(){window.gcHealthMul=(S.inj?MUL[S.inj]:1)*(S.sick?.9:1);window.gcHealthEn=(S.sick?1.4:1)*(S.inj>=2?1.25:1);
 const a=[];if(S.inj)a.push('\uD83E\uDE79 '+LV[S.inj]);if(S.sick)a.push('\uD83E\uDD12 Cold');hh.style.display=a.length?'block':'none';hh.style.color=S.inj>=2?'#ff9a8a':'#ffd27a';hh.textContent=a.join('  \u00B7  ')}
function setInj(l){l=Math.max(0,Math.min(3,l));S.inj=l;S.injS=INJ_S[l]||0;fx();save()}
window.gcHurt=function(sev,why){load();if(hurtCD>0||!(sev>=1))return;hurtCD=4;const was=S.inj;let l=Math.max(S.inj,Math.min(3,Math.floor(sev)));if(was>0&&sev>=was)l=Math.min(3,was+1);setInj(l);
 ae('stat','injuries',1);ae('max','injury_lvl',l);try{gcSfx('lowbar')}catch(e){}
 say((why||'You were hurt')+' \u2014 '+LV[l].toLowerCase()+'. Rest in bed, buy medicine at a pharmacy, or see a doctor.')};
function getSick(){S.sick=1;S.sickS=SICK_S;fx();save();ae('stat','colds',1);say('You caught a cold. Sleep in your own bed, buy cold medicine, or see a doctor.');try{gcSfx('lowbar')}catch(e){}}
function heal(how){load();let ch=false;
 if(how==='rest'){if(S.sick){S.sick=0;S.sickS=0;S.cool=COOL_S;ch=true}if(S.inj){setInj(S.inj-2);ch=true}}
 else if(how==='doctor'){if(S.sick){S.cool=COOL_S}S.sick=0;S.sickS=0;setInj(0);ch=true}
 else if(how==='cold'){if(S.sick){S.sick=0;S.sickS=0;S.cool=COOL_S;ch=true}}
 else if(how==='pain'){if(S.inj){setInj(S.inj-1);ch=true}}
 else if(how==='kit'){if(S.inj){setInj(S.inj-2);ch=true}}
 fx();save();return ch}
const _rest=window.gcRest;window.gcRest=function(){const r=_rest&&_rest.apply(this,arguments);try{if(heal('rest'))say('Sleep did you good: you feel better')}catch(e){}return r};
// ---- clock: injuries ease, colds pass, colds get caught ----
setInterval(()=>{try{load();if(hurtCD>0)hurtCD--;if(typeof paused!=='undefined'&&(paused||over))return;
 if(S.inj&&--S.injS<=0){setInj(S.inj-1);if(!S.inj)say('Your injury has healed');else say('Your injury is getting better: '+LV[S.inj].toLowerCase())}
 if(S.sick&&--S.sickS<=0){S.sick=0;S.cool=COOL_S;fx();save();say('Your cold has passed')}
 if(S.cool>0)S.cool--;
 if(window.HIN||S.sick||S.cool>0)return;
 const x=(typeof wxCur!=='undefined'&&wxCur)?wxCur:{};let p=COLD_P;
 if((x.rain||0)>.4||(x.snow||0)>.3||(x.storm||0)>.3)p*=6;
  try{if(window.gcColdMul)p*=gcColdMul()}catch(e){} // v153: a winter coat
 let lat=40;try{lat=toLL(P.position.x,P.position.z)[0]}catch(e){}const mo=new Date().getMonth(),win=lat>=0?(mo===11||mo<=1):(mo>=5&&mo<=7);if(win)p*=2.5;
 try{if(window.gcNeedMul&&gcNeedMul<1)p*=2}catch(e){}
 if(Math.random()<p*10)getSick()}catch(e){}},1000);
setInterval(()=>{try{save()}catch(e){}},15000);addEventListener('pagehide',()=>{try{save()}catch(e){}});
// ---- the building outside ----
const isOpen=k=>{const h=HOURS[k];if(!h)return false;if(k==='clin'){try{const I=gcDateInfo();if(I&&(I.wd===0||I.wd===6))return false}catch(e){}}return tod>=h[0]&&tod<h[1]};
function distTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
function near(r){let b=null,bd=r;const x=P.position.x,z=P.position.z,j=window.gcJobInfo&&gcJobInfo();chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!HOURS[p.bk])continue;if(p.bk==='pharm'&&j&&String(p.hid)===j.id)continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=distTo(p,x,z);if(d<bd){bd=d;b=p}}});return b}
const hrs=h=>((h%12)||12)+(h>=12?' PM':' AM');
// ---- the inside (built when you walk in, removed when you leave) ----
let room=null,state=null,K='hosp',W=22,D=16,HW=11,HD=8,fur=[],beds=[],stA=null;
const wbox=(g,w,h,d,x,y,z,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c,emissive:e||0}));m.position.set(x,y,z);g.add(m);return m};
function lbl(g,t,x,y,z,col){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle=col||'rgba(20,60,80,.85)';c.fillRect(0,0,256,64);c.fillStyle='#fff';c.font='bold 28px system-ui';c.textAlign='center';c.fillText(t,128,43,240);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(2.8,.7,1);s.position.set(x,y,z);g.add(s)}
const PN=['Walter','Maria','James','Linda','Carlos','Susan','Omar','Grace','Tom','Priya','Luis','Hannah'],PC=['is recovering from surgery','has a broken leg','has pneumonia','is here for heart trouble','was in a car accident','is waiting on test results','has a bad fever','fell and hurt a hip'];
function hs(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function build(k,hid){K=k;const dm={hosp:[22,16],clin:[16,12],pharm:[14,10]}[k];W=dm[0];D=dm[1];HW=W/2;HD=D/2;fur=[];beds=[];stA=null;
 const g=new THREE.Group(),wl=k==='pharm'?0xdfe9e4:0xe8eef2,F=(w,h,d,x,y,z,c,e)=>wbox(g,w,h,d,HX+x,y,HZ+z,c,e),add=(w,d,x,z)=>fur.push({x:HX+x,z:HZ+z,w,d});
 F(W,.2,D,0,-.1,0,0xb9c7cf);F(W,.2,D,0,RH+.1,0,0xdde3e8);
 F(W,RH,.25,0,RH/2,-HD-.125,wl);F(.25,RH,D,-HW-.125,RH/2,0,wl);F(.25,RH,D,HW+.125,RH/2,0,wl);
 F(HW-1.2,RH,.25,-HW/2-.6,RH/2,HD+.125,wl);F(HW-1.2,RH,.25,HW/2+.6,RH/2,HD+.125,wl);F(2.4,RH-2.4,.25,0,2.4+(RH-2.4)/2,HD+.125,wl);F(2.4,.04,.9,0,.03,HD-.3,0x5b3a21);
 const ppl=(x,z,c)=>{F(.5,.8,.3,x,.85,z,c);F(.45,.5,.28,x,.25,z,0x2b3a4a);F(.3,.3,.3,x,1.4,z,0xd6a27c);add(.8,.8,x,z)};
 lbl(g,NAMES[k].toUpperCase(),HX,2.9,HZ-HD+.3);lbl(g,'EXIT  \u25BC',HX,2.9,HZ+HD-.3,'rgba(120,30,30,.85)');
 if(k==='pharm'){for(const sx of[-4.5,0,4.5]){F(3,2,.6,sx,1,-HD+.5,0x8a6a45);add(3,.6,sx,-HD+.5);for(let r=0;r<3;r++)for(let c=0;c<5;c++)F(.4,.35,.3,sx-1.1+c*.55,.45+r*.6,-HD+.78,[0xd94b4b,0x4b8fd9,0xe8e8e8,0x4bb06b,0xe0b040][(r+c)%5])}
  F(5,1.1,1,0,.55,-HD+4.2,0xe8e8e0);add(5,1,0,-HD+4.2);ppl(0,-HD+3.0,0xffffff);lbl(g,'PHARMACY COUNTER',0,2.5,HZ-HD+4.2-0);stA={t:'rx',x:HX,z:HZ-HD+5.8,r:2.4};
  for(let i=0;i<3;i++){F(.6,.5,.6,-3+i*3,.25,HD-2.4,0x5a7aa8);add(.6,.6,-3+i*3,HD-2.4)}}
 else{F(4,1.1,1,-HW+4.2,.55,HD-5,0xe8e8e0);add(4,1,-HW+4.2,HD-5);ppl(-HW+4.2,HD-6.1,0x2a6fa8);lbl(g,'RECEPTION',-HW+4.2,2.5,HZ+HD-5);stA={t:'doc',x:HX-HW+4.2,z:HZ+HD-3.4,r:2.4};
  for(let i=0;i<5;i++){F(.6,.5,.6,HW-9+i*1.2,.25,HD-2.2,0x5a7aa8);add(.6,.6,HW-9+i*1.2,HD-2.2)}
  F(.35,1.1,.35,HW-1.2,.55,HD-1.2,0x2f8f4f);
  F(.3,2.6,.1,0,1.9,-HD+.15,0xd23030);F(1.1,.3,.1,0,2.1,-HD+.15,0xd23030);
  ppl(-HW+3,-HD+3.2,0xffffff);F(1.1,.5,2.1,-HW+3,.25,-HD+5.2,0xf2f2f2);add(1.1,2.1,-HW+3,-HD+5.2);lbl(g,'EXAM ROOM',-HW+3,2.5,HZ-HD+3);
  const n=k==='hosp'?4:1;lbl(g,k==='hosp'?'WARD':'PATIENT ROOM',HX+HW-2.2,2.9,HZ-HD+3);
  for(let i=0;i<n;i++){const bz=-HD+3+i*3.4,bx=HW-2.2,id=hs(String(hid)+':'+i),nm=PN[id%PN.length],cd=PC[(id>>4)%PC.length];
   F(1.1,.5,2.1,bx,.25,bz,0xdfe6ec);F(.9,.14,1.9,bx,.57,bz,0xffffff);F(.6,.25,.5,bx,.7,bz-.8,0xf3f3f3);F(.7,.22,1.2,bx,.75,bz+.2,[0x7aa8d4,0xa8d47a,0xd4a87a,0xd47a9a][id%4]);F(.28,.28,.28,bx,.88,bz-.85,0xd6a27c);add(1.1,2.1,bx,bz);
   beds.push({x:HX+bx-1.7,z:HZ+bz,nm,cd,id:String(hid)+':'+i})}}
 g.add(gcAmb());for(const[lx,lz]of[[-HW/2,-HD/2],[HW/2,-HD/2],[-HW/2,HD/2],[HW/2,HD/2]]){const l=new THREE.PointLight(0xe8f0f4,.25,14);l.position.set(HX+lx,3,HZ+lz);g.add(l);F(.9,.06,.9,lx,RH-.03,lz,0xf4f6f8,0x30363a)}
 sc.add(g);room=g}
function blk(x,z,r){if(x<HX-HW+.3+r||x>HX+HW-.3-r||z<HZ-HD+.3+r||z>HZ+HD-.3-r){if(!(Math.abs(x-HX)<1&&z>HZ+HD-.9&&z<HZ+HD+1.2))return true}
 for(const f of fur)if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true;return false}
function camClamp(){cam.position.x=Math.max(HX-HW+.3,Math.min(HX+HW-.3,cam.position.x));cam.position.z=Math.max(HZ-HD+.3,Math.min(HZ+HD-.3,cam.position.z));cam.position.y=Math.max(.4,Math.min(RH-.3,cam.position.y))}
const inside=()=>!!(window.HIN&&window.HIN.hosp&&room);
const atDoor=()=>inside()&&Math.abs(P.position.x-HX)<1.6&&P.position.z>HZ+HD-1.4;
function station(){if(!inside())return null;if(stA&&Math.hypot(P.position.x-stA.x,P.position.z-stA.z)<stA.r)return{t:stA.t};let b=null,bd=2.3;beds.forEach((p,i)=>{const d=Math.hypot(P.position.x-p.x,P.position.z-p.z);if(d<bd){bd=d;b=i}});return b===null?null:{t:'pt',i:b}}
function enter(p){if(drv){say('Get out of your vehicle first');return}if(window.HIN)return;
 if(!isOpen(p.bk)){const h=HOURS[p.bk];say((p.nm||NAMES[p.bk])+' is closed. Open '+(p.bk==='clin'?'Monday to Friday, ':'')+hrs(h[0])+' to '+hrs(h[1]));return}
 if(window.GCD&&!p._gt){GCD.gate(p,()=>{p._gt=1;try{enter(p)}finally{p._gt=0}},{tp:1});return}
 build(p.bk,p.hid);state={out:{x:P.position.x,z:P.position.z},yaw:yaw,p:p,nm:p.nm||NAMES[p.bk]};window.HIN={blk,cam:camClamp,hosp:1};
 P.position.set(HX,0,HZ+HD-1.6);yaw=Math.PI;pitch=0;try{gcSfx('door')}catch(e){}ae('stat','health_visits',1);
 say('Welcome to '+state.nm+(p.bk==='pharm'?'. Walk to the pharmacy counter and press E.':p.bk==='hosp'?'. See the receptionist, or visit the patients in the ward.':'. See the receptionist to see the doctor.'))}
function leave(){if(!state)return;const s=state;pop.style.display='none';window.HIN=null;try{gcSfx('door')}catch(e){}P.position.set(s.out.x,0,s.out.z);yaw=s.yaw;
 if(room){sc.remove(room);room.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});room=null}state=null;say('You left '+s.nm)}
// ---- pop-up: doctor, pharmacy, patients ----
const pop=document.createElement('div');pop.id='healthPop';pop.className='pop';document.body.appendChild(pop);let pcur=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cond=()=>{const a=[];if(S.inj)a.push(LV[S.inj].toLowerCase());if(S.sick)a.push('a cold');return a.length?a.join(' and '):''};
const dayKey=()=>{try{const I=gcDateInfo();return I.y+'-'+I.m+'-'+I.d}catch(e){return new Date().toDateString()}};
function render(){load();let h='';const cl=(t)=>'<button class="x" data-x>'+t+'</button>',row=(a,t,ex,dis)=>'<button data-a="'+a+'" '+(ex||'')+(dis?' disabled style="opacity:.5"':'')+' style="display:block;width:100%;text-align:left;margin:6px 0;padding:11px;border-radius:9px;border:1px solid #ffffff44;background:#263d34;color:#fff;font-weight:800">'+t+'</button>';
 if(pcur==='doc'){const c=cond(),fee=COST[K];h='<div class="popCard"><h2>\uD83E\uDE7A See the doctor '+cl('Close')+'</h2><p style="margin:6px 0">'+(c?'The doctor looks you over: you have '+esc(c)+'.':'The doctor checks you over: you are in good health.')+'</p>'+
  (c?row('treat','Treatment and rest \u00B7 $'+fee+(funds()<fee?' (the hospital will help anyway)':''),'',false):'<p style="opacity:.8;font-size:13px">Nothing to treat. Come back if you get hurt or sick.</p>')+'<div style="font-size:12px;opacity:.8;margin-top:6px">Wallet: $'+funds()+'</div></div>'}
 else if(pcur==='rx'){h='<div class="popCard"><h2>\uD83D\uDC8A Pharmacy '+cl('Close')+'</h2><p style="margin:6px 0;font-size:13px">'+(cond()?'You have '+esc(cond())+'.':'You are in good health.')+'</p>'+Object.keys(MED).map(k=>{const m=MED[k];return row('buy',m.e+' '+m.n+' \u00B7 $'+m.p+'<div style="font-size:12px;font-weight:600;opacity:.85">'+m.d+'</div>','data-m="'+k+'"',funds()<m.p)}).join('')+'<div style="font-size:12px;opacity:.8;margin-top:6px">Wallet: $'+funds()+'</div></div>'}
 else if(pcur&&pcur.pt!==undefined){const p=beds[pcur.pt];if(!p){pop.style.display='none';return}const dk=dayKey(),tk=S.pv[p.id]===dk,pk=S.pp[p.id]===dk;
  h='<div class="popCard"><h2>\uD83D\uDECF\uFE0F '+esc(p.nm)+' '+cl('Close')+'</h2><p style="margin:6px 0">'+esc(p.nm)+' '+esc(p.cd)+'. '+(tk||pk?'You already spent time with '+esc(p.nm)+' today.':'A visit would mean a lot.')+'</p>'+row('talk','\uD83D\uDDE3\uFE0F Sit and talk','',tk)+row('pray','\uD83D\uDE4F Pray with '+esc(p.nm),'',pk)+'</div>'}
 pop.innerHTML=h;pop.style.display=h?'flex':'none'}
const TALK=['\u201CThank you for sitting with me. The days are long in here.\u201D','\u201CMy family lives far away. It is good to have company.\u201D','\u201CThe nurses are kind, but it is not home.\u201D','\u201CTell me about what you do. It takes my mind off things.\u201D'],PRAY=['\u201CThank you. I feel peace for the first time today.\u201D','\u201CI have not prayed in years. Thank you for praying with me.\u201D','\u201CPlease keep praying for my family too.\u201D','\u201CI believe it will be all right now.\u201D'];
pop.addEventListener('click',e=>{const t=e.target;if(t===pop||(t.dataset&&t.dataset.x!==undefined)){pop.style.display='none';pcur=null;return}const b=t.closest&&t.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;load();
 if(a==='treat'){const fee=COST[K],pay=Math.min(fee,funds());if(pay>0)spend(pay);heal('doctor');ae('stat','doctor_visits',1);try{gcSfx('cash')}catch(x){}say(pay<fee?'The staff treated you anyway and only asked for $'+pay+'. You feel much better.':'You paid $'+pay+'. The doctor treated you and you feel much better.');pop.style.display='none';pcur=null;return}
 if(a==='buy'){const m=MED[b.dataset.m];if(!m||funds()<m.p)return;const need=b.dataset.m==='cold'?S.sick:S.inj;if(!need){say('You do not need that right now');return}spend(m.p);heal(b.dataset.m);ae('stat','pharm_buys',1);try{gcSfx('cash')}catch(x){}say('You bought '+m.n.toLowerCase()+' for $'+m.p+' and feel better');render();return}
 if(a==='talk'||a==='pray'){const p=beds[pcur&&pcur.pt];if(!p)return;const dk=dayKey();if(a==='talk'){S.pv[p.id]=dk;ae('stat','patients_visited',1)}else{S.pp[p.id]=dk;ae('stat','patients_prayed',1);S.pv[p.id]=S.pv[p.id]||dk}
  if(Object.keys(S.pv).length>40)S.pv={};if(Object.keys(S.pp).length>40)S.pp={};save();try{gcEnergyAdd(a==='pray'?10:6)}catch(x){}try{gcSfx('click')}catch(x){}say(p.nm+': '+(a==='talk'?TALK:PRAY)[Math.floor(Math.random()*4)]+' (you feel encouraged)');render()}});
function use(s){if(s.t==='doc'){pcur='doc';render()}else if(s.t==='rx'){pcur='rx';render()}else if(s.t==='pt'){pcur={pt:s.i};render()}}
// ---- button and keys ----
const bb=document.createElement('button');bb.id='healthBtn';bb.style.cssText='display:none;background:#1f5a7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';{const st=$('actStack');if(st)st.appendChild(bb)}
let mode='',cur=null;
function refresh(){let t='',m='';if(typeof paused!=='undefined'&&!paused&&!over&&!drv&&pop.style.display!=='flex'){
 if(inside()){if(atDoor()){t='\uD83D\uDEAA LEAVE \u00B7 E';m='leave'}else{const s=station();if(s){t=s.t==='doc'?'\uD83E\uDE7A SEE DOCTOR \u00B7 E':s.t==='rx'?'\uD83D\uDC8A PHARMACY \u00B7 E':'\uD83D\uDE4F VISIT PATIENT \u00B7 E';m='use'}}}
 else if(!window.HIN){const p=near(RANGE);if(p){cur=p;const op=isOpen(p.bk);t=(p.bk==='pharm'?'\uD83D\uDC8A ':'\uD83C\uDFE5 ')+(op?'ENTER '+NAMES[p.bk].toUpperCase()+' \u00B7 E':'CLOSED');m=op?'enter':'closed'}}}
 mode=m;bb.style.display=t?'block':'none';if(t&&bb.textContent!==t)bb.textContent=t}
setInterval(()=>{try{refresh()}catch(e){}},250);
function act(){if(paused||over)return false;
 if(inside()){if(pop.style.display==='flex')return true;if(atDoor()){leave();return true}const s=station();if(s)use(s);else say('Walk to the reception, the pharmacy counter, a patient\u2019s bed or the door');return true}
 if(window.HIN||drv)return false;const p=near(RANGE);if(p){enter(p);return true}return false}
bb.onclick=()=>{if(mode==='enter'&&cur)enter(cur);else if(mode==='closed')say('It is closed right now');else if(mode==='leave')leave();else if(mode==='use'){const s=station();if(s)use(s)}};
addEventListener('keydown',e=>{if(e.code==='Escape'&&pop.style.display==='flex'){pop.style.display='none';pcur=null}});
const old=window.cpInteract;window.cpInteract=function(){if(act())return true;return old?old.apply(this,arguments):false};
window.gcHealth=()=>({inj:S.inj,sick:S.sick});
load();fx();
})();
;

// #### 59-real-hunting.js
// ================= v124 REAL HUNTING: hunting happens in the world with the real animals (replaces the "stand still and roll" hunt from v102) =================
// Phone > World > Safari and hunting > Go hunting starts a hunt (safety class, license and gear first, same as before). Then: follow tracks to an animal, stalk it (crouch, stay
// downwind, keep still), raise your aim, steady it (hold your breath) and take a clean, legal shot. A poor shot means following its trail. Name and season show on the aim readout.
// Rules: legal animals only (deer, rabbits and hares, wild turkey and game birds, boar) and only in season, never near people or buildings, never in the dark, 3 a day.
// v158: all hunt buttons sit in a column on the RIGHT edge (never near the crosshair, mirrored when left-handed); a gun shop (rifle, bow, shotgun, bolt-action, precision) and
// scopes (red dot 1.5x, 4x, 8x) with a real zoom; easier aiming (aim assist, aim settles when you stand still, ring turns green on a target); binoculars (Spot) tag animals nearby.
// Tuning: WP (guns), SC (scopes), GROUPS (legal animals and months), SWAY (aim shake), RANGE, the stealth numbers in gcHuntMul(). Kept non-graphic: an animal that is hit lies down and its meat goes to the pack.
(()=>{
const $=id=>document.getElementById(id);
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),K=()=>'gc_outdoor_'+uid();
const ld=()=>{let d={};try{d=JSON.parse(localStorage.getItem(K()))||{}}catch(e){}d.fish=d.fish||{};d.safari=d.safari||{};d.bait=d.bait|0;return d};
const sv=d=>{try{localStorage.setItem(K(),JSON.stringify(d));window.cpDirty&&cpDirty()}catch(e){}};
const owned=(d,k)=>k==='rifle'||!!(d.wown&&d.wown[k]);
const gearOf=d=>{d=d||ld();const k=WP[d.wsel]&&owned(d,d.wsel)?d.wsel:'rifle';let sc=d.sc|0;if(d.scope&&sc<2)sc=2;sc=Math.max(0,Math.min(3,sc));const W=WP[k],S=SC[sc];return{k,W,sc,S,zoom:Math.min(S.z,W.mag),rng:W.rng*S.r}};
const AN=()=>(window.gcWildTest&&gcWildTest.AN)||[];
const GROUPS=[[/deer|elk|moose/i,'deer or elk',[10,11,12,1]],[/rabbit|hare/i,'rabbit or hare',[9,10,11,12,1,2]],[/turkey|pheasant|grouse|quail|partridge/i,'game bird',[4,5,10,11]],[/boar/i,'boar',[10,11,12,1,2]]];
const SWAY=.03,TRACKR=240,ASSIST=1.35;
const WP={rifle:{n:'Hunting rifle',e:'\uD83D\uDD2B',p:0,rng:70,sway:1,forg:1,noise:8,mag:8,info:'Balanced. Good all-round.'},
 bow:{n:'Compound bow',e:'\uD83C\uDFF9',p:90,rng:50,sway:.7,forg:1.3,noise:2,mag:2,info:'Quiet: animals stay calm. Short range.'},
 shotgun:{n:'Shotgun',e:'\uD83D\uDD2B',p:120,rng:40,sway:1.1,forg:2.1,noise:9,mag:2,info:'Wide spread, very easy to hit up close.'},
 bolt:{n:'Bolt-action rifle',e:'\uD83D\uDD2B',p:220,rng:130,sway:.6,forg:1.1,noise:8,mag:8,info:'Long range and a steady aim.'},
 pro:{n:'Precision rifle',e:'\uD83D\uDD2B',p:450,rng:200,sway:.4,forg:1.25,noise:8,mag:8,info:'Best range and the steadiest aim.'}};
const WORD=['rifle','bow','shotgun','bolt','pro'];
const SC=[{n:'Iron sights',z:1,p:0,sw:1,r:1},{n:'Red-dot sight',z:1.5,p:40,sw:.9,r:1.15},{n:'4x hunting scope',z:4,p:90,sw:.8,r:1.5},{n:'8x long-range scope',z:8,p:200,sw:.7,r:2}];
const MON=['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function status(a){const mo=new Date().getMonth()+1,n=a.d.n;for(const g of GROUPS)if(g[0].test(n))return g[2].includes(mo)?'open':'closed';return'protected'}
const H={on:0,crouch:0,aim:0,breath:0,tired:0,cool:0,noise:0,sx:0,sy:0,t:0,wa:Math.random()*6.283,W:{x:0,z:1},track:0,px:0,pz:0,pspd:0,camo:0,scope:0,sp:0,sparkT:0,lost:0,settle:0,spotT:0,spotCd:0,lock:0,gk:'rifle',zoom:1,rng:70,wp:WP.rifle,sc:SC[0],forg:1};
const vF=new THREE.Vector3(),vP=new THREE.Vector3();
const dayTotal=()=>{const d=ld(),day=new Date().toDateString();if(d.bd!==day){d.bd=day;d.bn=0;sv(d)}return d};
// ---------- stealth, used by the wildlife code to size how far away an animal notices you ----------
window.gcHuntMul=(a)=>{if(!H.on)return 1;let m=H.crouch?.6:1;const dx=a.x-P.position.x,dz=a.z-P.position.z,l=Math.hypot(dx,dz)||1,dot=(H.W.x*dx+H.W.z*dz)/l;
 m*=dot>.3?1+.9*dot:dot<-.3?.8:1;if(H.noise>0)m*=3;if(H.camo)m*=.85;return m};
// ---------- the on-screen controls ----------
let ui=null,cross=null;
function build(){if(ui)return;
 if(!document.getElementById('huntCss')){const st=document.createElement('style');st.id='huntCss';
  st.textContent='#huntUi{display:none;position:fixed;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:7;width:min(172px,34vw);max-height:calc(100vh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 170px);overflow-y:auto;overflow-x:hidden;scrollbar-width:none;color:#fff;font:700 11px system-ui;display:none;flex-direction:column;gap:5px}#huntUi::-webkit-scrollbar{display:none}#huntUi.on{display:flex}#huntUi #huBt{display:flex;flex-direction:column;gap:5px}#huntUi #huBt button{width:100%;padding:9px 6px;font-weight:800;font-size:12px;line-height:1.15;border-radius:9px;border:2px solid #fff;color:#fff;touch-action:manipulation}#huntUi #huBt button.big{padding:15px 6px;font-size:14px}@media (orientation:landscape){#huntUi{width:min(236px,36vw)}#huntUi #huBt{display:grid;grid-template-columns:1fr 1fr}#huntUi #huBt button.wide{grid-column:1/3}}body.lefty #huntUi{right:auto;left:8px}body.hunting #actStack{display:none!important}#huSpot{position:fixed;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none}#huSpot div{position:absolute;transform:translate(-50%,-100%);background:#000a;border:1px solid #fff9;border-radius:8px;padding:2px 6px;font:700 11px system-ui;color:#fff;white-space:nowrap}';
  document.head.appendChild(st)}
 ui=document.createElement('div');ui.id='huntUi';
 ui.innerHTML='<div id="huC" style="background:#1d2a14ee;border:2px solid #8fcf6a;border-radius:12px;padding:5px 7px;display:flex;gap:6px;align-items:center"><svg id="huAr" width="26" height="26" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#8fcf6a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><div style="min-width:0;flex:1;line-height:1.25"><div id="huA"></div><div id="huB" style="font-weight:600;opacity:.92;font-size:10.5px"></div><div id="huD" style="font-weight:600;opacity:.92;font-size:10.5px"></div><div id="huG" style="font-weight:600;opacity:.8;font-size:10px"></div></div><svg id="huW" width="18" height="18" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#7fc4ff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div><div id="huBt"></div>';
 document.body.appendChild(ui);
 spotEl=document.createElement('div');spotEl.id='huSpot';document.body.appendChild(spotEl);
 zn=document.createElement('div');zn.style.cssText='display:none;position:fixed;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 30vmin,rgba(0,0,0,.82) 44vmin)';document.body.appendChild(zn);
 cross=document.createElement('div');cross.style.cssText='display:none;position:fixed;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;z-index:7;pointer-events:none;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #000;transition:border-color .12s,box-shadow .12s';cross.innerHTML='<div style="position:absolute;left:50%;top:-8px;bottom:-8px;width:2px;margin-left:-1px;background:#fff"></div><div style="position:absolute;top:50%;left:-8px;right:-8px;height:2px;margin-top:-1px;background:#fff"></div>';document.body.appendChild(cross);
 ui.querySelector('#huBt').addEventListener('click',e=>{const b=e.target.closest('[data-hu]');if(!b)return;act(b.dataset.hu)})}
let spotEl=null;
const BTN=(k,t,c,cl)=>'<button data-hu="'+k+'" class="'+(cl||'')+'" style="background:'+(c||'#35502a')+'">'+t+'</button>';
function buttons(rec){const b=ui.querySelector('#huBt'),s=(H.crouch?'on':'off')+'|'+H.aim+'|'+(rec?1:0)+'|'+H.gk+'|'+(H.spotCd>0?1:0)+'|'+owns();if(H.bs===s)return;H.bs=s;
 b.innerHTML=(H.aim?BTN('fire','\uD83D\uDD25 FIRE','#8a2a1a','big wide'):'')+BTN('aim','\uD83C\uDFAF Aim: '+(H.aim?'on':'off'),H.aim?'#7a5a1a':'',H.aim?'':'big wide')+(H.aim?BTN('breath','\uD83D\uDCA8 Hold breath','#1d4a6a','wide'):'')+(rec?BTN('rec','\uD83E\uDDFA Recover','#1d6a3a','big wide'):'')
  +BTN('crouch','\uD83E\uDDCE Crouch: '+(H.crouch?'on':'off'),H.crouch?'#5a7a2a':'')+BTN('spot','\uD83D\uDD2D Spot'+(H.spotCd>0?' ...':''),H.spotCd>0?'#333':'#2a4a6a')+(owns()>1?BTN('swap','\uD83D\uDD04 '+H.wp.n,'#4a3a6a','wide'):'')+BTN('end','\u2715 End hunt','#444','wide')}
const owns=()=>{const d=ld();return WORD.filter(k=>owned(d,k)).length};
function applyGear(){const g=gearOf();H.gk=g.k;H.wp=g.W;H.sc=g.S;H.zoom=g.zoom;H.rng=g.rng;H.forg=g.W.forg*g.S.r}
function act(k){if(!H.on)return;
 if(k==='crouch'){H.crouch=H.crouch?0:1;sy(H.crouch?'You crouch low and still. Animals notice you later.':'You stand up.')}
 else if(k==='aim'){H.aim=H.aim?0:1;if(!H.aim)H.breath=0;H.settle=0;if(H.aim)applyGear()}
 else if(k==='swap'){const d=ld(),ks=WORD.filter(x=>owned(d,x)),i=ks.indexOf(H.gk);d.wsel=ks[(i+1)%ks.length];sv(d);applyGear();H.bs='';sy(H.wp.e+' '+H.wp.n+'. '+H.wp.info)}
 else if(k==='spot')spot()
 else if(k==='breath'){if(H.tired>0){sy('Catch your breath first.');return}H.breath=3}
 else if(k==='fire')fire();
 else if(k==='rec')recover();
 else if(k==='end')endHunt('You end the hunt.')}
// ---------- start and end ----------
window.gcHuntStart=function(){
 const d=dayTotal();if(!(d.hon&&d.quiz&&d.hlic>Date.now()&&d.gear)){sy('You need the safety class, a license and gear first.');return}
 if(H.on)return;if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return}
 if(d.bn>=3){sy('You reached today\u2019s limit of 3 animals.');return}
 build();H.on=1;H.crouch=0;H.aim=0;H.breath=0;H.tired=0;H.noise=0;H.cool=0;H.camo=d.camo?1:0;applyGear();H.settle=0;H.spotT=0;H.spotCd=0;document.body.classList.add('hunting');H.sx=H.sy=0;H.bs='';H.sp=0;H.lost=0;H.t=0;H.px=P.position.x;H.pz=P.position.z;
 ui.classList.add('on');ae('stat','hunt_trips',1);
 sy('\uD83C\uDF32 Hunting with your '+H.wp.n.toLowerCase()+'. Use Spot to find animals, stay downwind, crouch, then Aim. The ring turns green on a target.')};
function rm(a){try{sc.remove(a.g);a.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});const i=AN().indexOf(a);if(i>=0)AN().splice(i,1)}catch(e){}}
function endHunt(msg){if(!H.on)return;H.on=0;H.aim=0;window.gcZ=1;document.body.classList.remove('hunting');if(ui)ui.classList.remove('on');if(cross)cross.style.display='none';if(zn)zn.style.display='none';if(spotEl)spotEl.innerHTML='';AN().filter(a=>a.hunt).forEach(rm);H.track=0;if(msg)sy(msg)}
window.gcHuntEnd=endHunt;window.gcHuntOn=()=>!!H.on;
// ---------- aiming ----------
function ray(){cam.getWorldDirection(vF);cam.getWorldPosition(vP);const l=Math.hypot(vF.x,vF.z)||1,rx=-vF.z/l,rz=vF.x/l,tx=Math.tan(H.sx),ty=Math.tan(H.sy);let x=vF.x+rx*tx,y=vF.y+ty,z=vF.z+rz*tx;const m=Math.hypot(x,y,z)||1;return{x:x/m,y:y/m,z:z/m,cx:vP.x,cy:vP.y,cz:vP.z}}
function trace(r){let best=null;for(const a of AN()){if(a.out||a.hunt||a.fade<.5)continue;const k=a.d.k==='b',cy=gH(a.x,a.z)+(k?(a.d.H||.3)+(a.d.S||.2):(a.d.H||.5)+(a.d.bh||.4)*.5),vx=a.x-r.cx,vy=cy-r.cy,vz=a.z-r.cz,t=vx*r.x+vy*r.y+vz*r.z;if(t<3)continue;
  const px=vx-r.x*t,py=vy-r.y*t,pz=vz-r.z*t,pd=Math.hypot(px,py,pz),rad=Math.max(.22,k?(a.d.S||.2)*1.3:(a.d.L||.8)*.3)*H.forg*ASSIST;if(pd<rad&&(!best||t<best.t))best={a,t,pd,rad}}return best}
const town=(x,z)=>{try{return !!(window.gcWildDens&&gcWildDens(x,z)>=28)}catch(e){return false}};
const peds=()=>(window.gcNPC&&gcNPC.peds)||[];
function unsafe(r,hit){const h=typeof tod!=='undefined'?tod:12;if(h>=21||h<5)return'It is too dark to see your target safely.';
 if(town(P.position.x,P.position.z))return'You are too close to buildings. Walk out to open land.';if(hit&&town(hit.a.x,hit.a.z))return'The target is too close to buildings.';
 for(const n of peds()){if(!n.m)continue;const q=n.m.position;if(Math.hypot(q.x-P.position.x,q.z-P.position.z)<60)return'People are too close (within 60 m).';
  const vx=q.x-r.cx,vy=(q.y||0)+1-r.cy,vz=q.z-r.cz,t=vx*r.x+vy*r.y+vz*r.z;if(t>0&&t<250){const px=vx-r.x*t,py=vy-r.y*t,pz=vz-r.z*t;if(Math.hypot(px,py,pz)<8)return'Someone is in your line of fire.'}}return''}
function fire(){
 const d=dayTotal();if(!H.aim){sy('Raise your aim first.');return}if(H.cool>0)return;
 const r=ray(),hit=trace(r),bad=unsafe(r,hit);
 if(bad){sy('\u26A0\uFE0F Safety check: '+bad+' You do not shoot.');ae('stat','hunt_refused',1);return}
 if(hit&&hit.t>H.rng){sy('Out of range ('+gcDist(hit.t)+', your '+H.wp.n.toLowerCase()+' reaches '+gcDist(H.rng)+'). Get closer or buy a better scope.');return}
 if(!hit){H.cool=1.2;H.noise=H.wp.noise;ae('stat','hunt_miss',1);sy('The shot missed and the noise scares everything nearby. Steady your aim and try again.');return}
 const a=hit.a,st=status(a);let ill=0;
 if(st==='open'&&d.bn>=3){sy('You reached today\u2019s limit of 3 animals.');return}
 if(st!=='open'){if(!false){ae('stat','hunt_refused',1);sy('You hold your fire. Good choice.');return}ill=st}
 H.cool=1.2;H.noise=H.wp.noise;
 if(ill){ae('stat','hunt_illegal',1);if(window.gcTicketLater)gcTicketLater(ill==='closed'?150:300,ill==='closed'?'for hunting out of season':'for shooting a protected animal');rm(a);sy('Wardens take the animal. You cannot keep it.');return}
 const q=1-hit.pd/hit.rad+(.01*(d.skill|0)),clean=q>.45;a.hunt=clean?3:2;a.clean=clean;a.life=140;
 if(clean){down(a);sy('\uD83C\uDFAF A clean, legal shot. Walk up to it and recover it.')}
 else{a.wy=Math.atan2(a.x-P.position.x,a.z-P.position.z);a.wtime=5+Math.random()*3;H.track=a;sy('A poor shot: the '+a.d.n.toLowerCase()+' runs off. Follow its trail and recover it before it is lost.')}}
function down(a){a.hunt=3;a.g.rotation.z=1.4;a.g.position.set(a.x,gH(a.x,a.z)+(a.d.w||.3)*.5,a.z);if(a.clean)H.track=a}
function recover(){const a=AN().find(x=>x.hunt===3&&Math.hypot(x.x-P.position.x,x.z-P.position.z)<4);if(!a)return;const d=dayTotal();d.bn++;d.skill=Math.min(25,(d.skill|0)+1);sv(d);
 if(window.gcPackAdd)gcPackAdd('game',1);ae('stat','hunt_success',1);if(a.clean)ae('stat','hunt_clean',1);else ae('stat','hunt_track',1);rm(a);if(H.track===a)H.track=0;
 sy('\uD83C\uDF32 You recover the '+a.d.n.toLowerCase()+'. The meat goes to your pack. Cook it at home or donate it. ('+d.bn+'/3 today)');
 if(d.bn>=3)endHunt('That is your limit for today. The hunt ends.')}
// ---------- binoculars: Spot tags animals within 200 m for a few seconds ----------
const vQ=new THREE.Vector3();
function spot(){if(H.spotCd>0){sy('Your binoculars need a moment.');return}H.spotT=7;H.spotCd=10;H.bs='';ae('stat','hunt_spot',1);
 const n=AN().filter(a=>!a.out&&!a.hunt&&Math.hypot(a.x-P.position.x,a.z-P.position.z)<200).length;
 sy(n?'\uD83D\uDD2D You spot '+n+' animal'+(n>1?'s':'')+' nearby. Labels show the name, the season (\uD83D\uDFE2 open, \uD83D\uDFE1 closed, \uD83D\uDD34 protected) and the distance.':'\uD83D\uDD2D Nothing in view. Walk quietly to another spot.')}
function spotTick(pp){if(!spotEl)return;if(H.spotT<=0){if(spotEl.innerHTML)spotEl.innerHTML='';return}
 const w=innerWidth,h=innerHeight;let html='';
 for(const a of AN()){if(a.out||a.hunt)continue;const dd=Math.hypot(a.x-pp.x,a.z-pp.z);if(dd>200)continue;
  vQ.set(a.x,gH(a.x,a.z)+(a.d.H||.5)+(a.d.bh||.4)+.7,a.z).project(cam);if(vQ.z>1||vQ.z<-1)continue;
  const x=(vQ.x*.5+.5)*w,y=(-vQ.y*.5+.5)*h;if(x<10||x>w-10||y<24||y>h)continue;const st=status(a);
  html+='<div style="left:'+x.toFixed(0)+'px;top:'+y.toFixed(0)+'px">'+(a.d.e||'\uD83D\uDC3E')+' '+a.d.n+' \u00B7 '+gcDist(dd)+' '+(st==='open'?'\uD83D\uDFE2':st==='closed'?'\uD83D\uDFE1':'\uD83D\uDD34')+'</div>'}
 spotEl.innerHTML=html}
// ---------- the clock: sway, wind, tracks, readout ----------
const ang=(tx,tz,noise)=>{cam.getWorldDirection(vF);const h=Math.atan2(vF.x,vF.z),dx=tx-P.position.x,dz=tz-P.position.z,f=dx*Math.sin(h)+dz*Math.cos(h),r=-dx*Math.cos(h)+dz*Math.sin(h);return Math.atan2(r,f)+(noise||0)};
let lt=performance.now(),spawnT=0;
setInterval(()=>{try{const n=performance.now(),dt=Math.min(.2,(n-lt)/1000);lt=n;if(!H.on)return;
 if(window.HIN||(typeof drv!=='undefined'&&drv)||(window.gcJailed&&gcJailed())){endHunt('You stop hunting.');return}if(paused||over)return;
 const d=ld(),pp=P.position;H.t+=dt;H.pspd=Math.min(20,Math.hypot(pp.x-H.px,pp.z-H.pz)/Math.max(dt,.001));H.px=pp.x;H.pz=pp.z;
 H.wa+=Math.sin(H.t*.07)*dt*.05;H.W.x=Math.sin(H.wa);H.W.z=Math.cos(H.wa);
 if(H.cool>0)H.cool-=dt;if(H.noise>0)H.noise-=dt;if(H.breath>0){H.breath-=dt;if(H.breath<=0){H.tired=2.5}}else if(H.tired>0)H.tired-=dt;
 // aim sway
 if(H.aim){if(H.pspd<.5)H.settle=Math.min(1,H.settle+dt/1.8);else H.settle=0}else H.settle=0;
 if(H.spotT>0)H.spotT-=dt;if(H.spotCd>0){H.spotCd-=dt;if(H.spotCd<=0)H.bs=''}
 window.gcZ=H.aim?H.zoom:1;
 if(zn){const on=H.aim&&H.zoom>=4;zn.style.display=on?'block':'none'}
 const amp=SWAY*H.wp.sway*H.sc.sw/Math.sqrt(H.zoom)*(1-.02*(d.skill|0))*(H.crouch?.55:1)*(H.pspd>.5?3:1)*(H.breath>0?.2:H.tired>0?1.5:1)*(1-.45*H.settle)*(H.lock?.65:1);
 H.sx=Math.sin(H.t*1.7)*amp+Math.sin(H.t*3.1)*amp*.4;H.sy=Math.cos(H.t*1.3)*amp;
 if(H.aim){const fov=(cam.fov||60)*Math.PI/180,f=innerHeight/2/Math.tan(fov/2);cross.style.display='block';cross.style.transform='translate('+(f*Math.tan(H.sx)).toFixed(1)+'px,'+(-f*Math.tan(H.sy)).toFixed(1)+'px)'}else cross.style.display='none';
 // wounded animals run, then lie down; lost if not found in time
 for(const a of AN().slice()){if(a.hunt===2){a.wtime-=dt;const nx=a.x+Math.sin(a.wy)*a.d.sp*.8*dt,nz=a.z+Math.cos(a.wy)*a.d.sp*.8*dt;let w=false;try{w=inWater(nx,nz)}catch(e){}if(!w){a.x=nx;a.z=nz}a.g.position.set(a.x,gH(a.x,a.z),a.z);a.g.rotation.y=a.wy;if(a.wtime<=0||w)down(a)}
  else if(a.hunt===3){a.life-=dt;if(a.life<=0){rm(a);if(H.track===a)H.track=0;ae('stat','hunt_lost',1);sy('You never found it. A poor shot is a lesson: wait for a clean one.')}}
  else if(!a.out&&Math.hypot(a.x-pp.x,a.z-pp.z)<25&&a.st!=='flee'&&!a.stk){a.stk=1;ae('stat','hunt_stalk',1)}}
 // more animals around while you hunt
 spawnT-=dt;if(spawnT<=0){spawnT=5;const live=AN().filter(a=>!a.out&&!a.hunt);if(window.gcWildTest&&gcWildTest.spawn&&live.length<(typeof low!=='undefined'&&low?4:6)&&live.filter(a=>Math.hypot(a.x-pp.x,a.z-pp.z)<TRACKR).length<2)gcWildTest.spawn()}
 // the tracking card
 let tgt=H.track&&AN().includes(H.track)?H.track:null,best=null,bd=1e9;
 if(!tgt)for(const a of AN()){if(a.out||a.hunt)continue;const dd=Math.hypot(a.x-pp.x,a.z-pp.z);if(dd<TRACKR&&dd<bd){bd=dd;best=a}}
 const down2=AN().find(x=>x.hunt===3&&Math.hypot(x.x-pp.x,x.z-pp.z)<4),tA=tgt||best,dist=tA?Math.hypot(tA.x-pp.x,tA.z-pp.z):0;
 const d1=dayTotal(),A=$('huA'),B=$('huB'),D=$('huD'),ar=$('huAr'),wd=$('huW');
 A.textContent='\uD83C\uDF32 Hunting \u00B7 today '+d1.bn+' / 3';
 if(wd)wd.style.transform='rotate('+ang(pp.x+H.W.x*10,pp.z+H.W.z*10)+'rad)';
 if(tgt){B.textContent=(tgt.hunt===3?'\uD83D\uDC63 Trail ends here: ':'\uD83D\uDC63 Follow the trail: ')+gcDist(dist);ar.style.transform='rotate('+ang(tgt.x,tgt.z,0)+'rad)'}
 else if(best){const nz=(dist>120?.5:dist>50?.25:0)*Math.sin((best.ph||1)*3);ar.style.transform='rotate('+ang(best.x,best.z,nz)+'rad)';
  const dx=best.x-pp.x,dz=best.z-pp.z,l=Math.hypot(dx,dz)||1,dot=(H.W.x*dx+H.W.z*dz)/l;
  B.textContent=(dist>120?'Faint tracks lead this way.':dist>50?'Fresh tracks. Move slowly.':'You hear movement close by. Stay low.')+' '+(dot>.3?'\u26A0\uFE0F Wind carries your scent to it.':'\u2705 Good wind.')}
 else{B.textContent='No sign here. Walk quietly to another spot.';ar.style.transform='rotate(0rad)';ar.style.opacity=.3}
 if(tA)ar.style.opacity=1;
 if(H.aim){const r=ray(),hit=trace(r),bad=unsafe(r,hit);D.textContent=(hit?'\uD83C\uDFAF '+hit.a.d.n+' \u00B7 '+({open:'In season \u2705',closed:'Out of season \u26A0\uFE0F',protected:'Protected \uD83D\uDEAB'})[status(hit.a)]+' \u00B7 '+gcDist(hit.t):'\uD83C\uDFAF No target')+' \u00B7 '+(bad?'\u26A0\uFE0F '+bad:'\u2705 Safe backstop');D.style.color=bad?'#ffb3a8':'#d8ffc8';let col='#fff';if(bad)col='#ff6a5a';else if(hit)col=hit.t>H.rng?'#ffd24a':'#5dff6a';cross.style.borderColor=col;cross.style.boxShadow='0 0 0 1px #000'+(col==='#5dff6a'?',0 0 12px #5dff6a':'');H.lock=hit&&!bad&&hit.t<=H.rng?1:0;if(hit&&hit.t>H.rng)D.textContent+=' \u00B7 too far'}
 else{D.textContent='Crouch and stay downwind to get close.';D.style.color='';H.lock=0}
 const G=$('huG');if(G)G.textContent=H.wp.e+' '+H.wp.n+' \u00B7 '+H.zoom+'x \u00B7 '+gcDist(H.rng)+(H.aim?' \u00B7 steady '+'\u25AE'.repeat(Math.round(H.settle*5))+'\u25AF'.repeat(5-Math.round(H.settle*5)):'');
 spotTick(pp);
 buttons(!!down2)}catch(e){}},80);
// ---------- gun shop and gear (shown in the hunting panel: Phone > World > Safari and hunting) ----------
window.gcHuntShop=()=>{const d=ld();if(!d.gear)return'';const g=gearOf(d),B=(k,t)=>'<button data-h="'+k+'" style="padding:8px 10px;font-weight:800">'+t+'</button>',
 row=(l,b)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0;font-size:12px"><div>'+l+'</div><div style="flex:none">'+b+'</div></div>';
 let h='<hr style="opacity:.3"><h3 style="margin:4px 0">\uD83D\uDD2B Gun shop</h3><p style="font-size:12px;opacity:.85">In hand: <b>'+g.W.n+'</b> with <b>'+g.S.n+'</b> (zoom '+g.zoom+'x, reaches about '+gcDist(g.rng)+'). A scope zooms in when you aim and steadies the shot.</p>';
 for(const k of WORD){const w=WP[k];h+=row('<b>'+w.e+' '+w.n+'</b><br><span style="opacity:.8">'+w.info+' Range '+gcDist(w.rng)+'.</span>',owned(d,k)?(g.k===k?'\u2705 In hand':B('sel_'+k,'Use')):B('w_'+k,'Buy $'+w.p))}
 h+='<h3 style="margin:8px 0 4px">\uD83D\uDD2D Scopes</h3>';
 for(let i=1;i<SC.length;i++){const q=SC[i];h+=row('<b>'+q.n+'</b><br><span style="opacity:.8">Zoom '+q.z+'x, steadier aim, reaches '+Math.round((q.r-1)*100)+'% farther. (Bow and shotgun zoom up to 2x.)</span>',g.sc>=i?(g.sc===i?'\u2705 Fitted':'Owned'):B('s_'+i,'Buy $'+q.p))}
 h+=row('<b>\uD83C\uDF3F Camo outfit</b><br><span style="opacity:.8">Animals notice you later.</span>',d.camo?'\u2705 Owned':B('camo','Buy $35'));
 return h};
window.gcHuntBuy=k=>{const d=ld();if(!d.gear)return;let p=0,nm='';
 if(k.indexOf('sel_')===0){const w=k.slice(4);if(WP[w]&&owned(d,w)){d.wsel=w;sv(d);sy(WP[w].e+' '+WP[w].n+' in hand.')}return}
 if(k==='camo'){if(d.camo)return;p=35;nm='camo outfit'}
 else if(k.indexOf('w_')===0){const w=k.slice(2);if(!WP[w]||owned(d,w))return;p=WP[w].p;nm=WP[w].n.toLowerCase()}
 else if(k.indexOf('s_')===0){const i=+k.slice(2);if(!SC[i]||gearOf(d).sc>=i)return;p=SC[i].p;nm=SC[i].n.toLowerCase()}
 else return;
 if(missionReward<p){sy('That costs $'+p+'.');return}
 missionReward-=p;const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);
 if(k==='camo')d.camo=1;else if(k.indexOf('w_')===0){d.wown=d.wown||{};d.wown[k.slice(2)]=1;d.wsel=k.slice(2)}else d.sc=+k.slice(2);
 sv(d);try{gcSfx('cash')}catch(e){}ae('stat','hunt_gear',1);sy('You bought the '+nm+'.');if(H.on){applyGear();H.bs=''}};
})();
;

// #### 60-passport.js
// ================= v126 PASSPORT: a stamp for every country you walk, drive or fly into =================
// Saved per account or guest as gc_passport_<id> = {s:{cc:{f:first time,l:last time,n:visits}}, last:cc}. The prefix is in CPRE so it syncs to the cloud.
// Country comes from placeCC (the same reverse-lookup the shops and smuggling use). A country counts only after it is seen on two checks in a row (3 s apart),
// so a border that flickers does not stamp twice, and a return visit only counts again after 10 minutes. Opened from Phone > My Ministry > Passport.
(function(){
const $=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const KEY='gc_passport_',AGAIN_MS=10*60*1000;
let D=null,loadedFor='';
function ld(){const u=uid();if(D&&loadedFor===u)return D;loadedFor=u;try{D=JSON.parse(localStorage.getItem(KEY+u))||{}}catch(e){D={}}if(!D.s||typeof D.s!=='object')D.s={};if(typeof D.last!=='string')D.last='';return D}
function sv(){try{localStorage.setItem(KEY+uid(),JSON.stringify(D));if(window.cpDirty)window.cpDirty()}catch(e){}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let DN=null;try{DN=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
const nameOf=cc=>{try{const n=DN&&DN.of(cc.toUpperCase());if(n&&n!==cc.toUpperCase())return n}catch(e){}return cc.toUpperCase()};
const flag=cc=>{try{return String.fromCodePoint(0x1F1E6+cc.charCodeAt(0)-97,0x1F1E6+cc.charCodeAt(1)-97)}catch(e){return '\uD83C\uDF0D'}};
const fd=t=>new Date(t).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
const hue=cc=>{let h=0;for(let i=0;i<cc.length;i++)h=(h*31+cc.charCodeAt(i))%360;return h};
const nStamps=()=>Object.keys(ld().s).length;
// ---- watching for a new country
let seen='',seenN=0;
function check(){try{
 if(typeof paused!=='undefined'&&paused)return;
 const cc=(typeof placeCC==='string'?placeCC:'').toLowerCase();
 if(!/^[a-z]{2}$/.test(cc)){seen='';seenN=0;return}
 if(cc!==seen){seen=cc;seenN=1;return}
 if(++seenN<2)return;
 const d=ld();if(d.last===cc)return;
 const now=Date.now(),e=d.s[cc];let isNew=false,cross=false;
 if(!e){d.s[cc]={f:now,l:now,n:1};isNew=true;cross=!!d.last}
 else if(now-e.l>=AGAIN_MS){e.n++;e.l=now;cross=true}
 d.last=cc;sv();
 if(cross)ae('stat','passport_cross',1);
 if(isNew){ae('max','passport_stamps',nStamps());
  try{window.gcJrAdd&&gcJrAdd('Got a new stamp in my passport: '+nameOf(cc))}catch(e){}
  try{banner('PASSPORT STAMPED',flag(cc)+' '+nameOf(cc)+' \u2014 stamp number '+nStamps(),4200)}catch(e){sy('\uD83D\uDEC2 New passport stamp: '+flag(cc)+' '+nameOf(cc))}
  try{gcSfx('ding')}catch(e){}}
 }catch(e){}}
setInterval(check,3000);
// ---- the passport page
const pop=document.createElement('div');pop.id='ppPop';pop.className='pop';
pop.innerHTML='<div class="popCard how"><h2>\uD83D\uDEC2 Passport <button class="x" data-x>Close</button></h2><div id="ppBody"></div></div>';document.body.appendChild(pop);
{const st=document.createElement('style');st.textContent='#ppBody .pps{display:inline-block;vertical-align:top;width:calc(50% - 8px);min-width:128px;margin:4px;padding:8px 6px;box-sizing:border-box;border-radius:10px;text-align:center;font-size:12px;line-height:1.35;background:#0004}#ppBody .pps .fl{font-size:34px;line-height:1.1}#ppBody .pps b{display:block;font-size:13px}';document.head.appendChild(st)}
function render(){const d=ld(),list=Object.keys(d.s).sort((a,b)=>d.s[b].f-d.s[a].f),here=(typeof placeCC==='string'?placeCC:'').toLowerCase();
 let h='<p style="font-size:13px;line-height:1.4;margin:0 0 8px">Every country you walk, drive, sail or fly into gets a stamp. Come back after a while and your visit count goes up. <b>'+list.length+'</b> '+(list.length===1?'stamp':'stamps')+' so far'+(here&&/^[a-z]{2}$/.test(here)?' \u00B7 you are in '+esc(nameOf(here))+' '+flag(here):'')+'.</p>';
 if(!list.length)h+='<p style="font-size:13px;opacity:.85">No stamps yet. Stand in a place for a few seconds and the country name will appear at the top of the screen; the stamp follows.</p>';
 else h+=list.map(cc=>{const e=d.s[cc],c='hsl('+hue(cc)+',55%,62%)';return '<div class="pps" style="border:2px dashed '+c+';transform:rotate('+(((hue(cc)%7)-3)*.6).toFixed(1)+'deg)"><div class="fl">'+flag(cc)+'</div><b>'+esc(nameOf(cc))+'</b>First visit '+esc(fd(e.f))+'<br>Visits: '+e.n+'</div>'}).join('');
 document.getElementById('ppBody').innerHTML=h}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.hasAttribute('data-x'))pop.style.display='none'});
window.gcPassport=()=>{check();render();pop.style.display='flex';ae('stat','passport_opens',1)};
window.gcPassportN=nStamps;
})();
;

// #### 61-menu-finder.js
// ================= v126 MENU FINDER: a search box and "recently used" chips at the top of MENU =================
// The menu groups are plain HTML (see #menuPop). The finder never moves a button: it lists clones that call the real button's click(),
// so every label stays live (for example Sound: ON) and the ACTION popup's buttons (My job, My business, Mission office...) can be found too.
// Recently used is the last 5 different buttons you used from MENU or ACTION, saved on this device only (gc_menurecent).
(function(){
const menu=document.getElementById('menuPop'),act=document.getElementById('actPop'),q=document.getElementById('mnQ'),res=document.getElementById('mnRes'),rec=document.getElementById('mnRec'),grp=document.getElementById('mnGroups');
if(!menu||!q)return;
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const KW={voice:'microphone mic talk speak call proximity voice chat headset',tp:'travel teleport map world go',gps:'map navigate directions arrow route find nearest church store gas hospital bank',home:'house',sethome:'house',savespot:'bookmark place',spots:'bookmark places favorites',copy:'coordinates location',share:'link',
 manage:'church churches',plant:'church new',prayers:'pray',letters:'mail write supporters',smuggle:'bible border secret',news:'holidays world',calendar:'date holiday',journal:'diary notes log',passport:'stamps countries visa travel',phone:'texts messages calendar map bank balance apps cell',supply:'deliver village food medicine bibles cargo air drop plane truck run',suggest:'idea feedback request tell developer contact',bug:'broken problem glitch crash error issue report fix stuck',inbox:'developer owner admin suggestions bugs reports read',
 pack:'inventory food eat drink bag items',char:'appearance clothes look',wardrobe:'wardrobe clothes outfit hat glasses scarf shoes jacket coat suit look wear',pets:'dog cat animal',tickets:'fine police pay',photochal:'camera pictures',photo:'camera screenshot picture',
 garage:'car upgrade paint fuel',bike:'bicycle bike pedal cycle',scoot:'scooter electric battery charge',clearv:'delete vehicles',fish:'fishing rod',wild:'hunting safari animals',camp:'tent fire',stars:'stargaze night sky',birds:'birdwatching',nature:'log guide field',cards:'uno game card',unoonline:'uno game card multiplayer friends',mp:'multiplayer friends online players',
 wx:'weather time clock rain snow',toggle:'disaster',npc:'people pedestrians traffic',sound:'audio volume mute',sfxvol:'effects audio volume',music:'audio song',musicvol:'audio volume',low:'graphics performance phone lag',intlight:'brightness dark',txtsize:'font bigger larger',hcontrast:'accessibility contrast',colorblind:'accessibility colors',reduce:'accessibility motion shake',level:'camera view',hud:'hide ui screen',full:'screen',howto:'help guide tutorial controls',police:'law cops',backup:'save restore file',refresh:'reload restart',
 mission:'church assignments paid',job:'work shift career apply',biz:'business shop owner',interact:'church door talk',veh:'car enter exit',emote:'wave',greet:'hello language'};
const NO=/^(hv_|sfxvol|musicvol|sound$|music$|low$|intlight|txtsize|hcontrast|colorblind|reduce|police|hud$|level|full|refresh|toggle)/;
const items=()=>{const o=[];[[menu,'Menu'],[act,'Actions']].forEach(([box,where])=>box.querySelectorAll('button[data-a],button[data-m],button[data-d]').forEach(b=>{const k=b.dataset.a||b.dataset.m||b.dataset.d;o.push({b,k:(b.dataset.a?'a:':b.dataset.m?'m:':'d:')+k,key:k,t:b.textContent.trim(),where})}));return o};
const lab=t=>t.replace(/\s*[:(].*$/,'').trim()||t;
function recent(){try{return JSON.parse(localStorage.getItem('gc_menurecent'))||[]}catch(e){return[]}}
function remember(k,key,t){if(NO.test(key))return;const r=recent().filter(x=>x[0]!==k);r.unshift([k,lab(t)]);try{localStorage.setItem('gc_menurecent',JSON.stringify(r.slice(0,5)))}catch(e){}}
function find(k){return items().find(x=>x.k===k)}
function drawRec(){const r=recent().filter(x=>find(x[0]));rec.innerHTML=r.length&&!q.value.trim()?'<small>Recently used</small>'+r.map(x=>'<span class="mnc" data-k="'+x[0]+'">'+x[1].replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>').join(''):''}
function search(){const v=q.value.trim().toLowerCase();if(!v){res.style.display='none';res.innerHTML='';grp.style.display='';drawRec();return}
 rec.innerHTML='';grp.style.display='none';res.style.display='block';
 const words=v.split(/\s+/);
 const hits=items().filter(x=>{const hay=(x.t+' '+(KW[x.key]||'')).toLowerCase();return words.every(w=>hay.indexOf(w)>=0)});
 res.innerHTML=hits.length?'<small>'+hits.length+' found. Tap one to open it.</small>'+hits.map(x=>'<button type="button" class="mnr" data-k="'+x.k+'"><span>'+x.t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span><i>'+x.where+'</i></button>').join(''):'<small>Nothing matches "'+v.replace(/[&<>"]/g,'')+'". Try a shorter word, like job, map, fish or sound.</small>';
 ae('stat','menu_searches',1)}
function go(k){const x=find(k);if(!x)return;remember(x.k,x.key,x.t);if(!NO.test(x.key))ae('stat','menu_finds',1);x.b.click()}
q.addEventListener('input',search);
['keydown','keyup','keypress'].forEach(n=>q.addEventListener(n,e=>e.stopPropagation()));
[rec,res].forEach(el=>el.addEventListener('click',e=>{const t=e.target.closest('[data-k]');if(t){q.value='';search();go(t.dataset.k)}}));
// remember what you use from the normal buttons too (this runs after the game's own handler has closed the menu)
[menu,act].forEach(box=>box.addEventListener('click',e=>{const b=e.target.closest('button[data-a],button[data-m],button[data-d]');if(!b||e.target.closest('#mnFind'))return;const key=b.dataset.a||b.dataset.m||b.dataset.d;remember((b.dataset.a?'a:':b.dataset.m?'m:':'d:')+key,key,b.textContent)}));
// opening the menu starts clean, with the recent chips showing
const mb=document.getElementById('menuBtn');if(mb)mb.addEventListener('click',()=>{q.value='';search()});
drawRec();
})();
;

// #### 62-suggestions.js
// ================= v127 SUGGESTIONS: players send feature ideas to the developer =================
// Phone > Help, Police & Save > Suggest a feature. Each suggestion is one row in the Supabase table public.suggestions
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
;

// #### 63-bug-reports.js
// ================= v128 BUG REPORTS: players report problems to the developer =================
// Phone > Help, Police & Save > Report a bug. One row per report in the Supabase table public.bug_reports (SUPABASE_BUGS_SETUP.sql).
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
;

// #### 64-developer-inbox.js
// ================= v130 DEVELOPER INBOX: the owner reads suggestions and bug reports inside the game =================
// Only accounts listed in the Supabase table public.game_admins (SUPABASE_INBOX_SETUP.sql) can read the two tables (row-level security), so for everyone
// else this block does nothing: it asks game_admins for the signed-in account's own row, and only if it exists adds Phone > Help > "Inbox" (data-a="inbox").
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
;

// #### 65-phone.js
// ================= v131 PHONE: calendar, map, messages, prayer requests and your bank balance in one pocket screen =================
// Phone > Me & My Stuff > Phone (data-a="phone", shows the unread count). The home screen shows the time, date, wallet and savings, and has app icons that open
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
function paintBtn(){document.querySelectorAll('button[data-a="phone"]').forEach(b=>{const n=unread();b.textContent='💬 Messages'+(n?' ('+n+')':'')})}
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
// v192: data for the in-phone Messages and Bank screens (89)
window.gcPhoneData={
 msgs(){const d=ld(),rd=d.read,L=d.m.slice().reverse().map(x=>({f:x.f,x:x.x,t:x.t,nw:x.id>rd,a:ACTS[x.a]?x.a:'',al:ACTS[x.a]?ACTS[x.a][0]:''}));
  const top=d.m.length?Math.max(...d.m.map(x=>x.id)):0;if(top>d.read){ae('stat','phone_msgs',L.filter(x=>x.nw).length);d.read=top;sv();paintBtn()}return L},
 act(k){if(!ACTS[k])return;if(k==='mission'){const b=$('missionBtn');if(b)b.click()}else{const f=window[ACTS[k][1]];if(f)f()}},bank,wallet};
})();
;
