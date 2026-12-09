// ================= ACHIEVEMENTS (1000, generated from tiered stats; each unlocks once per account/guest) =================
function achEvent(n,a,b){if(window._ach)window._ach(n,a,b)}
function achTick(dt){if(window._achT)window._achT(dt)}
const ACH_DEFS=(()=>{
const RK=['Newcomer','Beginner','Rookie','Novice','Apprentice','Trainee','Regular','Capable','Skilled','Adept','Seasoned','Veteran','Expert','Elite','Master','Grandmaster','Champion','Hero','Legend','Mythic','Titan','Colossus','Paragon','Sovereign','Immortal','Eternal','Cosmic','Transcendent','Godlike','Omnipotent'],ROM=['','II','III','IV'],
rank=i=>i<RK.length?RK[i]:RK[i%RK.length]+' '+ROM[Math.floor(i/RK.length)],
geoR=(a,b,n)=>{const o=[],r=Math.pow(b/a,1/(n-1));let prev=0;for(let i=0;i<n;i++){let v=a*Math.pow(r,i);const p=Math.pow(10,Math.floor(Math.log10(v))-1);v=Math.max(1,Math.round(Math.round(v/p)*p));if(v<=prev)v=prev+1;o.push(v);prev=v}return o},
lin=(a,b,s)=>{const o=[];for(let v=a;v<=b;v+=s)o.push(v);return o},
fm={m:v=>v>=1000?(+(v/1000).toFixed(v>=1e5?0:1)).toLocaleString()+' km':v+' m',s:v=>v>=86400?+(v/86400).toFixed(1)+' days':v>=3600?+(v/3600).toFixed(1)+' h':v>=60?+(v/60).toFixed(1)+' min':v+' s',n:v=>v.toLocaleString(),d:v=>v+'°',k:v=>v+' km/h'},
WXN={clear:['Sun Seeker','clear skies'],cloudy:['Cloud Gazer','cloudy weather'],rain:['Rain Walker','the rain'],storm:['Storm Chaser','thunderstorms'],fog:['Fog Wanderer','fog'],snow:['Snow Angel','the snow'],blizzard:['Whiteout Warrior','a blizzard']},
MN={bibles:['Bible Courier','Deliver Bibles'],missionary:['Missionary Shuttle','Transport Missionaries'],preach:['Street Preacher','Street Preaching'],tracts:['Tract Distributor','Distribute Gospel Tracts'],build:['Church Builder','Build a Church'],aid:['Aid Worker','Humanitarian Aid'],xmas:['Santa\u2019s Helper','Christmas Outreach'],food:['Food Drive Volunteer','Thanksgiving Food Drive'],egg:['Egg Hunt Helper','Easter Egg Hunt'],airlift:['Airlift Hero','Airlift']},
F=[['walk','On foot','Wanderer','walkM',50,4e7,30,'m','Walk {} on foot'],['run','On foot','Sprinter','runS',10,36e4,20,'s','Sprint for {} in total'],
['car','Vehicles','Road Warrior','carM',100,2e7,25,'m','Drive {} in a car'],['moto','Vehicles','Rider','motoM',100,1e7,20,'m','Ride {} on a motorcycle'],['ski','Vehicles','Wave Rider','skiM',100,2e6,15,'m','Ride {} on a jet ski'],
['fly','Flight','Aviator','flyM',200,4e7,25,'m','Fly {} in a plane'],['flyt','Flight','Sky High','flyS',10,72e4,20,'s','Spend {} in the air'],['alt','Flight','Cloud Climber','altMax',5,12000,20,'m','Reach an altitude of {}'],
['swim','On foot','Wader','swimS',5,36000,15,'s','Wade through water for {}'],['play','World','Dedicated','playS',60,2.16e6,35,'s','Play for {} in total'],['night','World','Night Owl','nightS',30,5e5,15,'s','Play for {} at night'],
['mis','Missions','Missionary','mis',1,1000,30,'n','Complete {} missions'],['rew','Missions','Benefactor','reward',50,5e6,20,'n','Complete missions worth {} in volunteer service (missions are unpaid)'],
['church','Churches','Churchgoer','churchTotal',1,2000,20,'n','Enter a church {} times'],['churchd','Churches','Pilgrim','churchD',1,1000,20,'n','Visit {} different churches'],['wonder','Wonders','World Traveler','wonders',[7],0,0,'n','Visit all {} of the New 7 Wonders of the World'],
['tp','World','Traveler','tp',1,5000,25,'n','Teleport {} times'],['places','World','Explorer','places',1,2000,30,'n','Visit {} different places'],['regions','World','Globetrotter','regions',1,300,25,'n','Visit {} different regions or countries'],
['veh','Vehicles','Garage Owner','veh',1,1000,20,'n','Spawn {} vehicles'],['vcar','Vehicles','Car Collector','veh_car',1,500,10,'n','Spawn {} cars'],['vmoto','Vehicles','Biker Gang','veh_moto',1,500,10,'n','Spawn {} motorcycles'],['vski','Vehicles','Jet Setter','veh_ski',1,500,10,'n','Spawn {} jet skis'],['vplane','Flight','Hangar Boss','veh_plane',1,500,10,'n','Spawn {} planes'],
['dis','Disasters','Disaster Veteran','dis',1,100,25,'n','Live through {} natural disasters'],['dq','Disasters','Quake Survivor','dis_quake',1,60,15,'n','Feel {} earthquakes'],['dt','Disasters','Twister Chaser','dis_tornado',1,60,15,'n','Witness {} tornados'],['df','Disasters','Fire Watcher','dis_fire',1,60,15,'n','Witness {} wildfires'],['db','Disasters','Snow Survivor','dis_blizzard',1,60,15,'n','Endure {} blizzards'],
['fling','Disasters','Rag Doll','fling',1,100,12,'n','Get flung by a tornado {} times'],['crash','Flight','Crash Landing','crash',1,100,10,'n','Crash a plane {} times'],
['custom','Social','Fashionista','custom',1,500,15,'n','Change your look {} times'],['met','Social','Friendly Face','players',1,500,25,'n','Meet {} different players'],['mps','Social','Social Butterfly','mpS',30,36e4,15,'s','Spend {} connected to multiplayer'],['days','World','Regular','days',1,1000,25,'n','Play on {} different days'],
['north','World','Polar Explorer','north',lin(5,75,5),0,0,'d','Reach {} north latitude'],['south','World','Antarctic Explorer','south',lin(5,75,5),0,0,'d','Reach {} south latitude'],
['enter','Vehicles','Hop In','enter',1,1000,20,'n','Get into vehicles {} times'],['sess','World','Marathoner','sessMax',60,36000,15,'s','Play {} in a single session'],['churchs','Churches','Sanctuary','churchS',10,36000,15,'s','Spend {} inside churches'],
['tcar','Vehicles','Speed Demon','top_car',20,300,15,'k','Hit {} in a car'],['tmoto','Vehicles','Throttle Master','top_moto',20,300,15,'k','Hit {} on a motorcycle'],['tplane','Flight','Jet Pilot','top_plane',50,1200,15,'k','Hit {} in a plane'],['tski','Vehicles','Speed Skimmer','top_ski',20,200,10,'k','Hit {} on a jet ski']];
for(const k in WXN)F.push(['wx'+k,'Weather',WXN[k][0],'wx_'+k,30,36e4,10,'s','Spend {} in '+WXN[k][1]]);
for(const k in MN)F.push(['m'+k,'Missions',MN[k][0],'mis_'+k,1,200,17,'n','Complete {} "'+MN[k][1]+'" missions']);
[['holspirit','Calendar','Holiday Spirit','cal_hol',[1,5,10,25,50],0,0,'n','Play on {} different holidays'],['calopen','Calendar','Planner','cal_open',[1,10,50],0,0,'n','Open the calendar {} times'],['streak','Calendar','Faithful Visitor','cal_streak',[2,3,7,14,30,100],0,0,'n','Come back {} days in a row'],['hbuy','Homes','Homeowner','house_buy',[1,3,5,10,25],0,0,'n','Buy {} houses'],['hspent','Homes','Real Estate','house_spent',[1000,5000,25000,100000],0,0,'n','Spend ${} on houses'],['hhome','Homes','Home Sweet Home','house_in',[1,10,50,200],0,0,'n','Walk into your own house {} times'],['cplant','Churches','Church Planter','cp_plant',[1,2,3,4,5],0,0,'n','Plant {} churches'],
['cknock','Churches','Door Knocker','cp_knock',[1,5,10,25,50,100,250,500,1000,2500],0,0,'n','Knock on {} doors to invite people'],
['cinv','Churches','Inviter','cp_inv',[1,3,5,10,25,50,100,250],0,0,'n','Get {} people to accept your invitation'],
['cjoin','Churches','Shepherd','cp_join',[1,3,5,10,20,40,75,150],0,0,'n','See {} people join your churches after visiting'],
['cpastor','Churches','Pastor Finder','cp_pastor',[1,2,3],0,0,'n','Appoint {} pastors'],
['cself','Churches','Self-Sufficient','cp_self',[1,2,3,4,5],0,0,'n','Grow {} churches to self-sufficiency'],
['csun','Churches','Faithful Sundays','cp_sun',[1,5,10,25,50,100,200],0,0,'n','Hold {} Sunday services'],
['catt','Churches','Front Pew','cp_att',[1,5,10,25,50,100],0,0,'n','Attend {} Sunday services at your own churches'],
['jhire','Jobs','Now Hiring','job_hire',[1,3,5,10],0,0,'n','Get hired {} times'],
['jshift','Jobs','Clocked In','job_shift',[1,5,10,25,50,100,250],0,0,'n','Work {} shifts'],
['jearn','Jobs','Paycheck','job_earn',[100,500,1000,2500,5000,10000,25000,50000],0,0,'n','Earn ${} from jobs'],
['jpromo','Jobs','Moving Up','job_promo',[1,2,3,4],0,0,'n','Get promoted {} times'],
['jtop','Jobs','Top of the Ladder','job_top',[1,2,3],0,0,'n','Reach the top rank at {} jobs'],
['jtask','Jobs','Customer Service','job_task',[10,50,100,250,500,1000],0,0,'n','Complete {} tasks on shift'],
['jperf','Jobs','Perfect Shift','job_perfect',[1,5,10,25],0,0,'n','Finish {} shifts without missing a task'],
['cwed','Churches','Midweek Faithful','cp_wed',[1,5,10,25,50,100],0,0,'n','Hold {} Wednesday night services'],
['cwedat','Churches','Prayer Meeting','cp_wedatt',[1,5,10,25,50],0,0,'n','Attend {} Wednesday night services at your own churches'],
['cgive','Churches','Generous Giver','cp_give',[25,100,250,500,1000,2500,5000],0,0,'n','Give ${} to your churches'],
['cmem','Churches','Growing Flock','cp_mem',[10,25,40,75,100,150,200],0,0,'n','Grow a church to {} members'],
['photo','World','Photographer','photos',[1,5,10,25,50,100],0,0,'n','Take {} photos in photo mode'],
['spot','World','Bookmarker','spots',[1,3,5,10,20],0,0,'n','Save {} spots'],
['share','World','Link Sharer','shares',[1,5,10,25],0,0,'n','Copy {} share links'],
['lowg','World','Battery Saver','lowg',[1],0,0,'n','Turn on low graphics'],
['emote','Multiplayer','Expressive','emotes',[1,10,25,50,100,250,500],0,0,'n','Send {} emotes'],
['unomp','Multiplayer','Table for Two','uno_mp_games',[1,5,10,25,50],0,0,'n','Finish {} online Uno games'],
['unompw','Multiplayer','Card Shark','uno_mp_wins',[1,3,5,10,25],0,0,'n','Win {} online Uno games'],
['unompu','Multiplayer','Last Card','uno_mp_calls',[1,5,10,25],0,0,'n','Call UNO! {} times at an online table'],
['unompc','Multiplayer','Gotcha!','uno_mp_catch',[1,3,10],0,0,'n','Catch {} players who forgot to say UNO!'],
['unompt','Multiplayer','Full House','uno_mp_table',[3,4,6,8],0,0,'n','Play at an online Uno table with {} players'],
['unomph','Multiplayer','Game Host','uno_mp_host',[1,5,15],0,0,'n','Host {} online Uno games'],
['lang','World','Polyglot','langs',[1,2,3,5,8,10,15,20,25],0,0,'n','Greet locals in {} different countries'],
['gwall','Wonders','Wall Walker','gw_reach',[100,300,600],0,0,'m','Reach {} along the Great Wall from its middle'],
['siq','Wonders','Siq Explorer','petra_siq',[25,100,200,300],0,0,'m','Walk {} into the winding gorge at Petra'],
['gup','Garage','Gearhead','garage_up',[1,5,10,25,50,100],0,0,'n','Buy {} vehicle performance upgrades'],
['gpaint','Garage','Custom Shop','garage_paint',[1,5,10,25,50,100],0,0,'n','Change your vehicles\u2019 look {} times'],
['gspend','Garage','Big Spender','garage_spent',[100,500,1000,2500,5000,10000,25000,50000],0,0,'n','Spend ${} in the garage'],
['gmax','Garage','Vehicle Master','veh_lvl',[2,3,4,5,6,7,8,9,10],0,0,'n','Raise any vehicle to level {}'],
['glcar','Garage','Master Driver','glvl_car',[3,5,7,10],0,0,'n','Raise your car to level {}'],
['glmoto','Garage','Road King','glvl_moto',[3,5,7,10],0,0,'n','Raise your motorcycle to level {}'],
['glski','Garage','Sea Legend','glvl_ski',[3,5,7,10],0,0,'n','Raise your jet ski to level {}'],
['glplane','Garage','Ace Pilot','glvl_plane',[3,5,7,10],0,0,'n','Raise your airplane to level {}']].forEach(a=>F.push(a));
F.push(['sfxvol','Sound','Sound Check','sfx_vol',[1,10],0,0,'n','Change the effects volume {} times']);
F.push(['knocks','Churches','Knock Knock','knocks',[1,10,50,200],0,0,'n','Knock on {} doors']);
F.push(['dailydone','Missions','Daily Duty','daily_done',[1,7,30,100,365],0,0,'n','Finish the daily mission {} times']);
F.push(['dailystreak','Missions','Faithful Servant','daily_streak',[2,3,7,14,30,100],0,0,'n','Finish the daily mission {} days in a row']);
F.push(['dooropen','Missions','Welcome Mat','doors_opened',[1,10,50,200,1000],0,0,'n','Have {} doors opened to you']);
F.push(['flagup','World','Flying Colors','house_flag',[1,3,10],0,0,'n','Raise a flag over {} homes you buy']);
F.push(['takeoff','Flight','Wheels Up','takeoffs',[1,10,50,200],0,0,'n','Take off in a plane {} times']);
F.push(['landing','Flight','Touchdown','landings',[1,10,50,200],0,0,'n','Land a plane {} times']);
F.push(['birds','World','Dawn Chorus','bird_chirps',[25,250,1000],0,0,'n','Hear {} birds sing']);
F.push(['giftgive','Missions','Gift Bearer','gifts_given',[1,15,60,150,300],0,0,'n','Deliver {} Christmas gift bags at real houses']);
F.push(['xmasrun','Missions','Merry Christmas','xmas_runs',[1,3,10],0,0,'n','Finish the Christmas Outreach mission {} times']);
F.push(['joinch','Churches','Church Family','churches_joined',[1,3,10],0,0,'n','Join {} local churches']);
F.push(['offering','Churches','Cheerful Giver','offerings_given',[1,10,50,200],0,0,'n','Give {} offerings at churches you joined']);
F.push(['worship','Churches','Faithful Member','worship_attended',[1,5,20,52],0,0,'n','Attend {} services at a church you joined']);
F.push(['foodgive','Missions','Full Table','food_given',[1,12,50,150,300],0,0,'n','Deliver {} Thanksgiving food boxes at real houses']);
F.push(['foodrun','Missions','Thankful Heart','food_runs',[1,3,10],0,0,'n','Finish the Thanksgiving Food Drive {} times']);
F.push(['egggive','Missions','Basket Case','eggs_given',[1,12,50,150,300],0,0,'n','Deliver {} Easter egg baskets at real houses']);
F.push(['eggrun','Missions','He Is Risen','egg_runs',[1,3,10],0,0,'n','Finish the Easter Egg Hunt {} times']);
F.push(['weeklydone','Missions','Week Warrior','weekly_done',[1,4,12,52],0,0,'n','Finish the weekly mission {} times']);
F.push(['weeklystreak','Missions','Steady Servant','weekly_streak',[2,4,8,26],0,0,'n','Finish the weekly mission {} weeks in a row']);
F.push(['coffeebrk','Jobs','Break Time','breaks',[1,10,50,200],0,0,'n','Take {} breaks during shifts']);
F.push(['sleepin','World','Good Night','sleeps',[1,10,50,200],0,0,'n','Sleep in your own bed {} times']);
F.push(['sellhome','World','Moving On','house_sold',[1,3,10],0,0,'n','Sell {} houses']);
F.push(['xmaslight','World','Deck the Halls','xmas_lights',[1,3,10],0,0,'n','See Christmas lights on {} of your houses']);
F.push(['crickets','World','Night Music','cricket_chirps',[25,250,1000],0,0,'n','Hear {} cricket chirps at night']);
F.push(['tractgive','Missions','Paper Trail','tracts_given',[1,25,100,250,500,1000],0,0,'n','Hand out {} gospel tracts at real houses']);
F.push(['tractrun','Missions','Full Satchel','tract_runs',[1,3,10,25],0,0,'n','Hand out all 25 tracts in a single mission {} times']);
F.push(['storein','World','Regular Shopper','store_visits',[1,5,25,100,250],0,0,'n','Walk into a grocery store {} times']);
F.push(['grocbuy','World','Stocked Up','groceries_bought',[1,10,50,200,500],0,0,'n','Buy {} items at a grocery store']);
F.push(['peakelev','World','Hill Climber','peak_elev',[100,500,1000,2000,3000],0,0,'n','Stand {} m above sea level']);
F.push(['grocspend','World','Big Spender','grocery_spent',[10,100,500,2000],0,0,'n','Spend ${} at grocery stores']);
F.push(['needyfed','Missions','Bread for the Hungry','needy_fed',[1,5,20,60,150],0,0,'n','Give food to {} hungry people']);
F.push(['needywater','Missions','Cup of Cold Water','needy_watered',[1,5,20,60,150],0,0,'n','Give water to {} thirsty people']);
F.push(['needyall','Missions','Hands and Feet','needy_helped',[10,50,150,400],0,0,'n','Help {} people in need with food or water']);
F.push(['needypray','Missions','Prayer on the Street','needy_prayed',[1,5,20,60,150],0,0,'n','Pray with {} people you helped']);
F.push(['hotelstay','World','Room at the Inn','hotel_stays',[1,5,20,50],0,0,'n','Stay the night in a hotel or motel {} times']);
F.push(['cookmeal','World','Home Cook','meals_cooked',[1,10,50,200],0,0,'n','Cook {} meals in your own kitchen']);
F.push(['cookrecipe','World','Master Chef','recipes_made',[1,3,6],0,0,'n','Cook {} different recipes at home']);
F.push(['gospeltalk','Missions','Good News','gospel_talks',[1,5,20,60,150],0,0,'n','Share the gospel in {} conversations']);
F.push(['talkinvite','Missions','Come and See','talk_invited',[1,5,20,60],0,0,'n','Invite {} people you talked with to church']);
F.push(['cashchat','World','Check-Out Chat','cashier_chats',[1,5,20,60],0,0,'n','Have a real chat with {} shop cashiers']);
F.push(['prayreq','Missions','Prayer Warrior','prayer_requests',[1,5,20,60],0,0,'n','Add {} prayer requests to your prayer list']);
F.push(['prayans','Missions','Answered Prayer','prayers_answered',[1,5,20,50],0,0,'n','See {} prayers answered']);
F.push(['prayday','Missions','Faithful in Prayer','prayers_prayed',[1,10,50,200],0,0,'n','Pray over your prayer list {} times']);
F.push(['cashreg','World','Familiar Face','cashier_visits',[3,10,25],0,0,'n','Chat with the same cashier {} times']);
F.push(['basketpay','World','Checkout','baskets_paid',[1,10,50,200],0,0,'n','Pay for {} shopping baskets']);
F.push(['basketbig','World','Full Cart','basket_items',[5,10,20],0,0,'n','Buy {} items in one basket']);
F.push(['weekspec','World','Weekly Special','special_buys',[1,10,50],0,0,'n','Buy {} items on their weekly special']);
F.push(['budgetview','World','Balanced Books','budget_views',[1,10,50],0,0,'n','Check your budget at the bank {} times']);
F.push(['loantake','World','Borrower','loans_taken',[1,5,20],0,0,'n','Take out {} bank loans']);
F.push(['loanpaid','World','Debt Free','loans_repaid',[1,5,20],0,0,'n','Pay off {} loans completely']);
F.push(['loanontime','World','Pay on Time','loan_ontime',[1,10,50],0,0,'n','Make {} loan payments on time']);
F.push(['credit','World','Good Credit','credit_max',[650,700,750,800,850],0,0,'n','Reach a credit score of {}']);
F.push(['abroadshop','World','Local Prices','abroad_baskets',[1,10,50],0,0,'n','Pay for {} shopping baskets in countries with different prices']);
F.push(['cashpray','Missions','Kind Words at the Counter','cashier_prayed',[1,5,20],0,0,'n','Pray with {} cashiers']);
F.push(['eaten','World','Bon Appétit','meals_eaten',[1,10,50,200],0,0,'n','Eat {} meals from your pack']);
F.push(['drunk','World','Stay Hydrated','drinks_drunk',[1,10,50,200],0,0,'n','Drink {} drinks from your pack']);
F.push(['fillup','World','Fill \'Er Up','fillups',[1,5,25,100],0,0,'n','Refuel your vehicles {} times at gas stations']);
F.push(['gasspend','World','Gas Money','gas_spent',[10,100,500,2000],0,0,'n','Spend ${} on gas']);
F.push(['randry','World','Running on Empty','ran_dry',[1,5,20],0,0,'n','Run a vehicle out of fuel {} times']);
F.push(['bankdep','World','Making Deposits','bank_deposits',[1,10,50,200],0,0,'n','Make {} deposits at the bank']);
F.push(['banksave','World','Nest Egg','bank_max',[100,1000,10000,100000],0,0,'n','Hold ${} in your savings account']);
F.push(['bankint','World','Compound Interest','bank_interest',[1,10,100,1000],0,0,'n','Earn ${} in savings interest']);
F.push(['quickuse','World','Quick Bite','quick_use',[1,10,50,200],0,0,'n','Use the quick eat or drink key {} times']);
F.push(['heatwave','World','Heat Wave','hot_days',[1,10,50],0,0,'n','Get thirsty faster in the hot sun {} times']);
F.push(['ticket','World','Pulled Over','tickets',[1,5,20],0,0,'n','Pay {} traffic tickets']);
F.push(['busted','World','Busted','arrests',[1,3,10],0,0,'n','Get arrested {} times']);
F.push(['quiettime','Churches','Quiet Time','quiet_times',[1,10,50],0,0,'n','Spend quiet time in the Word {} times']);
F.push(['verselist','Churches','Hidden in My Heart','verse_types',[1,5,10,20],0,0,'n','Read {} different verses in quiet time']);
F.push(['fireshow','World','Holiday Sparks','fireworks',[1,5,15],0,0,'n','Watch holiday fireworks {} times']);
F.push(['restplay','World','Rest and Play','leisure',[1,10,50,200],0,0,'n','Rest with a pastime (stars, birds, rocks, coins, picnics, quiet time, fireworks) {} times']);
F.push(['fishcatch','World','Reel Deal','fish_caught',[1,10,50,200],0,0,'n','Catch {} fish']);
F.push(['fishtypes','World','Anglers Log','fish_types',[1,4,8,12],0,0,'n','Catch {} different kinds of fish']);
F.push(['bigfish','World','The Big One','fish_best',[5,10,20,30],0,0,'n','Catch a fish of {} lb or more']);
F.push(['gentlehands','World','Gentle Hands','fish_released',[1,10,30],0,0,'n','Release {} fish']);
F.push(['fishgive','World','Fish for the Hungry','fish_given',[1,5,15],0,0,'n','Give {} fish to hungry people']);
F.push(['safari','World','Photo Safari','safari_looks',[1,10,50],0,0,'n','Go on {} photo safaris']);
F.push(['safaritypes','World','Wildlife Watcher','safari_types',[1,6,12],0,0,'n','Photograph {} kinds of animals']);
F.push(['huntsafe','World','Safety First','hunt_safe',[1],0,0,'n','Pass the hunter safety class']);
F.push(['provider','World','Provider','hunt_success',[1,5,15],0,0,'n','Harvest {} animals legally']);
F.push(['foodbank','World','Food Bank Hero','food_donated',[1,5,20],0,0,'n','Donate fish or game meat to the food bank {} times']);
F.push(['tickontime','World','Paid on Time','tickets_ontime',[1,5,15],0,0,'n','Pay {} tickets before the due date']);
F.push(['wildseen','World','Eyes Open','wild_seen',[1,10,50,200],0,0,'n','Spot {} animals out in the world']);
F.push(['wildtypes','World','Field Guide','wild_types',[1,5,10,20,35],0,0,'n','Spot {} different kinds of animals']);
F.push(['wildregions','World','Around the World','wild_regions',[1,3,6,10],0,0,'n','See wildlife in {} different regions']);
F.push(['wildfull','World','Regional Expert','wild_full',[1,3,6],0,0,'n','See every animal of {} regions']);
F.push(['wildnight','World','Night Watch','wild_night',[1,10,30],0,0,'n','Spot {} night animals after dark']);
F.push(['shellhunt','World','Beachcomber','shell_looks',[1,10,50],0,0,'n','Go on {} shell hunts']);
F.push(['shelltypes','World','Shell Collector','shell_types',[1,5,10,16],0,0,'n','Collect {} different kinds of shells']);
F.push(['shellrare','World','Pearl of Great Price','shell_rare',[1,3,10],0,0,'n','Find {} rare shells']);
F.push(['anisound','World','Listen Closely','ani_heard',[1,25,100,300],0,0,'n','Hear {} animal sounds']);
F.push(['anihowl','World','Call of the Wild','ani_howl',[1,10],0,0,'n','Hear {} howls in the night']);
F.push(['leisgoal','World','Rest Well','leisure_goal',[1,4,12,26],0,0,'n','Reach your weekly rest-and-play goal {} times']);
F.push(['petadopt','World','Best Friend','pet_adopt',[1],0,0,'n','Adopt a pet']);
F.push(['petfed','World','Good Boy','pet_fed',[1,10,50,200],0,0,'n','Feed your pet {} times']);
F.push(['petpat','World','Pat Pat','pet_pat',[1,10,50,200],0,0,'n','Pat your pet {} times']);
F.push(['petwalk','World','Walkies','pet_walk',[1,10,50,200],0,0,'n','Walk {} x 100 m with your pet']);
F.push(['regpaid','Missions','Thank-You Pay','reg_done',[1,10,50,200],0,0,'n','Finish {} regular missions that are not today\u2019s church assignments']);
F.push(['regmoney','Missions','Small Wages','reg_money',[100,1000,10000],0,0,'n','Earn ${} from regular missions']);
F.push(['petfoodbuy','World','Good Provider','petfood_used',[1,10,50],0,0,'n','Feed your pet with pet food from the store {} times']);
F.push(['ppstamp','World','Stamp Collector','passport_stamps',[1,3,5,10,20,35,50],0,0,'n','Collect stamps from {} different countries in your passport']);
F.push(['ppcross','World','Border Crosser','passport_cross',[1,5,15,50,150],0,0,'n','Cross into a country {} times']);
F.push(['ppopen','World','Show Your Papers','passport_opens',[1,10],0,0,'n','Open your passport {} times']);
F.push(['mnsearch','World','Quick Finder','menu_searches',[1,10,50,200],0,0,'n','Search the menu {} times']);
F.push(['mnfind','World','Right Where I Need It','menu_finds',[1,10,50,200],0,0,'n','Open something from the menu search or the recently used chips {} times']);
F.push(['suprun','Missions','Supply Runner','supply_runs',[1,5,15,40,100],0,0,'n','Deliver {} supply runs to villages']);
F.push(['supkm','Missions','Long Haul','supply_km',[5,25,100,400,1500],0,0,'n','Carry supplies {} km in total']);
F.push(['supfar','Missions','Far Fields','supply_far',[1,5,20],0,0,'n','Deliver supplies to {} far mission fields by plane']);
F.push(['supmed','Missions','Medicine Courier','supply_med',[1,5,20],0,0,'n','Rush medicine to {} villages']);
F.push(['suprain','Missions','Rain or Shine','supply_rain',[1,5,15],0,0,'n','Deliver supplies in rain, storm or snow {} times']);
F.push(['phopen','World','Pocket Computer','phone_opens',[1,10,50,200],0,0,'n','Open your phone {} times']);
F.push(['phapp','World','There Is an App for That','phone_apps',[1,10,50,200],0,0,'n','Open apps on your phone {} times']);
F.push(['phmsg','World','You Have Mail','phone_msgs',[1,10,50,200],0,0,'n','Read {} text messages on your phone']);
F.push(['bugsend','World','Bug Hunter','bugs_sent',[1,3,10],0,0,'n','Report {} bugs to the developer']);
F.push(['sugsend','World','Good Idea','suggestions_sent',[1,5,15],0,0,'n','Send {} ideas for the game']);
F.push(['petname','World','Naming Day','pet_named',[1],0,0,'n','Give your pet a new name']);
F.push(['campout','World','Happy Camper','camp_out',[1,5,20],0,0,'n','Camp out {} nights']);
F.push(['campkept','World','Keeper of the Flame','camp_kept',[1,5],0,0,'n','Keep the campfire burning all night {} times']);
F.push(['campmarsh','World','Roast Master','camp_marsh',[1,10,50],0,0,'n','Roast {} marshmallows']);
F.push(['wildcalm','World','Gentle Presence','wild_calm',[1,10,30],0,0,'n','Stay quiet while {} animals stay calm near you']);
F.push(['wildrare','World','Rare Find','wild_rare',[1,5,15],0,0,'n','Spot {} rare animals']);
F.push(['cardgame','World','Game Night','card_games',[1,5,20],0,0,'n','Play Uno with a neighbor {} times']);
F.push(['cardwin','World','Lucky Hand','card_wins',[1,5,15],0,0,'n','Win a game of Uno {} times']);
F.push(['photochal','World','Picture Perfect','photo_types',[1,5,10,11],0,0,'n','Capture {} different photo challenges']);
F.push(['birdwatch','World','Quiet Observer','bird_looks',[1,10,50],0,0,'n','Go bird watching {} times']);
F.push(['birdlist','World','Bird List','birds_types',[1,5,12,24],0,0,'n','Spot {} different birds']);
F.push(['rockhunt','World','Rock Hound','rock_looks',[1,10,50],0,0,'n','Hunt for rocks {} times']);
F.push(['rocklist','World','Rock Collection','rocks_types',[1,5,10,16],0,0,'n','Collect {} different rocks and stones']);
F.push(['stargaze','World','Heavens Declare','stargazes',[1,10,30],0,0,'n','Stargaze at night {} times']);
F.push(['coinhunt','World','Penny Pincher','coin_looks',[1,10,50],0,0,'n','Search for coins {} times']);
F.push(['coinworld','World','Coins from Everywhere','coin_types',[1,5,15,40],0,0,'n','Find coins from {} different countries']);
F.push(['coinrare','World','Silver Lining','coin_rare',[1,5],0,0,'n','Find {} rare silver coins']);
F.push(['picnic','World','Blanket and Basket','picnics',[1,5,20],0,0,'n','Have a picnic {} times']);
F.push(['jailbreak','World','Great Escape','jail_escapes',[1,3],0,0,'n','Escape from jail {} times']);
F.push(['jailcaught','World','Busted','jail_caught',[1,5,15],0,0,'n','Get caught trying to escape jail {} times']);
F.push(['inmatemeet','World','Making Friends Inside','inmates_met',[1,3,6],0,0,'n','Get to know {} different inmates']);
F.push(['inmatechat','World','Listening Ear','inmate_chats',[1,10,30],0,0,'n','Talk with inmates {} times']);
F.push(['siren','World','Hear the Sirens','sirens',[1,10,50],0,0,'n','Hear police sirens during {} stops or chases']);
F.push(['jailbail','World','Bailed Out','jail_bail',[1,5],0,0,'n','Pay bail to leave jail early {} times']);
F.push(['jailtime','World','Doing Time','jail_terms',[1,3,10],0,0,'n','Serve {} jail sentences']);
F.push(['jailgym','World','Prison Gains','jail_gym',[1,10,50],0,0,'n','Work out in jail {} times']);
F.push(['jailmeal','World','Chow Line','jail_meals',[1,5,20],0,0,'n','Eat in the jail cafeteria {} times']);
F.push(['jailyard','World','Yard Time','jail_yard',[1,10,30],0,0,'n','Do yard activities in jail {} times']);
F.push(['jailstudy','World','Jailhouse Bible Study','jail_study',[1,5,20],0,0,'n','Attend Bible study in jail {} times']);
F.push(['jailacts','World','Keeping Busy','jail_acts',[1,10,30],0,0,'n','Read, watch TV, play Uno or talk with inmates in jail {} times']);
F.push(['finespaid','World','Pay Up','fines_paid',[100,500,2500],0,0,'n','Pay ${} in fines']);
F.push(['escape','World','Lost the Law','escapes',[1,5,20],0,0,'n','Lose the police {} times after a chase']);
F.push(['respot','World','Not So Fast','respotted',[1,5,20],0,0,'n','Get spotted again while the police are still searching {} times']);
F.push(['searchend','World','Case Closed','search_won',[1,5,20],0,0,'n','See a police search end without being spotted {} times']);
F.push(['turnedin','World','Owning It','turned_in',[1,3,10],0,0,'n','Turn yourself in at a police station {} times']);
F.push(['chaplain','World','Jailhouse Chaplain','jail_chaplain',[1,5,15],0,0,'n','Talk and pray with the jail chaplain {} times']);
F.push(['samaritan','World','Good Samaritan','road_help',[1,5,20,50],0,0,'n','Help {} stranded drivers on the road']);
F.push(['roadpray','World','Prayer on the Pavement','road_prayed',[1,5,15],0,0,'n','Pray with {} drivers you helped']);
F.push(['hitchride','World','Room in the Car','hitch_rides',[1,5,20],0,0,'n','Give {} travelers a ride']);
F.push(['hitchtalk','World','Roadside Conversations','hitch_talks',[1,5,15,40],0,0,'n','Stop and talk with {} travelers']);
F.push(['hitchmeal','World','A Hot Meal','hitch_meals',[1,5,15],0,0,'n','Buy a traveler a meal {} times']);
F.push(['spare','World','Spare Tire','tires_changed',[1,5,20],0,0,'n','Change {} flat tires']);
F.push(['coolhead','World','Cool Head','engines_cooled',[1,5,20],0,0,'n','Let an overheated engine cool down {} times']);
F.push(['fishtrophy','World','Trophy Hunter','fish_trophy',[1,5,15],0,0,'n','Catch {} trophy-size fish']);
F.push(['fishkept','World','Fresh Dinner','fish_kept',[1,10,40],0,0,'n','Keep {} fish for the table']);
F.push(['fishlog','World','Keeping a Log','fish_log_views',[1,10,30],0,0,'n','Open your fishing log {} times']);
F.push(['fishlogfull','World','Every Fish in the Book','fish_log_full',[1],0,0,'n','Catch all 14 kinds of fish']);
F.push(['fishplan','World','Planning Ahead','fish_planner',[1,10,30],0,0,'n','Check the spot planner {} times']);
F.push(['fishquiet','World','Still Waters','fish_quiet',[1,10,30],0,0,'n','Take {} quiet moments by the water']);
F.push(['fishbuddy','World','Fishing Buddy','fish_buddies',[1,5,15],0,0,'n','Meet {} fishing buddies at the water']);
F.push(['fishtalk','World','Shore Conversations','fish_buddy_chats',[1,10,40],0,0,'n','Have {} good talks with fishing buddies']);
F.push(['fishpray','World','Prayer at the Pier','fish_buddy_prayers',[1,5,15],0,0,'n','Pray with {} fishing buddies']);
F.push(['jumpstart','World','Jump Start','batteries_jumped',[1,5,20],0,0,'n','Get a dead battery jump-started {} times']);
F.push(['payforward','World','Pay It Forward','pay_forward',[1,5,15],0,0,'n','Help a stranded driver after being helped yourself, {} times']);
F.push(['gasrun','World','Gas Run','road_gasrides',[1,5,15],0,0,'n','Drive {} stranded drivers to a gas station']);
F.push(['gasstranger','World','Kind Stranger','gas_stranger',[1,5,15],0,0,'n','Get gas from a kind stranger when you run dry, {} times']);
F.push(['gassvc','World','Help Is on the Way','gas_service',[1,5,15],0,0,'n','Call roadside service after running out of gas {} times']);
F.push(['fixcall','World','Call a Pro','road_fixcalls',[1,5,15],0,0,'n','Have a mechanic fix a breakdown on your vehicle {} times']);
F.push(['towcall','World','Tow Truck Hero','road_tows',[1,5,15],0,0,'n','Call a tow truck for {} stranded drivers whose cars could not be fixed']);
F.push(['handset','World','Your Way','ctl_changed',[1,5],0,0,'n','Change your control layout or button size {} times']);
F.push(['gasrepay','World','Make It Right','gas_repaid',[1,5,15],0,0,'n','Insist on repaying a stranger who helped you {} times']);
F.push(['homestart','World','There\'s No Place Like Home','home_starts',[1,10,50],0,0,'n','Start your game by teleporting home {} times']);
F.push(['fender','World','Fender Bender','cars_hit',[1,10,50],0,0,'n','Bump into {} cars']);
F.push(['cleandrive','World','Clean Driver','clean_km',[3,10,30],0,0,'n','Drive {} km in one session without breaking the law']);
F.push(['policeset','World','Know the Rules','police_set',[1,3],0,0,'n','Change the police setting {} times']);
F.push(['refresh','World','Fresh Start','refreshes',[1,5,20],0,0,'n','Refresh the game from Settings {} times']);
F.push(['intlight','World','Light Touch','int_light',[1,5],0,0,'n','Change the interior brightness {} times']);
F.push(['txtsize','World','Easy Reading','txt_size',[1,5],0,0,'n','Change the text size {} times']);
F.push(['msupport','World','Faithful Supporter','missionary_given',[10,100,500,2000],0,0,'n','Give ${} to a missionary through the bank']);
F.push(['mletter','World','Mail Call','letters_read',[1,5,20],0,0,'n','Read {} letters from your missionary']);
F.push(['lightsout','World','Lights Out','lights_off',[1,10,50],0,0,'n','Turn off the lights at home {} times']);
F.push(['fridgeraid','World','Fridge Raider','fridge_opens',[1,10,50],0,0,'n','Open your fridge {} times']);
F.push(['safetynet','World','Safety Net','backups_made',[1,5,20],0,0,'n','Download {} save backups']);
F.push(['readguide','World','Read the Manual','howto_read',[1],0,0,'n','Open the How to play guide']);
F.push(['clearview','World','Clear View','hc_toggles',[1,5],0,0,'n','Switch high-contrast mode {} times']);
F.push(['steadyhands','World','Steady Hands','rm_toggles',[1,5],0,0,'n','Switch reduced motion {} times']);
F.push(['bargain','World','Bargain Hunter','sale_buys',[1,10,50,200],0,0,'n','Buy {} items on sale']);
F.push(['wellrested','World','Well Rested','rests',[1,10,50],0,0,'n','Rest or sleep at home {} times to refill energy']);
F.push(['caffeine','World','Caffeinated','coffees',[1,10,50],0,0,'n','Drink {} cups of coffee']);
F.push(['tiredout','World','Running on Fumes','tired_out',[1,5],0,0,'n','Run your energy down to zero {} times']);
F.push(['bankshut','World','Closed for the Day','bank_closed',[1,5],0,0,'n','Find the bank closed {} times']);
F.push(['networth','World','Well Off','net_worth',[100,1000,10000,100000],0,0,'n','Reach a net worth of ${} in savings and wallet']);
F.push(['pushing','World','Pushing Through','hard_secs',[600,3600,18000,72000],0,0,'n','Spend {} seconds running, driving fast or working a shift']);
F.push(['stickershock','World','Sticker Shock','pricey_fill',[1,5,20],0,0,'n','Fill up {} times in a country where fuel is very expensive']);
F.push(['cheapgas','World','Cheap Gas','cheap_fill',[1,5,20],0,0,'n','Fill up {} times in a country where fuel is very cheap']);
F.push(['hopin','Multiplayer','Hop In','rides_taken',[1,5,25,100],0,0,'n','Ride along as a passenger in another player\'s car or plane {} times']);
F.push(['goodhost','Multiplayer','Good Host','riders_carried',[1,5,25,100],0,0,'n','Give {} other players a ride']);
F.push(['flytog','Multiplayer','Flying Together','shared_flights',[1,5,25],0,0,'n','Share a plane flight with another player {} times']);
F.push(['trafficjam','Multiplayer','Traffic Jam','veh_seen',[1,10,50,200],0,0,'n','See {} vehicles driven by other players']);
F.push(['sharedsky','Multiplayer','Shared Sky','wx_synced',[1,10,50],0,0,'n','Have your weather change to match nearby players {} times']);
F.push(['stormbuds','Multiplayer','Storm Buddies','dis_shared',[1,5,10],0,0,'n','Live through {} natural disasters that another player set off']);
F.push(['fullcar','Multiplayer','Full House','full_car',[1,5,25],0,0,'n','Drive with 3 passengers {} times']);
F.push(['deardiary','World','Dear Diary','journal_opens',[1,10,50],0,0,'n','Open your missionary journal {} times']);
F.push(['penpal','World','Pen to Paper','journal_notes',[1,10,50],0,0,'n','Write {} notes in your journal']);
F.push(['chronicler','World','Chronicler','journal_entries',[10,50,100,250],0,0,'n','Fill your journal with {} entries']);
F.push(['readnews','World','Read All About It','news_opens',[1,10,50],0,0,'n','Open the news board {} times']);
F.push(['festtrip','World','Festival Pilgrim','festival_trips',[1,3,10,25],0,0,'n','Travel from the news board to see a lunar or faith holiday {} times']);
F.push(['letter1','Missions','Dear Supporters','letters_sent',[1,5,25,100],0,0,'n','Send {} letters home']);
F.push(['lettergift','Missions','Faithful Partners','letters_gifts',[1,5,25,100],0,0,'n','Get {} replies with a gift from your supporters']);
F.push(['stocker','Jobs','Stockroom Hero','job_stock',[1,10,50,200],0,0,'n','Finish {} delivery and restocking tasks on shift']);
F.push(['jobvisit','Jobs','Job Hunter','job_visits',[1,5,25,100],0,0,'n','Open the jobs panel at a workplace {} times']);
F.push(['jrank','Jobs','Climbing the Ladder','job_rank',[3,5,8,10,12,15,18,20],0,0,'n','Reach rank {} (of 20) at a job']);
F.push(['hpaint','Houses','Fresh Coat','house_paint',[1,5,15,40,100],0,0,'n','Paint or recolor parts of your home {} times']);
F.push(['hdecor','Houses','Interior Designer','house_decor_spent',[1000,5000,20000,60000,150000],0,0,'n','Spend ${} decorating your homes']);
F.push(['hextra','Houses','Curb Appeal','house_extras',[1,3,5,7],0,0,'n','Add {} extras to your homes (fence, flower beds, plants and more)']);
F.push(['hbig','Houses','Living Large','house_big',[1,3],0,0,'n','Buy {} Estate or Mansion homes']);
F.push(['smugbuy','World','Bible Bearer','smug_buy',[10,50,200,1000],0,0,'n','Buy {} Bibles to carry to the persecuted church']);
F.push(['smugtrip','World','Border Crossing','smug_trip',[1,5,15,40],0,0,'n','Cross into restricted countries carrying Bibles {} times']);
F.push(['smugdel','World','The Word Delivered','smug_deliver',[1,20,100,500,2000],0,0,'n','Deliver {} Bibles to believers in restricted countries']);
F.push(['smugctry','World','Around the Closed Doors','smug_ctry',[1,3,6,10],0,0,'n','Reach {} different restricted countries with Bibles']);
F.push(['smugclose','World','Close Call','smug_close',[1,5,15],0,0,'n','Have {} close calls at checkpoints']);
F.push(['smugcaught','World','Taken at the Border','smug_caught',[1,3,10],0,0,'n','Have Bibles taken at a checkpoint {} times']);
F.push(['smugtrust','World','Trusted Friend','smug_trust',[1,2,3,4,5],0,0,'n','Reach trust level {} with believers in a restricted country']);
F.push(['smugcomp','World','Hidden Compartment','smug_comp',[1],0,0,'n','Have a hidden compartment built into your vehicle']);
F.push(['smugstreak','World','Quiet Courier','smug_streak',[3,10,25],0,0,'n','Cross {} checkpoints in a row without being caught']);
F.push(['smugvisit','World','Hidden Church Visits','smug_visit',[1,5,25,100],0,0,'n','Visit {} hidden churches']);
F.push(['smugquiet','World','Under the Searchlight','smug_quiet',[1,5,15],0,0,'n','Slip across a border at night {} times']);
F.push(['smugcode','World','The Right Word','smug_code',[1,10,50],0,0,'n','Give the right greeting at a hidden church and hand over Bibles {} times']);
F.push(['smugcalm','World','Steady Answers','smug_calm',[1,5,15],0,0,'n','Answer all three guard questions well {} times']);
F.push(['smugabort','World','Wise as Serpents','smug_abort',[1,5],0,0,'n','Turn back from a border {} times to think again']);
F.push(['smugsplit','World','Not All in One Place','smug_split',[1],0,0,'n','Cross a border with Bibles hidden in 3 different places']);
F.push(['smugspot','World','Caught in the Light','smug_spotted',[1,3],0,0,'n','Be spotted by a patrol while crossing at night {} times']);
F.push(['smugx','World','Border Scout','smug_xuniq',[1,3,8,15],0,0,'n','Cross at {} different crossing points']);
F.push(['smugplan','World','Careful Planner','smug_plan',[1,5,15],0,0,'n','Plan a crossing in the risk planner and cross there {} times']);
F.push(['smuglow','World','Choose Your Gate','smug_lowx',[1,5,15],0,0,'n','Get through a low-risk gate {} times']);
F.push(['smughigh','World','Against the Odds','smug_hix',[1,3,8],0,0,'n','Get through a crossing rated high or extreme risk {} times']);
F.push(['smuglane','World','Lane Reader','smug_lane',[1,5,15],0,0,'n','Pick the relaxed lane at a checkpoint {} times']);
F.push(['smugnerve','World','Nerves of Steel','smug_nerve',[1,5,15],0,0,'n','Pass a checkpoint with your nerves under control {} times']);
F.push(['smuggreen','World','Off the Road','smug_green',[1,5,15],0,0,'n','Cross an open border with no booth {} times']);
F.push(['smugrisk','World','Know the Odds','smug_risk',[1,10,40],0,0,'n','Check the risk rating of {} border crossings']);
F.push(['smugroom','World','The Side Room','smug_room',[1,3],0,0,'n','Keep your calm in the side room {} times']);
F.push(['smugwall','World','Over the Wall','smug_wall',[1,3,10],0,0,'n','Climb over a border wall at night {} times']);
F.push(['smugslip','World','Eyes Elsewhere','smug_slip',[1,5,20],0,0,'n','Slip a Bible deeper while a guard looks away {} times']);
F.push(['smugs','World','Perfect Checkpoint','smug_s',[1,5,15],0,0,'n','Finish a checkpoint with a grade of S {} times']);
F.push(['smugmem','World','Photographic Memory','smug_mem',[1,5,15],0,0,'n','Answer every cover-story question correctly at a checkpoint {} times']);
F.push(['hunttrips','World','Out in the Field','hunt_trips',[1,5,20],0,0,'n','Go on {} real hunts']);
F.push(['huntclean','World','Clean Shot','hunt_clean',[1,5,15,40],0,0,'n','Make {} clean, legal harvests with one good shot']);
F.push(['hunttrack','World','On the Trail','hunt_track',[1,3,10],0,0,'n','Follow the trail and recover {} animals after a poor shot']);
F.push(['huntstalk','World','Quiet Steps','hunt_stalk',[1,10,30],0,0,'n','Get within 25 m of {} animals without being noticed']);
F.push(['commevents','Churches','Community Heart','comm_events',[1,5,15,40],0,0,'n','Join {} church community events (potluck, VBS, egg hunt, food drive, Christmas outreach)']);
F.push(['commkinds','Churches','Every Season','comm_kinds',[2,4,5],0,0,'n','Join {} different kinds of church events']);
F.push(['huntspot','World','Sharp Eyes','hunt_spot',[1,10,30],0,0,'n','Use the binoculars {} times while hunting']);
F.push(['huntgear','World','Well Equipped','hunt_gear',[1,3,6],0,0,'n','Buy {} pieces of hunting gear (guns, scopes, camo)']);
F.push(['huntrefuse','World','Know Your Target','hunt_refused',[1,5,15],0,0,'n','Hold your fire {} times for safety or the law']);
F.push(['holitrip','World','Festival of Colors','holi_trips',[1,3],0,0,'n','Travel from the news board to see Holi {} times']);
F.push(['roshtrip','World','A Sweet New Year','rosh_trips',[1,3],0,0,'n','Travel from the news board to see Rosh Hashanah {} times']);
F.push(['vesaktrip','World','Lanterns of Vesak','vesak_trips',[1,3],0,0,'n','Travel from the news board to see Vesak {} times']);
F.push(['kippurtrip','World','Day of Atonement','kippur_trips',[1,3],0,0,'n','Travel from the news board to see Yom Kippur {} times']);
F.push(['sukkottrip','World','Booths and Branches','sukkot_trips',[1,3],0,0,'n','Travel from the news board to see Sukkot {} times']);
F.push(['buddhatrip','World','Lotus Lanterns','buddha_trips',[1,3],0,0,'n',"Travel from the news board to see Buddha's Birthday {} times"]);
F.push(['songkrantrip','World','Water Festival','songkran_trips',[1,3],0,0,'n','Travel from the news board to see Songkran {} times']);
F.push(['eidtrip','World','Festival of Breaking the Fast','eid_trips',[1,3],0,0,'n','Travel from the news board to see Eid {} times']);
F.push(['diwalitrip','World','Festival of Lights','diwali_trips',[1,3],0,0,'n','Travel from the news board to see Diwali {} times']);
F.push(['cnytrip','World','Year of Red Lanterns','cny_trips',[1,3],0,0,'n','Travel from the news board to see Chinese New Year {} times']);
F.push(['nowruztrip','World','Spring Begins','nowruz_trips',[1,3],0,0,'n','Travel from the news board to see Nowruz {} times']);
F.push(['lettermoney','Missions','Gift From Home','letters_money',[100,1000,10000],0,0,'n','Receive a total of ${} from your supporters']);
F.push(['newstrip','World','Following the News','news_trips',[1,5,25],0,0,'n','Travel somewhere from the news board {} times']);
F.push(['tankresume','World','Where I Left Off','tank_resumed',[1,10,50],0,0,'n','Start a vehicle with the fuel you left in the last one {} times']);
F.push(['fueleff','World','Thrifty Tank','fuel_eff',[1,4,10,20],0,0,'n','Buy {} fuel efficiency upgrades in the garage']);
F.push(['canbuy','World','Spare Can','cans_bought',[1,5,20],0,0,'n','Buy {} fuel cans at gas stations']);
F.push(['planefill','World','Wheels Up','plane_fills',[1,5,20],0,0,'n','Refuel your airplane {} times at airports']);
F.push(['canuse','World','Roadside Rescue','cans_used',[1,5,20],0,0,'n','Refuel a vehicle from a fuel can {} times']);
F.push(['dmdone','Missions','Church Assignments','dm_done',[1,5,25,100,300],0,0,'n','Complete {} paid daily church assignments']);
F.push(['dmall','Missions','Full Day of Service','dm_all',[1,3,10,30],0,0,'n','Finish all three daily church assignments on {} days']);
F.push(['dmstreak','Missions','Faithful Every Day','dm_streak',[2,3,7,14,30],0,0,'n','Finish all three daily church assignments {} days in a row']);
F.push(['dmcash','Missions','Paid for Service','dm_money',[100,1000,5000,20000],0,0,'n','Earn ${} from daily church assignments']);
F.push(['injured','Health','Ouch','injuries',[1,5,20,50],0,0,'n','Get hurt {} times']);
F.push(['badinj','Health','Hard Landing','injury_lvl',[3],0,0,'n','Suffer a critical injury']);
F.push(['colds','Health','Under the Weather','colds',[1,5,15],0,0,'n','Catch a cold {} times']);
F.push(['doctor','Health','Doctor\'s Orders','doctor_visits',[1,5,20,50],0,0,'n','See a doctor {} times']);
F.push(['pharmbuy','Health','Medicine Cabinet','pharm_buys',[1,5,20],0,0,'n','Buy medicine {} times']);
F.push(['hospvisit','Health','Waiting Room','health_visits',[1,10,50],0,0,'n','Walk into a pharmacy, clinic or hospital {} times']);
F.push(['ptvisit','Churches','Bedside Visit','patients_visited',[1,5,20,60,200],0,0,'n','Visit {} patients in hospitals and clinics']);
F.push(['ptpray','Churches','Prayer at the Bedside','patients_prayed',[1,5,20,60,200],0,0,'n','Pray with {} patients']);
F.push(['doorsopen','World','Come On In','doors_swung',[1,10,50,250,1000],0,0,'n','Open {} real doors to step inside a building']);
F.push(['churchdoors','Churches','Open Doors','church_doors',[1,10,50,200],0,0,'n','Open the door of a church {} times']);
F.push(['autogive','Churches','Faithful Tither','church_autogive',[10,50,250,1000],0,0,'n','Give ${} to your church automatically from savings']);
F.push(['spendset','World','Budget Plan','spend_goal_set',[1,5,20],0,0,'n','Set a monthly spending goal {} times']);
F.push(['spendmet','World','Under Budget','spend_goal_met',[1,3,12],0,0,'n','Finish {} months under your spending goal']);
F.push(['coatbuy','Health','Bundle Up','coat_bought',[1],0,0,'n','Buy a winter coat']);
F.push(['coatgive','Health','Warm Hearts','coats_given',[1,5,20],0,0,'n','Donate {} winter coats']);
F.push(['outfitbuy','World','New Look','outfits_bought',[1,5,12],0,0,'n','Buy {} pieces of clothing']);
F.push(['outfitpieces','World','Full Wardrobe','outfit_pieces',[3,8,15],0,0,'n','Own {} different clothing items']);
F.push(['bikefirst','Vehicles','Two Wheels','veh_bike',[1],0,0,'n','Get on a bicycle']);
F.push(['bikekm','Vehicles','Pedal Power','bike_km',[1,10,50,200],0,0,'n','Pedal {} km on a bicycle']);
F.push(['scootfirst','Vehicles','Quiet Ride','veh_scoot',[1],0,0,'n','Ride an electric scooter']);
F.push(['scootkm','Vehicles','Silent Commuter','scoot_km',[1,10,50,200],0,0,'n','Ride {} km on an electric scooter']);
F.push(['scootchg','Vehicles','Plugged In','scoot_charges',[1,5,20],0,0,'n','Fully charge your scooter {} times']);
F.push(['vehbuy','Vehicles','New Keys','veh_buys',[1,2,4,8,13],0,0,'n','Buy {} vehicles at a dealership']);
F.push(['fastbuy','Vehicles','Need for Speed','sports_buys',[1,2],0,0,'n','Buy {} sports vehicles']);
F.push(['testdr','Vehicles','Kicking Tires','test_drives',[1,5,25],0,0,'n','Take {} test drives']);
F.push(['phmenu','Extras','Pocket Computer','phone_menu',[1,50,500],0,0,'n','Open your phone {} times']);
F.push(['chats','Extras','Good Neighbor','chats',[1,25,100],0,0,'n','Chat with people {} times']);
F.push(['gosp','Extras','Sower','gospel_shared',[1,10,50,200],0,0,'n','Share the whole Gospel {} times']);
F.push(['gospq','Extras','Ready Answer','gospel_qs',[1,10,50],0,0,'n','Answer {} questions']);
F.push(['souls','Extras','Joy in Heaven','souls_saved',[1,3,10],0,0,'n','See {} people trust Christ']);
F.push(['gearsh','Vehicles','Shifting Up','gear_shifts',[1,25,250],0,0,'n','Shift up {} times']);
F.push(['gearpf','Vehicles','Smooth Shifter','gear_perfect',[1,20,100],0,0,'n','Make {} perfect shifts']);
F.push(['geartop','Vehicles','Top Gear','gear_top',[1,10,50],0,0,'n','Reach top gear {} times']);
F.push(['kicks','Vehicles','Kick Off','kicks',[1,25,100],0,0,'n','Kick start your scooter {} times']);
F.push(['outfitchg','World','Dressed for the Day','outfit_changes',[1,10,50],0,0,'n','Change what you wear {} times']);
F.push(['atmuse','World','ATM Regular','atm_uses',[1,10,50],0,0,'n','Use the ATM {} times']);
F.push(['cardpay','World','Tap to Pay','card_payments',[1,10,50],0,0,'n','Pay for a basket with your bank card {} times']); // v157
F.push(['monthblack','World','In the Black','months_black',[1,3,12],0,0,'n','Finish {} months with more income than spending']); // v157
F.push(['goalset','World','Setting a Goal','goal_set',[1,5,20],0,0,'n','Set a monthly giving goal {} times']);
F.push(['goalmet','World','Goal Reached','goal_met',[1,3,12],0,0,'n','Reach your monthly giving goal {} times']);
F.push(['cbmode','World','Colors for Everyone','cb_toggles',[1,5],0,0,'n','Switch the colorblind palette {} times']);
F.push(['nightin','World','Cozy Evening','night_in',[60,600,3600],0,0,'n','Spend {} seconds inside buildings at night']);
F.push(['wkgoal','Jobs','Goal Getter','job_goal',[1,5,20,50],0,0,'n','Meet your manager\u2019s shift goal {} times']);
F.push(['wkboss','Jobs','Team Player','job_boss',[1,10,40],0,0,'n','Talk with your manager {} times on shift']);
F.push(['wkphone','Jobs','Phone Duty','job_t_phone',[1,10,50],0,0,'n','Handle {} phone calls on shift']);
F.push(['wktrash','Jobs','Taking Out the Trash','job_t_trash',[1,10,50],0,0,'n','Take out the trash {} times on shift']);
F.push(['wkcash','Jobs','Cash Counter','job_t_cash',[1,10,50],0,0,'n','Count the cash drawer {} times on shift']);
F.push(['wkrush','Jobs','Rush Hour Pro','job_t_rush',[1,10,50],0,0,'n','Finish {} rush orders on shift']);
F.push(['wkcomp','Jobs','Customer Whisperer','job_t_complaint',[1,10,50],0,0,'n','Win back {} unhappy customers on shift']);
F.push(['wkinv','Jobs','Inventory Pro','job_t_inventory',[1,10,50],0,0,'n','Finish {} inventory counts on shift']);
F.push(['wkdep','Jobs','Bank Run','job_t_deposit',[1,10,50],0,0,'n','Get {} bank deposits ready on shift']);
F.push(['wkpap','Jobs','Paper Pusher','job_t_paper',[1,10,50],0,0,'n','Finish {} rounds of paperwork on shift']);
F.push(['bizown','Business','Owner','biz_own',[1,2,3,4,6],0,0,'n','Own {} businesses at once']);
F.push(['bizinc','Business','Profit Maker','biz_income',[1000,5000,20000,50000,100000,250000,500000,1000000],0,0,'n','Collect ${} in business profit']);
F.push(['bizup','Business','Upgrader','biz_up',[1,5,10,25],0,0,'n','Buy {} business upgrades']);
F.push(['bizhire','Business','Hiring Manager','biz_hire',[1,5,15,40],0,0,'n','Hire {} workers']);
F.push(['bizlvl','Business','Rising Brand','biz_lvl',[2,4,6,8,10],0,0,'n','Grow a business to level {}']);
F.push(['bizevt','Business','Problem Solver','biz_evt',[1,5,15,40],0,0,'n','Handle {} business events']);
F.push(['bizmkt','Business','Ad Campaign','biz_mkt',[1,5,15],0,0,'n','Run {} marketing campaigns']);
F.push(['bizrep','Business','Beloved Local','biz_rep',[75,90,100],0,0,'n','Reach {} reputation at a business']);
F.push(['bizsell','Business','Smart Exit','biz_sell',[1,3],0,0,'n','Sell {} businesses']);
F.push(['gpsuse','World','Navigator','gps_uses',[1,5,20,50],0,0,'n','Start the GPS {} times']);
F.push(['gpsfav','World','Bookmarked','gps_fav',[1,3,8],0,0,'n','Save {} places in the GPS']);
F.push(['gpsname','World','Ask Around','gps_name',[1,5,20],0,0,'n','Find {} places by searching their name in the GPS']);
F.push(['gpsarr','World','Right on Time','gps_arrive',[1,10,30,100],0,0,'n','Arrive at {} GPS destinations']);
F.push(['meta','Collector','Collector','ach',[5,10,25,50,75,100,150,200,250,300,400,500,600,700,800,900,950,990,999,1050,1100,1125],0,0,'n','Unlock {} other achievements']);
// v113: every achievement pays cash by difficulty: $25 at the first tier, +17% per tier (about $2,300 at tier 30), capped at $6,000. Short families (5 tiers or fewer, mostly one-off goals) count each tier as harder; the 7 Wonders pay $500.
const payFor=(i,cnt,id)=>{if(id==='wonder0')return 500;const e=cnt<=5?i*4+3:i;let v=Math.min(2500,25*Math.pow(1.12,e));return v<100?Math.round(v/5)*5:v<1000?Math.round(v/10)*10:Math.round(v/50)*50};
const L=[];F.forEach(([id,g,title,stat,a,b,n,f,t])=>{const arr=Array.isArray(a)?a:geoR(a,b,n);arr.forEach((v,i)=>L.push({id:id+i,g,n:title+' · '+rank(i),d:t.replace('{}',fm[f](v)),s:stat,t:v,f,r:payFor(i,arr.length,id+i)}))});
return {L,fm}})();
(()=>{const LIST=ACH_DEFS.L,fm=ACH_DEFS.fm,ID={};LIST.forEach(a=>ID[a.id]=a);
 const SK=['places','regions','churchD','players','days','wonders','langs'];let pend=0,ready=false,owner='',U=new Set(),S={},SETS={},dirty=false,rdirty=false,lastRemote=0,lx0=null,lz0=null,acc=0,lastPlace='',lastCh=null,sessS=0,queue=[],toastBusy=false,fil='all',grp='all',q='',shown=100;
 SK.forEach(k=>SETS[k]=new Set());
 const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)},
 add=(k,v)=>{if(!k||!(v>0))return;S[k]=(S[k]||0)+v;dirty=rdirty=true},mx=(k,v)=>{if(v>(S[k]||0)){S[k]=v;dirty=rdirty=true}},
 addSet=(n,key)=>{const st=SETS[n],k=n==='days'?key:hash(String(key));if(!st.has(k)&&st.size<4000){st.add(k);S[n]=st.size;dirty=rdirty=true}},
 val=s=>s==='ach'?U.size:(S[s]||0),
 pack=()=>({v:1,u:[...U],s:S,sets:Object.fromEntries(SK.map(k=>[k,[...SETS[k]]]))});
 function merge(p){if(!p||typeof p!=='object')return;(Array.isArray(p.u)?p.u:[]).forEach(id=>{if(ID[id])U.add(id)});
  for(const k in(p.s||{})){const v=+p.s[k];if(/^[A-Za-z0-9_]{1,24}$/.test(k)&&isFinite(v)&&v>(S[k]||0))S[k]=v}
  SK.forEach(k=>{((p.sets&&Array.isArray(p.sets[k]))?p.sets[k]:[]).forEach(x=>{if(typeof x==='string'&&x.length<16&&SETS[k].size<4000)SETS[k].add(x)});S[k]=Math.max(S[k]||0,SETS[k].size)})}
 function saveLocal(){try{localStorage.setItem('gc_ach_'+owner,JSON.stringify(pack()))}catch(e){}dirty=false}
 function saveRemote(force){if(!ready||!rdirty||typeof acct==='undefined'||!acct||!mpClient||owner!=='u'+acct.id)return Promise.resolve();const n=Date.now();if(!force&&n-lastRemote<20000)return Promise.resolve();lastRemote=n;rdirty=false;try{return Promise.resolve(mpClient.from('profiles').upsert({id:acct.id,username:acct.name||'Missionary',progress:pack(),updated_at:new Date().toISOString()},{onConflict:'id'})).then(r=>{if(r&&r.error){rdirty=true;console.warn('[achievements] sync failed',r.error.message)}}).catch(()=>{rdirty=true})}catch(e){return Promise.resolve()}}
 window.achSyncNow=()=>{if(!ready)return Promise.resolve();saveLocal();return saveRemote(true)};
 // ---- UI ----
 const css=document.createElement('style');css.textContent='#achBar{position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);z-index:6;width:min(250px,48vw);background:#101820d9;border:1px solid #ffffff55;border-radius:10px;padding:5px 9px;color:#fff;font:700 11px system-ui;cursor:pointer;display:none;user-select:none}#achBar i{display:block;height:6px;border-radius:4px;background:#ffffff26;margin-top:4px;overflow:hidden}#achBar b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd447,#ff9f1c);border-radius:4px;transition:width .4s}#achPanel{position:fixed;inset:0;z-index:45;background:#000000b8;display:none;align-items:center;justify-content:center;padding:10px;box-sizing:border-box}#achCard{width:min(580px,100%);height:min(88vh,760px);background:#101b19;border:2px solid #8fc7a1;border-radius:14px;padding:14px;box-sizing:border-box;display:flex;flex-direction:column;color:#fff;font:14px system-ui}#achCard button,#achCard select,#achCard input{background:#0f1d19;color:#fff;border:1px solid #8fc7a1;border-radius:8px;padding:7px 9px;font:inherit;font-size:12px}#achCard button.on{background:#35664d}#achList{flex:1;overflow:auto;margin-top:8px;touch-action:pan-y}.achI{display:flex;gap:9px;padding:8px;border-radius:9px;margin-bottom:5px;background:#ffffff0d;align-items:flex-start}.achI.ok{background:#35664d66}.achI small{display:block;opacity:.8;font-size:11px;margin-top:2px}.achI .pb{height:4px;background:#ffffff26;border-radius:3px;margin-top:4px;overflow:hidden}.achI .pb u{display:block;height:100%;background:#ffd447}#achToast{position:fixed;top:calc(env(safe-area-inset-top,0px) + 52px);left:50%;transform:translate(-50%,-20px);z-index:46;background:#2b2108f2;border:2px solid #ffd447;border-radius:12px;padding:9px 14px;color:#fff;font:700 13px system-ui;text-align:center;max-width:min(360px,90vw);opacity:0;pointer-events:none;transition:opacity .3s,transform .3s}#achToast.show{opacity:1;transform:translate(-50%,0)}#achToast small{display:block;font-weight:500;opacity:.85;margin-top:2px}';document.head.appendChild(css);
 const bar=document.createElement('div');bar.id='achBar';bar.innerHTML='<span id="achTxt"></span><i><b id="achFill"></b></i>';document.body.appendChild(bar);
 const toast=document.createElement('div');toast.id='achToast';document.body.appendChild(toast);
 const pan=document.createElement('div');pan.id='achPanel';pan.innerHTML='<div id="achCard"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">🏆 Achievements</b><button type="button" id="achX">Close</button></div><div id="achSum" style="margin-top:6px;font-size:12px"></div><div class="pbw" style="height:8px;background:#ffffff26;border-radius:5px;margin:5px 0 8px;overflow:hidden"><b id="achFill2" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd447,#ff9f1c)"></b></div><div style="display:flex;gap:5px;flex-wrap:wrap"><button type="button" data-f="all" class="on">All</button><button type="button" data-f="got">Unlocked</button><button type="button" data-f="todo">Locked</button><select id="achGrp"></select><input id="achQ" placeholder="Search" style="flex:1;min-width:90px"></div><div id="achList"></div></div>';document.body.appendChild(pan);
 const gs=['all',...new Set(LIST.map(a=>a.g))];$('achGrp').innerHTML=gs.map(g=>'<option value="'+g+'">'+(g==='all'?'All categories':g)+'</option>').join('');
 const pct=()=>(U.size/LIST.length*100);
 function paint(){const t=U.size+' / '+LIST.length;$('achTxt').textContent='🏆 '+t+' achievements';$('achFill').style.width=pct()+'%';$('achFill2').style.width=pct()+'%';$('achSum').textContent=t+' unlocked ('+pct().toFixed(1)+'%) · $'+Math.floor(S.ach_income||0).toLocaleString()+' earned from achievements'}
 function render(){const l=LIST.filter(a=>(grp==='all'||a.g===grp)&&(fil==='all'||(fil==='got')===U.has(a.id))&&(!q||(a.n+' '+a.d).toLowerCase().includes(q))),h=l.slice(0,shown).map(a=>{const ok=U.has(a.id),v=Math.min(val(a.s),a.t);return'<div class="achI'+(ok?' ok':'')+'"><div style="font-size:20px">'+(ok?'🏆':'🔒')+'</div><div style="flex:1;min-width:0"><b>'+a.n+'</b><small>'+a.d+' · 💵 $'+a.r.toLocaleString()+(ok?' earned':'')+'</small>'+(ok?'':'<small>'+fm[a.f](Math.floor(v))+' / '+fm[a.f](a.t)+'</small><div class="pb"><u style="width:'+(v/a.t*100)+'%"></u></div>')+'</div></div>'}).join('');
  $('achList').innerHTML=h+(l.length>shown?'<button type="button" id="achMore" style="width:100%;margin-top:4px">Show more ('+(l.length-shown)+' left)</button>':'')+(l.length?'':'<div style="opacity:.7;padding:14px;text-align:center">Nothing here.</div>');const m=$('achMore');if(m)m.onclick=()=>{shown+=150;const sc_=$('achList').scrollTop;render();$('achList').scrollTop=sc_}}
 const openP=()=>{pan.style.display='flex';shown=100;paint();render()},closeP=()=>pan.style.display='none';
 bar.onclick=openP;$('achX').onclick=closeP;pan.addEventListener('click',e=>{if(e.target===pan)closeP()});addEventListener('keydown',e=>{if(e.code==='Escape'&&pan.style.display==='flex')closeP()});
 pan.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{fil=b.dataset.f;pan.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));shown=100;render()});
 $('achGrp').onchange=e=>{grp=e.target.value;shown=100;render()};$('achQ').oninput=e=>{q=e.target.value.trim().toLowerCase();shown=100;render()};
 function nextToast(){if(toastBusy||!queue.length)return;toastBusy=true;try{gcSfx('ach')}catch(e){};const t=queue.shift();toast.innerHTML=t;toast.classList.add('show');setTimeout(()=>{toast.classList.remove('show');setTimeout(()=>{toastBusy=false;nextToast()},350)},2600)}
 const BACKPAY=true; // v113: set to false to skip the one-time back pay for achievements unlocked before cash rewards existed
 function flushPay(){if(pend>0&&typeof missionReward==='number'&&window.gcWalletFor===owner){const t=pend;pend=0;add('ach_income',t);try{missionReward=Math.max(0,missionReward+t);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty();gcSfx('cash')}catch(e){}}}   // v120: was calling addMoney(), which only exists inside the jobs block, so achievement cash was never paid
 function backPay2(){if(S.ach_bp2||!U.size)return;S.ach_bp2=1;dirty=rdirty=true;let t=0;U.forEach(id=>{t+=(ID[id]&&ID[id].r)||0});t-=(S.ach_income||0);if(t>0){pend+=t;queue.push('\uD83D\uDCB0 Achievement pay fixed<small>Rewards you were owed: +$'+t.toLocaleString()+'</small>');nextToast()}}   // v120: one-time catch-up for rewards that were never paid
