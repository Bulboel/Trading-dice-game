// v269 — Rareté « Crépitant » : une version galaxie (shiny) de chaque dé de base, trois fois plus rare qu'un divin.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){}}),els=new Map();
const c=vm.createContext({window:{dispatchEvent(){}},Event,document:{getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)}},fetch:()=>Promise.resolve({ok:false}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,''),c);
const g=c.window.hackeniaGame,M=g.monsters,manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/manifest.json'),'utf8'));
const shiny=M.map((d,i)=>[i,d]).filter(([,d])=>d.shiny&&d.shinyKind!==2),emerald=M.map((d,i)=>[i,d]).filter(([,d])=>d.shinyKind===2);
// v338 : seconde version « émeraude », même rareté, ajoutée après les Crépitants (identifiants 180 à 231)
assert.equal(emerald.length,62);/* v519 : +2 (Eon, Clent Kart) *//* v430 : +2 (gobelin, ogre) */assert.ok(emerald.every(([i,d])=>i>=180&&d.rarity===8&&d.variant.kind==='galaxy2'&&d.portrait.endsWith('-crep2')));
// Sélection : dés de base uniquement (ni variantes, ni dés à effet, sacrés, de carte ou de classe, ni dés mis de côté)
const isBase=d=>!d.shiny&&!d.pure&&!d.variant&&!d.fx&&!d.terrain2&&!d.cls&&(!d.reserved||d.tester)&&!d.card&&!d.paper;/* v519 : les dés des testeurs, mis de côté, ont leurs Crépitants *//* v429 : les dés en papier (prototype) n’ont pas encore de Crépitant */
const base=M.map((d,i)=>[i,d]).filter(([,d])=>isBase(d));
assert.equal(shiny.length,base.length,'une version Crépitante par dé de base');assert.equal(shiny.length,62);/* v345 : +3 (Loup, Larve, Guerrier fantôme) */
assert.ok(shiny.every(([,d])=>d.shinyOf!==undefined&&isBase(M[d.shinyOf])),'chaque Crépitant renvoie à un dé de base');
assert.ok(M.slice(0,128).every(d=>!d.shiny),'les 128 premiers numéros restent intacts : les Crépitants sont ajoutés à la fin');
const names=new Set();
for(const [i,d] of shiny){const b=M[d.shinyOf];assert.equal(g.rarity(d),8,d.cn+' : rareté 8');assert.equal(d.cn,b.cn+' Crépitant');assert.ok(!names.has(d.cn),d.cn+' : nom unique');names.add(d.cn);
 assert.deepEqual(JSON.parse(JSON.stringify(d.c)),JSON.parse(JSON.stringify(b.c)),d.cn+' : mêmes dalles que son dé de base');
 assert.equal(d.need,b.need);assert.equal(d.nd,b.nd);assert.equal(d.el,b.el);assert.equal(d.modelKey,b.modelKey,d.cn+' : même personnage 3D');
 assert.deepEqual(JSON.parse(JSON.stringify(d.variant)),{kind:'galaxy',color:'#8a6bff'});assert.equal(d.portrait,b.portrait+'-crep');
 for(const s of[128,512])assert.ok(fs.existsSync(path.join(root,`assets/characters/${d.portrait}-${s}.webp`)),d.cn+' miniature '+s)}
assert.ok(shiny.some(([,d])=>d.els),'les duos et trios de bébémentaires ont aussi leur version Crépitante');
// Boutique : trois fois plus rare qu'un divin
const P=vm.createContext({window:{hackeniaGame:{monsters:JSON.parse(JSON.stringify(M))}},structuredClone,Math,RangeError});vm.runInContext(fs.readFileSync(path.join(root,'assets/purchases.js'),'utf8'),P);
const W=P.window.HackeniaPurchases.WEIGHTS;assert.equal(W[5],0.4,'v344 : divin 0,4 %');assert.equal(W[7],0.3,'v344 : Crépitant 0,3 % au total');assert.equal(Math.round(W.reduce((a,b)=>a+b,0)*100)/100,100,'total 100 %');
// Un lot tire bien des Crépitants (poids maximal) et ne les met pas dans la garantie divine
const lot=P.window.HackeniaPurchases.plan({gold:10,inventory:{},boosters:0},1,()=>.9999);assert.ok(lot.pouchQueue[0].dice.every(i=>M[i].shiny),'tirage au sommet de la table : Crépitants');
// Shaders et effets
const look=fs.readFileSync(path.join(root,'assets/variant-look.js'),'utf8'),mv=fs.readFileSync(path.join(root,'assets/variant-mv-v221.js'),'utf8');
for(const [n,f] of[['plateau',look],['fiches',mv]]){assert.ok(f.includes("look.kind==='galaxy'?3"),n+' : look galaxy');assert.ok(f.includes('hkStars')&&f.includes('hkPos=position'),n+' : étoiles et nébuleuses en 3D')}
const cl=fs.readFileSync(path.join(root,'assets/clearing-v105.js'),'utf8');assert.ok(cl.includes('function addCrackle')&&cl.includes('updateCrackles(now)')&&cl.includes('addCrackle(g)'),'étincelles qui crépitent sur le plateau');
const css=fs.readFileSync(path.join(root,'assets/fixes-v254.css'),'utf8');assert.ok(css.includes('.crepitant::before')&&css.includes('crep-a'),'étincelles dans les fiches');
// Decks, recyclage, collection
const portal=fs.readFileSync(path.join(root,'assets/portal-v159.js'),'utf8');assert.ok(/DECK_LIMITS=\{6:1,5:2,7:4,3:4\}/.test(portal)&&portal.includes('const deckRarity=d=>d.shiny&&defs[d.shinyOf]?rarity(defs[d.shinyOf]):rarity(d)')&&portal.includes('deckRarity(defs[i])===r'),'v270 : un Crépitant compte comme son dé de base dans les limites de deck (pas de limite propre)');
const R=require(path.join(root,'assets/recycle-v220.js'));const legendShiny=shiny.find(([,d])=>g.rarity(M[d.shinyOf])===5),prof={inventory:{[legendShiny[0]]:3},decks:[]};const plan=R.plan(prof,M,d=>g.rarity(d));assert.equal(plan.items[0].keep,2,'recyclage : un Crépitant légendaire garde le minimum d’un légendaire (2)');assert.equal(plan.items[0].extra,1);assert.equal(plan.items[0].value,100,'valeur de recyclage Crépitant');
const order=require(path.join(root,'assets/collection-order-v223.js'));const o=order.order(M);assert.equal(o.length,M.length);const pos=id=>o.indexOf(id),f0=shiny[0];assert.ok(pos(f0[0])>pos(f0[1].shinyOf),'le Crépitant suit son dé de base dans la collection');
// v270 — les médias déjà vus sont servis tels quels par le service worker : toute miniature ou manifeste modifié doit changer d'adresse (?v=…)
assert.ok(/assets\/manifest\.json\?v=20\d{6}-v\d{3}/.test(html)&&!html.includes('?v=224')&&html.includes('-128.webp?v=340'),'clés de cache du manifeste et des miniatures renouvelées');
console.log('PASS: 62 dés Crépitants (rareté 8, galaxie, étincelles), plus rares qu’un divin, mêmes dalles et même personnage, mêmes limites de deck que leur dé de base, recyclables, rangés après leur dé de base.');
