import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { SCHED, PASS, FACTS } from "./plan.js";
import { GAME_START, GAME_DAYS, GAMES, gameIcon, resText, localResult, initGames, openGame, closeGame, gameOpen, gameKey, groupsTap, groupsAct, miniCell, miniNav, triviaAnswer, timelineTap, timelineCheck } from "./games.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, setDoc, addDoc, getDoc, deleteDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC3u7yWEzF8nW-iGXPxpjjfq1X4lMJiJ2w",
  authDomain: "wdw-trip-27.firebaseapp.com",
  projectId: "wdw-trip-27",
  storageBucket: "wdw-trip-27.firebasestorage.app",
  messagingSenderId: "557638266750",
  appId: "1:557638266750:web:d7a6ed38cb8a4e3a550d2f"
};

const PARKS=[["MK","Magic Kingdom"],["EP","EPCOT"],["HS","Hollywood Studios"],["AK","Animal Kingdom"]];
const PN=Object.fromEntries(PARKS);
const SHORT={MK:"MK",EP:"EPCOT",HS:"STUDIOS",AK:"ANIMAL K."};
const RAW={
MK:"Space Mountain|Big Thunder Mountain Railroad|Seven Dwarfs Mine Train|TRON Lightcycle / Run|Tiana's Bayou Adventure|Pirates of the Caribbean|Haunted Mansion|Jungle Cruise|Peter Pan's Flight|\"it's a small world\"|Buzz Lightyear's Space Ranger Spin|The Many Adventures of Winnie the Pooh|Under the Sea ~ Journey of The Little Mermaid|Dumbo the Flying Elephant|Mad Tea Party|The Barnstormer|Astro Orbiter|Tomorrowland Speedway|Tomorrowland Transit Authority PeopleMover|Prince Charming Regal Carrousel|The Magic Carpets of Aladdin|Walt Disney World Railroad|Mickey's PhilharMagic|Monsters, Inc. Laugh Floor|Walt Disney's Carousel of Progress|The Hall of Presidents|Walt Disney's Enchanted Tiki Room|Country Bear Musical Jamboree|Swiss Family Treehouse|Enchanted Tales with Belle|Happily Ever After (fireworks)|Disney Festival of Fantasy Parade|Mickey's Magical Friendship Faire",
EP:"Guardians of the Galaxy: Cosmic Rewind|Test Track|Frozen Ever After|Remy's Ratatouille Adventure|Soarin'|Mission: SPACE|Spaceship Earth|Living with the Land|The Seas with Nemo & Friends|Turtle Talk with Crush|Journey into Imagination with Figment|Gran Fiesta Tour Starring The Three Caballeros|Journey of Water, Inspired by Moana|The American Adventure|Canada Far and Wide|Reflections of China|Beauty and the Beast Sing-Along|Disney and Pixar Short Film Festival|Luminous The Symphony of Us (fireworks)",
HS:"Star Wars: Rise of the Resistance|Millennium Falcon: Smugglers Run|Slinky Dog Dash|Toy Story Mania!|Alien Swirling Saucers|Mickey & Minnie's Runaway Railway|The Twilight Zone Tower of Terror|Rock 'n' Roller Coaster|Star Tours – The Adventures Continue|Indiana Jones Epic Stunt Spectacular|Beauty and the Beast – Live on Stage|Frozen Sing-Along Celebration|The Little Mermaid – A Musical Adventure|Fantasmic!|Wonderful World of Animation|Vacation Fun at Mickey Shorts Theater",
AK:"Avatar Flight of Passage|Na'vi River Journey|Expedition Everest|Kilimanjaro Safaris|Kali River Rapids|Festival of the Lion King|Finding Nemo: The Big Blue... and Beyond!|Feathered Friends in Flight!|Zootopia: Better Zoogether!|Gorilla Falls Exploration Trail|Maharajah Jungle Trek|Wildlife Express Train|Discovery Island Trails"
};
// LANDS · every attraction's land, for the stamp collections: [name, glyph, ink colour, [attractions]]
const LANDS={
MK:[["Main Street, U.S.A.","castle","#b23a3a",["Walt Disney World Railroad","Happily Ever After (fireworks)","Disney Festival of Fantasy Parade","Mickey's Magical Friendship Faire"]],
 ["Adventureland","palm","#2f7d4f",["Pirates of the Caribbean","Jungle Cruise","The Magic Carpets of Aladdin","Walt Disney's Enchanted Tiki Room","Swiss Family Treehouse"]],
 ["Frontierland","mesa","#b5652b",["Big Thunder Mountain Railroad","Tiana's Bayou Adventure","Country Bear Musical Jamboree"]],
 ["Liberty Square","bell","#3b5f97",["Haunted Mansion","The Hall of Presidents"]],
 ["Fantasyland","crown","#8a4f9e",["Seven Dwarfs Mine Train","Peter Pan's Flight","\"it's a small world\"","The Many Adventures of Winnie the Pooh","Under the Sea ~ Journey of The Little Mermaid","Dumbo the Flying Elephant","Mad Tea Party","The Barnstormer","Prince Charming Regal Carrousel","Mickey's PhilharMagic","Enchanted Tales with Belle"]],
 ["Tomorrowland","rocket","#2a7f8f",["Space Mountain","TRON Lightcycle / Run","Buzz Lightyear's Space Ranger Spin","Astro Orbiter","Tomorrowland Speedway","Tomorrowland Transit Authority PeopleMover","Monsters, Inc. Laugh Floor","Walt Disney's Carousel of Progress"]]],
EP:[["World Celebration","sphere","#3b5f97",["Spaceship Earth","Journey into Imagination with Figment","Disney and Pixar Short Film Festival"]],
 ["World Discovery","planet","#8a4f9e",["Guardians of the Galaxy: Cosmic Rewind","Test Track","Mission: SPACE"]],
 ["World Nature","leaf","#2f7d4f",["Soarin'","Living with the Land","The Seas with Nemo & Friends","Turtle Talk with Crush","Journey of Water, Inspired by Moana"]],
 ["World Showcase","globe","#b23a3a",["Frozen Ever After","Remy's Ratatouille Adventure","Gran Fiesta Tour Starring The Three Caballeros","The American Adventure","Canada Far and Wide","Reflections of China","Beauty and the Beast Sing-Along","Luminous The Symphony of Us (fireworks)"]]],
HS:[["Star Wars","star","#4a5a8a",["Star Wars: Rise of the Resistance","Millennium Falcon: Smugglers Run","Star Tours – The Adventures Continue"]],
 ["Toy Story Land","block","#c9852a",["Slinky Dog Dash","Toy Story Mania!","Alien Swirling Saucers"]],
 ["Hollywood Boulevard","clapper","#b23a3a",["Mickey & Minnie's Runaway Railway","Wonderful World of Animation","Indiana Jones Epic Stunt Spectacular","Frozen Sing-Along Celebration","The Little Mermaid – A Musical Adventure","Vacation Fun at Mickey Shorts Theater"]],
 ["Sunset Boulevard","sun","#b5652b",["The Twilight Zone Tower of Terror","Rock 'n' Roller Coaster","Beauty and the Beast – Live on Stage","Fantasmic!"]]],
AK:[["Pandora – The World of Avatar","float","#2a7f8f",["Avatar Flight of Passage","Na'vi River Journey"]],
 ["Asia","peaks","#b23a3a",["Expedition Everest","Kali River Rapids","Maharajah Jungle Trek","Feathered Friends in Flight!","Finding Nemo: The Big Blue... and Beyond!"]],
 ["Africa","acacia","#c9852a",["Kilimanjaro Safaris","Festival of the Lion King","Gorilla Falls Exploration Trail","Wildlife Express Train"]],
 ["Discovery Island","tree","#2f7d4f",["Zootopia: Better Zoogether!","Discovery Island Trails"]]]};
const TIERS=[["S","Peak Magic"],["A","Elite Aura"],["B","Classic"],["C","Only if there's no line"],["D","NOT happily ever after"]];
const TN=Object.fromEntries(TIERS);
const SCORE={S:5,A:4,B:3,C:2,D:1};
const PERIODS=[["m","Morning"],["a","Afternoon"],["n","Night"]];
const PERN=Object.fromEntries(PERIODS),PERI={m:0,a:1,n:2};
// trip: Mon Jan 4 to Fri Jan 8, 2027 (Eastern time)
const TRIP=["2027-01-04","2027-01-05","2027-01-06","2027-01-07","2027-01-08"];
const UNLOCK=Date.UTC(2027,0,9,5,0,0); // awards: 12:00 am Eastern, Sat Jan 9 2027

const slug=s=>s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]+/g,"");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const fmt1=n=>(Math.round(n*10)/10).toFixed(1);
const tierFor=avg=>TIERS[5-Math.round(avg)][0];
const pc=p=>`var(--p${p})`;
const BASE=[];
for(const [p] of PARKS)for(const n of RAW[p].split("|"))BASE.push({id:p+"-"+slug(n),name:n,park:p});
// snacks and restaurants: logged and ranked like rides, kept out of the ride stats
const SNACKS={
MK:"Dole Whip|Cheshire Cat Tail|LeFou's Brew|Gaston's Cinnamon Roll|Mickey Pretzel|Churro|Mickey Premium Ice Cream Bar|Turkey Leg|Corn Dog Nuggets|Sleepy Hollow Waffle Sandwich|Cream Cheese Pretzel|Popcorn",
EP:"School Bread|Les Halles Croissant|Grey Goose Orange Slush|Frozen Margarita|Fish & Chips|Ice Cream Macaron|Kakigori|Karamell-Küche Caramel Corn|Bavarian Pretzel|Funnel Cake",
HS:"Ronto Wrap|Blue Milk|Green Milk|Kat Saka's Kettle Corn|Lunch Box Tart|Totchos|PB&J Milkshake",
AK:"Pongu Lumpia|Night Blossom|Mickey Pretzel|Churro"};
const DINE={
MK:"Be Our Guest Restaurant|Cinderella's Royal Table|The Crystal Palace|Liberty Tree Tavern|The Plaza Restaurant|Tony's Town Square Restaurant|Jungle Navigation Co. Skipper Canteen|The Diamond Horseshoe|Cosmic Ray's Starlight Café|Pecos Bill Tall Tale Inn and Cafe|Columbia Harbour House|Pinocchio Village Haus|Casey's Corner|Gaston's Tavern|Sleepy Hollow|Main Street Bakery|The Lunching Pad|Tortuga Tavern",
EP:"Space 220 Restaurant|Le Cellier Steakhouse|Via Napoli Ristorante e Pizzeria|Teppan Edo|Shiki-Sai: Sushi Izakaya|Akershus Royal Banquet Hall|San Angel Inn Restaurante|The Garden Grill|Biergarten Restaurant|Rose & Crown Dining Room|Spice Road Table|Chefs de France|Monsieur Paul|Takumi-Tei|Tutto Italia Ristorante|Nine Dragons Restaurant|Regal Eagle Smokehouse|Sunshine Seasons|Connections Eatery|La Cantina de San Angel|Katsura Grill|Yorkshire County Fish Shop|Tangierine Café|Lotus Blossom Café|Sommerfest|La Crêperie de Paris",
HS:"Sci-Fi Dine-In Theater Restaurant|50's Prime Time Café|The Hollywood Brown Derby|Mama Melrose's Ristorante Italiano|Hollywood & Vine|Roundup Rodeo BBQ|Docking Bay 7 Food and Cargo|Oga's Cantina|Ronto Roasters|Woody's Lunch Box|ABC Commissary|Backlot Express|Rosie's All-American Café",
AK:"Tiffins|Yak & Yeti Restaurant|Tusker House Restaurant|Rainforest Cafe|Satu'li Canteen|Flame Tree Barbecue|Pizzafari|Restaurantosaurus|Harambe Market|Yak & Yeti Local Food Cafes|Nomad Lounge"};
// each ride's land, by id (rides the family added themselves go under "More" for their park)
const LAND_OF={};for(const [p] of PARKS)LANDS[p].forEach((l,i)=>{for(const n of l[3])LAND_OF[p+"-"+slug(n)]=i});
const EATS=[];
for(const [p] of PARKS){for(const n of SNACKS[p].split("|"))EATS.push({id:p+"-s-"+slug(n),name:n,park:p,kind:"snack"});for(const n of DINE[p].split("|"))EATS.push({id:p+"-d-"+slug(n),name:n,park:p,kind:"dine"})}
const KINDS=[["ride","Rides"],["snack","Snacks"],["dine","Restaurants"]];
// words that change with what you're logging
const KW={ride:{one:"ride",cap:"Ride",verb:"ranked",q:"Search rides, shows, fireworks…",with:"Rode with",again:"Ride",add:"Ride or show name"},
  snack:{one:"snack",cap:"Snack",verb:"tried",q:"Search snacks…",with:"Shared with",again:"Snack",add:"Snack name"},
  dine:{one:"restaurant",cap:"Place",verb:"tried",q:"Search restaurants…",with:"Ate with",again:"Visit",add:"Restaurant name"}};
const kindOf=r=>r&&r.kind||"ride";
const $=id=>document.getElementById(id);
const LS={get(k){try{return localStorage.getItem("wdw27."+k)}catch(e){return null}},set(k,v){try{localStorage.setItem("wdw27."+k,v)}catch(e){}}};

// Eastern-time dates
const ETF=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"});
function et(ts){const o={};for(const p of ETF.formatToParts(new Date(ts)))o[p.type]=p.value;return{key:`${o.year}-${o.month}-${o.day}`,h:+o.hour%24}}
const dayKey=ts=>et(ts).key;
const keyDate=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(Date.UTC(y,m-1,d,12))};
const keyLabel=(k,o)=>keyDate(k).toLocaleDateString("en-US",Object.assign({timeZone:"UTC"},o));
const daysBetween=(a,b)=>Math.round((keyDate(b)-keyDate(a))/864e5);
const ETM=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const etMin=ts=>{const o={};for(const p of ETM.formatToParts(new Date(ts)))o[p.type]=+p.value;return (o.hour%24)*60+o.minute};
const hm=t=>{const [h,m]=t.split(":").map(Number);return h*60+m};
const t12=t=>{const [h,m]=t.split(":").map(Number);return `${(h+11)%12+1}:${pad(m)}`}; // no AM/PM: the day makes it obvious
const nowPeriod=()=>{const h=et(Date.now()).h;return h<12?"m":h<17?"a":"n"};
function dayWord(k){const t=dayKey(Date.now()),d=daysBetween(k,t);return d===0?"Today":d===1?"Yesterday":keyLabel(k,{weekday:"short",month:"short",day:"numeric"}).replace(",","")}
function ago(ts){const m=Math.round((Date.now()-ts)/6e4);if(m<1)return "just now";if(m<60)return m+" min ago";const h=Math.round(m/60);if(h<24)return h+" hr ago";return dayWord(dayKey(ts))}

// family key: from the private link, remembered on this phone
const qs=new URLSearchParams(location.search);
let fam=(qs.get("f")||LS.get("fam")||"").replace(/[^a-z0-9]/gi,"").slice(0,40);
if(fam)LS.set("fam",fam);

let fs=null,myId=LS.get("me")||null,loaded=false;
let people=[],custom=[],photos=[];
let photoDay=null,pending=null,viewId=null;
let parkManual=false,myPending=false,offline=false;const unsent=new Set(),justSent=new Set();
let logKind="ride",famKind="ride";
// USAGE · each phone counts the Firebase reads and writes it makes today, and reports them with saves it is making anyway.
// The panel (turned on per phone by tapping the footer five times) adds them up against the free plan's daily limits, which reset at midnight Pacific
const FREE={r:50000,w:20000,d:20000};
const ptDay=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles"}).format(new Date(Date.now()));
const DEV=LS.get("dev")||(()=>{const d=Math.random().toString(36).slice(2,8);LS.set("dev",d);return d})();
let use=(()=>{try{const u=JSON.parse(LS.get("use")||"null");if(u&&u.day===ptDay())return u}catch(e){}return{day:ptDay(),r:0,w:0,d:0}})();
let useSent=+LS.get("useSent")||0;const live={},sizes={};
function count(k,n){if(!n)return;const t=ptDay();if(use.day!==t)use={day:t,r:0,w:0,d:0};use[k]+=n;LS.set("use",JSON.stringify(use))}
// a listener's server answer: what changed, or everything when it had been away more than 30 minutes (Firebase charges a full re-read then)
function tally(name,s){sizes[name]=s.size;const was=live[name];live[name]=!s.metadata.fromCache;if(s.metadata.fromCache)return;
  const away=Date.now()-(+LS.get("seen")||0)>30*60e3;
  count("r",!was&&away?Math.max(1,s.size):s.docChanges().filter(c=>!c.doc.metadata.hasPendingWrites).length);
  LS.set("seen",String(Date.now()))}
