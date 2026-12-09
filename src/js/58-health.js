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