function backPay(){if(S.ach_bp)return;S.ach_bp=1;dirty=rdirty=true;if(!BACKPAY||!U.size)return;let t=0;U.forEach(id=>{t+=(ID[id]&&ID[id].r)||0});if(t>0){pend+=t;queue.push('💰 Achievement back pay<small>'+U.size+' earlier achievements: +$'+t.toLocaleString()+'</small>');nextToast()}}
 function check(){let again=true,n=0;const got=[];while(again&&n++<5){again=false;for(const a of LIST)if(!U.has(a.id)&&val(a.s)>=a.t){U.add(a.id);got.push(a);again=true}}
  if(got.length){dirty=rdirty=true;paint();if(pan.style.display==='flex')render();const tot=got.reduce((x,a)=>x+(a.r||0),0);pend+=tot;if(got.length<=3)got.forEach(a=>queue.push('🏆 Achievement unlocked!<small>'+a.n+' — '+a.d+' · +$'+a.r.toLocaleString()+'</small>'));else queue.push('🏆 '+got.length+' achievements unlocked! +$'+tot.toLocaleString()+'<small>'+got[0].n+' and more</small>');nextToast();saveLocal();saveRemote(false)}}
 // ---- start / tracking ----
 window.achInit=(o,remote)=>{if(ready&&owner===o)return;if(ready)saveLocal();owner=o;U=new Set();S={};SK.forEach(k=>SETS[k]=new Set());let loc=null;try{loc=JSON.parse(localStorage.getItem('gc_ach_'+o))}catch(e){}merge(loc);merge(remote);ready=true;lx0=null;sessS=0;lastPlace='';lastCh=null;bar.style.display='block';paint();dirty=rdirty=true;backPay();backPay2();check();saveLocal()};
 window.gcStat=k=>(S&&S[k])||0;window.gcSetN=k=>SETS[k]?SETS[k].size:0; // v62: read-only access for the journal
 window._ach=(n,a,b)=>{if(!ready)return;if(n==='tp')add('tp',1);else if(n==='mission'){add('mis',1);add('mis_'+a,1);add('reward',+b||0)}else if(n==='veh'){add('veh',1);add('veh_'+a,1)}else if(n==='dis'){add('dis',1);add('dis_'+a,1)}else if(n==='enter')add('enter',1);else if(n==='wonder')addSet('wonders',a);else if(n==='stat')add(String(a).slice(0,24),+b||1);else if(n==='max')mx(String(a).slice(0,24),+b||0);else if(n==='lang')addSet('langs',a);else if(n==='fling'||n==='crash'||n==='custom')add(n,1);check()};
 window._achT=dt=>{if(!ready)return;const pos=drv?drv.g.position:P.position;
  if(lx0!==null){const d=Math.hypot(pos.x-lx0,pos.z-lz0);if(d<60){if(!drv)add('walkM',d);else add({plane:'flyM',car:'carM',moto:'motoM',ski:'skiM'}[drv.t],d)}}lx0=pos.x;lz0=pos.z;
  add('playS',dt);sessS+=dt;mx('sessMax',Math.floor(sessS));if(isRun&&!drv)add('runS',dt);if(!drv&&inWater(pos.x,pos.z))add('swimS',dt);if(tod<5||tod>=21)add('nightS',dt);add('wx_'+wxKey,dt);if(mpConnected)add('mpS',dt);if(insideChurch)add('churchS',dt);
  if(drv){mx('top_'+drv.t,Math.round(Math.abs(drv.v)*3.6));if(drv.t==='plane'){mx('altMax',Math.round(pos.y));if(pos.y>1.5)add('flyS',dt)}}
  acc+=dt;if(acc<1)return;acc=0;flushPay();const ll=toLL(pos.x,pos.z);mx('north',Math.max(0,ll[0]));mx('south',Math.max(0,-ll[0]));
  if(placeName&&placeName!=='...'&&placeName!==lastPlace){lastPlace=placeName;addSet('places',placeName);const r=placeName.split(',').pop().trim();if(r)addSet('regions',r)}
  if(insideChurch){if(insideChurch!==lastCh){lastCh=insideChurch;add('churchTotal',1);const p=insideChurch;if(p.x0!==undefined){const c=toLL((p.x0+p.x1)/2,(p.z0+p.z1)/2);addSet('churchD',Math.round(c[0]*5000)+','+Math.round(c[1]*5000))}}}else lastCh=null;
  for(const id of remotePlayers.keys())addSet('players',id);addSet('days',new Date().toISOString().slice(0,10));check();if(dirty)saveLocal();saveRemote(false)};
 addEventListener('beforeunload',()=>{if(ready){saveLocal();saveRemote(true)}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready){saveLocal();saveRemote(true)}});
 ['skin','shirt','pants','hair'].forEach(k=>$(k+'Color').addEventListener('change',()=>achEvent('custom')));$('randomLook').addEventListener('click',()=>achEvent('custom'));
})();
