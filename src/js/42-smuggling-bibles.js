// ================= v96: SMUGGLING BIBLES into restricted countries =================
// Buy Bibles at a church, library, community centre or shop (MENU > My Ministry > Bible smuggling), choose how to hide them, and carry them across a border
// into a restricted country. Entering one (by road, boat, plane or travel) can mean a checkpoint search. Caught means the Bibles are taken and, depending on the Police setting, a fine or a short hold.
// Safe delivery: the first time you get across with Bibles a local believer finds you; from then on a blue lantern marks hidden churches (houses) in that country. Press E there to hand the Bibles over.
// Pay is trust, a thank-you letter, journal lines, prayer requests and achievements, not money. Tuning: R (countries and strictness), BASE, MULT, CAP, FINE, PRICE, COMP_COST, TRUST (points per level).
// Saved per account or guest in localStorage (gc_smug_...), cloud synced.
// v123: REAL SMUGGLING. Pack Bibles into separate hiding places, pick the reason for your trip (your visa papers), then cross for real: a checkpoint with 3 guard questions and a
// search that opens each hiding place in turn (some may be found, some not), or slip across at night past a searchlight, or turn back. Hidden churches ask for a greeting
// (code word) and wait for a lookout's all-clear. An amber arrow (vague when far, exact when close, hidden after a search) points to the hidden church while you carry Bibles.
// Tuning: SB (search chance), DET (find chance per hiding place), DOGF (dog), STORY (cover stories), ALV (daily guard alertness), CODE (greetings).
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const jr=t=>{try{if(window.gcJrAdd)gcJrAdd(t)}catch(e){}};
// strictness: 1 = Bibles can be owned but sharing the faith is limited, 2 = heavily restricted, 3 = banned or nearly impossible to get
const R={kp:[3,'North Korea'],af:[3,'Afghanistan'],so:[3,'Somalia'],ly:[3,'Libya'],ye:[3,'Yemen'],er:[3,'Eritrea'],ir:[3,'Iran'],sa:[3,'Saudi Arabia'],mv:[3,'Maldives'],tm:[3,'Turkmenistan'],
 sy:[2,'Syria'],iq:[2,'Iraq'],sd:[2,'Sudan'],mr:[2,'Mauritania'],dz:[2,'Algeria'],uz:[2,'Uzbekistan'],tj:[2,'Tajikistan'],cn:[2,'China'],la:[2,'Laos'],mm:[2,'Myanmar'],bt:[2,'Bhutan'],bn:[2,'Brunei'],pk:[2,'Pakistan'],
 vn:[1,'Vietnam'],cu:[1,'Cuba'],eg:[1,'Egypt'],ma:[1,'Morocco'],az:[1,'Azerbaijan'],np:[1,'Nepal'],kz:[1,'Kazakhstan'],by:[1,'Belarus']};
const NOTE={1:'Bibles can be owned here, but believers who share their faith can face pressure and limits.',2:'Bibles are heavily restricted here, and believers can face real pressure for owning or sharing them.',3:'Bibles are banned or almost impossible to get here, and believers can face serious danger.'};
const BASE={1:.12,2:.28,3:.45},MULT={bag:1,seat:.7,comp:.4},CAP={bag:20,seat:40,comp:120},FINE={1:200,2:600,3:1500},PRICE=12,COMP_COST=1500,TRUST=[1,4,10,20,40];
const MNAME={bag:'In a bag',seat:'Under a seat',comp:'Hidden compartment'},MNOTE={bag:'Holds up to 20. Works on foot or in a vehicle. Easiest to find.',seat:'Holds up to 40. Only works while you are in a vehicle. Harder to find.',comp:'Holds up to 120. Only works in a vehicle. Hardest to find. One-time cost $'+COMP_COST+'.'};
const BUYIN=new Set(['church','library','community','shop','mall','strip']);
const key=()=>'gc_smug_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
let S=null,sk='';
function blank(){return{b:0,m:'bag',comp:0,tr:{},d:{},su:0,cl:0,cg:0,tp:0,st:0,bt:0,cs:[],pr:{},last:'',v:2,pk:{bag:0,seat:0,comp:0},cv:'tour',ar:1,cov:0,wt:{},sp:{},hide:0,x:{},sel:'',nt:1,rdy:{},ph:{h:{}},dos:null,tut:0}}
function sync(){S.b=S.pk.bag+S.pk.seat+S.pk.comp}
function load(){const k=key();if(k===sk&&S)return;sk=k;try{const o=JSON.parse(localStorage.getItem(k)||'null');S=Object.assign(blank(),o&&typeof o==='object'?o:{});S.tr=S.tr||{};S.d=S.d||{};S.pr=S.pr||{};S.wt=S.wt||{};S.sp=S.sp||{};S.x=S.x||{};S.rdy=S.rdy||{};S.ph=S.ph&&typeof S.ph==='object'?S.ph:{h:{}};S.ph.h=S.ph.h||{};if(typeof S.sel!=='string')S.sel='';S.cs=Array.isArray(S.cs)?S.cs:[];if(!CAP[S.m])S.m='bag';if(!STORY[S.cv])S.cv='tour';S.cov=Math.max(0,Math.min(9,Math.floor(+S.cov||0)));
 const old=Math.max(0,Math.floor(+S.b||0));S.pk=Object.assign({bag:0,seat:0,comp:0},S.pk&&typeof S.pk==='object'?S.pk:{});for(const q in CAP)S.pk[q]=Math.max(0,Math.min(CAP[q],Math.floor(+S.pk[q]||0)));
 if(!(S.pk.bag+S.pk.seat+S.pk.comp)&&old>0){let r=old;for(const q of [S.m,'bag','seat','comp']){const t=Math.min(r,CAP[q]-S.pk[q]);if(t>0){S.pk[q]+=t;r-=t}}}sync()}catch(e){S=blank()}}
function save(){try{localStorage.setItem(key(),JSON.stringify(S));if(window.cpDirty)window.cpDirty()}catch(e){}}
const cc=()=>(typeof placeCC==='string'?placeCC:'').toLowerCase();
const lvl=pts=>TRUST.filter(t=>pts>=t).length;
const wallet=()=>Math.floor(missionReward);
function pay(x){missionReward=Math.max(0,missionReward-x);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
const police=()=>{try{const v=localStorage.getItem('gc_police');return v===null?2:Math.max(0,Math.min(2,+v||0))}catch(e){return 2}};
const effM=()=>(typeof drv!=='undefined'&&drv&&S.m!=='bag')?S.m:'bag';
function nameOf(c){return R[c]?R[c][1]:c.toUpperCase()}
// ---------- v134: CROSSINGS (find where to cross, and how risky each place is) ----------
// Each crossing: id, country you enter, name, where you come from, type, lat, lon, guards 1-5, traffic 1-5, equipment 1-5 (cameras, scanners, dogs), remoteness 1-5 (patrols on the open ground nearby).
// Positions are approximate. Risk is worked out live in riskOf(): the country, the gate, today's guards, your load, how you hid it, your suspicion and your cover story.
const XTY={road:['🚗','Road gate'],bridge:['🌉','Bridge'],rail:['🚆','Rail crossing'],pass:['⛰️','Mountain pass'],air:['✈️','Airport'],sea:['⛴️','Ferry or port']};
const XRAW=[
['dandong','kp','Friendship Bridge (Sinuiju)','China','bridge',40.113,124.392,5,2,4,1],
['tumen','kp','Namyang rail bridge','China','rail',42.955,129.855,5,1,3,2],
['youyi','cn','Friendship Pass (Youyi)','Vietnam','pass',21.997,106.725,4,5,4,1],
['khunjerab','cn','Khunjerab Pass','Pakistan','pass',36.85,75.42,3,2,3,4],
['ruili','cn','Muse–Ruili Gate','Myanmar','road',23.98,97.89,4,4,4,2],
['khorgos','kz','Khorgos Gate','China','road',44.21,80.415,4,4,4,3],
['torkham','af','Torkham Gate','Pakistan','road',34.1,71.09,4,5,2,3],
['chaman','af','Spin Boldak Gate','Pakistan','road',30.96,66.4,3,5,2,4],
['islamqala','af','Islam Qala','Iran','road',34.65,61.098,3,4,2,4],
['hairatan','af','Hairatan Bridge','Uzbekistan','bridge',37.28,67.28,4,3,3,3],
['termez','uz','Termez Friendship Bridge','Afghanistan','bridge',37.285,67.275,5,2,3,3],
['gurbulak','ir','Gürbulak–Bazargan','Turkey','road',39.4,44.39,4,5,3,3],
['astara','ir','Astara Gate','Azerbaijan','road',38.425,48.875,3,3,3,2],
['mehran','ir','Mehran Gate','Iraq','road',33.117,46.15,3,3,2,3],
['taftan','ir','Mirjaveh–Taftan','Pakistan','road',28.98,61.58,3,3,2,4],
['sarakhs','ir','Sarakhs Crossing','Turkmenistan','road',36.53,61.15,3,2,2,3],
['wagah','pk','Wagah Gate','India','road',31.604,74.573,5,2,3,1],
['causeway','sa','King Fahd Causeway','Bahrain','bridge',26.2,50.3,5,5,5,1],
['haditha','sa','Haditha Gate','Jordan','road',31.46,37.04,4,3,3,4],
['batha','sa','Batha Gate','Qatar','road',24.11,51.59,4,3,3,4],
['babhawa','sy','Bab al-Hawa','Turkey','road',36.2,36.66,3,3,2,3],
['safwan','iq','Safwan Gate','Kuwait','road',30.1,47.73,4,3,3,3],
['rasajdir','ly','Ras Ajdir','Tunisia','road',33.14,11.58,3,4,2,3],
['emsaed','ly','Emsaed Gate','Egypt','road',31.59,25.12,3,3,2,4],
['wajaale','so','Wajaale Gate','Ethiopia','road',9.6,43.33,2,4,1,4],
['alwadiah','ye','Al-Wadiah Gate','Saudi Arabia','road',17.33,47.07,3,3,2,5],
['metema','sd','Gallabat–Metema','Ethiopia','road',12.95,36.19,2,3,1,4],
['rosso','mr','Rosso Ferry','Senegal','sea',16.51,-15.81,2,4,1,2],
['friendbridge','la','Friendship Bridge (Vientiane)','Thailand','bridge',17.88,102.73,3,4,3,1],
['boten','la','Boten Gate','China','road',21.19,101.69,3,3,2,3],
['dansavanh','la','Dansavanh Gate','Vietnam','road',16.62,106.57,2,3,1,3],
['mongcai','vn','Mong Cai Bridge','China','bridge',21.53,108.03,3,5,3,1],
['mocbai','vn','Moc Bai Gate','Cambodia','road',11.65,106.1,3,4,2,2],
['myawaddy','mm','Myawaddy Friendship Bridge','Thailand','bridge',16.7,98.51,3,4,2,2],
['tachileik','mm','Tachileik Gate','Thailand','bridge',20.45,99.88,3,4,2,2],
['tamu','mm','Tamu Gate','India','road',24.23,94.3,3,2,1,4],
['phuentsholing','bt','Phuentsholing Gate','India','road',26.86,89.383,3,3,2,1],
['birgunj','np','Birgunj–Raxaul','India','road',27.01,84.87,2,5,1,2],
['sunauli','np','Sunauli Gate','India','road',27.45,83.46,2,4,1,2],
['farap','tm','Farap Gate','Uzbekistan','road',39.23,63.59,4,2,2,4],
['panji','tj','Panji Poyon','Afghanistan','bridge',37.24,69.1,3,2,1,3],
['brest','by','Brest–Terespol','Poland','road',52.08,23.66,4,5,4,1],
['kuznica','by','Bruzgi–Kuźnica','Poland','road',53.55,23.79,4,3,3,2],
['tarajal','ma','Tarajal Gate (Ceuta)','Spain','road',35.89,-5.31,4,5,4,1],
['benienzar','ma','Beni Enzar (Melilla)','Spain','road',35.27,-2.94,4,4,4,2],
['taba','eg','Taba Gate','Israel','road',29.49,34.89,4,2,3,2],
['sallum','eg','Sallum Gate','Libya','road',31.57,25.15,3,3,2,4],
['hemingway','cu','Marina Hemingway','the sea','sea',23.083,-82.5,3,2,2,1],
['male','mv','Malé Harbour','the sea','sea',4.175,73.51,3,3,3,1],
['muara','bn','Muara Port','the sea','sea',5.03,115.07,3,3,4,1]];
const AIR=[['kp','Pyongyang Sunan Airport',39.224,125.67],['af','Kabul Airport',34.566,69.212],['so','Mogadishu Airport',2.014,45.305],['ly','Tripoli Mitiga Airport',32.894,13.276],['ye','Aden Airport',12.83,45.029],['er','Asmara Airport',15.292,38.911],['ir','Tehran Imam Khomeini Airport',35.416,51.152],['sa','Riyadh King Khalid Airport',24.958,46.699],['mv','Velana Airport',4.192,73.529],['tm','Ashgabat Airport',37.987,58.361],['sy','Damascus Airport',33.411,36.516],['iq','Baghdad Airport',33.263,44.235],['sd','Khartoum Airport',15.59,32.553],['mr','Nouakchott Airport',18.31,-15.97],['dz','Algiers Airport',36.691,3.215],['uz','Tashkent Airport',41.258,69.281],['tj','Dushanbe Airport',38.543,68.825],['cn','Beijing Capital Airport',40.08,116.585],['la','Vientiane Wattay Airport',17.988,102.563],['mm','Yangon Airport',16.907,96.133],['bt','Paro Airport',27.403,89.425],['bn','Brunei Airport',4.944,114.928],['pk','Islamabad Airport',33.561,72.852],['vn','Hanoi Noi Bai Airport',21.221,105.807],['cu','Havana José Martí Airport',22.989,-82.409],['eg','Cairo Airport',30.122,31.406],['ma','Casablanca Mohammed V Airport',33.368,-7.59],['az','Baku Heydar Aliyev Airport',40.468,50.047],['np','Kathmandu Airport',27.697,85.359],['kz','Almaty Airport',43.352,77.04],['by','Minsk Airport',53.883,28.031]];
const XC=XRAW.map(a=>({id:a[0],c:a[1],t:R[a[1]][0],n:a[2],fr:a[3],ty:a[4],la:a[5],lo:a[6],g:a[7],tr:a[8],tc:a[9],rm:a[10]}))
 .concat(AIR.map(a=>{const t=R[a[0]][0];return{id:'ap_'+a[0],c:a[0],t,n:a[1],fr:'by air',ty:'air',la:a[2],lo:a[3],g:t>=3?4:3,tr:4,tc:t+2,rm:1}}));
const mkG=(c,t,air)=>({id:'green',c,t,n:air?'Open airspace':'Open border (no booth)',fr:'',ty:'green',la:0,lo:0,g:1,tr:1,tc:1,rm:4,air:!!air});
const mkA=(c,t)=>({id:'arr',c,t,n:'Arrival checkpoint',fr:'',ty:'arr',la:0,lo:0,g:3,tr:3,tc:3,rm:1});
const DEG_=Math.PI/180;
function hav(a,b,c,d){const p=(c-a)*DEG_,q=(d-b)*DEG_,k=Math.sin(p/2)**2+Math.cos(a*DEG_)*Math.cos(c*DEG_)*Math.sin(q/2)**2;return 12742000*Math.asin(Math.min(1,Math.sqrt(k)))}
function findX(c,ll,rad,ty){let b=null,bd=rad;for(const x of XC){if(x.c!==c||(ty&&x.ty!==ty))continue;const d=hav(ll[0],ll[1],x.la,x.lo);if(d<bd){bd=d;b=x}}return b}
const dayKey=()=>{const d=new Date();return d.getUTCFullYear()+'-'+d.getUTCMonth()+'-'+d.getUTCDate()};
// daily happenings at each crossing (the same for every player on the same day)
const EVS=[{k:'none',w:38,m:1},
 {k:'queue',w:14,i:'🚚',t:'A long queue has built up and the guards are rushing.',m:.82},
 {k:'shift',w:10,i:'🔄',t:'Shift change around 2 PM: tired guards, thinner checks.',m:1,hr:[14,15],hm:.7},
 {k:'dogs',w:12,i:'🐕',t:'A new dog unit is working the gate today.',m:1.1,dog:1},
 {k:'crack',w:10,i:'🚨',t:'Extra guards after an incident nearby.',m:1.35},
 {k:'power',w:8,i:'💡',t:'Power cuts at night: lights and cameras are down after dark.',m:1,nm:.6},
 {k:'storm',w:8,i:'⛈️',t:'Bad weather: guards stay inside their booths.',m:.88,nm:.8}];
function evOf(x){const q=hh('ev'+x.id+dayKey())%100;let a=0;for(const e of EVS){a+=e.w;if(q<a)return e}return EVS[0]}
const RK=[[.12,'LOW','🟢','#2ecc71'],[.25,'MODERATE','🟡','#f1c40f'],[.4,'HIGH','🟠','#e67e22'],[9,'EXTREME','🔴','#e74c3c']];
const rk=v=>RK.find(r=>v<r[0]);
const known=x=>lvl(S.tr[x.c]||0)>=1;
// how sure the numbers are depends on the believers you know in that country (trust level 0 to 5)
function bandTxt(x,v){const L=lvl(S.tr[x.c]||0),w=[14,10,7,4,2,0][L];if(!w)return Math.round(v*100)+'%';const off=((hh(x.id+dayKey())%7)-3)/3*w*.5,c=v*100+off;return Math.max(0,Math.round(c-w))+'–'+Math.min(99,Math.round(c+w))+'%'}
const nightable=x=>x.ty==='road'||x.ty==='bridge'||x.ty==='pass'||x.ty==='green';
function xParts(x,ev){const h=Math.floor(typeof tod==='number'?tod:12);return{gm:.8+.08*x.g,tm:.92+.06*x.tc,rm:1.12-.06*x.tr,em:(ev.hr&&h>=ev.hr[0]&&h<ev.hr[1])?ev.hm:ev.m}}
function dogP(x,al,ev){return Math.min(1,x.tc*.1+(x.t>=3?.5:0)+(al[0]==='crackdown'?.4:0)+(ev.dog?.5:0))}
function nightD(x,ev){return Math.max(.15,Math.min(.95,(.18+.1*x.t+.06*x.rm+.04*x.tc)*(ev.nm||1)))}
const ndLabel=d=>d<.3?'Easy':d<.45?'Medium':d<.6?'Hard':'Brutal';
function consq(t){const m=police();return m===0?'No police checks (your Police setting is off)':m===1?'A warning and the Bibles taken':'The Bibles taken and a fine up to $'+FINE[t]+(t>=3?', maybe a short hold':'')}
// the risk of a crossing, worked out live. o.n = Bibles you plan to carry (default what you carry, or 20 to compare)
function riskOf(x,o){
 o=o||{};const t=x.t,n=Math.max(1,o.n!==undefined?o.n:(S.b>0?S.b:20)),foot=o.foot!==undefined?o.foot:onFoot(),al=alertOf(x.c),ev=evOf(x),P_=xParts(x,ev),F=[],kn=known(x);
 const add=(i,tx,m,vis)=>{F.push({i,tx:m<.95?tx[0]:m>1.05?tx[2]:tx[1],m,v:vis!==false});return m};
 const info=(i,tx)=>F.push({i,tx,m:.9,v:true});
 let ch=SB[t];
 ch*=add('👮',['Few guards on duty','Normal staffing','Many guards on duty'],P_.gm);
 ch*=add('📷',['Little equipment here','Some cameras and scanners','Scanners, cameras and dogs'],P_.tm);
 ch*=add('🚚',['Heavy traffic gives you cover','Normal traffic','A quiet gate: every traveller is noticed'],P_.rm);
 ch*=add('📅',['Guards are relaxed today','A routine day','Guards are on high alert today'],al[2],kn);
 ch*=add('🪪',['Your cover story suits this country','Your cover story is average here','Your cover story draws questions here'],STORY[S.cv].m[t-1]);
 ch*=add('🎒',['','A small load','Carrying '+n+' Bibles draws attention'],1+Math.min(1,n/60));
 ch*=add('🕵️',['','','Your suspicion is '+Math.round(S.su)+' out of 100'],1+S.su/100);
 if(S.wt[x.c]&&Date.now()-S.wt[x.c]<6048e5)ch*=add('📸',['','','Guards here remember your face'],1.3);
 if(typeof POL!=='undefined'&&POL.wanted>0)ch*=add('🚓',['','','The police are looking for you'],1.4);
 if(foot&&n>CAP.bag)ch*=add('🥾',['','','Too many Bibles to carry on foot'],1.8);
 if(ev.k!=='none')ch*=add(ev.i,[ev.t,ev.t,ev.t],P_.em,kn);
 if(S.pk.comp>0&&!foot)info('🧰','Some Bibles sit in your hidden compartment, the hardest place to find');
 if(S.cov>0)info('🧥','Cover items are packed over your bag and seats');
 ch*=Math.pow(.78,o.good!==undefined?o.good:t);
 info('🗣️','These numbers assume you keep your story straight at the gate');
 ch=Math.max(.03,Math.min(.92,ch));
 const dp=dogP(x,al,ev),sl=(S.b>0&&n===S.b&&!foot)?S.pk:(()=>{let q=n;const o2={bag:0,seat:0,comp:0};if(!foot){for(const k of(S.comp?['comp','seat','bag']:['seat','bag'])){const a=Math.min(q,CAP[k]);o2[k]=a;q-=a}}o2.bag+=q;return o2})();let miss=1,lost=0;
 for(const k of ['bag','seat','comp']){const cnt=sl[k];if(!(cnt>0))continue;let p=DET[k]*(.7+.6*cnt/CAP[k])*(1+S.su/200)*(1+dp*(DOGF[k]-1));if(S.cov>0&&k!=='comp')p*=.7;p=Math.min(.95,p);miss*=1-p;lost+=cnt*p}
 const pf=1-miss;
 return{ch,pf,loss:ch*pf,exp:ch*lost,F,ev,al,dp,n,nd:nightable(x)?nightD(x,ev):null}}

// ---------- crossing into a country ----------
let noteT={},lastChk=0;
function onEnter(c,prev,bk){
 if(!R[c])return;const t=R[c][0],nm=R[c][1],now=Date.now();
 if(!noteT[c]||now-noteT[c]>300000){noteT[c]=now;try{banner('ENTERING '+esc(nm.toUpperCase()),esc(NOTE[t]),6500)}catch(e){}}
 if(S.b>0&&prev&&prev!==c&&now-lastChk>45000&&!enteredBy(c)){lastChk=now;const q=pos(),ll=toLL(q.x,q.z),fly=!onFoot()&&drv.t==='plane',jump=!!bk&&hav(bk[0],bk[1],ll[0],ll[1])>30000;
  const x=findX(c,ll,fly?15000:9000,fly?'air':null)||(jump?(findX(c,ll,15000,'air')||mkA(c,t)):mkG(c,t,fly));
  setTimeout(()=>check(c,t,nm,bk,x),1800)}
}

// ---------- v123: the real crossing ----------
const STORY={tour:{n:'Tourist',e:'\uD83D\uDCF7',paper:'Visitor visa \u00B7 7 days \u00B7 Tourism',why:'seeing the sights',stay:'A week',m:[.85,.9,1.35]},
 fam:{n:'Visiting friends',e:'\uD83C\uDFE0',paper:'Visitor visa \u00B7 5 days \u00B7 Family and friends',why:'visiting friends',stay:'A few days',m:[.9,.9,1]},
 aid:{n:'Aid volunteer',e:'\uD83E\uDE7A',paper:'Humanitarian visa \u00B7 3 weeks \u00B7 Aid work',why:'volunteering with an aid group',stay:'About three weeks',m:[1.1,1,.95]},
 stu:{n:'Language student',e:'\uD83C\uDF93',paper:'Student visa \u00B7 4 months \u00B7 Language study',why:'studying the language',stay:'A semester',m:[.95,.95,1.15]}};
const SB={1:.3,2:.5,3:.7},DET={bag:.6,seat:.35,comp:.12},DOGF={bag:1.15,seat:1.45,comp:2.2},COVER=15;
const ALV=[['crackdown','Guards are on high alert today',1.5],['normal','Guards look routine today',1],['quiet','Guards look relaxed today',.75]];
function alertOf(c){const d=new Date(),k=c+d.getUTCFullYear()+'-'+d.getUTCMonth()+'-'+d.getUTCDate(),q=hh(k)%10;return q<2?ALV[0]:q<7?ALV[1]:ALV[2]}
const CODE=[['The harvest is plentiful\u2026','\u2026but the workers are few.'],['Your word is a lamp to my feet\u2026','\u2026and a light to my path.'],['Where two or three are gathered\u2026','\u2026there am I in the midst of them.'],['Be strong and of good courage\u2026','\u2026the Lord your God is with you.'],['Peace I leave with you\u2026','\u2026my peace I give to you.']];
const codeOf=c=>CODE[hh(c)%CODE.length];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const pos=()=>(typeof drv!=='undefined'&&drv&&drv.g)?drv.g.position:P.position;
const onFoot=()=>!(typeof drv!=='undefined'&&drv);
let XO=null,XH=null,ctx=null,xbusy=0,lastX=null,lastRk=0,tmr=null;
function clrT(){if(tmr){clearInterval(tmr);tmr=null}}
function xo(){if(XO)return XO;const o=document.createElement('div');o.id='smgX';o.style.cssText='display:none;position:fixed;inset:0;z-index:13;background:rgba(4,8,14,.94);align-items:center;justify-content:center;padding:12px;overflow:auto';o.innerHTML='<div id="smgXc" style="width:min(480px,100%);background:#16222c;border:2px solid #fff;border-radius:14px;padding:14px;color:#fff;font:14px/1.5 system-ui"></div>';document.body.appendChild(o);
 const st=document.createElement('style');st.textContent='#smgXc h3{margin:0 0 8px;font-size:17px}#smgXc button{display:block;width:100%;text-align:left;margin-top:8px;padding:12px;border-radius:10px;border:2px solid #fff;background:#1d5a8a;color:#fff;font:800 14px system-ui}#smgXc button small{display:block;font-weight:500;opacity:.85;font-size:12px;margin-top:2px}#smgXc .pp{background:#0d151c;border-radius:8px;padding:8px;margin:6px 0}#smgXc .rx{opacity:.85;font-style:italic;margin-bottom:4px}';document.head.appendChild(st);
 o.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&XH)XH(b.dataset.a)});return XO=o}
