// ===== bundle-06.js: 5 game files joined in load order (24-sound-effects.js ... 28-gas-pumps.js). Each original file starts at its "#### file" line. =====

// #### 24-sound-effects.js
// ================= SOUND EFFECTS (v32) =================
// Everything is synthesized with WebAudio, so there are no audio files to host. Call gcSfx('name') from anywhere.
// Names: click step splash ding cash buzz door bell banner ach thunder crash knock fanfare lift touch dooropen bird cricket. Loops: vehicle engines, rain, wind, disaster rumble. v37 also adds ambient birds (day) and crickets (night). Toggle: Menu > Sound.
// Tuning: SVL (the three Effects volume levels), the SFX table (each sound is a few tone()/noise() calls) and the loop block at the bottom.
(()=>{
const SVL=[.2,.5,.85];let sv=1,on=true;try{on=localStorage.getItem('gc_sound')!=='off';const q=parseInt(localStorage.getItem('gc_sfxvol'),10);if(q>=0&&q<=2)sv=q}catch(e){}
const VOL_=()=>SVL[sv];
let ac=null,master=null,nb=null,eng=null,eng2=null,rain=null,rum=null,wnd=null,tir=null,ambT=3,pAir=false;
window.gcAudio=()=>ac?{ac,master}:null; // v195: lets 89-engine-sounds.js share this audio context and its volume
function ctx(){if(ac)return ac;try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=on?VOL_():0;master.connect(ac.destination);const n=ac.sampleRate*2;nb=ac.createBuffer(1,n,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;loops()}catch(e){ac=null}return ac}
const wake=()=>{const a=ctx();if(a&&a.state==='suspended')a.resume()};
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,wake,{passive:true}));
function tone(f,d,type,v,w,sl){const a=ctx();if(!a||!on)return;const t=a.currentTime+(w||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,sl),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.2,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
function noise(d,v,fq,type,w){const a=ctx();if(!a||!on)return;const t=a.currentTime+(w||0),s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;f.type=type||'lowpass';f.frequency.value=fq||1000;g.gain.setValueAtTime(v||.2,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+d+.05)}
const SFX={
 click:()=>tone(660,.05,'square',.05),
 lowbar:()=>{tone(440,.12,'triangle',.1);tone(330,.22,'triangle',.1,.13)},
 step:()=>noise(.07,.1,450+Math.random()*350),
 splash:()=>noise(.25,.16,1800,'bandpass'),
 ding:()=>{tone(880,.15,'sine',.16);tone(1320,.25,'sine',.13,.09)},
 cash:()=>{tone(1200,.08,'square',.07);tone(1800,.2,'square',.07,.07)},
 buzz:()=>tone(150,.3,'sawtooth',.13,0,90),
 door:()=>{noise(.12,.18,300);tone(120,.2,'sine',.14,.05,70)},
 bell:()=>{[523,659,784].forEach((f,i)=>{tone(f,1.5,'sine',.11,i*.03);tone(f*2.01,.8,'sine',.04,i*.03)})},
 banner:()=>{tone(523,.18,'triangle',.12);tone(659,.18,'triangle',.12,.12);tone(784,.3,'triangle',.12,.24)},
 ach:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.25,'triangle',.12,i*.09)),
 thunder:()=>noise(1.8,.5,200),
 crash:()=>{noise(.6,.22,700);tone(80,.5,'sawtooth',.12,0,30)},
 knock:()=>[0,.17,.34].forEach(w=>{noise(.07,.35,260,'lowpass',w);tone(150,.09,'sine',.22,w,90)}),
 fanfare:()=>[523,659,784,1047].forEach((f,i)=>{tone(f,.35,'triangle',.13,i*.12);tone(f*2,.25,'sine',.04,i*.12)}),
 lift:()=>{noise(1.6,.22,600,'bandpass');tone(90,1.4,'sawtooth',.1,0,260)},
 touch:()=>{tone(700,.12,'square',.05);noise(.18,.3,500);tone(70,.25,'sine',.2,0,40)},
 dooropen:()=>{noise(.25,.1,900,'bandpass');tone(220,.18,'sawtooth',.06,0,160);tone(140,.12,'sine',.12,.2,90)},
 bird:()=>{const f=2400+Math.random()*1800,n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++)tone(f,.09,'sine',.05,i*.13,f*(1.3+Math.random()*.4))},
 cricket:()=>{for(let i=0;i<3;i++)tone(4300,.05,'sine',.025,i*.07)},
 siren:()=>{const v=.045*(window.gcSirV||1);tone(700,.4,'sine',v,0,980);tone(980,.4,'sine',v,.4,700)},
 // v109 animal sounds: volume follows window.gcAniV (0..1, set by the wildlife code from the distance)
 chirp:()=>{const v=.05*(window.gcAniV||1),f=2200+Math.random()*1800,n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++)tone(f*(1+i*.06),.08,'sine',v,i*.11,f*(1.25+Math.random()*.3))},
 hoof:()=>{const v=(window.gcAniV||1);for(let i=0;i<5;i++)noise(.05,.3*v,240+Math.random()*140,'lowpass',i*.1)},
 howl:()=>{const v=.07*(window.gcAniV||1);tone(330,1.5,'sine',v,0,540);tone(540,1.3,'sine',v*.8,1.4,340);tone(660,1.5,'sine',v*.25,0,1080)},
 grunt:()=>{const v=.13*(window.gcAniV||1);tone(110,.18,'sawtooth',v,0,80);tone(90,.22,'sawtooth',v*.8,.2,65)},
 squeak:()=>{const v=.035*(window.gcAniV||1);tone(1800,.07,'square',v,0,2700);tone(2400,.06,'square',v,.1,1900)},
 shell:()=>{tone(1500,.12,'sine',.07);tone(2000,.2,'sine',.05,.07)},
 wave:()=>noise(1.2,.12,650,'lowpass')};
window.gcSfx=n=>{try{wake();if(on&&SFX[n])SFX[n]()}catch(e){}};
// v37: call when someone opens their door to you (plays the door sound and counts toward Welcome Mat)
window.gcDoorOpened=()=>{try{gcSfx('dooropen');achEvent('stat','doors_opened',1)}catch(e){}};
const SVN=['LOW','MEDIUM','HIGH'],svLabel=()=>{const b=document.querySelector('[data-a=sfxvol]');if(b)b.textContent='\uD83D\uDD0A Effects volume: '+SVN[sv]};
window.gcSfxVol=()=>{sv=(sv+1)%3;try{localStorage.setItem('gc_sfxvol',String(sv))}catch(e){}if(ac&&master)master.gain.value=on?VOL_():0;svLabel();try{achEvent('stat','sfx_vol',1)}catch(e){}if(on)SFX.ding()};
svLabel();
window.gcSoundToggle=()=>{on=!on;try{localStorage.setItem('gc_sound',on?'on':'off')}catch(e){}if(ac&&master)master.gain.value=on?VOL_():0;const b=document.querySelector('[data-a=sound]');if(b)b.textContent=on?'🔊 Sound: ON':'🔇 Sound: OFF';if(on)SFX.ding()};
{const b=document.querySelector('[data-a=sound]');if(b)b.textContent=on?'🔊 Sound: ON':'🔇 Sound: OFF'}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))gcSfx('click')},true);
// ---- loops: vehicle engine and rain ----
function loops(){
 const eo=ac.createOscillator(),ef=ac.createBiquadFilter(),eg=ac.createGain();eo.type='sawtooth';eo.frequency.value=50;ef.type='lowpass';ef.frequency.value=400;eg.gain.value=0;eo.connect(ef);ef.connect(eg);eg.connect(master);eo.start();eng={o:eo,f:ef,g:eg};
 const rs=ac.createBufferSource(),rf=ac.createBiquadFilter(),rg=ac.createGain();rs.buffer=nb;rs.loop=true;rf.type='highpass';rf.frequency.value=1400;rg.gain.value=0;rs.connect(rf);rf.connect(rg);rg.connect(master);rs.start();rain={g:rg};
 const us=ac.createBufferSource(),uf=ac.createBiquadFilter(),ug=ac.createGain();us.buffer=nb;us.loop=true;us.playbackRate.value=.5;uf.type='lowpass';uf.frequency.value=110;ug.gain.value=0;us.connect(uf);uf.connect(ug);ug.connect(master);us.start();rum={g:ug,f:uf};
 const ws=ac.createBufferSource(),wf=ac.createBiquadFilter(),wg=ac.createGain();ws.buffer=nb;ws.loop=true;ws.playbackRate.value=.8;wf.type='bandpass';wf.frequency.value=400;wf.Q.value=.6;wg.gain.value=0;ws.connect(wf);wf.connect(wg);wg.connect(master);ws.start();wnd={g:wg,f:wf};
 const ts=ac.createBufferSource(),tf=ac.createBiquadFilter(),tg=ac.createGain();ts.buffer=nb;ts.loop=true;ts.playbackRate.value=.9;tf.type='bandpass';tf.frequency.value=700;tf.Q.value=.8;tg.gain.value=0;ts.connect(tf);tf.connect(tg);tg.connect(master);ts.start();tir={g:tg,f:tf};
 const o2=ac.createOscillator(),f2=ac.createBiquadFilter(),g2=ac.createGain();o2.type='sawtooth';o2.frequency.value=50;f2.type='lowpass';f2.frequency.value=400;g2.gain.value=0;o2.connect(f2);f2.connect(g2);g2.connect(master);o2.start();eng2={o:o2,f:f2,g:g2}}
let lx=0,lz=0,stepT=0,lf=0;
setInterval(()=>{try{if(!ac||typeof P==='undefined')return;const t=ac.currentTime,quiet=(typeof paused!=='undefined'&&paused)||(typeof over!=='undefined'&&over);
 const dx=P.position.x-lx,dz=P.position.z-lz;lx=P.position.x;lz=P.position.z;const spd=Math.hypot(dx,dz)/.1;
 if(!on||quiet){eng.g.gain.setTargetAtTime(0,t,.1);rain.g.gain.setTargetAtTime(0,t,.2);rum.g.gain.setTargetAtTime(0,t,.2);wnd.g.gain.setTargetAtTime(0,t,.2);tir.g.gain.setTargetAtTime(0,t,.2);if(eng2)eng2.g.gain.setTargetAtTime(0,t,.2);return}
 if(typeof drv!=='undefined'&&drv){const k=Math.abs(drv.v||0)*3.6,pl=drv.t==='plane';const rpm=window.gcRpm?gcRpm(drv):null;eng.o.frequency.setTargetAtTime(pl?70+k*.25:rpm!=null?40+rpm*75+drv.gr*6:42+k*1.4,t,.08);eng.f.frequency.setTargetAtTime(pl?700:300+k*8,t,.1);eng.g.gain.setTargetAtTime((pl?.5:window.gcEngineNew?0:drv.t==='bike'?0:drv.t==='scoot'?.03:.14)*(.05+Math.min(.1,k/600)),t,.1)}
 else{eng.g.gain.setTargetAtTime(0,t,.1);if(spd>1.2&&spd<20){stepT-=.1;if(stepT<=0){stepT=spd>6?.28:.45;SFX[(typeof inWater==='function'&&inWater(P.position.x,P.position.z))?'splash':'step']()}}else stepT=0}
 const r=(typeof wxCur!=='undefined'?wxCur.rain:0)*(window.HIN?.25:1);rain.g.gain.setTargetAtTime(Math.min(.18,r*.2),t,.4);
 // ---- v61: other players' engines: the nearest driven vehicle within 90 m (planes 450 m) is heard, louder when closer ----
 try{let bk=0,bf=50,bq=300;if(eng2&&typeof remotePlayers!=='undefined'&&!window.HIN){for(const [,r] of remotePlayers){const v=r.data&&r.data.veh,sm=r.sm;if(!v||!sm)continue;const d=Math.hypot(sm.x-P.position.x,sm.z-P.position.z),pl=v.t==='plane',R=pl?450:90;if(d>=R)continue;const k=Math.abs(+v.v||0)*3.6,g=(pl?.5:.14)*(.03+Math.min(.07,k/800))*Math.pow(1-d/R,1.5);if(g>bk){bk=g;bf=pl?70+k*.25:42+k*1.4;bq=pl?700:300+k*8}}
  eng2.g.gain.setTargetAtTime(bk,t,.15);eng2.o.frequency.setTargetAtTime(bf,t,.1);eng2.f.frequency.setTargetAtTime(bq,t,.12)}}catch(e){}
 // ---- v37: wind, disaster rumble, ambient birds and crickets, plane takeoff and landing ----
 {const inH=!!window.HIN,wc=(typeof wxCur!=='undefined')?wxCur:null,dv=(typeof drv!=='undefined')?drv:null,pl=!!(dv&&dv.t==='plane'),ds=(typeof dis!=='undefined')?dis:null,sp=dv?Math.abs(dv.v||0)*3.6:spd*3.6;
  let wg=.01+(wc?(wc.storm||0)*.07+(wc.snow||0)*.03+(wc.cloud||0)*.01:0)+Math.min(.07,sp/1400)+(pl?Math.min(.05,(dv.g.position.y||0)/2400):0);
  if(ds&&ds.type==='blizzard')wg+=.06*Math.min(1,ds.t/3);
  {const ok=dv&&(dv.t==='car'||dv.t==='moto')&&!inH&&!(typeof inWater==='function'&&inWater(P.position.x,P.position.z)),k=ok?Math.abs(dv.v||0)*3.6:0,wet=wc?Math.min(1,(wc.rain||0)):0;
   tir.g.gain.setTargetAtTime(ok&&k>8?Math.min(.03,(k-8)/4000)*(1+wet*.6):0,t,.15);tir.f.frequency.setTargetAtTime(500+Math.min(900,k*5)+wet*250,t,.2)}
  wnd.g.gain.setTargetAtTime(Math.min(.2,inH?wg*.15:wg),t,.5);wnd.f.frequency.setTargetAtTime(350+Math.min(900,sp*6)+(wc?(wc.storm||0)*400:0),t,.5);
  let ru=0,rf=100;
  if(ds&&!inH){
   if(ds.type==='quake'&&typeof shake!=='undefined'){ru=Math.min(.32,shake*.9);rf=90}
   else if(ds.type==='tornado'&&ds.x!==undefined){const dd=Math.hypot(P.position.x-ds.x,P.position.z-ds.z);if(dd<260){const q=Math.pow(1-dd/260,1.2);ru=.35*q;rf=80+q*140}}
   else if(ds.type==='fire'&&typeof fireL!=='undefined'){const dd=Math.hypot(P.position.x-fireL.position.x,P.position.z-fireL.position.z);if(dd<70&&Math.random()<.5)noise(.06,.1*(1-dd/70),2500,'highpass')}}
  rum.g.gain.setTargetAtTime(ru,t,.3);rum.f.frequency.setTargetAtTime(rf,t,.3);
  if(pl){const air=agl(dv)>1.5;if(air&&!pAir){SFX.lift();try{achEvent('stat','takeoffs',1)}catch(e){}}else if(!air&&pAir){SFX.touch();try{achEvent('stat','landings',1)}catch(e){}}pAir=air}else pAir=false;
  if((ambT-=.1)<=0){ambT=1.2+Math.random()*3;const calm=!inH&&!ds&&(!wc||((wc.rain||0)<.3&&(wc.storm||0)<.2&&(wc.snow||0)<.2))&&sp<30&&!(typeof inWater==='function'&&inWater(P.position.x,P.position.z));
   if(calm){if(tod>=5.5&&tod<19){ambT=1.5+Math.random()*5;SFX.bird();try{achEvent('stat','bird_chirps',1)}catch(e){}}else if(tod>=20||tod<5){ambT=.8+Math.random()*1.8;SFX.cricket();try{achEvent('stat','cricket_chirps',1)}catch(e){}}}}}
 if(typeof flash!=='undefined'){if(flash>.9&&lf<=.9)setTimeout(()=>gcSfx('thunder'),500+Math.random()*1500);lf=flash}
}catch(e){}},100);
})();
;

