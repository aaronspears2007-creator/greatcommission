// ===== bundle-05.js: 3 game files joined in load order (21-calendar-time.js ... 23-jobs.js). Each original file starts at its "#### file" line. =====

// #### 21-calendar-time.js
// ---------- Calendar & time: real date, weekdays, holidays ----------
// Default is REAL TIME: the clock and date match the real world, shifted to the local time of wherever you are
// (the device's own time zone when you're in it, otherwise the zone for your longitude).
// If you change the clock speed in the weather panel, or set a date in the calendar, time becomes SIMULATED:
// a date counter starts and a new day begins whenever the game clock passes midnight.
// Holiday rules live in build() below; effects (church, missions, knocking) are the gc*Mul functions.
(function(){
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],DS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const REAL=1/60,ORTH=['ru','ua','by','rs','gr','ro','bg','md','ge','et','am','cy','mk','me'];
const isReal=()=>Math.abs(rateMin-REAL)<1e-9;
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const pad=n=>String(n).padStart(2,'0');
let SIM=null,lastLon=0;
// ----- clock -----
function lonNow(){if(window.HIN)return lastLon;try{lastLon=toLL(P.position.x,P.position.z)[1]}catch(e){}return lastLon}
function zoneH(lon){const dev=-new Date().getTimezoneOffset()/60,sol=lon/15;return Math.abs(dev-sol)<=1.6?dev:Math.round(sol)}
function localNow(){const d=new Date(Date.now()+zoneH(lonNow())*3600000);return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),h:d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600}}
function addDays(o,n){const t=new Date(Date.UTC(o.y,o.m-1,o.d+n));return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}}
const wdOf=(y,m,d)=>new Date(Date.UTC(y,m-1,d)).getUTCDay();
function curDate(){if(isReal()){const n=localNow();return{y:n.y,m:n.m,d:n.d}}if(!SIM){const n=localNow();SIM={y:n.y,m:n.m,d:n.d}}return SIM}
function sync(){
 if(isReal()){SIM=null;const n=localNow();let diff=n.h-tod;if(diff>12)diff-=24;if(diff<-12)diff+=24;
  if(Math.abs(diff)<.0006)tod=n.h;else tod=(tod+Math.max(-.01,Math.min(.01,diff))+24)%24}
 else curDate();
}
window.gcSim=function(){if(isReal()){const n=localNow();SIM={y:n.y,m:n.m,d:n.d};rateMin=1}};
window.gcDayRoll=function(n){if(SIM)SIM=addDays(SIM,n)};
// ----- holidays -----
function nth(y,m,wd,n){if(n>0){const f=wdOf(y,m,1);return 1+((wd-f+7)%7)+(n-1)*7}const last=new Date(Date.UTC(y,m,0)).getUTCDate(),l=wdOf(y,m,last);return last-((l-wd+7)%7)}
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);return[Math.floor((h+l-7*m+114)/31),((h+l-7*m+114)%31)+1]}
function orthEaster(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,t=new Date(Date.UTC(y,Math.floor((d+e+114)/31)-1,((d+e+114)%31)+1+13));return[t.getUTCMonth()+1,t.getUTCDate()]}
const HC={};
// v77: lunar and faith holidays from a date table (2025 to 2030); moon-based dates can differ by a day between countries
const LUNAR={2025:{cny:[1,29],diw:[10,20],ram:[3,1],fit:[3,30],adh:[6,6],han:[12,15],pas:[4,13]},2026:{cny:[2,17],diw:[11,8],ram:[2,18],fit:[3,20],adh:[5,27],han:[12,5],pas:[4,2]},2027:{cny:[2,6],diw:[10,29],ram:[2,8],fit:[3,10],adh:[5,16],han:[12,25],pas:[4,22]},2028:{cny:[1,26],diw:[10,17],ram:[1,28],fit:[2,26],adh:[5,5],han:[12,13],pas:[4,11]},2029:{cny:[2,13],diw:[11,5],ram:[1,16],fit:[2,14],adh:[4,24],han:[12,1],pas:[3,31]},2030:{cny:[2,3],diw:[10,26],ram:[1,5],fit:[2,4],adh:[4,13],han:[12,20],pas:[4,18]}};
// v78: Rosh Hashanah (first day), Holi and Vesak, merged into the same table
{const X={2025:{rsh:[9,23],hol:[3,14],ves:[5,12]},2026:{rsh:[9,12],hol:[3,4],ves:[5,31]},2027:{rsh:[10,2],hol:[3,22],ves:[5,20]},2028:{rsh:[9,21],hol:[3,11],ves:[5,9]},2029:{rsh:[9,10],hol:[3,1],ves:[5,27]},2030:{rsh:[9,28],hol:[3,20],ves:[5,17]}};for(const y in X)Object.assign(LUNAR[y],X[y])}
// v79: Yom Kippur (9 days after Rosh Hashanah), Sukkot (14 days after) and Buddha's Birthday in Korea
{const B={2025:[5,5],2026:[5,24],2027:[5,13],2028:[5,2],2029:[5,20],2030:[5,9]};for(const y in LUNAR){const r=LUNAR[y].rsh,pl=n=>{const t=new Date(Date.UTC(+y,r[0]-1,r[1]+n));return[t.getUTCMonth()+1,t.getUTCDate()]};LUNAR[y].yk=pl(9);LUNAR[y].suk=pl(14);LUNAR[y].bud=B[y]}}
const NHOL=[['ke',6,1,'MadarakaDay'],['gh',7,1,'RepublicDay'],['ng',6,12,'DemocracyDay'],['kr',3,1,'IndependenceMovementDay'],['kr',10,3,'NationalFoundationDay'],['cn',10,1,'NationalDay'],['cn',5,1,'LabourDay'],['tw',10,10,'NationalDay'],['cm',5,20,'NationalDay'],['sn',4,4,'IndependenceDay'],['ci',8,7,'IndependenceDay'],['ml',9,22,'IndependenceDay'],['mz',6,25,'IndependenceDay'],['ao',11,11,'IndependenceDay'],['ss',7,9,'IndependenceDay'],['lr',7,26,'IndependenceDay'],['sl',4,27,'IndependenceDay'],['so',7,1,'IndependenceDay'],['tn',3,20,'IndependenceDay'],['ma',11,18,'IndependenceDay'],['dz',11,1,'RevolutionDay'],['jo',5,25,'IndependenceDay'],['lb',11,22,'IndependenceDay'],['sa',9,23,'SaudiNationalDay'],['ae',12,2,'NationalDay'],['qa',12,18,'NationalDay'],['kw',2,25,'NationalDay'],['om',11,18,'NationalDay'],['bh',12,16,'NationalDay'],['ir',2,11,'RevolutionDay'],['iq',10,3,'IndependenceDay'],['af',8,19,'IndependenceDay'],['np',9,20,'ConstitutionDay'],['lk',2,4,'IndependenceDay'],['mm',1,4,'IndependenceDay'],['kh',11,9,'IndependenceDay'],['la',12,2,'NationalDay'],['mn',7,11,'NaadamFestival'],['kz',12,16,'IndependenceDay'],['uz',9,1,'IndependenceDay'],['kg',8,31,'IndependenceDay'],['tj',9,9,'IndependenceDay'],['az',5,28,'IndependenceDay'],['hk',7,1,'HKSAREstablishmentDay'],['fj',10,10,'FijiDay'],['pg',9,16,'IndependenceDay'],['ws',6,1,'IndependenceDay'],['tt',8,31,'IndependenceDay'],['gy',5,26,'IndependenceDay'],['bb',11,30,'IndependenceDay'],['bs',7,10,'IndependenceDay'],['bz',9,21,'IndependenceDay'],['is',6,17,'NationalDay'],['lu',6,23,'NationalDay'],['mt',9,21,'IndependenceDay'],['cy',10,1,'IndependenceDay'],['hr',5,30,'StatehoodDay'],['sk',9,1,'ConstitutionDay'],['ba',3,1,'IndependenceDay'],['al',11,28,'IndependenceDay'],['mk',9,8,'IndependenceDay'],['md',8,27,'IndependenceDay'],['by',7,3,'IndependenceDay'],['ru',6,12,'RussiaDay'],['me',5,21,'IndependenceDay'],['xk',2,17,'IndependenceDay'],['mu',3,12,'NationalDay'],['sr',11,25,'IndependenceDay'],['sd',1,1,'IndependenceDay'],['ly',12,24,'IndependenceDay'],['ye',5,22,'UnityDay'],['sy',4,17,'EvacuationDay'],['bn',2,23,'NationalDay'],['mv',7,26,'IndependenceDay'],['bf',12,11,'IndependenceDay'],['td',8,11,'IndependenceDay'],['ne',12,18,'RepublicDay'],['gm',2,18,'IndependenceDay']],FL=c=>String.fromCodePoint(...c.toUpperCase().split('').map(ch=>127397+ch.charCodeAt(0)));// v152: more national days (country, month, day, name)
function build(y,cc){
 const k=y+cc;if(HC[k])return HC[k];const M={};
 const add=(m,d,n,i,b,only)=>{if(only&&!only.includes(cc))return;(M[m+'-'+d]=M[m+'-'+d]||[]).push({n,i,b:b||1})};
 const E=easter(y),ed=Date.UTC(y,E[0]-1,E[1]),off=k2=>{const t=new Date(ed+k2*864e5);return[t.getUTCMonth()+1,t.getUTCDate()]};
 add(1,1,"New Year's Day",'\uD83C\uDF86',1.1);add(1,6,'Epiphany','\u2B50',1.05);add(2,14,"Valentine's Day",'\uD83D\uDC9D');add(3,17,"St. Patrick's Day",'\u2618\uFE0F');
 add(...off(-7),'Palm Sunday','\uD83C\uDF3F',1.25);add(...off(-2),'Good Friday','\u271D\uFE0F',1.4);add(...off(0),'Easter Sunday','\uD83D\uDC23',1.5);
 add(...off(39),'Ascension Day','\u2601\uFE0F',1.1);add(...off(49),'Pentecost','\uD83D\uDD4A\uFE0F',1.2);
 add(10,31,'Halloween','\uD83C\uDF83');add(11,1,"All Saints' Day",'\uD83D\uDD6F\uFE0F');
 add(12,24,'Christmas Eve','\uD83C\uDF84',1.5);add(12,25,'Christmas Day','\uD83C\uDF84',1.5);add(12,31,"New Year's Eve",'\uD83C\uDF86');
 add(1,7,'Orthodox Christmas','\uD83C\uDF84',1.4,ORTH);{const o=orthEaster(y);add(o[0],o[1],'Orthodox Easter','\uD83D\uDC23',1.5,ORTH)}
 {const LU=LUNAR[y];if(LU){const CNY=['cn','tw','sg','my','vn','kr','hk'],DIW=['in','sg','my','np','lk','fj','mu','tt','gy','sr','mm'],ISL=['id','my','tr','pk','bd','eg','sa','ae','ma','dz','ng','ke','et','tz','ug','sg','bn','mv','af','ir','iq','jo','lb','sy','sd','so','sn','ml','ne','gm','sl','tn','ly','ye','om','kw','qa','bh','az','uz','kz','kg','tj','al','ba','xk','mz','cm','bf','ci','td'],JEW=['il','us'];
  add(LU.cny[0],LU.cny[1],'Chinese New Year','\uD83E\uDDE7',1.3,CNY);add(LU.diw[0],LU.diw[1],'Diwali','\uD83E\uDE94',1.3,DIW);
  add(LU.ram[0],LU.ram[1],'Ramadan begins','\uD83C\uDF19',1.05,ISL);add(LU.fit[0],LU.fit[1],'Eid al-Fitr','\uD83C\uDF19',1.3,ISL);add(LU.adh[0],LU.adh[1],'Eid al-Adha','\uD83C\uDF19',1.3,ISL);
  add(LU.han[0],LU.han[1],'Hanukkah begins','\u2721\uFE0F',1.05,JEW);add(LU.pas[0],LU.pas[1],'Passover begins','\u2721\uFE0F',1.05,JEW);
  add(LU.rsh[0],LU.rsh[1],'Rosh Hashanah','\uD83C\uDF4E',1.05,JEW);add(LU.hol[0],LU.hol[1],'Holi','\uD83C\uDFA8',1.2,['in','np','fj','gy','tt','sr','mu','bd']);add(LU.ves[0],LU.ves[1],'Vesak','\uD83C\uDFEE',1.1,['th','sg','my','lk','id']);
  add(LU.yk[0],LU.yk[1],'Yom Kippur','\u2721\uFE0F',1.1,JEW);add(LU.suk[0],LU.suk[1],'Sukkot begins','\u26FA',1.05,JEW);add(LU.bud[0],LU.bud[1],"Buddha's Birthday",'\u2638\uFE0F',1.1,['kr'])}}
 // v79: fixed-date festivals (moon and solar calendars can differ by a day)
 add(4,13,'Songkran','\uD83D\uDCA6',1.1,['th','la','kh','mm']);add(3,21,'Nowruz','\uD83C\uDF38',1.15,['ir','af','tj','az','uz','kz','kg','iq']);
 // United States
 const US=['us'];add(1,nth(y,1,1,3),'Martin Luther King Jr. Day','\u2728',1,US);add(2,nth(y,2,1,3),"Presidents' Day",'\uD83C\uDDFA\uD83C\uDDF8',1,US);
 add(5,nth(y,5,1,-1),'Memorial Day','\uD83C\uDDFA\uD83C\uDDF8',1.05,US);add(6,19,'Juneteenth','\u270A',1,US);add(7,4,'Independence Day','\uD83C\uDF86',1.1,US);
 add(9,nth(y,9,1,1),'Labor Day','\uD83D\uDEE0\uFE0F',1,US);add(10,nth(y,10,1,2),'Columbus Day','\u26F5',1,US);add(11,11,'Veterans Day','\uD83C\uDDFA\uD83C\uDDF8',1,US);
 const tg=nth(y,11,4,4);add(11,tg,'Thanksgiving','\uD83E\uDD83',1.25,US);add(11,tg+1,'Black Friday','\uD83D\uDECD\uFE0F',1,US);
 const MD=['us','ca','au','nz','jp','br','mx','ph'];add(5,nth(y,5,0,2),"Mother's Day",'\uD83D\uDC90',1.1,MD);
 add(6,nth(y,6,0,3),"Father's Day",'\uD83D\uDC54',1.1,['us','ca','gb','in','ph','jp']);
 // Canada
 const CA=['ca'];add(7,1,'Canada Day','\uD83C\uDDE8\uD83C\uDDE6',1.1,CA);add(5,24-((wdOf(y,5,24)+6)%7),'Victoria Day','\uD83D\uDC51',1,CA);
 add(9,nth(y,9,1,1),'Labour Day','\uD83D\uDEE0\uFE0F',1,CA);add(10,nth(y,10,1,2),'Thanksgiving','\uD83E\uDD83',1.25,CA);add(11,11,'Remembrance Day','\uD83C\uDF3A',1,CA);
 // Commonwealth & others
 add(12,26,'Boxing Day','\uD83C\uDF81',1,['gb','ca','au','nz']);
 add(11,5,'Guy Fawkes Night','\uD83C\uDF86',1,['gb']);add(...off(-21),'Mothering Sunday','\uD83D\uDC90',1.1,['gb']);add(11,nth(y,11,0,2),'Remembrance Sunday','\uD83C\uDF3A',1,['gb']);
 add(1,26,'Australia Day','\uD83C\uDDE6\uD83C\uDDFA',1.1,['au']);add(4,25,'ANZAC Day','\uD83C\uDF3A',1,['au','nz']);add(2,6,'Waitangi Day','\uD83C\uDDF3\uD83C\uDDFF',1,['nz']);
 add(7,14,'Bastille Day','\uD83C\uDDEB\uD83C\uDDF7',1.1,['fr']);add(11,11,'Armistice Day','\uD83C\uDF3A',1,['fr']);add(10,3,'German Unity Day','\uD83C\uDDE9\uD83C\uDDEA',1,['de']);
 add(9,16,'Independence Day','\uD83C\uDDF2\uD83C\uDDFD',1.1,['mx']);add(11,2,'D\u00EDa de Muertos','\uD83D\uDC80',1.1,['mx']);add(11,nth(y,11,1,3),'Revolution Day','\uD83C\uDDF2\uD83C\uDDFD',1,['mx']);
 add(5,3,'Constitution Memorial Day','\uD83C\uDDEF\uD83C\uDDF5',1,['jp']);add(5,5,"Children's Day",'\uD83C\uDF8F',1.05,['jp']);add(11,3,'Culture Day','\uD83C\uDDEF\uD83C\uDDF5',1,['jp']);add(11,23,'Labor Thanksgiving Day','\uD83C\uDF3E',1,['jp']);
 add(10,12,'Fiesta Nacional de Espa\u00F1a','\uD83C\uDDEA\uD83C\uDDF8',1.05,['es']);add(12,6,'Constitution Day','\uD83C\uDDEA\uD83C\uDDF8',1,['es']);add(12,8,'Immaculate Conception','\u26EA',1.2,['es','ar','co']);
 add(5,25,'May Revolution','\uD83C\uDDE6\uD83C\uDDF7',1,['ar']);add(7,9,'Independence Day','\uD83C\uDDE6\uD83C\uDDF7',1.1,['ar']);add(7,20,'Independence Day','\uD83C\uDDE8\uD83C\uDDF4',1.1,['co']);add(8,7,'Battle of Boyac\u00E1','\uD83C\uDDE8\uD83C\uDDF4',1,['co']);
 add(4,27,'Freedom Day','\uD83C\uDDFF\uD83C\uDDE6',1,['za']);add(6,16,'Youth Day','\uD83C\uDDFF\uD83C\uDDE6',1,['za']);add(9,24,'Heritage Day','\uD83C\uDDFF\uD83C\uDDE6',1,['za']);
 add(4,27,"King's Day",'\uD83C\uDDF3\uD83C\uDDF1',1.05,['nl']);add(5,5,'Liberation Day','\uD83C\uDDF3\uD83C\uDDF1',1,['nl']);add(5,3,'Constitution Day','\uD83C\uDDF5\uD83C\uDDF1',1,['pl']);add(11,11,'Independence Day','\uD83C\uDDF5\uD83C\uDDF1',1.1,['pl']);
 add(9,7,'Independence Day','\uD83C\uDDE7\uD83C\uDDF7',1.1,['br']);add(6,12,'Independence Day','\uD83C\uDDF5\uD83C\uDDED',1.1,['ph']);
 add(1,26,'Republic Day','\uD83C\uDDEE\uD83C\uDDF3',1.1,['in']);add(8,15,'Independence Day','\uD83C\uDDEE\uD83C\uDDF3',1.1,['in']);add(8,15,'Liberation Day','\uD83C\uDDF0\uD83C\uDDF7',1,['kr']);
 add(6,2,'Republic Day','\uD83C\uDDEE\uD83C\uDDF9',1,['it']);add(10,1,'Independence Day','\uD83C\uDDF3\uD83C\uDDEC',1.1,['ng']);add(3,6,'Independence Day','\uD83C\uDDEC\uD83C\uDDED',1.1,['gh']);add(12,12,'Jamhuri Day','\uD83C\uDDF0\uD83C\uDDEA',1.1,['ke']);
 add(3,17,"St. Patrick's Day",'\u2618\uFE0F',1.05,['ie']);add(12,26,"St. Stephen's Day",'\u26EA',1.1,['ie']);
 add(6,6,'National Day','\uD83C\uDDF8\uD83C\uDDEA',1,['se']);add(12,13,'Lucia Day','\uD83D\uDD6F\uFE0F',1.1,['se']);
 add(5,17,'Constitution Day','\uD83C\uDDF3\uD83C\uDDF4',1.05,['no']);
 add(6,10,'Portugal Day','\uD83C\uDDF5\uD83C\uDDF9',1,['pt']);add(12,1,'Restoration of Independence','\uD83C\uDDF5\uD83C\uDDF9',1,['pt']);
 add(9,18,'Independence Day','\uD83C\uDDE8\uD83C\uDDF1',1.1,['cl']);add(7,28,'Independence Day','\uD83C\uDDF5\uD83C\uDDEA',1.1,['pe']);
 add(8,24,'Independence Day','\uD83C\uDDFA\uD83C\uDDE6',1.1,['ua']);add(3,25,'Independence Day','\uD83C\uDDEC\uD83C\uDDF7',1.1,['gr']);
 add(8,17,'Independence Day','\uD83C\uDDEE\uD83C\uDDE9',1.1,['id']);add(8,6,'Independence Day','\uD83C\uDDEF\uD83C\uDDF2',1.1,['jm']);
 add(10,9,'Independence Day','\uD83C\uDDFA\uD83C\uDDEC',1.1,['ug']);add(12,9,'Independence Day','\uD83C\uDDF9\uD83C\uDDFF',1.1,['tz']);
 add(10,26,'National Day','\uD83C\uDDE6\uD83C\uDDF9',1.05,['at']);add(12,8,'Immaculate Conception','\uD83C\uDDE6\uD83C\uDDF9',1.2,['at']);add(7,21,'Belgian National Day','\uD83C\uDDE7\uD83C\uDDEA',1.05,['be']);
 add(11,11,'Armistice Day','\uD83C\uDDE7\uD83C\uDDEA',1,['be']);add(8,1,'Swiss National Day','\uD83C\uDDE8\uD83C\uDDED',1.1,['ch']);add(6,5,'Constitution Day','\uD83C\uDDE9\uD83C\uDDF0',1,['dk']);
 add(12,6,'Independence Day','\uD83C\uDDEB\uD83C\uDDEE',1.1,['fi']);add(10,28,'Independence Day','\uD83C\uDDE8\uD83C\uDDFF',1.05,['cz']);add(7,6,'Jan Hus Day','\uD83C\uDDE8\uD83C\uDDFF',1,['cz']);
 add(3,15,'National Day','\uD83C\uDDED\uD83C\uDDFA',1.05,['hu']);add(8,20,"St. Stephen's Day",'\uD83C\uDDED\uD83C\uDDFA',1.1,['hu']);add(10,23,'Revolution Day','\uD83C\uDDED\uD83C\uDDFA',1,['hu']);
 add(12,1,'National Day','\uD83C\uDDF7\uD83C\uDDF4',1.05,['ro']);add(10,29,'Republic Day','\uD83C\uDDF9\uD83C\uDDF7',1.05,['tr']);add(4,23,'National Sovereignty Day','\uD83C\uDDF9\uD83C\uDDF7',1,['tr']);
 add(9,2,'National Day','\uD83C\uDDFB\uD83C\uDDF3',1.05,['vn']);add(4,6,'Chakri Day','\uD83C\uDDF9\uD83C\uDDED',1,['th']);add(12,10,'Constitution Day','\uD83C\uDDF9\uD83C\uDDED',1,['th']);
 add(8,31,'Merdeka Day','\uD83C\uDDF2\uD83C\uDDFE',1.1,['my']);add(9,16,'Malaysia Day','\uD83C\uDDF2\uD83C\uDDFE',1.05,['my']);add(8,9,'National Day','\uD83C\uDDF8\uD83C\uDDEC',1.1,['sg']);
 add(3,23,'Pakistan Day','\uD83C\uDDF5\uD83C\uDDF0',1,['pk']);add(8,14,'Independence Day','\uD83C\uDDF5\uD83C\uDDF0',1.1,['pk']);add(3,26,'Independence Day','\uD83C\uDDE7\uD83C\uDDE9',1.05,['bd']);
 add(12,16,'Victory Day','\uD83C\uDDE7\uD83C\uDDE9',1.05,['bd']);add(7,23,'Revolution Day','\uD83C\uDDEA\uD83C\uDDEC',1,['eg']);add(10,6,'Armed Forces Day','\uD83C\uDDEA\uD83C\uDDEC',1,['eg']);
 // v97: more national days
 add(5,15,'Independence Day','🇵🇾',1.1,['py']);add(8,25,'Independence Day','🇺🇾',1.1,['uy']);add(9,30,'Botswana Day','🇧🇼',1.05,['bw']);add(3,21,'Independence Day','🇳🇦',1.1,['na']);add(7,6,'Independence Day','🇲🇼',1.1,['mw']);add(6,30,'Independence Day','🇨🇩',1.1,['cd']);add(6,26,'Independence Day','🇲🇬',1.1,['mg']);add(10,4,'Independence Day','🇱🇸',1.05,['ls']);add(2,24,'Independence Day','🇪🇪',1.05,['ee']);add(11,18,'Proclamation Day','🇱🇻',1.05,['lv']);add(2,16,'Restoration of the State Day','🇱🇹',1.05,['lt']);add(3,3,'Liberation Day','🇧🇬',1.05,['bg']);add(2,15,'Statehood Day','🇷🇸',1.05,['rs']);add(6,25,'Statehood Day','🇸🇮',1.05,['si']);add(5,26,'Independence Day','🇬🇪',1.1,['ge']);add(9,21,'Independence Day','🇦🇲',1.1,['am']);add(4,27,'Independence Day','🇹🇬',1.05,['tg']);add(8,1,'Independence Day','🇧🇯',1.05,['bj']);add(8,17,'Independence Day','🇬🇦',1.05,['ga']);add(8,15,'Independence Day','🇨🇬',1.05,['cg']);
 add(3,2,'Adwa Victory Day','\uD83C\uDDEA\uD83C\uDDF9',1.05,['et']);add(9,11,'Ethiopian New Year','\uD83C\uDDEA\uD83C\uDDF9',1.1,['et']);add(4,18,'Independence Day','\uD83C\uDDFF\uD83C\uDDFC',1.1,['zw']);
 add(10,24,'Independence Day','\uD83C\uDDFF\uD83C\uDDF2',1.1,['zm']);add(7,1,'Independence Day','\uD83C\uDDF7\uD83C\uDDFC',1.1,['rw']);add(7,4,'Liberation Day','\uD83C\uDDF7\uD83C\uDDFC',1.05,['rw']);
 add(8,10,'Independence Day','\uD83C\uDDEA\uD83C\uDDE8',1.1,['ec']);add(7,5,'Independence Day','\uD83C\uDDFB\uD83C\uDDEA',1.1,['ve']);add(8,6,'Independence Day','\uD83C\uDDE7\uD83C\uDDF4',1.1,['bo']);
 add(2,27,'Independence Day','\uD83C\uDDE9\uD83C\uDDF4',1.1,['do']);add(11,3,'Separation Day','\uD83C\uDDF5\uD83C\uDDE6',1.05,['pa']);add(1,1,'Independence Day','\uD83C\uDDED\uD83C\uDDF9',1.1,['ht']);
 add(9,15,'Independence Day','\uD83C\uDF8A',1.1,['gt','cr','hn','sv','ni']);
 NHOL.forEach(r=>add(r[1],r[2],r[3],FL(r[0]),1.05,[r[0]])); // v152
 return HC[k]=M}
