// ===== bundle-13.js: 12 game files joined in load order (77-inventory.js ... 88-tracts.js). Each original file starts at its "#### file" line. =====

// #### 77-inventory.js
// ================= v176 INVENTORY: one screen with everything you own =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
  const rd=k=>{try{return JSON.parse(localStorage.getItem('gc_'+k+'_'+uid())||'{}')||{}}catch(e){return{}}};
  const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
  const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  const nice=t=>String(t).replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
  // each tab returns rows of [name, count or note]; everything is read from the existing saves
  const TABS=[
    ['gear','🏹 Gear',()=>{const d=rd('outdoor'),w=Object.keys(d.wown||{}).filter(k=>d.wown[k]),r=[];
      if(d.gear||w.length)r.push(['Hunting rifle','']);w.filter(k=>k!=='rifle').forEach(k=>r.push([nice(k),'',ACT.gear()]));
      if(d.sc||d.scope)r.push(['Scope','level '+(d.sc||2)]);if(d.camo)r.push(['Camo','']);if(d.bait>0)r.push(['Fishing bait','×'+(d.bait|0)]);return r}],
    ['veh','🚗 Vehicles',()=>{const o=rd('veh'),r=[['Bicycle','free']];
      for(const t in window.gcCARS||{}){const v=o[t];if(!v)continue;const have=typeof v==='string'?{std:v}:v.have||{};
        for(const id in have){const m=gcCARS[t][1].find(x=>x[0]===id);r.push([m?m[1]:nice(id),have[id]+(v.use===id?' · in use':''),v.use===id?0:ACT.veh(t,id)])}}const pl=window.gcPlaneOwned&&gcPlaneOwned();if(pl)r.push(['Plane',pl.due>Date.now()?'on the way':'']);return r}],
    ['bible','📖 Bibles',()=>{const n=rd('smug').b|0;return n>0?[['Bibles packed for smuggling','×'+n]]:[]}],
    ['food','🎒 Food & medicine',()=>Object.entries(rd('pack')).filter(e=>e[1]>0).map(([id,n])=>{const i=window.gcItem&&gcItem(id);const nm=i?i.e+' '+i.n:nice(id);return[nm,'×'+n,ACT.food(nm,id)]})],
    ['home','🏠 Home & clothes',()=>{const r=[],h=Object.keys(rd('houses')).length;if(h)r.push([h>1?'Houses':'House','×'+h]);
      const L=window.gcLook;if(L){const S=L.S;(S.own||[]).forEach(id=>{const i=L.BYID[id];if(i){const w=Object.values(S.worn||{}).includes(id)?'wearing':'';r.push([i.nm,w,ACT.cloth(w,id)])}});if(L.hasCoat())r.push(['Winter coat',''])}return r}],
    ['biz','🏪 Business',()=>(rd('biz').bz||[]).map(b=>[b.name||'Business','level '+(b.lvl||1)])],
    ['tract','📜 Tracts',()=>window.gcInvTracts?gcInvTracts():[]],
    ['pet','🐾 Pets',()=>{const p=rd('pet');return p.name?[[p.name,p.t||'pet']]:[]}]
  ];
  const OPEN={veh:['Open dealership',()=>document.getElementById('dealerBtn').click()],food:['Open pack (eat & drink)',()=>gcPack()],
    home:['Open wardrobe',()=>gcWardrobe()],biz:['Open my business',()=>gcBiz()]};
  // v188: rows may carry actions [[label,fn,confirm?]]; a confirm button needs a second tap
  const sv=(k,o)=>{try{localStorage.setItem('gc_'+k+'_'+uid(),JSON.stringify(o));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const sellBtn=['Sell',()=>{close();gcMarket()}];
  const ACT={
    food:(n,id)=>[['Use',()=>{close();gcPack()}],['Drop',()=>{gcPackTake(id);ae('stat','inv_drops',1);try{say('Dropped '+n)}catch(e){}},1],sellBtn,...((window.gcItem&&gcItem(id)&&gcItem(id).p>0&&window.gcPlayerMarket)?[['List to players',()=>{close();gcPlayerMarket(id)}]]:[])],
    veh:(t,id)=>[['Use',()=>{const o=rd('veh');if(o[t]&&o[t].have){o[t].use=id;sv('veh',o);ae('stat','inv_equips',1)}}]],
    cloth:(w,id)=>[[w==='wearing'?'Take off':'Wear',()=>{const L=gcLook,S=L.S,it=L.BYID[id];if(!it)return;if(S.worn[it.slot]===id)delete S.worn[it.slot];else{S.worn[it.slot]=id;ae('stat','inv_equips',1)}L.save();L.redress()}]],
    gear:()=>[sellBtn]
  };
  let tab='gear',armed=null,acts=[];
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  document.body.appendChild(box);
  const BT='min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid #567;color:#fff;font:inherit;background:';
  function render(){acts=[];
    const data=TABS.map(t=>{try{return t[2]()}catch(e){return[]}});
    const i=TABS.findIndex(t=>t[0]===tab),rows=data[i];
    ae('max','inv_kinds',data.filter((r,k)=>TABS[k][0]==='veh'?r.length>1:r.length).length);
    box.innerHTML='<div style="width:min(420px,94vw);max-height:82vh;overflow:auto;background:#0b1118;color:#fff;border-radius:16px;padding:14px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center"><b>📦 Inventory</b><button data-x style="'+BT+'#223">Close</button></div>'
      +'<div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0">'+TABS.map((t,k)=>'<button data-t="'+t[0]+'" style="'+BT+(t[0]===tab?'#2457a6':'#182330')+'">'+t[1]+' '+data[k].length+'</button>').join('')+'</div>'
      +(rows.length?rows.map(r=>{const a=r[2]||[];return '<div style="padding:8px 2px;border-bottom:1px solid #234"><div style="display:flex;justify-content:space-between;gap:10px"><span>'+esc(r[0])+'</span><span style="opacity:.7">'+esc(r[1])+'</span></div>'+(a.length?'<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">'+a.map(x=>{acts.push(x);const k=acts.length-1;return '<button data-k="'+k+'" style="'+BT+(armed===k?'#a63a2a':'#2b3a4d')+'">'+(armed===k?'Tap again':x[0])+'</button>'}).join('')+'</div>':'')+'</div>'}).join(''):'<p style="opacity:.7">Nothing here yet.'+(tab==='tract'?' Walk up to a church to pick up tracts.':'')+'</p>')
      +(OPEN[tab]?'<button data-o style="'+BT+'#1f6f43;width:100%;margin-top:10px">'+OPEN[tab][0]+'</button>':'')+'</div>';
  }
  const close=()=>{box.style.display='none'};
  box.onclick=e=>{const b=e.target.closest('button');if(e.target===box)return close();if(!b)return;
    if(b.dataset.k!==undefined){const k=+b.dataset.k,a=acts[k];if(!a)return;if(a[2]&&armed!==k){armed=k;render();return}armed=null;try{a[1]()}catch(er){}if(box.style.display!=='none')render();return}
    armed=null;if(b.dataset.t){tab=b.dataset.t;render()}else if('x' in b.dataset)close();else if('o' in b.dataset){close();try{OPEN[tab][1]()}catch(er){}}};
  window.gcInventory=()=>{const m=document.getElementById('menuPop');if(m)m.style.display='none';ae('stat','inv_opens',1);render();box.style.display='flex'};
  const btn=document.getElementById('invBtn');if(btn)btn.onclick=gcInventory;
})();
;

