const fs=require('fs'),assert=require('assert');
const st=fs.readFileSync('assets/story-v193.js','utf8'),mp=fs.readFileSync('assets/story-map-v337.js','utf8'),m=fs.readFileSync('assets/monde3d/monde.js','utf8');
assert(st.includes("data-view=\"monde\"")&&st.includes('openMonde')&&st.includes('duel:id=>')&&mp.includes('data-view="monde"'));
assert(m.includes('window.HackeniaMonde3D=')&&m.includes('GS().duel(p.id)')&&m.includes('GS().complete(p.id)'));
for(const f of ['monde.js','monde.css','terrain.js','arbres.json','carte.webp','musique.mp3','m/kala.glb','m/arbres.glb'])assert(fs.existsSync('assets/monde3d/'+f),f);
// chaque partie du chapitre I placée sur la carte existe dans l'Histoire
global.window={};require('../assets/story-data-v193.js');const ids=window.HACKENIA_STORY.map(p=>p.id);
for(const id of [...m.matchAll(/(c1p\w+):\{at:/g)].map(x=>x[1]))assert(ids.includes(id),id);
console.log('v576 ok');