// #### 25-background-music.js
// ================= BACKGROUND MUSIC (v33) =================
// Put your music in the music/ folder and list the file names in MUSIC. Several tracks play one after another and loop;
// v37 ducking: the music dips while NPCs talk or the mission desk is open (see duck in vol()). A single long file just loops. It streams (never fully loaded into memory), starts after your first tap, pauses when the tab is hidden,
// and starts a long file at a random spot so it isn't always the same opening. Menu > Music (on/off) and Music volume (cycles about 7/16/30%, soft fade-in).
(()=>{
const MUSIC=['music/chill-piano.mp3'];
const LEVELS=[.035,.08,.16];let on=true,lv=0,a=null,idx=0,failed=0,started=false,first=true,fade=0,duck=1;
try{on=localStorage.getItem('gc_music')!=='off';{const q=parseInt(localStorage.getItem('gc_musicvol'),10);if(q>=0&&q<=2)lv=q}}catch(e){}
const labels=()=>{const m=document.querySelector('[data-a=music]'),v=document.querySelector('[data-a=musicvol]');if(m)m.textContent=on?'🎵 Music: ON':'🎶 Music: OFF';if(v)v.textContent='🔉 Music volume: '+['LOW','MEDIUM','HIGH'][lv]};
function vol(){if(a)a.volume=Math.min(1,LEVELS[lv]*(window.HIN?.6:1)*fade*duck)}
// v37: music ducks to about 30% while an NPC speaks (a quoted line in the message box) or the mission desk is open, then eases back
setInterval(()=>{const m=document.getElementById('msg'),pn=document.getElementById('missionPanel'),talk=!!(m&&/[\u201C\u201D"]/.test(m.textContent||''))||!!(pn&&pn.style.display==='block'),tg=talk?.3:1;if(Math.abs(duck-tg)>.01){duck+=(tg-duck)*.3;vol()}},100);
setInterval(()=>{if(fade<1){fade=Math.min(1,fade+.04);vol()}},120);
function load(){a=new Audio();a.preload='auto';a.loop=MUSIC.length===1;vol();
 a.addEventListener('playing',()=>{if(fade>=1&&a.currentTime<1){fade=0;vol()}});
 a.addEventListener('ended',()=>{idx=(idx+1)%MUSIC.length;a.src=MUSIC[idx];play()});
 a.addEventListener('loadedmetadata',()=>{if(first&&a.duration>600){first=false;try{a.currentTime=Math.random()*(a.duration-300)}catch(e){}}});
 a.addEventListener('error',()=>{failed++;if(failed>=MUSIC.length){on=false;try{console.warn('[music] could not load',MUSIC)}catch(e){}return}idx=(idx+1)%MUSIC.length;a.src=MUSIC[idx];play()});
 a.src=MUSIC[0]}
function play(){if(!on||!a)return;const p=a.play();if(p&&p.catch)p.catch(()=>{started=false})}
function start(){if(started||!on||!MUSIC.length)return;started=true;if(!a)load();play()}
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,start,{passive:true}));
document.addEventListener('visibilitychange',()=>{if(!a)return;if(document.hidden)a.pause();else if(on&&started)play()});
window.gcMusicToggle=()=>{on=!on;try{localStorage.setItem('gc_music',on?'on':'off')}catch(e){}if(on){failed=0;started=false;start()}else if(a)a.pause();labels()};
window.gcMusicVol=()=>{lv=(lv+1)%3;try{localStorage.setItem('gc_musicvol',String(lv))}catch(e){}vol();labels()};
setInterval(vol,1000);labels();
})();
;

// #### 26-join-church.js
// ================= JOIN A CHURCH (v42) =================
// Walk up to any real mapped church and tap JOIN. Members can give an offering and are counted as present when they are
// near the church during Sunday 10:00-11:30 or Wednesday 19:00-20:30 on the game clock. Saved per account (gc_member_<id>), which the cloud save copies to the profile.
(()=>{
const RANGE=30,ATTEND=55,OFFER=25;
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const mkey=()=>'gc_member_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
let M={c:{},w:{}},loaded='';
function load(){const k=mkey();if(k===loaded)return;loaded=k;let d=null;try{d=JSON.parse(localStorage.getItem(k))}catch(e){}M={c:(d&&d.c)||{},w:(d&&d.w)||{}}}
function save(){try{localStorage.setItem(mkey(),JSON.stringify(M))}catch(e){}try{if(window.gcCloudSave)window.gcCloudSave()}catch(e){}}
function cid(c){const q=toLL(c.x,c.z);return Math.round(q[0]*5000)+','+Math.round(q[1]*5000)}
function nearest(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const c of ch.churches||[]){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;b=c}}});return b}
const funds=()=>Math.floor(missionReward);
function spend(a){missionReward=Math.max(0,missionReward-a);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
const pan=document.createElement('div');pan.id='chPanel';pan.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 144px);z-index:5;flex-direction:column;gap:6px;align-items:flex-end';
const bs='color:#fff;border:2px solid #fff;border-radius:9px;padding:8px 12px;font-weight:800;font-size:13px;max-width:62vw';
const b1=document.createElement('button'),b2=document.createElement('button');b1.style.cssText=bs+';background:#5a3b7a';b2.style.cssText=bs+';background:#444;font-size:11px;padding:5px 9px;font-weight:700';
pan.appendChild(b1);pan.appendChild(b2);document.getElementById('actStack').appendChild(pan);
let cur=null,mem=false;
function refresh(){load();let show=false;
 if(!paused&&!over&&!drv&&!window.HIN){const c=nearest(RANGE);if(c){cur=c;mem=!!M.c[cid(c)];show=true;const nm=String(c.name||'Local church').slice(0,22);
  const t1=mem?'\uD83D\uDE4F GIVE $'+OFFER+' OFFERING \u00B7 '+nm:'\u26EA JOIN '+nm.toUpperCase();if(b1.textContent!==t1)b1.textContent=t1;
  const t2='Leave this church';if(b2.textContent!==t2)b2.textContent=t2;b2.style.display=mem?'block':'none'}}
 pan.style.display='none'}
setInterval(()=>{try{refresh()}catch(e){}},400);
b1.onclick=()=>{if(!cur)return;load();const k=cid(cur),nm=cur.name||'Local church';
 if(!M.c[k]){M.c[k]={n:nm,t:Date.now(),g:0};save();ae('stat','churches_joined',1);banner('WELCOME!','You joined '+nm+'. Come Sunday at 10:00 AM or Wednesday at 7:00 PM and give an offering any time',5000);return}
 if(funds()<OFFER){say('You need $'+OFFER+' in your wallet to give an offering');return}
 spend(OFFER);M.c[k].g=(M.c[k].g||0)+OFFER;save();ae('stat','offerings_given',1);try{window.gcGiveLog&&gcGiveLog(OFFER)}catch(e){}try{gcSfx('cash')}catch(e){};say('You gave $'+OFFER+' to '+nm+'. Thank you!')};
window.gcChurchMenuState=()=>{load();const c=nearest(ATTEND);if(!c)return null;cur=c;mem=!!M.c[cid(c)];return{nm:String(c.name||'Local church').slice(0,30),mem,offer:OFFER}};window.gcChurchJoinClick=()=>b1.onclick();window.gcChurchLeaveClick=()=>b2.onclick();
window.gcChurchCount=()=>{load();return Object.keys(M.c).length};
window.gcChurchGive=amt=>{load();const ks=Object.keys(M.c);if(!ks.length||!(amt>0))return 0;const each=Math.floor(amt/ks.length);ks.forEach((k,i)=>{M.c[k].g=(M.c[k].g||0)+each+(i===0?amt-each*ks.length:0)});save();return ks.length};
b2.onclick=()=>{if(!cur)return;load();const k=cid(cur);if(!M.c[k])return;if(!true)return;delete M.c[k];save();say('You left the church')};
// attendance: once per service per day while you are near a church you joined
setInterval(()=>{try{load();if(paused||over||window.HIN||!window.gcDateInfo)return;const I=gcDateInfo();let sv=null;
 if(I.wd===0&&tod>=10&&tod<11.5)sv='S';else if(I.wd===3&&tod>=19&&tod<20.5)sv='W';if(!sv)return;
 const dk=I.y+'-'+I.m+'-'+I.d+sv;const c=nearest(ATTEND);if(!c)return;const k=cid(c);if(!M.c[k]||M.w[k]===dk)return;
 M.w[k]=dk;save();ae('stat','worship_attended',1);banner(sv==='S'?'SUNDAY SERVICE':'WEDNESDAY SERVICE','You attended '+(c.name||'church')+' as a member',4500)}catch(e){}},3000);
})();
;

// #### 27-grocery-stores.js
// ================= GROCERY STORES (v47): walk inside, buy food and water, eat and drink from your pack =================
// Press E at the door of any grocery store, convenience store, gas station or bank to go in, walk to a shelf, cooler or the checkout and press E to shop.
// Tuning: HOURS (opening hours per building type on the game clock, same as the jobs block), ITEMS (name, price, food and water restored, department),
// DECAY_* (minutes of play for a full bar to run empty), PENALTY (walk speed multiplier when a bar is empty).
// Pack and needs are saved per account or guest in localStorage (gc_pack_..., gc_needs_...) and synced for accounts.
(()=>{
const $=id=>document.getElementById(id);
const SX=-30000,SZ=-37000,H=3.6,RANGE=4.5,HOURS={groc:[7,22],conv:[7,22],fuel:[6,23],bank:[9,17]};
let kind='groc',W=20,D=14,HW=10,HD=7;
const setDims=k=>{kind=k;W=k==='groc'?20:k==='bank'?14:12;D=k==='groc'?14:k==='bank'?10:9;HW=W/2;HD=D/2};
const DECAY_FOOD=150,DECAY_WATER=100,DECAY_ENERGY=300,PENALTY=.85; // v110: minutes from full to empty (were 60, 40 and 120)
const ITEMS=[
 {c:1,id:'water',n:'Bottled water',e:'💧',p:2,f:0,w:30,d:'drinks'},
 {id:'jug',n:'Large water jug',e:'🫙',p:5,f:0,w:70,d:'drinks'},
 {c:1,id:'juice',n:'Orange juice',e:'🧃',p:4,f:8,w:25,d:'drinks'},
 {c:1,id:'coffee',n:'Coffee',e:'☕',p:3,f:0,w:10,en:30,d:'drinks'},
 {c:1,id:'milk',n:'Milk',e:'🥛',p:4,f:12,w:20,d:'drinks'},
 {id:'apple',n:'Apple',e:'🍎',p:1,f:10,w:4,d:'food'},
 {id:'banana',n:'Banana',e:'🍌',p:1,f:12,w:3,d:'food'},
 {c:1,id:'bread',n:'Loaf of bread',e:'🍞',p:3,f:25,w:0,d:'food'},
 {c:1,id:'bar',n:'Snack bar',e:'🍫',p:2,f:15,w:0,d:'food'},
 {c:1,id:'sandwich',n:'Deli sandwich',e:'🥪',p:6,f:40,w:0,d:'food'},
 {id:'meal',n:'Ready meal',e:'🍱',p:10,f:65,w:5,d:'food'},
 // v71: ingredients (sold at grocery stores only, cannot be eaten raw) and home-cooked meals (cooked in a house you own, never sold; 'in' lists what each needs)
 {id:'eggs',n:'Eggs',e:'🥚',p:3,f:0,w:0,d:'food',ing:1},
 {id:'rice',n:'Bag of rice',e:'🍚',p:3,f:0,w:0,d:'food',ing:1},
 {id:'veg',n:'Fresh vegetables',e:'🥦',p:3,f:0,w:0,d:'food',ing:1},
 {id:'pasta',n:'Pasta',e:'🍝',p:3,f:0,w:0,d:'food',ing:1},
 {id:'sauce',n:'Tomato sauce',e:'🥫',p:2,f:0,w:0,d:'food',ing:1},
 {id:'chicken',n:'Chicken',e:'🍗',p:6,f:0,w:0,d:'food',ing:1},
 {id:'petfood',n:'Pet food (one meal)',e:'🦴',p:2,f:0,w:0,d:'food',ing:1},
 {id:'fish',n:'Fresh fish',e:'🐟',f:0,w:0,d:'food',ing:1,h:1},{id:'game',n:'Game meat',e:'🥩',f:0,w:0,d:'food',ing:1,h:1},
 {id:'omelet',n:'Vegetable omelet',e:'🍳',f:55,w:0,d:'food',h:1,in:[['eggs',2],['veg',1]]},
 {id:'eggsand',n:'Egg sandwich',e:'🥪',f:50,w:0,d:'food',h:1,in:[['eggs',1],['bread',1]]},
 {id:'ricebowl',n:'Rice and vegetables',e:'🍛',f:65,w:5,d:'food',h:1,in:[['rice',1],['veg',1]]},
 {id:'pastadish',n:'Pasta with sauce',e:'🍝',f:70,w:0,d:'food',h:1,in:[['pasta',1],['sauce',1]]},
 {id:'soup',n:'Chicken soup',e:'🍲',f:60,w:25,d:'food',h:1,in:[['chicken',1],['veg',1]]},
 {id:'roast',n:'Chicken and rice',e:'🍽️',f:90,w:5,d:'food',h:1,in:[['chicken',1],['rice',1],['veg',1]]},
 {id:'fishrice',n:'Fish and rice',e:'🍽️',f:75,w:5,d:'food',h:1,in:[['fish',1],['rice',1]]},{id:'fishveg',n:'Grilled fish with vegetables',e:'🐟',f:70,w:5,d:'food',h:1,in:[['fish',1],['veg',1]]},{id:'gamestew',n:'Game stew',e:'🍲',f:85,w:15,d:'food',h:1,in:[['game',1],['veg',1]]}];
const BYID={};ITEMS.forEach(i=>BYID[i.id]=i);window.gcItem=id=>BYID[id];
// v233: restaurants (111-restaurants.js) add their takeaway food to the pack list, and read the needs bars
window.gcAddItems=l=>{l.forEach(i=>{if(!BYID[i.id]){ITEMS.push(i);BYID[i.id]=i}})};
// v57: holiday sale. On any day with a holiday in the calendar, shop prices drop about 20% (never below $1).
function holName(){try{const I=gcDateInfo();return I&&I.hols&&I.hols.length?I.hols[0].n:''}catch(e){return''}}
// v73: one weekly special (25% off) picked from the items every shop sells, changes each week; stacks with the holiday sale.
const weekNo=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2024,0,1))/(7*864e5))};
const SPECL=()=>ITEMS.filter(i=>i.c&&!i.h&&i.p>=3);
const isSpec=i=>{const l=SPECL();return l.length&&l[weekNo()%l.length].id===i.id};
// v74: shop prices follow the country: 70% of the base price plus 30% of the fuel price level (gcFuelMul, 1 = US), so a pricey country is up to about 30% dearer and a cheap one about 20% cheaper.
const shopMul=()=>{try{const m=window.gcFuelMul?gcFuelMul():1;return Math.max(.7,Math.min(1.5,.7+.3*m))}catch(e){return 1}};
const priceNote=()=>{const m=shopMul();return Math.abs(m-1)>=.05?'<div style="font-size:12px;opacity:.85;margin-bottom:6px">🌍 Local prices here: '+(m>1?'+':'')+Math.round((m-1)*100)+'% compared with the US</div>':''};
const onSale=()=>!!holName(),pr=i=>{let p=i.p*shopMul();if(isSpec(i))p*=.75;if(onSale())p*=.8;return Math.max(1,Math.round(p))};
const saleBanner=()=>onSale()?'<div style="background:#7a3b1b;border-radius:8px;padding:6px 8px;margin-bottom:8px;font-size:13px">🏷️ Holiday sale: 20% off today ('+esc(holName())+')</div>':'';
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
const kPack=()=>'gc_pack_'+uid(),kNeeds=()=>'gc_needs_'+uid();
let pack={},N={food:100,water:100,energy:100},loadedFor='',warned={f:0,w:0,e:0},hardS=0;
function load(){const u=uid();if(u===loadedFor)return;loadedFor=u;
 try{pack=JSON.parse(localStorage.getItem(kPack())||'{}')||{}}catch(e){pack={}}
 try{const n=JSON.parse(localStorage.getItem(kNeeds())||'null');N=n&&typeof n.food==='number'?{food:n.food,water:n.water,energy:typeof n.energy==='number'?n.energy:100}:{food:100,water:100,energy:100}}catch(e){N={food:100,water:100,energy:100}}}
