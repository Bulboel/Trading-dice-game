const fs=require('fs'),assert=require('assert');
const m=fs.readFileSync('assets/monde3d/monde.js','utf8'),l=fs.readFileSync('assets/monde3d/lieux.js','utf8'),d=fs.readFileSync('assets/monde3d/dassom.js','utf8');
assert(m.includes("under:'taverne'")&&l.includes("to:'dprimes'"),'taverne reliée au quartier des primes');
assert(!l.includes("TRIGS.push({k:'taverne'"),"plus d'entrée provisoire devant l'auberge");
for(const f of ['tour-astronomie-brumes','boutique-magique-brumes','maison-simple-brumes','maison-champignon-myconides-a','champignon-myconides'])assert(l.includes(f)&&fs.existsSync('assets/monde3d/m/'+f+'.glb'),f);
assert(d.includes('etal-epices-bazar')&&d.includes('forgeron-marchand'),'place des primes animée');
assert((l.match(/'champignon-myconides'/g)||[]).length<=2,'champignons lourds limités');
assert(m.includes('openGate(')&&m.includes('BRIDGES.push')&&l.includes("id:'pachie'"),'porte, ponton, maison de Pachié');
console.log('assemblage chapitres I et II ok');
