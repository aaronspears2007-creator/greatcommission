// ================= v165 RANDOM EVENTS: one category and one director that keeps surprises rare =================
// MENU > Random Events holds every setting for the surprises in the world: natural disasters (earthquake, tornado, wildfire, blizzard), stranded drivers, hitchhikers and breakdowns on your own vehicle.
// All of them now ask this director first: window.gcEvents.can(kind) says whether one is allowed right now, and gcEvents.used(kind) counts it once it really starts.
// Frequency (saved as gc_evfreq): RARE (default) = nothing in the first 4 minutes, then at most 1 event every 8 minutes, 4 a session and 1 disaster a session; NORMAL = first after 2 min, 1 every 4 min, 8 a session, 2 disasters; OFF = none.
// A "session" is one time the game is open. Kinds: 'disaster', 'stranded', 'hitch', 'breakdown'. (Running out of gas is not random, so it is not limited.) Disasters other players start near you still happen.
(()=>{
const sy=t=>{try{say(t)}catch(e){}};
const MODES=['off','rare','normal'],LBL={off:'OFF',rare:'RARE',normal:'NORMAL'};
const CFG={off:{tot:0,dis:0,gap:0,first:0},rare:{tot:4,dis:1,gap:480,first:240},normal:{tot:8,dis:2,gap:240,first:120}};
let mode='rare';try{const m=localStorage.getItem('gc_evfreq');if(CFG[m])mode=m}catch(e){}
const S={n:0,dis:0,last:0,t0:Date.now()/1000};
const secs=()=>Date.now()/1000;
function can(kind){const c=CFG[mode];if(!c.tot)return false;if(secs()-S.t0<c.first)return false;if(S.n>=c.tot)return false;if(kind==='disaster'&&S.dis>=c.dis)return false;if(S.last&&secs()-S.last<c.gap)return false;return true}
function used(kind){S.n++;if(kind==='disaster')S.dis++;S.last=secs();paint()}
window.gcEvents={can,used,mode:()=>mode,left:()=>Math.max(0,CFG[mode].tot-S.n)};
// ---------- the menu group ----------
const anchor=document.querySelector('[data-d=toggle]'),wg=anchor&&anchor.closest('.mg');
let fb=null,sb=null;
function paint(){if(fb)fb.textContent='\uD83C\uDFB2 Random events: '+LBL[mode];if(sb){const c=CFG[mode];sb.textContent=c.tot?'\uD83D\uDCCA This session: '+S.n+' of '+c.tot:'\uD83D\uDCCA Random events are off'}
 const t=document.querySelector('[data-d=toggle]');if(t&&mode==='off')t.title='Random events are off, so no disasters start on their own'}
if(wg){
 const g=document.createElement('div');g.className='mg';g.innerHTML='<button class="mh" type="button">\uD83C\uDFB2 Random Events</button><div class="pg"></div>';const pg=g.querySelector('.pg');
 fb=document.createElement('button');fb.type='button';fb.setAttribute('data-a','evfreq');fb.onclick=()=>{mode=MODES[(MODES.indexOf(mode)+1)%3];try{localStorage.setItem('gc_evfreq',mode)}catch(e){}paint();sy(mode==='off'?'Random events are off: no disasters, stranded drivers, hitchhikers or breakdowns.':mode==='rare'?'Random events are RARE: only a few in a session.':'Random events are NORMAL: a few more, but still spaced out.')};
 sb=document.createElement('button');sb.type='button';sb.setAttribute('data-a','evstat');sb.onclick=()=>sy('Random events cover natural disasters, stranded drivers, hitchhikers and breakdowns on your own vehicle. Counts reset each time you open the game.');
 pg.appendChild(fb);pg.appendChild(sb);
 // the old disaster buttons live here now (moved, not copied, so they keep working)
 document.querySelectorAll('[data-d]').forEach(b=>pg.appendChild(b));
 wg.parentNode.insertBefore(g,wg.nextSibling);
 g.querySelector('.mh').onclick=()=>{const was=g.classList.contains('open');wg.parentNode.querySelectorAll('.mg').forEach(x=>x.classList.remove('open'));if(!was)g.classList.add('open')};
 paint()}
})();
