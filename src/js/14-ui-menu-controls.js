// ================= SIMPLIFIED UI: MENU + ACTION =================
(()=>{const $$=id=>document.getElementById(id),menu=$$('menuPop'),act=$$('actPop');let home=null,homeK='',hudHidden=false;const hKey=()=>'gc_home_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),hSync=()=>{const k=hKey();if(k===homeK)return;homeK=k;let v=null;try{v=JSON.parse(localStorage.getItem(k))}catch(e){}home=Array.isArray(v)&&isFinite(+v[0])&&isFinite(+v[1])?[+v[0],+v[1]]:null};
const open=p=>{p.style.display='flex'},shut=()=>{menu.style.display='none';act.style.display='none'};
[menu,act].forEach(p=>{p.addEventListener('click',e=>{if(e.target===p||e.target.hasAttribute('data-close'))shut()})});
$$('menuBtn').onclick=()=>open(menu);
menu.querySelectorAll('.mh').forEach(h=>h.onclick=()=>{const g=h.parentNode,was=g.classList.contains('open');menu.querySelectorAll('.mg').forEach(x=>x.classList.remove('open'));if(!was)g.classList.add('open')});
const veh={car:()=>spawnVeh('car'),moto:()=>spawnVeh('moto'),ski:()=>spawnVeh('ski'),bike:()=>spawnVeh('bike'),scoot:()=>spawnVeh('scoot'),plane:()=>spawnPlane()};
const toggleP=id=>{const p=$$(id);p.style.display=p.style.display==='block'?'none':'block'};
const ll=()=>toLL(P.position.x,P.position.z);
const acts={char:()=>openCustomization(),map:()=>$$('tp').click(),interact:()=>{if(!mInteract()&&!(window.cpInteract&&window.cpInteract()))interactChurch()},veh:()=>toggleVeh(),run:()=>toggleRun(),
 voice:()=>window.gcVoice&&gcVoice(),mission:()=>$$('missionBtn').click(),job:()=>window.gcJob&&gcJob(),biz:()=>window.gcBiz&&gcBiz(),gps:()=>window.gcGps&&gcGps(),wardrobe:()=>window.gcWardrobe&&gcWardrobe(),plant:()=>cpPlant(),pack:()=>window.gcPack&&gcPack(),prayers:()=>window.gcPrayers&&gcPrayers(),smuggle:()=>window.gcSmuggle&&gcSmuggle(),sound:()=>gcSoundToggle(),sfxvol:()=>gcSfxVol(),music:()=>gcMusicToggle(),musicvol:()=>gcMusicVol(),manage:()=>cpOpen(),calendar:()=>gcCal(),photo:()=>gcPhoto(),emote:()=>gcEmote(),greet:()=>gcGreet(),low:()=>gcLow(),intlight:()=>gcIntLight(),txtsize:()=>gcTxtSize(),hcontrast:()=>gcHC(),colorblind:()=>window.gcCB&&gcCB(),reduce:()=>gcReduce(),howto:()=>gcHowTo(),journal:()=>window.gcJournal&&gcJournal(),letters:()=>window.gcLetters&&gcLetters(),news:()=>window.gcNews&&gcNews(),passport:()=>window.gcPassport&&gcPassport(),phone:()=>window.gcPhone&&gcPhone(),supply:()=>window.gcSupply&&gcSupply(),suggest:()=>window.gcSuggest&&gcSuggest(),bug:()=>window.gcBug&&gcBug(),backup:()=>gcBackup(),share:()=>gcShare(),savespot:()=>gcSave(),spots:()=>gcSpots(),stars:()=>window.gcStars&&gcStars(),birds:()=>window.gcBirds&&gcBirds(),rocks:()=>window.gcRocks&&gcRocks(),nature:()=>window.gcNature&&gcNature(),quiet:()=>window.gcQuiet&&gcQuiet(),fireworks:()=>window.gcFireworks&&gcFireworks(),coins:()=>window.gcCoins&&gcCoins(),shells:()=>window.gcShells&&gcShells(),pets:()=>window.gcPets&&gcPets(),camp:()=>window.gcCamp&&gcCamp(),picnic:()=>window.gcPicnic&&gcPicnic(),photochal:()=>window.gcPhotoLog&&gcPhotoLog(),cards:()=>window.gcCards&&gcCards(),unoonline:()=>window.gcUnoOnline&&gcUnoOnline(),tickets:()=>window.gcTickets&&gcTickets(),fish:()=>window.gcFishing&&gcFishing(),wild:()=>window.gcWild&&gcWild(),sethome:()=>{hSync();home=ll();try{localStorage.setItem(homeK,JSON.stringify(home))}catch(e){}say('Home set here')},home:()=>{hSync();if(!home)say('No home set yet — use "Set home here"');else teleport(home[0],home[1])},
 where:()=>{const c=ll();say(c[0].toFixed(5)+', '+c[1].toFixed(5))},
 copy:()=>{const c=ll(),t=c[0].toFixed(6)+', '+c[1].toFixed(6);try{navigator.clipboard.writeText(t).then(()=>say('Copied '+t),()=>say(t))}catch(e){say(t)}},
 level:()=>{pitch=0;say('Looking level')},
 hv_top:()=>gcHV('top'),hv_funds:()=>gcHV('funds'),hv_needs:()=>gcHV('needs'),hv_mis:()=>gcHV('mis'),hv_mini:()=>gcHV('mini'),hv_ach:()=>gcHV('ach'),
 hud:()=>{hudHidden=!hudHidden;['top','mini','cr'].forEach(i=>{const e=$$(i);if(e)e.style.visibility=hudHidden?'hidden':'visible'})},
 police:()=>window.gcPolice&&gcPolice(),
 refresh:()=>{if(!true)return;try{achEvent('stat','refreshes',1)}catch(e){}try{window.gcCloudSave&&gcCloudSave()}catch(e){}setTimeout(()=>location.reload(),400)},
 full:()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen();else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen()}};
menu.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=b.dataset.m;shut();
 if(k==='char')openCustomization();else if(k==='tp')$$('tp').click();else if(k==='wx')toggleP('wxPanel');else if(k==='mp')toggleP('mpPanel');else if(k==='cp')cpOpen();
 else if(k==='clearv'){clearVehs();say('Vehicles removed')}else if(veh[k])veh[k]()});
