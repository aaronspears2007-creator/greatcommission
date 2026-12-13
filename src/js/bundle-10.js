// ===== bundle-10.js: 6 game files joined in load order (49-wildlife.js ... 54-gps.js). Each original file starts at its "#### file" line. =====

// #### 49-wildlife.js
// ================= v104 WILDLIFE: a few animals walk the world, and which ones depends on the region you are in =================
// At most 4 animals at once (3 with low graphics). They spawn 70 to 120 m away, wander, graze, and run if you come close or move fast.
// Cities get only town-friendly animals (squirrels, foxes, monkeys, cows...). Night animals only come out at night. Saved sightings: gc_wildlife_<id>.
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),KEY='gc_wildlife_';
const ld=()=>{try{const v=JSON.parse(localStorage.getItem(KEY+uid()));return v&&v.s?v:{s:{},rg:{}}}catch(e){return{s:{},rg:{}}}};
const sv=d=>{try{localStorage.setItem(KEY+uid(),JSON.stringify(d));window.cpDirty&&cpDirty()}catch(e){}};
const MAXA=()=>{try{return low?3:4}catch(e){return 4}},rnd=(a,b)=>a+Math.random()*(b-a);
// ---------- animals: n name, e emoji, k q=walker h=hopper b=bird, c colour, d belly, L body length, H leg height, w width, bh body height, nk neck, wt how common (1 = rare), nt night animal, u lives in towns, fr alert distance, sp run speed ----------
const D={q:{k:'q',c:0x8b5a2b,L:1.4,H:.7,w:.45,hd:.3,nk:.35,lean:.9,tl:'sh',wt:5,fr:22,sp:8,wk:1.1},b:{k:'b',S:.25,H:.3,nk:.3,wt:4,fr:18,sp:7,wk:.9,lc:0xc9a066,bc:0xd9a066}};
const A=(o,base)=>Object.assign({},D[base||'q'],o);
const REG={
 na:['North America',[A({n:'White-tailed deer',e:'🦌',c:0x9a6b3c,d:0xe8dcc8,L:1.5,H:.85,w:.5,bh:.55,hd:.32,nk:.5,ant:1,tl:'up',wt:6,fr:30,sp:11,u:1}),A({n:'Cottontail rabbit',e:'🐇',k:'h',c:0x9b8466,d:0xf1efe8,L:.32,H:.1,w:.16,bh:.18,hd:.12,nk:.08,lean:.6,ear:.16,tl:'pom',fr:9,sp:7,u:1}),A({n:'Gray squirrel',e:'🐿️',k:'h',c:0x8a8a86,d:0xdedbd2,L:.28,H:.08,w:.1,bh:.12,hd:.09,nk:.05,lean:.6,ear:.04,tl:'bush',fr:8,sp:8,u:1}),A({n:'Raccoon',e:'🦝',c:0x6b6b6b,d:0x555555,L:.65,H:.2,w:.28,bh:.28,hd:.2,nk:.1,lean:.5,tl:'ring',wt:4,fr:10,sp:6,nt:1,u:1}),A({n:'Wild turkey',e:'🦃',c:0x5b4630,d:0x8a6a3d,S:.28,H:.35,nk:.3,hc:0x7a9fd0,tl:'fan',wt:4,fr:20,sp:7},'b'),A({n:'Coyote',e:'🐺',c:0x9a8468,d:0xd9cdb5,L:1.0,H:.55,w:.3,bh:.34,hd:.26,nk:.3,lean:.7,ear:.14,tl:'lg',wt:1,fr:28,sp:11,nt:1})]],
 eu:['Europe',[A({n:'Roe deer',e:'🦌',c:0xb08050,d:0xf0e8d8,L:1.1,H:.7,w:.38,bh:.4,hd:.28,nk:.4,ant:.5,tl:'up',wt:6,fr:28,sp:12,u:1}),A({n:'Brown hare',e:'🐇',k:'h',c:0xa88a5e,d:0xf0ebe0,L:.5,H:.16,w:.2,bh:.22,hd:.15,nk:.1,lean:.6,ear:.22,tl:'pom',wt:5,fr:14,sp:12}),A({n:'Red fox',e:'🦊',c:0xc5622d,d:0xf3ede3,L:.8,H:.35,w:.25,bh:.28,hd:.2,nk:.2,lean:.6,ear:.12,tl:'bushw',wt:4,fr:16,sp:10,nt:1,u:1}),A({n:'European hedgehog',e:'🦔',c:0x6d5a45,L:.25,H:.04,w:.18,bh:.16,hd:.1,nk:.03,lean:.2,spk:1,tl:0,wt:4,fr:5,sp:2,nt:1,u:1}),A({n:'Wild boar',e:'🐗',c:0x4a3b32,L:1.3,H:.5,w:.5,bh:.5,hd:.34,nk:.1,lean:.3,tusk:.12,tl:'sh',wt:1,fr:25,sp:9,nt:1})]],
 bor:['Northern forests',[A({n:'Moose',e:'🦌',c:0x4b3a2b,L:2.2,H:1.4,w:.8,bh:.9,hd:.55,nk:.6,lean:.5,ant:2,tl:'sh',wt:3,fr:35,sp:10}),A({n:'Reindeer',e:'🦌',c:0x8c7b6b,d:0xf2efe8,L:1.5,H:.9,w:.45,bh:.5,hd:.3,nk:.45,ant:1,tl:'sh',wt:5,fr:28,sp:10}),A({n:'Snowshoe hare',e:'🐇',k:'h',c:0xe6e1d6,d:0xffffff,L:.45,H:.14,w:.18,bh:.2,hd:.14,nk:.1,lean:.6,ear:.18,tl:'pom',wt:5,fr:12,sp:11}),A({n:'Gray wolf',e:'🐺',c:0x8a8d90,d:0xdcdcdc,L:1.2,H:.7,w:.32,bh:.4,hd:.3,nk:.3,lean:.6,ear:.14,tl:'lg',wt:1,fr:35,sp:12,nt:1})]],
 arc:['The Arctic',[A({n:'Arctic fox',e:'🦊',c:0xf2f2f0,d:0xffffff,L:.65,H:.25,w:.22,bh:.25,hd:.17,nk:.15,lean:.6,ear:.09,tl:'bush',wt:5,fr:14,sp:9}),A({n:'Musk ox',e:'🐂',c:0x2f261f,d:0x4a3d2e,L:1.9,H:.6,w:.75,bh:.85,hd:.42,nk:.2,lean:.4,hn:1,sw:1,tl:'sh',wt:4,fr:20,sp:7}),A({n:'Caribou',e:'🦌',c:0x7d6c5c,d:0xeeeae0,L:1.5,H:.9,w:.45,bh:.5,hd:.3,nk:.45,ant:1,tl:'sh',wt:4,fr:28,sp:10}),A({n:'Polar bear',e:'🐻',c:0xf2efe6,L:2.2,H:.8,w:.9,bh:.9,hd:.4,nk:.4,lean:.4,ear:.08,tl:'sh',wt:1,fr:20,sp:7})]],
 ant:['Antarctica',[A({n:'Emperor penguin',e:'🐧',c:0x1c1c20,d:0xf4f4f0,S:.22,H:.1,nk:0,up:1,bc:0xe8a53a,wt:8,fr:6,sp:1.6,wk:.5},'b'),A({n:'Weddell seal',e:'🦭',c:0x8f8d89,L:1.6,H:.05,w:.5,bh:.5,hd:.25,nk:.1,lean:.3,tl:'sh',wt:3,fr:8,sp:1.5,wk:.4})]],
 saf:['Africa',[A({n:'Plains zebra',e:'🦓',c:0xf1f1ee,L:1.9,H:.9,w:.55,bh:.7,hd:.42,nk:.6,lean:.7,st:0x1a1a1a,mane:1,tl:'lg',wt:6,fr:30,sp:12}),A({n:'Giraffe',e:'🦒',c:0xd6a85b,L:1.9,H:1.8,w:.55,bh:.8,hd:.4,nk:2,lean:.2,spot:0x7a4a22,nsp:16,hn:.4,tl:'lg',wt:3,fr:35,sp:10,wk:1.4}),A({n:'Impala',e:'🦌',c:0xc0803a,d:0xf2e6d0,L:1.2,H:.8,w:.32,bh:.4,hd:.28,nk:.5,hn:1.4,tl:'sh',wt:6,fr:30,sp:14}),A({n:'Warthog',e:'🐗',c:0x6b5a4a,L:1.1,H:.45,w:.45,bh:.5,hd:.34,nk:.1,lean:.3,tusk:.16,mane:1,tl:'lg',wt:4,fr:22,sp:10}),A({n:'African elephant',e:'🐘',c:0x8b8984,L:3.2,H:1.5,w:1.4,bh:1.6,hd:.7,nk:.4,lean:.4,trunk:1,ear:.7,tusk:.5,tl:'lg',wt:1,fr:40,sp:6,wk:1}),A({n:'Ostrich',e:'🐦',c:0x2b2b2b,d:0xf0efe8,S:.45,H:1,nk:1,hc:0xd9b9a0,tl:'sh',wt:3,fr:30,sp:14,wk:1.2},'b')]],
 des:['Deserts of North Africa and the Middle East',[A({n:'Dromedary camel',e:'🐪',c:0xc9a672,L:2,H:1.3,w:.7,bh:.9,hd:.4,nk:.9,lean:.5,hump:1,tl:'sh',wt:6,fr:25,sp:9,wk:1.1}),A({n:'Dorcas gazelle',e:'🦌',c:0xd0a878,d:0xf4ece0,L:.9,H:.6,w:.25,bh:.3,hd:.22,nk:.35,hn:1,tl:'sh',wt:5,fr:28,sp:15}),A({n:'Fennec fox',e:'🦊',c:0xe4c9a0,d:0xf7efe2,L:.4,H:.14,w:.14,bh:.16,hd:.13,nk:.08,lean:.5,ear:.18,tl:'bush',wt:3,fr:12,sp:7,nt:1})]],
 cas:['Central Asian steppe',[A({n:'Bactrian camel',e:'🐫',c:0x8d6b45,L:2,H:1.2,w:.7,bh:.9,hd:.4,nk:.8,lean:.5,hump:2,tl:'sh',wt:5,fr:25,sp:9}),A({n:"Przewalski's horse",e:'🐎',c:0xb08a62,d:0xeee2cd,L:1.9,H:1,w:.5,bh:.7,hd:.4,nk:.6,lean:.7,mane:1,mc:0x2a2118,tl:'lg',wt:5,fr:30,sp:14}),A({n:'Corsac fox',e:'🦊',c:0xb5a38a,d:0xf0e8da,L:.65,H:.28,w:.2,bh:.24,hd:.17,nk:.15,lean:.6,ear:.11,tl:'bush',wt:3,fr:14,sp:10,nt:1})]],
 sas:['South Asia',[A({n:'Indian peafowl',e:'🦚',c:0x1d5fa8,d:0x2a8a5a,S:.2,H:.3,nk:.35,hc:0x1d5fa8,tl:'train',crest:1,wt:6,fr:15,sp:6},'b'),A({n:'Rhesus macaque',e:'🐒',c:0xa58a6a,d:0xc9b79a,L:.5,H:.22,w:.2,bh:.25,hd:.15,nk:.1,lean:.3,fc:0xd8a79a,tl:'lg',wt:6,fr:12,sp:7,u:1}),A({n:'Chital',e:'🦌',c:0xb5753a,d:0xf0e6d0,spot:0xf0e6d0,L:1.2,H:.8,w:.35,bh:.45,hd:.28,nk:.5,ant:.8,tl:'sh',wt:4,fr:28,sp:12}),A({n:'Zebu cow',e:'🐄',c:0xe0d8cc,d:0xf4efe8,L:1.7,H:.9,w:.6,bh:.8,hd:.4,nk:.3,lean:.4,hump:1,hn:.5,tl:'lg',wt:5,fr:7,sp:5,u:1}),A({n:'Asian elephant',e:'🐘',c:0x86827d,L:3,H:1.4,w:1.3,bh:1.5,hd:.65,nk:.4,lean:.4,trunk:1,ear:.45,tl:'lg',wt:1,fr:40,sp:6,cc:['in','lk','np','bd']})]],
 eas:['East Asia',[A({n:'Sika deer',e:'🦌',c:0x9a6a3e,d:0xf3ead8,spot:0xf3ead8,L:1.3,H:.8,w:.4,bh:.45,hd:.28,nk:.45,ant:.8,tl:'up',wt:6,fr:20,sp:11,u:1}),A({n:'Tanuki',e:'🦝',c:0x6b5a46,d:0x2b2420,L:.6,H:.15,w:.28,bh:.26,hd:.18,nk:.08,lean:.4,tl:'sh',wt:4,fr:10,sp:6,nt:1,u:1}),A({n:'Japanese macaque',e:'🐒',c:0x9e9588,d:0xb8afa0,L:.55,H:.22,w:.22,bh:.27,hd:.16,nk:.1,lean:.3,fc:0xd88c80,tl:'sh',wt:5,fr:12,sp:7,cc:['jp']}),A({n:'Red-crowned crane',e:'🦢',c:0xf5f5f2,d:0x1a1a1a,S:.28,H:.8,nk:.7,hc:0xf5f5f2,bc:0x6a6a55,tl:'sh',wt:2,fr:25,sp:8,cc:['jp','kr','cn']},'b'),A({n:'Giant panda',e:'🐼',c:0xf4f4f2,lc:0x1a1a1a,ec:0x1a1a1a,band:1,L:1.4,H:.4,w:.6,bh:.6,hd:.4,nk:.15,lean:.3,tl:'sh',wt:1,fr:14,sp:5,cc:['cn']})]],
 sea:['Southeast Asia',[A({n:'Water buffalo',e:'🐃',c:0x4a4540,L:2,H:.8,w:.75,bh:.8,hd:.45,nk:.3,lean:.2,hn:1,sw:1,tl:'lg',wt:6,fr:10,sp:6,u:1}),A({n:'Long-tailed macaque',e:'🐒',c:0x8a7a62,d:0xb8a98c,L:.45,H:.2,w:.18,bh:.22,hd:.14,nk:.08,lean:.3,fc:0xd8a79a,tl:'lg',wt:6,fr:12,sp:7,u:1}),A({n:'Water monitor',e:'🦎',c:0x4d5a3a,L:1.4,H:.14,w:.28,bh:.2,hd:.18,nk:.15,lean:.2,rep:1,tl:'lz',wt:4,fr:14,sp:6,u:1}),A({n:'Oriental pied hornbill',e:'🐦',c:0x1a1a1a,d:0xf0ede6,S:.2,H:.3,nk:.18,hc:0x1a1a1a,bc:0xe8b030,bigbeak:1,tl:'sh',wt:3,fr:20,sp:7},'b'),A({n:'Asian elephant',e:'🐘',c:0x86827d,L:3,H:1.4,w:1.3,bh:1.5,hd:.65,nk:.4,lean:.4,trunk:1,ear:.45,tl:'lg',wt:1,fr:40,sp:6,cc:['th','vn','kh','la','my','id']})]],
 sam:['South America',[A({n:'Capybara',e:'🦫',c:0x7a5a3a,L:1.1,H:.2,w:.4,bh:.4,hd:.3,nk:.1,lean:.2,ear:.04,tl:0,wt:6,fr:15,sp:7,u:1}),A({n:'Llama',e:'🦙',c:0xd9c8a8,d:0xf4ecd8,L:1.2,H:.9,w:.4,bh:.5,hd:.24,nk:.9,lean:.3,ear:.14,tl:'sh',wt:5,fr:22,sp:10,ok:(la,lo)=>lo<-64&&la>-40&&la<-4,u:1}),A({n:'Greater rhea',e:'🐦',c:0x8a7a68,S:.3,H:.6,nk:.6,hc:0x8a7a68,bc:0x6a5a48,tl:'sh',wt:4,fr:25,sp:12,ok:la=>la<-18},'b'),A({n:'Nine-banded armadillo',e:'🦔',c:0x8a8176,L:.5,H:.06,w:.22,bh:.2,hd:.15,nk:.05,lean:.1,armor:1,tl:'lg',wt:4,fr:8,sp:5,nt:1,u:1}),A({n:'Giant anteater',e:'🐾',c:0x6a5f55,d:0x1c1c1c,L:1.3,H:.35,w:.3,bh:.4,hd:.55,nk:.1,lean:.1,tl:'bushL',wt:1,fr:15,sp:6})]],
 cam:['Central America and the Caribbean',[A({n:'White-nosed coati',e:'🦝',c:0x7a5535,L:.6,H:.2,w:.2,bh:.22,hd:.2,nk:.08,lean:.4,tl:'ring',wt:6,fr:10,sp:7,u:1}),A({n:'Green iguana',e:'🦎',c:0x5c9a46,L:.9,H:.08,w:.18,bh:.14,hd:.12,nk:.1,lean:.2,rep:1,tl:'lz',wt:5,fr:9,sp:6,u:1}),A({n:'Collared peccary',e:'🐗',c:0x4a4540,d:0x8a8478,L:.9,H:.35,w:.35,bh:.4,hd:.28,nk:.05,lean:.2,tl:0,wt:4,fr:20,sp:9}),A({n:'Keel-billed toucan',e:'🐦',c:0x1a1a1a,d:0xf2f0e0,S:.12,H:.12,nk:.1,hc:0x1a1a1a,bc:0xf2a02a,bigbeak:1,tl:'sh',wt:3,fr:12,sp:5},'b')]],
 aus:['Australia',[A({n:'Red kangaroo',e:'🦘',k:'h',c:0xb5693a,d:0xf0e2cc,L:1,H:.8,w:.35,bh:.8,hd:.28,nk:.4,lean:.2,tilt:.6,ear:.14,tl:'lgk',wt:7,fr:25,sp:13}),A({n:'Emu',e:'🐦',c:0x6a5646,S:.38,H:.9,nk:.8,hc:0x6a7a88,bc:0x4a4038,tl:'sh',wt:5,fr:25,sp:14,wk:1.1},'b'),A({n:'Common wombat',e:'🐾',c:0x6a5a4a,L:.9,H:.12,w:.4,bh:.4,hd:.25,nk:.05,lean:.1,ear:.04,tl:0,wt:4,fr:10,sp:6,nt:1}),A({n:'Dingo',e:'🐕',c:0xc59a58,d:0xf4e8d0,L:1,H:.5,w:.28,bh:.33,hd:.26,nk:.3,lean:.6,ear:.12,tl:'lg',wt:1,fr:30,sp:12,nt:1})]],
 nz:['New Zealand',[A({n:'Kiwi',e:'🐦',c:0x8a6a45,S:.16,H:.1,nk:.1,hc:0x8a6a45,bc:0xd9c9a0,longbeak:1,tl:0,wt:3,fr:8,sp:3,nt:1},'b'),A({n:'Sheep',e:'🐑',c:0xf2efe8,L:1.1,H:.45,w:.5,bh:.55,hd:.24,nk:.2,lean:.5,hc:0x2b2622,wool:1,ear:.1,tl:'sh',wt:10,fr:12,sp:7,u:1}),A({n:'Pūkeko',e:'🐦',c:0x2a3a8a,S:.15,H:.2,nk:.15,hc:0x2a3a8a,bc:0xd23a2a,tl:'sh',wt:4,fr:12,sp:6},'b')]],
 gen:['Temperate lands',[A({n:'Fallow deer',e:'🦌',c:0xb98a52,d:0xf0e8d8,spot:0xf0e8d8,L:1.3,H:.8,w:.4,bh:.45,hd:.28,nk:.45,ant:.8,tl:'up',wt:6,fr:28,sp:11,u:1}),A({n:'European rabbit',e:'🐇',k:'h',c:0x8a7a62,d:0xece6da,L:.4,H:.1,w:.16,bh:.18,hd:.12,nk:.08,lean:.6,ear:.12,tl:'pom',fr:9,sp:7,u:1}),A({n:'Red fox',e:'🦊',c:0xc5622d,d:0xf3ede3,L:.8,H:.35,w:.25,bh:.28,hd:.2,nk:.2,lean:.6,ear:.12,tl:'bushw',wt:4,fr:16,sp:10,nt:1,u:1})]],
 tro:['Tropical islands',[A({n:'Long-tailed macaque',e:'🐒',c:0x8a7a62,d:0xb8a98c,L:.45,H:.2,w:.18,bh:.22,hd:.14,nk:.08,lean:.3,fc:0xd8a79a,tl:'lg',wt:6,fr:12,sp:7,u:1}),A({n:'Green iguana',e:'🦎',c:0x5c9a46,L:.9,H:.08,w:.18,bh:.14,hd:.12,nk:.1,lean:.2,rep:1,tl:'lz',wt:5,fr:9,sp:6,u:1}),A({n:'Wild pig',e:'🐗',c:0x4a3b32,L:1.1,H:.4,w:.4,bh:.42,hd:.3,nk:.1,lean:.3,tusk:.08,tl:'sh',wt:4,fr:20,sp:9,nt:1})]]
};
const ORDER=Object.keys(REG);
function region(la,lo,cc){
 if(la<-60)return'ant';if(la>68)return'arc';
 if(cc==='au'||(!cc&&la>-45&&la<-10&&lo>112&&lo<154))return'aus';if(cc==='nz')return'nz';
 if(la>54&&lo<-50&&lo>-170)return'bor';if(la>58&&lo>=-60&&lo<180)return'bor';
 if(cc==='us'||cc==='ca'){if(lo<-150&&la<25)return'tro';return'na'}
 if(cc==='mx')return'cam';
 if(la>=-56&&la<13&&lo>=-82&&lo<=-34)return'sam';
 if(la>=6&&la<25&&lo>=-118&&lo<-58)return'cam';
 if(la>=24&&la<54&&lo>=-125&&lo<-66)return'na';
 if(la>=36&&la<=58&&lo>=-11&&lo<40)return'eu';
 if(la>=-35&&la<15&&lo>=-18&&lo<52)return'saf';
 if(la>=12&&la<38&&lo>=-18&&lo<62)return'des';
 if(la>=36&&la<=55&&lo>=45&&lo<92||la>=42&&la<=52&&lo>=88&&lo<120)return'cas';
 if(la>=5&&la<=35&&lo>=60&&lo<93)return'sas';
 if(la>=-11&&la<24&&lo>=93&&lo<141)return'sea';
 if(la>=24&&la<=56&&lo>=93&&lo<=146)return'eas';
 return Math.abs(la)<23?'tro':'gen'}
