// ================= GARAGE: customize and level up your car, motorcycle, jet ski and plane =================
// Levels come from usage (distance driven / ridden / flown, or paying for training). Money buys performance upgrades (capped by the vehicle's level).
// Level unlocks: stripe Lv2, extra part Lv3, custom colour picker Lv4, underglow Lv5, premium paints Lv3/5/7/9. Saved per account (or guest) on this device.
(()=>{
const TY=['car','moto','ski','plane'],NM={car:'Car',moto:'Motorcycle',ski:'Jet ski',plane:'Airplane'},IC={car:'\u{1F697}',moto:'\u{1F3CD}\uFE0F',ski:'\u{1F6A4}',plane:'\u2708\uFE0F'};
const MAXL=10,UNL={stripe:2,extra:3,glow:5},CUSTOM_AT=4;
const XTRA={car:'Spoiler',moto:'Saddlebags',ski:'Tail fin',plane:'Wingtip tanks'};
const UPN=[['Engine','top speed'],['Acceleration','pickup'],['Handling','steering and braking'],['Fuel efficiency','fuel range']];
const UPB={car:90,moto:80,ski:70,plane:200};          // base price of one upgrade tier
const XPM={car:.15,moto:.15,ski:.15,plane:.04};       // XP earned per metre travelled
const PAL=[[null,'Default',1],[0xc0392b,'Red',1],[0xe67e22,'Orange',1],[0xf2c200,'Yellow',1],[0x2e8b57,'Green',1],[0x1abc9c,'Teal',1],[0x2d6cdf,'Blue',1],[0x8e44ad,'Purple',1],[0xe84393,'Pink',1],[0xdddddd,'Silver',1],[0xffffff,'White',1],[0x2b2b2b,'Charcoal',1],[0xffc300,'Gold',3],[0xf4f1e8,'Pearl',5],[0x39ff14,'Neon green',7],[0x0b0b0b,'Black ops',9]];
const SLOTS=[['paint','Paint'],['trim','Trim'],['light','Lights & glow'],['strC','Stripe']];
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
let G={},ES={},curKey='',dirty=false,tab='car';
const acctId=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
const key=()=>'gc_garage_'+acctId();
const blank=()=>({xp:0,lv:1,paint:null,trim:null,light:null,strC:null,stripe:0,extra:0,glow:0,up:[0,0,0,0]});
const col=v=>(v===null||v===undefined||!isFinite(+v))?null:Math.max(0,Math.min(0xffffff,Math.floor(+v)));
function clean(o){const b=blank();if(!o||typeof o!=='object')return b;b.lv=Math.max(1,Math.min(MAXL,Math.floor(+o.lv)||1));b.xp=Math.max(0,+o.xp||0);
 ['paint','trim','light','strC'].forEach(k=>b[k]=col(o[k]));['stripe','extra','glow'].forEach(k=>b[k]=o[k]?1:0);
 if(Array.isArray(o.up))b.up=[0,1,2,3].map(i=>Math.max(0,Math.min(MAXL,Math.floor(+o.up[i])||0)));return b}
const gar=t=>G[t]||(G[t]=blank());
const need=l=>250*l*l;
const hex=c=>'#'+('000000'+c.toString(16)).slice(-6);
const funds=()=>Math.floor(missionReward);
function spend(c){if(funds()<c)return false;missionReward-=c;const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();ae('stat','garage_spent',c);return true}
function save(){if(!curKey)return;try{localStorage.setItem(curKey,JSON.stringify(G))}catch(e){}dirty=false}
function evts(){let m=1;TY.forEach(t=>{const l=gar(t).lv;m=Math.max(m,l);ae('max','glvl_'+t,l)});ae('max','veh_lvl',m)}
// effective stats (base + upgrade tiers + level bonus)
function eff(t){let e=ES[t];if(!e){const g=gar(t),S=VS[t],lb=.015*(g.lv-1);e=ES[t]=Object.assign({},S,{max:S.max*(1+(t==='plane'?.04:.05)*g.up[0]+lb),ac:S.ac*(1+.06*g.up[1]+lb),turn:S.turn*(1+.05*g.up[2]),br:S.br*(1+.04*g.up[2])})}return e}
// paint a vehicle from its saved look
function look(v){if(!v||!v.body||v.crashed)return;const g=gar(v.t),L=g.lv;
 v.body.traverse(o=>{const u=o.userData;if(!u||!u.role||!o.material)return;
  let on=true;if(u.opt)on=!!g[u.opt]&&L>=UNL[u.opt];o.visible=on;if(!on)return;
  let c;if(u.role==='paint')c=g.paint!==null?g.paint:u.def;
  else if(u.role==='accent')c=g.trim!==null?g.trim:(v.t==='car'&&g.paint!==null?g.paint:u.def);
  else if(u.role==='stripe')c=g.strC!==null?g.strC:u.def;
  else c=g.light!==null?g.light:u.def;
  o.material.color.setHex(c)})}
const relook=t=>{try{vs.forEach(v=>{if(v.t===t)look(v)})}catch(e){}};
function levelUp(t){const g=gar(t);let up=0;while(g.lv<MAXL&&g.xp>=need(g.lv)){g.xp-=need(g.lv);g.lv++;up++}if(g.lv>=MAXL)g.xp=0;if(!up)return;
 delete ES[t];relook(t);dirty=true;evts();
 const un=g.lv===2?' Racing stripe unlocked.':g.lv===3?' Extra part unlocked.':g.lv===4?' Custom colours unlocked.':g.lv===5?' Underglow unlocked.':'';
 say('\u{1F527} '+NM[t]+' reached level '+g.lv+'!'+un+' Open the Garage (G menu or K) to upgrade.');if($('garagePanel').style.display==='flex')render()}
function addXp(t,d){if(!(d>0)||d>60)return;const g=gar(t);if(g.lv>=MAXL)return;g.xp+=d*XPM[t];dirty=true;if(g.xp>=need(g.lv))levelUp(t)}
const upCost=(t,i)=>Math.max(5,Math.round(UPB[t]*Math.pow(gar(t).up[i]+1,1.6)/5)*5);
const pack=t=>{const l=gar(t).lv,n=Math.max(100,Math.round(need(l)*.1));return[n,Math.max(5,Math.round(n/2.5/5)*5)]};
// ---------- the garage screen ----------
const P_=$('garagePanel'),card=$('garageCard');
function render(){const g=gar(tab),L=g.lv,nx=L<MAXL?need(L):0,pk=pack(tab),sc0=card.scrollTop;
 let h='<h2>\u{1F527} Garage</h2><div class="gfunds">Wallet: <b>$'+funds().toLocaleString()+'</b></div><div class="gtabs">';
 TY.forEach(t=>{h+='<button data-g="tab" data-t="'+t+'" class="'+(t===tab?'on':'')+'">'+IC[t]+'<span>'+NM[t]+'</span><i>Lv '+gar(t).lv+'</i></button>'});
 h+='</div><div class="gbox"><b>'+NM[tab]+' \u00b7 Level '+L+(L>=MAXL?' (MAX)':'')+'</b><div class="gbar"><i style="width:'+(L>=MAXL?100:Math.min(100,g.xp/nx*100))+'%"></i></div><div class="gsm">'+(L>=MAXL?'Max level reached.':Math.floor(g.xp).toLocaleString()+' / '+nx.toLocaleString()+' XP \u2014 earned by driving, riding or flying')+'</div>';
 if(L<MAXL)h+='<button data-g="train" class="gbuy"'+(funds()<pk[1]?' disabled':'')+'>TRAIN +'+pk[0].toLocaleString()+' XP \u00b7 $'+pk[1]+'</button>';
 h+='</div><div class="gbox"><b>Performance upgrades</b><div class="gsm">Each tier needs a matching vehicle level. Higher levels also add a small speed and pickup bonus.</div>';
 UPN.forEach((u,i)=>{const tr=g.up[i],cap=Math.min(MAXL,L),pct=i===0?(tab==='plane'?4:5)*tr+1.5*(L-1):i===1?6*tr+1.5*(L-1):i===3?8*tr:5*tr,c=upCost(tab,i);
  let lab,dis=true;if(tr>=MAXL)lab='MAXED';else if(tr>=cap)lab='Needs Lv '+(tr+1);else{lab='UPGRADE \u00b7 $'+c;dis=funds()<c}
  h+='<div class="gup"><div><b>'+u[0]+'</b> <span class="gsm">tier '+tr+'/'+MAXL+' \u00b7 +'+(Math.round(pct*10)/10)+'% '+u[1]+'</span></div><button data-g="up" data-i="'+i+'"'+(dis?' disabled':'')+'>'+lab+'</button></div>'});
 h+='</div><div class="gbox"><b>Look</b>';
 SLOTS.forEach(([s,n])=>{const cur=g[s];h+='<div class="grow"><label>'+n+'</label><div class="gsws">';
  PAL.forEach(([c,nm,ml])=>{const lock=L<ml,sel=cur===c;h+='<button class="gsw'+(sel?' sel':'')+(lock?' lock':'')+'" data-g="col" data-slot="'+s+'" data-c="'+(c===null?'':c)+'" title="'+nm+(lock?' (Lv '+ml+')':'')+'" style="'+(c===null?'':'background:'+hex(c))+'"'+(lock?' disabled':'')+'>'+(c===null?'\u21ba':lock?'\u{1F512}':'')+'</button>'});
  h+='<input type="color" class="gcol" data-slot="'+s+'" value="'+hex(cur!==null?cur:0x888888)+'"'+(L<CUSTOM_AT?' disabled title="Custom colours unlock at Lv '+CUSTOM_AT+'"':'')+'></div></div>'});
 h+='<div class="gopts">';[['stripe','Racing stripe'],['extra',XTRA[tab]],['glow','Underglow']].forEach(([o,n])=>{const lock=L<UNL[o];h+='<button data-g="opt" data-o="'+o+'" class="'+(g[o]&&!lock?'on':'')+'"'+(lock?' disabled':'')+'>'+(lock?'\u{1F512} '+n+' \u00b7 Lv '+UNL[o]:n+': '+(g[o]?'ON':'OFF'))+'</button>'});
 h+='</div></div><div style="display:flex;gap:8px;margin-top:12px"><button data-g="reset" class="gsec" style="flex:1">RESET LOOK</button><button data-g="close" style="flex:1">DONE</button></div>';
 card.innerHTML=h;card.scrollTop=sc0}
function open(){if(typeof drv!=='undefined'&&drv){say('Exit your vehicle before opening the garage');return}P_.style.display='flex';render()}
function close(){P_.style.display='none';if(dirty)save()}
card.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled)return;const a=b.dataset.g,g=gar(tab);
 if(a==='tab'){tab=b.dataset.t;render();return}
 if(a==='close'){close();return}
 if(a==='train'){const pk=pack(tab);if(g.lv>=MAXL||!spend(pk[1]))return;g.xp+=pk[0];levelUp(tab);dirty=true;render();return}
 if(a==='up'){const i=+b.dataset.i,cap=Math.min(MAXL,g.lv);if(g.up[i]>=cap){say('Raise this vehicle\u2019s level first');return}if(!spend(upCost(tab,i)))return;g.up[i]++;delete ES[tab];ae('stat','garage_up',1);if(i===3)ae('stat','fuel_eff',1);dirty=true;say(NM[tab]+' '+UPN[i][0].toLowerCase()+' upgraded to tier '+g.up[i]);render();return}
 if(a==='col'){const c=b.dataset.c===''?null:+b.dataset.c;g[b.dataset.slot]=c;ae('stat','garage_paint',1);dirty=true;relook(tab);render();return}
 if(a==='opt'){const o=b.dataset.o;if(g.lv<UNL[o])return;g[o]=g[o]?0:1;ae('stat','garage_paint',1);dirty=true;relook(tab);render();return}
 if(a==='reset'){const keep={xp:g.xp,lv:g.lv,up:g.up},n=blank();Object.assign(g,n,keep);dirty=true;relook(tab);render()}});
card.addEventListener('input',e=>{const t=e.target;if(!t.classList.contains('gcol'))return;const g=gar(tab);g[t.dataset.slot]=parseInt(t.value.slice(1),16);dirty=true;relook(tab)});
card.addEventListener('change',e=>{if(e.target.classList.contains('gcol')){ae('stat','garage_paint',1);render()}});
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&P_.style.display==='flex')close()});
// ---------- load / save per account ----------
function load(){curKey=key();let d=null;try{d=JSON.parse(localStorage.getItem(curKey))}catch(e){}G={};ES={};TY.forEach(t=>G[t]=clean(d&&d[t]));TY.forEach(relook);evts();if(P_.style.display==='flex')render()}
setInterval(()=>{if(key()!==curKey){if(curKey&&dirty)save();load()}},1000);
setInterval(()=>{if(dirty)save();evts()},4000);
window.addEventListener('pagehide',()=>{if(dirty)save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
load();
window.GARAGE={xp:addXp,eff,look,lv:t=>gar(t).lv,fuelMul:t=>1+.08*gar(t).up[3]};
window.openGarage=open;
})();

