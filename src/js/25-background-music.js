// ================= BACKGROUND MUSIC (v33) =================
// Put your music in the music/ folder and list the file names in MUSIC. Several tracks play one after another and loop;
// v37 ducking: the music dips while NPCs talk or the mission desk is open (see duck in vol()). A single long file just loops. It streams (never fully loaded into memory), starts after your first tap, pauses when the tab is hidden,
// and starts a long file at a random spot so it isn't always the same opening. Menu > Music (on/off) and Music volume (cycles about 7/16/30%, soft fade-in).
(()=>{
const MUSIC=['music/chill-piano.mp3'];
const LEVELS=[.035,.08,.16];let on=true,lv=0,a=null,idx=0,failed=0,started=false,first=true,fade=0,duck=1;
try{on=localStorage.getItem('gc_music')!=='off';{const q=parseInt(localStorage.getItem('gc_musicvol'),10);if(q>=0&&q<=2)lv=q}}catch(e){}
const labels=()=>{const m=document.querySelector('[data-a=music]'),v=document.querySelector('[data-a=musicvol]');if(m)m.textContent=on?'🎵 Music: ON':'🎶 Music: OFF';if(v)v.textContent='🔉 Music volume: '+['LOW','MEDIUM','HIGH'][lv]};
function vol(){if(a)a.volume=Math.min(1,LEVELS[lv]*(window.HIN?.6:1)*fade*duck)}
// v37: music ducks to about 30% while an NPC speaks (a quoted line in the message box) or the mission desk is open, then eases back
setInterval(()=>{const m=document.getElementById('msg'),pn=document.getElementById('missionPanel'),talk=!!(m&&/[\u201C\u201D"]/.test(m.textContent||''))||!!(pn&&pn.style.display==='block'),tg=talk?.3:1;if(Math.abs(duck-tg)>.01){duck+=(tg-duck)*.3;vol()}},100);
setInterval(()=>{if(fade<1){fade=Math.min(1,fade+.04);vol()}},120);
function load(){a=new Audio();a.preload='auto';a.loop=MUSIC.length===1;vol();
 a.addEventListener('playing',()=>{if(fade>=1&&a.currentTime<1){fade=0;vol()}});
 a.addEventListener('ended',()=>{idx=(idx+1)%MUSIC.length;a.src=MUSIC[idx];play()});
 a.addEventListener('loadedmetadata',()=>{if(first&&a.duration>600){first=false;try{a.currentTime=Math.random()*(a.duration-300)}catch(e){}}});
 a.addEventListener('error',()=>{failed++;if(failed>=MUSIC.length){on=false;try{console.warn('[music] could not load',MUSIC)}catch(e){}return}idx=(idx+1)%MUSIC.length;a.src=MUSIC[idx];play()});
 a.src=MUSIC[0]}
function play(){if(!on||!a)return;const p=a.play();if(p&&p.catch)p.catch(()=>{started=false})}
function start(){if(started||!on||!MUSIC.length)return;started=true;if(!a)load();play()}
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,start,{passive:true}));
document.addEventListener('visibilitychange',()=>{if(!a)return;if(document.hidden)a.pause();else if(on&&started)play()});
window.gcMusicToggle=()=>{on=!on;try{localStorage.setItem('gc_music',on?'on':'off')}catch(e){}if(on){failed=0;started=false;start()}else if(a)a.pause();labels()};
window.gcMusicVol=()=>{lv=(lv+1)%3;try{localStorage.setItem('gc_musicvol',String(lv))}catch(e){}vol();labels()};
setInterval(vol,1000);labels();
})();