setInterval(()=>{if(!document.hidden&&!offline&&Object.values(live).some(Boolean))LS.set("seen",String(Date.now()))},60e3);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){if(!offline&&Object.values(live).some(Boolean))LS.set("seen",String(Date.now()));
    // report at most once an hour from the background, and only if this phone did something since
    if(fs&&myId&&myName()&&Date.now()-useSent>60*60e3&&(use.r||use.w))save({});return}
  if(fs&&Date.now()-(+LS.get("seen")||0)>30*60e3)count("r",Object.values(sizes).reduce((a,b)=>a+Math.max(1,b),0))});
let page=0,park="MK",famPark="ALL",famSel="avg",lbTier=null,recAll=false,lbAll=false,justLogged=null;
let planDay=null,factI=Math.floor(Math.random()*FACTS.length);
let openId=null,openLog=null,pickT=null,pickP="a",pickW=[];
const SKINS=[["blue","Blue","#0c2a55"],["cream","Cream","#ece4d3"],["pink","Pink","#DEB9B1"],["wine","Bella Notte","#4b1a22"]];
let skin=SKINS.some(x=>x[0]===LS.get("skin"))?LS.get("skin"):"blue";

const rides=()=>BASE.concat(custom.filter(c=>kindOf(c)==="ride"));
const items=()=>BASE.concat(EATS,custom);
const ofKind=k=>items().filter(r=>kindOf(r)===k);
const rideById=id=>rides().find(r=>r.id===id);
const itemById=id=>items().find(r=>r.id===id);
const meDoc=()=>people.find(p=>p.id===myId);
const nameOf=p=>(p&&p.name&&String(p.name).trim().slice(0,30))||"Someone";
const myName=()=>{const m=meDoc();return m&&m.name?nameOf(m):""};
const tierOf=v=>v&&v.t&&SCORE[v.t]?v.t:null;
const tiersOf=p=>(p&&p.tiers)||{};
const myTiers=()=>tiersOf(meDoc());
const named=()=>people.filter(p=>p.name);
const others=()=>named().filter(p=>p.id!==myId);
const personById=id=>people.find(p=>p.id===id);
const initial=p=>(nameOf(p).match(/[A-Za-z0-9]/)||["?"])[0].toUpperCase();
const joinN=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" & "+a[a.length-1];
const ring=(t,c="")=>t?`<span class="ring t-${t}${c?" "+c:""}" aria-hidden="true"><i></i></span>`:`<span class="ring none${c?" "+c:""}" aria-hidden="true"></span>`;
// a person's logs: {id,r,t,at,p,w,n}, newest first
function logsOf(p){
  const L=(p&&p.logs)||{},out=[];
  for(const id in L){const v=L[id];if(!v||!v.r||!SCORE[v.t]||!itemById(v.r))continue;const k=dayKey(+v.at||0);out.push({id,r:v.r,t:v.t,at:+v.at||0,k,p:PERN[v.p]?v.p:"a",w:Array.isArray(v.w)?v.w:[],n:String(v.n||"").slice(0,80)})}
  return out.sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:(PERI[b.p]-PERI[a.p])||b.at-a.at);
}
const myLogs=()=>logsOf(meDoc());
// photo of the day: one per person per trip day, doc id = person_day
const photoId=(pid,day)=>pid+"_"+day;
const photoOf=(pid,day)=>photos.find(x=>x.by===pid&&x.day===day);
const dayShort=k=>keyLabel(k,{weekday:"short"})+" · "+keyLabel(k,{month:"short",day:"numeric"});

function toast(m,undo){const t=$("toast"),u=$("toastU");$("toastT").textContent=m;u.hidden=!undo;u.onclick=undo?()=>{t.classList.remove("on");undo()}:null;
  t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),undo?5000:2200)}
function note(m){$("note").textContent=m||""}

function famAverage(){
  const acc={};
  for(const p of named()){const t=tiersOf(p);for(const id in t){const k=tierOf(t[id]);if(!k||!itemById(id))continue;(acc[id]=acc[id]||[]).push(SCORE[k])}}
  const out={};
  for(const id in acc){const a=acc[id],avg=a.reduce((s,x)=>s+x,0)/a.length;out[id]={t:tierFor(avg),avg,n:a.length}}
  return out;
}

// colours: This trip + Log take the chosen colour, Family takes the other one
const pages=()=>[$("pTrip"),$("pFood"),$("pLog"),$("pStamps"),$("pFam")];
function applySkins(){
  for(const el of pages())el.dataset.skin=skin;
  syncRoot();syncHero();
  document.querySelectorAll("[data-ctl]").forEach(c=>{const k=c.closest("[data-skin]").dataset.skin;c.innerHTML=`<div class="sw" role="group" aria-label="Colour">${SKINS.map(([v,n,bg])=>`<button type="button" data-sk="${v}" aria-pressed="${k===v}" aria-label="${n}" title="${n}"><i style="--s:${bg}"></i></button>`).join("")}</div>`});
}
function syncRoot(){const k=pages()[page].dataset.skin||skin;document.documentElement.dataset.skin=k;$("themeColor").setAttribute("content",(SKINS.find(x=>x[0]===k)||SKINS[0])[2])}
const topRow=t=>`<div class="topr"><div class="brand">✦ WDW TRIP '27 <span>· ${t}</span></div><div data-ctl></div></div>`;

// MY RANK · the trip plan: what's on now and next, and each day in full
const PLAN_DAYS=Object.keys(SCHED);
const autoDay=()=>{const t=dayKey(Date.now());return PLAN_DAYS.includes(t)?t:PLAN_DAYS[0]};
const curIdx=(items,isToday)=>{let c=-1;if(isToday){const n=etMin(Date.now());items.forEach((x,i)=>{if(hm(x[0])<=n)c=i})}return c};
const tmTxt=t=>t12(t).replace(/<\/?small>/g," ").trim();
// the small card on My Rank: where the plan is right now; tap it for the whole day
function renderPlan(){
  const today=dayKey(Date.now());
  if(today>PLAN_DAYS[PLAN_DAYS.length-1])return `<div id="plan"></div>`;
  const day=autoDay(),isToday=day===today,items=SCHED[day].items,cur=curIdx(items,isToday);
  let lab,a,b;
  if(!isToday){lab="First up · "+keyLabel(day,{weekday:"short",month:"short",day:"numeric"});a=items[0];b=items[1]&&["Then "+tmTxt(items[1][0]),items[1][1]]}
  else if(cur<0){lab="Up first today";a=items[0];b=items[1]&&["Then "+tmTxt(items[1][0]),items[1][1]]}
  else{lab="Now";a=items[cur];const nx=items[cur+1],tm=PLAN_DAYS[PLAN_DAYS.indexOf(day)+1];
    b=nx?["Next "+tmTxt(nx[0]),nx[1]]:tm&&SCHED[tm].items.length?["Tomorrow "+tmTxt(SCHED[tm].items[0][0]),SCHED[tm].items[0][1]]:["That's the trip","✦"]}
  return `<button type="button" class="pnow soft press" id="plan" data-plan aria-label="Open the trip plan"><span class="lbl">${esc(lab)}</span><span class="pa"><span class="tm">${t12(a[0])}</span><b>${esc(a[1])}</b></span>${b?`<small>${esc(b[0])} · ${esc(b[1])}</small>`:""}<span class="chev" aria-hidden="true">›</span></button>`;
}
// the plan sheet: one whole day, with the other days a tap away
function renderPlanSheet(){
  const today=dayKey(Date.now()),day=planDay||autoDay(),isToday=day===today,D=SCHED[day],items=D.items,cur=curIdx(items,isToday);
  $("plT").textContent=isToday?"Today":keyLabel(day,{weekday:"long"});
  $("plS").textContent=keyLabel(day,{weekday:"short",month:"short",day:"numeric"})+(D.pass?" · "+PASS[D.pass]:"");
  $("plDays").innerHTML=`<span class="sp" id="plSp"></span>`+PLAN_DAYS.map(k=>`<button type="button" data-pd="${k}" aria-pressed="${k===day}" aria-label="${esc(keyLabel(k,{weekday:"long",month:"short",day:"numeric"}))}"${k===today?' class="td"':""}><i>${+k.slice(8)}</i><small>${esc(keyLabel(k,{weekday:"short"}))}</small></button>`).join("");
  const tip=$("plTip"),nb=items.length;
  tip.textContent=isToday?(cur<0?"Today · starts "+tmTxt(items[0][0]):cur===nb-1?"Today · last stop":"Today · stop "+(cur+1)+" of "+nb):day===PLAN_DAYS[0]?"First day · "+nb+" stops":day===PLAN_DAYS[PLAN_DAYS.length-1]?"Last day · "+nb+" stops":nb+" stops";
  requestAnimationFrame(()=>{const box=$("plDays"),btn=box.querySelector(`[data-pd="${day}"]`);if(!btn)return;const x=btn.offsetLeft+btn.offsetWidth/2;
    $("plSp").style.width=Math.max(0,x-20)+"px";tip.style.transform=`translateX(${Math.max(0,Math.min(x-20,box.offsetWidth-tip.offsetWidth))}px)`});
  $("plList").innerHTML=items.map(([t,w,n,list],i)=>{const st=isToday?(i<cur?"past":i===cur?"now":i===cur+1?"next":""):"";
    return `<li class="${st}"${st==="now"?' id="plNow"':""}><span class="tm">${t12(t)}</span><span class="pw"><b>${esc(w)}</b>${st==="now"?`<em>Now</em>`:st==="next"?`<em>Next</em>`:""}${n?`<small>${esc(n)}</small>`:""}${list?`<span class="rl">${list.map(r=>`<span>${esc(r)}</span>`).join("")}</span>`:""}</span></li>`}).join("");
}
function openPlan(){planDay=null;renderPlanSheet();$("planSheet").hidden=false;$("planSheet").querySelector(".sh").focus();const L=$("plList"),n=$("plNow");L.scrollTop=n?Math.max(0,n.offsetTop-L.offsetTop-80):0}
function closePlan(){$("planSheet").hidden=true}
// MY RANK · the latest from everyone else, or the awards once they open
function renderNow(){
  if(Date.now()>=UNLOCK)return `<button type="button" class="awnow" data-go="4"><span class="lbl">Trip awards</span><b>The results are in ✦</b><small>See who won on Family Ranks →</small></button>`;
  return "";
  const ev=[];return `<h2 class="h"><span>Family right now</span></h2><ul class="feed">${ev.map(e=>{const r=rideById(e.r);return `<li><button type="button" data-r="${esc(r.id)}">${ring(e.t,"sm")}<p><b style="font-weight:600">${esc(nameOf(e.p))}</b> ${e.log?"logged":"ranked"} ${esc(r.name)}<br><small>${esc(TN[e.t])} · ${e.at?esc(ago(e.at)):"earlier"}</small></p></button></li>`}).join("")}</ul>
  <button type="button" class="more" data-go="4">Everything on Family Ranks →</button>`;
}
const factHTML=()=>`<button type="button" class="fact soft press" id="fact" aria-label="Fun fact, tap for another"><span class="fs" aria-hidden="true">✦</span><span id="factT" aria-live="polite">${esc(FACTS[factI])}</span></button>`;
function nextFact(){factI=(factI+1)%FACTS.length;const el=$("factT");if(!el)return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.textContent=FACTS[factI];return}
  el.classList.add("out");setTimeout(()=>{el.textContent=FACTS[factI];el.classList.remove("out")},260)}
let factT=setInterval(nextFact,15000);

