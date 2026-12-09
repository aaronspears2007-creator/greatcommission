// ================= CHURCH PLANTING v2: door-to-door invites, visitors, real interior, Sundays, offerings, self-sufficiency =================
(()=>{
// ---- tuning (all easy to change) ----
// Services follow the game calendar and clock (real date and time by default). Edit SVC to change days/times.
// wd: 0=Sunday..6=Saturday, h: start hour (24h), len: hours. 'S' = full Sunday service, 'W' = smaller midweek service.
const SVC=[{k:'S',wd:0,h:10,len:1,name:'Sunday service',day:'Sunday'},{k:'W',wd:3,h:19,len:1,name:'Wednesday service',day:'Wednesday'}];
const WED_ATT=.5,WED_OFF=.35;      // Wednesday turnout and offering compared with Sunday
let SCH=null,schT=0;
const COST=150,MAXS=5,CAP=200,KEY='gc_church_';
const PASTOR_AT=10,SELF_M=40,SELF_W=4,KNOCK_RANGE=450,OFF_PER=4.0;
const NM=['Grace','Hope','New Life','Living Water','Cornerstone','Harvest','Faith','Mercy','Redeemer','Shepherd','Trinity','Crossroads'];
const PAS=['Daniel','Samuel','Joshua','Caleb','Elijah','Mark','Peter','Andrew','Timothy','Silas','Barnabas','Titus','Luke','Philip'];
const FN=['Maria','James','Linda','Robert','Ana','David','Susan','Carlos','Emily','Michael','Grace','Tom','Priya','Luis','Hannah','Ben','Rosa','Walter','Jenny','Omar','Karen','Paul','Lena','Victor'];
const HOSTILE=['"We are not interested. Please don\'t come back." The door closes firmly.','The resident shakes their head and shuts the door without a word.','"No soliciting." The door closes.'];
const YES=['{n} listens, takes your invitation card and promises to come on Sunday.','{n} says "I\'ve been looking for a church \u2014 I\'ll try to come Sunday!"','{n} hesitates, then smiles: "Okay, I\'ll come see for myself."'];
const MAYBE=['"Maybe some other time, but thank you for stopping by."','"I\'m not sure about church\u2026 check back with me later."','"We\'re busy right now, but I appreciate the invitation."'];
const NO=['"No thank you, we\'re all set." They take a flyer anyway.','They listen politely but say church isn\'t for them.','"We\'re not really religious." The conversation ends kindly.'];
let CL=[],curKey='',saveT=5,hudT=0,btnT=0,uiT=0,mkT=0,dirty=false,busy=false,RES=[],MK=[],TX={};
const key=()=>KEY+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const funds=()=>Math.floor(missionReward);
const addF=d=>{missionReward=Math.max(0,missionReward+d);$('funds').textContent='Wallet: $'+Math.floor(missionReward)};
const slots=()=>1+CL.filter(c=>c.self).length;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const hf=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return((h>>>0)%10000)/10000};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ae=(a,b,c_)=>{try{achEvent(a,b,c_)}catch(e){}};
const stage=c=>c.members>=SELF_M?4:c.members>=25?3:c.members>=PASTOR_AT?2:1;
const STN=['','House church','Small congregation','Growing church','Established church'];
const lvl=c=>c.self?'Self-sufficient church':STN[stage(c)];
const attRate=c=>.55+.3*c.h/100,giveMul=c=>.75+.35*c.h/100;
const parts=c=>[['Rent & utilities',40+6*stage(c)],['Supplies & ministry',Math.round(c.members*.5)],['Pastor stipend',c.pastor?55:0]];
const cost=c=>parts(c).reduce((a,p)=>a+p[1],0);
const expOff=c=>Math.round(c.members*attRate(c)*OFF_PER*(c.pastor?1.15:1)*giveMul(c));
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const hrTxt=h=>((h%12)||12)+':00 '+(h>=12?'PM':'AM');
const fmtIn=m=>{m=Math.max(1,Math.round(m));const d=Math.floor(m/1440),h=Math.floor(m%1440/60),n=m%60;return d?d+'d '+h+'h':h?h+'h '+n+'m':n+'m'};
function special(di){const n=di.hols.map(h=>h.n),w=(a,b)=>tod>=a&&tod<b;
 if(n.includes('Good Friday')&&w(19,20))return{k:'G',name:'Good Friday service',day:'Good Friday',w:1};
 if(di.m===12&&di.d===24&&w(19,20))return{k:'X',name:'Christmas Eve candlelight service',day:'Christmas Eve',w:1};
 if(n.includes('Easter Sunday')&&w(6,7))return{k:'E',name:'Easter sunrise service',day:'Easter',w:1};
 return null}
function schedule(){const di=window.gcDateInfo?window.gcDateInfo():null;if(!di||typeof tod!=='number')return null;
 const wm=di.wd*1440+tod*60;let act=null,next=null,nm=1e9,pm=1e9;
 for(const s of SVC){const st=s.wd*1440+s.h*60,el=(wm-st+10080)%10080,un=(st-wm+10080)%10080;
  if(el<s.len*60){act=s;continue}
  if(un<nm){nm=un;next=s}if(el<pm)pm=el}
 if(!act)act=special(di);
 return{act,key:act?di.y+'-'+di.m+'-'+di.d+'-'+act.k:'',next,mins:nm,frac:pm<1e8&&nm<1e8?pm/(pm+nm):0}}
const Lm=(col,em,side)=>new THREE.MeshLambertMaterial({color:col,emissive:em||0,side:side||THREE.FrontSide});
// ---------- church objects, save / load ----------
function mkC(o){const n=v=>isFinite(+v)?+v:0;return{id:String(o.id||'c'+Date.now().toString(36)),name:String(o.name||'Church').slice(0,30),lat:n(o.lat),lon:n(o.lon),ry:n(o.ry),members:clamp(Math.floor(n(o.members)||3),1,CAP),pastor:o.pastor?String(o.pastor).slice(0,20):null,vol:o.vol?String(o.vol).slice(0,20):null,treasury:Math.floor(n(o.treasury)),debt:Math.floor(n(o.debt)),t:Math.max(0,n(o.t)),sur:Math.floor(n(o.sur)),self:!!o.self,auto:o.auto!==false,lo:n(o.lo),le:n(o.le),h:isFinite(+o.h)&&o.h!==null&&o.h!==undefined?clamp(+o.h,0,100):60,wk:Math.floor(n(o.wk)),ls:o.ls?String(o.ls).slice(0,20):'',wn:Math.floor(n(o.wn)),
 vis:Array.isArray(o.vis)?o.vis.slice(0,25).map(v=>({n:String(v&&v.n||'Guest').slice(0,16),t:n(v&&v.t),m:n(v&&v.m)})):[],hv:(o.hv&&typeof o.hv==='object')?o.hv:{},log:Array.isArray(o.log)?o.log.slice(0,8).map(s=>String(s).slice(0,160)):[],
 st:Object.assign({k:0,h:0,f:0,i:0,j:0},o.st&&typeof o.st==='object'?o.st:{})}}
function save(){try{localStorage.setItem(curKey||key(),JSON.stringify({v:2,f:Math.floor(missionReward),l:CL.map(c=>({id:c.id,name:c.name,lat:c.lat,lon:c.lon,ry:c.ry,members:c.members,pastor:c.pastor,vol:c.vol,treasury:c.treasury,debt:c.debt,t:c.t,sur:c.sur,self:c.self,auto:c.auto,lo:c.lo,le:c.le,h:c.h,wk:c.wk,ls:c.ls||'',wn:c.wn||0,vis:c.vis,hv:c.hv,log:c.log,st:c.st}))}))}catch(e){}dirty=false}
function load(){CL.forEach(dispose);CL=[];curKey=key();let d=null;try{d=JSON.parse(localStorage.getItem(curKey))}catch(e){}
 if(d&&Array.isArray(d.l)){d.l.slice(0,MAXS).forEach(o=>{if(!o||!isFinite(+o.lat)||!isFinite(+o.lon))return;const c=mkC(o);CL.push(c);build(c)});}addF(Math.floor(+(d&&d.f)||0)-Math.floor(missionReward));window.gcWalletFor=(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'}   // v120: tells the achievement payout that the saved wallet has been loaded
// ---------- the building (walkable interior) ----------
function prism(w,h,l,mat){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);return new THREE.Mesh(g,mat)}
function build(c){const g=new THREE.Group(),bx=(w,h,d,x,y,z,col,em)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),Lm(col,em));m.position.set(x,y+h/2,z);g.add(m);return m};
 const WALL=0x555a60,WE=0x16130e,WOOD=0x514638,GOLD=0xffd447;
 bx(.4,4.5,14.8,-5.2,0,0,WALL,WE);bx(.4,4.5,14.8,5.2,0,0,WALL,WE);bx(10.8,4.5,.4,0,0,-7.2,WALL,WE);
 bx(4.2,4.5,.4,-3.3,0,7.2,WALL,WE);bx(4.2,4.5,.4,3.3,0,7.2,WALL,WE);bx(2.4,1.8,.4,0,2.7,7.2,WALL,WE);
 const roof=prism(11.8,3.4,15.6,Lm(0x7a3b2a));roof.position.y=4.5;g.add(roof);
 bx(3,3,3,0,6.6,5.2,0xf4ecd6,WE);const sp=new THREE.Mesh(new THREE.ConeGeometry(2.1,3.5,4),Lm(0x5b2f22));sp.position.set(0,11.35,5.2);sp.rotation.y=Math.PI/4;g.add(sp);
 bx(.25,1.5,.25,0,13.1,5.2,GOLD,0x4a3a08);bx(1,.25,.25,0,13.85,5.2,GOLD,0x4a3a08);
 bx(2.2,.04,1.2,0,.09,8,0x5a3a2a);bx(3.2,.12,1.4,0,0,8.1,0xb9ad94);
 for(const s of[-1,1])for(const z of[-4.5,-1.5,1.5,4.5])bx(.5,1.5,1,s*5.2,1.3,z,0x6fa8dc,0x203a55);
 const cv=document.createElement('canvas');cv.width=512;cv.height=160;c.cv=cv;c.cx=cv.getContext('2d');c.tex=new THREE.CanvasTexture(cv);
 const lab=new THREE.Sprite(new THREE.SpriteMaterial({map:c.tex,transparent:true,depthTest:false}));lab.scale.set(10,3.1,1);lab.position.y=16.8;g.add(lab);
 c.g=g;g.visible=false;sc.add(g);label(c);mkDoor(c)}
