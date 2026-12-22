const fs=require('fs'),assert=require('assert');
const b=fs.readFileSync('assets/monde3d/bumper.js','utf8'),m=fs.readFileSync('assets/monde3d/monde.js','utf8'),c=fs.readFileSync('assets/monde3d/monde.css','utf8');
assert(b.includes('export function makeBumper')&&b.includes('export const CFG')&&b.includes('AdditiveBlending'),'bumper.js');
for(const e of ['o:','d:','l:'])assert(b.includes(e),'état '+e);
assert(m.includes("from './bumper.js'")&&m.includes('makeBumper(T,bumperClock)')&&m.includes('Lancer la partie'),'monde.js branché');
assert(!m.includes('CylinderGeometry(.55,.9,26'),'plus de rayon jaune ni de pastille numérotée');
assert(m.includes('b.onclick=()=>start(near)')&&m.includes("GS().duel(p.id)"),'le bouton lance toujours dialogue puis duel');
assert(c.includes('#act.anch'),'bouton flottant au-dessus du bumper');
console.log('bumpers ok');