/* header art: one of five paintings, picked at random each time the app opens (never the same twice in a row) */
// header art: each colour has its own character
const HERO_ART={blue:"mickey",cream:"pinocchio",pink:"aurora",wine:"lady"};
const heroSrc=()=>`hero-${HERO_ART[pages()[0].dataset.skin||skin]||"mickey"}.webp?v=1`;
function syncHero(){const im=document.querySelector("#pTrip .hero-art img");if(!im)return;const v=heroSrc();if(im.getAttribute("src")!==v){im.closest(".hero").classList.remove("noart");im.setAttribute("src",v)}}
const partOfDay=()=>{const h=new Date(Date.now()).getHours();return h<5?"evening":h<12?"morning":h<18?"afternoon":"evening"};
const greetHTML=name=>`Good ${partOfDay()},<br>${name?esc(name):"friend"}.`;
function heroHTML(today,ti,name){
  const md=k=>keyLabel(k,{month:"short",day:"numeric"});
  const lab=ti>=0?`Day ${ti+1} of ${TRIP.length} · ${md(today)}`:`Trip · ${md(TRIP[0])} – ${md(TRIP[TRIP.length-1])}`;
  return `<header class="hero"><div class="hero-art" aria-hidden="true"><img src="${heroSrc()}" alt="" decoding="async" onerror="this.closest('.hero').classList.add('noart')"></div>
  <button type="button" class="hero-t" id="nameBtn" aria-label="${name?"Change your name":"Add your name"}"><span class="lab">${esc(lab)}</span><h1 class="h hd" id="heroG">${greetHTML(name)}</h1></button></header>`;
}
// MICROGRAPHICS · small drawn marks with mono labels and one gold accent
const GF='style="fill:var(--gold)"',INK='fill="currentColor"';
const mgT=lines=>`<div class="mgt">${lines.map((l,i)=>i===lines.length-1&&lines.length>1?`<span class="mgl">${l}</span>`:`<span>${l}</span>`).join("")}</div>`;
const mg=(svg,lines,cls="")=>`<div class="mg${cls?" "+cls:""}">${svg}${mgT(lines)}</div>`;
const T=(x,y,t,o="")=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="600" ${o}>${t}</text>`;
function mgSpread(c){const top=Math.max(...c),m=Math.max(1,top),acc=c.indexOf(top);
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${c.map((v,i)=>{const h=v?14+62*v/m:8;return `<rect x="${11.5+i*17}" y="${(86-h).toFixed(1)}" width="11" height="${h.toFixed(1)}" rx="5.5" ${i===acc&&top?GF:INK} opacity="${v?1:.22}"/>`}).join("")}</svg>`}
function mgTarget(pct){return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="10" opacity=".22"/><circle cx="50" cy="50" r="31" fill="none" stroke="currentColor" stroke-width="10" opacity=".5"/><circle cx="50" cy="50" r="22" ${GF}/>${T(50,55.5,pct+"%",'font-size="15" style="fill:var(--ongold)"')}</svg>`}
function mgPodium(){return `<svg viewBox="0 0 100 100" aria-hidden="true">${[[12,40,"2"],[38,60,"1"],[64,28,"3"]].map(([x,h,n])=>`<rect x="${x}" y="${84-h}" width="24" height="${h}" rx="3" ${n==="1"?GF:INK}/>${T(x+12,84-h+15,n,`font-size="12" style="fill:${n==="1"?"var(--ongold)":"var(--bg)"}"`)}`).join("")}<line x1="6" y1="85" x2="94" y2="85" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`}
function podiumHTML(top){
  return `<div class="mg mgpod">${mgPodium()}<div class="mgt">${top.slice(0,3).map((o,i)=>`<button type="button" class="mgr${i?" mgl":""}" data-r="${esc(o.r.id)}">${i+1} · ${esc(o.r.name)}${i?"":`<small>${fmt1(o.avg)} avg · ${esc(TN[tierFor(o.avg)])}</small>`}</button>`).join("")}</div></div>`}
// one dot per person on the D–S scale, gold = the family average
function famSpreadHTML(id){
  const v=named().map(p=>tierOf(tiersOf(p)[id])).filter(Boolean);if(v.length<2)return "";
  const sc=v.map(t=>SCORE[t]),avg=sc.reduce((a,b)=>a+b,0)/sc.length,lo=Math.min(...sc),hi=Math.max(...sc),X=n=>12+(n-1)*19;
  let s=`<line x1="8" y1="58" x2="92" y2="58" stroke="currentColor" stroke-width="2" opacity=".45"/>`;
  if(hi>lo)s+=`<rect x="${X(lo)}" y="54" width="${X(hi)-X(lo)}" height="8" rx="4" ${GF} opacity=".35"/>`;
  for(let n=1;n<=5;n++){const k=v.filter(t=>SCORE[t]===n).length,x=X(n);
    s+=`<line x1="${x}" y1="53" x2="${x}" y2="63" stroke="currentColor" stroke-width="2"/>${T(x,79,"DCBAS"[n-1],'font-size="10" fill="currentColor" opacity=".7"')}`;
    for(let j=0;j<k;j++){const two=k>4,cx=two?x+(j%2?4.4:-4.4):x,cy=46-(two?Math.floor(j/2):j)*9;s+=`<circle cx="${cx}" cy="${cy}" r="3.9" ${INK}/>`}}
  s+=`<circle cx="${X(avg).toFixed(1)}" cy="58" r="6" ${GF}/>`;
  const d=hi-lo;
  return mg(`<svg viewBox="0 0 100 86" aria-hidden="true">${s}</svg>`,["The family",`avg ${fmt1(avg)} · ${tierFor(avg)}`,d?`spread ${d} tier${d>1?"s":""}`:`${v.length} agree`],"mgfam");
}
// the week as a line of stops: done days filled, today gold, later days open
const PSHORT={MK:"Magic Kingdom",EP:"EPCOT",HS:"Studios",AK:"Animal Kingdom"};
const dayParks=k=>{const d=SCHED[k],out=[];if(d)for(const it of d.items){const p=parkOf(it[1]);if(p&&!out.includes(p))out.push(p)}return out};
function routeHTML(today,ti){
  const W=["M","T","W","T","F"];let s=`<line x1="12" y1="31" x2="138" y2="31" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3" opacity=".55"/>`;
  TRIP.forEach((k,i)=>{const x=12+i*31.5,done=today>k,now=k===today,pk=dayParks(k);
    s+=T(x,13,esc(keyLabel(k,{weekday:"narrow"})||W[i]),'font-size="10" fill="currentColor" opacity=".75"');
    s+=now?`<circle cx="${x}" cy="31" r="8" ${GF}/>`:done?`<circle cx="${x}" cy="31" r="5" ${INK}/>`:`<circle cx="${x}" cy="31" r="5" style="fill:var(--bg)" stroke="currentColor" stroke-width="2"/>`;
    s+=T(x,54,pk.join("·"),'font-size="'+(pk.length>1?7.5:9)+'" fill="currentColor" opacity=".65"')});
  let L;
  if(ti>=0){const pk=dayParks(today);L=["Today",esc(pk.length>1?pk.map(p=>PSHORT[p]).join(" + "):pk.length?PN[pk[0]]:"Rest day"),"Tap for today's plan"]}
  else if(today<TRIP[0]){const n=daysBetween(today,TRIP[0]);L=["The route",`${TRIP.length} days · 4 parks`,`Starts in ${n} day${n>1?"s":""}`]}
  else L=["Trip done ✦",`${TRIP.length} days · 4 parks`,"Jan 4–8"];
  return `<button type="button" class="mg mgroute" data-plan aria-label="The trip route. Open the plan">${`<svg viewBox="0 0 150 60" aria-hidden="true">${s}</svg>`}${mgT(L)}</button>`;
}
// MY RANK · the daily games, and how the family did (the points leaderboard is on Family)
let gDay=null,gOpen=false,footTaps=[],justStamp=null;
function gamesHub(){
  const today=dayKey(Date.now()),ti=daysBetween(GAME_START,today);
  if(ti<0)return "";
  const last=Math.min(ti,GAME_DAYS-1),i=gDay===null?last:Math.min(gDay,last),day=keyFrom(GAME_START,i),isToday=i===ti;
  const me=meDoc(),res=(p,k)=>p&&p.games&&p.games[day]&&p.games[day][k]||null,mine=k=>res(me,k)||localResult(k,day);
  const fam=named().filter(p=>p.id!==myId&&GAMES.some(([k])=>res(p,k)));
  const more=fam.length||last>0,open=gOpen&&more;
  return `<div class="gmini" id="gamesH"><div class="gmh"><span class="lbl">Disney games · #${i+1}${isToday?"":" · "+esc(keyLabel(day,{month:"short",day:"numeric"}))}</span>${more?`<button type="button" class="gmore" data-gmore aria-expanded="${open}">${open?"Hide ▴":"Past & family ▾"}</button>`:""}</div>
  <div class="gcards gsm">${GAMES.map(([k,n])=>{const r=mine(k);return `<button type="button" class="gcard${r?" done":""}" data-game="${k}" data-gi="${i}" data-gday="${day}">${gameIcon(k)}<b>${n}</b><small>${r?esc(resText(k,r))+(r.ok&&(k!=="t"||r.n>=4)?" ✓":""):"Play"}</small></button>`}).join("")}</div>
  ${open?`${fam.length?`<div class="gscore"><div class="gshd"><span></span>${GAMES.map(([,n])=>`<span>${n}</span>`).join("")}</div>${fam.map(p=>`<div><b>${esc(nameOf(p))}</b>${GAMES.map(([k])=>`<span>${esc(resText(k,res(p,k)))||"—"}</span>`).join("")}</div>`).join("")}</div>`:""}
  ${last>0?`<div class="gpast"><span class="lbl">Past puzzles</span>${[...Array(last+1)].map((_,j)=>`<button type="button" data-gpast="${j}" aria-pressed="${j===i}">#${j+1}</button>`).join("")}</div>`:""}`:""}</div>`;
}

// one row of a log list: your log, or a ranking with no log
function recRow(e,fa){const r=itemById(e.r),f=fa[e.r];
  const meta=(e.log&&unsent.has(e.id)?`<span class="sync">Sending…</span> `:e.log&&justSent.has(e.id)?`<span class="sync ok">✓ Sent</span> `:"")+(e.log?`${dayWord(e.k)} · ${PERN[e.p]}${e.w.length?" · with "+esc(joinN(e.w.map(id=>nameOf(personById(id))))):""}`:`Ranked · ${e.at?dayWord(e.k):"earlier"}`);
  return `<li class="${e.log&&e.id===justLogged?"new":""}"><button type="button" data-r="${esc(r.id)}"${e.log?` data-log="${esc(e.id)}"`:""}>${ring(e.t)}<span class="nm"><b>${esc(r.name)}</b><small><span class="pd" style="--pc:${pc(r.park)}"></span> ${kindOf(r)==="snack"?"Snack · ":kindOf(r)==="dine"?"Meal · ":""}${meta}</small>${e.n?`<span class="nt">“${esc(e.n)}”</span>`:""}</span><span class="fa">${f?ring(f.t,"xs")+`<b>${fmt1(f.avg)}</b>`:`<small>—</small>`}</span></button></li>`}

// FOOD · every snack and meal you've logged, and the family's favourites
let foodKind="all",foodLog="snack",foodPark=null,foodManual=false;
function renderFood(){
  const logs=myLogs(),mt=myTiers(),fa=famAverage(),isFood=id=>{const k=kindOf(itemById(id));return k==="snack"||k==="dine"};
  const want=id=>foodKind==="all"?isFood(id):kindOf(itemById(id))===foodKind;
  const fl=logs.filter(e=>want(e.r)),logged=new Set(fl.map(e=>e.r));
  const rows=fl.map(e=>({...e,log:1})).concat(Object.entries(mt).filter(([id,v])=>tierOf(v)&&itemById(id)&&want(id)&&!logged.has(id)).map(([id,v])=>{const at=+v.at||0;return{r:id,t:v.t,at,k:dayKey(at)}}))
    .sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:b.at-a.at);
  const all=logs.filter(e=>isFood(e.r)),nS=new Set(all.filter(e=>kindOf(itemById(e.r))==="snack").map(e=>e.r)).size,nD=new Set(all.filter(e=>kindOf(itemById(e.r))==="dine").map(e=>e.r)).size;
  const favs=Object.entries(fa).filter(([id])=>want(id)).sort((a,b)=>b[1].avg-a[1].avg||b[1].n-a[1].n).slice(0,5);
  if(!foodManual)foodPark=parkNow()||foodPark||"MK";
  const cnt={};for(const e of logs)cnt[e.r]=(cnt[e.r]||0)+1;
  const fk=KW[foodLog],pick=ofKind(foodLog).filter(r=>r.park===foodPark).sort((a,b)=>a.name.localeCompare(b.name));
  const keep=$("fAddName"),kv=keep?keep.value:"",kf=keep&&document.activeElement===keep;
  const picker=`<h2 class="h"><span>Log food</span><span class="lbl">${esc(PN[foodPark])}</span></h2>
  <div class="kinds" role="group" aria-label="What to log">${[["snack","Snacks"],["dine","Restaurants"]].map(([k,n])=>`<button type="button" data-flk="${k}" aria-pressed="${foodLog===k}">${n}</button>`).join("")}</div>
  <div class="spk fpk" role="group" aria-label="Park">${PARKS.map(([p])=>{const all=ofKind(foodLog).filter(r=>r.park===p),d=all.filter(r=>tierOf(mt[r.id])).length;return `<button type="button" data-fpk="${p}" aria-pressed="${foodPark===p}" style="--pc:${pc(p)}"><span class="pd"></span>${SHORT[p]}<small>${d}/${all.length}</small></button>`}).join("")}</div>
  <ul class="rl">${pick.map(r=>{const t=tierOf(mt[r.id]);return `<li><button type="button" data-r="${esc(r.id)}" aria-label="${esc(r.name)}${t?", "+esc(TN[t]):", not ranked"}"><span>${esc(r.name)}</span><span class="x">${cnt[r.id]?"×"+cnt[r.id]:""}</span>${ring(t,"sm")}</button></li>`}).join("")}</ul>
  <form class="fadd" id="fAdd"><input id="fAddName" maxlength="80" placeholder="Missing a ${fk.one}? Type it here" aria-label="${esc(fk.add)}"><button class="btn2" type="submit">Add</button></form>`;
  $("pFood").innerHTML=topRow("FOOD")+`<div class="fh"><h1 class="h">Food &amp; snacks</h1><span class="lbl">${nS+nD} tried</span></div>
  <p class="fsub">${nS} snack${nS===1?"":"s"} · ${nD} restaurant${nD===1?"":"s"}</p>
  ${picker}
  <h2 class="h"><span>Your food log</span><span class="lbl">${rows.length}</span></h2>
  <div class="kinds fshow" role="group" aria-label="Show">${[["all","All"],["snack","Snacks"],["dine","Restaurants"]].map(([k,n])=>`<button type="button" data-fdk="${k}" aria-pressed="${foodKind===k}">${n}</button>`).join("")}</div><div class="colhead"><span>YOUR TIER · ${foodKind==="dine"?"PLACE":"FOOD"}</span><span>FAMILY AVG</span></div>
  ${rows.length?`<ul class="rec">${rows.map(e=>recRow(e,fa)).join("")}</ul>`:`<p class="empty">Nothing yet. Pick a ${foodKind==="dine"?"restaurant":"snack"} above and it shows up here.</p>`}
  ${favs.length?`<h2 class="h"><span>Family favourites</span><span class="lbl">Top ${favs.length}</span></h2><span class="h2s">Highest family average</span>
  <ul class="rec">${favs.map(([id,f])=>{const r=itemById(id);return `<li><button type="button" data-r="${esc(id)}">${ring(f.t)}<span class="nm"><b>${esc(r.name)}</b><small><span class="pd" style="--pc:${pc(r.park)}"></span> ${kindOf(r)==="snack"?"Snack":"Meal"} · ${{MK:"MK",EP:"EPCOT",HS:"Studios",AK:"Animal Kingdom"}[r.park]} · ${f.n} rating${f.n>1?"s":""}</small></span><span class="fa"><b>${fmt1(f.avg)}</b></span></button></li>`}).join("")}</ul>`:""}
  <div class="foot"><span>WDW TRIP '27</span><span>✦</span><span>FOOD</span></div>`;
  const ni=$("fAddName");if(ni&&kv){ni.value=kv;if(kf)ni.focus()}
}

// STAMPS · a stamp for every attraction, postmarked once you've logged it. One page per park, one sheet per land
let stampLand=null,justLand=null,holdRide=null; // stampLand: "MK:3" while a land page is open; justLand: the land that just got its stamp; holdRide: its last ride, kept unstamped until the moment shows it
// each land's line and the badge for stamping all of it
const LAND_TXT={MK:[["Where the day starts and the fireworks end","Main Street Regular"],["Jungle rivers, pirates and tiki drums","Jungle Skipper"],["Red rock, runaway trains and the bayou","Frontier Trailblazer"],["Colonial lanterns and 999 happy haunts","Liberty Patriot"],["Every storybook, all in one village","Storybook Dreamer"],["The future, as seen from 1971","Space Ranger"]],
EP:[["The sphere, the fountains and Figment","Spaceship Earthling"],["Cosmic coasters and test drives","Galaxy Racer"],["Gardens, reefs and flowing water","Nature Keeper"],["Eleven countries around one lagoon","World Traveler"]],
HS:[["Batuu, Black Spire and a trip to the stars","Black Spire Pilot"],["Life at the size of a toy","Andy's Favorite"],["Searchlights, stunts and showtunes","Hollywood Insider"],["Storms, guitars and Fantasmic nights","Sunset Thrill-Seeker"]],
AK:[["Floating mountains and glowing rivers","Banshee Rider"],["Everest, temples, rapids and the big blue","Yeti Spotter"],["The savanna and the village of Harambe","Safari Ranger"],["Under the Tree of Life","Tree of Life Keeper"]]};
const GLYPH={castle:'<path d="M8 34V18l3-3 3 3v4h4v-8l2-3 2 3v8h4v-4l3-3 3 3v16zM18 34v-6a2 2 0 0 1 4 0v6"/>',palm:'<path d="M20 34c0-8 1-14 2-19M22 15c-4-4-9-4-12-1 4-1 8 0 12 1zm0 0c3-5 8-6 12-4-4 0-8 2-12 4zm0 0c-1-5-5-8-10-8 4 2 7 5 10 8zm0 0c2-4 6-6 10-5-4 1-7 3-10 5zM12 34h16"/>',mesa:'<path d="M5 33l7-13h5l3-6h7l8 19zM26 8a3 3 0 1 0 0 .1"/>',bell:'<path d="M20 7v3M13 27c0-9 1-15 7-15s7 6 7 15zM11 27h18M20 27v4"/><circle cx="20" cy="32" r="1.6"/>',crown:'<path d="M8 28l-2-15 8 7 6-11 6 11 8-7-2 15zM9 32h22"/>',rocket:'<path d="M20 5c5 5 6 13 4 21h-8c-2-8-1-16 4-21zM16 26l-4 5 5-1M24 26l4 5-5-1M18 31l2 4 2-4"/><circle cx="20" cy="15" r="2.5"/>',sphere:'<circle cx="20" cy="18" r="11"/><path d="M9 18h22M20 7l-6 11 6 11 6-11zM12 11l16 14M28 11L12 25M16 33h8M20 29v4"/>',planet:'<circle cx="20" cy="20" r="8"/><ellipse cx="20" cy="20" rx="16" ry="5" transform="rotate(-20 20 20)"/>',leaf:'<path d="M9 31C9 17 17 9 32 8c0 15-8 23-23 23zM9 31l14-14"/>',globe:'<circle cx="20" cy="20" r="13"/><ellipse cx="20" cy="20" rx="6" ry="13"/><path d="M7 20h26M9 13h22M9 27h22"/>',star:'<path d="M20 5l3 12 12 3-12 3-3 12-3-12-12-3 12-3z"/>',block:'<rect x="9" y="9" width="22" height="22" rx="2"/><path d="M20 13l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z"/>',clapper:'<path d="M8 17h24v15H8zM8 17l2-7 23 3-1 4M14 11l-2 6M21 12l-2 5M28 13l-1 4"/>',sun:'<path d="M6 29h28M10 29a10 10 0 0 1 20 0M20 12v3M11 16l2 2M29 16l-2 2M8 33h24"/>',wave:'<path d="M5 16c4-4 7 4 11 0s7 4 11 0 5 2 8 0M5 23c4-4 7 4 11 0s7 4 11 0 5 2 8 0M5 30c4-4 7 4 11 0s7 4 11 0 5 2 8 0"/>',pencil:'<path d="M9 31l3-9L26 8l6 6-14 14zM12 22l6 6M23 11l6 6"/>',float:'<path d="M9 15c3-6 19-6 22 0-2 5-6 7-11 7s-9-2-11-7zM14 22l-1 6M20 22v9M26 22l1 5M7 33c4-3 8 1 12-1"/>',peaks:'<path d="M4 33l11-20 6 10 4-6 11 16zM15 13l-3 6 3-1 3 2"/>',acacia:'<path d="M6 15c6-5 22-5 28 0-6 3-22 3-28 0zM20 18v15M20 24l-6-6M20 22l5-4M10 33h20"/>',tree:'<circle cx="20" cy="15" r="9"/><path d="M20 24v9M16 33h8M20 28l-4-3M20 27l4-3"/>',dino:'<path d="M14 31c-3 0-4-3-3-6s4-5 9-5 8 2 9 5-1 6-4 6c-2 0-3-2-6-2s-3 2-5 2zM12 17a2.5 3.5 0 1 0 0 .1M20 13a2.5 3.5 0 1 0 0 .1M28 17a2.5 3.5 0 1 0 0 .1"/>'};
function stampsOf(pid){const out={};for(const e of logsOf(personById(pid))){const r=rideById(e.r);if(!r)continue;if(!out[e.r]||e.at<out[e.r])out[e.r]=e.at}return out}
// the land a ride belongs to, and whether every other stamp in it is already yours (so this log completes it)
function landDoneBy(id){const r=rideById(id);if(!r||!(id in LAND_OF))return "";const got=stampsOf(myId);if(got[id])return "";
  const i=LAND_OF[id],L=LANDS[r.park][i],ids=L[3].map(n=>r.park+"-"+slug(n));return ids.every(x=>x===id||got[x])?{n:L[0],p:r.park,i}:""}