function buildInt(c){if(c.ig||!c.g)return;const ig=new THREE.Group(),bx=(w,h,d,x,y,z,col,em)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),Lm(col,em));m.position.set(x,y+h/2,z);ig.add(m);return m};   // v118: the inside only exists while the door is open
 const WOOD=0x514638,GOLD=0xffd447;
 bx(10.8,.08,14.8,0,.01,0,0x454a50,0x1a120a);
 const ceil=prism(10.6,3.0,14.6,Lm(0x454a50,0x1d1a14,THREE.BackSide));ceil.position.y=4.5;ig.add(ceil);
 bx(1.7,.03,10.5,0,.09,1.65,0x8b1a1a,0x2a0808);bx(10,.15,3.4,0,.09,-5.3,0x7a5a38,0x1a120a);bx(1.7,.03,3.2,0,.24,-5.3,0x8b1a1a,0x2a0808);
 bx(1,1.1,.7,0,.24,-5.9,WOOD,0x140d06);bx(1.15,.1,.85,0,1.34,-5.9,0x4a321c);bx(1.8,.85,.7,0,.24,-4.5,0xa8a498,0x1a1a18);
 bx(.28,3,.1,0,1.3,-6.95,GOLD,0x6b5510);bx(1.5,.28,.1,0,2.5,-6.95,GOLD,0x6b5510);
 for(const s of[-1,1])for(let r=0;r<6;r++){const z=5-r*1.5,x=s*3.1;bx(3.4,.1,.55,x,.42,z,WOOD,0x140d06);bx(3.4,.55,.08,x,.52,z+.3,WOOD,0x140d06);bx(.1,.42,.5,x-1.5,0,z,WOOD);bx(.1,.42,.5,x+1.5,0,z,WOOD)}
 bx(.5,.95,.5,-2.4,0,6.2,WOOD);bx(.7,.2,.7,-2.4,.95,6.2,GOLD,0x4a3a08);bx(.08,1.1,1.5,-4.95,1.0,5.4,0xc9a46a,0x1a1408);
 c.ig=ig;c.g.add(ig)}
