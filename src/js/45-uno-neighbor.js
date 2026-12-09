// ================= v99/v100 UNO WITH A NEIGHBOR: stand near any person, play a quick (simulated) game of Uno, talk, rest. A real playable Uno is in FUTURE_PLANS =================
(function(){let busy=0,cd=0;
const TALK=['\"I have been praying about a few things lately.\"','\"Do you go to church around here?\"','\"It is nice to just sit and talk for a while.\"','\"My family could use some good news.\"','\"Thank you for taking the time.\"'];
window.gcCards=()=>{try{if(busy)return;if(window.HIN||(typeof drv!=='undefined'&&drv)||paused||over){say('Get out of the vehicle and stay outside to play Uno.');return}
 if(Date.now()<cd){say('Give it a moment before the next game.');return}
 const p=P.position;let b=null,bd=16;if(window.gcNPC)for(const n of gcNPC.peds){if(!n.m)continue;const d=Math.hypot(n.m.position.x-p.x,n.m.position.z-p.z);if(d<bd){bd=d;b=n}}
 if(!b){say('Find a neighbor first: stand within about 4 m of a person.');return}
 busy=1;say('🃏 You ask a neighbor to play a quick game of Uno...');const x0=p.x,z0=p.z;
 setTimeout(()=>{busy=0;if(Math.hypot(p.x-x0,p.z-z0)>4){say('You walked away. Stay near your neighbor.');return}cd=Date.now()+25000;
  const win=Math.random()<.5;try{achEvent('stat','card_games',1);if(win)achEvent('stat','card_wins',1);gcLeisure(10);gcSfx('ding')}catch(e){}
  say('🃏 Uno! '+(win?'You played your last card first and won.':'Your neighbor played their last card first.')+' They say: '+TALK[Math.floor(Math.random()*TALK.length)]+' (+10 energy)')},8000)}catch(e){}};
})();