function landsFor(p){const ls=LANDS[p].map(([n,g,c,list],i)=>{const t=(LAND_TXT[p]||[])[i]||[];return{n,g,c,i,tag:t[0]||"",badge:t[1]||n,ids:list.map(x=>p+"-"+slug(x))}});
  const more=rides().filter(r=>r.park===p&&!(r.id in LAND_OF)).map(r=>r.id);if(more.length)ls.push({n:"More from the family",g:"star",c:"#5a6170",i:-1,tag:"Rides the family added",badge:"Trailblazer",ids:more});return ls}
// STAMP ALBUM · one engraved stamp per land (stamp/*.webp, made from cover/*.webp); finish every ride in a land to earn it
const SINK={MK:"#1f3a66",EP:"#2d6a3e",HS:"#7a2e2a",AK:"#644616"},EST={MK:"1971",EP:"1982",HS:"1989",AK:"1998"};
const stampArt=(p,l)=>l.i>=0?`<img src="stamp-${p.toLowerCase()}-${l.i}.webp?v=1" alt="" decoding="async">`:`<svg viewBox="0 0 40 40" aria-hidden="true">${GLYPH[l.g]||GLYPH.star}</svg>`;
const engStamp=(p,l)=>`<span class="perf"><span class="eng" style="--i:${SINK[p]}">${stampArt(p,l)}<span class="ban">${esc(l.n)}<small>${esc(PN[p])}</small></span></span></span>`;
function postmark(at){const d=keyLabel(dayKey(at),{month:"short",day:"numeric"}).toUpperCase();
  return `<svg class="apm" viewBox="0 0 70 70" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="24" cy="35" r="20"/><circle cx="24" cy="35" r="15.5" stroke-width=".7"/><path d="M44 25q6-3 12 0t12 0M44 30q6-3 12 0t12 0M44 35q6-3 12 0t12 0M44 40q6-3 12 0t12 0M44 45q6-3 12 0t12 0"/></g><text x="24" y="37" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="600" font-size="6.5" fill="currentColor">${d}</text><text x="24" y="45" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="5.5" fill="currentColor">2027</text><text x="24" y="26.5" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="4.2" letter-spacing=".4" fill="currentColor">WDW</text></svg>`}
function landState(l,got){const n=l.ids.filter(id=>got[id]).length,full=n>0&&n===l.ids.length;return{n,full,last:full?Math.max(...l.ids.map(id=>got[id])):0}}
const tripSpan=()=>`${keyLabel(TRIP[0],{month:"short",day:"numeric"})} – ${keyLabel(TRIP[TRIP.length-1],{day:"numeric"})}, ${TRIP[0].slice(0,4)}`;
function renderStamps(){
  const got=stampsOf(myId),me=personById(myId);if(holdRide)delete got[holdRide];const md=at=>keyLabel(dayKey(at),{month:"short",day:"numeric"});
  const head=`<div class="topr"><div class="brand">✦ WDW TRIP '27 <span>· COLLECTIONS</span></div><span class="anm">${esc(me?me.name:"")}</span></div>`;
  const parks=PARKS.map(([p])=>({p,ls:landsFor(p)}));
  if(stampLand){const [p,j]=stampLand.split(":"),l=(landsFor(p)||[])[+j];
    if(l){const st=landState(l,got);
      $("pStamps").innerHTML=head+`<button type="button" class="lback" data-land="-1">‹ Stamp album</button>
      <div class="abig">${st.full?`<span class="hinge">${engStamp(p,l)}${postmark(st.last)}</span>`:`<span class="aslot">${stampArt(p,l)}<i>${esc(l.n)}</i></span>`}</div>
      <span class="lab2">LAND · ${esc(PN[p].toUpperCase())}</span><h2 class="anm2">${esc(l.n)}</h2><p class="ltag">${esc(l.tag)}</p>
      <div class="lprog"><div class="lbar"><i style="width:${(st.n/l.ids.length*100).toFixed(1)}%"></i></div><span>${st.n} / ${l.ids.length} rides</span></div>
      <ul class="achk">${l.ids.map(id=>{const r=rideById(id);if(!r)return "";const at=got[id];return `<li><button type="button" class="${at?"on":""}" data-r="${esc(id)}"><span class="bx" aria-hidden="true"></span><b>${esc(r.name)}</b><small>${at?esc(md(at)):"Not yet"}</small></button></li>`}).join("")}</ul>
      <div class="lbadge${st.full?" on":""}"><span class="hex"><svg viewBox="0 0 40 40" aria-hidden="true">${GLYPH[l.g]||GLYPH.star}</svg></span><small>LAND BADGE</small><b>${esc(l.badge)}</b><p>${st.full?`Earned ${keyLabel(dayKey(st.last),{weekday:"short",month:"short",day:"numeric"})}`:`Ride all ${l.ids.length} to earn the stamp`}</p></div>
      <div class="foot"><span>WDW TRIP '27</span><span>✦</span><span>COLLECTIONS</span></div>`;return}
    stampLand=null}
  const flat=parks.flatMap(({p,ls})=>ls.map(l=>({p,l,...landState(l,got)})));
  const nl=flat.filter(x=>x.full).length,rg=flat.reduce((a,x)=>a+x.n,0),rt=flat.reduce((a,x)=>a+x.l.ids.length,0);
  const cell=(p,l,j)=>{const st=landState(l,got),k=p+":"+j,left=l.ids.length-st.n;
    if(st.full)return `<button type="button" class="acell on${k===justLand?" new":""}" data-land="${k}" aria-label="${esc(l.n)}, stamped ${esc(md(st.last))}"><span class="hinge">${engStamp(p,l)}${postmark(st.last)}</span><b>${esc(l.n)}</b><small>Stamped ${esc(md(st.last))}</small></button>`;
    return `<button type="button" class="acell" data-land="${k}" aria-label="${esc(l.n)}, ${left} ride${left>1?"s":""} to go"><span class="aslot">${stampArt(p,l)}<i>${esc(l.n)}</i></span><small>${left} ride${left>1?"s":""} to go</small><span class="adots" aria-hidden="true">${l.ids.map(id=>`<i${got[id]?' class="on"':""}></i>`).join("")}</span></button>`};
  $("pStamps").innerHTML=head+`<h1 class="atl">Stamp Album</h1><p class="awho">Walt Disney World · ${esc(tripSpan())}</p>
  <div class="aticks" aria-hidden="true">${flat.map(x=>`<i${x.full?` class="on" style="--i:${SINK[x.p]}"`:""}></i>`).join("")}</div>
  <div class="atl2"><span>${nl} of ${flat.length} lands stamped</span><span>${rg} / ${rt} rides</span></div>
  ${parks.map(({p,ls})=>`<section class="asec"><div class="aph"><b>${esc(PN[p].toUpperCase())}</b><span class="orn">✦</span><span>Est. ${EST[p]} · ${ls.filter(l=>landState(l,got).full).length} of ${ls.length} stamps</span></div><div class="ag">${ls.map((l,j)=>cell(p,l,j)).join("")}</div></section>`).join("")}
  <div class="foot"><span>WDW TRIP '27</span><span>✦</span><span>COLLECTIONS</span></div>`;
}
// the moment a land is finished: a hand stamp comes down and the land's stamp inks in
function landMoment(d){const l=(landsFor(d.p)||[])[d.i];if(!l)return;
  const k=d.p+":"+d.i,el=document.createElement("div");el.className="lm";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",`${l.n} complete`);
  el.innerHTML=`<div class="lmc"><span class="lmst hinge">${engStamp(d.p,l)}${postmark(Date.now())}</span><span class="lmh" aria-hidden="true"><i></i><i></i><i></i></span></div>
  <div class="lmt"><small>LAND COMPLETE · ${l.ids.length} OF ${l.ids.length} RIDES</small><h2>${esc(l.n)}</h2><p>${esc(l.tag)}</p><span class="lmb">✦ ${esc(l.badge)} badge</span></div>
  <button type="button" class="lmgo">Put it in my album</button>`;
  document.body.appendChild(el);
  const close=to=>{el.remove();document.removeEventListener("keydown",esc_);holdRide=null;if(!to){renderStamps();applySkins()}if(to){justLand=k;stampLand=null;go(3);renderStamps();applySkins();
    requestAnimationFrame(()=>{const c=$("pStamps").querySelector(`[data-land="${k}"]`);if(c)c.scrollIntoView({block:"center"})});setTimeout(()=>{justLand=null},2600)}};
  const esc_=e=>{if(e.key==="Escape")close(false)};document.addEventListener("keydown",esc_);
  el.addEventListener("click",e=>{if(e.target.closest(".lmgo"))close(true);else if(e.target===el)close(false)});
  setTimeout(()=>el.querySelector(".lmgo").focus(),50);
}

// FIREBASE USAGE · only on a phone where it was turned on
function usageCard(){if(LS.get("admin")!=="1")return "";
  const t=ptDay(),tot={r:0,w:0,d:0};let devs=0;
  for(const p of people){const u=p.use&&p.use[t];if(!u||typeof u!=="object")continue;
    for(const [dv,v] of Object.entries(u)){if(dv===DEV||!v)continue;tot.r+=+v.r||0;tot.w+=+v.w||0;tot.d+=+v.d||0;devs++}}
  // this phone's own count is newer than its last report
  if(use.day===t){tot.r+=use.r;tot.w+=use.w;tot.d+=use.d}devs++;
  const [h,m]=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date(Date.now())).filter(x=>x.type==="hour"||x.type==="minute").map(x=>+x.value);
  const left=24*60-(h%24)*60-m,fmt=n=>n.toLocaleString("en-US");
  const rows=[["Reads","r"],["Writes","w"],["Deletes","d"]].map(([n,k])=>{const pc=tot[k]/FREE[k],lv=pc>=.85?"hi":pc>=.6?"mid":"";
    return `<div class="urow ${lv}"><span>${n}</span><span class="ubar"><i style="width:${Math.min(100,Math.max(pc>0?1.5:0,pc*100)).toFixed(1)}%"></i></span><b>${fmt(tot[k])}<small> / ${fmt(FREE[k])}</small></b></div>`}).join("");
  const top=Math.max(tot.r/FREE.r,tot.w/FREE.w,tot.d/FREE.d);
  const verdict=top>=.85?"Near today's limit. The app stops loading until the reset if it goes over":top>=.6?"Getting close to today's limit":"Plenty of room today";
  return `<h2 class="h"><span>Firebase usage</span><span class="lbl">Only on this phone</span></h2><span class="h2s">Today's estimate vs the free plan · resets in ${Math.floor(left/60)}h ${left%60}m</span>
  <div class="use"><p class="uv ${top>=.85?"hi":top>=.6?"mid":""}">${verdict}</p>${rows}
  <p class="un">From ${devs} phone${devs>1?"s":""} so far today. Phones that haven't saved anything yet aren't counted, so the real number can be a bit higher.</p>
  <a class="ulink" href="https://console.firebase.google.com/project/wdw-trip-27/firestore/usage" target="_blank" rel="noopener">Exact numbers in Firebase ↗</a></div>`}

// BACKUP · every person's rankings, notes, games and photos as one file (only on the admin phone)
const raw={people:[],photos:[],rides:[]};
function backupCard(){if(LS.get("admin")!=="1")return "";
  return `<h2 class="h"><span>Backup</span><span class="lbl">Only on this phone</span></h2><span class="h2s">Everyone's rankings, notes, game scores and photos in one file</span>
  <div class="use bku"><p class="un">${raw.people.length} people · ${raw.photos.length} photo${raw.photos.length===1?"":"s"} · ${raw.rides.length} added item${raw.rides.length===1?"":"s"}. Save it to Files or send it to yourself. Do it at the end of each park day.</p><button type="button" class="bkbtn press" data-backup>Download backup</button></div>`}
async function backup(){
  if(!loaded||offline){toast("Connect to the internet first so the backup has everyone's latest");return}
  const data={app:"WDW Trip '27",saved:new Date().toISOString(),people:raw.people,photos:raw.photos,rides:raw.rides};
  const name=`wdw-trip-27-backup-${dayKey(Date.now())}.json`,file=new File([JSON.stringify(data)],name,{type:"application/json"});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"WDW Trip '27 backup"});toast("Backup ready ✦");return}}catch(e){if(e&&e.name==="AbortError")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);toast("Backup downloaded ✦")}

// TRIP LEADERBOARD · points from every puzzle of the trip days, played by the end of the trip
const LB_KEY=[["Trivia","1 per right answer"],["Groups","4, minus 1 per mistake"],["Mini","3 for solving, +1 for the fastest"],["Timeline","3, 2 or 1 by how many tries"]];
function boardRows(){const today=dayKey(Date.now()),end=TRIP[TRIP.length-1];
  const get=(p,day,k)=>{let r=p.games&&p.games[day]&&p.games[day][k]||null;if(!r&&p.id===myId)r=localResult(k,day);return r&&r.at&&dayKey(r.at)>end?null:r};
  const rows=named().map(p=>({p,d:TRIP.map(()=>0)}));
  TRIP.forEach((day,di)=>{if(day>today)return;
    const xs=rows.map(r=>{const x=get(r.p,day,"x");return x&&x.ok?x.s:Infinity}),best=Math.min(...xs);
    rows.forEach((row,ri)=>{const t=get(row.p,day,"t"),g=get(row.p,day,"g"),l=get(row.p,day,"l");let n=0;
      if(t)n+=t.n||0;if(g&&g.ok)n+=Math.max(1,4-(g.m||0));if(xs[ri]<Infinity)n+=3+(xs[ri]===best?1:0);if(l&&l.ok)n+=Math.max(1,4-(l.n||1));row.d[di]=n})});
  rows.forEach(r=>r.tot=r.d.reduce((a,b)=>a+b,0));
  rows.sort((a,b)=>b.tot-a.tot||nameOf(a.p).localeCompare(nameOf(b.p)));
  rows.forEach((r,j)=>r.rank=j&&r.tot===rows[j-1].tot?rows[j-1].rank:j+1);
  return rows}
