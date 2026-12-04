// v488 — paliers fixes des boubourses (50 / 80 / 500 → Crépitant au choix), défi « dix chapitres », défis du terrain, D20 cachés avant le lancer.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const source=read('index.html').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const els=new Map(),element=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){}});
const ctx=vm.createContext({window:{},document:{getElementById(id){if(!els.has(id))els.set(id,element());return els.get(id)}},fetch:()=>Promise.resolve({ok:false}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console});vm.runInContext(source,ctx);
const monsters=JSON.parse(vm.runInContext('JSON.stringify(M)',ctx)),r=i=>monsters[i].rarity??monsters[i].lv;
const p=vm.createContext({window:{hackeniaGame:{monsters}},structuredClone,Math,RangeError});vm.runInContext(read('assets/purchases.js'),p);
const P=p.window.HackeniaPurchases;
// tirage qui sort toujours le dé le plus rare possible : un légendaire / divin « au hasard » ne remet plus le compteur à zéro
const high=()=>0.9999;
let n=P.plan({gold:10,inventory:{},boosters:0,pity:{leg:10,div:10,crep:10}},1,high);assert.equal(n.pity.leg,11,'palier légendaire fixe');assert.equal(n.pity.div,11,'palier divin fixe');assert.equal(n.pity.crep,11);
// 500e boubourse : un Crépitant au choix en attente, compteur remis à zéro
const low=()=>0;
n=P.plan({gold:10,inventory:{},boosters:0,pity:{leg:0,div:0,crep:499}},1,low);assert.equal(n.crepChoices,1,'Crépitant au choix à la 500e boubourse');assert.equal(n.pity.crep,0);assert.ok(n.pouchQueue[0].crepChoice);
n=P.plan({gold:1000,inventory:{},boosters:0,premium:{sage:true},pity:{leg:0,div:0,crep:450},crepChoices:2},100,low);assert.equal(n.crepChoices,3);assert.equal(n.pity.crep,50);
assert.equal(P.PITY.crep,500);
// défi « dix chapitres »
const story=[];for(let c=1;c<=12;c++)for(let k=1;k<=3;k++)story.push({id:`c${c}p${k}`,chapter:c});story.push({id:'c1px',chapter:1,optional:true});
const cctx={HACKENIA_STORY:story,HackeniaSettings:{get:()=>({})},structuredClone};cctx.window=cctx;vm.createContext(cctx);vm.runInContext(read('assets/challenges-v180.js'),cctx);
const C=cctx.HackeniaChallenges,def=C.definitions.find(d=>d.id==='chapters10');
assert.ok(def&&def.kind==='chapters'&&def.target===10&&def.crep===1);
const doneUpTo=k=>({gold:0,inventory:{},story:{done:Object.fromEntries(story.filter(s=>s.chapter<=k&&!s.optional).map(s=>[s.id,true]))}});
assert.equal(C.progress(doneUpTo(9),def),9);assert.equal(C.progress(doneUpTo(10),def),10);
const half=doneUpTo(10);delete half.story.done.c10p3;assert.equal(C.progress(half,def),9,'un chapitre incomplet ne compte pas');
let pr=C.payGold(doneUpTo(10));assert.equal(pr.crepChoices,1,'défi accompli : un Crépitant au choix');assert.ok(pr.challengeGold.includes('chapters10'));
assert.equal(C.payGold(pr).crepChoices,1,'versé une seule fois');
// portail : écran de choix, bandeau, bouton des défis du terrain
const portal=read('assets/portal-v159.js');
for(const k of['function crepChoice(','function crepBanner(','window.HackeniaCrepChoice=','id="terrain-challenges-btn"','function terrainChallengeList(','function terrainChallenges(',"if(a==='terrain-challenges')terrainChallenges();","if(a==='crep-choice')crepChoice();",'terrainChallengeButton(id)'])assert.ok(portal.includes(k),k);
assert.ok(read('assets/story-v193.js').includes('if(C?.payGold)next=C.payGold(next);'),'histoire : récompense des défis immédiate');
// D20 d'initiative : invisibles tant qu'ils ne sont pas lancés
const ini=read('assets/initiative-v357.js');assert.ok(ini.includes("if(!fast)hosts.forEach(h=>{h.parentElement.style.opacity='0'})")&&ini.includes("hosts[i].parentElement.style.opacity='';return dice[i].roll"));
console.log('v488 crep choice OK');
