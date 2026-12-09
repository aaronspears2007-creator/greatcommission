// ================= v174 SALVATION: share the Gospel with people on the street; they ask questions; very rarely one is saved =================
// Doctrine follows Independent Fundamental Baptist teaching (KJV): saved by grace through faith in Christ alone, not by works, baptism or a prayer's words;
// the saved are kept forever; baptism by immersion follows as obedience. A salvation is only rolled AFTER the whole Gospel is shared.
// Odds: ODDS halves with each full share in a session (about 1 in 30 sessions in total; the very first share can succeed). Stats: gospel_shared, gospel_qs, souls_saved.
(() => {
const ODDS=1/60,RANGE=4,ae=(a)=>{try{achEvent('stat',a,1)}catch(e){}},peds=()=>(window.gcNpcKit&&gcNpcKit.peds)||[];
const STEPS=[['Everyone has sinned','Romans 3:23','For all have sinned, and come short of the glory of God;'],
['Sin has a penalty','Romans 6:23','For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord.'],
['Jesus paid it, and rose again','Romans 5:8','But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.'],
['It is a free gift, not earned','Ephesians 2:8-9','For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.'],
['Believe and call on Him','Romans 10:13','For whosoever shall call upon the name of the Lord shall be saved.']];
// [question, right answer, mistaken answer]
const QS=[['Can’t I just be a good person?','Good works can’t pay for sin. Salvation is by grace through faith (Ephesians 2:8-9).','If your good outweighs your bad, you’ll be fine.'],
['Do I have to be baptized to be saved?','No. Faith in Christ saves. Baptism comes after, to obey Him and show it.','Yes, the water is what washes your sins away.'],
['Could I lose it later?','No. Jesus said of His sheep that they shall never perish (John 10:28).','Yes, if you slip up you have to earn it back.'],
['Isn’t there more than one way to God?','Jesus said He is the way, and no one comes to the Father but by Him (John 14:6).','Any sincere path gets you there.'],
['Did Jesus really rise?','Yes. He died for our sins, was buried and rose the third day (1 Corinthians 15:3-4).','It is only a picture; it doesn’t matter.'],
['I’ve done terrible things. Is it too late?','Not while you can still come to Him. Christ died for sinners (Romans 5:8).','Clean up your life first, then come.'],
['What does it mean to repent?','To turn: a change of mind about your sin and about Christ, trusting Him instead of yourself.','To punish yourself until you feel forgiven.']];
const NO=['I’ll think about it. Thank you for caring.','That’s a lot to take in.','I’m not ready, but I’m glad you told me.','Not today, thanks.','Nobody ever explained it to me like that. Let me think.'];
const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
let shares=0,cur=null,asker=null,askUntil=0;
const dist=n=>n.v?0:Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z);
const free=()=>!paused&&!drv&&!window.HIN&&!(window.gcNpcKit&&gcNpcKit.POL.wanted>0);
const near=()=>{let b=null,bd=RANGE;for(const n of peds()){const d=dist(n);if(d<bd&&!(n.downT>0)){bd=d;b=n}}return b};
// small talk: [what you say, their possible replies]. A reply starting with * is an opening toward faith.
const CHAT=[['How’s your day going?',['Pretty good, thanks!','Long one. I’m worn out.','*Honestly, rough. I’ve been wondering what it’s all for.']],
['Nice weather, isn’t it?',['It sure is.','I could do with less of it!','*Days like this make me wonder who made it all.']],
['How’s work?',['Busy, but it pays the bills.','Same old, same old.','*I work all the time and still feel empty.']],
['How’s your family?',['Doing well. The kids are growing fast.','We’re all right.','*My mom passed this year. I keep wondering where she is.']],
['Do you live around here?',['Born and raised!','Just moved in.','*Just moved. I’ve been thinking about finding a church.']]];
// openings that follow helping someone: achievement stat (or 'mission') -> [who, what they say]
const AFTER={road_help:['the driver','Most people drove right past. Why did you stop?'],road_tows:['the driver','Thank you. Why go to all that trouble?'],road_gasrides:['the driver','You didn’t have to drive me. Why did you?'],
hitch_rides:['your rider','Thanks for the ride. Not many people would do that.'],hitch_meals:['the traveler','Nobody’s bought me a meal in a long time.'],
smug_deliver:['a curious neighbor','You took a real risk bringing that book. What is in it that matters so much?'],smug_visit:['a visitor at the secret church','I came with a friend. I have questions.'],
supply_runs:['a villager','You came all this way for strangers?'],mission:['someone you served','Thank you for this. Why do you do it?'],job_shift:['a coworker','Good shift. You seem different from most people here. How come?']};
const bar=document.createElement('button');bar.style.cssText='display:none;position:fixed;z-index:7;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 96px);padding:10px 16px;border-radius:20px;border:1px solid #fff9;background:#1d5ab8;color:#fff;font-weight:800;cursor:pointer';
const ui=document.createElement('div');ui.id='gospelUi';ui.style.cssText='display:none;position:fixed;z-index:9998;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);width:min(380px,94vw);max-height:70vh;overflow:auto;box-sizing:border-box;background:#14233d;color:#fff;border-radius:16px;padding:14px;font:600 14px system-ui';
document.body.append(bar,ui);
const close=()=>{ui.style.display='none';if(cur)cur.hold=Date.now()+1500;cur=null};
function show(lines,btns){ui.replaceChildren();for(const t of lines){const d=document.createElement('div');d.textContent=t;d.style.marginBottom='8px';ui.append(d)}
 for(const[t,fn]of btns){const b=document.createElement('button');b.textContent=t;b.style.cssText='display:block;width:100%;margin-top:6px;padding:10px;border:0;border-radius:10px;font:inherit;cursor:pointer;text-align:left';b.onclick=()=>{if(cur)cur.hold=Date.now()+60000;fn()};ui.append(b)}
 ui.style.display='block'}
function question(next){const[q,good,bad]=QS[Math.random()*QS.length|0];
 const answer=ok=>{ae('gospel_qs');show([ok?'You: '+good:'You pause and check your Bible, then say: '+good],[['Continue',next]])};
 const a=[[good,()=>answer(true)],[bad,()=>answer(false)]];if(Math.random()<.5)a.reverse();
 show(['They ask: “'+q+'”'],a)}
function step(i){if(i>=STEPS.length)return decide();const[title,ref,verse]=STEPS[i];
 show(['✝️ '+title+' ('+(i+1)+' of '+STEPS.length+')',ref+': “'+verse+'”'],
  [['Share this',()=>{const go=()=>step(i+1);Math.random()<.25?question(go):go()}],['Stop here kindly',close]])}
function decide(){const n=cur;if(!n)return close();n.heard=true;ae('gospel_shared');
 const p=Math.max(1/600,ODDS*Math.pow(.5,shares++));
 if(Math.random()<p){n.saved=true;ae('souls_saved');try{const k='gc_saved_'+uid();localStorage.setItem(k,(+localStorage.getItem(k)||0)+1);if(window.gcCloudSave)gcCloudSave()}catch(e){}
  try{gcSfx('ding')}catch(e){}
  show(['They are quiet for a moment, then say: “I want to be saved.”','“God, I know I’m a sinner. I believe Jesus died for my sins and rose again. I’m trusting Him alone to save me.”',
   '🎉 They have trusted Christ! You tell them the words didn’t save them, Christ did, that they are His for good, and that believer’s baptism and a Bible-believing church come next.'],[['Praise the Lord!',close]])}
 else show(['They say: “'+NO[Math.random()*NO.length|0]+'”','You planted the seed. God gives the increase.'],[['God bless you',close]])}
const share=()=>step(0);
function invite(){show(['You: “Could I tell you what Jesus did for me?”'],[['Continue',()=>Math.random()<.8?show(['“Sure, I’m listening.”'],[['✝️ Share the Gospel',share],['Another time',close]]):show(['“Not right now, but thanks.”'],[['No problem, take care',close]])]])}
function chat(){const list=CHAT.slice().sort(()=>Math.random()-.5).slice(0,3);
 show(['What do you say?'],[...list.map(([q,rs])=>[q,()=>{ae('chats');const r=rs[Math.random()*rs.length|0],open=r[0]==='*';
  show(['They say: “'+(open?r.slice(1):r)+'”'],open?[['💬 Talk about faith',invite],['Listen and keep chatting',chat],['Say goodbye',close]]:[['Keep chatting',chat],['Say goodbye',close]])}]),['✝️ Bring up faith',invite],['Say goodbye',close]])}
function talk(n){cur=n;n.hold=Date.now()+60000;
 if(n.saved)return show(['“I’m so glad you stopped to tell me!”'],[['God bless you',close]]);
 if(n.heard)return show(['“I’m still thinking about what you said.”'],[['Take your time',close]]);
 if(asker===n){asker=null;return question(()=>show(['“Tell me more.”'],[['Share the Gospel',share],['Another time',close]]))}
 if(n.v){return show(['You chat with '+n.who+'.','They say: “'+n.line+'”'],[['💬 Tell them why',invite],['Just chat',chat],['Say goodbye',close]])}
 chat()}
let after=null,afterUntil=0;
function offer(k){const a=AFTER[k];if(!a||(k==='job_shift'&&Math.random()<.5))return;after={v:true,who:a[0],line:a[1]};afterUntil=Date.now()+60000}
const _ach=window.achEvent;window.achEvent=function(n,a,b){_ach(n,a,b);try{if(n==='mission')offer('mission');else if(n==='stat')offer(a)}catch(e){}};
const ready=()=>after&&!paused&&!window.HIN&&!(window.gcNpcKit&&gcNpcKit.POL.wanted>0);
bar.onclick=()=>{if(ready()){const n=after;after=null;return talk(n)}const n=asker&&dist(asker)<12?asker:near();if(n&&free())talk(n)};
setInterval(()=>{try{
 if(cur&&!cur.v&&(!free()||dist(cur)>14))close();
 if(after&&Date.now()>afterUntil)after=null;
 if(asker&&(Date.now()>askUntil||dist(asker)>12))asker=null;
 const a=!cur&&ready()?after:null,n=a||(!cur&&free()&&(asker||near()));bar.style.display=n?'block':'none';if(n)bar.textContent=a?'💬 Talk with '+a.who:asker?'❓ Someone has a question':'💬 Talk'}catch(e){}},400);
// now and then a passer-by speaks up first
setInterval(()=>{try{if(cur||asker||!free()||Math.random()>.1)return;const n=peds().find(n=>!n.heard&&!n.saved&&dist(n)<10);if(!n)return;
 asker=n;askUntil=Date.now()+20000;n.hold=askUntil;say('❓ “Excuse me, can I ask you something about God?”')}catch(e){}},20000);
})();