// #### 78-market.js
// ================= v177 MARKET: list pack items for sale to townspeople =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  // Saved as gc_market_<id> = {list:[{id,price,at,due}], box:money waiting}. One unit per listing. Buyers keep shopping while the game is closed.
  // Tuning: MAX listings, FEE, price range 0.5x-2x of the shop price; a fair price sells in about 3 minutes, a high one takes much longer.
  const MAX=10,FEE=.05;
  const key=()=>'gc_market_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
  const ae=(a,b)=>{try{achEvent('stat',a,b)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  const load=()=>{let d={};try{d=JSON.parse(localStorage.getItem(key())||'{}')||{}}catch(e){}d.list=d.list||[];d.box=d.box|0;return d};
  const save=d=>{try{localStorage.setItem(key(),JSON.stringify(d));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const money=n=>{missionReward+=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}};
  const name=id=>{const i=gcItem(id);return i?i.e+' '+i.n:id};
  const range=id=>{const p=gcItem(id).p;return[Math.max(1,Math.ceil(p*.5)),Math.max(2,Math.floor(p*2))]};
  function settle(){const d=load(),now=Date.now(),sold=d.list.filter(l=>l.due<=now);if(!sold.length)return d;
    d.list=d.list.filter(l=>l.due>now);sold.forEach(l=>d.box+=l.price);save(d);ae('mkt_sales',sold.length);
    sy('🏪 Sold '+sold.length+' item'+(sold.length>1?'s':'')+' at the Market. Collect your money there.');return d}
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:61;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  document.body.appendChild(box);
  const BT='min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid #567;color:#fff;font:inherit;background:#182330';
  const row=(a,b)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #234"><span>'+a+'</span><span style="white-space:nowrap">'+b+'</span></div>';
  function render(){const d=settle(),pk=gcPackList().filter(e=>gcItem(e[0])&&gcItem(e[0]).p>0);
    box.innerHTML='<div style="width:min(420px,94vw);max-height:82vh;overflow:auto;background:#0b1118;color:#fff;border-radius:16px;padding:14px">'
      +row('<b>🏪 Market</b><br><small>Townspeople buy what you list. 5% listing fee.</small>','<button data-x style="'+BT+'">Close</button>')
      +'<button data-m style="'+BT+';width:100%;margin-top:8px">👥 Trade with players</button>'
      +'<button data-g style="'+BT+';width:100%;margin-top:8px">🚗 Sell gear &amp; vehicles</button>'
      +(d.box?'<button data-c style="'+BT+';background:#1f6f43;width:100%;margin-top:8px">Collect $'+d.box+'</button>':'')
      +'<p><b>For sale ('+d.list.length+'/'+MAX+')</b></p>'+(d.list.map((l,k)=>row(name(l.id)+' · $'+l.price,'<button data-r="'+k+'" style="'+BT+'">Take back</button>')).join('')||'<small>Nothing listed.</small>')
      +'<p><b>Sell from your pack</b></p>'+(pk.map(([id,n])=>{const[a,b]=range(id);return row(name(id)+' ×'+n+'<br><small>$'+a+' to $'+b+'</small>',
        '<input type="number" inputmode="numeric" min="'+a+'" max="'+b+'" value="'+gcItem(id).p+'" data-p="'+id+'" style="width:64px;min-height:36px"> <button data-s="'+id+'" style="'+BT+'">List</button>')}).join('')||'<small>Your pack is empty.</small>')+'</div>';
  }
  function list(id){const d=load(),[a,b]=range(id),inp=box.querySelector('[data-p="'+id+'"]'),price=Math.max(a,Math.min(b,Math.round(+inp.value)||gcItem(id).p)),fee=Math.max(1,Math.ceil(price*FEE));
    if(d.list.length>=MAX)return sy('You can list '+MAX+' items at a time.');
    if(Math.floor(missionReward)<fee)return sy('You need $'+fee+' for the listing fee.');
    if(!gcPackTake(id))return;
    const r=price/gcItem(id).p,now=Date.now();money(-fee);d.list.push({id,price,at:now,due:now+Math.round(18e4*r*r*r*(.7+Math.random()*.6))});save(d);ae('mkt_listed',1)}
  box.onclick=e=>{if(e.target===box){box.style.display='none';return}const b=e.target.closest('button');if(!b)return;const q=b.dataset;
    if('x' in q){box.style.display='none';return}
    if('g' in q){box.style.display='none';gcMarketAssets();return}
    if('m' in q){box.style.display='none';gcPlayerMarket();return}
    if('c' in q){const d=load(),n=d.box;d.box=0;save(d);money(n);ae('mkt_earned',n)}
    else if('r' in q){const d=settle(),l=d.list[+q.r];if(l){d.list.splice(+q.r,1);save(d);gcPackAdd(l.id,1)}}
    else if('s' in q)list(q.s);
    render()};
  window.gcMarket=()=>{const m=document.getElementById('menuPop');if(m)m.style.display='none';render();box.style.display='flex'};
  const btn=document.getElementById('mktBtn');if(btn)btn.onclick=gcMarket;
  setInterval(()=>{try{settle()}catch(e){}},20000);
})();
;

// #### 79-player-market.js
// ================= v178 PLAYER MARKET: players buy and sell pack items through Supabase =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  // Needs supabase/SUPABASE_MARKET_SETUP.sql and a signed-in account. Server moves each listing once (buy/cancel/collect are single SQL steps).
  // Wallet and pack are saved by the game itself, so the item or money is taken first and given back if the server says no.
  const ae=(a,b)=>{try{achEvent('stat',a,b)}catch(e){}};
  const db=()=>{if(!mpClient&&window.supabase)mpClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);return mpClient};
  const money=n=>{missionReward+=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}};
  const name=id=>{const i=gcItem(id);return i.e+' '+i.n};
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:62;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  document.body.appendChild(box);
  const BT='min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid #567;color:#fff;font:inherit;background:#182330';
  const btn=(a,t)=>'<button '+a+' style="'+BT+'">'+t+'</button>';
  const row=(a,b)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #234"><span>'+a+'</span><span style="white-space:nowrap">'+b+'</span></div>';
  let rows=[],busy=false,note='',pick='',fromInv='';
  const show=h=>{box.innerHTML='<div style="width:min(420px,94vw);max-height:82vh;overflow:auto;background:#0b1118;color:#fff;border-radius:16px;padding:14px">'+row('<b>👥 Players’ market</b>',btn('data-x','Close'))+(note?'<p>'+note+'</p>':'')+h+'</div>'};
  async function render(){
    if(!acct||!db())return show('<p>Sign in to an account to trade with other players.</p>');
    show('<p>Loading…</p>');
    const q=()=>db().from('market').select('id,seller,item,price,buyer,paid');
    const [a,b]=await Promise.all([q().is('buyer',null).neq('seller',acct.id).order('id',{ascending:false}).limit(50),q().eq('seller',acct.id).eq('paid',false)]);
    if(a.error||b.error)return show('<p>The players’ market isn’t reachable. The owner may still need to run SUPABASE_MARKET_SETUP.sql.</p>');
    const shop=a.data.filter(l=>gcItem(l.item)&&l.price<=Math.max(2,gcItem(l.item).p*2)),mine=b.data.filter(l=>gcItem(l.item));
    rows=shop.concat(mine);
    const due=mine.filter(l=>l.buyer).reduce((t,l)=>t+l.price,0);
    show((due?btn('data-c','Collect $'+due):'')
      +'<p><b>Buy from players</b></p>'+(shop.map(l=>row(name(l.item),btn('data-b="'+l.id+'"','Buy $'+l.price))).join('')||'<small>Nothing for sale right now.</small>')
      +'<p><b>Your listings</b></p>'+(mine.filter(l=>!l.buyer).map(l=>row(name(l.item)+' · $'+l.price,btn('data-r="'+l.id+'"','Take back'))).join('')||'<small>Nothing listed.</small>')
      +'<p><b>Sell from your pack</b> (5% fee)</p>'+(gcPackList().filter(e=>gcItem(e[0])&&gcItem(e[0]).p>0).map(([id,n])=>row(name(id)+' ×'+n,
        '<input type="number" inputmode="numeric" data-p="'+id+'" value="'+gcItem(id).p+'" style="width:64px;min-height:36px"> '+btn('data-s="'+id+'"','List'))).join('')||'<small>Your pack is empty.</small>'));
    // v193: arrived from an Inventory row, so jump to that item's price box
    if(pick){const i=box.querySelector('[data-p="'+pick+'"]');pick='';if(i){i.scrollIntoView({block:'center'});i.style.outline='3px solid #ffd24a';i.focus()}}
  }
  const call=async(fn,args)=>{try{return await db().rpc(fn,args)}catch(e){return{error:e}}};
  async function act(q){
    if('c' in q){const r=await call('market_collect');if(r.error)note='Could not collect. Try again.';else if(r.data>0){money(r.data);ae('mkt_earned',r.data);note='Collected $'+r.data+'.'}return}
    if('s' in q){const id=q.s,p=gcItem(id).p,inp=box.querySelector('[data-p="'+id+'"]'),price=Math.min(1000,Math.max(1,Math.ceil(p*.5),Math.min(Math.max(2,Math.floor(p*2)),Math.round(+inp.value)||p))),fee=Math.max(1,Math.ceil(price*.05));
      if(Math.floor(missionReward)<fee){note='You need $'+fee+' for the fee.';return}
      if(!gcPackTake(id))return;money(-fee);
      const r=await call('market_list',{p_item:id,p_price:price});
      if(r.error){gcPackAdd(id,1);money(fee);note='Could not list it (10 listings is the limit).'}else{ae('mkt_listed',1);if(fromInv===id)ae('inv_listed',1);note='Listed for $'+price+'.'}return}
    const l=rows.find(x=>String(x.id)===(q.b||q.r));if(!l)return;
    if('b' in q){if(Math.floor(missionReward)<l.price){note='Not enough money.';return}
      money(-l.price);const r=await call('market_buy',{p_id:l.id});
      if(r.error){money(l.price);note='Someone else got there first, or the connection failed.'}else{gcPackAdd(l.item,1);ae('mkt_bought',1);note='Bought. It’s in your pack.'}}
    else{const r=await call('market_cancel',{p_id:l.id});if(r.error)note='It may have just sold.';else{gcPackAdd(l.item,1);note='Back in your pack.'}}
  }
  box.onclick=async e=>{if(e.target===box){box.style.display='none';return}const b=e.target.closest('button');if(!b)return;
    if('x' in b.dataset){box.style.display='none';return}if(busy)return;busy=true;note='';
    try{await act(b.dataset);await render()}finally{busy=false}};
  window.gcPlayerMarket=id=>{note='';pick=fromInv=typeof id==='string'?id:'';box.style.display='flex';render()};
})();
;

