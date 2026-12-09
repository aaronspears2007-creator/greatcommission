// ================= v111 SMALL UPDATES: pets (adopt a dog or cat that follows you) and camping (a campfire evening that restores energy) =================
// Pets are built with the v104 wildlife model maker (gcWildTest.mk). Saved as gc_pet_<id>. Camping reuses the rest-and-play helpers (gcLeisure) so it counts toward the weekly goal.
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k+uid()))||d}catch(e){return d}},wj=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v));window.cpDirty&&cpDirty()}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pay=n=>{if(missionReward<n){sy('You need $'+n+' for that.');return false}missionReward-=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}sfx('cash');return true};
// ---------------- PETS ----------------
const COATS={dog:[['golden',0xc8924a],['chocolate',0x5a3a28],['cream',0xe8e0d0],['gray',0x8a8a8a]],cat:[['orange',0xd9863a],['black',0x2b2b2e],['gray',0x9a9a9e],['cream',0xe8dcc8]]};
const PRICE={dog:40,cat:30},FOOD=3,HUNGER_HRS=8;
let pet=rj('gc_pet_',null),pg=null,pp={x:0,z:0,yaw:0,ph:0,sp:0,gone:1},tm=0,lastT=performance.now(),lastP=null,walkAcc=0,hungryMsg=0,patCd=0;
const hunger=()=>pet?Math.max(0,Math.min(100,100-(Date.now()-pet.fed)/(HUNGER_HRS*3600e3)*100)):0;
const emo=()=>pet&&pet.t==='cat'?'\uD83D\uDC08':'\uD83D\uDC15';
function drop(){if(!pg)return;try{sc.remove(pg);pg.traverse(o=>{if(o.geometry)o.geometry.dispose()})}catch(e){}pg=null}
function build(){drop();if(!pet)return;try{const base=gcWildTest.REG.gen[1][2],coat=(COATS[pet.t][pet.c]||COATS[pet.t][0])[1];
 const def=Object.assign({},base,pet.t==='dog'?{n:'Dog',c:coat,tc:coat,d:0xf3ece0,L:.8,H:.42,w:.28,bh:.3,hd:.22,nk:.2,lean:.5,ear:.1,tl:'bush',fc:0x2b2420}:{n:'Cat',c:coat,tc:coat,d:0xf3ece0,L:.5,H:.22,w:.17,bh:.2,hd:.14,nk:.1,lean:.5,ear:.1,tl:'lg',fc:0x2b2420});
 pg=gcWildTest.mk(def);pg.visible=false;sc.add(pg);pp.gone=1}catch(e){pg=null}}
const spotNear=()=>{const p=P.position;for(const o of[[2.4,1.6],[-2.4,1.6],[2.4,-1.6],[0,0]])if(!blocked(p.x+o[0],p.z+o[1],.4)&&!inWater(p.x+o[0],p.z+o[1]))return{x:p.x+o[0],z:p.z+o[1]};return{x:p.x,z:p.z}};
function toPlayer(){const s=spotNear();pp.x=s.x;pp.z=s.z;pp.sp=0}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
 try{if(!pet||!pg||typeof P==='undefined')return;tm+=dt;
  const away=window.HIN||paused||over||(window.gcJailed&&gcJailed())||(typeof drv!=='undefined'&&drv);
  if(away){pg.visible=false;pp.gone=1;lastP=null;return}
  const p=P.position;
  if(pp.gone){pp.gone=0;toPlayer();pg.visible=true}
  if(lastP){const mv=Math.hypot(p.x-lastP.x,p.z-lastP.z);if(mv<5&&Math.hypot(pp.x-p.x,pp.z-p.z)<18){walkAcc+=mv;if(walkAcc>=100){walkAcc-=100;ae('stat','pet_walk',1)}}else if(mv>=5)toPlayer()}
  lastP={x:p.x,z:p.z};
  let dx=p.x-pp.x,dz=p.z-pp.z,d=Math.hypot(dx,dz);
  if(d>55){toPlayer();dx=p.x-pp.x;dz=p.z-pp.z;d=Math.hypot(dx,dz)}
  let sp=0;if(d>3.4)sp=Math.min(12,1.4+(d-3)*3);
  if(sp>0){let want=Math.atan2(dx,dz),df=want-pp.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));pp.yaw+=Math.max(-6*dt,Math.min(6*dt,df));
   const nx=pp.x+Math.sin(pp.yaw)*sp*dt,nz=pp.z+Math.cos(pp.yaw)*sp*dt;
   if(!blocked(nx,nz,.4)&&!inWater(nx,nz)){pp.x=nx;pp.z=nz}else pp.yaw+=1.2*dt*6}
  else{let df=Math.atan2(dx,dz)-pp.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));pp.yaw+=df*Math.min(1,dt*3)}
  pp.sp+=(sp-pp.sp)*Math.min(1,dt*8);pp.ph+=dt*pp.sp*(pet.t==='cat'?2.6:2.1);
  const u=pg.userData,s=Math.sin(pp.ph),amp=Math.min(.8,pp.sp*.12);
  if(u.legs&&u.legs.length>3){u.legs[0].rotation.x=s*amp;u.legs[3].rotation.x=s*amp;u.legs[1].rotation.x=-s*amp;u.legs[2].rotation.x=-s*amp}
  if(u.tp){const h=hunger();u.tp.rotation.y=pp.sp<1&&h>25?Math.sin(tm*9)*.55:0}
  pg.position.set(pp.x,gH(pp.x,pp.z),pp.z);pg.rotation.y=pp.yaw;
  if(hunger()<25&&Date.now()-hungryMsg>600000){hungryMsg=Date.now();sy(emo()+' '+pet.name+' looks hungry. MENU > World > Pets to feed.')}
 }catch(e){}}