function dropInt(c){if(!c.ig)return;const ig=c.ig;c.ig=null;c.g.remove(ig);ig.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});dropCong(c);dropFig(c.pg);c.pg=null;c.pn=null;dropFig(c.vg);c.vg=null;c.vn=null}
// real church door (v118): double leaves in the doorway at church-local (0, 7.2); E opens it, it closes when you walk away
const WALLS_C=[[-5.4,-5.0,-7.4,7.4],[5.0,5.4,-7.4,7.4],[-5.4,5.4,-7.4,-7.0],[-5.4,-1.2,7.0,7.4],[1.2,5.4,7.0,7.4],[-1.2,1.2,7.0,7.4]];
function mkDoor(c){if(c.dl||!window.GCD||!c.g)return;c.dl=GCD.leaf(c.g,{x:0,y:0,z:7.2,yaw:Math.PI,w:2.2,h:2.65,dbl:true,out:false,col:0x4a2a14,max:1.7});c.dOpen=false;c.dl.onShut=()=>{c.dOpen=false;dropInt(c)}}
function doorPos(c){return[c.x+Math.sin(c.ry)*7.2,c.z+Math.cos(c.ry)*7.2]}
function nearDoor(r){let b=null,bd=r;for(const c of CL){if(!c.g||!c.g.visible)continue;const q=doorPos(c),d=Math.hypot(q[0]-P.position.x,q[1]-P.position.z);if(d<bd){bd=d;b=c}}return b}
function openDoor(c,instant){if(!c.dl)mkDoor(c);if(!c.dl)return;c.dOpen=true;buildInt(c);if(instant)c.dl.set(1);else{c.dl.open();ae('stat','doors_swung',1);ae('stat','church_doors',1)}}

function label(c){const x=c.cx;x.clearRect(0,0,512,160);x.fillStyle='rgba(60,35,15,.9)';x.fillRect(4,4,504,152);x.strokeStyle=c.self?'#ffd447':'#f1d9a6';x.lineWidth=6;x.strokeRect(4,4,504,152);x.textAlign='center';x.fillStyle='#fff';x.font='bold 44px system-ui';x.fillText(c.name,256,64,480);x.font='bold 36px system-ui';x.fillStyle=c.self?'#ffd447':'#bfe8c9';x.fillText((c.self?'\u2605 ':'')+c.members+' members',256,122);c.tex.needsUpdate=true;c.lm=c.members;c.ls=c.self}
function dispose(c){if(!c.g)return;if(c.dl){try{c.dl.dispose()}catch(e){}c.dl=null}c.ig=null;sc.remove(c.g);c.g.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.isSprite)o.material.map.dispose();o.material.dispose()}})}
function place(c){const x=lx(c.lon),z=lz(c.lat);c.x=x;c.z=z;const d=Math.hypot(x-P.position.x,z-P.position.z);c.g.visible=d<3500;if(c.g.visible){c.g.position.set(x,gH(x,z),z);c.g.rotation.y=c.ry}}
// walls (church-local x/z rectangles) so you can't walk through them, but you can walk in through the doorway
const WALLS=[[-5.4,-5.0,-7.4,7.4],[5.0,5.4,-7.4,7.4],[-5.4,5.4,-7.4,-7.0],[-5.4,-1.2,7.0,7.4],[1.2,5.4,7.0,7.4]];
function toLocal(c,x,z){const dx=x-c.x,dz=z-c.z,co=Math.cos(c.ry),si=Math.sin(c.ry);return[dx*co-dz*si,dx*si+dz*co]}
function inside(c,x,z){const l=toLocal(c,x,z);return Math.abs(l[0])<5&&Math.abs(l[1])<7}
function collide(c){if(drv||!c.g.visible)return;const dx=P.position.x-c.x,dz=P.position.z-c.z;if(dx*dx+dz*dz>400)return;const co=Math.cos(c.ry),si=Math.sin(c.ry);let a=dx*co-dz*si,b=dx*si+dz*co;const R=.55;
 for(let it=0;it<2;it++)for(const[x0,x1,z0,z1]of(c.dOpen||!c.dl?WALLS:WALLS_C)){const nx=clamp(a,x0,x1),nz=clamp(b,z0,z1),ex=a-nx,ez=b-nz,d2=ex*ex+ez*ez;if(d2>=R*R)continue;
  if(d2<1e-8){const m=[a-x0,x1-a,b-z0,z1-b],k=m.indexOf(Math.min(...m));if(k===0)a=x0-R;else if(k===1)a=x1+R;else if(k===2)b=z0-R;else b=z1+R}else{const d=Math.sqrt(d2),f=(R-d)/d;a+=ex*f;b+=ez*f}}
 P.position.x=c.x+a*co+b*si;P.position.z=c.z-a*si+b*co}