// #### 80-plane-shop.js
// ================= v180 PLANE SHOP: order a plane, wait for delivery, sell it back =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  // Saved as gc_plane_<id> = {due} (ordered; delivered once due has passed). Tuning: PRICE, WAIT.
  const PRICE=25000,WAIT=10*60e3;
  // v194: two delivery options. Fast = 10 minutes at $25,000. Next day = 1 game day (24 real hours at normal speed) at $20,000.
  const DAY=24*3600e3,PRICE_DAY=20000;
  const key=()=>'gc_plane_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
  const load=()=>{try{return JSON.parse(localStorage.getItem(key())||'null')}catch(e){return null}};
  const save=v=>{try{localStorage.setItem(key(),JSON.stringify(v));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const ae=a=>{try{achEvent('stat',a,1)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  const money=n=>{missionReward+=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}};
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:63;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  document.body.appendChild(box);
  const BT='min-height:40px;padding:6px 12px;margin:4px 6px 0 0;border-radius:10px;border:1px solid #567;color:#fff;font:inherit;background:#182330';
  let sure=false;
  function render(){const p=load(),mins=p?Math.ceil((p.due-Date.now())/6e4):0;
    box.innerHTML='<div style="width:min(360px,94vw);background:#0b1118;color:#fff;border-radius:16px;padding:14px"><b>✈️ Plane shop</b><p>'
      +(!p?'A plane of your own. Fast delivery: 10 minutes, $'+PRICE.toLocaleString()+'. Next day: 1 game day, $'+PRICE_DAY.toLocaleString()+'.':mins>0?'Your plane is on the way: about '+(mins>120?Math.ceil(mins/60)+' hours':mins+' min')+'.':'Your plane is ready. Choose Plane in Vehicles to fly it.')+'</p>'
      +(!p?'<button data-buy style="'+BT+';background:#1f6f43">Fast · $'+PRICE.toLocaleString()+'</button><button data-buyd style="'+BT+';background:#2457a6">Next day · $'+PRICE_DAY.toLocaleString()+'</button>':mins>0?'':'<button data-sell style="'+BT+'">'+(sure?'Tap again to sell':'Sell for $'+((p.pr||PRICE)/2).toLocaleString())+'</button>')
      +'<button data-x style="'+BT+'">Close</button></div>'}
  const open=()=>{const m=document.getElementById('menuPop');if(m)m.style.display='none';sure=false;render();box.style.display='flex'};
  box.onclick=e=>{const b=e.target.closest('button');if(e.target===box||b&&'x' in b.dataset){box.style.display='none';return}if(!b)return;
    if(('buy' in b.dataset||'buyd' in b.dataset)&&!load()){const day='buyd' in b.dataset,pr=day?PRICE_DAY:PRICE;if(Math.floor(missionReward)<pr){sy('You need $'+pr.toLocaleString()+'.');return}money(-pr);save({due:Date.now()+(day?DAY:WAIT),pr});ae('plane_orders');if(day)ae('plane_nextday')}
    else if('sell' in b.dataset&&load()){if(drv){sy('Get out of your vehicle first');return}if(!sure){sure=true;render();return}
      const pp=(load()||{}).pr||PRICE;save(null);money(pp/2);vs.filter(v=>v.t==='plane').forEach(killVeh);vs=vs.filter(v=>v.t!=='plane');sure=false}
    render()};
  // v189: the phone Shop app orders through this
  window.gcPlaneBuy=day=>{if(load())return 'You already have a plane.';const pr=day?PRICE_DAY:PRICE;if(Math.floor(missionReward)<pr)return 'You need $'+pr.toLocaleString()+'.';money(-pr);save({due:Date.now()+(day?DAY:WAIT),pr});ae('plane_orders');if(day)ae('plane_nextday');return day?'Ordered. It lands at the nearest airport tomorrow.':'Ordered. It lands at the nearest airport in 10 minutes.'};
  window.gcPlaneShop=open;
  window.gcPlaneGate=()=>{const p=load();if(p&&p.due<=Date.now())return true;open();return false};
  window.gcPlaneOwned=()=>load();
  const btn=document.getElementById('planeShopBtn');if(btn)btn.onclick=open;
  setInterval(()=>{const p=load();if(p&&!p.told&&p.due<=Date.now()){p.told=1;save(p);ae('plane_delivered');sy('✈️ Your plane has arrived.');try{gcPhoneMsg('Plane shop','Your plane has landed at the nearest airport. Open Maps and choose Nearest airport to find it, then pick Plane in Vehicles.','plane_'+p.due,'gps')}catch(e){}}},15000);
})();
;

// #### 81-drifting.js
// ================= v181 DRIFTING: car handbrake drifting with an Arcade or Realistic driving toggle =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  // Realistic: hold Space (or the DRIFT button) while steering a car faster than about 25 km/h to slide. Rain and snow slide further.
  // Arcade: driving is unchanged. Saved on this device as gc_drive.
  let arcade=false;try{arcade=localStorage.getItem('gc_drive')==='arcade'}catch(e){}
  let held=false,slide=0,side=0,time=0,counted=false;
  const hb=document.createElement('button');hb.type='button';hb.textContent='DRIFT';
  hb.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:20;width:84px;height:52px;border-radius:14px;border:2px solid #fff8;background:#0008;color:#fff;font-weight:800;touch-action:none;user-select:none';
  document.body.appendChild(hb);
  hb.onpointerdown=e=>{e.preventDefault();held=true;try{hb.setPointerCapture(e.pointerId)}catch(x){}};
  hb.onpointerup=hb.onpointercancel=hb.onlostpointercapture=()=>{held=false};
  // v182 tire smoke, squeal and rolling over (Realistic only). A roll needs a drift started near top speed and held 1.5 s.
  const ae=n=>{try{achEvent('stat',n,1)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  const puffs=[],geo=new THREE.SphereGeometry(.35,6,5);let pi=0,gap=0,entry=0,warned=false,flip=null;
  function smoke(v,dt){gap-=dt;if(gap>0)return;gap=.05;let m=puffs[pi];
    if(!m){m=puffs[pi]=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xdddddd,transparent:true,depthWrite:false}))}
    pi=(pi+1)%24;const p=v.g.position,s=Math.sin(v.h),c=Math.cos(v.h),w=pi%2?.9:-.9;
    m.position.set(p.x-s*1.7+c*w,p.y+.3,p.z-c*1.7-s*w);m.userData.age=0;v.g.parent&&v.g.parent.add(m)}
  setInterval(()=>puffs.forEach(m=>{if(!m.parent)return;const a=m.userData.age+=.05;if(a>.9){m.parent.remove(m);return}m.scale.setScalar(1+a*2.5);m.material.opacity=.5*(1-a/.9);m.position.y+=.03}),50);
  let ac=null,gain=null;
  function squeal(level){try{if(localStorage.getItem('gc_sound')==='off')level=0;
    if(!ac){if(!level)return;ac=new (window.AudioContext||window.webkitAudioContext)();const buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const src=ac.createBufferSource(),flt=ac.createBiquadFilter();src.buffer=buf;src.loop=true;flt.type='bandpass';flt.frequency.value=1500;flt.Q.value=14;gain=ac.createGain();gain.gain.value=0;src.connect(flt);flt.connect(gain);gain.connect(ac.destination);src.start()}
    if(level&&ac.state==='suspended')ac.resume();gain.gain.setTargetAtTime(level*.25,ac.currentTime,.05)}catch(e){}}
  const fix=document.createElement('button');fix.type='button';fix.textContent='Flip car back';
  fix.style.cssText='display:none;position:fixed;left:50%;top:60%;transform:translateX(-50%);z-index:25;padding:14px 22px;border-radius:14px;border:2px solid #fff8;background:#1f6f43;color:#fff;font:inherit;font-weight:800';
  document.body.appendChild(fix);
  function upright(){if(!flip)return;const v=flip.v;v.body.rotation.z=0;v.body.position.y=flip.y;flip=null;fix.style.display='none'}
  fix.onclick=()=>{const cost=Math.min(50,Math.max(0,Math.floor(missionReward)));missionReward-=cost;const el=document.getElementById('funds');if(el)el.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}
    upright();ae('flip_fixed');sy('🔧 Back on your wheels. Repairs: $'+cost+'. Nobody was hurt.')};
  function roll(v){flip={v,t:0,y:v.body.position.y,roof:Math.random()<.5,dir:side>0?1:-1};v.v=0;slide=0;held=false;squeal(0);ae('car_flips')}
  window.gcRollCar=v=>{if(flip||!v)return false;side=Math.random()<.5?-1:1;roll(v);return true}; // v196: the police PIT can roll your car
  function tumble(dt){const v=flip.v;v.v=0;flip.t=Math.min(1,flip.t+dt/1.1);const turns=flip.roof?3:2;
    v.body.rotation.z=flip.dir*Math.PI*turns*flip.t;v.body.position.y=flip.y+Math.sin(flip.t*Math.PI)*1.5+(flip.roof?1.7*flip.t:0);
    if(flip.t<1||flip.done)return;flip.done=true;
    if(flip.roof){fix.style.display='block';sy('The car landed on its roof. Everyone is OK.')}else{upright();ae('flip_wheels');sy('😅 Landed on your wheels!')}}
  const step=window.driveStep;
  window.driveStep=function(dt,f,r){const v=drv;
    if(flip){if(flip.v===v){tumble(dt);return}upright()}
    const car=v&&v.t==='car'&&!arcade,before=v?v.v:0;step(dt,f,r);
    if(!car||drv!==v)return;
    const turn=Math.max(-1,Math.min(1,r)),brake=held||K.Space,on=brake&&Math.abs(turn)>.2&&before>7;
    // on-screen handbrake with no steering is a plain brake; Space already brakes in the base step
    if(held&&!K.Space&&!on)v.v*=Math.exp(-3.5*dt);
    const wet=Math.min(1,(wxCur.rain||0)+(wxCur.snow||0));
    if(on){if(!time){entry=before/(window.GARAGE?GARAGE.eff('car'):VS.car).max;warned=false}
      smoke(v,dt);squeal(1);v.v=before*Math.exp(-(.9-.4*wet)*dt);v.h-=turn*1.3*dt;side=turn;slide=Math.min(1,slide+dt*3);time+=dt;
      if(entry>.85){if(time>.7&&!warned){warned=true;sy('⚠️ Easy! Let go or you will roll.')}if(time>1.5){roll(v);return}}
      if(time>1&&!counted){counted=true;try{achEvent('stat','drifts',1)}catch(e){}}}
    else{squeal(0);slide=Math.max(0,slide-dt*(2-1.2*wet));time=0;counted=false}
    v.body.rotation.y=-side*slide*.45;
    if(slide>0){const p=v.g.position,k=slide*Math.abs(v.v)*.35*side*dt,x=p.x+Math.cos(v.h)*k,z=p.z-Math.sin(v.h)*k;
      if(!blocked(x,z,VS.car.rad)&&dry(x,z)){p.x=x;p.z=z;P.position.x=x;P.position.z=z}}};
  setInterval(()=>{const show=!arcade&&!!drv&&drv.t==='car';hb.style.display=show?'block':'none';if(!show){held=false;slide=0;squeal(0);if(flip&&flip.v!==drv)upright()}},300);
  const btn=document.getElementById('driveBtn');
  if(btn){const label=()=>btn.textContent='🛞 Driving feel: '+(arcade?'Arcade':'Realistic');label();
    btn.onclick=()=>{arcade=!arcade;try{localStorage.setItem('gc_drive',arcade?'arcade':'real')}catch(e){}label();
      if(arcade&&drv&&drv.t==='car')drv.body.rotation.y=0}}
})();
;

