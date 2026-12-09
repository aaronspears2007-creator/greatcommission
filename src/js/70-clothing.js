// ================= v167 CLOTHING AND LOOKS: buy outfits and accessories, wear them on foot and in vehicles =================
// Items live in ITEMS (slot, name, price, color, shape). Slots: hat, face, neck, body, feet. One item per slot can be worn.
// Bought items and what you wear are saved per account/guest as gc_wear_<id> = {own:[ids], worn:{slot:id}} (cloud-synced through the CPRE list in 07-profiles-accounts.js).
// The look is built from small meshes added to the character (P) and to the vehicle rider (syncRider is wrapped so riders get dressed too).
// Your winter coat (35-winter-coat.js) shows on your character automatically while it is snowing, and is free to wear from the wardrobe once you own one.
// Tuning: ITEMS (prices are base prices, scaled by country like the coat), HOURS (when the clothing counters are open).
(() => {
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',key=()=>'gc_wear_'+uid();
const SLOTS=[['hat','Hats'],['face','Glasses'],['neck','Neck'],['body','Jackets and outfits'],['feet','Shoes']];
// shape names are drawn in build() below
const ITEMS=[
 {id:'cap_red',slot:'hat',nm:'Red baseball cap',p:18,c:0xc0392b,sh:'cap'},
 {id:'cap_blue',slot:'hat',nm:'Blue baseball cap',p:18,c:0x2457a6,sh:'cap'},
 {id:'beanie_black',slot:'hat',nm:'Black beanie',p:14,c:0x1c1c20,sh:'beanie'},
 {id:'beanie_gray',slot:'hat',nm:'Gray beanie',p:14,c:0x8a8f98,sh:'beanie'},
 {id:'cowboy',slot:'hat',nm:'Brown cowboy hat',p:32,c:0x7a4a22,sh:'cowboy'},
 {id:'straw',slot:'hat',nm:'Straw sun hat',p:16,c:0xd8bf72,sh:'straw'},
 {id:'glasses',slot:'face',nm:'Round glasses',p:22,c:0x2b2b2b,sh:'glasses'},
 {id:'shades',slot:'face',nm:'Sunglasses',p:26,c:0x111111,sh:'shades'},
 {id:'scarf_red',slot:'neck',nm:'Red scarf',p:15,c:0xb3242a,sh:'scarf'},
 {id:'scarf_green',slot:'neck',nm:'Green scarf',p:15,c:0x2e7d4f,sh:'scarf'},
 {id:'tie_navy',slot:'neck',nm:'Navy tie',p:12,c:0x1d2f5c,sh:'tie'},
 {id:'hoodie_gray',slot:'body',nm:'Gray hoodie',p:38,c:0x7b8088,sh:'hoodie'},
 {id:'hoodie_maroon',slot:'body',nm:'Maroon hoodie',p:38,c:0x6e1f2b,sh:'hoodie'},
 {id:'suit',slot:'body',nm:'Sunday suit jacket',p:70,c:0x1f2433,sh:'suit'},
 {id:'coat',slot:'body',nm:'Winter coat',p:0,c:0x8b2f2f,sh:'coat',coat:1}, // owned through the coat button in a shop (35-winter-coat.js)
 {id:'sneakers',slot:'feet',nm:'White sneakers',p:30,c:0xf0f0f0,sh:'shoe'},
 {id:'boots',slot:'feet',nm:'Brown boots',p:42,c:0x5a3a1c,sh:'shoe'},
 {id:'dress',slot:'feet',nm:'Black dress shoes',p:36,c:0x0c0c0e,sh:'shoe'}
];
const BYID={};ITEMS.forEach(i=>BYID[i.id]=i);
let S={own:[],worn:{}},loaded='';
function load(){const u=uid();if(u===loaded)return;loaded=u;S={own:[],worn:{}};
 try{const d=JSON.parse(localStorage.getItem(key())||'null');if(d){S.own=(d.own||[]).filter(i=>BYID[i]&&!BYID[i].coat);for(const k in (d.worn||{})){const it=BYID[d.worn[k]];if(it&&it.slot===k&&(it.coat||S.own.includes(it.id)))S.worn[k]=it.id}}}catch(e){}
 redress()}
function save(){try{localStorage.setItem(key(),JSON.stringify(S));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}try{if(window.cpDirty)window.cpDirty()}catch(e){}}
const hasCoat=()=>{try{return !!(window.gcHasCoat&&gcHasCoat())}catch(e){return false}};
const snowing=()=>{try{return !!(typeof wxCur!=='undefined'&&wxCur&&(wxCur.snow||0)>.3)}catch(e){return false}};
const owns=id=>{const it=BYID[id];return !!it&&(it.coat?hasCoat():S.own.includes(id))};
// what is actually shown: your choice per slot, plus the coat by itself in snow if the body slot is empty
function shown(){const o=Object.assign({},S.worn);if(!o.body&&hasCoat()&&snowing())o.body='coat';return o}
// ---- drawing
const M=(c)=>new THREE.MeshLambertMaterial({color:c});
function mesh(geo,mat,x,y,z,rx){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;return m}
function sleeves(g,mat,len,r){const out=[];[g.aL,g.aR].forEach(a=>{const m=mesh(new THREE.CylinderGeometry(r,r*.95,len,8),mat,0,-len/2-.02,0);a.add(m);out.push([a,m])});return out}
// returns [[parent,obj],...]
function build(g,it){const m=M(it.c),o=[];const add=(m2,par)=>{(par||g).add(m2);o.push([par||g,m2])};
 switch(it.sh){
  case 'cap':add(mesh(new THREE.SphereGeometry(.325,12,8,0,Math.PI*2,0,Math.PI*.5),m,0,2.1,0));add(mesh(new THREE.BoxGeometry(.4,.03,.3),m,0,2.13,.4));break;
  case 'beanie':add(mesh(new THREE.SphereGeometry(.325,12,8,0,Math.PI*2,0,Math.PI*.58),m,0,2.1,0));add(mesh(new THREE.SphereGeometry(.07,8,6),m,0,2.46,0));break;
  case 'cowboy':add(mesh(new THREE.CylinderGeometry(.58,.58,.03,16),m,0,2.2,0));add(mesh(new THREE.CylinderGeometry(.27,.32,.24,12),m,0,2.34,0));add(mesh(new THREE.CylinderGeometry(.325,.325,.05,12),M(0x2a1a0c),0,2.25,0));break;
  case 'straw':add(mesh(new THREE.CylinderGeometry(.62,.62,.025,16),m,0,2.2,0));add(mesh(new THREE.CylinderGeometry(.28,.31,.17,12),m,0,2.29,0));add(mesh(new THREE.CylinderGeometry(.315,.315,.05,12),M(0xb33a3a),0,2.25,0));break;
  case 'glasses':[-.1,.1].forEach(x=>add(mesh(new THREE.TorusGeometry(.075,.014,6,12),m,x,2.08,.3)));add(mesh(new THREE.BoxGeometry(.08,.014,.014),m,0,2.09,.3));break;
  case 'shades':[-.1,.1].forEach(x=>add(mesh(new THREE.BoxGeometry(.15,.09,.025),m,x,2.08,.3)));add(mesh(new THREE.BoxGeometry(.06,.02,.02),m,0,2.1,.3));break;
  case 'scarf':add(mesh(new THREE.TorusGeometry(.3,.075,6,14),m,0,1.78,0,Math.PI/2));add(mesh(new THREE.BoxGeometry(.11,.45,.06),m,.13,1.55,.31));break;
  case 'tie':add(mesh(new THREE.BoxGeometry(.075,.5,.03),m,0,1.4,.325));add(mesh(new THREE.BoxGeometry(.1,.08,.04),m,0,1.68,.325));break;
  case 'hoodie':add(mesh(new THREE.TorusGeometry(.3,.1,6,14),m,0,1.76,-.03,Math.PI/2));add(mesh(new THREE.BoxGeometry(.42,.16,.04),m,0,1.05,.32));sleeves(g,m,.8,.125).forEach(q=>o.push(q));break;
  case 'suit':add(mesh(new THREE.CylinderGeometry(.345,.31,.78,10),m,0,1.2,0));add(mesh(new THREE.BoxGeometry(.18,.5,.03),M(0xf2f2f2),0,1.42,.335));sleeves(g,m,.85,.125).forEach(q=>o.push(q));break;
  case 'coat':add(mesh(new THREE.CylinderGeometry(.4,.38,1.15,10),m,0,1.15,0));add(mesh(new THREE.TorusGeometry(.32,.09,6,14),M(0xe8e4dc),0,1.78,0,Math.PI/2));sleeves(g,m,.82,.15).forEach(q=>o.push(q));break;
  case 'shoe':break; // colors the shoes, see dress()
 }
 return o}
function dress(g,st){if(!g||!g.userData)return;const ud=g.userData;(ud.lookObjs||[]).forEach(q=>{q[0].remove(q[1]);try{if(q[1].geometry)q[1].geometry.dispose();if(q[1].material&&q[1].material.dispose)q[1].material.dispose()}catch(e){}});ud.lookObjs=[];
 const w=st||shown();let shoe=0x1b1b1f;
 for(const k in w){const it=BYID[w[k]];if(!it)continue;if(it.sh==='shoe'){shoe=it.c;continue}build(g,it).forEach(q=>ud.lookObjs.push(q))}
 [g.lL,g.lR].forEach(l=>{const s=l&&l.children[1];if(s&&s.material&&s.material.color)s.material.color.setHex(shoe)})}
let sig='';
function redress(){try{if(typeof P==='undefined')return;const w=shown();sig=JSON.stringify(w);dress(P,w);if(typeof drv!=='undefined'&&drv&&drv.rider)dress(drv.rider,w)}catch(e){}}
// riders: wrap syncRider (called when you get into a vehicle)
if(typeof syncRider==='function'){const _s=syncRider;syncRider=function(r){_s(r);try{dress(r,shown())}catch(e){}}}
setInterval(()=>{try{load();const s=JSON.stringify(shown());if(s!==sig)redress()}catch(e){}},900);
// ---- buying: the CLOTHING button shows beside an open mall or shop (same places and hours as the coat)
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const price=it=>{let m=1;try{m=window.gcFuelMul?gcFuelMul():1}catch(e){}return Math.max(5,Math.round(it.p*Math.max(.7,Math.min(1.5,.7+.3*m))))};
function spend(a){missionReward=Math.max(0,missionReward-a);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();try{gcSfx('cash')}catch(e){}}
const bt=document.createElement('button');bt.id='clothBtn';bt.style.cssText='display:none;background:#2f5d8a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';bt.textContent='👕 CLOTHING STORE';
const stk=document.getElementById('actStack');if(stk)stk.appendChild(bt);
const atShop=()=>{try{return !!(window.gcShopOpenNear&&gcShopOpenNear())}catch(e){return false}};
const pop=document.createElement('div');pop.id='clothPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(440px,100%)"><h2><span id="clTitle">👕 Clothing</span> <button class="x" data-x>Close</button></h2><div id="clBody"></div></div>';document.body.appendChild(pop);
let mode='store',note='';
function row(it){const own=owns(it.id),on=S.worn[it.slot]===it.id,sw='<span style="display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #fff8;background:#'+it.c.toString(16).padStart(6,'0')+';vertical-align:-2px;margin-right:6px"></span>';
 let btn='';
 if(own)btn='<button data-w="'+it.id+'" style="padding:6px 10px;font-weight:800">'+(on?'Take off':'Wear')+'</button>';
 else if(mode==='store'&&!it.coat)btn='<button data-b="'+it.id+'" style="padding:6px 10px;font-weight:800;background:#2f5d8a;color:#fff">Buy $'+price(it)+'</button>';
 else btn='<small style="opacity:.7">'+(it.coat?'Buy a coat at a shop':'Not owned')+'</small>';
 return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #ffffff22"><div style="min-width:0">'+sw+esc(it.nm)+(on?' <small style="color:#8fe3a8">· wearing</small>':own?' <small style="opacity:.7">· owned</small>':'')+'</div>'+btn+'</div>'}
function render(){load();document.getElementById('clTitle').textContent=mode==='store'?'👕 Clothing store':'👕 Wardrobe';
 let h='<p style="margin:0 0 6px;font-size:12px;opacity:.85">'+(mode==='store'?'Wallet: $'+Math.floor(missionReward)+'. Buy something, then wear it. You can change clothes any time in MENU > Wardrobe.':'Pick what to wear. Buy new things at a mall or shop.')+'</p>';
 if(note)h+='<p style="margin:4px 0 8px;font-weight:700;color:#ffe38a">'+esc(note)+'</p>';
 for(const [sl,lb] of SLOTS){const list=ITEMS.filter(i=>i.slot===sl&&(mode==='store'?!i.coat:true));if(!list.length)continue;h+='<h3>'+lb.toUpperCase()+'</h3>'+list.map(row).join('')}
 if(Object.keys(S.worn).length)h+='<div style="margin-top:12px"><button data-off="1" style="padding:8px 12px;font-weight:800">Take everything off</button></div>';
 document.getElementById('clBody').innerHTML=h}
function openStore(m){if(typeof drv!=='undefined'&&drv){sy('Get out of your vehicle first.');return}mode=m;note='';load();render();pop.style.display='flex'}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}
 const b=e.target.closest('[data-b]');
 if(b){const it=BYID[b.dataset.b];if(!it||owns(it.id))return;if(mode==='store'&&!atShop()){note='The store is closed or you walked away.';render();return}const p=price(it);if(missionReward<p){note='You need $'+p+' for the '+it.nm.toLowerCase()+'.';render();return}
  spend(p);S.own.push(it.id);S.worn[it.slot]=it.id;save();redress();ae('stat','outfits_bought',1);ae('max','outfit_pieces',S.own.length);note='Bought and put on: '+it.nm+'.';try{sy('👕 You bought '+it.nm.toLowerCase()+'.')}catch(e2){}render();return}
 if(e.target.closest('[data-off]')){S.worn={};save();redress();note='You are in your plain clothes again.';render();return}
 const w=e.target.closest('[data-w]');
 if(w){const it=BYID[w.dataset.w];if(!it||!owns(it.id))return;if(S.worn[it.slot]===it.id){delete S.worn[it.slot];note='Took off: '+it.nm+'.'}else{S.worn[it.slot]=it.id;note='Now wearing: '+it.nm+'.';ae('stat','outfit_changes',1)}save();redress();render()}});
bt.onclick=()=>{if(atShop())openStore('store')};
setInterval(()=>{try{bt.style.display=(!window.HIN&&atShop())?'block':'none'}catch(e){}},700);
window.gcWardrobe=()=>openStore('wardrobe');
window.gcLook={ITEMS,BYID,SLOTS,get S(){load();return S},owns,shown,redress,save,hasCoat};
setTimeout(()=>{try{load()}catch(e){}},600);
})();
