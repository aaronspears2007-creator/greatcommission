// ================= JOBS: apply at stores and restaurants, work shifts, get promoted =================
// One job at a time. Walk up to a store, gas station, cafe or restaurant and press E to apply. Then press E there to start a shift.
// Tuning: SHIFT (seconds per shift), LAD (job titles by rank), PAY (base pay per shift by rank), PTS (points needed for each rank),
// KIND (which buildings hire, what ladder they use and their opening hours, on the game clock).
(()=>{
const $=id=>document.getElementById(id);
const SHIFT=420,LEAVE=90,TASK_WINDOW=7,TASK_GAP=[6,11];
const LAD={store:['Cashier','Senior Cashier','Shift Supervisor','Assistant Manager','Store Manager','Senior Store Manager','District Manager','Regional Manager','Director of Operations','Vice President','Senior Vice President','Executive Vice President','Chief Operating Officer','President','Chief Executive Officer','Board Member','Vice Chairman','Chairman of the Board','Founder','Retail Legend'],
 rest:['Busser','Server','Head Server','Shift Lead','General Manager','Area Manager','Regional Director','Director of Dining','Vice President','Franchise Partner','Senior Franchise Partner','Multi-Unit Owner','Regional Franchisee','Hospitality Executive','Chief Operating Officer','President','Chief Executive Officer','Chairman','Restaurant Mogul','Dining Legend'],
 fast:['Crew Member','Grill Cook','Shift Lead','Assistant Manager','Restaurant Manager','Area Supervisor','District Manager','Regional Director','Vice President','Franchise Owner','Multi-Unit Franchisee','Regional Franchise Owner','National Franchise Partner','Chief Operating Officer','President','Chief Executive Officer','Chairman','Board Member','Fast Food Mogul','Drive-Thru Legend'],
 coffee:['Barista','Senior Barista','Shift Lead','Assistant Manager','Café Manager','Area Manager','Regional Director','Head of Coffee','Vice President','Café Chain Owner','Multi-City Owner','Regional Coffee Baron','National Coffee Executive','Chief Operating Officer','President','Chief Executive Officer','Chairman','Board Member','Coffee Mogul','Coffee Legend']};
// v95: 10 ranks per ladder (the first five titles are unchanged so old saves keep their rank). MAXR is the top rank index.
// v126 economy: 20 ranks. Base pay per 7-minute shift grows 17% a rank ($20 to about $395; with tips and goal bonuses a shift pays about twice the base). Points for a rank grow as 18 x (rank-1)^1.9, so rank 10 takes about 20 hours of shifts and rank 20 about 80 (a shift gives about 4 to 10 points).
const PAY=Array.from({length:20},(_,i)=>Math.round(20*Math.pow(1.17,i))),PTS=Array.from({length:20},(_,i)=>i?Math.round(18*Math.pow(i,1.9)/5)*5:0),MAXR=PAY.length-1;
const KIND={fuel:['store',[6,23]],conv:['store',[7,22]],groc:['store',[7,22]],shop:['store',[9,21]],mall:['store',[10,21]],hard:['store',[7,20]],pharm:['store',[8,21]],strip:['store',[9,21]],
 food:['rest',[11,23]],diner:['rest',[7,21]],fast:['fast',[7,23]],coffee:['coffee',[6,18]]};
const TASKS={store:['Help a customer','Ring up a sale','Restock a shelf'],rest:['Take an order','Serve a table','Clear a table'],fast:['Take an order','Hand out a meal','Wipe a counter'],coffee:['Pull an espresso','Take an order','Wipe the bar']};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);
const hr=h=>((h%12)||12)+(h>=12?' PM':' AM');
let tab='me',rc=0,J=null,H={shifts:0},cool={},curKey='',S=null,TK=null,T0=performance.now(),panelBiz=null;window.gcOnShift=()=>!!S;
const key=()=>'gc_job_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const cat=k=>k==='store'?'store':'restaurant';
const title=j=>LAD[j.kind][j.rank];
function load(){curKey=key();J=null;H={shifts:0};S=null;TK=null;
 try{const d=JSON.parse(localStorage.getItem(curKey));if(d&&typeof d==='object'){
  H.shifts=Math.max(0,Math.floor(+(d.h&&d.h.shifts)||0));const o=d.job;
  if(o&&o.id&&LAD[o.kind])J={id:String(o.id),name:String(o.name||'Business').slice(0,40),kind:o.kind,bk:KIND[o.bk]?o.bk:'shop',rank:clamp(Math.floor(+o.rank||0),0,MAXR),pts:Math.max(0,+o.pts||0),shifts:Math.max(0,Math.floor(+o.shifts||0)),earned:Math.max(0,Math.floor(+o.earned||0)),lat:+o.lat||0,lon:+o.lon||0,...extra(o)}}}catch(e){}
 hud()}
function save(){try{localStorage.setItem(curKey||key(),JSON.stringify({v:1,job:J,h:H}))}catch(e){}}
function addMoney(d){missionReward=Math.max(0,missionReward+d);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
// ---------- finding workplaces ----------
function dist(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),d=Math.hypot(x-(ax+dx*t),z-(az+dz*t));if(d<bd)bd=d}return bd}
function nearBiz(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!p.bk||!KIND[p.bk])continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=dist(p,x,z);if(d<bd){bd=d;b=p}}});return b}
function info(p){const k=KIND[p.bk],base=(typeof BZ!=='undefined'&&BZ[p.bk])?BZ[p.bk][0]:'Business',ll=toLL((p.x0+p.x1)/2,(p.z0+p.z1)/2);
 return{id:String(p.hid),name:String(p.nm||base).slice(0,40),kind:k[0],hours:k[1],bk:p.bk,base,lat:ll[0],lon:ll[1]}}
const CLOSED=/^(Christmas Day|New Year.s Day|Thanksgiving|Easter Sunday|Chinese New Year|Eid al-Fitr|Eid al-Adha|Diwali)$/;
const holClosed=()=>{try{const i=window.gcDateInfo&&gcDateInfo();return i?i.hols.find(x=>CLOSED.test(x.n)):null}catch(e){return null}};
const isOpen=h=>!holClosed()&&tod>=h[0]&&tod<h[1];
const mul=()=>window.gcRewardMul?gcRewardMul():1;
window.gcBizHere=()=>{const p=nearBiz(14);return(p&&KIND[p.bk])?info(p):null};window.gcJobInfo=()=>J?{id:J.id,rank:J.rank,name:J.name}:null; // v115: the business module reads the workplace you stand at and your job
// ---------- applying, quitting ----------
function apply(){if(!panelBiz)return;if(J){say('You already have a job. Quit it before applying somewhere else.');return}
 const b=info(panelBiz),cd=cool[b.id];if(cd&&Date.now()<cd){say('They said to check back later — try again in '+Math.ceil((cd-Date.now())/1000)+'s');render();return}
 const chance=Math.min(.95,.6+Math.min(.3,H.shifts*.02));
 if(Math.random()<chance){J={id:b.id,name:b.name,kind:b.kind,bk:b.bk,rank:0,pts:0,shifts:0,earned:0,lat:b.lat,lon:b.lon,...extra({})};ae('stat','job_hire',1);ae('max','job_rank',1);save();hud();
  banner('YOU’RE HIRED!','You are now a '+title(J)+' at '+J.name+' — tap WORK here (or press E or Y) to start a shift',5500)}
 else{cool[b.id]=Date.now()+90000;say('“Thanks for applying — we’ve gone with another candidate.” Try again in a minute, or apply somewhere else.')}
 render()}