const cc=()=>(typeof placeCC==='string'?placeCC:'');
const holsOn=(y,m,d)=>build(y,cc())[m+'-'+d]||[];
function nextHoliday(from){for(let i=1;i<=400;i++){const t=addDays(from,i),h=holsOn(t.y,t.m,t.d);if(h.length)return{days:i,date:t,h:h}}return null}
window.gcWorldHols=function(codes,span){const t=curDate(),out=[];codes.forEach(code=>{for(let i=0;i<=span;i++){const x=i?addDays(t,i):t,h=build(x.y,code)[x.m+'-'+x.d]||[];h.forEach(q=>out.push({cc:code,days:i,n:q.n,i:q.i,b:q.b}))}});return out}; // v63
// ----- effects -----
const topBoost=h=>h.reduce((a,x)=>Math.max(a,x.b),1);
function today(){const t=curDate(),h=holsOn(t.y,t.m,t.d);return{t,h,wd:wdOf(t.y,t.m,t.d)}}
window.gcChurchMul=function(){const T=today();return Math.min(1.8,topBoost(T.h)*(T.wd===0?1.15:(T.wd===3?1.1:1)))};   // v241: Wednesday midweek service +10%
window.gcChurchNote=function(){const T=today(),m=window.gcChurchMul();if(m<=1.001)return'';const h=T.h.slice().sort((a,b)=>b.b-a.b)[0];return h&&h.b>1?h.i+' '+h.n+' \u2014 extra people came':(T.wd===3?'Midweek service \u2014 a few extra people came':'Real Sunday \u2014 a few extra people came')};
window.gcRewardMul=function(){const T=today();return T.h.length?1.25:(T.wd===1?1.1:(T.wd===6?1.15:1))};   // v241: Service Saturday +15%
window.gcWeekday=function(){return today().wd};
window.gcAwayMul=function(){const T=today();return T.h.length?.6:(T.wd===0||T.wd===6?.75:1)};
// ----- info for other scripts (house clock, decorations) -----
function fmtTime(){const h=Math.floor(tod),m=Math.floor((tod-h)*60),ap=h>=12?'PM':'AM';return((h%12)||12)+':'+pad(m)+' '+ap}
window.gcDateInfo=function(){const T=today(),t=T.t,E=easter(t.y),dd=(Date.UTC(t.y,t.m-1,t.d)-Date.UTC(t.y,E[0]-1,E[1]))/864e5;
 return{y:t.y,m:t.m,d:t.d,wd:T.wd,time:fmtTime(),dateStr:DS[T.wd]+' '+MONS[t.m-1].slice(0,3)+' '+t.d,hols:T.h,
  seasons:{xmas:t.m===12&&t.d<=26,halloween:t.m===10&&t.d>=15,easter:dd>=-7&&dd<=0}}};
// ----- HUD line -----
const ht=document.getElementById('hudTime');let hd=null;
if(ht){ht.insertAdjacentHTML('afterend','<div id="hudDate" style="pointer-events:auto;cursor:pointer">Date: --</div>');hd=document.getElementById('hudDate');hd.onclick=()=>window.gcCal()}
function hudUpdate(){if(!hd)return;const T=today(),t=T.t;hd.textContent='Date: '+DS[T.wd]+', '+MONS[t.m-1].slice(0,3)+' '+t.d+', '+t.y+(T.h.length?' \u00B7 '+T.h[0].i+' '+T.h[0].n:'')+(isReal()?'':' (sim)')}
// ----- calendar panel -----
let ov=null,vy=0,vm=0,sel=null,inited=false;
const sameD=(a,b)=>a&&b&&a.y===b.y&&a.m===b.m&&a.d===b.d;
function mk(){
 ov=document.createElement('div');ov.id='calOv';ov.style.cssText='display:none;position:fixed;inset:0;z-index:80;background:#000a;align-items:center;justify-content:center;padding:10px';
 ov.onclick=e=>{if(e.target===ov)ov.style.display='none'};document.body.appendChild(ov);
 window.addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='Escape'&&ov.style.display==='flex')ov.style.display='none';if(e.code==='KeyL'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)window.gcCal()})
}
function render(){
 const T=today(),now=T.t,first=wdOf(vy,vm,1),dim=new Date(Date.UTC(vy,vm,0)).getUTCDate();
 const lab=cc()?cc().toUpperCase():'worldwide';
 let h='<div style="width:min(420px,100%);max-height:92vh;overflow:auto;background:#14221f;border:2px solid #8fc7a1;border-radius:12px;padding:14px;color:#fff;font-size:13px">';
 h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">\uD83D\uDCC5 Calendar</b><button data-c="x" style="padding:4px 10px">\u2715</button></div>';
 h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><button data-c="p">\u25C0</button><b style="font-size:15px">'+MONS[vm-1]+' '+vy+'</b><button data-c="n">\u25B6</button></div>';
 h+='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center">';
 for(const x of DS)h+='<div style="font-size:11px;opacity:.7">'+x+'</div>';
 for(let i=0;i<first;i++)h+='<div></div>';
 for(let d=1;d<=dim;d++){const o={y:vy,m:vm,d},hs=holsOn(vy,vm,d),isT=sameD(o,now),isS=sameD(o,sel);
  h+='<div data-d="'+d+'" style="cursor:pointer;padding:5px 0;border-radius:7px;min-height:38px;background:'+(isS?'#286b45':isT?'#3b4f2a':'#1d2f2a')+';border:'+(isT?'2px solid #ffd77a':'1px solid #ffffff22')+'"><div style="font-weight:700">'+d+'</div><div style="font-size:12px;height:15px">'+(hs.length?hs[0].i:'')+'</div></div>'}
 h+='</div>';
 const sd=sel||now,sh=holsOn(sd.y,sd.m,sd.d),swd=wdOf(sd.y,sd.m,sd.d);
 h+='<div style="margin-top:10px;padding:9px;background:#1d2f2a;border-radius:8px"><b>'+DAYS[swd]+', '+MONS[sd.m-1]+' '+sd.d+', '+sd.y+'</b>';
 if(sh.length)for(const x of sh)h+='<div>'+x.i+' '+x.n+(x.b>1?' <span style="color:#ffd77a">\u00B7 bigger church crowds</span>':'')+'</div>';else h+='<div style="opacity:.7">No holiday</div>';
 const sv=[];if(swd===0)sv.push('Sunday service 10:00 AM');if(swd===3)sv.push('Wednesday service 7:00 PM');
 if(sh.some(x=>x.n==='Good Friday'))sv.push('Good Friday service 7:00 PM');if(sd.m===12&&sd.d===24)sv.push('Christmas Eve candlelight service 7:00 PM');if(sh.some(x=>x.n==='Easter Sunday'))sv.push('Easter sunrise service 6:00 AM');
 if(sv.length)h+='<div style="opacity:.85">\u26ea '+sv.join(' \u00b7 ')+(swd===0?' \u00b7 turnout +15%':'')+((window.cpCount&&cpCount())?' \u00b7 at your churches':'')+'</div>';
 h+='</div>';
 const nh=nextHoliday(now);if(nh)h+='<div style="margin-top:8px">Next holiday: <b>'+nh.h[0].i+' '+nh.h[0].n+'</b> \u00B7 in '+nh.days+' day'+(nh.days>1?'s':'')+' ('+MONS[nh.date.m-1].slice(0,3)+' '+nh.date.d+')</div>';
 const bon=[];const cm=window.gcChurchMul(),rm=window.gcRewardMul(),am=window.gcAwayMul();
 if(cm>1.001)bon.push('Church turnout +'+Math.round((cm-1)*100)+'%');if(rm>1.001)bon.push('Job pay +'+Math.round((rm-1)*100)+'%'+(T.h.length?' (holiday pay)':T.wd===6?' (Service Saturday)':' (Monday bonus)'));if(am<.999)bon.push('More people home to answer the door');
 h+='<div style="margin-top:8px"><b>Today ('+DAYS[T.wd]+'):</b> '+(bon.length?bon.join(' \u00B7 '):'no special bonuses')+'</div>';
 h+='<div style="margin-top:8px;font-size:11px;opacity:.75">Holidays for: '+lab+(cc()?'':' (global ones only until your location is known)')+'. '+(isReal()?'Real time \u2014 matches the real date and clock where you are.':'Simulated time \u2014 days pass as you play.')+'</div>';
 h+='<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button data-c="t">Today</button><input id="calDate" type="date" value="'+now.y+'-'+pad(now.m)+'-'+pad(now.d)+'" style="padding:4px"><button data-c="g">Set date</button><button data-c="r">Back to real time</button></div>';
 h+='<div style="font-size:11px;opacity:.65;margin-top:4px">Set date jumps the game to that day (handy for testing holidays) and lets days pass as you play.</div></div>';
 ov.innerHTML=h;
 ov.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{sel={y:vy,m:vm,d:+e.dataset.d};render()});
 ov.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{const a=e.dataset.c;
  if(a==='x')ov.style.display='none';
  else if(a==='p'){vm--;if(vm<1){vm=12;vy--}render()}
  else if(a==='n'){vm++;if(vm>12){vm=1;vy++}render()}
  else if(a==='t'){const t=today().t;vy=t.y;vm=t.m;sel=Object.assign({},t);render()}
  else if(a==='g'){const v=(document.getElementById('calDate')||{}).value||'',m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v);if(m&&+m[1]>=1900&&+m[1]<=2200){SIM={y:+m[1],m:+m[2],d:+m[3]};if(isReal())rateMin=1;vy=SIM.y;vm=SIM.m;sel=Object.assign({},SIM);say('Date set to '+DS[wdOf(SIM.y,SIM.m,SIM.d)]+' '+MONS[SIM.m-1]+' '+SIM.d+', '+SIM.y);render()}}
  else if(a==='r'){rateMin=REAL;SIM=null;sync();const t=today().t;vy=t.y;vm=t.m;sel=Object.assign({},t);say('Back to real time');render()}})
}
window.gcCal=function(){if(!ov)mk();if(ov.style.display==='flex'){ov.style.display='none';return}const t=today().t;vy=t.y;vm=t.m;sel=Object.assign({},t);render();ov.style.display='flex';ae('stat','cal_open',1)};
// ----- daily streak, holiday banners and achievements -----
const acctId=()=>(typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest';
let ann='',liveT=0;
function realDay(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function daily(){
 const k='gc_cal_'+acctId();let s={};try{s=JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){}
 const td=realDay();let ch=false;
 if(s.last!==td){const y=new Date(Date.now()-864e5),ys=y.getFullYear()+'-'+pad(y.getMonth()+1)+'-'+pad(y.getDate());s.streak=(s.last===ys)?(s.streak||0)+1:1;s.last=td;ch=true}
 ae('max','cal_streak',s.streak||1);
 const T=today();
 if(T.h.length){const key=T.t.y+'-'+T.t.m+'-'+T.t.d+':'+T.h[0].n;s.seen=s.seen||[];if(!s.seen.includes(key)){s.seen.push(key);if(s.seen.length>500)s.seen.shift();ae('stat','cal_hol',1);ch=true}}
 if(ch){try{localStorage.setItem(k,JSON.stringify(s))}catch(e){}}
 const hk=T.t.y+'-'+T.t.m+'-'+T.t.d;
 if(T.h.length&&ann!==hk){ann=hk;const h=T.h.slice().sort((a,b)=>b.b-a.b)[0];banner(h.i+' '+h.n,h.b>1?'Churches draw bigger crowds today \u2014 open the calendar (L) for details':'Open the calendar (L) to see what\'s coming up',5500)}
 else if(!T.h.length)ann=hk;
}
setInterval(()=>{try{sync();hudUpdate();if(!paused&&!over){liveT++;if(liveT===6||(liveT>6&&liveT%60===0))daily();if(liveT>6&&liveT%3===0){const T=today(),hk=T.t.y+'-'+T.t.m+'-'+T.t.d;if(T.h.length&&ann!==hk)daily()}}else if(paused)liveT=0}catch(e){}},1000);
setInterval(()=>{try{if(isReal())sync()}catch(e){}},250);
})();
;

