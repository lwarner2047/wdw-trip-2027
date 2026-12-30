// DISNEY DAILY GAMES · a Disney trivia quiz, a groups puzzle, a mini crossword and a timeline: one of each per day, the same for everyone
import { GAME_START, TRIVIA, GROUP_LINES, MINIS, TIMELINE, BEST, BEST_FROM } from "./puzzles.js";
export { GAME_START };

// the puzzles themselves live in puzzles.js: five trivia questions, one groups puzzle and one mini per day
const GROUPS=GROUP_LINES.map(l=>l.split(";").map(c=>{const [lab,it]=c.split("|");return [lab,it.split(",")]}));
export const GAME_DAYS=Math.min(TRIVIA.length,GROUPS.length,MINIS.length,TIMELINE.length);
export const GAMES=[["t","Trivia"],["g","Groups"],["x","Mini"],["l","Timeline"]];

let A=null; // helpers from the app: $, esc, toast, save, LS, celebrate, onDone, fam(day), over(day)
let G=null; // the open game: {k, day, i, st}
let tick=null;
export function initGames(api){A=api;
  // Best Guess: the slider moves the number as you drag
  document.addEventListener("input",e=>{if(e.target.id!=="bgR"||!G||G.k!=="b"||G.st.done)return;const Q=bestFor(G.i);G.st.v=fromT(Q,+e.target.value);
    const v=A.$("bgV"),l=A.$("bgL");if(v)v.textContent=fmtB(G.st.v);if(l)l.textContent=`Lock in ${fmtB(G.st.v)} ${Q[2]}`;keep()});
  // the mini's clock stops while the app is in the background
  document.addEventListener("visibilitychange",()=>{if(!G||G.k!=="x"||G.st.done)return;
    if(document.hidden){clearInterval(tick);G.st.t=Math.floor((Date.now()-G.t0)/1000);keep()}else startClock()})}
let msgT=null;
function msg(m){const e=A.$("gMsg");e.textContent=m;e.classList.add("on");clearTimeout(msgT);msgT=setTimeout(()=>e.classList.remove("on"),1800)}
function startClock(){clearInterval(tick);G.t0=Date.now()-(G.st.t||0)*1000;tick=setInterval(()=>{G.st.t=Math.floor((Date.now()-G.t0)/1000);const e=A.$("gTime");if(e)e.textContent=fmtT(G.st.t)},1000)}

// micrographic icons for each game
export const gameIcon=k=>k==="b"?`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="10" y="46" width="80" height="8" rx="4" fill="currentColor" opacity=".45"/><rect x="10" y="46" width="52" height="8" rx="4" style="fill:var(--gold)"/>${[18,34,50,66,82].map(x=>`<rect x="${x-1}" y="64" width="2" height="8" fill="currentColor" opacity=".5"/>`).join("")}<circle cx="62" cy="50" r="13" style="fill:var(--gold)"/><circle cx="62" cy="50" r="5" fill="currentColor" opacity=".55"/></svg>`
  :k==="t"?`<svg viewBox="0 0 100 100" aria-hidden="true">${[0,1,2,3].map(i=>`<rect x="14" y="${14+i*19}" width="72" height="14" rx="7" ${i===2?'style="fill:var(--gold)"':'fill="currentColor"'} opacity="${i===2?1:.85}"/>`).join("")}</svg>`
  :k==="l"?`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="47" width="84" height="6" rx="3" fill="currentColor" opacity=".55"/>${[0,1,2,3].map(i=>`<circle cx="${18+i*21.3}" cy="50" r="${i===2?11:8}" ${i===2?'style="fill:var(--gold)"':'fill="currentColor"'}/>`).join("")}</svg>`
  :k==="g"?`<svg viewBox="0 0 100 100" aria-hidden="true">${[...Array(16)].map((_,i)=>`<rect x="${10+(i%4)*21}" y="${10+Math.floor(i/4)*21}" width="17" height="17" rx="4" ${i<4?'style="fill:var(--gold)"':'fill="currentColor"'} opacity="${i<4?1:.8}"/>`).join("")}</svg>`
  :`<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3"><rect x="14" y="14" width="72" height="72" rx="4"/><line x1="38" y1="14" x2="38" y2="86"/><line x1="62" y1="14" x2="62" y2="86"/><line x1="14" y1="38" x2="86" y2="38"/><line x1="14" y1="62" x2="86" y2="62"/></g><rect x="14" y="14" width="24" height="24" fill="currentColor"/><rect x="62" y="62" width="24" height="24" fill="currentColor"/><rect x="40" y="40" width="20" height="20" rx="2" style="fill:var(--gold)"/></svg>`;
