// ================= v157 MONTHLY LEDGER: this month vs last month on the bank's Budget screen =================
// Counts the money that moves through the achievement counters (the same ones the all-time Budget uses), per calendar month. Saved as gc_ledger_<id> = {m,c:{i,s},p:{m,i,s}} (i = income, s = spending) and cloud synced.
// A finished month with more income than spending counts toward the achievement In the Black. Tracking starts when this version is installed.
(()=>{
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',K=()=>'gc_ledger_'+uid();
const INC=new Set(['job_earn','bank_interest','house_sale_inc']);
const SP=new Set(['grocery_spent','gas_spent','fines_paid','hotel_spent','garage_spent','house_spent','biz_spent','missionary_given']);
const ym=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
let L=null,LU='',black=0;
const save=o=>{try{localStorage.setItem(K(),JSON.stringify(o))}catch(e){}};
function roll(o){const m=ym();if(o.m===m)return;const e=o.c;o.p={m:o.m,i:e.i,s:e.s};o.m=m;o.c={i:0,s:0};if(e.i>0&&e.i>e.s)black++;save(o)}
function load(){const u=uid();if(L&&LU===u){roll(L);return L}LU=u;let o=null;try{o=JSON.parse(localStorage.getItem(K())||'null')}catch(e){}
 if(!o||typeof o!=='object'||!o.c)o={m:ym(),c:{i:0,s:0},p:null};roll(o);L=o;return L}
function add(stat,n){n=+n;if(!(n>0))return;let i=0,s=0;if(INC.has(stat))i=n;else if(stat==='offerings_given')s=n*25;else if(SP.has(stat))s=n;else return;const o=load();o.c.i+=i;o.c.s+=s;save(o)}
// listen to the achievement counters (wraps the game's own event function once it exists)
const t=setInterval(()=>{const f=window._ach;if(typeof f!=='function'||f.__ledger)return;const w=function(n,a,b){try{if(n==='stat')add(a,b)}catch(e){}return f.apply(this,arguments)};w.__ledger=1;window._ach=w;clearInterval(t)},400);
setInterval(()=>{try{load();if(black>0){const n=black;black=0;achEvent('stat','months_black',n)}}catch(e){}},5000);
const mn=m=>{const p=m.split('-');return new Date(+p[0],+p[1]-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'})};
const $$=n=>'$'+Math.round(n).toLocaleString(),net=n=>(n>=0?'+':'-')+'$'+Math.abs(Math.round(n)).toLocaleString();
window.gcLedgerHTML=()=>{const o=load(),c=o.c,p=o.p;
 const row=(l,a,b)=>'<tr><td>'+l+'</td><td align="right">'+$$(a)+'</td><td align="right">'+(b===null?'—':$$(b))+'</td></tr>';
 return'<div style="margin:10px 0 4px;font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">THIS MONTH VS LAST MONTH</div><div style="font-size:12px;opacity:.85;margin-bottom:3px">'+mn(o.m)+(p?' compared with '+mn(p.m):'')+'. Counts jobs, bank interest and house sales as income; shops, gas, fines, hotels, garage, houses, business, offerings and missionary support as spending.</div>'
  +'<table style="width:100%;font-size:13px;border-collapse:collapse"><tr style="opacity:.8"><td></td><td align="right">This month</td><td align="right">Last month</td></tr>'
  +row('Income',c.i,p?p.i:null)+row('Spending',c.s,p?p.s:null)
  +'<tr style="font-weight:900"><td>Net</td><td align="right">'+net(c.i-c.s)+'</td><td align="right">'+(p?net(p.i-p.s):'—')+'</td></tr></table>'
  +(p?'':'<div style="font-size:12px;opacity:.8;margin-top:3px">Last month fills in once this month ends. Tracking began when this update was installed.</div>')};
})();