// #### 22-houses.js
// ---------- Houses: buy a home and walk inside ----------
// Walk up to any ordinary house and press H to buy it. After that, press E at its door to go in.
// The interior is a small room built far off-map (nothing is streamed while you're inside).
// Furniture sits in the FURN list so a future store can add/move items. Owned houses are saved per account (gc_houses_<id>).
(function(){
const PRICE_BASE=15000,PRICE_PER_M2=160,RANGE=4.2; // v95: homes cost far more (tier, size and a local market factor)
const TIERS=[[60,'Starter'],[90,'Cozy'],[140,'Family'],[220,'Estate'],[1e9,'Mansion']];
const hx=c=>parseInt(String(c).slice(1),16),okc=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const CX=-30000,CZ=-30000,W=12,D=10,H=3.2,HW=W/2,HD=D/2;
const acctKey=()=>'gc_houses_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
let owned={},loadedFor='';
function load(){const k=acctKey();if(k===loadedFor)return;loadedFor=k;try{owned=JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){owned={}}}
function save(){try{localStorage.setItem(acctKey(),JSON.stringify(owned))}catch(e){}}
function hkey(p){const c=toLL((p.x0+p.x1)/2,(p.z0+p.z1)/2);return Math.round(c[0]*20000)+','+Math.round(c[1]*20000)}
function area(p){return Math.max(35,Math.round((p.x1-p.x0)*(p.z1-p.z0)*.6))}
function mkt(p){let h=0;const k=hkey(p);for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return .85+(h%1000)/1000*.5}
function price(p){const a=area(p);return Math.round((PRICE_BASE+a*PRICE_PER_M2*(1+a/200))*mkt(p)/500)*500} // v126 economy: price grows faster than size (60 m2 about $28k, 140 m2 about $53k, 220 m2 about $89k, 400 m2 about $207k, times the local market 0.85 to 1.35)
function tier(p){const a=area(p);for(const t of TIERS)if(a<=t[0])return t[1];return 'Mansion'}
function refund(p,o){return Math.round(((o&&o.price)||price(p))*.6/50+((o&&o.spent)||0)*.3/50)*50}
function distTo(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));bd=Math.min(bd,Math.hypot(x-(ax+dx*t),z-(az+dz*t)))}return bd}
window.gcHomeOwned=p=>{try{load();return owned[hkey(p)]||null}catch(e){return null}};window.gcHomeDoorCol=p=>{try{load();const o=owned[hkey(p)];return o&&o.dec&&okc(o.dec.ed)?hx(o.dec.ed):null}catch(e){return null}};   // v118: the door system asks who owns a house and what colour its door is painted
function nearestHome(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!p.home)continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=distTo(p,x,z);if(d<bd){bd=d;b=p}}});return b}
const funds=()=>Math.floor(missionReward);
function setFunds(d){missionReward=Math.max(0,missionReward+d);const f=document.getElementById('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};

// ----- interior -----
const FURN=[],wins=[];let clk=null; // {name,x,z,w,d} collision boxes (room-relative); the store will fill/move these later
let room=null,state=null,lampL=null;
function shade(c,f){const r=Math.round(((c>>16)&255)*f),g=Math.round(((c>>8)&255)*f),b=Math.round((c&255)*f);return(r<<16)|(g<<8)|b}
function mat(c,e){return new THREE.MeshLambertMaterial({color:c,emissive:e||0x000000})}
function box(g,w,h,d,x,y,z,c,e){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,e));m.position.set(x,y,z);g.add(m);return m}
function solid(g,name,w,h,d,x,z,c,y0){box(g,w,h,d,CX+x,(y0||0)+h/2,CZ+z,c);FURN.push({name,x:CX+x,z:CZ+z,w,d})}
function build(seed,dc){dc=dc||{};const ic=(k,d)=>okc(dc[k])?hx(dc[k]):d,xs_=dc.x||{};
 if(room){sc.remove(room);room.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
 FURN.length=0;lampL=null;
 const g=new THREE.Group(),walls=[0x555a60,0x5b6066,0x50565d,0x62666b,0x555b61,0x5c5e60],wc=ic('iw',walls[seed%walls.length]);
 // floor, ceiling
 box(g,W,.2,D,CX,-.1,CZ,ic('ifl',0x41464c));box(g,W,.2,D,CX,H+.1,CZ,0x454a50);
 // rug
 box(g,4.2,.03,3,CX+1.8,.02,CZ+.4,ic('ir',0x8a2f3a));
 // walls (south wall has a doorway gap at the middle)
 box(g,W,H,.25,CX,H/2,CZ-HD-.125,wc);box(g,.25,H,D,CX-HW-.125,H/2,CZ,wc);box(g,.25,H,D,CX+HW+.125,H/2,CZ,wc);
 box(g,W/2-1.1,H,.25,CX-HW/2-.55,H/2,CZ+HD+.125,wc);box(g,W/2-1.1,H,.25,CX+HW/2+.55,H/2,CZ+HD+.125,wc);box(g,2.2,H-2.4,.25,CX,2.4+(H-2.4)/2,CZ+HD+.125,wc);
 box(g,2.2,.04,.8,CX,.03,CZ+HD-.3,0x5b3a21); // welcome mat at the door
 // baseboards
 box(g,W,.15,.06,CX,.08,CZ-HD+.03,0x6d5a45);box(g,.06,.15,D,CX-HW+.03,.08,CZ,0x6d5a45);box(g,.06,.15,D,CX+HW-.03,.08,CZ,0x6d5a45);
 // windows (bright panes) on the north and east walls
 wins.length=0;for(const wx of[-3.2,3.2])wins.push(box(g,2,1.3,.05,CX+wx,1.8,CZ-HD+.03,0x667783,0x202a33));
 wins.push(box(g,.05,1.3,2,CX+HW-.03,1.8,CZ-1.5,0x667783,0x202a33));
 // picture frame
 box(g,1.1,.8,.05,CX,1.9,CZ-HD+.04,0x4a3426);box(g,.95,.65,.06,CX,1.9,CZ-HD+.05,0x5d8fb3);
 // bedroom corner (north-west): bed + nightstand
 solid(g,'bed',2.1,.55,2.5,-HW+1.35,-HD+1.55,ic('ib',0x4a6fa5));box(g,2.1,.12,.5,CX-HW+1.35,.75,CZ-HD+.55,0xa6a8ac);box(g,2.1,.5,.12,CX-HW+1.35,.55,CZ-HD+.3,0x6b4a2b);
 solid(g,'nightstand',.6,.55,.6,-HW+2.9,-HD+.5,0x7a5230);
 // kitchen (west wall): counter + fridge
 solid(g,'counter',.8,.95,3,-HW+.55,.7,0x8f8b82);box(g,.82,.06,3.05,CX-HW+.55,.97,CZ+.7,0x3b3b3b);
 solid(g,'fridge',.9,2,.9,-HW+.6,2.6,0x9aa0a4);
 // light switch on the east wall by the front door (v56)
 box(g,.08,.28,.18,CX+HW-.14,1.3,CZ+HD-1.7,0xa8a79f,0x333328);
 // living area (east): sofa facing the middle, coffee table
 solid(g,'sofa',1,.8,2.6,HW-1,1.2,ic('is',0x7a3b3b));box(g,.3,.9,2.6,CX+HW-.4,.45,CZ+1.2,okc(dc.is)?shade(hx(dc.is),.85):0x6a3030);
 solid(g,'coffee table',1,.45,1.5,HW-2.6,1.2,0x6d4b2c);
 // dining table + chairs (middle-south)
 solid(g,'table',1.6,.78,1.1,-1.2,2.2,0x8b5e34);
 for(const cx of[-1.9,-.5])solid(g,'chair',.45,.5,.45,cx,3.2,0x5c3d22);
 // bookshelf (empty for now) on the north wall
 solid(g,'shelf',1.6,1.9,.4,2.4,-HD+.35,0x6b4a2b);for(let i=0;i<4;i++)box(g,1.5,.05,.38,CX+2.4,.4+i*.45,CZ-HD+.35,0x3d2b19);
 mkClock(g);decor(g);
 // v95 interior extras (bought in the decorate panel)
 if(xs_.plants)for(const[px,pz]of[[HW-.6,-HD+.6],[-HW+.6,HD-.6]]){box(g,.42,.36,.42,CX+px,.18,CZ+pz,0x8a4b2a);box(g,.12,.5,.12,CX+px,.6,CZ+pz,0x3d6b2e);for(const[lx,lz,ly]of[[.14,.05,.95],[-.14,-.06,1.1],[.02,.14,1.25],[-.05,-.14,.85]])box(g,.34,.2,.34,CX+px+lx,ly,CZ+pz+lz,0x2f8a3e)}
 if(xs_.art){const cv=[[0xd9534f,0xf0ad4e],[0x5bc0de,0x337ab7],[0x5cb85c,0xf7e08a]];[[-HW+.14,.7,0,1.9],[-HW+.14,2.5,0,1.9]].forEach(([ax,az,,ay],i)=>{box(g,.06,.85,.7,CX+ax,ay,CZ+az-0.2,0x3a2a1c);box(g,.07,.7,.55,CX+ax+.01,ay+.07,CZ+az-0.2,cv[i][0]);box(g,.08,.28,.4,CX+ax+.02,ay+.14,CZ+az-0.2,cv[i][1])});box(g,.9,.7,.06,CX-3.4,1.7,CZ+HD-.18,0x3a2a1c);box(g,.78,.58,.07,CX-3.4,1.76,CZ+HD-.19,cv[2][0]);box(g,.5,.2,.08,CX-3.4,1.86,CZ+HD-.2,cv[2][1])}
 if(xs_.treadmill){const tx=CX+HW-1,tz=CZ-2;box(g,.9,.22,1.9,tx,.11,tz,0x2c3036);box(g,.7,.05,1.6,tx,.245,tz,0x15181c);box(g,.08,1.0,.08,tx-.38,.7,tz-.8,0x9aa0a4);box(g,.08,1.0,.08,tx+.38,.7,tz-.8,0x9aa0a4);box(g,.8,.3,.14,tx,1.15,tz-.85,0x1a1a1a);box(g,.5,.12,.02,tx,1.17,tz-.92,0x5be08a,0x2fa060);FURN.push({name:'treadmill',x:tx,z:tz,w:.9,d:1.9})}
 if(xs_.lamp){box(g,.08,1.5,.08,CX+HW-.7,.75,CZ+3.5,0x2c2c2c);box(g,.4,.34,.4,CX+HW-.7,1.65,CZ+3.5,0xfff0b8,0xffd77a);box(g,.3,.05,.3,CX+HW-.7,.03,CZ+3.5,0x2c2c2c);lampL=new THREE.PointLight(0xffe2a0,.5,9);lampL.position.set(CX+HW-.9,1.7,CZ+3.5);g.add(lampL)}
 // lights
 const a=gcAmb();g.add(a);hl={a:a,p:[],off:false};if(lampL){hl.p.push(lampL);lampL=null}
 for(const[lx,lz]of[[-2.5,-1.5],[2.5,1]]){const l=new THREE.PointLight(0xc4cbd2,.28,13);hl.p.push(l);l.position.set(CX+lx,2.8,CZ+lz);g.add(l);box(g,.5,.08,.5,CX+lx,H-.04,CZ+lz,0x777e85,0x15191e)}
 sc.add(g);room=g;
}

// ----- wall clock, seasonal decorations, window light -----
function mkClock(g){clk=null;if(!document.createElement)return;try{const cv=document.createElement('canvas');cv.width=256;cv.height=96;const t=new THREE.CanvasTexture(cv);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.56),new THREE.MeshBasicMaterial({map:t}));m.position.set(CX,2.75,CZ-HD+.07);g.add(m);clk={cv:cv,t:t};drawClock()}catch(e){clk=null}}
function drawClock(){if(!clk)return;const x=clk.cv.getContext('2d'),I=window.gcDateInfo?window.gcDateInfo():null;x.fillStyle='#10161c';x.fillRect(0,0,256,96);x.textAlign='center';x.fillStyle='#7dffb0';x.font='bold 44px monospace';x.fillText(I?I.time:'--:--',128,50);x.fillStyle='#cfe8ff';x.font='bold 22px sans-serif';x.fillText(I?I.dateStr+(I.hols.length?' '+I.hols[0].i:''):'',128,84);clk.t.needsUpdate=true}
function decor(g){
 const I=window.gcDateInfo?window.gcDateInfo():null;if(!I)return;
 if(I.seasons.xmas){const tx=4.6,tz=-3.4;box(g,.22,.4,.22,CX+tx,.2,CZ+tz,0x5a3a1f);box(g,1.1,.5,1.1,CX+tx,.65,CZ+tz,0x1e6b2f);box(g,.8,.45,.8,CX+tx,1.12,CZ+tz,0x25803a);box(g,.5,.4,.5,CX+tx,1.52,CZ+tz,0x2d9645);box(g,.16,.16,.16,CX+tx,1.82,CZ+tz,0xffe066,0xffd23f);
  const lc=[0xff4040,0x40a0ff,0xffd23f,0xff8cf0];for(let i=0;i<10;i++){const a=i*2.4,r=.18+.07*(i%4),y=.55+.12*i;box(g,.07,.07,.07,CX+tx+Math.cos(a)*r*2,y,CZ+tz+Math.sin(a)*r*2,lc[i%4],lc[i%4])}
  for(const[gx,gz,c]of[[-.5,.55,0xc23b3b],[.45,.6,0x3b7fc2],[.05,.7,0xd6b13a]])box(g,.22,.2,.22,CX+tx+gx,.1,CZ+tz+gz,c);
  FURN.push({name:'tree',x:CX+tx,z:CZ+tz,w:1.1,d:1.1})}
 if(I.seasons.halloween){box(g,.38,.3,.38,CX+HW-2.6,.6,CZ+1.2,0xe8741c,0x3a1a00);box(g,.07,.1,.07,CX+HW-2.6,.8,CZ+1.2,0x2e7d32)}
 if(I.seasons.easter){const ec=[0xff8fb1,0x8fd3ff,0xfff176,0xb39ddb];for(let i=0;i<4;i++)box(g,.12,.16,.12,CX-1.7+i*.22,.86,CZ+2.2,ec[i])}
}
function tint(){if(!wins.length)return;const h=tod;let c,e;if(h>=8&&h<17){c=0xbfe4ff;e=0x6fa8d8}else if((h>=6&&h<8)||(h>=17&&h<19.5)){c=0xffc890;e=0xc77a3a}else{c=0x0d1a33;e=0x0a1430}for(const w of wins){w.material.color.setHex(c);w.material.emissive.setHex(e)}}
setInterval(()=>{if(window.HIN&&room){try{drawClock();tint()}catch(e){}}},1000);
function blk(x,z,r){
 if(x<CX-HW+.3+r||x>CX+HW-.3-r||z<CZ-HD+.3+r||z>CZ+HD-.3-r){
  // let the player stand in the doorway to leave
  if(!(Math.abs(x-CX)<1&&z>CZ+HD-.9&&z<CZ+HD+1.2))return true
 }
 for(const f of FURN){if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true}
 return false
}
function camClamp(){cam.position.x=Math.max(CX-HW+.3,Math.min(CX+HW-.3,cam.position.x));cam.position.z=Math.max(CZ-HD+.3,Math.min(CZ+HD-.3,cam.position.z));cam.position.y=Math.max(.4,Math.min(H-.3,cam.position.y))}