function quit(){if(!J)return;if(!window.confirm('Quit your job as '+title(J)+' at '+J.name+'? You will lose your rank there.'))return;if(S){S=null;TK=null;showTask();leaveWP()}
 say('You quit your job at '+J.name);J=null;save();hud();render()}
// ---------- shifts ----------
function start(len){if(!J||S)return;len=[240,420,720].includes(+len)?+len:SHIFT;const p=nearBiz(14);if(!p||String(p.hid)!==J.id){say('Go to '+J.name+' to start your shift');return}
 const h=KIND[J.bk][1];if(!isOpen(h)){say(holClosed()?J.name+' is closed for '+holClosed().n:J.name+' is closed right now — open '+hr(h[0])+' to '+hr(h[1]));render();return}
 if(drv){say('Get out of your vehicle first');return}if(window.HIN){say('Leave the building you are in first');return}
 const go=()=>{if(S||!J)return;if(drv||window.HIN){say('Could not start the shift. Please try again.');return}S={t:0,len:len,done:0,missed:0,tips:0,next:2,tasks:[],hold:null,brk:null,breaks:0,rest:0,tcnt:{},big:0,goal:makeGoal(len),chat:25};TK=null;pop.style.display='none';try{enterWP()}catch(e){S=null;TK=null;try{leaveWP()}catch(x){}if(window.HIN&&window.HIN.wp)window.HIN=null;say('Could not start the shift. Please try again.');return}banner('SHIFT STARTED',WP.boss.nm+' says the goal for a bonus today: '+goalTxt()+'. Do the tasks at the right stations (E). Clock out at the door.',6500);hud()};   // v118: the workplace door swings open first
 if(window.GCD&&!p._gt)GCD.gate(p,()=>{p._gt=1;try{go()}finally{p._gt=0}},{tp:1});else go()}
function end(early){if(!S||!J)return;const tot=S.done+S.missed,perf=tot?S.done/tot:.8,frac=clamp(S.t/S.len,0,1),m=mul(),sc_=(S.len/SHIFT)*(S.len>SHIFT?1.1:1);
 const base=Math.round(PAY[J.rank]*frac*sc_*(.6+.4*perf)*m),gm=!early&&goalMet(),bonus=gm?Math.round(PAY[J.rank]*.3*sc_*m):0,pay=base+S.tips+bonus,pts=Math.round((4+perf*6)*frac*(S.len/SHIFT))+(gm?3:0);
 addMoney(pay);J.pts+=pts;J.shifts++;J.earned+=pay;H.shifts++;
 for(const k in S.tcnt)J.tc[k]=(J.tc[k]||0)+S.tcnt[k];J.tips+=S.tips;J.secs+=Math.floor(S.t);J.best=Math.max(J.best,pay);if(tot>=3&&!S.missed)J.perf++;if(gm)J.gm++;J.brk+=S.breaks;J.log.unshift({d:Date.now(),len:S.len,done:S.done,miss:S.missed,pay,gm:gm?1:0,early:early?1:0,r:J.rank});J.log.length=Math.min(J.log.length,8);if(gm)ae('stat','job_goal',1);try{window.gcBizShift&&gcBizShift(J.id,tot>=3&&!S.missed)}catch(e){}
 ae('stat','job_shift',1);ae('stat','job_earn',pay);if(S.done)ae('stat','job_task',S.done);if(tot>=3&&!S.missed)ae('stat','job_perfect',1);
 let promo=0;while(J.rank<MAXR&&J.pts>=PTS[J.rank+1]){J.rank++;promo++;ae('stat','job_promo',1);ae('max','job_rank',J.rank+1);if(J.rank===MAXR)ae('stat','job_top',1)}
 const tips=S.tips;S=null;TK=null;showTask();leaveWP();save();hud();
 try{gcSfx('bell')}catch(e){};banner(early?'SHIFT CUT SHORT':'SHIFT COMPLETE','You earned $'+pay+(tips||bonus?' ('+(tips?'$'+tips+' in tips':'')+(tips&&bonus?' + ':'')+(bonus?'$'+bonus+' goal bonus':'')+')':'')+(!early&&!gm?' · goal missed':'')+(m>1?' · bonus pay today':''),4500);
 if(promo)setTimeout(()=>banner('PROMOTED!','You are now a '+title(J)+' — $'+PAY[J.rank]+' base pay per shift',6500),4700);
 if(pop.style.display==='flex')render()}
