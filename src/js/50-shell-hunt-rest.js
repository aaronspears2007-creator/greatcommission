// ================= v109 SMALL UPDATES: shell hunt (shells at the water), a weekly rest-and-play goal with a leisure score in the Journal =================
// (animal sounds are in the SFX table and the v104 wildlife block; shell stats: shell_looks, shell_types, shell_rare; saved as gc_shells_<id>)
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k+uid()))||d}catch(e){return d}},wj=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v));window.cpDirty&&cpDirty()}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
// ---------------- SHELL HUNT ----------------
const SHELLS=[['Cockle','Clam','Mussel','Periwinkle','Limpet','Razor clam'],['Scallop','Whelk','Moon snail','Sand dollar','Cone shell','Auger'],['Conch','Nautilus','Cowrie','Pearl']];
const TOTAL=SHELLS.flat().length;
let cur=null,cdUntil=0;
const nearWater=()=>{try{const p=P.position;if(inWater(p.x,p.z))return true;for(const r of[5,9,14])for(let a=0;a<8;a++)if(inWater(p.x+Math.cos(a*.785)*r,p.z+Math.sin(a*.785)*r))return true}catch(e){}return false};
window.gcShells=()=>{try{
 if(cur)return;
 if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return}
 if(Date.now()<cdUntil){sy('Give it a few seconds.');return}
 if(!nearWater()){sy('Shells wash up at the water. Walk to a beach, shore, riverbank or dock first.');return}
 const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:12;background:#e8d8a8;color:#3a2a10;font:700 15px sans-serif;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none';
 el.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(0,0,0,.45);color:#fff"><span>\uD83D\uDC1A Shell hunt</span><span class="ss" style="font-weight:600"></span><button class="sx" style="padding:8px 14px;font-weight:800">\u2716 Leave</button></div><div class="sb" style="flex:1;position:relative;overflow:hidden"></div><div class="sh" style="padding:8px 14px;background:rgba(0,0,0,.45);color:#fff;font-weight:600;text-align:center">Tap each shell before the next wave takes it. 25 seconds.</div>';
 document.body.appendChild(el);const body=el.querySelector('.sb'),cv=document.createElement('canvas');cv.width=body.clientWidth||innerWidth;cv.height=body.clientHeight||innerHeight-100;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';body.appendChild(cv);
 const c=cv.getContext('2d'),w=cv.width,h=cv.height;let closed=0,over2=0,raf=0,T=25,wave=0,nextShell=.3,got=[],shells=[],lastWave=0,sp=0;
 const stat=()=>{el.querySelector('.ss').textContent=got.length+' found \u00B7 '+Math.ceil(T)+'s'};stat();
 const close=()=>{if(closed)return;closed=1;cancelAnimationFrame(raf);el.remove();cur=null;cdUntil=Date.now()+8000};
 el.querySelector('.sx').onclick=close;cur={close};
 const tierPick=()=>{const x=Math.random();return x<.6?0:x<.9?1:2};
 cv.onpointerdown=e=>{if(over2)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*w/r.width,y=(e.clientY-r.top)*h/r.height;
  for(const s of shells){if(!s.out&&Math.hypot(s.x-x,s.y-y)<Math.max(34,s.r*1.4)){s.out=1;s.pick=1;const L=SHELLS[s.t],nm=pk(L);got.push([nm,s.t]);sfx('shell');float(x,y,s.t===2?'\u2728 '+nm+'!':nm,s.t===2?'#b8860b':'#3a2a10');stat();return}}};
 function float(x,y,t,col){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;transform:translate(-50%,0);color:'+col+';font:800 18px sans-serif;text-shadow:0 0 6px #fff;transition:all 1.3s;pointer-events:none;z-index:4';body.appendChild(d);requestAnimationFrame(()=>{d.style.top=(y-60)+'px';d.style.opacity='0'});setTimeout(()=>d.remove(),1400)}
 function finish(){over2=1;const d=rj('gc_shells_',{});let fresh=0,rare=0,best=null;
  got.forEach(([nm,t])=>{if(!d[nm])fresh++;d[nm]=(d[nm]||0)+1;if(t===2){rare++;best=nm}});wj('gc_shells_',d);
  const types=Object.keys(d).length;ae('stat','shell_looks',1);ae('max','shell_types',types);if(rare)ae('stat','shell_rare',rare);
  if(got.length)en(Math.min(25,got.length*4));else en(2);
  if(fresh)jr('Found '+(fresh===1?'a new shell':fresh+' new shells')+' at the water ('+types+' of '+TOTAL+' kinds so far).');
  const verse=best==='Pearl'?'<br><i style="font-size:13px">"The kingdom of heaven is like unto a merchant man, seeking goodly pearls." Matthew 13:45</i>':'';
  const names=got.length?got.map(g=>g[0]).join(', '):'nothing this time';
  const dd=document.createElement('div');dd.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:5';
  dd.innerHTML='<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;padding:16px 18px;max-width:420px;width:88%;text-align:center;font-size:15px;line-height:1.45"><h3 style="margin:0 0 6px">\uD83D\uDC1A Shell hunt done</h3>You found: '+names+'.<br>'+types+' of '+TOTAL+' kinds in your collection.<br>(+'+(got.length?Math.min(25,got.length*4):2)+' energy)'+verse+'<div style="margin-top:12px"><button class="sd" style="padding:10px 16px;font-weight:800">Done</button> <button class="sa" style="padding:10px 16px;font-weight:800;background:#2a8a4a;color:#fff">Hunt again</button></div></div>';
  body.appendChild(dd);dd.querySelector('.sd').onclick=close;dd.querySelector('.sa').onclick=()=>{close();setTimeout(window.gcShells,60)}}
 let t0=performance.now();
 const frame=n=>{if(closed)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(n-t0)/1000);t0=n;
  const shoreY=h*.28+Math.sin(sp)*h*.02;
  if(!over2){T-=dt;sp+=dt*1.2;nextShell-=dt;
   if(nextShell<=0&&shells.filter(s=>!s.out).length<5){nextShell=R(.8,1.6);shells.push({x:R(w*.1,w*.9),y:R(h*.38,h*.9),r:R(18,26),t:tierPick(),life:R(4,6.5),a:0,out:0,pick:0,rot:R(-.5,.5)})}
   shells.forEach(s=>{s.a=Math.min(1,s.a+dt*3);s.life-=dt;if(!s.out&&s.life<=0)s.out=1});
   lastWave-=dt;if(lastWave<=0){lastWave=R(5,7);wave=1;sfx('wave');shells.forEach(s=>{if(!s.out&&s.y<h*.55)s.life=Math.min(s.life,.4)})}
   if(wave>0)wave=Math.max(0,wave-dt*.6);
   if(T<=0){T=0;stat();finish()}else stat()}
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cdb98a');g.addColorStop(1,'#efdfb0');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){c.fillStyle='rgba(120,90,40,.12)';c.fillRect((i*97)%w,((i*61)%h)|0,3,2)}
  const wy=shoreY+wave*h*.3;c.fillStyle='rgba(58,140,190,.9)';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);for(let x=w;x>=0;x-=20)c.lineTo(x,wy+Math.sin(x*.03+sp*3)*8);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;c.beginPath();for(let x=0;x<=w;x+=20){const y=wy+Math.sin(x*.03+sp*3)*8;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  c.textAlign='center';c.textBaseline='middle';
  shells.forEach(s=>{if(s.out&&!s.pick)return;if(s.pick){s.a-=dt*4;if(s.a<=0)return}
   c.globalAlpha=Math.max(0,Math.min(1,s.a))*(s.life<1&&!s.pick?(Math.sin(s.life*20)>0?1:.45):1);
   if(s.t===2){c.strokeStyle='#d4a017';c.lineWidth=3;c.beginPath();c.arc(s.x,s.y,s.r+6+Math.sin(sp*6)*2,0,6.283);c.stroke()}
   c.font=(s.r*1.6)+'px serif';c.save();c.translate(s.x,s.y);c.rotate(s.rot);c.fillText('\uD83D\uDC1A',0,0);c.restore();c.globalAlpha=1});
  shells=shells.filter(s=>!(s.out&&(!s.pick||s.a<=0)))};
 raf=requestAnimationFrame(frame);
}catch(e){cur=null}};
// the Nature log also lists the shell collection
const oN=window.gcNature;
if(oN)window.gcNature=function(){oN.apply(this,arguments);try{const p=document.getElementById('natPop'),card=p&&p.firstElementChild;if(!card)return;const d=rj('gc_shells_',{}),ks=Object.keys(d).sort(),h=document.createElement('div');
 h.innerHTML='<h3 style="margin:10px 0 4px">\uD83D\uDC1A Shells ('+ks.length+' of '+TOTAL+')</h3><div style="font-size:13px;margin:2px 0">'+(ks.length?ks.map(k=>k+(d[k]>1?' \u00D7'+d[k]:'')).join(' \u00B7 '):'None yet. Menu > World > Hunt for shells, at any shore.')+'</div>';
 const q=card.querySelector('p');q?card.insertBefore(h,q):card.appendChild(h)}catch(e){}};