// ----- enter / leave -----
let hl={a:null,p:[],off:false};
function atDoor(){return window.HIN&&Math.abs(P.position.x-CX)<1.6&&P.position.z>CZ+HD-1.4}
function enter(p){
 if(drv){say('Get out of your vehicle first');return}
 if(window.GCD&&!p._gt){GCD.gate(p,()=>{p._gt=1;try{enter(p)}finally{p._gt=0}},{tp:1});return}   // v118: the front door swings open first
 let seed=0;const k=hkey(p);for(let i=0;i<k.length;i++)seed=(seed*31+k.charCodeAt(i))>>>0;
 load();build(seed,(owned[k]||{}).dec);
 state={x:P.position.x,z:P.position.z,yaw:yaw,p:p,seed:seed,out:{x:P.position.x,z:P.position.z}};
 window.HIN={blk,cam:camClamp};try{tint()}catch(e){}
 P.position.set(CX,0,CZ+HD-1.6);yaw=Math.PI;pitch=0;
 ae('stat','house_in',1);try{gcSfx('door')}catch(e){};say('Welcome home! Walk back to the door and press E to leave.')
}
function leave(){
 if(!state)return;const s=state;
 window.HIN=null;try{gcSfx('door')}catch(e){};
 // step out in front of the house (the spot you entered from)
 P.position.set(s.out.x,0,s.out.z);yaw=s.yaw;
 if(room){sc.remove(room);room.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});room=null}
 state=null;say('You left your house')
}
function sell(p){
 load();const k=hkey(p),o=owned[k];if(!o)return;
 const c=refund(p,o);
 if(!true)return;
 delete owned[k];save();setFunds(c);ae('stat','house_sold',1);ae('stat','house_sale_inc',c);flagTick();
 banner('HOUSE SOLD','You received $'+c.toLocaleString(),3500)
}
function switchNear(){return window.HIN&&room&&state&&Math.hypot(P.position.x-(CX+HW-.6),P.position.z-(CZ+HD-1.7))<1.7}
function fridgeNear(){return window.HIN&&room&&state&&Math.hypot(P.position.x-(CX-HW+.6),P.position.z-(CZ+2.6))<2.2}
function toggleLights(){hl.off=!hl.off;if(hl.a)hl.a.intensity=hl.off?.12:.7*[.8,1,1.3][window.gcIntIdx?gcIntIdx():1];hl.p.forEach(l=>{l.intensity=hl.off?0:.9});try{gcSfx('click')}catch(e){}if(hl.off)ae('stat','lights_off',1);say(hl.off?'Lights off':'Lights on')}
function openFridge(){ae('stat','fridge_opens',1);try{gcSfx('door')}catch(e){}say('You open the fridge. Eat, drink or cook from your pack.');if(window.gcPack)gcPack()}
function tmNear(){if(!(window.HIN&&room&&state))return false;load();const o=owned[hkey(state.p)];return !!(o&&o.dec&&o.dec.x&&o.dec.x.treadmill&&Math.hypot(P.position.x-(CX+HW-1),P.position.z-(CZ-2))<2.6)}
function bedNear(){return window.HIN&&room&&state&&Math.hypot(P.position.x-(CX-HW+1.35),P.position.z-(CZ-HD+1.55))<2.6}
 window.gcSleepIn=sleep;
function sleep(pay){if(typeof pay!=='function')pay=null;
 if(Math.abs(rateMin-1/60)<1e-9){if(pay&&!pay())return; // real-time clock: rest to refill energy, the clock does not skip
  const o2=document.createElement('div');o2.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity .8s;z-index:50;pointer-events:none';document.body.appendChild(o2);requestAnimationFrame(()=>{o2.style.opacity='1'});
  setTimeout(()=>{if(window.gcRest)gcRest();try{window.gcComfortRest&&gcComfortRest()}catch(e){}o2.style.opacity='0';setTimeout(()=>o2.remove(),900);say(pay?'You rest in your room. Energy is full again.':'You rest in your bed. Energy is full again.')},1400);return}
 if(!pay&&!true)return;if(pay&&!pay())return;
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity .8s;z-index:50;pointer-events:none';document.body.appendChild(ov);
 requestAnimationFrame(()=>{ov.style.opacity='1'});
 setTimeout(()=>{if(tod>=7&&window.gcDayRoll)gcDayRoll(1);tod=7;if(window.gcRest)gcRest();try{window.gcComfortRest&&gcComfortRest()}catch(e){}ae('stat','sleeps',1);ov.style.opacity='0';setTimeout(()=>ov.remove(),900);say('Good morning! It is 7:00 AM')},1000)
}
function buy(p){
 load();const k=hkey(p);if(owned[k]){say('You already own this house');return}
 const c=price(p);
 if(funds()<c){say('This house costs $'+c.toLocaleString()+' \u2014 you have $'+funds().toLocaleString()+' in your wallet');return}
 if(!true)return;
 setFunds(-c);owned[k]={price:c,t:Date.now(),spent:0,dec:{}};save();
 ae('stat','house_buy',1);ae('stat','house_spent',c);ae('stat','house_flag',1);if(tier(p)==='Estate'||tier(p)==='Mansion')ae('stat','house_big',1);
 banner('HOUSE PURCHASED','You paid $'+c.toLocaleString()+' \u2014 press E at the door to go inside. Tap DECORATE to paint it and make it yours',5500)
}

// ----- owned-house flag (v37) -----
// A white pole with a green flag stands at the front corner of every house you own (built when its map chunk loads, removed when it unloads).
const xlG=new THREE.SphereGeometry(.11,6,6),xlM=[0xff3b3b,0x3bff6a,0xffd23f,0x3ba8ff].map((c,i)=>gcCBreg(new THREE.MeshBasicMaterial({color:c}),c,[0xe69f00,0x56b4e9,0xf0e442,0xcc79a7][i]));let xlOn=false;
const FL=new Map(),flPoleM=new THREE.MeshLambertMaterial({color:0xdddddd}),flM=new THREE.MeshLambertMaterial({color:0x2e9e5b,side:THREE.DoubleSide}),flKnobM=new THREE.MeshLambertMaterial({color:0xf2c14e});
function mkFlag(p){const g=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,6,6),flPoleM);pole.position.y=3;g.add(pole);const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.95),flM);fl.position.set(.8,5.45,0);g.add(fl);const kn=new THREE.Mesh(new THREE.SphereGeometry(.12,6,6),flKnobM);kn.position.y=6.05;g.add(kn);g.userData.fl=fl;g.position.set(p.x1+.9,0,p.z1+.9);
 const lg=new THREE.Group(),w=p.x1-p.x0,n=Math.max(4,Math.min(18,Math.round(w/.9)));
 for(let i=0;i<=n;i++){const b=new THREE.Mesh(xlG,xlM[i%4]);b.userData.i=i;b.position.set(p.x0-p.x1-.9+w*i/n,2.5+(i%2?.12:0),-.75);lg.add(b)}
 lg.visible=false;g.add(lg);g.userData.lg=lg;sc.add(g);return g}
// ----- v95: exterior paint and extras. One vertex-coloured mesh per owned house, laid 3.5 cm over the original walls (windows and door details sit above it) -----
const PT=new Map(),EXK=['ew','er','ed','et'],EXX=['fence','garden','mailbox','porch'];
function extSig(o){const d=(o&&o.dec)||{};const a=EXK.filter(k=>okc(d[k])).map(k=>k+d[k]);const x=d.x||{};EXX.forEach(k=>{if(x[k])a.push(k)});return a.join('|')}
function mkB(){const P=[],C=[];let c=[1,1,1];return{col(h){c=[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255]},qd(a,b,d,e){for(const v of[a,b,d,a,d,e]){P.push(v[0],v[1],v[2]);C.push(c[0],c[1],c[2])}},tri(a,b,d){for(const v of[a,b,d]){P.push(v[0],v[1],v[2]);C.push(c[0],c[1],c[2])}},
 mesh(mat){if(!P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return new THREE.Mesh(g,mat)}}}
function bxf(B,x,y0,z,sx,sy,sd,u,n){const hx2=sx/2,hd=sd/2,Cn=(i,j)=>[x+u[0]*hx2*i+n[0]*hd*j,z+u[1]*hx2*i+n[1]*hd*j],y1=y0+sy,V=(c,y)=>[c[0],y,c[1]],a=Cn(-1,-1),b=Cn(1,-1),c=Cn(1,1),d=Cn(-1,1);
 B.qd(V(a,y1),V(b,y1),V(c,y1),V(d,y1));B.qd(V(a,y0),V(b,y0),V(b,y1),V(a,y1));B.qd(V(b,y0),V(c,y0),V(c,y1),V(b,y1));B.qd(V(c,y0),V(d,y0),V(d,y1),V(c,y1));B.qd(V(d,y0),V(a,y0),V(a,y1),V(d,y1))}
function frameOf(p){const q=p.pts,n=q.length/2;let ei=0,el=0;for(let i=0;i<n;i++){const j=(i+1)%n,l=Math.hypot(q[2*j]-q[2*i],q[2*j+1]-q[2*i+1]);if(l>el){el=l;ei=i}}
 if(p.fe>=0&&p.fe<n){ei=p.fe;const j=(ei+1)%n;el=Math.hypot(q[2*j]-q[2*ei],q[2*j+1]-q[2*ei+1])}
 const j=(ei+1)%n,ax=q[2*ei],az=q[2*ei+1],bx_=q[2*j],bz=q[2*j+1],fl=Math.max(el,2),ux=(bx_-ax)/fl,uz=(bz-az)/fl,mx=(ax+bx_)/2,mz=(az+bz)/2,cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;let ox=uz,oz=-ux;if(ox*(mx-cx)+oz*(mz-cz)<0){ox=-ox;oz=-oz}
 return{fl,u:[ux,uz],n:[ox,oz],m:[mx,mz]}}
function mkPaint(p,d){const B=mkB(),L=mkB(),q=p.pts,n=q.length/2,h=p.h||4,fr=frameOf(p),F=(s,dd)=>[fr.m[0]+fr.u[0]*s+fr.n[0]*dd,fr.m[1]+fr.u[1]*s+fr.n[1]*dd],x=d.x||{};
 let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=q[2*i]*q[2*j+1]-q[2*j]*q[2*i+1]}const sg=A>0?1:-1;
 const edges=[];for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],az=q[2*i+1],bx_=q[2*j],bz=q[2*j+1],dx=bx_-ax,dz=bz-az,l=Math.hypot(dx,dz)||1;edges.push({ax,az,bx:bx_,bz,nx:sg*dz/l,nz:-sg*dx/l})}
 const band=(o,y0,y1)=>{for(const e of edges)B.qd([e.ax+e.nx*o,y0,e.az+e.nz*o],[e.bx+e.nx*o,y0,e.bz+e.nz*o],[e.bx+e.nx*o,y1,e.bz+e.nz*o],[e.ax+e.nx*o,y1,e.az+e.nz*o])};
 if(okc(d.ew)){B.col(hx(d.ew));band(.035,0,h)}
 if(okc(d.et)){B.col(hx(d.et));band(.06,0,.4);band(.06,Math.max(.5,h-.35),h)}
 if(okc(d.ed)){B.col(hx(d.ed));const a=F(-.5,.11),b=F(.5,.11);B.qd([a[0],0,a[1]],[b[0],0,b[1]],[b[0],2.3,b[1]],[a[0],2.3,a[1]]);B.col(0xd9b13a);const k=F(.32,.13);bxf(B,k[0],1.0,k[1],.12,.12,.08,fr.u,fr.n)}
 if(okc(d.er)||okc(d.ew)){
  if(p.rq){const r=p.rq,H=p.rrh,P_=i=>[r[i][0],h,r[i][1]],Av=[(r[1][0]+r[2][0])/2,h+H,(r[1][1]+r[2][1])/2],Bv=[(r[3][0]+r[0][0])/2,h+H,(r[3][1]+r[0][1])/2],up=v=>[v[0],v[1]+.05,v[2]];
   if(okc(d.er)){B.col(hx(d.er));B.qd(up(P_(0)),up(P_(1)),up(Av),up(Bv));B.qd(up(P_(2)),up(P_(3)),up(Bv),up(Av))}
   if(okc(d.ew)){B.col(hx(d.ew));const cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;for(const[a,b,t]of[[P_(1),P_(2),Av],[P_(3),P_(0),Bv]]){let nx=(a[0]+b[0])/2-cx,nz=(a[2]+b[2])/2-cz;const l=Math.hypot(nx,nz)||1;nx=nx/l*.035;nz=nz/l*.035;B.tri([a[0]+nx,a[1],a[2]+nz],[b[0]+nx,b[1],b[2]+nz],[t[0]+nx,t[1],t[2]+nz])}}}
  else if(okc(d.er)){B.col(hx(d.er));const tr=THREE.ShapeUtils.triangulateShape(Array.from({length:n},(_,i)=>new THREE.Vector2(q[2*i],q[2*i+1])),[]);tr.forEach(t=>B.tri([q[2*t[0]],h+.06,q[2*t[0]+1]],[q[2*t[1]],h+.06,q[2*t[1]+1]],[q[2*t[2]],h+.06,q[2*t[2]+1]]))}}
 // extras
 const half=fr.fl/2;
 if(x.fence){B.col(0xf4f1e8);for(let s=-half-.8;s<=half+.8;s+=.55){if(Math.abs(s)<1.5)continue;const c=F(s,3.3);bxf(B,c[0],0,c[1],.12,.95,.06,fr.u,fr.n)}
  for(const[y,hh]of[[.25,.07],[.65,.07]]){for(const[a,b]of[[-half-.8,-1.5],[1.5,half+.8]]){const m=F((a+b)/2,3.3);bxf(B,m[0],y,m[1],Math.max(.2,b-a),hh,.05,fr.u,fr.n)}}}
 if(x.garden){const fc=[0xff6f91,0xffd23f,0xb48cff,0xffffff,0xff8c42];for(const sd of[-1,1]){B.col(0x5a3a1f);const c=F(sd*2.7,1.3);bxf(B,c[0],0,c[1],2.4,.28,.8,fr.u,fr.n);for(let i=0;i<7;i++){B.col(fc[(i+(sd>0?2:0))%5]);const f=F(sd*2.7-1+i*.33,1.3+((i%2)?.15:-.15));bxf(B,f[0],.28,f[1],.16,.18+(i%3)*.04,.16,fr.u,fr.n)}B.col(0x3f8f45);const g2=F(sd*2.7,1.3);bxf(B,g2[0],.28,g2[1],2.2,.08,.6,fr.u,fr.n)}}
 if(x.mailbox){const c=F(half*.85+.6,6);B.col(0x6b4a2b);bxf(B,c[0],0,c[1],.1,1.05,.1,fr.u,fr.n);B.col(0x2d5fa8);bxf(B,c[0],1.05,c[1],.55,.3,.34,fr.u,fr.n);B.col(0xd9302c);const f=F(half*.85+.6+.3,6);bxf(B,f[0],1.1,f[1],.04,.28,.06,fr.u,fr.n)}
 if(x.porch){L.col(0xfff0b0);for(const sd of[-1.35,1.35]){const c=F(sd,.16);bxf(L,c[0],2.35,c[1],.2,.3,.12,fr.u,fr.n)}}
 const g=new THREE.Group(),m1=B.mesh(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})),m2=L.mesh(new THREE.MeshBasicMaterial({vertexColors:true}));if(m1)g.add(m1);if(m2)g.add(m2);sc.add(g);return g}