function tripBoard(){const today=dayKey(Date.now()),ti=TRIP.indexOf(today),before=today<TRIP[0],after=today>TRIP[TRIP.length-1];
  const md=k=>keyLabel(k,{month:"short",day:"numeric"}),span=`${md(TRIP[0])} – ${md(TRIP[TRIP.length-1])}`;
  const key=`<div class="lbkey">${LB_KEY.map(([g,t])=>`<span><b>${g}</b> ${t}</span>`).join("")}</div>`;
  if(before){const n=daysBetween(today,TRIP[0]);
    return `<h2 class="h"><span>Games leaderboard</span><span class="lbl">Starts ${esc(md(TRIP[0]))}</span></h2><span class="h2s">Every puzzle during the trip earns points</span>
    <div class="lb lbpre"><p>Points start counting in ${n} day${n>1?"s":""}. Here's how you score each day:</p>${key}</div>`}
  const rows=boardRows();if(!rows.length)return "";
  const top=rows[0].tot>0&&rows.filter(r=>r.rank===1).length===1?rows[0]:null;
  const sub=after?(top?`Trip champion · ${esc(nameOf(top.p))} 👑`:"Final standings"):"Points from every puzzle · Jan 4–8";
  return `<h2 class="h"><span>Games leaderboard</span><span class="lbl">${after?"Final":`Day ${ti+1} of ${TRIP.length}`}</span></h2><span class="h2s">${sub}</span>
  <div class="lb">${rows.map(r=>`<div class="lbrow${r.p.id===myId?" me":""}"><span class="lbr">${r.rank===1&&r.tot>0?"👑":r.rank}</span><b>${esc(nameOf(r.p))}</b><span class="lbd" aria-hidden="true">${r.d.map((v,j)=>`<i class="${v?"":"z"}${j===ti?" now":""}" style="height:${Math.max(3,Math.round(v/16*22))}px"></i>`).join("")}</span><span class="lbt">${r.tot}<small>pts</small></span></div>`).join("")}
  <details class="lbhow"><summary>How points work</summary>${key}</details></div>`;
}
const keyFrom=(k,n)=>{const d=keyDate(k);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
function renderTrip(){
  const me=meDoc(),logs=myLogs(),mt=myTiers(),fa=famAverage(),today=dayKey(Date.now());
  const ranked=rides().filter(r=>tierOf(mt[r.id])).length;
  const tripAll=logs.filter(e=>TRIP.includes(e.k)),tripLogs=tripAll.filter(e=>kindOf(itemById(e.r))==="ride"),tripSn=tripAll.filter(e=>kindOf(itemById(e.r))==="snack").length,tripMe=tripAll.filter(e=>kindOf(itemById(e.r))==="dine").length;
  const ti=TRIP.indexOf(today);
  let dayL="Day",dayV;
  if(ti>=0)dayV=`${pad(ti+1)} of ${pad(TRIP.length)}`;
  else if(today<TRIP[0]){const n=daysBetween(today,TRIP[0]);dayL="Trip in";dayV=n+" day"+(n>1?"s":"")}
  else{dayL="Trip";dayV="Done ✦"}
  const nToday=logs.filter(e=>e.k===today&&kindOf(itemById(e.r))==="ride").length;
  const dc={};for(const id in mt){const t=tierOf(mt[id]);if(t&&rideById(id))dc[t]=(dc[t]||0)+1}
  // recently logged: your ride logs, plus rides you ranked without logging (food lives on the Food tab)
  const isRide=id=>kindOf(itemById(id))==="ride",rideLogs=logs.filter(e=>isRide(e.r)),logged=new Set(rideLogs.map(e=>e.r));
  const items=rideLogs.map(e=>({...e,log:1})).concat(Object.entries(mt).filter(([id,v])=>tierOf(v)&&itemById(id)&&isRide(id)&&!logged.has(id)).map(([id,v])=>{const at=+v.at||0;return{r:id,t:v.t,at,k:dayKey(at)}}))
    .sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:(a.log&&b.log?(PERI[b.p]-PERI[a.p]):0)||b.at-a.at);
  const shown=recAll?items:items.slice(0,12);
  const recent=shown.map(e=>recRow(e,fa)).join("");
  const ws=others(),wc={};for(const p of ws)wc[p.id]=0;for(const e of logs)for(const id of e.w)if(id in wc)wc[id]++;
  const maxW=Math.max(1,...Object.values(wc));
  const name=myName();
  $("pTrip").innerHTML=topRow("MY RANK")+heroHTML(today,ti,name)+factHTML()+gamesHub()+`
  ${routeHTML(today,ti)}
  ${renderPlan()}
  <div class="big"><b>${ranked}<small>/ ${rides().length}</small></b><p>attractions ranked<span>${tripLogs.length} ride${tripLogs.length===1?"":"s"} logged this trip${ti>=0?` · ${nToday} today`:""}${tripSn?` · ${tripSn} snack${tripSn===1?"":"s"}`:""}${tripMe?` · ${tripMe} meal${tripMe===1?"":"s"}`:""}</span></p></div>
  <div class="tsum">${TIERS.map(([k,n])=>`<div title="${esc(n)}">${ring(k,"sm")}<b>${dc[k]||0}</b></div>`).join("")}</div>
  ${renderNow()}
  ${TRIP.includes(today)?(()=>{const ph=photoOf(myId,today);return `<h2 class="h"><span>Photo of the day</span><span class="lbl">${esc(dayShort(today))}</span></h2><span class="h2s">Your one favourite from today</span>
  <button type="button" class="potd${ph?" has":""}" data-pday="${today}" aria-label="${ph?"Your photo of the day":"Pick today's favourite photo"}">${ph?`<img src="${ph.thumb}" alt=""><span class="cap">${ph.cap?"“"+esc(ph.cap)+"”":"Tap to view or change"}</span>`:`<span class="plus" aria-hidden="true">+</span><span>Pick today's favourite photo</span><small>One per day · the family sees it in the trip album</small>`}</button>`})():""}
  <h2 class="h"><span>Recently logged</span>${myPending&&!unsent.size?`<span class="lbl sync">Waiting for signal</span>`:""}</h2><div class="colhead"><span>YOUR TIER · RIDE</span><span>FAMILY AVG</span></div>
  <ul class="rec">${!loaded&&fam&&!items.length?'<li class="skel"></li>'.repeat(3):recent}</ul>${items.length||(!loaded&&fam)?"":`<p class="empty">Nothing yet. Tap LOG after your first ride.</p>`}${items.length>12?`<button type="button" class="more" data-more="rec">${recAll?"Show fewer ▴":`Show all ${items.length} ▾`}</button>`:""}
  ${ws.length?`<h2 class="h">Rode with</h2><span class="h2s">Who was in your ride vehicle</span><div class="with">${ws.map(p=>`<div><span class="circ">${esc(initial(p))}</span><b>${esc(nameOf(p))}</b><small>${wc[p.id]} ride${wc[p.id]===1?"":"s"} together</small><span class="bar"><i style="width:${wc[p.id]/maxW*100}%"></i></span></div>`).join("")}</div>`:""}
  ${usageCard()}
  ${backupCard()}
  <div class="foot" data-foot><span>WDW TRIP '27</span><span>✦</span><span>JAN 4–8</span></div>`;
}

// LOG
// which park the plan has you in right now (null outside the trip)
const parkOf=t=>/Magic Kingdom|Adventureland|Frontierland|Liberty Square|Fantasyland|Tomorrowland/.test(t)?"MK":/Hollywood Studios|Docking Bay|Oga's/.test(t)?"HS":/Animal Kingdom(?! Lodge)/.test(t)?"AK":/EPCOT/.test(t)?"EP":null;
function parkNow(){
  const d=SCHED[dayKey(Date.now())];if(!d)return null;
  const m=etMin(Date.now());let pk=null,first=null;
  for(const it of d.items){const p=parkOf(it[1]);if(!p)continue;if(!first)first=p;if(hm(it[0])<=m)pk=p}
  return pk||first;
}
function autoPark(){if(parkManual)return;const p=parkNow()||park;if(p!==park){park=p;renderParks();renderList()}}
function renderParks(){
  const tp=parkNow();
  const mt=myTiers();
  $("parks").innerHTML=PARKS.map(([k,n])=>{const all=ofKind("ride").filter(r=>r.park===k),d=all.filter(r=>tierOf(mt[r.id])).length;return `<button type="button" data-pk="${k}" aria-pressed="${k===park}" aria-label="${esc(n)}${k===tp?", today":""}" style="--pc:${pc(k)}"><span class="pd"></span>${SHORT[k]}<small>${k===tp?`<span class="tday">today</span>`:d+"/"+all.length}</small></button>`}).join("");
  const P=$("parks"),on=P.querySelector("[aria-pressed=true]");if(on){const r=on.getBoundingClientRect(),pr=P.getBoundingClientRect();if(pr.width&&(r.right>pr.right||r.left<pr.left))P.scrollLeft+=r.left-pr.left-16}
  $("addPark").innerHTML=PARKS.map(([k,n])=>`<option value="${k}"${k===park?" selected":""}>${esc(n)}</option>`).join("");
}
function renderList(){
  renderParks();
  const q=norm($("q").value.trim()),mt=myTiers(),logs=myLogs(),kw=KW[logKind];
  $("logT").textContent="Log a "+(logKind==="dine"?"meal":kw.one);$("logStep").textContent="1 · "+kw.cap;$("q").placeholder=kw.q;
  $("addH").textContent=`Missing a ${kw.one}?`;$("addName").placeholder=kw.add;$("addName").setAttribute("aria-label",kw.add);$("addBtn").textContent="Add "+kw.one;
  const cnt={};for(const e of logs)cnt[e.r]=(cnt[e.r]||0)+1;
  $("rl").innerHTML=PARKS.filter(([p])=>q||park===p).map(([p,n])=>{
    const all=ofKind(logKind).filter(r=>r.park===p),rs=all.filter(r=>!q||norm(r.name).includes(q)||norm(n).includes(q)).sort((a,b)=>a.name.localeCompare(b.name));
    if(!rs.length)return "";
    const done=all.filter(r=>tierOf(mt[r.id])).length;
    return `<div class="banner" style="--pc:${pc(p)}"><div class="art a-${p}" role="img" aria-label="${esc(n)}"><i></i><i></i></div><div><span class="lbl">[ ${p} ]</span><h3 class="h">${esc(n)}</h3><div class="prog">${pad(done)} / ${all.length} ${kw.verb}</div></div></div><ul class="rl">`+
      rs.map(r=>{const t=tierOf(mt[r.id]);return `<li><button type="button" data-r="${esc(r.id)}" aria-label="${esc(r.name)}${t?", "+esc(TN[t]):", not ranked"}"><span>${esc(r.name)}</span><span class="x">${cnt[r.id]?"×"+cnt[r.id]:""}</span>${ring(t,"sm")}</button></li>`}).join("")+`</ul>`}).join("")||`<p class="empty" style="margin-top:20px">No ${kw.one}s match. Add it below if it's missing.</p>`;
  const tdy=dayKey(Date.now()),last=logs.filter(e=>e.k===tdy&&kindOf(itemById(e.r))===logKind&&itemById(e.r).park===park).sort((a,b)=>b.at-a.at)[0],lr=last&&itemById(last.r);
  $("quickL").textContent=`Near your last ${kw.one}`;
  $("quickBox").hidden=!lr;
  if(lr){
    const near=ofKind(logKind).filter(r=>r.park===lr.park&&r.id!==lr.id).sort((a,b)=>(!!tierOf(mt[a.id])-!!tierOf(mt[b.id]))||a.name.localeCompare(b.name)).slice(0,8);
    $("quick").innerHTML=near.map(r=>`<button type="button" data-r="${esc(r.id)}">${ring(tierOf(mt[r.id]),"sm")}${esc(r.name)}</button>`).join("");
  }
}