function save(){try{localStorage.setItem(kPack(),JSON.stringify(pack));localStorage.setItem(kNeeds(),JSON.stringify({food:N.food,water:N.water,energy:N.energy}))}catch(e){}}
const funds=()=>Math.floor(missionReward);
function setFunds(d){missionReward=Math.max(0,missionReward+d);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hr=h=>((h%12)||12)+(h>=12?' PM':' AM');

// ---------- hunger and thirst ----------
// v55: weather changes how fast the bars drop. Hot sun (clear midday sky, June to August) makes thirst 1.5x faster; storms and snow make hunger 1.25x faster.
function needMul(){let f=1,w=1;try{if(typeof wxCur!=='undefined'&&wxCur&&!window.HIN){const x=wxCur,h=(typeof tod==='number')?tod:12;
 if((x.storm||0)>.5||(x.snow||0)>.5)f=1.25;
  try{if(window.gcColdNoCoat&&gcColdNoCoat())f*=1.3}catch(e){} // v153: no coat in the cold
 if((x.rain||0)<.1&&(x.storm||0)<.1&&(x.snow||0)<.1&&(x.cloud||0)<.5&&h>=11&&h<=17){const mo=new Date().getMonth();if(mo>=5&&mo<=7)w=1.5}}}catch(e){}return{f:f,w:w}}
const nd=document.createElement('div');nd.id='needs';nd.style.cssText='font-size:12px;font-weight:800;margin-top:2px';
{const top=$('top');if(top)top.appendChild(nd)}
const stMode=()=>{try{return !!(window.gcStory&&gcStory.story())}catch(e){return false}};
function needsUI(){if(stMode()){nd.style.display='none';window.gcNeedMul=1;return}nd.style.display='';const f=Math.round(N.food),w=Math.round(N.water),e=Math.round(N.energy),c=v=>v<=0?'#ff6b5e':v<20?'#ffd27a':'#fff';
 nd.innerHTML='<span style="color:'+c(f)+'">🍞 '+f+'%</span> &nbsp; <span style="color:'+c(w)+'">💧 '+w+'%</span> &nbsp; <span style="color:'+c(e)+'">🔋 '+e+'%</span>';
 window.gcNeedMul=(f<=0||w<=0||e<=0)?PENALTY:1}
setInterval(()=>{try{load();if(typeof paused!=='undefined'&&(paused||over)){return}
 if(stMode()){needsUI();return} /* v322: no hunger, thirst or energy in Story */
 const m=needMul();N.food=clamp(N.food-m.f*100/(DECAY_FOOD*60),0,100);N.water=clamp(N.water-m.w*100/(DECAY_WATER*60),0,100);
 const t=Date.now();
 if(m.w>1&&t-(warned.h||0)>600000){warned.h=t;say('The hot sun is making you thirsty faster');ae('stat','hot_days',1)}
 if(m.f>1&&t-(warned.c||0)>600000){warned.c=t;say('The harsh weather is making you hungry faster')}
 if(N.food<20&&t-warned.f>240000){warned.f=t;say(N.food<=0?'You are starving: you move slower. Buy food at a grocery store.':'You are getting hungry. Grocery stores sell food.');try{gcSfx('lowbar')}catch(e){}}
 if(N.water<20&&t-warned.w>240000){warned.w=t;say(N.water<=0?'You are parched: you move slower. Buy water at a grocery store.':'You are getting thirsty. Grocery stores sell water.');try{gcSfx('lowbar')}catch(e){}}
 // v58: effort makes you tire faster: running x1.8, working a shift x1.5 (v168: driving does not) (they stack)
 let em=1;try{if(typeof isRun!=='undefined'&&isRun)em*=1.8;/* v168: driving no longer tires you; only pedaling a bicycle does (71-bike-scooter.js) */if(window.gcOnShift&&gcOnShift())em*=1.5}catch(e){}
 window.gcEnergyMul=em;
 if(em>1){hardS++;if(hardS>=10){ae('stat','hard_secs',hardS);hardS=0}if(em>=1.7&&t-(warned.x||0)>900000){warned.x=t;say('Running, driving fast and working make you tired faster')}}
 N.energy=clamp(N.energy-em*(window.gcHealthEn||1)*(window.gcRestedMul?gcRestedMul():1)*100/(DECAY_ENERGY*60),0,100);
 if(N.energy<20&&t-(warned.e||0)>240000){warned.e=t;say(N.energy<=0?'You are exhausted: you move slower. Rest in your own bed at home.':'You are getting tired. Rest in your own bed at home, or drink some coffee.');try{gcSfx('lowbar')}catch(e){}if(N.energy<=0)ae('stat','tired_out',1)}
 needsUI()}catch(e){}},1000);
setInterval(()=>{try{load();save()}catch(e){}},10000);addEventListener('pagehide',()=>{try{save()}catch(e){}});

// ---------- pack (eat and drink) ----------
const pk=document.createElement('div');pk.id='packPop';pk.className='pop';pk.innerHTML='<div class="popCard"><h2>🎒 Pack <button class="x" data-x>Close</button></h2><div id="packBody"></div></div>';document.body.appendChild(pk);
function packRender(){load();const rows=ITEMS.filter(i=>pack[i.id]>0).map(i=>{const fx=(i.f?'🍞+'+i.f+' ':'')+(i.w?'💧+'+i.w+' ':'')+(i.en?'🔋+'+i.en:'');
  return '<div class="srow"><span class="si">'+i.e+'</span><span class="sn">'+esc(i.n)+' <small>×'+pack[i.id]+'<br>'+fx+'</small></span>'+(i.ing?'<small style="opacity:.7">to cook</small>':'<button data-use="'+i.id+'">'+(i.w>i.f?'Drink':'Eat')+'</button>')+'</div>'}).join('');
 $('packBody').innerHTML='<div style="margin-bottom:8px"><button class="x" data-quick>⚡ Quick use (V): eat or drink what you need most</button></div><div style="font-size:13px;margin-bottom:8px">🍞 Food <b>'+Math.round(N.food)+'%</b> &nbsp; 💧 Water <b>'+Math.round(N.water)+'%</b></div>'+(rows||'<p style="font-size:13px;opacity:.85">Your pack is empty. Buy food and water at a grocery store.</p>')+kitchenHTML()}
function quick(){load();if(typeof paused!=='undefined'&&(paused||over))return;
 const needF=N.food<=N.water,gap=100-(needF?N.food:N.water),list=ITEMS.filter(i=>pack[i.id]>0&&!i.en&&(needF?(i.f>0&&i.f>=i.w):i.w>i.f)).sort((a,b)=>(needF?a.f-b.f:a.w-b.w));
 if(gap<5){say(needF?'You are not hungry right now':'You are not thirsty right now');return}
 if(!list.length){say(needF?'No food in your pack. Grocery stores sell food.':'No water in your pack. Grocery stores sell water.');return}
 const best=list.filter(i=>(needF?i.f:i.w)<=gap+5).pop()||list[0];use(best.id);ae('stat','quick_use',1);packRender()}
window.gcQuickUse=quick;
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)quick()});
// ---------- v71: cook at home ----------
// Inside a house you own (fridge or Phone > Pack) the pack shows a kitchen: pick a recipe and, with the ingredients in your pack, cook a meal that restores more than raw food.
// Recipes are the ITEMS entries that have an 'in' list. Cooked meals go in the pack like any item (so they can also be given to people in need). Distinct recipes made are saved in gc_cooked_<id>.
const kCook=()=>'gc_cooked_'+uid();
const inKitchen=()=>!!(window.HIN&&!window.HIN.wp&&!window.HIN.store);
const canCook=r=>r.in.every(([id,n])=>(pack[id]||0)>=n);
const inText=r=>r.in.map(([id,n])=>(n>1?n+'× ':'')+BYID[id].n.toLowerCase()).join(' + ');
function kitchenHTML(){if(!inKitchen())return'<div style="margin-top:12px;font-size:12px;opacity:.8">👨‍🍳 Cook hot meals from groceries in the kitchen of a house you own (open the fridge).</div>';
 return'<div style="margin:14px 0 4px;font-size:12px;letter-spacing:2px;color:#a9d8b8;font-weight:900">👨‍🍳 KITCHEN</div><div style="font-size:12px;opacity:.85;margin-bottom:4px">Buy ingredients at a grocery store. A cooked meal restores more than the same food raw.</div>'
  +ITEMS.filter(i=>i.in).map(r=>'<div class="srow"><span class="si">'+r.e+'</span><span class="sn">'+esc(r.n)+' <small>🍞+'+r.f+' '+(r.w?'💧+'+r.w+' ':'')+'<br>needs '+esc(inText(r))+'</small></span><button data-cook="'+r.id+'"'+(canCook(r)?'':' style="opacity:.45"')+'>Cook</button></div>').join('')}
function cook(id){load();const r=BYID[id];if(!r||!r.in)return;
 if(!inKitchen()){say('Cook in the kitchen of a house you own');return}
 if(!canCook(r)){say('You need '+inText(r)+' in your pack. Grocery stores sell ingredients.');return}
 r.in.forEach(([i,n])=>{pack[i]-=n;if(pack[i]<=0)delete pack[i]});pack[r.id]=(pack[r.id]||0)+1;save();
 try{gcSfx('click')}catch(e){}
 ae('stat','meals_cooked',1);
 try{let a=JSON.parse(localStorage.getItem(kCook())||'[]');if(!Array.isArray(a))a=[];if(!a.includes(r.id)){a.push(r.id);localStorage.setItem(kCook(),JSON.stringify(a));if(window.cpDirty)window.cpDirty()}ae('max','recipes_made',a.length)}catch(e){}
 say('You cook '+r.n.toLowerCase()+'. It is in your pack.');packRender()}
function use(id){load();const i=BYID[id];if(!i||!(pack[id]>0))return;
 if(i.ing){say('Cook this in the kitchen of a house you own');return}
 const needF=i.f>=i.w,cur=i.en?Math.min(needF?N.food:N.water,N.energy):(needF?N.food:N.water);
 if(cur>=95){say(needF?'You are not hungry right now':'You are not thirsty right now');return}
 pack[id]--;if(!pack[id])delete pack[id];
 N.food=clamp(N.food+i.f,0,100);N.water=clamp(N.water+i.w,0,100);N.energy=clamp(N.energy+(i.en||0),0,100);save();needsUI();
 try{gcSfx('click')}catch(e){}
 say((i.w>i.f?'You drink ':'You eat ')+i.n.toLowerCase()+'. Food '+Math.round(N.food)+'%, water '+Math.round(N.water)+'%'+(i.en?', energy '+Math.round(N.energy)+'%':''));
 if(i.id==='coffee')ae('stat','coffees',1);
 ae('stat',i.w>i.f?'drinks_drunk':'meals_eaten',1);packRender()}
pk.addEventListener('click',e=>{if(e.target===pk||e.target.hasAttribute('data-x')){pk.style.display='none';return}if(e.target.closest('[data-quick]')){quick();return}const ck=e.target.closest('[data-cook]');if(ck){cook(ck.dataset.cook);return}const b=e.target.closest('[data-use]');if(b)use(b.dataset.use)});
window.gcNeedsGet=()=>{load();return{food:N.food,water:N.water,energy:N.energy}};
window.gcFeedAll=(f,w)=>{load();N.food=clamp(N.food+f,0,100);N.water=clamp(N.water+w,0,100);save();needsUI()};
window.gcEnergyAdd=n=>{load();N.energy=clamp(N.energy+n,0,100);save();needsUI()};
window.gcEnergyGet=()=>{load();return N.energy}; // v168: the bicycle reads your energy
window.gcLeisure=n=>{try{gcEnergyAdd(n);achEvent('stat','leisure',1)}catch(e){}};
window.gcRest=()=>{load();N.energy=100;save();needsUI();ae('stat','rests',1)};
window.gcPack=()=>{packRender();pk.style.display='flex'};
// v69: give food or water from the pack to someone in need (see the NPC block and the "people in need" block)
const giveList=k=>ITEMS.filter(i=>pack[i.id]>0&&!i.en&&(k==='food'?(i.f>0&&i.f>=i.w):i.w>i.f)).sort((a,b)=>k==='food'?a.f-b.f:a.w-b.w);
window.gcPackHas=k=>{load();return giveList(k).length>0};
window.gcPackGive=k=>{load();const l=giveList(k);if(!l.length)return null;const i=l[0];pack[i.id]--;if(!pack[i.id])delete pack[i.id];save();return i};
window.gcPackList=()=>{load();return Object.entries(pack).filter(e=>e[1]>0)};window.gcPackAdd=(id,n)=>{load();pack[id]=(pack[id]||0)+(n||1);save()};window.gcPackGet=id=>{load();return pack[id]||0};window.gcPackTake=id=>{load();if(!pack[id])return false;pack[id]--;if(!pack[id])delete pack[id];save();return true};

// ---------- shop panel ----------
const sp=document.createElement('div');sp.id='shopPop';sp.className='pop';sp.innerHTML='<div class="popCard"><h2><span id="shopTitle">Grocery</span> <button class="x" data-x>Close</button></h2><div id="shopBody"></div></div>';document.body.appendChild(sp);
let tab='all',storeName='Grocery store';const sold=()=>ITEMS.filter(i=>!i.h&&(kind==='groc'||i.c));
let cart={},receipt='';
function shopRender(){load();if(receipt){$('shopTitle').textContent='🧾 '+storeName;$('shopBody').innerHTML=receipt;return}
 const list=sold().filter(i=>tab==='all'||i.d===tab);
 const tb=['all','food','drinks'].map(t=>'<button data-tab="'+t+'"'+(t===tab?' class="on"':'')+'>'+({all:'All',food:'Food',drinks:'Drinks & water'})[t]+'</button>').join('');
 $('shopTitle').textContent='🛒 '+storeName;
 $('shopBody').innerHTML=saleBanner()+priceNote()+'<div style="font-size:13px;margin-bottom:8px">Wallet <b>$'+funds().toLocaleString()+'</b> &nbsp; 🍞 '+Math.round(N.food)+'% &nbsp; 💧 '+Math.round(N.water)+'%</div><div class="stabs">'+tb+'</div>'
  +list.map(i=>'<div class="srow"><span class="si">'+i.e+'</span><span class="sn">'+esc(i.n)+' <small>'+(i.f?'🍞+'+i.f+' ':'')+(i.w?'💧+'+i.w+' ':'')+(i.en?'🔋+'+i.en:'')+(pack[i.id]?' · you have '+pack[i.id]:'')+(cart[i.id]?' · in basket '+cart[i.id]:'')+'</small>'+(isSpec(i)?'<br><small style="color:#ffd27a;font-weight:800">⭐ Weekly special: 25% off</small>':'')+'</span><button data-buy="'+i.id+'"'+(funds()<pr(i)?' style="opacity:.5"':'')+'>'+(onSale()&&pr(i)<i.p?'<s style="opacity:.6">$'+i.p+'</s> ':'')+'$'+pr(i)+'</button></div>').join('')
  +basketHTML()+'<div style="margin-top:10px"><button class="x" data-pack>🎒 Open pack to eat or drink</button> <button class="x" data-chat>💬 Chat with the cashier</button></div>'}
// v73: shopping basket. The price buttons add to the basket; Pay checks out once and shows a receipt.
function addCart(id){const i=BYID[id];if(!i)return;cart[id]=(cart[id]||0)+1;try{gcSfx('click')}catch(e){}shopRender()}
const cartIds=()=>Object.keys(cart).filter(id=>cart[id]>0&&BYID[id]);
const cartTotal=()=>cartIds().reduce((t,id)=>t+pr(BYID[id])*cart[id],0);
// v157: pay by bank card (takes the money from your savings; no fee). Shown once you have any savings.
function cardBtn(tot){const b=window.gcAtm?gcAtm.bal():0;return b>0?'<button class="x" data-card'+(b<tot?' style="opacity:.55"':'')+'>🏦 Pay by card $'+tot+' <small>(savings $'+b.toLocaleString()+')</small></button> ':''}
function basketHTML(){const ids=cartIds();if(!ids.length)return'<div style="margin-top:10px;font-size:12px;opacity:.8">🧺 Tap a price to put it in your basket, then pay once.</div>';
 const tot=cartTotal(),n=ids.reduce((t,id)=>t+cart[id],0);
 return'<div style="margin-top:10px;background:#0004;border-radius:10px;padding:8px 10px"><div style="font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">🧺 BASKET ('+n+')</div>'
  +ids.map(id=>{const i=BYID[id];return'<div class="srow" style="margin:3px 0"><span class="sn" style="font-size:13px">'+i.e+' '+esc(i.n)+' ×'+cart[id]+'</span><span style="font-size:13px">$'+pr(i)*cart[id]+'</span><button data-rem="'+id+'" style="min-width:36px;padding:6px 10px;min-height:32px;background:#7a3b1b">−</button></div>'}).join('')
  +'<div style="display:flex;justify-content:space-between;font-weight:900;margin:6px 0"><span>Total</span><span>$'+tot+'</span></div><button class="x" data-pay'+(funds()<tot?' style="opacity:.55"':'')+'>💵 Pay cash $'+tot+'</button> '+cardBtn(tot)+'<button class="x" data-clear>Empty basket</button></div>'}
