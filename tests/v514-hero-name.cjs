// v514 — le héros garde son nom partout (trajectoire, combats, historique), même si sa fiche de base est celle d’un dé du jeu.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){},dataset:{},append(){},replaceChildren(){},children:[],hidden:false,remove(){},addEventListener(){},setAttribute(){},querySelector(){return{focus(){}}}}),els=new Map();
let skills={};const win={dispatchEvent(){},HackeniaSkills:{powers:()=>skills},HackeniaPortal:{profile:()=>({})}};
const c=vm.createContext({window:win,Event,CustomEvent:Event,document:{body:{classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},append(){}},getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)},createElement:el,querySelector(){return null},querySelectorAll(){return[]}},fetch:()=>Promise.resolve({ok:false}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,''),c);const run=s=>vm.runInContext(s,c);
const fresh=sk=>{skills=sk;run(`render=()=>{};ai=true;TEAM2=false;ONLINE=null;rewardMode='play';TER=TL.indexOf('ville');LAYOUT='classique';b=Array.from({length:H},()=>Array(W).fill(null));for(let y=0;y<H;y++)for(let x=0;x<W;x++)b[y][x]={o:y<H/2?1:0,el:'',v:2,lv:1,id:1,mn:'x'};cr=[];walls=[];traps=[];lotus=[];boss=null;scoutUntil=[0,0];turnNumber=3;cur=0;over=0;mode='i';moved=0;placedThisTurn=0;kills=[0,0];pl=[{h:[0,1],q:[5,6,7],s:0},{h:[2,3],q:[],s:0}];msg='';initPowers();var foe={o:1,x:3,y:3,em:'',id:9,mn:'f',mi:0,lv:1,born:0};var foe2={o:1,x:5,y:3,em:'',id:10,mn:'g',mi:0,lv:1,born:0};var me={o:0,x:3,y:7,em:'',id:8,mn:'m',mi:1,lv:1,born:0};cr.push(foe,foe2,me);b[7][3].id=8`)};
// Bénédiction v.2 : +1 sur deux de mes créatures
fresh({});run(`var hero={o:0,x:2,y:7,em:'',id:20,mn:'Cam',mi:HERO_MI[0],lv:1,born:0,hero:{name:'Cam',el:'terre',cls:'paladin',sx:'h'}};cr.push(hero)`);
assert.notEqual(run('M[HERO_MI[0]].cn'),'Cam');
assert.equal(run('unitName(hero)'),'Cam');assert.equal(run('cName(hero)'),'Cam');assert.equal(run('unitSnapshot(hero).name'),'Cam');
assert.equal(run('unitName(me)'),run('M[me.mi].cn'),'Les autres créatures gardent le nom de leur dé');
// Le bandeau de trajectoire affiche le nom du héros
run(`movePlan={unit:hero,x:2,y:6};mode='i';sel=hero`);assert.ok(!/unitName|M\[movePlan\.unit\.mi\]\?\.cn/.test(html.match(/Votre trajectoire[\s\S]{0,200}/)[0].replace('escHistory(unitName(movePlan.unit))','')),'trajectoire');assert.ok(html.includes("<strong>'+escHistory(unitName(movePlan.unit))+'</strong>"));
console.log('v514 hero name OK');