// ---------- building the models out of boxes and spheres (forward is +z) ----------
const MC={},mat=c=>MC[c]||(MC[c]=new THREE.MeshLambertMaterial({color:c}));
const bx=(g,w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);g.add(m);return m};
const sp=(g,r,x,y,z,c,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,9,7),mat(c));m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);g.add(m);return m};
const cy=(g,r1,r2,h,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,7),mat(c));m.position.set(x,y,z);g.add(m);return m};
function mkQ(a){const g=new THREE.Group(),L=a.L,H=a.H,W=a.w,B=a.bh||W,u={legs:[]};
 const body=new THREE.Group();body.position.y=H+B/2;g.add(body);if(a.tilt)body.rotation.x=-a.tilt;
 bx(body,W,B,L,0,0,0,a.c);if(a.d&&!a.band)bx(body,W*.94,B*.4,L*.92,0,-B*.32,0,a.d);
 if(a.band)bx(body,W*1.03,B*.75,L*.22,0,0,L*.2,0x1a1a1a);
 if(a.st)for(let i=0,n=Math.round(L/.2);i<n;i++)bx(body,W*1.03,B*.78,.05,0,B*.05,-L/2+.14+i*(L-.28)/Math.max(1,n-1),a.st);
 if(a.spot)for(let i=0,n=a.nsp||10;i<n;i++){const s=.05+Math.random()*.04;bx(body,s,s,s,(i%2?-1:1)*W*.5,(Math.random()-.5)*B*.7,(Math.random()-.5)*L*.8,a.spot)}
 if(a.armor)for(let i=0;i<5;i++)bx(body,W*1.05,B*.5,.03,0,B*.22,-L*.3+i*L*.15,0x5d554b);
 if(a.spk)for(let i=0;i<16;i++)bx(body,.03,.07,.03,(Math.random()-.5)*W*.9,B*.5,(Math.random()-.5)*L*.9,i%2?0x3c3126:0xb7a68a);
 if(a.wool)for(const z of[-.3,0,.3])sp(body,W*.45,0,B*.12,z*L,a.c,1,1,1.1);
 for(let i=0;i<(a.hump||0);i++)sp(body,W*.34,0,B/2+W*.12,a.hump===1?-L*.05:(i?-1:1)*L*.18,a.c,1,1.2,1);
 const lean=a.lean,np=new THREE.Group();np.position.set(0,B*.25,L/2-.08*L);np.rotation.x=lean;body.add(np);u.np=np;u.lean=lean;
 const nw=Math.max(.08,W*.45);if(a.nk>.06)bx(np,nw,a.nk,nw,0,a.nk/2,0,a.c);
 if(a.mane)bx(np,.07,a.nk*.95,.12,0,a.nk/2,-nw*.5,a.mc||0x1a1a1a);
 const hp=new THREE.Group();hp.position.set(0,a.nk,0);hp.rotation.x=-lean+.2;np.add(hp);u.hp=hp;
 const hd=a.hd,hw=Math.max(.07,Math.min(W*.6,hd*.8)),hh=hw*.95;
 bx(hp,hw,hh,hd,0,hh*.2,hd*.35,a.hc||a.c);bx(hp,hw*.7,hh*.6,hd*.25,0,-hh*.05,hd*.35+hd*.5,a.fc||a.sn||0x2b2420);
 for(const s of[-1,1]){bx(hp,.035,.035,.035,s*hw*.5,hh*.4,hd*.2,0x111111);if(a.band)bx(hp,.07,.09,.03,s*hw*.4,hh*.4,hd*.25,0x1a1a1a);
  const e=a.ear||hd*.4;if(e>.3)bx(hp,.04,e,e*.8,s*(hw*.5+.04),-hh*.1,-hd*.1,a.c);else if(e>.01){const m=bx(hp,.035,e,.07,s*hw*.45,hh*.5+e/2,-hd*.05,a.ec||a.c);m.rotation.z=-s*.35}
  if(a.ant){const A_=a.ant===2?0:.45*a.ant,ac=0x6a5a40;if(a.ant===2){const m=bx(hp,.5,.04,.34,s*.3,hh*.55+.12,0,ac);m.rotation.z=-s*.2}else{const m=bx(hp,.03,A_,.03,s*hw*.4,hh*.5+A_/2,-hd*.05,ac);m.rotation.z=-s*.28;for(let k=0;k<2;k++){const p=bx(hp,.025,A_*.5,.025,s*(hw*.4+.07+k*.06),hh*.5+A_*(.55+k*.25),hd*(.02+k*.08),ac);p.rotation.x=.5;p.rotation.z=-s*.2}}}
  if(a.hn){const hl=.3*a.hn,m=cy(hp,.01,.035,hl,s*(hw*.35+(a.sw?.1:0)),hh*.5+hl*.4,-hd*.1,0x2a2520);m.rotation.z=-s*(a.sw?1.1:.3)}
  if(a.tusk){const tl=a.tusk,m=bx(hp,.035,.035,tl,s*hw*.4,-hh*.15,hd*.78+tl*.25,0xf0ecdc);m.rotation.x=-.2}}
 if(a.trunk){bx(hp,.24,.5,.24,0,-.25,hd*.5,a.c);bx(hp,.18,.5,.18,0,-.7,hd*.55+.1,a.c)}
 const tp=new THREE.Group();tp.position.set(0,B*.2,-L/2);body.add(tp);u.tp=tp;const t=a.tl,TC=a.tc||a.c;
 if(t==='sh')bx(tp,.06,.06,.2,0,0,-.08,TC);else if(t==='up'){bx(tp,.1,.1,.06,0,.06,-.02,0xffffff)}
 else if(t==='lg'){tp.rotation.x=.5;bx(tp,.05,.05,Math.max(.3,L*.35),0,-.02,-Math.max(.3,L*.35)/2,TC)}
 else if(t==='bush'||t==='bushw'){sp(tp,L*.22,0,L*.05,-L*.3,TC,.8,.9,1.8);if(t==='bushw')sp(tp,L*.09,0,L*.05,-L*.6,0xffffff)}
 else if(t==='bushL'){bx(tp,.28,.3,.8,0,0,-.4,0x3a332c)}
 else if(t==='ring'){for(let i=0;i<5;i++)bx(tp,.09,.09,.1,0,.02,-.06-i*.1,i%2?0x3a3a3a:0xcfc7b8)}
 else if(t==='pom')sp(tp,.05,0,0,-.03,0xffffff);
 else if(t==='lz'){bx(tp,a.w*.7,.08,L*.45,0,0,-L*.22,a.c);bx(tp,a.w*.4,.05,L*.4,0,0,-L*.6,a.c)}
 else if(t==='lgk'){tp.rotation.x=.9;bx(tp,.14,.14,.8,0,0,-.4,a.c)}
 const leg=(x,z,c,w)=>{const p=new THREE.Group();p.position.set(x,H,z);bx(p,w,H,w,0,-H/2,0,c);g.add(p);u.legs.push(p)},lw=Math.max(.035,W*.14),lc=a.lc||a.c;
 const zf=L/2-W*.28,zb=-zf,xs=W*.38;leg(-xs,zf,lc,lw);leg(xs,zf,lc,lw);leg(-xs,zb,lc,a.k==='h'?lw*1.6:lw);leg(xs,zb,lc,a.k==='h'?lw*1.6:lw);
 u.bY=body.position.y;g.userData=u;return g}
function mkB(a){const g=new THREE.Group(),S=a.S,H=a.H,u={legs:[]},body=new THREE.Group();body.position.y=H+S*(a.up?1.4:.9);g.add(body);u.body=body;u.bY=body.position.y;
 const bs=a.up?[.75,1.5,.75]:[.78,.8,1.25];sp(body,S,0,0,0,a.c,bs[0],bs[1],bs[2]);
 if(a.up)sp(body,S*.85,0,-S*.1,S*.28,a.d,.62,1.3,.5);else if(a.d&&a.tl!=='train'&&a.tl!=='fan')sp(body,S*.8,0,-S*.2,S*.1,a.d,.7,.6,1.1);
 for(const s of[-1,1]){const w=bx(body,.04,a.up?S*1.2:S*.8,a.up?S*.7:S*1.3,s*S*.72,0,-S*.05,a.up?a.c:(a.d&&a.tl!=='fan'?a.d:a.c));w.rotation.z=s*(a.up?.25:.05)}
 const t=a.tl;if(t==='fan'){for(let i=-2;i<=2;i++){const m=bx(body,S*.25,S*1.1,.03,0,S*.3,-S*1.1,a.d);m.rotation.z=i*.28;m.position.x=i*S*.25}}
 else if(t==='train'){bx(body,S*.5,.04,S*5,0,-S*.4,-S*3,a.d);for(let i=0;i<5;i++)sp(body,S*.18,0,-S*.34,-S*(1.2+i*.7),0x7ad0c8,1,.5,1)}
 else if(t==='sh'&&!a.up)bx(body,S*.3,S*.12,S*.6,0,S*.1,-S*1.1,a.c);
 const np=new THREE.Group();np.position.set(0,a.up?S*1.1:S*.3,a.up?S*.2:S*.9);np.rotation.x=a.up?.1:.15;body.add(np);u.np=np;u.lean=np.rotation.x;
 if(a.nk>.02)cy(np,S*.1,S*.14,a.nk,0,a.nk/2,0,a.hc||a.c);
 const hp=new THREE.Group();hp.position.set(0,a.nk,0);np.add(hp);u.hp=hp;sp(hp,S*.3,0,S*.05,S*.1,a.hc||a.c);
 if(a.crest)for(let i=-1;i<=1;i++)cy(hp,.005,.012,S*.5,i*.02,S*.55,0,0x2a8a8a);
 const bl=S*(a.longbeak?2.4:a.bigbeak?1.7:.55),br=a.longbeak?S*.07:a.bigbeak?S*.26:S*.13,bm=cy(hp,.005,br,bl,0,S*.02,S*.3+bl/2,a.bc);bm.rotation.x=Math.PI/2+(a.longbeak?.25:0);
 for(const s of[-1,1]){sp(hp,S*.05,s*S*.24,S*.12,S*.2,0x111111);const lg=new THREE.Group();lg.position.set(s*S*.32,H,0);cy(lg,.018+S*.03,.018+S*.03,H,0,-H/2,0,a.lc);bx(lg,S*.35,.025,S*.5,0,-H+.012,S*.12,a.lc);g.add(lg);u.legs.push(lg)}
 g.userData=u;return g}
const mk=a=>a.k==='b'?mkB(a):mkQ(a);
// ---------- the live animals ----------
const AN=[];let reg='gen',regT=0,spT=4,acc=0,lastP=null,lastT=performance.now(),time=0;const vD=new THREE.Vector3();
const awake=a=>{const h=typeof tod!=='undefined'?tod:12;return a.nt?(h>=19||h<6):(h>=5&&h<21)};
const dens=(x,z)=>{let n=0;const i=Math.floor(x/GC),j=Math.floor(z/GC);for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++){const c=grid.get(gk(i+p,j+q));if(c)n+=c.length}return n};
const free=(x,z,r)=>!blocked(x,z,r)&&!inWater(x,z);
function kill(a){sc.remove(a.g);a.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});const i=AN.indexOf(a);if(i>=0)AN.splice(i,1)}
function clearAll(){AN.slice().forEach(kill)}
function pick(ll,urban){const cc=(typeof placeCC==='string'?placeCC:'');let list=REG[reg][1].filter(a=>awake(a)&&(!a.cc||a.cc.includes(cc))&&(!a.ok||a.ok(ll[0],ll[1]))&&(!urban||a.u));
 const uq=list.filter(a=>!AN.some(o=>o.d===a));if(uq.length)list=uq;
 const t=list.reduce((s,a)=>s+a.wt,0);if(!t)return null;let r=Math.random()*t;for(const a of list){r-=a.wt;if(r<=0)return a}return list[0]}
function spawn(){const p=P.position,ll=toLL(p.x,p.z);
 for(let k=0;k<8;k++){const an=Math.random()*6.283,di=rnd(70,120),x=p.x+Math.sin(an)*di,z=p.z+Math.cos(an)*di;if(!free(x,z,1.5))continue;
  const dn=dens(x,z),urban=dn>=28;if(dn>=70)continue;if(urban&&Math.random()>.35)continue;
  const d=pick(ll,urban);if(!d)return;const g=mk(d);g.position.set(x,gH(x,z),z);g.rotation.y=Math.random()*6.283;g.scale.setScalar(.01);sc.add(g);
  AN.push({d,g,x,z,yaw:g.rotation.y,st:'idle',t:rnd(1,4),fade:0,look:0,seen:0,calm:0,rg:reg,out:0,ph:Math.random()*9,v:0,tx:x,tz:z});return}}
