// ================= v173 PHONE MENU: the MENU is now the phone =================
// #menuPop keeps every button, listener, search box and recent chips; it is only dressed as a phone. #menuBtn is a small round phone button
// (mirrored for left-handed layout). The old v131 phone screen is the "Messages & Bank" app, moved (not copied) to the top of this phone.
(() => {
const menu=document.getElementById('menuPop'),open=document.getElementById('menuBtn');if(!menu||!open)return;
const st=document.createElement('style');st.textContent=`
#menuBtn{width:52px;height:52px;padding:0;border-radius:50%;font-size:24px;letter-spacing:0}
body.lefty #menuBtn{right:auto;left:10px;top:calc(env(safe-area-inset-top,0px) + 200px)}
#menuPop .popCard{width:min(340px,94vw);height:min(640px,90vh);max-height:90vh;overflow:auto;box-sizing:border-box;background:#0b1118;border:3px solid #6f7f90;border-radius:30px;padding:10px 12px 18px}
#menuPop .popCard h2{position:sticky;top:-10px;z-index:2;background:#0b1118;margin:0 0 8px;padding:8px 6px;font-size:15px;display:flex;justify-content:space-between;align-items:center}
#menuPop #phApps{display:flex;margin:0 0 8px}#menuPop #phApps button{flex:1;padding:12px;border:0;border-radius:16px;background:#1d5ab8;color:#fff;font-weight:800;cursor:pointer}
#menuPop .mg.open .pg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#menuPop .mg.open .pg button{border-radius:16px;min-height:62px;margin:0;padding:6px 3px;font-size:11px;overflow-wrap:anywhere}
#menuPop .mh{border-radius:14px}`;
document.head.appendChild(st);
const card=menu.querySelector('.popCard'),h=card&&card.querySelector('h2'),wallet=document.createElement('span');
if(h){if(h.firstChild&&h.firstChild.nodeType===3)h.firstChild.remove();h.prepend(wallet)}
const msg=menu.querySelector('button[data-a="phone"]'),find=document.getElementById('mnFind');
if(msg&&find){const apps=document.createElement('div');apps.id='phApps';apps.appendChild(msg);find.parentNode.insertBefore(apps,find)}
function paint(){try{const n=msg&&/\((\d+)\)/.exec(msg.textContent);open.textContent=n?'📱'+n[1]:'📱';wallet.textContent='📱 $'+Math.floor(missionReward).toLocaleString()}catch(e){}}
open.setAttribute('aria-label','Open phone');paint();setInterval(paint,1000);
open.addEventListener('click',()=>{paint();try{achEvent('stat','phone_menu',1)}catch(e){}});
// the home dot on the messages screen goes back to this phone
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#phBar [data-h]');if(!b)return;const p=document.getElementById('phPop');if(p){p.style.display='none';menu.style.display='flex'}},true);
// older tips still say MENU
const _say=window.say;if(_say)window.say=function(t,...a){return _say.call(this,typeof t==='string'?t.replace(/\bMENU\b/g,'Phone'):t,...a)};
})();