function payCart(card){load();const ids=cartIds();if(!ids.length)return;const tot=cartTotal();
 if(card){if(!window.gcAtm||gcAtm.bal()<tot){say('Not enough in savings for the card: your basket costs $'+tot);return}if(!gcAtm.pay(tot))return}
 else if(funds()<tot){say('Not enough money: your basket costs $'+tot+', you have $'+funds());return}
 let cnt=0,disc=0,spec=0;const lines=ids.map(id=>{const i=BYID[id],q=cart[id],c=pr(i);cnt+=q;if(c<i.p)disc+=q;if(isSpec(i))spec+=q;pack[id]=(pack[id]||0)+q;
  return'<div style="display:flex;justify-content:space-between;font-size:13px;padding:2px 0"><span>'+i.e+' '+esc(i.n)+' ×'+q+(isSpec(i)?' ⭐':'')+'</span><span>$'+c*q+'</span></div>'}).join('');
 if(!card)setFunds(-tot);save();try{gcSfx('cash')}catch(e){}
 if(card)ae('stat','card_payments',1);
 ae('stat','groceries_bought',cnt);ae('stat','grocery_spent',tot);ae('stat','baskets_paid',1);ae('max','basket_items',cnt);if(disc)ae('stat','sale_buys',disc);if(Math.abs(shopMul()-1)>=.05)ae('stat','abroad_baskets',1);if(spec)ae('stat','special_buys',spec);
 const d=new Date();
 receipt='<div style="font-family:monospace;background:#f3efe2;color:#222;border-radius:6px;padding:12px"><div style="text-align:center;font-weight:900">'+esc(storeName)+'</div><div style="text-align:center;font-size:11px;margin-bottom:6px">'+d.toLocaleDateString()+' '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'</div>'+lines
  +(onSale()?'<div style="font-size:12px;margin-top:4px">🏷️ Holiday sale: 20% off ('+esc(holName())+')</div>':'')+'<div style="border-top:1px dashed #555;margin-top:6px;padding-top:4px;display:flex;justify-content:space-between;font-weight:900"><span>TOTAL ('+cnt+' items)</span><span>$'+tot+'</span></div><div style="font-size:12px;margin-top:2px">'+(card?'🏦 Paid by card · savings left: $'+gcAtm.bal().toLocaleString():'Wallet left: $'+funds())+'</div><div style="text-align:center;font-size:12px;margin-top:8px">Thank you! God bless you.</div></div><div style="margin-top:10px"><button class="x" data-cont>🛒 Keep shopping</button> <button class="x" data-pack>🎒 Open pack</button></div>';
 cart={};say((card?'Paid by card: $':'Paid $')+tot+' for '+cnt+' item'+(cnt>1?'s':''));shopRender()}
sp.addEventListener('click',e=>{if(e.target===sp||e.target.hasAttribute('data-x')){sp.style.display='none';cart={};receipt='';return}
 const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;shopRender();return}
 const b=e.target.closest('[data-buy]');if(b){addCart(b.dataset.buy);return}
 const rm=e.target.closest('[data-rem]');if(rm){const id=rm.dataset.rem;if(cart[id]>1)cart[id]--;else delete cart[id];shopRender();return}
 if(e.target.closest('[data-card]')){payCart(true);return}
 if(e.target.closest('[data-pay]')){payCart();return}
 if(e.target.closest('[data-clear]')){cart={};shopRender();return}
 if(e.target.closest('[data-cont]')){receipt='';shopRender();return}
 if(e.target.closest('[data-chat]')){if(window.gcCashierChat)window.gcCashierChat(storeName);return}
 if(e.target.closest('[data-pack]')){sp.style.display='none';window.gcPack()}});
function openShop(dept){if(kind==='bank'){openBank();return}cart={};receipt='';tab=dept==='food'||dept==='drinks'?dept:'all';shopRender();sp.style.display='flex'}
{const st=document.createElement('style');st.textContent='.srow{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:14px}.srow .si{font-size:24px;width:30px;text-align:center}.srow .sn{flex:1;min-width:0;font-weight:700}.srow small{font-weight:500;opacity:.85;font-size:11px}.srow button{border:0;border-radius:8px;padding:9px 14px;background:#287b4b;color:#fff;font-weight:800;min-width:64px;min-height:40px}.stabs{display:flex;gap:6px;margin-bottom:6px}.stabs button{flex:1;border:1px solid #ffffff44;border-radius:8px;padding:8px 4px;background:#263d34;color:#fff;font-weight:800;font-size:12px}.stabs button.on{background:#35664d;border-color:#a9d8b8}';document.head.appendChild(st)}

// ---------- bank account (v50) ----------
// A savings account that is safe in the bank and earns interest: BANK_RATE per real day (up to BANK_DAYS days are paid at once). Saved per account or guest (gc_bank_...).
const BANK_RATE=.001,BANK_CAP=50000,BANK_DAYS=14, // v126 economy: 0.1% a day on the first $50,000 (was 0.5% a day on everything)
kBank=()=>'gc_bank_'+uid();
let bk={bal:0,day:'',earned:0},bkFor='';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function bkLoad(){const u=uid();if(u===bkFor)return;bkFor=u;try{const o=JSON.parse(localStorage.getItem(kBank())||'null');bk=o&&typeof o.bal==='number'?{bal:o.bal,day:o.day||'',earned:o.earned||0}:{bal:0,day:'',earned:0}}catch(e){bk={bal:0,day:'',earned:0}}}
function bkSave(){try{localStorage.setItem(kBank(),JSON.stringify(bk))}catch(e){}}
function bkInterest(){bkLoad();const t=today();if(!bk.day){bk.day=t;bkSave();return 0}if(bk.day===t)return 0;
 const days=clamp(Math.round((new Date(t+'T12:00:00')-new Date(bk.day+'T12:00:00'))/864e5),0,BANK_DAYS);bk.day=t;
 if(days<1||bk.bal<1){bkSave();return 0}const g=Math.min(bk.bal,BANK_CAP)*(Math.pow(1+BANK_RATE,days)-1),nb=bk.bal+g;bk.bal=nb;bk.earned=(bk.earned||0)+g;bkSave();
 const gi=Math.floor(g);if(gi>0)ae('stat','bank_interest',gi);return g}
const bp=document.createElement('div');bp.id='bankPop';bp.className='pop';bp.innerHTML='<div class="popCard"><h2><span id="bankTitle">🏦 Bank</span> <button class="x" data-x>Close</button></h2><div id="bankBody"></div></div>';document.body.appendChild(bp);
let bankNote='',budT=0;
// v74: loans and credit score. One loan at a time, 8% in total interest, paid in 4 weekly installments collected when you visit the bank (wallet first, then savings).
// A paid installment gives +10 credit, a missed one -25 and a $5 fee, paying the loan off +30. The score (300 to 850, starts at 600) sets how much you can borrow. Saved in gc_loan_<id>.
const LOAN_OPTS=[100,250,500,1000,2500,5000],LOAN_RATE=.08,LOAN_WEEKS=4,LOAN_FEE=5,kLoan=()=>'gc_loan_'+uid();
let ln={bal:0,inst:0,last:'',score:600,left:0},lnFor='';
function lnLoad(){const u=uid();if(u===lnFor)return;lnFor=u;try{const o=JSON.parse(localStorage.getItem(kLoan())||'null');ln=o&&typeof o.score==='number'?{bal:o.bal||0,inst:o.inst||0,last:o.last||'',score:clamp(Math.round(o.score),300,850),left:o.left||0}:{bal:0,inst:0,last:'',score:600,left:0}}catch(e){ln={bal:0,inst:0,last:'',score:600,left:0}}}
function lnSave(){try{localStorage.setItem(kLoan(),JSON.stringify(ln));if(window.cpDirty)window.cpDirty()}catch(e){}}
const maxLoan=()=>clamp(Math.round((100+(ln.score-300)/550*4900)/50)*50,100,5000);
const scoreName=v=>v<580?'Poor':v<670?'Fair':v<740?'Good':v<800?'Very good':'Excellent';
function setScore(d){ln.score=clamp(ln.score+d,300,850);ae('max','credit_max',ln.score)}
function lnTake(x){bkLoad();if(funds()+Math.floor(bk.bal)<x)return false;let r=x;const w=Math.min(funds(),r);if(w>0){setFunds(-w);r-=w}if(r>0){bk.bal-=r;bkSave()}return true}
function lnDone(){if(ln.bal<=0){ln.bal=0;ln.inst=0;ln.left=0;setScore(30);ae('stat','loans_repaid',1);return true}return false}
function loanProcess(){lnLoad();if(ln.bal<=0||!ln.last)return'';const t=today(),days=Math.round((new Date(t+'T12:00:00')-new Date(ln.last+'T12:00:00'))/864e5),wk=clamp(Math.floor(days/7),0,8);if(wk<1)return'';
 let paid=0,missed=0;for(let i=0;i<wk&&ln.bal>0;i++){const x=Math.min(ln.inst,ln.bal);if(lnTake(x)){ln.bal-=x;paid+=x;setScore(10);ae('stat','loan_ontime',1);if(ln.left>0)ln.left--}else{ln.bal+=LOAN_FEE;missed++;setScore(-25)}}
 ln.last=t;const fin=lnDone();lnSave();
 return (paid?'Loan payment sent: $'+paid.toLocaleString()+(fin?'. Your loan is paid off!':'. You still owe $'+ln.bal.toLocaleString()+'.'):'')+(missed?(paid?' ':'')+'Missed '+missed+' loan payment'+(missed>1?'s':'')+': not enough money. A $'+LOAN_FEE+' fee was added and your credit score dropped.':'')}
function loanHTML(){lnLoad();ae('max','credit_max',ln.score);const h='<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">LOANS AND CREDIT SCORE</div><div style="font-size:13px">Credit score <b>'+ln.score+'</b> ('+scoreName(ln.score)+') &nbsp;·&nbsp; you can borrow up to <b>$'+maxLoan().toLocaleString()+'</b></div>';
 if(ln.bal>0){const days=Math.round((new Date(today()+'T12:00:00')-new Date(ln.last+'T12:00:00'))/864e5),due=Math.max(0,7-days),x=Math.min(ln.inst,ln.bal);
  return h+'<div style="font-size:13px;margin:6px 0">You owe <b>$'+ln.bal.toLocaleString()+'</b> &nbsp;·&nbsp; $'+ln.inst+' a week &nbsp;·&nbsp; next payment '+(due?'in '+due+(due===1?' day':' days'):'is due on your next bank visit')+'</div><div class="stabs"><button data-lpay>Pay $'+x+' now</button><button data-lall>Pay off $'+ln.bal.toLocaleString()+'</button></div>'}
 return h+'<div class="stabs">'+LOAN_OPTS.map(a=>'<button data-lb="'+a+'"'+(a>maxLoan()?' style="opacity:.45"':'')+'>$'+a+'</button>').join('')+'</div><div style="font-size:12px;opacity:.8;margin-top:4px">Borrow now (8% interest in all, paid in 4 weekly payments from your wallet or savings). Pay on time to raise your score and borrow more.</div>'}
bp.addEventListener('click',e=>{const lb=e.target.closest('[data-lb]'),lp=e.target.closest('[data-lpay]'),la=e.target.closest('[data-lall]');if(!lb&&!lp&&!la)return;lnLoad();
 if(lb){const a=+lb.dataset.lb;if(ln.bal>0)bankNote='Pay off your current loan first.';else if(a>maxLoan())bankNote='Your credit score allows up to $'+maxLoan().toLocaleString()+' for now.';
  else{const tot=Math.round(a*(1+LOAN_RATE));ln.bal=tot;ln.left=LOAN_WEEKS;ln.inst=Math.ceil(tot/LOAN_WEEKS);ln.last=today();lnSave();setFunds(a);ae('stat','loans_taken',1);try{gcSfx('cash')}catch(er){}bankNote='Loan approved: $'+a.toLocaleString()+' is in your wallet. You owe $'+tot.toLocaleString()+': $'+ln.inst+' a week for '+LOAN_WEEKS+' weeks.'}}
 else if(ln.bal>0){const x=lp?Math.min(ln.inst,ln.bal):ln.bal;if(!lnTake(x))bankNote='Not enough money (wallet and savings) to pay $'+x.toLocaleString()+'.';else{ln.bal-=x;const fin=lnDone();lnSave();try{gcSfx('cash')}catch(er){}bankNote=fin?'Loan paid off! Your credit score went up.':'Paid $'+x.toLocaleString()+'. You still owe $'+ln.bal.toLocaleString()+'.'}}
 bankRender()});
// v73: full budget screen. Lifetime income from jobs and spending by category, read from the achievement counters (gcStat); missionary support from the giving record.
function budgetHTML(){const g=k=>window.gcStat?Math.round(gcStat(k)):0;gvLoad();
 const rows=[['🛒 Groceries',g('grocery_spent')],['🍔 Restaurants',g('restaurant_spent')],['⛽ Gas',g('gas_spent')],['🚓 Fines',g('fines_paid')],['🛏️ Hotels and motels',g('hotel_spent')],['🔧 Garage',g('garage_spent')],['🏠 Houses',g('house_spent')],['🏪 Business (buying, upgrades, staff)',g('biz_spent')],['⛪ Offerings ($25 each)',g('offerings_given')*25],['🌍 Missionary support',gv.total||0]];
 const tot=rows.reduce((t,r)=>t+r[1],0),inc=g('job_earn'),oth=g('bank_interest')+g('house_sale_inc'),t=Date.now();if(t-budT>60000){budT=t;ae('stat','budget_views',1)}
 return(window.gcLedgerHTML?gcLedgerHTML():'')+'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">FULL BUDGET (SINCE YOU STARTED)</div><div style="font-size:13px;margin-bottom:4px">Income <b>$'+(inc+oth).toLocaleString()+'</b> (jobs $'+inc.toLocaleString()+' · bank interest $'+g('bank_interest').toLocaleString()+' · house sales $'+g('house_sale_inc').toLocaleString()+') &nbsp;·&nbsp; Spending <b>$'+tot.toLocaleString()+'</b> &nbsp;·&nbsp; '+((inc+oth)>=tot?'Ahead by':'Behind by')+' <b>$'+Math.abs(inc+oth-tot).toLocaleString()+'</b></div>'
  +rows.map(r=>{const pc=tot?Math.round(r[1]/tot*100):0;return'<div style="font-size:12px;margin:3px 0"><div style="display:flex;justify-content:space-between"><span>'+r[0]+'</span><span>$'+r[1].toLocaleString()+' · '+pc+'%</span></div><div style="height:6px;background:#0006;border-radius:3px"><div style="height:6px;width:'+pc+'%;background:#8fc7a1;border-radius:3px"></div></div></div>'}).join('')+spHtml()}