[act,menu].forEach(box=>box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const k=b.dataset.a;shut();
 if(k==='garage')return window.openGarage&&window.openGarage();if(acts[k])return acts[k]();if(veh[k])return veh[k]();
 if(/^t\d+$/.test(k)){tod=+k.slice(1);if(window.gcSim)gcSim();return}
 if(k.startsWith('w:')){const w=k.slice(2);if(w){wxAuto=false;wxKey=w}else wxAuto=true}}));
// first-person only
setViewMode(false);
})();
// ================= ON-SCREEN PLANE CONTROLS (phones) =================
(()=>{const $$=id=>document.getElementById(id),hud=$$('planeHud');let thr=false;
// joystick = steer (left/right) + throttle/brake (up/down); buttons add what the keyboard has: climb (Space), descend (Ctrl), brake (S), latched throttle (W)
const hold=(id,code)=>{const b=$$(id),on=e=>{e.preventDefault();K[code]=1;b.style.filter='brightness(1.5)';try{b.setPointerCapture(e.pointerId)}catch(_){}},off=()=>{K[code]=0;b.style.filter=''};
 b.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,off))};
hold('plClimb','Space');hold('plDive','ControlLeft');hold('plBrk','KeyS');
const setThr=v=>{thr=v;K.KeyW=v?1:0;$$('plThr').classList.toggle('on',v);$$('plThr').innerHTML=v?'THROTTLE<br>ON':'THROTTLE<br>HOLD'};
$$('plThr').addEventListener('pointerdown',e=>{e.preventDefault();setThr(!thr)});
$$('plBrk').addEventListener('pointerdown',()=>{if(thr)setThr(false)});
$$('plExit').addEventListener('pointerdown',e=>{e.preventDefault();setThr(false);toggleVeh()});
let was=false;
setInterval(()=>{const fl=!!(drv&&drv.t==='plane');
 if(fl!==was){was=fl;hud.style.display=fl?'block':'none';if(!fl){setThr(false);K.Space=0;K.ControlLeft=0;K.KeyS=0}}
 if(fl){const kmh=Math.round(Math.abs(drv.v)*3.6),alt=Math.round(drv.g.position.y+(ELEV0||0)),air=agl(drv)>1.2;
  $$('plInfo').innerHTML='SPEED '+kmh+' km/h · ALT '+alt+' m<small>'+(air?'Stick: steer · Climb/Descend buttons':kmh<150?'Hold THROTTLE until 150 km/h, then press CLIMB':'Press CLIMB to take off!')+'</small>'}},150);
})();
