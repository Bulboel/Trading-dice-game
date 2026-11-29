// v468 — Chapitre XIII : l'Hydrelithe majeure de terre est un boss comme le ver géant : 4 cases de large sur 6 de long, 30 PV,
// centrée devant le camp adverse ; chaque créature qui la frappe lui retire son attaque puis est absorbée ; à zéro, le camp qui l'achève gagne.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const els=new Map(),el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){}});
const c=vm.createContext({window:{dispatchEvent(){}},Event,document:{getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)}},fetch:()=>Promise.resolve({ok:false}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console});vm.runInContext(src,c);
const run=s=>vm.runInContext(s,c);
const K=run('BOSS_KINDS.hydrelithe');assert.ok(K&&K.w===4&&K.h===6&&K.hp===30,'Hydrelithe : 4 × 6 cases, 30 PV');
assert.ok(src.includes('x:Math.floor((W-K.w)/2),y:Z,w:K.w'),'boss centré selon sa largeur');assert.equal(run('Math.floor((W-4)/2)'),2);assert.equal(run('Math.floor((W-2)/2)'),3,'le ver et l’ogre restent à leur place');
run(`boss={kind:'hydrelithe',x:Math.floor((W-4)/2),y:Z,w:4,h:6,hp:30,max:30};b=[...Array(H)].map(()=>Array(W).fill(null));finishTurn=()=>{};render=()=>{};`);
const B=run('boss');
assert.ok(run(`blocked(${B.x},${B.y})&&blocked(${B.x+3},${B.y+5})&&!blocked(${B.x-1},${B.y})&&!blocked(${B.x+4},${B.y})&&!blocked(${B.x},${B.y+6})`),'ses 24 cases sont bloquées, les couloirs de côté restent libres');
assert.ok(run(`bossK().name`)==='Hydrelithe majeure de terre');
const X=B.x-1,Y=B.y+2;run(`cur=0;mode='i';moved=0;placedThisTurn=0;over=0;b[${Y}][${X}]={o:0,v:5};cr=[{id:1,o:0,x:${X},y:${Y},mi:0,mn:'Test',em:'',born:-1,lv:1}];kills=[0,0];`);
const atk=run(`pwc(cr[0],${X},${Y})`);run(`mv(cr[0],${B.x},${B.y+2})`);
assert.equal(run('boss.hp'),30-atk,'l’Hydrelithe perd la valeur d’attaque de la créature');assert.equal(run('cr.length'),0,'la créature est absorbée');
run(`boss.hp=1;moved=0;cr=[{id:2,o:0,x:${X},y:${Y},mi:0,mn:'Test',em:'',born:-1,lv:1}];`);run(`mv(cr[0],${B.x},${B.y+3})`);
assert.equal(run('boss'),null,'à zéro, l’Hydrelithe disparaît');assert.equal(run('over'),1,'l’achever fait gagner la partie');assert.equal(run('matchResult.winner'),0);
const story=fs.readFileSync(path.join(__dirname,'../assets/story-data-v193.js'),'utf8');assert.ok(/"id":"c13p5".*?"boss":"hydrelithe"/.test(story),'chapitre XIII, partie 5 : duel avec boss');
assert.ok(fs.readFileSync(path.join(__dirname,'../assets/clearing-v105.js'),'utf8').includes("spawnFighter('hydrelithe-majeure',11)"),'modèle 3D de l’Hydrelithe majeure sur le plateau');
{const data=JSON.parse(story.slice(story.indexOf('=[')+1,story.lastIndexOf(']')+1)),M=run('M');
 const deck=id=>data.find(p=>p.id===id).duel.dice.map(i=>M[i].n);
 assert.ok(deck('c13p5').every(n=>/Hydrelithe|Créature chevelue/.test(n)),'v469 — l’Hydrelithe majeure ne joue que des Hydrelithes et ses créatures chevelues');
 for(const p of data)if(p.duel)assert.ok(!p.duel.dice.some(i=>M[i].shiny),p.id+' : pas de dé Crépitant dans un deck adverse de l’Histoire');
 for(const id of ['c1p8','c1p9','c2p1','c2p5','c2p11'])assert.ok(!deck(id).some(n=>/Bulbalina|Bosco/.test(n)),id+' : pas d’alliés des héros dans le deck adverse')}
console.log('PASS: Hydrelithe majeure de terre — boss 4 × 6, 30 PV, centré, frappée puis abattue comme le ver géant.');