function move(a,dt,sp,face){const nx=a.x+Math.sin(a.yaw)*sp*dt,nz=a.z+Math.cos(a.yaw)*sp*dt;if(free(nx,nz,.8)){a.x=nx;a.z=nz;return true}return false}
function turn(a,want,dt,rate){let df=want-a.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));a.yaw+=Math.max(-rate*dt,Math.min(rate*dt,df))}
function spot(a){a.seen=1;const d=ld(),n=a.d.n,first=!d.s[n];d.s[n]=d.s[n]||{n:0,r:a.rg,e:a.d.e};d.s[n].n++;d.rg[a.rg]=1;sv(d);
 const ks=Object.keys(d.s).length;ae('stat','wild_seen',1);ae('max','wild_types',ks);ae('max','wild_regions',Object.keys(d.rg).length);
 if(a.d.nt)ae('stat','wild_night',1);if(a.d.wt<=1)ae('stat','wild_rare',1);
 let full=0;for(const k of ORDER){const l=REG[k][1].filter(x=>!x.cc);if(l.length&&l.every(x=>d.s[x.n]))full++}ae('max','wild_full',full);
 if(first){sy(a.d.e+' New animal! A '+a.d.n+' ('+REG[a.rg][0]+'). '+ks+' in your field guide.');jr('Spotted a '+a.d.n+' in '+REG[a.rg][0]+'.')}}
function anim(a,dt,moving,run){const u=a.g.userData,sp=run?9:5.5;a.ph+=dt*(moving?(a.d.k==='h'?(run?11:7):sp*(a.d.k==='b'&&a.d.up?.7:1)):0);const s=Math.sin(a.ph),amp=moving?(run?.8:.45):0;
 if(a.d.k==='b'){u.legs[0].rotation.x=s*amp;u.legs[1].rotation.x=-s*amp;u.body.position.y=u.bY+(moving?Math.abs(s)*.03:0);if(a.d.up)u.body.rotation.z=moving?s*.15:0;
  const peck=!moving&&Math.sin(time*1.1+a.tx)>.3;u.np.rotation.x+=((peck?u.lean+1.1:u.lean)-u.np.rotation.x)*Math.min(1,dt*6);return}
 if(a.d.k==='h'){const j=moving?Math.abs(s)*(run?.5:.22)*Math.max(.3,a.d.L):0;a.g.position.y=gH(a.x,a.z)+j;u.legs.forEach((l,i)=>l.rotation.x=(i<2?1:-1)*s*(moving?.7:0))}
 else{u.legs[0].rotation.x=s*amp;u.legs[3].rotation.x=s*amp;u.legs[1].rotation.x=-s*amp;u.legs[2].rotation.x=-s*amp}
 if(u.tp&&a.d.tl==='lg'&&!moving)u.tp.rotation.z=Math.sin(time*2+a.ph)*.12;
 const graze=!moving&&a.d.nk>.06&&a.d.lean>.15&&Math.sin(time*.35+a.tx)>.1;u.np.rotation.x+=((graze?Math.min(1.5,u.lean+.9):u.lean)-u.np.rotation.x)*Math.min(1,dt*3)}
// v109 animal sounds: birds chirp, hooves drum when an animal bolts, night animals howl or squeak, heavy animals grunt (the closer the louder; none beyond about 110 m)
function snd(a,dist,run,dt){try{if(a.out||dist>110)return;const av=m=>{window.gcAniV=Math.max(.15,1-dist/m)};
 if(run&&!a.rs){a.rs=1;if(dist<70&&a.d.k!=='b'&&a.d.L>.7){av(70);sfx('hoof');ae('stat','ani_heard',1)}}else if(!run)a.rs=0;
 a.sn=(a.sn===undefined?rnd(4,12):a.sn)-dt;if(a.sn>0)return;a.sn=rnd(14,35);
 const n=a.d.n.toLowerCase(),h=typeof tod!=='undefined'?tod:12,night=h>=20||h<5;let s=null,mx=60;
 if(a.d.k==='b'){s='chirp';mx=45}
 else if(/wolf|coyote|jackal|dingo|dhole/.test(n)){if(night){s='howl';mx=110}}
 else if(/fox/.test(n)){if(night){s='squeak';mx=70}}
 else if(/pig|boar|peccary|buffalo|musk ox|bison|wombat|hippo|rhino|bear|moose|capybara|kangaroo/.test(n))s='grunt';
 else if(a.d.L<.6)s='squeak';
 if(!s||dist>mx)return;av(mx);sfx(s);ae('stat','ani_heard',1);if(s==='howl')ae('stat','ani_howl',1)}catch(e){}}
function step(a,dt,pp,pspd,vcl){if(a.hunt)return;const dx=pp.x-a.x,dz=pp.z-a.z,dist=Math.hypot(dx,dz);let moving=false,run=false;
 const alert=a.d.fr*(pspd>2.5?1.7:pspd>.5?1:.5)*(vcl?1.4:1)*(window.gcHuntMul?gcHuntMul(a,dist):1),away=Math.atan2(-dx,-dz);
 if(a.out){a.fade-=dt*.8;if(a.fade<=0){kill(a);return}}else if(a.fade<1)a.fade=Math.min(1,a.fade+dt*.7);
 if(!a.out&&(dist>170||a.rg!==reg||!awake(a.d))){a.out=1}
 if(dist<alert&&dist>0){if(a.st!=='flee'){a.st='flee';a.yaw=away+rnd(-.5,.5);a.fl=0}a.t=2+Math.random()*2}
 if(a.st==='flee'){run=true;moving=true;a.t-=dt;a.bt=(a.bt||0)-dt;turn(a,away+(a.bt>0?a.bs:0)+Math.sin(time*.7+a.ph)*.6,dt,4);if(!move(a,dt,a.d.sp,1)){a.bt=.9;a.bs=rnd(-2,2)}if(a.t<=0&&dist>alert*1.4)a.st='idle'}
 else if(a.st==='walk'){moving=true;const ex=a.tx-a.x,ez=a.tz-a.z;if(Math.hypot(ex,ez)<1.2){a.st='idle';a.t=rnd(3,9)}else{turn(a,Math.atan2(ex,ez),dt,2.2);if(!move(a,dt,a.d.wk,0)){a.st='idle';a.t=rnd(2,5)}}}
 else{a.t-=dt;if(a.t<=0){if(Math.random()<.6){const an=Math.random()*6.283,r=rnd(6,22);a.tx=a.x+Math.sin(an)*r;a.tz=a.z+Math.cos(an)*r;a.st='walk'}else a.t=rnd(3,8)}}
 // being seen, and animals that let you come close
 if(!a.seen&&!window.HIN){cam.getWorldDirection(vD);const l=Math.hypot(vD.x,vD.z)||1,dot=dist>0?-(vD.x*dx+vD.z*dz)/(l*dist):0,hr=typeof tod!=='undefined'?tod:12,sight=(hr>=6&&hr<19?48:24);if(dist<sight&&dot>.72)a.look+=dt;else a.look=Math.max(0,a.look-dt);if(a.look>1)spot(a)}
 if(dist<9&&pspd<.4&&a.st!=='flee'&&!a.calmed){a.calm+=dt;if(a.calm>4){a.calmed=1;ae('stat','wild_calm',1);sy('🤫 The '+a.d.n.toLowerCase()+' is not bothered by you. Nice and quiet.')}}else if(dist>=9)a.calm=0;
 snd(a,dist,run,dt);anim(a,dt,moving,run);a.g.position.x=a.x;a.g.position.z=a.z;a.g.rotation.y=a.yaw;if(a.d.k!=='h')a.g.position.y=gH(a.x,a.z);a.g.scale.setScalar(Math.max(.01,a.fade))}
function frame(now){requestAnimationFrame(frame);const raw=(now-lastT)/1000,dt=Math.min(.05,raw);lastT=now;
 try{if(typeof P==='undefined')return;const off=paused||over||window.HIN||(window.gcJailed&&gcJailed());
  if(window.HIN||(window.gcJailed&&gcJailed())){if(AN.length)clearAll();return}if(off)return;
  const pp=P.position,v=typeof drv!=='undefined'&&drv;
  if(v&&v.t==='plane'){if(AN.length)clearAll();return}
  if(lastP&&Math.hypot(pp.x-lastP.x,pp.z-lastP.z)>200){clearAll();spT=3}
  const pspd=lastP&&dt>0?Math.min(40,Math.hypot(pp.x-lastP.x,pp.z-lastP.z)/dt):0;lastP={x:pp.x,z:pp.z};time+=dt;
  regT-=dt;if(regT<=0){regT=2;const ll=toLL(pp.x,pp.z),r=region(ll[0],ll[1],(typeof placeCC==='string'?placeCC:'')),old=reg;reg=r;if(r!==old&&AN.some(a=>a.rg!==r))AN.forEach(a=>{if(a.rg!==r)a.out=1})}
  for(const a of AN.slice())step(a,dt,pp,pspd,!!v);
  acc+=dt;if(acc>.8){acc=0;spT-=.8;if(spT<=0&&AN.filter(a=>!a.out).length<MAXA()){spT=rnd(8,20);spawn()}}
 }catch(e){}}
requestAnimationFrame(frame);
// closest animal in front of the camera (used by photo challenges)
window.gcWildNear=r=>{try{cam.getWorldDirection(vD);const l=Math.hypot(vD.x,vD.z)||1,p=P.position;return AN.some(a=>{const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz);return d<r&&d>0&&(vD.x*dx+vD.z*dz)/(l*d)>.6})}catch(e){return false}};
window.gcWildTest={AN,REG,region,mk,spawn,ld,get reg(){return reg}}; // test hook
window.gcWildDens=dens; // v124: used by real hunting (28 or more map shapes nearby means a town)
// field guide inside the Nature log
const oN=window.gcNature;
if(oN)window.gcNature=function(){oN.apply(this,arguments);try{const p=document.getElementById('natPop'),card=p&&p.firstElementChild;if(!card)return;const d=ld(),n=Object.keys(d.s).length,h=document.createElement('div');
 let html='<h3 style="margin:10px 0 4px">🐾 Wildlife ('+n+' kinds)</h3>',rest=0;
 for(const k of ORDER){const all=REG[k][1],std=all.filter(x=>!x.cc),got=all.filter(x=>d.s[x.n]);if(!got.length){rest++;continue}
  html+='<div style="font-size:13px;margin:3px 0"><b>'+REG[k][0]+'</b> ('+std.filter(x=>d.s[x.n]).length+'/'+std.length+'): '+all.map(x=>d.s[x.n]?x.e+' '+x.n+(d.s[x.n].n>1?' ×'+d.s[x.n].n:''):(x.cc?'':'❔')).filter(Boolean).join(' · ')+'</div>'}
 html+=n?'<div style="font-size:12px;opacity:.8;margin:2px 0">'+(rest?rest+' regions with no sightings yet. ':'')+'Different regions have different animals. Stand still to see more.</div>':'<div style="font-size:13px;margin:2px 0">None yet. Walk through fields and parks, or travel to another region. Animals show up as you look at them.</div>';
 h.innerHTML=html;card.insertBefore(h,card.querySelector('p'))}catch(e){}};
})();
;

// #### 50-shell-hunt-rest.js
// ================= v109 SMALL UPDATES: shell hunt (shells at the water), a weekly rest-and-play goal with a leisure score in the Journal =================
// (animal sounds are in the SFX table and the v104 wildlife block; shell stats: shell_looks, shell_types, shell_rare; saved as gc_shells_<id>)
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k+uid()))||d}catch(e){return d}},wj=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v));window.cpDirty&&cpDirty()}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
// ---------------- SHELL HUNT ----------------
const SHELLS=[['Cockle','Clam','Mussel','Periwinkle','Limpet','Razor clam'],['Scallop','Whelk','Moon snail','Sand dollar','Cone shell','Auger'],['Conch','Nautilus','Cowrie','Pearl']];
const TOTAL=SHELLS.flat().length;
let cur=null,cdUntil=0;
const nearWater=()=>{try{const p=P.position;if(inWater(p.x,p.z))return true;for(const r of[5,9,14])for(let a=0;a<8;a++)if(inWater(p.x+Math.cos(a*.785)*r,p.z+Math.sin(a*.785)*r))return true}catch(e){}return false};
window.gcShells=()=>{try{
 if(cur)return;
 if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return}
 if(Date.now()<cdUntil){sy('Give it a few seconds.');return}
 if(!nearWater()){sy('Shells wash up at the water. Walk to a beach, shore, riverbank or dock first.');return}
 const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:12;background:#e8d8a8;color:#3a2a10;font:700 15px sans-serif;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none';
 el.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(0,0,0,.45);color:#fff"><span>\uD83D\uDC1A Shell hunt</span><span class="ss" style="font-weight:600"></span><button class="sx" style="padding:8px 14px;font-weight:800">\u2716 Leave</button></div><div class="sb" style="flex:1;position:relative;overflow:hidden"></div><div class="sh" style="padding:8px 14px;background:rgba(0,0,0,.45);color:#fff;font-weight:600;text-align:center">Tap each shell before the next wave takes it. 25 seconds.</div>';
 document.body.appendChild(el);const body=el.querySelector('.sb'),cv=document.createElement('canvas');cv.width=body.clientWidth||innerWidth;cv.height=body.clientHeight||innerHeight-100;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';body.appendChild(cv);
 const c=cv.getContext('2d'),w=cv.width,h=cv.height;let closed=0,over2=0,raf=0,T=25,wave=0,nextShell=.3,got=[],shells=[],lastWave=0,sp=0;
 const stat=()=>{el.querySelector('.ss').textContent=got.length+' found \u00B7 '+Math.ceil(T)+'s'};stat();
 const close=()=>{if(closed)return;closed=1;cancelAnimationFrame(raf);el.remove();cur=null;cdUntil=Date.now()+8000};
 el.querySelector('.sx').onclick=close;cur={close};
 const tierPick=()=>{const x=Math.random();return x<.6?0:x<.9?1:2};
 cv.onpointerdown=e=>{if(over2)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*w/r.width,y=(e.clientY-r.top)*h/r.height;
  for(const s of shells){if(!s.out&&Math.hypot(s.x-x,s.y-y)<Math.max(34,s.r*1.4)){s.out=1;s.pick=1;const L=SHELLS[s.t],nm=pk(L);got.push([nm,s.t]);sfx('shell');float(x,y,s.t===2?'\u2728 '+nm+'!':nm,s.t===2?'#b8860b':'#3a2a10');stat();return}}};
 function float(x,y,t,col){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;transform:translate(-50%,0);color:'+col+';font:800 18px sans-serif;text-shadow:0 0 6px #fff;transition:all 1.3s;pointer-events:none;z-index:4';body.appendChild(d);requestAnimationFrame(()=>{d.style.top=(y-60)+'px';d.style.opacity='0'});setTimeout(()=>d.remove(),1400)}
 function finish(){over2=1;const d=rj('gc_shells_',{});let fresh=0,rare=0,best=null;
  got.forEach(([nm,t])=>{if(!d[nm])fresh++;d[nm]=(d[nm]||0)+1;if(t===2){rare++;best=nm}});wj('gc_shells_',d);
  const types=Object.keys(d).length;ae('stat','shell_looks',1);ae('max','shell_types',types);if(rare)ae('stat','shell_rare',rare);
  if(got.length)en(Math.min(25,got.length*4));else en(2);
  if(fresh)jr('Found '+(fresh===1?'a new shell':fresh+' new shells')+' at the water ('+types+' of '+TOTAL+' kinds so far).');
  const verse=best==='Pearl'?'<br><i style="font-size:13px">"The kingdom of heaven is like unto a merchant man, seeking goodly pearls." Matthew 13:45</i>':'';
  const names=got.length?got.map(g=>g[0]).join(', '):'nothing this time';
  const dd=document.createElement('div');dd.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:5';
  dd.innerHTML='<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;padding:16px 18px;max-width:420px;width:88%;text-align:center;font-size:15px;line-height:1.45"><h3 style="margin:0 0 6px">\uD83D\uDC1A Shell hunt done</h3>You found: '+names+'.<br>'+types+' of '+TOTAL+' kinds in your collection.<br>(+'+(got.length?Math.min(25,got.length*4):2)+' energy)'+verse+'<div style="margin-top:12px"><button class="sd" style="padding:10px 16px;font-weight:800">Done</button> <button class="sa" style="padding:10px 16px;font-weight:800;background:#2a8a4a;color:#fff">Hunt again</button></div></div>';
  body.appendChild(dd);dd.querySelector('.sd').onclick=close;dd.querySelector('.sa').onclick=()=>{close();setTimeout(window.gcShells,60)}}
 let t0=performance.now();
 const frame=n=>{if(closed)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(n-t0)/1000);t0=n;
  const shoreY=h*.28+Math.sin(sp)*h*.02;
  if(!over2){T-=dt;sp+=dt*1.2;nextShell-=dt;
   if(nextShell<=0&&shells.filter(s=>!s.out).length<5){nextShell=R(.8,1.6);shells.push({x:R(w*.1,w*.9),y:R(h*.38,h*.9),r:R(18,26),t:tierPick(),life:R(4,6.5),a:0,out:0,pick:0,rot:R(-.5,.5)})}
   shells.forEach(s=>{s.a=Math.min(1,s.a+dt*3);s.life-=dt;if(!s.out&&s.life<=0)s.out=1});
   lastWave-=dt;if(lastWave<=0){lastWave=R(5,7);wave=1;sfx('wave');shells.forEach(s=>{if(!s.out&&s.y<h*.55)s.life=Math.min(s.life,.4)})}
   if(wave>0)wave=Math.max(0,wave-dt*.6);
   if(T<=0){T=0;stat();finish()}else stat()}
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cdb98a');g.addColorStop(1,'#efdfb0');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){c.fillStyle='rgba(120,90,40,.12)';c.fillRect((i*97)%w,((i*61)%h)|0,3,2)}
  const wy=shoreY+wave*h*.3;c.fillStyle='rgba(58,140,190,.9)';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);for(let x=w;x>=0;x-=20)c.lineTo(x,wy+Math.sin(x*.03+sp*3)*8);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;c.beginPath();for(let x=0;x<=w;x+=20){const y=wy+Math.sin(x*.03+sp*3)*8;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  c.textAlign='center';c.textBaseline='middle';
  shells.forEach(s=>{if(s.out&&!s.pick)return;if(s.pick){s.a-=dt*4;if(s.a<=0)return}
   c.globalAlpha=Math.max(0,Math.min(1,s.a))*(s.life<1&&!s.pick?(Math.sin(s.life*20)>0?1:.45):1);
   if(s.t===2){c.strokeStyle='#d4a017';c.lineWidth=3;c.beginPath();c.arc(s.x,s.y,s.r+6+Math.sin(sp*6)*2,0,6.283);c.stroke()}
   c.font=(s.r*1.6)+'px serif';c.save();c.translate(s.x,s.y);c.rotate(s.rot);c.fillText('\uD83D\uDC1A',0,0);c.restore();c.globalAlpha=1});
  shells=shells.filter(s=>!(s.out&&(!s.pick||s.a<=0)))};
 raf=requestAnimationFrame(frame);
}catch(e){cur=null}};
// the Nature log also lists the shell collection
const oN=window.gcNature;
if(oN)window.gcNature=function(){oN.apply(this,arguments);try{const p=document.getElementById('natPop'),card=p&&p.firstElementChild;if(!card)return;const d=rj('gc_shells_',{}),ks=Object.keys(d).sort(),h=document.createElement('div');
 h.innerHTML='<h3 style="margin:10px 0 4px">\uD83D\uDC1A Shells ('+ks.length+' of '+TOTAL+')</h3><div style="font-size:13px;margin:2px 0">'+(ks.length?ks.map(k=>k+(d[k]>1?' \u00D7'+d[k]:'')).join(' \u00B7 '):'None yet. Menu > World > Hunt for shells, at any shore.')+'</div>';
 const q=card.querySelector('p');q?card.insertBefore(h,q):card.appendChild(h)}catch(e){}};