// ---------- people inside: pastor, volunteer, congregation ----------
function fig(col){const f=man(col);f.scale.setScalar(CS);f.skinMat.color.set(pick([0xd6a27c,0x8d5a3b,0xf1c9a5,0x5c3a24]));f.hairMat.color.set(pick([0x34251d,0x1b1b1b,0x7a5a2a,0xb8b8b8]));return f}
function tag(text,col){const cv=document.createElement('canvas');cv.width=320;cv.height=80;const x=cv.getContext('2d');x.fillStyle='rgba(20,14,8,.85)';x.fillRect(2,2,316,76);x.strokeStyle=col;x.lineWidth=4;x.strokeRect(2,2,316,76);x.fillStyle='#fff';x.font='bold 32px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(text,160,42,300);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(3.4,.85,1);s.position.y=3.5;return s}
function dropFig(f){if(!f)return;if(f.parent)f.parent.remove(f);f.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}if(o.isSprite){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}
function seats(){const L=[];for(const s of[-1,1])for(let r=0;r<6;r++)for(const k of[-1.1,0,1.1])L.push([s*3.1+k,5-r*1.5,true]);for(let i=0;i<10;i++){const sx=i<5?-1:1;L.push([sx*(1.9+(i%5)*.65),6.1,false])}return L}
function buildCong(c){const n=Math.min(44,c.att+c.vshow.length),S=seats();const seat=S.slice(0,36).sort(()=>Math.random()-.5),st=S.slice(36);const L=seat.concat(st).slice(0,n);c.cong=new THREE.Group();c.g.add(c.cong);
 L.forEach(p=>{const f=fig(pick([0xc0392b,0x2e8b57,0xe0b020,0x8e44ad,0xdddddd,0x1abc9c,0x3b6ea5,0xb05a7a]));f.position.set(p[0],p[2]?-.1:0,p[1]);f.rotation.y=Math.PI;if(p[2]){f.lL.rotation.x=-1.45;f.lR.rotation.x=-1.45;f.aL.rotation.x=-.5;f.aR.rotation.x=-.5}c.cong.add(f)})}
function dropCong(c){if(!c.cong)return;const g=c.cong;c.cong=null;g.children.slice().forEach(dropFig);c.g.remove(g)}
function figures(c,T){if(!c.g.visible||!c.ig)return;
 if(c.pastor){if(c.pn!==c.pastor){dropFig(c.pg);c.pg=fig(0x3a2a55);c.pg.position.set(0,.24,-6.45);c.pg.add(tag('Pastor '+c.pastor,'#ffd447'));c.g.add(c.pg);c.pn=c.pastor}}else if(c.pg){dropFig(c.pg);c.pg=null;c.pn=null}
 if(c.pg){c.pg.aR.rotation.x=c.sv?-1.2+Math.sin(T*2.2)*.35:-.1;c.pg.aL.rotation.x=c.sv?-.5:-.1}
 if(c.vol&&!c.pastor){if(c.vn!==c.vol){dropFig(c.vg);c.vg=fig(0x3a7a55);c.vg.position.set(-3.6,.24,-4.3);c.vg.add(tag(c.vol+' (volunteer)','#8fe3a8'));c.g.add(c.vg);c.vn=c.vol}}else if(c.vg){dropFig(c.vg);c.vg=null;c.vn=null}
 const near=Math.hypot(c.x-P.position.x,c.z-P.position.z)<140;
 if(c.sv&&!c.cong&&near)buildCong(c);if((!c.sv||!near)&&c.cong)dropCong(c)}
// ---------- visitors, Sundays, offerings ----------
function addVis(c,n,src){if(c.vis.length>=25)return false;c.vis.push({n,t:0,m:0});return true}
function checkVol(c){if(!c.pastor&&!c.vol&&c.members>=PASTOR_AT&&c.wk>=3&&c.h>=40){c.vol=pick(PAS);banner('A VOLUNTEER STEPS FORWARD',c.vol+' feels called to pastor '+c.name+' \u2014 open My Churches to appoint him',6000)}}
function startService(c,sd,key){if(Math.hypot((c.x||0)-P.position.x,(c.z||0)-P.position.z)<600)try{gcSfx('bell')}catch(e){};const w=!!sd&&sd.k!=='S',sp=!!(sd&&sd.w);c.sv=true;c.sd=w?'W':'S';c.sn=w?sd.name:'';c.sx=sp;c.sk=key||'';c.pa=0;c.att=clamp(Math.round(c.members*attRate(c)*(sp?.85:w?WED_ATT:1)*(.9+Math.random()*.2)),1,c.members);c.vshow=c.vis.filter(()=>Math.random()<(w?.4:.65));
 const d=Math.hypot(c.x-P.position.x,c.z-P.position.z);const nmS=w?String(c.sn).toUpperCase():'SUNDAY SERVICE';if(d<900)banner(nmS,'The bell rings at '+c.name+' \u2014 '+(d<150?'go inside and join the service!':'people are gathering'),4500);else say('\u26ea '+(w?c.sn:'Sunday service')+' is starting at '+c.name)}
const EV=[c=>{const x=30+Math.floor(Math.random()*50);c.treasury-=x;return'The roof leaked \u2014 repairs cost $'+x},c=>{c.treasury-=40;return'The heater broke \u2014 $40 to fix it'},c=>{const x=50+Math.floor(Math.random()*60);c.treasury+=x;return'An anonymous gift of $'+x+' arrived'},c=>{const n=2+Math.floor(Math.random()*2);for(let i=0;i<n;i++)addVis(c,pick(FN));return'A visiting family of '+n+' came to the service'},c=>{c.h=Math.min(100,c.h+6);return'A church potluck lifted everyone\'s spirits'},c=>{c.h=Math.max(0,c.h-6);return'A disagreement among members hurt unity'}];
function endService(c){c.sv=false;dropCong(c);c.wk++;ae('stat','cp_sun',1);const sg0=stage(c),att=c.att||Math.max(1,Math.round(c.members*attRate(c)*(window.gcChurchMul?gcChurchMul():1))),vs=c.vshow||[],ata=(c.pa||0)>=15;if(ata)ae('stat','cp_att',1);c.pa=0;
 const o=Math.round((att+vs.length*.6)*OFF_PER*(c.pastor?1.15:1)*giveMul(c)*(ata?1.1:1)),e=cost(c);c.lo=o;c.le=e;c.treasury+=o-e;
 let evt=(window.gcChurchNote?gcChurchNote():'');if(c.wk>=2&&Math.random()<.22)evt=(evt?evt+' \u00b7 ':'')+pick(EV)(c);
 let cov=0;if(c.treasury<0&&c.auto&&funds()>0){cov=Math.min(funds(),-c.treasury);addF(-cov);c.treasury+=cov}
 const paid=c.treasury>=0;let lostExtra=0;
 if(paid)c.debt=0;else{c.debt++;if(c.debt>=2)lostExtra=Math.max(1,Math.ceil(c.members*.1))}
 let dh=paid?(cov?1:3):-10;if(c.pastor)dh+=2;else if(c.members>=12)dh-=2;if(ata)dh+=4;c.h=clamp(c.h+dh,0,100);
 const jset=new Set();for(const v of vs){v.t=(v.t||0)+1;v.m=0;const p=.2+(c.pastor?.1:0)+c.h*.0015+(ata?.08:0)+Math.min(.2,(v.t-1)*.08);if(Math.random()<p&&c.members+jset.size<CAP)jset.add(v)}
 c.vis=c.vis.filter(v=>{if(jset.has(v))return false;if(!vs.includes(v)){v.m=(v.m||0)+1;return v.m<3}return v.t<4});
 const j=jset.size;c.members=Math.min(CAP,c.members+j);c.st.j+=j;if(j)ae('stat','cp_join',j);
 let nf=0;for(let i=0;i<c.members;i++)if(Math.random()<.03&&addVis(c,pick(FN)))nf++;if(c.pastor&&Math.random()<.45&&addVis(c,pick(FN)))nf++;
 const p=.01+(!c.pastor&&c.members>=12?.02:0)+(c.h<35?.03:0)+(!paid?.03:0);let lost=lostExtra;for(let i=0;i<c.members;i++)if(Math.random()<p)lost++;c.members=Math.max(1,c.members-lost);ae('max','cp_mem',c.members);
 let sm='';if(!c.self){if(c.pastor&&c.members>=SELF_M&&o>=e&&c.treasury>=0&&!cov&&c.h>=55)c.sur++;else c.sur=0;if(c.sur>=SELF_W){c.self=true;sm='SELF-SUFFICIENT';ae('stat','cp_self',1);banner('SELF-SUFFICIENT!',c.name+' now pays its own way and gifts you part of its surplus. You can plant another church!',8000)}}
 else if(c.treasury>150){const t=Math.floor((c.treasury-150)*.3);if(t>0){c.treasury-=t;addF(t);evt+=(evt?' \u00b7 ':'')+'sent you a $'+t+' missions gift'}}
 checkVol(c);const sg1=stage(c);if(sg1>sg0&&!sm)banner('CHURCH GROWTH',c.name+' is now a '+STN[sg1].toLowerCase()+'!',5000);
 const line='Sunday '+c.wk+': '+att+' members'+(vs.length?' + '+vs.length+' visitor'+(vs.length>1?'s':''):'')+' \u00b7 offering $'+o+' vs bills $'+e+(cov?' (you covered $'+cov+')':'')+(ata?' \u00b7 you attended':'')+(j?' \u00b7 '+j+' joined':'')+(lost?' \u00b7 '+lost+' left':'');
 c.log.unshift(line);if(evt)c.log.unshift('   '+evt);c.log.length=Math.min(c.log.length,8);
 const near=Math.hypot(c.x-P.position.x,c.z-P.position.z)<900;if(near)banner('SUNDAY REPORT \u2014 '+c.name,att+' came \u00b7 offering $'+o+' \u00b7 bills $'+e+(j?' \u00b7 '+j+' joined!':'')+(paid?'':' \u00b7 UNPAID'),6500);else say('\u26ea '+line);
 if(evt)setTimeout(()=>say('\u26ea '+evt),near?6600:0);save()}
function endMidweek(c){c.sv=false;dropCong(c);c.wn=(c.wn||0)+1;ae('stat','cp_wed',1);
 const sn=c.sn||'Wednesday service',att=c.att||Math.max(1,Math.round(c.members*attRate(c)*WED_ATT)),vs=c.vshow||[],ata=(c.pa||0)>=10;if(ata)ae('stat','cp_wedatt',1);c.pa=0;
 const o=Math.round((att+vs.length*.6)*OFF_PER*(c.sx?.7:WED_OFF)*(c.pastor?1.15:1)*giveMul(c)*(ata?1.1:1));c.treasury+=o;
 c.h=clamp(c.h+(c.pastor?2:1)+(ata?2:0),0,100);
 const jset=new Set();for(const v of vs){v.t=(v.t||0)+1;v.m=0;const p=.12+(c.pastor?.08:0)+c.h*.001+(ata?.06:0)+Math.min(.15,(v.t-1)*.05);if(Math.random()<p&&c.members+jset.size<CAP)jset.add(v)}
 c.vis=c.vis.filter(v=>{if(jset.has(v))return false;if(vs.includes(v))return v.t<4;return true});
 const j=jset.size;c.members=Math.min(CAP,c.members+j);c.st.j+=j;if(j)ae('stat','cp_join',j);ae('max','cp_mem',c.members);
 if(c.pastor&&Math.random()<.25)addVis(c,pick(FN));
 checkVol(c);
 const line=sn+': '+att+' came'+(vs.length?' + '+vs.length+' visitor'+(vs.length>1?'s':''):'')+' \u00b7 offering $'+o+(ata?' \u00b7 you attended':'')+(j?' \u00b7 '+j+' joined':'');
 c.log.unshift(line);c.log.length=Math.min(c.log.length,8);
 const near=Math.hypot(c.x-P.position.x,c.z-P.position.z)<900;if(near)banner(sn.toUpperCase()+' \u2014 '+c.name,att+' came \u00b7 offering $'+o+(j?' \u00b7 '+j+' joined!':''),5500);else say('\u26ea '+line);
 save()}
function finishService(c){c.ls=c.sk||c.ls||'';if(c.sd==='W')endMidweek(c);else endService(c)}
function svcStatus(c){
 if(c.sv)return'<span class="ok">\u2022 '+(c.sd==='W'?(c.sn||'Wednesday service'):'Sunday service')+' is in progress'+(inside(c,P.position.x,P.position.z)?' \u2014 you are attending':' \u2014 go inside to attend (better offering, more people join)')+'</span>';
 if(!SCH||!SCH.next)return'';
 return'Next service: <b>'+SCH.next.day+' '+hrTxt(SCH.next.h)+'</b> (in '+fmtIn(SCH.mins)+')'}
const svcLine=()=>'Services: '+SVC.map(s=>s.day+' '+hrTxt(s.h)).join(' \u00b7 ');
// ---------- homes: go door to door ----------
function homesNear(x,z,R){const out=[];chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!p.home)continue;if(x<p.x0-R||x>p.x1+R||z<p.z0-R||z>p.z1+R)continue;out.push(p)}});return out}
function dPoly(p,x,z){if(inPoly(p,x,z))return{d:0,ex:x,ez:z};let bd=1e9,bx=0,bz=0;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;bx=px;bz=pz}}return{d:bd,ex:bx,ez:bz}}
function churchFor(x,z){let b=null,bd=KNOCK_RANGE;for(const c of CL){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;b=c}}return b}
function nearHome(r){let b=null,bd=r;for(const p of homesNear(P.position.x,P.position.z,r+1)){const q=dPoly(p,P.position.x,P.position.z);if(q.d<bd){bd=q.d;b=Object.assign(q,{p})}}return b}
function nearChurch(r){let b=null,bd=r;for(const c of CL){if(!c.g.visible)continue;const d=Math.hypot(c.x-P.position.x,c.z-P.position.z);if(d<bd){bd=d;b=c}}return b}
function insideC(){for(const c of CL)if(c.g.visible&&inside(c,P.position.x,P.position.z))return c;return null}
function resident(p,h){const g=mkNPC(),cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;let ox=h.ex-cx,oz=h.ez-cz;const l=Math.hypot(ox,oz)||1;ox/=l;oz/=l;const x=h.ex+ox*1.1,z=h.ez+oz*1.1;g.position.set(x,gH(x,z),z);g.rotation.y=Math.atan2(P.position.x-x,P.position.z-z);sc.add(g);RES.push({g,t:6})}
function dropRes(r){sc.remove(r.g);r.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
function knock(h){if(busy)return;try{gcSfx('knock');achEvent('stat','knocks',1)}catch(e){};const p=h.p,x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,c=churchFor(x,z);
 if(!c){say('This home is more than '+KNOCK_RANGE+' m from any of your churches. Plant one closer to this neighborhood.');return}
 const id=String(p.hid),r=c.hv[id]||(c.hv[id]=[0,-1,0,0]);
 if(r[2]===2){say('They made it clear they are not interested. Leave them be.');return}
 if(r[2]===3){say('You already invited them \u2014 they promised to visit on Sunday.');return}
 if(r[0]>0&&r[1]===c.wk){say('You already stopped by here this week \u2014 try again after Sunday.');return}
 const hr=tod;if(hr>=22||hr<6){say('The lights are off \u2014 everyone is asleep. Visit during the day or evening.');return}
 busy=true;say('Knock knock\u2026');setTimeout(()=>{busy=false;if(!CL.includes(c))return;answer(c,p,h,r)},1500)}
function answer(c,p,h,r){const hr=tod,d=hf(String(p.hid)+c.id);r[0]++;r[1]=c.wk;c.st.k++;ae('stat','cp_knock',1);
 const away=Math.min(.95,(hr<9?.35:hr<16?.62:hr<21.5?.28:.5)*(window.gcAwayMul?gcAwayMul():1));
 if(Math.random()<away){r[2]=0;if(!r[3]){r[3]=1;c.st.f++}say('No answer. You leave an invitation flyer in the door.');dirty=true;return}
 c.st.h++;try{gcDoorOpened()}catch(e){};resident(p,h);const hi=(window.gcGreeting?gcGreeting(true)+' ':'');
 if(d<.12){r[2]=2;say(hi+pick(HOSTILE));dirty=true;return}
 const pv=.12+d*.06+(c.pastor?.03:0)+(c.h>70?.03:0)+(r[3]?.04:0)+(r[0]>1?.05:0)+(c.members>=25?.02:0),roll=Math.random();
 if(roll<pv){const nm=pick(FN);r[2]=3;addVis(c,nm);c.st.i++;ae('stat','cp_inv',1);say(hi+pick(YES).replace('{n}',nm)+' ('+c.vis.length+' visitor'+(c.vis.length===1?'':'s')+' expected)')}
 else{r[2]=1;say(hi+(roll<pv+.3?pick(MAYBE):pick(NO)))}
 dirty=true}
function tx(k){if(TX[k])return TX[k];const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),M={new:['#4aa3ff','?'],ok:['#3fbf6a','\u2713'],no:['#e0903a','\u2026'],host:['#c0392b','!'],away:['#8a8f98','\u2302']}[k];x.fillStyle=M[0];x.beginPath();x.arc(32,32,28,0,6.283);x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();x.fillStyle='#fff';x.font='bold 40px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(M[1],32,35);return TX[k]=new THREE.CanvasTexture(cv)}
function markers(){if(!CL.length){MK.forEach(m=>m.visible=false);return}
 while(MK.length<14){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx('new'),transparent:true,depthTest:false}));m.scale.set(2.2,2.2,1);m.visible=false;sc.add(m);MK.push(m)}
 const L=homesNear(P.position.x,P.position.z,55).map(p=>{const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2;return{p,x,z,d:Math.hypot(x-P.position.x,z-P.position.z)}}).filter(o=>o.d<55&&churchFor(o.x,o.z)).sort((a,b)=>a.d-b.d);
 MK.forEach((m,i)=>{const o=L[i];if(!o){m.visible=false;return}const c=churchFor(o.x,o.z),r=c.hv[String(o.p.hid)],k=!r||!r[0]?'new':r[2]===3?'ok':r[2]===2?'host':r[2]===1?'no':'away';m.material.map=tx(k);m.position.set(o.x,(o.p.by!==undefined?o.p.by:gH(o.x,o.z))+(o.p.h||6)+2.2,o.z);m.visible=true})}
