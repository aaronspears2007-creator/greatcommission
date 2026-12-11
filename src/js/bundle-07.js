// ===== bundle-07.js: 13 game files joined in load order (29-backup-howto-access.js ... 41-quiet-time-fireworks.js). Each original file starts at its "#### file" line. =====

// #### 29-backup-howto-access.js
// ================= v56: backup and restore, how to play, high contrast, reduced motion =================
(()=>{
const $=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const sayS=t=>{try{say(t)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
{const st=document.createElement('style');st.textContent='body.hc #top,body.hc .popCard,body.hc #msg,body.hc #missionPanel{background:#000!important;color:#fff!important;border:2px solid #fff!important}body.hc .popCard button,body.hc #menuPop button,body.hc #actPop button{background:#000!important;color:#fff!important;border:2px solid #fff!important}body.hc #needs span{color:#fff!important}body.cb button.on,body.cb .stabs button.on{background:#0072B2!important}body.cb [style*="#287b4b"],body.cb [style*="#4caf50"]{background:#0072B2!important}body.cb [style*="#d9534f"],body.cb [style*="#a8321f"],body.cb [style*="#c0392b"]{background:repeating-linear-gradient(45deg,#D55E00,#D55E00 6px,#7a3300 6px,#7a3300 12px)!important}body.cb [style*="#ff6b5e"]{color:#E69F00!important;text-decoration:underline!important}body.cb [style*="#ffd27a"]{color:#F0E442!important;font-style:italic}.how h3{margin:12px 0 4px;font-size:13px;letter-spacing:1px;color:#a9d8b8}.how p,.how li{font-size:13px;line-height:1.45;margin:3px 0}.how ul{padding-left:18px;margin:4px 0}.how kbd{background:#ffffff22;border:1px solid #ffffff55;border-radius:4px;padding:0 5px;font-weight:800}.bk button{display:block;width:100%;margin:8px 0;border:0;border-radius:9px;padding:12px;background:#287b4b;color:#fff;font-weight:800;font-size:14px}.bk input{width:100%;margin:6px 0;color:#fff}';document.head.appendChild(st)}
// --- high contrast
const hcOn=()=>get('gc_hc')==='1';
function hcApply(){if(document.body)document.body.classList.toggle('hc',hcOn());const b=document.querySelector('[data-a=hcontrast]');if(b)b.textContent='\u25D0 High contrast: '+(hcOn()?'ON':'OFF')}
window.gcHC=()=>{set('gc_hc',hcOn()?'0':'1');hcApply();ae('stat','hc_toggles',1);sayS('High contrast: '+(hcOn()?'on':'off'))};
// --- v64 colorblind-friendly palette (Okabe-Ito blue and orange instead of green and red; danger bars get stripes, empty bars are underlined)
const cbOn=()=>get('gc_cb')==='1';
function cbApply(){if(document.body)document.body.classList.toggle('cb',cbOn());try{(window.gcCBmats||[]).forEach(x=>x[0].color.setHex(cbOn()?x[2]:x[1]));if(missionMarker)missionMarker.material.color.setHex(cbOn()?0xcc79a7:0xffd447)}catch(e){}const b=document.querySelector('[data-a=colorblind]');if(b)b.textContent='\uD83C\uDFA8 Colorblind palette: '+(cbOn()?'ON':'OFF')}
window.gcCB=()=>{set('gc_cb',cbOn()?'0':'1');cbApply();ae('stat','cb_toggles',1);sayS('Colorblind palette: '+(cbOn()?'on':'off'))};
// --- reduced motion (turns off camera shake)
const rmOn=()=>get('gc_rm')==='1';
function rmApply(){window.gcNoShake=rmOn();const b=document.querySelector('[data-a=reduce]');if(b)b.textContent='\uD83C\uDF00 Reduced motion: '+(rmOn()?'ON':'OFF')}
window.gcReduce=()=>{set('gc_rm',rmOn()?'0':'1');rmApply();ae('stat','rm_toggles',1);sayS('Reduced motion: '+(rmOn()?'on, no camera shake':'off'))};
hcApply();rmApply();cbApply();document.addEventListener('DOMContentLoaded',()=>{hcApply();rmApply();cbApply()});
// --- how to play
const hp=document.createElement('div');hp.id='howPop';hp.className='pop';
hp.innerHTML='<div class="popCard how"><h2>\u2753 How to play <button class="x" data-x>Close</button></h2>'
+'<h3>MOVING</h3><p>Walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the on-screen stick. Double-tap <kbd>W</kbd> (or double-tap the stick) to run, or hold <kbd>Shift</kbd>; <kbd>R</kbd> toggles running. <kbd>F</kbd> gets in or out of a vehicle.</p>'
+'<h3>KEYS</h3><ul><li><kbd>E</kbd> interact: doors, churches, shops, banks, beds, fridge</li><li><kbd>G</kbd> actions &middot; <kbd>M</kbd> menu &middot; <kbd>L</kbd> calendar</li><li><kbd>T</kbd> do a job task &middot; <kbd>H</kbd> buy a house &middot; <kbd>K</kbd> garage &middot; <kbd>U</kbd> character</li><li><kbd>V</kbd> eat or drink what you need most</li></ul>'
+'<h3>MISSIONS</h3><p>Find a church and open its mission office for missions. Missions are volunteer work and do not pay. Plant churches, invite neighbors, and help them grow.</p>'
+'<h3>MONEY</h3><p>Get a job at a store or restaurant and work shifts for pay, and climb ten ranks from entry level to the top. Homes are expensive now, but you can paint them inside and out, and add extras, with the DECORATE button next to a house you own. Spend it on food, gas and houses. The bank keeps savings, pays interest and can send weekly support to a missionary.</p>'
+'<h3>STAYING WELL</h3><p>Hunger and thirst drop over time. Buy food and water at grocery stores. Fill the tank at gas stations (airplanes refuel at airports), or carry a fuel can for emergencies. People with an orange or blue marker over their head are hungry or thirsty: give them food or water from your pack with E, then pray with them. Sleep in your own bed, or pay for a room at any hotel or motel. At home, open the fridge to eat, or cook hot meals from grocery ingredients. After you help someone, press E to talk, pray or share the gospel; shop cashiers will chat too.</p>'
+'<h3>SAVING</h3><p>Signed-in accounts save to the cloud. MENU &gt; Settings &gt; Backup &amp; restore downloads a save file you can load later.</p></div>';
document.body.appendChild(hp);
hp.addEventListener('click',e=>{if(e.target===hp||e.target.hasAttribute('data-x'))hp.style.display='none'});
window.gcHowTo=()=>{hp.style.display='flex';set('gc_howto','1');ae('stat','howto_read',1)};
// ---- v62 missionary journal: totals, an automatic diary of milestones and your own notes (saved per account or guest, and in the cloud)
const JK=()=>'gc_journal_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),JMAX=120;
const jrLoad=()=>{try{const a=JSON.parse(get(JK())||'null');return a&&Array.isArray(a.e)?{e:a.e,c:Array.isArray(a.c)?a.c:[]}:{e:[],c:[]}}catch(e){return{e:[],c:[]}}};
const jrSave=j=>{if(j.e.length>JMAX)j.e.length=JMAX;set(JK(),JSON.stringify(j))};
function jrAdd(x,note,j){j=j||jrLoad();j.e.unshift({t:Date.now(),x:String(x).slice(0,200),n:note?1:0});jrSave(j);ae('stat','journal_entries',1)}
const MN_={bibles:'delivered Bibles to a community center',missionary:'drove missionaries to their assignment',preach:'preached to a gathering in the plaza',tracts:'handed out gospel tracts door to door',xmas:'delivered Christmas gift bags',food:'ran a Thanksgiving food drive',egg:'handed out Easter baskets'};
const DN_={quake:'an earthquake',tornado:'a tornado',fire:'a wildfire',blizzard:'a blizzard'};
const ST_={cp_plant:'Planted a new church',house_buy:'Bought a house',job_hire:'Started a new job',job_promo:'Got a promotion at work',churches_joined:'Joined a church as a member',cp_self:'A church I planted became self-sufficient',letters_read:'Read a letter from the missionary I support',rides_taken:'Rode along with another player',cp_pastor:'Found a pastor for a church I planted',house_sold:'Sold a house',job_top:'Reached the top rank at work',house_flag:'Raised a flag on my house',goal_met:'Reached my monthly giving goal',church_autogive:'Sent church giving from my savings',loans_taken:'Borrowed money from the bank',loans_repaid:'Paid off a loan',hotel_stays:'Slept in a hotel or motel',job_stock:'Finished a delivery and restocking task on shift'};
{const prevAch=window._ach;window._ach=function(n,a,b){const r=prevAch?prevAch.apply(this,arguments):undefined;
 try{if(n==='mission')jrAdd('Finished a mission: '+(MN_[a]||'helped out at the church'));
  else if(n==='wonder'){const tx='Visited a wonder of the world: '+a;if(!jrLoad().e.some(e=>e.x===tx))jrAdd(tx)}
  else if(n==='dis')jrAdd('Lived through '+(DN_[a]||'a natural disaster'));
  else if(n==='lang'&&a){const j=jrLoad(),cc=String(a).toUpperCase();if(!j.c.includes(cc)){j.c.push(cc);jrAdd('Greeted people in a new country: '+cc,false,j)}}
  else if(n==='stat'&&ST_[a])jrAdd(ST_[a])}catch(e){}
 return r}}
const jrEsc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
{const st=document.createElement('style');st.textContent='.jr1{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #fff2;font-size:13px}.jr2{font-size:13px;padding:6px 8px;margin:4px 0;background:#0004;border-radius:8px}.jr2.note{border-left:3px solid #ffd27a}.jr2 small{opacity:.7}';document.head.appendChild(st)}
const jp=document.createElement('div');jp.id='jrPop';jp.className='pop';
jp.innerHTML='<div class="popCard how"><h2>\uD83D\uDCD6 Missionary journal <button class="x" data-x>Close</button></h2><div id="jrBody"></div></div>';document.body.appendChild(jp);
function jrRender(){const g=k=>window.gcStat?gcStat(k):0,sn=k=>window.gcSetN?gcSetN(k):0,j=jrLoad();
 const rows=[['Missions finished','mis'],['Gospel tracts given','tracts_given'],['Doors knocked','cp_knock'],['People invited','cp_inv'],['Churches planted','cp_plant'],['Offerings given','offerings_given'],['Shifts worked','job_shift'],['Photos taken','photos']].concat([['Rest and play moments','leisure'],['Stargazing sessions','stargazes'],['Bird sightings','bird_looks'],['Kinds of birds','birds_types'],['Rock hunts','rock_looks'],['Kinds of rocks','rocks_types'],['Coin hunts','coin_looks'],['Countries of coins','coin_types'],['Quiet times','quiet_times'],['Picnics','picnics'],['Fireworks shows','fireworks'],['Photo challenges done','photo_types'],['Jail sentences served','jail_terms'],['Fish caught','fish_caught'],['Photo safaris','safari_looks'],['Animals hunted legally','hunt_success'],['Food bank donations','food_donated'],['Animals spotted','wild_seen'],['Shell hunts','shell_looks'],['Camping nights','camp_out'],['Marshmallows roasted','camp_marsh'],['Pets fed','pet_fed'],['Pet walks (x100 m)','pet_walk'],['Kinds of shells','shell_types'],['Animal sounds heard','ani_heard'],['Kinds of animals','wild_types'],['Passport stamps','passport_stamps'],['Pet food meals','petfood_used']].filter(([l,k])=>g(k)>0)).map(([l,k])=>'<div class="jr1"><span>'+l+'</span><b>'+Math.round(g(k)).toLocaleString()+'</b></div>');
 rows.push('<div class="jr1"><span>Wonders visited</span><b>'+sn('wonders')+' of 7</b></div>','<div class="jr1"><span>Countries greeted</span><b>'+sn('langs')+'</b></div>','<div class="jr1"><span>Places explored</span><b>'+sn('places')+'</b></div>');
 const fd=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
 document.getElementById('jrBody').innerHTML='<h3>BY THE NUMBERS</h3>'+rows.join('')+'<h3 style="margin-top:12px">MY DIARY</h3><div style="margin:6px 0"><button class="x" data-note>\u270D\uFE0F Write a note</button></div>'
  +(j.e.length?j.e.map(e=>'<div class="jr2'+(e.n?' note':'')+'"><small>'+fd(e.t)+'</small><br>'+jrEsc(e.x)+'</div>').join(''):'<p style="font-size:13px;opacity:.85">Nothing yet. Finish a mission, visit a wonder or plant a church and it is written here for you.</p>')}
jp.addEventListener('click',e=>{if(e.target===jp||e.target.hasAttribute('data-x')){jp.style.display='none';return}
 if(e.target.closest('[data-note]')){const t=window.prompt('Write a journal note');if(t&&t.trim()){jrAdd(t.trim(),true);ae('stat','journal_notes',1);jrRender()}}});
window.gcJrAdd=(x)=>jrAdd(x);window.gcJournal=()=>{jrRender();jp.style.display='flex';ae('stat','journal_opens',1)};
// ---- v77 letters home: write to the people who support you; they write back (a few minutes later) with a gift. One letter every 4 hours, saved per account or guest, and in the cloud.
const LK=()=>'gc_letters_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),LCD=4*3600e3,LRP=15*60e3,LMAX=30;
const ltLoad=()=>{try{const a=JSON.parse(get(LK())||'null');return a&&Array.isArray(a.s)?a:{s:[]}}catch(e){return{s:[]}}};
const ltSave=a=>{if(a.s.length>LMAX)a.s.length=LMAX;set(LK(),JSON.stringify(a))};
const LREP=['We prayed for you at dinner tonight. Keep going!','Our small group read your letter out loud. Thank you for the news!','Enclosed is a little something for gas and groceries. We are with you.','What a joy to hear this. The whole church is cheering you on.','Thank you for writing. We gave a little more this month because of your letters.'];
const ltNews=()=>jrLoad().e.filter(e=>!e.n&&!/^(Supporters wrote|Sent a letter)/.test(e.x)).slice(0,3).map(e=>e.x);
const ltPop=document.createElement('div');ltPop.id='ltPop';ltPop.className='pop';
ltPop.innerHTML='<div class="popCard how"><h2>\u2709\uFE0F Letters home <button class="x" data-x>Close</button></h2><div id="ltBody"></div></div>';document.body.appendChild(ltPop);
function ltDeliver(){const a=ltLoad(),now=Date.now();let ch=false,tot=0;
 for(const l of a.s){if(!l.r&&now>=l.t+LRP){const g=Math.min(120,Math.round((15+6*l.k+(l.p?5:0))*(.8+Math.random()*.6)));l.r={t:now,g,x:LREP[Math.floor(Math.random()*LREP.length)]};missionReward=Math.max(0,missionReward+g);tot+=g;ch=true;ae('stat','letters_gifts',1);ae('stat','letters_money',g);try{jrAdd('Supporters wrote back and sent $'+g)}catch(e){}}}
 if(ch){ltSave(a);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();try{say('\u2709\uFE0F Supporters wrote back: +$'+tot)}catch(e){}if(ltPop.style.display==='flex')ltRender()}}
function ltRender(){const a=ltLoad(),now=Date.now(),last=a.s.length?a.s[0].t:0,wait=last+LCD-now,news=ltNews(),can=wait<=0&&news.length>0,fd=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 const mins=Math.ceil(wait/60000),waitTxt=mins>=60?Math.floor(mins/60)+' h '+(mins%60)+' min':mins+' min';
 document.getElementById('ltBody').innerHTML='<p style="font-size:13px;line-height:1.4;margin:0 0 8px">Tell the people who pray for you and give to your work what you have been doing. Your letter is built from your latest diary entries. They usually write back within a few minutes, and a letter with more news gets a bigger gift. You can send one letter every 4 hours.</p>'
  +'<button class="x" data-write'+(can?'':' disabled style="opacity:.55"')+'>\u270D\uFE0F Write a letter</button> <small style="opacity:.8">'+(wait>0?'Next letter in '+waitTxt:(news.length?'Ready to write':'Nothing to report yet: finish a mission or other milestone first'))+'</small>'
  +'<h3 style="margin-top:12px">MY LETTERS</h3>'+(a.s.length?a.s.map(l=>'<div class="jr2"><small>Sent '+fd(l.t)+'</small><br>'+jrEsc(l.x)+(l.r?'<div style="margin-top:6px;border-top:1px solid #fff3;padding-top:6px"><small>Reply '+fd(l.r.t)+' \u00B7 gift $'+l.r.g+'</small><br>'+jrEsc(l.r.x)+'</div>':'<div style="margin-top:6px;opacity:.7"><small>Waiting for a reply\u2026</small></div>')+'</div>').join(''):'<p style="font-size:13px;opacity:.85">No letters yet.</p>')}
ltPop.addEventListener('click',e=>{if(e.target===ltPop||e.target.hasAttribute('data-x')){ltPop.style.display='none';return}
 if(e.target.closest('[data-write]')){const a=ltLoad(),news=ltNews(),last=a.s.length?a.s[0].t:0;if(!news.length||Date.now()<last+LCD){ltRender();return}
  let pe=window.prompt('Add a personal line to your letter (optional)');if(pe===null)return;pe=(pe||'').trim().slice(0,160);
  const body='Dear friends and supporters, here is what God has been doing lately: '+news.map(x=>x.replace(/\.$/,'')).join('; ')+'.'+(pe?' '+pe:'')+' Thank you for standing with me.';
  a.s.unshift({t:Date.now(),x:body,k:news.length,p:pe?1:0,r:null});ltSave(a);ae('stat','letters_sent',1);try{jrAdd('Sent a letter to my supporters')}catch(er){}ltRender();try{say('\u2709\uFE0F Letter sent')}catch(er){}}});
window.gcLetters=()=>{ltDeliver();ltRender();ltPop.style.display='flex'};
setInterval(ltDeliver,20000);setTimeout(ltDeliver,4000);

// ---- v63 world news board: holidays today and this week around the world, nearest first, with a button to travel there
const NW_=[['us','United States',38.9,-77.04],['gb','United Kingdom',51.5,-.12],['ca','Canada',45.42,-75.7],['au','Australia',-35.28,149.13],['nz','New Zealand',-41.29,174.78],['jp','Japan',35.68,139.69],['kr','South Korea',37.57,126.98],['in','India',28.61,77.21],['ph','Philippines',14.6,120.98],['th','Thailand',13.75,100.5],['vn','Vietnam',21.03,105.85],['id','Indonesia',-6.2,106.85],['my','Malaysia',3.14,101.69],['sg','Singapore',1.35,103.82],['pk','Pakistan',33.68,73.05],['bd','Bangladesh',23.81,90.41],['tr','Turkey',39.93,32.86],['eg','Egypt',30.04,31.24],['za','South Africa',-25.75,28.19],['ng','Nigeria',9.08,7.4],['ke','Kenya',-1.29,36.82],['ug','Uganda',.35,32.58],['tz','Tanzania',-6.16,35.75],['et','Ethiopia',9.03,38.74],['gh','Ghana',5.6,-.19],['rw','Rwanda',-1.95,30.06],['zm','Zambia',-15.39,28.32],['zw','Zimbabwe',-17.83,31.05],['mx','Mexico',19.43,-99.13],['br','Brazil',-15.79,-47.88],['ar','Argentina',-34.6,-58.38],['cl','Chile',-33.45,-70.67],['co','Colombia',4.71,-74.07],['pe','Peru',-12.05,-77.04],['ec','Ecuador',-.18,-78.47],['ve','Venezuela',10.48,-66.9],['bo','Bolivia',-16.5,-68.15],['gt','Guatemala',14.63,-90.51],['cr','Costa Rica',9.93,-84.08],['pa','Panama',8.98,-79.52],['do','Dominican Republic',18.49,-69.93],['jm','Jamaica',17.97,-76.79],['ht','Haiti',18.54,-72.34],['sv','El Salvador',13.69,-89.19],['hn','Honduras',14.07,-87.19],['ni','Nicaragua',12.13,-86.25],['fr','France',48.86,2.35],['de','Germany',52.52,13.4],['it','Italy',41.9,12.5],['es','Spain',40.42,-3.7],['pt','Portugal',38.72,-9.14],['nl','Netherlands',52.37,4.9],['be','Belgium',50.85,4.35],['ch','Switzerland',46.95,7.45],['at','Austria',48.21,16.37],['pl','Poland',52.23,21.01],['cz','Czechia',50.08,14.44],['hu','Hungary',47.5,19.04],['ro','Romania',44.43,26.1],['gr','Greece',37.98,23.73],['ua','Ukraine',50.45,30.52],['se','Sweden',59.33,18.07],['no','Norway',59.91,10.75],['fi','Finland',60.17,24.94],['dk','Denmark',55.68,12.57],['ie','Ireland',53.35,-6.26]];
// v152: the new countries join the world news board
[['cn','China',39.9,116.4],['tw','Taiwan',25.03,121.56],['cm','Cameroon',3.85,11.5],['sn','Senegal',14.69,-17.45],['ci','IvoryCoast',6.82,-5.28],['ml','Mali',12.64,-8.0],['mz','Mozambique',-25.97,32.57],['ao','Angola',-8.84,13.23],['ss','SouthSudan',4.85,31.58],['lr','Liberia',6.3,-10.8],['sl','SierraLeone',8.48,-13.23],['so','Somalia',2.05,45.32],['tn','Tunisia',36.8,10.18],['ma','Morocco',34.02,-6.84],['dz','Algeria',36.75,3.06],['jo','Jordan',31.95,35.93],['lb','Lebanon',33.89,35.5],['sa','SaudiArabia',24.71,46.68],['ae','UnitedArabEmirates',24.45,54.38],['qa','Qatar',25.29,51.53],['kw','Kuwait',29.38,47.99],['om','Oman',23.59,58.41],['bh','Bahrain',26.23,50.59],['ir','Iran',35.69,51.39],['iq','Iraq',33.31,44.36],['af','Afghanistan',34.53,69.17],['np','Nepal',27.7,85.32],['lk','SriLanka',6.93,79.86],['mm','Myanmar',19.76,96.08],['kh','Cambodia',11.56,104.92],['la','Laos',17.97,102.6],['mn','Mongolia',47.89,106.91],['kz','Kazakhstan',51.17,71.45],['uz','Uzbekistan',41.3,69.24],['kg','Kyrgyzstan',42.87,74.59],['tj','Tajikistan',38.56,68.77],['az','Azerbaijan',40.41,49.87],['hk','HongKong',22.32,114.17],['fj','Fiji',-18.14,178.44],['pg','PapuaNewGuinea',-9.44,147.18],['ws','Samoa',-13.83,-171.76],['tt','TrinidadandTobago',10.65,-61.51],['gy','Guyana',6.8,-58.16],['bb','Barbados',13.1,-59.61],['bs','Bahamas',25.05,-77.36],['bz','Belize',17.25,-88.77],['is','Iceland',64.15,-21.94],['lu','Luxembourg',49.61,6.13],['mt','Malta',35.9,14.51],['cy','Cyprus',35.19,33.38],['hr','Croatia',45.81,15.98],['sk','Slovakia',48.15,17.11],['ba','BosniaandHerzegovina',43.86,18.41],['al','Albania',41.33,19.82],['mk','NorthMacedonia',42.0,21.43],['md','Moldova',47.01,28.86],['by','Belarus',53.9,27.57],['ru','Russia',55.76,37.62],['me','Montenegro',42.44,19.26],['xk','Kosovo',42.66,21.17],['mu','Mauritius',-20.16,57.5],['sr','Suriname',5.85,-55.2],['sd','Sudan',15.5,32.56],['ly','Libya',32.89,13.19],['ye','Yemen',15.37,44.19],['sy','Syria',33.51,36.29],['bn','Brunei',4.89,114.94],['mv','Maldives',4.18,73.51],['bf','BurkinaFaso',12.37,-1.52],['td','Chad',12.13,15.05],['ne','Niger',13.51,2.11],['gm','Gambia',13.45,-16.58]].forEach(c=>{if(!NW_.some(x=>x[0]===c[0]))NW_.push(c)});
const nwHav=(a,b,c,d)=>{const r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)**2;return 12742*Math.asin(Math.sqrt(h))};
{const st=document.createElement('style');st.textContent='.nw1{margin:6px 0;font-size:13px}.nw1 b{display:block}.nwc{display:inline-block;margin:2px 4px 2px 0;padding:3px 8px;border-radius:12px;background:#0005;border:1px solid #fff4;color:#fff;font-size:12px;cursor:pointer}.nwc:hover{background:#287b4b}';document.head.appendChild(st)}
const np_=document.createElement('div');np_.id='newsPop';np_.className='pop';
np_.innerHTML='<div class="popCard how"><h2>\uD83D\uDCF0 World news board <button class="x" data-x>Close</button></h2><div id="nwBody"></div></div>';document.body.appendChild(np_);
function nwRender(){const ll=toLL(P.position.x,P.position.z),here=(typeof placeCC==='string'?placeCC:'').toLowerCase(),hn=(NW_.find(c=>c[0]===here)||[])[1];
 const dis_=(typeof dis!=='undefined'&&dis)?'<div class="nw1">\u26A0\uFE0F Active near you: <b style="display:inline">'+jrEsc(dis.type)+'</b></div>':'';
 const wx_=(typeof wxKey==='string')?String(wxKey).replace(/_/g,' '):'';
 let hols=[];try{hols=window.gcWorldHols?gcWorldHols(NW_.map(c=>c[0]),7):[]}catch(e){}
 const by={};hols.forEach(h=>{const k=h.days+'|'+h.n;(by[k]=by[k]||{days:h.days,n:h.n,i:h.i,cc:[]}).cc.push(h.cc)});
 const list=Object.values(by).sort((a,b)=>a.days-b.days||b.cc.length-a.cc.length).slice(0,40);
 const line=h=>{const cs=h.cc.map(c=>NW_.find(x=>x[0]===c)).filter(Boolean).map(c=>({c,d:nwHav(ll[0],ll[1],c[2],c[3])})).sort((a,b)=>a.d-b.d),show=cs.slice(0,6);
  return '<div class="nw1"><b>'+h.i+' '+jrEsc(h.n)+'</b>'+show.map(o=>'<span class="nwc" data-go="'+o.c[2]+','+o.c[3]+'" data-nm="'+jrEsc(o.c[1])+'" data-hol="'+jrEsc(h.n)+'">'+jrEsc(o.c[1])+' \u00B7 '+gcFar(o.d)+'</span>').join('')+(cs.length>6?'<small> and '+(cs.length-6)+' more</small>':'')+'</div>'};
 const T=list.filter(h=>h.days===0),W=list.filter(h=>h.days>0);
 document.getElementById('nwBody').innerHTML='<h3>WHERE YOU ARE</h3><div class="nw1">'+jrEsc(hn||'Open water or unlisted country')+(wx_?' \u00B7 weather: '+jrEsc(wx_):'')+'</div>'+dis_+(window.gcSmugNews?gcSmugNews(here):'')
  +'<h3 style="margin-top:12px">TODAY AROUND THE WORLD</h3>'+(T.length?T.map(line).join(''):'<p style="font-size:13px;opacity:.85">No holidays listed today. Check the week ahead.</p>')
  +'<h3 style="margin-top:12px">THIS WEEK</h3>'+(W.length?W.map(h=>'<div style="font-size:12px;opacity:.7;margin-top:6px">in '+h.days+(h.days===1?' day':' days')+'</div>'+line(h)).join(''):'<p style="font-size:13px;opacity:.85">Nothing special coming up in the next 7 days.</p>')
  +'<p style="font-size:12px;opacity:.7;margin-top:10px">Tap a place to travel there. Churches there get extra people on holidays.</p>'}
np_.addEventListener('click',e=>{if(e.target===np_||e.target.hasAttribute('data-x')){np_.style.display='none';return}
 const b=e.target.closest('[data-go]');if(!b)return;const g=b.getAttribute('data-go').split(',').map(Number),nm=b.getAttribute('data-nm'),hol=b.getAttribute('data-hol');
 if(!true)return;np_.style.display='none';try{teleport(g[0],g[1])}catch(er){return}
 ae('stat','news_trips',1);if(/Chinese New Year|Diwali|Eid al-|Ramadan|Hanukkah|Passover|Rosh Hashanah|\bHoli\b|Vesak|Yom Kippur|Sukkot|Buddha.s Birthday|Songkran|Nowruz/.test(hol||''))ae('stat','festival_trips',1);if(/Yom Kippur/.test(hol||''))ae('stat','kippur_trips',1);if(/Sukkot/.test(hol||''))ae('stat','sukkot_trips',1);if(/Buddha.s Birthday/.test(hol||''))ae('stat','buddha_trips',1);if(/Songkran/.test(hol||''))ae('stat','songkran_trips',1);if(/Nowruz/.test(hol||''))ae('stat','nowruz_trips',1);if(/\bHoli\b/.test(hol||''))ae('stat','holi_trips',1);if(/Rosh Hashanah/.test(hol||''))ae('stat','rosh_trips',1);if(/Vesak/.test(hol||''))ae('stat','vesak_trips',1);if(/Eid al-/.test(hol||''))ae('stat','eid_trips',1);if(/Diwali/.test(hol||''))ae('stat','diwali_trips',1);if(/Chinese New Year/.test(hol||''))ae('stat','cny_trips',1);try{jrAdd('Traveled to '+nm+' to see '+hol)}catch(er){}});
window.gcNews=()=>{nwRender();np_.style.display='flex';ae('stat','news_opens',1)};
// one friendly tip after a little play time for people who have never opened the guide
if(get('gc_howto')!=='1'){let n=0;const iv=setInterval(()=>{try{if(typeof paused!=='undefined'&&!paused)n++;if(n>=6){clearInterval(iv);if(get('gc_howto')!=='1'){sayS('Tip: open Phone > Settings > How to play');set('gc_howto','tip')}}}catch(e){}},5000)}
// --- backup and restore
const bp=document.createElement('div');bp.id='backupPop';bp.className='pop';
bp.innerHTML='<div class="popCard bk"><h2>\uD83D\uDCBE Backup &amp; restore <button class="x" data-x>Close</button></h2><p style="font-size:13px;margin:0 0 6px">Download your saved game (money, churches, houses, garage, job, bank, pack and settings on this device) as a file. Load it later to put everything back.</p><button id="bkDown">Download backup</button><div style="font-size:12px;margin-top:10px;opacity:.85">Load a backup file (replaces what is saved on this device):</div><input id="bkFile" type="file" accept=".json,application/json"><div id="bkNote" style="font-size:13px;margin-top:6px"></div></div>';
document.body.appendChild(bp);
bp.addEventListener('click',e=>{if(e.target===bp||e.target.hasAttribute('data-x'))bp.style.display='none'});
const SKIP=/^(gc_profiles|gc_cloudt_|gc_mp_id)/;
function collect(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('gc_')===0&&!SKIP.test(k)){const v=localStorage.getItem(k);if(typeof v==='string')o[k]=v}}}catch(e){}return o}
$('bkDown').onclick=()=>{try{const keys=collect(),blob=new Blob([JSON.stringify({game:'great-commission',v:1,saved:new Date().toISOString(),keys:keys})],{type:'application/json'}),a=document.createElement('a'),d=new Date();
 a.href=URL.createObjectURL(blob);a.download='great-commission-backup-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
 ae('stat','backups_made',1);$('bkNote').textContent='Backup downloaded ('+Object.keys(keys).length+' items).'}catch(e){$('bkNote').textContent='Could not make the backup file.'}};