// #### 82-fender-bender.js
// ================= v183 FENDER BENDER: rare bumps that are another driver's fault: insurance or forgive =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  // Uses the Random Events director (kind 'crash'). Never on foot, never while police are after you. Police never cause these.
  const ae=n=>{try{achEvent('stat',n,1)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:64;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  document.body.appendChild(box);
  const BT='display:block;width:100%;min-height:44px;margin-top:8px;border-radius:10px;border:1px solid #567;color:#fff;font:inherit;background:#182330';
  function pay(n){const c=Math.min(n,Math.max(0,Math.floor(missionReward)));missionReward-=c;const el=document.getElementById('funds');if(el)el.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}return c}
  // v191 payment plans, saved as gc_payplan_<id> = [{left,per,day}]; one instalment per real day passed
  const pk=()=>'gc_payplan_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
  const plan=()=>{try{return JSON.parse(localStorage.getItem(pk())||'[]')||[]}catch(e){return[]}};
  const keep=p=>{try{localStorage.setItem(pk(),JSON.stringify(p));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
  setInterval(()=>{const p=plan(),t=today();let got=0;p.forEach(x=>{const n=Math.min(x.left,x.per*Math.max(0,t-x.day));if(n){x.left-=n;x.day=t;got+=n;if(!x.left)ae('plans_done')}});
    if(!got)return;keep(p.filter(x=>x.left>0));pay(-got);sy('💵 A driver sent $'+got+' on their repair payment plan.')},20000);
  let bad=false;
  function crash(v){bad=true;v.v=0;try{gcDamage.add(v.t,15)}catch(e){}try{gcSfx('door')}catch(e){}ae('accidents');
    const cost=80+Math.floor(Math.random()*17)*10,half=Math.round(cost/2),insured=Math.random()<.75;
    const opts=insured?[['Thank them and get it repaired (free)',0,'Their insurance paid for the repair.']]
      :[['Accept $'+half+' toward the repair',cost-half,'They paid half. You paid $'+(cost-half)+'.','crash_shared'],['Forgive them and pay it all ($'+cost+')',cost,'You forgave them. They won’t forget that kindness.','crash_forgiven'],['Payment plan: pay now, they repay over 3 days',cost,'They will pay you back a bit each day.','crash_plan']];
    box.innerHTML='<div style="width:min(360px,92vw);background:#0b1118;color:#fff;border-radius:16px;padding:16px"><b>💥 Another driver bumped your '+(v.t==='moto'?'motorcycle':'car')+'</b><p>They step out and say sorry. Nobody is hurt. The repair is $'+cost+', and '
      +(insured?'they have insurance.':'they have no insurance.')+'</p>'+opts.map((o,i)=>'<button data-i="'+i+'" style="'+BT+'">'+o[0]+'</button>').join('')+'</div>';
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=opts[+b.dataset.i];box.style.display='none';const paid=pay(o[1]);if(o[3]==='crash_plan'&&paid){const p=plan();p.push({left:paid,per:Math.ceil(paid/3),day:today()});keep(p)}try{gcDamage.fix(v.t)}catch(e){}if(o[3])ae(o[3]);sy('🔧 '+o[2])};
    box.style.display='flex'}
  // v185: a clean trip = a car or motorcycle drive of 300 m or more that ends with no crash, no accident and no police chase
  let tv=null,td=0,tx=0,tz=0,tc=null;
  setInterval(()=>{try{const v=drv&&(drv.t==='car'||drv.t==='moto')?drv:null;
    if(v!==tv){if(tv&&td>=300&&!bad&&(window.gcHits||0)===tc)ae('clean_trips');tv=v;td=0;bad=false;tc=window.gcHits||0;if(v){tx=v.g.position.x;tz=v.g.position.z}return}
    if(v&&window.gcNPC&&gcNPC.POL.wanted>0)bad=true;
    if(v){const x=v.g.position.x,z=v.g.position.z,d=Math.hypot(x-tx,z-tz);if(d<80)td+=d;tx=x;tz=z}}catch(e){}},1000);
  window.gcCrashTest=()=>{if(drv)crash(drv)};
  setInterval(()=>{const v=drv;if(!v||(v.t!=='car'&&v.t!=='moto')||Math.abs(v.v)<5||window.HIN||(typeof paused!=='undefined'&&paused)||box.style.display==='flex')return;
    if(typeof POL!=='undefined'&&POL.wanted>0)return;if(!window.gcEvents||!gcEvents.can('crash'))return;
    if(Math.random()<((wxCur.rain||0)+(wxCur.snow||0)>.2?.08:.04)){gcEvents.used('crash');crash(v)}},30000);
})();
;

