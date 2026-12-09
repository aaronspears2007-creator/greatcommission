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
 bt.style.display='none';if(Math.abs(drv.v)>12){acc+=.3;if(acc>=90){acc=0;if(Math.random()<.35&&(!window.gcEvents||gcEvents.can('breakdown'))){if(window.gcEvents)gcEvents.used('breakdown');flatV=drv;{const r=Math.random();kind=r<.5?'tire':r<.8?'heat':'batt'}sy(KINDS[kind].say)}}}},300);
setInterval(()=>{if(flatV&&drvOK()&&drv===flatV){const a=Math.abs(drv.v);const cp=(KINDS[kind]&&KINDS[kind].cap)||9;if(a>cp)drv.v=Math.sign(drv.v)*cp}},50);
})();
