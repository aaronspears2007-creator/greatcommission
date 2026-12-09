// ================= v169 GEARS AND KICK START =================
// Cars (5 gears) and motorcycles (6): double tap forward to shift up near the top of the gear; downshifting is automatic.
// "Auto" button under the speedometer shifts for you (saved in this browser). Electric scooter: each start from standstill is a kick.
// Hooks window.gcFuelUse (outermost). Stats: gear_shifts, gear_perfect, gear_top, kicks.
(() => {
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},snd=n=>{try{gcSfx(n)}catch(e){}};
const TOP={car:[.22,.38,.55,.75,1],moto:[.2,.33,.47,.62,.8,1]},KEY='gc_autogear';
const NEED=.75,PERFECT=.9,DOWN=.65,TAP_MS=600; // shares of the current gear's top speed; double tap window
let auto=false;try{auto=localStorage.getItem(KEY)==='1'}catch(e){}
let down=false,lastTap=0;
const topOf=v=>{const S=window.GARAGE?GARAGE.eff(v.t):VS[v.t];const b=(K.ShiftLeft||(typeof sprint!=='undefined'&&sprint))?1.25:1;return S.max*b};
function shiftUp(v,r,manual){v.gr++;ae('stat','gear_shifts',1);snd('door');
 if(manual&&r>=PERFECT){ae('stat','gear_perfect',1);sy('⚙️ Perfect shift!')}
 if(v.gr===TOP[v.t].length)ae('stat','gear_top',1)}
function gears(v,f,tap){const T=TOP[v.t],max=topOf(v),sp=v.v||0;if(!v.gr)v.gr=1;
 while(v.gr>1&&sp<max*T[v.gr-2]*DOWN)v.gr--;
 const cap=max*T[v.gr-1],r=sp/cap;
 if(v.gr<T.length){
  if(auto){if(r>=.95)shiftUp(v,r,false)}
  else if(tap){if(r>=NEED)shiftUp(v,r,true);else{v.bog=Date.now()+700;sy('⚙️ Too early. Build up more speed before you shift.')}}
  else if(r>=.97&&!v.hint){v.hint=1;sy('⚙️ Double tap forward to shift up.')}}
 if(f>0){if(v.gr<T.length&&sp>=max*T[v.gr-1])f=0;else if(Date.now()<(v.bog||0))f*=.25}
 return f}
const prev=window.gcFuelUse;
window.gcFuelUse=function(v,dt,f){
 const press=!down&&f>.5;if(press)down=true;else if(f<.2)down=false;
 let tap=false;if(press){const n=Date.now();if(n-lastTap<TAP_MS){tap=true;lastTap=0}else lastTap=n}
 if(v&&v.t==='scoot'&&press&&Math.abs(v.v||0)<.5&&(v.batt==null||v.batt>0)){v.v=1.8;ae('stat','kicks',1);snd('door')}
 let o=prev?prev(v,dt,f):f;
 if(v&&TOP[v.t]&&o>=0)o=gears(v,o,tap);
 return o};
// ---- gear number, RPM bar and Auto button
const hud=document.createElement('div');hud.style.cssText='display:none;font-size:12px;font-weight:800;margin-top:2px;align-items:center;gap:6px;justify-content:center;pointer-events:auto';
const num=document.createElement('span'),bar=document.createElement('span'),fill=document.createElement('span'),btn=document.createElement('button');
bar.style.cssText='display:inline-block;width:80px;height:8px;border-radius:4px;background:rgba(0,0,0,.45);overflow:hidden';fill.style.cssText='display:block;height:100%';bar.appendChild(fill);
btn.style.cssText='font:inherit;padding:2px 8px;border-radius:8px;border:0;cursor:pointer';
const label=()=>btn.textContent=auto?'Gears: Auto':'Gears: Manual';label();
btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();auto=!auto;try{localStorage.setItem(KEY,auto?'1':'0')}catch(x){}label()});
hud.append(num,bar,btn);{const t=document.getElementById('top');if(t)t.appendChild(hud)}
setInterval(()=>{try{const v=typeof drv!=='undefined'?drv:null;if(!v||!TOP[v.t]||window.HIN){hud.style.display='none';return}
 hud.style.display='flex';const g=v.gr||1,r=Math.min(1,Math.abs(v.v||0)/(topOf(v)*TOP[v.t][g-1]));
 num.textContent='⚙️ '+g;fill.style.width=Math.round(r*100)+'%';fill.style.background=r>=PERFECT?'#6be675':r>=NEED?'#ffd27a':'#fff'}catch(e){}},100);
})();