// #### 83-sprints.js
// ================= v184 SPRINTS: timed foot sprint and bicycle dash with personal bests =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  // First piece of the speedrun idea: get N metres away (straight line) from where you started, in real time. Bests saved as gc_runs_<id>.
  // A jump (teleport), changing how you travel, or going inside cancels the run.
  const RUNS={foot:{n:'Foot sprint',m:300},bike:{n:'Bicycle dash',m:1000}};
  const key=()=>'gc_runs_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
  const load=()=>{try{return JSON.parse(localStorage.getItem(key())||'{}')||{}}catch(e){return{}}};
  const ae=n=>{try{achEvent('stat',n,1)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  let run=null;
  const hud=document.createElement('button');hud.type='button';
  hud.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 90px);z-index:21;padding:8px 14px;border-radius:12px;border:1px solid #fff8;background:#000a;color:#fff;font:inherit;font-weight:800';
  document.body.appendChild(hud);
  const stop=why=>{run=null;hud.style.display='none';if(why)sy(why)};
  hud.onclick=()=>stop('Run cancelled.');
  const mode=()=>!drv?'foot':drv.t==='bike'?'bike':'';
  setInterval(()=>{if(!run)return;const p=P.position,r=RUNS[run.k],now=performance.now();
    if(mode()!==run.k||window.HIN||Math.hypot(p.x-run.lx,p.z-run.lz)>40)return stop('Run cancelled.');
    run.lx=p.x;run.lz=p.z;const d=Math.hypot(p.x-run.x,p.z-run.z);
    if(!run.t0){if(d<2)return;run.t0=now}
    const t=(now-run.t0)/1000;hud.textContent='⏱ '+t.toFixed(1)+' s · '+gcDist(Math.floor(d))+'/'+gcDist(r.m)+' · tap to cancel';
    if(d<r.m)return;const all=load(),pb=all[run.k],best=!pb||t<pb;if(best){all[run.k]=Math.round(t*100)/100;try{localStorage.setItem(key(),JSON.stringify(all));if(window.gcCloudSave)gcCloudSave()}catch(e){}if(pb)ae('run_pbs')}
    ae('runs_done');stop('🏁 '+r.n+': '+t.toFixed(2)+' s'+(best?' · new best!':' · best '+pb+' s'))},100);
  window.gcSprint=()=>{const k=mode(),m=document.getElementById('menuPop');if(m)m.style.display='none';
    if(!k)return sy('Get on your bicycle, or on foot, to race the clock.');const pb=load()[k],p=P.position;
    run={k,x:p.x,z:p.z,lx:p.x,lz:p.z,t0:0};hud.style.display='block';hud.textContent=RUNS[k].n+': go '+gcDist(RUNS[k].m)+(pb?' · best '+pb+' s':'')};
  const btn=document.getElementById('sprintBtn');if(btn)btn.onclick=gcSprint;
})();
;