// ---------------- WEEKLY REST AND PLAY GOAL + LEISURE SCORE ----------------
// Every rest-and-play moment (gcLeisure) is time-stamped. The goal is 5 moments per calendar week (Monday to Sunday). Never required for anything.
const GOAL=5,wkId=t=>Math.floor((t/864e5+3)/7);
const oL=window.gcLeisure;
if(oL)window.gcLeisure=function(){const r=oL.apply(this,arguments);try{const now=Date.now(),L=rj('gc_leisure_log_',{t:[],g:0});L.t=(L.t||[]).filter(x=>now-x<21*864e5).slice(-200);L.t.push(now);
 const wk=wkId(now),n=L.t.filter(x=>wkId(x)===wk).length;
 if(n>=GOAL&&L.g!==wk){L.g=wk;ae('stat','leisure_goal',1);sy('\uD83C\uDF3F Weekly rest-and-play goal reached ('+GOAL+' moments). "Come ye yourselves apart into a desert place, and rest a while." Mark 6:31');jr('Reached my weekly rest-and-play goal.')}
 wj('gc_leisure_log_',L)}catch(e){}return r};
const oJ=window.gcJournal;
if(oJ)window.gcJournal=function(){const r=oJ.apply(this,arguments);try{const b=document.getElementById('jrBody'),h3=b&&b.querySelector('h3');if(!h3)return r;
 const L=rj('gc_leisure_log_',{t:[]}),wk=wkId(Date.now()),n=(L.t||[]).filter(x=>wkId(x)===wk).length,tot=window.gcStat?gcStat('leisure'):0,pc=Math.min(100,Math.round(n/GOAL*100));
 h3.insertAdjacentHTML('afterend','<div class="jr1"><span>\uD83C\uDF3F Rest and play this week</span><b>'+Math.min(n,GOAL)+' / '+GOAL+(n>=GOAL?' \u2714':'')+'</b></div><div style="height:8px;background:rgba(255,255,255,.18);border-radius:4px;margin:2px 0 6px;overflow:hidden"><div style="height:100%;width:'+pc+'%;background:#6cc46c"></div></div><div class="jr1"><span>Leisure score</span><b>'+(tot*10)+'</b></div>')}catch(e){}return r};
})();
;

// #### 51-pets-camping.js
// ================= v111 SMALL UPDATES: pets (adopt a dog or cat that follows you) and camping (a campfire evening that restores energy) =================
// Pets are built with the v104 wildlife model maker (gcWildTest.mk). Saved as gc_pet_<id>. Camping reuses the rest-and-play helpers (gcLeisure) so it counts toward the weekly goal.
(function(){
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const rj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k+uid()))||d}catch(e){return d}},wj=(k,v)=>{try{localStorage.setItem(k+uid(),JSON.stringify(v));window.cpDirty&&cpDirty()}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pay=n=>{if(missionReward<n){sy('You need $'+n+' for that.');return false}missionReward-=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}sfx('cash');return true};
// ---------------- PETS ----------------
const COATS={dog:[['golden',0xc8924a],['chocolate',0x5a3a28],['cream',0xe8e0d0],['gray',0x8a8a8a]],cat:[['orange',0xd9863a],['black',0x2b2b2e],['gray',0x9a9a9e],['cream',0xe8dcc8]]};
const PRICE={dog:40,cat:30},FOOD=3,HUNGER_HRS=8;
let pet=rj('gc_pet_',null),pg=null,pp={x:0,z:0,yaw:0,ph:0,sp:0,gone:1},tm=0,lastT=performance.now(),lastP=null,walkAcc=0,hungryMsg=0,patCd=0;
const hunger=()=>pet?Math.max(0,Math.min(100,100-(Date.now()-pet.fed)/(HUNGER_HRS*3600e3)*100)):0;
const emo=()=>pet&&pet.t==='cat'?'\uD83D\uDC08':'\uD83D\uDC15';
function drop(){if(!pg)return;try{sc.remove(pg);pg.traverse(o=>{if(o.geometry)o.geometry.dispose()})}catch(e){}pg=null}
function build(){drop();if(!pet)return;try{const base=gcWildTest.REG.gen[1][2],coat=(COATS[pet.t][pet.c]||COATS[pet.t][0])[1];
 const def=Object.assign({},base,pet.t==='dog'?{n:'Dog',c:coat,tc:coat,d:0xf3ece0,L:.8,H:.42,w:.28,bh:.3,hd:.22,nk:.2,lean:.5,ear:.1,tl:'bush',fc:0x2b2420}:{n:'Cat',c:coat,tc:coat,d:0xf3ece0,L:.5,H:.22,w:.17,bh:.2,hd:.14,nk:.1,lean:.5,ear:.1,tl:'lg',fc:0x2b2420});
 pg=gcWildTest.mk(def);pg.visible=false;sc.add(pg);pp.gone=1}catch(e){pg=null}}
const spotNear=()=>{const p=P.position;for(const o of[[2.4,1.6],[-2.4,1.6],[2.4,-1.6],[0,0]])if(!blocked(p.x+o[0],p.z+o[1],.4)&&!inWater(p.x+o[0],p.z+o[1]))return{x:p.x+o[0],z:p.z+o[1]};return{x:p.x,z:p.z}};
function toPlayer(){const s=spotNear();pp.x=s.x;pp.z=s.z;pp.sp=0}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
 try{if(!pet||!pg||typeof P==='undefined')return;tm+=dt;
  const away=window.HIN||paused||over||(window.gcJailed&&gcJailed())||(typeof drv!=='undefined'&&drv);
  if(away){pg.visible=false;pp.gone=1;lastP=null;return}
  const p=P.position;
  if(pp.gone){pp.gone=0;toPlayer();pg.visible=true}
  if(lastP){const mv=Math.hypot(p.x-lastP.x,p.z-lastP.z);if(mv<5&&Math.hypot(pp.x-p.x,pp.z-p.z)<18){walkAcc+=mv;if(walkAcc>=100){walkAcc-=100;ae('stat','pet_walk',1)}}else if(mv>=5)toPlayer()}
  lastP={x:p.x,z:p.z};
  let dx=p.x-pp.x,dz=p.z-pp.z,d=Math.hypot(dx,dz);
  if(d>55){toPlayer();dx=p.x-pp.x;dz=p.z-pp.z;d=Math.hypot(dx,dz)}
  let sp=0;if(d>3.4)sp=Math.min(12,1.4+(d-3)*3);
  if(sp>0){let want=Math.atan2(dx,dz),df=want-pp.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));pp.yaw+=Math.max(-6*dt,Math.min(6*dt,df));
   const nx=pp.x+Math.sin(pp.yaw)*sp*dt,nz=pp.z+Math.cos(pp.yaw)*sp*dt;
   if(!blocked(nx,nz,.4)&&!inWater(nx,nz)){pp.x=nx;pp.z=nz}else pp.yaw+=1.2*dt*6}
  else{let df=Math.atan2(dx,dz)-pp.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));pp.yaw+=df*Math.min(1,dt*3)}
  pp.sp+=(sp-pp.sp)*Math.min(1,dt*8);pp.ph+=dt*pp.sp*(pet.t==='cat'?2.6:2.1);
  const u=pg.userData,s=Math.sin(pp.ph),amp=Math.min(.8,pp.sp*.12);
  if(u.legs&&u.legs.length>3){u.legs[0].rotation.x=s*amp;u.legs[3].rotation.x=s*amp;u.legs[1].rotation.x=-s*amp;u.legs[2].rotation.x=-s*amp}
  if(u.tp){const h=hunger();u.tp.rotation.y=pp.sp<1&&h>25?Math.sin(tm*9)*.55:0}
  pg.position.set(pp.x,gH(pp.x,pp.z),pp.z);pg.rotation.y=pp.yaw;
  if(hunger()<25&&Date.now()-hungryMsg>600000){hungryMsg=Date.now();sy(emo()+' '+pet.name+' looks hungry. Phone > World > Pets to feed.')}
 }catch(e){}}
requestAnimationFrame(frame);
const pop=document.createElement('div');pop.id='petPop';pop.style.cssText='display:none;position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.6);align-items:center;justify-content:center';document.body.appendChild(pop);
function render(){const c=pop.firstElementChild;if(!c)return;let h='<h2 style="margin:0 0 6px">\uD83D\uDC3E Pets <button data-x style="float:right;padding:4px 10px;font-weight:800">Close</button></h2>';
 if(!pet){h+='<p style="font-size:14px;margin:6px 0">Adopt a pet that walks with you. It follows you on foot, gets hungry about every '+HUNGER_HRS+' hours, and is happy to see you. "A righteous man regardeth the life of his beast." Proverbs 12:10</p>'
  +'<div style="margin:8px 0"><button data-act="adopt-dog" style="padding:10px 14px;font-weight:800;margin:3px">\uD83D\uDC15 Adopt a dog $'+PRICE.dog+'</button><button data-act="adopt-cat" style="padding:10px 14px;font-weight:800;margin:3px">\uD83D\uDC08 Adopt a cat $'+PRICE.cat+'</button></div>'}
 else{const hg=Math.round(hunger()),hp=pet.pats||0,cd=Math.max(0,Math.ceil((patCd-Date.now())/1000));
  h+='<div style="font-size:18px;font-weight:800;margin:4px 0">'+emo()+' '+esc(pet.name)+'</div><div style="font-size:13px;opacity:.85">'+esc((COATS[pet.t][pet.c]||COATS[pet.t][0])[0])+' '+pet.t+' \u00B7 adopted '+new Date(pet.adopted).toLocaleDateString()+' \u00B7 '+hp+' pats</div>'
  +'<div style="font-size:13px;margin:8px 0 2px">Fullness '+hg+'%</div><div style="height:10px;background:rgba(255,255,255,.18);border-radius:5px;overflow:hidden"><div style="height:100%;width:'+hg+'%;background:'+(hg<25?'#e0804a':'#6cc46c')+'"></div></div>'
  +'<div style="margin:10px 0"><button data-act="feed" style="padding:10px 14px;font-weight:800;margin:3px">'+(window.gcPackGet&&gcPackGet('petfood')>0?'Feed (pet food x'+gcPackGet('petfood')+')':'Feed $'+FOOD)+'</button><button data-act="pat" style="padding:10px 14px;font-weight:800;margin:3px">Pat'+(cd?' ('+cd+'s)':'')+'</button><button data-act="call" style="padding:10px 14px;font-weight:800;margin:3px">Call here</button></div>'
  +'<div><button data-act="rename" style="padding:6px 12px;margin:3px">Rename</button><button data-act="release" style="padding:6px 12px;margin:3px">Say goodbye</button></div>'
  +'<p style="font-size:12px;opacity:.8;margin:8px 0 0">Your pet stays outside while you drive or go indoors, and waits for you.</p>'}
 c.innerHTML=h}
pop.innerHTML='<div style="background:#1b2a1f;color:#fff;border:2px solid #fff;border-radius:12px;max-width:440px;width:92%;max-height:80vh;overflow:auto;padding:14px 16px"></div>';
pop.addEventListener('click',e=>{if(e.target===pop||e.target.hasAttribute('data-x')){pop.style.display='none';return}
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.getAttribute('data-act');
 if(a==='adopt-dog'||a==='adopt-cat'){if(pet)return;const t=a==='adopt-dog'?'dog':'cat';if(!pay(PRICE[t]))return;let nm=window.prompt('Name your '+t,t==='dog'?'Buddy':'Mittens');nm=(nm||'').trim().slice(0,16)||(t==='dog'?'Buddy':'Mittens');
  pet={t,c:Math.floor(Math.random()*4),name:nm,fed:Date.now(),pats:0,adopted:Date.now()};wj('gc_pet_',pet);build();ae('stat','pet_adopt',1);jr('Adopted a '+t+' named '+nm+'.');sfx('ach');sy(emo()+' '+nm+' is yours now!')}
 else if(a==='feed'&&pet){if(hunger()>90){sy(pet.name+' is not hungry right now.');return}{let pf=false;try{pf=window.gcPackGet&&gcPackGet('petfood')>0&&gcPackTake('petfood')}catch(e){}if(pf){ae('stat','petfood_used',1)}else if(!pay(FOOD))return}pet.fed=Math.min(Date.now(),Math.max(pet.fed,Date.now()-(1-Math.min(1,(hunger()+45)/100))*HUNGER_HRS*3600e3));wj('gc_pet_',pet);ae('stat','pet_fed',1);sy(emo()+' '+pet.name+' enjoys the meal.')}
 else if(a==='pat'&&pet){if(Date.now()<patCd)return;if(!pg||!pg.visible||Math.hypot(pp.x-P.position.x,pp.z-P.position.z)>7){sy(pet.name+' is not close enough. Tap Call here.');return}
  patCd=Date.now()+60000;pet.pats=(pet.pats||0)+1;wj('gc_pet_',pet);ae('stat','pet_pat',1);en(3);sy(emo()+' You pat '+pet.name+'. (+3 energy)')}
 else if(a==='call'&&pet){if(window.HIN||(typeof drv!=='undefined'&&drv)){sy('Step outside on foot first.');return}if(pg){toPlayer();pg.visible=true;pp.gone=0}sy(pet.name+' comes running.')}
 else if(a==='rename'&&pet){const nm=(window.prompt('New name',pet.name)||'').trim().slice(0,16);if(nm&&nm!==pet.name){pet.name=nm;wj('gc_pet_',pet);ae('stat','pet_named',1)}}
 else if(a==='release'&&pet){if(true){jr('Said goodbye to '+pet.name+'.');pet=null;try{localStorage.removeItem('gc_pet_'+uid())}catch(er){}drop()}}
 render()});
