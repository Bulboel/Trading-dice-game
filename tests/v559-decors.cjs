const fs=require('fs'),assert=require('assert');
const packs={'cathedrale':'forfalla-v554','chaumiere-bois':'forfalla-v554','chaumiere-pierre':'forfalla-v554','auberge':'city-v246','moulin':'wind-v232','maison-hacko':'wind-v232','rainette':'marsh-v543','arbre-braises':'ember-v545','souches':'mirrhol-v553','tas-feuilles-automne':'autumn-v253','chaumiere-mixte':'autumn-v253'};
for(const [p,m] of Object.entries(packs)){
 const f='assets/models-web/decor-'+p+'.glb';assert(fs.existsSync(f),f);
 const g=fs.readFileSync(f);assert.strictEqual(g.slice(0,4).toString(),'glTF');
 const j=JSON.parse(g.slice(20,20+g.readUInt32LE(12)).toString());assert(j.nodes.some(n=>n.name===p),'noeud '+p);
 assert(fs.readFileSync('assets/'+m+'.js','utf8').includes("'"+p+"'"),p+' dans '+m);
}
const f=fs.readFileSync('assets/forfalla-v554.js','utf8');assert(/decorOr\(\(\)=>addDecor\(root,'cathedrale'/.test(f)&&f.includes('function buildGate'));
assert(fs.readFileSync('assets/portal-v159.js','utf8').includes('v0.7.17 bêta'));
console.log('v559 ok');
{const f=fs.readFileSync('assets/forfalla-v554.js','utf8');for(const p of ['manoir','herboriste','arcade-marche','chaumiere-pierre','chaumiere-bois','chaumiere-mixte'])assert(f.includes("'"+p+"'"),p);assert(f.includes('function buildLeftAndBack'));for(const p of ['manoir','herboriste','arcade-marche'])assert(fs.existsSync('assets/models-web/decor-'+p+'.glb'),p)}
assert(require('fs').readFileSync('assets/vox-v553.js','utf8').includes('Livres volants'),'v574 — livres volants de Vox');
