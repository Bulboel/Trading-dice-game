// v481 — « Précédemment… » : un rappel pour chaque chapitre à partir du II, affiché seulement au début de la première partie du chapitre.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');const R=path.join(__dirname,'..');
const w={};vm.runInContext(fs.readFileSync(path.join(R,'assets/story-recaps-v481.js'),'utf8'),vm.createContext({window:w}));
const s=fs.readFileSync(path.join(R,'assets/story-data-v193.js'),'utf8'),P=JSON.parse(s.slice(s.indexOf('['),s.lastIndexOf(']')+1)),last=Math.max(...P.map(p=>p.chapter));
for(let c=2;c<=last;c++){const r=w.HACKENIA_RECAPS[c];assert.ok(Array.isArray(r)&&r.length>=2&&r.length<=4,'rappel du chapitre '+c);assert.ok(r.every(t=>t.length<260),'phrases courtes ('+c+')')}
const all=JSON.stringify(w.HACKENIA_RECAPS);assert.ok(!/Kaleisis|Zacharie|Nahakim\b|Hilan\b|Shaunt|Lathandre|Loris|Terra\b|Valmarys|Sorian|\bTyr\b/.test(all),'noms du jeu');
const st=fs.readFileSync(path.join(R,'assets/story-v193.js'),'utf8');assert.ok(st.includes('play(recap.concat(part.intro),afterIntro,')&&st.includes("first.id!==part.id"),'rappel seulement à la première partie du chapitre');
assert.ok(fs.readFileSync(path.join(R,'index.html'),'utf8').indexOf('story-recaps-v481.js')<fs.readFileSync(path.join(R,'index.html'),'utf8').indexOf('story-v193.js'),'chargé avant l’Histoire');
console.log('PASS: chapter recaps II to '+last+', shown at the first part of each chapter.');