function xshow(h){clrT();XH=null;const o=xo();o.style.display='flex';xbusy=1;$('smgXc').innerHTML=h}
function endX(){clrT();if(XO)XO.style.display='none';xbusy=0;XH=null;ctx=null}
setInterval(()=>{if(xbusy&&typeof drv!=='undefined'&&drv)drv.v=0},100);
const ring=[];
function sChance(c,t,good,bad){
 const n=S.b,foot=onFoot();
 let ch=SB[t]*alertOf(c)[2]*STORY[S.cv].m[t-1]*(1+Math.min(1,n/60))*(1+S.su/100);
 if(S.wt[c]&&Date.now()-S.wt[c]<6048e5)ch*=1.3;
 if(!foot&&Math.abs(drv.v||0)>22)ch*=1.2;
 if(typeof POL!=='undefined'&&POL.wanted>0)ch*=1.4;
 if(foot&&n>CAP.bag)ch*=1.8;
 ch*=Math.pow(.78,good)*Math.pow(1.3,bad);
 return Math.max(.03,Math.min(.92,ch))}
// ---------- v135: THE CHECKPOINT ENGINE ----------
// Every checkpoint is generated: a cover story card you must memorise (names, hotel, passport digits, cash...), a guard with a hidden type you read from clues,
// 3 lanes with different guards, a deck of 4 to 8 steps drawn from about 30 question and skill types, and surprises (shift change, supervisor, convoy, power cut).
// Skill decides the result: every answer moves the guard's ATTENTION, and the final search chance follows attention, not luck (pOf).
// Tuning: GT (guard types), FQ (fact questions), DK (deck weights), pOf (attention to search chance), TW (twists).
const pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pickN=(a,n)=>shuf(a).slice(0,n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function wpick(items){let tot=0;for(const i of items)tot+=i[1];let r=Math.random()*tot;for(const i of items){r-=i[1];if(r<=0)return i[0]}return items[items.length-1][0]}
const FN=['Daniel','Michael','Sarah','Rachel','David','Anna','Peter','Maria','John','Elena','Mark','Laura','Samuel','Julia','Thomas','Hannah','Lucas','Nora','Adam','Emma','Isaac','Clara','Victor','Sofia','Andrew','Grace','Martin','Irene','Simon','Lydia','Paul','Ruth','Oliver','Mia','Felix','Eva','Henry','Alice','Jonas','Marta'];
const LN=['Miller','Harris','Bennett','Walker','Foster','Hughes','Carter','Brooks','Turner','Parker','Reed','Cole','Gray','Ward','Price','Stone','Hayes','Lane','Webb','Shaw','Moss','Dunn','Ross','Bell','Wells','Quinn','Hart','Boyd','Pratt','Nash'];
const JOBS=['teacher','nurse','baker','mechanic','librarian','accountant','engineer','chef','pharmacist','carpenter','dentist','bookkeeper','photographer','electrician','tailor','gardener'];
const HOMES=['Leeds','Denver','Perth','Toronto','Dublin','Auckland','Lyon','Hamburg','Calgary','Bristol','Seattle','Oslo','Porto','Brisbane','Cork','Utrecht'];
const HA=['Grand','Royal','Silver','Golden','Riverside','Station','Garden','Central','Palm','Cedar','Lotus','Orchid','Harbour','Mountain'],HB=['Hotel','Inn','Guesthouse','Lodge','Residence'];
const ORG=['Open Hands Relief','Clear Water Trust','Bridge Health','Good Roots Aid','Hope Basket','Village Wells'],AGEN=['Silkline Tours','Blue Road Travel','Compass Journeys','Lantern Tours','Wide Horizon'];
const SCH=['Eastgate Language Institute','Riverside Language School','City Language Centre','Northfield Study Centre','Linden Institute'];
const DECL=['clothes, a camera and a travel guide','clothes, a tablet and a novel','clothes, snacks and a phrasebook','clothes, a laptop and some gifts','clothes, a camera and a sketchbook','clothes, a guidebook and a thermos'];
const VEH=['my own car','a rental car','my friend’s car'],LET='ABCDEFGHJKLMNPRSTUVWXYZ';
const CITY={kp:['Pyongyang','Wonsan','Kaesong'],af:['Kabul','Herat','Mazar-i-Sharif'],so:['Hargeisa','Mogadishu','Berbera'],ly:['Tripoli','Benghazi','Sabha'],ye:['Aden','Sanaa','Mukalla'],er:['Asmara','Massawa','Keren'],ir:['Tehran','Isfahan','Shiraz','Tabriz'],sa:['Riyadh','Jeddah','Dammam'],mv:['Malé','Addu City'],tm:['Ashgabat','Mary','Turkmenabat'],sy:['Damascus','Aleppo','Latakia'],iq:['Baghdad','Erbil','Basra'],sd:['Khartoum','Kassala','Port Sudan'],mr:['Nouakchott','Rosso','Atar'],dz:['Algiers','Oran','Constantine'],uz:['Tashkent','Samarkand','Bukhara'],tj:['Dushanbe','Khujand'],cn:['Beijing','Shanghai','Kunming','Chengdu'],la:['Vientiane','Luang Prabang'],mm:['Yangon','Mandalay'],bt:['Thimphu','Paro'],bn:['Bandar Seri Begawan'],pk:['Lahore','Islamabad','Karachi'],vn:['Hanoi','Hue','Ho Chi Minh City'],cu:['Havana','Santiago de Cuba'],eg:['Cairo','Alexandria','Luxor'],ma:['Rabat','Marrakesh','Fez'],az:['Baku','Ganja'],np:['Kathmandu','Pokhara'],kz:['Almaty','Astana'],by:['Minsk','Brest','Grodno']};
const nm2=()=>pick(FN)+' '+pick(LN);
// ---- the cover story card (made once per trip story, kept in your save) ----
function genDos(){
 const yr=new Date().getFullYear(),age=rnd(24,58),D={cv:S.cv,name:nm2(),age,by:yr-age,job:pick(JOBS),home:pick(HOMES),hotel:pick(HA)+' '+pick(HB),pass:pick(LET.split(''))+pick(LET.split(''))+rnd(100000,999999),cash:pick([300,450,600,800,950,1200,1500]),decl:pick(DECL),veh:pick(VEH),cc:{}};
 const who=nm2();
 if(S.cv==='tour'){D.role='my guide';D.ct=who;D.org=pick(AGEN)}else if(S.cv==='fam'){D.role=pick(['my friend','my cousin','my old classmate','my former neighbor']);D.ct=who;D.org=''}else if(S.cv==='aid'){D.role='the coordinator';D.ct=who;D.org=pick(ORG)}else{D.role='my teacher';D.ct=who;D.org=pick(SCH)}
 return D}
function dos(c){load();if(!S.dos||S.dos.cv!==S.cv){S.dos=genDos();save()}const D=S.dos;D.cc=D.cc||{};if(c&&!D.cc[c]){D.cc[c]=pick(CITY[c]||['the capital','the old town']);save()}D.city=c?D.cc[c]:(D.city||'the capital');return D}
function dosCard(D,tiny){const st=STORY[S.cv],L=[['Name',D.name],['Born',String(D.by)],['Work',D.job],['From',D.home],['Passport no.',D.pass],['Going to',D.city],['Staying at',D.hotel],['Expecting you',D.role+' '+D.ct+(D.org?' ('+D.org+')':'')],['Stay',st.stay],['Cash','$'+D.cash],['Carrying',D.decl],['Vehicle',D.veh]];
 return '<div class="pp" style="'+(tiny?'font-size:12px':'')+'"><b>📇 Cover story card</b> · '+st.e+' '+esc(st.n)+L.map(r=>'<div class="fa"><span style="opacity:.7;min-width:92px">'+r[0]+'</span><b style="flex:1">'+esc(r[1])+'</b></div>').join('')+'</div>'}
// ---- guards: each has a hidden type that you read from clues ----
const GT={strict:{n:'a strict, by-the-book guard',e:'🧐',cl:['He reads every line of every paper.','He checks each stamp twice.'],w:{papers:2.6,spell:2,birth:1.6},wr:1.3,time:.9,tip:'Strict guards love papers and small details. Know your card.'},
 chatty:{n:'a chatty guard',e:'😄',cl:['He chats with every driver about football.','He laughs loudly with the car in front.'],w:{small:3,lang:2,history:1.5},wr:1,time:1.1,tip:'Chatty guards slip in friendly traps. Stay polite and say little.'},
 sleepy:{n:'a tired guard',e:'🥱',cl:['He yawns and rubs his eyes.','His chin keeps dropping.'],w:{},wr:.8,time:1.3,tip:'Tired guards give you time. Do not give him a reason to wake up.'},
 hound:{n:'a dog handler',e:'🐕',cl:['A dog sits at his boot and watches the cars.','He keeps a leash looped on his belt.'],w:{hold:3.2,decl:1.5},wr:1,time:1,dog:1,tip:'Dog handlers use the dog. A steady body keeps you calm for the sniff.'},
 greedy:{n:'a guard looking for a bribe',e:'💰',cl:['He rubs two fingers together when a car rolls up.','He keeps glancing at wallets.'],w:{bribe:4,cash:2},wr:1,time:1,tip:'A bribe can help or it can backfire. Politely declining is never a crime.'},
 paranoid:{n:'a suspicious guard',e:'😠',cl:['His eyes never stop moving. He watches hands.','He asks drivers to switch off the engine.'],w:{hold:1.6,phone:2.6,decl:2},wr:1.2,time:1,ns:1.4,tip:'Suspicious guards watch your nerves. Breathe, and keep your hands still.'},
 devout:{n:'a guard who watches for religion',e:'📿',cl:['He asks drivers what they believe.','He lifts every book and looks inside.'],w:{faith:4,decl:2.4,phone:1.6},wr:1.2,time:1,tip:'Some guards ask about faith. A calm, respectful answer protects the believers you serve.'},
 rookie:{n:'a nervous new guard',e:'🧑‍✈️',cl:['He keeps checking a printed list of questions.','He looks at the senior guard before every answer.'],w:{distract:3},wr:.9,time:1,dis:1,tip:'New guards are easily distracted. Watch for the moment he looks away.'}};
const GK=Object.keys(GT);
// ---- fact questions drawn from your cover card ----
const alts=(correct,pool,n)=>{const o=[];for(const x of shuf(pool)){if(x!==correct&&o.indexOf(x)<0)o.push(x);if(o.length>=n)break}return o};
const ST_=()=>Object.keys(STORY).map(k=>STORY[k]);
const sw=s=>{for(let k=0;k<8;k++){const a=s.split('');if(a.length>3){const i=rnd(1,a.length-3);[a[i],a[i+1]]=[a[i+1],a[i]]}const r=a.join('');if(r!==s)return r}return s+'e'};
const FQ={
 purpose:{m:1,g:(D,st)=>({q:'What is the purpose of your visit?',a:st.why,b:alts(st.why,ST_().map(o=>o.why),2).concat([['That is private','He stiffens. “Everyone has something to hide.”']])})},
 stay:{m:1,g:(D,st)=>({q:'How long will you stay?',a:st.stay,b:alts(st.stay,ST_().map(o=>o.stay),2).concat([['As long as I can','“As long as you can?” He writes that down.']])})},
 sleep:{m:1,g:D=>({q:'Where will you sleep?',a:D.hotel,b:[pick(HA)+' '+pick(HB),pick(HA)+' '+pick(HB),['I have not booked anything yet','“No booking? Then where will you sleep?”']].filter((x,i,r)=>typeof x!=='string'||x!==D.hotel)})},
 contact:{m:1,g:D=>({q:'Who is expecting you here?',a:D.role+' '+D.ct,b:[D.role+' '+nm2(),pick(['my friend','my guide','my teacher','the coordinator'])+' '+D.ct,['A man I met online','“Online? Who is he?”']]})},
 spell:{m:1,g:D=>({q:'Spell the name of the person expecting you.',a:D.ct,b:[sw(D.ct.split(' ')[0])+' '+D.ct.split(' ')[1],D.ct.split(' ')[0]+' '+sw(D.ct.split(' ')[1])]})},
 job:{m:1,g:D=>({q:'What is your work?',a:D.job,b:alts(D.job,JOBS,2)})},
 home:{m:1,g:D=>({q:'Where do you live?',a:D.home,b:alts(D.home,HOMES,2)})},
 birth:{m:1,g:D=>({q:'What year were you born?',a:String(D.by),b:[String(D.by+1),String(D.by-2),String(D.by+3)].slice(0,2)})},
 passn:{m:1,g:D=>({q:'Read me the last three digits of your passport number.',a:D.pass.slice(-3),b:[D.pass.slice(2,5),String(rnd(100,999))]})},
 cash:{m:1,g:D=>({q:'How much cash do you carry?',a:'$'+D.cash,b:alts('$'+D.cash,[300,450,600,800,950,1200,1500].map(v=>'$'+v),2)})},
 decl:{m:1,g:D=>({q:'What do you carry in your bags and vehicle?',a:D.decl,b:[['Just clothes','He glances at your bags. “Only clothes?” It does not match your list.'],['Nothing at all','He glances at your bag. “Nothing?”'],['Gifts and books for friends','His eyes narrow. “Books?”']]})},
 veh:{m:1,cond:c=>!c.foot,g:D=>({q:'Whose vehicle is this?',a:D.veh,b:alts(D.veh,VEH,2)})},
 faith:{g:()=>({q:'Are you a religious person?',a:'I respect everyone’s beliefs, and I keep mine private',b:[['Yes. I came to share my faith','His pen stops. “Share?” The booth goes quiet.'],['Why does that matter?','“It matters because I asked.” He writes that down.']]})},
 small:{g:(D,st,c)=>({q:pick(['“Do you like our country so far?”','“Our food is the best in the region, no?”','“Hot today. Is it hotter at home?”']),a:pick(['Everyone has been very kind','Yes, I am enjoying it a lot','A little hotter at home, I think']),b:[['I am here to help people','He tilts his head. “Help? How?”'],['I would rather not say','“Not say? About the weather?”']]})},
 lang:{g:(D,st)=>({q:'“You speak a little of our language. Where did you learn?”',a:{tour:'From a phrasebook on the plane',fam:'From my friend, over the years',aid:'Working with the aid group',stu:'In my language class'}[S.cv],b:[['At a church, from some believers','His smile disappears.'],['I did not learn it. I do not speak it','“I just heard you.”']]})},
 history:{g:(D,st,c)=>{const h=S.x[c.x.id],been=!!(h&&h.n>0)||(S.cs.indexOf(c.c)>=0);return{q:'“Have you crossed here before?”',a:been?'Yes, I came through here before':'No, this is my first time',b:[[been?'No, this is my first time':'Yes, I came through here before','He types something and frowns. “Our records say otherwise.”'],['I do not remember','“You do not remember?” He checks a screen.']]}}}};
function mkQ(key,c){const f=FQ[key],D=dos(c.c),st=STORY[S.cv],r=f.g(D,st,c),op=[[r.a,1,null,undefined,undefined,1]];for(const b of r.b){if(typeof b==='string')op.push([b,-1,'He frowns. “That is not what your papers say.”',undefined,undefined,0]);else op.push([b[0],-1,b[1],undefined,undefined,0])}return{body:'<div>👮 “'+esc(String(r.q).replace(/^“|”$/g,''))+'”</div>',opts:op,mem:!!f.m,a:r.a,q:r.q}}
// ---- the deck ----
const DK={stay:[3],sleep:[3],contact:[3],job:[2],home:[2],birth:[2],passn:[1.5],cash:[1.5],decl:[3],veh:[2,c=>!c.foot],faith:[1.2,c=>c.t>=2],small:[1.6],lang:[1.4],history:[1],phone:[2.4],papers:[2.4],spell:[1.2,c=>c.t>=2],hold:[1.4],distract:[1.6,c=>S.b>0],bribe:[.8,c=>c.t>=2&&c.x.g>=3&&wallet()>=40],nerv:[1,c=>c.x.tr>=3],dogev:[.8,c=>c.dp>=.5],recog:[3,c=>!!(S.wt[c.c]&&Date.now()-S.wt[c.c]<6048e5)]};
function buildDeck(){
 const t=ctx.t,N=clamp(2+t+(ctx.band>=2?1:0)+(Math.random()<.3?1:0),4,7),g=GT[ctx.gd],pool=[];
 for(const k in DK){const d=DK[k];if(d[1]&&!d[1](ctx))continue;pool.push([k,d[0]*((g.w&&g.w[k])||1)])}
 const deck=['purpose'];let items=pool.slice();
 while(deck.length<N&&items.length){const k=wpick(items);deck.push(k);items=items.filter(i=>i[0]!==k)}
 // later, the guard asks one of your earlier answers again (you must say the same thing)
 if(N>=5){const i=deck.findIndex(k=>FQ[k]&&FQ[k].m&&k!=='purpose');if(i>0&&deck.length>i+2)deck[deck.length-1]='cb:'+deck[i]}
 // a surprise somewhere in the middle
 const tw=twist();if(tw&&deck.length>=4){const j=rnd(2,deck.length-2);if(deck[j].indexOf('cb:')<0)deck[j]=tw}
 ctx.deck=deck}
function twist(){const night=tod>=20||tod<5,o=[['handover',2],['super',1.4,t=>t>=2],['convoy',2],['power',night?3:0],['rain',0]].filter(i=>i[1]>0&&(!i[2]||i[2](ctx.t)));if(Math.random()>.55)return null;return wpick(o)}
// ---- the screen ----
function meter(v){const col=v<35?'#2ecc71':v<65?'#f1c40f':'#e74c3c';return'<div style="margin-top:10px;font-size:12px">😰 Your nerves <b>'+(v<35?'steady':v<65?'tense':v<85?'shaking':'about to break')+'</b></div><div style="height:9px;background:#0d151c;border-radius:6px;overflow:hidden"><div style="width:'+Math.min(100,v)+'%;height:100%;background:'+col+'"></div></div>'+(ctx&&ctx.sus!==undefined?'<div style="margin-top:6px;font-size:12px">👁️ Guard attention <b>'+(ctx.sus<25?'low':ctx.sus<50?'watchful':ctx.sus<75?'alert':'locked on you')+'</b></div><div style="height:9px;background:#0d151c;border-radius:6px;overflow:hidden"><div style="width:'+Math.min(100,ctx.sus)+'%;height:100%;background:'+(ctx.sus<35?'#4aa3ff':ctx.sus<65?'#e0a030':'#e74c3c')+'"></div></div>':'')}
function dots(){if(!ctx||!ctx.deck)return'';return'<div style="display:flex;gap:5px;margin:2px 0 6px">'+ctx.deck.map((k,i)=>'<i style="flex:1;height:7px;border-radius:4px;background:'+(i<ctx.log.length?(ctx.log[i]>0?'#2ecc71':ctx.log[i]<0?'#e74c3c':'#f1c40f'):i===ctx.q?'#fff':'#35505f')+'"></i>').join('')+'</div>'}
function heat(){if(!XO)return;XO.classList.toggle('hot',!!ctx&&(ctx.stress>=65||ctx.sus>=70));XO.classList.toggle('warm',!!ctx&&!(ctx.stress>=65||ctx.sus>=70)&&(ctx.stress>=40||ctx.sus>=45))}
function tbar(s){return(!s||!S.nt)?'':'<div style="height:8px;background:#0d151c;border-radius:5px;overflow:hidden;margin-top:10px"><div id="smgTbi" style="width:100%;height:100%;background:#4aa3ff"></div></div><div style="font-size:11px;opacity:.7">Answer before the bar runs out</div>'}
function runT(s){clrT();if(!s||!S.nt)return;let l=s;tmr=setInterval(()=>{l-=.1;const e=$('smgTbi');if(e){e.style.width=Math.max(0,l/s*100)+'%';if(l/s<.3)e.style.background='#e74c3c'}if(l<=0){clrT();if(XH)XH('__t')}},100)}
function sceneTxt(x,al){
 const T={road:'Barriers, a booth and a line of vehicles.',bridge:'A long bridge ends in a barrier and a glass booth.',rail:'The train stops at the border station. Officers walk the carriages.',pass:'A high pass. A lone barrier and a small hut sit in the wind.',air:'Passport control: rows of desks under bright lights, a camera over each one.',sea:'A ramp, a customs shed and uniformed men at the foot of it.',arr:'You are brought up to a border post.',green:x.air?'No airfield, no tower. Radar may still have seen you.':'No booth, no barrier: a fence line, a dirt track and a watchtower in the distance.'};
 return(T[x.ty]||T.road)+' '+(al[0]==='crackdown'?'Extra guards stand by and a dog strains on its leash.':al[0]==='quiet'?'The guards look bored.':'')}
function loseBibles(lost,foot){load();if(foot||lost.bag&&foot){S.pk={bag:0,seat:0,comp:0}}else for(const k in lost)S.pk[k]=Math.max(0,S.pk[k]-lost[k]);sync();save()}
// ---- entering the checkpoint ----
function check(c,t,nm,bk,x,gt){
 load();if(S.b<=0||xbusy||ctx)return;
 x=x||mkA(c,t);lastX=x;
 if(police()===0){passed(c,nm,true);return}
 const al=alertOf(c),foot=onFoot(),night=tod>=20||tod<5,st=STORY[S.cv],ev=evOf(x),R0=riskOf(x,{n:S.b,foot,good:0}),cat=rk(R0.loss);lastRk=R0.loss;
 ctx={c,t,nm,x,foot,al,ev,dp:R0.dp,back:bk||null,rx:'',q:0,lm:1,bm:1,em:1,said:{},deck:[],plan:S.sel===x.id,room:0,log:[],gate:gt||null,band:R0.loss>=.4?2:R0.loss>=.25?1:0,gd:pick(GK),perf:{n:0,ok:0,mn:0,mo:0,tt:0,fast:0},slip:{},habit:foot?'bag':pick(['bag','seat','comp']),lanes:null};
 ctx.sus=clamp(R0.ch*70-(ctx.plan?6:0)-(S.cov>0?3:0),0,70);
 ctx.stress=clamp(Math.round(4+t*7+(al[0]==='crackdown'?10:0)+(ev.k==='crack'?8:0)+S.su/6-(ctx.plan?8:0)-(S.cov>0?3:0)),0,100);
 if(!foot&&S.pk.bag>0&&S.pk.seat>0&&S.pk.comp>0)ae('stat','smug_split',1);
 dos(c);
 const kn=known(x),tip=kn?'<div class="rx">A believer you know sends word: '+esc(al[1].toLowerCase())+'.</div>':'',evl=(ev.k!=='none'&&(kn||x.ty!=='green'))?'<div class="rx">'+ev.i+' '+esc(ev.t)+'</div>':'';
 const green=x.ty==='green',can=nightable(x)&&(green||!gt),nd=can?nightD(x,ev):0;
 let h='<h3>🛂 '+(XTY[x.ty]?XTY[x.ty][0]+' ':'')+esc(x.n)+' · '+esc(nm)+'</h3><div>'+esc(sceneTxt(x,al))+'</div>'+evl+tip
  +'<div class="pp">You carry <b>'+S.b+'</b> Bible'+(S.b===1?'':'s')+'. Your trip: <b>'+st.e+' '+esc(st.n)+'</b>'+(ctx.plan?'<br>📍 You planned to cross here, so you know your story well.':'')+'</div>'
  +(green?'<div class="pp">No booth means no search, but patrols walk the line. Night dash: <b>'+ndLabel(nd)+'</b></div>':'<div class="pp">'+cat[2]+' Gate risk: <b>'+cat[1]+'</b> · about '+bandTxt(x,R0.loss)+' chance of losing Bibles if you play it steady<br><small>Your answers at the booth decide the real result. A calm, correct story can bring the risk close to zero.</small></div>')+meter(ctx.stress);
 if(!green)h+='<button data-a="go">🛂 Approach the booth<small>First, a last look at your cover story. Then pick a lane and face '+(t+3)+' to '+(t+5)+' steps.</small></button>';
 if(can&&green)h+='<button data-a="quiet"'+(night||green?'':' style="opacity:.5"')+'>'+(green&&!night?'☀️ Dash across in daylight':'🌙 '+(green?'Dash across the border':'Cross quietly at night'))+'<small>'+(night?'Slip across the border strip. No questions, but a patrol is a bigger risk.':green?'Daylight makes it harder: faster patrols and more dashes.':'Only possible between 8 PM and 5 AM.')+'</small></button>';
 h+='<button data-a="back" style="background:#5a3a1d">↩ Turn back<small>Step away and think again. You keep your Bibles.</small></button>';
 xshow(h);heat();
 XH=a=>{if(a==='go')briefing();else if(a==='quiet'){if(night||green)quietGame();else say('Wait until after 8 PM')}else if(a==='back')turnBack()}}
function turnBack(){
 const bk=ctx&&ctx.back,gt=ctx&&ctx.gate;ae('stat','smug_abort',1);endX();
 if(gt)gateBounce(gt,false);
 else if(bk&&typeof teleport==='function'){try{teleport(bk[0],bk[1])}catch(e){}}
 say('You turn back. Your Bibles are safe.')}
// ---- a last look at the cover story, then the lanes ----
function briefing(){
 const D=dos(ctx.c),secs=Math.max(6,15-ctx.t*2),ex=S.nt?secs:0;let l=ex;
 xshow('<h3>📇 Last look · '+esc(ctx.nm)+'</h3><div>You wait in the queue. Memorise your cover story. You will not have this card at the booth.</div>'+dosCard(D)+'<div id="smgBr" style="height:8px;background:#0d151c;border-radius:5px;overflow:hidden;margin-top:8px"><div id="smgBri" style="width:100%;height:100%;background:#4aa3ff"></div></div><button data-a="ready">✅ I know my story</button>');
 XH=a=>{clrT();lanes()};
 if(ex)tmr=setInterval(()=>{l-=.1;const e=$('smgBri');if(e)e.style.width=Math.max(0,l/ex*100)+'%';if(l<=0){clrT();lanes()}},100)}
function lanes(){
 const x=ctx.x;clrT();
 if(['road','bridge','pass'].indexOf(x.ty)<0){const g=ctx.gd;xshow('<h3>👮 The officer</h3><div>You step up to the desk. You notice:</div><div class="pp">'+esc(pick(GT[g].cl))+'</div><button data-a="ok">Face him</button>'+meter(ctx.stress));XH=()=>{buildDeck();askQ()};return}
 const gs=pickN(GK,3),w=ctx.foot?'Window':'Lane',ln=gs.map(k=>({gd:k,cl:pick(GT[k].cl)}));ctx.lanes=ln;
 xshow('<h3>🚧 '+esc(x.n)+'</h3><div>The line is moving. <b>Watch the guards</b>, then pick where to wait. You cannot change once you roll forward.</div>'+ln.map((k,i)=>'<button data-a="'+i+'">'+w+' '+'ABC'[i]+'<small>'+esc(k.cl)+'</small></button>').join('')+tbar(9)+meter(ctx.stress));heat();
 XH=a=>{clrT();let k;if(a==='__t'){k=ln[rnd(0,2)];ctx.stress=Math.min(100,ctx.stress+10);ctx.rx='You froze and the line pushed you into a lane.'}else k=ln[+a];
  ctx.gd=k.gd;const g=GT[k.gd];if(g.dog){ctx.dp=1}if((k.gd==='sleepy'||k.gd==='rookie'||k.gd==='chatty')&&a!=='__t'){ae('stat','smug_lane',1);ctx.rx='A good lane. This guard is not looking hard.'}else if((k.gd==='strict'||k.gd==='paranoid'||k.gd==='devout')&&a!=='__t')ctx.rx='This lane is slow. The guard is checking everything.';else if(k.gd==='hound'&&a!=='__t')ctx.rx='A dog is working this lane.';
  ctx.sus=clamp(ctx.sus*({sleepy:.7,rookie:.85,chatty:.9,strict:1.25,paranoid:1.25,devout:1.2,hound:1.1,greedy:1}[k.gd]||1),0,100);buildDeck();askQ()};
 runT(9)}
// ---- the interrogation ----
function askQ(){
 heat();
 if(ctx.stress>=100){ctx.rx='Your hands are shaking and the guard has noticed.';ctx.sus=100;decide();return}
 if(ctx.q>=ctx.deck.length){decide();return}
 if(ctx.stress>=75&&!ctx.room){ctx.room=1;sideRoom();return}
 const k=ctx.deck[ctx.q];if(k.indexOf('cb:')===0){STEPF.cb(k.slice(3));return}(STEPF[k]||STEPF.purpose)()}
function gd_(){return GT[ctx.gd]||GT.rookie}
function head(o){return'<h3>'+gd_().e+' '+esc(ctx.nm)+' · '+(o&&o.noadv?'a side room':'step '+Math.min(ctx.q+1,ctx.deck.length)+' of '+ctx.deck.length)+'</h3>'+dots()+(ctx.rx?'<div class="rx">'+esc(ctx.rx)+'</div>':'')}
function apply(r,o){
 o=o||{};const g=gd_();let ss=r.ss!==undefined?r.ss:(r.v>0?-8:r.v<0?14:3),ds=r.ds!==undefined?r.ds:(r.v>0?-5:r.v<0?12:3);
 if(r.v<0){ss*=g.wr;ds*=(g.ns||1)}
 if(r.v>0&&r.fast){ss-=2;ctx.perf.fast++}
 ctx.perf.n++;if(r.v>0)ctx.perf.ok++;if(o.mem){ctx.perf.mn++;if(r.v>0)ctx.perf.mo++}ctx.perf.tt+=r.el||0;
 ctx.sus=clamp(ctx.sus+ss,0,100);ctx.stress=clamp(ctx.stress+ds,0,100);ctx.rx=r.rx||'';ctx.log.push(r.v);if(!o.noadv)ctx.q++;
 try{if(r.v>0)gcSfx('click')}catch(e){}}
// o: {secs, shuf, mem, noadv, papers}; opts: [text, v, reaction, nervesChange, fn, isCorrect]
function ask(body,opts,o){
 o=o||{};const g=gd_(),s0=o.secs!==undefined?o.secs:Math.max(5,11-ctx.t*1.5),secs=Math.round(s0*g.time*(ctx.stress>=65?.88:1)*10)/10,op=o.shuf===false?opts:shuf(opts),t0=Date.now();
 xshow(head(o)+body+op.map((q,i)=>'<button data-a="'+i+'">'+esc(cap1(q[0]))+'</button>').join('')+tbar(secs)+meter(ctx.stress));heat();
 XH=a=>{clrT();const el=(Date.now()-t0)/1000;let r;
  if(a==='__t')r={v:-1,rx:'You hesitate too long. The guard stares at you.',ds:16,ss:14};
  else{const q=op[+a];r={v:q[1],rx:q[2]||(q[1]>0?'The guard nods and stamps something.':q[1]<0?'He frowns and writes a note.':'He raises an eyebrow, then moves on.'),ds:q[3],ss:undefined};if(q[4]){const z=q[4]();if(z)r=Object.assign(r,z)}if(o.cb)o.cb(q)}
  r.el=Math.min(el,secs||el);r.fast=r.v>0&&secs&&el<secs*.4;apply(r,o);if(o.after)o.after(r.v);askQ()};
 runT(secs)}
function askFact(key){const q=mkQ(key,ctx);ask(q.body,q.opts,{mem:q.mem,cb:o=>{ctx.said[key]={text:o[0],a:q.a,q:q.q,ok:o[1]>0}},secs:undefined})}
const STEPF={};
for(const k in FQ)STEPF[k]=()=>askFact(k);
STEPF.cb=function(src){const s=ctx.said[src],D=dos(ctx.c);if(!s){ctx.q++;askQ();return}
 const f=FQ[src],r=f.g(D,STORY[S.cv],ctx),opts=[[s.text,1,'He nods. “Same as before.”',undefined,()=>({v:s.text===s.a?1:0,rx:s.text===s.a?'He nods. “Same as before.”':'“The same wrong answer again.” He writes it down.',ss:s.text===s.a?-10:10})]];
 for(const b of r.b.slice(0,2)){const tx=typeof b==='string'?b:b[0];if(tx!==s.text)opts.push([tx,-1,'“That is not what you told me before.”',24,undefined,0])}
 if(s.text!==r.a&&opts.length<3)opts.push([r.a,-1,'“That is not what you told me before.”',24]);
 ask('<div>👮 He flips back through his notes. “Remind me, I want to be sure I wrote it down right:”</div><div class="pp">“'+esc(String(s.q))+'”</div>',opts,{mem:1})};
// ---- papers: spot the mismatch ----
STEPF.papers=function(){
 const D=dos(ctx.c),st=STORY[S.cv],d=new Date(),day=864e5,fm=t=>t.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}),days=[7,5,21,120][['tour','fam','aid','stu'].indexOf(S.cv)];
 const P={name:D.name,born:String(D.by),no:D.pass,from:fm(d),until:fm(new Date(d.getTime()+days*day)),purpose:st.paper.split(' · ')[2],days:String(days)},V=Object.assign({},P),F=[['name','Name'],['born','Year of birth'],['no','Passport number'],['until','Valid until'],['purpose','Purpose'],['days','Days allowed']],bad=Math.random()<.6?rnd(0,F.length-1):-1;
 if(bad>=0){const k=F[bad][0];if(k==='name'){const p=D.name.split(' ');V.name=sw(p[0])+' '+p[1]}else if(k==='born')V.born=String(D.by+rnd(1,3));else if(k==='no')V.no=D.pass.slice(0,-2)+String(rnd(10,99));else if(k==='until')V.until=fm(new Date(d.getTime()-2*day));else if(k==='purpose'){const o=ST_().filter(z=>z!==st);V.purpose=pick(o).paper.split(' · ')[2]}else V.days=String(days+rnd(5,14))}
 const opts=F.map((f,i)=>[f[1],i===bad?1:-1,i===bad?'You spot it and say so politely. He sighs and fixes it. At least you look honest.':'He taps a different line. “You missed this one.”',i===bad?-6:10,undefined,i===bad?1:0]);
 opts.push(['Everything matches',bad<0?1:-1,bad<0?'He checks and nods. Nothing wrong.':'He finds the mistake in seconds. “Is this a joke?”',bad<0?-6:22,undefined,bad<0?1:0]);
 const row=(l,a,b)=>'<div class="fa"><span style="flex:1">'+l+'</span><b style="min-width:105px">'+esc(a)+'</b><b style="min-width:105px;color:'+(a!==b?'#fff':'#fff')+'">'+esc(b)+'</b></div>';
 ask('<div>👮 He pushes your passport and your visa across the desk. “Look closely. Is anything different between them?”</div><div class="pp"><div class="fa"><span style="flex:1"></span><b style="min-width:105px">🛂 Passport</b><b style="min-width:105px">📄 Visa</b></div>'+F.map(f=>row(f[1],P[f[0]],V[f[0]])).join('')+'</div>',opts,{shuf:false,secs:Math.max(8,14-ctx.t*1.5),papers:false})};
