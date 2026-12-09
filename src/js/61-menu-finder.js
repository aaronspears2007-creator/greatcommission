// ================= v126 MENU FINDER: a search box and "recently used" chips at the top of MENU =================
// The menu groups are plain HTML (see #menuPop). The finder never moves a button: it lists clones that call the real button's click(),
// so every label stays live (for example Sound: ON) and the ACTION popup's buttons (My job, My business, Mission office...) can be found too.
// Recently used is the last 5 different buttons you used from MENU or ACTION, saved on this device only (gc_menurecent).
(function(){
const menu=document.getElementById('menuPop'),act=document.getElementById('actPop'),q=document.getElementById('mnQ'),res=document.getElementById('mnRes'),rec=document.getElementById('mnRec'),grp=document.getElementById('mnGroups');
if(!menu||!q)return;
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const KW={voice:'microphone mic talk speak call proximity voice chat headset',tp:'travel teleport map world go',gps:'map navigate directions arrow route find nearest church store gas hospital bank',home:'house',sethome:'house',savespot:'bookmark place',spots:'bookmark places favorites',copy:'coordinates location',share:'link',
 manage:'church churches',plant:'church new',prayers:'pray',letters:'mail write supporters',smuggle:'bible border secret',news:'holidays world',calendar:'date holiday',journal:'diary notes log',passport:'stamps countries visa travel',phone:'texts messages calendar map bank balance apps cell',supply:'deliver village food medicine bibles cargo air drop plane truck run',suggest:'idea feedback request tell developer contact',bug:'broken problem glitch crash error issue report fix stuck',inbox:'developer owner admin suggestions bugs reports read',
 pack:'inventory food eat drink bag items',char:'appearance clothes look',wardrobe:'wardrobe clothes outfit hat glasses scarf shoes jacket coat suit look wear',pets:'dog cat animal',tickets:'fine police pay',photochal:'camera pictures',photo:'camera screenshot picture',
 garage:'car upgrade paint fuel',bike:'bicycle bike pedal cycle',scoot:'scooter electric battery charge',clearv:'delete vehicles',fish:'fishing rod',wild:'hunting safari animals',camp:'tent fire',stars:'stargaze night sky',birds:'birdwatching',nature:'log guide field',cards:'uno game card',unoonline:'uno game card multiplayer friends',mp:'multiplayer friends online players',
 wx:'weather time clock rain snow',toggle:'disaster',npc:'people pedestrians traffic',sound:'audio volume mute',sfxvol:'effects audio volume',music:'audio song',musicvol:'audio volume',low:'graphics performance phone lag',intlight:'brightness dark',txtsize:'font bigger larger',hcontrast:'accessibility contrast',colorblind:'accessibility colors',reduce:'accessibility motion shake',level:'camera view',hud:'hide ui screen',full:'screen',howto:'help guide tutorial controls',police:'law cops',backup:'save restore file',refresh:'reload restart',
 mission:'church assignments paid',job:'work shift career apply',biz:'business shop owner',interact:'church door talk',veh:'car enter exit',emote:'wave',greet:'hello language'};
const NO=/^(hv_|sfxvol|musicvol|sound$|music$|low$|intlight|txtsize|hcontrast|colorblind|reduce|police|hud$|level|full|refresh|toggle)/;
const items=()=>{const o=[];[[menu,'Menu'],[act,'Actions']].forEach(([box,where])=>box.querySelectorAll('button[data-a],button[data-m],button[data-d]').forEach(b=>{const k=b.dataset.a||b.dataset.m||b.dataset.d;o.push({b,k:(b.dataset.a?'a:':b.dataset.m?'m:':'d:')+k,key:k,t:b.textContent.trim(),where})}));return o};
const lab=t=>t.replace(/\s*[:(].*$/,'').trim()||t;
function recent(){try{return JSON.parse(localStorage.getItem('gc_menurecent'))||[]}catch(e){return[]}}
function remember(k,key,t){if(NO.test(key))return;const r=recent().filter(x=>x[0]!==k);r.unshift([k,lab(t)]);try{localStorage.setItem('gc_menurecent',JSON.stringify(r.slice(0,5)))}catch(e){}}
function find(k){return items().find(x=>x.k===k)}
function drawRec(){const r=recent().filter(x=>find(x[0]));rec.innerHTML=r.length&&!q.value.trim()?'<small>Recently used</small>'+r.map(x=>'<span class="mnc" data-k="'+x[0]+'">'+x[1].replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>').join(''):''}
function search(){const v=q.value.trim().toLowerCase();if(!v){res.style.display='none';res.innerHTML='';grp.style.display='';drawRec();return}
 rec.innerHTML='';grp.style.display='none';res.style.display='block';
 const words=v.split(/\s+/);
 const hits=items().filter(x=>{const hay=(x.t+' '+(KW[x.key]||'')).toLowerCase();return words.every(w=>hay.indexOf(w)>=0)});
 res.innerHTML=hits.length?'<small>'+hits.length+' found. Tap one to open it.</small>'+hits.map(x=>'<button type="button" class="mnr" data-k="'+x.k+'"><span>'+x.t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span><i>'+x.where+'</i></button>').join(''):'<small>Nothing matches "'+v.replace(/[&<>"]/g,'')+'". Try a shorter word, like job, map, fish or sound.</small>';
 ae('stat','menu_searches',1)}
function go(k){const x=find(k);if(!x)return;remember(x.k,x.key,x.t);if(!NO.test(x.key))ae('stat','menu_finds',1);x.b.click()}
q.addEventListener('input',search);
['keydown','keyup','keypress'].forEach(n=>q.addEventListener(n,e=>e.stopPropagation()));
[rec,res].forEach(el=>el.addEventListener('click',e=>{const t=e.target.closest('[data-k]');if(t){q.value='';search();go(t.dataset.k)}}));
// remember what you use from the normal buttons too (this runs after the game's own handler has closed the menu)
[menu,act].forEach(box=>box.addEventListener('click',e=>{const b=e.target.closest('button[data-a],button[data-m],button[data-d]');if(!b||e.target.closest('#mnFind'))return;const key=b.dataset.a||b.dataset.m||b.dataset.d;remember((b.dataset.a?'a:':b.dataset.m?'m:':'d:')+key,key,b.textContent)}));
// opening the menu starts clean, with the recent chips showing
const mb=document.getElementById('menuBtn');if(mb)mb.addEventListener('click',()=>{q.value='';search()});
drawRec();
})();