function showTask(){tb.style.display=TK?'block':'none';if(TK)tb.textContent='🛍️ '+TK.label+' · T'}
function doTask(){if(!S||!TK)return;S.done++;const tip=Math.round(PAY[J.rank]*.06*mul());S.tips+=tip;TK=null;S.next=rnd(TASK_GAP[0],TASK_GAP[1]);showTask();say('✅ Nice work! +$'+tip+' tip')}
// ---------- HUD + button ----------
const top_=$('top'),hd=document.createElement('div');hd.id='jobHud';hd.style.cssText='display:none;font-size:12px;color:#ffd77a;margin-top:2px';if(top_)top_.appendChild(hd);
const tb=document.createElement('button');tb.id='jobTask';tb.style.cssText='display:none;position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 250px);transform:translateX(-50%);z-index:7;max-width:calc(100vw - 220px);background:#1f7a4a;color:#fff;border:2px solid #fff;border-radius:30px;padding:14px 22px;font-weight:900;font-size:15px';tb.onclick=doTask;document.getElementById('actStack').appendChild(tb);
const jb=document.createElement('button');jb.id='jobBtn';jb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 198px);z-index:5;background:#1b4f7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(jb);
jb.onclick=()=>{if(!S&&!drv&&!window.HIN&&!paused&&!over&&pop.style.display!=='flex'){const p=nearBiz(7);if(p){open(p);return}}window.cpInteract()};
function hud(){if(!J){hd.textContent='Job: none — apply at a store or restaurant';return}
 let t='💼 '+title(J)+' · '+J.name;if(S){const left=Math.max(0,Math.ceil(S.len-S.t));t+=' · ON SHIFT '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · tasks '+S.done}
 hd.textContent=t}
// ---------- panel ----------
const pop=document.createElement('div');pop.id='jobPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(460px,100%)"><h2>💼 Jobs <button class="x" data-x>Close</button></h2><div id="jobBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#jobPop .jc{background:#1d2f2a;border-radius:10px;padding:10px;margin:8px 0;font-size:13px;line-height:1.45}#jobPop .jbar{height:8px;border-radius:5px;background:#0006;margin:6px 0;overflow:hidden}#jobPop .jbar i{display:block;height:100%;background:linear-gradient(90deg,#7fd49a,#ffd447)}#jobPop .ok{color:#8ff0a8}#jobPop .no{color:#ff9a8a}';document.head.appendChild(css);
const fmtT=sec=>sec>=3600?(sec/3600).toFixed(1)+' h':Math.round(sec/60)+' min';
function tabsBar(){return J?'<div class="pg" style="margin:6px 0">'+[['me','📋 My job'],['duties','🧰 Duties'],['career','🪜 Career'],['rec','📊 Records']].map(([k,t])=>'<button data-t="'+k+'"'+(tab===k?' style="background:#35664d"':'')+'>'+t+'</button>').join('')+'</div>':''}
function taskRow(k){const D=TD[k];return'<div style="margin-top:6px"><b>'+D.lab+'</b> <span style="opacity:.75;font-size:12px">· tip about $'+Math.max(1,Math.round(PAY[J.rank]*D.tip))+' · '+D.pat+' s to respond</span><br><span style="font-size:12px;opacity:.9">'+D.steps(J.kind).map(x=>esc(x[1])).join(' → ')+'</span></div>'}
function renderDuties(){const r=J.rank,mine=Object.keys(TD).filter(k=>TD[k].min<=r),later=Object.keys(TD).filter(k=>TD[k].min>r);
 let h='<div class="jc"><b>What you do as '+esc(title(J))+'</b><br>'+esc(DESC[J.kind])+'<br><span style="opacity:.8;font-size:12px">Up to '+maxT()+' tasks can be on your list at once. Every finished task earns a tip. A task you miss counts against a perfect shift.</span></div>';
 h+='<div class="jc"><b>Your tasks now</b>'+mine.map(taskRow).join('')+'</div>';
 if(later.length)h+='<div class="jc"><b>Coming with promotions</b>'+later.map(k=>'<div style="margin-top:6px;opacity:.85">🔒 <b>'+TD[k].lab+'</b> · from '+esc(LAD[J.kind][TD[k].min])+'</div>').join('')+'</div>';
 return h+'<div class="jc"><b>Every shift</b><br>• Your manager sets a goal. Meet it for a bonus and extra promotion points.<br>• Talk to your manager for the goal and a tip. Coworkers chat as you work.<br>• Take up to 2 breaks in the break room to refresh.<br>• Clock out at the door. Leaving early pays only for the time worked and no goal bonus.</div>'}
function renderCareer(){let h='<div class="jc"><b>Career ladder at '+esc(J.name)+'</b><br><span style="font-size:12px;opacity:.8">'+Math.floor(J.pts)+' promotion points. Finish shifts, keep up with tasks and meet goals to earn more.</span></div>';
 for(let i=0;i<=MAXR;i++){const cur=i===J.rank,nw=Object.keys(TD).filter(k=>TD[k].min===i).map(k=>TD[k].lab);h+='<div class="jc" style="'+(cur?'border:2px solid #ffd447;':i<J.rank?'opacity:.7;':'')+'"><b>'+(i<J.rank?'✔ ':cur?'➤ ':'🔒 ')+(i+1)+'. '+esc(LAD[J.kind][i])+'</b> · $'+PAY[i]+' base pay · '+PTS[i]+' points<br><span style="font-size:12px;opacity:.9">'+RDESC[i]+(nw.length?'<br>New: '+nw.join(', '):'')+'</span></div>'}return h}
function renderRecords(){const T=Object.keys(TD).map(k=>[TD[k].lab,J.tc[k]||0]).filter(x=>x[1]);
 let h='<div class="jc"><b>Your record at '+esc(J.name)+'</b><br>Shifts worked: <b>'+J.shifts+'</b> · time on shift: <b>'+fmtT(J.secs)+'</b><br>Total earned: <b>$'+J.earned.toLocaleString()+'</b> (tips $'+J.tips.toLocaleString()+')<br>Best shift: <b>$'+J.best+'</b> · perfect shifts: <b>'+J.perf+'</b> · goals met: <b>'+J.gm+'</b> · breaks: <b>'+J.brk+'</b></div>';
 h+='<div class="jc"><b>Tasks finished</b>'+(T.length?'<br>'+T.map(x=>x[0]+': <b>'+x[1]+'</b>').join(' · '):'<br><span style="opacity:.8">Nothing yet. Start a shift!</span>')+'</div>';
 h+='<div class="jc"><b>Recent shifts</b>'+(J.log.length?J.log.map(x=>'<div style="margin-top:5px;font-size:12px">'+new Date(x.d).toLocaleDateString()+' · '+Math.round(x.len/60)+' min · '+x.done+' done, '+x.miss+' missed · <b>$'+x.pay+'</b>'+(x.gm?' · 🎯 goal met':'')+(x.early?' · left early':'')+'</div>').join(''):'<br><span style="opacity:.8">No shifts yet.</span>')+'</div>';return h}
function render(){if(J&&tab!=='me'){$('jobBody').innerHTML=tabsBar()+(tab==='duties'?renderDuties():tab==='career'?renderCareer():renderRecords());return}renderMe()}
function renderMe(){const nb=nearBiz(14);let h='<div style="font-size:12px;opacity:.85">Wallet: <b>$'+Math.floor(missionReward).toLocaleString()+'</b> · Church missions are volunteer work and don’t pay — jobs are how you earn money.</div>';
 if(J){const r=J.rank,top=r>=MAXR,nx=top?0:PTS[r+1],pr=top?100:Math.round((J.pts-PTS[r])/(nx-PTS[r])*100),hs=KIND[J.bk][1],here=nb&&String(nb.hid)===J.id,op=isOpen(hs);
  h+='<div class="jc"><b>Your job</b><br>'+esc(title(J))+' at <b>'+esc(J.name)+'</b><br><span style="opacity:.8">Rank '+(r+1)+' of '+(MAXR+1)+' · $'+PAY[r]+' base pay per shift · '+J.shifts+' shifts · earned $'+J.earned.toLocaleString()+'</span>'
  +'<div style="font-size:12px;margin:6px 0 2px;opacity:.9">'+esc(DESC[J.kind])+'</div><div class="jbar"><i style="width:'+pr+'%"></i></div><span style="font-size:12px">'+(top?'You are at the top of the ladder.':'Next: <b>'+esc(LAD[J.kind][r+1])+'</b> ($'+PAY[r+1]+') — '+Math.floor(J.pts)+' / '+nx+' points. Finish shifts and keep up with tasks to earn points. Choose a short (4 min), standard (7 min) or long (12 min, +10% pay) shift.')+'</span>'
  +'<div style="font-size:12px;margin-top:4px">Hours: '+hr(hs[0])+' – '+hr(hs[1])+' · <span class="'+(op?'ok':'no')+'">'+(op?'open now':(holClosed()?'closed for '+esc(holClosed().n):'closed now'))+'</span></div>'
  +'<div class="pg" style="margin-top:8px">'+(S?'<button disabled>On shift…</button>':['<button data-a="start" data-l="240"'+(here&&op?'':' style="opacity:.55"')+'>▶ Short · 4 min</button>','<button data-a="start" data-l="420"'+(here&&op?'':' style="opacity:.55"')+'>▶ Standard · 7 min</button>','<button data-a="start" data-l="720"'+(here&&op?'':' style="opacity:.55"')+'>▶ Long · 12 min (+10% pay)</button>'].join(''))+'<button data-a="quit">Quit job</button></div>'
  +(!S&&!here?'<div style="font-size:11px;opacity:.75;margin-top:4px">Walk to '+esc(J.name)+' to start a shift.</div>':'')+'</div>'}
 else h+='<div class="jc">You don’t have a job yet. You can only hold one job at a time.</div>';
 const b=panelBiz&&KIND[panelBiz.bk]?info(panelBiz):null;
 if(b&&!(J&&J.id===b.id)){const op=isOpen(b.hours),cd=cool[b.id]&&Date.now()<cool[b.id];
  h+='<div class="jc"><b>'+esc(b.name)+'</b> <span style="opacity:.75">· '+esc(b.base)+'</span><br>Hiring: <b>'+esc(LAD[b.kind][0])+'</b> · $'+PAY[0]+' per shift, with twenty ranks to climb, all the way up to '+esc(LAD[b.kind][MAXR])+'<br><span style="font-size:12px">Hours: '+hr(b.hours[0])+' – '+hr(b.hours[1])+' · <span class="'+(op?'ok':'no')+'">'+(op?'open now':(holClosed()?'closed for '+esc(holClosed().n):'closed now'))+'</span></span>'
  +(J?'<div class="no" style="margin-top:6px">You already work at '+esc(J.name)+'. Quit that job first to apply here.</div>':'<div class="pg" style="margin-top:8px"><button data-a="apply"'+(cd?' style="opacity:.55"':'')+'>📝 Apply for this job</button></div>'+(cd?'<div style="font-size:11px;opacity:.75;margin-top:4px">They asked you to check back later.</div>':''))+'</div>'}
 else if(!J&&!b)h+='<div class="jc">Walk up to a store, gas station, café or restaurant and press E to apply.</div>';
 if(b&&window.gcBizBtn)h+=window.gcBizBtn(b);
 $('jobBody').innerHTML=tabsBar()+h}
function open(p){panelBiz=p||null;if(p)tab='me';if(p)ae('stat','job_visits',1);render();pop.style.display='flex'}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}const tt=e.target.closest('[data-t]');if(tt){tab=tt.dataset.t;render();return}const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;if(a==='apply')apply();else if(a==='start')start(b.dataset.l);else if(a==='quit')quit();else if(a==='bizbuy'){window.gcBizBuy&&gcBizBuy(panelBiz&&KIND[panelBiz.bk]?info(panelBiz):null)}else if(a==='bizopen'){pop.style.display='none';window.gcBiz&&gcBiz()}});
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='Escape')pop.style.display='none';if(e.code==='KeyT'&&!e.repeat)wpAct();if(e.code==='KeyY'&&!e.repeat&&!S&&!drv&&!window.HIN&&!paused&&!over&&pop.style.display!=='flex'){const p=nearBiz(7);if(p)open(p)}});
window.gcJob=()=>open((!S&&!window.HIN&&nearBiz(14))||null);
// E key: the existing house / church actions first, then workplaces
const old=window.cpInteract;window.cpInteract=function(){if(WP)return wpAct();if(old&&old())return true;if(paused||over||drv||window.HIN||S)return false;if(pop.style.display==='flex')return false;const p=nearBiz(7);if(p){open(p);return true}return false};
// ---------- WORKPLACE INTERIORS (v30) ----------
// Starting a shift walks you into the building. Tasks appear on your list (customers at the counter, messes to clean):
// go to the right station and press E (T or the on-screen button). Prep steps need you to stay put for HOLD seconds.
// Clock out by walking to the door and pressing E (early = partial pay). Tuning: SHIFT (top), TASK_MAX, PAT (patience), HOLD, LAY (rooms), STP (wording).
const WX=-34000,WZ=-30000,RW=18,RD=12,RH=3.4,TASK_MAX=3,PAT={serve:75,mess:60},HOLD=2.2,SR=2.6,BRK=[7.2,4.3],BRK_T=6,BRK_MAX=2,REST_T=60;
const LAY={
 store:{sy:.06,fl:0x454a50,wl:0x5b6066,reg:[5,0],prep:[-6.5,-4.2],bin:[6.5,-4.6],spots:[[-1,1.2],[1.2,-.8],[-5,2]],n:['REGISTER','STOCKROOM','MOP CLOSET'],
  f:[[3.2,1,1,5,0,0x7a5a3a],[2,1,1.2,-6.5,-4.4,0x8a6a42],[1.6,2.2,1,6.5,-4.9,0x8d98a3],[5,1.8,.7,-3,-2.2,0x5d8fb3],[4,1.8,.7,3,-3.4,0x5d8fb3]]},
 rest:{sy:.84,fl:0x454a50,wl:0x5b6066,reg:[-6.5,3.2],prep:[5.5,-4.5],bin:[7.4,1],spots:[[-3,-1],[1.5,-1],[-3,-4]],n:['HOST STAND','KITCHEN','BUS CART'],
  f:[[.9,1.1,.9,-6.5,3.2,0x5b3a21],[5,1.1,1.2,5.5,-4.8,0x9aa0a6],[1,1,1,7.4,1,0x8d98a3],[1.8,.8,1.8,-3,-1,0x8b5e34],[1.8,.8,1.8,1.5,-1,0x8b5e34],[1.8,.8,1.8,-3,-4,0x8b5e34]]},
 fast:{sy:.84,fl:0x454a50,wl:0x5b6066,reg:[-4,0],prep:[5,-4.4],bin:[7.3,1.5],spots:[[-5,-3],[0,-3.4],[4.5,2.8]],n:['ORDER COUNTER','GRILL','TRAY STAND'],
  f:[[3.4,1,1,-4,0,0xd94b3a],[3,1,1.2,5,-4.6,0x555a60],[1,1.2,1,7.3,1.5,0x8d98a3],[1.2,.8,1.2,-5,-3,0x8b5e34],[1.2,.8,1.2,0,-3.4,0x8b5e34],[1.2,.8,1.2,4.5,2.8,0x8b5e34]]},
 coffee:{sy:.84,fl:0x454a50,wl:0x5b6066,reg:[-4,.5],prep:[4,-4.4],bin:[7.3,1],spots:[[-5,-3.2],[0,-3.2],[3.5,2.5]],n:['COUNTER','ESPRESSO BAR','RAG STATION'],
  f:[[3.4,1,1,-4,.5,0x6b4a2b],[3.2,1.1,1.2,4,-4.6,0x3b3b3f],[1,1.2,1,7.3,1,0x8d98a3],[1.1,.8,1.1,-5,-3.2,0x8b5e34],[1.1,.8,1.1,0,-3.2,0x8b5e34],[1.1,.8,1.1,3.5,2.5,0x8b5e34]]}};
