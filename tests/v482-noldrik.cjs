// v482 — Noldrik, maître de Jhimm : planche (7 poses + ivre), dé en papier rare Terre, synergie avec Jhimm ; humeur « ivre » pour Jhimm.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');const R=path.join(__dirname,'..');
global.window={};require(path.join(R,'assets/story-emotions-v429.js'));const E=window.HackeniaEmo;
for(let i=1;i<=7;i++)assert.ok(fs.existsSync(path.join(R,'assets/story/emo/noldrik-'+i+'.webp')),'pose '+i);
assert.equal(E.pick('Noldrik','drunk'),'assets/story/emo/noldrik-ivre-1.webp');assert.equal(E.pick('Jhimm','drunk'),'assets/story/emo/jhimm-ivre-1.webp');
assert.ok(/kala-/.test(E.pick('Kala','drunk')),'sans pose ivre : repli sur une autre pose');
const src=fs.readFileSync(path.join(R,'index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const els=new Map(),el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){},querySelector:()=>null});
const c=vm.createContext({window:{dispatchEvent(){}},document:{getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)}},fetch:()=>Promise.resolve({ok:false}),setTimeout(){},clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console,Event:function(){}});vm.runInContext(src,c);
const M=vm.runInContext('M',c),i=M.findIndex(d=>d.cn==='Noldrik'),d=M[i];assert.ok(d&&d.paper&&d.el==='terre'&&d.rarity===3&&d.need===4,'dé en papier rare Terre');
assert.ok(!M.some(x=>x.shiny&&x.shinyOf===i),'pas de Crépitant pour un dé en papier');assert.ok(fs.existsSync(path.join(R,'assets/characters/noldrik-512.webp')),'médaillon');
const man=JSON.parse(fs.readFileSync(path.join(R,'assets/manifest.json'),'utf8'));assert.ok(man.creatures.noldrik?.sprite?.attack,'figurine animée');
for(const k of['garor','rhydra','noldrik','makala','nekram','licorne'])assert.ok(Array.isArray(man.creatures[k].sprite.attack)&&man.creatures[k].sprite.attack.length===2,k+' : attaque en deux images (élan, coup)');
assert.match(vm.runInContext('synergyText',c)(i),/Jhimm/);
console.log('PASS: Noldrik (7 poses + drunk, rare Earth paper die, Jhimm synergy) and Jhimm drunk pose.');
