// ================= SMALL EXTRAS: low-graphics toggle, photo mode, share links + saved spots =================
(()=>{
const gE=id=>document.getElementById(id),cvs=gE('g');
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function actBtn(k,txt){const b=document.querySelector('#menuPop [data-a="'+k+'"]');if(b)b.textContent=txt}
// ---- low graphics (phones) ----
let low=false;try{low=localStorage.getItem('gc_low')==='1'}catch(e){}
function applyLow(){R.setPixelRatio(low?.7:Math.min(devicePixelRatio,2));size();actBtn('low',low?'🪶 Low graphics: ON':'🪶 Low graphics: OFF')}
window.gcLow=()=>{low=!low;try{localStorage.setItem('gc_low',low?'1':'0')}catch(e){}applyLow();if(low)try{achEvent('stat','lowg',1)}catch(e){}say(low?'Low graphics ON — smoother on phones':'Low graphics OFF')};
applyLow();
// ---- photo mode ----
let photo=false;const hidden=[];
const ui=document.createElement('div');ui.id='photoUI';ui.style.cssText='display:none;position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);transform:translateX(-50%);z-index:40;gap:10px';
ui.innerHTML='<button type="button" id="phSnap" style="background:#fff;color:#111;border:0;border-radius:30px;padding:14px 22px;font-weight:900;font-size:15px">📸 TAKE PHOTO</button><button type="button" id="phExit" style="background:#222c;color:#fff;border:2px solid #fff;border-radius:30px;padding:14px 18px;font-weight:800">✕ EXIT</button>';document.body.appendChild(ui);
const keep=el=>el===cvs||el.contains(cvs)||el===ui||el.tagName==='SCRIPT'||el.tagName==='STYLE';
function setPhoto(on){photo=on;if(on){for(const el of document.body.children){if(keep(el)||el.style.visibility==='hidden')continue;hidden.push(el);el.style.visibility='hidden'}ui.style.display='flex';say('Photo mode — move around, then tap TAKE PHOTO')}else{hidden.forEach(el=>el.style.visibility='');hidden.length=0;ui.style.display='none'}}
window.gcPhoto=()=>setPhoto(!photo);
gE('phExit').onclick=()=>setPhoto(false);
gE('phSnap').onclick=()=>{try{R.render(sc,cam);cvs.toBlob(b=>{if(!b)return;try{achEvent('stat','photos',1)}catch(e){}try{window.gcPhotoTag&&gcPhotoTag()}catch(e){}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='great-commission-'+Date.now()+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)},'image/png')}catch(e){console.warn('photo failed',e)}};
addEventListener('keydown',e=>{if(e.code==='Escape'&&photo)setPhoto(false)});
// ---- share links + saved spots ----
const here=()=>{const c=toLL(P.position.x,P.position.z);return[+c[0].toFixed(5),+c[1].toFixed(5)]};
const link=(la,lo)=>location.origin+location.pathname+'?lat='+la+'&lon='+lo;
const copy=t=>{try{navigator.clipboard.writeText(t).then(()=>say('Link copied — send it to a friend'),()=>say(t))}catch(e){say(t)}};
window.gcShare=()=>{const c=here();copy(link(c[0],c[1]));try{achEvent('stat','shares',1)}catch(e){}};
let spots=[],spKey='';const skey=()=>'gc_spots_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const syncSpots=()=>{const k=skey();if(k===spKey)return;spKey=k;let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){}if(!v&&k==='gc_spots_guest'){try{v=JSON.parse(localStorage.getItem('gc_spots'))}catch(e){}}spots=Array.isArray(v)?v.filter(s=>s&&isFinite(+s.la)&&isFinite(+s.lo)).slice(0,20):[]};
const saveSpots=()=>{try{localStorage.setItem(spKey||skey(),JSON.stringify(spots))}catch(e){}};syncSpots();
window.gcSave=()=>{syncSpots();if(spots.length>=20){say('Saved spots are full (20) — delete one first');return}const c=here(),nm=(typeof placeName==='string'&&placeName&&placeName!=='...'?placeName:'Spot '+(spots.length+1)).slice(0,40);spots.push({n:nm,la:c[0],lo:c[1]});saveSpots();try{achEvent('stat','spots',1)}catch(e){}say('Saved: '+nm)};
const pop=document.createElement('div');pop.className='pop';pop.id='spotPop';pop.innerHTML='<div class="popCard"><h2>📌 Saved Spots <button class="x" data-x>Close</button></h2><div id="spotBody"></div></div>';document.body.appendChild(pop);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function renderSpots(){syncSpots();gE('spotBody').innerHTML=spots.length?spots.map((s,i)=>'<div style="display:flex;gap:6px;align-items:center;margin:6px 0;font-size:13px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(s.n)+'</span><button class="x" data-go="'+i+'">Go</button><button class="x" data-cp="'+i+'">Link</button><button class="x" data-del="'+i+'">✕</button></div>').join(''):'<p style="font-size:13px;opacity:.85">No saved spots yet. Use "Save this spot" in the Actions menu.</p>'}
window.gcSpots=()=>{renderSpots();pop.style.display='flex'};
pop.addEventListener('click',e=>{const t=e.target;if(t===pop||t.hasAttribute('data-x')){pop.style.display='none';return}
 const g=t.dataset.go,c=t.dataset.cp,d=t.dataset.del;
 if(g!==undefined&&spots[g]){pop.style.display='none';teleport(spots[g].la,spots[g].lo)}
 else if(c!==undefined&&spots[c])copy(link(spots[c].la,spots[c].lo));
 else if(d!==undefined){spots.splice(+d,1);saveSpots();renderSpots()}});
// shared link on the start screen
try{const q=new URLSearchParams(location.search),la=parseFloat(q.get('lat')),lo=parseFloat(q.get('lon'));
 if(isFinite(la)&&isFinite(lo)&&Math.abs(la)<=84&&Math.abs(lo)<=180){const a=gE('startActions');if(a){const b=document.createElement('button');b.type='button';b.textContent='GO TO SHARED LOCATION';b.style.cssText='background:#2f6fb5;color:#fff;font-weight:900';b.onclick=()=>startAt(la,lo);a.insertBefore(b,a.firstChild)}}}catch(e){}
})();
// ================= MORE SMALL EXTRAS: wonder compass + labels, local greetings, emotes =================
(()=>{
const gE=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s);
// ---- compass to the nearest wonder + floating labels ----
const WON=window.SEVEN_WONDERS||[];
const hud=document.createElement('div');hud.style.cssText='display:none;font-size:12px;color:#bfe3ff;max-width:290px';$('top').appendChild(hud);
const ARW=['\u2191','\u2197','\u2192','\u2198','\u2193','\u2199','\u2190','\u2196'],RAD_=Math.PI/180;
function hav(a,b,c,d){const p=(c-a)*RAD_,q=(d-b)*RAD_,x=Math.sin(p/2)**2+Math.cos(a*RAD_)*Math.cos(c*RAD_)*Math.sin(q/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(x)))}
function bear(a,b,c,d){const y=Math.sin((d-b)*RAD_)*Math.cos(c*RAD_),x=Math.cos(a*RAD_)*Math.sin(c*RAD_)-Math.sin(a*RAD_)*Math.cos(c*RAD_)*Math.cos((d-b)*RAD_);return Math.atan2(y,x)}
const labs=[];
function lab(i){if(labs[i])return labs[i];const cv=document.createElement('canvas');cv.width=512;cv.height=96;const x=cv.getContext('2d');x.fillStyle='rgba(10,20,40,.8)';x.fillRect(2,2,508,92);x.strokeStyle='#ffd447';x.lineWidth=5;x.strokeRect(2,2,508,92);x.fillStyle='#fff';x.font='bold 40px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('\u2605 '+WON[i][0],256,50,490);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(120,22.5,1);s.visible=false;sc.add(s);return labs[i]=s}
function wonderTick(){if(!WON.length)return;const ll=toLL(P.position.x,P.position.z);let bi=0,bd=1e9;
 WON.forEach((w,i)=>{const d=hav(ll[0],ll[1],w[1],w[2]);if(d<bd){bd=d;bi=i}
  const x=lx(w[2]),z=lz(w[1]),m=Math.hypot(x-P.position.x,z-P.position.z);if(m<4000){const s=lab(i);s.position.set(x,Math.max(90,m*.04+50)+gH(x,z),z);s.visible=true}else if(labs[i])labs[i].visible=false});
 const w=WON[bi];
 if(bd<.35){hud.textContent='\ud83e\udded You are at '+w[0]+'!';return}
 const cam=Math.atan2(Math.sin(yaw),-Math.cos(yaw)),rel=bear(ll[0],ll[1],w[1],w[2])-cam,k=((Math.round(rel/(Math.PI/4))%8)+8)%8;
 hud.textContent='\ud83e\udded Nearest wonder: '+w[0]+' \u00b7 '+(bd<10?bd.toFixed(1):Math.round(bd).toLocaleString())+' km '+ARW[k]}
setInterval(()=>{try{wonderTick()}catch(e){}},500);
// ---- local greetings ----
const ES=['Spanish','\u00a1Hola!'],AR=['Arabic','\u0645\u0631\u062d\u0628\u0627\u064b!'],EN=['English','Hello!'];
const GR={us:EN,gb:EN,au:EN,ca:EN,nz:EN,ie:EN,ng:EN,gh:EN,
 mx:ES,es:ES,ar:ES,co:ES,cl:ES,pe:ES,ve:ES,ec:ES,bo:ES,py:ES,uy:ES,cr:ES,pa:ES,gt:ES,hn:ES,sv:ES,ni:ES,do:ES,cu:ES,
 fr:['French','Bonjour !'],be:['French','Bonjour !'],de:['German','Guten Tag!'],at:['German','Guten Tag!'],ch:['German','Gr\u00fcezi!'],it:['Italian','Buongiorno!'],
 pt:['Portuguese','Ol\u00e1!'],br:['Portuguese','Ol\u00e1!'],ao:['Portuguese','Ol\u00e1!'],mz:['Portuguese','Ol\u00e1!'],nl:['Dutch','Hallo!'],
 ru:['Russian','\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435!'],ua:['Ukrainian','\u0414\u043e\u0431\u0440\u0438\u0439 \u0434\u0435\u043d\u044c!'],pl:['Polish','Dzie\u0144 dobry!'],cz:['Czech','Dobr\u00fd den!'],gr:['Greek','\u0393\u03b5\u03b9\u03b1 \u03c3\u03b1\u03c2!'],tr:['Turkish','Merhaba!'],
 cn:['Chinese','\u4f60\u597d\uff01'],tw:['Chinese','\u4f60\u597d\uff01'],jp:['Japanese','\u3053\u3093\u306b\u3061\u306f\uff01'],kr:['Korean','\uc548\ub155\ud558\uc138\uc694!'],
 in:['Hindi','\u0928\u092e\u0938\u094d\u0924\u0947!'],np:['Nepali','\u0928\u092e\u0938\u094d\u0924\u0947!'],pk:['Urdu','\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u06cc\u06a9\u0645!'],bd:['Bengali','\u09a8\u09ae\u09b8\u09cd\u0995\u09be\u09b0!'],
 th:['Thai','\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35!'],vn:['Vietnamese','Xin ch\u00e0o!'],id:['Indonesian','Halo!'],ph:['Filipino','Kumusta!'],my:['Malay','Selamat pagi!'],
 sa:AR,ae:AR,eg:AR,jo:AR,iq:AR,ma:AR,dz:AR,tn:AR,lb:AR,sy:AR,ye:AR,ly:AR,sd:AR,qa:AR,kw:AR,ir:['Persian','\u0633\u0644\u0627\u0645!'],il:['Hebrew','\u05e9\u05dc\u05d5\u05dd!'],
 ke:['Swahili','Jambo!'],tz:['Swahili','Jambo!'],ug:['Swahili','Jambo!'],et:['Amharic','\u1230\u120b\u121d!'],za:['Zulu','Sawubona!'],
 se:['Swedish','Hej!'],no:['Norwegian','Hei!'],dk:['Danish','Hej!'],fi:['Finnish','Hei!'],is:['Icelandic','Hall\u00f3!'],hu:['Hungarian','J\u00f3 napot!'],ro:['Romanian','Bun\u0103 ziua!'],bg:['Bulgarian','\u0417\u0434\u0440\u0430\u0432\u0435\u0439\u0442\u0435!'],hr:['Croatian','Dobar dan!'],ht:['Haitian Creole','Bonjou!']};
const cc=()=>(typeof placeCC==='string'?placeCC:'');
window.gcGreeting=(register)=>{const g=GR[cc()]||EN;if(register&&cc())ae('lang',cc());return g[1]};
window.gcGreet=()=>{const g=GR[cc()]||EN;if(cc())ae('lang',cc());say('\ud83d\udc4b '+g[1]+'  \u2014 '+g[0]+(GR[cc()]?'':' (no local greeting known here yet)'))};
// ---- emotes (shown to you and to other players) ----
const EMO=['\ud83d\udc4b','\ud83d\ude4f','\u2764\ufe0f','\ud83d\ude00','\ud83d\udc4d','\ud83c\udf89','\ud83d\ude02','\u26ea','\u271d\ufe0f','\ud83d\udd4a\ufe0f','\ud83d\udd25','\ud83d\ude2e'];
const css=document.createElement('style');css.textContent='@keyframes gcEmo{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}15%{opacity:1;transform:translate(-50%,0) scale(1.1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-40px) scale(1)}}.gcEmo{position:fixed;left:50%;top:32%;font-size:64px;z-index:30;pointer-events:none;animation:gcEmo 2.4s forwards}';document.head.appendChild(css);
const pop=document.createElement('div');pop.className='pop';pop.id='emoPop';pop.innerHTML='<div class="popCard"><h2>\ud83d\ude00 Emotes <button class="x" data-x>Close</button></h2><div class="pg">'+EMO.map(e=>'<button data-e="'+e+'" style="font-size:26px">'+e+'</button>').join('')+'</div><p style="font-size:11px;opacity:.75;margin:10px 0 0">Other players see your emote above your head when multiplayer is connected.</p></div>';document.body.appendChild(pop);
let lastE=0;
function showOwn(e){const d=document.createElement('div');d.className='gcEmo';d.textContent=e;document.body.appendChild(d);setTimeout(()=>d.remove(),2500)}
function sendEmote(e){const n=Date.now();if(n-lastE<1200){say('Slow down a little');return}lastE=n;showOwn(e);ae('stat','emotes',1);
 try{if(mpConnected&&mpChannel)mpChannel.send({type:'broadcast',event:'emote',payload:{id:MP_ID,e}}).catch(()=>{})}catch(x){}}
pop.addEventListener('click',ev=>{const t=ev.target;if(t===pop||t.hasAttribute('data-x')){pop.style.display='none';return}const b=t.closest('[data-e]');if(b){pop.style.display='none';sendEmote(b.dataset.e)}});
window.gcEmote=()=>{pop.style.display='flex'};
window.gcRemoteEmote=p=>{if(!p||p.id===MP_ID||!EMO.includes(p.e))return;const r=remotePlayers.get(p.id);if(!r||!r.g)return;
 const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.font='96px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(p.e,64,70);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(2.4,2.4,1);s.position.y=5.2;r.g.add(s);
 setTimeout(()=>{if(s.parent)s.parent.remove(s);s.material.map.dispose();s.material.dispose()},3500)};
})();