window.gcPets=()=>{try{pet=rj('gc_pet_',null);if(pet&&!pg)build();render();pop.style.display='flex'}catch(e){}};
if(pet)setTimeout(build,1500);
// ---------------- CAMPING ----------------
let camp=null;
const VERSES=[['"The Lord is my light and my salvation; whom shall I fear?"','Psalm 27:1'],['"He maketh me to lie down in green pastures: he leadeth me beside the still waters."','Psalm 23:2'],['"The heavens declare the glory of God; and the firmament sheweth his handywork."','Psalm 19:1'],['"Be still, and know that I am God."','Psalm 46:10']];
window.gcCamp=()=>{try{
 if(camp)return;
 if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){sy('Stand outside on foot first.');return}
 if(!(tod>=17.5||tod<5.5)){sy('Camp when it gets dark: a campfire night starts after 5:30 PM.');return}
 if(typeof wxCur!=='undefined'&&wxCur&&((wxCur.rain||0)>.4||(wxCur.storm||0)>.2||(wxCur.snow||0)>.6)){sy('Too wet and stormy to light a fire. Try a clearer night.');return}
 if(inWater(P.position.x,P.position.z)){sy('Find dry ground to pitch your tent.');return}
 const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:12;background:#060a18;color:#fff;font:700 15px sans-serif;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none';
 el.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(0,0,0,.45)"><span>\u26FA Camp out</span><span class="cs" style="font-weight:600"></span><button class="cx" style="padding:8px 14px;font-weight:800">\u2716 Leave</button></div><div class="cb" style="flex:1;position:relative;overflow:hidden"></div><div class="ch" style="padding:8px 14px;background:rgba(0,0,0,.45);font-weight:600;text-align:center">Tap the fire to add a log when it gets low. Tap marshmallows to roast them. 30 seconds.</div>';
 document.body.appendChild(el);const body=el.querySelector('.cb'),cv=document.createElement('canvas');cv.width=body.clientWidth||innerWidth;cv.height=body.clientHeight||innerHeight-100;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';body.appendChild(cv);
 const c=cv.getContext('2d'),w=cv.width,h=cv.height,fx=w*.55,fy=h*.72;let closed=0,done=0,raf=0,T=30,fuel=70,logs=5,marsh=0,alive=0,tt=0,nextM=1.5,ms=[],sparks=[],cd=0;
 const stars=[];for(let i=0;i<110;i++)stars.push([Math.random()*w,Math.random()*h*.6,Math.random()*1.5+.4,Math.random()*6]);
 const stat=()=>{el.querySelector('.cs').textContent='Logs '+logs+' \u00B7 \uD83D\uDD25 '+Math.round(fuel)+'% \u00B7 '+Math.ceil(T)+'s'};stat();
 const close=()=>{if(closed)return;closed=1;cancelAnimationFrame(raf);el.remove();camp=null};
 el.querySelector('.cx').onclick=close;camp={close};
 function float(x,y,t,col){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;transform:translate(-50%,0);color:'+col+';font:800 18px sans-serif;text-shadow:0 0 6px #000;transition:all 1.3s;pointer-events:none;z-index:4';body.appendChild(d);requestAnimationFrame(()=>{d.style.top=(y-60)+'px';d.style.opacity='0'});setTimeout(()=>d.remove(),1400)}
 cv.onpointerdown=e=>{if(done)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*w/r.width,y=(e.clientY-r.top)*h/r.height;
  for(const m of ms){if(!m.out&&Math.hypot(m.x-x,m.y-y)<Math.max(30,m.r*1.5)){m.out=1;marsh++;sfx('ding');float(x,y,'Golden brown!','#ffd9a0');return}}
  if(Math.hypot(fx-x,fy-y)<Math.max(60,w*.09)){if(logs<=0){float(x,y,'No logs left','#ddd');return}if(cd>0)return;logs--;fuel=Math.min(100,fuel+28);cd=.5;sfx('knock');float(fx,fy-40,'+ log','#ffb060');for(let i=0;i<14;i++)sparks.push([fx+R(-14,14),fy-10,R(-30,30),R(-120,-40),R(.6,1.4)]);stat()}};
 function finish(){done=1;const ratio=alive/30,kept=ratio>=.95,pet0=!!pet;const e=Math.min(45,Math.round(12+25*ratio)+Math.min(8,marsh*2)+(pet0?3:0));en(e);
  ae('stat','camp_out',1);if(marsh)ae('stat','camp_marsh',marsh);if(kept)ae('stat','camp_kept',1);
  jr('Camped out under the stars'+(kept?' and kept the fire burning all night':'')+(pet0?' with '+pet.name:'')+'.');
  const v=pk(VERSES),dd=document.createElement('div');dd.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:5';
  dd.innerHTML='<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;padding:16px 18px;max-width:420px;width:88%;text-align:center;font-size:15px;line-height:1.45"><h3 style="margin:0 0 6px">\u26FA A good night outdoors</h3>The fire burned '+Math.round(ratio*100)+'% of the night'+(kept?' \u2014 it never went out!':'.')+'<br>'+marsh+' marshmallow'+(marsh===1?'':'s')+' roasted.<br>(+'+e+' energy)<br><i style="font-size:13px">'+v[0]+' '+v[1]+'</i><div style="margin-top:12px"><button class="cd" style="padding:10px 16px;font-weight:800">Done</button> <button class="ca" style="padding:10px 16px;font-weight:800;background:#2a8a4a;color:#fff">Camp again</button></div></div>';
  body.appendChild(dd);dd.querySelector('.cd').onclick=close;dd.querySelector('.ca').onclick=()=>{close();setTimeout(window.gcCamp,60)}}
 let t0=performance.now();
 const frame2=n=>{if(closed)return;raf=requestAnimationFrame(frame2);const dt=Math.min(.05,(n-t0)/1000);t0=n;tt+=dt;
  if(!done){T-=dt;cd=Math.max(0,cd-dt);fuel=Math.max(0,fuel-2.3*dt);if(fuel>15)alive+=dt;nextM-=dt;
   if(nextM<=0&&ms.filter(m=>!m.out).length<3){nextM=R(2,3.5);const a=R(0,6.283),r=Math.min(w,h)*R(.16,.26);ms.push({x:fx+Math.cos(a)*r,y:fy-30+Math.sin(a)*r*.55,r:16,life:R(3,4.5),out:0})}
   ms.forEach(m=>{m.life-=dt;if(m.life<=0)m.out=1});ms=ms.filter(m=>!m.out);
   if(T<=0){T=0;finish()}stat()}
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#050a1c');g.addColorStop(.62,'#142040');g.addColorStop(.62,'#1c2a1a');g.addColorStop(1,'#0e160c');c.fillStyle=g;c.fillRect(0,0,w,h);
  stars.forEach(s=>{c.globalAlpha=.5+.5*Math.sin(tt*2+s[3]);c.fillStyle='#fff';c.fillRect(s[0],s[1],s[2],s[2])});c.globalAlpha=1;
  c.fillStyle='#e8e2c0';c.beginPath();c.arc(w*.15,h*.14,Math.min(w,h)*.04,0,6.283);c.fill();
  // tent
  const tx=w*.22,ty=fy+8,tw=Math.min(w*.22,170),th=tw*.7;c.fillStyle='#c46b32';c.beginPath();c.moveTo(tx-tw/2,ty);c.lineTo(tx,ty-th);c.lineTo(tx+tw/2,ty);c.closePath();c.fill();c.fillStyle='#2a1a10';c.beginPath();c.moveTo(tx-tw*.12,ty);c.lineTo(tx,ty-th*.55);c.lineTo(tx+tw*.12,ty);c.closePath();c.fill();
  // fire glow, logs, flames
  const f=fuel/100,gr=c.createRadialGradient(fx,fy,4,fx,fy,Math.min(w,h)*(.18+.35*f));gr.addColorStop(0,'rgba(255,170,60,'+(.15+.5*f)+')');gr.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);
  c.fillStyle='#4a2f1a';c.save();c.translate(fx,fy+6);c.rotate(.35);c.fillRect(-34,-5,68,10);c.rotate(-.7);c.fillRect(-34,-5,68,10);c.restore();
  if(fuel>0){const fh=14+58*f;for(let i=0;i<3;i++){const k=1-i*.28;c.fillStyle=['#e8501a','#ff9a2a','#ffe070'][i];c.beginPath();c.moveTo(fx-22*k,fy+4);c.quadraticCurveTo(fx-12*k+Math.sin(tt*9+i)*6,fy-fh*k*.6,fx+Math.sin(tt*11+i)*5,fy-fh*k);c.quadraticCurveTo(fx+12*k+Math.sin(tt*8+i)*6,fy-fh*k*.6,fx+22*k,fy+4);c.closePath();c.fill()}}
  for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s[4]-=dt;s[0]+=s[2]*dt;s[1]+=s[3]*dt;if(s[4]<=0){sparks.splice(i,1);continue}c.fillStyle='rgba(255,200,90,'+Math.min(1,s[4])+')';c.fillRect(s[0],s[1],3,3)}
  if(fuel>5&&Math.random()<.2)sparks.push([fx+R(-10,10),fy-20,R(-20,20),R(-90,-40),R(.5,1)]);
  if(pet){c.font=Math.min(w,h)*.07+'px serif';c.textAlign='center';c.fillText(emo(),fx+Math.min(w,h)*.2,fy+14)}
  ms.forEach(m=>{c.strokeStyle='#8a5a30';c.lineWidth=3;c.beginPath();c.moveTo(m.x,m.y+14);c.lineTo(fx,fy-4);c.stroke();c.fillStyle='#fffaf0';c.beginPath();c.arc(m.x,m.y,m.r+Math.sin(tt*6)*1.5,0,6.283);c.fill()})};
 raf=requestAnimationFrame(frame2);
}catch(e){camp=null}};
})();
;