$('bkFile').onchange=ev=>{const f=ev.target.files&&ev.target.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{try{const o=JSON.parse(r.result);if(!o||o.game!=='great-commission'||!o.keys||typeof o.keys!=='object')throw 0;const ks=Object.keys(o.keys).filter(k=>k.indexOf('gc_')===0&&!SKIP.test(k)&&typeof o.keys[k]==='string');if(!ks.length)throw 0;
  if(!true)return;
  ks.forEach(k=>set(k,o.keys[k]));try{if(typeof acct!=='undefined'&&acct)set('gc_cloudt_'+acct.id,String(Date.now()))}catch(e){}
  $('bkNote').textContent='Backup loaded. Reloading...';setTimeout(()=>location.reload(),600)}catch(e){$('bkNote').textContent='That file is not a Great Commission backup.'}};
 r.readAsText(f)};
window.gcBackup=()=>{$('bkNote').textContent='';$('bkFile').value='';bp.style.display='flex'};
})();
;

// #### 30-jail.js
// ================= v86 JAIL (v136: sentences run from 1 to 10 minutes, and the escape tunnel needs 10 digs) =================
(function(){
const BX=-30000,BZ=-52000,H=3.6,FU=[],ST=[],gC={},mC={},GD=[];let JX=BX,JZ=BZ,HW=28,HD=20,tier='county',NEED=10,tools={};
const TL=()=>tier==='solo'?'\ud83d\udd12 SOLITARY':tier==='prison'?'\ud83c\udfdb\ufe0f PRISON':'\u26d3\ufe0f COUNTY JAIL',ev=(...a)=>{try{window.gcJailEv&&window.gcJailEv(...a)}catch(e){}};
function setTier(t){tier=t==='solo'||t==='prison'?t:'county';if(tier==='solo'){JX=BX+100;JZ=BZ;HW=22;HD=20}else{JX=BX;JZ=BZ;HW=28;HD=20}NEED=tier==='prison'?15:10;tools={}}
const bf=ms=>{const f=window.gcBailFee?window.gcBailFee(ms):Math.ceil(ms/60000)*50;return Math.round(f*(tier==='solo'?3:tier==='prison'?1.5:1))};
let room=null,st=null,end=0,why='',cd={},cur=null,sp={};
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
function build(){if(tier==='solo')buildSolo();else buildMain()}
function buildSolo(){FU.length=0;ST.length=0;GD.length=0;try{window.gcSoloReset&&gcSoloReset()}catch(e){}sp={door:0,key:0,pow:0,fails:0,cool:0};
 // v215: solitary is a cell (north) plus a hallway with a guard office, a supply closet, a power room and an exit gate. The cell door only opens when the lock puzzle is solved.
 const g=new THREE.Group(),wc=0x6d6d6a;
 B(g,44,.2,40,0,-.1,0,0x4a4c4e);B(g,44,.2,40,0,H+.1,0,0x2e2f31);
 S(g,8.4,H,.25,0,-16.1,wc);S(g,.25,H,8.4,-4.1,-12,wc);S(g,.25,H,8.4,4.1,-12,wc);S(g,3.2,H,.25,-2.5,-7.9,wc);S(g,3.2,H,.25,2.5,-7.9,wc);B(g,1.8,H-2.4,.25,0,2.4+(H-2.4)/2,-7.9,wc);
 sp.dm=B(g,1.8,2.4,.18,0,1.2,-7.95,0x3a3d40);B(g,.9,.18,.06,0,1.5,-7.8,0x111);sp.df={x:JX,z:JZ-7.95,w:1.8,d:.4};FU.push(sp.df);
 sign(g,'SOLITARY CELL',0,3,-15.9,2.6,'#3a1f1f');
 S(g,2.2,.6,1,-2.6,-14.8,0x4a4a4a);stn(-2.6,-13.5,'bunk','🛏️ LIE ON THE BUNK · E');B(g,.5,.6,.5,2.9,.3,-15.3,0xb8bbbd);
 B(g,.12,.8,.6,3.95,1.3,-9.4,0x222a30);B(g,.06,.14,.14,3.86,1.5,-9.4,0xe5483d,0x802010);
 stn(0,-9,'slot','🍞 MEAL SLOT IN THE DOOR · E');stn(2.4,-12.4,'pace','🚶 PACE THE CELL · E');stn(-2.6,-10.7,'pray','🙏 PRAY QUIETLY · E');
 stn(0,-8.4,'door','🚪 CALL THE GUARD · E');stn(3.2,-9.4,'solopuz','🔐 PICK THE CELL LOCK · E');
 // hallway shell
 S(g,17.9,H,.25,-13.05,-7.9,wc);S(g,17.9,H,.25,13.05,-7.9,wc);S(g,.25,H,7,-21.8,-4.4,wc);S(g,.25,H,2.3,21.8,-6.75,wc);S(g,.25,H,2.3,21.8,-2.05,wc);
 for(const[w,x]of[[5.8,-19.1],[7.6,-10],[13.1,2.75],[10.3,16.85]])S(g,w,H,.25,x,-.9,wc);
 // supply closet (a place to duck out of sight), guard office, power room
 S(g,.25,H,4.9,-18,1.55,wc);S(g,.25,H,4.9,-12,1.55,wc);S(g,6.25,H,.25,-15,4,wc);B(g,6,.03,4.9,-15,.02,1.55,0x555a5e);S(g,4,.6,.6,-15,3.3,0x7a5a3a);B(g,.2,1.6,.2,-13,.8,2,0x9a8a5a);
 S(g,.25,H,10,-9,4.1,wc);S(g,.25,H,10,-1,4.1,wc);S(g,8.25,H,.25,-5,9,wc);B(g,8,.03,10,-5,.02,4.1,0x4a3a2a);S(g,3,.9,1.2,-5,6,0x6b4a2b);S(g,1,1.6,.6,-8.2,8.5,0x555c63);stn(-5,4.6,'solokey','🔑 SEARCH THE DESK · E');
 S(g,.25,H,10,6,4.1,wc);S(g,.25,H,10,15,4.1,wc);S(g,9.25,H,.25,10.5,9,wc);B(g,9,.03,10,10.5,.02,4.1,0x3a4a52);B(g,1.8,2,.4,10.5,1.4,8.6,0x555c63);B(g,.2,.2,.05,10.1,2,8.38,0xe5483d,0x801010);B(g,.2,.2,.05,10.9,2,8.38,0x2fa35a,0x104020);stn(10.5,7.3,'solopow','⚡ OPEN THE BREAKER BOX · E');
 sign(g,'SUPPLY CLOSET',-15,3,-1.1,2.6,'#444');sign(g,'GUARD OFFICE',-5,3,-1.1,2.6,'#14264f');sign(g,'POWER ROOM',10.5,3,-1.1,2.6,'#6a4a14');sign(g,'EXIT GATE',21.5,3.1,-4.4,2.4,'#7a1f1f',-Math.PI/2);
 sp.gm=B(g,.2,2.6,2.4,21.8,1.3,-4.4,0x2a3a4a);sp.gf={x:JX+21.8,z:JZ-4.4,w:.4,d:2.4};FU.push(sp.gf);stn(20.4,-4.4,'solognt','🚪 OPEN THE EXIT GATE · E');
 // patrolling guards with a light cone showing where they look
 for(const[x,z,a,b]of[[-12,-5.5,-19,6],[14,-3.2,2,19]]){const p=person(g,x,z,0x1f3f7a,1);GD.push({m:p,pts:[[JX+a,JZ+z],[JX+b,JZ+z]],i:0});
  const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute([0,.05,0,-5.6,.05,8,5.6,.05,8],3));
  p.add(new THREE.Mesh(gm,new THREE.MeshBasicMaterial({color:0xffe9a0,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false})))}
 const a=gcAmb();try{a.intensity*=.6}catch(e){}g.add(a);
 for(const[x,z,i]of[[0,-12,.25],[-14,-4.4,.4],[0,-4.4,.4],[14,-4.4,.4],[-5,3,.3],[10.5,3,.3],[-15,1.5,.2]]){const l=new THREE.PointLight(0xb0b8c0,i,16);l.position.set(JX+x,3,JZ+z);g.add(l)}
 sc.add(g);room=g}
function buildMain(){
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
 // visitor room (v214): glass counter, visitors on the far side
 B(g,9,.04,8,-13,.02,15.5,0x6f7f93);sign(g,'VISITORS',-13,3.1,11.7,2.6,'#2a4a6a');
 S(g,8,1,.5,-13,15.5,0x6a4a2c);{const gl=new THREE.Mesh(geo(8,1.6,.05),new THREE.MeshBasicMaterial({color:0x9fd0ff,transparent:true,opacity:.28}));gl.position.set(JX-13,1.8,JZ+15.5);g.add(gl)}
 S(g,.2,2.8,4.5,-17.6,17.75,0x9a9a96);S(g,.2,2.8,4.5,-8.4,17.75,0x9a9a96);
 for(const x of[-15,-11]){B(g,.6,.5,.6,x,.25,14.2,0x5b3a21);B(g,.6,.5,.6,x,.25,16.9,0x5b3a21);person(g,x,17.6,x<-13?0x7a4a8a:0x3a7a5a).rotation.y=Math.PI}
 stn(-13,14.2,'visit','🤝 VISITOR ROOM · E');
 stn(0,18.8,'door','🚪 FRONT DOOR · E');
 g.add(gcAmb());for(const[x,z]of[[-23,0],[-23,12],[-9,-4],[-9,8],[15,-4],[15,12],[0,16],[-13,16]]){const l=new THREE.PointLight(0xc4cbd2,.3,16);l.position.set(JX+x,3,JZ+z);g.add(l)}
 sign(g,tier==='prison'?'STATE PRISON':'COUNTY JAIL',14,3,19.7,3.6,tier==='prison'?'#3a1f1f':'#14264f');
 if(tier==='prison'){guard(g,10,-12,[[6,-12],[26,-12]]);guard(g,-20,14,[[-20,14],[-20,-6]]);guard(g,18,2,[[18,2],[18,-6],[6,-6]])}
 sc.add(g);room=g}
function blk(x,z,r){if(x<JX-HW+.3+r||x>JX+HW-.3-r||z<JZ-HD+.3+r||z>JZ+HD-.3-r)return true;for(const f of FU)if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true;return false}
function camc(){cam.position.x=clamp(cam.position.x,JX-HW+.3,JX+HW-.3);cam.position.z=clamp(cam.position.z,JZ-HD+.3,JZ+HD-.3);cam.position.y=clamp(cam.position.y,.4,H-.3)}
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const hud=document.createElement('div');hud.style.cssText='display:none;position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);z-index:7;background:rgba(20,38,79,.9);color:#fff;border:2px solid #fff;border-radius:10px;padding:6px 12px;font:800 14px sans-serif;text-align:center;pointer-events:none';document.body.appendChild(hud);
const bt=document.createElement('button');bt.id='jailBtn';bt.style.cssText='display:none;background:#14264f;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bt);
const jb={spoon:0,digs:0,key:0,chap:0};
const gdist=()=>{if((tools.dis||0)>Date.now())return 99;let m=99;for(const o of GD){const d=Math.hypot(P.position.x-o.m.position.x,P.position.z-o.m.position.z);if(d<m)m=d}return m};
function caught(t){ae('stat','jail_caught',1);end=Math.min(end+60000,Date.now()+(tier==='solo'?900000:600000));jb.spoon=0;jb.digs=0;jb.key=0;tools={};sv();ev('caught',tier);sy('🚨 '+t+' +1 minute on your sentence and your escape supplies were taken.')}
const sv=()=>{try{localStorage.setItem('gc_jail',JSON.stringify({end,why,x:st.x,z:st.z,yaw:st.yaw,tier}))}catch(e){}};
function enter(secs,reason,paid,tr,pl){if(room||window.HIN)return;jb.spoon=jb.digs=jb.key=jb.chap=jb.vis=0;setTier(tr);build();end=Date.now()+secs*1000;why=reason;st={x:P.position.x,z:P.position.z,yaw:yaw};if(pl&&pl.exit&&isFinite(pl.exit.x)&&isFinite(pl.exit.z)){st.x=pl.exit.x;st.z=pl.exit.z}sv();ev('enter',{tier,secs,why:reason,paid,pl});
 window.HIN={blk,cam:camc,jail:1};P.position.set(JX,0,JZ+(tier==='solo'?-9.8:HD-1.8));yaw=Math.PI;pitch=0;try{gcSfx('door')}catch(e){}
 if(paid!=null&&!(window.gcJailBook))sy('⛓️ Booked for '+reason+'. Fine $'+paid+'. Sentence: '+fmt(secs*1000)+'. Activities are open: cafeteria, gym, yard, chapel and more.')}
function release(esc,msg){if(!room)return;const wasT=tier;window.HIN=null;P.position.set(st.x,0,st.z);yaw=st.yaw;sc.remove(room);room.traverse(o=>{if(o.material&&o.material.map)o.material.map.dispose()});room=null;st=null;setTier('county');hud.style.display='none';bt.style.display='none';try{localStorage.removeItem('gc_jail');gcSfx('door')}catch(e){}ev('release',!!esc,wasT,!!msg);
 if(esc){ae('stat','jail_escapes',1);try{const N=window.gcNPC;if(N&&N.POL.mode>0){N.POL.wanted=Math.max(N.POL.wanted,3);N.POL.loseT=0;N.POL.catchT=0;N.POL.hideT=0;N.dispatch()}}catch(e){}sy('🏃 You escaped from jail, and now the police are hunting you. Running makes it worse. Serving your time would have been easier.')}else if(msg){sy(msg)}else{ae('stat','jail_terms',1);if(wasT==='prison')ae('stat','jail_prison',1);if(wasT==='solo')ae('stat','jail_solo',1);sy('🔓 You served your time and were released. Stay out of trouble!')}}
const LINES={pace:['Four steps, turn, four steps. You count the bricks.','You walk the cell until your legs ache. The quiet is loud.'],pray:['You kneel on the cold floor and pray. Nobody is here, and yet you are not alone.','"The Lord is near to the brokenhearted." You say the verse over and over until it settles in.','You thank God for one small thing. Then another. The hour feels lighter.'],gym:['You lift until your arms shake. Strong!','A guard nods: "Good form."','You run a few miles going nowhere.'],yard:['You breathe the fresh air in the yard.','Swish! Nothing but net.','You do a set of pull-ups.'],study:['The chaplain reads from the Gospel of John with a few inmates. You pray together.','"God can change anyone, no matter where they are." A quiet Bible study.'],read:['You read a worn paperback from the library.'],tv:['You watch the news with the other inmates.'],cards:['You finish a round of Uno. Nobody bets anything real.','Everyone laughs at the last Draw Four.'],chat:['"Don\'t end up back here, friend," says an inmate.','An inmate asks what you did. You tell him honestly.','"Pray for me?" an inmate whispers. You do.']},STAT={pace:'jail_acts',pray:'jail_acts',gym:'jail_gym',yard:'jail_yard',study:'jail_study',read:'jail_acts',tv:'jail_acts',cards:'jail_acts',chat:'jail_acts'};
function act(s){if(!room||!s)return;if(!window.__jailFx&&window.gcJailBusy&&gcJailBusy())return;const k=s.k;
 if(k==='door'){const l=end-Date.now();if(l<=0){release();return}const fee=bf(l);if(window.gcBailPay){window.gcBailPay(fee,l,()=>{ae('stat','fines_paid',fee);ae('stat','jail_bail',1);release()});return} /* v197: cash or debit card popup */ if(missionReward>=fee&&true){missionReward-=fee;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}ae('stat','fines_paid',fee);ae('stat','jail_bail',1);release();return}sy('🧑‍✈️ Guard: Not yet. '+fmt(l)+' left on your sentence. Bail is $'+fee+'.');return}
 if(k==='solopuz'||k==='solokey'||k==='solopow'||k==='solognt'){soloAct(k);return} if(k==='visit'){if(window.gcJailVisit)gcJailVisit({tier,used:()=>jb.vis|0,mark:i=>{jb.vis=(jb.vis|0)|(1<<i)},cut:ms=>{end-=Math.min(ms,Math.max(0,end-Date.now()));sv()}});return} if(Date.now()<(cd[k]||0)){sy('Give it a moment.');return}if(!window.__jailFx&&window.gcJailGame&&gcJailGame(k,s.l,()=>{window.__jailFx=1;try{act(s)}finally{window.__jailFx=0}}))return;cd[k]=Date.now()+(k==='meal'?45000:7000);
 if(k==='meal'){if(window.gcFeedAll)gcFeedAll(70,70);ae('stat','jail_meals',1);sy('🍽️ You eat a tray of chicken, rice and veggies. Hunger and thirst restored.')}
 else if(k==='slot'){cd[k]=Date.now()+90000;if(window.gcFeedAll)gcFeedAll(70,70);ae('stat','jail_meals',1);sy('🍞 A tray slides through the slot: bread, beans and a cup of water. Hunger and thirst restored.')}
 else if(k==='bunk'){if(window.gcRest)gcRest();sy('🛏️ You rest on your bunk. Energy is full again.')}
 else if(k==='spoon'){if(jb.spoon){sy('You already have a spoon hidden in your sleeve.');return}if(gdist()<6){caught('A guard saw you pocket a spoon.');return}if(Math.random()<.4){jb.spoon=1;sy('🥄 You slipped a spoon up your sleeve. Find a quiet moment to dig in your cell.')}else sy('🥄 Too many eyes on you. Try again.')}
 else if(k==='dig'){if(jb.digs>=NEED){if(!jb.key){sy('The tunnel ends at a locked steel grate. You need a guard keycard.');return}if(Math.random()<.1){caught('A searchlight caught you in the tunnel!');return}release(true);return}
  if(!jb.spoon){sy('You scrape at the wall with your bare hands. You need something to dig with.');return}if(gdist()<9){caught('A guard heard the scraping.');return}
  jb.digs=Math.min(NEED,jb.digs+((window.gcStrength&&gcStrength()>=5&&Math.random()<Math.min(.5,gcStrength()*.03))?2:1));sy('⛏️ You chip away at the wall ('+jb.digs+'/'+NEED+').'+(jb.digs>=NEED?' The tunnel is finished! Now you need a keycard to open the grate at the far end.':''))}
 else if(k==='keycard'){if(jb.key){sy('You already have a keycard.');return}const o=s.g,dx=P.position.x-o.m.position.x,dz=P.position.z-o.m.position.z,behind=dx*Math.sin(o.m.rotation.y)+dz*Math.cos(o.m.rotation.y)<0;
  if(((tools.dis||0)>Date.now()||behind)&&((tools.dis||0)>Date.now()||Math.random()<.5)){jb.key=1;sy('🗝️ You lifted a keycard from his belt. Nobody noticed.')}else caught(behind?'The guard felt your hand on his belt.':'The guard turned and saw you reaching for his belt.')}
 else if(k==='chat'){const I=[['Marcus','speeding and a crash'],['Dana','unpaid tickets'],['Eli','running from the police'],['Rosa','a hit and run she regrets'],['Tom','reckless driving'],['Jay','a bad night with a stolen car']],q=window.__jailInm||pk(I);window.__jailInm=null;let m={};const ky='gc_inmates_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');try{m=JSON.parse(localStorage.getItem(ky))||{}}catch(e){}const n=(m[q[0]]||0)+1;m[q[0]]=n;try{localStorage.setItem(ky,JSON.stringify(m))}catch(e){}
  sy(n===1?'💬 '+q[0]+': "I am in for '+q[1]+'. Nice to meet you."':'💬 '+q[0]+': "Good to see you again! That is '+n+' times we have talked. '+pk(['Keep praying for me.','I think I am going to change.','Tell me more about your faith.'])+'"');ae('stat','inmate_chats',1);ae('max','inmates_met',Object.keys(m).length)}
 else if(k==='chaplain'){if(jb.chap>=2){sy('🙏 The chaplain smiles: "I will be here all week. Keep your heart open, friend."');return}jb.chap++;const cut=Math.min(30000,Math.max(0,end-Date.now()));end-=cut;sv();ae('stat','jail_chaplain',1);
   sy(pk(['🙏 The chaplain prays with you. "Mercy is new every morning. You can start fresh."','🙏 "Being sorry is the first step. Making it right is the next." He prays for you and for the people you hurt.','🙏 "You are more than your worst day." You read a psalm together in the quiet chapel.'])+(cut>0?' A guard notices and takes '+Math.round(cut/1000)+' seconds off for good behavior.':''))}
 else{ae('stat',STAT[k],1);sy(pk(LINES[k]))}}