// FAMILY
function parkStats(){
  const out={};for(const [k] of PARKS)out[k]={s:0,n:0,rides:{}};
  for(const p of named()){const t=tiersOf(p);for(const id in t){const k=tierOf(t[id]),r=rideById(id);if(!k||!r||!out[r.park])continue;const o=out[r.park];o.s+=SCORE[k];o.n++;const rr=o.rides[id]||(o.rides[id]={s:0,n:0});rr.s+=SCORE[k];rr.n++}}
  return out;
}
function famEvents(){
  const ev=[];
  for(const p of named()){
    const L=logsOf(p),lr=new Set(L.map(e=>e.r));
    for(const e of L)ev.push({p,r:e.r,t:e.t,at:e.at,per:e.p,log:1});
    const t=tiersOf(p);for(const id in t){const k=tierOf(t[id]);if(k&&!lr.has(id)&&itemById(id))ev.push({p,r:id,t:k,at:+t[id].at||0})}
  }
  return ev.sort((a,b)=>b.at-a.at).slice(0,8);
}
function computeAwards(){
  const ps=named(),A={};
  const rated=p=>Object.entries(tiersOf(p)).filter(([id,v])=>tierOf(v)&&rideById(id));
  const top=(list,key,dir)=>{if(!list.length)return[];const best=dir>0?Math.max(...list.map(key)):Math.min(...list.map(key));return list.filter(x=>Math.abs(key(x)-best)<1e-9)};
  const jn=a=>joinN(a.map(nameOf));
  const rs={};for(const p of ps)for(const [id,v] of rated(p))(rs[id]=rs[id]||[]).push({p,s:SCORE[tierOf(v)]});
  const cnt=ps.map(p=>({p,n:rated(p).length})).filter(x=>x.n>0);
  if(cnt.length){const w=top(cnt,x=>x.n,1);A.cc={who:jn(w.map(x=>x.p)),st:`Ranked the most rides: ${w[0].n}`}}
  const dev=ps.map(p=>{const d=[];for(const [id,v] of rated(p)){const o=rs[id].filter(x=>x.p!==p);if(!o.length)continue;d.push(Math.abs(SCORE[tierOf(v)]-o.reduce((a,x)=>a+x.s,0)/o.length))}return{p,n:d.length,d:d.length?d.reduce((a,b)=>a+b,0)/d.length:0}}).filter(x=>x.n>=5);
  if(dev.length>=2){
    const h=top(dev,x=>x.d,1);A.ht={who:jn(h.map(x=>x.p)),st:`Furthest from the family: ${fmt1(h[0].d)} tiers off per ride`};
    const m=top(dev,x=>x.d,-1);A.hm={who:jn(m.map(x=>x.p)),st:`Closest to the family: ${fmt1(m[0].d)} tiers off per ride`};
  }
  const av=ps.map(p=>{const r=rated(p);return{p,n:r.length,a:r.length?r.reduce((s,[,v])=>s+SCORE[tierOf(v)],0)/r.length:0}}).filter(x=>x.n>=5);
  if(av.length>=2){
    const g=top(av,x=>x.a,1);A.fg={who:jn(g.map(x=>x.p)),st:`Highest average: ${TN[tierFor(g[0].a)]}`};
    const b=top(av,x=>x.a,-1);A.gr={who:jn(b.map(x=>x.p)),st:`Lowest average: ${TN[tierFor(b[0].a)]}`};
  }
  // Marathon Day: most rides logged in one day (or ranked, before logging existed)
  const md=[];for(const p of ps){const days={};const L=logsOf(p);if(L.length)for(const e of L)days[e.k]=(days[e.k]||0)+1;else for(const [,v] of rated(p)){const d=dayKey(+(v.first||v.at)||Date.now());days[d]=(days[d]||0)+1}for(const d in days)md.push({p,d,n:days[d]})}
  if(md.length){const w=top(md,x=>x.n,1);A.md={who:jn([...new Set(w.map(x=>x.p))]),st:`${w[0].n} rides on ${keyLabel(w[0].d,{month:"short",day:"numeric"})}`}}
  const rl=Object.entries(rs).filter(([,a])=>a.length>=2).map(([id,a])=>{const sc=a.map(x=>x.s);return{id,n:a.length,avg:sc.reduce((x,y)=>x+y,0)/a.length,lo:Math.min(...sc),hi:Math.max(...sc)}});
  if(rl.length){
    const best=[...rl].sort((a,b)=>b.avg-a.avg||b.n-a.n)[0];A.rt={who:rideById(best.id).name,st:`Family average ${fmt1(best.avg)} from ${best.n} ratings`};
    const worst=[...rl].sort((a,b)=>a.avg-b.avg||b.n-a.n)[0];A.pm={who:rideById(worst.id).name,st:`Family average ${fmt1(worst.avg)} from ${worst.n} ratings`};
    const feud=[...rl].sort((a,b)=>(b.hi-b.lo)-(a.hi-a.lo)||b.n-a.n)[0];
    if(feud.hi>feud.lo)A.ff={who:rideById(feud.id).name,st:`Rated ${TN[TIERS[5-feud.hi][0]]} to ${TN[TIERS[5-feud.lo][0]]}`};
  }
  return A;
}
const AWARDS=[["cc","Commando Captain"],["ht","Hottest Take"],["hm","Hive Mind"],["fg","Fairy Godparent"],["gr","Grumpy"],["md","Marathon Day"],["rt","Ride of the Trip"],["ff","Family Feud"],["pm","Pumpkin at Midnight"]];
function renderFam(){
  const ps=named(),st=parkStats(),fa=famAverage();
  if(famSel!=="avg"&&!ps.find(p=>p.id===famSel))famSel="avg";
  let n=0,s=0;for(const k in st){n+=st[k].n;s+=st[k].s}
  const tot=n?s/n:0,pl=famPark==="ALL"?"All parks":PN[famPark];
  // leaderboard rows: family average, or one person's rankings
  let rows,who=null;
  if(famSel==="avg"){
    const agg={};for(const p of ps){const t=tiersOf(p);for(const id in t){const k=tierOf(t[id]);if(!k||kindOf(itemById(id))!==famKind||!itemById(id))continue;const o=agg[id]||(agg[id]={n:0,s:0,c:{}});o.n++;o.s+=SCORE[k];o.c[k]=(o.c[k]||0)+1}}
    rows=Object.entries(agg).map(([id,o])=>({r:itemById(id),n:o.n,c:o.c,avg:o.s/o.n}));
  }else{
    who=ps.find(p=>p.id===famSel);const t=tiersOf(who);
    rows=Object.entries(t).filter(([id,v])=>tierOf(v)&&itemById(id)&&kindOf(itemById(id))===famKind).map(([id,v])=>({r:itemById(id),n:1,c:{[v.t]:1},avg:SCORE[v.t],at:+v.at||0}));
  }
  rows.sort((a,b)=>b.avg-a.avg||b.n-a.n||a.r.name.localeCompare(b.r.name));rows.forEach((o,i)=>o.rk=i+1);
  rows=rows.filter(o=>famPark==="ALL"||o.r.park===famPark);
  const dc={};let dn=0;for(const o of rows)for(const k in o.c){dc[k]=(dc[k]||0)+o.c[k];dn+=o.c[k]}
  const dmax=Math.max(1,...TIERS.map(([k])=>dc[k]||0));
  if(lbTier&&!rows.some(o=>tierFor(o.avg)===lbTier))lbTier=null;
  const lr=rows.filter(o=>!lbTier||tierFor(o.avg)===lbTier),lshown=lbAll?lr:lr.slice(0,10);
  const ev=famEvents();
  const open=Date.now()>=UNLOCK,A=open?computeAwards():{};
  $("pFam").innerHTML=topRow("FAMILY RANKS")+`<div class="fh"><h1 class="h">Star chart</h1><span class="lbl">${esc(pl)}</span></div>
  <div class="frame fframe"><svg id="chart" role="img" aria-label="Family star chart: each park's average rating, its rides and its top ride"></svg></div>
  <div class="fcap"><span>★ park avg · • ride · — family avg</span><span>Tap a park</span></div>
  <div class="fstats"><div><span class="lbl">Family avg</span><b>${n?`${fmt1(tot)} · ${esc(TN[tierFor(tot)])}`:"—"}</b></div><div><span class="lbl">Party</span><b>${ps.length} ${ps.length===1?"person":"people"}</b></div><div><span class="lbl">Ratings</span><b>${n}</b></div></div>
  <h2 class="h" id="partyH">The party</h2><span class="h2s">${who?"Tap again or ✕ for the whole family":"Tap someone to see their rankings"}</span>
  <div class="ppl">${ps.map(p=>{const t=tiersOf(p),v=Object.entries(t).filter(([id,x])=>tierOf(x)&&rideById(id)),a=v.length?v.reduce((q,[,x])=>q+SCORE[x.t],0)/v.length:0;
    return `<button type="button" data-f="${esc(p.id)}" aria-pressed="${famSel===p.id}"><span class="circ">${esc(initial(p))}</span><b>${esc(nameOf(p))}${p.id===myId?" (me)":""}</b><small>${v.length} ranked${v.length?`<br>avg ${fmt1(a)}`:"<br>&nbsp;"}</small></button>`}).join("")}</div>
  ${who?personPanel(who,rows,dc,dn,pl):`<h2 class="h">Live from the parks</h2>
  ${ev.length?`<ul class="feed">${ev.map(e=>{const r=itemById(e.r);return `<li><button type="button" data-r="${esc(r.id)}">${ring(e.t,"sm")}<p><b style="font-weight:600">${e.p.id===myId?"You":esc(nameOf(e.p))}</b> ${e.log?"logged":"ranked"} ${esc(r.name)}<br><small>${esc(TN[e.t])} · ${e.log&&dayKey(e.at)!==dayKey(Date.now())?esc(dayWord(dayKey(e.at)))+" · "+PERN[e.per]:e.at?esc(ago(e.at)):"earlier"}</small></p></button></li>`}).join("")}</ul>`:`<p class="empty">Nobody has logged a ride yet.</p>`}
  ${photos.length||TRIP.includes(dayKey(Date.now()))?`<h2 class="h"><span>Trip album</span><span class="lbl">${photos.length} photo${photos.length===1?"":"s"}</span></h2><span class="h2s">Everyone's favourite from each day</span>
  ${album()}`:""}
  <h2 class="h"><span>Leaderboard</span><span class="lbl">${esc(pl)}</span></h2>
  <div class="kinds" role="group" aria-label="What to rank">${KINDS.map(([k,n])=>`<button type="button" data-fk="${k}" aria-pressed="${famKind===k}">${n}</button>`).join("")}</div>
  <span class="h2s">${dn} rating${dn===1?"":"s"} · tap a tier to filter</span>
  ${rows.length>=3?podiumHTML(rows):""}
  ${rows.length?`<ul class="dsl">${TIERS.map(([k,nm])=>{const c=dc[k]||0,rr=rows.some(o=>tierFor(o.avg)===k);return `<li><button type="button" data-jt="${k}" aria-pressed="${lbTier===k}"${rr?"":" disabled"} aria-label="${esc(nm)}: ${c} ratings">${ring(k,"xs")}<span class="bar"><i style="width:${c/dmax*100}%;background:var(--${k})"></i></span><b>${c} · ${dn?Math.round(c/dn*100):0}%</b></button></li>`}).join("")}</ul>
  <ol class="lb">${lshown.map(o=>`<li><button type="button" data-r="${esc(o.r.id)}"><span class="rk">${pad(o.rk)}</span><span><b>${esc(o.r.name)}</b><small><span class="pd" style="--pc:${pc(o.r.park)}"></span>${o.r.park}${who?" · "+esc(TN[tierFor(o.avg)]):` · ${o.n} rating${o.n===1?"":"s"}`}</small></span><span class="sc">${who?ring(tierFor(o.avg),"sm"):`<b>${fmt1(o.avg)}</b><span class="dist">${TIERS.map(([k])=>o.c[k]?`<i style="flex:${o.c[k]};background:var(--${k})"></i>`:"").join("")}</span>`}</span></button></li>`).join("")}</ol>
  ${lr.length>10?`<button type="button" class="more" data-more="lb">${lbAll?"Show fewer ▴":`Show all ${lr.length} ▾`}</button>`:""}`:`<p class="empty">Nothing ranked here yet.</p>`}`}
  ${tripBoard()}
  <h2 class="h"><span>Trip awards</span><span class="lbl">${open?"Final":"Jan 9"}</span></h2><span class="h2s">${open?"Final results from the trip.":"Locked until Saturday, Jan 9 at 12:00 am."}</span>
  <div class="aws">${AWARDS.map(([k,t],i)=>{const a=A[k];return `<div class="aw${a?" won":""}"><span class="circ">${a?"✦":pad(i+1)}</span><b>${t}</b>${open?(a?`<span>${esc(a.who)}</span><small>${esc(a.st)}</small>`:`<small>Not enough rankings</small>`):""}</div>`}).join("")}</div>
  <div class="foot"><span>WDW TRIP '27</span><span>✦</span><span>FAMILY RANKS</span></div>`;
}
// one person's rankings, opened right under the party grid
function personPanel(who,rows,dc,dn,pl){
  const nm=esc(nameOf(who)),me=who.id===myId,cmp=!me&&!!meDoc(),mt=cmp?myTiers():{};
  const all=Object.entries(tiersOf(who)).filter(([id,v])=>tierOf(v)&&rideById(id));
  const avg=all.length?all.reduce((q,[,v])=>q+SCORE[v.t],0)/all.length:0;
  const groups=TIERS.filter(([k])=>!lbTier||lbTier===k).map(([k,tn])=>{const rs=rows.filter(o=>tierFor(o.avg)===k);if(!rs.length)return "";
    return `<h4 class="pt">${ring(k,"xs")}<span>${esc(tn)}</span><small>${rs.length}</small></h4><ul class="pl">${rs.map(o=>{const y=tierOf(mt[o.r.id]);
      return `<li><button type="button" data-r="${esc(o.r.id)}"><span class="pd" style="--pc:${pc(o.r.park)}"></span><b>${esc(o.r.name)}</b>${!cmp?"":y?`<span class="you" title="Your tier: ${esc(TN[y])}">you ${ring(y,"xs")}</span>`:`<span class="you">you —</span>`}</button></li>`}).join("")}</ul>`}).join("");
  let tm="";
  if(cmp){const th=tiersOf(who),both=Object.keys(mt).filter(id=>tierOf(mt[id])&&tierOf(th[id])&&rideById(id));
    if(both.length>=3){const d=both.map(id=>({id,a:th[id].t,b:mt[id].t,g:Math.abs(SCORE[th[id].t]-SCORE[mt[id].t])}));
      const pct=Math.round(d.reduce((q,x)=>q+1-x.g/4,0)/d.length*100),same=d.filter(x=>!x.g).length,close=d.filter(x=>x.g===1).length;
      tm=`<div class="tmatch">${mg(mgTarget(pct),[`Same${" ".repeat(3)}${same}`,`Close${" ".repeat(2)}${close}`,`Split${" ".repeat(2)}${d.length-same-close}`,`Taste match · ${d.length} rides`],"mgtm")}</div>`}
    else tm=`<p class="tm0">Rank a few of the same rides to see how your taste matches.</p>`}
  return `<section class="pp soft" id="ppPanel" aria-label="${nm}'s rankings">
  <div class="pph"><span class="circ">${esc(initial(who))}</span><div><h3 class="h">${me?"Your rankings":nm+"'s rankings"}</h3><small>${all.length?`${all.length} ranked · avg ${fmt1(avg)} · ${esc(TN[tierFor(avg)])}`:"Nothing ranked yet"}${pl!=="All parks"?" · "+esc(pl):""}</small></div><button type="button" class="ppx" data-f="avg" aria-label="Back to the family view">✕</button></div>
  ${dn?(()=>{const c=TIERS.map(([k])=>dc[k]||0),top=TIERS[c.indexOf(Math.max(...c))][1];return mg(mgSpread(c),["Mostly",esc(top),`${dn} ranked${pl!=="All parks"?" · "+esc(pl):""}`],"mgsp")})():""}
  ${tm}
  ${rows.length?`<ul class="dsl">${TIERS.map(([k,n])=>{const c=dc[k]||0;return `<li><button type="button" data-jt="${k}" aria-pressed="${lbTier===k}"${c?"":" disabled"} aria-label="${esc(n)}: ${c} rides">${ring(k,"xs")}<span class="bar"><i style="width:${dn?c/Math.max(...TIERS.map(([q])=>dc[q]||0))*100:0}%;background:var(--${k})"></i></span><b>${c}</b></button></li>`}).join("")}</ul>${groups}`
  :`<p class="empty">${all.length?`Nothing ranked in ${esc(pl)} yet.`:me?"Rank a ride and it shows up here.":nm+" hasn't ranked anything yet."}</p>`}
  </section>`;
}
// FAMILY · a park's page, opened from the star chart
const HERO_OF={MK:"mk",EP:"ep",HS:"hs",AK:"ak"};
let openParkK=null;
function distOf(id){const c={};for(const p of named()){const k=tierOf(tiersOf(p)[id]);if(k)c[k]=(c[k]||0)+1}return c}
function lbRow(o,rk){const c=distOf(o.r.id);return `<li><button type="button" data-r="${esc(o.r.id)}"><span class="rk">${pad(rk)}</span><span><b>${esc(o.r.name)}</b><small>${esc(TN[o.f.t])} · ${o.f.n} rating${o.f.n===1?"":"s"}</small></span><span class="sc"><b>${fmt1(o.f.avg)}</b><span class="dist">${TIERS.map(([k])=>c[k]?`<i style="flex:${c[k]};background:var(--${k})"></i>`:"").join("")}</span></span></button></li>`}
function renderPark(){
  const k=openParkK;if(!k)return;
  const st=parkStats()[k],fa=famAverage(),mt=myTiers(),all=rides().filter(r=>r.park===k);
  const rated=all.map(r=>({r,f:fa[r.id]})).filter(x=>x.f).sort((a,b)=>b.f.avg-a.f.avg||b.f.n-a.f.n||a.r.name.localeCompare(b.r.name));
  const top=rated.filter(x=>x.f.avg>=2.5).slice(0,5),low=rated.filter(x=>x.f.avg<2.5).reverse().slice(0,2),mine=all.filter(r=>tierOf(mt[r.id])).length,avg=st.n?st.s/st.n:0;
  $("pkImg").src=`hero-${HERO_OF[k]}.webp?v=1`;
  $("pkLab").textContent=`${k} · ${all.length} attractions`;
  $("pkT").textContent=PN[k];
  $("pkBody").innerHTML=`<div class="specs"><div><span class="lbl">Family avg</span><b>${st.n?fmt1(avg):"—"}</b></div><div><span class="lbl">Ratings</span><b>${st.n}</b></div><div><span class="lbl">You ranked</span><b>${mine} / ${all.length}</b></div></div>
  ${st.n?`<p class="pkv">${ring(tierFor(avg),"sm")}<span>The family rates ${esc(PN[k])} <b>${esc(TN[tierFor(avg)])}</b> overall</span></p>`:""}
  ${top.length>=3?podiumHTML(top.map(x=>({r:x.r,avg:x.f.avg}))):""}
  <h2 class="h"><span>Top rides</span><span class="lbl">Family avg</span></h2>
  ${top.length?`<ol class="lb">${top.map((o,i)=>lbRow(o,i+1)).join("")}</ol>`:`<p class="empty">${rated.length?"No ride here has made Classic yet.":`Nobody has ranked a ${esc(PN[k])} ride yet.`}</p>`}
  ${low.length?`<h2 class="h"><span>Least loved</span></h2><ol class="lb">${low.map(o=>lbRow(o,rated.indexOf(o)+1)).join("")}</ol>`:""}
  <button type="button" class="more" data-pkall="${k}">See the full leaderboard →</button>`;
}
function openPark(k){openParkK=k;renderPark();$("parkSheet").hidden=false;const sh=$("parkSheet").querySelector(".sh");sh.scrollTop=0;sh.focus()}
function closePark(){openParkK=null;$("parkSheet").hidden=true}
function album(){
  const days=[...new Set(photos.map(x=>x.day))].sort().reverse();
  if(!days.length)return `<p class="empty">No photos yet. Pick yours on My Rank.</p>`;
  const order=named().map(p=>p.id);
  return days.map(k=>{const ps=photos.filter(x=>x.day===k).sort((a,b)=>order.indexOf(a.by)-order.indexOf(b.by));
    return `<div class="alb"><p class="lbl">${esc(dayWord(k)==="Today"?"Today · "+keyLabel(k,{month:"short",day:"numeric"}):dayShort(k))}</p><div class="ag">${ps.map(x=>{const p=personById(x.by);return `<button type="button" data-pv="${esc(x.id)}"><img src="${x.thumb}" alt="${esc(nameOf(p))}'s photo" loading="lazy"><b>${x.by===myId?"You":esc(nameOf(p))}</b>${x.cap?`<small>${esc(x.cap)}</small>`:""}</button>`}).join("")}</div></div>`}).join("");
}
const shortName=n=>n.replace(/^(Star Wars: |The Twilight Zone |Disney's |Walt Disney's |The )/,"").split(/[:\/–~(!]/)[0].trim();
function drawChart(){
  const svg=$("chart");if(!svg)return;const W=Math.round(svg.clientWidth),H=Math.round(svg.clientHeight)||380;if(!W)return;
  const cs=getComputedStyle($("pFam")),v=k=>cs.getPropertyValue(k).trim(),ink=v("--ink"),mute=v("--mute"),line=v("--line"),bg=v("--bg");
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  const L=44,R=12,T=50,B=60,cw=W-L-R,ch=H-T-B,col=cw/4,Y=x=>T+(5-x)/4*ch;
  const st=parkStats();let n=0,s=0;for(const k in st){n+=st[k].n;s+=st[k].s}
  let g="";
  for(let x=5;x>=1;x--)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(x)}" y2="${Y(x)}" stroke="${line}" stroke-dasharray="2 4"/><text x="${L-12}" y="${Y(x)+3.5}" text-anchor="end" font-size="11" font-weight="500" font-family="IBM Plex Mono,monospace" fill="${mute}">${x}</text>`;
  if(n)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(s/n)}" y2="${Y(s/n)}" stroke="${ink}" stroke-width=".8" opacity=".5"/>`;
  const pts=[];
  PARKS.forEach(([k,name],i)=>{
    const x0=L+col*i,cx=x0+col/2,o=st[k],sel=famPark===k,dim=famPark!=="ALL"&&!sel;
    if(i)g+=`<line x1="${x0}" x2="${x0}" y1="${T-40}" y2="${H-6}" stroke="${line}"/>`;
    if(sel)g+=`<rect x="${x0+2}" y="${T-40}" width="${col-4}" height="${H-T+34}" fill="${ink}" opacity=".06"/>`;
    const rs=Object.entries(o.rides).map(([id,a])=>[id,a.s/a.n,a.n]);
    g+=`<text x="${cx}" y="${T-26}" text-anchor="middle" font-size="10.5" font-weight="500" font-family="IBM Plex Mono,monospace" fill="${sel?ink:mute}">${SHORT[k]}</text><text x="${cx}" y="${T-13}" text-anchor="middle" font-size="9" font-family="IBM Plex Mono,monospace" fill="${mute}">${rs.length} ride${rs.length===1?"":"s"}</text>`;
    rs.forEach(([,av],j)=>{const dx=((j*37)%(col*.62))-col*.31;g+=`<circle cx="${(cx+dx).toFixed(1)}" cy="${Y(av).toFixed(1)}" r="3" fill="${v("--p"+k)}" opacity="${dim?.25:.9}"/>`});
    let body="";
    if(o.n){
      const av=o.s/o.n,sz=11+Math.min(9,o.n/4),y=Y(av);pts.push([cx,y]);
      const top=[...rs].sort((a,b)=>b[1]-a[1]||b[2]-a[2])[0],words=shortName(rideById(top[0]).name).split(" ");let l1="",l2="";
      words.forEach(w=>{if((l1+" "+w).trim().length<=11&&!l2)l1=(l1+" "+w).trim();else l2=(l2+" "+w).trim()});
      if(l2.length>13)l2=l2.slice(0,12)+"…";
      body=`<path d="M${cx} ${y-sz}Q${cx} ${y} ${cx+sz} ${y}Q${cx} ${y} ${cx} ${y+sz}Q${cx} ${y} ${cx-sz} ${y}Q${cx} ${y} ${cx} ${y-sz}Z" style="fill:var(--gold)" stroke="${bg}" stroke-width="1"/><rect x="${cx-16}" y="${y+sz+4}" width="32" height="16" rx="8" fill="${bg}" stroke="${line}"/><text x="${cx}" y="${y+sz+15.5}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="10" font-weight="600" fill="${ink}">${fmt1(av)}</text>
      <text x="${cx}" y="${H-B+22}" text-anchor="middle" font-size="8.5" letter-spacing="1" font-family="IBM Plex Mono,monospace" fill="${mute}">TOP RIDE</text><text x="${cx}" y="${H-B+36}" text-anchor="middle" font-size="10" font-weight="600" font-family="Space Grotesk,sans-serif" fill="${ink}">${esc(l1)}</text>${l2?`<text x="${cx}" y="${H-B+49}" text-anchor="middle" font-size="10" font-weight="600" font-family="Space Grotesk,sans-serif" fill="${ink}">${esc(l2)}</text>`:""}`;
    }else body=`<text x="${cx}" y="${T+ch/2+4}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="13" fill="${mute}">—</text>`;
    g+=`<g data-fp="${k}" style="cursor:pointer" opacity="${dim?.45:1}"><title>${esc(name)}${o.n?`: average ${fmt1(o.s/o.n)} from ${o.n} rating${o.n===1?"":"s"}`:": no ratings yet"}</title><rect x="${x0}" y="${T-40}" width="${col}" height="${H-T+34}" fill="transparent"/>${body}</g>`;
  });
  if(pts.length>1)g=`<polyline points="${pts.map(p=>p.map(z=>z.toFixed(1)).join(",")).join(" ")}" fill="none" style="stroke:var(--gold)" stroke-width="1.2" stroke-dasharray="3 4"/>`+g;
  svg.innerHTML=g;
}

