// ================= DOORS (v118): real doors that open; church insides only exist while the door is open =================
// Churches (mapped, point-mapped and planted), owned houses, stores (grocery, convenience, gas station, bank) and the workplace you are hired at get a real door on the wall that faces the street.
// A door is a leaf (double for churches) that swings, plus a frame on houses and shops. Press E at the door: it opens, then you step in. It closes by itself when you walk away.
// Church insides (pl.ib, stored by buildChunk) only become a mesh when the door opens and are removed again when it has closed. Off-map rooms (house, store, workplace) were already built on entry.
// Tuning: SW = seconds a door takes to swing, RANGE = how close a door must be to get built, OUT = how far you walk from a church door before it closes.
window.GCD=(()=>{
const SW=.45,RANGE=60,OUT=4.5;
const MT={},mt=c=>MT[c]||(MT[c]=new THREE.MeshLambertMaterial({color:c})),BG=new THREE.BoxGeometry(1,1,1),act=new Set(),DS=new Map();
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
function bx(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(BG,mt(c));m.scale.set(w,h,d);m.position.set(x,y+h/2,z);g.add(m);return m}
function apply(c){const e=c.ang*c.ang*(3-2*c.ang);for(const q of c.piv)q.p.rotation.y=e*c.max*(c.out?1:-1)*q.dir}
// A door leaf controller. root: local +X runs along the wall, local +Z points into the building. out=true swings outward (doors laid over a solid wall), otherwise inward.
function leaf(parent,o){
 const root=new THREE.Group();root.position.set(o.x,o.y,o.z);root.rotation.y=o.yaw;parent.add(root);
 const w=o.w,h=o.h,out=!!o.out,zl=out?-.12:0,th=.08,piv=[];
 const mk=(hx,dir,lw)=>{const p=new THREE.Group();p.position.set(hx,0,zl);root.add(p);bx(p,lw-.04,h-.03,th,dir*lw/2,.02,0,o.col||0x5a3a22);
  if(o.glass)bx(p,Math.max(.2,lw-.3),h*.42,th+.02,dir*lw/2,h*.4,0,o.glass);
  bx(p,.07,.07,th+.1,dir*(lw-.12),h*.45,0,0xd4b25a);piv.push({p,dir})};
 if(o.dbl){mk(-w/2,1,w/2);mk(w/2,-1,w/2)}else mk(-w/2,1,w);
 if(o.frame){const f=o.frame,zf=zl-.03;bx(root,.1,h+.1,.16,-w/2-.05,0,zf,f);bx(root,.1,h+.1,.16,w/2+.05,0,zf,f);bx(root,w+.2,.1,.16,0,h,zf,f);bx(root,w,h,.02,0,0,-.05,0x16120e)}   // dark doorway behind the leaf
 const c={root,piv,ang:0,tgt:0,out,max:o.max||1.7,onShut:null,
  open(){if(this.tgt!==1){this.tgt=1;act.add(this);try{gcSfx('dooropen')}catch(e){}}},
  close(){if(this.tgt!==0){this.tgt=0;act.add(this)}},
  set(v){this.ang=this.tgt=v;apply(this);act.delete(this)},
  dispose(){act.delete(this);if(root.parent)root.parent.remove(root)}};
 apply(c);return c}
setInterval(()=>{if(!act.size)return;for(const c of Array.from(act)){const st=.04/SW;if(c.ang<c.tgt)c.ang=Math.min(c.tgt,c.ang+st);else c.ang=Math.max(c.tgt,c.ang-st);apply(c);if(c.ang===c.tgt){act.delete(c);if(c.tgt===0&&c.onShut){try{c.onShut()}catch(e){}}}}},40);
// ---- doors on chunk buildings (pl.door on churches, pl.fd on houses, stores and workplaces) ----
function frame(pl){const isC=!!(pl.isChurch&&pl.door&&pl.door.x!==undefined),q=isC?pl.door:pl.fd;if(!q||q.x===undefined)return null;
 let ox=isC?q.outX:q.ox,oz=isC?q.outZ:q.oz,ux=q.ux,uz=q.uz;if(ox*uz-oz*ux<0){ux=-ux;uz=-uz}   // local +X must satisfy outward=(uz,-ux)
 return{k:isC?'church':q.k,x:q.x,z:q.z,ox,oz,ux,uz,w:isC?q.width:q.w,by:pl.by||0,h:isC?Math.min(2.4,(pl.h||10)-.6):2.25}}
function can(pl,f){if(f.k==='church')return true;if(pl.home)return !!(window.gcHomeOwned&&gcHomeOwned(pl));
 if(/^(groc|conv|fuel|bank|hosp|clin|pharm)$/.test(pl.bk||''))return true;const j=window.gcJobInfo&&gcJobInfo();return !!(j&&String(pl.hid)===j.id)}
const dcol=pl=>{try{return window.gcHomeDoorCol?gcHomeDoorCol(pl):null}catch(e){return null}};
function load(s){const ib=s.pl.ib;if(!ib||s.intM)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(ib.pos),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(ib.col),3));g.computeVertexNormals();s.intM=new THREE.Mesh(g,bmat);sc.add(s.intM)}
function unload(s){if(s.intM){sc.remove(s.intM);s.intM.geometry.dispose();s.intM=null}}
function mk(pl,f){const ch=f.k==='church',col=ch?0x4a2a14:f.k==='home'?(dcol(pl)||0x6b4a2e):0x2f3d4a;
 const ctl=leaf(sc,{x:f.x,y:f.by,z:f.z,yaw:Math.atan2(-f.uz,f.ux),w:f.w-(ch?.24:0),h:f.h,dbl:ch,out:!ch,col,glass:f.k==='shop'?0x8fb8d4:0,frame:ch?0:(f.k==='home'?0xf0ece4:0xe9e9e6),max:ch?1.7:1.6});
 const s={pl,f,ctl,open:false,hold:false,gp:false,intM:null,col:f.k==='home'?dcol(pl):null};
 ctl.onShut=()=>{s.open=false;if(ch&&pl.door)pl.door.open=false;unload(s)};return s}