// ---- v215 solitary escape: lock puzzle -> sneak past guards -> keycard + breaker -> exit gate. Caught in the hallway = back in the cell, +15 minutes. ----
// v216: when the solitary sentence is served you are moved back into the regular jail and walk to the front door to leave
function fromSolo(){if(!room||tier!=='solo')return;sc.remove(room);room.traverse(o=>{if(o.material&&o.material.map)o.material.map.dispose()});room=null;jb.spoon=jb.digs=jb.key=jb.chap=jb.vis=0;setTier('county');build();P.position.set(JX,0,JZ+HD-1.8);yaw=Math.PI;pitch=0;cd={done:1};sv();ae('stat','jail_solo',1);try{gcSfx('door')}catch(e){}
 sy('\u2705 You served your time in solitary and a guard moved you back to the jail. Walk to the front door and press E to leave.')}
function resetSolo(){sc.remove(room);room.traverse(o=>{if(o.material&&o.material.map)o.material.map.dispose()});room=null;jb.spoon=jb.digs=jb.key=jb.chap=0;setTier('solo');build();P.position.set(JX,0,JZ-9.8);yaw=Math.PI;pitch=0;cd={};try{gcSfx('door')}catch(e){}}
function soloCaught(t){if(tier!=='solo'||!room)return;ae('stat','jail_caught',1);end=Math.max(end,Date.now())+900000;sv();ev('caught','solo');const l=end-Date.now();resetSolo();sy('🚨 '+t+' You are back in the cell with 15 more minutes on your sentence ('+fmt(l)+' left). The puzzle has changed.')}
function soloAct(k){if(tier!=='solo'||!window.gcSoloGame||(window.gcSoloBusy&&gcSoloBusy()))return;
 if(k==='solopuz'){if(sp.door){sy('The cell door is already open. Stay quiet and watch the guards.');return}if(Date.now()<sp.cool){sy('🔇 The guards are listening. Wait '+Math.ceil((sp.cool-Date.now())/1000)+' seconds.');return}
  gcSoloGame('lock',r=>{if(!room||tier!=='solo')return;if(r===true){sp.door=1;sp.dm.visible=false;const i=FU.indexOf(sp.df);if(i>=0)FU.splice(i,1);ae('stat','solo_locks',1);try{gcSfx('door')}catch(e){}sy('🔓 The lock clicked open! Guards patrol the hallway and their light shows where they look. Stay out of it, duck into the side rooms, find the keycard, cut the power, then reach the exit gate.')}
   else if(r===false){sp.cool=Date.now()+60000;sy('🔒 The lock jammed with a loud clunk. Wait a minute, then try again. The code has changed.')}})}
 else if(k==='solokey'){if(sp.key){sy('You already have the guard keycard.');return}
  gcSoloGame('key',r=>{if(!room||tier!=='solo')return;if(r===true){sp.key=1;sy('🗝️ The drawer slid open. You have the guard keycard!')}else if(r===false){sp.fails++;if(sp.fails>=3)soloCaught('The drawer alarm went off!');else sy('⚠️ The drawer rattled. '+(3-sp.fails)+' more mistake'+(3-sp.fails>1?'s':'')+' and the alarm sounds.')}})}
 else if(k==='solopow'){if(sp.pow){sy('The power to the exit gate is already cut.');return}
  gcSoloGame('pow',r=>{if(!room||tier!=='solo')return;if(r===true){sp.pow=1;sy('⚡ The power to the exit gate is cut.'+(sp.key?' Now run for the gate!':' You still need the guard keycard.'))}})}
 else{if(!sp.key||!sp.pow){sy('🚪 The gate is locked. You still need: '+[sp.key?'':'the guard keycard',sp.pow?'':'the power cut'].filter(Boolean).join(' and ')+'.');return}
  ae('stat','solo_escapes',1);sp.gm.visible=false;release(true)}}
