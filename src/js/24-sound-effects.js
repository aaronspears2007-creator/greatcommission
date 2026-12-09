// ================= SOUND EFFECTS (v32) =================
// Everything is synthesized with WebAudio, so there are no audio files to host. Call gcSfx('name') from anywhere.
// Names: click step splash ding cash buzz door bell banner ach thunder crash knock fanfare lift touch dooropen bird cricket. Loops: vehicle engines, rain, wind, disaster rumble. v37 also adds ambient birds (day) and crickets (night). Toggle: Menu > Sound.
// Tuning: SVL (the three Effects volume levels), the SFX table (each sound is a few tone()/noise() calls) and the loop block at the bottom.
(()=>{
const SVL=[.2,.5,.85];let sv=1,on=true;try{on=localStorage.getItem('gc_sound')!=='off';const q=parseInt(localStorage.getItem('gc_sfxvol'),10);if(q>=0&&q<=2)sv=q}catch(e){}
const VOL_=()=>SVL[sv];
let ac=null,master=null,nb=null,eng=null,eng2=null,rain=null,rum=null,wnd=null,tir=null,ambT=3,pAir=false;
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
 if(typeof drv!=='undefined'&&drv){const k=Math.abs(drv.v||0)*3.6,pl=drv.t==='plane';eng.o.frequency.setTargetAtTime(pl?70+k*.25:42+k*1.4,t,.08);eng.f.frequency.setTargetAtTime(pl?700:300+k*8,t,.1);eng.g.gain.setTargetAtTime((pl?.5:drv.t==='bike'?0:drv.t==='scoot'?.03:.14)*(.05+Math.min(.1,k/600)),t,.1)}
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