// ---------- planting ----------
function plant(){if(paused||over)return;if(drv){say('Exit your vehicle first');return}
 if(CL.length>=slots()){say('Grow one church to self-sufficiency to unlock another');return}
 const price=CL.length?COST:0;if(funds()<price){say('You need $'+price+' in your wallet to plant another church');return}
 let spot=null,ry=0;for(let i=0;i<36&&!spot;i++){const a=yaw+(i%2?1:-1)*Math.ceil(i/2)*.35,d=18+Math.floor(i/12)*8,x=P.position.x+Math.sin(a)*d,z=P.position.z+Math.cos(a)*d,r=Math.atan2(P.position.x-x,P.position.z-z),co=Math.cos(r),si=Math.sin(r);let ok=true;
  for(const[lx_,lz_]of[[0,0],[5.5,7.5],[-5.5,7.5],[5.5,-7.5],[-5.5,-7.5],[0,10],[5.5,0],[-5.5,0]]){const wx=x+lx_*co+lz_*si,wz=z-lx_*si+lz_*co;if(blocked(wx,wz,1.2)||inWater(wx,wz)){ok=false;break}}
  if(ok){spot={x,z};ry=r}}
 if(!spot){say('Not enough open ground for a church here \u2014 try a field, park or empty lot');return}
 const ll=toLL(spot.x,spot.z),used=new Set(CL.map(c=>c.name.split(' Church')[0])),nm=NM.find(n=>!used.has(n))||pick(NM);
 const c=mkC({id:'c'+Date.now().toString(36),name:nm+' Church',lat:ll[0],lon:ll[1],ry,members:3,h:60});
 if(price)addF(-price);CL.push(c);build(c);place(c);ae('stat','cp_plant',1);ae('max','cp_mem',c.members);c.log.unshift('You planted '+c.name+' with 2 friends and yourself.');save();
 try{gcSfx('bell')}catch(e){};banner('CHURCH PLANTED',c.name+' \u2014 go door to door in the neighborhood and invite people',5500)}
