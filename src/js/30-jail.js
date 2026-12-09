// ================= v86 JAIL (v136: sentences run from 1 to 10 minutes, and the escape tunnel needs 10 digs) =================
(function(){
const JX=-30000,JZ=-52000,H=3.6,HW=28,HD=20,FU=[],ST=[],gC={},mC={},GD=[];
let room=null,st=null,end=0,why='',cd={},cur=null;
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
const geo=(w,h,d)=>{const k=w+'|'+h+'|'+d;return gC[k]||(gC[k]=new THREE.BoxGeometry(w,h,d))};
const mt=(c,e)=>{const k=c+'|'+(e||0);return mC[k]||(mC[k]=new THREE.MeshLambertMaterial({color:c,emissive:e||0}))};
const B=(g,w,h,d,x,y,z,c,e)=>{const m=new THREE.Mesh(geo(w,h,d),mt(c,e));m.position.set(JX+x,y,JZ+z);g.add(m);return m};
const S=(g,w,h,d,x,z,c)=>{B(g,w,h,d,x,h/2,z,c);FU.push({x:JX+x,z:JZ+z,w,d})};
const stn=(x,z,k,l)=>ST.push({x:JX+x,z:JZ+z,k,l});
function sign(g,t,x,y,z,w,col,ry){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const c=cv.getContext('2d');c.fillStyle=col;c.fillRect(0,0,512,96);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(4,4,504,88);c.fillStyle='#fff';c.font='bold 50px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,256,50);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));m.position.set(JX+x,y,JZ+z);m.rotation.y=ry||0;g.add(m)}
function person(g,x,z,c,hat){const p=new THREE.Group(),m=(w,h,d,px,py,pz,col)=>{const q=new THREE.Mesh(geo(w,h,d),mt(col));q.position.set(px,py,pz);p.add(q)};
 m(.5,.8,.3,0,.8,0,c);m(.18,.7,.2,-.14,.35,0,0x2b2f3a);m(.18,.7,.2,.14,.35,0,0x2b2f3a);m(.15,.6,.15,-.33,.85,0,c);m(.15,.6,.15,.33,.85,0,c);m(.3,.3,.3,0,1.4,0,0xd6a27c);
 if(hat){m(.36,.1,.36,0,1.62,0,0x14264f);m(.12,.12,.04,.12,1.0,.17,0xf2c14e)}p.position.set(JX+x,0,JZ+z);g.add(p);return p}
const guard=(g,x,z,pts)=>{const p=person(g,x,z,0x1f3f7a,1);if(pts)GD.push({m:p,pts:pts.map(a=>[JX+a[0],JZ+a[1]]),i:0})};
function build(){
 FU.length=0;ST.length=0;GD.length=0;const g=new THREE.Group(),wc=0xa9a7a2;
 B(g,56,.2,40,0,-.1,0,0x8d8f91);B(g,56,.2,30,0,H+.1,5,0xbdbdbc,0x2a2a28);
 for(const[w,d,x,z,c]of[[26,12,15,-3,0xa9a38f],[26,15,15,11.5,0x7a5a3a],[9,28,-23.5,5,0x6a6d70],[18,22,-9,2,0x9a8f7a],[56,10,0,-15,0x4f5a52],[14,9,12,-15,0x3d4a63]])B(g,w,.04,d,x,.02,z,c);
 B(g,56,5,.25,0,2.5,-20.1,wc);B(g,.25,5,40,-28.1,2.5,0,wc);B(g,.25,5,40,28.1,2.5,0,wc);B(g,26.8,H,.25,-14.6,H/2,20.1,wc);B(g,26.8,H,.25,14.6,H/2,20.1,wc);B(g,2.4,H-2.6,.25,0,2.6+(H-2.6)/2,20.1,wc);B(g,56,.14,.14,0,5.1,-20,0x2a2a2a);
 B(g,26,H,.3,-15,H/2,-10,wc);B(g,26,H,.3,15,H/2,-10,wc);B(g,4,H-2.6,.3,0,2.6+(H-2.6)/2,-10,wc);FU.push({x:JX-15,z:JZ-10,w:26,d:.3},{x:JX+15,z:JZ-10,w:26,d:.3});
 sign(g,'FRONT DESK',-5,3,14,3,'#14264f');sign(g,'EXIT · FRONT DOOR',0,3.1,19.7,3.6,'#7a1f1f');
 S(g,5,1,1.2,-5,15,0x8a8f96);B(g,5,.06,1.2,-5,1.03,15,0x333638);guard(g,-5,16.4);
 // cells
 for(let i=0;i<5;i++){const cz=-6.8+i*4.4;S(g,7,2.8,.2,-24.5,cz-2.2,0x9a9a96);
  for(const dz of[-1.5,1.5]){B(g,.12,2.8,1.4,-21,1.4,cz+dz,0x3a3d40);FU.push({x:JX-21,z:JZ+cz+dz,w:.2,d:1.4})}
  B(g,.1,.1,1.6,-21,2.6,cz,0x3a3d40);S(g,2.2,.6,1,-26.8,cz+1.2,i===2?0x4a6a9a:0x6b6f74);B(g,.5,.6,.5,-27.4,.3,cz-1.4,0xcfd2d4);
  sign(g,i===2?'CELL 3 · YOURS':'CELL '+(i+1),-20.8,3,cz,1.8,i===2?'#7a4a1f':'#444',Math.PI/2)}
 S(g,7,2.8,.2,-24.5,15.6,0x9a9a96);stn(-23.5,5.6,'bunk','🛏️ SLEEP IN YOUR BUNK · E');B(g,1.3,1.3,.05,-27.9,.9,1.7,0x6b6258);stn(-26.9,1.7,'dig','⛏️ DIG AT THE WALL · E');
 sign(g,'CELL BLOCK',-24.5,3.2,-9.7,4,'#444');
 // cafeteria
 sign(g,'CAFETERIA',15,3.1,-9.7,4,'#2a6f4a');S(g,14,1,1.2,15,-8.2,0x9a968d);B(g,14,.06,1.2,15,1.03,-8.2,0x333638);
 for(let a=0;a<8;a++)B(g,.6,.08,.45,9+a*1.7,1.1,-8.2,0xc9c9c4);stn(15,-6.4,'meal','🍽️ GET A MEAL · E');stn(10.5,-6.4,'spoon','🥄 SNEAK A SPOON · E');person(g,12,-9.3,0xf4f4f0);person(g,18,-9.3,0xf4f4f0);
 for(const x of[7,15,23])for(const z of[-3,0.8]){S(g,3,.8,1,x,z,0xb8a37a);B(g,3,.4,.3,x,.2,z-.8,0x7d6a48);B(g,3,.4,.3,x,.2,z+.8,0x7d6a48)}
 // gym
 sign(g,'GYM',15,3.1,4.4,2.4,'#7a2a2a');
 S(g,2.2,.5,.8,7,9,0x333538);B(g,2.6,.12,.12,7,1.4,9,0x999);B(g,.5,.5,.12,5.9,1.4,9,0x222);B(g,.5,.5,.12,8.1,1.4,9,0x222);stn(7,10.4,'gym','🏋️ BENCH PRESS · E');
 for(const x of[13,15.2]){S(g,.9,1.1,2,x,8,0x2c3036);B(g,.8,.1,1.4,x,1.2,7.8,0x1a1a1a)}stn(14,9.6,'gym','🏃 TREADMILL · E');
 S(g,.5,1.5,.5,22,9,0x9a2a2a);stn(22,10.2,'gym','🥊 PUNCHING BAG · E');S(g,3,.9,.5,20,16,0x444);for(let a=0;a<5;a++)B(g,.3,.3,.3,18.9+a*.5,1.05,16,0x222);stn(20,15,'gym','💪 DUMBBELLS · E');
 // activities
 sign(g,'ACTIVITIES',-9,3.1,-9.7,4,'#5a3a8a');S(g,6,2,.5,-14,-8.6,0x6b4a2b);for(let a=0;a<14;a++)B(g,.3,.5,.3,-16.4+a*.35,1.2+(a%2)*.5,-8.35,[0xb03a3a,0x3a6ab0,0x3ab05a,0xd0b040][a%4]);stn(-14,-6.9,'read','📚 READ A BOOK · E');
 S(g,2.4,1.2,.2,-4,-8.6,0x111);B(g,2.2,1,.05,-4,1.2,-8.48,0x3a6e96,0x1a3a55);S(g,3,.7,1,-4,-5.8,0x6a3a3a);stn(-4,-4.4,'tv','📺 WATCH TV · E');
 S(g,1.6,.8,1.6,-5,3,0x5b3a21);person(g,-5,1.7,0xe8821e);person(g,-5,4.3,0xe8821e);stn(-5,5.2,'cards','🃏 PLAY UNO · E');stn(-5,0.8,'chat','💬 TALK TO INMATES · E');
 sign(g,'CHAPEL',-14,3.1,2.4,2.6,'#3a3a6a');S(g,2.6,1,.8,-14,3.4,0x5b3a21);B(g,.15,1.4,.15,-14,1.7,3.4,0xd8c070);B(g,.7,.15,.15,-14,2.1,3.4,0xd8c070);
 for(const z of[6,8,10])S(g,4,.5,.6,-14,z,0x7a5a3a);stn(-14,5,'study','✝️ BIBLE STUDY · E');person(g,-12,4.4,0x2c3036);stn(-10.4,4.4,'chaplain','🙏 TALK WITH THE CHAPLAIN · E');
 // yard
 sign(g,'YARD',0,3.1,-10.4,2.4,'#2a5a2a');
 S(g,.2,3,.2,22,-15,0x666);B(g,1.2,.9,.06,22,3,-15,0xeeeeee);B(g,.4,.04,.4,22.5,2.5,-15,0xff7a2a);stn(20.5,-15,'yard','🏀 SHOOT HOOPS · E');
 S(g,.12,2.6,.12,-20,-15,0x888);S(g,.12,2.6,.12,-17,-15,0x888);B(g,3.1,.1,.1,-18.5,2.6,-15,0x888);stn(-18.5,-14,'yard','🤸 PULL-UPS · E');
 S(g,2.4,.8,.9,-2,-15,0x7a5a3a);stn(-2,-13.6,'yard','🌤️ WALK THE YARD · E');
 guard(g,0,-5,[[6,-5],[26,-5]]);guard(g,0,12,[[6,16],[26,16]]);guard(g,-18,-8,[[-18,-8],[-18,12]]);guard(g,0,-14,[[-20,-17],[20,-17]]);
 stn(0,18.8,'door','🚪 FRONT DOOR · E');
 g.add(gcAmb());for(const[x,z]of[[-23,0],[-23,12],[-9,-4],[-9,8],[15,-4],[15,12],[0,16]]){const l=new THREE.PointLight(0xc4cbd2,.3,16);l.position.set(JX+x,3,JZ+z);g.add(l)}
 sc.add(g);room=g}
function blk(x,z,r){if(x<JX-HW+.3+r||x>JX+HW-.3-r||z<JZ-HD+.3+r||z>JZ+HD-.3-r)return true;for(const f of FU)if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true;return false}
function camc(){cam.position.x=clamp(cam.position.x,JX-HW+.3,JX+HW-.3);cam.position.z=clamp(cam.position.z,JZ-HD+.3,JZ+HD-.3);cam.position.y=clamp(cam.position.y,.4,H-.3)}
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const hud=document.createElement('div');hud.style.cssText='display:none;position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);z-index:7;background:rgba(20,38,79,.9);color:#fff;border:2px solid #fff;border-radius:10px;padding:6px 12px;font:800 14px sans-serif;text-align:center;pointer-events:none';document.body.appendChild(hud);
const bt=document.createElement('button');bt.id='jailBtn';bt.style.cssText='display:none;background:#14264f;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bt);
const jb={spoon:0,digs:0,key:0,chap:0},NEED=10;
const gdist=()=>{let m=99;for(const o of GD){const d=Math.hypot(P.position.x-o.m.position.x,P.position.z-o.m.position.z);if(d<m)m=d}return m};
function caught(t){ae('stat','jail_caught',1);end=Math.min(end+60000,Date.now()+600000);jb.spoon=0;jb.digs=0;jb.key=0;sv();sy('🚨 '+t+' +1 minute on your sentence and your escape supplies were taken.')}
const sv=()=>{try{localStorage.setItem('gc_jail',JSON.stringify({end,why,x:st.x,z:st.z,yaw:st.yaw}))}catch(e){}};
function enter(secs,reason,paid){if(room||window.HIN)return;jb.spoon=jb.digs=jb.key=jb.chap=0;build();end=Date.now()+secs*1000;why=reason;st={x:P.position.x,z:P.position.z,yaw:yaw};sv();
 window.HIN={blk,cam:camc,jail:1};P.position.set(JX,0,JZ+HD-1.8);yaw=Math.PI;pitch=0;try{gcSfx('door')}catch(e){}
 if(paid!=null)sy('⛓️ Booked for '+reason+'. Fine $'+paid+'. Sentence: '+fmt(secs*1000)+'. Activities are open: cafeteria, gym, yard, chapel and more.')}
function release(esc){if(!room)return;window.HIN=null;P.position.set(st.x,0,st.z);yaw=st.yaw;sc.remove(room);room.traverse(o=>{if(o.material&&o.material.map)o.material.map.dispose()});room=null;st=null;hud.style.display='none';bt.style.display='none';try{localStorage.removeItem('gc_jail');gcSfx('door')}catch(e){}
 if(esc){ae('stat','jail_escapes',1);try{const N=window.gcNPC;if(N&&N.POL.mode>0){N.POL.wanted=Math.max(N.POL.wanted,3);N.POL.loseT=0;N.POL.catchT=0;N.POL.hideT=0;N.dispatch()}}catch(e){}sy('🏃 You escaped from jail, and now the police are hunting you. Running makes it worse. Serving your time would have been easier.')}else{ae('stat','jail_terms',1);sy('🔓 You served your time and were released. Stay out of trouble!')}}
const LINES={gym:['You lift until your arms shake. Strong!','A guard nods: "Good form."','You run a few miles going nowhere.'],yard:['You breathe the fresh air in the yard.','Swish! Nothing but net.','You do a set of pull-ups.'],study:['The chaplain reads from the Gospel of John with a few inmates. You pray together.','"God can change anyone, no matter where they are." A quiet Bible study.'],read:['You read a worn paperback from the library.'],tv:['You watch the news with the other inmates.'],cards:['You finish a round of Uno. Nobody bets anything real.','Everyone laughs at the last Draw Four.'],chat:['"Don\'t end up back here, friend," says an inmate.','An inmate asks what you did. You tell him honestly.','"Pray for me?" an inmate whispers. You do.']},STAT={gym:'jail_gym',yard:'jail_yard',study:'jail_study',read:'jail_acts',tv:'jail_acts',cards:'jail_acts',chat:'jail_acts'};
function act(s){if(!room||!s)return;if(!window.__jailFx&&window.gcJailBusy&&gcJailBusy())return;const k=s.k;
 if(k==='door'){const l=end-Date.now();if(l<=0){release();return}const fee=Math.ceil(l/60000)*50;if(missionReward>=fee&&confirm('Pay bail of $'+fee+' to leave now? ('+fmt(l)+' left)')){missionReward-=fee;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}ae('stat','fines_paid',fee);ae('stat','jail_bail',1);release();return}sy('🧑‍✈️ Guard: Not yet. '+fmt(l)+' left on your sentence. Bail is $'+fee+' (50 per minute left).');return}
 if(Date.now()<(cd[k]||0)){sy('Give it a moment.');return}if(!window.__jailFx&&window.gcJailGame&&gcJailGame(k,s.l,()=>{window.__jailFx=1;try{act(s)}finally{window.__jailFx=0}}))return;cd[k]=Date.now()+(k==='meal'?45000:7000);
 if(k==='meal'){if(window.gcFeedAll)gcFeedAll(70,70);ae('stat','jail_meals',1);sy('🍽️ You eat a tray of chicken, rice and veggies. Hunger and thirst restored.')}
 else if(k==='bunk'){if(window.gcRest)gcRest();sy('🛏️ You rest on your bunk. Energy is full again.')}
 else if(k==='spoon'){if(jb.spoon){sy('You already have a spoon hidden in your sleeve.');return}if(gdist()<6){caught('A guard saw you pocket a spoon.');return}if(Math.random()<.4){jb.spoon=1;sy('🥄 You slipped a spoon up your sleeve. Find a quiet moment to dig in your cell.')}else sy('🥄 Too many eyes on you. Try again.')}
 else if(k==='dig'){if(jb.digs>=NEED){if(!jb.key){sy('The tunnel ends at a locked steel grate. You need a guard keycard.');return}if(Math.random()<.1){caught('A searchlight caught you in the tunnel!');return}release(true);return}
  if(!jb.spoon){sy('You scrape at the wall with your bare hands. You need something to dig with.');return}if(gdist()<9){caught('A guard heard the scraping.');return}
  jb.digs++;sy('⛏️ You chip away at the wall ('+jb.digs+'/'+NEED+').'+(jb.digs>=NEED?' The tunnel is finished! Now you need a keycard to open the grate at the far end.':''))}
 else if(k==='keycard'){if(jb.key){sy('You already have a keycard.');return}const o=s.g,dx=P.position.x-o.m.position.x,dz=P.position.z-o.m.position.z,behind=dx*Math.sin(o.m.rotation.y)+dz*Math.cos(o.m.rotation.y)<0;
  if(behind&&Math.random()<.5){jb.key=1;sy('🗝️ You lifted a keycard from his belt. Nobody noticed.')}else caught(behind?'The guard felt your hand on his belt.':'The guard turned and saw you reaching for his belt.')}
 else if(k==='chat'){const I=[['Marcus','speeding and a crash'],['Dana','unpaid tickets'],['Eli','running from the police'],['Rosa','a hit and run she regrets'],['Tom','reckless driving'],['Jay','a bad night with a stolen car']],q=window.__jailInm||pk(I);window.__jailInm=null;let m={};const ky='gc_inmates_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');try{m=JSON.parse(localStorage.getItem(ky))||{}}catch(e){}const n=(m[q[0]]||0)+1;m[q[0]]=n;try{localStorage.setItem(ky,JSON.stringify(m))}catch(e){}
  sy(n===1?'💬 '+q[0]+': "I am in for '+q[1]+'. Nice to meet you."':'💬 '+q[0]+': "Good to see you again! That is '+n+' times we have talked. '+pk(['Keep praying for me.','I think I am going to change.','Tell me more about your faith.'])+'"');ae('stat','inmate_chats',1);ae('max','inmates_met',Object.keys(m).length)}
 else if(k==='chaplain'){if(jb.chap>=2){sy('🙏 The chaplain smiles: "I will be here all week. Keep your heart open, friend."');return}jb.chap++;const cut=Math.min(30000,Math.max(0,end-Date.now()));end-=cut;sv();ae('stat','jail_chaplain',1);
   sy(pk(['🙏 The chaplain prays with you. "Mercy is new every morning. You can start fresh."','🙏 "Being sorry is the first step. Making it right is the next." He prays for you and for the people you hurt.','🙏 "You are more than your worst day." You read a psalm together in the quiet chapel.'])+(cut>0?' A guard notices and takes '+Math.round(cut/1000)+' seconds off for good behavior.':''))}
 else{ae('stat',STAT[k],1);sy(pk(LINES[k]))}}
bt.onclick=()=>act(cur);
const old=window.cpInteract;window.cpInteract=function(){if(room){act(cur);return true}return old?old.apply(this,arguments):false};
setInterval(()=>{if(!room){bt.style.display='none';return}const l=end-Date.now();hud.style.display='block';hud.textContent='⛓️ '+why+' · '+(l>0?fmt(l)+' left':'Sentence served: go to the front door')+(jb.spoon||jb.digs||jb.key?' · 🥄'+(jb.spoon?'✓':'✗')+' ⛏️'+jb.digs+'/'+NEED+' 🗝️'+(jb.key?'✓':'✗'):'');
 let b=null,bd=2.4;for(const s of ST){const d=Math.hypot(P.position.x-s.x,P.position.z-s.z);if(d<bd){bd=d;b=s}}if(!b)for(const o of GD){const d=Math.hypot(P.position.x-o.m.position.x,P.position.z-o.m.position.z);if(d<1.8){b={k:'keycard',l:'🗝️ LIFT KEYCARD · E',g:o,x:o.m.position.x,z:o.m.position.z};break}}cur=b;
 if(b){bt.style.display='block';bt.textContent=b.k==='door'?(l<=0?'🔓 GET RELEASED · E':'🚪 PAY BAIL $'+Math.ceil(l/60000)*50+' · E'):(b.k==='dig'&&jb.digs>=NEED?'🕳️ CRAWL THROUGH THE TUNNEL · E':b.l)}else bt.style.display='none';
 if(l<=0&&!cd.done){cd.done=1;sy('✅ Sentence served! Walk to the front door and press E to be released.')}},250);
setInterval(()=>{if(!room)return;for(const o of GD){const t=o.pts[o.i],p=o.m.position,dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);if(d<.3)o.i=(o.i+1)%o.pts.length;else{p.x+=dx/d*.09;p.z+=dz/d*.09;o.m.rotation.y=Math.atan2(dx,dz)}}},60);
window.gcJailGo=(lvl,paid,reason)=>{try{const N=window.gcNPC,pr=Math.max(0,Math.min(4,((N&&N.POL&&N.POL.prior)||1)-1)),secs=Math.max(60,Math.min(600,[60,180,330][Math.max(0,Math.min(2,lvl-1))]+60*pr));cd={};enter(secs,reason||'Reckless driving',paid);return !!room}catch(e){return false}};
(function rj(){const sm=document.getElementById('startMenu');if(sm&&sm.style.display!=='none'){setTimeout(rj,1000);return}setTimeout(()=>{try{const j=JSON.parse(localStorage.getItem('gc_jail')||'null');if(j&&j.end>Date.now()&&!room&&!window.HIN&&typeof P!=='undefined'){build();end=j.end;why=j.why;st={x:j.x,z:j.z,yaw:j.yaw};window.HIN={blk,cam:camc,jail:1};P.position.set(JX,0,JZ+HD-1.8);yaw=Math.PI;pitch=0;sy('⛓️ You are still serving your sentence.')}else if(j)localStorage.removeItem('gc_jail')}catch(e){}},1500)})();
})();
