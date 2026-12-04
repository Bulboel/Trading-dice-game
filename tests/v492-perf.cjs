// v492 — garde-fous de performance (téléphones modestes)
const fs=require('fs'),a=require('assert'),dir=__dirname+'/../assets/';
const css=fs.readdirSync(dir).filter(f=>f.endsWith('.css')).map(f=>[f,fs.readFileSync(dir+f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'')]);
// Un :has() posé sur body/html et suivi d'un sélecteur universel force le recalcul de toute la page à chaque changement de style.
for(const [f,s] of css)a.ok(!/(body|html)[^{,]*:has\([^{,]*\)[^{,]*\*/.test(s),f+' : :has() sur body/html suivi de * interdit');
a.ok(fs.readFileSync(dir+'skills-v414.js','utf8').includes("sk-dialog-open"),'la galaxie des compétences se met en pause via une classe');
const sky=fs.readFileSync(dir+'night-sky-v395.js','utf8');a.ok(/lite\(\)\?1:2/.test(sky)&&/L\?2:6/.test(sky),'comète allégée en mode fluide');
console.log('v492 perf OK');