setInterval(()=>{if(!room||tier!=='solo'||!sp.door)return;const pz=P.position.z-JZ;if(pz<-7.6||pz>-1)return; // the cell and the side rooms are out of sight
 for(const o of GD){const dx=P.position.x-o.m.position.x,dz=P.position.z-o.m.position.z,d=Math.hypot(dx,dz),fx=Math.sin(o.m.rotation.y),fz=Math.cos(o.m.rotation.y);if(d<2.2||(d<8&&(dx*fx+dz*fz)/(d||1)>.82)){soloCaught(d<2.2?'A guard bumped right into you.':'A guard spotted you in the hallway!');return}}},120);
// leaving the game or reloading never ends a sentence: the end time is saved and the jail comes back on load (see rj below)
addEventListener('beforeunload',e=>{if(room){try{sv()}catch(x){}e.preventDefault();e.returnValue=''}});addEventListener('pagehide',()=>{if(room)try{sv()}catch(x){}});
bt.onclick=()=>act(cur);
function toSolo(){if(!room||tier==='solo')return;sc.remove(room);room.traverse(o=>{if(o.material&&o.material.map)o.material.map.dispose()});room=null;jb.spoon=jb.digs=jb.key=jb.chap=0;setTier('solo');build();const l=Math.max(0,end-Date.now());end=Date.now()+Math.min(900000,Math.max(600000,l+300000));window.HIN={blk,cam:camc,jail:1};P.position.set(JX,0,JZ+(tier==='solo'?-9.8:HD-1.8));yaw=Math.PI;pitch=0;cd={};sv();try{gcSfx('door')}catch(e){}ev('enter',{tier,secs:Math.round((end-Date.now())/1000),why,moved:1})}
window.gcJailToSolo=toSolo;window.gcJailFree=msg=>{if(room)release(false,msg||'🔓 You walked out of jail.')};
window.gcJailAid=k=>{if(!room)return{ok:false,txt:'Your friend is not in jail any more.'};if(tier==='solo')return{ok:false,txt:'Nobody can reach a solitary cell.'};
 if(k==='tool'){if(jb.spoon)return{ok:false,txt:'They already have a tool.'};jb.spoon=1;return{ok:true,txt:'A tool was smuggled to you.'}}
 if(k==='dig'){if(jb.digs>=NEED)return{ok:false,txt:'The tunnel is already finished.'};if(!jb.spoon)jb.spoon=1;jb.digs=Math.min(NEED,jb.digs+2);return{ok:true,txt:'Your friend dug 2 more spots. Tunnel '+jb.digs+'/'+NEED+'.'}}
 if(k==='distract'){if((tools.dis||0)>Date.now())return{ok:false,txt:'The guards are already distracted.'};tools.dis=Date.now()+45000;return{ok:true,txt:'The guards are distracted for 45 seconds.'}}
 return{ok:false,txt:''}};
window.gcJailInfo=()=>room?{t:tier,w:why,e:end,f:bf(Math.max(0,end-Date.now())),x:st&&st.x,z:st&&st.z}:null;
window.gcJailTier=()=>room?tier:'';
const old=window.cpInteract;window.cpInteract=function(){if(room){act(cur);return true}return old?old.apply(this,arguments):false};
setInterval(()=>{if(!room){bt.style.display='none';return}const l=end-Date.now();if(tier==='solo'&&l<=0){fromSolo();return}hud.style.display='block';hud.textContent=TL()+' · '+why+' · '+(l>0?fmt(l)+' left':'Sentence served: go to the front door')+(tier==='solo'&&sp.door?' · 🗝️'+(sp.key?'✓':'✗')+' ⚡'+(sp.pow?'✓':'✗'):'')+(tier!=='solo'&&(jb.spoon||jb.digs||jb.key)?' · 🥄'+(jb.spoon?'✓':'✗')+' ⛏️'+jb.digs+'/'+NEED+' 🗝️'+(jb.key?'✓':'✗'):'');
 let b=null,bd=2.4;for(const s of ST){const d=Math.hypot(P.position.x-s.x,P.position.z-s.z);if(d<bd){bd=d;b=s}}if(!b&&tier!=='solo')for(const o of GD){const d=Math.hypot(P.position.x-o.m.position.x,P.position.z-o.m.position.z);if(d<1.8){b={k:'keycard',l:'🗝️ LIFT KEYCARD · E',g:o,x:o.m.position.x,z:o.m.position.z};break}}cur=b;
 if(b){bt.style.display='block';bt.textContent=b.k==='door'?(l<=0?'🔓 GET RELEASED · E':'🚪 PAY BAIL $'+bf(l)+' · E'):(b.k==='dig'&&jb.digs>=NEED?'🕳️ CRAWL THROUGH THE TUNNEL · E':b.l)}else bt.style.display='none';
 if(l<=0&&!cd.done){cd.done=1;sy('✅ Sentence served! Walk to the front door and press E to be released.')}},250);
setInterval(()=>{if(!room)return;for(const o of GD){const t=o.pts[o.i],p=o.m.position,dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);if(d<.3)o.i=(o.i+1)%o.pts.length;else{p.x+=dx/d*.09;p.z+=dz/d*.09;o.m.rotation.y=Math.atan2(dx,dz)}}},60);
window.gcJailGo=(lvl,paid,reason,opt)=>{try{const N=window.gcNPC,pr=Math.max(0,Math.min(4,((N&&N.POL&&N.POL.prior)||1)-1));let secs=Math.max(60,Math.min(600,[60,180,330][Math.max(0,Math.min(2,lvl-1))]+60*pr)),tr='county',pl=null;
  if(window.gcJailPlan){pl=gcJailPlan(lvl,reason,opt||{});if(pl){secs=pl.secs;tr=pl.tier}}cd={};enter(secs,reason||'Reckless driving',paid,tr,pl);return !!room}catch(e){return false}};
(function rj(){const sm=document.getElementById('startMenu');if(sm&&sm.style.display!=='none'){setTimeout(rj,1000);return}setTimeout(()=>{try{const j=JSON.parse(localStorage.getItem('gc_jail')||'null');if(j&&j.end>Date.now()&&!room&&!window.HIN&&typeof P!=='undefined'){setTier(j.tier);build();end=j.end;why=j.why;st={x:j.x,z:j.z,yaw:j.yaw};window.HIN={blk,cam:camc,jail:1};P.position.set(JX,0,JZ+(tier==='solo'?-9.8:HD-1.8));yaw=Math.PI;pitch=0;ev('resume',tier);sy('⛓️ You are still serving your sentence.')}else if(j)localStorage.removeItem('gc_jail')}catch(e){}},1500)})();
})();
;

// #### 31-turn-yourself-in.js
// ================= v137 TURN YOURSELF IN: while the police are after you (or searching), walk up to any police station and give yourself up =================
// Honest way out: no jail and no impound. The fine is halved (at least $50) and one earlier arrest is wiped from your record. Counts as the stat turned_in (achievement Owning It).
(function(){
const N=()=>window.gcNPC,ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const bt=document.createElement('button');bt.id='turnBtn';bt.style.cssText='display:none;background:#14264f;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='🏛️ TURN YOURSELF IN · E';
const st=document.getElementById('actStack');if(st)st.appendChild(bt);
function nearStation(r){let hit=false;try{const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{if(hit)return;for(const p of ch.polys||[]){if(p.bk!=='pol')continue;const dx=Math.max(p.x0-x,0,x-p.x1),dz=Math.max(p.z0-z,0,z-p.z1);if(Math.hypot(dx,dz)<r){hit=true;return}}})}catch(e){}return hit}
function ok(){const n=N();if(!n||!n.POL.mode)return false;if(window.HIN||paused||over)return false;if(typeof drv!=='undefined'&&drv&&(drv.t==='plane'||drv.t==='ski'))return false;return (n.POL.wanted>0||!!n.POL.search)&&!n.POL.hold}
function turnIn(){const n=N(),POL=n.POL;if(!ok()||!nearStation(14))return false;
 const base=POL.wanted>0?POL.fine:(POL.search&&POL.search.fine)||0,owed=Math.max(50,Math.round(base*.5)),paid=n.pay(owed);
 POL.prior=Math.max(0,(POL.prior||0)-1);n.clearWanted(false);ae('stat','turned_in',1);
 sy('🏛️ You walked in and told the truth. The officer thanked you for coming forward. Fine: $'+paid+' (halved), no jail, and your record is a little cleaner. Honesty is always the best road.');return true}
bt.onclick=()=>{turnIn()};
const old=window.cpInteract;window.cpInteract=function(){if(turnIn())return true;return old?old.apply(this,arguments):false};
setInterval(()=>{bt.style.display=(ok()&&nearStation(14))?'block':'none'},400);
})();
;

