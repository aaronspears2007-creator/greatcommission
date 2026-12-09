// ================= SEVEN WONDERS (New 7 Wonders) — simple low-poly models at their real coordinates, true 1:1 scale =================
// Built lazily the first time you come within range, added to the scene only while nearby, shared materials, no per-frame cost.
(function(){
const WON=[
 ['Great Wall of China',40.3547,116.0170,0,'Badaling'],
 ['Petra - The Treasury',30.3216,35.4513,0,''],
 ['Christ the Redeemer',-22.9519,-43.2105,0,''],
 ['Machu Picchu',-13.1631,-72.5450,0,''],
 ['Chichen Itza - El Castillo',20.6843,-88.5678,0,''],
 ['Colosseum',41.8902,12.4922,0,''],
 ['Taj Mahal',27.1751,78.0421,0,'']
];
const L=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
const MT={stone:L(0xb9ad94),dark:L(0x2a2420),sand:L(0xd9b98a),rose:L(0xc98f6a),rose2:L(0xdba47c),white:L(0xf1eee4),white2:L(0xdcd8cc),
 travertine:L(0xc9b98f),travertine2:L(0xb3a27a),green:L(0x5e7d3c),rock:L(0x7d7a6a),water:L(0x4aa3c8),gold:L(0xe0b040),grey:L(0xcfd2cf),brick:L(0x8b6a4a)};
const BG=new THREE.BoxGeometry(1,1,1),CG=new THREE.CylinderGeometry(1,1,1,16),CGo=new THREE.CylinderGeometry(1,1,1,48,1,true),SG=new THREE.SphereGeometry(1,14,10),CNG=new THREE.ConeGeometry(1,1,14);
function box(g,m,w,h,d,x,y,z){const o=new THREE.Mesh(BG,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o}
function cyl(g,m,r,h,x,y,z,geo){const o=new THREE.Mesh(geo||CG,m);o.scale.set(r,h,r);o.position.set(x,y,z);g.add(o);return o}
function sph(g,m,r,x,y,z,sy){const o=new THREE.Mesh(SG,m);o.scale.set(r,r*(sy||1),r);o.position.set(x,y,z);g.add(o);return o}
function cone(g,m,r,h,x,y,z){const o=new THREE.Mesh(CNG,m);o.scale.set(r,h,r);o.position.set(x,y+h/2,z);g.add(o);return o}

const B={
// ---- Great Wall: 1200 m of wall with parapets and a watchtower every 80 m ----
0(g){box(g,MT.stone,1200,8,6,0,4,0);box(g,MT.travertine2,1200,1.4,1,0,8.7,2.6);box(g,MT.travertine2,1200,1.4,1,0,8.7,-2.6);
 for(let x=-600;x<=600;x+=80){box(g,MT.stone,12,15,12,x,7.5,0);box(g,MT.travertine2,14,2,14,x,16,0);for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)box(g,MT.travertine2,2.5,2,2.5,x+i*5.5,18,j*5.5);box(g,MT.dark,3,4,.4,x,10,6.1);box(g,MT.dark,3,4,.4,x,10,-6.1)}
 cone(g,MT.green,160,120,0,-8,-170);cone(g,MT.green,200,160,-120,-8,150);cone(g,MT.green,180,140,380,-8,-190);cone(g,MT.green,210,170,-420,-8,-200);cone(g,MT.green,190,150,300,-8,170)},
// ---- Petra: rock-cut facade at the end of a narrow gorge, faces +z ----
1(g){box(g,MT.rose,70,60,36,0,30,-18);box(g,MT.rose,18,70,130,-30,35,60);box(g,MT.rose,18,70,130,30,35,60);
 box(g,MT.rose2,26,22,5,0,11,2);for(let i=0;i<6;i++)cyl(g,MT.rose2,1.1,18,-10+i*4,10,5.5);box(g,MT.rose2,28,3,7,0,23.5,3.5);
 box(g,MT.rose2,20,13,4,0,31,1);for(let i=-1;i<=1;i+=2)box(g,MT.rose2,5,13,4,i*7,31,1);cyl(g,MT.rose2,4.6,12,0,36,.5);cone(g,MT.rose2,5.2,5,0,42,.5);
 box(g,MT.dark,5,10,1,0,5,5);box(g,MT.dark,3,6,.6,-8,4,5.2);box(g,MT.dark,3,6,.6,8,4,5.2);for(let k=0;k<3;k++)box(g,MT.rose2,26-k*3,1,2,0,0.5+k*.5,6+k*2);
 // the Siq: a narrow winding gorge, about 330 m long, leading away from the Treasury (+z)
 box(g,MT.sand,40,.3,340,0,.15,295);
 for(let k=0;k<6;k++){const z0=125+k*55,off=k?(k%2?1:-1)*14:0,h=52+(k%3)*6;box(g,k%2?MT.rose:MT.rose2,20,h,58,off-18,h/2,z0+27);box(g,k%2?MT.rose2:MT.rose,20,h,58,off+18,h/2,z0+27);
  if(k)for(let j=-1;j<=1;j+=2)box(g,MT.rose,20,h,10,(off+(k%2?-14:14))/2+j*18,h/2,z0-2)}
 box(g,MT.rose,60,56,12,0,28,460)},
// ---- Christ the Redeemer on a pedestal and a rocky hill ----
2(g){cyl(g,MT.rock,26,5,0,2.5,0);cyl(g,MT.green,14,3,0,6,0);box(g,MT.grey,8,8,8,0,10,0);box(g,MT.grey,6,2,6,0,15,0);
 cyl(g,MT.white,2.6,22,0,26,0,new THREE.CylinderGeometry(.55,1,1,12));box(g,MT.white,28,2,2.2,0,35,0);box(g,MT.white,3,2.5,2.8,0,32.5,0);
 sph(g,MT.white,1.9,0,38.5,0);box(g,MT.white,3.6,.5,3.6,0,22,0)},
// ---- Machu Picchu: stepped terraces, little stone houses, Huayna Picchu behind ----
3(g){for(let i=0;i<6;i++)box(g,i%2?MT.green:MT.travertine2,150-i*18,4,80-i*9,0,2+i*4,-i*4);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<22;i++){const t=Math.floor(r()*5),w=6+r()*5,d=5+r()*4,x=(r()-.5)*(110-t*14),z=(r()-.5)*(48-t*6)-t*4,y=4+t*4;box(g,MT.stone,w,3.5,d,x,y+1.75,z);const rf=cone(g,MT.sand,Math.max(w,d)*.78,3,x,y+3.5,z);rf.rotation.y=Math.PI/4}
 cone(g,MT.green,140,210,-10,-8,-260);cone(g,MT.green,200,120,-190,-8,-90);cone(g,MT.green,200,150,190,-8,-100)},
// ---- Chichen Itza: nine-tier step pyramid, stairs on all four sides ----
4(g){for(let i=0;i<9;i++)box(g,MT.stone,55-i*5.2,3.2,55-i*5.2,0,1.6+i*3.2,0);
 box(g,MT.travertine,13,6.5,13,0,28.8+3.25,0);box(g,MT.dark,4,4.5,.5,0,28.8+2.5,6.8);box(g,MT.stone,14.5,1.2,14.5,0,28.8+7,0);
 const run=20.8,rise=28.8,len=Math.hypot(run,rise),th=Math.atan2(rise,run);
 for(let k=0;k<4;k++){const p=new THREE.Group();p.rotation.y=k*Math.PI/2;const st=box(p,MT.travertine2,8,1,len,0,rise/2,run/2+27.5-run);st.rotation.x=th;g.add(p)}
 box(g,MT.stone,70,.6,70,0,.3,0)},
// ---- Colosseum: oval, three arcaded tiers + attic, tapered seating bowl and sand arena ----
5(g){const X=94,Z=78;for(let t=0;t<3;t++){const o=new THREE.Mesh(CGo,t%2?MT.travertine2:MT.travertine);o.scale.set(X,12,Z);o.position.y=6+t*12;g.add(o)}
 const a=new THREE.Mesh(CGo,MT.travertine2);a.scale.set(X,10,Z);a.position.y=41;g.add(a);
 const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.74,.5,1,48,1,true),MT.travertine);bowl.scale.set(X,30,Z);bowl.position.y=15;g.add(bowl);
 const ar=new THREE.Mesh(new THREE.CircleGeometry(1,40),MT.sand);ar.rotation.x=-Math.PI/2;ar.scale.set(X*.5,Z*.5,1);ar.position.y=.2;g.add(ar);
 for(let i=0;i<40;i++){const an=i/40*Math.PI*2;box(g,MT.dark,3,6,.8,Math.cos(an)*X,5,Math.sin(an)*Z).rotation.y=-an}},
