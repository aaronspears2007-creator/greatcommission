// ---------- WEBSOCKET MULTIPLAYER (own Node server, /ws) ----------
// Drop-in replacement for the Supabase Realtime channel: same on/send/track/presenceState/subscribe surface.
// Set window.GC_WS_URL before this script (e.g. 'wss://your-app.onrender.com/ws') if the game is not served by server.mjs.
class WSChannel{
 constructor(id){this.id=id;this.h={};this.players=new Map();this.ws=null;this.cb=null;this.closed=false;this.retry=0;this.mine=null}
 on(type,opts,fn){const k=type==='presence'?'presence:'+opts.event:'broadcast:'+opts.event;(this.h[k]=this.h[k]||[]).push(fn);return this}
 emit(k,a){(this.h[k]||[]).forEach(f=>{try{f(a)}catch(e){console.warn('[multiplayer]',e)}})}
 subscribe(cb){this.cb=cb;this.open();return this}
 open(){
  const url=window.GC_WS_URL||((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
  let ws;try{ws=new WebSocket(url)}catch(e){this.cb&&this.cb('CHANNEL_ERROR');return}
  this.ws=ws;
  ws.onopen=()=>{this.retry=0;ws.send(JSON.stringify({t:'hello',id:this.id}));if(this.mine)ws.send(JSON.stringify({t:'update',p:this.mine}));this.cb&&this.cb('SUBSCRIBED')};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
   if(m.t==='state'){this.players.clear();for(const [k,v] of Object.entries(m.players||{}))this.players.set(k,v);this.emit('presence:sync')}
   else if(m.t==='update'&&m.p){const had=this.players.has(m.p.id);this.players.set(m.p.id,m.p);this.emit('broadcast:player_update',{payload:m.p});if(!had)this.emit('presence:join',{key:m.p.id})}
   else if(m.t==='leave'){this.players.delete(m.id);this.emit('presence:leave',{key:m.id})}
   else if(m.t==='disaster')this.emit('broadcast:disaster',{payload:m.p});
   else if(m.t==='emote')this.emit('broadcast:emote',{payload:m.p});
   else if(m.t==='rtc'&&m.p&&typeof m.from==='string')this.emit('broadcast:rtc',{payload:{...m.p,from:m.from}});
   else if(m.t==='uno')this.emit('broadcast:uno',{payload:m.p})};
  ws.onclose=ev=>{if(this.closed||ev.code===4000){this.cb&&this.cb('CLOSED');return}
   this.cb&&this.cb('CLOSED');const d=Math.min(10000,500*2**this.retry++);setTimeout(()=>{if(!this.closed)this.open()},d)};
  ws.onerror=()=>{};
 }
 presenceState(){const o={};for(const [k,v] of this.players)o[k]=[v];return o}
 async track(d){this.mine=d}
 send(msg){
  if(!this.ws||this.ws.readyState!==1)return Promise.resolve();
  const map={player_update:'update',disaster:'disaster',emote:'emote',uno:'uno',rtc:'rtc'};
  const o={t:map[msg.event],p:msg.payload};if(msg.to)o.to=msg.to;this.ws.send(JSON.stringify(o));
  if(msg.event==='player_update')this.mine=msg.payload;
  return Promise.resolve();
 }
 close(){this.closed=true;try{this.ws&&this.ws.close()}catch(e){}}
}
// ---------- SUPABASE REALTIME MULTIPLAYER ----------
// Public Realtime channel: the publishable key is intended for browser use. Never use a service-role key here.
const SUPABASE_URL='https://uxolwyhlmjuvekwylpnv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_ODu2_a_BKj7gTfJEaquZcA_XzrD19AH';
let MP_ID=(()=>{try{let v=localStorage.getItem('gc_mp_id');if(!v){v=(crypto.randomUUID?crypto.randomUUID():('p'+Math.random().toString(36).slice(2)+Date.now()));localStorage.setItem('gc_mp_id',v)}return v}catch(e){return 'p'+Math.random().toString(36).slice(2)+Date.now()}})();
let mpClient=null,mpChannel=null,mpConnected=false,mpLastSend=0,mpLastStatus='Not connected',remotePlayers=new Map();
const mpColors=()=>({skin:$('skinColor').value,shirt:$('shirtColor').value,pants:$('pantsColor').value,hair:$('hairColor').value});
let acct=null;
function mpName(){const n=(($('mpName').value||'Missionary').trim().slice(0,20)||'Missionary');return acct?n:n.slice(0,12)+' (guest)'}
function mpStatus(t){mpLastStatus=t;$('mpStatus').textContent=t;$('mpToggle').textContent=mpConnected?'MULTIPLAYER · ON':'MULTIPLAYER · OFF'}
function mpMakeRemote(id,data){if(!id||id===MP_ID)return null;let r=remotePlayers.get(id);if(!r){const g=man(0x4aa3ff);g.scale.setScalar(.72);g.visible=true;sc.add(g);const cv=document.createElement('canvas');cv.width=512;cv.height=128;const cx=cv.getContext('2d');cx.fillStyle='rgba(8,20,15,.82)';cx.fillRect(4,4,504,120);cx.strokeStyle='#b7e3c4';cx.lineWidth=6;cx.strokeRect(4,4,504,120);cx.font='bold 54px system-ui';cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#fff';cx.fillText('PLAYER',256,64);const tex=new THREE.CanvasTexture(cv),label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));label.scale.set(5.8,1.45,1);label.position.y=3.4;g.add(label);r={id,g,data:{},labelCanvas:cv,labelContext:cx,labelTexture:tex,label};remotePlayers.set(id,r)}mpUpdateRemote(r,data);return r}
function mpUpdateRemote(r,d){if(!d||!Number.isFinite(+d.lat)||!Number.isFinite(+d.lon))return;if(r.data&&r.data.updated&&d.updated&&+d.updated<+r.data.updated)return;r.data={...r.data,...d};const nm=(r.data.name||'Player').slice(0,20);if(r.labelName!==nm){r.labelName=nm;const x=r.labelContext;x.clearRect(0,0,512,128);x.fillStyle='rgba(8,20,15,.82)';x.fillRect(4,4,504,120);x.strokeStyle='#b7e3c4';x.lineWidth=6;x.strokeRect(4,4,504,120);x.font='bold 54px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(nm,256,64);r.labelTexture.needsUpdate=true}const c=r.data.colors||{};for(const [k,m] of [['skin',r.g.skinMat],['shirt',r.g.mat],['pants',r.g.pantsMat],['hair',r.g.hairMat]])if(c[k]&&/^#[0-9a-f]{6}$/i.test(c[k]))m.color.set(c[k]);r.g.visible=true}
function mpRemoveRemote(id){const r=remotePlayers.get(id);if(!r)return;if(r.vv){killVeh(r.vv);r.vv=null}if(r.pv){r.pv.forEach(killVeh);r.pv=[]}sc.remove(r.g);r.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});[r.g.mat,r.g.skinMat,r.g.pantsMat,r.g.hairMat].forEach(m=>m&&m.dispose());if(r.labelTexture)r.labelTexture.dispose();if(r.label&&r.label.material)r.label.material.dispose();remotePlayers.delete(id)}
function mpApplyPresence(){if(!mpChannel)return;const state=mpChannel.presenceState();for(const [id,entries] of Object.entries(state)){if(id===MP_ID)continue;const d=entries&&entries[0];if(d)mpMakeRemote(id,d)}for(const id of [...remotePlayers.keys()])if(!state[id])mpRemoveRemote(id);mpUpdateCount()}
function mpUpdateCount(){$('mpCount').textContent='Players connected: '+(mpConnected?remotePlayers.size+1:remotePlayers.size)}
async function connectMultiplayer(){
 if(mpConnected)return;
 $('mpConnect').disabled=true;$('mpConnect').textContent='CONNECTING…';mpStatus('Connecting to the shared world…');
 try{
  mpChannel=new WSChannel(MP_ID);
  mpChannel.on('presence',{event:'sync'},mpApplyPresence);
  mpChannel.on('presence',{event:'join'},mpApplyPresence);
  mpChannel.on('presence',{event:'leave'},e=>{const left=e&&e.key;if(left)mpRemoveRemote(left);mpApplyPresence()});
  mpChannel.on('broadcast',{event:'disaster'},({payload})=>disRemote(payload));
  mpChannel.on('broadcast',{event:'emote'},({payload})=>{if(window.gcRemoteEmote)gcRemoteEmote(payload)});
  mpChannel.on('broadcast',{event:'uno'},({payload})=>{if(window.gcUnoMsg)gcUnoMsg(payload)});
  mpChannel.on('broadcast',{event:'rtc'},({payload})=>{if(window.gcVoiceSig)gcVoiceSig(payload)}); // v156 proximity voice
  mpChannel.on('broadcast',{event:'player_update'},({payload})=>{if(!payload||payload.id===MP_ID)return;const rr=mpMakeRemote(payload.id,payload);if(rr)rr.rx=performance.now();if(payload.dis)disRemote({...payload.dis,from:payload.id});mpUpdateCount()});
  mpChannel.subscribe(async status=>{
   if(status==='SUBSCRIBED'){
    mpConnected=true;mpStatus('Connected! Other players in the shared world will appear as they move.');
    const ll=toLL(P.position.x,P.position.z);await mpChannel.track({id:MP_ID,name:mpName(),lat:ll[0],lon:ll[1],heading:yaw,colors:mpColors(),updated:Date.now()});mpApplyPresence();$('mpConnect').textContent='CONNECTED';$('mpConnect').disabled=true;
   }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){
    mpConnected=false;mpStatus('Connection '+status.toLowerCase()+'. Retrying automatically…');$('mpConnect').disabled=false;$('mpConnect').textContent='RECONNECT';mpUpdateCount();
   }
  });
 }catch(e){console.error('[multiplayer]',e);mpConnected=false;mpStatus('Could not connect: '+(e.message||e));$('mpConnect').disabled=false;$('mpConnect').textContent='RETRY'}
}
function mpSendUpdate(now){if(!mpConnected||!mpChannel||now-mpLastSend<((drv||pax)?125:250))return;mpLastSend=now;const ll=toLL(P.position.x,P.position.z);
 // v59: the vehicle being driven (type, heading, height, speed, lean, paint) and up to 4 parked ones go to the other players
 const veh=drv?{t:drv.t,h:+drv.h.toFixed(3),y:+agl(drv).toFixed(2),v:+drv.v.toFixed(2),rz:+drv.body.rotation.z.toFixed(3),pc:vehPaint(drv)}:null;
 const park=vs.filter(v=>v!==drv&&!v.crashed).slice(0,4).map(v=>{const q=toLL(v.g.position.x,v.g.position.z);return[v.t,+q[0].toFixed(6),+q[1].toFixed(6),+v.h.toFixed(2),vehPaint(v)]});
 const payload={id:MP_ID,name:mpName(),lat:ll[0],lon:ll[1],heading:yaw,colors:mpColors(),driving:!!drv,veh,park,ride:pax?pax.id:null,wxk:wxKey,voice:(window.gcVoiceOn&&gcVoiceOn())?1:0,vr:(window.gcVoiceCfg?gcVoiceCfg().range:60),dis:(dis&&dis.eid)?{eid:dis.eid,type:dis.type,seed:dis.seed,lat:dis.lat,lon:dis.lon,el:+dis.t.toFixed(1)}:null,updated:Date.now()};mpChannel.send({type:'broadcast',event:'player_update',payload}).catch(e=>console.warn('[multiplayer] send failed',e));}
function mpRenderRemotes(){
 const np=performance.now(),dtp=Math.min(.1,(np-(mpRenderRemotes.t||np))/1000);mpRenderRemotes.t=np;const kk=1-Math.exp(-dtp*12);
 // pass 1: expire, smooth movement, draw each player's vehicle and parked vehicles
 for(const [id,r] of [...remotePlayers]){const d=r.data;
  if(r.rx?np-r.rx>15000:Date.now()-(d.updated||0)>15000){mpRemoveRemote(id);continue}
  const dv=d.veh&&VS[d.veh.t]?d.veh:null;let tx=lx(+d.lon),tz=lz(+d.lat),ty=gH(tx,tz),th=Number.isFinite(+d.heading)?+d.heading:0;
  if(dv){ty=gH(tx,tz)+(+dv.y||0);th=+dv.h||0;const age=Math.min(.35,(np-(r.rx||np))/1000),sp=+dv.v||0;tx+=Math.sin(th)*sp*age;tz+=Math.cos(th)*sp*age}
  const s0=r.sm;if(!s0||Math.hypot(tx-s0.x,tz-s0.z)>400)r.sm={x:tx,y:ty,z:tz,h:th};
  else{s0.x+=(tx-s0.x)*kk;s0.y+=(ty-s0.y)*kk;s0.z+=(tz-s0.z)*kk;let dh=th-s0.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));s0.h+=dh*kk}
  const sm=r.sm,far=Math.hypot(sm.x-P.position.x,sm.z-P.position.z)>12000;
  if(dv){if(!r.vv||r.vv.t!==dv.t){if(r.vv)killVeh(r.vv);r.vv=mkRemoteVeh(dv.t,dv.pc);r.vpc=dv.pc;try{achEvent('stat','veh_seen',1)}catch(e){}}
   else if(dv.pc!==r.vpc){r.vpc=dv.pc;paintV(r.vv,dv.pc)}
   const vv=r.vv,sp=+dv.v||0;vv.g.visible=!far;vv.g.position.set(sm.x,sm.y,sm.z);vv.g.rotation.y=sm.h;vv.body.rotation.z=+dv.rz||0;vv.wh.forEach(w=>w.rotation.x+=sp*dtp/.4)}
  else if(r.vv){killVeh(r.vv);r.vv=null}
  const ps=d.park&&d.park.length?JSON.stringify(d.park):'';
  if(ps!==r.psig){r.psig=ps;(r.pv||[]).forEach(killVeh);r.pv=[];if(ps)d.park.forEach(q=>{if(!Array.isArray(q)||!VS[q[0]])return;const v=mkRemoteVeh(q[0],q[4]);{const qx=lx(+q[2]),qz=lz(+q[1]);v.g.position.set(qx,gH(qx,qz)+(q[0]==='ski'?.1:0),qz)}v.g.rotation.y=+q[3]||0;r.pv.push(v)})}
  if(r.pv)r.pv.forEach(v=>{v.g.visible=Math.hypot(v.g.position.x-P.position.x,v.g.position.z-P.position.z)<3000})}
 // pass 2: put each player on foot, in the driver's seat or in the passenger seat
 let nearby=0;
 for(const [id,r] of remotePlayers){const d=r.data,sm=r.sm;if(!sm)continue;
  let seat=null;
  if(d.veh&&r.vv&&VS[d.veh.t])seat={x:sm.x,y:sm.y,z:sm.z,h:sm.h,t:d.veh.t,i:0};
  else if(d.ride){const ix=ridersOf(d.ride).indexOf(id);let src=null;
   if(d.ride===MP_ID){if(drv)src={x:drv.g.position.x,y:drv.g.position.y,z:drv.g.position.z,h:drv.h,t:drv.t}}
   else{const q=remotePlayers.get(d.ride);if(q&&q.vv&&q.sm&&q.data.veh)src={x:q.sm.x,y:q.sm.y,z:q.sm.z,h:q.sm.h,t:q.vv.t}}
   if(src&&MSEAT[src.t]&&ix>=0&&ix<MSEAT[src.t].length-1)seat={...src,i:1+ix}}
  const g=r.g;g.visible=Math.hypot(sm.x-P.position.x,sm.z-P.position.z)<12000;if(!g.visible)continue;nearby++;
  if(seat){const S=MSEAT[seat.t][seat.i],c=Math.cos(seat.h),sn=Math.sin(seat.h);g.position.set(seat.x+S[0]*c+S[2]*sn,seat.y+S[1],seat.z-S[0]*sn+S[2]*c);g.rotation.y=seat.h;g.lL.rotation.x=g.lR.rotation.x=S[3];g.aL.rotation.x=g.aR.rotation.x=S[4];r.seated=true}
  else{g.position.set(sm.x,gH(sm.x,sm.z),sm.z);g.rotation.y=sm.h;if(r.seated){g.lL.rotation.x=g.lR.rotation.x=g.aL.rotation.x=g.aR.rotation.x=0;r.seated=false}}
  g.userData.mpName=d.name||'Player'}
 // driver: somebody just hopped in
 {const cap=(drv&&MSEAT[drv.t])?MSEAT[drv.t].length-1:0,cur=cap?ridersOf(MP_ID).slice(0,cap):[],prev=mpRenderRemotes.m||[];
  cur.forEach(id=>{if(!prev.includes(id)){const rr=remotePlayers.get(id);say(((rr&&rr.data&&rr.data.name)||'A player')+' hopped in');try{achEvent('stat','riders_carried',1);if(drv.t==='plane')achEvent('stat','shared_flights',1)}catch(e){}}});
  if(cur.length>=3&&prev.length<3){try{achEvent('stat','full_car',1)}catch(e){}}
  mpRenderRemotes.m=cur}
 if(mpConnected)$('mpCount').textContent='Players connected: '+(nearby+1)+' (nearby shown)'}
$('mpToggle').onclick=()=>$('mpPanel').style.display=$('mpPanel').style.display==='block'?'none':'block';
$('mpClose').onclick=()=>$('mpPanel').style.display='none';$('mpConnect').onclick=connectMultiplayer;
$('mpName').value='Missionary-'+MP_ID.slice(0,4);