function dropPT(g){sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
function paintSync(p,o){const sg=extSig(o),e=PT.get(p);if(sg){if(!e||e.sg!==sg){if(e)dropPT(e.g);try{PT.set(p,{sg:sg,g:mkPaint(p,o.dec||{})})}catch(err){PT.delete(p)}}}else if(e){dropPT(e.g);PT.delete(p)}}
function flagTick(){load();if(!Object.keys(owned).length&&!FL.size&&!PT.size)return;const seen=new Set();
 if(!window.HIN)chunks.forEach(ch=>{for(const p of ch.polys||[]){const ow=p.home&&owned[hkey(p)];if(!ow)continue;seen.add(p);if(!FL.has(p))FL.set(p,mkFlag(p));paintSync(p,ow)}});
 PT.forEach((e,p)=>{if(!seen.has(p)){dropPT(e.g);PT.delete(p)}});
 let xm=false;try{const I=window.gcDateInfo&&window.gcDateInfo();xm=!!(I&&I.seasons.xmas)}catch(e){}
 FL.forEach(g=>{if(g.userData.lg)g.userData.lg.visible=xm});
 if(xm&&FL.size&&!xlOn){xlOn=true;ae('stat','xmas_lights',FL.size)}if(!xm)xlOn=false;
 FL.forEach((g,p)=>{if(!seen.has(p)){sc.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});FL.delete(p)}})}
setInterval(()=>{try{flagTick()}catch(e){}},1500);
setInterval(()=>{if(!FL.size)return;const n=Date.now()/1000,ph=Math.floor(n*1.5);FL.forEach(g=>{g.userData.fl.rotation.y=Math.sin(n*2.2)*.3;const lg=g.userData.lg;if(lg&&lg.visible)lg.children.forEach(b=>{b.material=xlM[(b.userData.i+ph)%4]})})},100);


// ----- v95: DECORATE panel (paint, trim, roof, door, floors, furniture colours and extras). Costs scale with the house price. -----
const PAL=['#f4efe4','#e8d8b8','#d9b99b','#c9d9e8','#a8cfa8','#e9b8bc','#f2d56a','#dd8f60','#b5554b','#7ea2c6','#5f8a69','#8a6d9b','#6b7078','#2b2f36'];
const ROWS={ext:[['ew','Wall paint',1500],['et','Trim',600],['er','Roof',1800],['ed','Front door',400]],int:[['iw','Wall paint',900],['ifl','Floor',1500],['ir','Rug',300],['is','Sofa',500],['ib','Bedspread',500]]};
const XTRA={ext:[['fence','Picket fence',2500],['garden','Flower beds',1800],['mailbox','Mailbox',400],['porch','Porch lights',700]],int:[['plants','House plants',600],['art','Wall art',800],['lamp','Floor lamp',500],['treadmill','Treadmill',1200]]};
const dp=document.createElement('div');dp.id='decPop';dp.className='pop';dp.innerHTML='<div class="popCard" style="width:min(480px,100%)"><h2>\uD83C\uDFA8 Decorate <button class="x" data-x>Close</button></h2><div id="decBody"></div></div>';document.body.appendChild(dp);
const dcss=document.createElement('style');dcss.textContent='#decPop .dr{background:#26222f;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px}#decPop .sw{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center}#decPop .sw i{width:26px;height:26px;border-radius:6px;border:2px solid #fff6;cursor:pointer;display:inline-block}#decPop .sw i.on{border-color:#fff;box-shadow:0 0 0 2px #ffd447}#decPop input[type=color]{width:34px;height:28px;padding:0;border:0;background:none}#decPop .tg{display:flex;justify-content:space-between;align-items:center;gap:8px}#decPop .tab{display:flex;gap:6px;margin:6px 0}#decPop .tab button{flex:1;opacity:.6}#decPop .tab button.on{opacity:1;outline:2px solid #ffd447}';document.head.appendChild(dcss);
let dTab='ext',dHome=null;
const cm=(p)=>Math.max(.6,Math.min(3,((owned[hkey(p)]||{}).price||price(p))/30000)),dcost=(p,b)=>Math.round(b*cm(p)/10)*10;
function decTarget(){if(window.HIN&&state)return state.p;load();const p=nearestHome(RANGE+3);return p&&owned[hkey(p)]?p:null}
function relook(){try{flagTick()}catch(e){}if(window.HIN&&room&&state){const o=owned[hkey(state.p)];build(state.seed,o&&o.dec)}}
function spend(p,o,c,what){if(funds()<c){say(what+' costs $'+c.toLocaleString()+' \u2014 you have $'+funds().toLocaleString());return false}setFunds(-c);o.spent=(o.spent||0)+c;ae('stat','house_decor_spent',c);return true}
function setPaint(k,v,b){const p=dHome;if(!p)return;load();const o=owned[hkey(p)];if(!o)return;o.dec=o.dec||{};if(v!==null&&!okc(v))return;if(v===null){delete o.dec[k]}else{if(o.dec[k]===v)return;if(!spend(p,o,dcost(p,b),'That'))return;o.dec[k]=v;ae('stat','house_paint',1)}
 save();relook();drender()}
function toggleX(k,b){const p=dHome;if(!p)return;load();const o=owned[hkey(p)];if(!o)return;o.dec=o.dec||{};o.dec.x=o.dec.x||{};if(o.dec.x[k]){delete o.dec.x[k]}else{if(!spend(p,o,dcost(p,b),'That'))return;o.dec.x[k]=1;ae('stat','house_extras',1)}
 save();relook();drender()}
// v236 HOME COMFORT (endless): Decorate > Comfort. Each level of a house costs more (x1.45) and adds less (dmc). Sleeping in a bed of a house with comfort leaves you WELL RESTED: energy drains slower for a while (window.gcRestedMul is read in 33-needs).
const dmc=n=>n<=0?0:(1-Math.pow(.93,n))/.07,cmfLv=o=>Math.max(0,Math.min(500,(o&&o.cmf)|0)),cmfCost=(p,l)=>Math.round(1500*cm(p)*Math.pow(1.45,l)/50)*50,cmfMul=l=>1/(1+.06*dmc(l)),cmfMin=l=>Math.round(20+2*dmc(l));
let restedUntil=0,restedMul=1;
window.gcRestedMul=()=>Date.now()<restedUntil?restedMul:1;
window.gcComfortRest=()=>{try{load();const p=(typeof decTarget==='function')?decTarget():null;if(!p)return;const o=owned[hkey(p)],l=cmfLv(o);if(!l)return;restedMul=cmfMul(l);restedUntil=Date.now()+cmfMin(l)*60000;ae('stat','well_rested',1);say('\u2B50 Well rested: you tire '+Math.round((1-restedMul)*100)+'% slower for '+cmfMin(l)+' minutes.')}catch(e){}};
function cmfHtml(p,o){const l=cmfLv(o),c=cmfCost(p,l);return '<div class="dr"><div class="tg"><b>\u2B50 Home comfort \u00b7 level '+l+'</b><span>'+(l?'Sleep here and you tire '+Math.round((1-cmfMul(l))*100)+'% slower for '+cmfMin(l)+' min':'Better beds, curtains and a quiet room')+'</span></div><div class="tg" style="margin-top:6px"><span>Next level: tire '+Math.round((1-cmfMul(l+1))*100)+'% slower for '+cmfMin(l+1)+' min. Each level costs more and adds a little less, so it never ends.</span><button data-cmup="1">Upgrade $'+c.toLocaleString()+'</button></div></div>'}
function cmfUp(){const p=dHome;if(!p)return;load();const o=owned[hkey(p)];if(!o)return;const l=cmfLv(o);if(!spend(p,o,cmfCost(p,l),'That'))return;o.cmf=l+1;ae('stat','house_comfort',1);ae('max','house_cmfmax',o.cmf);save();drender()}
function drender(){const p=dHome;if(!p){dp.style.display='none';return}load();const o=owned[hkey(p)]||{},d=o.dec||{},x=d.x||{};
 let h='<div style="font-size:12px;opacity:.85">'+tier(p)+' house \u00B7 Wallet <b>$'+funds().toLocaleString()+'</b> \u00B7 spent decorating <b>$'+(o.spent||0).toLocaleString()+'</b><br>Pick a colour to pay for the paint job. Tap the same row\u2019s \u2715 to go back to the original look for free.</div>';
 h+='<div class="tab"><button data-t="ext" class="'+(dTab==='ext'?'on':'')+'">\uD83C\uDFE0 Outside</button><button data-t="int" class="'+(dTab==='int'?'on':'')+'">\uD83D\uDECB\uFE0F Inside</button><button data-t="cmf" class="'+(dTab==='cmf'?'on':'')+'">\u2B50 Comfort</button></div>';
 if(dTab==='cmf'){h+=cmfHtml(p,o);document.getElementById('decBody').innerHTML=h;return}
 if(dTab==='int'&&!window.HIN)h+='<div class="dr" style="color:#ffd9a0">You can change the inside from here, and you will see it when you walk in.</div>';
 for(const[k,lab,b]of ROWS[dTab]){const c=dcost(p,b);h+='<div class="dr"><div class="tg"><b>'+lab+'</b><span>$'+c.toLocaleString()+' each change</span></div><div class="sw">'+PAL.map(cl=>'<i data-k="'+k+'" data-v="'+cl+'" data-b="'+b+'" style="background:'+cl+'" class="'+(String(d[k]).toLowerCase()===cl?'on':'')+'"></i>').join('')+'<input type="color" data-k="'+k+'" data-b="'+b+'" value="'+(okc(d[k])?d[k]:'#cccccc')+'" title="Any colour"><i data-k="'+k+'" data-v="" style="background:#0000;text-align:center;line-height:22px;font-size:14px;color:#fff">\u2715</i></div></div>'}
 h+='<div class="dr"><b>Extras</b>';for(const[k,lab,b]of XTRA[dTab]){const c=dcost(p,b);h+='<div class="tg" style="margin-top:6px"><span>'+lab+(x[k]?' \u2705':'')+'</span><button data-x2="'+k+'" data-b="'+b+'">'+(x[k]?'Remove':'Buy $'+c.toLocaleString())+'</button></div>'}h+='</div>';
 document.getElementById('decBody').innerHTML=h}
function openDec(){const p=decTarget();if(!p){say('Stand next to a house you own (or go inside it) to decorate it');return}dHome=p;drender();dp.style.display='flex'}
dp.addEventListener('click',e=>{if(e.target===dp||e.target.closest('[data-x]')){dp.style.display='none';return}if(e.target.closest('[data-cmup]')){cmfUp();return}const t=e.target.closest('[data-t]');if(t){dTab=t.dataset.t;drender();return}const sw=e.target.closest('i[data-k]');if(sw){const v=sw.dataset.v;setPaint(sw.dataset.k,v===''?null:v,+sw.dataset.b||0);return}const x2=e.target.closest('[data-x2]');if(x2)toggleX(x2.dataset.x2,+x2.dataset.b||0)});
dp.addEventListener('change',e=>{const i=e.target.closest('input[type=color]');if(i)setPaint(i.dataset.k,i.value.toLowerCase(),+i.dataset.b||0)});
addEventListener('keydown',e=>{if(e.code==='Escape')dp.style.display='none'});

// ----- UI -----
const bb=document.createElement('button');bb.id='houseBtn';bb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 198px);z-index:5;background:#1f5a3a;color:white;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(bb);
const sb=document.createElement('button');sb.id='sellBtn';sb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 144px);z-index:5;background:#7a3b1b;color:white;border:2px solid #fff;border-radius:9px;padding:8px 12px;font-weight:800;font-size:13px';document.getElementById('actStack').appendChild(sb);sb.onclick=()=>{if(cur)sell(cur)};
const db=document.createElement('button');db.id='decBtn';db.textContent='\uD83C\uDFA8 DECORATE';db.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 252px);z-index:5;background:#6a3a8a;color:white;border:2px solid #fff;border-radius:9px;padding:10px 12px;font-weight:800;font-size:13px';document.getElementById('actStack').appendChild(db);db.onclick=openDec;
let cur=null,mode='';
function refreshBtn(){
 let t='',m='';
 if(!paused&&!over&&!drv){
  if(window.HIN){if(atDoor()){t='\uD83D\uDEAA LEAVE HOUSE \u00B7 E';m='leave'}else if(tmNear()){t='\uD83C\uDFC3 TREADMILL \u00B7 E';m='tread'}else if(bedNear()){t='\uD83D\uDECF\uFE0F SLEEP \u00B7 E';m='sleep'}else if(switchNear()){t='\uD83D\uDCA1 LIGHTS \u00B7 E';m='lights'}else if(fridgeNear()){t='\uD83E\uDDCA FRIDGE \u00B7 E';m='fridge'}}
  else{load();const p=nearestHome(RANGE);if(p){cur=p;if(owned[hkey(p)]){t='\uD83C\uDFE0 ENTER YOUR HOUSE \u00B7 E';m='enter'}else{t='\uD83C\uDFE0 BUY '+tier(p).toUpperCase()+' HOUSE $'+price(p).toLocaleString()+' \u00B7 H';m='buy'}}}
 }
 mode=m;db.style.display=(m==='enter'||(window.HIN&&room&&state))?'block':'none';bb.style.display=t?'block':'none';if(t&&bb.textContent!==t)bb.textContent=t;sb.style.display=m==='enter'?'block':'none';if(m==='enter'&&cur){const c=refund(cur,owned[hkey(cur)]),tt='\uD83D\uDCB0 SELL $'+c.toLocaleString();if(sb.textContent!==tt)sb.textContent=tt}
}
setInterval(refreshBtn,250);
function act(){ // E
 if(paused||over)return false;
 if(window.HIN){if(atDoor())leave();else if(tmNear()&&window.gcHomeTread)window.gcHomeTread();else if(bedNear())sleep();else if(switchNear())toggleLights();else if(fridgeNear())openFridge();else say('Walk to the front door to leave, to your bed to sleep, to your treadmill to run, to the fridge to eat, or to the switch for the lights');return true}
 if(drv)return false;
 load();const p=nearestHome(RANGE);if(p&&owned[hkey(p)]){enter(p);return true}
 return false
}
bb.onclick=()=>{if(mode==='buy'&&cur)buy(cur);else if(mode==='enter'&&cur)enter(cur);else if(mode==='leave')leave();else if(mode==='tread'){if(window.gcHomeTread)window.gcHomeTread()}else if(mode==='sleep')sleep();else if(mode==='lights')toggleLights();else if(mode==='fridge')openFridge()};
// E: house first, then the existing church / knock logic
const oldCp=window.cpInteract;window.cpInteract=function(){if(act())return true;return oldCp?oldCp():false};
// If the old church code isn't installed, E still reaches us through this wrapper
window.addEventListener('keydown',e=>{
 if(e.code==='KeyH'&&!e.repeat&&!paused&&!over&&!drv&&!window.HIN&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){load();const p=nearestHome(RANGE);if(p)buy(p)}
});
})();
;