// #### 52-uno-online.js
// ---------------- v112 UNO ONLINE: a real Uno table against other players over the multiplayer server ----------------
// The server (uno.mjs) owns the game and only sends each player their own hand. This block is just the screen.
// Messages: send {a:'watch'|'unwatch'|'create'|'join'|'start'|'again'|'reset'|'leave'|'play'|'draw'|'pass'|'uno'|'catch'}
// and receive {k:'lobby'|'table'|'left'|'err'} through window.gcUnoMsg (registered in connectMultiplayer).
(()=>{try{
const $=id=>document.getElementById(id),sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},en=n=>{try{gcLeisure(n)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UC={r:'#d33',y:'#d9a800',g:'#2a9a3a',b:'#2a62d4',w:'#222'},SYM={r:'●',y:'◆',g:'▲',b:'■',w:'✦'},UL={S:'⊘',R:'⇄',D:'+2',W:'★',F:'+4'},CN={r:'red',y:'yellow',g:'green',b:'blue'};
let ov=null,pill=null,view='lobby',tables=[],tb=null,pick=null,err='',errT=0,lastEv=0,lastTurn=null,counted='',started='',wt=0,tk=0,connNote='';
const me=()=>MP_ID;
const send=p=>{try{if(typeof mpChannel!=='undefined'&&mpChannel&&mpConnected)mpChannel.send({event:'uno',payload:{...p,name:mpName()}})}catch(e){}};
const canPlay=c=>tb&&tb.top&&(c[0]==='w'||c[0]===tb.col||c[1]===tb.top[1]);
const card=(c,i,glow,dim,small)=>{const w=small?40:52,h=small?60:78;return '<div '+(i>=0?'data-k="'+i+'"':'')+' style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:'+w+'px;height:'+h+'px;margin:3px;border-radius:8px;border:3px solid #fff;background:'+UC[c[0]]+';font:900 '+(small?17:22)+'px sans-serif;color:#fff;flex:0 0 auto;'+(glow?'transform:translateY(-9px);box-shadow:0 0 12px #fff;cursor:pointer;':'')+(dim?'opacity:.5;':'')+'"><span style="position:absolute;left:4px;top:1px;font-size:10px">'+SYM[c[0]]+'</span>'+(UL[c[1]]||c[1])+'<span style="position:absolute;right:4px;bottom:1px;font-size:10px">'+SYM[c[0]]+'</span></div>'};
const btn=(a,txt,bg,extra)=>'<button data-a="'+a+'" '+(extra||'')+' style="padding:11px 16px;margin:4px;font:800 15px sans-serif;color:#fff;background:'+(bg||'#2a6a44')+';border:2px solid #fff;border-radius:10px">'+txt+'</button>';

function body(){
 if(!ov)return;const B=$('uoB');if(!B)return;
 const conn=(typeof mpConnected!=='undefined'&&mpConnected);
 let h='';
 const er=(err&&Date.now()<errT)?'<div style="margin:8px;padding:8px;background:#7a1f1f;border-radius:8px">'+esc(err)+'</div>':'';
 if(!conn){
  h='<div style="padding:18px;text-align:center">You are not connected to the multiplayer server.<br><br>'+btn('connect','Connect to multiplayer')+'<div style="margin-top:8px;font-weight:400;opacity:.8">Online Uno runs on the same server as the shared world.</div></div>';
 }else if(view==='lobby'||!tb){
  h='<div style="padding:12px;max-width:560px;margin:0 auto"><div style="font-size:18px;margin-bottom:6px">Open tables</div>'+er;
  if(!tables.length)h+='<div style="padding:14px;opacity:.8;font-weight:400">No tables yet. Create one and ask a friend to join, or wait for someone to open a table.</div>';
  for(const t of tables){const can=t.status==='lobby'&&t.n<t.max;h+='<div style="display:flex;align-items:center;gap:8px;margin:6px 0;padding:10px;background:#0b2016;border-radius:10px"><div style="flex:1">'+esc(t.name)+'<div style="font-weight:400;font-size:12px;opacity:.8">'+t.n+'/'+t.max+' players · '+(t.status==='lobby'?'waiting':'in a game')+'</div></div>'+(can?btn('join','Join','#2a6a44','data-t="'+esc(t.id)+'"'):'<span style="opacity:.6;font-weight:400">'+(t.n>=t.max?'full':'playing')+'</span>')+'</div>'}
  h+='<div style="text-align:center;margin-top:10px">'+btn('create','+ Create a table','#8a4a1b')+'</div><div style="font-weight:400;font-size:12px;opacity:.75;text-align:center;margin-top:8px">2 to 8 players. Match the top card by colour or number. Say UNO! on your next-to-last card, or someone can catch you.</div></div>';
 }else if(tb.status==='lobby'){
  const host=tb.host===me(),n=tb.seats.length;
  h='<div style="padding:12px;max-width:560px;margin:0 auto"><div style="font-size:18px">'+esc(tb.name)+'</div><div style="margin:6px 0;opacity:.85;font-weight:400">'+esc(tb.msg||'')+'</div>'+er;
  h+=tb.seats.map(s=>'<div style="margin:5px 0;padding:9px 12px;background:#0b2016;border-radius:10px">'+(s.id===tb.host?'👑 ':'🧑 ')+esc(s.name)+(s.id===me()?' (you)':'')+(s.wins?' · '+s.wins+' win'+(s.wins>1?'s':''):'')+'</div>').join('');
  h+='<div style="text-align:center;margin-top:10px">'+(host?(n>=tb.min?btn('start','Start the game','#2a6a44'):'<div style="opacity:.8;font-weight:400">Waiting for at least one more player…</div>'):'<div style="opacity:.8;font-weight:400">Waiting for the host to start…</div>')+btn('leave','Leave table','#7a1f1f')+'</div></div>';
 }else{
  const mine=tb.turn===me(),done=tb.status==='done',hand=tb.you.map((c,i)=>({c,i})).sort((a,b)=>(a.c[0]<b.c[0]?-1:a.c[0]>b.c[0]?1:0)||(a.c[1]<b.c[1]?-1:1));
  const meSeat=tb.seats.find(s=>s.id===me())||{},pend=tb.pend&&tb.pend!==me()?tb.seats.find(s=>s.id===tb.pend):null;
  h='<div style="display:flex;flex-direction:column;min-height:100%;padding:8px;text-align:center">';
  h+='<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">'+tb.seats.filter(s=>s.id!==me()).map(s=>'<div style="min-width:78px;padding:6px 8px;border-radius:10px;background:#0b2016;border:3px solid '+(tb.turn===s.id?'#ffe070':'transparent')+';'+(s.gone?'opacity:.35;':'')+'"><div style="font-size:13px;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(s.name)+'</div><div style="font-size:12px">'+(s.gone?'out':s.off?'away':s.n+' card'+(s.n===1?'':'s'))+(s.n===1&&!s.gone?' · <b style="color:#ffe070">UNO</b>':'')+'</div>'+(s.wins?'<div style="font-size:11px;opacity:.8">🏆 '+s.wins+'</div>':'')+'</div>').join('')+'</div>';
  h+='<div style="margin:8px 0 4px;min-height:36px;color:#ffe9a0">'+esc(tb.msg||'')+'</div>'+er;
  h+='<div style="display:flex;align-items:center;justify-content:center;gap:16px;margin:4px 0"><div data-a="draw" style="width:56px;height:84px;border-radius:8px;border:3px solid #fff;background:#333;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;cursor:pointer;'+(mine&&!tb.drew&&!done?'box-shadow:0 0 12px #ffe070;':'opacity:.7;')+'">DRAW<span style="font-size:10px;opacity:.8">'+tb.deck+' left</span></div>'+(tb.top?card(tb.top,-1):'')+'<div title="Current colour" style="width:30px;height:30px;border-radius:50%;background:'+UC[tb.col]+';border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:13px">'+SYM[tb.col]+'</div></div>';
  h+='<div style="font-size:12px;opacity:.85">'+(done?'Round over':(mine?'<b style="color:#ffe070">YOUR TURN</b>':'Waiting for '+esc((tb.seats.find(s=>s.id===tb.turn)||{name:'…'}).name))+' · ⏱ <span id="uoS">'+tb.sec+'</span>s')+' · '+(tb.dir>0?'⟳':'⟲')+' · colour '+CN[tb.col]+'</div>';
  if(pick!==null)h+='<div style="margin:8px">Pick a colour: '+'rygb'.split('').map(c=>'<button data-c="'+c+'" style="width:50px;height:50px;border-radius:50%;border:3px solid #fff;background:'+UC[c]+';margin:4px;color:#fff;font-size:16px">'+SYM[c]+'</button>').join('')+'</div>';
  else if(done){const wn=tb.seats.find(s=>s.id===tb.winner);h+='<div style="margin:10px;padding:12px;background:#0b2016;border-radius:12px"><div style="font-size:20px">🃏 '+(tb.winner===me()?'You win!':esc(wn?wn.name:'Nobody')+' wins')+'</div>'+(tb.host===me()?btn('again','Play again','#2a6a44')+btn('reset','Open the table','#8a4a1b'):'<div style="opacity:.8;font-weight:400;margin-top:4px">Waiting for the host to start another round…</div>')+btn('leave','Leave table','#7a1f1f')+'</div>'}
  else{h+='<div style="margin:6px">'+((meSeat.n<=2&&meSeat.n>0&&!meSeat.said&&!meSeat.gone)?btn('uno','UNO!','#d33'):'')+(pend?btn('catch','Catch '+esc(pend.name)+'!','#b85a00'):'')+(mine&&tb.drew?btn('pass','Pass','#444'):'')+'</div>'}
  h+='<div style="flex:1"></div><div style="max-width:620px;margin:0 auto;padding-top:14px">'+hand.map(x=>card(x.c,x.i,mine&&pick===null&&!done&&(!tb.drew||x.i===tb.drewIdx)&&canPlay(x.c),!(mine&&!done&&(!tb.drew||x.i===tb.drewIdx)&&canPlay(x.c)))).join('')+'</div>';
  if(!done)h+='<div style="margin-top:6px">'+btn('leave','Leave table','#5a2020')+'</div>';
  h+='</div>';
 }
 B.innerHTML=h;
 const t=$('uoT');if(t)t.textContent='🃏 Uno online'+(tb&&view==='table'?' · '+tb.name:'');
}
function pillUpdate(){
 if(!tb||(ov&&ov.style.display!=='none')){if(pill)pill.style.display='none';return}
 if(!pill){pill=document.createElement('button');pill.style.cssText='background:#2a6a44;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800;display:none';pill.onclick=()=>window.gcUnoOnline();document.getElementById('actStack').appendChild(pill)}
 const mine=tb.status==='play'&&tb.turn===me();pill.textContent=mine?'🃏 UNO: YOUR TURN':'🃏 Back to Uno table';pill.style.background=mine?'#b85a00':'#2a6a44';pill.style.display='block';
}
function build(){
 if(ov)return;ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:12;background:#12301f;color:#fff;font:700 15px sans-serif;display:none;flex-direction:column;user-select:none;-webkit-user-select:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
 ov.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:#0b2016"><span id="uoT" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🃏 Uno online</span><button data-a="hide" style="padding:8px 12px;font-weight:800;color:#fff;background:#333;border:2px solid #fff;border-radius:8px">'+'Hide'+'</button></div><div id="uoB" style="flex:1;overflow:auto"></div>';
 document.body.appendChild(ov);
 ov.addEventListener('click',e=>{
  const kc=e.target.closest('[data-k]');
  if(kc){if(!tb||tb.status!=='play'||tb.turn!==me()){sfx('buzz');return}const i=+kc.dataset.k,c=tb.you[i];if(!c||pick!==null)return;if(tb.drew&&i!==tb.drewIdx){sfx('buzz');return}if(!canPlay(c)){sfx('buzz');return}if(c[0]==='w'){pick=i;body();return}sfx('click');send({a:'play',i});return}
  const cc=e.target.closest('[data-c]');
  if(cc){const i=pick;pick=null;if(i===null)return;sfx('click');send({a:'play',i,ch:cc.dataset.c});body();return}
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='hide'){ov.style.display='none';if(!tb)send({a:'unwatch'});pillUpdate();return}
  if(a==='connect'){try{$('mpConnect').click()}catch(er){}return}
  if(a==='create'||a==='start'||a==='again'||a==='reset'||a==='pass'||a==='catch'){sfx('click');send({a});return}
  if(a==='join'){sfx('click');send({a:'join',tid:b.dataset.t});return}
  if(a==='draw'){if(tb&&tb.status==='play'&&tb.turn===me()&&!tb.drew){sfx('click');send({a:'draw'})}else sfx('buzz');return}
  if(a==='uno'){ae('stat','uno_mp_calls',1);send({a:'uno'});return}
  if(a==='leave'){if(tb&&tb.status==='play'&&!true)return;send({a:'leave'});return}
 });
 setInterval(()=>{if(ov&&ov.style.display!=='none'){if(tb&&tb.status==='play'&&tb.sec>0){tb.sec--;const s=$('uoS');if(s)s.textContent=tb.sec}
  if(++tk%5===0&&!tb&&view==='lobby'){wt++;send({a:'watch'})}
  if(err&&Date.now()>errT){err='';body()}}},1000);
}
window.gcUnoOnline=()=>{try{
 if(typeof drv!=='undefined'&&drv){sy('Park and get out of your vehicle to play Uno.');return}
 if(typeof mpConnected==='undefined'||!mpConnected){sy('Connect to multiplayer first, then open Uno online again.');try{$('mpPanel').style.display='block'}catch(e){}return}
 build();ov.style.display='flex';view=tb?'table':'lobby';if(!tb)send({a:'watch'});body();pillUpdate();ae('stat','uno_mp_opens',1)
}catch(e){}};
function result(){
 const key=tb.id+':'+tb.round;if(counted===key)return;counted=key;
 const won=tb.winner===me(),n=tb.seats.filter(s=>!s.gone).length;
 ae('stat','uno_mp_games',1);if(won)ae('stat','uno_mp_wins',1);
 sfx(won?'fanfare':'ding');en(won?15:8);
 jr((won?'Won':'Played')+' a game of Uno online with '+Math.max(1,tb.seats.length-1)+' other player'+(tb.seats.length>2?'s':'')+'.');
}
window.gcUnoMsg=m=>{try{if(!m)return;
 if(m.k==='lobby'){tables=m.tables||[];if(ov&&ov.style.display!=='none'&&!tb)body();return}
 if(m.k==='err'){err=m.m||'That did not work.';errT=Date.now()+4000;sfx('buzz');body();return}
 if(m.k==='left'){tb=null;view='lobby';pick=null;lastEv=0;lastTurn=null;pillUpdate();if(ov&&ov.style.display!=='none'){send({a:'watch'});body()}return}
 if(m.k==='table'){
  const prev=tb;tb=m;view='table';
  if(m.status==='play'&&started!==m.id+':'+m.round){started=m.id+':'+m.round;ae('max','uno_mp_table',m.seats.length);if(m.host===me())ae('stat','uno_mp_host',1);pick=null;sfx('bell')}
  if(m.ev&&m.ev.n!==lastEv){lastEv=m.ev.n;const e=m.ev;
   if(e.k==='catch'){if(e.by===me()){ae('stat','uno_mp_catch',1);sfx('fanfare')}else if(e.to===me()){sfx('buzz')}else sfx('click')}
   else if(e.k==='uno')sfx('bell')}
  if(m.status==='done')result();
  const mine=m.status==='play'&&m.turn===me();if(mine&&lastTurn!==true){sfx('ding');pick=null}lastTurn=mine;
  if(prev&&prev.status==='play'&&m.status==='play'&&m.turn!==me()&&pick!==null)pick=null;
  if(ov&&ov.style.display!=='none')body();
  pillUpdate();
 }
}catch(e){console.warn('[uno]',e)}};
}catch(e){}})();
;

// #### 53-business.js
// ================= v115 BUSINESS: buy the shop you work at (or any store, cafe or restaurant), hire staff, upgrade it, set prices and collect the profit =================
// Phone > My business. Buy from the JOBS panel at any store, gas station, cafe or restaurant. Profit builds up in real time (even while the game is closed) up to a limit; open the manager to collect it.
// Tuning: PRICE (what each kind of place costs; sales per hour at the start are PRICE/50), UP (upgrades), EV (random events), LV (profit needed for each level), MAXB (businesses you can own), calc() (the money formula).
(()=>{
const $=id=>document.getElementById(id);
const PRICE={coffee:9000,conv:12000,fast:14000,diner:15000,shop:16000,strip:16000,food:22000,hard:24000,fuel:26000,groc:30000,pharm:34000,mall:40000};
const LV=[0,2000,6000,14000,28000,50000,85000,140000,220000,350000],MAXB=500,MAXUP=1e6,HR=36e5;
// v232 NO END: levels, upgrades and staff have no cap. Each step costs more (upgrades x2.2, hires x1.35, levels x1.8 after level 10) and adds less than the one before (geometric: dm(n,r) = 1 + r + r^2 ... for n steps),
// so progress never stops but keeps slowing. Upgrade n+1 also needs business level (n-3)/2 or more. All income x0.7 on top of the Game pace setting (110-game-pace.js).
const dm=(n,r)=>n<=0?0:(1-Math.pow(r,n))/(1-r),th=l=>l<10?LV[l]:LV[9]*Math.pow(1.8,l-9),upCap=b=>3+2*b.lvl,INC=.7;
const UP=[['equip','🍳 Equipment','+18% sales for the first, less for each after'],['seat','🪑 Seating & decor','+14% sales for the first, less for each after'],['sign','📣 Signage & ads','+12% sales for the first, less for each after'],['safe','🔐 Back-office safe','holds up to 4 more hours of profit, less for each after'],['deliv','🚚 Delivery service','+15% sales for the first, less for each after (needs level 3)']];
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sfx=n=>{try{gcSfx(n)}catch(e){}},sy=t=>{try{say(t)}catch(e){}},jr=t=>{try{window.gcJrAdd&&gcJrAdd(t)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fm=n=>'$'+Math.floor(n).toLocaleString(),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),num=v=>Math.max(0,+v||0);
let D={bz:[]},ck='',sel=null,rc=0,full={};
const key=()=>'gc_biz_'+uid();
function clean(o){if(!o||!o.id||!PRICE[o.bk])return null;const u=o.up||{};return{id:String(o.id),name:String(o.name||'Business').slice(0,40),kind:String(o.kind||'store'),bk:o.bk,base:String(o.base||'Business').slice(0,30),lvl:cl(Math.floor(+o.lvl||1),1,500),bought:num(o.bought),last:num(o.last)||Date.now(),pend:num(o.pend),staff:cl(Math.floor(+o.staff||0),0,500),price:cl(Math.floor(+o.price||2),1,3),rep:cl(+o.rep||50,0,100),earned:num(o.earned),spent:num(o.spent),
 up:{equip:cl(u.equip|0,0,MAXUP),seat:cl(u.seat|0,0,MAXUP),sign:cl(u.sign|0,0,MAXUP),safe:cl(u.safe|0,0,MAXUP),deliv:cl(u.deliv|0,0,MAXUP)},mkt:num(o.mkt),slow:num(o.slow),evt:o.evt&&typeof o.evt.i==='number'?{i:o.evt.i|0}:null,evtAt:num(o.evtAt)||Date.now()+2*HR,log:Array.isArray(o.log)?o.log.slice(0,8).map(x=>String(x).slice(0,140)):[]}}
function load(){ck=key();D={bz:[]};try{const d=JSON.parse(localStorage.getItem(ck));if(d&&Array.isArray(d.bz))D.bz=d.bz.map(clean).filter(Boolean).slice(0,MAXB)}catch(e){}sel=D.bz[0]?D.bz[0].id:null}
function save(){try{localStorage.setItem(ck||key(),JSON.stringify({v:1,bz:D.bz}));window.cpDirty&&cpDirty()}catch(e){}}
const BASE=b=>PRICE[b.bk]/80,lvlOf=b=>{let l=1;while(l<500&&b.earned>=th(l))l++;return l},maxStaff=b=>2+b.lvl;
const capH=b=>8+4*dm(b.up.safe,.92),upCost=(b,k)=>Math.round(BASE(b)*6*Math.pow(2.2,b.up[k])/50)*50,hireCost=b=>Math.round(BASE(b)*2*Math.pow(1.35,b.staff)/10)*10;
function calc(b){const B=BASE(b),now=Date.now(),lv=1+.12*dm(b.lvl-1,.96),st=1+.6*dm(b.staff,.93),eq=1+.18*dm(b.up.equip,.9),se=1+.14*dm(b.up.seat,.9),sg=1+.12*dm(b.up.sign,.9),dl=1+.15*dm(b.up.deliv,.9);
 const pm=b.price===1?1.25:b.price===2?1:.6+.004*b.rep,mg=b.price===1?.45:b.price===2?.6:.78,rp=.7+.6*b.rep/100,mk=now<b.mkt?1.4:1,sl=now<b.slow?.7:1,ch=1+.05*dm(Math.max(0,D.bz.length-1),.85);
 const rev=B*INC*lv*st*eq*se*sg*dl*pm*rp*mk*sl*ch,gross=rev*mg,wage=b.staff*B*.18;return{rev,gross,wage,net:Math.max(0,gross-wage),ch}}
function accrue(b){const now=Date.now();let dt=(now-b.last)/HR;if(dt<=0){b.last=now;return}dt=Math.min(dt,24);const r=calc(b).net*(window.gcPace?gcPace():1),cap=r*capH(b);b.pend=Math.max(b.pend,Math.min(b.pend+r*dt,cap));b.rep=cl(b.rep+dt*(({1:.8,2:.25,3:-.2})[b.price]+.12*b.staff),0,100);b.last=now;
 if(!b.evt&&now>=b.evtAt)newEvt(b)}
const wallet=()=>Math.floor(missionReward);
function setW(){const f=$('funds');if(f)f.textContent='Wallet: $'+wallet();try{window.cpDirty&&cpDirty()}catch(e){}}
function spend(a,b){a=Math.round(a);if(wallet()<a){sy('You need '+fm(a)+' for that.');return false}missionReward-=a;setW();ae('stat','biz_spent',a);if(b)b.spent+=a;sfx('cash');return true}
function logb(b,t){b.log.unshift(new Date().toLocaleDateString()+' · '+t);b.log.length=Math.min(b.log.length,8)}
// ---- events
const EV=[
 {t:'🧑‍⚕️ Health inspector',d:'An inspector is walking through today.',c:(b,B)=>[['🧽 Deep clean first ('+fm(B*2)+')',()=>spend(B*2,b)?(b.rep=cl(b.rep+8,0,100),'The inspector is impressed. Reputation up.'):null],['🤞 Hope for the best',()=>Math.random()<.6?(b.rep=cl(b.rep+3,0,100),'You passed with no trouble.'):(b.pend=Math.max(0,b.pend-B*4),b.rep=cl(b.rep-10,0,100),'You failed the inspection. A fine of '+fm(B*4)+' came out of the register and reputation dropped.')]]},
 {t:'📦 Big catering order',d:'A company wants a very large order.',c:(b,B)=>[['✅ Accept it',()=>{if(b.staff>=2){b.pend+=B*5;return'Your team handled it. +'+fm(B*5)+' in the register.'}b.pend+=B*2;b.rep=cl(b.rep-3,0,100);return'You were short-staffed. +'+fm(B*2)+' but the customer was not happy.'}],['No thanks',()=>'You politely declined.']]},
 {t:'🔧 Equipment breakdown',d:'Something important stopped working.',c:(b,B)=>[['🔧 Repair it now ('+fm(B*3)+')',()=>spend(B*3,b)?'All fixed and running again.':null],['🩹 Patch it up',()=>Math.random()<.5?'The patch holds.':(b.slow=Date.now()+4*HR,'It broke again. Sales are down for 4 hours.')]]},
 {t:'📰 Local reviewer',d:'A food and shop reviewer stops in.',c:(b,B)=>[['🙂 Welcome them in',()=>b.rep>=55?(b.rep=cl(b.rep+10,0,100),'A glowing review! Reputation up.'):(b.rep=cl(b.rep-5,0,100),'The review was lukewarm. Reputation dipped.')],['🙈 Ignore it',()=>'Nothing happened.']]},
 {t:'🤝 A neighbor in need',d:'Someone nearby could use a little help.',c:(b,B)=>[['🍞 Donate to them ('+fm(B)+')',()=>spend(B,b)?(b.rep=cl(b.rep+6,0,100),jr('My business helped a neighbor in need.'),'They are very thankful. Reputation up.'):null],['Not now',()=>'Maybe next time.']]},
 {t:'💵 Raise request',d:'One of your workers asks for a raise.',need:b=>b.staff>=1,c:(b,B)=>[['💵 Give a raise ('+fm(B)+')',()=>spend(B,b)?(b.rep=cl(b.rep+2,0,100),'Your worker is happy and stays.'):null],['❌ Refuse',()=>Math.random()<.4?(b.staff--,'Your worker quit. Staff is down by one.'):'They grumble but stay.']]}];
function newEvt(b){const ok=EV.map((e,i)=>i).filter(i=>!EV[i].need||EV[i].need(b));b.evt={i:ok[Math.floor(Math.random()*ok.length)]};b.evtAt=Date.now()+(3+Math.random()*3)*HR;sy('🏪 News from '+b.name+': tap Phone > My business')}
function doEvt(b,ci){const e=EV[b.evt.i],ch=e.c(b,BASE(b))[ci];if(!ch)return;const r=ch[1]();if(r===null)return;b.evt=null;logb(b,e.t.replace(/^\S+\s/,'')+': '+r);ae('stat','biz_evt',1);sy('🏪 '+r);save()}
// ---- actions
function collect(b){accrue(b);const a=Math.floor(b.pend);if(a<1){sy('Nothing to collect yet.');return}b.pend-=a;missionReward+=a;setW();b.earned+=a;ae('max','biz_rep',Math.floor(b.rep));ae('stat','biz_income',a);sfx('cash');logb(b,'Collected '+fm(a));
 const l=lvlOf(b);if(l>b.lvl){b.lvl=l;ae('max','biz_lvl',l);try{banner('BUSINESS LEVEL '+l,b.name+' is growing! You can hire more staff and it earns more.',5000)}catch(e){}jr(b.name+' grew to level '+l+'.')}save()}
const bizExtra=()=>D.bz.length<6?1:Math.pow(1.15,D.bz.length-5);
function buy(inf){if(!inf||!PRICE[inf.bk]){sy('Stand at a store, gas station, café or restaurant to buy it.');return}if(D.bz.length>=MAXB){sy('That is a lot of businesses. Sell one first.');return}
 if(D.bz.some(x=>x.id===inf.id)){open(inf.id);return}let cost=Math.round(PRICE[inf.bk]*bizExtra()),ji=window.gcJobInfo&&gcJobInfo(),disc=ji&&ji.id===inf.id&&ji.rank>=2;if(disc)cost=Math.round(cost*.9);
 if(!true)return;if(wallet()<cost){sy('You need '+fm(cost)+' (you have '+fm(wallet())+').');return}
 missionReward-=cost;setW();ae('stat','biz_spent',cost);sfx('cash');const now=Date.now();const b=clean({id:inf.id,name:inf.name,kind:inf.kind,bk:inf.bk,base:inf.base,lvl:1,bought:now,last:now,pend:0,staff:0,price:2,rep:50,earned:0,spent:cost,up:{},evtAt:now+2*HR});D.bz.push(b);sel=b.id;logb(b,'Bought for '+fm(cost));
 ae('stat','biz_buy',1);ae('max','biz_own',D.bz.length);jr('I bought '+inf.name+' and became a business owner.');try{banner('YOU OWN A BUSINESS!',inf.name+' is yours. Hire staff, upgrade it and collect the profit.',6000)}catch(e){}save();const jp=$('jobPop');if(jp)jp.style.display='none';open(b.id)}
function sell(b){const v=Math.round(b.spent*.7)+Math.floor(b.pend);if(!true)return;missionReward+=v;setW();sfx('cash');D.bz=D.bz.filter(x=>x!==b);sel=D.bz[0]?D.bz[0].id:null;ae('stat','biz_sell',1);jr('I sold '+b.name+'.');save()}
// ---- panel
const pop=document.createElement('div');pop.id='bizPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(480px,100%)"><h2>🏪 My businesses <button class="x" data-x>Close</button></h2><div id="bizBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#bizPop .jc{background:#1d2f2a;border-radius:10px;padding:10px;margin:8px 0;font-size:13px;line-height:1.45}#bizPop .jbar{height:8px;border-radius:5px;background:#0006;margin:5px 0;overflow:hidden}#bizPop .jbar i{display:block;height:100%;background:linear-gradient(90deg,#7fd49a,#ffd447)}#bizPop .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#bizPop button.on{background:#35664d}#bizPop button:disabled{opacity:.5}';document.head.appendChild(css);
const bar=(v,m)=>'<div class="jbar"><i style="width:'+cl(v/m*100,0,100)+'%"></i></div>';
const btn=(t,a,x,extra)=>'<button data-a="'+a+'"'+(x!==undefined?' data-k="'+x+'"':'')+(extra||'')+'>'+t+'</button>';
function render(){const body=$('bizBody'),cd=pop.querySelector('.popCard'),st=cd?cd.scrollTop:0;let h='<div style="font-size:12px;opacity:.85">Wallet: <b>'+fm(wallet())+'</b> · '+D.bz.length+' businesses'+(D.bz.length>1?' · chain bonus +'+Math.round((calc(D.bz[0]).ch-1)*100)+'% sales':'')+'</div>';
 if(D.bz.length)h+='<div class="row">'+D.bz.map(b=>'<button data-a="sel" data-k="'+esc(b.id)+'"'+(b.id===sel?' class="on"':'')+'>'+esc(b.name.slice(0,16))+(b.evt?' ❗':'')+'</button>').join('')+'</div>';
 const b=D.bz.find(x=>x.id===sel);
 if(!b){h+='<div class="jc"><b>Own a business</b><br>Walk up to a store, gas station, café or restaurant, open JOBS (E or Y) and choose <b>Buy</b>. You can buy the place you work at (10% off from the second rank). Then hire staff, upgrade it, set prices and collect the profit. Profit keeps building while the game is closed, up to a limit, so check back.</div>'}
 else{accrue(b);const c=calc(b),cap=c.net*capH(b),B=BASE(b),nx=th(b.lvl),pr=Math.max(0,Math.min(100,Math.round((b.earned-th(b.lvl-1))/(nx-th(b.lvl-1))*100)));
  h+='<div class="jc"><b>'+esc(b.name)+'</b> <span style="opacity:.75">· '+esc(b.base)+' · level '+b.lvl+'</span>'+bar(pr,100)+'<span style="font-size:12px;opacity:.85">'+'Next level at '+fm(nx)+' collected ('+fm(b.earned)+' so far). Levels never end, but each one takes longer.'+'</span>'
   +'<div style="margin-top:6px">⭐ Reputation: <b>'+Math.round(b.rep)+'</b> / 100'+bar(b.rep,100)+'</div>'
   +'<div style="font-size:12px">Sales '+fm(c.rev)+'/h · Wages '+fm(c.wage)+'/h · <b>Profit '+fm(c.net)+'/h</b>'+(Date.now()<b.mkt?' · 📣 campaign on':'')+(Date.now()<b.slow?' · 🔧 slowed':'')+'</div></div>';
  h+='<div class="jc"><b>Register</b>: '+fm(b.pend)+' of '+fm(cap)+bar(b.pend,cap||1)+'<div class="row">'+btn('💰 Collect '+fm(b.pend),'collect',undefined,b.pend<1?' disabled':'')+'</div>'+(b.pend>=cap-1&&cap>0?'<div style="font-size:12px;color:#ffd77a;margin-top:4px">The register is full. Profit stops building until you collect.</div>':'')+'</div>';
  if(b.evt){const e=EV[b.evt.i],cs=e.c(b,B);h+='<div class="jc" style="border:2px solid #ffd447"><b>'+e.t+'</b><br>'+e.d+'<div class="row">'+cs.map((x,i)=>btn(esc(x[0]),'evt',i)).join('')+'</div></div>'}
  h+='<div class="jc"><b>Prices</b><div class="row">'+[[1,'Low (more customers, builds reputation)'],[2,'Fair'],[3,'Premium (best with high reputation)']].map(([k,t])=>btn(t,'price',k,b.price===k?' class="on"':'')).join('')+'</div></div>';
  h+='<div class="jc"><b>Staff</b>: '+b.staff+' of '+maxStaff(b)+' <span style="opacity:.75">(each adds a little less than the last, costs '+fm(B*.18)+'/h)</span><div class="row">'+btn('➕ Hire · '+fm(hireCost(b)),'hire',undefined,b.staff>=maxStaff(b)?' disabled':'')+btn('➖ Let one go','fire',undefined,b.staff<1?' disabled':'')+'</div></div>';
  h+='<div class="jc"><b>Upgrades</b>'+UP.map(([k,t,d])=>{const lv=b.up[k],lock=k==='deliv'&&b.lvl<3,hold=lv>=upCap(b);return'<div style="margin-top:7px"><b>'+t+'</b> · level '+lv+'<br><span style="font-size:12px;opacity:.85">'+d+' (each level adds a little less)</span><div class="row">'+btn(lock?'🔒 Level 3 needed':hold?'🔒 Business level '+Math.ceil((lv+1-3)/2)+' needed':'⬆ Upgrade · '+fm(upCost(b,k)),'up',k,lock||hold?' disabled':'')+'</div></div>'}).join('')+'</div>';
  h+='<div class="jc"><b>Marketing</b><br><span style="font-size:12px;opacity:.85">A 6 hour campaign: +40% sales.</span><div class="row">'+btn('📣 Run a campaign · '+fm(B*4),'mkt',undefined,Date.now()<b.mkt?' disabled':'')+'</div></div>';
  h+='<div class="jc"><b>History</b>'+(b.log.length?b.log.map(x=>'<div style="font-size:12px;margin-top:3px">'+esc(x)+'</div>').join(''):'<br>Nothing yet.')+'<div class="row">'+btn('Sell this business · '+fm(b.spent*.7+b.pend),'sell')+'</div></div>'}
 const here=window.gcBizHere&&gcBizHere();if(here&&!D.bz.some(x=>x.id===here.id)&&D.bz.length<MAXB)h+='<div class="jc"><b>'+esc(here.name)+'</b> is right here and for sale: <b>'+fm(Math.round(PRICE[here.bk]*bizExtra()))+'</b><div class="row">'+btn('🏪 Buy it','buyhere')+'</div></div>';
 body.innerHTML=h;if(cd)cd.scrollTop=st}
function open(id){if(id)sel=id;render();pop.style.display='flex'}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const a=t.dataset.a,k=t.dataset.k,b=D.bz.find(x=>x.id===sel);
 if(a==='sel'){sel=k}else if(a==='buyhere'){buy(window.gcBizHere&&gcBizHere());return}else if(!b)return;
 else if(a==='collect')collect(b);
 else if(a==='price'){b.price=+k;save()}
 else if(a==='hire'){accrue(b);if(b.staff<maxStaff(b)&&spend(hireCost(b),b)){b.staff++;ae('stat','biz_hire',1);logb(b,'Hired a worker');save()}}
 else if(a==='fire'){if(b.staff>0){accrue(b);b.staff--;logb(b,'Let a worker go');save()}}
 else if(a==='up'){accrue(b);const c=upCost(b,k);if(b.up[k]<upCap(b)&&spend(c,b)){b.up[k]++;ae('stat','biz_up',1);ae('max','biz_upmax',b.up[k]);logb(b,'Upgraded '+k+' to level '+b.up[k]);save()}}
 else if(a==='mkt'){accrue(b);if(Date.now()>=b.mkt&&spend(BASE(b)*4,b)){b.mkt=Date.now()+6*HR;ae('stat','biz_mkt',1);logb(b,'Ran a marketing campaign');save()}}
 else if(a==='evt'){accrue(b);if(b.evt)doEvt(b,+k)}
 else if(a==='sell')sell(b);
 render()});
addEventListener('keydown',e=>{if(e.code==='Escape')pop.style.display='none'});
window.gcBiz=()=>open();window.gcBizBuy=buy;window.gcBizOwn=id=>D.bz.some(x=>x.id===id);
window.gcBizBtn=b=>{if(!b||!PRICE[b.bk])return'';if(D.bz.some(x=>x.id===b.id))return'<div class="jc">🏪 <b>You own this business.</b><div class="pg" style="margin-top:6px"><button data-a="bizopen">Open the manager</button></div></div>';return'<div class="jc"><b>Own it</b><br>Buy '+esc(b.name)+' for <b>'+fm(PRICE[b.bk])+'</b>, then hire staff, upgrade it and collect the profit.<div class="pg" style="margin-top:6px"><button data-a="bizbuy">🏪 Buy this business</button></div></div>'};
window.gcBizShift=(id,perfect)=>{const b=D.bz.find(x=>x.id===id);if(!b)return;accrue(b);b.rep=cl(b.rep+(perfect?6:3),0,100);logb(b,'You worked a shift here'+(perfect?' (perfect)':''));save();sy('🏪 Your hands-on shift at your own business raised its reputation.')};
// every second: add up profit, tell the player when a register is full, and reload when the account changes
setInterval(()=>{try{if(key()!==ck)load();if(typeof paused!=='undefined'&&paused&&pop.style.display!=='flex')return;for(const b of D.bz){accrue(b);const cap=calc(b).net*capH(b);if(cap>0&&b.pend>=cap-1){if(!full[b.id]){full[b.id]=1;sy('🏪 The register at '+b.name+' is full. Collect it in Phone > My business.')}}else full[b.id]=0}
 rc++;if(pop.style.display==='flex'&&rc%4===0)render();if(rc%30===0)save()}catch(e){}},1000);
addEventListener('pagehide',()=>{try{for(const b of D.bz)accrue(b);save()}catch(e){}});
load();
})();
;