// ---- the phone check (prepare your phone in the smuggling panel) ----
const PH=[['Bible app',2],['Group chat: “Sunday verses”',2],['Photos of a hidden church',2],['Notes: “where we meet”',1],['Contact: “Pastor”',1],['Offline maps',0],['Language app',0],['Family photos',0],['Weather',0],['Hotel booking',-1]];
function phoneScan(){load();const h=S.ph&&S.ph.h||{};let find=[],hid=0,book=false;PH.forEach((p,i)=>{if(h[i]){hid++;return}if(p[1]>0)find.push(p);if(p[1]<0)book=true});return{find,hid,book,risky:PH.filter((p,i)=>p[1]>0&&!h[i]).length}}
STEPF.phone=function(){
 const sc=phoneScan(),g=gd_();
 ask('<div>👮 “Hand me your phone. Unlock it.”</div>',[
  ['Hand it over calmly',0,'',undefined,()=>{const bad=sc.find.filter(p=>p[1]===2),mid=sc.find.filter(p=>p[1]===1);if(bad.length)return{v:-1,rx:'He scrolls, stops and reads for a long time. “What is this?” ('+bad[0][0]+')',ds:26,ss:30+10*bad.length};if(mid.length)return{v:-1,rx:'He frowns at one thing and asks about it. ('+mid[0][0]+')',ds:10,ss:12};if(sc.hid>=6)return{v:-1,rx:'“Why is your phone empty?” He looks at you for a while.',ds:12,ss:14};return{v:1,rx:sc.book?'He sees your hotel booking and nods. Nothing strange.':'He scrolls for a minute and gives it back.',ds:-4,ss:sc.book?-12:-8}}],
  ['Say the battery is dead',-1,'“Then we will wait while it charges.” He pulls out a charger.',16,()=>({v:-1,ss:16})],
  ['Ask why he needs it',0,'“Routine.” He glances at it and hands it back.',8,()=>({v:sc.risky>0?-1:0,ss:sc.risky>0?14:6,rx:sc.risky>0?'“Routine,” he says, and his thumb starts scrolling.':'“Routine.” He glances at it and hands it back.'})]],{secs:Math.max(6,10-ctx.t),shuf:false,papers:false})};
