// v511 — Inébranlable : un dé adverse ne peut pas écraser nos créatures (ni leurs dalles), une fois par partie.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){},dataset:{},append(){},replaceChildren(){},children:[],hidden:false,remove(){},addEventListener(){},setAttribute(){},querySelector(){return{focus(){}}}}),els=new Map();
let skills={};const win={dispatchEvent(){},HackeniaSkills:{powers:()=>skills},HackeniaPortal:{profile:()=>({})}};
const c=vm.createContext({window:win,Event,CustomEvent:Event,document:{body:{classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},append(){}},getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)},createElement:el,querySelector(){return null},querySelectorAll(){return[]}},fetch:()=>Promise.resolve({ok:false}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,''),c);const run=s=>vm.runInContext(s,c);
const fresh=sk=>{skills=sk;run(`render=()=>{};ai=true;TEAM2=false;ONLINE=null;rewardMode='play';TER=TL.indexOf('ville');LAYOUT='classique';b=Array.from({length:H},()=>Array(W).fill(null));for(let y=0;y<H;y++)for(let x=0;x<W;x++)b[y][x]={o:y<H/2?1:0,el:'',v:2,lv:1,id:1,mn:'x'};cr=[];walls=[];traps=[];lotus=[];boss=null;scoutUntil=[0,0];turnNumber=3;cur=0;over=0;mode='i';moved=0;placedThisTurn=0;kills=[0,0];pl=[{h:[0,1],q:[5,6,7],s:0},{h:[2,3],q:[],s:0}];msg='';initPowers();var foe={o:1,x:3,y:3,em:'',id:9,mn:'f',mi:0,lv:1,born:0};var foe2={o:1,x:5,y:3,em:'',id:10,mn:'g',mi:0,lv:1,born:0};var me={o:0,x:3,y:7,em:'',id:8,mn:'m',mi:1,lv:1,born:0};cr.push(foe,foe2,me);b[7][3].id=8`)};
// Bénédiction v.2 : +1 sur deux de mes créatures
// Armé par défaut : le dé adverse (niveau 3) n'écrase pas ma créature de niveau 1, la case reste perdue pour lui
fresh({bastion:1});run('cur=1');let sp=run('split([[3,7],[3,6]],3,true)');assert.equal(sp.crushed.length,0);assert.equal(sp.spared.length,1);assert.equal(sp.lost.length,1);assert.equal(sp.put.length,1);
// Pose réussie : le pouvoir est consommé, la créature reste
run('bastionUse(split([[3,7]],3,true).spared)');assert.equal(run('powLeft[0].bastion'),0);assert.equal(run('cr.includes(me)'),true);assert.match(run('msg'),/Inébranlable/);
// Une fois consommé, l'écrasement redevient normal
sp=run('split([[3,7]],3,true)');assert.equal(sp.crushed.length,1);
// Rangé : on peut être écrasé, le pouvoir est gardé
fresh({bastion:1});run("usePower('bastion')");assert.equal(run('bastionArmed[0]'),0);run('cur=1');assert.equal(run('split([[3,7]],3,true)').crushed.length,1);assert.equal(run('powLeft[0].bastion'),1);
run('cur=0');run("usePower('bastion')");assert.equal(run('bastionArmed[0]'),1);
// Sans le pouvoir : écrasement normal ; et il ne protège pas les créatures de l'adversaire
fresh({});run('cur=1');assert.equal(run('split([[3,7]],3,true)').crushed.length,1);
fresh({bastion:1});run('cur=0');assert.equal(run('split([[3,3]],3,true)').crushed.length,1);
console.log('v511 bastion OK');