// a result in a few characters, for the scoreboard
export function resText(k,r){if(!r)return "";
  if(k==="b")return "In";
  if(k==="t")return `${r.n}/5`;
  if(k==="l")return r.ok?`${r.n} ${r.n>1?"tries":"try"}`:"Missed";
  if(k==="g")return r.ok?(r.m?`${r.m} miss${r.m>1?"es":""}`:"Perfect"):"Out";
  return r.ok?fmtT(r.s):"Gave up"}
const fmtT=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;

// saved progress on this phone, so a half-done puzzle survives closing the app
const key=()=>`g.${G.day}.${G.k}`;
const keep=()=>A.LS.set(key(),JSON.stringify(G.st));
function load(k,day){try{return JSON.parse(A.LS.get(`g.${day}.${k}`)||"null")}catch(e){return null}}
export function localResult(k,day){const s=load(k,day);return s&&s.done?s.res:null}

export function openGame(k,day,i){
  G={k,day,i,st:load(k,day)};
  if(!G.st)G.st=k==="b"?{v:bestStart(bestFor(i))}:k==="t"?{q:0,a:[]}:k==="l"?{o:tlStart(i),lock:[],sel:null,tries:0}:k==="g"?{order:shuffle(GROUPS[i].flatMap(([,w])=>w)),sel:[],solved:[],m:0,tried:[]}:{f:{},dir:"A",cur:null,t:0};
  const S=A.$("gameSheet");S.hidden=false;S.dataset.k=k;
  A.$("gLab").textContent=`Puzzle #${i+1} · ${k==="b"?"Closest guess wins":k==="t"?"Five Disney questions":k==="l"?"Oldest at the top":k==="g"?"Four groups of four":"Disney-themed clues"}`;
  A.$("gT").textContent=k==="b"?"Best Guess":k==="t"?"Disney Trivia":k==="l"?"Disney Timeline":k==="g"?"Disney Groups":"Disney Mini";
  if(k==="t"&&!G.st.done&&G.st.a[G.st.q]!=null){if(G.st.q>=QN-1){G.st.done=1;G.st.res={n:G.st.a.filter((a,q)=>a===right(i,q)).length,ok:1};A.onDone(k,day,G.st.res);keep()}else G.st.q++}
  render();S.querySelector(".sh").focus();
  clearInterval(tick);G.give=false;A.$("gMsg").classList.remove("on");if(k==="x"&&!G.st.done)startClock();
}
export function closeGame(){if(!G)return;clearInterval(tick);if(G.k==="x"&&!G.st.done&&G.t0)G.st.t=Math.floor((Date.now()-G.t0)/1000);keep();A.$("gameSheet").hidden=true;G=null}
export const gameOpen=()=>!!G;
function finish(res){res.at=Date.now();A.$("gMsg").classList.remove("on");G.st.done=1;G.st.res=res;keep();clearInterval(tick);A.onDone(G.k,G.day,res);if(res.ok&&G.k!=="b"&&(G.k!=="t"||res.n>=4))A.celebrate("S")}
// Groups tiles: shrink a tile's text until its longest word fits on one line
let fitCv=null;
function fitTiles(){fitCv=fitCv||document.createElement("canvas").getContext("2d");
  for(const t of document.querySelectorAll(".gtile")){t.style.fontSize="";const cs=getComputedStyle(t),f=parseFloat(cs.fontSize),inner=t.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    if(!inner)continue;fitCv.font=`${cs.fontWeight} ${f}px ${cs.fontFamily}`;
    const wide=Math.max(...t.textContent.toUpperCase().split(/[\s\-/]+/).map(w=>fitCv.measureText(w).width+w.length*f*.02));
    if(wide>inner)t.style.fontSize=Math.max(7,Math.floor(f*inner/wide*10)/10)+"px"}}
