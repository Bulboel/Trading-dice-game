const fs=require('fs'),assert=require('assert');
const m=fs.readFileSync('assets/monde3d/monde.js','utf8'),l=fs.readFileSync('assets/monde3d/lieux.js','utf8'),d=fs.readFileSync('assets/monde3d/dassom.js','utf8');
assert(m.includes("under:'taverne'")&&l.includes("to:'dprimes'"),'taverne reliée au quartier des primes');
assert(!l.includes("TRIGS.push({k:'taverne'"),"plus d'entrée provisoire devant l'auberge");
// les quartiers des brumes et des myconides sont des lieux de Dassom (v593) : leurs modèles sont chargés par les zones, plus par lieux.js
for(const f of ['tour-astronomie-brumes','boutique-magique-brumes','maison-arbre-brumes','maison-arbre-brumes-b','maison-fee-pachie'])assert(m.includes("'"+f+"'")&&fs.existsSync('assets/monde3d/m/'+f+'.glb'),f);
assert(!l.includes('maison-arbre-brumes')&&!l.includes('LIEUX_DISQUES=[[')&&l.includes("id:'pachie'"),'plus de clairière des brumes dans le bois tendre');
assert(d.includes('etal-epices-bazar')&&d.includes('forgeron-marchand'),'place des primes animée');
assert((l.match(/'champignon-myconides'/g)||[]).length<=2,'champignons lourds limités');
assert(m.includes('openGate(')&&m.includes('BRIDGES.push')&&l.includes("id:'pachie'"),'porte, ponton, maison de Pachié');
// chaque passage : l'arrivée dans la place noble est à au-delà du rayon (2,2 m) de la sortie du même passage ; arrivée au temple hors du rayon de sortie
for(const q of m.matchAll(/\{k:'(p\w+)',nom:'[^']*',zone:'(?:dnoble|dplace|descalier)',lx:(-?[\d.]+),lz:(-?[\d.]+),al:(-?[\d.]+),az:(-?[\d.]+)/g))assert(Math.hypot(q[2]-q[4],q[3]-q[5])>2.2,'arrivée trop près de la sortie : '+q[1]);
assert(m.includes("to:'dtemple',tx:0,tz:3"),'arrivée au temple hors du rayon de sortie');
// niveaux de détail (v592) : chaque modèle lourd a sa version légère, les rayons suivent le palier de qualité
for(const f of ['sol-quartier-teintable','lanterne-champignon','plantes-lumineuses-brumes','banc-quartier-noble','etal-epices-bazar','etal-fruits-legumes','forgeron-marchand','ressources-marchand','maison-simple-brumes','maison-tour-campagne','beau-coffre','maison-champignon-myconides-b','maison-arbre-brumes','maison-arbre-brumes-b','maison-arbre-myconides','maison-fee-pachie','entree-dassom','entree-mine'])assert(fs.existsSync('assets/monde3d/m/'+f+'-lod.glb'),f+'-lod');
assert(d.includes('lodReg(')&&m.includes('getQ:()=>Q')&&m.includes('chestLo'),'niveaux de détail branchés');
{const b=fs.readFileSync('assets/monde3d/bumper.js','utf8'),m=fs.readFileSync('assets/monde3d/monde.js','utf8'),d=fs.readFileSync('assets/monde3d/dassom.js','utf8');
 assert(/rayonFondu:\[6,15\]/.test(b)&&b.includes('BU.op.value=e.rayon*f*f*(3-2*f)'),'le rayon des bumpers s\'efface de près');
 assert(m.includes('c2p7:{at:[612,424]}')&&m.includes("[612,424,9]")&&m.includes("zone:'dnoble'")||m.includes('u:612,v:424'),'caverne : plate-forme devant la bouche sud');
 assert(d.includes("paveTiles(T,lib,root,cl)")&&d.includes('ground.position.set(0,-.3,19)'),'porte de Dassom : dalles du quartier noble');
 assert(d.includes("put('etal-epices-bazar',3,-7.8,5.5")&&d.includes("put('etal-epices-bazar',3,7.8,5.5"),'étals d\'épices contre les façades')}
console.log('assemblage chapitres I et II ok');
