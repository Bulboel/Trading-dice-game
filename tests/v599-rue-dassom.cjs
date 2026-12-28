// v599 — décor de rue des quartiers de Dassom : lampadaires, guirlandes de fanions et jardinières (plus de grandes rues vides)
const fs=require('fs'),assert=require('assert');
const d=fs.readFileSync('assets/monde3d/dassom.js','utf8'),m=fs.readFileSync('assets/monde3d/monde.js','utf8');
assert(d.includes('const rueDecor=')&&d.includes('MeshBasicMaterial({vertexColors:true')&&d.includes('InstancedMesh(new T.BoxGeometry'),'rueDecor : lampadaires, fanions, jardinières');
for(const n of ['primesCompose','marcheCompose','brumesCompose']){const i=d.indexOf('export function '+n),j=d.indexOf('\nexport',i+10),s=d.slice(i,j<0?undefined:j);assert(s.includes('rueDecor(T,lib,root,'),n+' appelle rueDecor')}
// les fanions ne comptent ni dans le plan de marche ni dans la collision de la caméra
assert(d.includes('f.userData.skipScan=true')&&d.includes('ln.userData.skipScan=true'));
// les trois zones chargent la lanterne, et plus le gros pack de jardin (3,4 Mo) pour ce décor
for(const z of ['dprimes','dmarchand','dbrumes']){const i=m.indexOf(z+":{id:'"+z+"'"),s=m.slice(i,m.indexOf('exits:',i));assert(s.includes("'lanterne-champignon'")&&s.includes("'lanterne-champignon-lod'"),z+' : lanterne');assert(!s.includes('pack-jardin-fantaisie'),z+' : pas de pack de jardin')}
for(const f of ['lanterne-champignon','lanterne-champignon-lod'])assert(fs.existsSync('assets/monde3d/m/'+f+'.glb'),f);
console.log('v599 ok');