requestAnimationFrame(frame);
const pop=document.createElement('div');pop.id='petPop';pop.style.cssText='display:none;position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.6);align-items:center;justify-content:center';document.body.appendChild(pop);
function render(){const c=pop.firstElementChild;if(!c)return;let h='<h2 style="margin:0 0 6px">\uD83D\uDC3E Pets <button data-x style="float:right;padding:4px 10px;font-weight:800">Close</button></h2>';
 if(!pet){h+='<p style="font-size:14px;margin:6px 0">Adopt a pet that walks with you. It follows you on foot, gets hungry about every '+HUNGER_HRS+' hours, and is happy to see you. "A righteous man regardeth the life of his beast." Proverbs 12:10</p>'
  +'<div style="margin:8px 0"><button data-act="adopt-dog" style="padding:10px 14px;font-weight:800;margin:3px">\uD83D\uDC15 Adopt a dog $'+PRICE.dog+'</button><button data-act="adopt-cat" style="padding:10px 14px;font-weight:800;margin:3px">\uD83D\uDC08 Adopt a cat $'+PRICE.cat+'</button></div>'}
 else{const hg=Math.round(hunger()),hp=pet.pats||0,cd=Math.max(0,Math.ceil((patCd-Date.now())/1000));
  h+='<div style="font-size:18px;font-weight:800;margin:4px 0">'+emo()+' '+esc(pet.name)+'</div><div style="font-size:13px;opacity:.85">'+esc((COATS[pet.t][pet.c]||COATS[pet.t][0])[0])+' '+pet.t+' \u00B7 adopted '+new Date(pet.adopted).toLocaleDateString()+' \u00B7 '+hp+' pats</div>'
  +'<div style="font-size:13px;margin:8px 0 2px">Fullness '+hg+'%</div><div style="height:10px;background:rgba(255,255,255,.18);border-radius:5px;overflow:hidden"><div style="height:100%;width:'+hg+'%;background:'+(hg<25?'#e0804a':'#6cc46c')+'"></div></div>'
  +'<div style="margin:10px 0"><button data-act="feed" style="padding:10px 14px;font-weight:800;margin:3px">'+(window.gcPackGet&&gcPackGet('petfood')>0?'Feed (pet food x'+gcPackGet('petfood')+')':'Feed $'+FOOD)+'</button><button data-act="pat" style="padding:10px 14px;font-weight:800;margin:3px">Pat'+(cd?' ('+cd+'s)':'')+'</button><button data-act="call" style="padding:10px 14px;font-weight:800;margin:3px">Call here</button></div>'
  +'<div><button data-act="rename" style="padding:6px 12px;margin:3px">Rename</button><button data-act="release" style="padding:6px 12px;margin:3px">Say goodbye</button></div>'
  +'<p style="font-size:12px;opacity:.8;margin:8px 0 0">Your pet stays outside while you drive or go indoors, and waits for you.</p>'}
 c.innerHTML=h}