function render(){const k=G.k,kb=k==="x"&&!G.st.done;A.$("gBody").innerHTML=k==="b"?bestHTML():k==="t"?triviaHTML():k==="l"?timelineHTML():k==="g"?groupsHTML():miniHTML();if(k==="g")fitTiles();A.$("gKeys").innerHTML=kb?keysHTML():"";A.$("gKeys").hidden=!kb}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// the on-screen keyboard for the mini
const KROWS=["QWERTYUIOP","ASDFGHJKL","+ZXCVBNM-"];
function keysHTML(){
  return KROWS.map(r=>`<div class="krow">${[...r].map(c=>c==="+"?`<button type="button" class="key wide" data-key="Enter">Next</button>`:c==="-"?`<button type="button" class="key wide del" data-key="Backspace" aria-label="Delete"><svg viewBox="0 0 28 20" aria-hidden="true"><path d="M9 1.5h15.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H9L1.5 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 6.5l7 7m0-7l-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>`:`<button type="button" class="key" data-key="${c}">${c}</button>`).join("")}</div>`).join("")}
export function gameKey(c){if(!G||G.st.done)return;if(G.k==="x")miniKey(c);else if(G.k==="t"&&/^[1-4]$/.test(c))triviaAnswer(+c-1)}

// TRIVIA · five Disney questions, one tap each
const QN=5;
// everyone sees the answers in the same order: a shuffle seeded by the day and the question
function opts(i,q){const o=TRIVIA[i][q].slice(1);let x=(i+1)*7919+(q+1)*104729;const r=()=>(x=(x*1103515245+12345)%2147483648)/2147483648;
  for(let j=o.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[o[j],o[k]]=[o[k],o[j]]}return o}
const right=(i,q)=>TRIVIA[i][q][1];
let tWait=null;
function triviaHTML(){const st=G.st,i=G.i,E=A.esc;
  const dots=`<div class="tdots" aria-hidden="true">${[...Array(QN)].map((_,q)=>{const a=st.a[q];return `<i class="${a==null?(q===st.q&&!st.done?"cur":""):(a===right(i,q)?"ok":"no")}"></i>`}).join("")}</div>`;
  if(st.done){const n=st.res.n;
    return dots+`<div class="gres"><b>${n}/${QN} ${n===QN?"· Perfect ✦":n>=4?"✦":""}</b><small>New quiz tomorrow at midnight</small></div>
    <ol class="trec">${TRIVIA[i].map((t,q)=>{const ok=st.a[q]===t[1];return `<li class="${ok?"ok":"no"}"><span>${E(t[0])}</span><b>${ok?"✓ ":""}${E(t[1])}</b>${ok?"":`<small>✗ You said ${E(st.a[q]||"")}</small>`}</li>`}).join("")}</ol>`}
  const q=st.q,ans=st.a[q],o=opts(i,q);
  return dots+`<span class="lbl tqn">Question ${q+1} of ${QN}</span><p class="tq">${E(TRIVIA[i][q][0])}</p>
  <div class="topts">${o.map((t,j)=>{const cls=ans==null?"":t===right(i,q)?" right":t===ans?" wrong":" dim";return `<button type="button" class="topt${cls}" data-ta="${j}"${ans!=null?" disabled":""}>${E(t)}</button>`}).join("")}</div>`}
export function triviaAnswer(j){const st=G.st;if(!G||G.k!=="t"||st.done||st.a[st.q]!=null)return;
  const t=opts(G.i,st.q)[j];if(t==null)return;st.a[st.q]=t;keep();render();
  clearTimeout(tWait);const g=G;tWait=setTimeout(()=>{if(G!==g)return;
    if(st.q>=QN-1)finish({n:st.a.filter((a,q)=>a===right(g.i,q)).length,ok:1});else st.q++;keep();render()},t===right(G.i,st.q)?800:1500)}

// TIMELINE · put five Disney moments in order, oldest at the top. Tap two to swap them. Three checks
const TL_TRIES=3;
// everyone starts from the same shuffle, with nothing already in its right place
function tlStart(i){let x=(i+1)*48271;const r=()=>(x=(x*1103515245+12345)%2147483648)/2147483648;
  for(let n=0;n<50;n++){const o=[0,1,2,3,4];for(let j=4;j>0;j--){const k=Math.floor(r()*(j+1));[o[j],o[k]]=[o[k],o[j]]}if(o.every((v,p)=>v!==p))return o}
  return [1,2,3,4,0]}
function timelineHTML(){const P=TIMELINE[G.i],st=G.st,E=A.esc;
  const row=(v,p,cls,yr)=>`<button type="button" class="tl${cls}" data-tl="${p}"${st.done||st.lock.includes(p)?" disabled":""}><span class="tln">${p+1}</span><b>${E(P.i[v][0])}</b><span class="tly">${yr?P.i[v][1]:""}</span></button>`;
  let h=`<p class="tlt">${E(P.t)}</p><div class="tlist">`;
  if(st.done)h+=[0,1,2,3,4].map(p=>row(p,p,st.res.ok?" ok":"",1)).join("");
  else h+=st.o.map((v,p)=>row(v,p,st.lock.includes(p)?" ok":st.sel===p?" on":"",st.lock.includes(p))).join("");
  h+=`</div>`;
  if(st.done)return h+`<div class="gres"><b>${st.res.ok?`Got it in ${st.res.n} ${st.res.n>1?"tries":"try"} ✦`:"Here's the right order"}</b><small>New timeline tomorrow at midnight</small></div>`;
  const dots=[...Array(TL_TRIES)].map((_,j)=>`<i class="${j<TL_TRIES-st.tries?"":"used"}"></i>`).join("");
  return h+`<div class="gmis"><span>Checks left</span><span class="dots" aria-label="${TL_TRIES-st.tries} checks left">${dots}</span></div>
  <div class="gbtns"><button type="button" class="gb go" data-tla="check">Check order</button></div>`}
export function timelineTap(p){const st=G.st;if(!G||G.k!=="l"||st.done||st.lock.includes(p))return;
  if(st.sel===null)st.sel=p;else if(st.sel===p)st.sel=null;else{[st.o[st.sel],st.o[p]]=[st.o[p],st.o[st.sel]];st.sel=null}
  keep();render()}
export function timelineCheck(){const st=G.st;if(!G||G.k!=="l"||st.done)return;
  st.tries++;st.sel=null;const right=st.o.map((v,p)=>v===p);
  if(right.every(Boolean)){finish({n:st.tries,ok:1});render();return}
  if(st.tries>=TL_TRIES){finish({n:TL_TRIES,ok:0});render();return}
  st.lock=right.map((r,p)=>r?p:-1).filter(p=>p>=0);
  const n=st.lock.length;msg(n?`${n} in the right spot`:"None in the right spot yet");keep();render()}

// GROUPS · sixteen tiles, four hidden groups of four, four mistakes allowed
const GCOL=["S","A","B","C"];
function groupsHTML(){const P=GROUPS[G.i],st=G.st,E=A.esc;
  const solved=st.solved.map(ci=>`<div class="gsol" style="background:var(--${GCOL[ci]})"><b>${E(P[ci][0])}</b><span>${P[ci][1].map(E).join(", ")}</span></div>`).join("");
  const left=st.order.filter(w=>!st.solved.some(ci=>P[ci][1].includes(w)));
  const tiles=left.map(w=>`<button type="button" class="gtile${st.sel.includes(w)?" on":""}" data-gw="${E(w)}" aria-pressed="${st.sel.includes(w)}">${E(w)}</button>`).join("");
  const dots=[0,1,2,3].map(i=>`<i class="${i<4-st.m?"":"used"}"></i>`).join("");
  return `<div class="gwrap">${solved}<div class="ggrid">${tiles}</div></div>`+(st.done?`<div class="gres"><b>${st.res.ok?(st.res.m?`Solved with ${st.res.m} mistake${st.res.m>1?"s":""}`:"Perfect ✦"):"Out of tries"}</b><small>New puzzle tomorrow at midnight</small></div>`
    :`<div class="gmis"><span>Mistakes left</span><span class="dots" aria-label="${4-st.m} mistakes left">${dots}</span></div>
    <div class="gbtns"><button type="button" class="gb" data-ga="shuffle">Shuffle</button><button type="button" class="gb" data-ga="clear"${st.sel.length?"":" disabled"}>Deselect</button><button type="button" class="gb go" data-ga="submit"${st.sel.length===4?"":" disabled"}>Submit</button></div>`)}
export function groupsTap(w){const st=G.st;if(st.done)return;const i=st.sel.indexOf(w);if(i>=0)st.sel.splice(i,1);else if(st.sel.length<4)st.sel.push(w);keep();render()}
export function groupsAct(a){const st=G.st,P=GROUPS[G.i];if(st.done)return;
  if(a==="shuffle"){st.order=shuffle(st.order)}
  else if(a==="clear"){st.sel=[]}
  else if(a==="submit"&&st.sel.length===4){
    const k=st.sel.slice().sort().join("|");if(st.tried.includes(k)){msg("Already guessed");return}
    st.tried.push(k);
    const ci=P.findIndex(([,w])=>st.sel.every(x=>w.includes(x)));
    if(ci>=0){st.solved.push(ci);st.sel=[];if(st.solved.length===4)finish({m:st.m,ok:1})}
    else{st.m++;if(P.some(([,w])=>st.sel.filter(x=>w.includes(x)).length===3))msg("One away…");
      if(st.m>=4){for(let c=0;c<4;c++)if(!st.solved.includes(c))st.solved.push(c);st.sel=[];finish({m:4,ok:0})}}}
  keep();render()}

// MINI · a 5×5 crossword
function slots(i){const g=MINIS[i].g,R=g.length,C=g[0].length,out=[],num={};let n=0;
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(g[r][c]==="#")continue;
    const a=(c===0||g[r][c-1]==="#")&&c+1<C&&g[r][c+1]!=="#",d=(r===0||g[r-1][c]==="#")&&r+1<R&&g[r+1][c]!=="#";
    if(a||d){n++;num[r+","+c]=n}
    if(a){const cells=[];for(let x=c;x<C&&g[r][x]!=="#";x++)cells.push([r,x]);out.push({d:"A",n,cells,ans:cells.map(([y,x])=>g[y][x]).join("")})}
    if(d){const cells=[];for(let y=r;y<R&&g[y][c]!=="#";y++)cells.push([y,c]);out.push({d:"D",n,cells,ans:cells.map(([y,x])=>g[y][x]).join("")})}}
  out.sort((a,b)=>(a.d===b.d?a.n-b.n:a.d==="A"?-1:1));return {out,num}}
function curSlot(){const {out}=slots(G.i),st=G.st;if(!st.cur){const s=out[0];st.cur=s.cells[0];st.dir=s.d}
  const has=d=>out.find(s=>s.d===d&&s.cells.some(([r,c])=>r===st.cur[0]&&c===st.cur[1]));
  return has(st.dir)||has(st.dir==="A"?"D":"A")}
function miniHTML(){const M=MINIS[G.i],{num}=slots(G.i),st=G.st,s=curSlot();if(s.d!==st.dir)st.dir=s.d;
  const inW=(r,c)=>s.cells.some(([y,x])=>y===r&&x===c);
  let h=`<div class="xtop">${st.done?"":`<button type="button" class="xa" data-xn="check">Check</button><button type="button" class="xa${G.give?" warn":""}" data-xn="give">${G.give?"Really give up?":"Give up"}</button>`}<span class="lbl">Time</span><b id="gTime">${fmtT(st.done?st.res.s:st.t||0)}</b></div><div class="xgrid" role="grid">`;
  M.g.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==="#"){h+=`<span class="xc blk"></span>`;return}
    const on=st.cur&&st.cur[0]===r&&st.cur[1]===c;h+=`<button type="button" class="xc${inW(r,c)?" w":""}${on&&!st.done?" on":""}${st.done?(st.res.ok?" ok":" rv"):""}${st.bad&&st.bad.includes(r+","+c)?" bad":""}" data-xc="${r},${c}" aria-label="Row ${r+1}, column ${c+1}">${num[r+","+c]?`<small>${num[r+","+c]}</small>`:""}<b>${st.f[r+","+c]||""}</b></button>`}));
  h+=`</div>`;
  if(st.done)h+=`<div class="gres"><b>${st.res.ok?`Solved in ${fmtT(st.res.s)} ✦`:"Here are the answers"}</b><small>New puzzle tomorrow at midnight</small></div>`;
  else h+=`<div class="xclue"><button type="button" class="xnav" data-xn="-1" aria-label="Previous clue">‹</button><button type="button" class="xq" data-xn="flip"><span class="lbl">${s.n}${s.d==="A"?" Across":" Down"}</span>${A.esc(M.c[s.ans])}</button><button type="button" class="xnav" data-xn="1" aria-label="Next clue">›</button></div>`;
  return h}
