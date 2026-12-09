// ================= v92 STARGAZING: at night, outdoors, watch the stars for 15 seconds =================
(function(){let ov=null,tm=0;
window.gcStars=()=>{try{if(ov)return;if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){say('Stand outside on foot to stargaze.');return}
 if(!(tod>=20.5||tod<4.5)){say('Wait until night to stargaze (after 8:30 PM).');return}
 if(typeof wxCur!=='undefined'&&wxCur&&(wxCur.rain>.1||(wxCur.cloud||0)>.6)){say('Too cloudy to see the stars tonight.');return}
 ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:8;background:#050a1c;color:#fff;font:700 16px sans-serif;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12vh;opacity:0;transition:opacity 1.2s';
 const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';ov.appendChild(cv);const c=cv.getContext('2d'),S=[];for(let i=0;i<160;i++)S.push([Math.random()*cv.width,Math.random()*cv.height,Math.random()*1.6+.4,Math.random()*6]);
 const tx=document.createElement('div');tx.style.cssText='position:relative;text-align:center;text-shadow:0 0 6px #000';tx.textContent='🌠 Stargazing... tap to stop';ov.appendChild(tx);document.body.appendChild(ov);requestAnimationFrame(()=>ov.style.opacity='1');
 let t0=performance.now(),done=false;const end=ok=>{if(done)return;done=true;clearInterval(tm);ov.style.opacity='0';setTimeout(()=>{ov&&ov.remove();ov=null},1200);if(ok){try{achEvent('stat','stargazes',1);gcLeisure(10)}catch(e){}say('🌠 \"The heavens declare the glory of God.\" Psalm 19:1 (+10 energy)')}};
 ov.onclick=()=>end(false);tm=setInterval(()=>{const e=(performance.now()-t0)/1000;c.clearRect(0,0,cv.width,cv.height);for(const s of S){c.globalAlpha=.5+.5*Math.sin(e*1.5+s[3]);c.fillStyle='#fff';c.beginPath();c.arc(s[0],s[1],s[2],0,6.3);c.fill()}if(e>=15)end(true)},60)}catch(e){}};
})();