// ---- Steady Hold: keep your breathing in the green band (dogs, mirrors, side rooms) ----
function holdGame(o,cb){
 XH=null;const diff=clamp(o.diff||.4,0,1),secs=o.secs||7,bw=.34-.12*diff,ph1=Math.random()*6,ph2=Math.random()*6,fq=.8+diff*.8;let y=.5,vy=0,t=0,ok=0,held=false,over=false;
 xshow(head(o)+'<div>'+o.text+'</div><div style="position:relative;height:150px;background:#0d151c;border-radius:10px;margin:10px 0;overflow:hidden"><div id="smgHb" style="position:absolute;left:0;right:0;background:rgba(80,200,120,.35);border-top:2px solid #5ad07a;border-bottom:2px solid #5ad07a"></div><div id="smgHm" style="position:absolute;left:50%;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff"></div></div><button id="smgHold" style="text-align:center">🫁 HOLD to breathe in · release to breathe out</button><div id="smgHt" style="font-size:12px;opacity:.8">Keep the ball in the green band. Hold <b>Space</b> or press and hold the button.</div>'+meter(ctx.stress));heat();
 const btn=$('smgHold'),dn=()=>{held=true},up=()=>{held=false};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();dn()});['pointerup','pointerleave','pointercancel'].forEach(n=>btn.addEventListener(n,up));
 const kd=e=>{if(e.code==='Space'){e.preventDefault();e.stopPropagation();dn()}},ku=e=>{if(e.code==='Space'){e.stopPropagation();up()}};addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
 let last=performance.now();const stop=()=>{clearInterval(iv);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true)};
 const iv=setInterval(()=>{if(over)return;if(!ctx||!XO||XO.style.display==='none'){over=true;stop();return}const n=performance.now(),dt=Math.min(.06,(n-last)/1000);last=n;t+=dt;
  vy+=(held?2.4:-2.1)*dt;vy*=Math.pow(.12,dt);vy+=(Math.random()-.5)*.35*dt*(1+diff*2);y=clamp(y+vy*dt,0,1);if(y<=0||y>=1)vy=0;
  const c=.5+.28*Math.sin(t*fq+ph1)+.1*Math.sin(t*fq*2.3+ph2),inb=Math.abs(y-c)<bw/2;if(inb)ok+=dt;
  const b=$('smgHb'),m=$('smgHm');if(b){b.style.top=((1-(c+bw/2))*100)+'%';b.style.height=(bw*100)+'%'}if(m){m.style.top='calc('+((1-y)*100)+'% - 13px)';m.style.background=inb?'#9fffb0':'#ff9a8a'}
  const tt=$('smgHt');if(tt)tt.innerHTML=(inb?'🟢 Steady':'🔴 Shaky')+' · '+Math.max(0,secs-t).toFixed(1)+' s';
  if(t>=secs){over=true;stop();cb(ok/t)}},30)}
STEPF.hold=function(){
 const veh=!ctx.foot,txt=veh?pick(['A guard slides a mirror under your vehicle and walks around it slowly.','A guard raps the panels and listens for hollow places.']):pick(['A guard stands very close and watches your hands and your face.','A guard studies you in silence, waiting for you to fidget.']);
 holdGame({title:'',text:'<div>👮 '+txt+' <b>Stay calm.</b></div>',secs:7,diff:clamp(.2+ctx.t*.18+(ctx.sus>60?.15:0),.1,.9),noadv:false},sc=>{
  const r=sc>=.65?{v:1,rx:'You breathe slowly. He loses interest.',ds:-10,ss:-10}:sc>=.4?{v:0,rx:'You wobble, but you hold. He frowns.',ds:4,ss:4}:{v:-1,rx:'You tremble and shift. He notices.',ds:16,ss:18};apply(r,{});askQ()})};
STEPF.dogev=function(){
 holdGame({title:'',text:'<div>🐕 A handler leads a dog down the line. It slows beside your door. <b>Stay still.</b> Steady breathing keeps you from looking guilty.</div>',secs:6,diff:clamp(.3+ctx.t*.15,.2,.9)},sc=>{
  const r=sc>=.65?{v:1,rx:'The dog sniffs, then moves on. Your heart is pounding.',ds:-8,ss:-10}:sc>=.4?{v:0,rx:'The dog lingers, then the handler tugs it along.',ds:6,ss:6,}:{v:-1,rx:'The dog sits and stares at your door.',ds:18,ss:24};if(r.v<0)ctx.slip.dog=1;apply(r,{});askQ()})};
// ---- Slip it: wait for the distraction, then move on cue ----
STEPF.distract=function(){
 const D=pick(['A horn blares behind you.','Two drivers start shouting at the next booth.','A crate falls off a truck.','A child cries loudly in the next car.','The guard’s radio crackles with a loud call.','A dog barks across the lot.']),dis=!!gd_().dis,wait=1.6+Math.random()*(2.6),win=dis?1.3:.8,th=gd_().e;let t=0,ph=0,hit=false,over=false,cue=0;
 const hab={bag:'He always opens the bag first.',seat:'He always lifts the seats first.',comp:'He always checks the trunk first.'}[ctx.habit];
 xshow(head({})+'<div>'+th+' The guard is looking right at your vehicle. Wait for a distraction, then move <b>on the cue</b>. Too early and he sees you.</div><div class="pp">'+(S.b>0?'👀 You noticed: '+esc(ctx.foot?'He keeps patting the bag on your shoulder.':hab):'')+'</div><div id="smgDx" style="text-align:center;font:800 24px system-ui;padding:18px;border-radius:10px;margin:10px 0;background:#2a3b49">👀 WAIT...</div><button data-a="slip">🤫 Slip a Bible deeper</button><button data-a="x" style="background:#444">Do nothing</button>'+meter(ctx.stress));heat();
 const fin=(r)=>{over=true;clearInterval(iv);apply(r,{});askQ()};
 const iv=setInterval(()=>{if(over)return;if(!ctx||!XO||XO.style.display==='none'){over=true;clearInterval(iv);return}t+=.03;const e=$('smgDx');
  if(!cue&&t>=wait){cue=1;t=0;if(e){e.textContent='‼️ '+D;e.style.background='#8a5a1d'}}
  else if(cue&&t>=win){if(e){e.textContent='😬 Too slow';e.style.background='#5a1d1d'}fin({v:0,rx:'The moment passes. Nothing changes.',ds:2,ss:2})}},30);
 XH=a=>{if(over)return;if(a==='x'){fin({v:0,rx:'You keep still.',ds:-2,ss:0});return}if(a!=='slip')return;
  if(!cue)fin({v:-1,rx:'You moved while he was looking. “What are you doing?”',ds:18,ss:22});
  else{ctx.slip.d=1;if(ctx.habit&&!ctx.foot)ctx.slip.h=1;ae('stat','smug_slip',1);fin({v:1,rx:'While he looks away you slip a Bible deeper into the bags. He turns back and sees nothing.',ds:-6,ss:-12})}}};
// ---- other steps and surprises ----
STEPF.bribe=function(){const amt=Math.max(30,Math.round(FINE[ctx.t]*.12/10)*10);ask('<div>👮 “Some fees can make things go faster,” he says, rubbing two fingers together.</div><div class="rx">The believers you know say a bribe can open a door or close it for good.</div>',[['Politely decline',0,'He shrugs, a little colder.',6],['Pay $'+amt,0,'',0,()=>{if(wallet()<amt)return{v:-1,rx:'You do not have enough, and he notices.',ds:14,ss:16};pay(amt);if(Math.random()<.6){ctx.bm=.55;return{v:1,rx:'The note disappears. His voice softens.',ds:-8,ss:-18}}return{v:-1,rx:'He smiles coldly. “Now I must look closer.”',ds:26,ss:26}}],['Pretend you do not understand',0,'He waits, then waves it off.',4]],{papers:false,secs:8})};
STEPF.nerv=function(){ask('<div>🚨 A traveller two cars ahead is pulled out of line, pale and stammering. The guards look down the queue.</div>',[['Keep your eyes forward',1,'You wait. They take him inside.',-3],['Glance at him, then look away',0,'A guard notices you looking.',8],['Get out to help him',-1,'A guard shouts at you to get back in line.',20]],{papers:false,secs:6,after:()=>{ctx.em=Math.min(1.2,ctx.em*1.06)}})};
STEPF.recog=function(){ask('<div>👮 He looks up. “I know your face. Were you here recently?”</div>',[['Yes, I came through a while ago',1,'“Hm. I remember.” He relaxes a little.',-6],['No, never',-1,'He turns his screen. “Our records say otherwise.”',26],['I do not think so',0,'“You do not think so.” He keeps looking.',10]],{secs:7,papers:false})};
STEPF.handover=function(){const old=ctx.gd,nw=pick(GK.filter(k=>k!==old));ctx.gd=nw;ctx.rx='The shift changes. A different guard steps up to the booth and looks over your file.';ctx.log.push(0);ctx.q++;ctx.sus=clamp(ctx.sus+4,0,100);askQ()};
STEPF.super=function(){ask('<div>🎖️ A supervisor walks over and takes your file. “Stand up straight. Look at me.”</div>',[['Greet him politely and wait',1,'He reads and nods.',-4],['Look at the ground',0,'He tilts his head. “Why so nervous?”',8],['Start explaining before he asks',-1,'“I did not ask yet.”',16]],{papers:false,secs:6})};
STEPF.convoy=function(){ask('<div>🚛 Military trucks roll up and the guards wave your lane aside. The wait could be long.</div>',[['Wait calmly',1,'The convoy passes. You lost nothing.',-8],['Edge your vehicle forward',-1,'“Stay where you are!”',18],['Look for another lane',0,'You stay put. Nothing changes.',4]],{papers:false,secs:7})};
STEPF.power=function(){ask('<div>💡 The lights flicker and die. The booth is dark for a moment. The guard curses and fumbles for a torch.</div>',[['Stay exactly as you are',1,'The lights return. He did not notice a thing.',-8,()=>{ctx.em=Math.max(.7,ctx.em*.9)}],['Reach for your bag',-1,'The torch swings round. “Hands!”',22],['Say something to fill the silence',0,'He grunts. “Quiet.”',6]],{papers:false,secs:6})};
function sideRoom(){
 holdGame({title:'',noadv:true,text:'<div>🚪 “Come with me.” A guard walks you to a small room with a table and a single lamp. He leaves you alone for a minute. <b>Slow your breathing.</b></div>',secs:7,diff:.55},sc=>{
  const ok=sc>=.55;ctx.log.push(ok?1:-1);ctx.stress=clamp(ctx.stress+(ok?-26:10),0,100);ctx.sus=clamp(ctx.sus+(ok?-8:10),0,100);ctx.rx=ok?'The minute passes. Your hands steady.':'The camera in the corner watches you tremble.';if(ok)ae('stat','smug_room',1);askQ()})}
// ---- the decision: guard attention sets the chance of a search ----
const pOf=s=>1/(1+Math.exp(-(s-48)/9));
function grade(s){return s<15?['S','#9fffb0']:s<30?['A','#7be495']:s<48?['B','#f1c40f']:s<66?['C','#e67e22']:['D','#e74c3c']}
function recap(cb,res){
 const pf=ctx.perf,g=gd_(),gr=grade(ctx.sus),ans=pf.n?Math.round(pf.ok/pf.n*100):0,tips=[];
 if(pf.mn>pf.mo)tips.push('Study your cover card before the gate. You missed '+(pf.mn-pf.mo)+' fact'+(pf.mn-pf.mo===1?'':'s')+'.');
 if(ctx.perf.n&&pf.tt/pf.n>6)tips.push('Answer faster. Hesitation looks like guilt.');
 if(ctx.slip.dog)tips.push('The dog got to you. Practise a steady breath.');
 tips.push(g.tip);
 const h='<h3>'+g.e+' That guard was '+esc(g.n)+'</h3><div class="pp" style="text-align:center"><span style="font:900 40px system-ui;color:'+gr[1]+'">'+gr[0]+'</span><br>Guard attention <b>'+Math.round(ctx.sus)+'</b> / 100 · chance of a search was <b>'+Math.round(ctx.pS*100)+'%</b></div><div class="pp">Right answers: <b>'+pf.ok+' of '+pf.n+'</b> ('+ans+'%)'+(pf.mn?' · Memory: <b>'+pf.mo+' of '+pf.mn+'</b>':'')+'<br>'+res+'</div><div class="rx">💡 '+esc(tips[0])+'</div><button data-a="ok">Continue</button>';
 xshow(h);XH=()=>{endX();cb()}}
function decide(){
 clrT();const c=ctx.c,t=ctx.t,nm=ctx.nm,n=S.b,eff=clamp(ctx.sus*ctx.bm*Math.min(1.2,ctx.em)+(ctx.stress>=60?(ctx.stress-60)/4:0),0,100);
 ctx.sus=eff;ctx.pS=pOf(eff);heat();
 const beat=['👮 He looks at your papers for a long time...','👮 He looks at the screen. Then at you...','👮 He picks up his radio... and puts it down again...'];
 xshow('<h3>'+gd_().e+' '+esc(nm)+'</h3><div class="pp" style="text-align:center;font-size:16px">'+pick(beat)+'</div>'+meter(ctx.stress));
 setTimeout(()=>{if(!ctx)return;if(Math.random()<ctx.pS){search();return}
  if(ctx.perf.n&&ctx.perf.ok===ctx.perf.n)ae('stat','smug_calm',1);if(ctx.stress<25)ae('stat','smug_nerve',1);if(grade(eff)[0]==='S')ae('stat','smug_s',1);if(ctx.perf.mn>=2&&ctx.perf.mo===ctx.perf.mn)ae('stat','smug_mem',1);
  const gt=ctx.gate,close=ctx.pS>.4;recap(()=>{passed(c,nm,false,n,close,undefined,gt)},'Result: <b>Waved through.</b>')},1500)}
async function search(){
 const c=ctx.c,t=ctx.t,nm=ctx.nm,foot=ctx.foot,al=ctx.al,gt=ctx.gate,sl=foot?{bag:S.b,seat:0,comp:0}:{bag:S.pk.bag,seat:S.pk.seat,comp:S.pk.comp},ids=foot?['bag']:['bag','seat','comp'],L=[],lost={};
 const dog=Math.random()<(ctx.dp!==undefined?ctx.dp:(t>=3||al[0]==='crackdown'?1:.2)),NM={bag:'bag',seat:'seats',comp:'trunk and the underside'},hab=ctx.habit;
 S.hide=Date.now()+90000;S.srch=(S.srch||0)+1;
 const draw=()=>xshow('<h3>🔦 Searched at the border of '+esc(nm)+'</h3>'+(dog?'<div>🐕 A dog sniffs around the vehicle.</div>':'')+L.map(x=>'<div style="margin-top:4px">'+x+'</div>').join(''));
 L.push((ctx.rx?esc(ctx.rx)+' ':'')+'💂 “Step out. Open everything.”');draw();
 for(const k of ids){await sleep(1500);if(!ctx)return;const n=sl[k];let hit=false;
  if(n>0){let p=DET[k]*(.7+.6*n/CAP[k])*(1+S.su/200)*(1+(ctx.stress||0)/250)*(dog?DOGF[k]:1);if(S.cov>0&&k!=='comp')p*=.7;if(k===hab&&!foot)p*=1.5;if(ctx.slip.d&&(k==='bag'||k==='seat'))p*=.6;if(ctx.slip.dog&&dog)p*=1.3;hit=Math.random()<Math.min(.95,p)}
  if(hit){lost[k]=n;L.push('🔴 The '+NM[k]+': '+n+' Bible'+(n===1?'':'s')+' found.')}else L.push('🟢 The '+NM[k]+(n>0?': he looks through it and moves on.':': nothing but ordinary things.'));draw()}
 if(S.cov>0)S.cov--;
 await sleep(1200);if(!ctx)return;
 const tl=Object.keys(lost).reduce((a,k)=>a+lost[k],0),n0=S.b;
 recap(()=>{if(tl>0){loseBibles(lost,foot);caught(c,t,nm,tl,S.b>0,undefined,undefined,gt)}else{S.cl++;ae('stat','smug_close',1);passed(c,nm,false,n0,true,undefined,gt)}},tl>0?'Result: <b>'+tl+' Bible'+(tl===1?'':'s')+' found.</b>':'Result: <b>searched, and nothing found.</b>')}
