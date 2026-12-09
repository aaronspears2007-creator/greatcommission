// ================= v126 PASSPORT: a stamp for every country you walk, drive or fly into =================
// Saved per account or guest as gc_passport_<id> = {s:{cc:{f:first time,l:last time,n:visits}}, last:cc}. The prefix is in CPRE so it syncs to the cloud.
// Country comes from placeCC (the same reverse-lookup the shops and smuggling use). A country counts only after it is seen on two checks in a row (3 s apart),
// so a border that flickers does not stamp twice, and a return visit only counts again after 10 minutes. Opened from MENU > My Ministry > Passport.
(function(){
const $=id=>document.getElementById(id);
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
const uid=()=>((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const KEY='gc_passport_',AGAIN_MS=10*60*1000;
let D=null,loadedFor='';
function ld(){const u=uid();if(D&&loadedFor===u)return D;loadedFor=u;try{D=JSON.parse(localStorage.getItem(KEY+u))||{}}catch(e){D={}}if(!D.s||typeof D.s!=='object')D.s={};if(typeof D.last!=='string')D.last='';return D}
function sv(){try{localStorage.setItem(KEY+uid(),JSON.stringify(D));if(window.cpDirty)window.cpDirty()}catch(e){}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let DN=null;try{DN=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
const nameOf=cc=>{try{const n=DN&&DN.of(cc.toUpperCase());if(n&&n!==cc.toUpperCase())return n}catch(e){}return cc.toUpperCase()};
const flag=cc=>{try{return String.fromCodePoint(0x1F1E6+cc.charCodeAt(0)-97,0x1F1E6+cc.charCodeAt(1)-97)}catch(e){return '\uD83C\uDF0D'}};
const fd=t=>new Date(t).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
const hue=cc=>{let h=0;for(let i=0;i<cc.length;i++)h=(h*31+cc.charCodeAt(i))%360;return h};
const nStamps=()=>Object.keys(ld().s).length;
// ---- watching for a new country
let seen='',seenN=0;
function check(){try{
 if(typeof paused!=='undefined'&&paused)return;
 const cc=(typeof placeCC==='string'?placeCC:'').toLowerCase();
 if(!/^[a-z]{2}$/.test(cc)){seen='';seenN=0;return}
 if(cc!==seen){seen=cc;seenN=1;return}
 if(++seenN<2)return;
 const d=ld();if(d.last===cc)return;
 const now=Date.now(),e=d.s[cc];let isNew=false,cross=false;
 if(!e){d.s[cc]={f:now,l:now,n:1};isNew=true;cross=!!d.last}
 else if(now-e.l>=AGAIN_MS){e.n++;e.l=now;cross=true}
 d.last=cc;sv();
 if(cross)ae('stat','passport_cross',1);
 if(isNew){ae('max','passport_stamps',nStamps());
  try{window.gcJrAdd&&gcJrAdd('Got a new stamp in my passport: '+nameOf(cc))}catch(e){}
  try{banner('PASSPORT STAMPED',flag(cc)+' '+nameOf(cc)+' \u2014 stamp number '+nStamps(),4200)}catch(e){sy('\uD83D\uDEC2 New passport stamp: '+flag(cc)+' '+nameOf(cc))}
  try{gcSfx('ding')}catch(e){}}
 }catch(e){}}
setInterval(check,3000);
// ---- the passport page
const pop=document.createElement('div');pop.id='ppPop';pop.className='pop';
pop.innerHTML='<div class="popCard how"><h2>\uD83D\uDEC2 Passport <button class="x" data-x>Close</button></h2><div id="ppBody"></div></div>';document.body.appendChild(pop);
{const st=document.createElement('style');st.textContent='#ppBody .pps{display:inline-block;vertical-align:top;width:calc(50% - 8px);min-width:128px;margin:4px;padding:8px 6px;box-sizing:border-box;border-radius:10px;text-align:center;font-size:12px;line-height:1.35;background:#0004}#ppBody .pps .fl{font-size:34px;line-height:1.1}#ppBody .pps b{display:block;font-size:13px}';document.head.appendChild(st)}
function render(){const d=ld(),list=Object.keys(d.s).sort((a,b)=>d.s[b].f-d.s[a].f),here=(typeof placeCC==='string'?placeCC:'').toLowerCase();
 let h='<p style="font-size:13px;line-height:1.4;margin:0 0 8px">Every country you walk, drive, sail or fly into gets a stamp. Come back after a while and your visit count goes up. <b>'+list.length+'</b> '+(list.length===1?'stamp':'stamps')+' so far'+(here&&/^[a-z]{2}$/.test(here)?' \u00B7 you are in '+esc(nameOf(here))+' '+flag(here):'')+'.</p>';
 if(!list.length)h+='<p style="font-size:13px;opacity:.85">No stamps yet. Stand in a place for a few seconds and the country name will appear at the top of the screen; the stamp follows.</p>';
 else h+=list.map(cc=>{const e=d.s[cc],c='hsl('+hue(cc)+',55%,62%)';return '<div class="pps" style="border:2px dashed '+c+';transform:rotate('+(((hue(cc)%7)-3)*.6).toFixed(1)+'deg)"><div class="fl">'+flag(cc)+'</div><b>'+esc(nameOf(cc))+'</b>First visit '+esc(fd(e.f))+'<br>Visits: '+e.n+'</div>'}).join('');
 document.getElementById('ppBody').innerHTML=h}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.hasAttribute('data-x'))pop.style.display='none'});
window.gcPassport=()=>{check();render();pop.style.display='flex';ae('stat','passport_opens',1)};
window.gcPassportN=nStamps;
})();
