// ================= v98 PHOTO CHALLENGES: photos taken in photo mode count toward 8 scenes; the Journal lists pastimes =================
(function(){
const C=[['sunrise','🌅 Sunrise','5:00 to 7:30 AM'],['golden','🌇 Golden hour','5:00 to 7:30 PM'],['stars','🌌 Starry night','after 9 PM, not cloudy'],['storm','⛈️ Storm','rain or a thunderstorm'],['snow','❄️ Snowy day','while it snows'],['fog','🌫️ Foggy morning','in thick fog'],['road','🚗 On the road','from a car, bike or jet ski'],['sky','✈️ From the sky','while flying a plane'],['wonder','🏛️ At a wonder','within 400 m of one of the seven wonders'],['crowd','👥 With people','a person within 8 m'],['animal','🦌 Wildlife','an animal in front of you within 30 m']];
const key=()=>'gc_photos_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest'),ld=()=>{try{return JSON.parse(localStorage.getItem(key()))||{}}catch(e){return{}}};
window.gcPhotoTag=()=>{const w=typeof wxCur!=='undefined'?wxCur:{},d=typeof drv!=='undefined'&&drv,t=typeof tod!=='undefined'?tod:12,hit=[];
 if(t>=5&&t<7.5)hit.push('sunrise');if(t>=17&&t<19.5)hit.push('golden');if((t>=21||t<4)&&(w.cloud||0)<.5)hit.push('stars');if((w.storm||0)>.2||(w.rain||0)>.4)hit.push('storm');if((w.snow||0)>.2)hit.push('snow');if((w.fog||0)>.3)hit.push('fog');
 if(d&&d.t!=='plane')hit.push('road');if(d&&d.t==='plane')hit.push('sky');
 try{const p=P.position;if((window.SEVEN_WONDERS||[]).some(w=>Math.hypot(lx(w[2])-p.x,lz(w[1])-p.z)<400))hit.push('wonder')}catch(e){}
 try{const p=P.position;if(window.gcNPC&&gcNPC.peds.some(n=>n.m&&Math.hypot(n.m.position.x-p.x,n.m.position.z-p.z)<8))hit.push('crowd')}catch(e){}
 try{if(window.gcWildNear&&gcWildNear(30))hit.push('animal')}catch(e){}
 if(!hit.length)return;
 const m=ld(),fresh=hit.filter(k=>!m[k]);hit.forEach(k=>m[k]=(m[k]||0)+1);try{localStorage.setItem(key(),JSON.stringify(m))}catch(e){}
 try{achEvent('max','photo_types',Object.keys(m).length)}catch(e){}
 if(fresh.length){const n=C.find(c=>c[0]===fresh[0])[1];try{say('📸 Photo challenge done: '+n+'! ('+Object.keys(m).length+' of '+C.length+')')}catch(e){}}};
window.gcPhotoLog=()=>{const m=ld();let p=document.getElementById('phChPop');if(!p){p=document.createElement('div');p.id='phChPop';p.style.cssText='position:fixed;inset:0;z-index:9;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';p.onclick=e=>{if(e.target===p||e.target.tagName==='BUTTON')p.style.display='none'};document.body.appendChild(p)}
 p.innerHTML='<div style="background:#1b2530;color:#fff;border:2px solid #fff;border-radius:12px;max-width:520px;width:92%;max-height:80vh;overflow:auto;padding:14px 16px"><h2 style="margin:0">📸 Photo challenges ('+Object.keys(m).length+'/'+C.length+')</h2><p style="font-size:13px;opacity:.85">Take a photo in photo mode while the scene matches. Every challenge you finish is saved.</p>'+C.map(c=>'<div style="margin:6px 0;font-size:14px">'+(m[c[0]]?'✅ ':'▫️ ')+'<b>'+c[1]+'</b> <span style="opacity:.75">'+c[2]+(m[c[0]]>1?' ×'+m[c[0]]:'')+'</span></div>').join('')+'<button style="margin-top:8px;padding:10px 16px;font-weight:800">Close</button></div>';p.style.display='flex'};
})();
