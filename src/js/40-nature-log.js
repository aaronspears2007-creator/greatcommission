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