const STK={store:['Unload the delivery at the stockroom','Restock the shelf'],rest:['Unpack the supply order in the kitchen','Stock the pantry shelf'],fast:['Unpack the supply order at the grill','Refill the serving station'],coffee:['Unpack the bean delivery at the bar','Refill the pastry case']};
const STP={store:{serve:[['reg','Ring up the customer'],['prep','Fetch their item from the stockroom'],['reg','Hand it over']],mess:['Get the mop','Mop up the spill']},
 rest:{serve:[['reg','Take their order'],['prep','Cook it in the kitchen'],['reg','Serve the plate']],mess:['Grab a bus tub','Clear the table']},
 fast:{serve:[['reg','Take their order'],['prep','Cook at the grill'],['reg','Hand out the meal']],mess:['Grab a tray','Wipe the table']},
 coffee:{serve:[['reg','Take their order'],['prep','Pull the espresso'],['reg','Serve the drink']],mess:['Grab a rag','Wipe up the spill']}};
// ---------- v114: task types, shift goals, manager and coworkers, My Job records ----------
// TD = every task type: lab (name), w (how often), pat (seconds to respond), tip (share of base pay), min (rank that unlocks it), spot (uses a floor spot), big (counts for the "special jobs" goal),
// steps(kind) = [station, text] in order (prep steps take HOLD seconds). Add a type here and it appears in shifts, in My Job > Duties and in the records.
const KW={store:{back:'the stockroom'},rest:{back:'the kitchen'},fast:{back:'the grill area'},coffee:{back:'the espresso bar'}};
const TD={
 serve:{lab:'Customer',w:34,pat:75,tip:.025,vis:'cust',min:0,steps:k=>STP[k].serve,done:'Nice work!',miss:'A customer gave up waiting and left'},
 mess:{lab:'Mess',w:14,pat:60,tip:.025,vis:'mess',spot:1,min:0,steps:k=>[['bin',STP[k].mess[0]],['spot',STP[k].mess[1]]],done:'Nice work!',miss:'The mess sat too long — a customer complained'},
 stock:{lab:'Delivery',w:12,pat:90,tip:.035,vis:'box',spot:1,min:0,steps:k=>[['prep',STK[k][0]],['spot',STK[k][1]]],done:'Nice work!',miss:'The delivery sat in the way too long — the manager noticed'},
 trash:{lab:'Trash',w:8,pat:80,tip:.02,vis:'bag',spot:1,min:0,steps:k=>[['spot','Tie up the full trash bag'],['bin','Carry it out to the back']],done:'Taken care of!',miss:'The trash overflowed — somebody noticed the smell'},
 phone:{lab:'Phone call',w:8,pat:55,tip:.03,vis:'reg',col:0xdd3333,min:0,steps:k=>[['reg','Answer the phone'],['prep','Look up the answer in '+KW[k].back],['reg','Call them back with the answer']],done:'Caller helped!',miss:'The phone rang out — a caller hung up'},
 cash:{lab:'Cash drawer',w:8,pat:80,tip:.04,vis:'reg',col:0x2a9a3a,min:1,steps:k=>[['reg','Count the cash drawer'],['prep','Put the extra cash in the safe ('+KW[k].back+')'],['reg','Close and lock the drawer']],done:'The drawer balances!',miss:'The cash drawer was left uncounted — the manager noticed'},
 rush:{lab:'Rush order',w:8,pat:50,tip:.05,vis:'cust',min:2,big:1,steps:k=>[['reg','Take the big rush order'],['prep','Fill it fast in '+KW[k].back],['reg','Hand it over']],done:'Rush order out the door!',miss:'The rush order was late — the customer left angry'},
 complaint:{lab:'Complaint',w:7,pat:70,tip:.06,vis:'cust',min:2,big:1,steps:k=>[['reg','Listen to the unhappy customer'],['prep','Fix the problem in '+KW[k].back],['reg','Apologize and make it right']],done:'Customer won back!',miss:'An unhappy customer walked out'},
 inventory:{lab:'Inventory',w:7,pat:110,tip:.06,vis:'clip',spot:1,min:3,big:1,steps:k=>[['prep','Count the stock in '+KW[k].back],['spot','Check the numbers on the shelf'],['reg','Enter the counts on the computer']],done:'Inventory done!',miss:'The inventory count never got finished'},
 deposit:{lab:'Bank deposit',w:6,pat:90,tip:.055,vis:'reg',col:0xd9a800,min:4,big:1,steps:k=>[['reg','Count the day’s deposit'],['prep','Seal the bank bag in the office'],['bin','Carry it to the drop box']],done:'Deposit ready!',miss:'The bank deposit was not ready in time'},
 paper:{lab:'Paperwork',w:6,pat:100,tip:.06,vis:'reg',col:0xeeeeee,min:5,big:1,steps:k=>[['reg','Review the time sheets'],['prep','Approve the schedule in the office'],['reg','Post it for the team']],done:'Paperwork signed!',miss:'The schedule never got posted'}};