// ---------------- WEEKLY REST AND PLAY GOAL + LEISURE SCORE ----------------
// Every rest-and-play moment (gcLeisure) is time-stamped. The goal is 5 moments per calendar week (Monday to Sunday). Never required for anything.
const GOAL=5,wkId=t=>Math.floor((t/864e5+3)/7);
const oL=window.gcLeisure;
if(oL)window.gcLeisure=function(){const r=oL.apply(this,arguments);try{const now=Date.now(),L=rj('gc_leisure_log_',{t:[],g:0});L.t=(L.t||[]).filter(x=>now-x<21*864e5).slice(-200);L.t.push(now);
 const wk=wkId(now),n=L.t.filter(x=>wkId(x)===wk).length;
 if(n>=GOAL&&L.g!==wk){L.g=wk;ae('stat','leisure_goal',1);sy('\uD83C\uDF3F Weekly rest-and-play goal reached ('+GOAL+' moments). "Come ye yourselves apart into a desert place, and rest a while." Mark 6:31');jr('Reached my weekly rest-and-play goal.')}
 wj('gc_leisure_log_',L)}catch(e){}return r};
const oJ=window.gcJournal;
if(oJ)window.gcJournal=function(){const r=oJ.apply(this,arguments);try{const b=document.getElementById('jrBody'),h3=b&&b.querySelector('h3');if(!h3)return r;
 const L=rj('gc_leisure_log_',{t:[]}),wk=wkId(Date.now()),n=(L.t||[]).filter(x=>wkId(x)===wk).length,tot=window.gcStat?gcStat('leisure'):0,pc=Math.min(100,Math.round(n/GOAL*100));
 h3.insertAdjacentHTML('afterend','<div class="jr1"><span>\uD83C\uDF3F Rest and play this week</span><b>'+Math.min(n,GOAL)+' / '+GOAL+(n>=GOAL?' \u2714':'')+'</b></div><div style="height:8px;background:rgba(255,255,255,.18);border-radius:4px;margin:2px 0 6px;overflow:hidden"><div style="height:100%;width:'+pc+'%;background:#6cc46c"></div></div><div class="jr1"><span>Leisure score</span><b>'+(tot*10)+'</b></div>')}catch(e){}return r};
})();