// ---- Slip across at night: wait for the light to pass (open borders with no wall) ----
function quietGame(){
 const t=ctx.t,c=ctx.c,nm=ctx.nm,x=ctx.x,day=!(tod>=20||tod<5),nd=Math.min(.98,nightD(x,ctx.ev)*(day?1.35:1)),need=3+(nd>=.55?1:0)+(day?1:0),bw=ctx.ev.k==='power'&&!day?15:day?20:26;
 let bx=10,dir=1,done=0,spd=28+nd*70,life=0,over=false;
 xshow('<h3>'+(day?'☀️ Dashing across':'🌙 Slipping across')+' · '+esc(nm)+'</h3><div>'+(day?'A patrol walks the line in daylight. Tap <b>RUN</b> only while the patrol is far from you.':'A searchlight sweeps the border strip. Tap <b>RUN</b> only while the light is far from you.')+' Make '+need+' dashes. Difficulty: <b>'+ndLabel(nd)+'</b>.</div><div id="smgTr" style="position:relative;height:46px;background:#0d151c;border-radius:8px;margin:10px 0;overflow:hidden"><div id="smgBm" style="position:absolute;top:0;bottom:0;width:'+bw+'%;background:rgba(255,240,170,.55);left:0"></div><div style="position:absolute;left:50%;top:7px;font-size:24px;transform:translateX(-50%)">🚶</div></div><div id="smgDs">Dashes: 0 / '+need+'</div><button data-a="run">🏃 RUN</button><button data-a="x" style="background:#5a3a1d">↩ Turn back</button>');
 const iv=setInterval(()=>{if(over)return;if(!ctx||!XO||XO.style.display==='none'){clearInterval(iv);return}life+=.03;bx+=dir*spd*.03;if(bx>=100){bx=100;dir=-1}if(bx<=0){bx=0;dir=1}const bm=$('smgBm');if(bm)bm.style.left=(bx-bw/2)+'%';if(life>22){over=true;clearInterval(iv);spotted('You hesitated too long and a patrol caught you.')}},30);
 function spotted(why){const n=S.b;endX();loseBibles({bag:n},true);ae('stat','smug_spotted',1);caught(c,t,nm,n,false,1.5,why)}
 XH=a=>{if(over)return;if(a==='x'){over=true;clearInterval(iv);turnBack();return}
  if(a!=='run')return;if(Math.abs(bx-50)>=bw/2-1){done++;spd*=1.18;const d=$('smgDs');if(d)d.textContent='Dashes: '+done+' / '+need;if(done>=need){over=true;clearInterval(iv);endX();ae('stat','smug_quiet',1);passed(c,nm,false,S.b,false,day?'You slipped across while the patrol was looking elsewhere.':'You crossed unseen in the dark.')}}
  else{over=true;clearInterval(iv);spotted(day?'The patrol saw you in the open and caught you.':'The searchlight swept over you and a patrol caught you.')}}}
// ---- Over the wall: climb in rhythm, freeze when a searchlight crosses you ----
function climbGame(o){
 const c=o.c,t=o.t,nm=o.nm,x=o.x,day=!(tod>=20||tod<5),nd=clamp(o.nd*(day?1.4:1),.15,.97),H=[0,3,5,7.5][t]||5;
 let prog=0,last='',beamX=-20,dir=1,spd=26+nd*38,life=0,over=false,lit=false,beam=16+(1-nd)*8;const lim=day?20:30;ctx={climb:1};
 xshow('<h3>🧗 Over the wall · '+esc(nm)+'</h3><div>A '+Math.round(H)+' m wall. <b>Tap Left and Right hands in turn</b> to climb. When the searchlight is on you, <b>FREEZE</b> and do not tap. Reach the top before time runs out.'+(day?' <b>It is daylight. Guards will see you easily.</b>':'')+'</div><div id="smgCw" style="position:relative;height:120px;background:linear-gradient(#222c35,#3a4650);border-radius:8px;margin:10px 0;overflow:hidden"><div id="smgCl1" style="position:absolute;top:0;bottom:0;width:'+beam+'%;background:rgba(255,245,170,.45)"></div><div id="smgCm" style="position:absolute;left:50%;bottom:0;font-size:26px;transform:translateX(-50%)">🧗</div></div><div id="smgCs" style="font-weight:700">Climb 0%</div><div style="display:flex;gap:8px"><button data-a="L" style="text-align:center">◀ Left hand</button><button data-a="R" style="text-align:center">Right hand ▶</button></div><button data-a="x" style="background:#5a3a1d">Let go and climb down</button>');
 const kd=e=>{if(e.code==='ArrowLeft'||e.code==='KeyA'){e.preventDefault();e.stopPropagation();tap('L')}else if(e.code==='ArrowRight'||e.code==='KeyD'){e.preventDefault();e.stopPropagation();tap('R')}};addEventListener('keydown',kd,true);
 const stop=()=>{clearInterval(iv);removeEventListener('keydown',kd,true)};
 const spotted=why=>{over=true;stop();const n=S.b;endX();loseBibles({bag:n},true);ae('stat','smug_spotted',1);caught(c,t,nm,n,false,1.8,why)};
 function tap(h){if(over)return;if(lit)return spotted('You moved in the searchlight. A guard on the tower shouted and a patrol came running.');
  if(h===last){prog=Math.max(0,prog-7);const s=$('smgCs');if(s)s.textContent='Slipped! Alternate your hands.';last='';return}last=h;prog=Math.min(100,prog+(100/(14+t*2))*1.0+0);if(prog>=100){over=true;stop();endX();ae('stat','smug_wall',1);if(o.done)o.done();return}}
 const iv=setInterval(()=>{if(over)return;if(!XO||XO.style.display==='none'){over=true;stop();return}life+=.03;beamX+=dir*spd*.03;if(beamX>=120){dir=-1}if(beamX<=-20){dir=1}
  const l1=$('smgCl1');if(l1)l1.style.left=(beamX-beam/2)+'%';lit=Math.abs(beamX-50)<beam/2+3;const w=$('smgCw');if(w)w.style.outline=lit?'3px solid #ffe36b':'none';
  const s=$('smgCs');if(s&&!lit&&s.textContent.indexOf('Slipped')<0)s.textContent='Climb '+Math.round(prog)+'%  ·  '+Math.max(0,lim-life).toFixed(0)+' s';if(s&&lit)s.textContent='🔦 FREEZE!';
  const m=$('smgCm');if(m)m.style.bottom=Math.min(78,prog*.78)+'%';
  if(life>=lim){spotted('You ran out of time on the wall and the guards found you.')}},30);
 XH=a=>{if(over)return;if(a==='x'){over=true;stop();turnBack();return}if(a==='L'||a==='R')tap(a)};
}

const st135=document.createElement('style');st135.textContent='#smgX.warm #smgXc{animation:smgW 1.6s infinite}#smgX.hot #smgXc{animation:smgH .75s infinite}@keyframes smgW{50%{box-shadow:0 0 22px 2px rgba(240,170,40,.55)}}@keyframes smgH{50%{box-shadow:0 0 34px 6px rgba(240,60,50,.8)}}#smgXc .fa{display:flex;gap:6px;font-size:13px;margin-top:3px;align-items:baseline}';document.head.appendChild(st135);
addEventListener('keydown',e=>{if(xbusy&&e.code!=='Escape'&&!/^(F\d+|Tab)$/.test(e.code)&&!e.ctrlKey&&!e.metaKey)e.stopPropagation()},true);
addEventListener('keyup',e=>{if(xbusy)e.stopPropagation()},true);

function recX(r){if(!lastX)return;if(lastX.id==='green'){if(r==='p')ae('stat','smug_green',1);return}if(lastX.id==='arr')return;
 const h=S.x[lastX.id]=S.x[lastX.id]||{n:0,c:0};h.n++;if(r==='c')h.c++;ae('max','smug_xuniq',Object.keys(S.x).length);
 if(r==='p'){if(lastRk<.12)ae('stat','smug_lowx',1);if(lastRk>=.25)ae('stat','smug_hix',1);if(S.sel===lastX.id)ae('stat','smug_plan',1)}}
function passed(c,nm,skip,n,close,msg,gt){
 load();if(gt)openGate(gt,90000);GP.c=c;GP.until=Date.now()+300000;n=n||S.b;recX('p');S.tp++;S.st++;S.su=Math.min(100,S.su+6);ae('stat','smug_trip',1);ae('max','smug_streak',S.st);
 if(!S.cs.includes(c)){S.cs.push(c);ae('max','smug_ctry',S.cs.length)}
 let intro='';if(!S.tr[c]){S.tr[c]=1;roughPt(c);intro=' A local believer finds you quietly and teaches you a greeting (see MENU > My Ministry > Bible smuggling). A hidden church is not far: follow the amber arrow.';ae('max','smug_trust',1);jr('A local believer in '+nm+' offered to help me deliver Bibles')}
 jr('Crossed into '+nm+(lastX&&lastX.id!=='green'&&lastX.id!=='arr'?' at '+lastX.n:'')+' carrying '+n+' Bible'+(n===1?'':'s'));save();
 try{banner(msg?'SLIPPED ACROSS':close?'CLOSE CALL':'CHECKPOINT PASSED',esc(msg?msg+intro:close?'They went through your things and let you through.'+intro:'The guard waved you through.'+intro),6500)}catch(e){}
}
function caught(c,t,nm,n,partial,mult,why,gt){
 load();if(gt)gateBounce(gt,true);recX('c');S.st=0;S.cg++;S.su=Math.min(100,S.su+25);S.wt[c]=Date.now();S.hide=Date.now()+90000;ae('stat','smug_caught',1);const mode=police();let msg=(why?why+' ':'')+'The guards found '+n+' Bible'+(n===1?'':'s')+' and took '+(n===1?'it':'them')+'.'+(partial&&S.b>0?' The rest stayed hidden.':'');
 if(mode>=2){const f=Math.min(Math.round(FINE[t]*(mult||1)),wallet());pay(f);msg+=' Fine: $'+f+'.';if(t>=3||(mult>1&&t>=2)){let held=false;try{held=!!(window.gcJailGo&&gcJailGo(2,f,'Carrying banned Bibles'))}catch(e){}if(held)msg+=' You were held for a short while.'}else msg+=' You were warned and sent on your way.'}
 else msg+=' You were given a warning and sent on your way.';
 jr('Bibles were taken at the border of '+nm+' ('+n+' lost)');save();try{banner('BIBLES TAKEN',esc(msg),7000)}catch(e){}
}
// ---------- hidden churches ----------
const SAFE=new Map();let near=null;
const hh=s=>{let h=0;s=String(s);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const isSafe=p=>p&&p.home&&hh(p.hid)%9===0;
const bdist=(p,x,z)=>Math.hypot(Math.max(p.x0-x,0,x-p.x1),Math.max(p.z0-z,0,z-p.z1));
const active=()=>{load();const c=cc();return R[c]&&(S.tr[c]||0)>=1};
function mkLantern(p){const g=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.6,6),new THREE.MeshLambertMaterial({color:0x666a70}));pole.position.y=1.3;g.add(pole);
 const orb=new THREE.Mesh(new THREE.SphereGeometry(.24,10,10),new THREE.MeshBasicMaterial({color:0x9fd8ff}));orb.position.y=2.8;g.add(orb);const halo=new THREE.Mesh(new THREE.SphereGeometry(.55,10,10),new THREE.MeshBasicMaterial({color:0x7fc4ff,transparent:true,opacity:.25}));halo.position.y=2.8;g.add(halo);g.userData.h=halo;g.position.set(p.x0-.9,p.by!==undefined?p.by:gH(p.x0,p.z0),p.z0-.9);sc.add(g);return g}
function dropL(g){sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
const VIRT={};
function roughPt(c){load();let v=S.sp[c];if(v&&isFinite(v[0])&&isFinite(v[1]))return v;
 const q=pos(),x0=q.x,z0=q.z;let a=(hh(c+'a')%360)*Math.PI/180;const d=500+hh(c+'d')%600;
 for(let i=0;i<8;i++){const x=x0+Math.cos(a)*d,z=z0+Math.sin(a)*d;let w=false;try{w=typeof inWater==='function'&&inWater(x,z)}catch(e){}if(!w||i===7){v=toLL(x,z);break}a+=Math.PI/4}
 S.sp[c]=v;save();return v}
function lanternTick(){
 const seen=new Set();near=null;
 if(!window.HIN&&active()){const x=P.position.x,z=P.position.z;let bd=5,any=false;
  chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!isSafe(p))continue;if(Math.hypot((p.x0+p.x1)/2-x,(p.z0+p.z1)/2-z)>240)continue;any=true;seen.add(p);if(!SAFE.has(p))SAFE.set(p,mkLantern(p));const d=bdist(p,x,z);if(d<bd){bd=d;near=p}}});
  if(!any){const c=cc(),sp=roughPt(c);if(sp){const tx=lx(sp[1]),tz=lz(sp[0]);if(Math.hypot(tx-x,tz-z)<170){let v=VIRT[c];if(!v)v=VIRT[c]={hid:'v_'+c,home:1};v.x0=tx-1.5;v.x1=tx+1.5;v.z0=tz-1.5;v.z1=tz+1.5;v.by=gH(tx,tz);seen.add(v);let g=SAFE.get(v);if(!g){g=mkLantern(v);SAFE.set(v,g)}g.position.set(v.x0-.9,v.by,v.z0-.9);if(bdist(v,x,z)<5)near=v}}}}
 SAFE.forEach((g,p)=>{if(!seen.has(p)){dropL(g);SAFE.delete(p)}});
}
// the amber arrow: exact when a hidden church is near, vague when far, hidden for a while after a search
function target(){if(!active())return null;const x=pos().x,z=pos().z;let best=null,bd=1e12;
 chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!isSafe(p))continue;const d=Math.hypot((p.x0+p.x1)/2-x,(p.z0+p.z1)/2-z);if(d<bd){bd=d;best=p}}});
 if(best)return{x:(best.x0+best.x1)/2,z:(best.z0+best.z1)/2,d:bd};
 const sp=roughPt(cc());if(!sp)return null;const tx=lx(sp[1]),tz=lz(sp[0]);return{x:tx,z:tz,d:Math.hypot(tx-x,tz-z)}}
const ah=document.createElement('div');ah.id='smgArrow';ah.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 104px);z-index:6;background:#2a1d0aea;border:2px solid #ffb84a;border-radius:12px;padding:5px 10px;color:#fff;font:700 12px system-ui;align-items:center;gap:8px;max-width:min(330px,90vw)';
ah.innerHTML='<svg id="smgAr" width="30" height="30" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#ffb84a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><div style="min-width:0"><div>\uD83D\uDD6F\uFE0F Hidden church</div><div id="smgAd" style="font-weight:600;opacity:.9"></div></div><button id="smgAx" style="padding:4px 8px;font-weight:800">\u2715</button>';
document.body.appendChild(ah);const d3=new THREE.Vector3();
ah.querySelector('#smgAx').onclick=()=>{load();S.ar=0;save();ah.style.display='none';say('Arrow hidden. Turn it back on in MENU > My Ministry > Bible smuggling.')};
setInterval(()=>{try{load();if(!S.ar||window.HIN||paused||over||xbusy||S.b<=0||Date.now()<(S.hide||0)||!active()){ah.style.display='none';return}
 const T=target();if(!T){ah.style.display='none';return}const p=pos(),d=T.d;ah.style.display='flex';
 cam.getWorldDirection(d3);const h=Math.atan2(d3.x,d3.z),dx=T.x-p.x,dz=T.z-p.z,f=dx*Math.sin(h)+dz*Math.cos(h),r=-dx*Math.cos(h)+dz*Math.sin(h);let a=Math.atan2(r,f);
 a+=(d>600?.45:d>150?.17:0)*Math.sin(hh(cc())%97);const ar=$('smgAr');if(ar)ar.style.transform='rotate('+a+'rad)';
 $('smgAd').textContent=d>=1000?'about '+(d/1000).toFixed(1)+' km \u00B7 only a rough direction':d>=150?'about '+Math.max(100,Math.round(d/100)*100)+' m':Math.round(d)+' m \u00B7 look for the blue lantern'}catch(e){}},200);
setInterval(()=>{try{lanternTick()}catch(e){}},1000);
setInterval(()=>{const n=Date.now()/1000;SAFE.forEach(g=>{if(g.userData.h)g.userData.h.scale.setScalar(1+Math.sin(n*2.4)*.12)})},100);
const cool={};
function deliver(p){
 load();const c=cc();if(!R[c]||xbusy)return;
 if(S.b<=0){say('You have no Bibles with you. Buy some first (MENU > My Ministry > Bible smuggling).');return}
 const id=String(p.hid),now=Date.now();if(cool[id]&&now<cool[id]){say('They ask you to come back later, it is not safe right now.');return}
 if(S.su>=60&&Math.random()<(S.su-40)/100){cool[id]=now+180000;S.su=Math.max(0,S.su-8);save();try{banner('NOT NOW','Someone may be watching. The believers ask you to leave and come back later.',5000)}catch(e){}return}
 handoff(p,c)}
function handoff(p,c){
 const g=codeOf(c),nm=nameOf(c),id=String(p.hid),right=g[1],wrong=shuf(CODE.map(x=>x[1]).filter(x=>x!==right)).slice(0,2),opts=shuf([right].concat(wrong));
 const no=m=>{xshow('<h3>\uD83D\uDD6F\uFE0F '+esc(nm)+'</h3><div>'+m+'</div><button data-a="x">OK</button>');XH=()=>endX()};
 xshow('<h3>\uD83D\uDD6F\uFE0F A hidden church \u00B7 '+esc(nm)+'</h3><div>A door opens a crack. A quiet voice says:</div><div style="font-size:17px;margin:8px 0">\u201C'+esc(g[0])+'\u201D</div><div>How do you answer? <small style="display:inline;opacity:.7">(your greeting is in your smuggling panel)</small></div>'+opts.map((x,i)=>'<button data-a="'+i+'">'+esc(x)+'</button>').join('')+'<button data-a="x" style="background:#444">Walk away</button>');
 XH=a=>{if(a==='x'){endX();return}if(opts[+a]===right){lookout(p,c)}else{cool[id]=Date.now()+180000;S.su=Math.min(100,S.su+5);save();no('The door closes. \u201CNot now.\u201D They ask you to leave quietly and come back in a few minutes.')}}}
function lookout(p,c){
 let green=false,t=0,wait=1.5+Math.random()*2.5,life=0;const id=String(p.hid);
 xshow('<h3>\uD83D\uDD6F\uFE0F The door opens wider</h3><div>\u201CYes, you are the one. Wait. A lookout is watching the street. Hand it over only when the light says it is clear.\u201D</div><div id="smgLk" style="text-align:center;font:800 26px system-ui;padding:14px;border-radius:10px;margin:10px 0;background:#5a1d1d">\uD83D\uDD34 WAIT</div><button data-a="go">\uD83D\uDCD6 Hand over the Bibles</button><button data-a="x" style="background:#444">Walk away</button>');
 const stop=()=>clearInterval(iv),paint=()=>{const e=$('smgLk');if(e){e.textContent=green?'\uD83D\uDFE2 CLEAR':'\uD83D\uDD34 WAIT';e.style.background=green?'#1d5a2d':'#5a1d1d'}};
 const iv=setInterval(()=>{if(!XO||XO.style.display==='none'||!xbusy){stop();return}life+=.2;t+=.2;
  if(t>=wait){green=!green;t=0;wait=green?1.6+Math.random()*1.2:1.5+Math.random()*3;paint()}
  if(life>25){stop();cool[id]=Date.now()+60000;xshow('<h3>\uD83D\uDD6F\uFE0F Too many eyes</h3><div>The lookout shakes his head: too many people on the street. Come back later.</div><button data-a="x">OK</button>');XH=()=>endX()}},200);
 XH=a=>{if(a==='x'){stop();endX();return}if(a!=='go')return;stop();
  if(green){endX();ae('stat','smug_code',1);doDeliver(p)}
  else{cool[id]=Date.now()+150000;S.su=Math.min(100,S.su+8);save();xshow('<h3>\uD83D\uDD6F\uFE0F Too soon!</h3><div>A neighbor glanced your way. The believers hurry you out and ask you to come back in a few minutes.</div><button data-a="x">OK</button>');XH=()=>endX()}}}