function bankRender(){bkLoad();const bal=Math.floor(bk.bal),w=funds(),amts=[10,50,100,500];ae('max','net_worth',w+bal);
 $('bankTitle').textContent='🏦 '+storeName;
 const row=(lab,attr,list,have)=>'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">'+lab+'</div><div class="stabs">'+list.map(a=>'<button '+attr+'="'+a+'"'+(a!=='all'&&a>have?' style="opacity:.45"':'')+'>'+(a==='all'?'All':'$'+a)+'</button>').join('')+'</div>';
 $('bankBody').innerHTML=(bankNote?'<div style="background:#2b5240;border-radius:8px;padding:8px;margin-bottom:8px;font-size:13px">'+bankNote+'</div>':'')
  +'<div style="font-size:13px">Savings balance</div><div style="font-size:28px;font-weight:900;margin:2px 0 4px">$'+bal.toLocaleString()+'</div><div style="font-size:13px;opacity:.9">Wallet $'+w.toLocaleString()+' &nbsp; · &nbsp; Interest '+(BANK_RATE*100)+'% per day on the first $'+BANK_CAP.toLocaleString()+'</div>'
  +row('DEPOSIT','data-dep',amts.concat('all'),w)+row('WITHDRAW','data-wd',amts.concat('all'),bal)
  +(gvLoad(),'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">BUDGET</div><div style="font-size:13px;line-height:1.5">Net worth <b>$'+(w+bal).toLocaleString()+'</b> &nbsp;·&nbsp; Interest earned <b>$'+Math.floor(bk.earned||0).toLocaleString()+'</b> &nbsp;·&nbsp; Given to missionary <b>$'+gv.total.toLocaleString()+'</b></div>'+budgetHTML()+loanHTML()+'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">SUPPORT A MISSIONARY (PER WEEK, FROM SAVINGS)</div><div class="stabs">'+GIVE_OPTS.map(a=>'<button data-give="'+a+'"'+(gv.amt===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div><div style="font-size:12px;opacity:.85">Given so far: $'+gv.total.toLocaleString()+'</div>'+cgHtml())}
// ---------- v64: automatic church giving and a monthly giving goal ----------
// Church giving: CG_OPTS dollars per week from savings, split between the churches you joined (paid per full 7 days since the last bank visit, up to GIVE_WEEKS at once). Saved as gc_cgive_<id> = {amt,last,total}.
// Giving goal: gc_goal_<id> = {goal,m,given,hit}; counts missionary support, church giving and the $25 offerings given at church, for the current calendar month.
const CG_OPTS=[0,10,25,50],GOAL_OPTS=[0,100,250,500,1000];
let cg={amt:0,last:'',total:0},cgFor='',gl={goal:0,m:'',given:0,hit:0},glFor='';
const kCg=()=>'gc_cgive_'+uid(),kGl=()=>'gc_goal_'+uid(),monthOf=()=>today().slice(0,7);
function cgLoad(){const u=uid();if(u===cgFor)return;cgFor=u;try{const o=JSON.parse(localStorage.getItem(kCg())||'null');cg=o&&typeof o.amt==='number'?{amt:o.amt,last:o.last||'',total:o.total||0}:{amt:0,last:'',total:0}}catch(e){cg={amt:0,last:'',total:0}}}
function cgSave(){try{localStorage.setItem(kCg(),JSON.stringify(cg))}catch(e){}}
function glLoad(){const u=uid();if(u!==glFor){glFor=u;try{const o=JSON.parse(localStorage.getItem(kGl())||'null');gl=o&&typeof o.goal==='number'?{goal:o.goal,m:o.m||'',given:o.given||0,hit:o.hit||0}:{goal:0,m:'',given:0,hit:0}}catch(e){gl={goal:0,m:'',given:0,hit:0}}}
 if(gl.m!==monthOf()){gl.m=monthOf();gl.given=0;gl.hit=0}}
function glSave(){try{localStorage.setItem(kGl(),JSON.stringify(gl))}catch(e){}}
// ---------- v151: monthly spending goal ----------
// Counts personal spending (groceries, gas, fines, hotels, garage, houses, business) from the achievement counters, starting when the goal is set (and again each calendar month). Giving is never counted as spending. Saved as gc_spend_<id> = {goal,m,base,hit,w,o}.
const SP_OPTS=[0,250,500,1000,2500],kSp=()=>'gc_spend_'+uid();let spg={goal:0,m:'',base:0,hit:0,w:0,o:0},spFor=null;
function spTotal(){const g=k=>window.gcStat?Math.round(gcStat(k)):0;return g('grocery_spent')+g('restaurant_spent')+g('gas_spent')+g('fines_paid')+g('hotel_spent')+g('garage_spent')+g('house_spent')+g('biz_spent')}
function spSave(){try{localStorage.setItem(kSp(),JSON.stringify(spg))}catch(e){}}
function spNext(m){const a=m.split('-'),d=new Date(+a[0],+a[1],1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function spLoad(){const u=uid();if(u!==spFor){spFor=u;try{const o=JSON.parse(localStorage.getItem(kSp())||'null');spg=o&&typeof o.goal==='number'?{goal:o.goal,m:o.m||'',base:o.base||0,hit:o.hit||0,w:o.w||0,o:o.o||0}:{goal:0,m:'',base:spTotal(),hit:0,w:0,o:0}}catch(e){spg={goal:0,m:'',base:spTotal(),hit:0,w:0,o:0}}}
 if(spg.m!==monthOf()){if(spg.m&&spg.goal&&spNext(spg.m)===monthOf()&&spTotal()-spg.base<=spg.goal){ae('stat','spend_goal_met',1);try{say('Last month you stayed under your spending goal. Well done!')}catch(e){}}spg.m=monthOf();spg.base=spTotal();spg.w=0;spg.o=0;spSave()}}
function spHtml(){spLoad();const lab='<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">MONTHLY SPENDING GOAL</div>',used=Math.max(0,spTotal()-spg.base),pc=spg.goal?Math.min(100,Math.round(used*100/spg.goal)):0,over=spg.goal&&used>spg.goal;
 return lab+'<div class="stabs">'+SP_OPTS.map(a=>'<button data-spg="'+a+'"'+(spg.goal===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div>'
 +(spg.goal?'<div style="height:12px;border-radius:6px;background:#0007;border:1px solid #fff4;overflow:hidden;margin:6px 0 3px"><div style="height:100%;width:'+pc+'%;background:'+(over?'#c0392b':pc>=80?'#d98a1c':'#4a90d9')+'"></div></div><div style="font-size:12px;opacity:.9">$'+used.toLocaleString()+' of $'+spg.goal.toLocaleString()+' spent this month ('+Math.round(used*100/spg.goal)+'%)'+(over?' &nbsp;⚠ Over your goal':'')+'</div>':'<div style="font-size:12px;opacity:.85">Set a limit for what you spend this month on food, gas, fines, hotels, repairs, houses and business. Giving does not count.</div>')}
setInterval(()=>{try{spLoad();if(!spg.goal)return;const u=spTotal()-spg.base;if(!spg.o&&u>spg.goal){spg.o=1;spg.w=1;spSave();say('⚠ You are over your monthly spending goal of $'+spg.goal+'.')}else if(!spg.w&&u>=spg.goal*.8){spg.w=1;spSave();say('💸 You have used 80% of your monthly spending goal ($'+u+' of $'+spg.goal+').')}}catch(e){}},4000);
window.gcGiveLog=function(n){glLoad();if(!(n>0))return;gl.given+=n;if(gl.goal&&!gl.hit&&gl.given>=gl.goal){gl.hit=1;ae('stat','goal_met',1);try{say('Giving goal reached for this month: $'+gl.goal+'. Well done!')}catch(e){}}glSave()};
function cgProcess(){cgLoad();if(!cg.amt||!cg.last)return'';const t=today(),days=Math.round((new Date(t+'T12:00:00')-new Date(cg.last+'T12:00:00'))/864e5),wk=clamp(Math.floor(days/7),0,GIVE_WEEKS);if(wk<1)return'';
 const n=window.gcChurchCount?gcChurchCount():0;if(!n)return'Your weekly church giving is waiting: join a church first.';
 bkLoad();let paid=0;for(let i=0;i<wk;i++){if(bk.bal>=cg.amt){bk.bal-=cg.amt;paid+=cg.amt}}cg.last=t;
 if(paid<1){cgSave();return'Your church giving could not be sent: not enough savings.'}
 gcChurchGive(paid);cg.total+=paid;bkSave();cgSave();ae('stat','church_autogive',paid);gcGiveLog(paid);return'Your church giving of $'+paid+' was sent from your savings to '+n+(n>1?' churches.':' church.')}
function cgHtml(){cgLoad();glLoad();const lab=t=>'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">'+t+'</div>',pct=gl.goal?Math.min(100,Math.round(gl.given*100/gl.goal)):0;
 return lab('GIVE TO YOUR CHURCH (PER WEEK, FROM SAVINGS)')+'<div class="stabs">'+CG_OPTS.map(a=>'<button data-cgive="'+a+'"'+(cg.amt===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div><div style="font-size:12px;opacity:.85">Split between the churches you joined. Given so far: $'+cg.total.toLocaleString()+'</div>'
 +lab('MONTHLY GIVING GOAL')+'<div class="stabs">'+GOAL_OPTS.map(a=>'<button data-goal="'+a+'"'+(gl.goal===a?' class="on"':'')+'>'+(a?'$'+a:'Off')+'</button>').join('')+'</div>'
 +(gl.goal?'<div style="height:12px;border-radius:6px;background:#0007;border:1px solid #fff4;overflow:hidden;margin:6px 0 3px"><div style="height:100%;width:'+pct+'%;background:#4a90d9"></div></div><div style="font-size:12px;opacity:.9">$'+Math.floor(gl.given).toLocaleString()+' of $'+gl.goal.toLocaleString()+' given this month ('+pct+'%)'+(gl.hit?' &nbsp;✔ Goal reached':'')+'</div>':'<div style="font-size:12px;opacity:.85">Set a goal for missionary support, church giving and offerings this month.</div>')}
// ---------- support a missionary (v55) ----------
// Weekly giving from savings. Payments (one per full 7 days since the last bank visit, up to GIVE_WEEKS at once) are made when the bank is opened. Saved per account or guest (gc_give_...).
const GIVE_OPTS=[0,10,25,50],GIVE_WEEKS=4,kGive=()=>'gc_give_'+uid();
let gv={amt:0,last:'',total:0},gvFor='';
const LETTERS=['A letter from Pastor Daniel in Kenya: "Thank you. Your gift bought Bibles for three new village groups."','A letter from Maria in Peru: "The children\'s class doubled this month. We could not do it without you."','A letter from Joon in South Korea: "We started a Tuesday prayer night. Please keep praying for our neighbors."','A letter from Grace in Uganda: "The well is finished. People walk less than five minutes for clean water now."','A letter from Samuel in the Philippines: "A whole family joined church this week. Your support helped make room for them."','A letter from Anna in Poland: "We rented a small hall for Sunday services. It is almost full."','A letter from David in Ethiopia: "Three young men are learning to teach. Thank you for standing with us."','A letter from Lucia in Chile: "We visited every house on our street this month. Many doors opened."'];
function gvLoad(){const u=uid();if(u===gvFor)return;gvFor=u;try{const o=JSON.parse(localStorage.getItem(kGive())||'null');gv=o&&typeof o.amt==='number'?{amt:o.amt,last:o.last||'',total:o.total||0}:{amt:0,last:'',total:0}}catch(e){gv={amt:0,last:'',total:0}}}
function gvSave(){try{localStorage.setItem(kGive(),JSON.stringify(gv))}catch(e){}}
function gvProcess(){gvLoad();if(!gv.amt||!gv.last)return'';const t=today(),days=Math.round((new Date(t+'T12:00:00')-new Date(gv.last+'T12:00:00'))/864e5),wk=clamp(Math.floor(days/7),0,GIVE_WEEKS);if(wk<1)return'';
 bkLoad();let paid=0;for(let i=0;i<wk;i++){if(bk.bal>=gv.amt){bk.bal-=gv.amt;paid+=gv.amt}}gv.last=t;
 if(paid<1){gvSave();return'Your missionary support could not be sent: not enough savings.'}
 gv.total+=paid;bkSave();gvSave();ae('stat','missionary_given',paid);gcGiveLog(paid);ae('stat','letters_read',1);return'Your missionary support of $'+paid+' was sent from your savings.<br><i>'+LETTERS[gv.total%LETTERS.length]+'</i>'}
function bankDo(kind_,a){bkLoad();let n=a==='all'?(kind_==='dep'?funds():Math.floor(bk.bal)):+a;bankNote='';
 if(kind_==='dep'){n=Math.min(n,funds());if(n<1){say('You have no money in your wallet to deposit');bankRender();return}setFunds(-n);bk.bal+=n;ae('stat','bank_deposits',1);bankNote='Deposited $'+n.toLocaleString()}
 else{n=Math.min(n,Math.floor(bk.bal));if(n<1){say('Your savings balance is empty');bankRender();return}bk.bal-=n;setFunds(n);bankNote='Withdrew $'+n.toLocaleString()}
 bkSave();try{gcSfx('cash')}catch(e){}ae('max','bank_max',Math.floor(bk.bal));bankRender()}
// v154: cash machine access to the same savings (used by the ATM block)
window.gcAtm={pay:n=>{bkLoad();n=Math.floor(n);if(!(n>=1)||bk.bal<n)return false;bk.bal-=n;bkSave();return true},bal:()=>{bkLoad();return Math.floor(bk.bal)},dep:n=>{bkLoad();n=Math.min(Math.floor(n),funds());if(!(n>=1))return 0;setFunds(-n);bk.bal+=n;ae('stat','bank_deposits',1);bkSave();try{gcSfx('cash')}catch(e){}ae('max','bank_max',Math.floor(bk.bal));return n},wd:n=>{bkLoad();n=Math.min(Math.floor(n),Math.floor(bk.bal));if(!(n>=1))return 0;bk.bal-=n;setFunds(n);bkSave();try{gcSfx('cash')}catch(e){}return n}};
bp.addEventListener('click',e=>{if(e.target===bp||e.target.hasAttribute('data-x')){bp.style.display='none';return}const d=e.target.closest('[data-dep]'),w=e.target.closest('[data-wd]');const g3=e.target.closest('[data-cgive]'),g4=e.target.closest('[data-goal]');
 const g5=e.target.closest('[data-spg]');if(g5){spLoad();const v=+g5.dataset.spg;if(v&&v!==spg.goal){spg.base=spTotal();spg.hit=0;spg.w=0;spg.o=0}spg.goal=v;spSave();try{gcSfx('click')}catch(e2){}if(v)ae('stat','spend_goal_set',1);bankNote=v?'Monthly spending goal set to $'+v+'. Spending is counted from now.':'Spending goal turned off';bankRender();return}
 if(g3){cgLoad();cg.amt=+g3.dataset.cgive;if(cg.amt)cg.last=today();cgSave();try{gcSfx('click')}catch(e2){}bankNote=cg.amt?'Weekly church giving set to $'+cg.amt+'. It is sent from your savings to the churches you joined for each full week when you visit the bank (up to '+GIVE_WEEKS+' weeks at a time).'+((window.gcChurchCount&&gcChurchCount())?'':' You have not joined a church yet.'):'Church giving turned off';bankRender();return}
 if(g4){glLoad();gl.goal=+g4.dataset.goal;gl.hit=(gl.goal&&gl.given>=gl.goal)?1:0;glSave();try{gcSfx('click')}catch(e2){}if(gl.goal)ae('stat','goal_set',1);bankNote=gl.goal?'Monthly giving goal set to $'+gl.goal+'.':'Giving goal turned off';bankRender();return}
 const g2=e.target.closest('[data-give]');if(g2){gvLoad();gv.amt=+g2.dataset.give;if(gv.amt)gv.last=today();gvSave();try{gcSfx('click')}catch(e2){}bankNote=gv.amt?'Weekly missionary support set to $'+gv.amt+'. It is sent from your savings for each full week when you visit the bank (up to '+GIVE_WEEKS+' weeks at a time).':'Missionary support turned off';bankRender();return}
 if(d)bankDo('dep',d.dataset.dep);else if(w)bankDo('wd',w.dataset.wd)});
function openBank(){const g=bkInterest();bankNote=g>=1?'Interest paid since your last visit: $'+Math.floor(g).toLocaleString():'';const gm=gvProcess();if(gm)bankNote+=(bankNote?'<br>':'')+gm;const gc=cgProcess();if(gc)bankNote+=(bankNote?'<br>':'')+gc;const lp_=loanProcess();if(lp_)bankNote+=(bankNote?'<br>':'')+lp_;bankRender();bp.style.display='flex'}
// ---------- the building outside ----------
function distTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
function nearStore(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!HOURS[p.bk])continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=distTo(p,x,z);if(d<bd){bd=d;b=p}}});return b}

// ---------- the inside ----------
const FURN=[];let room=null,state=null,sx=[0];
const gC={},mC={};
const geo=(w,h,d)=>{const k=w+'|'+h+'|'+d;return gC[k]||(gC[k]=new THREE.BoxGeometry(w,h,d))};
const mt=(c,e)=>{const k=c+'|'+(e||0);return mC[k]||(mC[k]=new THREE.MeshLambertMaterial({color:c,emissive:e||0}))};
function box(g,w,h,d,x,y,z,c,e){const m=new THREE.Mesh(geo(w,h,d),mt(c,e));m.position.set(SX+x,y,SZ+z);g.add(m);return m}
function solid(g,dept,w,h,d,x,z,c){box(g,w,h,d,x,h/2,z,c);FURN.push({dept,x:SX+x,z:SZ+z,w,d})}
function sign(g,text,x,y,z,w,col,ry){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const c=cv.getContext('2d');c.fillStyle=col||'#1f6f43';c.fillRect(0,0,512,96);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(4,4,504,88);c.fillStyle='#fff';c.font='bold 52px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,50);
 const t=new THREE.CanvasTexture(cv),m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(SX+x,y,SZ+z);m.rotation.y=ry||0;g.add(m);
 for(const dx of[-w*.4,w*.4])box(g,.04,H-y-.1,.04,x+dx,(H+y)/2,z,0x555555)}
const PAL=[0xd94a3a,0xf2c14e,0x3b82c4,0x4caf50,0x9a9a94,0xff8a3d,0x8e5bb5,0xc9a36a];
function stock(g,x0,x1,z,levels,pal,seed){let k=seed;for(let x=x0+.2;x<=x1-.2;x+=.36)for(const s of[-.2,.2])for(const y of levels){k=(k*1103515245+12345)>>>0;box(g,.24,.3,.28,x,y+.15,z+s,pal[(k>>8)%pal.length])}}
function gondola(g,x0,x1,z,pal,seed){const l=x1-x0,cx=(x0+x1)/2;box(g,l,.12,.9,cx,.06,z,0x555a60);box(g,l,2,.06,cx,1.06,z,0x888d93);
 for(const y of[.45,.95,1.45])box(g,l,.05,.9,cx,y,z,0xb8bcc2);box(g,l,.1,.9,cx,2.05,z,0x2e7d4f);box(g,.08,2,.9,x0,1.06,z,0x666b72);box(g,.08,2,.9,x1,1.06,z,0x666b72);
 stock(g,x0,x1,z,[.5,1,1.5],pal,seed);FURN.push({dept:'food',x:SX+cx,z:SZ+z,w:l,d:.9})}
function build(k){
 setDims(k);FURN.length=0;const g=new THREE.Group();
 // floor (checker), ceiling, walls
 {const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');c.fillStyle='#b4b2aa';c.fillRect(0,0,64,64);c.fillStyle='#9d9b94';c.fillRect(0,0,32,32);c.fillRect(32,32,32,32);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(W/2,D/2);t.magFilter=THREE.NearestFilter;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshLambertMaterial({map:t}));f.rotation.x=-Math.PI/2;f.position.set(SX,.01,SZ);g.add(f)}
 box(g,W,.2,D,0,-.1,0,0x888888);box(g,W,.2,D,0,H+.1,0,0xbdbdbc,0x2a2a28);
 const wc=0xbebbb6;
 box(g,W,H,.25,0,H/2,-HD-.125,wc);box(g,.25,H,D,-HW-.125,H/2,0,wc);box(g,.25,H,D,HW+.125,H/2,0,wc);
 // front wall: glass storefront either side of a 2.4 m doorway
 box(g,HW-1.2,.9,.25,-(HW+1.2)/2,.45,HD+.125,wc);box(g,HW-1.2,.9,.25,(HW+1.2)/2,.45,HD+.125,wc);
 box(g,HW-1.2,H-.9-.5,.2,-(HW+1.2)/2,.9+(H-1.4)/2,HD+.125,0xbfe4ff,0x4a7aa0);box(g,HW-1.2,H-.9-.5,.2,(HW+1.2)/2,.9+(H-1.4)/2,HD+.125,0xbfe4ff,0x4a7aa0);
 box(g,HW-1.2,.5,.25,-(HW+1.2)/2,H-.25,HD+.125,wc);box(g,HW-1.2,.5,.25,(HW+1.2)/2,H-.25,HD+.125,wc);box(g,2.4,H-2.5,.25,0,2.5+(H-2.5)/2,HD+.125,wc);
 box(g,2.6,.04,1.4,0,.03,HD-.8,0x2b2b2e); // entrance mat
 // ceiling light strips
 for(const lz of[-D*.28,0,D*.28])for(const lx of[-W*.3,0,W*.3])box(g,3,.06,.35,lx,H-.03,lz,0xb8b09a,0xb8ae88);
 if(kind!=='bank'){ // coolers along the north wall: drinks and water
 {const cx=0,cz=-HD+.55,cw=W-2;box(g,cw,2.3,1,cx,1.15,cz,0x9aa2a8);box(g,cw-.4,1.7,.06,cx,1.15,cz+.5,0xbfe4ff,0x5a8fb5);
  for(const y of[.45,.95,1.45])box(g,cw-.6,.04,.8,cx,y,cz+.05,0x9aa2a8);
  let k=7;for(let x=-(cw/2-.5);x<=cw/2-.5;x+=.3)for(const y of[.5,1.0,1.5]){k=(k*1103515245+12345)>>>0;box(g,.14,.3,.14,x,y+.15,cz+.05,[0x7cc4ff,0x8aa0b0,0x4a90d9,0xffa94d,0xa6a8ac][(k>>8)%5])}
  FURN.push({dept:'drinks',x:SX+cx,z:SZ+cz,w:cw,d:1})}
 sign(g,'DRINKS & WATER',0,2.95,-HD+1.4,4.4,'#1d5c9e');
 }
 if(kind==='groc'){
 // grocery aisles
 gondola(g,-8,2,-2.8,PAL,3);gondola(g,-8,2,.4,PAL.slice().reverse(),11);
 sign(g,'GROCERY',-3,2.75,-1.2,3.4,'#1f6f43');
 // produce tables
 for(const pz of[-2.8,.4]){solid(g,'food',3.2,.85,1.4,6.5,pz,0x9a6b3f);let k=pz*7+13|0;for(let a=0;a<4;a++)for(let b=0;b<3;b++){k=(k*1103515245+12345)>>>0;box(g,.38,.22,.38,5.4+a*.72,.96,pz-.4+b*.4,[0xd94a3a,0x4caf50,0xf2c14e,0xff8a3d,0x8e5bb5][(k>>8)%5])}}
 sign(g,'FRESH PRODUCE',6.5,2.75,-1.2,3.6,'#b25e1f');
 // bakery table near the door
 solid(g,'food',3,.85,1,6.5,4.6,0xc99a62);for(let a=0;a<5;a++)box(g,.4,.18,.55,5.4+a*.55,.94,4.6,[0xd9a766,0xc98a4a,0xe8c27f][a%3]);
 sign(g,'BAKERY',6.5,2.75,3.4,2.4,'#8a4a1b');
 // checkout counter with register and cashier
 solid(g,'all',3.4,1,1.1,-6.5,4,0x9a968d);box(g,3.4,.06,1.1,-6.5,1.02,4,0x333638);box(g,.5,.4,.4,-5.9,1.25,4,0x2c3036);box(g,.42,.28,.05,-5.9,1.5,3.85,0x6dd6a0,0x2a8a5c);
 box(g,.6,.5,.35,-7.2,.25+.05,4.1,0x2e7d4f);
 standMan(g,-6.5,5.15,0x2e7d4f,{pants:0x2b2f3a},Math.PI); // cashier (v245: same body as everybody, facing the customers)
 sign(g,'CHECKOUT',-6.5,2.75,3.2,2.6,'#6b3a8a');
 // baskets near the door
 for(let i=0;i<3;i++)box(g,.5,.25+.0,.4,3.4,.13+i*.2,6.1,0xd94a3a);
  }else if(kind==='bank'){
 // bank lobby: long teller counter with glass, three tellers, ATMs, vault door and a waiting area
 solid(g,'bank',9,1.1,1.2,0,-3,0xcdbf9f);box(g,9,.06,1.2,0,1.13,-3,0x3a3a3e);
 for(const tx of[-3,0,3]){box(g,.05,1.1,.05,tx-1.4,1.7,-3.4,0x777777);box(g,2.6,1.1,.05,tx,1.75,-3.45,0xbfe4ff,0x3a6e96);standMan(g,tx,-4.2,0x1f3f7a,{pants:0x2b2f3a},0);box(g,.4,.3,.3,tx+.6,1.3,-3.2,0x2c3036)}
 sign(g,'TELLERS',0,2.8,-2.2,3,'#1f3f7a');
 for(const az of[.8,2.2]){solid(g,'bank',.7,1.5,.9,-HW+.6,az,0x4a5058);box(g,.05,.5,.6,-HW+.97,1.2,az,0x6dd6a0,0x2a8a5c)}
 sign(g,'ATM',-HW+1.2,2.6,1.5,1.4,'#2a8a5c',Math.PI/2);
 solid(g,'bank',.5,2.4,2.2,HW-.4,-1.2,0x8c9096);box(g,.2,.9,.9,HW-.8,1.3,-1.2,0xb9bdc2);box(g,.12,.12,.9,HW-.9,1.3,-1.2,0x444);box(g,.12,.9,.12,HW-.9,1.3,-1.2,0x444);
 sign(g,'VAULT',HW-1.2,2.8,-1.2,1.4,'#444',Math.PI/2);
 solid(g,null,2.4,.5,.8,3.2,2.4,0x5b3a21);solid(g,null,2.4,.5,.8,-3.2,2.4,0x5b3a21);
 solid(g,null,.6,1,.6,HW-1,3.4,0x5a3a1f);box(g,.9,.9,.9,HW-1,1.45,3.4,0x2e7d4f);
 }else{
 // small shop (convenience store / gas station): one snack aisle, a snack rack and the counter
 gondola(g,-5,0,-1.4,PAL,5);sign(g,'SNACKS',-2.5,2.75,-.3,2.6,'#1f6f43');
 solid(g,'food',2.4,.85,1,3.8,-1.2,0xc99a62);{let k=21;for(let a=0;a<4;a++)for(let b=0;b<2;b++){k=(k*1103515245+12345)>>>0;box(g,.4,.22,.35,3.1+a*.5,.96,-1.4+b*.4,PAL[(k>>8)%PAL.length])}}
 solid(g,'all',3,1,1.1,-3.6,2.2,0x9a968d);box(g,3,.06,1.1,-3.6,1.02,2.2,0x333638);box(g,.5,.4,.4,-3.1,1.25,2.2,0x2c3036);box(g,.42,.28,.05,-3.1,1.5,2.05,0x6dd6a0,0x2a8a5c);
 standMan(g,-3.6,3.35,kind==='fuel'?0xc0392b:0x2e7d4f,{pants:0x2b2f3a},Math.PI);
 sign(g,'CHECKOUT',-3.6,2.75,1.4,2.4,'#6b3a8a');
 for(let i=0;i<3;i++)box(g,.5,.25,.4,2.6,.13+i*.2,3.6,0xd94a3a);
 }
 // lights
 g.add(gcAmb());
 for(const[lx,lz]of(kind==='groc'?[[-5,-2],[5,-2],[0,3]]:kind==='bank'?[[-3,0],[3,0]]:[[-2.5,-1],[2.5,1]])){const l=new THREE.PointLight(0xc4cbd2,.28,14);l.position.set(SX+lx,3,SZ+lz);g.add(l)}
 sc.add(g);room=g}
function dispose(){if(!room)return;sc.remove(room);room.traverse(o=>{if(o.isMesh&&o.material&&o.material.map){o.material.map.dispose();o.material.dispose();if(o.geometry)o.geometry.dispose()}});room=null}
function blk(x,z,r){
 if(x<SX-HW+.3+r||x>SX+HW-.3-r||z<SZ-HD+.3+r||z>SZ+HD-.3-r){if(!(Math.abs(x-SX)<1&&z>SZ+HD-.9&&z<SZ+HD+1.2))return true}
 for(const f of FURN)if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true;
 return false}
function camClamp(){cam.position.x=clamp(cam.position.x,SX-HW+.3,SX+HW-.3);cam.position.z=clamp(cam.position.z,SZ-HD+.3,SZ+HD-.3);cam.position.y=clamp(cam.position.y,.4,H-.3)}
const inStore=()=>!!(window.HIN&&room&&state);
function atDoor(){return inStore()&&Math.abs(P.position.x-SX)<1.7&&P.position.z>SZ+HD-1.5}
function fixture(){if(!inStore())return null;let best=null,bd=1.7;for(const f of FURN){if(!f.dept)continue;const dx=Math.max(0,Math.abs(P.position.x-f.x)-f.w/2),dz=Math.max(0,Math.abs(P.position.z-f.z)-f.d/2),d=Math.hypot(dx,dz);if(d<bd){bd=d;best=f}}return best}
const hrs=k=>HOURS[k]||HOURS.groc,NAMES={groc:'Grocery store',conv:'Convenience store',fuel:'Gas station shop',bank:'Bank'};
// v57: banks are closed on Sundays and on public holidays (matched by name from the calendar).
const BANKHOL=/Christmas Day|New Year|Thanksgiving|Easter Sunday|Eid al-|Diwali|Good Friday|Independence Day|Memorial Day|Labor Day|Labour Day|Boxing Day|National Day|Republic Day/i;
function bankClosed(){try{const I=gcDateInfo();if(!I)return null;if(I.wd===0)return{m:'closed on Sundays',s:'back Monday'};const h=(I.hols||[]).find(x=>BANKHOL.test(x.n));return h?{m:'closed for '+h.n,s:'holiday'}:null}catch(e){return null}}
function openNow(k){const h=hrs(k);if(k==='bank'&&bankClosed())return false;return tod>=h[0]&&tod<h[1]}
function enter(p){
 if(drv){say('Get out of your vehicle first');return}
 if(window.HIN){return}
 if(!openNow(p.bk)){const h=hrs(p.bk),bc=p.bk==='bank'?bankClosed():null;if(bc)ae('stat','bank_closed',1);say((p.nm||'The store')+' is '+(bc?bc.m:'closed. Open '+hr(h[0])+' to '+hr(h[1])));return}
 if(window.GCD&&!p._gt){GCD.gate(p,()=>{p._gt=1;try{enter(p)}finally{p._gt=0}},{tp:1});return}   // v118: the door swings open first
 build(p.bk);storeName=p.nm||NAMES[p.bk]||'Store';
 state={out:{x:P.position.x,z:P.position.z},yaw:yaw};
 window.HIN={blk,cam:camClamp,store:1};
 P.position.set(SX,0,SZ+HD-1.6);yaw=Math.PI;pitch=0;
 try{gcSfx('door')}catch(e){}
 ae('stat','store_visits',1);say('Welcome to '+storeName+(kind==='bank'?'. Walk to a teller window or ATM and press E to bank.':'. Walk to a shelf, cooler or the checkout and press E to shop.'))}
function leave(){
 if(!inStore())return;const s=state;sp.style.display='none';bp.style.display='none';bp.style.display='none';
 window.HIN=null;try{gcSfx('door')}catch(e){}
 P.position.set(s.out.x,0,s.out.z);yaw=s.yaw;dispose();state=null;say('You left the store')}
// ---------- button and keys ----------
const bb=document.createElement('button');bb.id='storeBtn';bb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 252px);z-index:5;background:#8a4a1b;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bb);
let mode='',cur=null;
function refresh(){let t='',m='';
 if(typeof paused!=='undefined'&&!paused&&!over&&!drv){
  if(inStore()){if(atDoor()){t='🚪 LEAVE STORE · E';m='leave'}else if(fixture()){t=kind==='bank'?'🏦 BANKING · E':'🛒 SHOP · E';m='shop'}}
  else if(!window.HIN&&!(window.gcShared&&gcShared.actNow&&gcShared.actNow())){const p=nearStore(RANGE);if(p){cur=p;const op=openNow(p.bk);t=op?(p.bk==='bank'?'🏦 ENTER BANK · E':'🛒 ENTER STORE · E'):(p.bk==='bank'?'🏦':'🛒')+' CLOSED · '+(p.bk==='bank'&&bankClosed()?bankClosed().s:'opens '+hr(hrs(p.bk)[0]));m=op?'enter':'closed'}}}
 mode=m;bb.style.display=t?'block':'none';if(t&&bb.textContent!==t)bb.textContent=t}
setInterval(()=>{try{refresh()}catch(e){}},250);
function act(){
 if(paused||over)return false;
 if(inStore()){if(sp.style.display==='flex'||pk.style.display==='flex'||bp.style.display==='flex')return true;if(atDoor())leave();else{const f=fixture();if(f)openShop(f.dept);else say('Walk to a shelf, cooler or the checkout to shop, or to the door to leave')}return true}
 if(window.HIN||drv)return false;
 const p=nearStore(RANGE);if(p){enter(p);return true}
 return false}
bb.onclick=()=>{if(mode==='enter'&&cur)enter(cur);else if(mode==='closed')say('This store is closed right now');else if(mode==='leave')leave();else if(mode==='shop'){const f=fixture();if(f)openShop(f.dept)}};
const old=window.cpInteract;window.cpInteract=function(){if(act())return true;return old?old():false};
load();needsUI();
})();
;

// #### 28-gas-pumps.js
// ================= GAS PUMPS (v49): buy fuel for cars, bikes and jet skis at gas stations =================
// Every car, motorbike and jet ski has a tank (v.fuel, 0-100). Driving burns it by distance; at 0 the engine cuts out and you coast to a stop.
// Pull up near any gas station (or stand next to your vehicle there) and press E, or tap the gas button, to refuel. Pumps work any hour.
// Tuning: RANGE_M (km of driving on a full tank), RATE ($ per 1% of tank), WARN (low fuel warning level), NEAR (distance to a station).
// v68: planes have a tank too (RANGE_M.plane) but refuel at airports (airBtn), not at gas stations.
(()=>{
const $=id=>document.getElementById(id);
const RANGE_M={car:50000,moto:75000,ski:30000,plane:375000}, /* v110: metres on a full tank, 2.5x longer than before (20000, 30000, 12000, 150000) */ RATE={car:.25,moto:.12,ski:.15,plane:.5},WARN=15,NEAR=14,VNEAR=12,AIR_NEAR=120;
const NAME={car:'Car',moto:'Motorcycle',ski:'Jet ski',plane:'Airplane'};
const fm=t=>{try{return window.GARAGE&&GARAGE.fuelMul?GARAGE.fuelMul(t):1}catch(e){return 1}};
// v67: fuel cans (out of fuel help). Buy one at a station, carry up to CAN_MAX, and pour one into a vehicle on foot to add CAN_PCT percent.
// v231: with realism on (every pace but Quick) gentle driving saves fuel and flat out burns up to 1.65x
function fuelSpeed(v){try{if(!window.gcRealism||!gcRealism()||(v.t!=='car'&&v.t!=='moto'))return 1;const mx=(window.GARAGE&&GARAGE.eff?GARAGE.eff(v.t).max:30)||30,r=Math.min(1,Math.abs(v.v)/mx);return .75+.9*r*r}catch(e){return 1}}
const CAN_PCT=30,CAN_MAX=5,CAN_MARK=1.25;
const cnKey=()=>'gc_fuelcan_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const canRead=()=>{try{return Math.max(0,Math.min(CAN_MAX,Math.floor(+localStorage.getItem(cnKey()))||0))}catch(e){return 0}};
function canWrite(n){try{localStorage.setItem(cnKey(),String(Math.max(0,Math.min(CAN_MAX,n))));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}}
// v58: fuel prices change by country (1 = the US price). Countries not listed pay the base price.
const CMUL={gb:1.9,de:1.9,fr:1.8,it:2,nl:2.1,no:2,dk:2,se:1.8,fi:2,ch:1.8,be:1.9,at:1.7,ie:1.8,pt:1.7,es:1.5,gr:1.9,pl:1.3,cz:1.5,hu:1.5,ro:1.3,tr:.9,jp:1.2,kr:1.3,au:1.2,nz:1.4,ca:1.1,mx:.95,br:1.3,ar:.9,cl:1.2,co:.8,pe:1.1,in:1.2,pk:.9,bd:.9,id:.7,my:.45,th:.9,vn:.9,sg:2,ph:1,ng:.5,gh:.9,ke:1.2,ug:1.3,tz:1.2,za:.95,eg:.35,et:.5,sa:.3,ru:.6,ua:1.1,ec:.7,ve:.05,bo:.7};
// v64: tank levels are saved per account or guest (gc_tank_<id> = {car,moto,ski}); a new vehicle starts with the fuel you left in the last one of its type
const tkKey=()=>'gc_tank_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
function tankRead(){try{return JSON.parse(localStorage.getItem(tkKey())||'{}')||{}}catch(e){return{}}}
function tankInit(v){const o=tankRead(),f=o[v.t];if(typeof f==='number'&&f>=0&&f<100){v.fuel=Math.max(v.t==='plane'?25:0,Math.min(100,f));v.fw=v.fuel<=WARN?1:0;ae('stat','tank_resumed',1)}else v.fuel=100;v.fd=1}
function tankSave(){try{const o=tankRead();let ch=false;vs.forEach(v=>{if(v.fd&&v.fuel!=null&&RANGE_M[v.t]&&!v.crashed){v.fd=0;o[v.t]=Math.round(v.fuel*10)/10;ch=true}});if(ch){localStorage.setItem(tkKey(),JSON.stringify(o));if(window.gcCloudSave)window.gcCloudSave()}}catch(e){}}
setInterval(tankSave,3000);window.addEventListener('pagehide',tankSave);
const cMul=()=>{try{return CMUL[(typeof placeCC!=='undefined'&&placeCC)||'']||1}catch(e){return 1}};window.gcFuelMul=cMul; // v74: shops use a milder version of the same country price level
const rateOf=t=>RATE[t]*cMul();
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const funds=()=>Math.floor(missionReward);
function setFunds(d){missionReward=Math.max(0,missionReward+d);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
// fuel use, called from driveStep every frame for the driven vehicle; returns the throttle to use (0 when the tank is empty)
window.gcFuelUse=function(v,dt,f){
 if(!RANGE_M[v.t])return f;
 if(v.fuel==null)tankInit(v);
 if(v.fuel>0){v.fuel=Math.max(0,v.fuel-Math.abs(v.v)*dt*100/(RANGE_M[v.t]*fm(v.t))*fuelSpeed(v));v.fd=1;
  if(v.fuel<=WARN&&!v.fw){v.fw=1;say(v.t==='plane'?'Low fuel! Land at an airport to refuel.':'Low fuel! Find a gas station.')}
  if(v.fuel<=0){say('Out of fuel! The engine cuts out.');ae('stat','ran_dry',1)}}
 else if(Math.abs(v.v)<.3&&f!==0&&!v.fe){v.fe=1;say(v.t==='plane'?'Out of fuel. Refuel at an airport or use a fuel can.':'Out of fuel. Find a gas station or use a fuel can (walk or push on)...')}
 return v.fuel<=0?0:f};
// ---------- HUD ----------
const fh=document.createElement('div');fh.id='fuelHud';fh.style.cssText='font-size:12px;font-weight:800;margin-top:2px;display:none';{const top=$('top');if(top)top.appendChild(fh)}
function hud(){const v=window.drv||(typeof drv!=='undefined'?drv:null);
 if(v&&RANGE_M[v.t]){const f=Math.round(v.fuel==null?100:v.fuel);fh.style.display='block';fh.innerHTML='<span style="color:'+(f<=0?'#ff6b5e':f<=WARN?'#ffd27a':'#fff')+'">⛽ Fuel '+f+'%</span>'}
 else fh.style.display='none'}
setInterval(()=>{try{hud()}catch(e){}},250);
// ---------- finding a station and a vehicle ----------
function distTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
let sd=0;
// on foot right at the shop door E enters the store, so the pumps only answer a little further away (or while driving)
function nearStation(){if(window.HIN)return null;let b=null,bd=NEAR;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.bk!=='fuel')continue;if(x<p.x0-NEAR||x>p.x1+NEAR||z<p.z0-NEAR||z>p.z1+NEAR)continue;const d=distTo(p,x,z);if(d<bd){bd=d;b=p}}});sd=bd;return b}
let mode='gas';const kindOK=v=>!!RANGE_M[v.t]&&((mode==='air')===(v.t==='plane'));
function target(){const d=typeof drv!=='undefined'?drv:null;if(d)return kindOK(d)?d:null;let b=null,bd=VNEAR;vs.forEach(v=>{if(v.crashed||!kindOK(v))return;const k=vdist(v);if(k<bd){bd=k;b=v}});return b}
// ---------- panel ----------
const gp=document.createElement('div');gp.id='gasPop';gp.className='pop';gp.innerHTML='<div class="popCard"><h2><span id="gasTitle">⛽ Gas station</span> <button class="x" data-x>Close</button></h2><div id="gasBody"></div></div>';document.body.appendChild(gp);
let stName='Gas station';
function render(){const v=target();if(!v){$('gasTitle').textContent=(mode==='air'?'✈️ ':'⛽ ')+stName;$('gasBody').innerHTML='<p style="font-size:13px">No vehicle at the pumps. Bring a car, motorcycle or jet ski here to refuel, or buy a fuel can to carry to an empty vehicle.</p>'+canRow();return}
 if(v.fuel==null)tankInit(v);const f=Math.round(v.fuel),miss=Math.floor(100-v.fuel),r=rateOf(v.t),rows=[[10,'+10%'],[25,'+25%'],[miss,'Fill up']];
 $('gasTitle').textContent=(mode==='air'?'✈️ ':'⛽ ')+stName;
 $('gasBody').innerHTML='<div style="font-size:13px;margin-bottom:6px">'+NAME[v.t]+' tank: <b>'+f+'%</b> &nbsp; Wallet <b>$'+funds().toLocaleString()+'</b></div><div style="height:14px;border-radius:7px;background:#0007;border:1px solid #fff4;overflow:hidden;margin-bottom:10px"><div style="height:100%;width:'+f+'%;background:'+(f<=WARN?'#d9534f':'#4caf50')+'"></div></div>'
  +(miss<1?'<p style="font-size:13px">The tank is full.</p>':rows.map(([n,l],i)=>{const q=Math.min(n,miss);if(i<2&&q<1)return'';const c=Math.max(1,Math.ceil(q*r));return'<div class="srow"><span class="si">⛽</span><span class="sn">'+l+(i<2&&q<n?' (to full)':'')+' <small>$'+r.toFixed(2)+' per 1%'+(cMul()!==1?' ('+(cMul()>1?'pricey':'cheap')+' here, '+Math.round(cMul()*100)+'% of the US price)':'')+'</small></span><button data-gas="'+q+'"'+(funds()<c?' style="opacity:.5"':'')+'>$'+c+'</button></div>'}).join(''))+canRow()+(window.gcTireAirRow?gcTireAirRow(v.t):'')}
function canPrice(){return Math.max(5,Math.ceil(CAN_PCT*RATE.car*cMul()*CAN_MARK))}
function canRow(){const n=canRead(),c=canPrice();return '<div class="srow" style="margin-top:10px;border-top:1px solid #fff3;padding-top:8px"><span class="si">🛢️</span><span class="sn">Fuel can <small>adds '+CAN_PCT+'% to any vehicle when you pour it in on foot &middot; you carry '+n+'/'+CAN_MAX+'</small></span><button data-can="1"'+(funds()<c||n>=CAN_MAX?' style="opacity:.5"':'')+'>'+(n>=CAN_MAX?'FULL':'$'+c)+'</button></div>'}
function buyCan(){const n=canRead(),c=canPrice();if(n>=CAN_MAX){say('You can only carry '+CAN_MAX+' fuel cans');return}if(funds()<c){say('Not enough money for a fuel can');return}setFunds(-c);canWrite(n+1);try{gcSfx('cash')}catch(e){}ae('stat','gas_spent',c);ae('stat','cans_bought',1);say('Bought a fuel can for $'+c+'. You carry '+(n+1));render()}
function canTarget(){if(typeof drv!=='undefined'&&drv)return null;if(window.HIN||canRead()<1)return null;let b=null,bd=8;vs.forEach(v=>{if(v.crashed||!RANGE_M[v.t])return;const k=vdist(v);if(k>=bd)return;if(v.fuel==null)tankInit(v);if(v.fuel>=99.5)return;bd=k;b=v});return b}
function useCan(v){const n=canRead();if(n<1)return;const add=Math.min(CAN_PCT,100-v.fuel);v.fuel=Math.min(100,v.fuel+add);v.fw=0;v.fe=0;v.fd=1;canWrite(n-1);try{gcSfx('cash')}catch(e){}ae('stat','cans_used',1);say('Poured in a fuel can: '+NAME[v.t]+' tank '+Math.round(v.fuel)+'%. '+(n-1)+' left')}
function buy(q){const v=target();if(!v)return;if(v.fuel==null)tankInit(v);const r=rateOf(v.t);q=Math.min(+q,Math.floor(100-v.fuel));if(q<1)return;
 let c=Math.max(1,Math.ceil(q*r));if(funds()<c){q=Math.floor(funds()/r);c=Math.max(1,Math.ceil(q*r));if(q<1||funds()<c){say('Not enough money for gas');return}}
 setFunds(-c);v.fuel=Math.min(100,v.fuel+q);v.fw=0;v.fe=0;v.fd=1;try{gcSfx('cash')}catch(e){}
 ae('stat','gas_spent',c);ae('stat','fillups',1);if(v.t==='plane')ae('stat','plane_fills',1);if(cMul()>=1.7)ae('stat','pricey_fill',1);if(cMul()<=.6)ae('stat','cheap_fill',1);say('Pumped '+q+'% for $'+c+'. Tank '+Math.round(v.fuel)+'%');render()}
gp.addEventListener('click',e=>{if(e.target===gp||e.target.hasAttribute('data-x')){gp.style.display='none';return}const ar=e.target.closest('[data-air]');if(ar){if(window.gcTireAirFill&&gcTireAirFill(ar.dataset.air))render();return}const cn=e.target.closest('[data-can]');if(cn){buyCan();return}const b=e.target.closest('[data-gas]');if(b)buy(b.dataset.gas)});
function open(p){const v=target();if(!v){if(typeof drv!=='undefined'&&drv&&drv.t==='plane'){say('Planes cannot refuel at gas stations');return}
  if(typeof drv!=='undefined'&&drv)return}
 mode='gas';stName=p.nm||'Gas station';render();gp.style.display='flex'}
// ---------- button and key ----------
const bb=document.createElement('button');bb.id='gasBtn';bb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 306px);z-index:5;background:#a8321f;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bb);
const cb=document.createElement('button');cb.id='canBtn';cb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 360px);z-index:5;background:#7a5a1e;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(cb);
cb.onclick=()=>{const v=canTarget();if(v)useCan(v)};
// v68: airplanes refuel at any mapped airport (near a runway, on the ground and almost stopped)
const ab=document.createElement('button');ab.id='airBtn';ab.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 414px);z-index:5;background:#1b4f7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(ab);
function airPlane(){if(window.HIN||typeof nearestAirportRunway!=='function')return null;const a=nearestAirportRunway();if(!a||a.dist>AIR_NEAR)return null;let b=null;
 if(typeof drv!=='undefined'&&drv){if(drv.t!=='plane'||agl(drv)>2.5||Math.abs(drv.v)>8)return null;b=drv}
 else{let bd=VNEAR;vs.forEach(v=>{if(v.t!=='plane'||v.crashed)return;const k=vdist(v);if(k<bd){bd=k;b=v}})}
 if(!b)return null;if(b.fuel==null)tankInit(b);return b.fuel<99.5?b:null}
