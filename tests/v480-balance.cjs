// v480 — Équilibrage : divins (et leurs Crépitants) à 2 dés 4+ ; Canours et Ver géant (rares) à 4+ comme les autres rares.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const els=new Map(),el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){},querySelector:()=>null});
const c=vm.createContext({window:{dispatchEvent(){}},document:{getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)}},fetch:()=>Promise.resolve({ok:false}),setTimeout(){},clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console,Event:function(){}});vm.runInContext(src,c);
const M=vm.runInContext('M',c),r=vm.runInContext('rarityOf',c),base=d=>d.shiny?M[d.shinyOf]:d;
const div=M.filter(d=>!d.pure&&r(base(d))===6);assert.ok(div.length>=20);for(const d of div)assert.ok(d.nd===2&&d.need===4,d.cn+' : 2 × 4+');
const sum=d=>d.c.reduce((a,t)=>a+t[2],0);for(const d of div){assert.ok(Math.min(...d.c.map(t=>t[2]))>=5,d.cn+' : dalles +1 (au moins 5)');if(d.shiny)assert.equal(sum(d),sum(M[d.shinyOf]),d.cn+' : Crépitant = dé de base')}
const leg=M.filter(d=>!d.pure&&!d.shiny&&!d.reserved&&r(d)===5),avg=a=>a.reduce((x,d)=>x+sum(d),0)/a.length;assert.ok(avg(div.filter(d=>!d.shiny&&!d.reserved))>=avg(leg)+7,'divins nettement au-dessus des légendaires');
for(const d of M.filter(d=>['Canours','Ver géant'].includes(base(d).cn)&&r(base(d))===3))assert.equal(d.need,4,d.cn+' : 4+');
for(const d of M.filter(d=>!d.pure&&!d.reserved&&!d.shiny&&r(d)===3))assert.equal(d.need,4,d.cn+' : rare à 4+');
console.log('PASS: divine dice 2 × 4+ (with Crépitants), every collectible rare 1 × 4+.');