// ---- Taj Mahal: platform, dome, four minarets, small domes and the long reflecting pool (to the south, +z) ----
6(g){box(g,MT.white2,100,6,100,0,3,0);box(g,MT.white,54,26,54,0,19,0);
 for(let k=0;k<4;k++){const p=new THREE.Group();p.rotation.y=k*Math.PI/2;box(p,MT.dark,12,20,1,0,18,27.4);box(p,MT.white2,16,24,1.2,0,19,27.2);g.add(p)}
 cyl(g,MT.white,9,6,0,35,0);sph(g,MT.white,17,0,43,0,1.25);cyl(g,MT.gold,.7,10,0,66,0);sph(g,MT.gold,1.2,0,71.5,0);
 for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){cyl(g,MT.white,3.2,44,i*47,28,j*47,new THREE.CylinderGeometry(.8,1,1,12));sph(g,MT.white,4,i*47,51,j*47,.8);
  cyl(g,MT.white,2.6,6,i*21,34,j*21);sph(g,MT.white,3.6,i*21,39,j*21,1.1)}
 box(g,MT.water,14,.3,230,0,.2,170);box(g,MT.white2,20,.5,230,0,.1,170);box(g,MT.green,70,.2,230,0,.05,170)}
};
const objs=WON.map((w,i)=>({n:w[0],lat:w[1],lon:w[2],g:null,on:false,seen:false,i}));
const R_SHOW=900;
function upd(){let p;try{p=P.position}catch(e){return}
 for(const o of objs){const x=lx(o.lon),z=lz(o.lat),d=Math.hypot(x-p.x,z-p.z);
  if(d<R_SHOW){if(!o.g){o.g=new THREE.Group();B[o.i](o.g)}o.g.position.set(x,gH(x,z),z);if(!o.on){sc.add(o.g);o.on=true}
   if(o.i===0&&Math.abs(p.z-z)<80)try{achEvent('max','gw_reach',Math.round(Math.abs(p.x-x)))}catch(e){}
   if(o.i===1&&p.z-z>125&&p.z-z<460&&Math.abs(p.x-x)<45)try{achEvent('max','petra_siq',Math.round(p.z-z-125))}catch(e){}
   if(d<350&&!o.seen){o.seen=true;try{achEvent('wonder',o.n)}catch(e){}const m=document.getElementById('msg');if(m){m.textContent='Wonder of the World: '+o.n;setTimeout(()=>{if(m.textContent==='Wonder of the World: '+o.n)m.textContent=''},3500)}}}
  else{if(o.on){sc.remove(o.g);o.on=false}if(d>2500)o.seen=false}}}
setInterval(upd,700);setTimeout(upd,300);
window.SEVEN_WONDERS=WON;
})();