// #### 23-jobs.js
// ================= JOBS: apply at stores and restaurants, work shifts, get promoted =================
// One job at a time. Walk up to a store, gas station, cafe or restaurant and press E to apply. Then press E there to start a shift.
// Tuning: SHIFT (seconds per shift), LAD (job titles by rank), PAY (base pay per shift by rank), PTS (points needed for each rank),
// KIND (which buildings hire, what ladder they use and their opening hours, on the game clock).
(()=>{
const $=id=>document.getElementById(id);
const SHIFT=420,LEAVE=90,TASK_WINDOW=7,TASK_GAP=[6,11];
const LAD={store:['Cashier','Senior Cashier','Shift Supervisor','Assistant Manager','Store Manager','Senior Store Manager','District Manager','Regional Manager','Director of Operations','Vice President','Senior Vice President','Executive Vice President','Chief Operating Officer','President','Chief Executive Officer','Board Member','Vice Chairman','Chairman of the Board','Founder','Retail Legend'],
 rest:['Busser','Server','Head Server','Shift Lead','General Manager','Area Manager','Regional Director','Director of Dining','Vice President','Franchise Partner','Senior Franchise Partner','Multi-Unit Owner','Regional Franchisee','Hospitality Executive','Chief Operating Officer','President','Chief Executive Officer','Chairman','Restaurant Mogul','Dining Legend'],
 fast:['Crew Member','Grill Cook','Shift Lead','Assistant Manager','Restaurant Manager','Area Supervisor','District Manager','Regional Director','Vice President','Franchise Owner','Multi-Unit Franchisee','Regional Franchise Owner','National Franchise Partner','Chief Operating Officer','President','Chief Executive Officer','Chairman','Board Member','Fast Food Mogul','Drive-Thru Legend'],
 coffee:['Barista','Senior Barista','Shift Lead','Assistant Manager','Café Manager','Area Manager','Regional Director','Head of Coffee','Vice President','Café Chain Owner','Multi-City Owner','Regional Coffee Baron','National Coffee Executive','Chief Operating Officer','President','Chief Executive Officer','Chairman','Board Member','Coffee Mogul','Coffee Legend']};
// v95: 10 ranks per ladder (the first five titles are unchanged so old saves keep their rank). MAXR is the top rank index.
// v126 economy: 20 ranks. Base pay per 7-minute shift grows 17% a rank ($20 to about $395; with tips and goal bonuses a shift pays about twice the base). Points for a rank grow as 18 x (rank-1)^1.9, so rank 10 takes about 20 hours of shifts and rank 20 about 80 (a shift gives about 4 to 10 points).
const PAY=Array.from({length:20},(_,i)=>Math.round(20*Math.pow(1.17,i))),PTS=Array.from({length:20},(_,i)=>i?Math.round(18*Math.pow(i,1.9)/5)*5:0),MAXR=PAY.length-1;
const KIND={fuel:['store',[6,23]],conv:['store',[7,22]],groc:['store',[7,22]],shop:['store',[9,21]],mall:['store',[10,21]],hard:['store',[7,20]],pharm:['store',[8,21]],strip:['store',[9,21]],
 food:['rest',[11,23]],diner:['rest',[7,21]],fast:['fast',[7,23]],coffee:['coffee',[6,18]]};
const TASKS={store:['Help a customer','Ring up a sale','Restock a shelf'],rest:['Take an order','Serve a table','Clear a table'],fast:['Take an order','Hand out a meal','Wipe a counter'],coffee:['Pull an espresso','Take an order','Wipe the bar']};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ae=(a,b,c)=>{try{achEvent(a,b,c)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);
const hr=h=>((h%12)||12)+(h>=12?' PM':' AM');
let tab='me',rc=0,J=null,H={shifts:0},cool={},curKey='',S=null,TK=null,T0=performance.now(),panelBiz=null;window.gcOnShift=()=>!!S;
const key=()=>'gc_job_'+((typeof acct!=='undefined'&&acct)?'u'+acct.id:'guest');
const cat=k=>k==='store'?'store':'restaurant';
const title=j=>LAD[j.kind][j.rank];
function load(){curKey=key();J=null;H={shifts:0};S=null;TK=null;
 try{const d=JSON.parse(localStorage.getItem(curKey));if(d&&typeof d==='object'){
  H.shifts=Math.max(0,Math.floor(+(d.h&&d.h.shifts)||0));const o=d.job;
  if(o&&o.id&&LAD[o.kind])J={id:String(o.id),name:String(o.name||'Business').slice(0,40),kind:o.kind,bk:KIND[o.bk]?o.bk:'shop',rank:clamp(Math.floor(+o.rank||0),0,MAXR),pts:Math.max(0,+o.pts||0),shifts:Math.max(0,Math.floor(+o.shifts||0)),earned:Math.max(0,Math.floor(+o.earned||0)),lat:+o.lat||0,lon:+o.lon||0,...extra(o)}}}catch(e){}
 hud()}
function save(){try{localStorage.setItem(curKey||key(),JSON.stringify({v:1,job:J,h:H}))}catch(e){}}
function addMoney(d){missionReward=Math.max(0,missionReward+d);const f=$('funds');if(f)f.textContent='Wallet: $'+Math.floor(missionReward);if(window.cpDirty)window.cpDirty()}
// ---------- finding workplaces ----------
function dist(p,x,z){if(inPoly(p,x,z))return 0;let bd=1e9;const q=p.pts;for(let i=0,n=q.length;i<n;i+=2){const j=(i+2)%n,ax=q[i],az=q[i+1],dx=q[j]-ax,dz=q[j+1]-az,l2=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),d=Math.hypot(x-(ax+dx*t),z-(az+dz*t));if(d<bd)bd=d}return bd}
function nearBiz(r){let b=null,bd=r;const x=P.position.x,z=P.position.z;chunks.forEach(ch=>{for(const p of ch.polys||[]){if(!p.bk||!KIND[p.bk])continue;if(x<p.x0-r||x>p.x1+r||z<p.z0-r||z>p.z1+r)continue;const d=dist(p,x,z);if(d<bd){bd=d;b=p}}});return b}
function info(p){const k=KIND[p.bk],base=(typeof BZ!=='undefined'&&BZ[p.bk])?BZ[p.bk][0]:'Business',ll=toLL((p.x0+p.x1)/2,(p.z0+p.z1)/2);
 return{id:String(p.hid),name:String(p.nm||base).slice(0,40),kind:k[0],hours:k[1],bk:p.bk,base,lat:ll[0],lon:ll[1]}}
const CLOSED=/^(Christmas Day|New Year.s Day|Thanksgiving|Easter Sunday|Chinese New Year|Eid al-Fitr|Eid al-Adha|Diwali)$/;
const holClosed=()=>{try{const i=window.gcDateInfo&&gcDateInfo();return i?i.hols.find(x=>CLOSED.test(x.n)):null}catch(e){return null}};
const isOpen=h=>!holClosed()&&tod>=h[0]&&tod<h[1];
const mul=()=>window.gcRewardMul?gcRewardMul():1;
window.gcBizHere=()=>{const p=nearBiz(14);return(p&&KIND[p.bk])?info(p):null};window.gcJobInfo=()=>J?{id:J.id,rank:J.rank,name:J.name}:null; // v115: the business module reads the workplace you stand at and your job
// ---------- applying, quitting ----------
function apply(){if(!panelBiz)return;if(J){say('You already have a job. Quit it before applying somewhere else.');return}
 const b=info(panelBiz),cd=cool[b.id];if(cd&&Date.now()<cd){say('They said to check back later — try again in '+Math.ceil((cd-Date.now())/1000)+'s');render();return}
 const chance=Math.min(.95,.6+Math.min(.3,H.shifts*.02));
 if(Math.random()<chance){J={id:b.id,name:b.name,kind:b.kind,bk:b.bk,rank:0,pts:0,shifts:0,earned:0,lat:b.lat,lon:b.lon,...extra({})};ae('stat','job_hire',1);ae('max','job_rank',1);save();hud();
  banner('YOU’RE HIRED!','You are now a '+title(J)+' at '+J.name+' — tap WORK here (or press E or Y) to start a shift',5500)}
 else{cool[b.id]=Date.now()+90000;say('“Thanks for applying — we’ve gone with another candidate.” Try again in a minute, or apply somewhere else.')}
 render()}
function quit(){if(!J)return;if(!true)return;if(S){S=null;TK=null;showTask();leaveWP()}
 say('You quit your job at '+J.name);J=null;save();hud();render()}
// ---------- shifts ----------
function start(len){if(!J||S)return;len=[240,420,720].includes(+len)?+len:SHIFT;const p=nearBiz(14);if(!p||String(p.hid)!==J.id){say('Go to '+J.name+' to start your shift');return}
 const h=KIND[J.bk][1];if(!isOpen(h)){say(holClosed()?J.name+' is closed for '+holClosed().n:J.name+' is closed right now — open '+hr(h[0])+' to '+hr(h[1]));render();return}
 if(drv){say('Get out of your vehicle first');return}if(window.HIN){say('Leave the building you are in first');return}
 const go=()=>{if(S||!J)return;if(drv||window.HIN){say('Could not start the shift. Please try again.');return}S={t:0,len:len,done:0,missed:0,tips:0,next:2,tasks:[],hold:null,brk:null,breaks:0,rest:0,tcnt:{},big:0,goal:makeGoal(len),chat:25};TK=null;pop.style.display='none';try{enterWP()}catch(e){S=null;TK=null;try{leaveWP()}catch(x){}if(window.HIN&&window.HIN.wp)window.HIN=null;say('Could not start the shift. Please try again.');return}banner('SHIFT STARTED',WP.boss.nm+' says the goal for a bonus today: '+goalTxt()+'. Do the tasks at the right stations (E). Clock out at the door.',6500);hud()};   // v118: the workplace door swings open first
 if(window.GCD&&!p._gt)GCD.gate(p,()=>{p._gt=1;try{go()}finally{p._gt=0}},{tp:1});else go()}
function end(early){if(!S||!J)return;const tot=S.done+S.missed,perf=tot?S.done/tot:.8,frac=clamp(S.t/S.len,0,1),m=mul(),sc_=(S.len/SHIFT)*(S.len>SHIFT?1.1:1);
 const base=Math.round(PAY[J.rank]*frac*sc_*(.6+.4*perf)*m),gm=!early&&goalMet(),bonus=gm?Math.round(PAY[J.rank]*.3*sc_*m):0,pay=Math.max(1,Math.round((base+S.tips+bonus)*(window.gcPace?gcPace():1))),pts=Math.max(1,Math.round((Math.round((4+perf*6)*frac*(S.len/SHIFT))+(gm?3:0))*(window.gcPace?gcPace():1)));
 addMoney(pay);J.pts+=pts;J.shifts++;J.earned+=pay;H.shifts++;
 for(const k in S.tcnt)J.tc[k]=(J.tc[k]||0)+S.tcnt[k];J.tips+=S.tips;J.secs+=Math.floor(S.t);J.best=Math.max(J.best,pay);if(tot>=3&&!S.missed)J.perf++;if(gm)J.gm++;J.brk+=S.breaks;J.log.unshift({d:Date.now(),len:S.len,done:S.done,miss:S.missed,pay,gm:gm?1:0,early:early?1:0,r:J.rank});J.log.length=Math.min(J.log.length,8);if(gm)ae('stat','job_goal',1);try{window.gcBizShift&&gcBizShift(J.id,tot>=3&&!S.missed)}catch(e){}
 ae('stat','job_shift',1);ae('stat','job_earn',pay);if(S.done)ae('stat','job_task',S.done);if(tot>=3&&!S.missed)ae('stat','job_perfect',1);
 let promo=0;while(J.rank<MAXR&&J.pts>=PTS[J.rank+1]){J.rank++;promo++;ae('stat','job_promo',1);ae('max','job_rank',J.rank+1);if(J.rank===MAXR)ae('stat','job_top',1)}
 const tips=S.tips;S=null;TK=null;showTask();leaveWP();save();hud();
 try{gcSfx('bell')}catch(e){};banner(early?'SHIFT CUT SHORT':'SHIFT COMPLETE','You earned $'+pay+(tips||bonus?' ('+(tips?'$'+tips+' in tips':'')+(tips&&bonus?' + ':'')+(bonus?'$'+bonus+' goal bonus':'')+')':'')+(!early&&!gm?' · goal missed':'')+(m>1?' · bonus pay today':''),4500);
 if(promo)setTimeout(()=>banner('PROMOTED!','You are now a '+title(J)+' — $'+PAY[J.rank]+' base pay per shift',6500),4700);
 if(pop.style.display==='flex')render()}
function showTask(){tb.style.display=TK?'block':'none';if(TK)tb.textContent='🛍️ '+TK.label+' · T'}
function doTask(){if(!S||!TK)return;S.done++;const tip=Math.round(PAY[J.rank]*.06*mul());S.tips+=tip;TK=null;S.next=rnd(TASK_GAP[0],TASK_GAP[1]);showTask();say('✅ Nice work! +$'+tip+' tip')}
// ---------- HUD + button ----------
const top_=$('top'),hd=document.createElement('div');hd.id='jobHud';hd.style.cssText='display:none;font-size:12px;color:#ffd77a;margin-top:2px';if(top_)top_.appendChild(hd);
const tb=document.createElement('button');tb.id='jobTask';tb.style.cssText='display:none;position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 250px);transform:translateX(-50%);z-index:7;max-width:calc(100vw - 220px);background:#1f7a4a;color:#fff;border:2px solid #fff;border-radius:30px;padding:14px 22px;font-weight:900;font-size:15px';tb.onclick=doTask;document.getElementById('actStack').appendChild(tb);
const jb=document.createElement('button');jb.id='jobBtn';jb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 198px);z-index:5;background:#1b4f7a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800';document.getElementById('actStack').appendChild(jb);
jb.onclick=()=>{if(!S&&!drv&&!window.HIN&&!paused&&!over&&pop.style.display!=='flex'){const p=nearBiz(7);if(p){open(p);return}}window.cpInteract()};
function hud(){if(!J){hd.textContent='Job: none — apply at a store or restaurant';return}
 let t='💼 '+title(J)+' · '+J.name;if(S){const left=Math.max(0,Math.ceil(S.len-S.t));t+=' · ON SHIFT '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · tasks '+S.done}
 hd.textContent=t}
// ---------- panel ----------
const pop=document.createElement('div');pop.id='jobPop';pop.className='pop';pop.innerHTML='<div class="popCard" style="width:min(460px,100%)"><h2>💼 Jobs <button class="x" data-x>Close</button></h2><div id="jobBody"></div></div>';document.body.appendChild(pop);
const css=document.createElement('style');css.textContent='#jobPop .jc{background:#1d2f2a;border-radius:10px;padding:10px;margin:8px 0;font-size:13px;line-height:1.45}#jobPop .jbar{height:8px;border-radius:5px;background:#0006;margin:6px 0;overflow:hidden}#jobPop .jbar i{display:block;height:100%;background:linear-gradient(90deg,#7fd49a,#ffd447)}#jobPop .ok{color:#8ff0a8}#jobPop .no{color:#ff9a8a}';document.head.appendChild(css);
const fmtT=sec=>sec>=3600?(sec/3600).toFixed(1)+' h':Math.round(sec/60)+' min';
function tabsBar(){return J?'<div class="pg" style="margin:6px 0">'+[['me','📋 My job'],['duties','🧰 Duties'],['career','🪜 Career'],['rec','📊 Records']].map(([k,t])=>'<button data-t="'+k+'"'+(tab===k?' style="background:#35664d"':'')+'>'+t+'</button>').join('')+'</div>':''}
function taskRow(k){const D=TD[k];return'<div style="margin-top:6px"><b>'+D.lab+'</b> <span style="opacity:.75;font-size:12px">· tip about $'+Math.max(1,Math.round(PAY[J.rank]*D.tip))+' · '+D.pat+' s to respond</span><br><span style="font-size:12px;opacity:.9">'+D.steps(J.kind).map(x=>esc(x[1])).join(' → ')+'</span></div>'}
function renderDuties(){const r=J.rank,mine=Object.keys(TD).filter(k=>TD[k].min<=r),later=Object.keys(TD).filter(k=>TD[k].min>r);
 let h='<div class="jc"><b>What you do as '+esc(title(J))+'</b><br>'+esc(DESC[J.kind])+'<br><span style="opacity:.8;font-size:12px">Up to '+maxT()+' tasks can be on your list at once. Every finished task earns a tip. A task you miss counts against a perfect shift.</span></div>';
 h+='<div class="jc"><b>Your tasks now</b>'+mine.map(taskRow).join('')+'</div>';
 if(later.length)h+='<div class="jc"><b>Coming with promotions</b>'+later.map(k=>'<div style="margin-top:6px;opacity:.85">🔒 <b>'+TD[k].lab+'</b> · from '+esc(LAD[J.kind][TD[k].min])+'</div>').join('')+'</div>';
 return h+'<div class="jc"><b>Every shift</b><br>• Your manager sets a goal. Meet it for a bonus and extra promotion points.<br>• Talk to your manager for the goal and a tip. Coworkers chat as you work.<br>• Take up to 2 breaks in the break room to refresh.<br>• Clock out at the door. Leaving early pays only for the time worked and no goal bonus.</div>'}
function renderCareer(){let h='<div class="jc"><b>Career ladder at '+esc(J.name)+'</b><br><span style="font-size:12px;opacity:.8">'+Math.floor(J.pts)+' promotion points. Finish shifts, keep up with tasks and meet goals to earn more.</span></div>';
 for(let i=0;i<=MAXR;i++){const cur=i===J.rank,nw=Object.keys(TD).filter(k=>TD[k].min===i).map(k=>TD[k].lab);h+='<div class="jc" style="'+(cur?'border:2px solid #ffd447;':i<J.rank?'opacity:.7;':'')+'"><b>'+(i<J.rank?'✔ ':cur?'➤ ':'🔒 ')+(i+1)+'. '+esc(LAD[J.kind][i])+'</b> · $'+PAY[i]+' base pay · '+PTS[i]+' points<br><span style="font-size:12px;opacity:.9">'+RDESC[i]+(nw.length?'<br>New: '+nw.join(', '):'')+'</span></div>'}return h}
function renderRecords(){const T=Object.keys(TD).map(k=>[TD[k].lab,J.tc[k]||0]).filter(x=>x[1]);
 let h='<div class="jc"><b>Your record at '+esc(J.name)+'</b><br>Shifts worked: <b>'+J.shifts+'</b> · time on shift: <b>'+fmtT(J.secs)+'</b><br>Total earned: <b>$'+J.earned.toLocaleString()+'</b> (tips $'+J.tips.toLocaleString()+')<br>Best shift: <b>$'+J.best+'</b> · perfect shifts: <b>'+J.perf+'</b> · goals met: <b>'+J.gm+'</b> · breaks: <b>'+J.brk+'</b></div>';
 h+='<div class="jc"><b>Tasks finished</b>'+(T.length?'<br>'+T.map(x=>x[0]+': <b>'+x[1]+'</b>').join(' · '):'<br><span style="opacity:.8">Nothing yet. Start a shift!</span>')+'</div>';
 h+='<div class="jc"><b>Recent shifts</b>'+(J.log.length?J.log.map(x=>'<div style="margin-top:5px;font-size:12px">'+new Date(x.d).toLocaleDateString()+' · '+Math.round(x.len/60)+' min · '+x.done+' done, '+x.miss+' missed · <b>$'+x.pay+'</b>'+(x.gm?' · 🎯 goal met':'')+(x.early?' · left early':'')+'</div>').join(''):'<br><span style="opacity:.8">No shifts yet.</span>')+'</div>';return h}
function render(){if(J&&tab!=='me'){$('jobBody').innerHTML=tabsBar()+(tab==='duties'?renderDuties():tab==='career'?renderCareer():renderRecords());return}renderMe()}
function renderMe(){const nb=nearBiz(14);let h='<div style="font-size:12px;opacity:.85">Wallet: <b>$'+Math.floor(missionReward).toLocaleString()+'</b> · Church missions are volunteer work and don’t pay — jobs are how you earn money.</div>';
 if(J){const r=J.rank,top=r>=MAXR,nx=top?0:PTS[r+1],pr=top?100:Math.round((J.pts-PTS[r])/(nx-PTS[r])*100),hs=KIND[J.bk][1],here=nb&&String(nb.hid)===J.id,op=isOpen(hs);
  h+='<div class="jc"><b>Your job</b><br>'+esc(title(J))+' at <b>'+esc(J.name)+'</b><br><span style="opacity:.8">Rank '+(r+1)+' of '+(MAXR+1)+' · $'+PAY[r]+' base pay per shift · '+J.shifts+' shifts · earned $'+J.earned.toLocaleString()+'</span>'
  +'<div style="font-size:12px;margin:6px 0 2px;opacity:.9">'+esc(DESC[J.kind])+'</div><div class="jbar"><i style="width:'+pr+'%"></i></div><span style="font-size:12px">'+(top?'You are at the top of the ladder.':'Next: <b>'+esc(LAD[J.kind][r+1])+'</b> ($'+PAY[r+1]+') — '+Math.floor(J.pts)+' / '+nx+' points. Finish shifts and keep up with tasks to earn points. Choose a short (4 min), standard (7 min) or long (12 min, +10% pay) shift.')+'</span>'
  +'<div style="font-size:12px;margin-top:4px">Hours: '+hr(hs[0])+' – '+hr(hs[1])+' · <span class="'+(op?'ok':'no')+'">'+(op?'open now':(holClosed()?'closed for '+esc(holClosed().n):'closed now'))+'</span></div>'
  +'<div class="pg" style="margin-top:8px">'+(S?'<button disabled>On shift…</button>':['<button data-a="start" data-l="240"'+(here&&op?'':' style="opacity:.55"')+'>▶ Short · 4 min</button>','<button data-a="start" data-l="420"'+(here&&op?'':' style="opacity:.55"')+'>▶ Standard · 7 min</button>','<button data-a="start" data-l="720"'+(here&&op?'':' style="opacity:.55"')+'>▶ Long · 12 min (+10% pay)</button>'].join(''))+'<button data-a="quit">Quit job</button></div>'
  +(!S&&!here?'<div style="font-size:11px;opacity:.75;margin-top:4px">Walk to '+esc(J.name)+' to start a shift.</div>':'')+'</div>'}
 else h+='<div class="jc">You don’t have a job yet. You can only hold one job at a time.</div>';
 const b=panelBiz&&KIND[panelBiz.bk]?info(panelBiz):null;
 if(b&&!(J&&J.id===b.id)){const op=isOpen(b.hours),cd=cool[b.id]&&Date.now()<cool[b.id];
  h+='<div class="jc"><b>'+esc(b.name)+'</b> <span style="opacity:.75">· '+esc(b.base)+'</span><br>Hiring: <b>'+esc(LAD[b.kind][0])+'</b> · $'+PAY[0]+' per shift, with twenty ranks to climb, all the way up to '+esc(LAD[b.kind][MAXR])+'<br><span style="font-size:12px">Hours: '+hr(b.hours[0])+' – '+hr(b.hours[1])+' · <span class="'+(op?'ok':'no')+'">'+(op?'open now':(holClosed()?'closed for '+esc(holClosed().n):'closed now'))+'</span></span>'
  +(J?'<div class="no" style="margin-top:6px">You already work at '+esc(J.name)+'. Quit that job first to apply here.</div>':'<div class="pg" style="margin-top:8px"><button data-a="apply"'+(cd?' style="opacity:.55"':'')+'>📝 Apply for this job</button></div>'+(cd?'<div style="font-size:11px;opacity:.75;margin-top:4px">They asked you to check back later.</div>':''))+'</div>'}
 else if(!J&&!b)h+='<div class="jc">Walk up to a store, gas station, café or restaurant and press E to apply.</div>';
 if(b&&window.gcBizBtn)h+=window.gcBizBtn(b);
 $('jobBody').innerHTML=tabsBar()+h}
function open(p){panelBiz=p||null;if(p)tab='me';if(p)ae('stat','job_visits',1);render();pop.style.display='flex'}
pop.addEventListener('click',e=>{if(e.target===pop||e.target.closest('[data-x]')){pop.style.display='none';return}const tt=e.target.closest('[data-t]');if(tt){tab=tt.dataset.t;render();return}const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;if(a==='apply')apply();else if(a==='start')start(b.dataset.l);else if(a==='quit')quit();else if(a==='bizbuy'){window.gcBizBuy&&gcBizBuy(panelBiz&&KIND[panelBiz.bk]?info(panelBiz):null)}else if(a==='bizopen'){pop.style.display='none';window.gcBiz&&gcBiz()}});
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='Escape')pop.style.display='none';if(e.code==='KeyT'&&!e.repeat)wpAct();if(e.code==='KeyY'&&!e.repeat&&!S&&!drv&&!window.HIN&&!paused&&!over&&pop.style.display!=='flex'){const p=nearBiz(7);if(p)open(p)}});
window.gcJob=()=>open((!S&&!window.HIN&&nearBiz(14))||null);
// E key: the existing house / church actions first, then workplaces
const old=window.cpInteract;window.cpInteract=function(){if(WP)return wpAct();if(old&&old())return true;if(paused||over||drv||window.HIN||S)return false;if(pop.style.display==='flex')return false;const p=nearBiz(7);if(p){open(p);return true}return false};
// ---------- WORKPLACE INTERIORS (v30) ----------
// Starting a shift walks you into the building. Tasks appear on your list (customers at the counter, messes to clean):
// go to the right station and press E (T or the on-screen button). Prep steps need you to stay put for HOLD seconds.
// Clock out by walking to the door and pressing E (early = partial pay). Tuning: SHIFT (top), TASK_MAX, PAT (patience), HOLD, LAY (rooms), STP (wording).
const WX=-34000,WZ=-30000,RW=18,RD=12,RH=3.4,TASK_MAX=3,PAT={serve:75,mess:60},HOLD=2.2,SR=2.6,BRK=[7.2,4.3],BRK_T=6,BRK_MAX=2,REST_T=60;
const LAY={
 store:{sy:.06,fl:0x454a50,wl:0x5b6066,reg:[5,0],prep:[-6.5,-4.2],bin:[6.5,-4.6],spots:[[-1,1.2],[1.2,-.8],[-5,2]],n:['REGISTER','STOCKROOM','MOP CLOSET'],
  f:[[3.2,1,1,5,0,0x7a5a3a],[2,1,1.2,-6.5,-4.4,0x8a6a42],[1.6,2.2,1,6.5,-4.9,0x8d98a3],[5,1.8,.7,-3,-2.2,0x5d8fb3],[4,1.8,.7,3,-3.4,0x5d8fb3]]},
 rest:{sy:.84,fl:0x454a50,wl:0x5b6066,reg:[-6.5,3.2],prep:[5.5,-4.5],bin:[7.4,1],spots:[[-3,-1],[1.5,-1],[-3,-4]],n:['HOST STAND','KITCHEN','BUS CART'],
  f:[[.9,1.1,.9,-6.5,3.2,0x5b3a21],[5,1.1,1.2,5.5,-4.8,0x9aa0a6],[1,1,1,7.4,1,0x8d98a3],[1.8,.8,1.8,-3,-1,0x8b5e34],[1.8,.8,1.8,1.5,-1,0x8b5e34],[1.8,.8,1.8,-3,-4,0x8b5e34]]},
 fast:{sy:.84,fl:0x454a50,wl:0x5b6066,reg:[-4,0],prep:[5,-4.4],bin:[7.3,1.5],spots:[[-5,-3],[0,-3.4],[4.5,2.8]],n:['ORDER COUNTER','GRILL','TRAY STAND'],
  f:[[3.4,1,1,-4,0,0xd94b3a],[3,1,1.2,5,-4.6,0x555a60],[1,1.2,1,7.3,1.5,0x8d98a3],[1.2,.8,1.2,-5,-3,0x8b5e34],[1.2,.8,1.2,0,-3.4,0x8b5e34],[1.2,.8,1.2,4.5,2.8,0x8b5e34]]},
 coffee:{sy:.84,fl:0x454a50,wl:0x5b6066,reg:[-4,.5],prep:[4,-4.4],bin:[7.3,1],spots:[[-5,-3.2],[0,-3.2],[3.5,2.5]],n:['COUNTER','ESPRESSO BAR','RAG STATION'],
  f:[[3.4,1,1,-4,.5,0x6b4a2b],[3.2,1.1,1.2,4,-4.6,0x3b3b3f],[1,1.2,1,7.3,1,0x8d98a3],[1.1,.8,1.1,-5,-3.2,0x8b5e34],[1.1,.8,1.1,0,-3.2,0x8b5e34],[1.1,.8,1.1,3.5,2.5,0x8b5e34]]}};