const DESC={store:'You keep the store running: ring up customers, fetch items from the stockroom, restock shelves, answer the phone and keep the floor clean and safe.',rest:'You look after guests: take orders, cook and serve plates, clear tables, answer the phone and keep the kitchen supplied.',fast:'Fast, friendly counter work: take orders, cook at the grill, hand out meals, keep the lobby clean and keep the line moving.',coffee:'Drinks and conversation: pull espresso, take orders, wipe the bar, keep the pastry case full and learn the regulars.'};
const RDESC=['You are learning the basics and doing the front-line tasks.','You are trusted with more of the counter work.','You help run the shift: rush orders and complaints land on your list.','You help manage: inventory counts and the first of the manager duties.','You handle the money side: the bank deposit is yours.','You run the place: paperwork, and shifts get busier (4 tasks at once).','You oversee several locations. Bigger pay and bigger bonuses.','You lead a whole region.','You direct the operations.','You are an executive of the company.','You sit with the other executives and decide where the company goes.','You run the daily business of the whole company.','You are the face of the company.','You lead the company.','You have a seat on the board.','You help steer the board.','You chair the board.','You started it all, or you may as well have.','You are a legend in the business. There is nowhere higher to climb.'];
const BN=['Ms. Patel','Mr. Brooks','Ms. Garcia','Mr. Nguyen','Ms. Johnson','Mr. Kim','Ms. Rossi','Mr. Okafor'],CN=['Alex','Sam','Jordan','Riley','Casey','Morgan','Taylor','Jamie'];
const BTIP={store:['Greet every customer within a few seconds.','Keep the shelves full and the floor dry.','Check the stockroom between rushes.'],rest:['Keep the tables turning and the plates hot.','A clean table is a happy table.','Check the kitchen before it backs up.'],fast:['Keep the line moving and smile.','Wipe the counter before it gets sticky.','Watch the grill, it gets busy fast.'],coffee:['Learn the regulars’ drinks.','Wipe the bar between orders.','Keep the pastry case full.']};
const CLINES=['Busy day, huh?','I could use a coffee.','Thanks for covering that one.','Did you see the weather out there?','Almost time for a break!','That last customer was so nice.','I’m saving up for a car.','Great work today.'];
const num=v=>Math.max(0,Math.floor(+v||0));
function extra(o){o=o||{};const tc={};if(o.tc&&typeof o.tc==='object')for(const k in TD)if(o.tc[k])tc[k]=num(o.tc[k]);const lg=Array.isArray(o.log)?o.log.slice(0,8).filter(x=>x&&typeof x==='object').map(x=>({d:num(x.d),len:num(x.len),done:num(x.done),miss:num(x.miss),pay:num(x.pay),gm:x.gm?1:0,early:x.early?1:0,r:num(x.r)})):[];return{tc,tips:num(o.tips),secs:num(o.secs),best:num(o.best),perf:num(o.perf),gm:num(o.gm),brk:num(o.brk),log:lg}}
const maxT=()=>J&&J.rank>=5?4:TASK_MAX;
function makeGoal(len){const f=len/420,r=J.rank,a=[{k:'tasks',n:Math.max(3,Math.round(5*f)),t:'Finish {n} tasks'},{k:'clean',n:Math.max(3,Math.round(4*f)),t:'Finish {n} tasks without missing any'},{k:'tips',n:Math.max(5,Math.round(PAY[r]*.2*f/5)*5),t:'Earn ${n} in tips'}];if(r>=2)a.push({k:'big',n:2,t:'Finish {n} special jobs (rush orders, complaints and more)'});return a[Math.floor(Math.random()*a.length)]}
function goalCur(){const g=S.goal;return g.k==='tasks'?S.done:g.k==='clean'?(S.missed?0:S.done):g.k==='tips'?S.tips:S.big}
const goalMet=()=>!!(S&&S.goal&&goalCur()>=S.goal.n&&(S.goal.k!=='clean'||!S.missed));
function goalTxt(){const g=S.goal,c=goalCur();return g.t.replace('{n}',g.n)+(g.k==='clean'&&S.missed?' ✖ missed one':' ('+Math.min(c,g.n)+'/'+g.n+')')}
function talkBoss(){const n=WP.boss.nm;S.bt=(S.bt||0)+1;ae('stat','job_boss',1);const L=BTIP[J.kind];say('💬 '+n+': “'+(S.bt%2?'Today’s goal: '+goalTxt()+'. Meet it for a bonus.':J.rank>=3&&S.bt%4===0?'You’re running the floor today. I trust you.':L[Math.floor(Math.random()*L.length)])+'”');try{gcSfx('click')}catch(e){}}
function coLine(){const n=WP.co[Math.floor(Math.random()*WP.co.length)];say('🧑‍🤝‍🧑 '+n+': “'+CLINES[Math.floor(Math.random()*CLINES.length)]+'”')}
let WP=null;
const wbox=(g,w,h,d,x,y,z,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c,emissive:e||0}));m.position.set(x,y,z);g.add(m);return m};
function wlbl(g,t,x,y,z){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='rgba(20,20,20,.8)';c.fillRect(0,0,256,64);c.fillStyle='#fff';c.font='bold 28px system-ui';c.textAlign='center';c.fillText(t,128,43,240);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(2.8,.7,1);s.position.set(WX+x,y,WZ+z);g.add(s)}
function buildWP(){const L=LAY[J.kind],g=new THREE.Group(),HW=RW/2,HD=RD/2,fur=[],mk={};
 wbox(g,RW,.2,RD,WX,-.1,WZ,L.fl);wbox(g,RW,.2,RD,WX,RH+.1,WZ,0x41464c);
 wbox(g,RW,RH,.25,WX,RH/2,WZ-HD-.125,L.wl);wbox(g,.25,RH,RD,WX-HW-.125,RH/2,WZ,L.wl);wbox(g,.25,RH,RD,WX+HW+.125,RH/2,WZ,L.wl);
 wbox(g,HW-1.2,RH,.25,WX-HW/2-.6,RH/2,WZ+HD+.125,L.wl);wbox(g,HW-1.2,RH,.25,WX+HW/2+.6,RH/2,WZ+HD+.125,L.wl);wbox(g,2.4,RH-2.4,.25,WX,2.4+(RH-2.4)/2,WZ+HD+.125,L.wl);
 wbox(g,2.4,.04,.9,WX,.03,WZ+HD-.3,0x5b3a21);
 for(const[w,h,d,x,z,c]of L.f){wbox(g,w,h,d,WX+x,h/2,WZ+z,c);fur.push({x:WX+x,z:WZ+z,w,d})}
 for(const[w,h,d,x,z,c]of[[1.8,.8,1,7.2,4.7,0x8b6b4a],[.8,1.7,.8,8.3,3,0x9a9ea2],[.5,.9,.5,6.1,3.9,0x6b4a2b]]){wbox(g,w,h,d,WX+x,h/2,WZ+z,c);fur.push({x:WX+x,z:WZ+z,w,d})}
 wbox(g,.35,.08,.35,WX+7.2,.84,WZ+4.7,0xb0b0b0);wlbl(g,'BREAK ROOM',BRK[0],2.4,BRK[1]);
  let hs=0;for(const ch of J.id)hs=(hs*31+ch.charCodeAt(0))>>>0;const boss={x:WX+.5,z:WZ-5.2,nm:BN[hs%8]},c1=(hs>>3)%8,c2=(hs>>6)%8===c1?(c1+1)%8:(hs>>6)%8,co=[CN[c1],CN[c2]];
  const ppl=(x,z,c)=>{wbox(g,.5,.8,.3,x,.85,z,c);wbox(g,.45,.5,.28,x,.25,z,0x2b2f3a);wbox(g,.3,.3,.3,x,1.4,z,0xd6a27c)};ppl(boss.x,boss.z,0x14264f);fur.push({x:boss.x,z:boss.z,w:.8,d:.8});wlbl(g,'MANAGER',.5,2.3,-5.2);ppl(WX-8,WZ-1.6,0xe8821e);fur.push({x:WX-8,z:WZ-1.6,w:.8,d:.8});ppl(WX-6.9,WZ+4.6,0x2a9a3a);fur.push({x:WX-6.9,z:WZ+4.6,w:.8,d:.8});
 g.add(gcAmb());
 for(const[lx,lz]of[[-4,-2],[4,-2],[-4,2.5],[4,2.5]]){const l=new THREE.PointLight(0xc4cbd2,.22,12);l.position.set(WX+lx,3,WZ+lz);g.add(l);wbox(g,.8,.06,.8,WX+lx,RH-.03,WZ+lz,0x777e85,0x15191e)}
 wlbl(g,J.name.slice(0,22),0,2.8,-HD+.3);wlbl(g,'EXIT  \u25BC',0,2.9,HD-.3);
 [['reg',0],['prep',1],['bin',2]].forEach(([k,i])=>{wlbl(g,L.n[i],L[k][0],3.0,L[k][1])});
 const cube=(k,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.35,.35,.35),new THREE.MeshBasicMaterial({color:0xffe14d}));m.position.set(WX+x,y,WZ+z);m.visible=false;g.add(m);mk[k]=m};
 cube('reg',L.reg[0],2.3,L.reg[1]);cube('prep',L.prep[0],2.3,L.prep[1]);cube('bin',L.bin[0],2.3,L.bin[1]);L.spots.forEach((s,i)=>cube('s'+i,s[0],L.sy+1,s[1]));
 sc.add(g);WP={g,fur,mk,boss,co}}