function kill(s){try{s.ctl.dispose()}catch(e){}unload(s);if(s.f.k==='church'&&s.pl.door)s.pl.door.open=false}
function openIt(s,instant){s.open=true;if(s.f.k==='church'){s.pl.door.open=true;load(s)}if(instant)s.ctl.set(1);else s.ctl.open()}
function scan(){
 if(window.HIN||typeof P==='undefined'||typeof chunks==='undefined')return;   // inside an off-map room: leave the doors as they are
 const px=P.position.x,pz=P.position.z,seen=new Set();
 chunks.forEach(ch=>{for(const pl of ch.polys||[]){const q=(pl.isChurch&&pl.door&&pl.door.x!==undefined)?pl.door:pl.fd;if(!q||q.x===undefined||Math.abs(q.x-px)>RANGE||Math.abs(q.z-pz)>RANGE)continue;
  const f=frame(pl);if(!f||!can(pl,f))continue;seen.add(pl);let s=DS.get(pl);
  if(s&&s.f.k==='home'&&dcol(pl)!==s.col){kill(s);DS.delete(pl);s=null}
  if(!s)DS.set(pl,mk(pl,f))}});
 DS.forEach((s,pl)=>{if(!seen.has(pl)){kill(s);DS.delete(pl)}});
 DS.forEach(s=>{const f=s.f,d=Math.hypot(f.x-px,f.z-pz);
  if(f.k==='church'){const ins=inPoly(s.pl,px,pz);if(ins&&!s.open)openIt(s,true);else if(s.open&&!s.hold&&!ins&&d>OUT&&s.ctl.tgt===1)s.ctl.close()}
  else if(s.open&&!s.hold&&d>3.6&&s.ctl.tgt===1)s.ctl.close()})}
setInterval(()=>{try{scan()}catch(e){}},350);
// Opens the door of building pl, then runs cb. o.tp: first walk the player to the front of the door (used by off-map rooms, which teleport you in anyway).
function gate(pl,cb,o){o=o||{};let s=DS.get(pl);if(!s){try{scan()}catch(e){}s=DS.get(pl)}if(!s){cb();return}
 if(s.gp)return;const f=s.f;if(s.open&&s.ctl.ang>.85){cb();return}
 s.gp=true;s.hold=true;
 if(o.tp){P.position.x=f.x+f.ox*1.5;P.position.z=f.z+f.oz*1.5;yaw=Math.atan2(-f.ox,-f.oz);pitch=0}   // face the door while it opens
 openIt(s);ae('stat','doors_swung',1);if(f.k==='church')ae('stat','church_doors',1);
 setTimeout(()=>{s.gp=false;s.hold=false;if(o.tp)yaw=Math.atan2(f.ox,f.oz);cb()},430)}   // you leave facing away from the door
function free(ch){const set=new Set(ch.polys||[]);DS.forEach((s,pl)=>{if(set.has(pl)){kill(s);DS.delete(pl)}})}
// ---- on-screen prompt for church doors (houses, stores and workplaces already have their own buttons) ----
const stack=document.getElementById('actStack');let btn=null;
if(stack){btn=document.createElement('button');btn.id='doorBtn';btn.style.cssText='display:none;background:#5a3b1a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';stack.appendChild(btn);btn.onclick=()=>{try{interactChurch()}catch(e){}}}
setInterval(()=>{if(!btn)return;let t='';try{if(!window.HIN&&!insideChurch&&!drv&&!paused&&!over){const c=closestChurchDoor(3.4);if(c&&c.poly){const s=DS.get(c.poly);t=s&&s.open&&s.ctl.ang>.85?'\u26EA GO INSIDE \u00B7 E':'\uD83D\uDEAA OPEN DOOR \u00B7 E'}}}catch(e){}
 if(t){if(btn.textContent!==t)btn.textContent=t;btn.style.display='block'}else btn.style.display='none'},250);
return{leaf,gate,free,scan,state:DS};
})();