export function miniCell(rc){const st=G.st;if(st.done)return;const [r,c]=rc.split(",").map(Number);
  if(st.cur&&st.cur[0]===r&&st.cur[1]===c)st.dir=st.dir==="A"?"D":"A";else st.cur=[r,c];render()}
export function miniNav(v){const st=G.st,{out}=slots(G.i);if(st.done)return;
  if(v==="flip"){st.dir=st.dir==="A"?"D":"A";render();return}
  const M=MINIS[G.i],cells=[];M.g.forEach((row,r)=>[...row].forEach((x,c)=>{if(x!=="#")cells.push([r+","+c,x])}));
  if(v==="check"){st.bad=cells.filter(([k,x])=>st.f[k]&&st.f[k]!==x).map(([k])=>k);keep();render();
    msg(st.bad.length?`${st.bad.length} wrong square${st.bad.length>1?"s":""}`:cells.every(([k])=>st.f[k])?"All correct":"No mistakes so far");return}
  if(v==="give"){if(!G.give){G.give=true;render();setTimeout(()=>{if(G&&G.give){G.give=false;render()}},3500);return}
    G.give=false;for(const [k,x] of cells)st.f[k]=x;st.bad=[];const t=Math.floor((Date.now()-G.t0)/1000);st.t=t;finish({s:t,ok:0});render();return}
  const s=curSlot(),i=out.findIndex(o=>o.d===s.d&&o.n===s.n),n=out[(i+(+v)+out.length)%out.length];st.dir=n.d;st.cur=(n.cells.find(([r,c])=>!st.f[r+","+c])||n.cells[0]);render()}
