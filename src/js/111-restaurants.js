// ================= v233 RESTAURANTS: about 40 popular chains (and local places) you can walk into, order, sit down and eat at =================
// Any mapped fast food place, restaurant, cafe or diner (bk fast / food / coffee / diner) can be entered with E at the door. Chain names come from the real map (p.nm),
// so a McDonald's, Burger King, Wendy's, Starbucks, Denny's ... that exists in the real world exists here, with its own colors, sign and menu (CHAINS below). Other places get a generic look from their name.
// COUNTER places (fast food, pizza, subs, coffee ...): order at the counter, pay cash or card, wait for the order number, PICK UP the tray, carry it to a table, sit (E at a chair), say grace if you like, eat.
// SIT-DOWN places (breakfast, casual, Italian, steak ...): sit at a table or booth first, order from the table (tip: 0 / 10 / 15 / 20%), the food is brought to you, eat.
// Take away: food goes into your pack as "(to go)" items (ids rk_<kind>, added through gcAddItems in 27). Leaving with food on the tray bags it for you, so nothing is ever lost.
// Combo deal: a main + a side + a drink in one order is 10% off. Eating at a table restores 20% more and a little energy. Prices follow the country like the grocery stores.
// Tuning: CHAINS (name regex, style, colors, hours), MENUS (per style), KIND (what each dish restores), EAT_SEC, DINE_BONUS, COMBO_OFF.
// Saved: gc_chains_<id> (chain ids you have eaten at). Stats: dinein_meals, restaurant_meals, restaurant_spent, tips_given, combos_bought, trays_cleared, graces_said, takeaway_orders, chains_tried, restaurant_visits.
(() => {
  const $ = id => document.getElementById(id);
  const RX = -30000, RZ = -43000, H = 3.6, RANGE = 4.5, EAT_SEC = 2.4, DINE_BONUS = 1.2, COMBO_OFF = .1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ae = (a, b, c) => { try { achEvent(a, b, c) } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hr = h => h >= 24 ? 'midnight' : ((h % 12) || 12) + (h >= 12 ? ' PM' : ' AM');
  const uid = () => (typeof acct !== 'undefined' && acct) ? 'u' + acct.id : 'guest';
  const css = c => '#' + ('000000' + c.toString(16)).slice(-6);
  const lum = c => ((c >> 16 & 255) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11) / 255;
  const mix = (a, b, t) => { const f = s => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return f(16) << 16 | f(8) << 8 | f(0) };
  const ink = c => lum(c) > .6 ? 0x1b1b1b : 0xffffff;
  const funds = () => Math.floor(missionReward);
  function setFunds(d) { missionReward = Math.max(0, missionReward + d); const f = $('funds'); if (f) f.textContent = 'Wallet: $' + Math.floor(missionReward); if (window.cpDirty) window.cpDirty() }
  const localMul = () => { try { const m = window.gcFuelMul ? gcFuelMul() : 1; return Math.max(.7, Math.min(1.5, .7 + .3 * m)) } catch (e) { return 1 } };

  // ---------- the food: id: [name, emoji, food, water, energy, group, shape, color] ----------
  const KIND = {
    burger: ['Burger', '🍔', 35, 0, 0, 'main', 'wrap', 0xe0b060], dburger: ['Double burger', '🍔', 50, 0, 0, 'main', 'wrap', 0xd9a24c], chsand: ['Chicken sandwich', '🥪', 40, 0, 0, 'main', 'wrap', 0xe8c98a],
    nuggets: ['Chicken nuggets', '🍗', 28, 0, 0, 'main', 'box', 0xc98a3c], tender: ['Chicken tenders', '🍗', 34, 0, 0, 'main', 'box', 0xc4802f], bucket: ['Fried chicken meal', '🍗', 60, 5, 0, 'main', 'plate', 0xb8742a],
    wings: ['Wings', '🍗', 38, 0, 0, 'main', 'plate', 0xc2602a], taco: ['Taco', '🌮', 22, 0, 0, 'main', 'wrap', 0xe9c46a], burrito: ['Burrito', '🌯', 48, 0, 0, 'main', 'wrap', 0xd8c3a0],
    bowl: ['Rice bowl', '🍛', 55, 5, 0, 'main', 'plate', 0xa96b3a], pizza: ['Pizza slices', '🍕', 45, 0, 0, 'main', 'box', 0xc9873a], sub: ['Sub sandwich', '🥖', 50, 0, 0, 'main', 'wrap', 0xdcc08a],
    hotdog: ['Chili dog', '🌭', 32, 0, 0, 'main', 'wrap', 0xc9783a], bagel: ['Bagel', '🥯', 28, 0, 0, 'main', 'wrap', 0xd9b574], bkfast: ['Breakfast sandwich', '🥪', 36, 0, 0, 'main', 'wrap', 0xe3c27a],
    platter: ['Breakfast platter', '🍳', 70, 5, 0, 'main', 'plate', 0xf0d36a], pancakes: ['Pancake stack', '🥞', 60, 0, 0, 'main', 'plate', 0xd9a35a], burgerplate: ['Burger plate', '🍔', 70, 0, 0, 'main', 'plate', 0xc98a3c],
    chickenplate: ['Chicken plate', '🍗', 75, 5, 0, 'main', 'plate', 0xc98a3c], steak: ['Steak dinner', '🥩', 92, 5, 0, 'main', 'plate', 0x7b3a22], ribs: ['Ribs plate', '🍖', 85, 0, 0, 'main', 'plate', 0x8a3d1f],
    pasta: ['Pasta dish', '🍝', 80, 5, 0, 'main', 'plate', 0xe2a33a], fish: ['Fish and chips', '🐟', 70, 0, 0, 'main', 'plate', 0xd7a24a],
    fries: ['Fries', '🍟', 15, 0, 0, 'side', 'fries', 0xf2c230], chips: ['Chips', '🥔', 12, 0, 0, 'side', 'box', 0xe8b84a], nachos: ['Nachos', '🧀', 20, 0, 0, 'side', 'plate', 0xe9a93a],
    breadst: ['Breadsticks', '🥖', 15, 0, 0, 'side', 'box', 0xd9a35a], salad: ['Garden salad', '🥗', 25, 10, 0, 'side', 'plate', 0x58a84a], hashbrown: ['Hash browns', '🥔', 18, 0, 0, 'side', 'box', 0xd9a640],
    soup: ['Soup', '🍲', 35, 10, 0, 'side', 'plate', 0xc45a2a],
    kids: ['Kids meal', '🧒', 40, 10, 0, 'kids', 'box', 0xe8a03a],   // v238: small, cheap, on most menus (not coffee or donut shops)
    soda: ['Soda', '🥤', 0, 30, 0, 'drink', 'cup', 0xd23a3a], tea: ['Sweet tea', '🧋', 0, 30, 0, 'drink', 'cup', 0xa8651e], lemonade: ['Lemonade', '🍋', 2, 28, 0, 'drink', 'cup', 0xf0e060],
    shake: ['Milkshake', '🥤', 12, 18, 0, 'drink', 'cup', 0xf4d8e0], latte: ['Latte', '☕', 4, 15, 30, 'drink', 'cup', 0xe8d8c0], drip: ['Brewed coffee', '☕', 0, 12, 28, 'drink', 'cup', 0x5a3a22],
    icedcoffee: ['Iced coffee', '🧋', 2, 20, 25, 'drink', 'cup', 0x8a5a36], cocoa: ['Hot chocolate', '☕', 8, 12, 5, 'drink', 'cup', 0x6b3a22], water: ['Bottled water', '💧', 0, 25, 0, 'drink', 'cup', 0x7cc4ff],
    icecream: ['Ice cream cone', '🍦', 12, 4, 0, 'dessert', 'cup', 0xf4ecd8], donut: ['Donut', '🍩', 12, 0, 0, 'dessert', 'wrap', 0xe79ab0], pie: ['Apple pie', '🥧', 14, 0, 0, 'dessert', 'wrap', 0xc98a3c],
    cookie: ['Cookie', '🍪', 10, 0, 0, 'dessert', 'wrap', 0xb5793a], pastry: ['Pastry', '🥐', 18, 0, 0, 'dessert', 'wrap', 0xdfa957]
  };
  // takeaway items for the pack (hidden from shops: h:1)
  try { window.gcAddItems && gcAddItems(Object.keys(KIND).map(k => { const d = KIND[k]; return { id: 'rk_' + k, n: d[0] + ' (to go)', e: d[1], p: 0, f: d[2], w: d[3], en: d[4] || undefined, d: d[3] > d[2] ? 'drinks' : 'food', h: 1 } })) } catch (e) {}

  // ---------- menus per style: [kind, label, price] ----------
  const MENUS = {
    burger: [['burger', 'Cheeseburger', 4], ['dburger', 'Double Burger', 6], ['chsand', 'Crispy Chicken Sandwich', 5], ['nuggets', 'Chicken Nuggets', 4], ['fries', 'French Fries', 2], ['salad', 'Side Salad', 3], ['soda', 'Soda', 2], ['shake', 'Milkshake', 3], ['icecream', 'Ice Cream Cone', 2], ['pie', 'Apple Pie', 2]],
    chicken: [['bucket', 'Chicken Meal', 9], ['chsand', 'Chicken Sandwich', 5], ['tender', 'Chicken Tenders', 6], ['nuggets', 'Nuggets', 4], ['fries', 'Fries', 2], ['salad', 'Coleslaw Salad', 3], ['tea', 'Sweet Tea', 2], ['lemonade', 'Lemonade', 2], ['cookie', 'Cookie', 2]],
    taco: [['taco', 'Taco', 2], ['burrito', 'Burrito', 5], ['bowl', 'Burrito Bowl', 7], ['nachos', 'Nachos', 3], ['chips', 'Chips', 2], ['soda', 'Soda', 2], ['lemonade', 'Fruit Drink', 2], ['cookie', 'Cinnamon Twists', 2]],
    pizza: [['pizza', 'Pizza Slices', 5], ['wings', 'Wings', 7], ['breadst', 'Breadsticks', 4], ['salad', 'Salad', 4], ['soda', 'Soda', 2], ['cookie', 'Cookie', 3]],
    sub: [['sub', 'Footlong Sub', 8], ['chsand', 'Chicken Wrap', 6], ['salad', 'Salad', 6], ['chips', 'Chips', 1], ['soda', 'Soda', 2], ['lemonade', 'Lemonade', 2], ['cookie', 'Cookie', 1]],
    bowl: [['bowl', 'Rice Bowl', 8], ['burrito', 'Burrito', 8], ['taco', 'Tacos', 6], ['chips', 'Chips', 3], ['soda', 'Soda', 2], ['lemonade', 'Lemonade', 2]],
    coffee: [['latte', 'Latte', 4], ['drip', 'Brewed Coffee', 2], ['icedcoffee', 'Iced Coffee', 4], ['cocoa', 'Hot Chocolate', 3], ['bkfast', 'Breakfast Sandwich', 5], ['bagel', 'Bagel', 3], ['pastry', 'Pastry', 3], ['cookie', 'Cookie', 2], ['water', 'Bottled Water', 2]],
    donut: [['donut', 'Donut', 2], ['pastry', 'Pastry', 3], ['bkfast', 'Breakfast Sandwich', 4], ['bagel', 'Bagel', 3], ['drip', 'Coffee', 2], ['icedcoffee', 'Iced Coffee', 3], ['cocoa', 'Hot Chocolate', 3]],
    breakfast: [['platter', 'Breakfast Platter', 11], ['pancakes', 'Pancake Stack', 9], ['bkfast', 'Breakfast Sandwich', 8], ['hashbrown', 'Hash Browns', 4], ['burgerplate', 'Burger Plate', 12], ['soup', 'Soup of the Day', 5], ['drip', 'Coffee', 3], ['soda', 'Soda', 3], ['water', 'Water', 0], ['pie', 'Slice of Pie', 5]],
    casual: [['burgerplate', 'Burger and Fries', 13], ['chickenplate', 'Grilled Chicken Plate', 15], ['wings', 'Wings', 12], ['ribs', 'Ribs Plate', 18], ['salad', 'House Salad', 7], ['nachos', 'Loaded Nachos', 9], ['soda', 'Soda', 3], ['tea', 'Iced Tea', 3], ['pie', 'Dessert Special', 6]],
    italian: [['pasta', 'Pasta Dish', 14], ['chickenplate', 'Chicken Parmesan', 17], ['pizza', 'Flatbread Pizza', 12], ['soup', 'Soup', 6], ['salad', 'Garden Salad', 7], ['breadst', 'Breadsticks', 5], ['soda', 'Soda', 3], ['tea', 'Iced Tea', 3], ['pie', 'Tiramisu', 7]],
    steak: [['steak', 'Steak Dinner', 22], ['ribs', 'Ribs Plate', 19], ['chickenplate', 'Chicken Plate', 15], ['burgerplate', 'Burger', 13], ['fish', 'Fish and Chips', 14], ['salad', 'House Salad', 7], ['soup', 'Soup', 6], ['tea', 'Iced Tea', 3], ['soda', 'Soda', 3], ['pie', 'Dessert', 7]]
  };
  const SITDOWN = { breakfast: 1, casual: 1, italian: 1, steak: 1 };
  const STYLE_HRS = { burger: [6, 23], chicken: [6, 23], taco: [7, 23], pizza: [10, 23], sub: [8, 22], bowl: [10, 22], coffee: [5, 20], donut: [4, 18], breakfast: [6, 22], casual: [11, 23], italian: [11, 22], steak: [11, 22] };

  // ---------- the chains: [id, name, name regex, style, wall/sign color, trim color, extra menu lines, hours (optional)] ----------
  const CH = [
    ['mcd', "McDonald's", /mc ?donald/, 'burger', 0xda291c, 0xffc72c, [], [5, 24]],
    ['bk', 'Burger King', /burger king/, 'burger', 0xe8531e, 0x502314, [['dburger', 'Flame Grilled Burger', 6]]],
    ['wendys', "Wendy's", /^wendy/, 'burger', 0xe2203d, 0xf5e6c8, [['dburger', 'Fresh Beef Burger', 6]]],
    ['jitb', 'Jack in the Box', /jack in the box/, 'burger', 0xe31837, 0xffffff, [['taco', 'Tacos', 1]], [0, 24]],
    ['fiveguys', 'Five Guys', /five guys/, 'burger', 0xd2232a, 0xffffff, [['dburger', 'Loaded Burger', 8], ['fries', 'Big Fries', 4]]],
    ['whata', 'Whataburger', /whataburger/, 'burger', 0xf47b20, 0xffffff, [['dburger', 'Big Patty Burger', 7]], [0, 24]],
    ['innout', 'In-N-Out Burger', /in.?n.?out/, 'burger', 0xe81b23, 0xffd100, [['dburger', 'Double Double', 6], ['shake', 'Shake', 3]], [10, 24]],
    ['carls', "Carl's Jr.", /carls? ?jr/, 'burger', 0xffd100, 0xc8102e, [['dburger', 'Thick Burger', 7]]],
    ['hardees', "Hardee's", /hardee/, 'burger', 0xffd100, 0xc8102e, [['dburger', 'Thick Burger', 7], ['bkfast', 'Biscuit Sandwich', 4]]],
    ['culvers', "Culver's", /culver/, 'burger', 0x0033a0, 0xffffff, [['shake', 'Frozen Custard', 4], ['dburger', 'Butter Burger', 6]]],
    ['dq', 'Dairy Queen', /dairy queen/, 'burger', 0xd2232a, 0x0033a0, [['shake', 'Mega Shake', 4], ['icecream', 'Sundae', 3]]],
    ['sonic', 'Sonic Drive-In', /\bsonic\b/, 'burger', 0x00457c, 0xe8002d, [['hotdog', 'Chili Dog', 3], ['lemonade', 'Slush Drink', 2]]],
    ['arbys', "Arby's", /arby/, 'burger', 0xd71920, 0x4b2e1e, [['sub', 'Roast Beef Sandwich', 6]]],
    ['kfc', 'KFC', /\bkfc\b|kentucky fried/, 'chicken', 0xe4002b, 0xffffff, []],
    ['chickfila', 'Chick-fil-A', /chick.?fil.?a/, 'chicken', 0xe51636, 0xffffff, [['lemonade', 'Fresh Lemonade', 2]], [6, 22]],
    ['popeyes', 'Popeyes', /popeye/, 'chicken', 0xf26f21, 0x3a2a1a, [['chsand', 'Spicy Chicken Sandwich', 5]]],
    ['canes', "Raising Cane's", /raising cane/, 'chicken', 0xe31937, 0xffffff, [['tender', 'Box Combo Tenders', 8]]],
    ['zaxbys', "Zaxby's", /zaxby/, 'chicken', 0xe0301e, 0xffffff, [['wings', 'Wings', 8]]],
    ['wingstop', 'Wingstop', /wingstop/, 'chicken', 0x006938, 0xffffff, [['wings', 'Wings', 8], ['fries', 'Seasoned Fries', 3]], [11, 23]],
    ['tacobell', 'Taco Bell', /taco bell/, 'taco', 0x702082, 0xe8a5d6, [['burrito', 'Big Burrito', 6]], [7, 24]],
    ['deltaco', 'Del Taco', /del taco/, 'taco', 0x00a94f, 0xffffff, [['burrito', 'Big Burrito', 6]], [0, 24]],
    ['chipotle', 'Chipotle', /chipotle/, 'bowl', 0xa81612, 0x441500, [], [10, 22]],
    ['qdoba', 'Qdoba', /qdoba/, 'bowl', 0x7f2b7b, 0xffffff, [], [10, 22]],
    ['panda', 'Panda Express', /panda express/, 'bowl', 0xd1282e, 0xffffff, [['chickenplate', 'Orange Chicken Plate', 9]]],
    ['subway', 'Subway', /\bsubway\b/, 'sub', 0x009743, 0xffc600, []],
    ['jimmyjohns', "Jimmy John's", /jimmy john/, 'sub', 0xb3002d, 0xffffff, []],
    ['jerseymikes', "Jersey Mike's", /jersey mike/, 'sub', 0xe31937, 0x0050a0, []],
    ['firehouse', 'Firehouse Subs', /firehouse sub/, 'sub', 0xc8102e, 0x1c1c1c, []],
    ['panera', 'Panera Bread', /panera/, 'sub', 0x4f6b2c, 0xe8dcc0, [['soup', 'Bread Bowl Soup', 8], ['pastry', 'Bakery Pastry', 3]], [6, 21]],
    ['pizzahut', 'Pizza Hut', /pizza hut/, 'pizza', 0xee3124, 0x231f20, [['pasta', 'Pasta', 8]]],
    ['dominos', "Domino's", /domino/, 'pizza', 0x006491, 0xe31837, []],
    ['papajohns', "Papa John's", /papa john/, 'pizza', 0x00693c, 0xffffff, []],
    ['caesars', 'Little Caesars', /little caesar/, 'pizza', 0xf47c20, 0x1b1b1b, [], [10, 24]],
    ['starbucks', 'Starbucks', /starbucks/, 'coffee', 0x00704a, 0xf2f0eb, [], [5, 21]],
    ['dunkin', "Dunkin'", /dunkin/, 'donut', 0xff671f, 0xda1884, [['icedcoffee', 'Iced Coffee', 3]], [4, 21]],
    ['krispy', 'Krispy Kreme', /krispy kreme/, 'donut', 0x00a94f, 0xffffff, [['donut', 'Glazed Donut', 2]], [5, 22]],
    ['tims', 'Tim Hortons', /tim hortons/, 'donut', 0xc8102e, 0xffffff, [['drip', 'Fresh Coffee', 2]], [5, 22]],
    ['dennys', "Denny's", /denny/, 'breakfast', 0xffc72c, 0xd2232a, [], [0, 24]],
    ['wafflehouse', 'Waffle House', /waffle house/, 'breakfast', 0xffd100, 0x1c1c1c, [['pancakes', 'Waffle', 7]], [0, 24]],
    ['ihop', 'IHOP', /\bihop\b/, 'breakfast', 0x1b5ba8, 0xffffff, [['pancakes', 'Pancake Combo', 11]], [6, 22]],
    ['crackerbarrel', 'Cracker Barrel', /cracker barrel/, 'breakfast', 0x8b5a2b, 0xe2c48a, [['chickenplate', 'Country Fried Chicken', 12]], [6, 22]],
    ['applebees', "Applebee's", /applebee/, 'casual', 0xc8102e, 0xffffff, []],
    ['chilis', "Chili's", /^chili/, 'casual', 0xc8102e, 0x2b2b2b, []],
    ['bww', 'Buffalo Wild Wings', /buffalo wild wings/, 'casual', 0xffc20e, 0x1b1b1b, [['wings', 'Wings', 12]]],
    ['redlobster', 'Red Lobster', /red lobster/, 'casual', 0xc8102e, 0x1d3a5a, [['fish', 'Seafood Platter', 17]]],
    ['olive', 'Olive Garden', /olive garden/, 'italian', 0x6b8e23, 0xf4e7c5, []],
    ['texasroad', 'Texas Roadhouse', /texas roadhouse/, 'steak', 0xb22222, 0x8b5a2b, []],
    ['outback', 'Outback Steakhouse', /outback/, 'steak', 0x7b2d26, 0xe2c48a, []]
  ];
  const CHAINS = CH.map(c => ({ id: c[0], n: c[1], re: c[2], st: c[3], a: c[4], b: c[5], x: c[6] || [], hrs: c[7] || STYLE_HRS[c[3]] }));
  const LOCAL_PAL = [[0xb5532f, 0xf1e2c4], [0x2f6f8f, 0xf4f1e8], [0x6b8a3a, 0xf3ead2], [0x8a3a5a, 0xf5e6ec], [0x3a3a4a, 0xe8c36a], [0xc9822a, 0x2a2a30]];
  const hashS = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h };
  function chainFor(p) {
    const raw = (p.nm || '').toLowerCase().replace(/[’'`.]/g, '').replace(/\s+/g, ' ').trim();
    const rawMatch = raw ? CHAINS.find(c => c.re.test(raw)) : null;
    if (rawMatch) return rawMatch;
    const nm = (p.nm || '').trim(), pal = LOCAL_PAL[hashS(nm || String(p.hid || 0)) % LOCAL_PAL.length];
    const g = { fast: ['burger', 'Fast food restaurant'], food: ['casual', 'Restaurant'], coffee: ['coffee', 'Coffee shop'], diner: ['breakfast', 'Diner'] }[p.bk] || ['burger', 'Restaurant'];
    return { id: 'local', n: nm || g[1], st: g[0], a: pal[0], b: pal[1], x: [], hrs: p.bk === 'food' ? [11, 23] : STYLE_HRS[g[0]], local: 1 };
  }
  const menuOf = C => { const m = (MENUS[C.st] || MENUS.burger).map(l => l.slice()); (C.x || []).forEach(l => { const i = m.findIndex(q => q[1] === l[1]); if (i >= 0) m[i] = l.slice(); else m.push(l.slice()) }); if (!['coffee', 'donut'].includes(C.st) && !m.some(q => q[0] === 'kids')) m.push(['kids', 'Kids Meal', ['casual', 'italian', 'steak', 'breakfast'].includes(C.st) ? 6 : 4]); return m };
  const RBK = /^(fast|food|coffee|diner)$/;
  const isOpen = C => { const h = C.hrs; return tod >= h[0] && tod < h[1] };

  // ---------- saved: chains eaten at ----------
  let chainsSeen = [], chainsFor = '';
  function chainsLoad() { const u = uid(); if (u === chainsFor) return; chainsFor = u; try { const a = JSON.parse(localStorage.getItem('gc_chains_' + u) || '[]'); chainsSeen = Array.isArray(a) ? a : [] } catch (e) { chainsSeen = [] } }
  function chainMark(id) { chainsLoad(); if (id === 'local') return; if (!chainsSeen.includes(id)) { chainsSeen.push(id); try { localStorage.setItem('gc_chains_' + uid(), JSON.stringify(chainsSeen)); if (window.cpDirty) window.cpDirty() } catch (e) {} } ae('max', 'chains_tried', chainsSeen.length) }

  // ---------- 3D helpers ----------
  const gC = {}, mC = {};
  const geo = (w, h, d) => { const k = w + '|' + h + '|' + d; return gC[k] || (gC[k] = new THREE.BoxGeometry(w, h, d)) };
  const mt = (c, e) => { const k = c + '|' + (e || 0); return mC[k] || (mC[k] = new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 })) };
  let cyl = {};
  const cgeo = (r1, r2, h) => { const k = r1 + '|' + r2 + '|' + h; return cyl[k] || (cyl[k] = new THREE.CylinderGeometry(r1, r2, h, 12)) };
  let room = null, S = null, FURN = [], FIX = [], SEATS = [], W = 20, D = 14, HW = 10, HD = 7, Z0 = -3.6, MODE = 'q', STAFF = [], NPCS = [], texs = [];
  function box(g, w, h, d, x, y, z, c, e) { const m = new THREE.Mesh(geo(w, h, d), mt(c, e)); m.position.set(RX + x, y, RZ + z); g.add(m); return m }
  function cyln(g, r1, r2, h, x, y, z, c, e) { const m = new THREE.Mesh(cgeo(r1, r2, h), mt(c, e)); m.position.set(RX + x, y, RZ + z); g.add(m); return m }
  function solid(g, w, h, d, x, z, c) { box(g, w, h, d, x, h / 2, z, c); FURN.push({ x: RX + x, z: RZ + z, w, d }) }
  function board(g, x, y, z, w, h, ry, draw) {
    const cw = 512, ch = Math.round(512 * h / w), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; draw(cv.getContext('2d'), cw, ch);
    const t = new THREE.CanvasTexture(cv); texs.push(t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); m.position.set(RX + x, y, RZ + z); m.rotation.y = ry || 0; g.add(m); return m
  }
  function fitText(c, text, maxW, size, weight) { let s = size; c.font = weight + ' ' + s + 'px sans-serif'; while (c.measureText(text).width > maxW && s > 14) { s -= 2; c.font = weight + ' ' + s + 'px sans-serif' } }
  function nameSign(g, C, x, y, z, w, h, ry) {
    board(g, x, y, z, w, h, ry, (c, cw, ch) => { c.fillStyle = css(C.a); c.fillRect(0, 0, cw, ch); c.strokeStyle = css(C.b); c.lineWidth = 8; c.strokeRect(6, 6, cw - 12, ch - 12); c.fillStyle = css(ink(C.a)); c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, C.n, cw - 50, Math.round(ch * .6), 'bold'); c.fillText(C.n, cw / 2, ch / 2 + 2) })
  }
  function menuBoard(g, C, items, x, y, z, w, h) {
    board(g, x, y, z, w, h, 0, (c, cw, ch) => {
      c.fillStyle = '#1c1c1f'; c.fillRect(0, 0, cw, ch); c.fillStyle = css(C.a); c.fillRect(0, 0, cw, 46); c.fillStyle = css(ink(C.a)); c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, C.n, cw - 30, 32, 'bold'); c.fillText(C.n, cw / 2, 24);
      c.textAlign = 'left'; const lh = (ch - 60) / Math.max(items.length, 1);
      items.forEach((it, i) => { const y0 = 58 + i * lh + lh / 2; c.fillStyle = '#f4f1e8'; fitText(c, it[1], cw - 150, Math.min(30, Math.floor(lh * .62)), 'bold'); c.fillText(it[1], 22, y0); c.textAlign = 'right'; c.fillStyle = css(C.b); c.font = 'bold ' + Math.min(30, Math.floor(lh * .62)) + 'px sans-serif'; c.fillText(it[2] ? '$' + it[2] : 'FREE', cw - 22, y0); c.textAlign = 'left' })
    })
  }
  function person(g, x, z, yaw, col, o) {
    const m = man(col); m.scale.setScalar(.72); m.position.set(RX + x, (o && o.sit) ? -.3 : 0, RZ + z); m.rotation.y = yaw || 0;
    if (o && o.sit) { m.lL.rotation.x = m.lR.rotation.x = -1.45; m.aL.rotation.x = m.aR.rotation.x = -.7 }
    g.add(m); return m
  }
  function food(kind, a) {
    const d = KIND[kind], grp = new THREE.Group(), col = d[7];
    const add = (geom, c, x, y, z) => { const m = new THREE.Mesh(geom, mt(c)); m.position.set(x, y, z); grp.add(m); return m };
    if (d[6] === 'cup') { add(cgeo(.07, .055, .2), kind === 'icecream' ? 0xe8c98a : 0xf4f4f0, 0, .1, 0); add(cgeo(.075, .075, .03), col, 0, .21, 0); if (kind !== 'icecream') add(geo(.015, .1, .015), 0xdd2222, .02, .27, 0) }
    else if (d[6] === 'fries') { add(geo(.16, .14, .09), a, 0, .07, 0); for (let i = -2; i <= 2; i++) add(geo(.02, .1, .02), col, i * .028, .18, 0) }
    else if (d[6] === 'plate') { add(cgeo(.2, .17, .03), 0xf5f5f0, 0, .015, 0); add(geo(.18, .07, .14), col, 0, .065, 0); add(geo(.08, .05, .08), 0x58a84a, .09, .06, .07) }
    else if (d[6] === 'box') { add(geo(.24, .06, .2), mix(a, 0xffffff, .5), 0, .03, 0); add(geo(.18, .05, .14), col, 0, .08, 0) }
    else { add(geo(.22, .1, .16), 0xe9e2cc, 0, .05, 0); add(geo(.16, .09, .12), col, 0, .13, 0) }
    return grp
  }
  function trayGroup(items, a, ax, ay, az) {
    const g = new THREE.Group(); g.position.set(RX + ax, ay, RZ + az);
    const base = new THREE.Mesh(geo(.78, .04, .52), mt(0x2b2b30)); base.position.y = .02; g.add(base); const rim = new THREE.Mesh(geo(.78, .03, .04), mt(a)); rim.position.set(0, .05, .24); g.add(rim);
    const n = items.length, cols = Math.min(n, 4), rows = Math.ceil(n / 4);
    items.forEach((it, i) => { const f = food(it.k, a), cx = (i % 4) - (cols - 1) / 2, cr = Math.floor(i / 4) - (rows - 1) / 2; f.position.set(cx * .24, .04, cr * .22); g.add(f); it.mesh = f });
    return g
  }
  function trashGroup(a, ax, ay, az) {
    const g = new THREE.Group(); g.position.set(RX + ax, ay, RZ + az); const base = new THREE.Mesh(geo(.78, .04, .52), mt(0x2b2b30)); base.position.y = .02; g.add(base);
    [[-.2, .0, 0xe9e2cc], [.1, .08, mix(a, 0xffffff, .3)], [.25, -.05, 0xf4f4f0]].forEach(w => { const m = new THREE.Mesh(geo(.14, .05, .12), mt(w[2])); m.position.set(w[0], .06, w[1]); m.rotation.y = w[0] * 4; g.add(m) }); return g
  }
  let trayMesh = null;
  function dropTrayMesh() { if (trayMesh && trayMesh.parent) trayMesh.parent.remove(trayMesh); trayMesh = null }

  // ---------- build the room ----------
  function build(C) {
    MODE = SITDOWN[C.st] ? 's' : 'q';
    W = MODE === 's' ? 22 : C.st === 'coffee' || C.st === 'donut' ? 16 : 20; D = MODE === 's' ? 16 : C.st === 'coffee' || C.st === 'donut' ? 12 : 14; HW = W / 2; HD = D / 2;
    FURN = []; FIX = []; SEATS = []; STAFF = []; NPCS = []; texs = []; Z0 = -HD + 3.4;
    const g = new THREE.Group(), a = C.a, b = C.b, wallC = mix(b, 0xffffff, .35), floorA = mix(b, 0x888888, .35), floorB = mix(b, 0x555555, .45);
    // floor
    { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = css(floorA); c.fillRect(0, 0, 64, 64); c.fillStyle = css(floorB); c.fillRect(0, 0, 32, 32); c.fillRect(32, 32, 32, 32);
      const t = new THREE.CanvasTexture(cv); texs.push(t); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 2, D / 2); t.magFilter = THREE.NearestFilter;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ map: t })); f.rotation.x = -Math.PI / 2; f.position.set(RX, .01, RZ); g.add(f) }
    box(g, W, .2, D, 0, -.1, 0, 0x777777); box(g, W, .2, D, 0, H + .1, 0, 0xcfcfcc, 0x2a2a28);
    box(g, W, H, .25, 0, H / 2, -HD - .125, wallC); box(g, .25, H, D, -HW - .125, H / 2, 0, wallC); box(g, .25, H, D, HW + .125, H / 2, 0, wallC);
    // color band along the walls
    box(g, W, .5, .06, 0, 1.15, -HD + .03, a); box(g, .06, .5, D, -HW + .03, 1.15, 0, a); box(g, .06, .5, D, HW - .03, 1.15, 0, a);
    // front wall: glass either side of a 2.4 m doorway
    box(g, HW - 1.2, .9, .25, -(HW + 1.2) / 2, .45, HD + .125, wallC); box(g, HW - 1.2, .9, .25, (HW + 1.2) / 2, .45, HD + .125, wallC);
    box(g, HW - 1.2, H - 1.4, .2, -(HW + 1.2) / 2, .9 + (H - 1.4) / 2, HD + .125, 0xbfe4ff, 0x4a7aa0); box(g, HW - 1.2, H - 1.4, .2, (HW + 1.2) / 2, .9 + (H - 1.4) / 2, HD + .125, 0xbfe4ff, 0x4a7aa0);
    box(g, HW - 1.2, .5, .25, -(HW + 1.2) / 2, H - .25, HD + .125, a); box(g, HW - 1.2, .5, .25, (HW + 1.2) / 2, H - .25, HD + .125, a); box(g, 2.4, H - 2.5, .25, 0, 2.5 + (H - 2.5) / 2, HD + .125, a);
    box(g, 2.6, .04, 1.4, 0, .03, HD - .8, 0x2b2b2e);
    for (const lz of [-D * .28, 0, D * .28]) for (const lx of [-W * .3, 0, W * .3]) box(g, 3, .06, .35, lx, H - .03, lz, 0xf0e8cc, 0xd8d0a8);
    // name sign over the door (inside), side posters
    nameSign(g, C, 0, 3.0, HD - .2, 3.6, .55, Math.PI);
    nameSign(g, C, -HW + .15, 2.2, 2, 3, .5, Math.PI / 2); nameSign(g, C, HW - .15, 2.2, 2, 3, .5, -Math.PI / 2);
    const menu = menuOf(C), uni = a;
    if (MODE === 'q') {
      // kitchen behind a full-width service counter
      box(g, W - .4, 1.05, 1.1, 0, .525, Z0, mix(b, 0x333333, .2)); box(g, W - .4, .06, 1.2, 0, 1.08, Z0, 0x333638); box(g, W - .4, .7, .06, 0, .55, Z0 + .58, a);
      FURN.push({ x: RX, z: RZ + Z0, w: W, d: 1.3 }); FURN.push({ x: RX, z: RZ + (-HD + Z0 - .6) / 2, w: W, d: Z0 - .6 + HD });
      box(g, W, H, .2, 0, H / 2, -HD + .1, mix(a, 0xffffff, .15));
      for (let i = 0; i < 3; i++) menuBoard(g, C, menu.slice(Math.floor(i * menu.length / 3), Math.floor((i + 1) * menu.length / 3) + (i === 2 ? 0 : 0)), -6.2 + i * 6.2, 2.25, -HD + .22, 5.2, 2.0);
      nameSign(g, C, 0, 3.25, -HD + .22, 6, .5, 0);
      for (const rx of [-3, 0]) { box(g, .5, .35, .4, rx, 1.28, Z0 - .1, 0x2c3036); box(g, .42, .26, .05, rx, 1.55, Z0 - .25, 0x6dd6a0, 0x2a8a5c) }
      FIX.push({ t: 'order', x: RX - 1.5, z: RZ + Z0 + 1.55, r: 2.2 });
      box(g, 2.2, .1, .9, 5.2, 1.12, Z0, 0xcfcfcf); box(g, 2.2, .5, .06, 5.2, 1.45, Z0 - .4, b); board(g, 5.2, 1.85, Z0 - .38, 1.8, .34, 0, (c, cw, ch) => { c.fillStyle = css(a); c.fillRect(0, 0, cw, ch); c.fillStyle = css(ink(a)); c.font = 'bold 60px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PICK UP', cw / 2, ch / 2) });
      FIX.push({ t: 'pickup', x: RX + 5.2, z: RZ + Z0 + 1.5, r: 2.0 });
      // kitchen equipment and staff
      for (const kx of [-7, -4.5, 6.5]) box(g, 1.6, 1.0, .8, kx, .5, -HD + 1.0, 0xb8bcc2);
      box(g, 3, .12, 1, -5.7, 2.4, -HD + 1.0, 0x9aa0a6); box(g, 6, 1.4, .5, 1, .7, -HD + .6, 0xa6abb2); box(g, 1.2, .5, .8, 3.5, 1.2, -HD + 1.1, 0xe8e8e8);
      [[-3, -HD + 2.5, 'cashier'], [-6.2, -HD + 2.0, 'cook'], [2, -HD + 2.2, 'cook'], [7.5, -HD + 2.2, 'cook']].forEach((s, i) => { const pm = person(g, s[0], s[1], 0, uni); pm.userData.ph = i; STAFF.push(pm) });
      // drink station and bin
      solid(g, .8, 1.5, 1.6, HW - .7, 1, 0x4a5058); box(g, .05, .5, 1.2, HW - 1.12, 1.3, 1, 0x6dd6a0, 0x2a8a5c); FIX.push({ t: 'water', x: RX + HW - 1.9, z: RZ + 1, r: 1.4 });
      cyln(g, .32, .28, .9, HW - .8, .45, HD - 3, 0x3a3f46); FIX.push({ t: 'trash', x: RX + HW - 1.6, z: RZ + HD - 3, r: 1.6 }); FURN.push({ x: RX + HW - .8, z: RZ + HD - 3, w: .7, d: .7 });
      // tables: two rows of four, two chairs each
      let ti = 0;
      for (const tz of [.8, 4]) for (const tx of [-7.5, -3.6, 3.6, 7.5]) { table(g, C, ti++, tx, tz, [[-1.15, 0, Math.PI / 2], [1.15, 0, -Math.PI / 2]], 1.3, .9) }
    } else {
      // sit-down: kitchen pass, host stand, booths and four-seat tables
      box(g, W, H, .2, 0, H / 2, -HD + .1, mix(a, 0xffffff, .15)); box(g, 11, 1.0, .9, 0, .5, -HD + 2.4, mix(b, 0x333333, .2)); box(g, 11, .06, 1.0, 0, 1.03, -HD + 2.4, 0x333638); box(g, 11, .5, .06, 0, .75, -HD + 2.88, a);
      FURN.push({ x: RX, z: RZ + -HD + 1.9, w: W, d: 3.4 }); box(g, 11, .1, .1, 0, 2.1, -HD + 2.4, 0xb8bcc2, 0x806020); for (const lx of [-4, -1.3, 1.3, 4]) box(g, .12, .3, .12, lx, 1.95, -HD + 2.4, 0xffcc66, 0xffaa33);
      for (const kx of [-7.5, -3, 3, 7.5]) box(g, 1.6, 1, .8, kx, .5, -HD + .9, 0xb8bcc2);
      nameSign(g, C, 0, 2.9, -HD + .22, 6.4, .6, 0);
      board(g, -5.5, 2.4, -HD + .22, 3.4, 1.5, 0, (c, cw, ch) => { c.fillStyle = '#26332e'; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#8b6a3d'; c.lineWidth = 10; c.strokeRect(5, 5, cw - 10, ch - 10); c.fillStyle = '#f4f1e8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 44px sans-serif'; c.fillText('Fresh and hot', cw / 2, ch * .35); c.font = '30px sans-serif'; c.fillText('Sit anywhere, we will', cw / 2, ch * .6); c.fillText('bring it to your table', cw / 2, ch * .8) });
      [[-6, -HD + 1.9, 'cook'], [-2, -HD + 1.9, 'cook'], [3, -HD + 1.9, 'cook'], [7, -HD + 1.9, 'cook']].forEach((s, i) => { const pm = person(g, s[0], s[1], 0, uni); pm.userData.ph = i; STAFF.push(pm) });
      solid(g, 1.2, 1.1, .7, 3.6, HD - 2.2, mix(b, 0x333333, .3)); box(g, .4, .3, .3, 3.6, 1.25, HD - 2.2, 0x2c3036); STAFF.push(person(g, 3.6, HD - 3.0, 0, uni));
      let ti = 0;
      for (const sd of [-1, 1]) for (const bz of [-3.8, -.4, 3, 6.0 - .2]) { if (bz > HD - 3) continue; booth(g, C, ti++, sd * (HW - 2.4), bz, sd) }
      for (const tz of [-1.8, 2.4]) for (const tx of [-4.8, 4.8]) table(g, C, ti++, tx, tz, [[-1.25, 0, Math.PI / 2], [1.25, 0, -Math.PI / 2], [0, -.95, 0], [0, .95, Math.PI]], 1.2, 1.0);
      cyln(g, .32, .28, .9, -HW + 1, .45, HD - 2.5, 0x3a3f46); FURN.push({ x: RX - HW + 1, z: RZ + HD - 2.5, w: .7, d: .7 });
    }
    // potted plants by the door
    for (const px of [-HW + 1, HW - 1]) { solid(g, .6, .5, .6, px, HD - 1, 0x7a4a2a); box(g, .7, .8, .7, px, .9, HD - 1, 0x3d8a4a) }
    // other customers (more at lunch and dinner)
    const busy = (tod >= 11 && tod < 13.5) || (tod >= 17 && tod < 20) ? .55 : .3; let k = hashS((S && S.p ? String(S.p.hid) : '0') + Math.floor(tod * 2)) || 3;
    const rnd = () => { k = (k * 1103515245 + 12345) >>> 0; return (k >>> 8) / 16777216 };
    SEATS.forEach(s => { if (rnd() < busy) { s.npc = true; const pm = person(g, s.x - RX, s.z - RZ, s.yaw, [0x8a5a3a, 0x3a6a9a, 0x7a3a6a, 0x4a7a4a, 0xb08a3a][Math.floor(rnd() * 5)], { sit: 1 }); pm.position.y = -.3; NPCS.push(pm); const kk = ['burger', 'fries', 'soda', 'taco', 'pizza', 'latte'][Math.floor(rnd() * 6)], f = food(kk, a); f.position.set(s.x + (s.tx - s.x) * .7, .785, s.z + (s.tz - s.z) * .7); g.add(f) } });
    g.add(gcAmb());
    for (const [lx, lz] of [[-W * .25, -1], [W * .25, -1], [0, D * .25]]) { const l = new THREE.PointLight(0xfff0d8, .3, 15); l.position.set(RX + lx, 3, RZ + lz); g.add(l) }
    sc.add(g); room = g
  }
  function table(g, C, id, tx, tz, seats, tw, td) {
    box(g, tw, .07, td, tx, .75, tz, mix(C.b, 0xffffff, .4)); box(g, tw, .03, .06, tx, .72, tz + td / 2, C.a); box(g, .12, .72, .12, tx, .36, tz, 0x444448); box(g, .6, .04, .6, tx, .02, tz, 0x444448);
    FURN.push({ x: RX + tx, z: RZ + tz, w: tw + .1, d: td + .1 });
    seats.forEach(s => { const sx = tx + s[0], sz = tz + s[1]; box(g, .5, .08, .5, sx, .46, sz, C.a); 
      const bx = sx - Math.sin(s[2]) * .27, bz = sz - Math.cos(s[2]) * .27; box(g, Math.abs(Math.cos(s[2])) > .5 ? .5 : .08, .5, Math.abs(Math.cos(s[2])) > .5 ? .08 : .5, bx, .75, bz, C.a); box(g, .06, .46, .06, sx, .23, sz, 0x444448);
      SEATS.push({ x: RX + sx, z: RZ + sz, yaw: s[2], tx: RX + tx, tz: RZ + tz, tid: id }) })
  }
  function booth(g, C, id, bx, bz, side) {
    const tw = 1.1, td = 1.7; box(g, tw, .07, td, bx, .75, bz, mix(C.b, 0xffffff, .4)); box(g, .14, .72, .14, bx, .36, bz, 0x444448); FURN.push({ x: RX + bx, z: RZ + bz, w: tw + .1, d: td + .1 });
    for (const o of [-1, 1]) { const sx = bx + o * 1.2, yaw = o < 0 ? Math.PI / 2 : -Math.PI / 2; box(g, .7, .46, 1.6, sx, .23, bz, C.a); box(g, .14, .9, 1.6, sx + o * .38, .7, bz, mix(C.a, 0x000000, .15));
      SEATS.push({ x: RX + sx, z: RZ + bz, yaw, tx: RX + bx, tz: RZ + bz, tid: id }) }
  }
  function dispose() {
    if (!room) return; sc.remove(room); texs.forEach(t => t.dispose()); room.traverse(o => { if (o.isMesh && o.material && o.material.map) { o.material.map.dispose(); o.material.dispose() } }); room = null; trayMesh = null; STAFF = []; NPCS = []
  }
  function blk(x, z, r) {
    if (x < RX - HW + .3 + r || x > RX + HW - .3 - r || z < RZ - HD + .3 + r || z > RZ + HD - .3 - r) { if (!(Math.abs(x - RX) < 1 && z > RZ + HD - .9 && z < RZ + HD + 1.2)) return true }
    for (const f of FURN) if (Math.abs(x - f.x) < f.w / 2 + r && Math.abs(z - f.z) < f.d / 2 + r) return true;
    return false
  }
  function camClamp() { cam.position.x = clamp(cam.position.x, RX - HW + .3, RX + HW - .3); cam.position.z = clamp(cam.position.z, RZ - HD + .3, RZ + HD - .3); cam.position.y = clamp(cam.position.y, .4, H - .3) }
  const inside = () => !!(window.HIN && window.HIN.rest && room && S);
  const atDoor = () => inside() && Math.abs(P.position.x - RX) < 1.7 && P.position.z > RZ + HD - 1.5;

  // ---------- the order ----------
  // S.tray = { items:[{k,label}], where:'pending'|'counter'|'carried'|'table'|'done'|'trash', n, readyAt, tid, sit }
  let cart = {}, eatIn = true, tip = 0, tab = 'all', water = 0, eating = null, seat = null, seatT = 0, graceSaid = false;
  const pr = p => p === 0 ? 0 : Math.max(1, Math.round(p * localMul()));
  const lines = () => { const m = menuOf(S.chain); return Object.keys(cart).filter(i => cart[i] > 0 && m[i]).map(i => ({ i: +i, k: m[i][0], label: m[i][1], q: cart[i], p: pr(m[i][2]) })) };
  // v237 DAILY COUPON (once a day per profile, 10 to 25% off, changes each day) and PAY IT FORWARD (add $5 to buy a meal for someone in need)
  const GIVE = 5, dayKey = () => new Date().toLocaleDateString('en-CA'), cpKey = () => 'gc_rcoupon_' + uid();
  let cpOn = false, giveOn = false, usedUsual = false;
  const cpPct = () => { const d = dayKey(); let h = 0; for (let i = 0; i < d.length; i++) h += d.charCodeAt(i); return [10, 15, 20, 25][h % 4] };
  const cpAvail = () => { try { return localStorage.getItem(cpKey()) !== dayKey() } catch (e) { return true } };
  // v243 YOUR USUAL: the last order you paid for at each chain is remembered (gc_rusual_<id>), and one tap fills the order with it again
  const usKey = () => 'gc_rusual_' + uid();
  const usLoad = () => { try { return JSON.parse(localStorage.getItem(usKey()) || '{}') || {} } catch (e) { return {} } };
  const usSave = (name, L) => { try { const o = usLoad(); o[name] = L.map(l => [l.label, l.q]).slice(0, 12); const ks = Object.keys(o); if (ks.length > 60) delete o[ks[0]]; localStorage.setItem(usKey(), JSON.stringify(o)) } catch (e) {} };
  const usualBtn = C => { const u = (usLoad()[C.n] || []).filter(x => menuOf(C).some(q => q[1] === x[0])); return u.length ? '<div class="stabs" style="margin-top:10px"><button data-usual="1">🔁 Order your usual (' + u.reduce((t, x) => t + x[1], 0) + ' items)</button></div>' : '' };
  function usualFill() { const C = S.chain, m = menuOf(C), u = usLoad()[C.n] || []; cart = {}; u.forEach(x => { const i = m.findIndex(q => q[1] === x[0]); if (i >= 0) cart[i] = x[1] }); render() }
  function totals() {
    const L = lines(); let sub = 0, mains = 0, sides = 0, drinks = 0; L.forEach(l => { sub += l.p * l.q; const g = KIND[l.k][5]; if (g === 'main') mains += l.q; else if (g === 'side') sides += l.q; else if (g === 'drink') drinks += l.q });
    const combos = Math.min(mains, sides, drinks), disc = combos > 0 ? Math.round(sub * COMBO_OFF) : 0, b0 = sub - disc, cpd = (cpOn && cpAvail()) ? Math.round(b0 * cpPct() / 100) : 0, base = b0 - cpd, gv = (giveOn && sub > 0) ? pr(GIVE) : 0, tp = MODE === 's' ? Math.round(base * tip / 100) : 0;
    return { L, sub, disc, combos, cpd, gv, base, tip: tp, total: base + tp + gv, count: L.reduce((t, l) => t + l.q, 0) }
  }
  const pop = document.createElement('div'); pop.id = 'restPop'; pop.className = 'pop'; document.body.appendChild(pop);
  const hud = document.createElement('div'); hud.id = 'restHud'; hud.style.cssText = 'display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 74px);z-index:7;background:#14221fe6;border:2px solid #8fc7a1;border-radius:10px;padding:7px 12px;font-size:13px;font-weight:800;color:#fff;text-align:center;max-width:86vw;pointer-events:none'; document.body.appendChild(hud);
  const stand = document.createElement('button'); stand.id = 'restStand'; stand.style.cssText = 'display:none;background:#5a4a2a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800'; stand.textContent = '🧍 STAND UP';
  const bb = document.createElement('button'); bb.id = 'restBtn'; bb.style.cssText = 'display:none;background:#b5532f;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';
  { const st = $('actStack'); if (st) { st.appendChild(bb); st.appendChild(stand) } }
  const wallet = () => '<div style="font-size:13px;margin-bottom:8px">Wallet <b>$' + funds().toLocaleString() + '</b>' + (window.gcAtm && gcAtm.bal() > 0 ? ' &nbsp; Savings $' + gcAtm.bal().toLocaleString() : '') + '</div>';
  const banner = C => '<div style="background:' + css(C.a) + ';color:' + css(ink(C.a)) + ';border-radius:9px;padding:8px 10px;margin-bottom:8px;font-weight:900;border-bottom:4px solid ' + css(C.b) + '">' + esc(C.n) + ' <small style="font-weight:600;opacity:.9">' + (MODE === 's' ? 'table service' : 'order here') + '</small></div>';
  function menuHTML() {
    const C = S.chain, m = menuOf(C), T = totals(), tabs = ['all', 'main', 'side', 'drink', 'dessert'];
    const rows = m.map((it, i) => ({ it, i })).filter(r => tab === 'all' || KIND[r.it[0]][5] === tab).map(r => { const d = KIND[r.it[0]], fx = (d[2] ? '🍞+' + d[2] + ' ' : '') + (d[3] ? '💧+' + d[3] + ' ' : '') + (d[4] ? '🔋+' + d[4] : '');
      return '<div class="srow"><span class="si">' + d[1] + '</span><span class="sn">' + esc(r.it[1]) + ' <small>' + fx + (cart[r.i] ? ' · in order ' + cart[r.i] : '') + '</small></span><button data-add="' + r.i + '">' + (r.it[2] ? '$' + pr(r.it[2]) : 'Free') + '</button></div>' }).join('');
    let bk = '';
    if (T.count) {
      bk = '<div style="margin-top:10px;background:#0004;border-radius:10px;padding:8px 10px"><div style="font-size:12px;letter-spacing:1px;color:#a9d8b8;font-weight:900">🧾 YOUR ORDER (' + T.count + ')</div>'
        + T.L.map(l => '<div class="srow" style="margin:3px 0"><span class="sn" style="font-size:13px">' + KIND[l.k][1] + ' ' + esc(l.label) + ' ×' + l.q + '</span><span style="font-size:13px">$' + l.p * l.q + '</span><button data-rem="' + l.i + '" style="min-width:36px;padding:6px 10px;min-height:32px">−</button></div>').join('')
        + (T.disc ? '<div style="font-size:13px;color:#ffd27a;display:flex;justify-content:space-between"><span>🎉 Combo deal (main + side + drink)</span><span>−$' + T.disc + '</span></div>' : (T.count ? '<div style="font-size:11px;opacity:.75">Tip: a main, a side and a drink together is 10% off.</div>' : ''));
      if (cpAvail()) bk += '<div class="stabs" style="margin-top:6px"><button data-cp="1"' + (cpOn ? ' class="on"' : '') + '>🎟️ Today\u2019s coupon: ' + cpPct() + '% off' + (cpOn ? ' \u2705' : '') + '</button></div>' + (T.cpd ? '<div style="font-size:13px;color:#ffd27a;display:flex;justify-content:space-between"><span>🎟️ Coupon</span><span>\u2212$' + T.cpd + '</span></div>' : '');
      bk += '<div class="stabs" style="margin-top:6px"><button data-give="1"' + (giveOn ? ' class="on"' : '') + '>🤝 Pay it forward: buy a meal for someone ($' + pr(GIVE) + ')' + (giveOn ? ' \u2705' : '') + '</button></div>';
      if (MODE === 's') bk += '<div style="margin-top:6px;font-size:12px;opacity:.9">Tip for the staff</div><div class="stabs">' + [0, 10, 15, 20].map(t => '<button data-tip="' + t + '"' + (t === tip ? ' class="on"' : '') + '>' + (t ? t + '%' : 'None') + '</button>').join('') + '</div>' + (T.tip ? '<div style="font-size:13px;display:flex;justify-content:space-between"><span>Tip</span><span>$' + T.tip + '</span></div>' : '');
      else bk += '<div class="stabs" style="margin-top:6px"><button data-eatin="1"' + (eatIn ? ' class="on"' : '') + '>🍽️ Eat here</button><button data-eatin="0"' + (!eatIn ? ' class="on"' : '') + '>🛍️ Take away</button></div>';
      const card = window.gcAtm ? gcAtm.bal() : 0;
      bk += '<div style="display:flex;justify-content:space-between;font-weight:900;margin:6px 0"><span>Total</span><span>$' + T.total + '</span></div><button class="x" data-pay="cash"' + (funds() < T.total ? ' style="opacity:.55"' : '') + '>💵 Pay cash $' + T.total + '</button> ' + (card > 0 ? '<button class="x" data-pay="card"' + (card < T.total ? ' style="opacity:.55"' : '') + '>🏦 Pay by card $' + T.total + '</button> ' : '') + '<button class="x" data-clear>Clear</button></div>'
    } else bk = usualBtn(S.chain) + '<div style="margin-top:10px;font-size:12px;opacity:.8">Tap a price to add it to your order.</div>';
    return '<div class="popCard"><h2>' + KIND.burger[1] + ' Menu <button class="x" data-x>Close</button></h2>' + banner(C) + wallet() + (localMul() !== 1 && Math.abs(localMul() - 1) >= .05 ? '<div style="font-size:12px;opacity:.85;margin-bottom:6px">🌍 Local prices here: ' + (localMul() > 1 ? '+' : '') + Math.round((localMul() - 1) * 100) + '% compared with the US</div>' : '')
      + '<div class="stabs">' + tabs.map(t => '<button data-tab="' + t + '"' + (t === tab ? ' class="on"' : '') + '>' + ({ all: 'All', main: 'Mains', side: 'Sides', drink: 'Drinks', dessert: 'Sweet' })[t] + '</button>').join('') + '</div>' + rows + bk + '</div>'
  }
  function tableHTML() {
    const C = S.chain, tr = S.tray, ing = tr.items;
    const need = window.gcNeedsGet ? gcNeedsGet() : { food: 0, water: 0 };
    return '<div class="popCard"><h2>🍽️ Your table <button class="x" data-x>Close</button></h2>' + banner(C) + '<div style="font-size:13px;margin-bottom:6px">🍞 Food <b>' + Math.round(need.food) + '%</b> &nbsp; 💧 Water <b>' + Math.round(need.water) + '%</b> &nbsp; <small style="opacity:.8">Eating at a table restores 20% more.</small></div>'
      + ing.map(it => { const d = KIND[it.k]; return '<div class="srow"><span class="si">' + d[1] + '</span><span class="sn">' + esc(it.label) + ' <small>' + (d[2] ? '🍞+' + Math.round(d[2] * DINE_BONUS) + ' ' : '') + (d[3] ? '💧+' + Math.round(d[3] * DINE_BONUS) + ' ' : '') + (d[4] ? '🔋+' + d[4] : '') + '</small></span></div>' }).join('')
      + '<div class="stabs" style="margin-top:10px"><button data-grace' + (graceSaid ? ' style="opacity:.5"' : '') + '>🙏 Say grace</button><button data-eat class="on">🍽️ Eat</button><button data-bag>🛍️ Pack it to go</button></div></div>'
  }
  function render() {
    if (!inside()) { pop.style.display = 'none'; return }
    let h = ''; if (pop.dataset.v === 'menu') h = menuHTML(); else if (pop.dataset.v === 'table') h = S.tray && S.tray.where === 'table' && S.tray.items.length ? tableHTML() : '';
    pop.innerHTML = h; pop.style.display = h ? 'flex' : 'none'
  }
  const openPop = v => { pop.dataset.v = v; render() };
  const closePop = () => { pop.dataset.v = ''; pop.style.display = 'none' };

  function pay(card) {
    const T = totals(); if (!T.count) return;
    if (card) { if (!window.gcAtm || gcAtm.bal() < T.total) { say('Not enough in savings for the card: your order costs $' + T.total); return } if (!gcAtm.pay(T.total)) return }
    else if (funds() < T.total) { say('Not enough money: your order costs $' + T.total + ', you have $' + funds()); return }
    if (!card) setFunds(-T.total);
    try { gcSfx('cash') } catch (e) {}
    ae('stat', 'restaurant_spent', T.total); ae('stat', 'restaurant_orders', 1); if (T.combos) ae('stat', 'combos_bought', T.combos); T.L.forEach(l => { if (l.k === 'kids') ae('stat', 'kids_meals', l.q) }); if (T.tip) ae('stat', 'tips_given', T.tip); if (T.cpd) { ae('stat', 'coupons_used', 1); try { localStorage.setItem(cpKey(), dayKey()) } catch (e) {} } if (T.gv) { ae('stat', 'meals_given', 1); try { window.gcJrAdd && gcJrAdd('I bought a meal for someone in need at ' + S.chain.n + '.') } catch (e) {} say('\ud83e\udd1d Your extra meal goes to someone who needs it. \u201cGive, and it will be given to you.\u201d') } if (card) ae('stat', 'card_payments', 1);
    usSave(S.chain.n, T.L); if (usedUsual) ae('stat', 'usual_orders', 1); usedUsual = false;
    const items = []; T.L.forEach(l => { for (let n = 0; n < l.q; n++) items.push({ k: l.k, label: l.label }) });
    cart = {}; tip = 0; cpOn = false; giveOn = false;
    if (MODE === 'q' && !eatIn) { items.forEach(it => { try { gcPackAdd('rk_' + it.k, 1) } catch (e) {} }); ae('stat', 'takeaway_orders', 1); closePop(); say('Paid $' + T.total + '. Your food to go is in your pack (open the pack to eat it).'); return }
    dropTrayMesh(); const n = 100 + Math.floor(Math.random() * 800);
    S.tray = { items, where: 'pending', n, readyAt: performance.now() + ((MODE === 's' ? 8 : 4) + 2 * items.length) * 1000, tid: seat ? seat.tid : -1 };
    closePop(); say(MODE === 's' ? 'Paid $' + T.total + '. Your food will be brought to your table.' : 'Paid $' + T.total + '. Order #' + n + ': wait for your number, then pick it up at the counter.')
  }
  function readyTick() {
    const t = S && S.tray; if (!t || t.where !== 'pending' || performance.now() < t.readyAt) return;
    if (MODE === 's') {
      const s = SEATS.find(q => q.tid === t.tid && q === seat) || SEATS.find(q => q.tid === t.tid); if (!s) { t.where = 'carried'; return }
      t.where = 'table'; placeOnTable(s); try { gcSfx('ding') } catch (e) {}
      const w = person(room, (s.x - RX) + Math.sin(s.yaw + Math.PI / 2) * 1.0, (s.z - RZ) + Math.cos(s.yaw + Math.PI / 2) * 1.0, s.yaw + Math.PI / 2, S.chain.a); setTimeout(() => { if (w.parent) w.parent.remove(w) }, 3500);
      say('Your food has arrived. Press E at your seat to eat.')
    } else {
      t.where = 'counter'; dropTrayMesh(); trayMesh = trayGroup(t.items, S.chain.a, 5.2, 1.18, Z0); room.add(trayMesh); try { gcSfx('ding') } catch (e) {}
      say('Order #' + t.n + ' is ready! Pick it up at the PICK UP counter.')
    }
  }
  function placeOnTable(s) { dropTrayMesh(); trayMesh = trayGroup(S.tray.items, S.chain.a, 0, .79, 0); trayMesh.position.set(s.x + (s.tx - s.x) * .72, .79, s.z + (s.tz - s.z) * .72); room.add(trayMesh); S.tray.tid = s.tid }
  function bag() {
    const t = S && S.tray; if (!t || !t.items.length || t.where === 'done' || t.where === 'trash') { if (t && (t.where === 'done' || t.where === 'trash')) { S.tray = null; dropTrayMesh() } return 0 }
    const n = t.items.length; t.items.forEach(it => { try { gcPackAdd('rk_' + it.k, 1) } catch (e) {} }); S.tray = null; dropTrayMesh(); eating = null; ae('stat', 'takeaway_orders', 1); return n
  }

  // ---------- sitting and eating ----------
  function sit(s) {
    if (s.npc) { say('Somebody is sitting there. Try another seat.'); return }
    if (S.tray && S.tray.where === 'carried') { S.tray.where = 'table'; placeOnTable(s) }
    seat = s; seatT = performance.now(); graceSaid = false; P.position.set(s.x, -.42, s.z); yaw = s.yaw; pitch = -.12; try { gcSfx('click') } catch (e) {}
    if (S.tray && S.tray.where === 'table' && S.tray.tid !== s.tid) { placeOnTable(s) }
    say(S.tray && S.tray.where === 'table' ? 'Press E to say grace and eat.' : MODE === 's' ? 'Press E to look at the menu.' : 'You sit down. Order at the counter and bring your tray here.')
  }
  function standUp() {
    if (!seat) return; eating = null; const s = seat, dx = Math.sin(s.yaw), dz = Math.cos(s.yaw);
    const c = [[-dx * .95, -dz * .95], [0, 1.2], [0, -1.2], [0, 1.8], [0, -1.8], [dx * .5, dz * .5 + 1.4], [-dx * 1.4, -dz * 1.4]]; let px = s.x, pz = s.z;
    for (const o of c) { if (!blk(s.x + o[0], s.z + o[1], .45)) { px = s.x + o[0]; pz = s.z + o[1]; break } }
    seat = null; P.position.set(px, 0, pz); P.rotation.x = 0; closePop();
    if (P.lL) { P.lL.rotation.x = P.lR.rotation.x = 0 }
    const t = S.tray; if (t && t.where === 'done') { if (MODE === 'q') { t.where = 'trash'; dropTrayMesh(); say('Take your tray to the bin (🗑️) to clean up.') } else { S.tray = null; dropTrayMesh(); say('The staff clear your table.') } }
  }
  function startEat() {
    const t = S.tray; if (!t || t.where !== 'table' || !t.items.length || eating) return; closePop(); eating = { t0: performance.now(), i: 0, last: 0 };
    eatNext()
  }
  function eatNext() {
    const t = S.tray; if (!t) { eating = null; return } const it = t.items[0];
    if (!it) { finishMeal(); return }
    eating.cur = it; eating.start = performance.now(); eating.sfx = 0
  }
  function finishMeal() {
    const t = S.tray; eating = null; if (!t) return; t.where = 'done'; dropTrayMesh(); trayMesh = trashGroup(S.chain.a, 0, .79, 0); if (seat) trayMesh.position.set(seat.x + (seat.tx - seat.x) * .72, .79, seat.z + (seat.tz - seat.z) * .72); room.add(trayMesh);
    try { gcEnergyAdd(5) } catch (e) {} ae('stat', 'dinein_meals', 1); ae('stat', 'restaurant_meals', 1); chainMark(S.chain.id); const nd = window.gcNeedsGet ? gcNeedsGet() : { food: 0, water: 0 };
    try { gcSfx('ding') } catch (e) {}
    say('That hit the spot. Food ' + Math.round(nd.food) + '%, water ' + Math.round(nd.water) + '%. Press E or stand up when you are done.')
  }
  function eatTick() {
    if (!eating || !eating.cur) return; const now = performance.now(), el = (now - eating.start) / 1000, t = S && S.tray; if (!t) { eating = null; return }
    if (now - eating.sfx > 550) { eating.sfx = now; try { gcSfx('step') } catch (e) {} }
    if (el >= EAT_SEC) {
      const it = eating.cur, d = KIND[it.k]; t.items.shift(); if (it.mesh && it.mesh.parent) it.mesh.parent.remove(it.mesh);
      try { gcFeedAll(d[2] * DINE_BONUS, d[3] * DINE_BONUS); if (d[4]) gcEnergyAdd(d[4]) } catch (e) {}
      ae('stat', d[3] > d[2] ? 'drinks_drunk' : 'meals_eaten', 1); if (it.k === 'latte' || it.k === 'drip' || it.k === 'icedcoffee') ae('stat', 'coffees', 1);
      eating.cur = null; eatNext()
    }
  }
  const SAYS = ['Thank You, Lord, for this food.', 'Lord, bless this meal and the hands that made it.', 'Thank You, Father, for daily bread.'];
  function grace() { if (graceSaid) { say('You already gave thanks for this meal.'); return } graceSaid = true; try { gcEnergyAdd(4) } catch (e) {} ae('stat', 'graces_said', 1); try { gcSfx('click') } catch (e) {} say('🙏 ' + SAYS[Math.floor(Math.random() * SAYS.length)]); render() }

  // ---------- keys, button, loop ----------
  function fixtureNow() {
    if (!inside() || seat) return null; let best = null, bd = 99;
    for (const f of FIX) { const d = Math.hypot(P.position.x - f.x, P.position.z - f.z); if (d < f.r && d < bd) { bd = d; best = { t: f.t } } }
    for (const s of SEATS) { const d = Math.hypot(P.position.x - s.x, P.position.z - s.z); if (d < 1.15 && d < bd && !s.npc) { bd = d; best = { t: 'seat', s } } }
    return best
  }
  function ctx() {
    if (typeof paused === 'undefined' || paused || over || drv) return null;
    if (inside()) {
      if (pop.style.display === 'flex') return null;
      const t = S.tray;
      if (seat) { if (eating) return null; if (t && t.where === 'table' && t.items.length) return { t: '🍽️ EAT · E', m: 'table' }; if (t && t.where === 'done') return { t: '🧍 STAND UP · E', m: 'stand' }; if (MODE === 's' && !t) return { t: '📖 MENU · E', m: 'menu' }; if (t && t.where === 'pending') return { t: '⏳ WAITING FOR FOOD', m: 'none' }; return { t: '🧍 STAND UP · E', m: 'stand' } }
      if (atDoor()) return { t: '🚪 LEAVE · E', m: 'leave' };
      const f = fixtureNow(); if (!f) return null;
      if (f.t === 'order') return { t: '🧾 ORDER · E', m: 'order' };
      if (f.t === 'pickup') return t && t.where === 'counter' ? { t: '🍽️ PICK UP #' + t.n + ' · E', m: 'pickup' } : t && t.where === 'pending' ? { t: '⏳ ORDER #' + t.n + ' NOT READY', m: 'none' } : null;
      if (f.t === 'seat') return { t: '🪑 SIT DOWN · E', m: 'sit', s: f.s };
      if (f.t === 'trash') return t && t.where === 'trash' ? { t: '🗑️ THROW AWAY TRAY · E', m: 'trash' } : null;
      if (f.t === 'water') return water < 2 ? { t: '💧 FREE WATER CUP · E', m: 'water' } : null;
      return null
    }
    if (window.HIN) return null;
    const p = nearRest(RANGE); if (!p) return null; const C = chainFor(p), op = isOpen(C);
    return op ? { t: '🍔 ENTER ' + C.n.toUpperCase() + ' · E', m: 'enter', p } : { t: '🍔 ' + C.n.toUpperCase() + ' CLOSED · opens ' + hr(C.hrs[0]), m: 'closed', p }
  }
  function perform(c) {
    if (!c) return false;
    switch (c.m) {
      case 'enter': enter(c.p); return true;
      case 'closed': say(chainFor(c.p).n + ' is closed right now. Open ' + hr(chainFor(c.p).hrs[0]) + ' to ' + hr(chainFor(c.p).hrs[1])); return true;
      case 'leave': leave(); return true;
      case 'order': if (S.tray && S.tray.where !== 'trash' && S.tray.where !== 'done') { say('You already have an order. Finish it first, or pack it to go from your table.'); return true } cart = {}; tab = 'all'; openPop('menu'); return true;
      case 'menu': if (S.tray) return true; cart = {}; tab = 'all'; openPop('menu'); return true;
      case 'pickup': { const t = S.tray; if (t && t.where === 'counter') { t.where = 'carried'; dropTrayMesh(); try { gcSfx('click') } catch (e) {} say('Got your tray. Find a free table and press E at a chair.') } return true }
      case 'sit': sit(c.s); return true;
      case 'table': openPop('table'); return true;
      case 'stand': standUp(); return true;
      case 'trash': { S.tray = null; dropTrayMesh(); try { gcSfx('click') } catch (e) {} ae('stat', 'trays_cleared', 1); say('Tray cleaned up. Thank you!'); return true }
      case 'water': { water++; try { gcFeedAll(0, 15) } catch (e) {} try { gcSfx('splash') } catch (e) {} say('A cup of water. Free for everyone.'); return true }
      case 'none': return true
    }
    return false
  }
  setInterval(() => {
    try {
      if (inside()) {
        readyTick(); const t = S.tray; let h = '';
        if (eating && eating.cur) { const pc = Math.min(100, Math.round((performance.now() - eating.start) / EAT_SEC / 10)); h = '😋 Eating ' + esc(eating.cur.label) + ' ' + pc + '%' }
        else if (t) { if (t.where === 'pending') h = MODE === 's' ? '⏳ Your food is being made…' : '🧾 Order #' + t.n + ' · ready in ' + Math.max(0, Math.ceil((t.readyAt - performance.now()) / 1000)) + 's'; else if (t.where === 'counter') h = '🧾 Order #' + t.n + ' is ready: pick it up!'; else if (t.where === 'carried') h = '🍽️ Carrying your tray: find a free chair'; else if (t.where === 'trash') h = '🗑️ Carrying your tray to the bin' }
        hud.style.display = h ? 'block' : 'none'; if (h && hud.innerHTML !== h) hud.innerHTML = h
        if (seat && !eating) { try { gcEnergyAdd(.04) } catch (e) {} }
        if (pop.dataset.v === 'table' && (!t || t.where !== 'table')) closePop()
      } else hud.style.display = 'none';
      const c = ctx(); bb.style.display = c ? 'block' : 'none'; if (c && bb.textContent !== c.t) bb.textContent = c.t; bb.dataset.m = c ? c.m : '';
      stand.style.display = inside() && seat && pop.style.display !== 'flex' ? 'block' : 'none'
    } catch (e) {}
  }, 250);
  setInterval(() => { try { eatTick() } catch (e) {} }, 60);
  setInterval(() => { try { if (!room) return; const t = performance.now() / 1000; STAFF.forEach((s, i) => { if (s.aL) { s.aL.rotation.x = Math.sin(t * 2 + i) * .5 - .3; s.aR.rotation.x = Math.cos(t * 1.7 + i) * .5 - .3 } }) } catch (e) {} }, 120);
  bb.onclick = () => { try { perform(ctx()) } catch (e) {} };
  stand.onclick = () => { try { standUp() } catch (e) {} };
  pop.addEventListener('click', e => {
    if (e.target === pop || e.target.hasAttribute('data-x')) { closePop(); return }
    const T = e.target.closest.bind(e.target), add = T('[data-add]'), rem = T('[data-rem]'), tb = T('[data-tab]'), tp = T('[data-tip]'), ei = T('[data-eatin]'), py = T('[data-pay]');
    if (add) { cart[add.dataset.add] = (cart[add.dataset.add] || 0) + 1; try { gcSfx('click') } catch (x) {} render(); return }
    if (rem) { const i = rem.dataset.rem; if (cart[i] > 1) cart[i]--; else delete cart[i]; render(); return }
    if (tb) { tab = tb.dataset.tab; render(); return } if (tp) { tip = +tp.dataset.tip; render(); return } if (ei) { eatIn = ei.dataset.eatin === '1'; render(); return } if (T('[data-usual]')) { usedUsual = true; usualFill(); return } if (T('[data-cp]')) { cpOn = !cpOn; render(); return } if (T('[data-give]')) { giveOn = !giveOn; render(); return }
    if (py) { pay(py.dataset.pay === 'card'); return } if (T('[data-clear]')) { cart = {}; cpOn = false; giveOn = false; render(); return }
    if (T('[data-grace]')) { grace(); return } if (T('[data-eat]')) { startEat(); return }
    if (T('[data-bag]')) { const n = bag(); closePop(); if (n) say('The staff box it up to go. It is in your pack.'); return }
  });
  addEventListener('keydown', e => { if (e.code === 'Escape' && pop.style.display === 'flex') closePop() });

  // ---------- finding, entering, leaving ----------
  function distTo(p, x, z) { if (inPoly(p, x, z)) return 0; let bd = 1e9; const q = p.pts; for (let i = 0, n = q.length; i < n; i += 2) { const j = (i + 2) % n, ax = q[i], az = q[i + 1], dx = q[j] - ax, dz = q[j + 1] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); bd = Math.min(bd, Math.hypot(x - (ax + dx * t), z - (az + dz * t))) } return bd }
  function nearRest(r) { let b = null, bd = r; const x = P.position.x, z = P.position.z; chunks.forEach(ch => { for (const p of ch.polys || []) { if (!RBK.test(p.bk || '')) continue; if (x < p.x0 - r || x > p.x1 + r || z < p.z0 - r || z > p.z1 + r) continue; const d = distTo(p, x, z); if (d < bd) { bd = d; b = p } } }); return b }
  function enter(p) {
    if (drv) { say('Get out of your vehicle first'); return } if (window.HIN) return;
    const C = chainFor(p); if (!isOpen(C)) { say(C.n + ' is closed. Open ' + hr(C.hrs[0]) + ' to ' + hr(C.hrs[1])); return }
    if (window.GCD && !p._gt) { GCD.gate(p, () => { p._gt = 1; try { enter(p) } finally { p._gt = 0 } }, { tp: 1 }); return }
    S = { chain: C, p, out: { x: P.position.x, z: P.position.z }, yaw, tray: null, num: 0 }; cart = {}; tip = 0; tab = 'all'; eatIn = true; water = 0; seat = null; eating = null;
    build(C); window.HIN = { blk, cam: camClamp, store: 1, rest: 1 };
    P.position.set(RX, 0, RZ + HD - 1.6); yaw = Math.PI; pitch = 0; try { gcSfx('door') } catch (e) {}
    ae('stat', 'restaurant_visits', 1);
    say('Welcome to ' + C.n + (MODE === 's' ? '. Pick a table or booth, sit down (E) and order from the table.' : '. Walk to the counter to order, then find a table.'))
  }
  function leave() {
    if (!inside()) return; if (seat) standUp(); const n = bag(); const s = S; closePop(); hud.style.display = 'none'; stand.style.display = 'none';
    window.HIN = null; try { gcSfx('door') } catch (e) {} P.position.set(s.out.x, 0, s.out.z); yaw = s.yaw; dispose(); S = null; seat = null; eating = null;
    say(n ? 'The staff bagged your food to go. Thanks for coming in!' : 'You left ' + s.chain.n)
  }
  // keep the player in the chair, and stand up when they walk away (runs inside the game loop just before the camera is set)
  { const old = window.cpTick; window.cpTick = function (dt) {
      if (old) old.apply(this, arguments);
      if (!seat || !inside()) return;
      P.position.set(seat.x, -.42, seat.z); P.rotation.y = seat.yaw; if (P.lL) { P.lL.rotation.x = P.lR.rotation.x = -1.45 }
      const mv = (typeof K !== 'undefined') && (K.KeyW || K.KeyA || K.KeyS || K.KeyD || K.ArrowUp || K.ArrowDown || K.ArrowLeft || K.ArrowRight) || (typeof jx !== 'undefined' && (Math.abs(jx) > .3 || Math.abs(jz) > .3));
      if (mv && !eating && performance.now() - seatT > 700) standUp() } }
  const oldI = window.cpInteract;
  window.cpInteract = function () {
    try { if (typeof paused !== 'undefined' && !paused && !over) { if (inside()) { if (pop.style.display === 'flex') return true; const c = ctx(); if (c) { perform(c); return true } if (seat && eating) return true; say(MODE === 's' ? 'Walk to a table or booth and sit down, or to the door to leave' : 'Walk to the counter, a chair or the door'); return true } else if (!window.HIN && !drv) { const c = ctx(); if (c) { perform(c); return true } } } } catch (e) {}
    return oldI ? oldI.apply(this, arguments) : false
  };
  window.gcRestaurants = { seats: () => SEATS, chainFor, chains: CHAINS, enter, leave, state: () => ({ S, seat, eating, MODE }), perform, ctx, cart: () => cart, KIND, menuOf };
})();
