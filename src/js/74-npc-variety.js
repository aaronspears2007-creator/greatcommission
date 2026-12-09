// ================= v172 NPC VARIETY: traffic matches the dealership models; police bikes, trucks, sports cars; NPC jet skis =================
// Wraps window.spawn (15-npcs-police.js) and swaps in another shared geometry. Jet skis are their own small list (max 4 civilian + 1 police).
(() => {
if(!window.gcNpcKit)return;const{mk,CC,pick,mat,LAMPG,LAMPR,LAMPB,POL}=window.gcNpcKit;
const K0=[.08,.08,.09],GL=[.45,.62,.75],W=[.95,.95,.97],NV=[.08,.09,.12],SK2=[.8,.6,.45],RED=[.9,.1,.1],LT=[1,.95,.7];
const wheels=(x,z,s)=>[[-x,0,z,.26,s,s,K0],[x,0,z,.26,s,s,K0],[-x,0,-z,.26,s,s,K0],[x,0,-z,.26,s,s,K0]];
const ends=(x,y,z)=>[[-x,y,z,.4,.16,.05,LT],[x,y,z,.4,.16,.05,LT],[-x,y,-z,.4,.16,.05,RED],[x,y,-z,.4,.16,.05,RED]];
const rider=(c,y)=>[[0,y,-.2,.45,.62,.3,c],[0,y+.64,-.15,.34,.32,.34,c===NV?W:K0],[0,y+.7,.04,.24,.12,.03,SK2],[-.2,y-.15,.05,.16,.18,.6,K0],[.2,y-.15,.05,.16,.18,.6,K0]];
const hatch=(c,t)=>mk([[0,.32,0,1.72,.62,3.1,c],[0,.94,-.2,1.5,.55,1.8,GL],[0,1.49,-.2,1.55,.08,1.84,t],...wheels(.86,1,.6),...ends(.55,.5,1.56)]);
const sports=(c,t)=>mk([[0,.26,0,2.02,.45,4.4,c],[0,.71,-.35,1.6,.4,1.7,GL],[0,1.11,-.35,1.62,.07,1.4,t],[0,1.02,-2.05,2,.09,.42,t],[-.7,.7,-2.05,.12,.32,.12,t],[.7,.7,-2.05,.12,.32,.12,t],...wheels(1.01,1.4,.62),...ends(.65,.45,2.21)]);
const pickup=(c,t)=>mk([[0,.45,0,2.05,.6,5,c],[0,1.05,.5,1.9,.65,1.7,GL],[0,1.7,.5,1.94,.1,1.74,t],[-.97,1.05,-1.5,.12,.4,2,c],[.97,1.05,-1.5,.12,.4,2,c],[0,1.05,-2.45,1.9,.4,.12,t],...wheels(1.05,1.6,.75),...ends(.68,.7,2.51)]);
const moto=(c,kind,police)=>{const big=kind!=='mini',l=kind==='cruiser'?1.25:big?1.05:.8,p=[[0,0,.8*l,.18,big?.7:.52,big?.7:.52,K0],[0,0,-.8*l,.24,big?.7:.52,big?.7:.52,K0],[0,.45,0,.28,.3,1.3*l,K0],[0,.75,.22,big?.38:.28,.28,.6,c],[0,1.1,.62*l,.85,.07,.07,K0],[0,.92,.86*l,.22,.22,.1,LT],...rider(police?NV:c,.85)];
 if(kind==='sport')p.push([0,.7,.8,.48,.45,.3,c],[0,.85,-.8,.3,.18,.45,c]);if(kind==='cruiser')p.push([-.24,.35,-.5,.12,.12,1.2,[.8,.8,.8]],[.24,.35,-.5,.12,.12,1.2,[.8,.8,.8]]);
 if(police)p.push([-.3,.65,-.75,.22,.35,.55,W],[.3,.65,-.75,.22,.35,.55,W]);return mk(p)};
const CIV=[];CC.forEach(c=>{CIV.push(hatch(c,c),sports(c,K0),pickup(c,c),moto(c,'mini'),moto(c,'std'),moto(c,'cruiser'),moto(c,'sport'))});
// police: [geometry, lamp height, lamp z, speed multiplier]
const COPS=[[moto(NV,'std',true),1.3,-.8,1.15],[pickup(NV,W),1.87,.5,.92],[sports(NV,W),1.25,-.35,1.25]];
window.gcNpcDress=n=>{
 if(n.cop){if(Math.random()<.65){const[g,y,z,sp]=pick(COPS);n.m.geometry=g;n.top*=sp;if(n.lr){n.lr.position.set(-.26,y,z);n.lb.position.set(.26,y,z)}}}
 else if(Math.random()<.7)n.m.geometry=pick(CIV)};
// ---- jet skis on the water
const hull=(c,police)=>mk([[0,0,0,1.1,.5,2.7,c],[0,.1,1.6,.7,.35,.6,c],[0,.5,.5,.5,.35,.5,police?W:K0],[0,.5,-.5,.5,.18,1.1,K0],[0,.9,.5,.75,.07,.07,K0],...rider(police?NV:[.95,.5,.1],.75)]);
const SKI=[[.95,.76,0],[.75,.1,.1],[.1,.55,.8],[.85,.85,.87]].map(c=>hull(c)),PSKI=hull(NV,true),skis=[];
const wet=(x,z)=>inWater(x,z)&&!onBridge(x,z);
function addSki(police){const px=P.position.x,pz=P.position.z;for(let i=0;i<14;i++){const a=Math.random()*6.283,d=40+Math.random()*100,x=px+Math.sin(a)*d,z=pz+Math.cos(a)*d;
 if(!wet(x,z)||!wet(x+6,z)||!wet(x-6,z))continue;const m=new THREE.Mesh(police?PSKI:pick(SKI),mat);m.rotation.order='YXZ';m.position.set(x,gH(x,z)+.15,z);sc.add(m);
 if(police){const l=new THREE.Mesh(LAMPG,LAMPR),b=new THREE.Mesh(LAMPG,LAMPB);l.position.set(-.26,1.1,.5);b.position.set(.26,1.1,.5);m.add(l,b)}
 skis.push({m,police,h:Math.random()*6.283,sp:6+Math.random()*6});return}}
setInterval(()=>{try{if(skis.filter(s=>!s.police).length<4&&Math.random()<.5)addSki(false);if(!skis.some(s=>s.police)&&Math.random()<.12)addSki(true)}catch(e){}},2000);
let last=performance.now();
(function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 try{if(paused)return;for(let i=skis.length-1;i>=0;i--){const s=skis[i],p=s.m.position,dx=P.position.x-p.x,dz=P.position.z-p.z,d=Math.hypot(dx,dz);
  if(d>220){sc.remove(s.m);skis.splice(i,1);continue}
  const hunt=s.police&&POL.wanted>0&&drv&&drv.t==='ski';let sp=s.sp;
  if(hunt){const t=Math.atan2(dx,dz);s.h+=Math.atan2(Math.sin(t-s.h),Math.cos(t-s.h))*Math.min(1,dt*2.5);sp=d<7?0:20}
  const nx=p.x+Math.sin(s.h)*sp*dt,nz=p.z+Math.cos(s.h)*sp*dt;
  if(wet(nx+Math.sin(s.h)*5,nz+Math.cos(s.h)*5)){p.x=nx;p.z=nz;p.y=gH(nx,nz)+.15}else s.h+=dt*2.5;
  s.m.rotation.y=s.h}}catch(e){}})(last);
})();
