// v480 — Équilibrage des dés : inventaire de la collection + parties IA contre IA (niveau difficile) avec des decks aléatoires légaux.
// Usage : node scripts/balance-dice.cjs [parties=2000] [graine=1] > rapport.json
// Pour chaque dé de la collection : taux de victoire des decks qui le contiennent (dés Crépitants comptés avec leur dé de base).
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const [,,N='2000',SEED='1']=process.argv;
let gs=+SEED*7919>>>0;const R=()=>{gs=(Math.imul(gs,1664525)+1013904223)>>>0;return gs/4294967296};
function ctxFor(seedN){let s=seedN*2654435761>>>0;const math=Object.create(Math);math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 const timers=[],intervals=[],els=new Map(),el=()=>{const base={children:[],style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},firstElementChild:{style:{}},value:'',textContent:'',innerHTML:'',className:'',getBoundingClientRect:()=>({width:0,height:0,left:0,top:0,right:0,bottom:0})};return new Proxy(base,{get(t,k){if(k in t)return t[k];if(typeof k==='symbol')return undefined;if(/^(query|closest)/.test(k))return ()=>null;if(/^querySelectorAll/.test(k))return ()=>[];return function(){return undefined}},set(t,k,v){t[k]=v;return true}})};
 const ctx=vm.createContext({window:{dispatchEvent(){},addEventListener(){}},Event:class{},CustomEvent:class{constructor(t,o){this.type=t;this.detail=o?.detail}},document:{getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)},querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>el(),body:el(),documentElement:el()},localStorage:{getItem:()=>null,setItem(){}},fetch:()=>Promise.resolve({ok:false}),setTimeout:(f,ms)=>{timers.push({f,ms});return timers.length},clearTimeout(){},setInterval:f=>{intervals.push(f);return intervals.length},clearInterval(){},console:{log(){},warn(){},error(){}},Date,Math:math});
 vm.runInContext(src,ctx);return{run:c=>vm.runInContext(c,ctx),timers,intervals}}