// #### 32-roadside-help.js
// ================= v138 ROADSIDE HELP (Good Samaritan): now and then a driver is stranded on the road ahead =================
// Every 75 s or so outdoors (not while police are after you) there is a 40% chance a traffic car 45 to 120 m away breaks down: it stops, an amber beacon spins above it and its hazard lights blink.
// Walk or drive up (within 10 m, vehicle nearly stopped) and press E. Help them (3 s), they insist on a thank-you gift, and you can offer to pray with them. Stats road_help and road_prayed.
// v147: see the separate v147 OUT OF GAS block below: your own car or motorbike out of gas can get help.
// v146: a driver with an empty gas tank can also be driven to the nearest gas station (you must be in a car): follow the marker, they pay for a gas can and thank you. Stat road_gasrides.
(function(){
const N=()=>window.gcNPC,ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
const WHO=['Daniel','Maria','Samuel','Grace','Ruth','Joel','Anna','Peter'];
const PROB=[['a flat tire','You change the tire together.'],['an empty gas tank','You bring a little gas and pour it in.'],['a dead battery','You find the cables and jump-start the engine.'],['an overheated engine','You wait for it to cool down and add some water.'],['a dead engine','',1]];
const mkG=new THREE.OctahedronGeometry(.55),mkM=new THREE.MeshBasicMaterial({color:0xffb000}),hzG=new THREE.BoxGeometry(.3,.2,.12);
const bt=document.createElement('button');bt.id='roadBtn';bt.style.cssText='display:none;background:#8a5a00;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='🚗 HELP THE DRIVER · E';
const st=document.getElementById('actStack');if(st)st.appendChild(bt);
let ev=null,tm=0,busy=false,pp=null,cbs={};window.gcRoadBusy=()=>!!ev||busy;
function ok(){const n=N();return !!n&&!window.HIN&&!paused&&!over&&!busy&&!(typeof drv!=='undefined'&&drv&&(drv.t==='plane'||drv.t==='ski'))&&!n.POL.wanted&&!n.POL.search&&!n.POL.hold&&!(typeof insideChurch!=='undefined'&&insideChurch)}
function near(){if(!ev||ev.tow||ev.truck||!ok())return false;const c=ev.c,d=Math.hypot(c.m.position.x-P.position.x,c.m.position.z-P.position.z);return d<10&&!(typeof drv!=='undefined'&&drv&&Math.abs(drv.v)>=4)}
function start(){const n=N();if(!n||ev||(window.gcHitchBusy&&gcHitchBusy()))return;const px=P.position.x,pz=P.position.z;
 const f=n.cars.filter(c=>c.m&&!c.cop&&!c.chase&&!c.pull&&!c.strand&&!(c.downT>0)).filter(c=>{const d=Math.hypot(c.m.position.x-px,c.m.position.z-pz);return d>45&&d<120});if(!f.length)return;
 const c=pk(f),who=pk(WHO),pr=Math.random()<.2?PROB[4]:pk(PROB.slice(0,4));c.strand=true;c.sp=0;c.stun=9;
 const mk=new THREE.Mesh(mkG,mkM);mk.position.y=3.2;c.m.add(mk);const hz=[];for(const x of[-.7,.7]){const h=new THREE.Mesh(hzG,mkM);h.position.set(x,.9,-2.3);c.m.add(h);hz.push(h)}
 ev={c,who,pr,mk,hz,t:0};sy('🚗 '+who+' is stranded up the road with '+pr[0]+'. Walk or drive over and press E to help.')}
function end(msg){if(!ev)return;const c=ev.c;c.strand=false;c.stun=0;try{c.m.remove(ev.mk);ev.hz.forEach(h=>c.m.remove(h))}catch(e){}ev=null;bt.style.display='none';if(msg)sy(msg)}
function card(html){if(!pp){pp=document.createElement('div');pp.id='roadPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&cbs[b.dataset.r])cbs[b.dataset.r]()})}pp.innerHTML='<div class="popCard">'+html+'</div>';pp.style.display='flex'}
function close(){if(pp)pp.style.display='none';paused=false;busy=false}
function give(a){try{missionReward+=a;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}}
const car2=()=>typeof drv!=='undefined'&&drv&&drv.t==='car';
function offer(){if(!near())return;busy=true;paused=true;bt.style.display='none';cbs={y:help,g:gasRide,t:callTow,n:close};
 card('<h2>🚗 Stranded driver</h2><p style="font-size:14px">'+ev.who+' has '+ev.pr[0]+' and has been waiting a while. '+(ev.pr[2]?'The engine is beyond a roadside fix, so they need a tow truck.':'Will you stop and help?')+'</p>'+(ev.pr[2]?'<button data-r="t">📞 Call a tow truck for them</button> ':'<button data-r="y">🤝 Help</button> ')+(ev.pr[0]==='an empty gas tank'&&car2()?'<button data-r="g">⛽ Drive them to a gas station</button> ':'')+'<button data-r="n">Not now</button>')}
function help(){const e=ev;cbs={};card('<h2>🔧 Helping '+e.who+'...</h2><p style="font-size:14px">'+e.pr[1]+'</p><p style="font-weight:800">Almost done...</p>');
 setTimeout(()=>{if(!ev){close();return}const r=20+Math.floor(Math.random()*41);give(r);ae('stat','road_help',1);if(window.gcOweHelp){window.gcOweHelp=false;ae('stat','pay_forward',1);sy('🔁 Pay it forward: someone jump-started you, and now you helped '+e.who+'.')}cbs={p:pray,w:wave};
  card('<h2>😊 All fixed</h2><p style="font-size:14px">'+e.who+' cannot thank you enough and insists on giving you <b>$'+r+'</b> for your trouble.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')},3000)}
// ---- v146: drive the stranded driver to a gas station ----
let thud=null;
function towFind(){let best=null,bd=1e12;const g=drv.g?drv.g.position:P.position;try{chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.x0===undefined||p.bk!=='fuel')continue;const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,d=Math.hypot(x-g.x,z-g.z);if(d<bd){bd=d;best={x,z,d}}}})}catch(x){}return best}
function towClear(){if(ev&&ev.tow&&ev.tow.mk){try{sc.remove(ev.tow.mk)}catch(x){}ev.tow.mk=null}if(thud)thud.style.display='none'}
function gasRide(){const e=ev;if(!e||!car2()){close();return}const f=towFind();if(!f||f.d>1500){close();sy('⛽ No gas station is mapped close enough. You could bring '+e.who+' a little gas instead (choose Help).');return}
 const mk=new THREE.Mesh(new THREE.OctahedronGeometry(1.6),new THREE.MeshBasicMaterial({color:0xffd000}));let y=0;try{y=gH(f.x,f.z)}catch(x){}mk.position.set(f.x,y+12,f.z);sc.add(mk);
 e.tow={x:f.x,z:f.z,t:0,mk,car:drv};try{e.c.m.remove(e.mk);e.hz.forEach(h=>e.c.m.remove(h))}catch(x){}bt.style.display='none';close();sy('⛽ '+e.who+' hops in. Drive to the gas station marker (about '+Math.round(f.d)+' m). Their car will wait.')}
function towEnd(msg){towClear();if(!ev)return;const c=ev.c;c.strand=false;c.stun=0;ev=null;bt.style.display='none';if(msg)sy(msg)}
function towTick(){const t=ev.tow,c=ev.c;c.stun=Math.max(c.stun||0,5);c.sp=0;t.mk.rotation.y+=.15;
 if(!car2()||drv!==t.car){towEnd('You left your car, so '+ev.who+' found another way to the gas station.');return}
 t.t+=.3;if(t.t>420){towEnd(ev.who+' got a ride from someone else.');return}
 const g=drv.g?drv.g.position:P.position,d=Math.hypot(t.x-g.x,t.z-g.z);
 if(!thud){thud=document.createElement('div');thud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);z-index:6;background:#8a5a00e6;border:2px solid #fff;border-radius:12px;padding:6px 12px;color:#fff;font:700 13px system-ui;pointer-events:none';document.body.appendChild(thud)}
 thud.style.display='block';thud.textContent='⛽ Taking '+ev.who+' to the gas station: '+gcDist(d,5);
 if(d<28&&Math.abs(drv.v)<4&&ok())towArrive()}
function towArrive(){const e=ev,r=30+Math.floor(Math.random()*51);towClear();busy=true;paused=true;ae('stat','road_gasrides',1);ae('stat','road_help',1);give(r);
 if(window.gcOweHelp){window.gcOweHelp=false;ae('stat','pay_forward',1);sy('🔁 Pay it forward: someone jump-started you, and now you helped '+e.who+'.')}
 cbs={p:tpray,w:towBye};card('<h2>⛽ Made it</h2><p style="font-size:14px">'+e.who+' buys a gas can and fills it. \u201cYou did not have to do that. Most people just drove by.\u201d They press <b>$'+r+'</b> into your hand for the gas and your trouble.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')}
function tpray(){const e=ev;cbs={w:towBye};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+e.who+' sets the gas can down and bows a head. \u201cThank you. I needed that more than the gas.\u201d</p><button data-r="w">👋 Wave goodbye</button>')}
function towBye(){const w=ev?ev.who:'';towEnd('⛽ '+w+' heads back to their car with the gas can. You made someone\'s day.');close()}
function pray(){const e=ev;cbs={w:wave};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style=\"font-size:14px\">'+e.who+' bows a head beside the road. \u201cThank you. I really needed that today.\u201d</p><button data-r="w">👋 Wave goodbye</button>')}
// ---- v149: a tow truck for a driver whose car cannot be fixed on the roadside ----
function callTow(){const e=ev;if(!e||!window.gcRoadRig){close();return}close();const g=gcRoadRig('truck'),c=e.c.m.position,a=Math.random()*6.283;let y=0;const sx=c.x+Math.cos(a)*120,sz=c.z+Math.sin(a)*120;try{y=gH(sx,sz)}catch(x){}
 g.position.set(sx,y,sz);sc.add(g);e.truck={g,ph:0,t:0};try{e.c.m.remove(e.mk);e.hz.forEach(h=>e.c.m.remove(h))}catch(x){}bt.style.display='none';sy('📞 You call a tow truck for '+e.who+'. It should be here in about 12 seconds. Stay nearby.')}
function truckEnd(){const e=ev;if(!e||!e.truck)return;try{sc.remove(e.truck.g)}catch(x){}e.c.strand=false;e.c.stun=0;ev=null;bt.style.display='none'}
function truckDone(){const e=ev,r=40+Math.floor(Math.random()*61);busy=true;paused=true;give(r);ae('stat','road_tows',1);ae('stat','road_help',1);
 if(window.gcOweHelp){window.gcOweHelp=false;ae('stat','pay_forward',1);sy('🔁 Pay it forward: someone helped you, and now you helped '+e.who+'.')}
 cbs={p:tpray2,w:twave};card('<h2>🚛 Towed away</h2><p style="font-size:14px">The tow truck hooks up '+e.who+'\u2019s car. \u201cI did not know who to call. Thank you for stopping.\u201d They insist on giving you <b>$'+r+'</b>.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')}
function tpray2(){const e=ev;cbs={w:twave};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+e.who+' bows a head by the tow truck. \u201cThank you. This day got a lot better.\u201d</p><button data-r="w">👋 Wave goodbye</button>')}
function twave(){const e=ev,w=e?e.who:'';if(e&&e.truck){try{const n=N();sc.remove(e.c.m);const i=n.cars.indexOf(e.c);if(i>=0)n.cars.splice(i,1)}catch(x){}const tk={g:e.truck.g,t:0};ev=null;bt.style.display='none';lv.push(tk)}close();sy('🚛 '+w+' rides off with the tow truck. A small kindness goes a long way.')}
const lv=[];
setInterval(()=>{for(let i=lv.length-1;i>=0;i--){const k=lv[i],g=k.g;k.t+=.05;g.position.x+=Math.sin(g.rotation.y)*.6;g.position.z+=Math.cos(g.rotation.y)*.6;try{g.position.y=gH(g.position.x,g.position.z)}catch(x){}if(k.t>6){try{sc.remove(g)}catch(x){}lv.splice(i,1)}}
 if(!ev||!ev.truck||busy)return;const e=ev,t=e.truck,c=e.c.m.position,g=t.g.position;e.c.stun=Math.max(e.c.stun||0,5);e.c.sp=0;t.t+=.05;
 if(t.t>120){truckEnd();sy('The tow truck could not get through. '+e.who+' found another way.');return}
 const dx=c.x-g.x,dz=c.z-g.z,d=Math.hypot(dx,dz);
 if(t.ph===0){if(d>9){const k=Math.min(10*.05,d-9);g.x+=dx/d*k;g.z+=dz/d*k;try{g.y=gH(g.x,g.z)}catch(x){}t.g.rotation.y=Math.atan2(dx,dz);const bc=t.g.userData.bc;if(bc){bc.rotation.y+=.3;bc.visible=((Date.now()/300)|0)%2===0}}else{t.ph=1;t.t=0}}
 else if(t.ph===1&&t.t>3)truckDone()},50);
function wave(){const w=ev?ev.who:'';end('🚗 '+w+' pulls back onto the road with a wave. A small kindness goes a long way.');close()}
const old=window.cpInteract;window.cpInteract=function(){if(near()){offer();return true}return old?old.apply(this,arguments):false};
bt.onclick=()=>offer();
setInterval(()=>{const n=N();if(!n||typeof P==='undefined')return;
 if(ev){if(!n.cars.includes(ev.c)){towClear();ev=null;bt.style.display='none';return}
  if(ev.tow){towTick();return}
  if(ev.truck){return}
  const c=ev.c;c.stun=Math.max(c.stun||0,5);c.sp=0;ev.t+=.3;ev.mk.rotation.y+=.15;const on=((Date.now()/450)|0)%2===0;ev.hz.forEach(h=>h.visible=on);
  if(ev.t>300&&!busy){end('Someone else stopped to help '+ev.who+'.');return}
  bt.style.display=near()?'block':'none'}
 else{if(!ok()){return}tm+=.3;if(tm>75){tm=0;if(Math.random()<.4&&(!window.gcEvents||gcEvents.can('stranded'))){const b0=ev;start();if(ev&&ev!==b0&&window.gcEvents)gcEvents.used('stranded')}}}},300);
})();
;

