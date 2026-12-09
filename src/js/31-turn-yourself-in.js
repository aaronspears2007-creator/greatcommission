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