pop.innerHTML='<div style="background:#1b2a1f;color:#fff;border:2px solid #fff;border-radius:12px;max-width:440px;width:92%;max-height:80vh;overflow:auto;padding:14px 16px"></div>';
pop.addEventListener('click',e=>{if(e.target===pop||e.target.hasAttribute('data-x')){pop.style.display='none';return}
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.getAttribute('data-act');
 if(a==='adopt-dog'||a==='adopt-cat'){if(pet)return;const t=a==='adopt-dog'?'dog':'cat';if(!pay(PRICE[t]))return;let nm=window.prompt('Name your '+t,t==='dog'?'Buddy':'Mittens');nm=(nm||'').trim().slice(0,16)||(t==='dog'?'Buddy':'Mittens');
  pet={t,c:Math.floor(Math.random()*4),name:nm,fed:Date.now(),pats:0,adopted:Date.now()};wj('gc_pet_',pet);build();ae('stat','pet_adopt',1);jr('Adopted a '+t+' named '+nm+'.');sfx('ach');sy(emo()+' '+nm+' is yours now!')}
 else if(a==='feed'&&pet){if(hunger()>90){sy(pet.name+' is not hungry right now.');return}{let pf=false;try{pf=window.gcPackGet&&gcPackGet('petfood')>0&&gcPackTake('petfood')}catch(e){}if(pf){ae('stat','petfood_used',1)}else if(!pay(FOOD))return}pet.fed=Math.min(Date.now(),Math.max(pet.fed,Date.now()-(1-Math.min(1,(hunger()+45)/100))*HUNGER_HRS*3600e3));wj('gc_pet_',pet);ae('stat','pet_fed',1);sy(emo()+' '+pet.name+' enjoys the meal.')}
 else if(a==='pat'&&pet){if(Date.now()<patCd)return;if(!pg||!pg.visible||Math.hypot(pp.x-P.position.x,pp.z-P.position.z)>7){sy(pet.name+' is not close enough. Tap Call here.');return}
  patCd=Date.now()+60000;pet.pats=(pet.pats||0)+1;wj('gc_pet_',pet);ae('stat','pet_pat',1);en(3);sy(emo()+' You pat '+pet.name+'. (+3 energy)')}
 else if(a==='call'&&pet){if(window.HIN||(typeof drv!=='undefined'&&drv)){sy('Step outside on foot first.');return}if(pg){toPlayer();pg.visible=true;pp.gone=0}sy(pet.name+' comes running.')}
 else if(a==='rename'&&pet){const nm=(window.prompt('New name',pet.name)||'').trim().slice(0,16);if(nm&&nm!==pet.name){pet.name=nm;wj('gc_pet_',pet);ae('stat','pet_named',1)}}
 else if(a==='release'&&pet){if(window.confirm('Say goodbye to '+pet.name+'? It will find a new home.')){jr('Said goodbye to '+pet.name+'.');pet=null;try{localStorage.removeItem('gc_pet_'+uid())}catch(er){}drop()}}
 render()});
