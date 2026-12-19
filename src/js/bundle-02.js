// ===== bundle-02.js: 4 game files joined in load order (05-world-recenter.js ... 08-achievements.js). Each original file starts at its "#### file" line. =====

// #### 05-world-recenter.js
// ---------- WORLD: recenter + teleport ----------
let placeCC='',placeName='...',lastNameT=0,nlx=1e9,nlz=1e9,paused=true,nameSeq=0;
function bClear(){insideChurch=null;bEpoch++;for(const ac of bControllers)ac.abort();bControllers.clear();inflight.clear();qBusy=0;for(const ch of chunks.values())freeVis(ch);chunks.clear();failT.clear();failC.clear();grid.clear();wgrid.clear();bErr='';bNet.fails=0;bNet.until=0}
function recenter(la,lo,keep){const pll=toLL(P.position.x,P.position.z),zl=zs.map(z=>toLL(z.position.x,z.position.z)),vl=vs.map(v=>toLL(v.g.position.x,v.g.position.z)),rl=vs.map(v=>v.runway?toLL(v.runway.position.x,v.runway.position.z):null);
snap(la,lo);if(!keep)ELEV0=null;base.clear();detail.clear();bClear();
if(keep){const f=ll=>[lx(ll[1]),lz(ll[0])];let q=f(pll);P.position.x=q[0];P.position.z=q[1];zs.forEach((z,i)=>{q=f(zl[i]);z.position.x=q[0];z.position.z=q[1]});vs.forEach((v,i)=>{q=f(vl[i]);v.g.position.x=q[0];v.g.position.z=q[1];if(v.runway&&rl[i]){q=f(rl[i]);v.runway.position.x=q[0];v.runway.position.z=q[1]}})}
else{clearVehs();zs.forEach(killMan);zs=[];P.position.x=HX;P.position.z=HZ}
base.update(P.position.x,P.position.z);detail.update(P.position.x,P.position.z);bUpdate(P.position.x,P.position.z)}
function gcJailed(){return !!(window.HIN&&window.HIN.jail)}
function teleport(la,lo){if(gcJailed()){say('⛓️ You can\'t teleport while you\'re in jail.');return}achEvent('tp');if(mission)mAbort('Mission cancelled — you teleported away');if(!isFinite(la)||!isFinite(lo)){$('pc').textContent='Invalid coordinates';return}la=Math.max(-84,Math.min(84,la));lo=wrapLon(lo);recenter(la,lo,false);placeName='...';lastNameT=0;nlx=1e9;nameSeq++;hideTp()}
function lookupName(){const my=++nameSeq,ep=bEpoch;lastNameT=performance.now();nlx=P.position.x;nlz=P.position.z;const ll=toLL(nlx,nlz);
fetch('https://nominatim.openstreetmap.org/reverse?format=json&zoom=14&accept-language=en&lat='+ll[0]+'&lon='+ll[1]).then(r=>r.json()).then(d=>{if(my!==nameSeq||ep!==bEpoch)return;const a=d.address||{};
const parts=[a.neighbourhood||a.suburb||a.hamlet||a.village||a.town||a.city||a.county,a.state||a.country].filter((v,i,arr)=>v&&arr.indexOf(v)===i);
placeName=parts.join(', ')||(d.display_name||'').split(',').slice(0,2).join(',')||'Unknown';placeCC=(a.country_code||'').toLowerCase()}).catch(()=>{})}
const mini=document.getElementById('mini'),mc=mini.getContext('2d'),WIN=1200;
// v245: every person is built by the one shared body in 00b-human-body.js (same shape for everybody; only clothes and colours differ). opt = {pants, skin, hair, shoe, cap}
function man(color,opt){return gcBody.make(color,opt)}
// v245: stand a person on the ground inside a building group (cashiers, tellers, guards, managers) at the same size as the player and NPCs
function standMan(g,x,z,color,opt,yaw){const m=man(color,opt);m.scale.setScalar(.72);m.position.set(x,0,z);m.rotation.y=yaw||0;g.add(m);return m}
function killMan(g){sc.remove(g);g.traverse(o=>{if(o.material&&o.material.dispose)o.material.dispose()})}
function walk(g,t,a){const s=Math.sin(t)*a;g.lL.rotation.x=s;g.lR.rotation.x=-s;if(!g.zom){g.aL.rotation.x=-s;g.aR.rotation.x=s}}
const $=id=>document.getElementById(id);
const P=man(0x4aa3ff);const CS=.72;P.scale.setScalar(CS);P.visible=false;sc.add(P);
let thirdPerson=false;
function setAvatarColor(kind,value){const mat={skin:P.skinMat,shirt:P.mat,pants:P.pantsMat,hair:P.hairMat}[kind];if(mat)mat.color.set(value)}
function setViewMode(third){third=false;thirdPerson=false;P.visible=thirdPerson;$('reticle').style.display=thirdPerson?'none':'block';$('viewBtn').textContent=thirdPerson?'FIRST PERSON · V':'THIRD PERSON · V';$('hudView').textContent='View: '+(thirdPerson?'THIRD PERSON':'FIRST PERSON')}
function openCustomization(){if(drv){say('Exit your vehicle before customizing');return}$('customPanel').style.display='flex'}
$('viewBtn').onclick=()=>{if(drv){say('Exit your vehicle to change camera view');return}setViewMode(!thirdPerson)};$('customBtn').onclick=openCustomization;$('closeCustom').onclick=()=>$('customPanel').style.display='none';
['skin','shirt','pants','hair'].forEach(k=>{$(k+'Color').addEventListener('input',e=>setAvatarColor(k,e.target.value))});
$('randomLook').onclick=()=>{const pick=a=>a[Math.floor(Math.random()*a.length)];const vals={skin:pick(['#d6a27c','#8d5524','#f1c27d','#6b3f2a']),shirt:pick(['#4aa3ff','#2e8b57','#b94a48','#e0a52b','#eeeeee','#594b8d']),pants:pick(['#26364f','#343434','#596b45','#8b6848']),hair:pick(['#34251d','#171717','#8a603b','#b9a27a'])};Object.entries(vals).forEach(([k,v])=>{$(k+'Color').value=v;setAvatarColor(k,v)})};
setViewMode(false);
;