// ---------- UI ----------
const css=document.createElement('style');css.textContent='.cpc{background:#1d3329;border:1px solid #ffffff33;border-radius:10px;padding:10px;margin:8px 0;font-size:13px;line-height:1.5}.cpc b.t{font-size:15px}.cpbar{height:7px;background:#ffffff26;border-radius:4px;overflow:hidden;margin:4px 0}.cpbar i{display:block;height:100%}.cpg{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:8px 0}.cpg div{background:#ffffff14;border-radius:7px;padding:5px 3px;text-align:center;font-size:11px}.cpg b{display:block;font-size:16px}.cph{font-size:10px;letter-spacing:2px;color:#a9d8b8;margin:10px 0 3px}.cpl{font-size:11px;opacity:.85;line-height:1.45;border-left:2px solid #ffffff33;padding-left:7px;margin:2px 0}.ok{color:#8fe3a8}.no{color:#ff9d8a}#cpPlant{width:100%;margin-top:6px;border:1px solid #ffffff44;border-radius:9px;padding:12px;background:#684321;color:#fff;font-weight:800;cursor:pointer}';document.head.appendChild(css);
const pop=document.createElement('div');pop.id='cpPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(480px,100%)"><h2>\u26ea My Churches <button class="x" data-x>Close</button></h2><div id="cpBody"></div></div>';document.body.appendChild(pop);
const isOpen=()=>pop.style.display==='flex',close=()=>{pop.style.display='none'};
function render(){const sc_=pop.querySelector('.popCard').scrollTop;let h='<div style="font-size:12px;opacity:.85">Wallet: <b>$'+funds()+'</b> \u00b7 Churches: '+CL.length+'/'+slots()+'</div>';
 if(!CL.length)h+='<div class="cpc">No church yet. Walk to open ground and plant one (the first is free). Then <b>go door to door</b> in the neighborhood to invite people (best in the evening). Invited people visit on Sunday or Wednesday night and may decide to join. When enough people come, a volunteer offers to be pastor. Cover the bills until the offerings can, and the church becomes self-sufficient.</div>';
 for(const c of CL){const e=cost(c),eo=expOff(c),neg=c.treasury<0,s=stage(c);
  h+='<div class="cpc"><b class="t">'+(c.self?'\u2605 ':'\u26ea ')+c.name+'</b> <span style="opacity:.75">\u00b7 '+lvl(c)+'</span>'
  +'<div class="cpg"><div><b>'+c.members+'</b>members</div><div><b>'+c.vis.length+'</b>visitors</div><div><b class="'+(c.h>=55?'ok':c.h<35?'no':'')+'">'+Math.round(c.h)+'%</b>health</div><div><b>'+(c.wk+1)+'</b>next Sunday #</div><div><b>'+(c.wn||0)+'</b>Wed. services</div></div>'
  +svcStatus(c)+'<div class="cpbar"><i style="width:'+Math.round((c.sv?1:(SCH?SCH.frac:0))*100)+'%;background:linear-gradient(90deg,#7fd49a,#ffd447)"></i></div><div style="font-size:11px;opacity:.7">'+svcLine()+'</div>'
  +'<div class="cph">LEADERSHIP</div>Pastor: '+(c.pastor?'<b>'+c.pastor+'</b>':'none')+(c.vol?'<br><i>'+c.vol+' volunteers to be pastor!</i>':(!c.pastor?'<br><span style="font-size:11px;opacity:.8">A volunteer steps forward at '+PASTOR_AT+'+ members, after 3 Sundays, with health 40%+ ('+c.members+' members, Sunday '+c.wk+', health '+Math.round(c.h)+'%)</span>':''))
  +'<div class="cph">FINANCES</div>Treasury: <b class="'+(neg?'no':'ok')+'">$'+c.treasury+'</b> \u00b7 last Sunday: offering $'+Math.round(c.lo)+' vs bills $'+Math.round(c.le)+'<br>Expected offering \u2248 <b>$'+eo+'</b> \u00b7 bills \u2248 <b>$'+e+'</b> <span style="opacity:.7">('+parts(c).filter(p=>p[1]).map(p=>p[0]+' $'+p[1]).join(' \u00b7 ')+')</span>'
  +'<div class="cph">OUTREACH</div>Doors knocked '+c.st.k+' \u00b7 answered '+c.st.h+' \u00b7 flyers left '+c.st.f+' \u00b7 invitations accepted '+c.st.i+' \u00b7 joined after visiting '+c.st.j
  +(c.vis.length?'<br><span style="font-size:12px">Expected visitors: '+c.vis.map(v=>v.n+(v.t?' (visit '+v.t+')':'')).join(', ')+'</span>':'')
  +(c.self?'<div class="cph">STATUS</div><span class="ok">Self-sufficient \u2014 it pays its own way and shares surplus with you.</span>':'<div class="cph">SELF-SUFFICIENCY</div><span style="font-size:12px"><span class="'+(c.pastor?'ok':'no')+'">pastor</span> \u00b7 <span class="'+(c.members>=SELF_M?'ok':'no')+'">'+SELF_M+'+ members ('+c.members+')</span> \u00b7 <span class="'+(c.h>=55?'ok':'no')+'">health 55%+</span> \u00b7 <span class="'+(eo>=e?'ok':'no')+'">offering \u2265 bills</span> \u00b7 surplus Sundays in a row <b>'+c.sur+'/'+SELF_W+'</b> <span style="opacity:.7">(Sundays where you cover bills do not count)</span></span>')
  +(c.log.length?'<div class="cph">CHURCH LOG</div>'+c.log.slice(0,6).map(l=>'<div class="cpl">'+l+'</div>').join(''):'')
  +'<div class="pg" style="margin-top:8px"><button data-a="g25" data-id="'+c.id+'">Give $25</button><button data-a="g100" data-id="'+c.id+'">Give $100</button>'+(c.vol?'<button data-a="app" data-id="'+c.id+'">Appoint '+c.vol+'</button>':'')+'<button data-a="auto" data-id="'+c.id+'">Auto-cover bills: '+(c.auto?'ON':'OFF')+'</button><button data-a="visit" data-id="'+c.id+'">Visit</button></div></div>'}
 const price=CL.length?COST:0;h+='<button id="cpPlant" data-a="plant">\u26ea Plant a church here \u2014 '+(price?'$'+price:'free')+(CL.length>=slots()?' (locked: grow one to self-sufficiency)':'')+'</button>';$('cpBody').innerHTML=h;pop.querySelector('.popCard').scrollTop=sc_}