// #### 54-gps.js
// ================= v116 GPS: Phone > GPS takes you to the nearest church, store, gas station, your house or your Home point =================
// It looks first at the map around you, then asks the map server for a wider area (about 10 km). A blue beacon stands at the place, an arrow and distance sit at the top of the screen
// (the arrow follows where the camera faces, on foot or in a vehicle), a blue dot shows on the minimap, and it switches off when you arrive. Far away? Tap Travel to jump there.
// Tuning: KINDS (arrival distance), STORE (which map places count as a store), WQ (the wide search), SPEED (for the time estimate).
(()=>{
const $=id=>document.getElementById(id);
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const sy=t=>{try{say(t)}catch(e){}},ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KINDS={church:{r:14,nm:'Church'},store:{r:18,nm:'Store'},gas:{r:20,nm:'Gas station'},house:{r:20,nm:'Your house'},home:{r:20,nm:'Home'},hosp:{r:22,nm:'Hospital or clinic'},bank:{r:18,nm:'Bank'},school:{r:22,nm:'School'},post:{r:16,nm:'Post office'},air:{r:45,nm:'Airport'},cross:{r:60,nm:'Border crossing'},fav:{r:20,nm:'Saved place'},name:{r:20,nm:'Place'}};
const BK={store:['groc','conv','shop','mall','hard','pharm'],gas:['fuel'],hosp:['hosp','clin'],bank:['bank'],school:['school','univ'],post:['post'],air:['air']}; // v125: which map building kinds count for each GPS choice
const FARK=['air']; // wider search for these (airports are far apart)
const STORE=['groc','conv','shop','mall','hard','pharm'];
const WQ={church:'nwr["amenity"="place_of_worship"]["religion"="christian"];nwr["building"="church"]',gas:'nwr["amenity"="fuel"]',hosp:'nwr["amenity"~"^(hospital|clinic)$"]',bank:'nwr["amenity"="bank"]',school:'nwr["amenity"~"^(school|college|university)$"]',post:'nwr["amenity"="post_office"]',air:'nwr["aeroway"~"^(aerodrome|terminal)$"]',store:'nwr["shop"~"^(supermarket|convenience|general|department_store|mall|variety_store)$"]'};
let dest=null,beam=null,busy=false,tk=0,qtxt='';
const pos=()=>(typeof drv!=='undefined'&&drv&&drv.g)?drv.g.position:P.position;
const xz=d=>({x:lx(d.lon),z:lz(d.lat)});
const dist=d=>{const q=xz(d),p=pos();return Math.hypot(q.x-p.x,q.z-p.z)};
const fmtD=m=>gcDist(m,5);
function eta(m){const v=(typeof drv!=='undefined'&&drv)?Math.max(8,Math.abs(drv.v||0)):4.5,s=m/v;return s<60?'under a minute':s<5400?'about '+Math.round(s/60)+' min':'about '+(s/3600).toFixed(1)+' h'}
// ---- finding places
function findLocal(k){const p0=pos();let best=null,bd=1e12;
 if(k==='church')chunks.forEach(c=>(c.churches||[]).forEach(p=>{const x=p.doorX!==undefined?p.doorX+p.outX*2.2:p.x,z=p.doorZ!==undefined?p.doorZ+p.outZ*2.2:p.z;if(x===undefined)return;const d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:p.name||'Local church'}}}));
 else chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.x0===undefined||!(BK[k]||[]).includes(p.bk))continue;const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:p.nm||(typeof BZ!=='undefined'&&BZ[p.bk]?BZ[p.bk][0]:KINDS[k].nm)}}}});
 if(k==='air')chunks.forEach(c=>(c.airports||[]).forEach(a=>{const x=(a.x1+a.x2)/2,z=(a.z1+a.z2)/2,d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:'Airport runway'}}}));
 if(!best)return null;const ll=toLL(best.x,best.z);return{lat:ll[0],lon:ll[1],name:best.name}}
// v125: search by name (the maps already loaded first, then one wider request)
const cleanName=t=>String(t||'').replace(/[^\p{L}\p{N} '\-&]/gu,' ').replace(/\s+/g,' ').trim().slice(0,40);
function findLocalName(t){const p0=pos(),re=t.toLowerCase();let best=null,bd=1e12;
 chunks.forEach(ch=>{for(const p of ch.polys||[]){if(p.x0===undefined||!p.nm||p.nm.toLowerCase().indexOf(re)<0)continue;const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,d=Math.hypot(x-p0.x,z-p0.z);if(d<bd){bd=d;best={x,z,name:p.nm}}}
  for(const p of ch.churches||[]){if(!p.name||p.name.toLowerCase().indexOf(re)<0||p.x===undefined)continue;const d=Math.hypot(p.x-p0.x,p.z-p0.z);if(d<bd){bd=d;best={x:p.x,z:p.z,name:p.name}}}});
 if(!best)return null;const ll=toLL(best.x,best.z);return{lat:ll[0],lon:ll[1],name:best.name}}
// v125: saved favorite places (up to 8), kept per account or guest and synced with the cloud save
const FK=()=>'gc_gpsfav_'+uid();
function favs(){try{const v=JSON.parse(localStorage.getItem(FK()));return Array.isArray(v)?v.filter(x=>x&&isFinite(x.lat)&&isFinite(x.lon)&&x.name).slice(0,8):[]}catch(e){return[]}}
function saveFavs(a){try{localStorage.setItem(FK(),JSON.stringify(a.slice(0,8)));if(window.gcCloudSave)window.gcCloudSave()}catch(e){}try{if(window.cpDirty)window.cpDirty()}catch(e){}}
// ---- v155: wide search. It keeps growing the search area (ring after ring of map tiles, then very big areas) until the place is found.
// Tuning: RINGS (how many tile rings per kind, each ring is about 10 km wider), FAR (big-area steps in degrees, 1 degree is about 111 km).
let runId=0;
const RD=Math.PI/180;
const hav=(la1,lo1,la2,lo2)=>{const a=Math.sin((la2-la1)*RD/2)**2+Math.cos(la1*RD)*Math.cos(la2*RD)*Math.sin((lo2-lo1)*RD/2)**2;return 12742000*Math.asin(Math.min(1,Math.sqrt(a)))};
const RINGS={church:3,store:3,gas:3,bank:3,school:3,post:3,hosp:3,air:1,name:3};
const FAR=[.5,1.2,3,6];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let proxyOff=0; // v166: when our own proxy answered 502, skip it for a minute instead of waiting for it on every tile
async function qNear(q){ // small area: our proxy first (unless it just failed), then the browser-direct mirror pool
 if(performance.now()>proxyOff){try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),12000);try{const r=await fetch('/.netlify/functions/overpass',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q}),signal:ac.signal});if(r.ok){const j=await r.json();if(Array.isArray(j.elements))return j.elements}else if(r.status>=500||r.status===429)proxyOff=performance.now()+60000}finally{clearTimeout(to)}}catch(e){proxyOff=performance.now()+60000}}
 if(typeof directFetch==='function'){try{return await directFetch(q,12000)}catch(e){}}
 return null}
async function qFar(q){ // big area: the proxy only allows small areas, so use the mirror pool with more time
 if(typeof directFetch==='function'){try{return await directFetch(q,25000)}catch(e){}}
 return null}