function openAir(){mode='air';stName=((typeof nearestAirportRunway==='function'&&nearestAirportRunway())||{}).name||'Airport';stName+=' fuel';render();gp.style.display='flex'}
ab.onclick=()=>{if(airPlane())openAir()};
let cur=null;
setInterval(()=>{try{if(gp.style.display!=='flex')mode='gas';let t='';cur=null;if(typeof paused!=='undefined'&&!paused&&!over&&gp.style.display!=='flex'){const p=nearStation();if(p&&(target()||!drv)&&(drv||sd>4.6)){cur=p;t=target()?'⛽ BUY GAS · E':'🛢️ BUY FUEL CAN · E'}}bb.style.display=t?'block':'none';if(t)bb.textContent=t;const ct=(!cur&&typeof paused!=='undefined'&&!paused&&!over)?canTarget():null;cb.style.display=ct?'block':'none';if(ct)cb.textContent='🛢️ USE FUEL CAN ('+canRead()+') · E';const ap=(!cur&&!ct&&typeof paused!=='undefined'&&!paused&&!over&&gp.style.display!=='flex')?airPlane():null;ab.style.display=ap?'block':'none';if(ap)ab.textContent='✈️ REFUEL PLANE · E'}catch(e){}},250);
bb.onclick=()=>{if(cur)open(cur)};
const old=window.cpInteract;window.cpInteract=function(){
 if(!paused&&!over&&gp.style.display==='flex')return true;
 const p=nearStation();if(p&&(target()||!drv)&&!(window.HIN)&&(drv||sd>4.6)){open(p);return true}
 const ap=airPlane();if(ap){openAir();return true}
 const ct=canTarget();if(ct){useCan(ct);return true}
 return old?old():false};
})();
// ================= v69: give food or water to people in need =================
// About one pedestrian in four is hungry (orange marker) or thirsty (blue marker). Stand close, and with food or water in your pack press E (or the GIVE button).
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const THX=['Thank you so much. God bless you.','I really needed that. Thank you.','You are very kind. Thank you!','Thank you. Why are you helping me?','Bless you, friend.'];
const AMEN=['Amen. I will not forget this.','Nobody has prayed for me in a long time. Thank you.','Amen. Maybe I should visit a church again.','That means a lot. God bless you.'];
let pend=0,px=0,pz=0;
const canPray=()=>pend>Date.now()&&Math.hypot(P.position.x-px,P.position.z-pz)<8&&!(typeof drv!=='undefined'&&drv)&&!window.HIN;
function pray(){pend=0;ae('stat','needy_prayed',1);try{gcSfx('click')}catch(e){}say('You pray with them for a moment. They say: \u201C'+AMEN[Math.floor(Math.random()*AMEN.length)]+'\u201D')}
// v71: E after helping opens a longer conversation (window.gcTalk, in the v71 block below); without it the old one-line prayer still works
function talk(){if(window.gcNeedyTalk){pend=0;window.gcNeedyTalk(THX[Math.floor(Math.random()*THX.length)])}else pray()}
const btn=document.createElement('button');btn.id='shareBtn';btn.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 468px);z-index:5;background:#8a4a1b;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(btn);
function find(){try{if(typeof drv!=='undefined'&&drv)return null;if(window.HIN||(typeof paused!=='undefined'&&(paused||over))||!window.gcPedNeed)return null;return window.gcPedNeed(3.2)}catch(e){return null}}
setInterval(()=>{try{const o=find();let t='';if(o){const has=window.gcPackHas&&gcPackHas(o.need);t=has?(o.need==='food'?'🍞 GIVE FOOD · E':'💧 GIVE WATER · E'):(o.need==='food'?'🍞 HUNGRY · no food in pack':'💧 THIRSTY · no water in pack')}if(!o&&canPray())t='💬 TALK WITH THEM · E';btn.style.display=t?'block':'none';if(t)btn.textContent=t}catch(e){}},250);
function give(){const o=find();if(!o){if(canPray()){talk();return true}return false}const food=o.need==='food',it=window.gcPackGive&&gcPackGive(o.need);
 if(!it){say('This person is '+(food?'hungry':'thirsty')+'. You have no '+(food?'food':'water')+' in your pack. Grocery stores sell some.');return true}
 o.clear();try{gcSfx('cash')}catch(e){}
 pend=Date.now()+12000;px=P.position.x;pz=P.position.z;
 ae('stat','needy_helped',1);ae('stat',food?'needy_fed':'needy_watered',1);
 say('You give '+it.n.toLowerCase()+' to someone in need. They say: \u201C'+THX[Math.floor(Math.random()*THX.length)]+'\u201D (E to talk with them)');return true}
