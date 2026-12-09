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