function doDeliver(p){
 load();const c=cc(),nm=nameOf(c);if(!R[c]||S.b<=0)return;
 const id=String(p.hid),now=Date.now();
 const L=lvl(S.tr[c]||0),n=Math.min(S.b,20+10*L);let r=n;for(const q of ['bag','seat','comp']){const t=Math.min(r,S.pk[q]);S.pk[q]-=t;r-=t}sync();S.d[c]=(S.d[c]||0)+n;cool[id]=now+480000;
 const before=lvl(S.tr[c]||0);S.tr[c]=(S.tr[c]||0)+Math.max(1,Math.round(n/10));const after=lvl(S.tr[c]);S.su=Math.max(0,S.su-4);
 ae('stat','smug_deliver',n);ae('stat','smug_visit',1);jr('Delivered '+n+' Bible'+(n===1?'':'s')+' to a hidden church in '+nm);
 if(after>before){ae('max','smug_trust',after);jr('Trust with believers in '+nm+' grew to level '+after)}
 if(!S.pr[c]){S.pr[c]=1;try{if(window.gcAddPrayer)gcAddPrayer('Believers in '+nm,'','safety and courage for the church in '+nm,'Word came back that the church there is meeting safely and growing.',true)}catch(e){}}
 save();try{gcSfx('fanfare')}catch(e){}
 const LET=['“Thank you. We read it together by candlelight, and everyone wept.”','“You brought more than paper. You brought hope. We are praying for you.”','“Each page will pass through many hands. God bless you for coming.”','“We were afraid no one remembered us. Now we know we are not alone.”'];
 try{banner('BIBLES DELIVERED',esc(n+' delivered. '+LET[Math.floor(Math.random()*LET.length)]+(after>before?' Trust level '+after+'.':'')),7000)}catch(e){}
 if(pop.style.display==='flex')render()
}
// ---------- button + E key ----------
const bt=document.createElement('button');bt.id='smgBtn';bt.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 306px);z-index:5;background:#1d5a8a;color:#fff;border:2px solid #fff;border-radius:9px;padding:10px 12px;font-weight:800;font-size:13px';document.getElementById('actStack').appendChild(bt);
bt.onclick=()=>{if(near)deliver(near)};
setInterval(()=>{let t='';if(near&&!paused&&!over&&!drv&&!window.HIN){load();t=S.b>0?'\uD83D\uDD6F\uFE0F DELIVER BIBLES ('+S.b+') \u00B7 E':'\uD83D\uDD6F\uFE0F HIDDEN CHURCH \u00B7 no Bibles'}bt.style.display=t?'block':'none';if(t&&bt.textContent!==t)bt.textContent=t},300);
const old=window.cpInteract;window.cpInteract=function(){if(near&&!paused&&!over&&!drv&&!window.HIN&&!window.gcOnShift?.()){deliver(near);return true}return old?old():false};
// ---------- watch the country ----------
setInterval(()=>{try{if(typeof paused!=='undefined'&&paused)return;load();const c=cc();if(!c)return;if(!R[c]){const q=pos(),ll=toLL(q.x,q.z);ring.push(ll);if(ring.length>8)ring.shift()}if(c!==S.last){const prev=S.last;S.last=c;save();const bk=(R[c]&&!R[prev]&&ring.length)?ring[0]:null;if(R[c])ring.length=0;onEnter(c,prev,bk)}}catch(e){}},1000);
setInterval(()=>{try{load();if(S.su>0){S.su=Math.max(0,S.su-3);save()}}catch(e){}},60000);
// ---------- panel ----------
const pop=document.createElement('div');pop.id='smgPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(480px,100%)"><h2>\uD83D\uDCD6 Bible smuggling <button class="x" data-x>Close</button></h2><div id="smgBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#smgPop .sr{background:#1f2a33;border-radius:10px;padding:9px 11px;margin:7px 0;font-size:13px;line-height:1.45}#smgPop .sr button{margin:4px 4px 0 0}#smgPop .on{outline:2px solid #ffd447}#smgPop small{opacity:.78;display:block}#smgPop .dim{opacity:.5}#smgPop .xr{display:block;width:100%;text-align:left;margin:7px 0;padding:10px;border-radius:10px;border:2px solid #fff;background:#1d3a52;color:#fff;font:600 13px system-ui}#smgPop .xr small{opacity:.8}#smgPop .gg{height:8px;background:#0d151c;border-radius:5px;overflow:hidden;margin:6px 0 3px}#smgPop .gg i{display:block;height:100%}#smgPop .bd{font-size:12px}#smgPop .xbk{margin-bottom:4px}#smgPop select{padding:8px;border-radius:8px;background:#0f1a24;color:#fff;border:2px solid #8fb4d1;font:600 13px system-ui;margin-bottom:6px}#smgPop .fa{display:flex;gap:6px;font-size:13px;margin-top:4px;align-items:baseline}';document.head.appendChild(css);
function nearBuy(){const x=P.position.x,z=P.position.z;let ok=false;chunks.forEach(ch=>{if(ok)return;for(const p of ch.polys||[]){if(!p.bk||!BUYIN.has(p.bk))continue;if(bdist(p,x,z)<14){ok=true;break}}});return ok}
const cap=()=>CAP[S.m];
// ---------- v134: the crossing planner (in the Bible smuggling panel) ----------
const UI={v:'main',f:'',s:'near',id:'',m:8};let lastV='';
const myLL=()=>{const q=pos();return toLL(q.x,q.z)};
function dKm(m){return m<950?Math.max(10,Math.round(m/10)*10)+' m':m<9950?(m/1000).toFixed(1)+' km':Math.round(m/1000).toLocaleString()+' km'}
const gauge=v=>'<div class="gg"><i style="width:'+Math.min(100,Math.round(v/.6*100))+'%;background:'+rk(v)[3]+'"></i></div>';
const badge=(x,v)=>{const r=rk(v);return r[2]+' <b>'+r[1]+'</b> · about '+bandTxt(x,v)};
function renderXL(){
 const ll=myLL(),all=XC.map(x=>({x,r:riskOf(x),d:hav(ll[0],ll[1],x.la,x.lo)})),ctrs=[...new Set(XC.map(x=>x.c))].sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));
 const L=all.filter(o=>!UI.f||o.x.c===UI.f),safest=L.slice().sort((a,b)=>a.r.loss-b.r.loss||a.d-b.d)[0];
 L.sort(UI.s==='safe'?(a,b)=>a.r.loss-b.r.loss||a.d-b.d:(a,b)=>a.d-b.d);
 let h='<button data-xb="1" class="xbk">← Back</button><div class="sr"><b>📍 Border crossings</b><small>Where you cross matters. Every crossing has its own guards, equipment and traffic, so the same Bibles can be fairly safe at one gate and a gamble at another. Ratings assume you carry '+(S.b>0?S.b+' Bibles':'20 Bibles (you carry none right now)')+'. Positions are approximate. Believers you know make the numbers sharper.</small></div>';
 h+='<div class="sr">Show <select data-xf="1"><option value="">All countries</option>'+ctrs.map(c=>'<option value="'+c+'"'+(UI.f===c?' selected':'')+'>'+esc(nameOf(c))+'</option>').join('')+'</select><br><button data-xs="near" class="'+(UI.s==='near'?'on':'')+'">Nearest first</button><button data-xs="safe" class="'+(UI.s==='safe'?'on':'')+'">Safest first</button><small>🟢 low · 🟡 moderate · 🟠 high · 🔴 extreme: the chance of losing Bibles at the gate</small></div>';
 if(safest)h+='<button class="xr" data-xi="'+safest.x.id+'">⭐ Safest'+(UI.f?' in '+esc(nameOf(UI.f)):' anywhere')+' today: <b>'+esc(safest.x.n)+'</b><small>'+esc(nameOf(safest.x.c))+' · '+dKm(safest.d)+' away</small><span class="bd">'+badge(safest.x,safest.r.loss)+'</span></button>';
 L.slice(0,UI.m).forEach(o=>{const x=o.x,ty=XTY[x.ty];h+='<button class="xr" data-xi="'+x.id+'">'+ty[0]+' <b>'+esc(x.n)+'</b>'+(S.sel===x.id?' 📍':'')+'<small>'+esc(nameOf(x.c))+' · '+(x.fr?'from '+esc(x.fr)+' · ':'')+ty[1]+' · '+dKm(o.d)+' away</small>'+gauge(o.r.loss)+'<span class="bd">'+badge(x,o.r.loss)+'</span></button>'});
 if(L.length>UI.m)h+='<button data-xm="1">Show more ('+(L.length-UI.m)+')</button>';
 $('smgBody').innerHTML=h}
function renderXD(){
 const x=XC.find(q=>q.id===UI.id);if(!x){UI.v='xl';return renderXL()}
 const r=riskOf(x),ll=myLL(),d=hav(ll[0],ll[1],x.la,x.lo),ty=XTY[x.ty],L=lvl(S.tr[x.c]||0),cat=rk(r.loss),H=S.x[x.id],dk=dayKey();S.rdy=S.rdy||{};
 if(S.rdy[x.id]!==dk){S.rdy[x.id]=dk;ae('stat','smug_risk',1);save()}
 const row=(a,b)=>'<div class="fa"><span style="flex:1">'+a+'</span><b>'+b+'</b></div>';
 let h='<button data-xb="1" class="xbk">← All crossings</button><div class="sr"><b>'+ty[0]+' '+esc(x.n)+'</b>'+(S.sel===x.id?' 📍':'')+'<small>'+esc(nameOf(x.c))+' · '+(x.fr?'from '+esc(x.fr)+' · ':'')+ty[1]+' · '+dKm(d)+' away</small></div>';
 h+='<div class="sr on" style="outline-color:'+cat[3]+'"><div style="font-size:18px">'+cat[2]+' <b>'+cat[1]+' RISK</b></div>'+gauge(r.loss)+'<small>About <b>'+bandTxt(x,r.loss)+'</b> chance of losing Bibles at this gate, assuming '+(S.b>0?S.b+' Bibles':'20 Bibles')+'.</small></div>';
 h+='<div class="sr">'+row('Chance of a search',bandTxt(x,r.ch))+row('If searched: chance something is found',bandTxt(x,r.pf))+row('Bibles you could expect to lose','about '+Math.round(r.exp)+' of '+r.n)+row('If caught',esc(consq(x.t)))+row('Night dash',r.nd===null?'Not possible here':ndLabel(r.nd)+(known(x)?'':' (estimate)'))+row('How sure these numbers are',['Rough guess','Rough guess','Fair','Fair','Good','Sharp'][L])+(L<1?'<small>You do not know any believers in '+esc(nameOf(x.c))+' yet. Get across a border with Bibles and a local believer will find you, and the numbers (and today\u2019s guard mood) will sharpen.</small>':'')+'</div>';
 h+='<div class="sr"><b>Today at this crossing</b>'+(known(x)?'<small>'+esc(r.al[1])+'.'+(r.ev.k!=='none'?' '+r.ev.i+' '+esc(r.ev.t):'')+'</small>':'<small>Unknown. Believers in '+esc(nameOf(x.c))+' can tell you what the guards are like each day.</small>')+'</div>';
 const F=r.F.filter(f=>f.v&&f.tx);h+='<div class="sr"><b>Why this rating</b>'+F.map(f=>'<div class="fa"><span>'+f.i+'</span><span style="flex:1">'+esc(f.tx)+'</span><b style="color:'+(f.m>1.05?'#ff8a7a':f.m<.95?'#7be495':'#ccc')+'">'+(f.m>1.05?'▲ riskier':f.m<.95?'▼ safer':'●')+'</b></div>').join('')+'</div>';
 const tips=[];if(!S.comp)tips.push('A hidden compartment ($'+COMP_COST+') makes Bibles much harder to find at any gate.');if(S.cov<=0)tips.push('Cover items ($'+COVER+') make bags and seats harder to search.');if(r.n>=40)tips.push('A smaller load draws less attention. Several trips can be safer than one big one.');if(S.su>=40)tips.push('Your suspicion is high. Wait for it to fade, or cross somewhere quiet.');{const ps=phoneScan();if(ps.risky)tips.push('Your phone shows '+ps.risky+' risky item'+(ps.risky===1?'':'s')+'. Hide them in Phone clean-up.')}tips.push('Study your cover story card. A correct, quick story can cut the risk close to zero.');
 if(tips.length)h+='<div class="sr"><b>Ways to lower the risk</b>'+tips.map(t=>'<small>• '+esc(t)+'</small>').join('')+'</div>';
 const alts=XC.filter(q=>q.c===x.c&&q.id!==x.id).map(q=>({q,r:riskOf(q),d:hav(ll[0],ll[1],q.la,q.lo)})).filter(o=>o.r.loss<r.loss-.03).sort((a,b)=>a.r.loss-b.r.loss).slice(0,2);
 if(alts.length)h+='<div class="sr"><b>Safer ways into '+esc(nameOf(x.c))+'</b>'+alts.map(o=>'<button class="xr" data-xi="'+o.q.id+'">'+XTY[o.q.ty][0]+' <b>'+esc(o.q.n)+'</b><small>'+dKm(o.d)+' away</small><span class="bd">'+badge(o.q,o.r.loss)+'</span></button>').join('')+'</div>';
 if(H)h+='<div class="sr">You have crossed here <b>'+H.n+'</b> time'+(H.n===1?'':'s')+(H.c?' and been caught <b>'+H.c+'</b>':'')+'.</div>';
 h+='<button data-xgo="'+x.id+'">🧭 Guide me there (GPS)</button> <button data-xtp="'+x.id+'">🚀 Travel there now</button> <button data-xpl="'+x.id+'" class="'+(S.sel===x.id?'on':'')+'">'+(S.sel===x.id?'✖ Cancel my plan to cross here':'📍 Plan to cross here')+'</button><small style="margin-top:6px">A planned crossing steadies your nerves at the gate. Going there puts you on the border itself.</small>';
 $('smgBody').innerHTML=h}
function planBtn(){let n=null,b=1e12;const ll=myLL();for(const x of XC){const d=hav(ll[0],ll[1],x.la,x.lo);if(d<b){b=d;n=x}}
 const pl=S.sel?XC.find(q=>q.id===S.sel):null;
 return'<div class="sr"><button data-xo="1" style="width:100%;text-align:left;font-weight:800">📍 Find a crossing · risk check<small>See every border crossing with a risk rating, go there, and plan your route.'+(n?' Nearest to you: '+esc(n.n)+' ('+esc(nameOf(n.c))+', '+dKm(b)+'), '+rk(riskOf(n).loss)[2]+' '+rk(riskOf(n).loss)[1]+'.':'')+'</small></button>'+(pl?'<small>📍 Planned crossing: <b>'+esc(pl.n)+'</b> ('+esc(nameOf(pl.c))+')</small>':'')+'<button data-nt="1">Checkpoint timers: '+(S.nt?'on':'off')+'</button><small>Timers add pressure to guard questions. Turn them off if you want to take your time.</small></div>'}