btn.onclick=()=>{give()};
const old=window.cpInteract;window.cpInteract=function(){if(give())return true;return old?old():false};
})();
// ================= v70: stay the night at a hotel or motel (sleep somewhere other than your own bed) =================
// Walk up to any mapped hotel or motel and press E (or the STAY button). A room costs PRICE dollars, then you rest like in your own bed (energy full, and the clock skips to 7 AM unless it runs in real time).
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const PRICE={hotel:70,motel:35},NEAR=6;
const funds=()=>Math.floor(missionReward);
const btn=document.createElement('button');btn.id='hotelBtn';btn.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 522px);z-index:5;background:#3b4f7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(btn);
function dist(p,x,z){if(typeof inPoly==='function'&&inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
function nearHotel(){try{if(window.HIN||(typeof drv!=='undefined'&&drv)||(typeof pax!=='undefined'&&pax)||(typeof paused!=='undefined'&&(paused||over)))return null;let b=null,bd=NEAR;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.bk!=='hotel'&&p.bk!=='motel')continue;if(x<p.x0-NEAR||x>p.x1+NEAR||z<p.z0-NEAR||z>p.z1+NEAR)continue;const d=dist(p,x,z);if(d<bd){bd=d;b=p}}});return b}catch(e){return null}}
function stay(p){const c=PRICE[p.bk];if(funds()<c){say('A room costs $'+c+'. You have $'+funds()+'.');return}
 if(!true)return;
 if(!window.gcSleepIn){say('The room is not ready yet');return}
 window.gcSleepIn(()=>{if(funds()<c)return false;missionReward=Math.max(0,missionReward-c);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();ae('stat','hotel_stays',1);ae('stat','hotel_spent',c);try{gcSfx('door')}catch(e){}return true})}
