const fs=require('fs'),assert=require('assert');
const st=fs.readFileSync('assets/story-v193.js','utf8'),mp=fs.readFileSync('assets/story-map-v337.js','utf8'),m=fs.readFileSync('assets/monde3d/monde.js','utf8');
assert(st.includes("data-view=\"monde\"")&&st.includes('openMonde')&&st.includes('duel:id=>')&&mp.includes('data-view="monde"'));
assert(m.includes('window.HackeniaMonde3D=')&&m.includes('GS().duel(p.id)')&&m.includes('GS().complete(p.id)'));
for(const f of ['monde.js','monde.css','terrain.js','arbres.json','carte.webp','musique.mp3','m/kala.glb','m/arbres.glb'])assert(fs.existsSync('assets/monde3d/'+f),f);
// chaque partie du chapitre I placée sur la carte existe dans l'Histoire
global.window={};require('../assets/story-data-v193.js');const ids=window.HACKENIA_STORY.map(p=>p.id);
for(const id of [...m.matchAll(/(c1p\w+):\{at:/g)].map(x=>x[1]))assert(ids.includes(id),id);
console.log('v576 ok');
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8'),st=fs.readFileSync('assets/story-v193.js','utf8');
 assert(m.includes('QS=[')&&m.includes('function lifeTick')&&m.includes('function post(id,kind)'),'v577 — paliers de qualité, vie, scènes de fin');
 // v601 : le monde 3D est rangé (branche archive/monde3d-v600) : le dépôt garde ses fichiers, mais l'Histoire ne le charge plus
 assert(!st.includes('HackeniaMonde3D.post')&&!st.includes("import('./monde3d"),'l’Histoire ne charge plus le monde 3D');
 const ids=window.HACKENIA_STORY.filter(p=>p.chapter===2&&!p.optional).map(p=>p.id);for(const id of ids)assert(m.includes(id+':{at:'),'chapitre II : '+id);
 console.log('v577 ok')}
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8');assert(m.includes('function placeTreasures')&&m.includes('makeSource')&&m.includes('makePouch')&&m.includes('monde3d')&&m.includes("gold:10")&&m.includes("gold:40"),'v578 — trésors cachés');console.log('v578 ok')}
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8');assert(m.includes('const shown=p=>p.ch===curCh')&&m.includes('function collide'),'v579 — chapitre courant, arbres solides, grotte');console.log('v579 ok')}
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8');assert(m.includes('function makeUnder')&&m.includes("id:'mine'")&&m.includes("id:'cave'")&&m.includes('cityGroup')&&m.includes('const TRIGS'),'v580 — mine, grotte, ville cachée au chapitre I');console.log('v580 ok')}
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8');assert(m.includes('function zoneTest')&&m.includes('function goChapter')&&m.includes('const SL=[[')&&m.includes('function setLead'),'v584 — zones par chapitre, groupe, choix du personnage');console.log('v584 ok')}
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8');assert(m.includes('function door(')&&m.includes('let zoom=1')&&m.includes('planUrl')&&m.includes('springTex'),'v585 — entrées, zoom, minimap souterraine, sources');console.log('v585 ok')}
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8');assert((m.includes("put('entree-mine'")||m.includes("putLod('entree-mine'"))&&m.includes('porche-mine')&&m.includes('rockMap'),'v586 — mine : entrée modélisée, parois texturées, porches');assert(fs.existsSync('assets/monde3d/m/entree-mine.glb'),'modèle entrée de mine');console.log('v586 ok')}
{const m=fs.readFileSync('assets/monde3d/monde.js','utf8');assert(m.includes('function mineFloor')&&m.includes("bakeTris('sol-mine'")&&m.includes('function mineRails')&&m.includes("bakeTris('rails-pieces'")&&m.includes("M.P('torche'"),'v587 — mine : sol dallé, rails de Jo, torches bleues');for(const f of ['sol-mine','rails-pieces'])assert(fs.existsSync('assets/monde3d/m/'+f+'.glb'),f);console.log('v587 ok')}
{const fs2=require('fs'),m=fs2.readFileSync('assets/monde3d/monde.js','utf8'),y=fs2.readFileSync('assets/monde3d/myconides.js','utf8'),l=fs2.readFileSync('assets/monde3d/lieux.js','utf8');assert(y.includes("id:'myco'")&&y.includes('export function caverneMyconides')&&l.includes('caverneMyconides(C)')&&m.includes("under:'myco'")&&m.includes('IN?.fogC'),'caverne des myconides : lieu séparé relié à l’escalier');for(const f of ['mousse-verte','pilier-roche-volcanique','paroi-caverne-myconides'])assert(fs2.existsSync('assets/monde3d/m/'+f+'.glb'),f);console.log('myconides ok')}