const base=ctxFor(1),M=base.run('M'),rar=i=>base.run(`rarityOf(M[${i}])`);
const RN=['','Commun','Peu commun','Rare','Épique','Légendaire','Divin','Énergie','Crépitant'];
const els=d=>d.multi?['multi']:d.els||[d.el];
const coll=M.map((d,i)=>({i,d,r:rar(i)})).filter(x=>!x.d.reserved);
const baseDice=coll.filter(x=>!x.d.shiny);
// ---- inventaire ----
const inv={total:coll.length,base:baseDice.length,crepitant:coll.filter(x=>x.d.shiny).length,reserved:M.filter(d=>d.reserved).length,parRarete:{},parElement:{},parRareteElement:{},papier:baseDice.filter(x=>x.d.paper).length,effets:baseDice.filter(x=>x.d.fx).map(x=>x.d.cn),doubleElement:baseDice.filter(x=>x.d.els&&!x.d.multi).map(x=>x.d.cn),multi:baseDice.filter(x=>x.d.multi).map(x=>x.d.cn)};
for(const x of baseDice){const r=RN[x.r];inv.parRarete[r]=(inv.parRarete[r]||0)+1;for(const e of els(x.d)){inv.parElement[e]=(inv.parElement[e]||0)+1;const k=r+'|'+e;inv.parRareteElement[k]=(inv.parRareteElement[k]||0)+1}}
// ---- force théorique : somme des dalles × chance de réussir le lancer ----
const pRoll=d=>d.pure?1:1-Math.pow(Math.min(1,(d.need-1)/6),d.nd||1);
const stat=x=>({id:x.i,nom:x.d.cn,rarete:RN[x.r],el:els(x.d).join('+'),niv:x.d.lv,lancer:(x.d.pure?'auto':(x.d.nd||1)+'×'+x.d.need+'+'),dalles:x.d.c.length,somme:x.d.c.reduce((a,t)=>a+t[2],0),max:Math.max(...x.d.c.map(t=>t[2])),papier:!!x.d.paper,effet:x.d.fx||'',force:+(x.d.c.reduce((a,t)=>a+t[2],0)*pRoll(x.d)).toFixed(2)});
const stats=baseDice.map(stat);
// ---- decks aléatoires légaux (limites du portail : divin 1, légendaire 2, Énergie 4, rare 4 ; au plus 2 exemplaires) ----
const LIM={6:1,5:2,7:4,3:4};
function deck(){const d=[],cnt={},rc={};let g=0;while(d.length<10&&g++<5000){const x=baseDice[Math.floor(R()*baseDice.length)];if((cnt[x.i]|0)>=2)continue;if(LIM[x.r]!==undefined&&(rc[x.r]|0)>=LIM[x.r])continue;d.push(x.i);cnt[x.i]=(cnt[x.i]|0)+1;rc[x.r]=(rc[x.r]|0)+1}return d}
const TERR=['terre','feu','glace','vent','eau','foudre','ville','grotte'];
let G=null;function play(n,A,B,terr){const g=G||(G=ctxFor(+SEED+1000)),run=g.run;
 run(`render=()=>{};landCube=()=>{};showRollDice=()=>{};drawHistory=()=>{};ai=true;aiLevel='difficile';rewardMode='quick';chosenDeck=${JSON.stringify(A)};rivalDeck=()=>${JSON.stringify(B)}.slice();TER=TL.indexOf('${terr}');init();render=()=>{};`);g.timers.length=0;g.intervals.length=0;
 let turns=0;while(turns<160){if(run('over'))break;const o=run('cur');run(`(()=>{const m=aiChooseMove(cur);if(m)mv(m[0],m[1],m[2])})()`);if(run('over'))break;
  const bb=run(`JSON.stringify(aiChoosePlacement(cur))`);if(bb==='null')run('hi=0;fin(true)');else{const [i,x,y,r]=JSON.parse(bb);g.intervals.length=0;run(`hi=${i};die=pl[cur].h[hi];rot=${r};pc={x:${x},y:${y}};mode='p';useB=bonus[cur];lancer()`);
   if(g.intervals.length){for(let k=0;k<14;k++)g.intervals[g.intervals.length-1]()}let guard=0;while(g.timers.length&&guard++<200){g.timers.sort((a,b)=>a.ms-b.ms);g.timers.shift().f()}if(run('cur')===o&&!run('over'))run('fin(true)')}turns++}
 const r=JSON.parse(run(`JSON.stringify({pass:pl.map(p=>p.s),kills,draw:gameEvents.some(e=>e.type==='Égalité')})`));
 const w=r.draw?-1:r.pass[0]>=2||(r.kills[0]>=4&&r.kills[1]<4)?0:r.pass[1]>=2||(r.kills[1]>=4&&r.kills[0]<4)?1:-1;return{w,turns}}
const per={},tally=(id,won)=>{const p=per[id]||(per[id]={g:0,w:0});p.g++;if(won)p.w++};let first=0,decided=0,t0=Date.now();
for(let k=0;k<+N;k++){const A=deck(),B=deck(),terr=TERR[k%TERR.length];let res;try{res=play(k+1,A,B,terr)}catch(e){continue}
 if(res.w<0)continue;decided++;if(res.w===0)first++;
 for(const id of new Set(A))tally(id,res.w===0);for(const id of new Set(B))tally(id,res.w===1);
 if(k%200===0)process.stderr.write(k+' parties, '+((Date.now()-t0)/1000|0)+' s\n')}
for(const s of stats){const p=per[s.id];s.parties=p?p.g:0;s.victoires=p?+(p.w/p.g).toFixed(3):null}
console.log(JSON.stringify({inventaire:inv,parties:+N,decidees:decided,premierJoueur:+(first/decided).toFixed(3),des:stats},null,1));