function miniKey(ch){const st=G.st,s=curSlot();let p=s.cells.findIndex(([r,c])=>r===st.cur[0]&&c===st.cur[1]);
  if(ch==="Enter"){miniNav(1);return}
  if(ch==="Backspace"){const k=st.cur.join(",");if(st.bad)st.bad=st.bad.filter(x=>x!==k);if(st.f[k])delete st.f[k];else if(p>0){st.cur=s.cells[p-1];delete st.f[st.cur.join(",")]}keep();render();return}
  if(!/^[A-Z]$/.test(ch))return;
  st.f[st.cur.join(",")]=ch;if(st.bad)st.bad=st.bad.filter(k=>k!==st.cur.join(","));
  const nx=s.cells.slice(p+1).find(([r,c])=>!st.f[r+","+c])||s.cells[p+1];if(nx)st.cur=nx;else miniNav(1);
  // all filled: right or not?
  const M=MINIS[G.i],cells=[];M.g.forEach((row,r)=>[...row].forEach((x,c)=>{if(x!=="#")cells.push([r+","+c,x])}));
  if(cells.every(([k])=>st.f[k])){if(cells.every(([k,x])=>st.f[k]===x)){const t=Math.max(1,Math.floor((Date.now()-G.t0)/1000));st.t=t;finish({s:t,ok:1})}else msg("Not quite. Something's off")}
  keep();render()}