function renderAll(){
  applySkins();renderTrip();renderFood();renderList();renderStamps();renderFam();renderPark();applySkins();
  requestAnimationFrame(drawChart);
}

// sheet
function fillPicks(){
  $("pick").querySelectorAll("[data-t]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===pickT));
  document.querySelectorAll("[data-per]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.per===pickP));
  $("perTh").style.transform=`translateX(${PERI[pickP]*100}%)`;
  $("go").disabled=!pickT;$("shRank").disabled=!pickT;$("shNext").disabled=!pickT;
}
// the ride sheet is steps 2 and 3 of logging: 1 ride (picked already), 2 tier, 3 when & who
let shStep=2,logging=false;
function setStep(n){shStep=n;$("st2").hidden=n!==2;$("st3").hidden=n!==3;
  [...$("shSteps").children].forEach((d,i)=>d.className=i+1<n?"done":i+1===n?"cur":"");
  const sh=$("sheet").querySelector(".sh");sh.scrollTop=0;sh.focus({preventScroll:true})}
function openSheet(id,logId){
  const r=itemById(id);if(!r)return;const kw=KW[kindOf(r)];
  $("shSteps").querySelector("small").textContent="1 · "+kw.cap;$("wpBox").querySelector(".lbl").textContent=kw.with;$("wp").setAttribute("aria-label",kw.with);
  openId=id;openLog=logId||null;
  const mt=myTiers(),cur=tierOf(mt[id]),logs=myLogs(),mine=logs.filter(e=>e.r===id),lg=openLog&&logs.find(e=>e.id===openLog);
  pickT=lg?lg.t:cur;pickP=nowPeriod();
  const ws=others().map(p=>p.id),prev=mine[0]||logs[0];pickW=prev?prev.w.filter(x=>ws.includes(x)):[];
  $("shT").textContent=r.name;
  $("shS").innerHTML=`<span><span class="pd" style="--pc:${pc(r.park)}"></span>${esc(PN[r.park])}</span><span>${mine.length?`↻ ${kw.again} #${mine.length+1}`:"First time logging it"}</span>${lg?`<span>Opened from ${esc(dayWord(lg.k))} · ${PERN[lg.p]}</span>`:""}`;
  $("pick").innerHTML=TIERS.map(([t,n])=>`<button type="button" data-t="${t}" style="--c:var(--${t})">${ring(t)}<span>${esc(n)}<small>Tier ${t}</small></span><span class="ck" aria-hidden="true">✓</span></button>`).join("");
  const os=others();$("wpBox").hidden=!os.length;
  $("wp").innerHTML=os.map(p=>`<button type="button" data-w="${esc(p.id)}" aria-pressed="${pickW.includes(p.id)}"><span class="circ">${esc(initial(p))}</span>${esc(nameOf(p))}</button>`).join("");
  logging=false;$("go").innerHTML="Log it ✦";
  $("shN").value="";
  $("shDel").hidden=!lg;$("shRemove").hidden=!cur;
  const fm=others().map(p=>({p,t:tierOf(tiersOf(p)[id])})).filter(x=>x.t);
  const fsp=famSpreadHTML(id);
  $("shFam").innerHTML=fsp+(fm.length?`<p class="lbl">The family says</p>`+TIERS.filter(([k])=>fm.some(x=>x.t===k)).map(([k,n])=>`<div class="fr">${ring(k,"xs")}<em>${esc(n)}</em><span>${esc(joinN(fm.filter(x=>x.t===k).map(x=>nameOf(x.p))))}</span></div>`).join(""):"");
  $("shFam").hidden=!fm.length&&!fsp;
  fillPicks();
  $("sheet").hidden=false;setStep(2);
}
function closeSheet(){openId=null;openLog=null;$("sheet").hidden=true}

function ready(){
  if(!fam){note("Open the private family link to join in.");return false}
  if(!fs||!loaded){toast("Still connecting. Try again in a few seconds.");return false}
  if(!myId||!myName()){openJoin();return false}
  return true;
}
const meRef=()=>doc(fs,"families",fam,"people",myId);
// resolves true once the family's copy has it (with no signal that waits until you're back online), false if it failed
function save(data){
  count("w",1);useSent=Date.now();LS.set("useSent",String(useSent));
  return setDoc(meRef(),Object.assign(data,{use:{[use.day]:{[DEV]:{r:use.r,w:use.w,d:use.d}}},updated:Date.now()}),{merge:true}).then(()=>true,e=>{
    toast(e&&e.code==="permission-denied"?"This link isn't working. Ask for the family link again.":"Couldn't save. Check your connection.");
    return false;
  });
}
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function tierVal(id,t,now){const pv=myTiers()[id];return{t,at:now,first:(pv&&(pv.first||pv.at))||now}}
async function logRide(){
  if(!openId||!pickT||logging||!ready())return;
  const id=openId,t=pickT,now=Date.now(),lid=newId("l"),before=myTiers()[id]?{...myTiers()[id]}:null;
  const w=others().map(p=>p.id).filter(x=>pickW.includes(x));
  logging=true;$("go").innerHTML='<span class="spin" aria-hidden="true"></span>Logging…';
  const done=landDoneBy(id);if(done)holdRide=id;
  const saving=save({tiers:{[id]:tierVal(id,t,now)},logs:{[lid]:{r:id,t,at:now,p:pickP,w,n:$("shN").value.trim().slice(0,80)}}});
  unsent.add(lid);
  const rt=()=>{renderTrip();applySkins()};
  saving.then(ok=>{unsent.delete(lid);if(ok){justSent.add(lid);setTimeout(()=>{justSent.delete(lid);rt()},4000)}rt()});
  const fast=await Promise.race([saving,new Promise(r=>setTimeout(()=>r(null),700))]);
  logging=false;justLogged=lid;justStamp=rideById(id)&&!stampsOf(myId)[id]?id:null;closeSheet();if(done)landMoment(done);else celebrate(t);setTimeout(()=>{justStamp=null},2500);
  toast(offline||(fast===null&&navigator.onLine===false)?`Saved on your phone · it sends when you have signal`:done?`Stamped · ${done.n} complete ✦`:`Logged · ${TN[t]} · ${itemById(id).name}`,()=>{unsent.delete(lid);save({logs:{[lid]:null},tiers:{[id]:before}});toast("Undone. That log is gone.")});
  if(page===2)go(0);
}
function rankOnly(){
  if(!openId||!pickT||!ready())return;
  const id=openId,t=pickT;save({tiers:{[id]:tierVal(id,t,Date.now())}});
  closeSheet();celebrate(t);toast(`${TN[t]}: ${itemById(id).name}`);
}
function celebrate(t){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const fx=$("fx");
  if(t==="D")fx.innerHTML=Array.from({length:9},(_,i)=>{const a=i/9*6.28;return `<i class="puff" style="--s:${70+Math.random()*60}px;--x:${Math.cos(a)*90}px;--y:${Math.sin(a)*60}px;animation-delay:${i*40}ms"></i>`}).join("");
  else{const n={S:20,A:12,B:10,C:7}[t],sz={S:24,A:19,B:17,C:14}[t];
    fx.innerHTML=Array.from({length:n},(_,i)=>{const a=i/n*6.28+Math.random()*.4,d=90+Math.random()*(t==="S"?140:80);return `<i style="color:var(--${t});font-size:${sz*(.6+Math.random()*.6)}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;--r:${Math.random()*180}deg;animation-delay:${Math.random()*80}ms">✦</i>`}).join("")}
  clearTimeout(celebrate.h);celebrate.h=setTimeout(()=>fx.innerHTML="",1500);
}

// photos: shrink on the phone, then save a small square thumbnail (shown in lists) and a larger copy (opened on tap)
async function shrink(file){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
    const W=img.naturalWidth,H=img.naturalHeight;if(!W||!H)throw 0;
    const mk=(max,q)=>{const k=Math.min(1,max/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);return{d:c.toDataURL("image/jpeg",q),w,h}};
    let full=mk(1440,.78);if(full.d.length>780000)full=mk(1200,.68);if(full.d.length>780000)full=mk(960,.6);
    const T=480,c=document.createElement("canvas"),z=Math.min(W,H);c.width=T;c.height=T;c.getContext("2d").drawImage(img,(W-z)/2,(H-z)/2,z,z,0,0,T,T);
    return{full:full.d,thumb:c.toDataURL("image/jpeg",.7),w:full.w,h:full.h};
  }finally{URL.revokeObjectURL(url)}
}
function pickPhoto(day){if(!ready())return;photoDay=day;$("photoIn").value="";$("photoIn").click()}
$("photoIn").addEventListener("change",async()=>{
  const f=$("photoIn").files&&$("photoIn").files[0];if(!f||!photoDay)return;
  toast("Getting your photo ready…");
  try{pending=await shrink(f)}catch(e){toast("Couldn't open that photo. Try another one.");return}
  $("toast").classList.remove("on");
  const had=photoOf(myId,photoDay);
  $("phImg").src=pending.full;$("phT").textContent=dayWord(photoDay)==="Today"?"Today's favourite":keyLabel(photoDay,{weekday:"long"})+"'s favourite";
  $("phS").textContent=dayShort(photoDay)+(had?" · replaces the one you picked":"");
  $("phCap").value=had&&had.cap||"";$("photoSheet").hidden=false;$("photoSheet").querySelector(".sh").focus({preventScroll:true});
});
async function savePhoto(){
  if(!pending||!photoDay||!ready())return;
  const id=photoId(myId,photoDay),cap=$("phCap").value.trim().slice(0,60),at=Date.now(),p=pending,day=photoDay;
  closePhotoSheet();toast("Saved: your photo of the day ✦");celebrate("S");
  try{
    count("w",2);
    await setDoc(doc(fs,"families",fam,"photoFull",id),{by:myId,day,img:p.full,at});
    await setDoc(doc(fs,"families",fam,"photos",id),{by:myId,day,thumb:p.thumb,cap,w:p.w,h:p.h,at});
  }catch(e){toast(e&&e.code==="permission-denied"?"This link isn't working. Ask for the family link again.":"Couldn't save the photo. Check your connection.")}
}
function closePhotoSheet(){$("photoSheet").hidden=true;pending=null;$("phImg").removeAttribute("src")}
async function viewPhoto(id){
  const x=photos.find(y=>y.id===id);if(!x)return;viewId=id;
  const p=personById(x.by),mine=x.by===myId;
  $("pvImg").src=x.thumb;$("pvImg").alt=nameOf(p)+"'s photo";
  $("pvMeta").innerHTML=`<b>${mine?"You":esc(nameOf(p))}</b> · ${esc(dayShort(x.day))}${x.cap?`<span>“${esc(x.cap)}”</span>`:""}`;
  $("pvMine").hidden=!mine;$("pvChange").hidden=x.day!==dayKey(Date.now());$("pv").hidden=false;$("pvClose").focus({preventScroll:true});
  try{const d=await getDoc(doc(fs,"families",fam,"photoFull",id));if(!(d.metadata&&d.metadata.fromCache))count("r",1);if(viewId===id&&d.exists()&&d.data().img)$("pvImg").src=d.data().img}catch(e){}
}
function closeView(){viewId=null;$("pv").hidden=true;$("pvImg").removeAttribute("src")}
async function removePhoto(){
  const x=photos.find(y=>y.id===viewId);if(!x||x.by!==myId||!ready())return;closeView();toast("Photo removed");
  try{count("d",2);await deleteDoc(doc(fs,"families",fam,"photos",x.id));await deleteDoc(doc(fs,"families",fam,"photoFull",x.id))}catch(e){toast("Couldn't remove it. Check your connection.")}
}
$("phSave").addEventListener("click",savePhoto);
$("phCancel").addEventListener("click",closePhotoSheet);
$("photoSheet").addEventListener("click",e=>{if(e.target===$("photoSheet"))closePhotoSheet()});
$("pvClose").addEventListener("click",closeView);
$("pv").addEventListener("click",e=>{if(e.target===$("pv")||e.target.classList.contains("pvb"))closeView()});
$("pvChange").addEventListener("click",()=>{const x=photos.find(y=>y.id===viewId);if(!x)return;closeView();pickPhoto(x.day)});
$("pvRemove").addEventListener("click",removePhoto);

// join / rename
function openJoin(){
  const list=named();
  $("joinWho").innerHTML=list.length?`<p class="sub">Already joined on another phone? Tap your name.</p><div class="ppl2">`+list.map(p=>`<button type="button" data-me="${esc(p.id)}" aria-pressed="${p.id===myId}">${esc(nameOf(p))}</button>`).join("")+`</div><p class="sub">Or type a name to join as someone new.</p>`:"";
  $("nameIn").value=myName();$("nameErr").textContent="";$("nameErr").dataset.n="";
  $("nmT").textContent=myName()?"Change your name":"Welcome to WDW Trip '27!";
  $("nameSheet").hidden=false;
}
function confirmName(n){
  const el=$("nameErr");
  if(el.dataset.n===n){el.dataset.n="";el.textContent="";return true}
  el.dataset.n=n;el.textContent=`Someone is already called ${n}. Tap their name above if that's you, or tap Save again to join as a second ${n}.`;
  return false;
}

// iPhone home-screen apps on some iOS versions get a screen that already stops above the home bar:
// then the tab bar doesn't need its own space for it, so the buttons sit lower
function vpFix(){const sa=navigator.standalone||matchMedia("(display-mode: standalone)").matches,port=innerHeight>innerWidth;
  document.documentElement.classList.toggle("shortvp",!!(sa&&port&&screen.height-innerHeight>=20))}
vpFix();addEventListener("resize",vpFix);
// pager
const pager=$("pager");
function go(i,instant){pager.scrollTo({left:i*pager.clientWidth,behavior:instant?"auto":"smooth"})}
const HASH=["trip","food","log","stamps","family"];
function setPage(i){
  if(i===page)return;page=i;
  document.querySelectorAll("[data-go]").forEach(b=>b.setAttribute("aria-selected",+b.dataset.go===i));
  syncRoot();history.replaceState(null,"",location.search+(i?"#"+HASH[i]:""));
  if(i===4)requestAnimationFrame(drawChart);
  if(i===2)autoPark();
}
pager.addEventListener("scroll",()=>{const w=pager.clientWidth;if(w)setPage(Math.round(pager.scrollLeft/w))},{passive:true});
// swipes: up/down only scrolls the page; a clearly sideways swipe changes pages (no side-to-side sway)
{let x0=0,y0=0,t0=0,sl0=0,lock=null,on=false;
pager.addEventListener("touchstart",e=>{if(e.touches.length!==1||e.target.closest(".parks,.quick")){on=false;return}const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();sl0=pager.scrollLeft;lock=null;on=true},{passive:true});
pager.addEventListener("touchmove",e=>{if(!on)return;const t=e.touches[0],dx=t.clientX-x0,dy=t.clientY-y0;
  if(!lock){if(!e.cancelable){lock="y";return}if(Math.abs(dx)<12&&Math.abs(dy)<12)return;lock=Math.abs(dx)>Math.abs(dy)*2?"x":"y"}
  if(lock!=="x")return;if(e.cancelable)e.preventDefault();
  const w=pager.clientWidth,max=w*4;let v=sl0-dx;if(v<0)v/=3;if(v>max)v=max+(v-max)/3;pager.scrollLeft=Math.max(0,Math.min(max,v))},{passive:false});
const end=e=>{if(!on)return;on=false;if(lock!=="x")return;const t=e.changedTouches[0],dx=t.clientX-x0,w=pager.clientWidth,fast=Math.abs(dx)/Math.max(1,Date.now()-t0)>.4;
  const from=Math.round(sl0/w);let to=from;if(dx<-w*.25||(fast&&dx<-30))to=from+1;else if(dx>w*.25||(fast&&dx>30))to=from-1;go(Math.max(0,Math.min(4,to)))};
pager.addEventListener("touchend",end,{passive:true});pager.addEventListener("touchcancel",end,{passive:true});}
new ResizeObserver(()=>{go(page,true);drawChart()}).observe(pager);

document.addEventListener("click",e=>{
  const sl=e.target.closest("[data-pday]");if(sl){const d=sl.dataset.pday,ph=photoOf(myId,d);if(ph)viewPhoto(ph.id);else if(d===dayKey(Date.now()))pickPhoto(d);return}
  if(e.target.closest("#fact")){nextFact();clearInterval(factT);factT=setInterval(nextFact,15000);return}
  const pd=e.target.closest("[data-pd]");if(pd){planDay=pd.dataset.pd;renderPlanSheet();$("plList").scrollTop=0;return}
  if(e.target.closest("[data-plan]")){openPlan();return}
  const pv=e.target.closest("[data-pv]");if(pv){viewPhoto(pv.dataset.pv);return}
  const g=e.target.closest("[data-go]");if(g){const i=+g.dataset.go;if(i===page)pages()[i].scrollTo({top:0,behavior:"smooth"});else go(i);return}
  const sk=e.target.closest("[data-sk]");if(sk){skin=sk.dataset.sk;LS.set("skin",skin);applySkins();requestAnimationFrame(drawChart);return}
  const m=e.target.closest("[data-me]");if(m){myId=m.dataset.me;LS.set("me",myId);$("nameSheet").hidden=true;toast("Welcome back, "+myName()+"!");renderAll();return}
  if(e.target.closest("#nameBtn")){if(fam)openJoin();else note("This page needs the private family link. Ask whoever planned the trip to send it to you.");return}
  const mo=e.target.closest("[data-more]");if(mo){if(mo.dataset.more==="rec"){recAll=!recAll;renderTrip();applySkins()}else{lbAll=!lbAll;renderFam();applySkins();drawChart()}return}
  const gm=e.target.closest("[data-game]");if(gm){openGame(gm.dataset.game,gm.dataset.gday,+gm.dataset.gi);return}
  if(e.target.closest("[data-backup]")){backup();return}
  if(e.target.closest("[data-gmore]")){gOpen=!gOpen;if(!gOpen)gDay=null;renderTrip();applySkins();return}
  const gp=e.target.closest("[data-gpast]");if(gp){gDay=+gp.dataset.gpast;renderTrip();applySkins();return}
  if(e.target.closest("[data-foot]")){const n=Date.now();footTaps=footTaps.filter(x=>n-x<3000);footTaps.push(n);
    if(footTaps.length>=5){footTaps=[];const on=LS.get("admin")!=="1";LS.set("admin",on?"1":"0");toast(on?"Firebase usage panel on · only on this phone":"Firebase usage panel off");renderTrip();applySkins()}return}
  const fdk=e.target.closest("[data-fdk]");if(fdk){foodKind=fdk.dataset.fdk;renderFood();applySkins();return}
  const flk=e.target.closest("[data-flk]");if(flk){foodLog=flk.dataset.flk;renderFood();applySkins();return}
  const fpk=e.target.closest("[data-fpk]");if(fpk){foodPark=fpk.dataset.fpk;foodManual=true;renderFood();applySkins();return}
  const ld=e.target.closest("[data-land]");if(ld){const v=ld.dataset.land;stampLand=v==="-1"?null:v;renderStamps();applySkins();$("pStamps").scrollTo(0,0);return}
  const ta=e.target.closest("[data-ta]");if(ta){triviaAnswer(+ta.dataset.ta);return}
  const tl=e.target.closest("[data-tl]");if(tl){timelineTap(+tl.dataset.tl);return}
  if(e.target.closest("[data-tla]")){timelineCheck();return}
  const gw=e.target.closest("[data-gw]");if(gw){groupsTap(gw.dataset.gw);return}
  const ga=e.target.closest("[data-ga]");if(ga){groupsAct(ga.dataset.ga);return}
  const xc=e.target.closest("[data-xc]");if(xc){miniCell(xc.dataset.xc);return}
  const xn=e.target.closest("[data-xn]");if(xn){miniNav(xn.dataset.xn);return}
  const gk=e.target.closest("[data-key]");if(gk){gameKey(gk.dataset.key);return}
  const fk=e.target.closest("[data-fk]");if(fk){famKind=fk.dataset.fk;lbTier=null;lbAll=false;renderFam();applySkins();drawChart();return}
  const pk=e.target.closest("[data-pk]");if(pk){park=pk.dataset.pk;parkManual=true;renderParks();renderList();return}
  const fp=e.target.closest("[data-fp]");if(fp){openPark(fp.dataset.fp);return}
  const pa=e.target.closest("[data-pkall]");if(pa){famPark=pa.dataset.pkall;lbAll=false;lbTier=null;famSel="avg";closePark();renderFam();applySkins();drawChart();requestAnimationFrame(()=>{const h=[...$("pFam").querySelectorAll("h2")].find(x=>/Leaderboard/.test(x.textContent));if(h)h.scrollIntoView({block:"start"})});return}
  const f=e.target.closest("[data-f]");if(f){famSel=famSel===f.dataset.f?"avg":f.dataset.f;lbTier=null;lbAll=false;renderFam();applySkins();drawChart();if(famSel!=="avg")requestAnimationFrame(()=>{const h=$("partyH");if(h)h.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})});return}
  const jt=e.target.closest("[data-jt]");if(jt){lbTier=lbTier===jt.dataset.jt?null:jt.dataset.jt;lbAll=false;renderFam();applySkins();drawChart();return}
  const r=e.target.closest("[data-r]");if(r&&!r.closest("#sheet")){openSheet(r.dataset.r,r.dataset.log);return}
  const t=e.target.closest("#pick [data-t]");if(t){pickT=t.dataset.t;fillPicks();return}
  const pp=e.target.closest("[data-per]");if(pp){pickP=pp.dataset.per;fillPicks();return}
  const w=e.target.closest("[data-w]");if(w){const id=w.dataset.w;pickW=pickW.includes(id)?pickW.filter(x=>x!==id):pickW.concat(id);w.setAttribute("aria-pressed",pickW.includes(id));return}
});
$("go").addEventListener("click",logRide);
$("shRank").addEventListener("click",rankOnly);
$("shRemove").addEventListener("click",()=>{const id=openId;if(!id||!ready())return;closeSheet();save({tiers:{[id]:null}});toast("Ranking removed")});
$("shDel").addEventListener("click",()=>{const lid=openLog;if(!lid||!ready())return;closeSheet();save({logs:{[lid]:null}});toast("Log deleted")});
$("shClose").addEventListener("click",closeSheet);
$("shNext").addEventListener("click",()=>{if(pickT)setStep(3)});
$("shBack").addEventListener("click",()=>setStep(2));
$("sheet").addEventListener("click",e=>{if(e.target===$("sheet"))closeSheet()});
$("planSheet").addEventListener("click",e=>{if(e.target===$("planSheet"))closePlan()});
$("parkSheet").addEventListener("click",e=>{if(e.target===$("parkSheet"))closePark()});
$("pkClose").addEventListener("click",closePark);
$("plClose").addEventListener("click",closePlan);
$("gameSheet").addEventListener("click",e=>{if(e.target===$("gameSheet"))closeGame()});
$("gClose").addEventListener("click",closeGame);
initGames({$,esc,toast,LS,celebrate,onDone(k,day,res){if(ready())save({games:{[day]:{[k]:res}}});renderTrip();renderFam();applySkins();drawChart()}});
$("nameSheet").addEventListener("click",e=>{if(e.target===$("nameSheet"))$("nameSheet").hidden=true});
document.addEventListener("keydown",e=>{
  if(gameOpen()){if(e.key==="Escape"){closeGame();return}if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==="Enter"||e.key==="Backspace"||/^[a-z1-4]$/i.test(e.key)){e.preventDefault();gameKey(e.key.length===1?e.key.toUpperCase():e.key)}return}
  if(e.key==="Escape"){if(!$("sheet").hidden){closeSheet();return}closePlan();closePark();$("nameSheet").hidden=true;closePhotoSheet();closeView();return}
  if(!$("sheet").hidden||!$("parkSheet").hidden||!$("nameSheet").hidden||!$("photoSheet").hidden||!$("pv").hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==="ArrowRight")go(Math.min(4,page+1));if(e.key==="ArrowLeft")go(Math.max(0,page-1));
});
$("q").addEventListener("input",renderList);
$("nameForm").addEventListener("submit",e=>{
  e.preventDefault();
  const n=$("nameIn").value.trim().slice(0,30);if(!n)return;
  if(!fs||!loaded){toast("Still connecting. Try again in a few seconds.");return}
  const taken=named().find(p=>p.id!==myId&&nameOf(p).toLowerCase()===n.toLowerCase());
  if(taken&&!confirmName(n))return;
  if(!myId){myId=newId("p");LS.set("me",myId)}
  $("nameSheet").hidden=true;
  save({name:n});toast("Hi, "+n+"!");
});
async function addItem(n,p,kind,input){
  if(!n||!ready())return;
  if(ofKind(kind).some(r=>r.park===p&&norm(r.name)===norm(n))){toast("That one's already on the list");return}
  try{count("w",1);await addDoc(collection(fs,"families",fam,"rides"),Object.assign({name:n,park:p,by:myId,at:Date.now()},kind==="ride"?{}:{kind}));if(input)input.value="";toast("Added "+n)}
  catch(err){toast("Couldn't add that "+KW[kind].one)}
}
document.addEventListener("submit",e=>{if(e.target.id!=="fAdd")return;e.preventDefault();const i=$("fAddName");addItem(i.value.trim().slice(0,80),foodPark,foodLog,i)});
$("addForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const n=$("addName").value.trim().slice(0,80),p=$("addPark").value;
  if(!n||!ready())return;
  if(ofKind(logKind).some(r=>r.park===p&&norm(r.name)===norm(n))){toast("That one's already on the list");return}
  try{count("w",1);await addDoc(collection(fs,"families",fam,"rides"),Object.assign({name:n,park:p,by:myId,at:Date.now()},logKind==="ride"?{}:{kind:logKind}));$("addName").value="";toast("Added "+n)}
  catch(err){toast("Couldn't add that "+KW[logKind].one)}
});
// refresh dates and unlock awards while the page stays open
let lastDay=dayKey(Date.now()),wasOpen=Date.now()>=UNLOCK;
function refreshPlan(){const el=$("plan");if(el)el.outerHTML=renderPlan();const g=$("heroG");if(g)g.innerHTML=greetHTML(myName());if(!$("planSheet").hidden)renderPlanSheet()}
setInterval(()=>{const d=dayKey(Date.now()),o=Date.now()>=UNLOCK;if(d!==lastDay||o!==wasOpen){lastDay=d;wasOpen=o;renderAll();if(!$("planSheet").hidden)renderPlanSheet()}else refreshPlan()},60000);