// #### 33-out-of-gas.js
// ================= v147 OUT OF GAS: when your own car or motorbike runs dry, help can come =================
// When the tank hits 0 and you have stopped, a button appears (or press E): wave down a passing driver (4 to 8 s wait, 80% someone stops, they give about 25% of a tank for free and you
// owe a kindness, window.gcOweHelp, so the next stranded driver you help fires Pay It Forward), or call roadside service ($35 car, $25 motorbike; a truck drives up in about 13 s and adds 35%).
// Nobody is ever pressured: you can pray with them, insist on paying a stranger $10, or just thank them. If your wallet is short, the truck charges what you have. Walk away more than 80 m and the help turns around (no charge).
// Stats: gas_stranger, gas_service, gas_repaid (achievements Kind Stranger, Help Is on the Way, Make It Right); prayers add to road_prayed.
(function(){
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
const WHO=['Daniel','Maria','Samuel','Grace','Ruth','Joel','Anna','Peter','Naomi','Caleb'],FEE={car:35,moto:25};
const bt=document.createElement('button');bt.id='gasHelpBtn';bt.style.cssText='display:none;background:#8a5a00;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='⛽ OUT OF GAS: GET HELP · E';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
const cb=document.createElement('button');cb.id='callProBtn';cb.style.cssText='display:none;background:#5a2a2a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';cb.textContent='📞 CALL A MECHANIC ($20)';if(stk)stk.appendChild(cb);
let busy=false,pp=null,cbs={},svc=null,cd=0,thud=null;const leaving=[];const BK={tire:'a flat tire',heat:'an overheated engine',batt:'a dead battery'};
const drvOK=()=>typeof drv!=='undefined'&&drv&&(drv.t==='car'||drv.t==='moto');
const calm=()=>{const n=window.gcNPC;return !!n&&!n.POL.wanted&&!n.POL.search&&!n.POL.hold};
function avail(){return drvOK()&&drv.fuel!=null&&drv.fuel<=0&&!drv.crashed&&Math.abs(drv.v)<1&&!window.HIN&&!paused&&!over&&!busy&&!svc&&Date.now()>=cd&&calm()&&!(typeof insideChurch!=='undefined'&&insideChurch)}
function card(html){if(!pp){pp=document.createElement('div');pp.id='gasHelpPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&!b.disabled&&cbs[b.dataset.r])cbs[b.dataset.r]()})}pp.innerHTML='<div class="popCard">'+html+'</div>';pp.style.display='flex'}
function close(){if(pp)pp.style.display='none';paused=false;busy=false}
function give(a){try{missionReward+=a;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}}
function refuel(v,add){v.fuel=Math.min(100,(v.fuel||0)+add);v.fw=0;v.fe=0;v.fd=1}
function rig(kind){const g=new THREE.Group(),B=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m};
 if(kind==='truck'){B(2.3,.5,6.4,0,.75,-.4,0x333333);B(2.2,.18,3.8,0,1.1,-1.5,0xd9a400);B(2.2,1.5,1.9,0,1.55,2.1,0xf0b400);B(1.9,.6,.08,0,1.95,3.07,0x8fd0ff);B(.9,.5,.6,0,1.45,-2.2,0xc0392b);
  for(const x of[-1.1,1.1])for(const z of[-2.2,2.4])B(.35,.9,.9,x,.45,z,0x111111);
  const bc=new THREE.Mesh(new THREE.OctahedronGeometry(.3),new THREE.MeshBasicMaterial({color:0xffb000}));bc.position.set(0,2.5,2.1);g.add(bc);g.userData.bc=bc}
 else{const c=pk([0x2a6ab0,0xb03a3a,0x3a8a4a,0x777777,0xd0d0d0]);B(1.9,.7,4.2,0,.7,0,c);B(1.7,.6,2.2,0,1.3,-.2,c);B(1.5,.4,.08,0,1.35,.9,0x8fd0ff);for(const x of[-.95,.95])for(const z of[-1.3,1.3])B(.3,.7,.7,x,.35,z,0x111111)}
 return g}
window.gcRoadRig=rig;
function clearHud(){if(thud)thud.style.display='none'}
function menu(){if(!avail())return;busy=true;paused=true;bt.style.display='none';const v=drv,fee=FEE[v.t]||35,rich=missionReward>=fee;cbs={d:flag,s:()=>callSvc(fee),n:close};
 card('<h2>⛽ Out of gas</h2><p style="font-size:14px">The engine coughs and goes quiet. You will not be stuck for long. What would you like to do?</p><button data-r="d">👋 Wave down a passing driver</button> <button data-r="s"'+(rich?'':' disabled')+'>📞 Call roadside service ($'+fee+')'+(rich?'':' (not enough cash)')+'</button> <button data-r="n">I will handle it myself</button><p style="font-size:12px;opacity:.8">You can also walk to a gas station, or use a fuel can from a gas station shop.</p>')}
function callMenu(){const b=window.gcBrokenInfo&&gcBrokenInfo();if(!b||busy||svc)return;busy=true;paused=true;cb.style.display='none';const rich=missionReward>=20;cbs={y:()=>{close();spawn('truck',b.v,{who:pk(WHO),kind:'fix',fee:20})},n:close};
 card('<h2>📞 Call a mechanic</h2><p style="font-size:14px">You have '+(BK[b.kind]||'a breakdown')+'. You can fix it yourself (stop and press E, it is free), or have a mechanic come out for about <b>$20</b>.</p><button data-r="y"'+(rich?'':' disabled')+'>🚛 Send a mechanic ($20)'+(rich?'':' (not enough cash)')+'</button> <button data-r="n">I will fix it myself</button>')}
function flag(){const v=drv;close();busy=true;sy('👋 You step out and wave at the passing traffic...');
 setTimeout(()=>{busy=false;if(!drvOK()||drv!==v||window.HIN||over)return;
  if(Math.random()<.2){cd=Date.now()+15000;sy('🚗 A few cars zoom past. Nobody stopped this time. Try again in a moment.');return}
  spawn('car',v,{who:pk(WHO),kind:'stranger'})},4000+Math.random()*4000)}
function callSvc(fee){const v=drv;if(missionReward<fee){close();return}close();spawn('truck',v,{who:pk(WHO),kind:'service',fee});}
function spawn(kind,v,o){const vp=v.g.position,a=Math.random()*6.283,D=kind==='truck'?130:90,sx=vp.x+Math.cos(a)*D,sz=vp.z+Math.sin(a)*D,g=rig(kind);let y=0;try{y=gH(sx,sz)}catch(e){}
 g.position.set(sx,y,sz);g.rotation.y=Math.atan2(vp.x-sx,vp.z-sz);sc.add(g);busy=false;
 svc={g,v,kind:o.kind,who:o.who,fee:o.fee||0,t:0,sp:kind==='truck'?10:12};
 sy(kind==='truck'?'📞 Roadside service is on the way. Stay near your vehicle.':'🚗 A driver is pulling over to help. Stay near your vehicle.')}
function drop(){if(svc){try{sc.remove(svc.g)}catch(e){}svc=null}clearHud()}
function leave(g){leaving.push({g,t:0,a:g.rotation.y+Math.PI*.15})}
function arrive(){const s=svc;if(!s)return;s.arr=1;busy=true;paused=true;clearHud();
 if(s.kind==='stranger'){refuel(s.v,25);ae('stat','gas_stranger',1);window.gcOweHelp=true;cbs={p:()=>prayer(s),r:()=>repay(s),w:()=>bye(s)};
  card('<h2>🚗 A kind stranger</h2><p style="font-size:14px">'+s.who+' pulls over, pops the trunk and pours a can of gas into your tank. \u201cEveryone runs dry sometimes. Just do the same for someone else.\u201d That is about a quarter of a tank, and they will not take a penny.</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="r"'+(missionReward>=10?'':' disabled')+'>💵 Insist on paying $10</button> <button data-r="w">👋 Thank them</button>')}
 else if(s.kind==='fix'){const pay=Math.max(0,Math.min(s.fee,Math.floor(missionReward)));if(pay>0)give(-pay);try{window.gcBrokenClear&&gcBrokenClear()}catch(e){}ae('stat','road_fixcalls',1);cbs={p:()=>prayer(s),w:()=>bye(s)};
  card('<h2>🔧 Roadside mechanic</h2><p style="font-size:14px">'+s.who+' gets under the hood and has you running again in a few minutes. '+(pay>=s.fee?'The fee is <b>$'+pay+'</b>.':pay>0?'You only had <b>$'+pay+'</b> on you, and '+s.who+' says that will do.':'You have no cash on you, and '+s.who+' waves it off. \u201cPay me back next time.\u201d')+'</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Thanks, I am good</button>')}
 else{const pay=Math.max(0,Math.min(s.fee,Math.floor(missionReward)));if(pay>0)give(-pay);refuel(s.v,35);ae('stat','gas_service',1);cbs={p:()=>prayer(s),w:()=>bye(s)};
  card('<h2>🚛 Roadside service</h2><p style="font-size:14px">'+s.who+' hops out of the truck, fills a can and tops you up by about a third of a tank. '+(pay>=s.fee?'The fee is <b>$'+pay+'</b>.':pay>0?'You only had <b>$'+pay+'</b> on you, and '+s.who+' says that will do.':'You have no cash on you, and '+s.who+' waves it off. \u201cPay me back next time.\u201d')+'</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Thanks, I am good</button>')}}
function prayer(s){cbs={w:()=>bye(s)};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+pk([s.who+' bows a head beside the road. \u201cThank you. I needed that today.\u201d',s.who+' takes off a cap and listens. \u201cNobody has prayed for me in years. Thank you.\u201d',s.who+' is quiet for a moment. \u201cI have been wondering if anyone was listening. Thank you for that.\u201d'])+'</p><button data-r="w">👋 Wave goodbye</button>')}
function repay(s){if(missionReward<10)return;give(-10);ae('stat','gas_repaid',1);cbs={p:()=>prayer(s),w:()=>bye(s)};card('<h2>💵 Making it right</h2><p style="font-size:14px">You press a ten into '+s.who+'\u2019s hand. They laugh and finally take it. \u201cThen I will pass it along to the next person who needs it.\u201d</p><button data-r="p">🙏 Offer to pray with them</button> <button data-r="w">👋 Wave goodbye</button>')}
function bye(s){const g=s.g;svc=null;leave(g);close();sy(s.kind==='stranger'?'🚗 '+s.who+' waves and drives off. Gas in the tank, and a little more faith in people. You owe a kindness to the next stranded driver.':'🚛 '+s.who+' waves and drives off. You are back on the road.')}
setInterval(()=>{for(let i=leaving.length-1;i>=0;i--){const l=leaving[i],g=l.g;l.t+=.05;g.rotation.y=l.a;g.position.x+=Math.sin(l.a)*.55;g.position.z+=Math.cos(l.a)*.55;try{g.position.y=gH(g.position.x,g.position.z)}catch(e){}if(l.t>6){try{sc.remove(g)}catch(e){}leaving.splice(i,1)}}
 if(!svc)return;const s=svc,vp=s.v.g.position,p=s.g.position,pl=(typeof drv!=='undefined'&&drv)?drv.g.position:P.position;s.t+=.05;
 if(s.kind==='fix'&&!s.arr&&!(window.gcBrokenInfo&&gcBrokenInfo())){const w=s.who;leave(s.g);svc=null;clearHud();if(busy)close();sy('🔧 You sorted it out yourself, so '+w+' turned around. No charge.');return}
 if(Math.hypot(pl.x-vp.x,pl.z-vp.z)>80||s.t>200||s.v.crashed){const w=s.who;leave(s.g);svc=null;clearHud();if(busy){close()}sy('🚗 '+w+' could not find you and turned around. No charge.');return}
 const dx=vp.x-p.x,dz=vp.z-p.z,d=Math.hypot(dx,dz);
 if(d>8){const k=Math.min(s.sp*.05,d-8);p.x+=dx/d*k;p.z+=dz/d*k;try{p.y=gH(p.x,p.z)}catch(e){}s.g.rotation.y=Math.atan2(dx,dz);const bc=s.g.userData.bc;if(bc){bc.rotation.y+=.3;bc.visible=((Date.now()/300)|0)%2===0}
  if(!thud){thud=document.createElement('div');thud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);z-index:6;background:#8a5a00e6;border:2px solid #fff;border-radius:12px;padding:6px 12px;color:#fff;font:700 13px system-ui;pointer-events:none';document.body.appendChild(thud)}
  thud.style.display='block';thud.textContent=(s.kind==='service'?'🚛 Roadside service arriving: ':s.kind==='fix'?'🔧 Mechanic arriving: ':'🚗 Help is on the way: ')+gcDist(d,5)}
 else if(!busy&&!paused&&!window.HIN&&!over)arrive()},50);
const old=window.cpInteract;window.cpInteract=function(){if(avail()){menu();return true}return old?old.apply(this,arguments):false};
bt.onclick=()=>menu();cb.onclick=()=>callMenu();
setInterval(()=>{if(typeof P==='undefined')return;const a=avail();bt.style.display=a?'block':'none';{const b=window.gcBrokenInfo&&gcBrokenInfo();cb.style.display=(b&&!a&&drvOK()&&Math.abs(drv.v)<3&&!busy&&!svc&&!paused&&!over&&!window.HIN&&calm())?'block':'none'}if(a&&!drv.gh){drv.gh=1;sy('📞 Out of gas? Press E to wave down a driver or call roadside service.')}},300);
})();
;

// #### 34-left-handed-layout.js
// ================= v150 LEFT-HANDED LAYOUT + BUTTON SIZE =================
// Menu > Screen, Text & HUD gets two buttons: "Controls: RIGHT-HANDED / LEFT-HANDED" (mirrors the joystick to the right, moves the action buttons to the bottom left, mirrors the plane buttons)
// and "Button size: NORMAL / LARGE / SMALL" (zoom on #actStack). Saved in localStorage (gc_hand = R or L, gc_btnsz = 0, 1 or 2). Stat ctl_changed (achievement Your Way).
(function(){
const rd=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},wr=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const SZ=['NORMAL','LARGE','SMALL'],ZM=[1,1.2,.85];
const st=document.createElement('style');st.id='handCss';
st.textContent='body.lefty #js{left:auto;right:24px}body.lefty #actStack{right:auto;left:10px;align-items:flex-start;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 24px);max-height:calc(100vh - env(safe-area-inset-top,0px) - 230px)}body.lefty #actStack>#chPanel{align-items:flex-start}body.lefty #cr{padding:0 148px 0 108px}body.lefty #plClimb,body.lefty #plDive,body.lefty #plExit{right:auto;left:16px}body.lefty #plThr,body.lefty #plBrk{right:auto;left:104px}';
document.head.appendChild(st);
let bh=null,bs=null;
function apply(){const L=rd('gc_hand','R')==='L',z=Math.max(0,Math.min(2,+rd('gc_btnsz','0')||0));if(document.body)document.body.classList.toggle('lefty',L);const s=document.getElementById('actStack');if(s)s.style.zoom=ZM[z];
 if(bh)bh.textContent='\uD83D\uDD90\uFE0F Controls: '+(L?'LEFT-HANDED':'RIGHT-HANDED');if(bs)bs.textContent='\uD83D\uDD18 Button size: '+SZ[z]}
function ev(){try{achEvent('stat','ctl_changed',1)}catch(e){}}
const anchor=document.querySelector('[data-a=txtsize]');
if(anchor&&anchor.parentNode){const pg=anchor.parentNode;
 bh=document.createElement('button');bh.type='button';bh.setAttribute('data-a','hand');bh.onclick=()=>{const n=rd('gc_hand','R')==='L'?'R':'L';wr('gc_hand',n);apply();ev();try{say(n==='L'?'Left-handed layout: joystick on the right, buttons on the left':'Right-handed layout: joystick on the left, buttons on the right')}catch(e){}};
 bs=document.createElement('button');bs.type='button';bs.setAttribute('data-a','btnsize');bs.onclick=()=>{const n=((+rd('gc_btnsz','0')||0)+1)%3;wr('gc_btnsz',String(n));apply();ev();try{say('Button size: '+SZ[n].toLowerCase())}catch(e){}};
 pg.appendChild(bh);pg.appendChild(bs)}
apply();document.addEventListener('DOMContentLoaded',apply);
})();
;

// #### 35-winter-coat.js
// ================= v153 WINTER COAT =================
// Snow and blizzards are cold: without a coat you catch colds 2.5x as often (on top of the existing weather and winter chances) and get hungry 30% faster; with a coat colds in the snow are 65% less likely than normal.
// Buy a coat ($45, priced by country like shop items) at a mall or shop building (opening hours 10 to 21 for malls, 9 to 21 for shops) on foot: a button appears when you stand near one. Once you own a coat, the same button lets you buy a coat to donate ($45 each).
// Hooks: window.gcColdMul() is used by the health block (cold chance), window.gcColdNoCoat() by the needs block (hunger). Saved as gc_coat_<id> = {have,given}. Stats coat_bought, coats_given.
(function(){
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',key=()=>'gc_coat_'+uid();
let C={have:0,given:0},loaded='',lastWarn=0,wasCold=false;
function load(){const u=uid();if(u===loaded)return;loaded=u;try{const d=JSON.parse(localStorage.getItem(key())||'null');C={have:d&&d.have?1:0,given:Math.max(0,Math.floor(+(d&&d.given))||0)}}catch(e){C={have:0,given:0}}}
function save(){try{localStorage.setItem(key(),JSON.stringify(C));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}}
const PRICE=45,KH={mall:[10,21],shop:[9,21]};
const price=()=>{let m=1;try{m=window.gcFuelMul?gcFuelMul():1}catch(e){}return Math.round(PRICE*Math.max(.7,Math.min(1.5,.7+.3*m)))};
const cold=()=>{try{if(window.HIN)return false;const x=(typeof wxCur!=='undefined'&&wxCur)?wxCur:null;return !!x&&(x.snow||0)>.3}catch(e){return false}};
window.gcColdNoCoat=()=>{load();return cold()&&!C.have};
window.gcHasCoat=()=>{load();return !!C.have};
window.gcShopOpenNear=()=>{try{return canShop()}catch(e){return false}}; // v167: true on foot beside an open mall or shop (the clothing counter uses it) // v167: the wardrobe shows the coat on your character
window.gcColdMul=()=>{load();if(!cold())return 1;return C.have?.35:2.5};
function dTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
function nearStore(){const x=P.position.x,z=P.position.z,r=7;let b=null,bd=r;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!KH[p.bk])continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=dTo(p,x,z);if(d<bd){bd=d;b=p}}});return b}
const bt=document.createElement('button');bt.id='coatBtn';bt.style.cssText='display:none;background:#5a3a6a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
function spend(a){missionReward=Math.max(0,missionReward-a);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();try{gcSfx('cash')}catch(e){}}
function canShop(){if(typeof P==='undefined'||typeof chunks==='undefined')return false;if(window.HIN||(typeof paused!=='undefined'&&paused)||(typeof over!=='undefined'&&over))return false;if(typeof drv!=='undefined'&&drv)return false;const b=nearStore();if(!b)return false;const h=KH[b.bk];return typeof tod==='number'&&tod>=h[0]&&tod<h[1]}
bt.onclick=()=>{load();const p=price();if(!canShop())return;if(missionReward<p){sy('A winter coat costs $'+p+'. You do not have enough.');return}
 spend(p);if(!C.have){C.have=1;ae('stat','coat_bought',1);sy('🧥 You bought a warm winter coat. Snow and cold will not hurt you as much.')}else{C.given++;ae('stat','coats_given',1);sy('🧥 You bought a coat and donated it. Someone will be warmer this winter.')}save();tick()};
