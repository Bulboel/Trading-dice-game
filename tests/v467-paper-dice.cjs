const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const els=new Map(),element=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){},querySelector:()=>null});
const ctx=vm.createContext({window:{},document:{getElementById(id){if(!els.has(id))els.set(id,element());return els.get(id)}},fetch:()=>Promise.resolve({ok:false}),setTimeout(){},clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console,Event:function(){}});vm.runInContext(source,ctx);
const M=vm.runInContext('M',ctx),man=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/manifest.json'),'utf8'));
// Règle : un dé en papier n'a jamais de version Crépitante (ni v1 ni émeraude).
for(const d of M)if(d.shiny){const b=M[d.shinyOf];assert.ok(b&&!b.paper,d.n+' : version Crépitante d’un dé en papier interdite')}
assert.ok(!M.some(d=>d.paper&&(d.shiny||d.rarity===8)),'aucun dé en papier Crépitant');
// v467 — sept nouveaux dés en papier tirés de l'Histoire (323 à 329), éléments et formes variés.
const NEW=M.slice(323,330);assert.deepEqual(NEW.map(d=>d.n),['Vanessa','Perroquet d’Erevan','Loup de Bolduc','Mimie','Bolduc tigre','Licorne','Bolduc ours']);
assert.deepEqual(NEW.map(d=>d.rarity),[1,1,1,2,2,3,3],'communs, peu communs et rares');
assert.ok(new Set(NEW.map(d=>d.el)).size>=6,'les six éléments sont représentés');
const canon=c=>{let best=null;for(const f of[1,-1])for(let r=0;r<4;r++){let q=c.map(([x,y])=>[x*f,y]);for(let k=0;k<r;k++)q=q.map(([x,y])=>[-y,x]);const mx=Math.min(...q.map(a=>a[0])),my=Math.min(...q.map(a=>a[1]));const s=q.map(([x,y])=>(x-mx)+','+(y-my)).sort().join(' ');if(!best||s<best)best=s}return best};
for(const r of[2,3]){const g=NEW.filter(d=>d.rarity===r);assert.equal(new Set(g.map(d=>canon(d.c))).size,g.length,'formes différentes en rareté '+r)}
for(const d of NEW){assert.ok(d.paper,d.n+' : en papier');assert.ok(fs.existsSync(path.join(__dirname,'../assets/characters/'+d.portrait+'-512.webp')),d.n+' : médaillon');const c=man.creatures[d.modelKey];assert.ok(c&&c.paper&&c.sprite&&c.sprite.idle&&c.sprite.attack,d.n+' : figurine animée')}
const MORE=M.slice(330,333);assert.deepEqual(MORE.map(d=>d.n),['Créature chevelue','Makala','Nekram']);assert.deepEqual(MORE.map(d=>d.rarity),[1,2,3]);
for(const r of[1,2,3]){const g=[...NEW,...MORE].filter(d=>d.rarity===r&&r>1);assert.equal(new Set(g.map(d=>canon(d.c))).size,g.length,'formes toutes différentes en rareté '+r)}
for(const d of MORE){assert.ok(d.paper&&fs.existsSync(path.join(__dirname,'../assets/characters/'+d.portrait+'-512.webp'))&&man.creatures[d.modelKey]?.sprite?.attack,d.n+' : médaillon et figurine')}
console.log('PASS: 10 nouveaux dés en papier de l’Histoire (323-332), éléments et formes variés ; aucun dé en papier Crépitant.');