// start
renderParks();renderAll();
{const i=HASH.indexOf(location.hash.slice(1));if(i>0){requestAnimationFrame(()=>{go(i,true);setPage(i)})}}

// SPLASH · the app icon while it loads; it fades away once the family's data is on screen (at least ~0.9 s, at most 6 s)
let splashGone=false;
function hideSplash(){if(splashGone)return;splashGone=true;const el=document.getElementById("splash");if(!el)return;
  setTimeout(()=>{el.classList.add("out");setTimeout(()=>el.remove(),700)},Math.max(0,900-performance.now()))}
setTimeout(hideSplash,6000);
if(!fam){
  hideSplash();
  note("This page needs the private family link. Ask whoever planned the trip to send it to you.");
}else{
  note("Loading your family's rankings…");
  const tm=setTimeout(()=>{if(!loaded)note("Can't reach the family's rankings yet. Check your signal; this will update by itself.")},10000);
  try{
    const app=initializeApp(firebaseConfig);
    let cache;try{cache=persistentLocalCache({tabManager:persistentMultipleTabManager()})}catch(e){}
    fs=initializeFirestore(app,Object.assign({experimentalForceLongPolling:true},cache?{localCache:cache}:{}));
    const auth=getAuth(app);
    let started=false,offT=0;
    onAuthStateChanged(auth,u=>{
      if(!u){signInAnonymously(auth).catch(()=>{if(!loaded)note("Couldn't connect. Check your signal and reopen the page.")});return}
      if(started)return;started=true;
      onSnapshot(collection(fs,"families",fam,"people"),{includeMetadataChanges:true},s=>{
        tally("people",s);
        people=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));if(!s.metadata.fromCache||!raw.people.length)raw.people=people;
        const md=myId&&s.docs.find(d=>d.id===myId);myPending=!!(md&&md.metadata&&md.metadata.hasPendingWrites);
        const off=s.metadata.fromCache;offline=off;
        // live data, or this phone's saved copy if it already has your list (no signal at the park)
        if(!loaded&&(!off||(myId&&s.docs.some(d=>d.id===myId)))){
          loaded=true;clearTimeout(tm);
          if(!myId||!meDoc())openJoin();
        }
        clearTimeout(offT);if(loaded){if(off)offT=setTimeout(()=>note("No signal right now. You can still log rides; they'll sync when you're back online."),5000);else note("")}
        renderAll();if(loaded)hideSplash();
      },e=>{clearTimeout(tm);hideSplash();note(e&&e.code==="permission-denied"?"This link isn't working. Ask for the family link again.":"Couldn't load the family's rankings. Reopen the page to try again.")});
      onSnapshot(collection(fs,"families",fam,"photos"),s=>{
        tally("photos",s);raw.photos=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
        photos=s.docs.map(d=>{const x=d.data();return{id:d.id,by:String(x.by||""),day:String(x.day||""),thumb:String(x.thumb||""),cap:String(x.cap||"").slice(0,60),at:+x.at||0}}).filter(x=>x.by&&x.thumb.startsWith("data:image/")&&TRIP.includes(x.day));
        renderAll();
        if(viewId&&!photos.some(x=>x.id===viewId))closeView();
      },()=>{});
      onSnapshot(collection(fs,"families",fam,"rides"),s=>{
        tally("rides",s);raw.rides=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
        custom=s.docs.map(d=>{const x=d.data(),k=String(x.kind||"ride");return{id:"c-"+d.id,name:String(x.name||"").slice(0,80),park:String(x.park||""),kind:KW[k]?k:"ride",custom:1}}).filter(r=>r.name&&PN[r.park]);
        renderAll();
      },()=>{});
    });
  }catch(e){clearTimeout(tm);hideSplash();note("Couldn't start. Reopen the page to try again.")}
}