// BEST GUESS · a number from the parks; slide to a guess and lock it in. Guesses stay hidden until the
// whole family is in, or until midnight; then the answer shows and the closest guess wins
export const bestFor=i=>BEST[i-BEST_FROM]||null;
// the slider runs 0–1000; big ranges (log) spread out so small numbers are as easy to pick as big ones
const toT=(Q,v)=>{const [,,,lo,hi,lg]=Q;return Math.round(1000*(lg?Math.log(Math.max(v,lo||1)/(lo||1))/Math.log(hi/(lo||1)):(v-lo)/(hi-lo)))};
const fromT=(Q,t)=>{const [,,,lo,hi,lg]=Q;let v=lg?(lo||1)*Math.pow(hi/(lo||1),t/1000):lo+(hi-lo)*t/1000;
  if(lg){const m=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.max(v,1)))-1));v=Math.round(v/m)*m}else v=Math.round(v);return Math.min(hi,Math.max(lo,v))};
const bestStart=Q=>Q?fromT(Q,500):0;
export const fmtB=v=>Number(v).toLocaleString("en-US",{maximumFractionDigits:1});
// everyone's guesses for a day, the answer once it's out, and the points (4 closest, then 3, 2, 1)
export function bestScores(Q,fam){const g=fam.filter(p=>p.v!=null).map(p=>({...p,d:Math.abs(p.v-Q[1])})).sort((a,b)=>a.d-b.d);
  g.forEach((p,j)=>{p.rank=j&&p.d===g[j-1].d?g[j-1].rank:j+1;p.pts=Math.max(1,5-p.rank)});return g}