let cur=null;
setInterval(()=>{try{cur=nearHotel();btn.style.display=cur?'block':'none';if(cur)btn.textContent='🛏️ STAY THE NIGHT · $'+PRICE[cur.bk]+' · E'}catch(e){}},300);
btn.onclick=()=>{const h=nearHotel();if(h)stay(h)};
const old=window.cpInteract;window.cpInteract=function(){const h=nearHotel();if(h){stay(h);return true}return old?old():false};
})();
// ================= v71: conversations (people you helped, shop cashiers) =================
// window.gcTalk({title, who, start, nodes}) shows a small dialogue: the other person's words, then buttons for what you say or do.
// A node is {t: text or function returning text, e: optional function run when the node opens, o: [[button label, next node id or null to end, optional function], ...]}.
// Scripts: gcNeedyTalk(thanks) after you give food or water; gcCashierChat(storeName) from the shop panel. Stats gospel_talks, talk_invited, needy_prayed, cashier_chats, cashier_prayed.
(()=>{
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
// ---- v72 prayer list: requests you collect in conversations, answers that come later. Saved per account or guest (gc_prayers_<id>, cloud synced).
// Entry: {id, who, place, req, ans, t (asked), d (answered, 0 = open), lp (last day prayed), auto (answers itself after AUTO_MS; used for people you cannot find again)}
// Cashier requests are answered when you chat with that cashier again after FOLLOW_MS; auto requests after AUTO_MS of play.
const FOLLOW_MS=10*60000,AUTO_MS=20*60000,PMAX=60;
const pk_=()=>'gc_prayers_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const pLoad=()=>{try{const o=JSON.parse(localStorage.getItem(pk_())||'null');return o&&Array.isArray(o.l)?{l:o.l,v:o.v&&typeof o.v==='object'?o.v:{}}:{l:[],v:{}}}catch(e){return{l:[],v:{}}}};
const pSave=o=>{try{if(o.l.length>PMAX)o.l.length=PMAX;localStorage.setItem(pk_(),JSON.stringify(o));if(window.cpDirty)window.cpDirty()}catch(e){}};
const dayStr=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function addPrayer(who,place,req,ans,auto){const o=pLoad();if(o.l.some(p=>!p.d&&p.who===who&&p.place===place&&p.req===req))return;
 o.l.unshift({id:Date.now(),who,place,req,ans,t:Date.now(),d:0,lp:'',auto:auto?1:0});pSave(o);ae('stat','prayer_requests',1);
 try{say('Added to your prayer list (Phone > My Ministry > Prayer list)')}catch(e){}}
function answerPrayer(id){const o=pLoad(),p=o.l.find(x=>x.id===id);if(!p||p.d)return;p.d=Date.now();pSave(o);ae('stat','prayers_answered',1);
 try{if(window.gcJrAdd)gcJrAdd('Prayer answered: '+p.req+' ('+p.who+')')}catch(e){}
 try{say('Prayer answered! '+p.ans)}catch(e){}try{gcSfx('fanfare')}catch(e){}}
setInterval(()=>{try{if(typeof paused!=='undefined'&&(paused||over))return;const o=pLoad(),n=Date.now(),p=o.l.find(x=>!x.d&&x.auto&&n-x.t>AUTO_MS);if(p)answerPrayer(p.id)}catch(e){}},30000);
{const st=document.createElement('style');st.textContent='.prr{background:#0004;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px}.prr small{opacity:.75;display:block}.prr button{margin-top:6px;border:0;border-radius:8px;padding:8px 12px;background:#287b4b;color:#fff;font-weight:800;min-height:38px}.prr.done{border-left:3px solid #ffd27a}';document.head.appendChild(st)}
const pp=document.createElement('div');pp.id='prayPop';pp.className='pop';pp.innerHTML='<div class="popCard how"><h2>\uD83D\uDE4F Prayer list <button class="x" data-x>Close</button></h2><div id="prBody"></div></div>';document.body.appendChild(pp);
function prRender(){const o=pLoad(),open=o.l.filter(p=>!p.d),done=o.l.filter(p=>p.d),today=dayStr();
 const row=p=>'<div class="prr'+(p.d?' done':'')+'"><b>'+esc(p.who)+'</b>'+(p.place?' <small style="display:inline">at '+esc(p.place)+'</small>':'')+'<br>'+esc(p.req)+(p.d?'<small>Answered: '+esc(p.ans)+'</small>':(p.lp===today?'<small>You prayed today</small>':'<br><button data-pr="'+p.id+'">\uD83D\uDE4F Pray now</button>')+(p.auto?'':'<small>Visit '+esc(p.who)+' again to ask how it went</small>'))+'</div>';
 document.getElementById('prBody').innerHTML='<h3>PRAYING FOR ('+open.length+')</h3>'+(open.length?open.map(row).join(''):'<p style="font-size:13px;opacity:.85">No open requests. Ask people how they are doing: shop cashiers and people you help will tell you.</p>')+'<h3 style="margin-top:12px">ANSWERED ('+done.length+')</h3>'+(done.length?done.map(row).join(''):'<p style="font-size:13px;opacity:.85">Answers show up here.</p>')}
pp.addEventListener('click',e=>{if(e.target===pp||e.target.hasAttribute('data-x')){pp.style.display='none';return}const b=e.target.closest('[data-pr]');if(!b)return;
 const o=pLoad(),p=o.l.find(x=>x.id===+b.dataset.pr);if(!p||p.d||p.lp===dayStr())return;p.lp=dayStr();pSave(o);ae('stat','prayers_prayed',1);try{gcSfx('click')}catch(er){}try{say('You pray for '+p.who+'.')}catch(er){}prRender()});
window.gcPrayers=()=>{prRender();pp.style.display='flex'};window.gcAddPrayer=addPrayer;
{const st=document.createElement('style');st.textContent='#talkPop{z-index:40}.tkWho{font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900;margin-bottom:4px}.tkSay{background:#0005;border-left:3px solid #8fc7a1;border-radius:8px;padding:10px 12px;font-size:14px;line-height:1.45;margin-bottom:10px}.tkYou{background:#1d332b;border-left-color:#ffd27a;font-style:italic}.tkO button{display:block;width:100%;text-align:left;margin:6px 0;border:1px solid #ffffff44;border-radius:9px;padding:11px 12px;background:#263d34;color:#fff;font-weight:800;font-size:13px;min-height:44px;cursor:pointer}.tkO button:hover{background:#287b4b}';document.head.appendChild(st)}
const tp=document.createElement('div');tp.id='talkPop';tp.className='pop';tp.innerHTML='<div class="popCard"><h2><span id="tkTitle">Conversation</span> <button class="x" data-x>Leave</button></h2><div id="tkBody"></div></div>';document.body.appendChild(tp);
let cur=null,last='';
function show(id){const n=cur.nodes[id];if(!n){close();return}
 if(n.e){try{n.e()}catch(e){}}
 const t=typeof n.t==='function'?n.t():n.t;
 document.getElementById('tkBody').innerHTML=(last?'<div class="tkSay tkYou">'+esc(last)+'</div>':'')+'<div class="tkWho">'+esc(cur.who)+'</div><div class="tkSay">'+esc(t)+'</div><div class="tkO">'+n.o.map((o,i)=>'<button data-o="'+i+'">'+esc(o[0])+'</button>').join('')+'</div>';
 cur.at=id}
function close(){tp.style.display='none';cur=null;last=''}
tp.addEventListener('click',e=>{if(e.target===tp||e.target.hasAttribute('data-x')){close();return}
 const b=e.target.closest('[data-o]');if(!b||!cur)return;const o=cur.nodes[cur.at].o[+b.dataset.o];if(!o)return;
 try{if(o[2])o[2]()}catch(er){}try{gcSfx('click')}catch(er){}
 if(o[1]){last=o[0];show(o[1])}else close()});
window.gcTalk=c=>{if(!c||!c.nodes||!c.nodes[c.start])return;cur=c;last='';document.getElementById('tkTitle').textContent='💬 '+(c.title||'Conversation');tp.style.display='flex';show(c.start)};
// shared parts of both conversations: the gospel, an invitation and a prayer
const gospel=(who,hero)=>({
 e:()=>ae('stat','gospel_talks',1),
 t:()=>'You share simply: God made us and loves us. Our sin separates us from Him, but Jesus died and rose again so we can be forgiven and have new life. '+pick([hero+' listens quietly, then says: \u201CI have never heard it said like that. I would like to know more.\u201D',hero+' is quiet for a moment. \u201CI need to think about it. Thank you for telling me.\u201D',hero+' nods slowly. \u201CMy grandmother used to talk about this. I think I miss it.\u201D']),
 o:[['Invite them to church','inv'],['Pray with them','pray'],['Say goodbye',null]]});
const invite={e:()=>ae('stat','talk_invited',1),t:'\u201CI might come. When is it?\u201D You tell them: Sunday at 10 in the morning, and Wednesday evening at 7. They say they will think about it.',o:[['Pray with them','pray'],['Say goodbye',null]]};
// ---- people you helped with food or water (v69)
const NEEDY=[['I lost my job, and I am scared about next month.','finding work','Someone I helped found a job. They are working again.'],['My family and I have nowhere steady to stay.','a safe place to stay','Someone I helped found a place to stay for their family.'],['I have been sick for weeks and cannot afford a doctor.','healing and help with medical bills','Someone I helped is recovering well, and a clinic helped with the bills.']];
window.gcNeedyTalk=thanks=>{const ns=pick(NEEDY);let askedD=0;
 const nodes={
  a:{t:'\u201C'+thanks+' Why are you helping me?\u201D',o:[['Because God loves you.','b'],['Because someone once helped me.','b'],['I just saw that you needed it.',null]]},
  b:{t:'\u201CNobody has done something like that for me in a long time. What do you mean, God loves me?\u201D',o:[['Share the gospel','c'],['Pray with them','pray'],['Ask how they are doing','d']]},
  d:{e:()=>{askedD=1},t:'\u201CIt has been hard. '+ns[0]+'\u201D',o:[['Pray for them','pray'],['Share hope in Jesus','c'],['Say goodbye',null]]},
  c:gospel('them','They'),inv:invite,
  pray:{e:()=>{ae('stat','needy_prayed',1);if(askedD)addPrayer('Someone I helped','',ns[1],ns[2],1)},t:()=>'You pray together. They say: \u201C'+pick(['Amen. I will not forget this.','Nobody has prayed for me in a long time. Thank you.','Amen. Maybe I should visit a church again.','That means a lot. God bless you.'])+'\u201D',o:[['Say goodbye',null]]}};
 window.gcTalk({title:'Someone you helped',who:'THEM',start:'a',nodes})};
// ---- shop cashiers (v71): chat from the shop panel; one counted chat per cashier every 3 minutes
const NAMES=['Maria','Sam','Priya','Daniel','Grace','Luis','Amy','Tom','Aisha','Joon','Elena','Ben'];
const nameFor=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return NAMES[Math.abs(h)%NAMES.length]};
const lastChat={};
const STORIES=[['Long shift. My mom is in the hospital and I am worried about her.','my mother in the hospital','My mom is home from the hospital and getting stronger. The doctors were surprised!'],['Honestly, a bit rough. Money is tight this month.','money to pay the bills','A bill I was dreading got paid by a relative I had not heard from in years.'],['Pretty good! My daughter started school today and I am a proud mom.','my daughter\u2019s first year of school','My daughter loves school and already has a best friend.'],['Tired. I work two jobs and I have not slept much.','rest and a better schedule','I finally got a better schedule. I am sleeping again!']];
window.gcCashierChat=store=>{const nm=nameFor(store),WHO=nm.toUpperCase()+' \u00B7 CASHIER';
 const st=pick(STORIES),story=st[0],pr=pLoad(),visits=pr.v[store]||0,now=Date.now();
 const fu=pr.l.find(p=>!p.d&&!p.auto&&p.who===nm&&p.place===store&&now-p.t>FOLLOW_MS);
 const hi=fu?'\u201COh, it is you! I have to tell you what happened after you prayed. '+fu.ans+'\u201D':visits>=5?'\u201CMy favorite customer is back! Did you find everything you needed?\u201D':visits>=1?'\u201CWelcome back! Good to see you again. Did you find everything?\u201D':'\u201CHi, welcome in! Did you find everything you needed?\u201D';
 const nodes={
  a:{e:fu?()=>answerPrayer(fu.id):null,t:hi,o:fu?[['Praise God! I am so glad.','thx'],['Share what God has done','c']]:[['Yes, thank you. How is your day going?','b'],['Yes, thanks!',null]]},
  thx:{t:'\u201CThank you for caring about me. Please come back and visit.\u201D',o:[['Say goodbye',null]]},
  b:{e:()=>{const t=Date.now();if(t-(lastChat[store]||0)>180000){lastChat[store]=t;ae('stat','cashier_chats',1);const o=pLoad();o.v[store]=(o.v[store]||0)+1;pSave(o);ae('max','cashier_visits',o.v[store])}},t:'\u201C'+story+' Thanks for asking. Most people just pay and go.\u201D',o:[['Can I pray for you?','pray'],['Share hope in Jesus','c'],['Encourage them','enc']]},
  enc:{t:'\u201CThat really helped. You made my day better.\u201D',o:[['Say goodbye',null]]},
  c:gospel(nm,nm),inv:invite,
  pray:{e:()=>{ae('stat','cashier_prayed',1);if(!fu)addPrayer(nm,store,st[1],st[2],0)},t:'\u201CThank you. That means a lot. Really.\u201D '+nm+' blinks and smiles.',o:[['Say goodbye',null]]}};
 window.gcTalk({title:store,who:WHO,start:'a',nodes})};
})();
;