const STK={store:['Unload the delivery at the stockroom','Restock the shelf'],rest:['Unpack the supply order in the kitchen','Stock the pantry shelf'],fast:['Unpack the supply order at the grill','Refill the serving station'],coffee:['Unpack the bean delivery at the bar','Refill the pastry case']};
const STP={store:{serve:[['reg','Ring up the customer'],['prep','Fetch their item from the stockroom'],['reg','Hand it over']],mess:['Get the mop','Mop up the spill']},
 rest:{serve:[['reg','Take their order'],['prep','Cook it in the kitchen'],['reg','Serve the plate']],mess:['Grab a bus tub','Clear the table']},
 fast:{serve:[['reg','Take their order'],['prep','Cook at the grill'],['reg','Hand out the meal']],mess:['Grab a tray','Wipe the table']},
 coffee:{serve:[['reg','Take their order'],['prep','Pull the espresso'],['reg','Serve the drink']],mess:['Grab a rag','Wipe up the spill']}};
// ---------- v114: task types, shift goals, manager and coworkers, My Job records ----------
// TD = every task type: lab (name), w (how often), pat (seconds to respond), tip (share of base pay), min (rank that unlocks it), spot (uses a floor spot), big (counts for the "special jobs" goal),
// steps(kind) = [station, text] in order (prep steps take HOLD seconds). Add a type here and it appears in shifts, in My Job > Duties and in the records.
const KW={store:{back:'the stockroom'},rest:{back:'the kitchen'},fast:{back:'the grill area'},coffee:{back:'the espresso bar'}};
const TD={
 serve:{lab:'Customer',w:34,pat:75,tip:.025,vis:'cust',min:0,steps:k=>STP[k].serve,done:'Nice work!',miss:'A customer gave up waiting and left'},
 mess:{lab:'Mess',w:14,pat:60,tip:.025,vis:'mess',spot:1,min:0,steps:k=>[['bin',STP[k].mess[0]],['spot',STP[k].mess[1]]],done:'Nice work!',miss:'The mess sat too long — a customer complained'},
 stock:{lab:'Delivery',w:12,pat:90,tip:.035,vis:'box',spot:1,min:0,steps:k=>[['prep',STK[k][0]],['spot',STK[k][1]]],done:'Nice work!',miss:'The delivery sat in the way too long — the manager noticed'},
 trash:{lab:'Trash',w:8,pat:80,tip:.02,vis:'bag',spot:1,min:0,steps:k=>[['spot','Tie up the full trash bag'],['bin','Carry it out to the back']],done:'Taken care of!',miss:'The trash overflowed — somebody noticed the smell'},
 phone:{lab:'Phone call',w:8,pat:55,tip:.03,vis:'reg',col:0xdd3333,min:0,steps:k=>[['reg','Answer the phone'],['prep','Look up the answer in '+KW[k].back],['reg','Call them back with the answer']],done:'Caller helped!',miss:'The phone rang out — a caller hung up'},
 cash:{lab:'Cash drawer',w:8,pat:80,tip:.04,vis:'reg',col:0x2a9a3a,min:1,steps:k=>[['reg','Count the cash drawer'],['prep','Put the extra cash in the safe ('+KW[k].back+')'],['reg','Close and lock the drawer']],done:'The drawer balances!',miss:'The cash drawer was left uncounted — the manager noticed'},
 rush:{lab:'Rush order',w:8,pat:50,tip:.05,vis:'cust',min:2,big:1,steps:k=>[['reg','Take the big rush order'],['prep','Fill it fast in '+KW[k].back],['reg','Hand it over']],done:'Rush order out the door!',miss:'The rush order was late — the customer left angry'},
 complaint:{lab:'Complaint',w:7,pat:70,tip:.06,vis:'cust',min:2,big:1,steps:k=>[['reg','Listen to the unhappy customer'],['prep','Fix the problem in '+KW[k].back],['reg','Apologize and make it right']],done:'Customer won back!',miss:'An unhappy customer walked out'},
 inventory:{lab:'Inventory',w:7,pat:110,tip:.06,vis:'clip',spot:1,min:3,big:1,steps:k=>[['prep','Count the stock in '+KW[k].back],['spot','Check the numbers on the shelf'],['reg','Enter the counts on the computer']],done:'Inventory done!',miss:'The inventory count never got finished'},
 deposit:{lab:'Bank deposit',w:6,pat:90,tip:.055,vis:'reg',col:0xd9a800,min:4,big:1,steps:k=>[['reg','Count the day’s deposit'],['prep','Seal the bank bag in the office'],['bin','Carry it to the drop box']],done:'Deposit ready!',miss:'The bank deposit was not ready in time'},
 paper:{lab:'Paperwork',w:6,pat:100,tip:.06,vis:'reg',col:0xeeeeee,min:5,big:1,steps:k=>[['reg','Review the time sheets'],['prep','Approve the schedule in the office'],['reg','Post it for the team']],done:'Paperwork signed!',miss:'The schedule never got posted'}};
