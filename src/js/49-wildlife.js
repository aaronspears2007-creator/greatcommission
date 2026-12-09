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
