// ================= v150 LEFT-HANDED LAYOUT + BUTTON SIZE =================
// Menu > Screen, Text & HUD gets two buttons: "Controls: RIGHT-HANDED / LEFT-HANDED" (mirrors the joystick to the right, moves the action buttons to the bottom left, mirrors the plane buttons)
// and "Button size: NORMAL / LARGE / SMALL" (zoom on #actStack). Saved in localStorage (gc_hand = R or L, gc_btnsz = 0, 1 or 2). Stat ctl_changed (achievement Your Way).
(function(){
const rd=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},wr=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const SZ=['NORMAL','LARGE','SMALL'],ZM=[1,1.2,.85];
const st=document.createElement('style');st.id='handCss';
st.textContent='body.lefty #js{left:auto;right:24px}body.lefty #actStack{right:auto;left:10px;align-items:flex-start;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 24px);max-height:calc(100vh - env(safe-area-inset-top,0px) - 230px)}body.lefty #actStack>#chPanel{align-items:flex-start}body.lefty #cr{padding:0 148px 0 108px}body.lefty #plClimb,body.lefty #plDive,body.lefty #plExit{right:auto;left:16px}body.lefty #plThr,body.lefty #plBrk{right:auto;left:104px}';
document.head.appendChild(st);
let bh=null,bs=null;
function apply(){const L=rd('gc_hand','R')==='L',z=Math.max(0,Math.min(2,+rd('gc_btnsz','0')||0));if(document.body)document.body.classList.toggle('lefty',L);const s=document.getElementById('actStack');if(s)s.style.zoom=ZM[z];
 if(bh)bh.textContent='\uD83D\uDD90\uFE0F Controls: '+(L?'LEFT-HANDED':'RIGHT-HANDED');if(bs)bs.textContent='\uD83D\uDD18 Button size: '+SZ[z]}
function ev(){try{achEvent('stat','ctl_changed',1)}catch(e){}}
const anchor=document.querySelector('[data-a=txtsize]');
if(anchor&&anchor.parentNode){const pg=anchor.parentNode;
 bh=document.createElement('button');bh.type='button';bh.setAttribute('data-a','hand');bh.onclick=()=>{const n=rd('gc_hand','R')==='L'?'R':'L';wr('gc_hand',n);apply();ev();try{say(n==='L'?'Left-handed layout: joystick on the right, buttons on the left':'Right-handed layout: joystick on the left, buttons on the right')}catch(e){}};
 bs=document.createElement('button');bs.type='button';bs.setAttribute('data-a','btnsize');bs.onclick=()=>{const n=((+rd('gc_btnsz','0')||0)+1)%3;wr('gc_btnsz',String(n));apply();ev();try{say('Button size: '+SZ[n].toLowerCase())}catch(e){}};
 pg.appendChild(bh);pg.appendChild(bs)}
apply();document.addEventListener('DOMContentLoaded',apply);
})();
