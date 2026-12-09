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