function tick(){try{load();const s=canShop();bt.style.display=s?'block':'none';if(s)bt.textContent=C.have?'🧥 DONATE A COAT ($'+price()+')':'🧥 BUY A WINTER COAT ($'+price()+')';
 const c=cold();if(c&&!wasCold&&Date.now()-lastWarn>300000){lastWarn=Date.now();sy(C.have?'🧥 It is snowing. Your coat keeps you warm.':'🥶 It is freezing and you have no coat. Colds are more likely. Buy a winter coat at a mall or shop.')}wasCold=c}catch(e){}}
setInterval(tick,700);
})();
;

// #### 36-atm.js
// ================= v154 ATM OUTSIDE BANKS =================
// Stand within 9 m of a bank building on foot, at any hour (banks close on Sundays, holidays and at night, ATMs do not): the "USE ATM" button opens a cash machine for your bank savings.
// Withdraw $20, $50, $100 or $200 (limit $500 per real day, saved as gc_atm_<id> = {d,w}) and deposit $20, $50, $100 or all. It uses the same savings account as the bank (window.gcAtm in the bank block). Interest is still paid when you visit the bank itself.
// Stat atm_uses (achievement ATM Regular).
(function(){
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',key=()=>'gc_atm_'+uid(),LIMIT=500;
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function st(){let o=null;try{o=JSON.parse(localStorage.getItem(key())||'null')}catch(e){}if(!o||o.d!==day())o={d:day(),w:0};return o}
function put(o){try{localStorage.setItem(key(),JSON.stringify(o))}catch(e){}}
function dTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
function nearBank(){const x=P.position.x,z=P.position.z,r=9;let b=null,bd=r;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.bk!=='bank')continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=dTo(p,x,z);if(d<bd){bd=d;b=p}}});return b}
const bt=document.createElement('button');bt.id='atmBtn';bt.style.cssText='display:none;background:#2a5a6a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='🏧 USE ATM';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
let pp=null,open=false,note='';
function ok(){return typeof P!=='undefined'&&typeof chunks!=='undefined'&&window.gcAtm&&!window.HIN&&!(typeof paused!=='undefined'&&paused&&!open)&&!(typeof over!=='undefined'&&over)&&!(typeof drv!=='undefined'&&drv)}
function render(){const s=st(),left=Math.max(0,LIMIT-s.w),bal=gcAtm.bal(),w=Math.floor(missionReward);
 const wd=[20,50,100,200].map(a=>'<button data-r="w'+a+'"'+(a>bal||a>left?' disabled style="opacity:.45"':'')+'>$'+a+'</button>').join(' '),dp=[20,50,100,'all'].map(a=>'<button data-r="d'+a+'"'+((a==='all'?w<1:a>w)?' disabled style="opacity:.45"':'')+'>'+(a==='all'?'All':'$'+a)+'</button>').join(' ');
 pp.innerHTML='<div class="popCard"><h2>🏧 ATM <button class="x" data-r="x">Close</button></h2>'+(note?'<div style="background:#2b5240;border-radius:8px;padding:8px;margin-bottom:8px;font-size:13px">'+note+'</div>':'')+'<div style="font-size:13px">Savings balance</div><div style="font-size:26px;font-weight:900;margin:2px 0 4px">$'+bal.toLocaleString()+'</div><div style="font-size:13px;opacity:.9">Wallet $'+w.toLocaleString()+'</div><div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">WITHDRAW (LIMIT $'+LIMIT+' A DAY, $'+left+' LEFT TODAY)</div><div class="stabs">'+wd+'</div><div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">DEPOSIT</div><div class="stabs">'+dp+'</div></div>'}
function show(){if(!pp){pp=document.createElement('div');pp.id='atmPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{if(e.target===pp){close();return}const b=e.target.closest('[data-r]');if(!b||b.disabled)return;const r=b.dataset.r;if(r==='x'){close();return}act(r)})}open=true;paused=true;bt.style.display='none';render();pp.style.display='flex'}
function close(){open=false;paused=false;note='';if(pp)pp.style.display='none'}
function act(r){const kind=r[0],a=r.slice(1);let n=0;
 if(kind==='w'){const s=st(),want=Math.min(+a,Math.max(0,LIMIT-s.w));n=gcAtm.wd(want);if(n>0){s.w+=n;put(s);note='Withdrew $'+n.toLocaleString()}else note='Nothing to withdraw'}
 else{n=gcAtm.dep(a==='all'?Math.floor(missionReward):+a);note=n>0?'Deposited $'+n.toLocaleString():'You have no cash to deposit'}
 if(n>0)ae('stat','atm_uses',1);render()}
bt.onclick=()=>{if(ok()&&nearBank())show()};
setInterval(()=>{try{if(open)return;bt.style.display=(ok()&&nearBank())?'block':'none'}catch(e){}},600);
})();
;

// #### 37-hitchhikers.js
// ================= v139 HITCHHIKERS: a traveler on the sidewalk asks for a ride (or just a kind word) =================
// About every 110 s outdoors there is a 30% chance a pedestrian 40 to 110 m away stops and a blue marker appears. Press E within 9 m.
// Give a ride (in a car): drive about 250 to 700 m and they thank you at their stop. Or talk a minute, pray, or buy a meal ($10). Stats hitch_rides, hitch_talks, hitch_meals; prayers add to road_prayed.
(function(){
const N=()=>window.gcNPC,ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
const WHO=['Tom','Lena','Marco','Priya','Jonah','Sofia','Caleb','Naomi'];
const GO=['the next town to see family','a job interview across town','the bus station','a friend\'s church','a farm where a relative lives','the hospital to visit a parent'];
const TALK=['\u201cI have been walking since sunrise. It is good to hear a friendly voice.\u201d','\u201cMy ride fell through this morning. Most people just drive past, you know.\u201d','\u201cI lost my job last month. I am trying not to lose hope.\u201d','\u201cI used to go to church as a kid. I have been thinking about it lately.\u201d'];
const mkG=new THREE.OctahedronGeometry(.4),mkM=new THREE.MeshBasicMaterial({color:0x3aa0ff});
const bt=document.createElement('button');bt.id='hitchBtn';bt.style.cssText='display:none;background:#1a4a7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='🎒 MEET THE TRAVELER · E';
const st=document.getElementById('actStack');if(st)st.appendChild(bt);
let ev=null,tm=0,busy=false,pp=null,cbs={},rd=null;
window.gcHitchBusy=()=>!!ev||!!rd||busy;
const car=()=>typeof drv!=='undefined'&&drv&&drv.t==='car';
function ok(){const n=N();return !!n&&!window.HIN&&!paused&&!over&&!busy&&!(typeof drv!=='undefined'&&drv&&(drv.t==='plane'||drv.t==='ski'))&&!n.POL.wanted&&!n.POL.search&&!n.POL.hold&&!(typeof insideChurch!=='undefined'&&insideChurch)}
function near(){if(!ev||!ok())return false;const m=ev.p.m.position,d=Math.hypot(m.x-P.position.x,m.z-P.position.z);return d<9&&!(typeof drv!=='undefined'&&drv&&Math.abs(drv.v)>=4)}
function start(){const n=N();if(!n||ev||rd||(window.gcRoadBusy&&gcRoadBusy()))return;const px=P.position.x,pz=P.position.z;
 const f=n.peds.filter(p=>p.m&&!(p.downT>0)&&!p.hitch).filter(p=>{const d=Math.hypot(p.m.position.x-px,p.m.position.z-pz);return d>40&&d<110});if(!f.length)return;
 const p=pk(f),who=pk(WHO),go=pk(GO);p.hitch=true;p.top=0;p.sp=0;const mk=new THREE.Mesh(mkG,mkM);mk.position.y=2.5;p.m.add(mk);
 ev={p,who,go,mk,t:0};sy('🎒 '+who+' is waiting by the road ahead with a backpack. Walk or drive over and press E.')}
function end(msg){if(!ev)return;try{ev.p.m.remove(ev.mk)}catch(e){}ev.p.top=1.5;ev.p.hitch=false;ev=null;bt.style.display='none';if(msg)sy(msg)}
function card(html){if(!pp){pp=document.createElement('div');pp.id='hitchPop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&cbs[b.dataset.r])cbs[b.dataset.r]()})}pp.innerHTML='<div class="popCard">'+html+'</div>';pp.style.display='flex'}
function close(){if(pp)pp.style.display='none';paused=false;busy=false}
function give(a){try{missionReward+=a;const fd=document.getElementById('funds');if(fd)fd.textContent='Wallet: $'+Math.floor(missionReward);window.cpDirty&&window.cpDirty();gcSfx('cash')}catch(e){}}
function offer(){if(!near())return;busy=true;paused=true;bt.style.display='none';cbs={r:ride,t:talk,n:close};
 card('<h2>🎒 '+ev.who+', traveler</h2><p style="font-size:14px">'+ev.who+' is heading to '+ev.go+' and asks if you could spare a little help.</p>'+(car()?'<button data-r="r">🚗 Give a ride</button> ':'')+'<button data-r="t">💬 Talk a minute</button> <button data-r="n">Not now</button>')}
function ride(){if(!ev||!car()){close();return}const e=ev,n=N();try{sc.remove(e.p.m);const i=n.peds.indexOf(e.p);if(i>=0)n.peds.splice(i,1)}catch(x){}
 ev=null;bt.style.display='none';rd={who:e.who,go:e.go,dist:0,need:Math.round(250+Math.random()*450),car:drv};close();sy('🚗 '+e.who+' hops in and says thank you. Drive about '+rd.need+' m to their stop.')}
function talk(){const e=ev;ae('stat','hitch_talks',1);cbs={p:pray,m:meal,w:bye};
 card('<h2>💬 '+e.who+'</h2><p style="font-size:14px">'+pk(TALK)+'</p><button data-r="p">🙏 Offer to pray</button> <button data-r="m">🥪 Buy a meal ($10)</button> <button data-r="w">👋 Goodbye</button>')}
function pray(){const e=ev;cbs={w:bye};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+e.who+' closes both eyes while you pray. \u201cThank you. Nobody has prayed for me in a long time.\u201d</p><button data-r="w">👋 Goodbye</button>')}
function meal(){const e=ev;cbs={w:bye};if(missionReward>=10){give(-10);ae('stat','hitch_meals',1);card('<h2>🥪 Hot meal</h2><p style="font-size:14px">You buy '+e.who+' a hot meal at the next stop. \u201cGod bless you. I will not forget this.\u201d</p><button data-r="w">👋 Goodbye</button>')}else card('<h2>🥪 Not enough cash</h2><p style="font-size:14px">You only have a few coins left, but you wish '+e.who+' well and share what you have.</p><button data-r="w">👋 Goodbye</button>')}
function bye(){const w=ev?ev.who:'';end('🎒 '+w+' waves and heads on down the road. A little kindness goes a long way.');close()}
function arrive(){const r=rd;busy=true;paused=true;ae('stat','hitch_rides',1);const g=10+Math.floor(Math.random()*21);give(g);cbs={p:rpray,s:rshare,w:rbye};
 card('<h2>📍 This is the stop</h2><p style="font-size:14px">'+r.who+': \u201cThank you so much. People do not stop for strangers anymore.\u201d They insist on helping with your gas: <b>$'+g+'</b>.</p><button data-r="p">🙏 Offer to pray</button> <button data-r="s">✝️ Share why you stopped</button> <button data-r="w">👋 Goodbye</button>')}
function rpray(){cbs={w:rbye};ae('stat','road_prayed',1);card('<h2>🙏 A quiet moment</h2><p style="font-size:14px">'+rd.who+' bows a head in the passenger seat. \u201cThank you. I feel lighter already.\u201d</p><button data-r="w">👋 Goodbye</button>')}
function rshare(){cbs={w:rbye};card('<h2>✝️ Why you stopped</h2><p style="font-size:14px">\u201cBecause Jesus stopped for me.\u201d '+rd.who+' smiles. \u201cMaybe I will visit a church this week.\u201d</p><button data-r="w">👋 Goodbye</button>')}
function rbye(){const w=rd?rd.who:'';rd=null;close();sy('🎒 '+w+' hops out with a wave. You made someone\'s day.')}
const old=window.cpInteract;window.cpInteract=function(){if(near()){offer();return true}return old?old.apply(this,arguments):false};
bt.onclick=()=>offer();
setInterval(()=>{const n=N();if(!n||typeof P==='undefined')return;
 if(rd){if(busy)return;if(typeof drv==='undefined'||drv!==rd.car){sy('🎒 '+rd.who+' thanks you for the lift and hops out early.');rd=null;return}if(!paused){rd.dist+=Math.abs(drv.v||0)*.3;if(rd.dist>=rd.need)arrive()}return}
 if(ev){if(!n.peds.includes(ev.p)){ev=null;bt.style.display='none';return}
  ev.p.top=0;ev.p.sp=0;ev.t+=.3;ev.mk.rotation.y+=.12;ev.mk.position.y=2.5+Math.sin(ev.t*4)*.12;
  if(ev.t>240&&!busy){end(ev.who+' found another ride.');return}
  bt.style.display=near()?'block':'none'}
 else{if(!ok())return;tm+=.3;if(tm>110){tm=0;if(Math.random()<.3&&(!window.gcEvents||gcEvents.can('hitch'))){const b0=ev;start();if(ev&&ev!==b0&&window.gcEvents)gcEvents.used('hitch')}}}},300);
})();
;

// #### 38-flat-tire-overheating.js
// ================= v140 FLAT TIRE, v141 OVERHEATING: breakdowns on your own vehicle =================
// Every 90 s of driving faster than about 43 km/h there is a 35% chance of a breakdown (cars and motorbikes, never during a police chase): a flat tire (50%), an overheating engine (30%) or, since v144, a dead battery (20%).
// While broken your speed is limited to about 32 km/h. Stop (under about 11 km/h) and press E to fix it: changing the tire takes 4 s, cooling the engine takes 6 s. Stats tires_changed and engines_cooled. v144 dead battery: you can only crawl (about 14 km/h), stop and press E, a passing driver jump-starts you in 5 s (stat batteries_jumped) and you owe them one: the next stranded driver you help counts as paying it forward (stat pay_forward).
(function(){
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const KINDS={
 tire:{say:'💥 Flat tire! You can only crawl along now. Slow to a stop and press E to change it.',btn:'🛞 CHANGE THE TIRE · E',h:'🛞 Changing the tire...',p:'Jack up the car, loosen the nuts, swap in the spare.',ms:4000,oh:'✅ Good as new',op:'The spare is on and you are ready to roll. A little patience beats a bent wheel.',done:'🛞 Tire changed. You can drive normally again.',stat:'tires_changed'},
 batt:{say:'🔋 Your battery is dead! The engine is cutting out. Slow to a stop and press E to flag down some help.',btn:'🔋 FLAG DOWN A JUMP-START · E',h:'🔋 Flagging down help...',p:'You wave your arm and {who} pulls over, pops the hood and clips on the jumper cables.',ms:5000,oh:'✅ Jump-started',op:'The engine roars back to life. \u201cPay it forward,\u201d says {who}. Next time you see someone stranded, stop and help.',done:'🔋 Jump-started. You can drive normally again. Pay it forward when you see someone stranded.',stat:'batteries_jumped',cap:4,owe:1},
 heat:{say:'♨️ Your engine is overheating! Slow to a stop and press E to let it cool down.',btn:'♨️ COOL THE ENGINE · E',h:'♨️ Letting it cool...',p:'You pop the hood, wait for the steam to clear and top up the water.',ms:6000,oh:'✅ Cooled down',op:'The temperature needle is back to normal. Patience saved the engine.',done:'♨️ Engine cooled. You can drive normally again.',stat:'engines_cooled'}};
const bt=document.createElement('button');bt.id='tireBtn';bt.style.cssText='display:none;background:#5a2a2a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
const st=document.getElementById('actStack');if(st)st.appendChild(bt);
let flatV=null,kind=null,acc=0,busy=false,pp=null;
window.gcBrokenInfo=()=>(flatV&&typeof drv!=='undefined'&&drv===flatV)?{v:flatV,kind}:null;window.gcBrokenClear=()=>{flatV=null;kind=null;acc=0}; // v148: the roadside-call button reads and clears the breakdown
const drvOK=()=>typeof drv!=='undefined'&&drv&&(drv.t==='car'||drv.t==='moto');
const calm=()=>{const n=window.gcNPC;return !!n&&!n.POL.wanted&&!n.POL.search&&!n.POL.hold};
function can(){return !!flatV&&drvOK()&&drv===flatV&&!window.HIN&&!paused&&!over&&!busy&&Math.abs(drv.v)<3}
function close(){if(pp)pp.style.display='none';paused=false;busy=false}
function card(h,b){if(!pp){pp=document.createElement('div');pp.id='tirePop';pp.className='pop';document.body.appendChild(pp);pp.addEventListener('click',e=>{if(e.target.closest('[data-r]'))close()})}pp.innerHTML='<div class="popCard">'+h+(b?'<button data-r="ok">'+b+'</button>':'')+'</div>';pp.style.display='flex'}
const WHO2=['Daniel','Maria','Samuel','Grace','Ruth','Joel','Anna','Peter'];
function fix(){if(!can())return false;const K=KINDS[kind],who=WHO2[Math.floor(Math.random()*WHO2.length)],tk=t=>t.replace(/\{who\}/g,who);busy=true;paused=true;bt.style.display='none';card('<h2>'+K.h+'</h2><p style="font-size:14px">'+tk(K.p)+'</p><p style="font-weight:800">Almost done...</p>');
 setTimeout(()=>{flatV=null;kind=null;acc=0;ae('stat',K.stat,1);if(K.owe)window.gcOweHelp=true;card('<h2>'+K.oh+'</h2><p style="font-size:14px">'+tk(K.op)+'</p>','Back on the road');sy(K.done)},K.ms);return true}
const old=window.cpInteract;window.cpInteract=function(){if(can()&&fix())return true;return old?old.apply(this,arguments):false};
bt.onclick=()=>fix();
setInterval(()=>{if(typeof P==='undefined')return;
 if(flatV){if(can()){bt.textContent=KINDS[kind].btn;bt.style.display='block'}else bt.style.display='none';return}
 if(!drvOK()||window.HIN||paused||over||!calm()){bt.style.display='none';return}
 bt.style.display='none';if(Math.abs(drv.v)>12){acc+=.3;if(acc>=90){acc=0;if(Math.random()<.35&&(!window.gcEvents||gcEvents.can('breakdown'))){if(window.gcEvents)gcEvents.used('breakdown');flatV=drv;{const m=window.gcTireFlatMul?gcTireFlatMul(drv.t):1,w0=.5*m,s=w0+.5,r=Math.random()*s;kind=r<w0?'tire':r<w0+.3?'heat':'batt'}sy(KINDS[kind].say)}}}},300);
setInterval(()=>{if(flatV&&drvOK()&&drv===flatV){const a=Math.abs(drv.v);const cp=(KINDS[kind]&&KINDS[kind].cap)||9;if(a>cp)drv.v=Math.sign(drv.v)*cp}},50);
})();
;

// #### 39-stargazing.js
// ================= v92 STARGAZING: at night, outdoors, watch the stars for 15 seconds =================
(function(){let ov=null,tm=0;
window.gcStars=()=>{try{if(ov)return;if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){say('Stand outside on foot to stargaze.');return}
 if(!(tod>=20.5||tod<4.5)){say('Wait until night to stargaze (after 8:30 PM).');return}
 if(typeof wxCur!=='undefined'&&wxCur&&(wxCur.rain>.1||(wxCur.cloud||0)>.6)){say('Too cloudy to see the stars tonight.');return}
 ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:8;background:#050a1c;color:#fff;font:700 16px sans-serif;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12vh;opacity:0;transition:opacity 1.2s';
 const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';ov.appendChild(cv);const c=cv.getContext('2d'),S=[];for(let i=0;i<160;i++)S.push([Math.random()*cv.width,Math.random()*cv.height,Math.random()*1.6+.4,Math.random()*6]);
 const tx=document.createElement('div');tx.style.cssText='position:relative;text-align:center;text-shadow:0 0 6px #000';tx.textContent='🌠 Stargazing... tap to stop';ov.appendChild(tx);document.body.appendChild(ov);requestAnimationFrame(()=>ov.style.opacity='1');
 let t0=performance.now(),done=false;const end=ok=>{if(done)return;done=true;clearInterval(tm);ov.style.opacity='0';setTimeout(()=>{ov&&ov.remove();ov=null},1200);if(ok){try{achEvent('stat','stargazes',1);gcLeisure(10)}catch(e){}say('🌠 \"The heavens declare the glory of God.\" Psalm 19:1 (+10 energy)')}};
 ov.onclick=()=>end(false);tm=setInterval(()=>{const e=(performance.now()-t0)/1000;c.clearRect(0,0,cv.width,cv.height);for(const s of S){c.globalAlpha=.5+.5*Math.sin(e*1.5+s[3]);c.fillStyle='#fff';c.beginPath();c.arc(s[0],s[1],s[2],0,6.3);c.fill()}if(e>=15)end(true)},60)}catch(e){}};
})();
;

