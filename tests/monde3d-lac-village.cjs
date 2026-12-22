const fs=require('fs'),assert=require('assert');
const m=fs.readFileSync('assets/monde3d/monde.js','utf8');
assert(m.includes('function decorVivant')&&m.includes("put('source-elementaire-b'")&&m.includes("node('barque')"),'lac rose : source et barques');
for(const f of ['cerf','cheval','chat','poule'])assert(m.includes("an('"+f+"'")&&fs.existsSync('assets/monde3d/m/'+f+'.glb'),f);
for(const f of ['source-elementaire-b','barque','cerf','cheval','chat','poule'])assert(m.includes("'"+f+"'"),'chargé : '+f);
console.log('lac et village ok');
assert(m.includes('ZW=6')&&m.includes('row*2.8')&&m.includes('couronne d’arbres autour de chaque clairière'),'Bois tendre : chemin étroit entouré de deux rangées d’arbres');
console.log('bois tendre ok');