const DESC={store:'You keep the store running: ring up customers, fetch items from the stockroom, restock shelves, answer the phone and keep the floor clean and safe.',rest:'You look after guests: take orders, cook and serve plates, clear tables, answer the phone and keep the kitchen supplied.',fast:'Fast, friendly counter work: take orders, cook at the grill, hand out meals, keep the lobby clean and keep the line moving.',coffee:'Drinks and conversation: pull espresso, take orders, wipe the bar, keep the pastry case full and learn the regulars.'};
const RDESC=['You are learning the basics and doing the front-line tasks.','You are trusted with more of the counter work.','You help run the shift: rush orders and complaints land on your list.','You help manage: inventory counts and the first of the manager duties.','You handle the money side: the bank deposit is yours.','You run the place: paperwork, and shifts get busier (4 tasks at once).','You oversee several locations. Bigger pay and bigger bonuses.','You lead a whole region.','You direct the operations.','You are an executive of the company.','You sit with the other executives and decide where the company goes.','You run the daily business of the whole company.','You are the face of the company.','You lead the company.','You have a seat on the board.','You help steer the board.','You chair the board.','You started it all, or you may as well have.','You are a legend in the business. There is nowhere higher to climb.'];
const BN=['Ms. Patel','Mr. Brooks','Ms. Garcia','Mr. Nguyen','Ms. Johnson','Mr. Kim','Ms. Rossi','Mr. Okafor'],CN=['Alex','Sam','Jordan','Riley','Casey','Morgan','Taylor','Jamie'];
const BTIP={store:['Greet every customer within a few seconds.','Keep the shelves full and the floor dry.','Check the stockroom between rushes.'],rest:['Keep the tables turning and the plates hot.','A clean table is a happy table.','Check the kitchen before it backs up.'],fast:['Keep the line moving and smile.','Wipe the counter before it gets sticky.','Watch the grill, it gets busy fast.'],coffee:['Learn the regulars’ drinks.','Wipe the bar between orders.','Keep the pastry case full.']};
const CLINES=['Busy day, huh?','I could use a coffee.','Thanks for covering that one.','Did you see the weather out there?','Almost time for a break!','That last customer was so nice.','I’m saving up for a car.','Great work today.'];
const num=v=>Math.max(0,Math.floor(+v||0));
function extra(o){o=o||{};const tc={};if(o.tc&&typeof o.tc==='object')for(const k in TD)if(o.tc[k])tc[k]=num(o.tc[k]);const lg=Array.isArray(o.log)?o.log.slice(0,8).filter(x=>x&&typeof x==='object').map(x=>({d:num(x.d),len:num(x.len),done:num(x.done),miss:num(x.miss),pay:num(x.pay),gm:x.gm?1:0,early:x.early?1:0,r:num(x.r)})):[];return{tc,tips:num(o.tips),secs:num(o.secs),best:num(o.best),perf:num(o.perf),gm:num(o.gm),brk:num(o.brk),log:lg}}
const maxT=()=>J&&J.rank>=5?4:TASK_MAX;
function makeGoal(len){const f=len/420,r=J.rank,a=[{k:'tasks',n:Math.max(3,Math.round(5*f)),t:'Finish {n} tasks'},{k:'clean',n:Math.max(3,Math.round(4*f)),t:'Finish {n} tasks without missing any'},{k:'tips',n:Math.max(5,Math.round(PAY[r]*.2*f/5)*5),t:'Earn ${n} in tips'}];if(r>=2)a.push({k:'big',n:2,t:'Finish {n} special jobs (rush orders, complaints and more)'});return a[Math.floor(Math.random()*a.length)]}
function goalCur(){const g=S.goal;return g.k==='tasks'?S.done:g.k==='clean'?(S.missed?0:S.done):g.k==='tips'?S.tips:S.big}
const goalMet=()=>!!(S&&S.goal&&goalCur()>=S.goal.n&&(S.goal.k!=='clean'||!S.missed));
function goalTxt(){const g=S.goal,c=goalCur();return g.t.replace('{n}',g.n)+(g.k==='clean'&&S.missed?' ✖ missed one':' ('+Math.min(c,g.n)+'/'+g.n+')')}
function talkBoss(){const n=WP.boss.nm;S.bt=(S.bt||0)+1;ae('stat','job_boss',1);const L=BTIP[J.kind];say('💬 '+n+': “'+(S.bt%2?'Today’s goal: '+goalTxt()+'. Meet it for a bonus.':J.rank>=3&&S.bt%4===0?'You’re running the floor today. I trust you.':L[Math.floor(Math.random()*L.length)])+'”');try{gcSfx('click')}catch(e){}}
function coLine(){const n=WP.co[Math.floor(Math.random()*WP.co.length)];say('🧑‍🤝‍🧑 '+n+': “'+CLINES[Math.floor(Math.random()*CLINES.length)]+'”')}
let WP=null;
const wbox=(g,w,h,d,x,y,z,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c,emissive:e||0}));m.position.set(x,y,z);g.add(m);return m};
function wlbl(g,t,x,y,z){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='rgba(20,20,20,.8)';c.fillRect(0,0,256,64);c.fillStyle='#fff';c.font='bold 28px system-ui';c.textAlign='center';c.fillText(t,128,43,240);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));s.scale.set(2.8,.7,1);s.position.set(WX+x,y,WZ+z);g.add(s)}
function buildWP(){const L=LAY[J.kind],g=new THREE.Group(),HW=RW/2,HD=RD/2,fur=[],mk={};
 wbox(g,RW,.2,RD,WX,-.1,WZ,L.fl);wbox(g,RW,.2,RD,WX,RH+.1,WZ,0x41464c);
 wbox(g,RW,RH,.25,WX,RH/2,WZ-HD-.125,L.wl);wbox(g,.25,RH,RD,WX-HW-.125,RH/2,WZ,L.wl);wbox(g,.25,RH,RD,WX+HW+.125,RH/2,WZ,L.wl);
 wbox(g,HW-1.2,RH,.25,WX-HW/2-.6,RH/2,WZ+HD+.125,L.wl);wbox(g,HW-1.2,RH,.25,WX+HW/2+.6,RH/2,WZ+HD+.125,L.wl);wbox(g,2.4,RH-2.4,.25,WX,2.4+(RH-2.4)/2,WZ+HD+.125,L.wl);
 wbox(g,2.4,.04,.9,WX,.03,WZ+HD-.3,0x5b3a21);
 for(const[w,h,d,x,z,c]of L.f){wbox(g,w,h,d,WX+x,h/2,WZ+z,c);fur.push({x:WX+x,z:WZ+z,w,d})}
 for(const[w,h,d,x,z,c]of[[1.8,.8,1,7.2,4.7,0x8b6b4a],[.8,1.7,.8,8.3,3,0x9a9ea2],[.5,.9,.5,6.1,3.9,0x6b4a2b]]){wbox(g,w,h,d,WX+x,h/2,WZ+z,c);fur.push({x:WX+x,z:WZ+z,w,d})}
 wbox(g,.35,.08,.35,WX+7.2,.84,WZ+4.7,0xb0b0b0);wlbl(g,'BREAK ROOM',BRK[0],2.4,BRK[1]);
  let hs=0;for(const ch of J.id)hs=(hs*31+ch.charCodeAt(0))>>>0;const boss={x:WX+.5,z:WZ-5.2,nm:BN[hs%8]},c1=(hs>>3)%8,c2=(hs>>6)%8===c1?(c1+1)%8:(hs>>6)%8,co=[CN[c1],CN[c2]];
  const ppl=(x,z,c)=>{standMan(g,x,z,c,{pants:0x2b2f3a},0)};ppl(boss.x,boss.z,0x14264f);fur.push({x:boss.x,z:boss.z,w:.8,d:.8});wlbl(g,'MANAGER',.5,2.3,-5.2);ppl(WX-8,WZ-1.6,0xe8821e);fur.push({x:WX-8,z:WZ-1.6,w:.8,d:.8});ppl(WX-6.9,WZ+4.6,0x2a9a3a);fur.push({x:WX-6.9,z:WZ+4.6,w:.8,d:.8});
 g.add(gcAmb());
 for(const[lx,lz]of[[-4,-2],[4,-2],[-4,2.5],[4,2.5]]){const l=new THREE.PointLight(0xc4cbd2,.22,12);l.position.set(WX+lx,3,WZ+lz);g.add(l);wbox(g,.8,.06,.8,WX+lx,RH-.03,WZ+lz,0x777e85,0x15191e)}
 wlbl(g,J.name.slice(0,22),0,2.8,-HD+.3);wlbl(g,'EXIT  \u25BC',0,2.9,HD-.3);
 [['reg',0],['prep',1],['bin',2]].forEach(([k,i])=>{wlbl(g,L.n[i],L[k][0],3.0,L[k][1])});
 const cube=(k,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.35,.35,.35),new THREE.MeshBasicMaterial({color:0xffe14d}));m.position.set(WX+x,y,WZ+z);m.visible=false;g.add(m);mk[k]=m};
 cube('reg',L.reg[0],2.3,L.reg[1]);cube('prep',L.prep[0],2.3,L.prep[1]);cube('bin',L.bin[0],2.3,L.bin[1]);L.spots.forEach((s,i)=>cube('s'+i,s[0],L.sy+1,s[1]));
 sc.add(g);WP={g,fur,mk,boss,co}}
function wblk(x,z,r){const HW=RW/2,HD=RD/2;if(x<WX-HW+.3+r||x>WX+HW-.3-r||z<WZ-HD+.3+r||z>WZ+HD-.3-r){if(!(Math.abs(x-WX)<1&&z>WZ+HD-.9&&z<WZ+HD+1.2))return true}
 if(WP)for(const f of WP.fur)if(Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)return true;return false}
function wcam(){cam.position.x=Math.max(WX-RW/2+.3,Math.min(WX+RW/2-.3,cam.position.x));cam.position.z=Math.max(WZ-RD/2+.3,Math.min(WZ+RD/2-.3,cam.position.z));cam.position.y=Math.max(.4,Math.min(RH-.3,cam.position.y))}
function enterWP(){try{gcSfx('door')}catch(e){};buildWP();WP.out={x:P.position.x,z:P.position.z,yaw:yaw};window.HIN={blk:wblk,cam:wcam,wp:1};P.position.set(WX,0,WZ+RD/2-1.8);yaw=Math.PI;pitch=0}
function leaveWP(){if(!WP)return;try{gcSfx('door')}catch(e){};const o=WP.out;window.HIN=null;P.position.set(o.x,0,o.z);yaw=o.yaw;sc.remove(WP.g);WP.g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material){if(m.material.map)m.material.map.dispose();m.material.dispose()}});WP=null;wl.style.display='none';wb.style.display='none'}
const wl=document.createElement('div');wl.style.cssText='display:none;position:fixed;left:8px;top:120px;z-index:6;max-width:230px;font-size:12px;line-height:1.4;color:#fff;background:#000a;border-radius:8px;padding:6px 8px;pointer-events:none';document.body.appendChild(wl);
const wb=document.createElement('button');wb.style.cssText='display:none;position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 198px);z-index:5;background:#1f7a4a;color:#fff;border:2px solid #fff;border-radius:9px;padding:12px 14px;font-weight:800;max-width:60vw';document.getElementById('actStack').appendChild(wb);wb.onclick=()=>wpAct();
function stPos(t,s){const L=LAY[J.kind];return s==='spot'?L.spots[t.si]:L[s]}
function wpPick(){const px=P.position.x,pz=P.position.z;if(Math.abs(px-WX)<1.6&&pz>WZ+RD/2-1.5)return{door:1};let best=null;
 for(const t of S.tasks){const q=stPos(t,t.steps[t.step][0]);if(Math.hypot(WX+q[0]-px,WZ+q[1]-pz)<SR&&(!best||t.left<best.left))best=t}
 if(!best&&WP.boss&&Math.hypot(WP.boss.x-px,WP.boss.z-pz)<SR)return{boss:1};if(!best&&Math.hypot(WX+BRK[0]-px,WZ+BRK[1]-pz)<SR)return{brk:1};return{best}}
function pickType(free){const r=J.rank,L=[];let tot=0;for(const k in TD){const D=TD[k];if(D.min>r||(D.spot&&!free.length))continue;L.push([k,D.w]);tot+=D.w}let x=Math.random()*tot;for(const[k,w]of L)if((x-=w)<=0)return k;return'serve'}
function newTask(){const L=LAY[J.kind],used=S.tasks.filter(t=>t.si!==undefined).map(t=>t.si),free=[0,1,2].filter(i=>!used.includes(i)),type=pickType(free),D=TD[type],t={type,step:0,left:D.pat,steps:D.steps(J.kind)},m=new THREE.Group();
  if(D.spot)t.si=free[Math.floor(Math.random()*free.length)];
  if(D.vis==='cust'){const q=S.tasks.filter(x=>TD[x.type].vis==='cust').length;wbox(m,.55,1,.35,0,.5,0,[0x3b6ea5,0xa5533b,0x4b8a4b,0x8a4b8a][Math.floor(Math.random()*4)]);wbox(m,.4,.4,.4,0,1.2,0,0xf0c9a0);m.position.set(WX+L.reg[0]-1.2+q*1.1,0,WZ+L.reg[1]+1.7)}
  else if(D.vis==='reg'){const q=S.tasks.filter(x=>TD[x.type].vis==='reg').length;wbox(m,.32,.22,.32,0,0,0,D.col);m.position.set(WX+L.reg[0]-.8+q*.6,1.12,WZ+L.reg[1])}
  else{const sp=L.spots[t.si];m.position.set(WX+sp[0],L.sy,WZ+sp[1]);if(D.vis==='box')wbox(m,.9,.7,.9,0,.35,0,0xb08850);else if(D.vis==='mess')wbox(m,1,.04,1,0,0,0,0x7a3b1f);else if(D.vis==='bag')wbox(m,.55,.7,.55,0,.35,0,0x22262a);else wbox(m,.7,.12,.5,0,.7,0,0x3a6ab0)}
  WP.g.add(m);t.m=m;S.tasks.push(t)}
function dropTask(t){WP.g.remove(t.m);S.tasks=S.tasks.filter(x=>x!==t);if(S.hold&&S.hold.t===t)S.hold=null}
function advance(t){t.step++;const D=TD[t.type];if(t.step>=t.steps.length){S.done++;S.tcnt[t.type]=(S.tcnt[t.type]||0)+1;if(D.big)S.big++;if(t.type==='stock')ae('stat','job_stock',1);ae('stat','job_t_'+t.type,1);const tip=Math.max(1,Math.round(PAY[J.rank]*D.tip*mul()));S.tips+=tip;dropTask(t);say('✅ '+D.done+' +$'+tip+' tip');try{gcSfx('cash')}catch(e){}}else{say('Next: '+t.steps[t.step][1]);try{gcSfx('ding')}catch(e){}}}
function wpAct(){if(!S||!WP)return false;const k=wpPick();if(k.door){end(true);return true}if(S.hold||S.brk)return true;if(k.boss){talkBoss();return true}
 if(k.brk){if(S.breaks>=BRK_MAX){say('You already used your breaks this shift');return true}S.brk={p:0};say('Taking a break\u2026');return true}
 if(!k.best){say('Nothing to do here — check your task list');return true}
 if(k.best.steps[k.best.step][0]==='prep'){S.hold={t:k.best,p:0};say('Preparing…')}else advance(k.best);return true}
function wpTick(dt){const px=P.position.x,pz=P.position.z;if((S.chat-=dt)<=0){S.chat=rnd(35,60);coLine()}
 if(S.rest>0)S.rest=Math.max(0,S.rest-dt);
 for(const t of S.tasks.slice())if((t.left-=dt*(S.rest>0?.7:1))<=0){S.missed++;dropTask(t);try{gcSfx('buzz')}catch(e){};say(TD[t.type].miss)}
 if(S.brk){if(Math.hypot(WX+BRK[0]-px,WZ+BRK[1]-pz)>SR+.8){S.brk=null;say('You stepped away \u2014 break cancelled')}else if((S.brk.p+=dt)>=BRK_T){S.brk=null;S.breaks++;S.rest=REST_T;S.tasks.forEach(t=>t.left+=10);try{gcSfx('ding')}catch(e){};try{achEvent('stat','breaks',1)}catch(e){};say('\u2615 Refreshed! Customers wait longer for a minute')}}
 if(S.hold){const q=stPos(S.hold.t,'prep');if(Math.hypot(WX+q[0]-px,WZ+q[1]-pz)>SR+.8){S.hold=null;say('You stepped away — prep cancelled')}else if((S.hold.p+=dt)>=HOLD){const t=S.hold.t;S.hold=null;advance(t)}}
 if((S.next-=dt)<=0){if(S.tasks.length<maxT()){newTask();S.next=rnd(9,15)}else S.next=3}
 const need={};for(const t of S.tasks){const s=t.steps[t.step][0];need[s==='spot'?'s'+t.si:s]=1}
 for(const k in WP.mk)WP.mk[k].visible=!!need[k];
 const lf=Math.max(0,Math.ceil(S.len-S.t));wl.innerHTML='<b>TASKS · '+Math.floor(lf/60)+':'+String(lf%60).padStart(2,'0')+' left</b><br>🎯 '+goalTxt()+'<br>'+(S.tasks.map(t=>'• '+TD[t.type].lab+': '+t.steps[t.step][1]+' ('+Math.ceil(t.left)+'s)').join('<br>')||'No tasks right now…')+(S.hold?'<br>⏳ Preparing '+Math.round(S.hold.p/HOLD*100)+'%':'')+(S.brk?'<br>☕ Break '+Math.round(S.brk.p/BRK_T*100)+'%':S.rest>0?'<br>😌 Refreshed '+Math.ceil(S.rest)+'s':'')+'<br><span style="opacity:.7">Clock out: door + E</span>';wl.style.display='block';
 const k=wpPick(),lab=k.door?'🚪 CLOCK OUT · E':k.best?'✋ '+k.best.steps[k.best.step][1]+' · E':k.boss?'💬 TALK TO '+WP.boss.nm.toUpperCase()+' · E':k.brk?(S.breaks>=BRK_MAX?'':'☕ TAKE A BREAK · E ('+(BRK_MAX-S.breaks)+' left)'):'';wb.style.display=lab?'block':'none';if(lab)wb.textContent=lab}
// ---------- clock ----------
setInterval(()=>{const n=performance.now(),dt=Math.min(1,(n-T0)/1000);T0=n;
 try{if(key()!==curKey)load();if(typeof paused==='undefined'||paused)return;
  // v120: all off-map rooms are far south-west; if the game still thinks you are inside one while you are outside, clear it so jobs and shops work again
  if(window.HIN&&!(P.position.x<-29000&&P.position.z<-29000)){window._sth=(window._sth||0)+1;if(window._sth>=3){window.HIN=null;window._sth=0}}else window._sth=0;
  if(S&&J){S.t+=dt;
   if(!WP){S=null;TK=null;showTask();banner('LEFT WORK EARLY','You walked off the job — no pay for that shift',4500)}
   else if(!isOpen(KIND[J.bk][1]))end(true);
   else{wpTick(dt);if(S&&S.t>=S.len)end(false)}}
  hud();
  let t='';if(!S&&!drv&&!over&&!window.HIN&&pop.style.display!=='flex'){const p=nearBiz(7);if(p){const k=['groc','conv','fuel'].includes(p.bk)?'Y':'E',mine=J&&J.id===String(p.hid);t=(mine?'💼 WORK':'💼 JOBS')+(mine&&!isOpen(KIND[p.bk][1])?' (closed)':'')+' · '+k}}
  jb.style.display=t?'block':'none';if(t)jb.textContent=t;
  if(pop.style.display==='flex'&&!S&&(tab==='me'||!J)&&(++rc%4===0))render()}catch(e){}},250);
addEventListener('pagehide',save);
load();
})();
;