// #### 84-market-gear-vehicles.js
// ================= v188 MARKET: sell gear and vehicles to townspeople =================
// Private sale at 55% of the dealership price (gear at a flat price). No listing wait; the Market panel opens this from "Sell gear & vehicles".
(() => {
  const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
  const ae=(a,b)=>{try{achEvent('stat',a,b)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  const rd=k=>{try{return JSON.parse(localStorage.getItem('gc_'+k+'_'+uid())||'{}')||{}}catch(e){return{}}};
  const sv=(k,o)=>{try{localStorage.setItem('gc_'+k+'_'+uid(),JSON.stringify(o));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const money=n=>{missionReward+=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}};
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:61;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  document.body.appendChild(box);
  const BT='min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid #567;color:#fff;font:inherit;background:#182330';
  const row=(a,b)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #234"><span>'+a+'</span><span style="white-space:nowrap">'+b+'</span></div>';
  let armed=null,items=[];
  function build(){items=[];const d=rd('outdoor');
    if(d.sc||d.scope)items.push({n:'🔭 Rifle scope',p:40,take(){const o=rd('outdoor');o.sc=0;o.scope=0;sv('outdoor',o)}});
    if(d.camo)items.push({n:'🌲 Camo',p:25,take(){const o=rd('outdoor');o.camo=false;sv('outdoor',o)}});
    if(d.bait>0)items.push({n:'🪱 Fishing bait ×'+(d.bait|0),p:(d.bait|0),take(){const o=rd('outdoor');o.bait=0;sv('outdoor',o)}});
    const o=rd('veh');
    for(const t in window.gcCARS||{}){const v=o[t];if(!v||!v.have)continue;
      for(const id in v.have){const m=gcCARS[t][1].find(x=>x[0]===id);if(!m)continue;const kind=v.have[id];
        items.push({n:'🚗 '+m[1]+' ('+kind+')',p:Math.floor(m[kind==='new'?2:3]*.55),veh:[t,id]})}}}
  function render(note){build();
    box.innerHTML='<div style="width:min(420px,94vw);max-height:82vh;overflow:auto;background:#0b1118;color:#fff;border-radius:16px;padding:14px">'
      +row('<b>🚗 Sell gear &amp; vehicles</b><br><small>A townsperson pays 55% of the dealer price. Hunting rifles stay with their license.</small>','<button data-x style="'+BT+'">Close</button>')
      +(note?'<p><b>'+note+'</b></p>':'')
      +(items.map((it,k)=>row(it.n+'<br><small>$'+it.p.toLocaleString()+'</small>','<button data-k="'+k+'" style="'+BT+(armed===k?';background:#a63a2a':'')+'">'+(armed===k?'Tap again':'Sell')+'</button>')).join('')||'<p><small>Nothing to sell yet.</small></p>')+'</div>'}
  function sell(it){
    if(it.veh){if(typeof drv!=='undefined'&&drv)return 'Get out of your vehicle first.';
      const[t,id]=it.veh,o=rd('veh'),w=o[t];if(!w||!w.have[id])return '';
      delete w.have[id];const left=Object.keys(w.have);if(!left.length)delete o[t];else if(w.use===id)w.use=left[0];sv('veh',o);
      try{vs.filter(x=>x.t===t&&x.model===id).forEach(killVeh);vs=vs.filter(x=>!(x.t===t&&x.model===id))}catch(e){}
      ae('mkt_veh_sales',1)}
    else{it.take();ae('mkt_gear_sales',1)}
    money(it.p);try{gcSfx('door')}catch(e){}sy('💵 Sold for $'+it.p.toLocaleString()+'.');return 'Sold for $'+it.p.toLocaleString()+'.'}
  box.onclick=e=>{if(e.target===box){box.style.display='none';return}const b=e.target.closest('button');if(!b)return;
    if('x' in b.dataset){box.style.display='none';return}
    const k=+b.dataset.k,it=items[k];if(!it)return;if(armed!==k){armed=k;render();return}armed=null;render(sell(it))};
  window.gcMarketAssets=()=>{armed=null;render();box.style.display='flex'};
})();
;

// #### 85-phone-shop.js
// ================= v189 PHONE SHOP: a Shop app on the phone (order a plane, open the dealership) =================
(() => {
  const apps=document.getElementById('phApps');if(!apps)return;
  const ae=a=>{try{achEvent('stat',a,1)}catch(e){}};
  const b=document.createElement('button');b.type='button';b.textContent='🛍️ Shop';b.style.cssText='margin-left:8px';apps.appendChild(b);
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:64;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';document.body.appendChild(box);
  const BT='min-height:40px;padding:6px 12px;margin:4px 6px 0 0;border-radius:10px;border:1px solid #567;color:#fff;font:inherit;background:#182330';
  let note='';
  function render(){const p=window.gcPlaneOwned&&gcPlaneOwned(),mins=p?Math.ceil((p.due-Date.now())/6e4):0;
    box.innerHTML='<div style="width:min(360px,94vw);background:#0b1118;color:#fff;border-radius:16px;padding:14px"><b>🛍️ Shop</b> <small>Wallet $'+Math.floor(missionReward).toLocaleString()+'</small>'
      +(note?'<p><b>'+note+'</b></p>':'')
      +'<p>✈️ <b>Plane</b> · $25,000 fast, $20,000 next day<br><small>'+(!p?'Delivered to the nearest airport in 10 minutes, or the next game day for less.':mins>0?'On the way: about '+(mins>120?Math.ceil(mins/60)+' hours':mins+' min')+'.':'Delivered. Find the airport in Maps.')+'</small></p>'
      +(!p?'<button data-p style="'+BT+';background:#1f6f43">Fast $25,000</button><button data-pd style="'+BT+';background:#2457a6">Next day $20,000</button>':p.due<=Date.now()?'<button data-g style="'+BT+'">Open maps</button><button data-s style="'+BT+'">Plane shop (sell back)</button>':'')
      +'<p>🚗 <b>Cars, bikes and scooters</b><br><small>Buy new or used at a dealership.</small></p><button data-d style="'+BT+'">Open dealership</button>'
      +'<div><button data-x style="'+BT+'">Close</button></div></div>'}
  b.onclick=()=>{const m=document.getElementById('menuPop');if(m)m.style.display='none';note='';ae('shop_opens');render();box.style.display='flex'};
  box.onclick=e=>{const t=e.target.closest('button');if(e.target===box||t&&'x' in t.dataset){box.style.display='none';return}if(!t)return;
    if('p' in t.dataset)note=gcPlaneBuy();
    else if('pd' in t.dataset)note=gcPlaneBuy(true);
    else if('g' in t.dataset){box.style.display='none';gcGps();return}
    else if('s' in t.dataset){box.style.display='none';gcPlaneShop();return}
    else if('d' in t.dataset){box.style.display='none';const d=document.getElementById('dealerBtn');if(d)d.click();return}
    render()};
  setInterval(()=>{if(box.style.display==='flex')render()},30000);
})();
;

// #### 86-car-damage.js
// ================= v190 CAR DAMAGE: body roll in turns, a damage meter, repair bill =================
// Realistic mode only for body roll (Driving feel toggle). Damage is non-graphic: a percent meter, slower top speed, and a repair bill.
// Saved as gc_damage_<id> = {car:%, moto:%}. window.gcDamage = {add(type,pct), fix(type), get(type)}.
(() => {
  const TYPES=['car','moto'],RATE=3,MAXSLOW=.3;
  const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest',key=()=>'gc_damage_'+uid();
  const ae=n=>{try{achEvent('stat',n,1)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  let D={},told=0,lastKey='';
  const load=()=>{if(lastKey===key())return;lastKey=key();try{D=JSON.parse(localStorage.getItem(key())||'{}')||{}}catch(e){D={}}};
  const save=()=>{try{localStorage.setItem(key(),JSON.stringify(D));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const get=t=>{load();return Math.max(0,Math.min(100,D[t]||0))};
  const add=(t,p)=>{if(!TYPES.includes(t))return;load();const was=get(t);D[t]=Math.min(100,was+p);save();
    if(was<50&&D[t]>=50&&Date.now()-told>6e4){told=Date.now();sy('🔧 Your '+(t==='moto'?'motorcycle':'car')+' is rattling. Get it repaired.')}};
  const fix=t=>{load();if(D[t]){D[t]=0;save()}};
  window.gcDamage={add,fix,get};
  // slower when damaged
  if(window.GARAGE){const eff=GARAGE.eff;GARAGE.eff=t=>{const e=eff(t),d=TYPES.includes(t)?get(t):0;if(!d)return e;
    return Object.assign({},e,{max:e.max*(1-MAXSLOW*d/100),ac:e.ac*(1-.2*d/100)})}}
  // roll in turns + impact damage
  let prevH=null,prevV=null,roll=0,pitch=0;
  const arcade=()=>{try{return localStorage.getItem('gc_drive')==='arcade'}catch(e){return false}};
  const step=window.driveStep;
  window.driveStep=function(dt,f,r){const v=drv,t=v&&v.t,hits=window.gcHits||0,before=v?v.v:0,h0=v?v.h:0;
    step(dt,f,r);
    if(!v||v!==drv||!TYPES.includes(t)||window.HIN)return;
    const drop=before-v.v;if(before>6&&drop>3&&!K.Space){add(t,Math.min(25,drop*RATE));ae('impacts')}
    if(t==='car'&&!arcade()&&v.body&&Math.abs(v.body.rotation.z)<.15){let w=v.h-h0;if(w>3)w-=6.283;if(w<-3)w+=6.283;
      const target=Math.max(-.07,Math.min(.07,(w/Math.max(dt,.001))*v.v*.0012));roll+=(target-roll)*Math.min(1,dt*6);v.body.rotation.z=roll}
    // v191: nose dips under braking, lifts a little when pulling away
    if(t==='car'&&!arcade()&&v.body){const a=(Math.abs(before)-Math.abs(v.v))/Math.max(dt,.001);
      pitch+=(Math.max(-.025,Math.min(.05,a*.004))*(v.v<0?-1:1)-pitch)*Math.min(1,dt*7);v.body.rotation.x=pitch}};
  // meter and repair button
  const hud=document.createElement('div');
  hud.style.cssText='display:none;position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:20;background:#000a;color:#fff;border-radius:12px;padding:6px 10px;font:12px system-ui';
  document.body.appendChild(hud);
  hud.onclick=e=>{if(!e.target.closest('button'))return;const v=drv;if(!v||!TYPES.includes(v.t)||Math.abs(v.v)>.5)return;const d=get(v.t),cost=Math.max(5,Math.round(d*3));
    if(Math.floor(missionReward)<cost){sy('A repair costs $'+cost+'.');return}
    missionReward-=cost;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(x){}
    fix(v.t);ae('repairs');try{gcSfx('door')}catch(x){}sy('🔧 Repaired for $'+cost+'. Runs like new.')};
  setInterval(()=>{try{const v=drv;if(!v||!TYPES.includes(v.t)||window.HIN){hud.style.display='none';return}const d=Math.round(get(v.t));
    if(!d){hud.style.display='none';return}const still=Math.abs(v.v)<=.5;
    hud.innerHTML='🔧 Damage '+d+'%'+(still?' <button style="margin-left:6px;min-height:30px;border-radius:8px;border:1px solid #fff6;background:#1f6f43;color:#fff;font:inherit">Repair $'+Math.max(5,d*3)+'</button>':' <small>(stop to repair)</small>');
    hud.style.display='block';
    // v229: sit just above the joystick (wherever the player put it) instead of on top of it
    const js=document.getElementById('js');if(js){const r=js.getBoundingClientRect();if(r.width>0){hud.style.left=Math.max(10,Math.round(r.left))+'px';hud.style.bottom=Math.round(innerHeight-r.top+8)+'px'}}}catch(e){}},500);
})();
;

// #### 87-phone-screens.js
// ================= v193 PHONE SCREENS: Messages and Bank screens inside the phone menu =================
// Runs after every earlier file, so all globals defined above (THREE, player, achEvent, gcSfx, ...) are available.
// Keep it self-contained; export only what other files need, e.g. window.myFeature = {...}.
(() => {
  const menu=document.getElementById('menuPop'),card=menu&&menu.querySelector('.popCard'),apps=document.getElementById('phApps'),D=window.gcPhoneData;
  if(!card||!apps||!D)return;
  const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  const st=document.createElement('style');
  st.textContent='#menuPop .popCard.scr>:not(h2):not(#phIn){display:none!important}#phIn{display:none}.scr #phIn{display:block}#phIn button{min-height:40px;padding:6px 12px;margin-top:6px;border-radius:10px;border:1px solid #567;background:#182330;color:#fff;font:inherit}#phIn .c{background:#15222f;border-radius:14px;padding:10px 12px;margin:8px 0}#phIn .c small{display:block;opacity:.65}';
  document.head.appendChild(st);
  const scr=document.createElement('div');scr.id='phIn';card.appendChild(scr);
  const home=()=>card.classList.remove('scr');
  function show(v){
    let h='<button data-back>‹ Back</button>';
    if(v==='bank'){h+='<div class="c"><small>Wallet</small><b>$'+D.wallet().toLocaleString()+'</b><small>Savings at the bank</small><b>$'+D.bank().toLocaleString()+'</b></div><p>Visit a bank to deposit or withdraw.</p><button data-gps>Open maps</button>';try{achEvent('stat','phone_bank',1)}catch(e){}}
    else h+=D.msgs().map(m=>'<div class="c"><small>'+(m.nw?'● ':'')+esc(m.f)+' · '+esc(new Date(m.t).toLocaleDateString([],{month:'short',day:'numeric'}))+'</small>'+esc(m.x)+(m.a?'<br><button data-act="'+m.a+'">'+esc(m.al)+'</button>':'')+'</div>').join('')||'<p>No messages yet.</p>';
    scr.innerHTML=h;menu.style.display='flex';card.classList.add('scr');card.scrollTop=0}
  scr.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if('back' in b.dataset)return home();
    home();menu.style.display='none';if('gps' in b.dataset){if(window.gcGps)gcGps()}else D.act(b.dataset.act)});
  window.gcPhone=()=>{try{achEvent('stat','phone_opens',1)}catch(e){}show('msgs')};
  const bank=document.createElement('button');bank.type='button';bank.textContent='🏦 Bank';bank.style.marginLeft='8px';apps.appendChild(bank);
  bank.onclick=e=>{e.stopPropagation();show('bank')};
  document.getElementById('menuBtn').addEventListener('click',home);
})();
;

// #### 88-tracts.js
// ================= v194 TRACTS: carry gospel tracts, buy them at a church, hand them out to people nearby =================
// Shown in MENU > Inventory > Tracts. Saved as gc_tracts_<account|guest> = {n, given}. Tuning: PACK, COST, MAXN, ACCEPT.
// Nobody is pressured: a person may politely say no, and the tract stays with you. The tract mission (13-missions-interactive.js) is unchanged.
// Stats: tract_buys, tract_hand (also feeds the older tracts_given), tract_read.
(() => {
  const PACK=10,COST=10,MAXN=50,ACCEPT=.7,RANGE=4,CHURCH=60;
  const uid=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
  const key=()=>'gc_tracts_'+uid();
  const ld=()=>{try{const o=JSON.parse(localStorage.getItem(key())||'{}')||{};return{n:o.n|0,given:o.given|0}}catch(e){return{n:0,given:0}}};
  const sv=o=>{try{localStorage.setItem(key(),JSON.stringify(o));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const ae=(a,n)=>{try{achEvent('stat',a,n||1)}catch(e){}},sy=t=>{try{say(t)}catch(e){}};
  const peds=()=>(window.gcNpcKit&&gcNpcKit.peds)||[];
  const dist=n=>n.v?0:Math.hypot(n.m.position.x-P.position.x,n.m.position.z-P.position.z);
  const nearPed=()=>{let b=null,bd=RANGE;for(const n of peds()){const d=dist(n);if(d<bd&&!(n.downT>0)){bd=d;b=n}}return b};
  const nearChurch=()=>{let hit=false;try{const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const c of ch.churches||[])if(Math.hypot(c.x-x,c.z-z)<CHURCH)hit=true})}catch(e){}return hit};
  const money=n=>{missionReward+=n;const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);try{window.cpDirty&&cpDirty()}catch(e){}};
  const YES=['Thank you. I’ll read it tonight.','Oh, a little booklet. Thanks, I’ll look at it.','Thanks. Somebody at work mentioned church the other day.','That’s kind of you. I’ll keep it.'];
  const NO=['No thanks, but you have a nice day.','Not today, thank you.','I’m okay, but I appreciate you asking.'];
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  // v239: the Distribute Gospel Tracts mission uses up your own tracts first (one per house), and the church pays back $2 each
  window.gcTractUse=()=>{const o=ld();if(o.n<=0)return false;o.n--;o.given++;sv(o);ae('tract_hand');return true};
  const T={
    n:()=>ld().n,
    canBuy:()=>nearChurch(),
    buy(){const o=ld();if(!nearChurch())return sy('Tracts are given out at churches. Walk up to one first.');
      if(o.n>=MAXN)return sy('You are carrying as many tracts as you can ('+MAXN+').');
      if(Math.floor(missionReward)<COST)return sy('A pack of tracts costs $'+COST+'.');
      money(-COST);o.n=Math.min(MAXN,o.n+PACK);sv(o);ae('tract_buys');try{gcSfx('cash')}catch(e){}sy('📜 You picked up '+PACK+' tracts from the church table.')},
    give(){if(typeof drv!=='undefined'&&drv)return sy('Get out of your vehicle first.');
      if(window.HIN)return sy('Take it outside to hand one out.');
      const o=ld();if(o.n<1)return sy('You have no tracts. Pick some up at a church.');
      const p=nearPed();if(!p)return sy('Walk up to someone first (within a few steps), then try again.');
      if(Math.random()<ACCEPT){o.n--;o.given++;sv(o);ae('tract_hand');ae('tracts_given');try{gcSfx('click')}catch(e){}sy('📜 '+pick(YES));if(Math.random()<.35)ae('tract_read')}
      else sy('🙂 '+pick(NO)+' (You keep your tract.)')}
  };
  window.gcTracts=T;
  // v240 GIFTS in the Inventory: Christmas gift bags, Thanksgiving food boxes and Easter baskets. A pack of 5 costs $12 at a church. Hand one to someone nearby (always welcome), or the seasonal mission uses yours first and the church pays back $3 each.
  const GK={xmas:['Christmas gift bags','🎁','gift bag',['“Merry Christmas! Thank you, that is so kind.”','“A gift just for me? God bless you.”']],food:['Thanksgiving food boxes','🥫','food box',['“This will feed my family. Thank you.”','“Happy Thanksgiving to you too.”']],egg:['Easter baskets','🧺','basket',['“He is risen! Thank you for this.”','“The kids will love it.”']]},GP=5,GC=12,GMAX=25;
  const gkey=()=>'gc_gifts_'+uid();
  const gld=()=>{try{const o=JSON.parse(localStorage.getItem(gkey())||'{}')||{};return{xmas:o.xmas|0,food:o.food|0,egg:o.egg|0}}catch(e){return{xmas:0,food:0,egg:0}}};
  const gsv=o=>{try{localStorage.setItem(gkey(),JSON.stringify(o));if(window.gcCloudSave)gcCloudSave()}catch(e){}};
  const gbuy=k=>{const o=gld();if(!nearChurch())return sy('Gifts are given out at churches. Walk up to one first.');if(o[k]>=GMAX)return sy('You are carrying as many as you can ('+GMAX+').');if(Math.floor(missionReward)<GC)return sy('A pack of '+GP+' costs $'+GC+'.');money(-GC);o[k]=Math.min(GMAX,o[k]+GP);gsv(o);ae('gift_buys');try{gcSfx('cash')}catch(e){}sy(GK[k][1]+' You picked up '+GP+' '+GK[k][0].toLowerCase()+' from the church.')};
  const ggive=k=>{if(typeof drv!=='undefined'&&drv)return sy('Get out of your vehicle first.');if(window.HIN)return sy('Take it outside to hand one out.');const o=gld();if(o[k]<1)return sy('You have none left.');const p=nearPed();if(!p)return sy('Walk up to someone first (within a few steps), then try again.');o[k]--;gsv(o);ae('gift_hand');try{gcSfx('click')}catch(e){}sy(GK[k][1]+' '+pick(GK[k][3]))};
  window.gcGiftUse=stat=>{const k={gifts_given:'xmas',food_given:'food',eggs_given:'egg'}[stat];if(!k)return false;const o=gld();if(o[k]<=0)return false;o[k]--;gsv(o);ae('gift_hand');return true};
  // Inventory tab (77-inventory.js reads this lazily)
  window.gcInvTracts=()=>{const o=ld(),r=[];
    if(o.n>0)r.push(['Gospel tracts','×'+o.n,[['Hand one out',()=>T.give()]]]);
    if(nearChurch())r.push(['Tract pack ('+PACK+')','$'+COST,[['Buy',()=>T.buy()]]]);
    const g=gld();Object.keys(GK).forEach(k=>{if(g[k]>0)r.push([GK[k][0],'×'+g[k],[['Hand one out',()=>ggive(k)]]]);if(nearChurch())r.push([GK[k][0]+' ('+GP+')','$'+GC,[['Buy',()=>gbuy(k)]]])});
    return r};
})();
;