function wblk(x,z,r){const HW=RW/2,HD=RD/2;if(x<WX-HW+.3+r||x>WX+HW-.3-r||z<WZ-HD+.3+r||z>WZ+HD-.3-r){if(!(Math.abs(x-WX)<1&&z>WZ+HD-.9&&z<WZ+HD+1.2))return true}
 if(WP)for(const f of WP.fur)if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true;return false}
function wcam(){cam.position.x=Math.max(WX-RW/2+.3,Math.min(WX+RW/2-.3,cam.position.x));cam.position.z=Math.max(WZ-RD/2+.3,Math.min(WZ+RD/2-.3,cam.position.z));cam.position.y=Math.max(.4,Math.min(RH-.3,cam.position.y))}
function enterWP(){try{gcSfx('door')}catch(e){};buildWP();WP.out={x:P.position.x,z:P.position.z,yaw:yaw};window.HIN={blk:wblk,cam:wcam,wp:1};P.position.set(WX,0,WZ+RD/2-1.8);yaw=Math.PI;pitch=0}
function leaveWP(){if(!WP)return;try{gcSfx('door')}catch(e){};const o=WP.out;window.HIN=null;P.position.set(o.x,0,o.z);yaw=o.yaw;sc.remove(WP.g);WP.g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material){if(m.material.map)m.material.map.dispose();m.material.dispose()}});WP=null;wl.style.display='none';wb.style.display='none'}
const wl=document.createElement('div');wl.style.cssText='display:none;position:fixed;left:8px;top:120px;z-index:6;max-width:230px;font-size:12px;line-height:1.4;color:#fff;background:#000a;border-radius:8px;padding:6px 8px;pointer-events:none';document.body.appendChild(wl);
const wb=document.createElement('button');wb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 198px);z-index:5;background:#1f7a4a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800;max-width:60vw';document.getElementById('actStack').appendChild(wb);wb.onclick=()=>wpAct();
function stPos(t,s){const L=LAY[J.kind];return s==='spot'?L.spots[t.si]:L[s]}
function wpPick(){const px=P.position.x,pz=P.position.z;if(Math.abs(px-WX)<1.6&&pz>WZ+RD/2-1.5)return{door:1};let best=null;
 for(const t of S.tasks){const q=stPos(t,t.steps[t.step][0]);if(Math.hypot(WX+q[0]-px,WZ+q[1]-pz)<SR&&(!best||t.left<best.left))best=t}
 if(!best&&WP.boss&&Math.hypot(WP.boss.x-px,WP.boss.z-pz)<SR)return{boss:1};if(!best&&Math.hypot(WX+BRK[0]-px,WZ+BRK[1]-pz)<SR)return{brk:1};return{best}}