window.gcPets=()=>{try{pet=rj('gc_pet_',null);if(pet&&!pg)build();render();pop.style.display='flex'}catch(e){}};
if(pet)setTimeout(build,1500);
// ---------------- CAMPING ----------------
let camp=null;
const VERSES=[['"The Lord is my light and my salvation; whom shall I fear?"','Psalm 27:1'],['"He maketh me to lie down in green pastures: he leadeth me beside the still waters."','Psalm 23:2'],['"The heavens declare the glory of God; and the firmament sheweth his handywork."','Psalm 19:1'],['"Be still, and know that I am God."','Psalm 46:10']];
window.gcCamp=()=>{try{
 if(camp)return;
 if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return}
 if(!(tod>=17.5||tod<5.5)){sy('Camp when it gets dark: a campfire night starts after 5:30 PM.');return}
 if(typeof wxCur!=='undefined'&&wxCur&&((wxCur.rain||0)>.4||(wxCur.storm||0)>.2||(wxCur.snow||0)>.6)){sy('Too wet and stormy to light a fire. Try a clearer night.');return}
 if(inWater(P.position.x,P.position.z)){sy('Find dry ground to pitch your tent.');return}
 const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:12;background:#060a18;color:#fff;font:700 15px sans-serif;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none';
 el.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(0,0,0,.45)"><span>\u26FA Camp out</span><span class="cs" style="font-weight:600"></span><button class="cx" style="padding:8px 14px;font-weight:800">\u2716 Leave</button></div><div class="cb" style="flex:1;position:relative;overflow:hidden"></div><div class="ch" style="padding:8px 14px;background:rgba(0,0,0,.45);font-weight:600;text-align:center">Tap the fire to add a log when it gets low. Tap marshmallows to roast them. 30 seconds.</div>';
 document.body.appendChild(el);const body=el.querySelector('.cb'),cv=document.createElement('canvas');cv.width=body.clientWidth||innerWidth;cv.height=body.clientHeight||innerHeight-100;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';body.appendChild(cv);
 const c=cv.getContext('2d'),w=cv.width,h=cv.height,fx=w*.55,fy=h*.72;let closed=0,done=0,raf=0,T=30,fuel=70,logs=5,marsh=0,alive=0,tt=0,nextM=1.5,ms=[],sparks=[],cd=0;
 const stars=[];for(let i=0;i<110;i++)stars.push([Math.random()*w,Math.random()*h*.6,Math.random()*1.5+.4,Math.random()*6]);
 const stat=()=>{el.querySelector('.cs').textContent='Logs '+logs+' \u00B7 \uD83D\uDD25 '+Math.round(fuel)+'% \u00B7 '+Math.ceil(T)+'s'};stat();
 const close=()=>{if(closed)return;closed=1;cancelAnimationFrame(raf);el.remove();camp=null};
 el.querySelector('.cx').onclick=close;camp={close};
 function float(x,y,t,col){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;transform:translate(-50%,0);color:'+col+';font:800 18px sans-serif;text-shadow:0 0 6px #000;transition:all 1.3s;pointer-events:none;z-index:4';body.appendChild(d);requestAnimationFrame(()=>{d.style.top=(y-60)+'px';d.style.opacity='0'});setTimeout(()=>d.remove(),1400)}
 cv.onpointerdown=e=>{if(done)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*w/r.width,y=(e.clientY-r.top)*h/r.height;
  for(const m of ms){if(!m.out&&Math.hypot(m.x-x,m.y-y)<Math.max(30,m.r*1.5)){m.out=1;marsh++;sfx('ding');float(x,y,'Golden brown!','#ffd9a0');return}}
  if(Math.hypot(fx-x,fy-y)<Math.max(60,w*.09)){if(logs<=0){float(x,y,'No logs left','#ddd');return}if(cd>0)return;logs--;fuel=Math.min(100,fuel+28);cd=.5;sfx('knock');float(fx,fy-40,'+ log','#ffb060');for(let i=0;i<14;i++)sparks.push([fx+R(-14,14),fy-10,R(-30,30),R(-120,-40),R(.6,1.4)]);stat()}};
 function finish(){done=1;const ratio=alive/30,kept=ratio>=.95,pet0=!!pet;const e=Math.min(45,Math.round(12+25*ratio)+Math.min(8,marsh*2)+(pet0?3:0));en(e);
  ae('stat','camp_out',1);if(marsh)ae('stat','camp_marsh',marsh);if(kept)ae('stat','camp_kept',1);
  jr('Camped out under the stars'+(kept?' and kept the fire burning all night':'')+(pet0?' with '+pet.name:'')+'.');
  const v=pk(VERSES),dd=document.createElement('div');dd.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:5';
  dd.innerHTML='<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;padding:16px 18px;max-width:420px;width:88%;text-align:center;font-size:15px;line-height:1.45"><h3 style="margin:0 0 6px">\u26FA A good night outdoors</h3>The fire burned '+Math.round(ratio*100)+'% of the night'+(kept?' \u2014 it never went out!':'.')+'<br>'+marsh+' marshmallow'+(marsh===1?'':'s')+' roasted.<br>(+'+e+' energy)<br><i style="font-size:13px">'+v[0]+' '+v[1]+'</i><div style="margin-top:12px"><button class="cd" style="padding:10px 16px;font-weight:800">Done</button> <button class="ca" style="padding:10px 16px;font-weight:800;background:#2a8a4a;color:#fff">Camp again</button></div></div>';
  body.appendChild(dd);dd.querySelector('.cd').onclick=close;dd.querySelector('.ca').onclick=()=>{close();setTimeout(window.gcCamp,60)}}
 let t0=performance.now();
 const frame2=n=>{if(closed)return;raf=requestAnimationFrame(frame2);const dt=Math.min(.05,(n-t0)/1000);t0=n;tt+=dt;
  if(!done){T-=dt;cd=Math.max(0,cd-dt);fuel=Math.max(0,fuel-2.3*dt);if(fuel>15)alive+=dt;nextM-=dt;
   if(nextM<=0&&ms.filter(m=>!m.out).length<3){nextM=R(2,3.5);const a=R(0,6.283),r=Math.min(w,h)*R(.16,.26);ms.push({x:fx+Math.cos(a)*r,y:fy-30+Math.sin(a)*r*.55,r:16,life:R(3,4.5),out:0})}
   ms.forEach(m=>{m.life-=dt;if(m.life<=0)m.out=1});ms=ms.filter(m=>!m.out);
   if(T<=0){T=0;finish()}stat()}
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#050a1c');g.addColorStop(.62,'#142040');g.addColorStop(.62,'#1c2a1a');g.addColorStop(1,'#0e160c');c.fillStyle=g;c.fillRect(0,0,w,h);
  stars.forEach(s=>{c.globalAlpha=.5+.5*Math.sin(tt*2+s[3]);c.fillStyle='#fff';c.fillRect(s[0],s[1],s[2],s[2])});c.globalAlpha=1;
  c.fillStyle='#e8e2c0';c.beginPath();c.arc(w*.15,h*.14,Math.min(w,h)*.04,0,6.283);c.fill();
  // tent
  const tx=w*.22,ty=fy+8,tw=Math.min(w*.22,170),th=tw*.7;c.fillStyle='#c46b32';c.beginPath();c.moveTo(tx-tw/2,ty);c.lineTo(tx,ty-th);c.lineTo(tx+tw/2,ty);c.closePath();c.fill();c.fillStyle='#2a1a10';c.beginPath();c.moveTo(tx-tw*.12,ty);c.lineTo(tx,ty-th*.55);c.lineTo(tx+tw*.12,ty);c.closePath();c.fill();
  // fire glow, logs, flames
  const f=fuel/100,gr=c.createRadialGradient(fx,fy,4,fx,fy,Math.min(w,h)*(.18+.35*f));gr.addColorStop(0,'rgba(255,170,60,'+(.15+.5*f)+')');gr.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);
  c.fillStyle='#4a2f1a';c.save();c.translate(fx,fy+6);c.rotate(.35);c.fillRect(-34,-5,68,10);c.rotate(-.7);c.fillRect(-34,-5,68,10);c.restore();
  if(fuel>0){const fh=14+58*f;for(let i=0;i<3;i++){const k=1-i*.28;c.fillStyle=['#e8501a','#ff9a2a','#ffe070'][i];c.beginPath();c.moveTo(fx-22*k,fy+4);c.quadraticCurveTo(fx-12*k+Math.sin(tt*9+i)*6,fy-fh*k*.6,fx+Math.sin(tt*11+i)*5,fy-fh*k);c.quadraticCurveTo(fx+12*k+Math.sin(tt*8+i)*6,fy-fh*k*.6,fx+22*k,fy+4);c.closePath();c.fill()}}
  for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s[4]-=dt;s[0]+=s[2]*dt;s[1]+=s[3]*dt;if(s[4]<=0){sparks.splice(i,1);continue}c.fillStyle='rgba(255,200,90,'+Math.min(1,s[4])+')';c.fillRect(s[0],s[1],3,3)}
  if(fuel>5&&Math.random()<.2)sparks.push([fx+R(-10,10),fy-20,R(-20,20),R(-90,-40),R(.5,1)]);
  if(pet){c.font=Math.min(w,h)*.07+'px serif';c.textAlign='center';c.fillText(emo(),fx+Math.min(w,h)*.2,fy+14)}
  ms.forEach(m=>{c.strokeStyle='#8a5a30';c.lineWidth=3;c.beginPath();c.moveTo(m.x,m.y+14);c.lineTo(fx,fy-4);c.stroke();c.fillStyle='#fffaf0';c.beginPath();c.arc(m.x,m.y,m.r+Math.sin(tt*6)*1.5,0,6.283);c.fill()})};
 raf=requestAnimationFrame(frame2);
}catch(e){camp=null}};
})();