// #### 06-multiplayer.js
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
   else if(m.t==='jail'&&m.p&&typeof m.from==='string')this.emit('broadcast:jail',{payload:{...m.p,from:m.from}});
   else if(m.t==='op'&&m.p&&typeof m.from==='string')this.emit('broadcast:op',{payload:{...m.p,from:m.from}});
   else if(m.t==='uno')this.emit('broadcast:uno',{payload:m.p})};
  ws.onclose=ev=>{if(this.closed||ev.code===4000){this.cb&&this.cb('CLOSED');return}
   this.cb&&this.cb('CLOSED');const d=Math.min(10000,500*2**this.retry++);setTimeout(()=>{if(!this.closed)this.open()},d)};
  ws.onerror=()=>{};
 }
 presenceState(){const o={};for(const [k,v] of this.players)o[k]=[v];return o}
 async track(d){this.mine=d}
 send(msg){
  if(!this.ws||this.ws.readyState!==1)return Promise.resolve();
  const map={player_update:'update',disaster:'disaster',emote:'emote',uno:'uno',rtc:'rtc',jail:'jail',op:'op'};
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
const mpColors=()=>Object.assign({skin:$('skinColor').value,shirt:$('shirtColor').value,pants:$('pantsColor').value,hair:$('hairColor').value},window.gcLook?gcLook.pack():{}); // v246: also boy/girl, hairstyle, top, bottom
let acct=null;
function mpName(){const n=(($('mpName').value||'Missionary').trim().slice(0,20)||'Missionary');return acct?n:n.slice(0,12)+' (guest)'}
function mpStatus(t){mpLastStatus=t;$('mpStatus').textContent=t;$('mpToggle').textContent=mpConnected?'MULTIPLAYER · ON':'MULTIPLAYER · OFF'}
function mpMakeRemote(id,data){if(!id||id===MP_ID)return null;let r=remotePlayers.get(id);if(!r){const g=man(0x4aa3ff);g.scale.setScalar(.72);g.visible=true;sc.add(g);const cv=document.createElement('canvas');cv.width=512;cv.height=128;const cx=cv.getContext('2d');cx.fillStyle='rgba(8,20,15,.82)';cx.fillRect(4,4,504,120);cx.strokeStyle='#b7e3c4';cx.lineWidth=6;cx.strokeRect(4,4,504,120);cx.font='bold 54px system-ui';cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#fff';cx.fillText('PLAYER',256,64);const tex=new THREE.CanvasTexture(cv),label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));label.scale.set(5.8,1.45,1);label.position.y=3.4;g.add(label);r={id,g,data:{},labelCanvas:cv,labelContext:cx,labelTexture:tex,label};remotePlayers.set(id,r)}mpUpdateRemote(r,data);return r}
function mpUpdateRemote(r,d){if(!d||!Number.isFinite(+d.lat)||!Number.isFinite(+d.lon))return;if(r.data&&r.data.updated&&d.updated&&+d.updated<+r.data.updated)return;r.data={...r.data,...d};const nm=(r.data.name||'Player').slice(0,20);if(r.labelName!==nm){r.labelName=nm;const x=r.labelContext;x.clearRect(0,0,512,128);x.fillStyle='rgba(8,20,15,.82)';x.fillRect(4,4,504,120);x.strokeStyle='#b7e3c4';x.lineWidth=6;x.strokeRect(4,4,504,120);x.font='bold 54px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(nm,256,64);r.labelTexture.needsUpdate=true}const c=r.data.colors||{};for(const [k,m] of [['skin',r.g.skinMat],['shirt',r.g.mat],['pants',r.g.pantsMat],['hair',r.g.hairMat]])if(c[k]&&/^#[0-9a-f]{6}$/i.test(c[k]))m.color.set(c[k]);try{if(window.gcLook)gcLook.remote(r.g,c)}catch(e){}r.g.visible=true}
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
  mpChannel.on('broadcast',{event:'jail'},({payload})=>{if(window.gcJailMsg)gcJailMsg(payload)}); // v206 friends in jail
  mpChannel.on('broadcast',{event:'op'},({payload})=>{if(window.gcOpMsg)gcOpMsg(payload)}); // v260 co-op story operations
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
 const veh=drv?{t:drv.t,h:+drv.h.toFixed(3),y:+agl(drv).toFixed(2),v:+drv.v.toFixed(2),rz:+drv.body.rotation.z.toFixed(3),pc:vehPaint(drv),lk:(window.GARAGE&&GARAGE.lookKey)?GARAGE.lookKey(drv):null}:null;
 const park=vs.filter(v=>v!==drv&&!v.crashed).slice(0,4).map(v=>{const q=toLL(v.g.position.x,v.g.position.z);return[v.t,+q[0].toFixed(6),+q[1].toFixed(6),+v.h.toFixed(2),vehPaint(v),(window.GARAGE&&GARAGE.lookKey)?GARAGE.lookKey(v):null]});
 const payload={id:MP_ID,name:mpName(),lat:ll[0],lon:ll[1],heading:yaw,colors:mpColors(),cr:(window.gcCrouching&&gcCrouching())?1:0,driving:!!drv,veh,park,ride:pax?pax.id:null,wxk:wxKey,voice:(window.gcVoiceOn&&gcVoiceOn())?1:0,jl:(window.gcJailInfo&&gcJailInfo())||null,vr:(window.gcVoiceCfg?gcVoiceCfg().range:60),dis:(dis&&dis.eid)?{eid:dis.eid,type:dis.type,seed:dis.seed,lat:dis.lat,lon:dis.lon,el:+dis.t.toFixed(1)}:null,updated:Date.now()};mpChannel.send({type:'broadcast',event:'player_update',payload}).catch(e=>console.warn('[multiplayer] send failed',e));}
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
  if(dv){const lks=JSON.stringify(dv.lk||null);if(!r.vv||r.vv.t!==dv.t||(Array.isArray(dv.lk)&&dv.lk[0]&&r.vmk!==dv.lk[0])){const nw=!r.vv||r.vv.t!==dv.t;if(r.vv)killVeh(r.vv);r.vv=mkRemoteVeh(dv.t,dv.pc,dv.lk);r.vpc=dv.pc;r.vlk=lks;r.vmk=Array.isArray(dv.lk)?dv.lk[0]:null;if(nw)try{achEvent('stat','veh_seen',1)}catch(e){}}
   else if(dv.pc!==r.vpc||lks!==r.vlk){r.vpc=dv.pc;r.vlk=lks;paintV(r.vv,dv.pc);if(Array.isArray(dv.lk)&&window.GARAGE&&GARAGE.lookRemote)GARAGE.lookRemote(r.vv,dv.lk,dv.pc)}
   const vv=r.vv,sp=+dv.v||0;vv.g.visible=!far;vv.g.position.set(sm.x,sm.y,sm.z);vv.g.rotation.y=sm.h;vv.body.rotation.z=+dv.rz||0;vv.wh.forEach(w=>w.rotation.x+=sp*dtp/.4)}
  else if(r.vv){killVeh(r.vv);r.vv=null}
  const ps=d.park&&d.park.length?JSON.stringify(d.park):'';
  if(ps!==r.psig){r.psig=ps;(r.pv||[]).forEach(killVeh);r.pv=[];if(ps)d.park.forEach(q=>{if(!Array.isArray(q)||!VS[q[0]])return;const v=mkRemoteVeh(q[0],q[4],q[5]);{const qx=lx(+q[2]),qz=lz(+q[1]);v.g.position.set(qx,gH(qx,qz)+(q[0]==='ski'?.1:0),qz)}v.g.rotation.y=+q[3]||0;r.pv.push(v)})}
  if(r.pv)r.pv.forEach(v=>{v.g.visible=Math.hypot(v.g.position.x-P.position.x,v.g.position.z-P.position.z)<3000})}
 // pass 2: put each player on foot, in the driver's seat or in the passenger seat
 let nearby=0;
 for(const [id,r] of remotePlayers){const d=r.data,sm=r.sm;if(!sm)continue;
  let seat=null;
  if(d.veh&&r.vv&&VS[d.veh.t])seat={x:sm.x,y:sm.y,z:sm.z,h:sm.h,t:d.veh.t,i:0,k:r.vv.body.scale};
  else if(d.ride){const ix=ridersOf(d.ride).indexOf(id);let src=null;
   if(d.ride===MP_ID){if(drv)src={x:drv.g.position.x,y:drv.g.position.y,z:drv.g.position.z,h:drv.h,t:drv.t,k:drv.body.scale}}
   else{const q=remotePlayers.get(d.ride);if(q&&q.vv&&q.sm&&q.data.veh)src={x:q.sm.x,y:q.sm.y,z:q.sm.z,h:q.sm.h,t:q.vv.t,k:q.vv.body.scale}}
   if(src&&MSEAT[src.t]&&ix>=0&&ix<MSEAT[src.t].length-1)seat={...src,i:1+ix}}
  const g=r.g;g.visible=Math.hypot(sm.x-P.position.x,sm.z-P.position.z)<12000;if(!g.visible)continue;nearby++;
  if(seat){const S0=MSEAT[seat.t][seat.i],kk2=seat.k||{x:1,y:1,z:1},S=[S0[0]*kk2.x,S0[1]*kk2.y,S0[2]*kk2.z,S0[3],S0[4]],c=Math.cos(seat.h),sn=Math.sin(seat.h);g.position.set(seat.x+S[0]*c+S[2]*sn,seat.y+S[1],seat.z-S[0]*sn+S[2]*c);g.rotation.y=seat.h;g.lL.rotation.x=g.lR.rotation.x=S[3];g.aL.rotation.x=g.aR.rotation.x=S[4];r.seated=true}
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
;

// #### 07-profiles-accounts.js
// ---------- PLAYER PROFILES (saved in this browser: name + look; the active one is used in multiplayer) ----------
(()=>{let d={list:[],active:null};try{const j=JSON.parse(localStorage.getItem('gc_profiles'));if(j&&Array.isArray(j.list))d=j}catch(e){}
 const CK=['skin','shirt','pants','hair'],save=()=>{try{localStorage.setItem('gc_profiles',JSON.stringify(d))}catch(e){}},cur=()=>d.list.find(p=>p.id===d.active),
 clean=v=>(v||'').trim().slice(0,20);
 function apply(p){CK.forEach(k=>{$(k+'Color').value=p.colors[k];setAvatarColor(k,p.colors[k])});try{if(window.gcLook)gcLook.set(p.colors)}catch(e){}$('mpName').value=p.name}
 function render(){document.querySelectorAll('.profSel').forEach(s=>{s.innerHTML='';d.list.forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=p.name;s.appendChild(o)});s.value=d.active});document.querySelectorAll('.profName').forEach(i=>{if(document.activeElement!==i)i.value=cur().name});document.querySelectorAll('.profDel').forEach(b=>b.disabled=d.list.length<2)}
 function make(name){const p={id:'p'+Math.random().toString(36).slice(2,9),name:clean(name)||'Missionary-'+Math.random().toString(36).slice(2,6),colors:mpColors()};d.list.push(p);d.active=p.id;save();return p}
 function persist(){const p=cur();if(p){p.colors=mpColors();save()}}
 if(d.list.length){if(!cur())d.active=d.list[0].id}else make($('mpName').value);
 apply(cur());
 CK.forEach(k=>$(k+'Color').addEventListener('input',persist));$('randomLook').addEventListener('click',()=>setTimeout(persist,0));
 $('mpName').addEventListener('input',()=>{const p=cur(),n=clean($('mpName').value);if(p&&n){p.name=n;save();render()}});
 const bar=()=>{const w=document.createElement('div'),st='background:#0f1d19;color:#fff;border:1px solid #8fc7a1;border-radius:8px;padding:8px;font:inherit;font-size:13px';w.className='profBar';w.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0;text-align:left';
  w.innerHTML='<div style="width:100%;font-size:11px;letter-spacing:2px;font-weight:900;color:#a9d8b8">PLAYER PROFILE</div><select class="profSel" style="'+st+';flex:1;min-width:110px"></select><input class="profName" maxlength="20" placeholder="Player name" autocomplete="off" style="'+st+';flex:1;min-width:110px"><button type="button" class="profNew" style="'+st+';cursor:pointer">+ NEW</button><button type="button" class="profDel" style="'+st+';cursor:pointer">DELETE</button>';
  w.querySelector('.profSel').onchange=e=>{persist();d.active=e.target.value;save();apply(cur());render()};
  w.querySelector('.profName').oninput=e=>{const n=clean(e.target.value),p=cur();if(p&&n){p.name=n;$('mpName').value=n;save();render()}};
  w.querySelector('.profNew').onclick=()=>{persist();make('');apply(cur());render();const i=w.querySelector('.profName');i.focus();i.select()};
  w.querySelector('.profDel').onclick=()=>{if(d.list.length<2)return;const i=d.list.findIndex(p=>p.id===d.active);d.list.splice(i,1);d.active=d.list[0].id;save();apply(cur());render()};return w};
 $('startChoices').before(bar());$('customCard').querySelector('p').after(bar());render()})();
// ---------- ACCOUNTS (Supabase Auth: email + password; username/colors stored in public.profiles) ----------
(()=>{const CK=['skin','shirt','pants','hair'],st='background:#0f1d19;color:#fff;border:1px solid #8fc7a1;border-radius:8px;padding:8px;font:inherit;font-size:13px',
 sb=()=>{if(!mpClient&&window.supabase&&window.supabase.createClient)mpClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);return mpClient},
 locks=['startChoices','startActions','startCustom'],lock=on=>locks.forEach(i=>{const e=$(i);if(e){e.style.opacity=on?.35:1;e.style.pointerEvents=on?'none':'auto'}}),
 msg=t=>{$('authMsg').textContent=t||''},gm=e=>/^[^\s@+]+@gmail\.com$/i.test(e),btn=(id,t)=>'<button type="button" id="'+id+'" style="'+st+';cursor:pointer">'+t+'</button>',
 box=document.createElement('div');box.style.cssText='margin:10px 0;text-align:left';
 box.innerHTML='<div style="font-size:11px;letter-spacing:2px;font-weight:900;color:#a9d8b8;margin-bottom:6px">ACCOUNT</div><div id="authOut" style="display:none;gap:8px;align-items:center;flex-wrap:wrap"><span>Signed in as <b id="authWho"></b></span>'+btn('authSignOut','SIGN OUT')+'</div><div id="authIn" style="display:flex;gap:6px;flex-wrap:wrap"><input id="authEmail" type="email" placeholder="Gmail address (name@gmail.com)" autocomplete="email" style="'+st+';flex:1;min-width:150px"><input id="authPass" type="password" placeholder="Password (6+ characters)" autocomplete="current-password" style="'+st+';flex:1;min-width:150px"><input id="authUser" maxlength="20" placeholder="Username (new accounts only)" autocomplete="off" style="'+st+';flex:1;min-width:150px">'+btn('authBtnIn','SIGN IN')+btn('authBtnUp','CREATE ACCOUNT')+btn('authForgot','FORGOT PASSWORD')+btn('authGuest','PLAY AS GUEST')+'</div><div id="authRec" style="display:none;gap:6px;flex-wrap:wrap;margin-top:6px"><input id="authNew" type="password" placeholder="New password (6+ characters)" autocomplete="new-password" style="'+st+';flex:1;min-width:150px">'+btn('authSetPw','SAVE NEW PASSWORD')+'</div><div id="authMsg" style="font-size:12px;margin-top:6px;min-height:16px;color:#ffd77a"></div>';
 document.querySelector('.profBar').before(box);lock(true);msg('Checking account…');
 const showIn=on=>{$('authOut').style.display=on?'flex':'none';$('authIn').style.display=on?'none':'flex';document.querySelectorAll('.profBar').forEach(b=>b.style.display=on?'none':'flex')};
 let rec=/type=recovery/.test(location.hash);function showRec(){$('authRec').style.display='flex';msg('Choose a new password for your account.');lock(true)}
 // ---- v42 cloud save: everything saved per account (wallet and churches, houses, garage, job, calendar streak, daily mission, saved spots, church membership) is copied to profiles.save so it follows the account to any device ----
 const CPRE=['gc_story_','gc_ledger_','gc_church_','gc_coins_','gc_picnic_','gc_photos_','gc_tickets_','gc_outdoor_','gc_garage_','gc_job_','gc_biz_','gc_houses_','gc_cal_','gc_daily_','gc_spots_','gc_member_','gc_weekly_','gc_pack_','gc_needs_','gc_health_','gc_dm_','gc_bank_','gc_give_','gc_journal_','gc_tank_','gc_cgive_','gc_goal_','gc_fuelcan_','gc_cooked_','gc_prayers_','gc_loan_','gc_letters_','gc_home_','gc_inmates_','gc_nature_','gc_quiet_','gc_smug_','gc_wildlife_','gc_gpsfav_','gc_passport_','gc_phone_','gc_supply_','gc_coat_','gc_wear_','gc_scoot_','gc_market_','gc_plane_','gc_payplan_','gc_runs_','gc_veh_','gc_saved_','gc_record_','gc_whatsnew_','gc_strength_','gc_wall_','gc_layout_','gc_looktried_'];let cloudLast='',cloudBusy=false,cloudOK=true,cloudReady=false;
 const rg=k=>window.gcSlots?gcSlots.raw.get(k):localStorage.getItem(k),rs=(k,v)=>window.gcSlots?gcSlots.raw.set(k,v):localStorage.setItem(k,v);   // v283: both save slots, no mapping
 const cloudSnap=id=>{const d={};CPRE.forEach(p=>{try{const v=rg(p+'u'+id);if(v!==null)d[p]=v;const w=rg(p+'u'+id+'~s');if(w!==null)d[p+'~s']=w}catch(e){}});return d};
 async function cloudPull(id){try{const c=sb();if(!c)return;const r=await c.from('profiles').select('save').eq('id',id).maybeSingle();if(r.error){cloudOK=false;console.warn('[cloud save] pull failed',r.error.message);return}
  const sv=r.data&&r.data.save;if(sv&&sv.d&&sv.t){let lt=0;try{lt=+localStorage.getItem('gc_cloudt_'+id)||0}catch(e){}
   if(sv.t>lt){for(const p of CPRE){if(typeof sv.d[p]==='string')rs(p+'u'+id,sv.d[p]);if(typeof sv.d[p+'~s']==='string')rs(p+'u'+id+'~s',sv.d[p+'~s'])}localStorage.setItem('gc_cloudt_'+id,String(sv.t))}}
  cloudLast=JSON.stringify(cloudSnap(id))}catch(e){}}
 async function cloudPush(force){if(!acct||!cloudOK||cloudBusy||!cloudReady)return;const id=acct.id,sn=JSON.stringify(cloudSnap(id));if(sn===cloudLast&&!force)return;cloudBusy=true;const t=Date.now();
  try{const r=await sb().from('profiles').upsert({id,username:acct.name||'Missionary',save:{t,d:JSON.parse(sn)},updated_at:new Date().toISOString()},{onConflict:'id'});
   if(r.error){console.warn('[cloud save] push failed',r.error.message);if(/save/i.test(r.error.message||''))cloudOK=false}else{cloudLast=sn;try{localStorage.setItem('gc_cloudt_'+id,String(t))}catch(e){}}}catch(e){}cloudBusy=false}
 window.gcCloudSave=()=>cloudPush(false);
 setInterval(()=>{cloudPush(false)},15000);document.addEventListener('visibilitychange',()=>{if(document.hidden)cloudPush(false)});addEventListener('pagehide',()=>{cloudPush(false)});
 async function load(s){if(!s){acct=null;cloudReady=false;showIn(false);msg('');return}
  cloudReady=false;await cloudPull(s.user.id);cloudReady=true;
  acct={id:s.user.id};MP_ID=s.user.id;let row=null,err=null;
  let noProg=false;try{let r=await sb().from('profiles').select('username,colors,progress').eq('id',s.user.id).maybeSingle();if(r.error){const r2=await sb().from('profiles').select('username,colors').eq('id',s.user.id).maybeSingle();if(!r2.error){noProg=true;r=r2}else r=r2}row=r.data;err=r.error}catch(e){err=e}
  const name=(row&&row.username)||(s.user.user_metadata&&s.user.user_metadata.username)||'Missionary';acct.name=name;
  $('mpName').value=name;$('mpName').readOnly=true;$('authWho').textContent=name;
  const c=row&&row.colors;if(c)CK.forEach(k=>{if(/^#[0-9a-f]{6}$/i.test(c[k]||'')){$(k+'Color').value=c[k];setAvatarColor(k,c[k])}});try{if(c&&window.gcLook)gcLook.set(c,true)}catch(e){}
  if(!row&&!err){try{await sb().from('profiles').insert({id:s.user.id,username:name,colors:mpColors()})}catch(e){}}
  const prog=row&&row.progress||null;
  if(window.achInit)window.achInit('u'+s.user.id,prog);
  showIn(true);msg(err?'Signed in, but the profiles table is not set up yet (run SUPABASE_ACCOUNTS_SETUP.sql in Supabase > SQL Editor). Colors and achievements are only saved in this browser until then. ['+(err.message||err)+']':noProg?'Signed in, but the profiles table is missing its "progress" column — run SUPABASE_ACCOUNTS_SETUP.sql again. Achievements are only saved in this browser until then.':'');if(!cloudOK&&!err&&!noProg)msg('Signed in, but game saves are not synced yet \u2014 run SUPABASE_ACCOUNTS_SETUP.sql again to add the "save" column. Until then your money, churches, houses and garage stay on this device.');lock(rec);if(rec)showRec()}
 let saveT=0;const saveLook=()=>{if(!acct)return;clearTimeout(saveT);saveT=setTimeout(()=>{try{sb().from('profiles').upsert({id:acct.id,username:acct.name||'Missionary',colors:mpColors(),updated_at:new Date().toISOString()},{onConflict:'id'}).then(r=>{if(r.error){console.warn('[accounts] save failed',r.error.message);msg('Could not save your colors: '+r.error.message+' (run SUPABASE_ACCOUNTS_SETUP.sql)')}})}catch(e){}},800)};
 CK.forEach(k=>$(k+'Color').addEventListener('input',saveLook));$('randomLook').addEventListener('click',()=>setTimeout(saveLook,0));
 const c0=sb();if(!c0){msg('Accounts unavailable (Supabase library did not load). You can still play as a guest.');lock(true);$('authGuest').onclick=()=>{showIn(false);$('authIn').style.display='none';lock(false);window.achInit&&window.achInit('guest')};return}
 c0.auth.onAuthStateChange((ev,s)=>{setTimeout(()=>{if(ev==='PASSWORD_RECOVERY'){rec=true;showRec()}if(ev==='SIGNED_OUT')return;if(s&&(!acct||acct.id!==s.user.id))load(s)},0)});
 c0.auth.getSession().then(({data})=>{if(data&&data.session){if(!acct||acct.id!==data.session.user.id)load(data.session)}else{msg('Sign in or create an account to keep your name and look, or play as a guest.')}}).catch(()=>msg('Could not check your account. You can still play as a guest.'));
 const authErr=(e,up)=>{const m=String((e&&e.message)||e||''),c=String((e&&(e.code||''))||''),st=e&&e.status;   // v120: friendly text for the account service's limits
  if(/email.*rate|rate.*email|over_email_send_rate_limit/i.test(m+c)||(up&&st===429))return 'The game could not send the confirmation email right now: the account service limits how many emails it sends per hour for all players together. Please wait about an hour and try again. (Not a limit on your account.)';
  if(st===429||/rate limit|too many|over_request_rate_limit/i.test(m+c))return 'Too many tries in a short time. Wait a minute, then try again. (This is a short pause on tries, not a limit on accounts.)';
  if(/not confirmed|email_not_confirmed/i.test(m+c))return 'Your email is not confirmed yet. Open the confirmation email we sent (check spam too) and tap its link, then sign in.';
  if(/invalid login|invalid_credentials/i.test(m+c))return 'That email and password do not match. Check them, or use Forgot password.';
  if(/already registered|user_already_exists/i.test(m+c))return 'That email already has an account. Sign in instead, or use Forgot password.';
  return m||'Something went wrong. Please try again.'};
 $('authBtnIn').onclick=async()=>{const email=$('authEmail').value.trim(),password=$('authPass').value;if(!email||!password){msg('Enter your email and password.');return}msg('Signing in…');let r;try{r=await c0.auth.signInWithPassword({email,password})}catch(e){msg(authErr(e));return}if(r.error)msg(authErr(r.error))};
 $('authBtnUp').onclick=async()=>{const email=$('authEmail').value.trim(),password=$('authPass').value,username=$('authUser').value.trim();
  if(!email||password.length<6){msg('Enter an email and a password of 6+ characters.');return}if(!gm(email)){msg('Please sign up with a Gmail address (name@gmail.com). Addresses containing a + are not allowed.');return}if(!/^[A-Za-z0-9_]{3,20}$/.test(username)){msg('Username: 3-20 letters, numbers or underscores.');return}
  msg('Creating account…');try{const q=await c0.from('profiles').select('id').ilike('username',username.replace(/[\\%_]/g,'\\$&')).limit(1);if(q.data&&q.data.length){msg('That username is taken. Try another.');return}}catch(e){}
  let r;try{r=await c0.auth.signUp({email,password,options:{data:{username}}})}catch(e){msg(authErr(e,1));return}if(r.error){msg(authErr(r.error,1));return}if(!r.data.session)msg('Account created! Check your email to confirm it, then sign in.')};
 $('authForgot').onclick=async()=>{const email=$('authEmail').value.trim();if(!gm(email)){msg('Type your Gmail address in the email box first, then press Forgot password.');return}msg('Sending reset email…');const r=await c0.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});msg(r.error?authErr(r.error,1):'If that account exists, a reset link is on its way. Check your inbox (and spam).')};
 $('authSetPw').onclick=async()=>{const pw=$('authNew').value;if(pw.length<6){msg('Use a password of 6+ characters.');return}msg('Saving…');const r=await c0.auth.updateUser({password:pw});if(r.error){msg(r.error.message);return}rec=false;$('authRec').style.display='none';$('authNew').value='';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}const g=await c0.auth.getSession();if(g.data&&g.data.session)await load(g.data.session);msg('Password updated! You are signed in.');lock(!acct)};
 $('authGuest').onclick=()=>{$('authIn').style.display='none';msg('Playing as a guest — you will appear as "name (guest)" and your profile stays in this browser.');lock(false);window.achInit&&window.achInit('guest')};
 $('authSignOut').onclick=async()=>{try{if(window.achSyncNow)await Promise.race([window.achSyncNow(),new Promise(r=>setTimeout(r,3000))])}catch(e){}try{await c0.auth.signOut()}catch(e){}location.reload()};
 ['authEmail','authPass','authUser'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter')$(i==='authUser'?'authBtnUp':'authBtnIn').click()}))})();
window.addEventListener('beforeunload',()=>{try{if(mpChannel)mpChannel.close()}catch(e){}});
;

// #### 08-achievements.js
// ================= ACHIEVEMENTS (1000, generated from tiered stats; each unlocks once per account/guest) =================
function achEvent(n,a,b){if(window._ach)window._ach(n,a,b)}
function achTick(dt){if(window._achT)window._achT(dt)}
const ACH_DEFS=(()=>{
const RK=['Newcomer','Beginner','Rookie','Novice','Apprentice','Trainee','Regular','Capable','Skilled','Adept','Seasoned','Veteran','Expert','Elite','Master','Grandmaster','Champion','Hero','Legend','Mythic','Titan','Colossus','Paragon','Sovereign','Immortal','Eternal','Cosmic','Transcendent','Godlike','Omnipotent'],ROM=['','II','III','IV'],
rank=i=>i<RK.length?RK[i]:RK[i%RK.length]+' '+ROM[Math.floor(i/RK.length)],
geoR=(a,b,n)=>{const o=[],r=Math.pow(b/a,1/(n-1));let prev=0;for(let i=0;i<n;i++){let v=a*Math.pow(r,i);const p=Math.pow(10,Math.floor(Math.log10(v))-1);v=Math.max(1,Math.round(Math.round(v/p)*p));if(v<=prev)v=prev+1;o.push(v);prev=v}return o},
lin=(a,b,s)=>{const o=[];for(let v=a;v<=b;v+=s)o.push(v);return o},
fm={m:v=>v>=1000?(+(v/1000).toFixed(v>=1e5?0:1)).toLocaleString()+' km':v+' m',s:v=>v>=86400?+(v/86400).toFixed(1)+' days':v>=3600?+(v/3600).toFixed(1)+' h':v>=60?+(v/60).toFixed(1)+' min':v+' s',n:v=>v.toLocaleString(),d:v=>v+'°',k:v=>v+' km/h'},
WXN={clear:['Sun Seeker','clear skies'],cloudy:['Cloud Gazer','cloudy weather'],rain:['Rain Walker','the rain'],storm:['Storm Chaser','thunderstorms'],fog:['Fog Wanderer','fog'],snow:['Snow Angel','the snow'],blizzard:['Whiteout Warrior','a blizzard']},
MN={bibles:['Bible Courier','Deliver Bibles'],missionary:['Missionary Shuttle','Transport Missionaries'],preach:['Street Preacher','Street Preaching'],tracts:['Tract Distributor','Distribute Gospel Tracts'],build:['Church Builder','Build a Church'],aid:['Aid Worker','Humanitarian Aid'],xmas:['Santa\u2019s Helper','Christmas Outreach'],food:['Food Drive Volunteer','Thanksgiving Food Drive'],egg:['Egg Hunt Helper','Easter Egg Hunt'],airlift:['Airlift Hero','Airlift']},
F=[['walk','On foot','Wanderer','walkM',50,4e7,30,'m','Walk {} on foot'],['run','On foot','Sprinter','runS',10,36e4,20,'s','Sprint for {} in total'],
['car','Vehicles','Road Warrior','carM',100,2e7,25,'m','Drive {} in a car'],['moto','Vehicles','Rider','motoM',100,1e7,20,'m','Ride {} on a motorcycle'],['ski','Vehicles','Wave Rider','skiM',100,2e6,15,'m','Ride {} on a jet ski'],
['fly','Flight','Aviator','flyM',200,4e7,25,'m','Fly {} in a plane'],['flyt','Flight','Sky High','flyS',10,72e4,20,'s','Spend {} in the air'],['alt','Flight','Cloud Climber','altMax',5,12000,20,'m','Reach an altitude of {}'],
['swim','On foot','Wader','swimS',5,36000,15,'s','Wade through water for {}'],['play','World','Dedicated','playS',60,2.16e6,35,'s','Play for {} in total'],['night','World','Night Owl','nightS',30,5e5,15,'s','Play for {} at night'],
['mis','Missions','Missionary','mis',1,1000,30,'n','Complete {} missions'],['rew','Missions','Benefactor','reward',50,5e6,20,'n','Complete missions worth {} in volunteer service (missions are unpaid)'],
['church','Churches','Churchgoer','churchTotal',1,2000,20,'n','Enter a church {} times'],['churchd','Churches','Pilgrim','churchD',1,1000,20,'n','Visit {} different churches'],['wonder','Wonders','World Traveler','wonders',[7],0,0,'n','Visit all {} of the New 7 Wonders of the World'],
['tp','World','Traveler','tp',1,5000,25,'n','Teleport {} times'],['places','World','Explorer','places',1,2000,30,'n','Visit {} different places'],['regions','World','Globetrotter','regions',1,300,25,'n','Visit {} different regions or countries'],
['veh','Vehicles','Garage Owner','veh',1,1000,20,'n','Spawn {} vehicles'],['vcar','Vehicles','Car Collector','veh_car',1,500,10,'n','Spawn {} cars'],['vmoto','Vehicles','Biker Gang','veh_moto',1,500,10,'n','Spawn {} motorcycles'],['vski','Vehicles','Jet Setter','veh_ski',1,500,10,'n','Spawn {} jet skis'],['vplane','Flight','Hangar Boss','veh_plane',1,500,10,'n','Spawn {} planes'],
['dis','Disasters','Disaster Veteran','dis',1,100,25,'n','Live through {} natural disasters'],['dq','Disasters','Quake Survivor','dis_quake',1,60,15,'n','Feel {} earthquakes'],['dt','Disasters','Twister Chaser','dis_tornado',1,60,15,'n','Witness {} tornados'],['df','Disasters','Fire Watcher','dis_fire',1,60,15,'n','Witness {} wildfires'],['db','Disasters','Snow Survivor','dis_blizzard',1,60,15,'n','Endure {} blizzards'],
['fling','Disasters','Rag Doll','fling',1,100,12,'n','Get flung by a tornado {} times'],['crash','Flight','Crash Landing','crash',1,100,10,'n','Crash a plane {} times'],
['custom','Social','Fashionista','custom',1,500,15,'n','Change your look {} times'],['met','Social','Friendly Face','players',1,500,25,'n','Meet {} different players'],['mps','Social','Social Butterfly','mpS',30,36e4,15,'s','Spend {} connected to multiplayer'],['days','World','Regular','days',1,1000,25,'n','Play on {} different days'],
['north','World','Polar Explorer','north',lin(5,75,5),0,0,'d','Reach {} north latitude'],['south','World','Antarctic Explorer','south',lin(5,75,5),0,0,'d','Reach {} south latitude'],
['enter','Vehicles','Hop In','enter',1,1000,20,'n','Get into vehicles {} times'],['sess','World','Marathoner','sessMax',60,36000,15,'s','Play {} in a single session'],['churchs','Churches','Sanctuary','churchS',10,36000,15,'s','Spend {} inside churches'],
['tcar','Vehicles','Speed Demon','top_car',20,300,15,'k','Hit {} in a car'],['tmoto','Vehicles','Throttle Master','top_moto',20,300,15,'k','Hit {} on a motorcycle'],['tplane','Flight','Jet Pilot','top_plane',50,1200,15,'k','Hit {} in a plane'],['tski','Vehicles','Speed Skimmer','top_ski',20,200,10,'k','Hit {} on a jet ski']];
for(const k in WXN)F.push(['wx'+k,'Weather',WXN[k][0],'wx_'+k,30,36e4,10,'s','Spend {} in '+WXN[k][1]]);
for(const k in MN)F.push(['m'+k,'Missions',MN[k][0],'mis_'+k,1,200,17,'n','Complete {} "'+MN[k][1]+'" missions']);
[['holspirit','Calendar','Holiday Spirit','cal_hol',[1,5,10,25,50],0,0,'n','Play on {} different holidays'],['calopen','Calendar','Planner','cal_open',[1,10,50],0,0,'n','Open the calendar {} times'],['streak','Calendar','Faithful Visitor','cal_streak',[2,3,7,14,30,100],0,0,'n','Come back {} days in a row'],['hbuy','Homes','Homeowner','house_buy',[1,3,5,10,25],0,0,'n','Buy {} houses'],['hspent','Homes','Real Estate','house_spent',[1000,5000,25000,100000],0,0,'n','Spend ${} on houses'],['hhome','Homes','Home Sweet Home','house_in',[1,10,50,200],0,0,'n','Walk into your own house {} times'],['cplant','Churches','Church Planter','cp_plant',[1,2,3,4,5],0,0,'n','Plant {} churches'],
['cknock','Churches','Door Knocker','cp_knock',[1,5,10,25,50,100,250,500,1000,2500],0,0,'n','Knock on {} doors to invite people'],
['cinv','Churches','Inviter','cp_inv',[1,3,5,10,25,50,100,250],0,0,'n','Get {} people to accept your invitation'],
['cjoin','Churches','Shepherd','cp_join',[1,3,5,10,20,40,75,150],0,0,'n','See {} people join your churches after visiting'],
['cpastor','Churches','Pastor Finder','cp_pastor',[1,2,3],0,0,'n','Appoint {} pastors'],
['cself','Churches','Self-Sufficient','cp_self',[1,2,3,4,5],0,0,'n','Grow {} churches to self-sufficiency'],
['csun','Churches','Faithful Sundays','cp_sun',[1,5,10,25,50,100,200],0,0,'n','Hold {} Sunday services'],
['catt','Churches','Front Pew','cp_att',[1,5,10,25,50,100],0,0,'n','Attend {} Sunday services at your own churches'],
['jhire','Jobs','Now Hiring','job_hire',[1,3,5,10],0,0,'n','Get hired {} times'],
['jshift','Jobs','Clocked In','job_shift',[1,5,10,25,50,100,250],0,0,'n','Work {} shifts'],
['jearn','Jobs','Paycheck','job_earn',[100,500,1000,2500,5000,10000,25000,50000],0,0,'n','Earn ${} from jobs'],
['jpromo','Jobs','Moving Up','job_promo',[1,2,3,4],0,0,'n','Get promoted {} times'],
['jtop','Jobs','Top of the Ladder','job_top',[1,2,3],0,0,'n','Reach the top rank at {} jobs'],
['jtask','Jobs','Customer Service','job_task',[10,50,100,250,500,1000],0,0,'n','Complete {} tasks on shift'],
['jperf','Jobs','Perfect Shift','job_perfect',[1,5,10,25],0,0,'n','Finish {} shifts without missing a task'],
['cwed','Churches','Midweek Faithful','cp_wed',[1,5,10,25,50,100],0,0,'n','Hold {} Wednesday night services'],
['cwedat','Churches','Prayer Meeting','cp_wedatt',[1,5,10,25,50],0,0,'n','Attend {} Wednesday night services at your own churches'],
['cgive','Churches','Generous Giver','cp_give',[25,100,250,500,1000,2500,5000],0,0,'n','Give ${} to your churches'],
['cmem','Churches','Growing Flock','cp_mem',[10,25,40,75,100,150,200],0,0,'n','Grow a church to {} members'],
['photo','World','Photographer','photos',[1,5,10,25,50,100],0,0,'n','Take {} photos in photo mode'],
['spot','World','Bookmarker','spots',[1,3,5,10,20],0,0,'n','Save {} spots'],
['share','World','Link Sharer','shares',[1,5,10,25],0,0,'n','Copy {} share links'],
['lowg','World','Battery Saver','lowg',[1],0,0,'n','Turn on low graphics'],
['emote','Multiplayer','Expressive','emotes',[1,10,25,50,100,250,500],0,0,'n','Send {} emotes'],
['unomp','Multiplayer','Table for Two','uno_mp_games',[1,5,10,25,50],0,0,'n','Finish {} online Uno games'],
['unompw','Multiplayer','Card Shark','uno_mp_wins',[1,3,5,10,25],0,0,'n','Win {} online Uno games'],
['unompu','Multiplayer','Last Card','uno_mp_calls',[1,5,10,25],0,0,'n','Call UNO! {} times at an online table'],
['unompc','Multiplayer','Gotcha!','uno_mp_catch',[1,3,10],0,0,'n','Catch {} players who forgot to say UNO!'],
['unompt','Multiplayer','Full House','uno_mp_table',[3,4,6,8],0,0,'n','Play at an online Uno table with {} players'],
['unomph','Multiplayer','Game Host','uno_mp_host',[1,5,15],0,0,'n','Host {} online Uno games'],
['lang','World','Polyglot','langs',[1,2,3,5,8,10,15,20,25],0,0,'n','Greet locals in {} different countries'],
['gwall','Wonders','Wall Walker','gw_reach',[100,300,600],0,0,'m','Reach {} along the Great Wall from its middle'],
['siq','Wonders','Siq Explorer','petra_siq',[25,100,200,300],0,0,'m','Walk {} into the winding gorge at Petra'],
['gup','Garage','Gearhead','garage_up',[1,5,10,25,50,100,250,500],0,0,'n','Buy {} vehicle performance upgrades'],
['gpaint','Garage','Custom Shop','garage_paint',[1,5,10,25,50,100],0,0,'n','Change your vehicles\u2019 look {} times'],
['gspend','Garage','Big Spender','garage_spent',[100,500,1000,2500,5000,10000,25000,50000],0,0,'n','Spend ${} in the garage'],
['gmax','Garage','Vehicle Master','veh_lvl',[2,3,4,5,6,7,8,9,10,15,20,30],0,0,'n','Raise any vehicle to level {}'],
['glcar','Garage','Master Driver','glvl_car',[3,5,7,10,15,25],0,0,'n','Raise your car to level {}'],
['glmoto','Garage','Road King','glvl_moto',[3,5,7,10,15,25],0,0,'n','Raise your motorcycle to level {}'],
['glski','Garage','Sea Legend','glvl_ski',[3,5,7,10,15,25],0,0,'n','Raise your jet ski to level {}'],
['glplane','Garage','Ace Pilot','glvl_plane',[3,5,7,10,15,25],0,0,'n','Raise your airplane to level {}']].forEach(a=>F.push(a));
F.push(['sfxvol','Sound','Sound Check','sfx_vol',[1,10],0,0,'n','Change the effects volume {} times']);
F.push(['knocks','Churches','Knock Knock','knocks',[1,10,50,200],0,0,'n','Knock on {} doors']);
F.push(['dailydone','Missions','Daily Duty','daily_done',[1,7,30,100,365],0,0,'n','Finish the daily mission {} times']);
F.push(['dailystreak','Missions','Faithful Servant','daily_streak',[2,3,7,14,30,100],0,0,'n','Finish the daily mission {} days in a row']);
F.push(['dooropen','Missions','Welcome Mat','doors_opened',[1,10,50,200,1000],0,0,'n','Have {} doors opened to you']);
F.push(['flagup','World','Flying Colors','house_flag',[1,3,10],0,0,'n','Raise a flag over {} homes you buy']);
F.push(['takeoff','Flight','Wheels Up','takeoffs',[1,10,50,200],0,0,'n','Take off in a plane {} times']);
F.push(['landing','Flight','Touchdown','landings',[1,10,50,200],0,0,'n','Land a plane {} times']);
F.push(['birds','World','Dawn Chorus','bird_chirps',[25,250,1000],0,0,'n','Hear {} birds sing']);
F.push(['giftgive','Missions','Gift Bearer','gifts_given',[1,15,60,150,300],0,0,'n','Deliver {} Christmas gift bags at real houses']);
F.push(['xmasrun','Missions','Merry Christmas','xmas_runs',[1,3,10],0,0,'n','Finish the Christmas Outreach mission {} times']);
F.push(['joinch','Churches','Church Family','churches_joined',[1,3,10],0,0,'n','Join {} local churches']);
F.push(['offering','Churches','Cheerful Giver','offerings_given',[1,10,50,200],0,0,'n','Give {} offerings at churches you joined']);
F.push(['worship','Churches','Faithful Member','worship_attended',[1,5,20,52],0,0,'n','Attend {} services at a church you joined']);
F.push(['foodgive','Missions','Full Table','food_given',[1,12,50,150,300],0,0,'n','Deliver {} Thanksgiving food boxes at real houses']);
F.push(['foodrun','Missions','Thankful Heart','food_runs',[1,3,10],0,0,'n','Finish the Thanksgiving Food Drive {} times']);
F.push(['egggive','Missions','Basket Case','eggs_given',[1,12,50,150,300],0,0,'n','Deliver {} Easter egg baskets at real houses']);
F.push(['eggrun','Missions','He Is Risen','egg_runs',[1,3,10],0,0,'n','Finish the Easter Egg Hunt {} times']);
F.push(['weeklydone','Missions','Week Warrior','weekly_done',[1,4,12,52],0,0,'n','Finish the weekly mission {} times']);
F.push(['weeklystreak','Missions','Steady Servant','weekly_streak',[2,4,8,26],0,0,'n','Finish the weekly mission {} weeks in a row']);
F.push(['coffeebrk','Jobs','Break Time','breaks',[1,10,50,200],0,0,'n','Take {} breaks during shifts']);
F.push(['sleepin','World','Good Night','sleeps',[1,10,50,200],0,0,'n','Sleep in your own bed {} times']);
F.push(['sellhome','World','Moving On','house_sold',[1,3,10],0,0,'n','Sell {} houses']);
F.push(['xmaslight','World','Deck the Halls','xmas_lights',[1,3,10],0,0,'n','See Christmas lights on {} of your houses']);
F.push(['crickets','World','Night Music','cricket_chirps',[25,250,1000],0,0,'n','Hear {} cricket chirps at night']);
F.push(['tractgive','Missions','Paper Trail','tracts_given',[1,25,100,250,500,1000],0,0,'n','Hand out {} gospel tracts at real houses']);
F.push(['tractrun','Missions','Full Satchel','tract_runs',[1,3,10,25],0,0,'n','Hand out all 25 tracts in a single mission {} times']);
F.push(['storein','World','Regular Shopper','store_visits',[1,5,25,100,250],0,0,'n','Walk into a grocery store {} times']);
F.push(['grocbuy','World','Stocked Up','groceries_bought',[1,10,50,200,500],0,0,'n','Buy {} items at a grocery store']);
F.push(['peakelev','World','Hill Climber','peak_elev',[100,500,1000,2000,3000],0,0,'n','Stand {} m above sea level']);
F.push(['grocspend','World','Big Spender','grocery_spent',[10,100,500,2000],0,0,'n','Spend ${} at grocery stores']);
F.push(['needyfed','Missions','Bread for the Hungry','needy_fed',[1,5,20,60,150],0,0,'n','Give food to {} hungry people']);
F.push(['needywater','Missions','Cup of Cold Water','needy_watered',[1,5,20,60,150],0,0,'n','Give water to {} thirsty people']);
F.push(['needyall','Missions','Hands and Feet','needy_helped',[10,50,150,400],0,0,'n','Help {} people in need with food or water']);
F.push(['needypray','Missions','Prayer on the Street','needy_prayed',[1,5,20,60,150],0,0,'n','Pray with {} people you helped']);
F.push(['hotelstay','World','Room at the Inn','hotel_stays',[1,5,20,50],0,0,'n','Stay the night in a hotel or motel {} times']);
F.push(['cookmeal','World','Home Cook','meals_cooked',[1,10,50,200],0,0,'n','Cook {} meals in your own kitchen']);
F.push(['cookrecipe','World','Master Chef','recipes_made',[1,3,6],0,0,'n','Cook {} different recipes at home']);
F.push(['gospeltalk','Missions','Good News','gospel_talks',[1,5,20,60,150],0,0,'n','Share the gospel in {} conversations']);
F.push(['talkinvite','Missions','Come and See','talk_invited',[1,5,20,60],0,0,'n','Invite {} people you talked with to church']);
F.push(['cashchat','World','Check-Out Chat','cashier_chats',[1,5,20,60],0,0,'n','Have a real chat with {} shop cashiers']);
F.push(['prayreq','Missions','Prayer Warrior','prayer_requests',[1,5,20,60],0,0,'n','Add {} prayer requests to your prayer list']);
F.push(['prayans','Missions','Answered Prayer','prayers_answered',[1,5,20,50],0,0,'n','See {} prayers answered']);
F.push(['prayday','Missions','Faithful in Prayer','prayers_prayed',[1,10,50,200],0,0,'n','Pray over your prayer list {} times']);
F.push(['cashreg','World','Familiar Face','cashier_visits',[3,10,25],0,0,'n','Chat with the same cashier {} times']);
F.push(['basketpay','World','Checkout','baskets_paid',[1,10,50,200],0,0,'n','Pay for {} shopping baskets']);
F.push(['basketbig','World','Full Cart','basket_items',[5,10,20],0,0,'n','Buy {} items in one basket']);
F.push(['weekspec','World','Weekly Special','special_buys',[1,10,50],0,0,'n','Buy {} items on their weekly special']);
F.push(['budgetview','World','Balanced Books','budget_views',[1,10,50],0,0,'n','Check your budget at the bank {} times']);
F.push(['loantake','World','Borrower','loans_taken',[1,5,20],0,0,'n','Take out {} bank loans']);
F.push(['loanpaid','World','Debt Free','loans_repaid',[1,5,20],0,0,'n','Pay off {} loans completely']);
F.push(['loanontime','World','Pay on Time','loan_ontime',[1,10,50],0,0,'n','Make {} loan payments on time']);
F.push(['credit','World','Good Credit','credit_max',[650,700,750,800,850],0,0,'n','Reach a credit score of {}']);
F.push(['abroadshop','World','Local Prices','abroad_baskets',[1,10,50],0,0,'n','Pay for {} shopping baskets in countries with different prices']);
F.push(['cashpray','Missions','Kind Words at the Counter','cashier_prayed',[1,5,20],0,0,'n','Pray with {} cashiers']);
F.push(['eaten','World','Bon Appétit','meals_eaten',[1,10,50,200],0,0,'n','Eat {} meals from your pack']);
F.push(['drunk','World','Stay Hydrated','drinks_drunk',[1,10,50,200],0,0,'n','Drink {} drinks from your pack']);
F.push(['fillup','World','Fill \'Er Up','fillups',[1,5,25,100],0,0,'n','Refuel your vehicles {} times at gas stations']);
F.push(['gasspend','World','Gas Money','gas_spent',[10,100,500,2000],0,0,'n','Spend ${} on gas']);
F.push(['randry','World','Running on Empty','ran_dry',[1,5,20],0,0,'n','Run a vehicle out of fuel {} times']);
F.push(['bankdep','World','Making Deposits','bank_deposits',[1,10,50,200],0,0,'n','Make {} deposits at the bank']);
F.push(['banksave','World','Nest Egg','bank_max',[100,1000,10000,100000],0,0,'n','Hold ${} in your savings account']);
F.push(['bankint','World','Compound Interest','bank_interest',[1,10,100,1000],0,0,'n','Earn ${} in savings interest']);
F.push(['quickuse','World','Quick Bite','quick_use',[1,10,50,200],0,0,'n','Use the quick eat or drink key {} times']);
F.push(['heatwave','World','Heat Wave','hot_days',[1,10,50],0,0,'n','Get thirsty faster in the hot sun {} times']);
F.push(['ticket','World','Pulled Over','tickets',[1,5,20],0,0,'n','Pay {} traffic tickets']);
F.push(['busted','World','Busted','arrests',[1,3,10],0,0,'n','Get arrested {} times']);
F.push(['quiettime','Churches','Quiet Time','quiet_times',[1,10,50],0,0,'n','Spend quiet time in the Word {} times']);
F.push(['verselist','Churches','Hidden in My Heart','verse_types',[1,5,10,20],0,0,'n','Read {} different verses in quiet time']);
F.push(['fireshow','World','Holiday Sparks','fireworks',[1,5,15],0,0,'n','Watch holiday fireworks {} times']);
F.push(['restplay','World','Rest and Play','leisure',[1,10,50,200],0,0,'n','Rest with a pastime (stars, birds, rocks, coins, picnics, quiet time, fireworks) {} times']);
F.push(['fishcatch','World','Reel Deal','fish_caught',[1,10,50,200],0,0,'n','Catch {} fish']);
F.push(['fishtypes','World','Anglers Log','fish_types',[1,4,8,12],0,0,'n','Catch {} different kinds of fish']);
F.push(['bigfish','World','The Big One','fish_best',[5,10,20,30],0,0,'n','Catch a fish of {} lb or more']);
F.push(['gentlehands','World','Gentle Hands','fish_released',[1,10,30],0,0,'n','Release {} fish']);
F.push(['fishgive','World','Fish for the Hungry','fish_given',[1,5,15],0,0,'n','Give {} fish to hungry people']);
F.push(['safari','World','Photo Safari','safari_looks',[1,10,50],0,0,'n','Go on {} photo safaris']);
F.push(['safaritypes','World','Wildlife Watcher','safari_types',[1,6,12],0,0,'n','Photograph {} kinds of animals']);
F.push(['huntsafe','World','Safety First','hunt_safe',[1],0,0,'n','Pass the hunter safety class']);
F.push(['provider','World','Provider','hunt_success',[1,5,15],0,0,'n','Harvest {} animals legally']);
F.push(['foodbank','World','Food Bank Hero','food_donated',[1,5,20],0,0,'n','Donate fish or game meat to the food bank {} times']);
F.push(['tickontime','World','Paid on Time','tickets_ontime',[1,5,15],0,0,'n','Pay {} tickets before the due date']);
F.push(['wildseen','World','Eyes Open','wild_seen',[1,10,50,200],0,0,'n','Spot {} animals out in the world']);
F.push(['wildtypes','World','Field Guide','wild_types',[1,5,10,20,35],0,0,'n','Spot {} different kinds of animals']);
F.push(['wildregions','World','Around the World','wild_regions',[1,3,6,10],0,0,'n','See wildlife in {} different regions']);
F.push(['wildfull','World','Regional Expert','wild_full',[1,3,6],0,0,'n','See every animal of {} regions']);
F.push(['wildnight','World','Night Watch','wild_night',[1,10,30],0,0,'n','Spot {} night animals after dark']);
F.push(['shellhunt','World','Beachcomber','shell_looks',[1,10,50],0,0,'n','Go on {} shell hunts']);
F.push(['shelltypes','World','Shell Collector','shell_types',[1,5,10,16],0,0,'n','Collect {} different kinds of shells']);
F.push(['shellrare','World','Pearl of Great Price','shell_rare',[1,3,10],0,0,'n','Find {} rare shells']);
F.push(['anisound','World','Listen Closely','ani_heard',[1,25,100,300],0,0,'n','Hear {} animal sounds']);
F.push(['anihowl','World','Call of the Wild','ani_howl',[1,10],0,0,'n','Hear {} howls in the night']);
F.push(['leisgoal','World','Rest Well','leisure_goal',[1,4,12,26],0,0,'n','Reach your weekly rest-and-play goal {} times']);
F.push(['petadopt','World','Best Friend','pet_adopt',[1],0,0,'n','Adopt a pet']);
F.push(['petfed','World','Good Boy','pet_fed',[1,10,50,200],0,0,'n','Feed your pet {} times']);
F.push(['petpat','World','Pat Pat','pet_pat',[1,10,50,200],0,0,'n','Pat your pet {} times']);
F.push(['petwalk','World','Walkies','pet_walk',[1,10,50,200],0,0,'n','Walk {} x 100 m with your pet']);
F.push(['regpaid','Missions','Thank-You Pay','reg_done',[1,10,50,200],0,0,'n','Finish {} regular missions that are not today\u2019s church assignments']);
F.push(['regmoney','Missions','Small Wages','reg_money',[100,1000,10000],0,0,'n','Earn ${} from regular missions']);
F.push(['petfoodbuy','World','Good Provider','petfood_used',[1,10,50],0,0,'n','Feed your pet with pet food from the store {} times']);
F.push(['ppstamp','World','Stamp Collector','passport_stamps',[1,3,5,10,20,35,50],0,0,'n','Collect stamps from {} different countries in your passport']);
F.push(['ppcross','World','Border Crosser','passport_cross',[1,5,15,50,150],0,0,'n','Cross into a country {} times']);
F.push(['ppopen','World','Show Your Papers','passport_opens',[1,10],0,0,'n','Open your passport {} times']);
F.push(['mnsearch','World','Quick Finder','menu_searches',[1,10,50,200],0,0,'n','Search the menu {} times']);
F.push(['mnfind','World','Right Where I Need It','menu_finds',[1,10,50,200],0,0,'n','Open something from the menu search or the recently used chips {} times']);
F.push(['suprun','Missions','Supply Runner','supply_runs',[1,5,15,40,100],0,0,'n','Deliver {} supply runs to villages']);
F.push(['supkm','Missions','Long Haul','supply_km',[5,25,100,400,1500],0,0,'n','Carry supplies {} km in total']);
F.push(['supfar','Missions','Far Fields','supply_far',[1,5,20],0,0,'n','Deliver supplies to {} far mission fields by plane']);
F.push(['supmed','Missions','Medicine Courier','supply_med',[1,5,20],0,0,'n','Rush medicine to {} villages']);
F.push(['suprain','Missions','Rain or Shine','supply_rain',[1,5,15],0,0,'n','Deliver supplies in rain, storm or snow {} times']);
F.push(['phopen','World','Pocket Computer','phone_opens',[1,10,50,200],0,0,'n','Open your phone {} times']);
F.push(['phapp','World','There Is an App for That','phone_apps',[1,10,50,200],0,0,'n','Open apps on your phone {} times']);
F.push(['phmsg','World','You Have Mail','phone_msgs',[1,10,50,200],0,0,'n','Read {} text messages on your phone']);
F.push(['bugsend','World','Bug Hunter','bugs_sent',[1,3,10],0,0,'n','Report {} bugs to the developer']);
F.push(['sugsend','World','Good Idea','suggestions_sent',[1,5,15],0,0,'n','Send {} ideas for the game']);
F.push(['petname','World','Naming Day','pet_named',[1],0,0,'n','Give your pet a new name']);
F.push(['campout','World','Happy Camper','camp_out',[1,5,20],0,0,'n','Camp out {} nights']);
F.push(['campkept','World','Keeper of the Flame','camp_kept',[1,5],0,0,'n','Keep the campfire burning all night {} times']);
F.push(['campmarsh','World','Roast Master','camp_marsh',[1,10,50],0,0,'n','Roast {} marshmallows']);
F.push(['wildcalm','World','Gentle Presence','wild_calm',[1,10,30],0,0,'n','Stay quiet while {} animals stay calm near you']);
F.push(['wildrare','World','Rare Find','wild_rare',[1,5,15],0,0,'n','Spot {} rare animals']);
F.push(['cardgame','World','Game Night','card_games',[1,5,20],0,0,'n','Play Uno with a neighbor {} times']);
F.push(['cardwin','World','Lucky Hand','card_wins',[1,5,15],0,0,'n','Win a game of Uno {} times']);
F.push(['photochal','World','Picture Perfect','photo_types',[1,5,10,11],0,0,'n','Capture {} different photo challenges']);
F.push(['birdwatch','World','Quiet Observer','bird_looks',[1,10,50],0,0,'n','Go bird watching {} times']);
F.push(['birdlist','World','Bird List','birds_types',[1,5,12,24],0,0,'n','Spot {} different birds']);
F.push(['rockhunt','World','Rock Hound','rock_looks',[1,10,50],0,0,'n','Hunt for rocks {} times']);
F.push(['rocklist','World','Rock Collection','rocks_types',[1,5,10,16],0,0,'n','Collect {} different rocks and stones']);
F.push(['stargaze','World','Heavens Declare','stargazes',[1,10,30],0,0,'n','Stargaze at night {} times']);
F.push(['coinhunt','World','Penny Pincher','coin_looks',[1,10,50],0,0,'n','Search for coins {} times']);
F.push(['coinworld','World','Coins from Everywhere','coin_types',[1,5,15,40],0,0,'n','Find coins from {} different countries']);
F.push(['coinrare','World','Silver Lining','coin_rare',[1,5],0,0,'n','Find {} rare silver coins']);
F.push(['picnic','World','Blanket and Basket','picnics',[1,5,20],0,0,'n','Have a picnic {} times']);
F.push(['jailbreak','World','Great Escape','jail_escapes',[1,3],0,0,'n','Escape from jail {} times']);
F.push(['armmatch','World','Arm Wrestler','arm_matches',[1,10,40],0,0,'n','Play {} arm wrestling matches']);
F.push(['armwin','World','Strong Arm','arm_wins',[1,10,30],0,0,'n','Win {} arm wrestling matches']);
F.push(['armtour','World','Gym Champion','arm_tourney',[1,3],0,0,'n','Win the gym arm wrestling tournament {} times']);
F.push(['sportsman','World','Good Sport','sportsmanship',[1,5,20],0,0,'n','Shake hands after {} arm wrestling matches']);
F.push(['skiescape','World','Wave Runner','ski_escapes',[1,5],0,0,'n','Lose the water patrol on a jet ski {} times']);
F.push(['jailprison','World','Hard Time','jail_prison',[1,3],0,0,'n','Serve a full prison sentence {} times']);
F.push(['jailsolo','World','Quiet Time','jail_solo',[1,3],0,0,'n','Get through solitary confinement {} times']);
F.push(['jailfriend','World','Bail Buddy','jail_friend_bail',[1,5],0,0,'n','Pay bail for a friend in jail {} times']);
F.push(['jailcaught','World','Busted','jail_caught',[1,5,15],0,0,'n','Get caught trying to escape jail {} times']);
F.push(['inmatemeet','World','Making Friends Inside','inmates_met',[1,3,6],0,0,'n','Get to know {} different inmates']);
F.push(['inmatechat','World','Listening Ear','inmate_chats',[1,10,30],0,0,'n','Talk with inmates {} times']);
F.push(['siren','World','Hear the Sirens','sirens',[1,10,50],0,0,'n','Hear police sirens during {} stops or chases']);
F.push(['jailbail','World','Bailed Out','jail_bail',[1,5],0,0,'n','Pay bail to leave jail early {} times']);
F.push(['recclean','World','Clean Slate','record_cleared',[1,3],0,0,'n','Let your police record fade to zero {} times']); // v196
F.push(['spikedodge','World','Eyes Open','spike_dodges',[1,5,20],0,0,'n','Steer around {} police spike strips']); // v197
F.push(['rbstop','World','Brakes in Time','roadblock_stops',[1,3,10],0,0,'n','Stop safely at {} police roadblocks']);
F.push(['heliesc','World','Out of the Spotlight','heli_escapes',[1,3,10],0,0,'n','Shake a police helicopter {} times']);
F.push(['bailcard','World','Plastic Bail','bail_card',[1,5],0,0,'n','Post bail with your debit card {} times']);
F.push(['surrender','World','Hands Up, Heart Open','surrenders',[1,3,10],0,0,'n','Give yourself up during a police chase {} times']); // v198
F.push(['finecard','World','Paid in Full','fines_card',[1,5,20],0,0,'n','Pay a fine or ticket with your debit card {} times']);
F.push(['whatsnew','World','In the Know','whatsnew_read',[1,5,20],0,0,'n','Read the What\'s New list {} times']); // v199
F.push(['apphome','World','Home Button','phone_home',[1,25,100],0,0,'n','Press the phone\'s Home button {} times']); // v200
F.push(['jailtime','World','Doing Time','jail_terms',[1,3,10],0,0,'n','Serve {} jail sentences']);
F.push(['jailgym','World','Prison Gains','jail_gym',[1,10,50],0,0,'n','Work out in jail {} times']);
F.push(['jailmeal','World','Chow Line','jail_meals',[1,5,20],0,0,'n','Eat in the jail cafeteria {} times']);
F.push(['jailyard','World','Yard Time','jail_yard',[1,10,30],0,0,'n','Do yard activities in jail {} times']);
F.push(['jailstudy','World','Jailhouse Bible Study','jail_study',[1,5,20],0,0,'n','Attend Bible study in jail {} times']);
F.push(['jailacts','World','Keeping Busy','jail_acts',[1,10,30],0,0,'n','Read, watch TV, play Uno or talk with inmates in jail {} times']);
F.push(['finespaid','World','Pay Up','fines_paid',[100,500,2500],0,0,'n','Pay ${} in fines']);
F.push(['escape','World','Lost the Law','escapes',[1,5,20],0,0,'n','Lose the police {} times after a chase']);
F.push(['respot','World','Not So Fast','respotted',[1,5,20],0,0,'n','Get spotted again while the police are still searching {} times']);
F.push(['searchend','World','Case Closed','search_won',[1,5,20],0,0,'n','See a police search end without being spotted {} times']);
F.push(['turnedin','World','Owning It','turned_in',[1,3,10],0,0,'n','Turn yourself in at a police station {} times']);
F.push(['chaplain','World','Jailhouse Chaplain','jail_chaplain',[1,5,15],0,0,'n','Talk and pray with the jail chaplain {} times']);
F.push(['jvisit','World','Visiting Hours','jail_visits',[1,3,9],0,0,'n','Have {} visitors in jail or prison']);
F.push(['jsolo','World','Houdini','solo_escapes',[1,3],0,0,'n','Break out of solitary confinement {} times']);
F.push(['jlock','World','Lock Breaker','solo_locks',[1,5],0,0,'n','Crack the cell lock puzzle {} times']);
F.push(['tirebuy','Garage','Fresh Rubber','tire_buys',[1,5,12,25,50],0,0,'n','Buy or upgrade tires {} times']);
F.push(['tiretier','Garage','Top Tread','tire_tier',[3,6,10,20],0,0,'n','Upgrade a set of tires to tier {}']);
F.push(['tireoff','Garage','Mud Runner','tire_off_m',[500,5000,25000],0,0,'m','Drive {} off-road on off-road tires']);
F.push(['tireslick','Garage','Slick Move','tire_slick_m',[2000,20000,100000],0,0,'m','Drive {} fast on the road on slick tires']);
F.push(['tireswap','Garage','Pit Crew','tire_swaps',[1,10],0,0,'n','Swap your tires {} times']);
F.push(['tirewet','Garage','Foul Weather Driver','tire_wet_m',[1000,10000,50000],0,0,'m','Drive {} in rain or snow on off-road tires']);F.push(['tirewinter','Garage','Snow Day','winter_m',[1000,10000,50000],0,0,'m','Drive {} on snowy roads on winter tires']);F.push(['tirenew','Garage','Fresh Set','tire_renews',[1,5,15],0,0,'n','Replace worn tires {} times']);F.push(['tireair','Garage','Topped Up','tire_air',[1,10,40],0,0,'n','Fill your tires with air {} times']);F.push(['tirepump','Garage','Pump Stop','tire_pump',[1,10,30],0,0,'n','Fill your tires at a gas station air pump {} times']);F.push(['tireheed','Garage','Heed the Light','tire_heed',[1,5,15],0,0,'n','Fix a tire warning light {} times']);F.push(['bizdeep','Business','Beyond the Limit','biz_upmax',[6,10,20],0,0,'n','Take one business upgrade to level {}']);F.push(['pacechoice','Extras','Take Your Time','pace_set',[1],0,0,'n','Change the game pace setting']);F.push(['tirespike','Garage','Torn Slicks','spike_slick',[1,5],0,0,'n','Hit a spike strip on slick tires {} times']);
F.push(['samaritan','World','Good Samaritan','road_help',[1,5,20,50],0,0,'n','Help {} stranded drivers on the road']);
F.push(['roadpray','World','Prayer on the Pavement','road_prayed',[1,5,15],0,0,'n','Pray with {} drivers you helped']);
F.push(['hitchride','World','Room in the Car','hitch_rides',[1,5,20],0,0,'n','Give {} travelers a ride']);
F.push(['hitchtalk','World','Roadside Conversations','hitch_talks',[1,5,15,40],0,0,'n','Stop and talk with {} travelers']);
F.push(['hitchmeal','World','A Hot Meal','hitch_meals',[1,5,15],0,0,'n','Buy a traveler a meal {} times']);
F.push(['spare','World','Spare Tire','tires_changed',[1,5,20],0,0,'n','Change {} flat tires']);
F.push(['coolhead','World','Cool Head','engines_cooled',[1,5,20],0,0,'n','Let an overheated engine cool down {} times']);
F.push(['fishtrophy','World','Trophy Hunter','fish_trophy',[1,5,15],0,0,'n','Catch {} trophy-size fish']);
F.push(['fishkept','World','Fresh Dinner','fish_kept',[1,10,40],0,0,'n','Keep {} fish for the table']);
F.push(['fishlog','World','Keeping a Log','fish_log_views',[1,10,30],0,0,'n','Open your fishing log {} times']);
F.push(['fishlogfull','World','Every Fish in the Book','fish_log_full',[1],0,0,'n','Catch all 14 kinds of fish']);
F.push(['fishplan','World','Planning Ahead','fish_planner',[1,10,30],0,0,'n','Check the spot planner {} times']);
F.push(['fishquiet','World','Still Waters','fish_quiet',[1,10,30],0,0,'n','Take {} quiet moments by the water']);
F.push(['fishbuddy','World','Fishing Buddy','fish_buddies',[1,5,15],0,0,'n','Meet {} fishing buddies at the water']);
F.push(['fishtalk','World','Shore Conversations','fish_buddy_chats',[1,10,40],0,0,'n','Have {} good talks with fishing buddies']);
F.push(['fishpray','World','Prayer at the Pier','fish_buddy_prayers',[1,5,15],0,0,'n','Pray with {} fishing buddies']);
F.push(['jumpstart','World','Jump Start','batteries_jumped',[1,5,20],0,0,'n','Get a dead battery jump-started {} times']);
F.push(['payforward','World','Pay It Forward','pay_forward',[1,5,15],0,0,'n','Help a stranded driver after being helped yourself, {} times']);
F.push(['gasrun','World','Gas Run','road_gasrides',[1,5,15],0,0,'n','Drive {} stranded drivers to a gas station']);
F.push(['gasstranger','World','Kind Stranger','gas_stranger',[1,5,15],0,0,'n','Get gas from a kind stranger when you run dry, {} times']);
F.push(['gassvc','World','Help Is on the Way','gas_service',[1,5,15],0,0,'n','Call roadside service after running out of gas {} times']);
F.push(['fixcall','World','Call a Pro','road_fixcalls',[1,5,15],0,0,'n','Have a mechanic fix a breakdown on your vehicle {} times']);
F.push(['towcall','World','Tow Truck Hero','road_tows',[1,5,15],0,0,'n','Call a tow truck for {} stranded drivers whose cars could not be fixed']);
F.push(['handset','World','Your Way','ctl_changed',[1,5],0,0,'n','Change your control layout or button size {} times']);
F.push(['gasrepay','World','Make It Right','gas_repaid',[1,5,15],0,0,'n','Insist on repaying a stranger who helped you {} times']);
F.push(['homestart','World','There\'s No Place Like Home','home_starts',[1,10,50],0,0,'n','Start your game by teleporting home {} times']);
F.push(['opengames','World','First Night Skills','opening_games',[1,5,20],0,0,'n','Finish {} first-night tasks with their own minigame']);
F.push(['newlook','World','New Look','new_look',[1,5,15],0,0,'n','Change your look to cool the heat {} times']);
F.push(['comeback','World','They Remember','come_back_texts',[1,3,10],0,0,'n','Hear back from {} people you saved']);
F.push(['laylow','World','Lie Low','lay_low',[1,5,20],0,0,'n','Cool the heat by lying low {} times']);
F.push(['fender','World','Fender Bender','cars_hit',[1,10,50],0,0,'n','Bump into {} cars']);
F.push(['cleandrive','World','Clean Driver','clean_km',[3,10,30],0,0,'n','Drive {} km in one session without breaking the law']);

F.push(['refresh','World','Fresh Start','refreshes',[1,5,20],0,0,'n','Refresh the game from Settings {} times']);
F.push(['intlight','World','Light Touch','int_light',[1,5],0,0,'n','Change the interior brightness {} times']);
F.push(['txtsize','World','Easy Reading','txt_size',[1,5],0,0,'n','Change the text size {} times']);
F.push(['msupport','World','Faithful Supporter','missionary_given',[10,100,500,2000],0,0,'n','Give ${} to a missionary through the bank']);
F.push(['mletter','World','Mail Call','letters_read',[1,5,20],0,0,'n','Read {} letters from your missionary']);
F.push(['lightsout','World','Lights Out','lights_off',[1,10,50],0,0,'n','Turn off the lights at home {} times']);
F.push(['fridgeraid','World','Fridge Raider','fridge_opens',[1,10,50],0,0,'n','Open your fridge {} times']);
F.push(['safetynet','World','Safety Net','backups_made',[1,5,20],0,0,'n','Download {} save backups']);
F.push(['readguide','World','Read the Manual','howto_read',[1],0,0,'n','Open the How to play guide']);
F.push(['clearview','World','Clear View','hc_toggles',[1,5],0,0,'n','Switch high-contrast mode {} times']);
F.push(['steadyhands','World','Steady Hands','rm_toggles',[1,5],0,0,'n','Switch reduced motion {} times']);
F.push(['bargain','World','Bargain Hunter','sale_buys',[1,10,50,200],0,0,'n','Buy {} items on sale']);
F.push(['wellrested','World','Well Rested','rests',[1,10,50],0,0,'n','Rest or sleep at home {} times to refill energy']);
F.push(['caffeine','World','Caffeinated','coffees',[1,10,50],0,0,'n','Drink {} cups of coffee']);
F.push(['tiredout','World','Running on Fumes','tired_out',[1,5],0,0,'n','Run your energy down to zero {} times']);
F.push(['bankshut','World','Closed for the Day','bank_closed',[1,5],0,0,'n','Find the bank closed {} times']);
F.push(['networth','World','Well Off','net_worth',[100,1000,10000,100000],0,0,'n','Reach a net worth of ${} in savings and wallet']);
F.push(['pushing','World','Pushing Through','hard_secs',[600,3600,18000,72000],0,0,'n','Spend {} seconds running, driving fast or working a shift']);
F.push(['stickershock','World','Sticker Shock','pricey_fill',[1,5,20],0,0,'n','Fill up {} times in a country where fuel is very expensive']);
F.push(['cheapgas','World','Cheap Gas','cheap_fill',[1,5,20],0,0,'n','Fill up {} times in a country where fuel is very cheap']);
F.push(['hopin','Multiplayer','Hop In','rides_taken',[1,5,25,100],0,0,'n','Ride along as a passenger in another player\'s car or plane {} times']);
F.push(['goodhost','Multiplayer','Good Host','riders_carried',[1,5,25,100],0,0,'n','Give {} other players a ride']);
F.push(['flytog','Multiplayer','Flying Together','shared_flights',[1,5,25],0,0,'n','Share a plane flight with another player {} times']);
F.push(['trafficjam','Multiplayer','Traffic Jam','veh_seen',[1,10,50,200],0,0,'n','See {} vehicles driven by other players']);
F.push(['sharedsky','Multiplayer','Shared Sky','wx_synced',[1,10,50],0,0,'n','Have your weather change to match nearby players {} times']);
F.push(['stormbuds','Multiplayer','Storm Buddies','dis_shared',[1,5,10],0,0,'n','Live through {} natural disasters that another player set off']);
F.push(['fullcar','Multiplayer','Full House','full_car',[1,5,25],0,0,'n','Drive with 3 passengers {} times']);
F.push(['deardiary','World','Dear Diary','journal_opens',[1,10,50],0,0,'n','Open your missionary journal {} times']);
F.push(['penpal','World','Pen to Paper','journal_notes',[1,10,50],0,0,'n','Write {} notes in your journal']);
F.push(['chronicler','World','Chronicler','journal_entries',[10,50,100,250],0,0,'n','Fill your journal with {} entries']);
F.push(['readnews','World','Read All About It','news_opens',[1,10,50],0,0,'n','Open the news board {} times']);
F.push(['festtrip','World','Festival Pilgrim','festival_trips',[1,3,10,25],0,0,'n','Travel from the news board to see a lunar or faith holiday {} times']);
F.push(['letter1','Missions','Dear Supporters','letters_sent',[1,5,25,100],0,0,'n','Send {} letters home']);
F.push(['lettergift','Missions','Faithful Partners','letters_gifts',[1,5,25,100],0,0,'n','Get {} replies with a gift from your supporters']);
F.push(['stocker','Jobs','Stockroom Hero','job_stock',[1,10,50,200],0,0,'n','Finish {} delivery and restocking tasks on shift']);
F.push(['jobvisit','Jobs','Job Hunter','job_visits',[1,5,25,100],0,0,'n','Open the jobs panel at a workplace {} times']);
F.push(['jrank','Jobs','Climbing the Ladder','job_rank',[3,5,8,10,12,15,18,20],0,0,'n','Reach rank {} (of 20) at a job']);
F.push(['hpaint','Houses','Fresh Coat','house_paint',[1,5,15,40,100],0,0,'n','Paint or recolor parts of your home {} times']);
F.push(['hcomf','Houses','Cozy Home','house_comfort',[1,3,5,10,25,50],0,0,'n','Upgrade your home comfort {} times']);F.push(['hwell','Houses','Well Rested','well_rested',[1,10,50,200],0,0,'n','Wake up well rested {} times']);F.push(['hdecor','Houses','Interior Designer','house_decor_spent',[1000,5000,20000,60000,150000],0,0,'n','Spend ${} decorating your homes']);
F.push(['hextra','Houses','Curb Appeal','house_extras',[1,3,5,7],0,0,'n','Add {} extras to your homes (fence, flower beds, plants and more)']);
F.push(['hbig','Houses','Living Large','house_big',[1,3],0,0,'n','Buy {} Estate or Mansion homes']);
F.push(['smugbuy','World','Bible Bearer','smug_buy',[10,50,200,1000],0,0,'n','Buy {} Bibles to carry to the persecuted church']);
F.push(['smugtrip','World','Border Crossing','smug_trip',[1,5,15,40],0,0,'n','Cross into restricted countries carrying Bibles {} times']);
F.push(['smugdel','World','The Word Delivered','smug_deliver',[1,20,100,500,2000],0,0,'n','Deliver {} Bibles to believers in restricted countries']);
F.push(['smugctry','World','Around the Closed Doors','smug_ctry',[1,3,6,10],0,0,'n','Reach {} different restricted countries with Bibles']);
F.push(['smugclose','World','Close Call','smug_close',[1,5,15],0,0,'n','Have {} close calls at checkpoints']);
F.push(['smugcaught','World','Taken at the Border','smug_caught',[1,3,10],0,0,'n','Have Bibles taken at a checkpoint {} times']);
F.push(['smugtrust','World','Trusted Friend','smug_trust',[1,2,3,4,5],0,0,'n','Reach trust level {} with believers in a restricted country']);
F.push(['smugcomp','World','Hidden Compartment','smug_comp',[1],0,0,'n','Have a hidden compartment built into your vehicle']);
F.push(['smugstreak','World','Quiet Courier','smug_streak',[3,10,25],0,0,'n','Cross {} checkpoints in a row without being caught']);
F.push(['smugvisit','World','Hidden Church Visits','smug_visit',[1,5,25,100],0,0,'n','Visit {} hidden churches']);
F.push(['smugquiet','World','Under the Searchlight','smug_quiet',[1,5,15],0,0,'n','Slip across a border at night {} times']);
F.push(['smugcode','World','The Right Word','smug_code',[1,10,50],0,0,'n','Give the right greeting at a hidden church and hand over Bibles {} times']);
F.push(['smugcalm','World','Steady Answers','smug_calm',[1,5,15],0,0,'n','Answer all three guard questions well {} times']);
F.push(['smugabort','World','Wise as Serpents','smug_abort',[1,5],0,0,'n','Turn back from a border {} times to think again']);
F.push(['smugsplit','World','Not All in One Place','smug_split',[1],0,0,'n','Cross a border with Bibles hidden in 3 different places']);
F.push(['smugspot','World','Caught in the Light','smug_spotted',[1,3],0,0,'n','Be spotted by a patrol while crossing at night {} times']);
F.push(['smugx','World','Border Scout','smug_xuniq',[1,3,8,15],0,0,'n','Cross at {} different crossing points']);
F.push(['smugplan','World','Careful Planner','smug_plan',[1,5,15],0,0,'n','Plan a crossing in the risk planner and cross there {} times']);
F.push(['smuglow','World','Choose Your Gate','smug_lowx',[1,5,15],0,0,'n','Get through a low-risk gate {} times']);
F.push(['smughigh','World','Against the Odds','smug_hix',[1,3,8],0,0,'n','Get through a crossing rated high or extreme risk {} times']);
F.push(['smuglane','World','Lane Reader','smug_lane',[1,5,15],0,0,'n','Pick the relaxed lane at a checkpoint {} times']);
F.push(['smugnerve','World','Nerves of Steel','smug_nerve',[1,5,15],0,0,'n','Pass a checkpoint with your nerves under control {} times']);
F.push(['smuggreen','World','Off the Road','smug_green',[1,5,15],0,0,'n','Cross an open border with no booth {} times']);
F.push(['smugrisk','World','Know the Odds','smug_risk',[1,10,40],0,0,'n','Check the risk rating of {} border crossings']);
F.push(['smugroom','World','The Side Room','smug_room',[1,3],0,0,'n','Keep your calm in the side room {} times']);
F.push(['smugwall','World','Over the Wall','smug_wall',[1,3,10],0,0,'n','Climb over a border wall at night {} times']);
F.push(['smugslip','World','Eyes Elsewhere','smug_slip',[1,5,20],0,0,'n','Slip a Bible deeper while a guard looks away {} times']);
F.push(['smugs','World','Perfect Checkpoint','smug_s',[1,5,15],0,0,'n','Finish a checkpoint with a grade of S {} times']);
F.push(['smugmem','World','Photographic Memory','smug_mem',[1,5,15],0,0,'n','Answer every cover-story question correctly at a checkpoint {} times']);
F.push(['hunttrips','World','Out in the Field','hunt_trips',[1,5,20],0,0,'n','Go on {} real hunts']);
F.push(['huntclean','World','Clean Shot','hunt_clean',[1,5,15,40],0,0,'n','Make {} clean, legal harvests with one good shot']);
F.push(['hunttrack','World','On the Trail','hunt_track',[1,3,10],0,0,'n','Follow the trail and recover {} animals after a poor shot']);
F.push(['huntstalk','World','Quiet Steps','hunt_stalk',[1,10,30],0,0,'n','Get within 25 m of {} animals without being noticed']);
F.push(['commevents','Churches','Community Heart','comm_events',[1,5,15,40],0,0,'n','Join {} church community events (potluck, VBS, egg hunt, food drive, Christmas outreach)']);
F.push(['commkinds','Churches','Every Season','comm_kinds',[2,4,5],0,0,'n','Join {} different kinds of church events']);
F.push(['huntspot','World','Sharp Eyes','hunt_spot',[1,10,30],0,0,'n','Use the binoculars {} times while hunting']);
F.push(['huntgear','World','Well Equipped','hunt_gear',[1,3,6],0,0,'n','Buy {} pieces of hunting gear (guns, scopes, camo)']);
F.push(['huntrefuse','World','Know Your Target','hunt_refused',[1,5,15],0,0,'n','Hold your fire {} times for safety or the law']);
F.push(['holitrip','World','Festival of Colors','holi_trips',[1,3],0,0,'n','Travel from the news board to see Holi {} times']);
F.push(['roshtrip','World','A Sweet New Year','rosh_trips',[1,3],0,0,'n','Travel from the news board to see Rosh Hashanah {} times']);
F.push(['vesaktrip','World','Lanterns of Vesak','vesak_trips',[1,3],0,0,'n','Travel from the news board to see Vesak {} times']);
F.push(['kippurtrip','World','Day of Atonement','kippur_trips',[1,3],0,0,'n','Travel from the news board to see Yom Kippur {} times']);
F.push(['sukkottrip','World','Booths and Branches','sukkot_trips',[1,3],0,0,'n','Travel from the news board to see Sukkot {} times']);
F.push(['buddhatrip','World','Lotus Lanterns','buddha_trips',[1,3],0,0,'n',"Travel from the news board to see Buddha's Birthday {} times"]);
F.push(['songkrantrip','World','Water Festival','songkran_trips',[1,3],0,0,'n','Travel from the news board to see Songkran {} times']);
F.push(['eidtrip','World','Festival of Breaking the Fast','eid_trips',[1,3],0,0,'n','Travel from the news board to see Eid {} times']);
F.push(['diwalitrip','World','Festival of Lights','diwali_trips',[1,3],0,0,'n','Travel from the news board to see Diwali {} times']);
F.push(['cnytrip','World','Year of Red Lanterns','cny_trips',[1,3],0,0,'n','Travel from the news board to see Chinese New Year {} times']);
F.push(['nowruztrip','World','Spring Begins','nowruz_trips',[1,3],0,0,'n','Travel from the news board to see Nowruz {} times']);
F.push(['lettermoney','Missions','Gift From Home','letters_money',[100,1000,10000],0,0,'n','Receive a total of ${} from your supporters']);
F.push(['newstrip','World','Following the News','news_trips',[1,5,25],0,0,'n','Travel somewhere from the news board {} times']);
F.push(['tankresume','World','Where I Left Off','tank_resumed',[1,10,50],0,0,'n','Start a vehicle with the fuel you left in the last one {} times']);
F.push(['fueleff','World','Thrifty Tank','fuel_eff',[1,4,10,20],0,0,'n','Buy {} fuel efficiency upgrades in the garage']);
F.push(['canbuy','World','Spare Can','cans_bought',[1,5,20],0,0,'n','Buy {} fuel cans at gas stations']);
F.push(['planefill','World','Wheels Up','plane_fills',[1,5,20],0,0,'n','Refuel your airplane {} times at airports']);
F.push(['canuse','World','Roadside Rescue','cans_used',[1,5,20],0,0,'n','Refuel a vehicle from a fuel can {} times']);
F.push(['dmdone','Missions','Church Assignments','dm_done',[1,5,25,100,300],0,0,'n','Complete {} paid daily church assignments']);
F.push(['dmall','Missions','Full Day of Service','dm_all',[1,3,10,30],0,0,'n','Finish all three daily church assignments on {} days']);
F.push(['dmstreak','Missions','Faithful Every Day','dm_streak',[2,3,7,14,30],0,0,'n','Finish all three daily church assignments {} days in a row']);
F.push(['dmcash','Missions','Paid for Service','dm_money',[100,1000,5000,20000],0,0,'n','Earn ${} from daily church assignments']);
F.push(['injured','Health','Ouch','injuries',[1,5,20,50],0,0,'n','Get hurt {} times']);
F.push(['badinj','Health','Hard Landing','injury_lvl',[3],0,0,'n','Suffer a critical injury']);

F.push(['doctor','Health','Doctor\'s Orders','doctor_visits',[1,5,20,50],0,0,'n','See a doctor {} times']);
F.push(['pharmbuy','Health','Medicine Cabinet','pharm_buys',[1,5,20],0,0,'n','Buy medicine {} times']);
F.push(['hospvisit','Health','Waiting Room','health_visits',[1,10,50],0,0,'n','Walk into a pharmacy, clinic or hospital {} times']);
F.push(['ptvisit','Churches','Bedside Visit','patients_visited',[1,5,20,60,200],0,0,'n','Visit {} patients in hospitals and clinics']);
F.push(['ptpray','Churches','Prayer at the Bedside','patients_prayed',[1,5,20,60,200],0,0,'n','Pray with {} patients']);
F.push(['doorsopen','World','Come On In','doors_swung',[1,10,50,250,1000],0,0,'n','Open {} real doors to step inside a building']);
F.push(['churchdoors','Churches','Open Doors','church_doors',[1,10,50,200],0,0,'n','Open the door of a church {} times']);
F.push(['autogive','Churches','Faithful Tither','church_autogive',[10,50,250,1000],0,0,'n','Give ${} to your church automatically from savings']);
F.push(['spendset','World','Budget Plan','spend_goal_set',[1,5,20],0,0,'n','Set a monthly spending goal {} times']);
F.push(['spendmet','World','Under Budget','spend_goal_met',[1,3,12],0,0,'n','Finish {} months under your spending goal']);
F.push(['coatbuy','Health','Bundle Up','coat_bought',[1],0,0,'n','Buy a winter coat']);
F.push(['coatgive','Health','Warm Hearts','coats_given',[1,5,20],0,0,'n','Donate {} winter coats']);
F.push(['outfitbuy','World','New Look','outfits_bought',[1,5,12],0,0,'n','Buy {} pieces of clothing']);
F.push(['outfitpieces','World','Full Wardrobe','outfit_pieces',[3,8,15],0,0,'n','Own {} different clothing items']);
F.push(['bikefirst','Vehicles','Two Wheels','veh_bike',[1],0,0,'n','Get on a bicycle']);
F.push(['bikekm','Vehicles','Pedal Power','bike_km',[1,10,50,200],0,0,'n','Pedal {} km on a bicycle']);
F.push(['scootfirst','Vehicles','Quiet Ride','veh_scoot',[1],0,0,'n','Ride an electric scooter']);
F.push(['scootkm','Vehicles','Silent Commuter','scoot_km',[1,10,50,200],0,0,'n','Ride {} km on an electric scooter']);
F.push(['scootchg','Vehicles','Plugged In','scoot_charges',[1,5,20],0,0,'n','Fully charge your scooter {} times']);
F.push(['invopen','Extras','Taking Stock','inv_opens',[1,25],0,0,'n','Open your inventory {} times']);
F.push(['invkinds','Extras','Well Supplied','inv_kinds',[3,5,7],0,0,'n','Own things in {} inventory tabs']);
F.push(['mktlist','Extras','Open for Business','mkt_listed',[1,10,50],0,0,'n','List {} items at the Market']);
F.push(['mktsale','Extras','Sold','mkt_sales',[1,10,50],0,0,'n','Sell {} items at the Market']);
F.push(['invequip','Extras','Dressed Up','inv_equips',[1,10,50],0,0,'n','Use or wear {} things from your inventory']);
F.push(['invdrop','Extras','Travel Light','inv_drops',[1,10],0,0,'n','Drop {} items from your inventory']);
F.push(['mktgear','Extras','Gear Swap','mkt_gear_sales',[1,5],0,0,'n','Sell {} pieces of gear at the Market']);
F.push(['mktveh','Extras','Trade-In','mkt_veh_sales',[1,3],0,0,'n','Sell {} vehicles at the Market']);
F.push(['shopopen','Extras','Window Shopping','shop_opens',[1,10],0,0,'n','Open the phone Shop {} times']);
F.push(['impacts','Extras','Rough Ride','impacts',[1,10,50],0,0,'n','Take {} hard hits in a car or motorcycle']);
F.push(['repairs','Extras','Back on the Road','repairs',[1,5,25],0,0,'n','Repair your vehicle {} times']);
F.push(['mktearn','Extras','Honest Gain','mkt_earned',[20,200,1000],0,0,'n','Collect ${} from Market sales']);
F.push(['mktbuy','Extras','Good Neighbor Trade','mkt_bought',[1,10,50],0,0,'n','Buy {} items from other players']);
F.push(['vehsell','Vehicles','Trade-In','veh_sales',[1,5,15],0,0,'n','Sell {} vehicles back to a dealership']);
F.push(['planeorder','Vehicles','Wings Ordered','plane_orders',[1,3],0,0,'n','Order a plane {} times']);
F.push(['drift','Vehicles','Sideways','drifts',[1,25,100],0,0,'n','Drift {} times']);
F.push(['flipw','Vehicles','Cat Landing','flip_wheels',[1,5],0,0,'n','Roll a car and land on the wheels {} times']);
F.push(['flipfix','Vehicles','Right Side Up','flip_fixed',[1,5],0,0,'n','Flip your car back over {} times']);
F.push(['planearr','Vehicles','Special Delivery','plane_delivered',[1],0,0,'n','Have your ordered plane delivered']);
F.push(['planeday','Vehicles','Worth the Wait','plane_nextday',[1,3],0,0,'n','Order a plane with next-day delivery {} times']);
F.push(['satmis','Missions','Service Saturday','sat_missions',[1,5,20,50],0,0,'n','Finish {} missions on a Saturday']);F.push(['owngf','Missions','Generous Giver','own_gifts_used',[1,10,50,200],0,0,'n','Use {} of your own gifts on seasonal missions']);F.push(['giftb','Missions','Gift Table','gift_buys',[1,5,20],0,0,'n','Pick up {} gift packs at a church']);F.push(['owntr','Missions','Your Own Supply','own_tracts_used',[1,25,100,500],0,0,'n','Use {} of your own tracts on the tract mission']);F.push(['tractbuy','Missions','Stocked Up','tract_buys',[1,5,20,50],0,0,'n','Pick up {} packs of tracts at a church']);
F.push(['tracthand','Missions','Open Hand','tract_hand',[1,10,50,200,1000],0,0,'n','Hand out {} tracts to people you meet']);
F.push(['tractread','Missions','Read It Tonight','tract_read',[1,5,25],0,0,'n','Have {} people say they will read your tract']);
F.push(['unitsset','Extras','Both Ways','units_set',[1],0,0,'n','Switch between imperial and metric units']);
F.push(['cleantrip','Vehicles','Careful Driver','clean_trips',[1,10,50,100],0,0,'n','Finish {} trips with no crash or accident']);
F.push(['bump','Vehicles','No Harm Done','accidents',[1,5,15],0,0,'n','Come through {} bumps that were not your fault']);
F.push(['invlist','World','Straight from the Bag','inv_listed',[1,10],0,0,'n','List {} items for players from your Inventory']);F.push(['phonebank','World','Balance Check','phone_bank',[1,25],0,0,'n','Check your bank on your phone {} times']);F.push(['crashplan','World','Fair Terms','crash_plan',[1,5],0,0,'n','Agree to {} repair payment plans']);F.push(['plandone','World','Paid in Full','plans_done',[1,5],0,0,'n','See {} payment plans repaid']);F.push(['bumpfg','Extras','Forgiven','crash_forgiven',[1,5],0,0,'n','Forgive an uninsured driver {} times']);
F.push(['runs','Extras','On the Clock','runs_done',[1,10,50],0,0,'n','Finish {} timed runs']);
F.push(['runpb','Extras','Personal Best','run_pbs',[1,5,20],0,0,'n','Beat your own best {} times']);
F.push(['vehbuy','Vehicles','New Keys','veh_buys',[1,2,4,8,13],0,0,'n','Buy {} vehicles at a dealership']);
F.push(['fastbuy','Vehicles','Need for Speed','sports_buys',[1,2],0,0,'n','Buy {} sports vehicles']);
F.push(['lookar','Vehicles','Eyes Everywhere','look_arounds',[1,10,50],0,0,'n','Look all the way around {} times while driving']);
F.push(['lookbk','Vehicles','Check Your Mirror','look_backs',[1,10,50],0,0,'n','Look behind you {} times while driving']);
F.push(['solidh','Vehicles','Lesson Learned','solid_hits',[1,10,50],0,0,'n','Run into {} trees, poles or fences. Slow down and watch the road.']);
F.push(['gymfirst','Extras','Iron Sharpens Iron','workouts',[1,10,50,200],0,0,'n','Finish {} gym sets']);
F.push(['gymlv','Extras','Getting Stronger','strength_lv',[1,5,10,20],0,0,'n','Reach strength level {}']);
F.push(['treadrun','Extras','Run the Race','tread_runs',[1,10,50],0,0,'n','Finish {} treadmill runs']);F.push(['copdetour','World','Around the Block','cop_detours',[1,10,50],0,0,'n','Watch police cars swing around obstacles to reach you {} times']);F.push(['hometread','Houses','Home Gym','home_tread_runs',[1,10,50],0,0,'n','Finish {} runs on your own treadmill at home']);
F.push(['speedlv','Extras','Swift Feet','speed_lv',[5,10,20],0,0,'n','Reach speed level {}']);
F.push(['wallpick','Extras','Fresh Look','wallpapers',[1],0,0,'n','Pick a wallpaper']);
F.push(['hudedit','Extras','Your Way','hud_edit',[1],0,0,'n','Customize your screen']);
F.push(['ettimber','Extras','Level Load','timber_wins',[1],0,0,'n','Load the timber cart']);F.push(['etfloor','Extras','Soft Steps','floor_wins',[1],0,0,'n','Clear the hidden floor']);F.push(['etpaper','Extras','Square Pile','paper_wins',[1],0,0,'n','Stack the paper for the press']);F.push(['etink','Extras','Steady Pour','ink_wins',[1],0,0,'n','Pour the ink without a spill']);F.push(['ettools','Extras','Good Memory','tools_wins',[1],0,0,'n','Borrow the right tools for The Haven']);F.push(['etdrop','Extras','Porch Delivery','drop_wins',[1,3],0,0,'n','Land {} bundles on the mat unseen']);F.push(['etwalkout','Extras','Not a Sound','walkout_wins',[1],0,0,'n','Walk her out past the guard']);F.push(['etwall','Extras','No Seams','wall_wins',[1],0,0,'n','Build the false wall in The Haven']);F.push(['etbreaker','Extras','Steady Hands','breaker_wins',[1],0,0,'n','Restore power at a breaker box']);F.push(['etpick','Extras','Light Touch','lock_picks',[1],0,0,'n','Pick a shelf lock']);F.push(['etcable','Extras','Good Connection','cable_wins',[1],0,0,'n','Plug in every mast cable']);F.push(['etaerial','Extras','Standing Tall','aerial_raises',[1],0,0,'n','Raise the aerial']);F.push(['etdial','Extras','Clear Signal','dial_tunes',[1],0,0,'n','Tune the microphone']);F.push(['etcipher','Extras','Code Breaker','cipher_wins',[1],0,0,'n','Decode the first note']);F.push(['etlisten','Extras','Good Listener','good_listens',[1],0,0,'n','Hear the Voice out without pushing']);F.push(['ettype','Extras','Typesetter','type_sets',[1],0,0,'n','Set the type for the press']);F.push(['etrun','Extras','Steady Press','press_runs',[1],0,0,'n','Run the press']);F.push(['etknock','Extras','Known at the Door','knock_wins',[1],0,0,'n','Knock the right pattern']);F.push(['etpack','Extras','Quiet Hands','pack_wins',[1],0,0,'n','Pack every item on the list']);F.push(['etstamp','Extras','Clean Papers','stamp_wins',[1],0,0,'n','Stamp all the travel papers']);F.push(['etborder','Extras','Calm Crossing','calm_crossings',[1],0,0,'n','Cross the border without a slip']);F.push(['etwatch','Extras','Sharp Eyes','watch_wins',[1],0,0,'n','Find the unwatched door']);F.push(['etforge','Extras','Fine Print','forge_wins',[1],0,0,'n','Forge a matching transfer order']);F.push(['etnoise','Extras','Perfect Timing','noise_wins',[1],0,0,'n','Time the noise box']);F.push(['etstory','Extras','Left Behind','story_mode',[1],0,0,'n','Start the End Times story']);F.push(['etperson','Extras','Dealt In','story_persons',[1],0,0,'n','Be dealt a person in Story mode']);F.push(['etlives','Extras','A Different Life','persons_played',[3,8],0,0,'n','Play as {} different people in Story mode']);F.push(['etrelay','Extras','Light the Signal','relays_lit',[1,2,5,10],0,0,'n','Light {} signal relays']);F.push(['etwrong','Extras','Wrong Number','vans_misled',[1,5,20],0,0,'n','Lead the locator van to a decoy {} times']);F.push(['etcover','Extras','Right on Time','relay_cover',[1,5,20],0,0,'n','Go on air inside a cover window {} times']);F.push(['etflick','Extras','Flicker','relay_flicker',[1,5],0,0,'n','Get a signal out even though the van closed in {} times']);F.push(['etvoice','Extras','A Voice on the Air','voices_aired',[1,5,20],0,0,'n','Put {} Voices on the air']);F.push(['etslip','Extras','Out of Sight','danger_slipped',[1,10,50],0,0,'n','Slip away from a patrol or drone that had noticed you {} times']);F.push(['etinf','Extras','Not Fooled','informants_spotted',[1,5,25],0,0,'n','Spot {} informants before they spot you']);F.push(['etavc','Extras','Walked Away','calls_avoided',[1,5,25],0,0,'n','Leave an informant behind without being called in {} times']);F.push(['etpat','Extras','Eyes Open','patrols_seen',[1,10,50],0,0,'n','Notice {} regime patrols']);F.push(['etfin','Extras','The Long Night','stories_done',[1,3,10,25],0,0,'n','Finish {} Story endings']);F.push(['etfuf','Extras','Full Signal','ending_full',[1,5,25],0,0,'n','End a story with Full Signal {} times']);F.push(['etffl','Extras','Flickers in the Dark','ending_flick',[1,5,25],0,0,'n','End a story with Flickers {} times']);F.push(['etfla','Extras','Last Light','ending_last',[1,5,25],0,0,'n','End a story with Last Light {} times']);F.push(['etfhd','Extras','Hold the Line','relays_held',[1,10,50,200],0,0,'n','Hold {} relays through the finale']);F.push(['etfps','Extras','The Word Goes Out','passages_aired',[1,5,25],0,0,'n','Broadcast {} passages in a finale']);F.push(['etffs','Extras','Wrong Number Again','false_signals',[1,10,50,200],0,0,'n','Send {} false signals in a finale']);F.push(['etfen','Extras','Every Ending','endings_seen',[2,3],0,0,'n','See {} different endings']);F.push(['etcrw','Extras','Crew Call','crew_relays',[1,5,25],0,0,'n','Finish {} relays with a crew']);F.push(['etcrr','Extras','Every Seat','crew_roles_sg',[2,5],0,0,'n','Play {} different relay crew roles']);F.push(['etcrs','Extras','Hand Signals','crew_signals',[1,10,50],0,0,'n','Send {} signals to your crew']);F.push(['etwhi','Extras','Whisper Walk','whisper_passes',[1,5,25],0,0,'n','Stay a whisper beside a regime patrol {} times']);F.push(['ethrd','Extras','Lesson Learned','voice_heard',[1,10,50],0,0,'n','Be heard by an enforcer {} times and learn to keep it down']);F.push(['ethsh','Extras','Easy on the Gas','engine_hushed',[1,10,50],0,0,'n','Slow your engine after a patrol heard it {} times']);F.push(['etmark','Extras','No Mark','mark_refused',[1,10,50,200],0,0,'n','Refuse the Mark {} times']);F.push(['etnet','Extras','Underground Church','network_size',[5,10,25,50,100,250,500],0,0,'n','Grow your believer network to {} people']);F.push(['ethide','Extras','Safe House','regime_hides',[1,5,25],0,0,'n','Get hidden from the regime by a believer {} times']);F.push(['etcool','Extras','Lie Low','heat_cooled',[1,10,50],0,0,'n','Let the heat die down in an area {} times']);
F.push(['etbreakin','Extras','Inside Job','breakin_wins',[1,3],0,0,'n','Break believers out of the jail {} times']);F.push(['etfound','Extras','Answered Prayer','breakin_found',[1,10],0,0,'n','Find {} believers among the inmates']);F.push(['etchase','Extras','Wheels Up','chase_wins',[1,3],0,0,'n','Reach the plane {} times']);F.push(['etclean','Extras','Nobody Left Behind','chase_clean',[1],0,0,'n','Reach the plane without losing a believer']);F.push(['etpilot','Extras','Right on Time','chase_early',[1,3],0,0,'n','Reach the plane before the pilot starts to roll {} times']);F.push(['etdesk','Extras','Tired Officer','breakin_desk',[1],0,0,'n','Talk your way past the desk guard']);F.push(['etdark','Extras','Lights Out','breakin_dark',[1],0,0,'n','Cut the jail power']);F.push(['etyard','Extras','Yard Time','breakin_yard',[1,5],0,0,'n','Be inside the jail when yard time starts {} times']);F.push(['etyardwin','Extras','Under the Bell','breakin_yardwin',[1,5],0,0,'n','Leave the jail with believers during yard time {} times']);F.push(['etwin','Extras','Through the Window','breakin_window',[1],0,0,'n','Climb into the jail through the window']);F.push(['etorder','Extras','Official Transfer','breakin_order',[1,3],0,0,'n','Walk believers out the front with a forged transfer order {} times']);F.push(['etwall','Extras','Over the Wall','breakin_wall',[1,3],0,0,'n','Boost believers over the jail wall {} times']);
F.push(['etnotes','Extras','Read the Notes','notes_opened',[1,25,100],0,0,'n','Open Notes {} times in Story mode']);F.push(['etopen','Extras','First Night','openings_done',[1,8,25],0,0,'n','Finish the opening of your story {} times']);F.push(['etopenk','Extras','Every Life Begins','opening_kinds',[3,8],0,0,'n','Finish the opening of {} different people']);F.push(['etopenb','Extras','The Kind Way','opening_kind',[1,5,15],0,0,'n','Bring someone to your side on your first night {} times']);F.push(['etcrewb','Multiplayer','Called Up','crew_briefings',[1,5,20],0,0,'n','Read the full-screen briefing when a friend calls you into their crew {} times']);F.push(['etdrift','Extras','Sideways','drifts',[1,25,100],0,0,'n','Drift a vehicle {} times']);F.push(['etsneak','Extras','Under Their Noses','sneak_pasts',[1,10,50],0,0,'n','Stay unseen by crouching just past {} patrols']);F.push(['etlowtog','Multiplayer','Keep Your Heads Down','crouch_friends',[1,10,50],0,0,'n','Crouch beside a crouching friend {} times']);F.push(['etcrouch','Extras','Low Profile','crouches',[1,25,100],0,0,'n','Crouch {} times']);F.push(['ettpfront','Extras','Look at Yourself','tp_front',[1,10,50],0,0,'n','Swing the third-person camera round to see your character from the front {} times']);F.push(['ettplook','Extras','The Wide Shot','tp_looks',[1,10,50],0,0,'n','Switch to third person {} times']);F.push(['etbrief','Extras','Once Upon a Dark Night','briefings_seen',[1,8,25],0,0,'n','Read the full-screen briefing of {} stories']);F.push(['etstartm','Extras','Ready When You Are','missions_started',[1,10,30],0,0,'n','Press START THE MISSION {} times']);F.push(['etidcard','Extras','Know Who You Are','id_cards_read',[1,25,100],0,0,'n','Open your ID card {} times']);F.push(['etwanted','Extras','On the List','wanted_dealt',[1,5,15],0,0,'n','Begin a story already watched or wanted by the Accord {} times']);F.push(['etroute','Extras','Your Own Road','routes_picked',[1,5,15],0,0,'n','Choose a careful or a risky route {} times']);F.push(['etspare','Extras','Plenty of Time','time_to_spare',[1,5,15],0,0,'n','Finish a story with at least half the time left {} times']);F.push(['etclockchk','Extras','Redeeming the Time','clock_checks',[1,10,30],0,0,'n','Check the story clock in Notes or on your ID card {} times']);F.push(['ettoolate','Extras','Too Late','time_ups',[1,3,10],0,0,'n','Run out of time on a story {} times (the story always goes on with a new person)']);F.push(['ettrack','Extras','Eyes on the Goal','task_tracker_taps',[1,10,40],0,0,'n','Tap your goal and task panel to open the Notes {} times']);F.push(['etbigc','Extras','Big City Lights','big_city_starts',[1,10,30],0,0,'n','Begin {} stories in a big city']);
F.push(['etcap','Extras','Behind Bars','story_captures',[1,5],0,0,'n','Go through the jail chapter {} times']);F.push(['etesc2','Extras','No File On Me','cell_escapes',[1,5,20],0,0,'n','Get out with your cover intact {} times']);F.push(['etheld','Extras','Nobody Left Behind','held_rescued',[1,5,20],0,0,'n','Rescue {} held people']);F.push(['etfr','Extras','Came For You','friends_rescued',[1,5],0,0,'n','Break {} crew members out']);F.push(['etcell','Extras','My Cell','cell_sent',[1,10,50],0,0,'n','Send your people out {} times']);F.push(['etred','Extras','Seventy Times Seven','friends_redeemed',[1,5],0,0,'n','Forgive {} pressured friends']);F.push(['etreel','Extras','Remember This','reels_saved',[1,10],0,0,'n','Save or share {} highlight reels']);F.push(['etgl','Extras','One Goal','goals_done',[1,5,20],0,0,'n','Finish {} Exodus, Press, Rescue or Haven goals']);F.push(['etex','Extras','Exodus','goal_exodus',[1,5],0,0,'n','Lead {} exoduses']);F.push(['etpr','Extras','The Press','goal_press',[1,5],0,0,'n','Finish The Press {} times']);F.push(['etre','Extras','The Rescue','goal_rescue',[1,5],0,0,'n','Finish The Rescue {} times']);F.push(['etha','Extras','The Haven','goal_haven',[1,5],0,0,'n','Build {} havens']);F.push(['etsav','Extras','Safe Across','saved_people',[3,15,50],0,0,'n','Bring {} people to safety']);F.push(['etjd','Extras','Signs in the Sky','judgments_seen',[1,10],0,0,'n','Live through {} judgments']);F.push(['etpv','Extras','Providence','providence',[1,10],0,0,'n','Receive {} unexpected mercies']);
F.push(['etcp','Extras','Papers Please','checkpoints_passed',[1,10,50],0,0,'n','Get through {} Accord checkpoints']);F.push(['etavoid','Extras','Back Roads','checkpoints_avoided',[1,10,50],0,0,'n','Turn off before {} checkpoints']);F.push(['etsafe','Extras','The Sign of the Fish','safehouses_found',[1,5,20,50],0,0,'n','Find {} safe houses']);F.push(['etrest','Extras','Hidden Away','safehouse_rests',[1,10,50],0,0,'n','Hide out at a safe house {} times']);
F.push(['etwarn','Extras','A Voice in the Line','line_warnings',[1,10,50],0,0,'n','Warn people in line at a loyalty center {} times']);F.push(['etturn','Extras','Turned Away','line_turned',[1,10,50,200],0,0,'n','Help {} people walk away from the Mark']);F.push(['etcache','Extras','Daily Bread','caches_opened',[1,10,50,200],0,0,'n','Open {} supply caches']);
F.push(['etesc','Extras','Slipped Away','regime_escapes',[1,10,50],0,0,'n','Get away from {} regime pursuits']);


F.push(['gymperf','Extras','Good Form','perfect_reps',[10,100,500],0,0,'n','Do {} good reps at the gym']);
F.push(['testdr','Vehicles','Kicking Tires','test_drives',[1,5,25],0,0,'n','Take {} test drives']);
F.push(['phmenu','Extras','Pocket Computer','phone_menu',[1,50,500],0,0,'n','Open your phone {} times']);
F.push(['chats','Extras','Good Neighbor','chats',[1,25,100],0,0,'n','Chat with people {} times']);
F.push(['gosp','Extras','Sower','gospel_shared',[1,10,50,200],0,0,'n','Share the whole Gospel {} times']);
F.push(['gospq','Extras','Ready Answer','gospel_qs',[1,10,50],0,0,'n','Answer {} questions']);
F.push(['souls','Extras','Joy in Heaven','souls_saved',[1,3,10],0,0,'n','See {} people trust Christ']);
F.push(['gearsh','Vehicles','Shifting Up','gear_shifts',[1,25,250],0,0,'n','Shift up {} times']);
F.push(['gearpf','Vehicles','Smooth Shifter','gear_perfect',[1,20,100],0,0,'n','Make {} perfect shifts']);
F.push(['geartop','Vehicles','Top Gear','gear_top',[1,10,50],0,0,'n','Reach top gear {} times']);
F.push(['kicks','Vehicles','Kick Off','kicks',[1,25,100],0,0,'n','Kick start your scooter {} times']);
F.push(['outfitchg','World','Dressed for the Day','outfit_changes',[1,10,50],0,0,'n','Change what you wear {} times']);
F.push(['atmuse','World','ATM Regular','atm_uses',[1,10,50],0,0,'n','Use the ATM {} times']);
F.push(['cardpay','World','Tap to Pay','card_payments',[1,10,50],0,0,'n','Pay for a basket with your bank card {} times']); // v157
F.push(['monthblack','World','In the Black','months_black',[1,3,12],0,0,'n','Finish {} months with more income than spending']); // v157
F.push(['goalset','World','Setting a Goal','goal_set',[1,5,20],0,0,'n','Set a monthly giving goal {} times']);
F.push(['goalmet','World','Goal Reached','goal_met',[1,3,12],0,0,'n','Reach your monthly giving goal {} times']);
F.push(['cbmode','World','Colors for Everyone','cb_toggles',[1,5],0,0,'n','Switch the colorblind palette {} times']);
F.push(['nightin','World','Cozy Evening','night_in',[60,600,3600],0,0,'n','Spend {} seconds inside buildings at night']);
F.push(['wkgoal','Jobs','Goal Getter','job_goal',[1,5,20,50],0,0,'n','Meet your manager\u2019s shift goal {} times']);
F.push(['wkboss','Jobs','Team Player','job_boss',[1,10,40],0,0,'n','Talk with your manager {} times on shift']);
F.push(['wkphone','Jobs','Phone Duty','job_t_phone',[1,10,50],0,0,'n','Handle {} phone calls on shift']);
F.push(['wktrash','Jobs','Taking Out the Trash','job_t_trash',[1,10,50],0,0,'n','Take out the trash {} times on shift']);
F.push(['wkcash','Jobs','Cash Counter','job_t_cash',[1,10,50],0,0,'n','Count the cash drawer {} times on shift']);
F.push(['wkrush','Jobs','Rush Hour Pro','job_t_rush',[1,10,50],0,0,'n','Finish {} rush orders on shift']);
F.push(['wkcomp','Jobs','Customer Whisperer','job_t_complaint',[1,10,50],0,0,'n','Win back {} unhappy customers on shift']);
F.push(['wkinv','Jobs','Inventory Pro','job_t_inventory',[1,10,50],0,0,'n','Finish {} inventory counts on shift']);
F.push(['wkdep','Jobs','Bank Run','job_t_deposit',[1,10,50],0,0,'n','Get {} bank deposits ready on shift']);
F.push(['wkpap','Jobs','Paper Pusher','job_t_paper',[1,10,50],0,0,'n','Finish {} rounds of paperwork on shift']);
F.push(['bizown','Business','Owner','biz_own',[1,2,3,4,6,8,10,15,25],0,0,'n','Own {} businesses at once']);
F.push(['bizinc','Business','Profit Maker','biz_income',[1000,5000,20000,50000,100000,250000,500000,1000000],0,0,'n','Collect ${} in business profit']);
F.push(['bizup','Business','Upgrader','biz_up',[1,5,10,25],0,0,'n','Buy {} business upgrades']);
F.push(['bizhire','Business','Hiring Manager','biz_hire',[1,5,15,40],0,0,'n','Hire {} workers']);
F.push(['bizlvl','Business','Rising Brand','biz_lvl',[2,4,6,8,10],0,0,'n','Grow a business to level {}']);
F.push(['bizevt','Business','Problem Solver','biz_evt',[1,5,15,40],0,0,'n','Handle {} business events']);
F.push(['bizmkt','Business','Ad Campaign','biz_mkt',[1,5,15],0,0,'n','Run {} marketing campaigns']);
F.push(['bizrep','Business','Beloved Local','biz_rep',[75,90,100],0,0,'n','Reach {} reputation at a business']);
F.push(['bizsell','Business','Smart Exit','biz_sell',[1,3],0,0,'n','Sell {} businesses']);
F.push(['gpsuse','World','Navigator','gps_uses',[1,5,20,50],0,0,'n','Start the GPS {} times']);
F.push(['gpsfav','World','Bookmarked','gps_fav',[1,3,8],0,0,'n','Save {} places in the GPS']);
F.push(['gpsname','World','Ask Around','gps_name',[1,5,20],0,0,'n','Find {} places by searching their name in the GPS']);
F.push(['gpsarr','World','Right on Time','gps_arrive',[1,10,30,100],0,0,'n','Arrive at {} GPS destinations']);
F.push(['dinein','World','Pull Up a Chair','dinein_meals',[1,10,50,200],0,0,'n','Eat {} meals sitting at a restaurant table']);F.push(['eatout','World','Eating Out','restaurant_spent',[10,100,500,2000],0,0,'n','Spend ${} at restaurants']);F.push(['chains','World','Chain Taster','chains_tried',[1,5,10,20,30],0,0,'n','Eat at {} different restaurant chains']);
F.push(['rusual','World','Regular','usual_orders',[1,10,50,200],0,0,'n','Order your usual at a restaurant {} times']);F.push(['rkids','World','Little Appetite','kids_meals',[1,10,50],0,0,'n','Order {} kids meals']);F.push(['rcoup','World','Coupon Clipper','coupons_used',[1,7,30,100],0,0,'n','Use {} daily restaurant coupons']);F.push(['rgive','World','Pay It Forward','meals_given',[1,5,20,100],0,0,'n','Buy {} meals for people in need at restaurants']);F.push(['combo','World','Make It a Combo','combos_bought',[1,10,50],0,0,'n','Order {} combo deals']);F.push(['tidy','World','Tidy Table','trays_cleared',[1,10,50],0,0,'n','Throw away your tray {} times']);F.push(['tipper','World','Generous Tipper','tips_given',[5,50,250],0,0,'n','Tip ${} to restaurant staff']);
F.push(['newlook','World','New Look','look_changes',[1,10,50],0,0,'n','Change your look {} times']);F.push(['fashion','World','Fashion Show','looks_tried',[5,12,24],0,0,'n','Try {} different hairstyles, tops and bottoms']);F.push(['pneat','World','Neat Parker','neat_parks',[1,10,50,200],0,0,'n','Park neatly in a marked bay {} times']);F.push(['pfee','World','Fair Fee','lot_fees',[1,10,50],0,0,'n','Pay to park in a paid lot {} times']);
F.push(['grace','World','Grateful Heart','graces_said',[1,10,50],0,0,'n','Say grace {} times before a meal']);F.push(['togo','World','To Go','takeaway_orders',[1,10,50],0,0,'n','Order {} meals to go']);
F.push(['meta','Collector','Collector','ach',[5,10,25,50,75,100,150,200,250,300,400,500,600,700,800,900,950,990,999,1050,1100,1125],0,0,'n','Unlock {} other achievements']);
// v113: every achievement pays cash by difficulty: $25 at the first tier, +17% per tier (about $2,300 at tier 30), capped at $6,000. Short families (5 tiers or fewer, mostly one-off goals) count each tier as harder; the 7 Wonders pay $500.
const payFor=(i,cnt,id)=>{if(id==='wonder0')return 500;const e=cnt<=5?i*4+3:i;let v=Math.min(2500,25*Math.pow(1.12,e));return v<100?Math.round(v/5)*5:v<1000?Math.round(v/10)*10:Math.round(v/50)*50};
const L=[];F.forEach(([id,g,title,stat,a,b,n,f,t])=>{const arr=Array.isArray(a)?a:geoR(a,b,n);arr.forEach((v,i)=>L.push({id:id+i,g,n:title+' · '+rank(i),d:t.replace('{}',fm[f](v)),s:stat,t:v,f,r:payFor(i,arr.length,id+i)}))});
return {L,fm}})();
(()=>{const LIST=ACH_DEFS.L,fm=ACH_DEFS.fm,ID={};LIST.forEach(a=>ID[a.id]=a);
 const SK=['places','regions','churchD','players','days','wonders','langs'];let pend=0,ready=false,owner='',U=new Set(),S={},SETS={},dirty=false,rdirty=false,lastRemote=0,lx0=null,lz0=null,acc=0,lastPlace='',lastCh=null,sessS=0,queue=[],toastBusy=false,fil='all',grp='all',q='',shown=100;
 SK.forEach(k=>SETS[k]=new Set());
 const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)},
 add=(k,v)=>{if(!k||!(v>0))return;S[k]=(S[k]||0)+v;dirty=rdirty=true},mx=(k,v)=>{if(v>(S[k]||0)){S[k]=v;dirty=rdirty=true}},
 addSet=(n,key)=>{const st=SETS[n],k=n==='days'?key:hash(String(key));if(!st.has(k)&&st.size<4000){st.add(k);S[n]=st.size;dirty=rdirty=true}},
 val=s=>s==='ach'?U.size:(S[s]||0),
 pack=()=>({v:1,u:[...U],s:S,sets:Object.fromEntries(SK.map(k=>[k,[...SETS[k]]]))});
 function merge(p){if(!p||typeof p!=='object')return;(Array.isArray(p.u)?p.u:[]).forEach(id=>{if(ID[id])U.add(id)});
  for(const k in(p.s||{})){const v=+p.s[k];if(/^[A-Za-z0-9_]{1,24}$/.test(k)&&isFinite(v)&&v>(S[k]||0))S[k]=v}
  SK.forEach(k=>{((p.sets&&Array.isArray(p.sets[k]))?p.sets[k]:[]).forEach(x=>{if(typeof x==='string'&&x.length<16&&SETS[k].size<4000)SETS[k].add(x)});S[k]=Math.max(S[k]||0,SETS[k].size)})}
 function saveLocal(){try{localStorage.setItem('gc_ach_'+owner,JSON.stringify(pack()))}catch(e){}dirty=false}
 function saveRemote(force){if(!ready||!rdirty||typeof acct==='undefined'||!acct||!mpClient||owner!=='u'+acct.id)return Promise.resolve();const n=Date.now();if(!force&&n-lastRemote<20000)return Promise.resolve();lastRemote=n;rdirty=false;try{return Promise.resolve(mpClient.from('profiles').upsert({id:acct.id,username:acct.name||'Missionary',progress:pack(),updated_at:new Date().toISOString()},{onConflict:'id'})).then(r=>{if(r&&r.error){rdirty=true;console.warn('[achievements] sync failed',r.error.message)}}).catch(()=>{rdirty=true})}catch(e){return Promise.resolve()}}
 window.achSyncNow=()=>{if(!ready)return Promise.resolve();saveLocal();return saveRemote(true)};
 // ---- UI ----
 const css=document.createElement('style');css.textContent='#achBar{position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);z-index:6;width:min(250px,48vw);background:#101820d9;border:1px solid #ffffff55;border-radius:10px;padding:5px 9px;color:#fff;font:700 11px system-ui;cursor:pointer;display:none;user-select:none}#achBar i{display:block;height:6px;border-radius:4px;background:#ffffff26;margin-top:4px;overflow:hidden}#achBar b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd447,#ff9f1c);border-radius:4px;transition:width .4s}#achPanel{position:fixed;inset:0;z-index:45;background:#000000b8;display:none;align-items:center;justify-content:center;padding:10px;box-sizing:border-box}#achCard{width:min(580px,100%);height:min(88vh,760px);background:#101b19;border:2px solid #8fc7a1;border-radius:14px;padding:14px;box-sizing:border-box;display:flex;flex-direction:column;color:#fff;font:14px system-ui}#achCard button,#achCard select,#achCard input{background:#0f1d19;color:#fff;border:1px solid #8fc7a1;border-radius:8px;padding:7px 9px;font:inherit;font-size:12px}#achCard button.on{background:#35664d}#achList{flex:1;overflow:auto;margin-top:8px;touch-action:pan-y}.achI{display:flex;gap:9px;padding:8px;border-radius:9px;margin-bottom:5px;background:#ffffff0d;align-items:flex-start}.achI.ok{background:#35664d66}.achI small{display:block;opacity:.8;font-size:11px;margin-top:2px}.achI .pb{height:4px;background:#ffffff26;border-radius:3px;margin-top:4px;overflow:hidden}.achI .pb u{display:block;height:100%;background:#ffd447}#achToast{position:fixed;top:calc(env(safe-area-inset-top,0px) + 52px);left:50%;transform:translate(-50%,-20px);z-index:46;background:#2b2108f2;border:2px solid #ffd447;border-radius:12px;padding:9px 14px;color:#fff;font:700 13px system-ui;text-align:center;max-width:min(360px,90vw);opacity:0;pointer-events:none;transition:opacity .3s,transform .3s}#achToast.show{opacity:1;transform:translate(-50%,0)}#achToast small{display:block;font-weight:500;opacity:.85;margin-top:2px}';document.head.appendChild(css);
 const bar=document.createElement('div');bar.id='achBar';bar.innerHTML='<span id="achTxt"></span><i><b id="achFill"></b></i>';document.body.appendChild(bar);
 const toast=document.createElement('div');toast.id='achToast';document.body.appendChild(toast);
 const pan=document.createElement('div');pan.id='achPanel';pan.innerHTML='<div id="achCard"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">🏆 Achievements</b><button type="button" id="achX">Close</button></div><div id="achSum" style="margin-top:6px;font-size:12px"></div><div class="pbw" style="height:8px;background:#ffffff26;border-radius:5px;margin:5px 0 8px;overflow:hidden"><b id="achFill2" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd447,#ff9f1c)"></b></div><div style="display:flex;gap:5px;flex-wrap:wrap"><button type="button" data-f="all" class="on">All</button><button type="button" data-f="got">Unlocked</button><button type="button" data-f="todo">Locked</button><select id="achGrp"></select><input id="achQ" placeholder="Search" style="flex:1;min-width:90px"></div><div id="achList"></div></div>';document.body.appendChild(pan);
 const gs=['all',...new Set(LIST.map(a=>a.g))];$('achGrp').innerHTML=gs.map(g=>'<option value="'+g+'">'+(g==='all'?'All categories':g)+'</option>').join('');
 const pct=()=>(U.size/LIST.length*100);
 function paint(){const t=U.size+' / '+LIST.length;$('achTxt').textContent='🏆 '+t+' achievements';$('achFill').style.width=pct()+'%';$('achFill2').style.width=pct()+'%';$('achSum').textContent=t+' unlocked ('+pct().toFixed(1)+'%) · $'+Math.floor(S.ach_income||0).toLocaleString()+' earned from achievements'}
 function render(){const l=LIST.filter(a=>(grp==='all'||a.g===grp)&&(fil==='all'||(fil==='got')===U.has(a.id))&&(!q||(a.n+' '+a.d).toLowerCase().includes(q))),h=l.slice(0,shown).map(a=>{const ok=U.has(a.id),v=Math.min(val(a.s),a.t);return'<div class="achI'+(ok?' ok':'')+'"><div style="font-size:20px">'+(ok?'🏆':'🔒')+'</div><div style="flex:1;min-width:0"><b>'+a.n+'</b><small>'+a.d+' · 💵 $'+a.r.toLocaleString()+(ok?' earned':'')+'</small>'+(ok?'':'<small>'+fm[a.f](Math.floor(v))+' / '+fm[a.f](a.t)+'</small><div class="pb"><u style="width:'+(v/a.t*100)+'%"></u></div>')+'</div></div>'}).join('');
  $('achList').innerHTML=h+(l.length>shown?'<button type="button" id="achMore" style="width:100%;margin-top:4px">Show more ('+(l.length-shown)+' left)</button>':'')+(l.length?'':'<div style="opacity:.7;padding:14px;text-align:center">Nothing here.</div>');const m=$('achMore');if(m)m.onclick=()=>{shown+=150;const sc_=$('achList').scrollTop;render();$('achList').scrollTop=sc_}}
 const openP=()=>{pan.style.display='flex';shown=100;paint();render()},closeP=()=>pan.style.display='none';
 bar.onclick=openP;$('achX').onclick=closeP;pan.addEventListener('click',e=>{if(e.target===pan)closeP()});addEventListener('keydown',e=>{if(e.code==='Escape'&&pan.style.display==='flex')closeP()});
 pan.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{fil=b.dataset.f;pan.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));shown=100;render()});
 $('achGrp').onchange=e=>{grp=e.target.value;shown=100;render()};$('achQ').oninput=e=>{q=e.target.value.trim().toLowerCase();shown=100;render()};
 function phoneOpen(){try{const m=document.getElementById('menuPop');return !!m&&m.style.display==='flex'}catch(e){return false}}   // v338: toasts wait while the phone is open, so they never cover its search
 function nextToast(){if(toastBusy||!queue.length||phoneOpen())return;toastBusy=true;try{gcSfx('ach')}catch(e){};const t=queue.shift();toast.innerHTML=t;toast.classList.add('show');setTimeout(()=>{toast.classList.remove('show');setTimeout(()=>{toastBusy=false;nextToast()},350)},2600)}
 const BACKPAY=true; // v113: set to false to skip the one-time back pay for achievements unlocked before cash rewards existed
 // v335: in Story the wallet is the person's own money until the first task is done; achievement pay waits (pend keeps building) and arrives right after it
 function holdPay(){try{if(!(window.gcStory&&gcStory.story()))return false;if(window.gcOpening&&gcOpening.pending())return true;const o=window.gcOpening&&gcOpening.cur&&gcOpening.cur();return !!(o&&!o.stage&&(S.playS||0)<180)}catch(e){return false}}
 function flushPay(){if(pend>0&&typeof missionReward==='number'&&window.gcWalletFor===owner&&!holdPay()){const t=pend;pend=0;add('ach_income',t);try{missionReward=Math.max(0,missionReward+t);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();gcSfx('cash')}catch(e){}}}   // v120: was calling addMoney(), which only exists inside the jobs block, so achievement cash was never paid
 function backPay2(){if(S.ach_bp2||!U.size)return;S.ach_bp2=1;dirty=rdirty=true;let t=0;U.forEach(id=>{t+=(ID[id]&&ID[id].r)||0});t-=(S.ach_income||0);if(t>0){pend+=t;queue.push('\uD83D\uDCB0 Achievement pay fixed<small>Rewards you were owed: +$'+t.toLocaleString()+'</small>');nextToast()}}   // v120: one-time catch-up for rewards that were never paid
function backPay(){if(S.ach_bp)return;S.ach_bp=1;dirty=rdirty=true;if(!BACKPAY||!U.size)return;let t=0;U.forEach(id=>{t+=(ID[id]&&ID[id].r)||0});if(t>0){pend+=t;queue.push('💰 Achievement back pay<small>'+U.size+' earlier achievements: +$'+t.toLocaleString()+'</small>');nextToast()}}
 function check(){let again=true,n=0;const got=[];while(again&&n++<5){again=false;for(const a of LIST)if(!U.has(a.id)&&val(a.s)>=a.t){U.add(a.id);got.push(a);again=true}}
  if(got.length){dirty=rdirty=true;paint();if(pan.style.display==='flex')render();const tot=got.reduce((x,a)=>x+(a.r||0),0);pend+=tot;const hp=holdPay();if(got.length<=3)got.forEach(a=>queue.push('🏆 Achievement unlocked!<small>'+a.n+' — '+a.d+(hp?' · pay comes after your first task':' · +$'+a.r.toLocaleString())+''+'</small>'));else queue.push('🏆 '+got.length+' achievements unlocked!'+(hp?'':' +$'+tot.toLocaleString())+'<small>'+got[0].n+' and more'+(hp?' · pay comes after your first task':'')+'</small>');nextToast();saveLocal();saveRemote(false)}}
 // ---- start / tracking ----
 window.achInit=(o,remote)=>{if(ready&&owner===o)return;if(ready)saveLocal();owner=o;U=new Set();S={};SK.forEach(k=>SETS[k]=new Set());let loc=null;try{loc=JSON.parse(localStorage.getItem('gc_ach_'+o))}catch(e){}merge(loc);merge(remote);ready=true;lx0=null;sessS=0;lastPlace='';lastCh=null;bar.style.display='block';paint();dirty=rdirty=true;backPay();backPay2();check();saveLocal()};
 window.gcStat=k=>(S&&S[k])||0;window.gcSetN=k=>SETS[k]?SETS[k].size:0; // v62: read-only access for the journal
 window._ach=(n,a,b)=>{if(!ready)return;if(n==='tp')add('tp',1);else if(n==='mission'){add('mis',1);add('mis_'+a,1);add('reward',+b||0)}else if(n==='veh'){add('veh',1);add('veh_'+a,1)}else if(n==='dis'){add('dis',1);add('dis_'+a,1)}else if(n==='enter')add('enter',1);else if(n==='wonder')addSet('wonders',a);else if(n==='stat')add(String(a).slice(0,24),+b||1);else if(n==='max')mx(String(a).slice(0,24),+b||0);else if(n==='lang')addSet('langs',a);else if(n==='fling'||n==='crash'||n==='custom')add(n,1);check()};
 window._achT=dt=>{if(!ready)return;const pos=drv?drv.g.position:P.position;
  if(lx0!==null){const d=Math.hypot(pos.x-lx0,pos.z-lz0);if(d<60){if(!drv)add('walkM',d);else add({plane:'flyM',car:'carM',moto:'motoM',ski:'skiM'}[drv.t],d)}}lx0=pos.x;lz0=pos.z;
  add('playS',dt);sessS+=dt;mx('sessMax',Math.floor(sessS));if(isRun&&!drv)add('runS',dt);if(!drv&&inWater(pos.x,pos.z))add('swimS',dt);if(tod<5||tod>=21)add('nightS',dt);add('wx_'+wxKey,dt);if(mpConnected)add('mpS',dt);if(insideChurch)add('churchS',dt);
  if(drv){mx('top_'+drv.t,Math.round(Math.abs(drv.v)*3.6));if(drv.t==='plane'){mx('altMax',Math.round(pos.y));if(pos.y>1.5)add('flyS',dt)}}
  acc+=dt;if(acc<1)return;acc=0;flushPay();const ll=toLL(pos.x,pos.z);mx('north',Math.max(0,ll[0]));mx('south',Math.max(0,-ll[0]));
  if(placeName&&placeName!=='...'&&placeName!==lastPlace){lastPlace=placeName;addSet('places',placeName);const r=placeName.split(',').pop().trim();if(r)addSet('regions',r)}
  if(insideChurch){if(insideChurch!==lastCh){lastCh=insideChurch;add('churchTotal',1);const p=insideChurch;if(p.x0!==undefined){const c=toLL((p.x0+p.x1)/2,(p.z0+p.z1)/2);addSet('churchD',Math.round(c[0]*5000)+','+Math.round(c[1]*5000))}}}else lastCh=null;
  for(const id of remotePlayers.keys())addSet('players',id);addSet('days',new Date().toISOString().slice(0,10));check();if(dirty)saveLocal();saveRemote(false)};
 setInterval(()=>{if(queue.length&&!toastBusy)nextToast()},700);addEventListener('beforeunload',()=>{if(ready){saveLocal();saveRemote(true)}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready){saveLocal();saveRemote(true)}});
 ['skin','shirt','pants','hair'].forEach(k=>$(k+'Color').addEventListener('change',()=>achEvent('custom')));$('randomLook').addEventListener('click',()=>achEvent('custom'));
})();
;