function pickType(free){const r=J.rank,L=[];let tot=0;for(const k in TD){const D=TD[k];if(D.min>r||(D.spot&&!free.length))continue;L.push([k,D.w]);tot+=D.w}let x=Math.random()*tot;for(const[k,w]of L)if((x-=w)<=0)return k;return'serve'}
function newTask(){const L=LAY[J.kind],used=S.tasks.filter(t=>t.si!==undefined).map(t=>t.si),free=[0,1,2].filter(i=>!used.includes(i)),type=pickType(free),D=TD[type],t={type,step:0,left:D.pat,steps:D.steps(J.kind)},m=new THREE.Group();
  if(D.spot)t.si=free[Math.floor(Math.random()*free.length)];
  if(D.vis==='cust'){const q=S.tasks.filter(x=>TD[x.type].vis==='cust').length;wbox(m,.55,1,.35,0,.5,0,[0x3b6ea5,0xa5533b,0x4b8a4b,0x8a4b8a][Math.floor(Math.random()*4)]);wbox(m,.4,.4,.4,0,1.2,0,0xf0c9a0);m.position.set(WX+L.reg[0]-1.2+q*1.1,0,WZ+L.reg[1]+1.7)}
  else if(D.vis==='reg'){const q=S.tasks.filter(x=>TD[x.type].vis==='reg').length;wbox(m,.32,.22,.32,0,0,0,D.col);m.position.set(WX+L.reg[0]-.8+q*.6,1.12,WZ+L.reg[1])}
  else{const sp=L.spots[t.si];m.position.set(WX+sp[0],L.sy,WZ+sp[1]);if(D.vis==='box')wbox(m,.9,.7,.9,0,.35,0,0xb08850);else if(D.vis==='mess')wbox(m,1,.04,1,0,0,0,0x7a3b1f);else if(D.vis==='bag')wbox(m,.55,.7,.55,0,.35,0,0x22262a);else wbox(m,.7,.12,.5,0,.7,0,0x3a6ab0)}
  WP.g.add(m);t.m=m;S.tasks.push(t)}