function render(){load();if(UI.v==='xl')renderXL();else if(UI.v==='xd')renderXD();else renderMain();const k=UI.v+UI.id;if(k!==lastV){lastV=k;const pc=pop.querySelector('.popCard');if(pc)pc.scrollTop=0}}
function renderMain(){
 load();const c=cc(),inR=R[c],can=nearBuy(),pr=Math.round(PRICE*(window.gcFuelMul?(.7+.3*gcFuelMul()):1)),st=STORY[S.cv];
 let h=guideCard();
 h+=planBtn();
 h+='<div class="sr">Carrying <b>'+S.b+'</b> Bible'+(S.b===1?'':'s')+' · Wallet <b>$'+wallet().toLocaleString()+'</b><br>Suspicion: <b>'+Math.round(S.su)+'</b> / 100 <small>It rises when you cross borders and are caught, and fades with time. Higher suspicion means more searches.</small></div>';
 h+='<div class="sr"><b>Where you are:</b> '+(inR?esc(inR[1])+' · '+['','low','high','very high'][inR[0]]+' risk<small>'+esc(NOTE[inR[0]])+'</small>'+((S.tr[c]||0)>=1?'<small>Believers say: '+esc(alertOf(c)[1].toLowerCase())+'.</small>':''):(c?esc(c.toUpperCase())+' · Bibles are not restricted here':'Unknown'))+'</div>';
 h+=prepCards();
 h+='<div class="sr"><b>Buy Bibles</b> ($'+pr+' each, they go into the place marked below)'+(can?'':'<small>Walk to a church, library, community centre or shop to buy Bibles.</small>')+'<br>'+[1,5,20].map(n=>'<button data-buy="'+n+'"'+(can?'':' class="dim"')+'>+'+n+' · $'+(n*pr)+'</button>').join('')+'</div>';
 h+='<div class="sr"><b>Pack your Bibles</b><small>Each hiding place is searched on its own, so spreading them out can save some if one is found. A fuller place is easier to find.</small>'+Object.keys(CAP).map(m=>{const lock=m==='comp'&&!S.comp,n=S.pk[m],to=S.m;return'<div style="margin-top:6px"><button data-m="'+m+'" class="'+(S.m===m?'on':'')+'">'+MNAME[m]+' · '+n+' / '+CAP[m]+(lock?' · $'+COMP_COST:'')+(S.m===m?' · buying goes here':'')+'</button>'+(n>0&&to!==m&&Math.min(n,CAP[to]-S.pk[to])>0?'<button data-mv="'+m+'">Move '+Math.min(n,CAP[to]-S.pk[to])+' to '+MNAME[to].toLowerCase()+'</button>':'')+'<small>'+MNOTE[m]+'</small></div>'}).join('')+'<small style="margin-top:6px">On foot, everything counts as carried in a bag.</small></div>';
 h+='<div class="sr"><b>Reason for your trip</b><small>Your visa papers say this, and guards ask about it. Answer the way your papers say.</small>'+Object.keys(STORY).map(k=>'<button data-cv="'+k+'" class="'+(S.cv===k?'on':'')+'">'+STORY[k].e+' '+esc(STORY[k].n)+'</button>').join('')+'<small>'+esc(st.paper)+'</small></div>';
 h+='<div class="sr"><b>Cover items</b> · '+S.cov+' left<small>Clothes, snacks and souvenirs packed over your bag and seats make them harder to search. One set lasts 3 searches.</small><button data-cov="1">Pack a set · $'+COVER+'</button><button data-ar="1" class="'+(S.ar?'on':'')+'">Amber arrow to hidden churches: '+(S.ar?'on':'off')+'</button></div>';
 const cl=Object.keys(S.tr);h+='<div class="sr"><b>Believers you know</b>'+(cl.length?cl.map(k=>{const g=codeOf(k);return'<div style="margin-top:4px">'+esc(nameOf(k))+' · trust level <b>'+lvl(S.tr[k])+'</b> of 5 · '+(S.d[k]||0)+' Bibles delivered<small>Greeting: when they say \u201C'+esc(g[0])+'\u201D, answer \u201C'+esc(g[1])+'\u201D</small></div>'}).join(''):'<small>None yet. Get across a border with Bibles and a local believer will find you.</small>')+'<small>Once you know believers in a country, an amber arrow points toward a hidden church while you carry Bibles. It stays vague until you are close and hides for a while after a search. Hidden churches show as blue lanterns.</small></div>';
 h+='<div class="sr">Crossings: <b>'+S.tp+'</b> · Close calls: <b>'+S.cl+'</b> · Bibles taken: <b>'+S.cg+'</b></div>';
 $('smgBody').innerHTML=h}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}load();if(guideClick(e))return;
 if(e.target.closest('[data-xo]')){UI.v='xl';UI.m=8;render();return}
 if(e.target.closest('[data-xb]')){UI.v=UI.v==='xd'?'xl':'main';render();return}
 const xs=e.target.closest('[data-xs]');if(xs){UI.s=xs.dataset.xs;render();return}
 const xi=e.target.closest('[data-xi]');if(xi){UI.id=xi.dataset.xi;UI.v='xd';render();return}
 if(e.target.closest('[data-xm]')){UI.m+=8;render();return}
 const xg=e.target.closest('[data-xgo]');if(xg){const x=XC.find(q=>q.id===xg.dataset.xgo);if(x&&window.gcGpsTo){const g=window.gcGateFor&&gcGateFor(x.id)||[x.la,x.lo];window.gcGpsTo(g[0],g[1],x.n);pop.style.display='none'}return}
 const xt=e.target.closest('[data-xtp]');if(xt){const x=XC.find(q=>q.id===xt.dataset.xtp);if(x&&typeof teleport==='function'&&window.confirm('Travel to '+x.n+' now? You will arrive about 250 m before the gate, on the outside.')){pop.style.display='none';const cn=CEN[x.c]||[x.la,x.lo],dl=x.la-cn[0],dn=(x.lo-cn[1])*Math.cos(x.la*DEG_),m=Math.hypot(dl,dn)||1;teleport(x.la+dl/m*250/111320,x.lo+dn/m*250/(111320*Math.cos(x.la*DEG_)))}return}
 const xp=e.target.closest('[data-xpl]');if(xp){const id=xp.dataset.xpl,x=XC.find(q=>q.id===id);if(S.sel===id){S.sel=''}else{S.sel=id;if(x)jr('Planned to cross at '+x.n+' ('+nameOf(x.c)+')')}save();render();return}
 if(e.target.closest('[data-nt]')){S.nt=S.nt?0:1;save();render();return}
 const b=e.target.closest('[data-buy]');if(b){if(!nearBuy()){say('Walk to a church, library, community centre or shop first');return}const n=+b.dataset.buy,pr=Math.round(PRICE*(window.gcFuelMul?(.7+.3*gcFuelMul()):1)),tot=n*pr;if(S.m==='comp'&&!S.comp){say('Build the hidden compartment first');return}if(S.pk[S.m]+n>CAP[S.m]){say(MNAME[S.m]+' holds '+(CAP[S.m]-S.pk[S.m])+' more. Pick another place.');return}if(wallet()<tot){say('That costs $'+tot+' and you have $'+wallet());return}pay(tot);S.pk[S.m]+=n;sync();S.bt+=n;ae('stat','smug_buy',n);save();try{gcSfx('cash')}catch(er){}render();return}
 const m=e.target.closest('[data-m]');if(m){const k=m.dataset.m;if(k==='comp'&&!S.comp){if(wallet()<COMP_COST){say('A hidden compartment costs $'+COMP_COST);return}if(!window.confirm('Install a hidden compartment for $'+COMP_COST+'?'))return;pay(COMP_COST);S.comp=1;ae('stat','smug_comp',1);jr('Had a hidden compartment built into my vehicle')}S.m=k;save();render();return}
 const mv=e.target.closest('[data-mv]');if(mv){const f=mv.dataset.mv,t=S.m,k=Math.min(S.pk[f],CAP[t]-S.pk[t]);if(f===t||k<=0)return;if(t==='comp'&&!S.comp){say('Build the hidden compartment first');return}S.pk[f]-=k;S.pk[t]+=k;sync();save();render();return}
 const cv=e.target.closest('[data-cv]');if(cv){S.cv=cv.dataset.cv;save();render();return}
 if(e.target.closest('[data-cov]')){if(S.cov>=9){say('You already have plenty of cover items');return}if(wallet()<COVER){say('A set costs $'+COVER);return}pay(COVER);S.cov=Math.min(9,S.cov+3);save();try{gcSfx('cash')}catch(er){}render();return}
 if(e.target.closest('[data-ar]')){S.ar=S.ar?0:1;save();render()}});
pop.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.xf){UI.f=e.target.value;UI.m=8;render()}});
addEventListener('keydown',e=>{if(e.code==='Escape')pop.style.display='none'});
window.gcSmuggle=()=>{load();UI.v='main';render();pop.style.display='flex'};
window.gcSmugCross=()=>{load();UI.v='xl';UI.m=8;render();pop.style.display='flex'};
window.gcSmugNews=c=>{load();if(!R[c])return'';const t=R[c][0],L=lvl(S.tr[c]||0);return'<div class="nw1">\uD83D\uDD6F\uFE0F Church under pressure: <b style="display:inline">'+esc(R[c][1])+'</b><br>'+esc(NOTE[t])+(L?' You know believers here (trust level '+L+'). They say: '+esc(alertOf(c)[1].toLowerCase())+'.':'')+'</div>'};
// ---------- v135: BORDER WALLS AND GATES ----------
// Real land borders of the restricted countries are loaded from OpenStreetMap (Overpass, 0.05 degree tiles, cached) and built as solid walls near you:
// a fence (strictness 1), a tall wall with towers (2) or a concrete wall with wire and searchlights (3). Walls block people and vehicles (they are added to the game's
// collision grid). The only ways across are the GATES: one wherever a major road crosses the border, plus the named crossings of the planner snapped onto the border.
// A gate has a barrier. Come up from the outside and the checkpoint starts; pass it and the barrier lifts. Planes fly over (radar), teleporting is an arrival checkpoint,
// and at night you can climb the wall (skill game). Without map data nothing is built and the old open-border rules apply.
const RB={kp:[37.6,124.2,43.1,130.8],af:[29.3,60.4,38.6,75.1],so:[-1.8,40.9,12.1,51.5],ly:[19.4,9.3,33.3,25.2],ye:[12,42.4,19.1,54.6],er:[12.3,36.4,18.1,43.2],ir:[24.9,43.9,39.9,63.4],sa:[16.3,34.4,32.3,55.7],mv:[-.8,72.5,7.2,73.9],tm:[35.1,52.4,42.9,66.8],sy:[32.2,35.6,37.4,42.5],iq:[28.9,38.7,37.5,48.7],sd:[8.5,21.7,23.3,38.7],mr:[14.6,-17.2,27.4,-4.7],dz:[18.9,-8.8,37.2,12.1],uz:[37.1,55.9,45.7,73.2],tj:[36.6,67.3,41.1,75.2],cn:[17.9,73.4,53.6,134.9],la:[13.8,100,22.6,107.8],mm:[9.5,92.1,28.6,101.2],bt:[26.6,88.7,28.4,92.2],bn:[3.9,114,5.1,115.4],pk:[23.6,60.8,37.1,77.9],vn:[8.3,102,23.4,109.6],cu:[19.7,-85.1,23.3,-74],eg:[21.9,24.6,31.7,36.9],ma:[27.6,-13.3,35.9,-.9],az:[38.3,44.7,41.9,50.4],np:[26.3,79.9,30.5,88.3],kz:[40.5,46.4,55.5,87.5],by:[51.2,23.1,56.2,32.9]};
const CEN={};for(const k in RB){const b=RB[k];CEN[k]=[(b[0]+b[2])/2,(b[1]+b[3])/2]}
const TD=.05,WH=[0,3.2,5,7.5],TWD=[0,0,520,260],BR=1800,PCS=12;
const BW={ways:new Map(),tiles:new Map(),roads:[],defs:[],gates:[],polys:[],segs:[],towers:[],gi:0,ep:-1,cx:1e9,cz:1e9,dirty:0,busy:0,grp:null,im:null,ic:null,lastFetch:0,auto:new Map(),n:0,err:''};
const W_=(la,lo)=>[lx(lo),lz(la)];
const codesNear=(la,lo,pad)=>Object.keys(RB).filter(k=>la>=RB[k][0]-pad&&la<=RB[k][2]+pad&&lo>=RB[k][1]-pad&&lo<=RB[k][3]+pad);
async function bwQuery(key,q){
 let c=null;try{c=await cGet(key)}catch(e){}if(c)return c;
 let els=null;
 try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),20000);try{const r=await fetch(OVERPASS_PROXY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q}),signal:ac.signal});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();if(j.error)throw new Error(String(j.error));els=j.elements||[]}finally{clearTimeout(to)}}
 catch(e){if(typeof directFetch==='function')els=await directFetch(q);else throw e}
 try{cPut(key,els)}catch(e){}return els}
function addWay(el,C){
 const pts=el.geometry.filter(p=>p&&isFinite(p.lat)&&isFinite(p.lon)).map(p=>[p.lat,p.lon]);if(pts.length<2)return;
 let w=BW.ways.get(el.id);if(!w){w={id:el.id,pts,cs:[]};BW.ways.set(el.id,w)}if(w.cs.indexOf(C)<0)w.cs.push(C)}
async function bwTile(ti,tj,codes){
 const key=ti+'/'+tj,rec={st:'busy',at:Date.now(),f:(BW.tiles.get(key)||{}).f||0};BW.tiles.set(key,rec);BW.busy++;
 try{const s=ti*TD,w=tj*TD,n=s+TD,e=w+TD,bb=[s,w,n,e].map(v=>v.toFixed(5)).join(',');let any=0;
  for(const C of codes){const els=await bwQuery('bw1/'+key+'/'+C,'[out:json][timeout:20][bbox:'+bb+'];rel["boundary"="administrative"]["admin_level"="2"]["ISO3166-1:alpha2"="'+C.toUpperCase()+'"];way(r)('+bb+')["maritime"!="yes"];out geom;');
   for(const el of els)if(el.type==='way'&&Array.isArray(el.geometry)&&el.geometry.length>1){addWay(el,C);any++}}
  if(any){const els=await bwQuery('bw1r/'+key,'[out:json][timeout:20][bbox:'+bb+'];way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"];out geom;');
   for(const el of els)if(el.type==='way'&&Array.isArray(el.geometry)&&el.geometry.length>1)BW.roads.push({id:el.id,name:(el.tags&&(el.tags.name||el.tags.ref))||'',pts:el.geometry.filter(p=>p&&isFinite(p.lat)).map(p=>[p.lat,p.lon])})}
  rec.st='ok';BW.err='';bwGates()}
 catch(e){rec.st='err';rec.at=Date.now();rec.f++;BW.err=String(e&&e.message||e)}
 finally{BW.busy--;BW.dirty=1}}
function bwFetchTick(){
 try{if(window.HIN||paused||typeof ELEV0==='undefined'||ELEV0===null||BW.busy>0||Date.now()-BW.lastFetch<900)return;
  const q=pos(),ll=toLL(q.x,q.z),near=codesNear(ll[0],ll[1],.3);if(!near.length)return;
  const ti0=Math.floor(ll[0]/TD),tj0=Math.floor(ll[1]/TD),c=[];
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const ti=ti0+di,tj=tj0+dj,s=ti*TD,w=tj*TD,la=clamp(ll[0],s,s+TD),lo=clamp(ll[1],w,w+TD),d=hav(ll[0],ll[1],la,lo);if(d>2500)continue;
   const rec=BW.tiles.get(ti+'/'+tj);if(rec&&(rec.st==='ok'||rec.st==='busy'||(rec.st==='err'&&Date.now()-rec.at<Math.min(600000,30000*2**rec.f))))continue;c.push([d,ti,tj])}
  if(!c.length)return;c.sort((a,b)=>a[0]-b[0]);BW.lastFetch=Date.now();const t=c[0];
  const codes=codesNear((t[1]+.5)*TD,(t[2]+.5)*TD,.1);if(!codes.length)return;bwTile(t[1],t[2],codes)}catch(e){}}
// ---- gates: where roads cross the border, plus the planner's named crossings snapped on ----
function segX(a,b,c,d){const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-14)return null;const u=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,v=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;if(u<0||u>1||v<0||v>1)return null;return[a[0]+u*r[0],a[1]+u*r[1]]}
function bwGates(){
 const hs=new Map(),K=.004,key=(i,j)=>i+'_'+j;
 for(const rd of BW.roads)for(let i=0;i<rd.pts.length-1;i++){const a=rd.pts[i],b=rd.pts[i+1];for(let u=Math.floor(Math.min(a[0],b[0])/K);u<=Math.floor(Math.max(a[0],b[0])/K);u++)for(let v=Math.floor(Math.min(a[1],b[1])/K);v<=Math.floor(Math.max(a[1],b[1])/K);v++){const k=key(u,v);let l=hs.get(k);if(!l)hs.set(k,l=[]);l.push([a,b,rd.name])}}
 const defs=[],near=(la,lo)=>defs.find(d=>hav(la,lo,d.la,d.lo)<160);
 for(const w of BW.ways.values())for(let i=0;i<w.pts.length-1;i++){const a=w.pts[i],b=w.pts[i+1];const seen=new Set();
  for(let u=Math.floor(Math.min(a[0],b[0])/K);u<=Math.floor(Math.max(a[0],b[0])/K);u++)for(let v=Math.floor(Math.min(a[1],b[1])/K);v<=Math.floor(Math.max(a[1],b[1])/K);v++)for(const r of(hs.get(key(u,v))||[])){if(seen.has(r))continue;seen.add(r);const p=segX(a,b,r[0],r[1]);if(p&&!near(p[0],p[1]))defs.push({la:p[0],lo:p[1],cs:w.cs.slice(),road:r[2],a,b,x:null,w:w.id})}}
 // named crossings snap to the closest gate (or to the closest point of the border)
 const used=new Set();
 for(const x of XC){if(x.ty==='air'||x.ty==='sea')continue;let best=null,bd=6000;
  for(const d of defs){if(used.has(d)||d.cs.indexOf(x.c)<0)continue;const m=hav(x.la,x.lo,d.la,d.lo);if(m<bd){bd=m;best=d}}
  if(!best){for(const w of BW.ways.values()){if(w.cs.indexOf(x.c)<0)continue;for(let i=0;i<w.pts.length-1;i++){const a=w.pts[i],b=w.pts[i+1],dx=b[1]-a[1],dz=b[0]-a[0],l2=dx*dx+dz*dz||1e-12,tt=clamp(((x.lo-a[1])*dx+(x.la-a[0])*dz)/l2,0,1),pl=a[0]+tt*dz,po=a[1]+tt*dx,m=hav(x.la,x.lo,pl,po);if(m<bd&&!near(pl,po)){bd=m;best={la:pl,lo:po,cs:w.cs.slice(),road:'',a,b,x:null,w:w.id,foot:1}}}}
   if(best)defs.push(best)}
  if(best){best.x=x;used.add(best)}}
 // keep earlier objects (so open barriers survive a refresh)
 const old=new Map(BW.defs.map(d=>[Math.round(d.la*1e4)+'_'+Math.round(d.lo*1e4),d]));
 BW.defs=defs.map(d=>{const o=old.get(Math.round(d.la*1e4)+'_'+Math.round(d.lo*1e4));if(o){o.x=d.x||o.x;o.cs=d.cs;return o}return d});
 for(const d of BW.defs)if(!d.x){const id='auto_'+Math.round(d.la*1e3)+'_'+Math.round(d.lo*1e3);let a=BW.auto.get(id);if(!a){const h=hh(id),c=d.cs[0];a={id,c,t:R[c][0],n:(d.road?d.road+' border gate':'Border gate'),fr:'',ty:'road',la:d.la,lo:d.lo,g:2+h%3,tr:1+(h>>3)%4,tc:1+(h>>5)%4,rm:1+(h>>7)%3};BW.auto.set(id,a)}d.x=a}
 BW.defs.forEach(d=>{d.id=d.id||('g'+(++BW.gi))});BW.dirty=1}