// v166: backup when every Overpass mirror is busy: Nominatim (the OpenStreetMap search service) is separate infrastructure. It finds places by type or name inside a box.
const NOMT={church:['church'],store:['supermarket','convenience store'],gas:['gas station'],hosp:['hospital'],bank:['bank'],school:['school'],post:['post office'],air:['airport']};
let nomLast=0;
async function qNom(term,la,lo,h,hl){
 const w=Math.max(0,1100-(performance.now()-nomLast));if(w)await sleep(w);nomLast=performance.now();
 const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15000);
 try{const vb=[lo-hl,la+h,lo+hl,la-h].map(v=>v.toFixed(5)).join(',');
  const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&bounded=1&viewbox='+vb+'&q='+encodeURIComponent(term),{signal:ac.signal,headers:{'Accept':'application/json'}});
  if(!r.ok)return null;const j=await r.json();if(!Array.isArray(j))return null;
  return j.map(x=>({lat:+x.lat,lon:+x.lon,tags:{name:x.name||String(x.display_name||'').split(',')[0]||term}})).filter(x=>isFinite(x.lat)&&isFinite(x.lon))}
 catch(e){return null}finally{clearTimeout(to)}}
// opt: {body: overpass filter text, nameOf(el), rings, far:[degrees], prog(text)}  ->  {r: place or null, reach: meters searched, cancelled, offline}
async function wideSearch(opt){
 const my=++runId,p0=pos(),c=toLL(p0.x,p0.z),la0=c[0],lo0=c[1],cs=Math.max(.2,Math.cos(la0*RD));
 const sLat=.09,sLon=Math.min(.099,.09/cs),tileM=Math.min(sLat*111320,sLon*111320*cs);
 let best=null,okc=0,reach=0;
 const consider=els=>{for(const el of els){const la=el.lat!==undefined?el.lat:el.center&&el.center.lat,lo=el.lon!==undefined?el.lon:el.center&&el.center.lon;if(la===undefined||lo===undefined)continue;const d=hav(la0,lo0,la,lo);if(!best||d<best.d)best={lat:la,lon:lo,name:opt.nameOf(el),d}}};
 const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const box=(la,lo,hl,ho)=>[cl(la-hl,-84,84),cl(lo-ho,-180,180),cl(la+hl,-84,84),cl(lo+ho,-180,180)].map(v=>v.toFixed(6)).join(',');
 const mk=(bx,t,lim)=>'[out:json][timeout:'+t+'][bbox:'+bx+'];('+opt.body+');out center '+lim+';';
 const rings=opt.rings===undefined?3:opt.rings;
 for(let r=0;r<=rings;r++){
  const tiles=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))===r){const la=la0+i*sLat,lo=lo0+j*sLon;if(Math.abs(la)>84||lo<-179.9||lo>179.9)continue;tiles.push([la,lo,i*i+j*j])}
  tiles.sort((a,b)=>a[2]-b[2]);
  if(opt.prog)opt.prog('🔎 '+opt.label+' · searching within '+fmtD((r+.5)*tileM)+'…');
  let idx=0;const worker=async()=>{while(idx<tiles.length){if(my!==runId)return;const t=tiles[idx++],q=mk(box(t[0],t[1],sLat/2,sLon/2),10,400);let els=await qNear(q);if(!els&&my===runId){await sleep(500);els=await qNear(q)}if(els){okc++;consider(els)}}};
  await Promise.all([worker(),worker()]);
  if(my!==runId)return{cancelled:true};
  reach=(r+.5)*tileM;
  if(best&&best.d<=reach)return{r:best,reach}; // nothing in a bigger ring can be closer than this
  if(r===0&&okc===0&&opt.nom&&opt.nom.length){ // every mirror failed for the closest tiles: try the backup search service right away
   for(const h of [.1,.5,2]){if(opt.prog)opt.prog('🔎 '+opt.label+' · map servers are busy, trying a backup search…');let any=false;
    for(const t of opt.nom){const els=await qNom(t,la0,lo0,h,h/cs);if(my!==runId)return{cancelled:true};if(els){any=true;consider(els)}}
    if(any){okc++;reach=h*111320;if(best)return{r:best,reach}}}
  }
 }
 if(!opt.noFar){
  for(const h of (opt.far||FAR)){
   if(opt.prog)opt.prog('🔎 '+opt.label+' · still looking, now within about '+fmtD(h*111320)+'…');
   const els=await qFar(mk(box(la0,lo0,h,h/cs),25,300));if(my!==runId)return{cancelled:true};
   if(els){okc++;consider(els);reach=h*111320;if(best)break}
  }
 }
 if(best)return{r:best,reach};
 return okc?{r:null,reach}:{r:null,reach,offline:true};
}

function houseList(){const o=[];try{const h=JSON.parse(localStorage.getItem('gc_houses_'+uid())||'{}')||{};for(const k in h){const[a,b]=k.split(',').map(Number);if(isFinite(a)&&isFinite(b))o.push({lat:a/20000,lon:b/20000,name:'Your house'})}}catch(e){}return o}
function homePt(){try{const v=JSON.parse(localStorage.getItem('gc_home_'+uid()));if(Array.isArray(v)&&isFinite(v[0])&&isFinite(v[1]))return{lat:v[0],lon:v[1],name:'Home'}}catch(e){}return null}
const hav2=d=>{const p0=pos(),c=toLL(p0.x,p0.z);return hav(c[0],c[1],d.lat,d.lon)};
const nearest=l=>l.reduce((b,x)=>(!b||dist(x)<dist(b))?x:b,null);
// ---- guidance
const hud=document.createElement('div');hud.id='gpsHud';hud.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 46px);z-index:6;background:#101820e6;border:2px solid #2cf;border-radius:12px;padding:6px 10px;color:#fff;font:700 13px system-ui;align-items:center;gap:9px;max-width:min(360px,92vw)';
hud.innerHTML='<svg id="gpsArr" width="38" height="38" viewBox="0 0 40 40" style="flex:none"><path d="M20 3 L34 35 L20 28 L6 35 Z" fill="#2cf" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><div style="min-width:0;flex:1"><div id="gpsNm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></div><div id="gpsDs" style="font-weight:600;font-size:12px;opacity:.9"></div></div><button id="gpsTv" style="display:none;padding:6px 8px;font-weight:800">Travel</button><button id="gpsFv" title="Save this place" style="padding:6px 8px;font-weight:800">⭐</button><button id="gpsX" style="padding:6px 9px;font-weight:800">✕</button>';
document.body.appendChild(hud);
function makeBeam(){beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,90,10),new THREE.MeshBasicMaterial({color:0x33ccff,transparent:true,opacity:.4,depthWrite:false,fog:false}));sc.add(beam)}
const DK=()=>'gc_gpsdest_'+uid();
function stop(){dest=null;try{localStorage.removeItem(DK())}catch(e){}hud.style.display='none';if(beam){sc.remove(beam);beam.geometry.dispose();beam.material.dispose();beam=null}}
function go(d,k,quiet){dest={lat:d.lat,lon:d.lon,name:d.name,r:KINDS[k].r,k};try{localStorage.setItem(DK(),JSON.stringify({lat:d.lat,lon:d.lon,name:d.name,k}))}catch(e){}if(!beam)makeBeam();if(!quiet){ae('stat','gps_uses',1);sy('🧭 GPS on: '+d.name+' · '+fmtD(dist(dest)))}}
// v155: a trip in progress comes back after a reload
setTimeout(()=>{try{if(dest)return;const v=JSON.parse(localStorage.getItem(DK()));if(v&&isFinite(v.lat)&&isFinite(v.lon)&&v.name&&KINDS[v.k]){go(v,v.k,true);sy('🧭 GPS picked up where you left off: '+v.name)}}catch(e){}},4000);
hud.querySelector('#gpsX').onclick=()=>{stop();sy('GPS off')};
hud.querySelector('#gpsFv').onclick=()=>{if(!dest)return;const a=favs();if(a.some(f=>Math.abs(f.lat-dest.lat)<1e-4&&Math.abs(f.lon-dest.lon)<1e-4)){sy('Already saved');return}if(a.length>=8){sy('You can save up to 8 places. Remove one in Phone > GPS.');return}a.push({lat:dest.lat,lon:dest.lon,name:dest.name});saveFavs(a);ae('stat','gps_fav',1);sy('⭐ Saved '+dest.name)};
hud.querySelector('#gpsTv').onclick=()=>{if(!dest)return;if(true){const d=dest;try{teleport(d.lat,d.lon)}catch(e){}}};
const d3=new THREE.Vector3();
const compass=(dx,dz)=>['N','NE','E','SE','S','SW','W','NW'][Math.round((Math.atan2(dx,-dz)/RD+360)%360/45)%8]; // v155: which way, in plain words (north is up the map)
setInterval(()=>{try{if(!dest){return}if(window.HIN){hud.style.display='none';return}hud.style.display='flex';const q=xz(dest),p=pos(),d=Math.hypot(q.x-p.x,q.z-p.z);
 if(beam){const FARD=480;if(d<=FARD){const k=Math.max(1,d/160);beam.scale.set(k,k,k);beam.position.set(q.x,(typeof gH==='function'?gH(q.x,q.z):0)+45*k,q.z)}else{const k=FARD/110,ux=(q.x-p.x)/d,uz=(q.z-p.z)/d;beam.scale.set(k,k*1.6,k);beam.position.set(p.x+ux*FARD,(p.y||0)+45*k*1.6,p.z+uz*FARD)}} // v155: far away it is a tall pillar in the right direction
 cam.getWorldDirection(d3);const h=Math.atan2(d3.x,d3.z),dx=q.x-p.x,dz=q.z-p.z,f=dx*Math.sin(h)+dz*Math.cos(h),r=-dx*Math.cos(h)+dz*Math.sin(h),a=Math.atan2(r,f);
 const ar=$('gpsArr');if(ar)ar.style.transform='rotate('+a+'rad)';
 if(d<dest.r){const n=dest.name;stop();ae('stat','gps_arrive',1);try{banner('YOU HAVE ARRIVED',n,3500)}catch(e){}return}
 if((tk++%3)===0){$('gpsNm').textContent='🧭 '+dest.name;$('gpsDs').textContent=fmtD(d)+' '+compass(dx,dz)+' · '+eta(d);$('gpsTv').style.display=d>3000?'block':'none'}}catch(e){}},150);
window.gcGpsXZ=()=>dest&&!window.HIN?xz(dest):null;
// ---- panel
const pop=document.createElement('div');pop.id='gpsPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(420px,100%)"><h2>🧭 GPS <button class="x" data-x>Close</button></h2><div id="gpsBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#gpsPop button.g{display:block;width:100%;text-align:left;margin-top:8px;padding:13px;font:800 15px system-ui;border-radius:10px;border:2px solid #fff;background:#1b4f7a;color:#fff}#gpsPop button.g small{display:block;font-weight:500;opacity:.85;font-size:12px;margin-top:2px}#gpsPop button.g.off{opacity:.55}#gpsPop .sq{display:flex;gap:6px;margin-top:10px}#gpsPop .sq input{flex:1;min-width:0;padding:10px;border-radius:8px;border:2px solid #8fb4d1;background:#0f1a24;color:#fff;font:600 14px system-ui}#gpsPop .sq button{padding:10px 12px;border-radius:8px;border:2px solid #fff;background:#2a6a3a;color:#fff;font:800 14px system-ui}#gpsPop .fr{display:flex;gap:6px;align-items:stretch}#gpsPop .fr button.g{flex:1}#gpsPop .fr button.rm{margin-top:8px;padding:0 12px;border-radius:10px;border:2px solid #fff;background:#6a2a2a;color:#fff;font:800 14px system-ui}#gpsPop h3{margin:12px 0 0;font:800 13px system-ui;color:#ffd77a}#gpsPop .jc{background:#1d2f2a;border-radius:10px;padding:10px;margin:8px 0;font-size:13px}';document.head.appendChild(css);
function favHtml(){const a=favs();if(!a.length)return'<div style="font-size:12px;opacity:.7;margin-top:10px">⭐ Tap the star on the GPS card to save a place here.</div>';return'<h3>⭐ Saved places</h3>'+a.map((f,i)=>'<div class="fr"><button class="g" data-k="fav:'+i+'">⭐ '+esc(f.name)+'<small>'+fmtD(dist(f))+' away</small></button><button class="rm" data-k="rm:'+i+'" title="Remove">✕</button></div>').join('')}
function render(msg){const hs=houseList(),hm=homePt();const B=(k,t,sub,off)=>'<button class="g'+(off?' off':'')+'" data-k="'+k+'">'+t+(sub?'<small>'+sub+'</small>':'')+'</button>';
 $('gpsBody').innerHTML='<div style="font-size:12px;opacity:.85">Pick a place. It searches farther and farther until it finds it. A blue arrow, a distance and a beacon will guide you, and a blue dot shows on the minimap.</div>'+(dest?'<div class="jc">Going to <b>'+esc(dest.name)+'</b> · '+fmtD(dist(dest))+'</div>':'')+(msg?'<div class="jc">'+esc(msg)+'</div>':'')
 +B('church','⛪ Nearest church')+B('store','🛒 Nearest store','Grocery, convenience, shops and malls')+B('gas','⛽ Nearest gas station')+B('hosp','🏥 Nearest hospital or clinic')+B('bank','🏦 Nearest bank')+B('school','🏫 Nearest school')+B('post','📮 Nearest post office')+B('air','✈️ Nearest airport','Searches as far as it takes')+B('cross','📍 Border crossings','Smuggling: find a crossing and see its risk')
 +'<div class="sq"><input id="gpsQ" maxlength="40" placeholder="Search a place by name" value="'+esc(qtxt)+'"><button data-k="find">Search</button></div>'+favHtml()
 +B('house','🏠 My house',hs.length?(hs.length>1?'Nearest of your '+hs.length+' houses':'You own 1 house'):'You do not own a house yet',!hs.length&&!hm)+(hm?B('home','📍 Home point','The spot you set with Phone > Set home here'):'')+(dest?B('stop','⛔ Stop GPS'):'')+(busy?B('cancel','✖ Cancel search','It keeps looking farther and farther until it finds one'):'')}
function open(){render();pop.style.display='flex'}
pop.addEventListener('input',e=>{if(e.target.id==='gpsQ')qtxt=e.target.value});
pop.addEventListener('keydown',e=>{if(e.target.id==='gpsQ'&&e.key==='Enter'){const b=pop.querySelector('[data-k="find"]');if(b)b.click()}});
pop.addEventListener('click',async e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
 if(k==='cancel'){runId++;busy=false;render('Search cancelled.');return}
 if(busy)return;
 if(k.startsWith('fav:')){const f=favs()[+k.slice(4)];if(f){go(f,'fav');pop.style.display='none'}return}
 if(k.startsWith('rm:')){const a=favs();a.splice(+k.slice(3),1);saveFavs(a);render('Removed from saved places.');return}
 if(k==='find'){const t=cleanName((pop.querySelector('#gpsQ')||{}).value);qtxt=t;if(t.length<2){render('Type at least 2 letters of a name.');return}busy=true;render('🔎 Searching for "'+t+'"…');let res=null;try{let r=findLocalName(t);if(!r){res=await wideSearch({body:'nwr["name"~"'+t+'",i]',nameOf:el=>(el.tags&&el.tags.name)||t,rings:RINGS.name,far:[.5,1.2],label:'"'+t+'"',prog:render,nom:[t]});if(res.cancelled)return;if(res.offline){render('Could not reach the map server to search. Check your connection and try again.');return}r=res.r}
  if(!r){render('Nothing named "'+t+'" found within about '+fmtD(res?res.reach:10000)+'. Try another spelling or a different part of the name.');return}ae('stat','gps_name',1);go(r,'name');pop.style.display='none'}finally{if(!(res&&res.cancelled))busy=false}return}
 if(k==='stop'){stop();render('GPS is off.');return}
 if(k==='cross'){pop.style.display='none';if(window.gcSmugCross)gcSmugCross();return}
 if(k==='house'){const hs=houseList();if(hs.length){go(nearest(hs),'house');pop.style.display='none';return}const hm=homePt();if(hm){go(hm,'home');pop.style.display='none';return}render('You do not own a house yet and no Home point is set. Buy a house, or use Phone > Set home here.');return}
 if(k==='home'){const hm=homePt();if(hm){go(hm,'home');pop.style.display='none'}return}
 if(!KINDS[k]||!WQ[k])return;
 busy=true;render('🔎 Looking for the nearest '+KINDS[k].nm.toLowerCase()+'…');let res=null;try{let r=findLocal(k);
  if(!r||dist(r)>1500){ // nothing close on the loaded map (or only something far): ask the wider map and keep whichever is nearer
   res=await wideSearch({body:WQ[k],nameOf:el=>(el.tags&&el.tags.name)||KINDS[k].nm,rings:RINGS[k],label:KINDS[k].nm,prog:render,noFar:!!r,nom:NOMT[k]});
   if(res.cancelled)return;
   if(res.r&&(!r||hav2(res.r)<hav2(r)))r=res.r;
   else if(!r&&res.offline){render('Could not reach the map server to search. Check your connection and try again.');return}}
  if(!r){render('No '+KINDS[k].nm.toLowerCase()+' found within about '+fmtD(res?res.reach:10000)+'. That is a long way from anything. Try again after moving, or use Travel in the menu.');return}go(r,k);pop.style.display='none'}finally{if(!(res&&res.cancelled))busy=false}});
addEventListener('keydown',e=>{if(e.code==='Escape')pop.style.display='none'});
window.gcGps=open;window.gcGpsStop=stop;window.gcGpsTo=(la,lo,nm)=>{go({lat:la,lon:lo,name:nm},'cross')};
})();
;
