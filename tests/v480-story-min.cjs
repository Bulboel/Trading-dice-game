// v480 — le jeu charge assets/story-data.min.js (généré) : il doit redonner exactement les données de story-data-v193.js.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');const R=path.join(__dirname,'..');
const w={};vm.runInContext(fs.readFileSync(path.join(R,'assets/story-data.min.js'),'utf8'),vm.createContext({window:w}));
const s=fs.readFileSync(path.join(R,'assets/story-data-v193.js'),'utf8'),src=JSON.parse(s.slice(s.indexOf('['),s.lastIndexOf(']')+1));
assert.equal(JSON.stringify(w.HACKENIA_STORY),JSON.stringify(src),'story-data.min.js n’est pas à jour : lancez python3 scripts/build-offline.py');
const html=fs.readFileSync(path.join(R,'index.html'),'utf8');assert.ok(html.includes('assets/story-data.min.js?v=')&&!html.includes('assets/story-data-v193.js?v='),'la page charge la version compacte');
assert.ok(fs.statSync(path.join(R,'assets/story-data.min.js')).size<fs.statSync(path.join(R,'assets/story-data-v193.js')).size*0.6,'au moins 40 % plus léger');
console.log('PASS: story-data.min.js identical to the source data, loaded by the page, much lighter.');