function open(){pop.style.display='flex';render();uiT=1}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){close();return}const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,c=CL.find(x=>x.id===b.dataset.id);
 if(a==='plant'){close();plant();return}if(!c)return;
 if(a==='g25'||a==='g100'){const n=a==='g25'?25:100;if(funds()<n)say('Not enough money in your wallet');else{addF(-n);c.treasury+=n;ae('stat','cp_give',n);save()}}
 else if(a==='app'&&c.vol){c.pastor=c.vol;c.vol=null;c.h=Math.min(100,c.h+5);ae('stat','cp_pastor',1);banner('PASTOR APPOINTED','Pastor '+c.pastor+' now leads '+c.name+' \u2014 offerings grow, but his stipend costs $55 a week',6000);c.log.unshift('Pastor '+c.pastor+' was appointed.');save()}
 else if(a==='auto'){c.auto=!c.auto;save()}
 else if(a==='visit'){close();teleport(c.lat,c.lon)}
 render()});
addEventListener('keydown',e=>{if(e.code==='Escape')close()});
const btn=document.createElement('button');btn.id='cpBtn';btn.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 110px);z-index:6;background:#7a5a1e;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(btn);
const hud=document.createElement('div');hud.style.cssText='font-size:12px;color:#ffe9b0;max-width:290px';$('top').appendChild(hud);
btn.onclick=()=>window.cpInteract();
window.cpInteract=()=>{if(paused||over||drv||isOpen())return false;if(insideC()){open();return true}const dc=nearDoor(3.6);if(dc&&dc.dl&&!dc.dOpen){openDoor(dc);return true}const h=nearHome(3.4);if(h&&CL.length){knock(h);return true}if(nearChurch(18)){open();return true}return false};
window.cpCount=()=>CL.length;window.cpPlant=plant;window.cpOpen=open;window.cpDirty=()=>{dirty=true;save()};
window.cpTick=dt=>{
 if(key()!==curKey){if(curKey)save();load()}
 const T=performance.now()/1000;
 schT-=dt;if(schT<=0){schT=.25;try{SCH=schedule()}catch(e){SCH=null}}
 for(const c of CL){place(c);if(c.lm!==c.members||c.ls!==c.self)label(c);if(!c.dl)mkDoor(c);if(c.dl&&c.g.visible){const q=doorPos(c),dd=Math.hypot(q[0]-P.position.x,q[1]-P.position.z),ins=inside(c,P.position.x,P.position.z);if(!c.dOpen&&ins)openDoor(c,true);else if(c.dOpen&&!ins&&dd>5&&c.dl.tgt===1)c.dl.close()}collide(c);
  if(SCH){const ak=SCH.act?SCH.key:'';if(c.sv&&c.sk!==ak)finishService(c);if(!c.sv&&ak&&c.ls!==ak)startService(c,SCH.act,ak)}
  if(c.sv&&c.g.visible&&inside(c,P.position.x,P.position.z))c.pa=(c.pa||0)+dt;figures(c,T)}
 for(let i=RES.length-1;i>=0;i--){RES[i].t-=dt;if(RES[i].t<=0){dropRes(RES[i]);RES.splice(i,1)}}
 saveT-=dt;if(saveT<=0){saveT=5;if(dirty)save()}
 uiT-=dt;if(uiT<=0){uiT=1;if(isOpen())render()}
 mkT-=dt;if(mkT<=0){mkT=.5;markers()}
 btnT-=dt;if(btnT<=0){btnT=.25;let t='';if(!drv&&!paused&&!isOpen()){const dc_=!insideC()&&CL.length?nearDoor(3.6):null;if(dc_&&dc_.dl&&!dc_.dOpen)t='\ud83d\udeaa OPEN CHURCH DOOR \u00b7 E';else if(!insideC()&&CL.length&&nearHome(3.4))t='\ud83d\udeaa KNOCK \u00b7 E'}btn.style.display=t?'block':'none';if(t)btn.textContent=t}
 hudT-=dt;if(hudT<=0){hudT=.5;let b=null,bd=1e12;for(const c of CL){const d=Math.hypot(c.x-P.position.x,c.z-P.position.z);if(d<bd){bd=d;b=c}}
  hud.textContent=b?'\u26ea '+b.name+' \u00b7 '+b.members+' members \u00b7 $'+b.treasury+' \u00b7 '+(b.sv?'SERVICE NOW':(SCH&&SCH.next?SCH.next.day+' in '+fmtIn(SCH.mins):''))+(b.vol&&!b.pastor?' \u00b7 pastor ready!':''):''}};
addEventListener('pagehide',()=>{if(CL.length)save()});
})();