function bestHTML(){const Q=bestFor(G.i),E=A.esc,st=G.st,fam=A.fam(G.day),me=fam.find(p=>p.me),mine=me&&me.v!=null?me.v:st.done?st.res.v:null;
  if(me&&mine!=null)me.v=mine;
  const allIn=fam.length>0&&fam.every(p=>p.v!=null),open=allIn||A.over(G.day);
  const q=`<p class="bq">${E(Q[0])}</p>`;
  const who=`<div class="bwho">${fam.map(p=>`<span class="${p.v!=null?"in":""}">${p.v!=null?"✓ ":""}${E(p.me?"You":p.name)}</span>`).join("")}</div>`;
  if(open){const sc=bestScores(Q,fam),lo=Q[3],hi=Q[4];
    const pos=v=>Math.min(100,Math.max(0,toT(Q,v)/10));
    const line=`<div class="bline" aria-hidden="true"><i class="bt"></i><span class="bans" style="left:${pos(Q[1])}%"><b>${fmtB(Q[1])}</b></span>${bDots(sc.map(p=>({...p,x:pos(p.v)}))).map(p=>`<span class="bdot${p.me?" me":""}" style="left:${p.x}%;top:${27-p.up*22}px">${E((p.me?"You":p.name).slice(0,1))}</span>`).join("")}</div><div class="bscale"><span>${fmtB(lo)}</span><span>${fmtB(hi)}</span></div>`;
    return q+`<div class="bans2"><span class="lbl">The answer</span><b>${fmtB(Q[1])} <small>${E(Q[2])}</small></b>${Q[6]?`<p>${E(Q[6])}</p>`:""}</div>`+line+
      (sc.length?`<ol class="brank">${sc.map(p=>`<li class="${p.me?"me":""}"><span class="br">${p.rank===1?"👑":p.rank}</span><b>${E(p.me?"You":p.name)}</b><span class="bg">${fmtB(p.v)} ${E(Q[2])}<small>${p.d?`off by ${fmtB(p.d)}`:"spot on ✦"}</small></span><span class="bp">+${p.pts}</span></li>`).join("")}</ol>`:`<p class="bnote">Nobody guessed this one.</p>`)+
      (mine==null?`<p class="bnote">You didn't guess this one.</p>`:"")+`<div class="gres"><small>New question tomorrow at midnight</small></div>`}
  if(mine!=null)return q+`<div class="bans2 wait"><span class="lbl">Your guess</span><b>${fmtB(mine)} <small>${E(Q[2])}</small></b></div>${who}<p class="bnote">The answer shows once everyone has guessed, or at midnight.</p>`;
  return q+`<div class="bval"><b id="bgV">${fmtB(st.v)}</b><small>${E(Q[2])}</small></div>
  <input type="range" id="bgR" class="brange" min="0" max="1000" step="1" value="${toT(Q,st.v)}" aria-label="Your guess, in ${E(Q[2])}">
  <div class="bscale"><span>${fmtB(Q[3])}</span><span>${fmtB(Q[4])}</span></div>
  <div class="gbtns"><button type="button" class="gb go" data-bg="lock" id="bgL">Lock in ${fmtB(st.v)} ${E(Q[2])}</button></div>
  <p class="bnote">One guess each, kept secret until everyone's in or midnight. Closest wins.</p>${who}`}
// dots that would sit on top of each other step up a row
const bDots=ps=>{const out=[...ps].sort((a,b)=>a.x-b.x);out.forEach((p,j)=>{p.up=0;while(out.slice(0,j).some(q=>q.up===p.up&&p.x-q.x<9))p.up++});return out};
export function bestLock(){if(!G||G.k!=="b"||G.st.done)return;finish({v:G.st.v,ok:1});render()}
// a guess from someone else arrives while the sheet is open
export function refreshGame(){if(G&&G.k==="b")render()}