function dropTask(t){WP.g.remove(t.m);S.tasks=S.tasks.filter(x=>x!==t);if(S.hold&&S.hold.t===t)S.hold=null}
function advance(t){t.step++;const D=TD[t.type];if(t.step>=t.steps.length){S.done++;S.tcnt[t.type]=(S.tcnt[t.type]||0)+1;if(D.big)S.big++;if(t.type==='stock')ae('stat','job_stock',1);ae('stat','job_t_'+t.type,1);const tip=Math.max(1,Math.round(PAY[J.rank]*D.tip*mul()));S.tips+=tip;dropTask(t);say('✅ '+D.done+' +$'+tip+' tip');try{gcSfx('cash')}catch(e){}}else{say('Next: '+t.steps[t.step][1]);try{gcSfx('ding')}catch(e){}}}
function wpAct(){if(!S||!WP)return false;const k=wpPick();if(k.door){end(true);return true}if(S.hold||S.brk)return true;if(k.boss){talkBoss();return true}
 if(k.brk){if(S.breaks>=BRK_MAX){say('You already used your breaks this shift');return true}S.brk={p:0};say('Taking a break\u2026');return true}
 if(!k.best){say('Nothing to do here — check your task list');return true}
 if(k.best.steps[k.best.step][0]==='prep'){S.hold={t:k.best,p:0};say('Preparing…')}else advance(k.best);return true}
function wpTick(dt){const px=P.position.x,pz=P.position.z;if((S.chat-=dt)<=0){S.chat=rnd(35,60);coLine()}
 if(S.rest>0)S.rest=Math.max(0,S.rest-dt);
 for(const t of S.tasks.slice())if((t.left-=dt*(S.rest>0?.7:1))<=0){S.missed++;dropTask(t);try{gcSfx('buzz')}catch(e){};say(TD[t.type].miss)}
 if(S.brk){if(Math.hypot(WX+BRK[0]-px,WZ+BRK[1]-pz)>SR+.8){S.brk=null;say('You stepped away \u2014 break cancelled')}else if((S.brk.p+=dt)>=BRK_T){S.brk=null;S.breaks++;S.rest=REST_T;S.tasks.forEach(t=>t.left+=10);try{gcSfx('ding')}catch(e){};try{achEvent('stat','breaks',1)}catch(e){};say('\u2615 Refreshed! Customers wait longer for a minute')}}
 if(S.hold){const q=stPos(S.hold.t,'prep');if(Math.hypot(WX+q[0]-px,WZ+q[1]-pz)>SR+.8){S.hold=null;say('You stepped away — prep cancelled')}else if((S.hold.p+=dt)>=HOLD){const t=S.hold.t;S.hold=null;advance(t)}}
 if((S.next-=dt)<=0){if(S.tasks.length<maxT()){newTask();S.next=rnd(9,15)}else S.next=3}
 const need={};for(const t of S.tasks){const s=t.steps[t.step][0];need[s==='spot'?'s'+t.si:s]=1}
 for(const k in WP.mk)WP.mk[k].visible=!!need[k];
 const lf=Math.max(0,Math.ceil(S.len-S.t));wl.innerHTML='<b>TASKS · '+Math.floor(lf/60)+':'+String(lf%60).padStart(2,'0')+' left</b><br>🎯 '+goalTxt()+'<br>'+(S.tasks.map(t=>'• '+TD[t.type].lab+': '+t.steps[t.step][1]+' ('+Math.ceil(t.left)+'s)').join('<br>')||'No tasks right now…')+(S.hold?'<br>⏳ Preparing '+Math.round(S.hold.p/HOLD*100)+'%':'')+(S.brk?'<br>☕ Break '+Math.round(S.brk.p/BRK_T*100)+'%':S.rest>0?'<br>😌 Refreshed '+Math.ceil(S.rest)+'s':'')+'<br><span style="opacity:.7">Clock out: door + E</span>';wl.style.display='block';
 const k=wpPick(),lab=k.door?'🚪 CLOCK OUT · E':k.best?'✋ '+k.best.steps[k.best.step][1]+' · E':k.boss?'💬 TALK TO '+WP.boss.nm.toUpperCase()+' · E':k.brk?(S.breaks>=BRK_MAX?'':'☕ TAKE A BREAK · E ('+(BRK_MAX-S.breaks)+' left)'):'';wb.style.display=lab?'block':'none';if(lab)wb.textContent=lab}
// ---------- clock ----------
setInterval(()=>{const n=performance.now(),dt=Math.min(1,(n-T0)/1000);T0=n;
 try{if(key()!==curKey)load();if(typeof paused==='undefined'||paused)return;
  // v120: all off-map rooms are far south-west; if the game still thinks you are inside one while you are outside, clear it so jobs and shops work again
  if(window.HIN&&!(P.position.x<-29000&&P.position.z<-29000)){window._sth=(window._sth||0)+1;if(window._sth>=3){window.HIN=null;window._sth=0}}else window._sth=0;
  if(S&&J){S.t+=dt;
   if(!WP){S=null;TK=null;showTask();banner('LEFT WORK EARLY','You walked off the job — no pay for that shift',4500)}
   else if(!isOpen(KIND[J.bk][1]))end(true);
   else{wpTick(dt);if(S&&S.t>=S.len)end(false)}}
  hud();
  let t='';if(!S&&!drv&&!over&&!window.HIN&&pop.style.display!=='flex'){const p=nearBiz(7);if(p){const k=['groc','conv','fuel'].includes(p.bk)?'Y':'E',mine=J&&J.id===String(p.hid);t=(mine?'💼 WORK':'💼 JOBS')+(mine&&!isOpen(KIND[p.bk][1])?' (closed)':'')+' · '+k}}
  jb.style.display=t?'block':'none';if(t)jb.textContent=t;
  if(pop.style.display==='flex'&&!S&&(tab==='me'||!J)&&(++rc%4===0))render()}catch(e){}},250);
addEventListener('pagehide',save);
load();
})();
