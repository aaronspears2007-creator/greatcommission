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