// ---- the world made solid ----
function mats(){if(BW.M)return BW.M;const L=(c)=>new THREE.MeshLambertMaterial({color:c}),B=c=>new THREE.MeshBasicMaterial({color:c});return BW.M={w:[null,L(0x9aa3a8),L(0x80878d),L(0x5f666c)],cap:L(0x2b2f33),tw:L(0x6b6f73),roof:L(0x8a2a2a),lamp:B(0xfff2a8),booth:L(0x8f969c),win:B(0x7fc4ff),arm:L(0xd23a2a),arm2:L(0xf2f2f2),post:L(0x555a60),beam:new THREE.MeshBasicMaterial({color:0xfff2a8,transparent:true,opacity:.22,depthWrite:false})}}
const box=new THREE.BoxGeometry(1,1,1),dm=new THREE.Object3D();
function polyRect(cx,cz,tx,tz,a0,a1,th){const nx=-tz,nz=tx,pts=[];for(const [a,s] of [[a0,-1],[a1,-1],[a1,1],[a0,1]])pts.push(cx+tx*a+nx*th*s,cz+tz*a+nz*th*s);const xs=pts.filter((_,i)=>i%2===0),zs=pts.filter((_,i)=>i%2===1);return{pts,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}}
function bwClear(){for(const p of BW.polys)gridDel(p);BW.polys=[];BW.segs=[];BW.towers=[];if(BW.grp){sc.remove(BW.grp);BW.grp.traverse(o=>{if(o.geometry&&o.geometry!==box)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()})}BW.grp=null;BW.gates=[];BW.im=null}
function mkSign(txt){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#16324a';c.fillRect(0,0,512,128);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(6,6,500,116);c.fillStyle='#fff';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('BORDER CHECKPOINT',256,52);c.font='bold 38px sans-serif';c.fillText(txt.toUpperCase().slice(0,22),256,100);const t=new THREE.CanvasTexture(cv);return new THREE.Mesh(new THREE.PlaneGeometry(8,2),new THREE.MeshBasicMaterial({map:t}))}
function build(){
 bwClear();BW.ep=bEpoch;const q=pos(),px=q.x,pz=q.z;BW.cx=px;BW.cz=pz;BW.n++;
 const M=mats(),grp=new THREE.Group();BW.grp=grp;sc.add(grp);
 const cnt=[0,0,0,0],lim=900,ims=[null,1,2,3].map((v,t)=>{if(!t)return null;const m=new THREE.InstancedMesh(box,M.w[t],lim),cp=new THREE.InstancedMesh(box,M.cap,lim);m.count=0;cp.count=0;m.frustumCulled=false;cp.frustumCulled=false;grp.add(m);grp.add(cp);return{m,cp}});
 // gates first (so wall pieces can leave a gap)
 for(const d of BW.defs){const[x,z]=W_(d.la,d.lo);if(Math.hypot(x-px,z-pz)>BR+300)continue;
  const[ax,az]=W_(d.a[0],d.a[1]),[bx,bz]=W_(d.b[0],d.b[1]),l=Math.hypot(bx-ax,bz-az)||1,tx=(bx-ax)/l,tz=(bz-az)/l,nx=-tz,nz=tx;
  const c0=d.cs,sc_=d.sc||(d.sc=(()=>{const o={'1':'','-1':''};if(c0.length===1){const cw=W_(CEN[c0[0]][0],CEN[c0[0]][1]);o[((cw[0]-x)*nx+(cw[1]-z)*nz)>0?'1':'-1']=c0[0]}else{const s=c0.map(k=>{const cw=W_(CEN[k][0],CEN[k][1]);return(cw[0]-x)*nx+(cw[1]-z)*nz});o[s[0]>s[1]?'1':'-1']=c0[0];o[s[0]>s[1]?'-1':'1']=c0[1]}return o})());
  const g={d,x,z,tx,tz,nx,nz,sc:sc_,open:d.open||0,openUntil:d.openUntil||0,lock:d.lock||0,t:0,by:gH(x,z)};g.t=Math.max(...c0.map(k=>R[k][0]));
  g.hl=polyRect(x,z,tx,tz,-9.5,-4.5,2.2);g.hr=polyRect(x,z,tx,tz,4.5,9.5,2.2);g.br=polyRect(x,z,tx,tz,-4.5,4.5,.5);
  for(const p of[g.hl,g.hr]){p.h=3.2;p.by=g.by;gridAdd(p);BW.polys.push(p)}g.br.h=1.2;g.br.by=g.by;if(!(g.openUntil>Date.now())){gridAdd(g.br);BW.polys.push(g.br);g.closed=1}
  // mesh
  const gg=new THREE.Group();gg.position.set(x,g.by,z);gg.rotation.y=-Math.atan2(tz,tx);
  for(const s of[-1,1]){const b=new THREE.Mesh(box,M.booth);b.scale.set(5,3,4.4);b.position.set(s*7,1.5,0);gg.add(b);const r=new THREE.Mesh(box,M.roof);r.scale.set(5.6,.4,5);r.position.set(s*7,3.2,0);gg.add(r);const w=new THREE.Mesh(box,M.win);w.scale.set(3.4,1,.1);w.position.set(s*7,1.9,2.25);gg.add(w);const w2=w.clone();w2.position.z=-2.25;gg.add(w2)}
  const arm=new THREE.Group();arm.position.set(-4.5,1.1,0);const a1=new THREE.Mesh(box,M.arm);a1.scale.set(9,.22,.22);a1.position.set(4.5,0,0);arm.add(a1);for(let i=0;i<4;i++){const st=new THREE.Mesh(box,M.arm2);st.scale.set(.9,.24,.24);st.position.set(1+i*2.2,0,0);arm.add(st)}gg.add(arm);g.arm=arm;arm.rotation.z=g.closed?0:1.3;
  const post=new THREE.Mesh(box,M.post);post.scale.set(.5,1.4,.5);post.position.set(-4.7,.7,0);gg.add(post);
  for(const s of[-1,1]){const p=new THREE.Mesh(box,M.post);p.scale.set(.6,6.6,.6);p.position.set(s*9.6,3.3,0);gg.add(p)}const bm=new THREE.Mesh(box,M.post);bm.scale.set(19.8,.7,.7);bm.position.set(0,6.7,0);gg.add(bm);
  try{const sg=mkSign(nameOf(d.cs[0]));sg.position.set(0,5.2,.45);gg.add(sg);const sg2=sg.clone();sg2.position.z=-.45;sg2.rotation.y=Math.PI;gg.add(sg2)}catch(e){}
  grp.add(gg);g.mesh=gg;BW.gates.push(g);d.g=g}
 // walls
 const gates=BW.gates;let tn=0;
 for(const w of BW.ways.values()){const t=Math.max(...w.cs.map(k=>R[k]?R[k][0]:1)),H=WH[t],P=w.pts.map(p=>W_(p[0],p[1]));let acc=0;
  for(let i=0;i<P.length-1;i++){const[ax,az]=P[i],[bx,bz]=P[i+1],L=Math.hypot(bx-ax,bz-az);if(L<.5)continue;if(Math.hypot((ax+bx)/2-px,(az+bz)/2-pz)>BR+L/2)continue;
   const tx=(bx-ax)/L,tz=(bz-az)/L,n=Math.max(1,Math.ceil(L/PCS)),pl=L/n;
   for(let k=0;k<n;k++){const mx=ax+tx*pl*(k+.5),mz=az+tz*pl*(k+.5);if(Math.hypot(mx-px,mz-pz)>BR)continue;if(gates.some(g=>Math.hypot(g.x-mx,g.z-mz)<12))continue;
    const p=polyRect(mx,mz,tx,tz,-pl/2-.2,pl/2+.2,.75),gy=gH(mx,mz);p.h=H;p.by=gy;p.wall=1;gridAdd(p);BW.polys.push(p);BW.segs.push({ax:mx-tx*pl/2,az:mz-tz*pl/2,bx:mx+tx*pl/2,bz:mz+tz*pl/2,cs:w.cs,t,tx,tz});
    const I=ims[t];if(I&&cnt[t]<lim){const i=cnt[t]++;dm.position.set(mx,gy+H/2-.3,mz);dm.rotation.set(0,-Math.atan2(tz,tx),0);dm.scale.set(pl+.1,H+.6,t===3?1.1:.7);dm.updateMatrix();I.m.setMatrixAt(i,dm.matrix);dm.position.y=gy+H+.1;dm.scale.set(pl+.1,.4,t===3?1.5:1);dm.updateMatrix();I.cp.setMatrixAt(i,dm.matrix);I.m.count=I.cp.count=cnt[t];I.m.instanceMatrix.needsUpdate=I.cp.instanceMatrix.needsUpdate=true}}
   if(TWD[t]){const a0=acc,a1=acc+L;for(let s=Math.ceil(a0/TWD[t])*TWD[t];s<a1;s+=TWD[t]){const f=(s-a0)/L,x=ax+(bx-ax)*f,z=az+(bz-az)*f;if(Math.hypot(x-px,z-pz)>BR||gates.some(g=>Math.hypot(g.x-x,g.z-z)<30))continue;const gy=gH(x,z),tg=new THREE.Group();tg.position.set(x,gy,z);const pil=new THREE.Mesh(box,M.tw);pil.scale.set(1.4,9,1.4);pil.position.y=4.5;tg.add(pil);const cab=new THREE.Mesh(box,M.tw);cab.scale.set(3.4,2.2,3.4);cab.position.y=10;tg.add(cab);const rf=new THREE.Mesh(box,M.roof);rf.scale.set(4.2,.5,4.2);rf.position.y=11.4;tg.add(rf);const lp=new THREE.Mesh(box,M.lamp);lp.scale.set(.8,.5,.8);lp.position.set(0,9.1,1.8);tg.add(lp);
     const bmm=new THREE.Mesh(new THREE.ConeGeometry(7,60,10,1,true),M.beam);bmm.position.set(0,10,0);bmm.rotation.z=Math.PI/2;const bg=new THREE.Group();bg.position.y=10;bg.add(bmm);bmm.position.set(30,0,0);bg.userData.sp=.5+(tn%3)*.2;bg.userData.ph=tn;tg.add(bg);tg.userData.b=bg;
     const tp=polyRect(x,z,1,0,-1,1,1);tp.h=9;tp.by=gy;gridAdd(tp);BW.polys.push(tp);grp.add(tg);BW.towers.push({x,z,g:tg});tn++}}
   acc+=L}}
 BW.dirty=0}
// ---- gates at work ----
const GP={c:'',until:0};
function sideOf(g,x,z){return((x-g.x)*g.nx+(z-g.z)*g.nz)>=0?1:-1}
function setBarrier(g,open){if(open){if(g.closed){gridDel(g.br);const i=BW.polys.indexOf(g.br);if(i>=0)BW.polys.splice(i,1);g.closed=0}}else if(!g.closed){g.br.h=1.2;gridAdd(g.br);BW.polys.push(g.br);g.closed=1}g.d.open=open?1:0}
function openGate(g,ms){g.openUntil=Date.now()+(ms||75000);g.d.openUntil=g.openUntil;setBarrier(g,true)}
function gateBounce(g,pushed){g.lock=Date.now()+(pushed?90000:20000);g.d.lock=g.lock;
 if(pushed){const q=pos(),s=sideOf(g,q.x,q.z),tx=g.x+g.nx*s*30,tz=g.z+g.nz*s*30;P.position.x=tx;P.position.z=tz;if(typeof drv!=='undefined'&&drv&&drv.g){drv.g.position.x=tx;drv.g.position.z=tz;drv.v=0}}}
function enteredBy(c){return GP.c===c&&Date.now()<GP.until}
window.gcBorderPassed=c=>enteredBy(c);
let nearG=null,gateMsg='';
function gateTick(){
 try{load();if(window.HIN||paused||over||!BW.gates.length){nearG=null;return}
  const q=pos(),now=Date.now();let best=null,bd=1e9;for(const g of BW.gates){const d=Math.hypot(g.x-q.x,g.z-q.z);if(d<bd){bd=d;best=g}}
  // barriers lift only while nobody is in the way, then drop again
  for(const g of BW.gates){const d=Math.hypot(g.x-q.x,g.z-q.z);if(g.openUntil&&now>g.openUntil&&d>9){g.openUntil=0;g.d.openUntil=0;setBarrier(g,false)}if(g.arm){const tz=g.closed?0:1.3;g.arm.rotation.z+=(tz-g.arm.rotation.z)*.15}}
  nearG=bd<260?best:null;if(!best||bd>260)return;const g=best,s=sideOf(g,q.x,q.z);
  // learn which side is which from the place name (only when it was looked up here, 30 to 200 m from the gate)
  if(bd>30&&bd<200&&typeof placeCC==='string'&&placeCC&&performance.now()-lastNameT<20000&&Math.hypot(q.x-nlx,q.z-nlz)<150&&g.d.lk!==s){const c=placeCC.toLowerCase();g.sc[s]=c;g.sc[-s]=(g.d.cs.indexOf(c)>=0)?(g.d.cs.length>1?g.d.cs.find(k=>k!==c):''):g.d.cs[0];g.d.lk=s}
  const tgt=g.sc[-s]||'',enter=!!(tgt&&R[tgt]);
  if(bd<16&&!xbusy&&!ctx&&now>g.lock){
   if(g.openUntil>now)return;
   if(!enter){openGate(g,45000);return}
   const x=g.d.x||mkA(tgt,R[tgt][0]);load();
   if(S.b<=0||police()===0){openGate(g,60000);GP.c=tgt;GP.until=now+120000;try{banner('BORDER GATE','The guard checks your papers and lifts the barrier.',3500)}catch(e){}return}
   g.lock=now+8000;lastX=x;check(tgt,R[tgt][0],nameOf(tgt),null,Object.assign({},x,{c:tgt,t:R[tgt][0]}),g)}
 }catch(e){}}
// ---- the wall: climb at night ----
const cb=document.createElement('button');cb.id='smgClimb';cb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 356px);z-index:5;background:#5a3a1d;color:#fff;border:2px solid #fff;border-radius:9px;padding:10px 12px;font-weight:800;font-size:13px';document.getElementById('actStack').appendChild(cb);
let wseg=null;
function wallNear(){if(!BW.segs.length||!onFoot())return null;const q=pos();let b=null,bd=2.6;for(const s of BW.segs){const dx=s.bx-s.ax,dz=s.bz-s.az,l2=dx*dx+dz*dz||1,t=clamp(((q.x-s.ax)*dx+(q.z-s.az)*dz)/l2,0,1),d=Math.hypot(q.x-(s.ax+dx*t),q.z-(s.az+dz*t));if(d<bd){bd=d;b=s}}return b}
setInterval(()=>{try{wseg=null;let t='';if(!paused&&!over&&!xbusy&&!ctx&&!window.HIN){load();const s=wallNear();if(s){const c=cc();if(S.b>0&&s.cs.indexOf(c)<0){wseg=s;t='🧗 CLIMB THE WALL ('+(tod>=20||tod<5?'night':'daylight: very risky')+')'}}}
 cb.style.display=t?'block':'none';if(t&&cb.textContent!==t)cb.textContent=t}catch(e){}},300);
cb.onclick=()=>{const s=wseg;if(!s||xbusy)return;load();const c=s.cs[0],t=R[c]?R[c][0]:s.t,tw=BW.towers.reduce((m,o)=>Math.min(m,Math.hypot(o.x-pos().x,o.z-pos().z)),1e9),nd=clamp(.18+.1*t+(tw<150?.2:tw<320?.1:0),.15,.95);
 const x=mkG(c,t,false);lastX=x;
 climbGame({c,t,nm:nameOf(c),x,nd,done:()=>{const q=pos(),sg=((q.x-s.ax)*-s.tz+(q.z-s.az)*s.tx)>=0?1:-1;P.position.x+=s.tz*sg*5;P.position.z+=-s.tx*sg*5;
   // you end up on the far side of the wall
   GP.c=c;GP.until=Date.now()+300000;passed(c,nameOf(c),false,S.b,false,'You dropped over the wall and slipped into the dark.')}})};
// ---- keep it all fresh ----
setInterval(bwFetchTick,1200);setInterval(gateTick,150);
setInterval(()=>{try{if(window.HIN||typeof ELEV0==='undefined'||ELEV0===null)return;const q=pos();
 if(BW.ep!==bEpoch){bwClear();BW.ep=bEpoch;BW.dirty=1}
 if(BW.ways.size&&(BW.dirty||Math.hypot(q.x-BW.cx,q.z-BW.cz)>500))build();
 const n=Date.now()/1000,night=tod>=19||tod<6.5;for(const t of BW.towers){const b=t.g.userData.b;if(b){b.visible=night&&Math.hypot(t.x-q.x,t.z-q.z)<700;b.rotation.y=n*b.userData.sp+b.userData.ph}}}catch(e){}},500);
window.gcBorderGates=()=>BW.gates;window.gcBorderInfo=()=>({ways:BW.ways.size,gates:BW.gates.length,defs:BW.defs.length,tiles:BW.tiles.size,err:BW.err});
window.gcGateFor=id=>{const d=BW.defs.find(z=>z.x&&z.x.id===id);return d?[d.la,d.lo]:null};

// ---------- v135: THE GUIDE (always know the next step) ----------
const GK_='gc_smug_guide';
const guideOn=()=>{try{return localStorage.getItem(GK_)!=='0'}catch(e){return true}};
function guideStep(){
 load();const c=cc(),inR=R[c],x=S.sel?XC.find(q=>q.id===S.sel):null,me=myLL();
 if(inR){if(S.b>0)return(S.tr[c]||0)>=1?{n:6,t:'Find the hidden church',d:'Follow the amber arrow to the blue lantern and press E at the door.',b:'Panel',a:'panel'}:{n:6,t:'Keep going carefully',d:'You are in '+inR[1]+'. A local believer will find you. Avoid police and stay calm.',b:'Panel',a:'panel'};return{n:7,t:'Delivered. Head home or buy more',d:'Leave through any gate (no checkpoint when leaving) and buy more Bibles.',b:'Panel',a:'panel'}}
 if(S.b<=0)return{n:1,t:'Buy Bibles',d:'Walk to a church, library, community centre or shop. Then open MENU > Church & Ministry > Bible smuggling > Buy.',b:'Open',a:'panel'};
 if(!x)return{n:2,t:'Choose where to cross',d:'Pick a gate in the crossing planner. Every gate has its own risk.',b:'Find a crossing',a:'plan'};
 const gp=window.gcGateFor&&gcGateFor(x.id)||[x.la,x.lo],d=hav(me[0],me[1],gp[0],gp[1]);
 if(d>500)return{n:3,t:'Travel to '+x.n,d:dKm(d)+' away. Use GPS, drive, fly or travel there.',b:'Guide me (GPS)',a:'gps'};
 return{n:4,t:'Go to the barrier',d:'Walk or drive up to the gate. The checkpoint starts when you reach it ('+dKm(d)+').',b:'Panel',a:'panel'}}
const gd=document.createElement('div');gd.id='smgGuide';gd.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 152px);z-index:6;background:#0e2a3aee;border:2px solid #7fc4ff;border-radius:12px;padding:6px 10px;color:#fff;font:700 12px system-ui;max-width:min(340px,92vw);align-items:center;gap:8px';document.body.appendChild(gd);
gd.onclick=()=>guideAct(gd.dataset.a);
function guideAct(a){load();const s=guideStep();if(a==='gps'){const x=XC.find(q=>q.id===S.sel);if(x&&window.gcGpsTo){const g=window.gcGateFor&&gcGateFor(x.id)||[x.la,x.lo];gcGpsTo(g[0],g[1],x.n)}}else if(a==='plan'){window.gcSmugCross&&gcSmugCross()}else window.gcSmuggle&&gcSmuggle()}
setInterval(()=>{try{load();const c=cc(),show=guideOn()&&!paused&&!over&&!xbusy&&!window.HIN&&(S.b>0||S.sel||(R[c]&&(S.tr[c]||0)>=1&&S.b>0));if(!show){gd.style.display='none';return}
 const g=guideStep();gd.dataset.a=g.a;gd.style.display='flex';gd.innerHTML='<span style="background:#7fc4ff;color:#06202e;border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;flex:none">'+g.n+'</span><span style="min-width:0"><b>'+esc(g.t)+'</b><span style="display:block;font-weight:500;opacity:.9">'+esc(g.d)+'</span></span>'}catch(e){}},1000);
function stepper(n){const L=['Buy','Choose','Travel','Gate','Inside','Deliver'];return'<div style="display:flex;gap:3px;margin:6px 0">'+L.map((l,i)=>'<div style="flex:1;text-align:center;font-size:10px;opacity:'+(i+1<=Math.min(6,n)?1:.45)+'"><div style="height:6px;border-radius:3px;background:'+(i+1<n?'#2ecc71':i+1===n?'#7fc4ff':'#35505f')+';margin-bottom:2px"></div>'+l+'</div>').join('')+'</div>'}
function guideCard(){
 const g=guideStep(),tut=!S.tut?'<div class="sr on"><b>How a Bible run works</b><small>1. Buy Bibles. 2. Choose a gate in the planner. 3. Go there. Real border walls block you everywhere except at gates. 4. At the barrier you face a checkpoint: study your cover story card, read the guards, answer fast and keep calm. 5. Inside, a local believer finds you and an amber arrow leads to a hidden church. 6. Hand the Bibles over. Every checkpoint is generated (billions of combinations of guard, lanes, questions, surprises and cover story), so no two are alike.</small><button data-tut="1">Got it</button></div>':'';
 return tut+'<div class="sr on"><b>Your next step</b>'+stepper(g.n)+'<div><b>'+esc(g.t)+'</b></div><small>'+esc(g.d)+'</small><button data-gd="'+g.a+'">'+esc(g.b)+'</button> <button data-gdoff="1">Hints on screen: '+(guideOn()?'on':'off')+'</button></div>'}
function prepCards(){
 const D=dos(cc()||''),sc=phoneScan();
 let h='<details class="sr"><summary><b>📇 Cover story card</b> · study it before every crossing</summary>'+dosCard(D,true)+'<small>At the gate you get a short last look, then the guard asks about it. You never hold the card at the booth.</small><button data-newdos="1">New cover story</button></details>';
 h+='<details class="sr"'+(sc.risky?' open':'')+'><summary><b>📱 Phone clean-up</b> · '+(sc.risky?'<span style="color:#ff8a7a">'+sc.risky+' risky item'+(sc.risky===1?'':'s')+' visible</span>':'<span style="color:#7be495">ready</span>')+'</summary><small>Guards scroll phones. Hide what could expose believers. Keep ordinary things and your hotel booking visible: an empty phone looks suspicious too.</small>'+PH.map((p,i)=>'<button data-ph="'+i+'" class="'+(S.ph.h[i]?'on':'')+'">'+(S.ph.h[i]?'🙈 Hidden':'👁 Visible')+' · '+esc(p[0])+'</button>').join('')+'</details>';
 return h}
function guideClick(e){
 const gdb=e.target.closest('[data-gd]');if(gdb){const a=gdb.dataset.gd;if(a==='gps'||a==='plan')pop.style.display='none';guideAct(a);return true}
 if(e.target.closest('[data-gdoff]')){try{localStorage.setItem(GK_,guideOn()?'0':'1')}catch(er){}render();return true}
 if(e.target.closest('[data-tut]')){S.tut=1;save();render();return true}
 if(e.target.closest('[data-newdos]')){S.dos=null;dos(cc()||'');save();render();return true}
 const ph=e.target.closest('[data-ph]');if(ph){const i=+ph.dataset.ph;S.ph.h[i]=S.ph.h[i]?0:1;save();render();return true}
 return false}

})();
