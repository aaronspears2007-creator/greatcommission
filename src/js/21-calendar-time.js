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
window.gcChurchMul=function(){const T=today();return Math.min(1.8,topBoost(T.h)*(T.wd===0?1.15:1))};
window.gcChurchNote=function(){const T=today(),m=window.gcChurchMul();if(m<=1.001)return'';const h=T.h.slice().sort((a,b)=>b.b-a.b)[0];return h&&h.b>1?h.i+' '+h.n+' \u2014 extra people came':'Real Sunday \u2014 a few extra people came'};
window.gcRewardMul=function(){const T=today();return T.h.length?1.25:(T.wd===1?1.1:1)};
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
 if(cm>1.001)bon.push('Church turnout +'+Math.round((cm-1)*100)+'%');if(rm>1.001)bon.push('Job pay +'+Math.round((rm-1)*100)+'%'+(T.h.length?' (holiday pay)':' (Monday bonus)'));if(am<.999)bon.push('More people home to answer the door');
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
