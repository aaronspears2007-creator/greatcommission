// ================= JOIN A CHURCH (v42) =================
// Walk up to any real mapped church and tap JOIN. Members can give an offering and are counted as present when they are
// near the church during Sunday 10:00-11:30 or Wednesday 19:00-20:30 on the game clock. Saved per account (gc_member_<id>), which the cloud save copies to the profile.
(()=>{
const RANGE=30,ATTEND=55,OFFER=25;
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const mkey=()=>'gc_member_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
let M={c:{},w:{}},loaded='';
function load(){const k=mkey();if(k===loaded)return;loaded=k;let d=null;try{d=JSON.parse(localStorage.getItem(k))}catch(e){}M={c:(d&&d.c)||{},w:(d&&d.w)||{}}}
function save(){try{localStorage.setItem(mkey(),JSON.stringify(M))}catch(e){}try{if(window.gcCloudSave)window.gcCloudSave()}catch(e){}}
function cid(c){const q=toLL(c.x,c.z);return Math.round(q[0]*5000)+','+Math.round(q[1]*5000)}
function nearest(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const c of ch.churches||[]){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;b=c}}});return b}
const funds=()=>Math.floor(missionReward);
function spend(a){missionReward=Math.max(0,missionReward-a);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
const pan=document.createElement('div');pan.id='chPanel';pan.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 144px);z-index:5;flex-direction:column;gap:6px;align-items:flex-end';
const bs='color:#fff;border:2px solid #fff;border-radius:9px;padding:8px 12px;font-weight:800;font-size:13px;max-width:62vw';
const b1=document.createElement('button'),b2=document.createElement('button');b1.style.cssText=bs+';background:#5a3b7a';b2.style.cssText=bs+';background:#444;font-size:11px;padding:5px 9px;font-weight:700';
pan.appendChild(b1);pan.appendChild(b2);document.getElementById('actStack').appendChild(pan);
let cur=null,mem=false;
function refresh(){load();let show=false;
 if(!paused&&!over&&!drv&&!window.HIN){const c=nearest(RANGE);if(c){cur=c;mem=!!M.c[cid(c)];show=true;const nm=String(c.name||'Local church').slice(0,22);
  const t1=mem?'\uD83D\uDE4F GIVE $'+OFFER+' OFFERING \u00B7 '+nm:'\u26EA JOIN '+nm.toUpperCase();if(b1.textContent!==t1)b1.textContent=t1;
  const t2='Leave this church';if(b2.textContent!==t2)b2.textContent=t2;b2.style.display=mem?'block':'none'}}
 pan.style.display='none'}
setInterval(()=>{try{refresh()}catch(e){}},400);
b1.onclick=()=>{if(!cur)return;load();const k=cid(cur),nm=cur.name||'Local church';
 if(!M.c[k]){M.c[k]={n:nm,t:Date.now(),g:0};save();ae('stat','churches_joined',1);banner('WELCOME!','You joined '+nm+'. Come Sunday at 10:00 AM or Wednesday at 7:00 PM and give an offering any time',5000);return}
 if(funds()<OFFER){say('You need $'+OFFER+' in your wallet to give an offering');return}
 spend(OFFER);M.c[k].g=(M.c[k].g||0)+OFFER;save();ae('stat','offerings_given',1);try{window.gcGiveLog&&gcGiveLog(OFFER)}catch(e){}try{gcSfx('cash')}catch(e){};say('You gave $'+OFFER+' to '+nm+'. Thank you!')};
window.gcChurchMenuState=()=>{load();const c=nearest(ATTEND);if(!c)return null;cur=c;mem=!!M.c[cid(c)];return{nm:String(c.name||'Local church').slice(0,30),mem,offer:OFFER}};window.gcChurchJoinClick=()=>b1.onclick();window.gcChurchLeaveClick=()=>b2.onclick();
window.gcChurchCount=()=>{load();return Object.keys(M.c).length};
window.gcChurchGive=amt=>{load();const ks=Object.keys(M.c);if(!ks.length||!(amt>0))return 0;const each=Math.floor(amt/ks.length);ks.forEach((k,i)=>{M.c[k].g=(M.c[k].g||0)+each+(i===0?amt-each*ks.length:0)});save();return ks.length};
b2.onclick=()=>{if(!cur)return;load();const k=cid(cur);if(!M.c[k])return;if(!window.confirm('Leave '+(M.c[k].n||'this church')+'?'))return;delete M.c[k];save();say('You left the church')};
// attendance: once per service per day while you are near a church you joined
setInterval(()=>{try{load();if(paused||over||window.HIN||!window.gcDateInfo)return;const I=gcDateInfo();let sv=null;
 if(I.wd===0&&tod>=10&&tod<11.5)sv='S';else if(I.wd===3&&tod>=19&&tod<20.5)sv='W';if(!sv)return;
 const dk=I.y+'-'+I.m+'-'+I.d+sv;const c=nearest(ATTEND);if(!c)return;const k=cid(c);if(!M.c[k]||M.w[k]===dk)return;
 M.w[k]=dk;save();ae('stat','worship_attended',1);banner(sv==='S'?'SUNDAY SERVICE':'WEDNESDAY SERVICE','You attended '+(c.name||'church')+' as a member',4500)}catch(e){}},3000);
})();
