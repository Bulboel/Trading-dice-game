// Chapitre III en 3D (premier jet) : parties 1, 3, 4 et 8 sur des lieux de Dassom, « zone hors du temps » dans la salle des jumeaux teintée
const fs=require('fs'),assert=require('assert');
const m=fs.readFileSync('assets/monde3d/monde.js','utf8'),d=fs.readFileSync('assets/monde3d/dassom.js','utf8');
global.window={};require('../assets/story-data-v193.js');const ids=window.HACKENIA_STORY.map(p=>p.id);
for(const id of ['c3p1','c3p4','c3p5','c3p6','c3p7','c3p9']){assert(ids.includes(id),id);assert(m.includes(id+':{at:'),'chapitre III : '+id)}
assert(m.includes("dreve:{id:'dreve'")&&m.includes("file:'salle1-grotte-jumeaux'")&&m.includes('night:1'),'zone hors du temps');
assert(m.includes('(day&&!IN.night)')&&d.includes('if(def.tint)')&&d.includes('night:def.night'),'zone de nuit teintée');
assert(fs.existsSync('assets/monde3d/m/salle1-grotte-jumeaux.glb'));
console.log('chapitre 3 ok');
assert(m.includes("dlaby:{id:'dlaby'")&&d.includes('export function labyCompose')&&d.includes("'mur-miroir-droit'"),'labyrinthe des miroirs');
console.log('labyrinthe ok');
assert(m.includes("c3p7:{at:[612,424],in:'dbalance'")&&m.includes("dbalance:{id:'dbalance'")&&d.includes('export function balanceCompose')&&fs.existsSync('assets/monde3d/m/balance-monumentale.glb'),'salle de la balance');
console.log('balance ok');