// #### 40-nature-log.js
// ================= v93 NATURE LOG: bird watching and rock hunting, with a collection list =================
(function(){
const BIRDS=[['Robin','Sparrow','Crow','Pigeon','Blue Jay','Mourning Dove','Starling','Chickadee'],['Cardinal','Goldfinch','Red-winged Blackbird','Woodpecker','Barn Swallow','Meadowlark','Mockingbird','Wren'],['Bald Eagle','Great Horned Owl','Red-tailed Hawk','Bluebird','Scarlet Tanager','Hummingbird','Great Blue Heron','Sandhill Crane']];
const ROCKS=[['Granite','Limestone','Sandstone','Flint','Shale','Quartz'],['Basalt','Slate','Mica','Obsidian','Jasper','Agate'],['Amethyst','Geode','Fossil','Petrified Wood']];
let busy=0,cd={};
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const key=()=>'gc_nature_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const load=()=>{try{const v=JSON.parse(localStorage.getItem(key()));return{b:(v&&v.b)||{},r:(v&&v.r)||{}}}catch(e){return{b:{},r:{}}}};
const save=d=>{try{localStorage.setItem(key(),JSON.stringify(d))}catch(e){}};
const tier=()=>{const x=Math.random();return x<.6?0:x<.9?1:2};
const outside=()=>{if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return false}return true};
function go(kind){
 if(busy||!outside())return;const now=Date.now();if(now<(cd[kind]||0)){sy('Give it a few seconds.');return}
 if(kind==='b'){if(!(tod>=5.5&&tod<19)){sy('Birds are quiet now. Try between 5:30 AM and 7 PM.');return}if(typeof wxCur!=='undefined'&&wxCur&&wxCur.rain>.2){sy('Too rainy for bird watching.');return}}
 busy=1;const x0=P.position.x,z0=P.position.z;sy(kind==='b'?'🐦 Standing still and watching quietly...':'🪨 Searching the ground...');
 setTimeout(()=>{busy=0;cd[kind]=Date.now()+15000;if(Math.hypot(P.position.x-x0,P.position.z-z0)>3){sy(kind==='b'?'The birds flew off. Stand still while you watch.':'You wandered off. Stay in one spot while you search.');return}
  const t=tier(),L=(kind==='b'?BIRDS:ROCKS)[t],nm=L[Math.floor(Math.random()*L.length)],d=load(),o=kind==='b'?d.b:d.r,fresh=!o[nm];o[nm]=(o[nm]||0)+1;save(d);
  ae('stat',kind==='b'?'bird_looks':'rock_looks',1);try{gcLeisure(5)}catch(e){}ae('max',kind==='b'?'birds_types':'rocks_types',Object.keys(o).length);try{gcSfx(kind==='b'?'bird':'ding')}catch(e){}
  const tot=(kind==='b'?BIRDS:ROCKS).flat().length;
  sy((kind==='b'?'🐦 You spotted a ':'🪨 You found ')+(kind==='b'?'':'a piece of ')+nm+(t==2?' (rare!)':'')+'. '+(fresh?'New! ':'')+Object.keys(o).length+' of '+tot+(kind==='b'?' birds.':' stones.')+' (+5 energy)'+(kind==='b'&&t===2?' "Behold the fowls of the air." Matthew 6:26':''))},6000)}
window.gcBirds=()=>go('b');window.gcRocks=()=>go('r');
window.gcNature=()=>{const d=load();let p=document.getElementById('natPop');if(!p){p=document.createElement('div');p.id='natPop';p.style.cssText='position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';p.onclick=e=>{if(e.target===p||e.target.tagName==='BUTTON')p.style.display='none'};document.body.appendChild(p)}
 const sec=(t,L,o)=>'<h3 style="margin:10px 0 4px">'+t+' ('+Object.keys(o).length+'/'+L.flat().length+')</h3>'+L.map((g,i)=>'<div style="font-size:13px;margin:2px 0"><b>'+['Common','Uncommon','Rare'][i]+':</b> '+g.map(n=>o[n]?'✅ '+n+(o[n]>1?' ×'+o[n]:''):'▫️ ???').join(' · ')+'</div>').join('');
 p.innerHTML='<div style="background:#1b2a1f;color:#fff;border:2px solid #fff;border-radius:12px;max-width:560px;width:92%;max-height:80vh;overflow:auto;padding:14px 16px"><h2 style="margin:0">📖 Nature log</h2>'+sec('🐦 Birds',BIRDS,d.b)+sec('🪨 Rocks and stones',ROCKS,d.r)+'<p style="font-size:12px;opacity:.8">Menu > World > Watch birds (daytime) or Hunt for rocks. Stand still while you look.</p><button style="margin-top:6px;padding:10px 16px;font-weight:800">Close</button></div>';p.style.display='flex'};
})();
;

// #### 41-quiet-time-fireworks.js
// ================= v94 QUIET TIME (a verse to read) and HOLIDAY FIREWORKS; both give a little energy (gcLeisure) =================
(function(){
const V=[['Psalm 23:1','The LORD is my shepherd; I shall not want.'],['Psalm 46:1','God is our refuge and strength, a very present help in trouble.'],['Psalm 119:105','Thy word is a lamp unto my feet, and a light unto my path.'],['Proverbs 3:5','Trust in the LORD with all thine heart; and lean not unto thine own understanding.'],['Isaiah 40:31','But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.'],['Matthew 11:28','Come unto me, all ye that labour and are heavy laden, and I will give you rest.'],['Philippians 4:13','I can do all things through Christ which strengtheneth me.'],['1 Peter 5:7','Casting all your care upon him; for he careth for you.'],['Joshua 1:9','Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.'],['Matthew 28:19','Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:'],['Galatians 6:9','And let us not be weary in well doing: for in due season we shall reap, if we faint not.'],['Psalm 121:1','I will lift up mine eyes unto the hills, from whence cometh my help.'],['Romans 12:12','Rejoicing in hope; patient in tribulation; continuing instant in prayer;'],['Psalm 34:8','O taste and see that the LORD is good: blessed is the man that trusteth in him.'],['Psalm 118:24','This is the day which the LORD hath made; we will rejoice and be glad in it.'],['Jeremiah 29:11','For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.'],['Philippians 4:6','Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.'],['Colossians 3:23','And whatsoever ye do, do it heartily, as to the Lord, and not unto men;'],['Romans 8:28','And we know that all things work together for good to them that love God, to them who are the called according to his purpose.'],['John 14:6','Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.']];
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
let qb=0,fo=null,qcd=0;
const free=()=>{if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return false}return true};
window.gcQuiet=()=>{if(qb||!free())return;if(Date.now()<qcd){sy('Give it a moment.');return}qb=1;const x0=P.position.x,z0=P.position.z;sy('📖 Finding a quiet spot to read and pray...');
 setTimeout(()=>{qb=0;if(Math.hypot(P.position.x-x0,P.position.z-z0)>3){sy('Stay in one spot for your quiet time.');return}qcd=Date.now()+20000;
  const i=Math.floor(Math.random()*V.length),k='gc_quiet_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');let m={};try{m=JSON.parse(localStorage.getItem(k))||{}}catch(e){}m[V[i][0]]=(m[V[i][0]]||0)+1;try{localStorage.setItem(k,JSON.stringify(m))}catch(e){}
  ae('stat','quiet_times',1);ae('max','verse_types',Object.keys(m).length);try{gcLeisure(10);gcSfx('ding')}catch(e){}
  sy('📖 '+V[i][0]+': \"'+V[i][1]+'\" You pray and feel rested. (+10 energy)')},5000)};
const HOL=/New Year|Independence Day|Canada Day|Bastille|Australia Day|National Day|Diwali|Chinese New Year|Fourth of July|Victoria Day/i;
window.gcFireworks=()=>{try{if(fo||!free())return;let ok=false;try{const I=gcDateInfo();ok=(I.hols||[]).some(h=>HOL.test(h.n))}catch(e){}
 if(!ok){sy('Fireworks light up on holidays like New Year\u2019s Day or Independence Day.');return}
 if(!(tod>=20||tod<1)){sy('Wait until after 8 PM for the fireworks.');return}
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:8;background:#02040f;opacity:0;transition:opacity 1s';const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;cv.style.cssText='width:100%;height:100%';ov.appendChild(cv);
 const tx=document.createElement('div');tx.style.cssText='position:absolute;bottom:10vh;width:100%;text-align:center;color:#fff;font:700 16px sans-serif;text-shadow:0 0 6px #000';tx.textContent='🎆 Holiday fireworks... tap to stop';ov.appendChild(tx);document.body.appendChild(ov);requestAnimationFrame(()=>ov.style.opacity='1');
 const c=cv.getContext('2d'),ps=[];let t0=performance.now(),last=t0,nx=0,done=false;fo=ov;
 const end=full=>{if(done)return;done=true;clearInterval(iv);ov.style.opacity='0';setTimeout(()=>{ov.remove();fo=null},1000);if(full){ae('stat','fireworks',1);try{gcLeisure(10)}catch(e){}sy('🎆 What a show! (+10 energy)')}};
 ov.onclick=()=>end(false);
 const iv=setInterval(()=>{const n=performance.now(),e=(n-t0)/1000,dt=Math.min(.1,(n-last)/1000);last=n;if(e>=nx&&e<18){nx=e+.5+Math.random()*.9;const x=cv.width*(.15+Math.random()*.7),y=cv.height*(.15+Math.random()*.4),h=Math.random()*360,k=40+Math.floor(Math.random()*30);for(let i=0;i<k;i++){const a=i/k*6.283,v=60+Math.random()*90;ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.6+Math.random()*.6,h})}try{gcSfx('click')}catch(er){}}
  c.fillStyle='rgba(2,4,15,.22)';c.fillRect(0,0,cv.width,cv.height);for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.l-=dt;if(p.l<=0){ps.splice(i,1);continue}p.vy+=40*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy*=.985;c.fillStyle='hsla('+p.h+',100%,65%,'+Math.min(1,p.l)+')';c.fillRect(p.x,p.y,2.4,2.4)}
  if(e>=20)end(true)},50)}catch(e){}};
})();
;
