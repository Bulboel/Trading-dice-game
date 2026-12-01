// v484 — Cérémonie des grandes raretés : les figurines en papier (élémentaires majeurs) et les duos / trios de bébémentaires apparaissent aussi.
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'../assets/divine-v314.js'),'utf8'),css=fs.readFileSync(path.join(__dirname,'../assets/divine-v314.css'),'utf8');
const man=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/manifest.json'),'utf8')).creatures;
assert.ok(/info\.sprite\?\.idle/.test(js)&&js.includes("'dv-paper'"),'paper figures show their idle image');
assert.ok(/info\.parts\?\.length>1/.test(js)&&js.includes('game.partInfo')&&!/info\.parts\|\|!dlg/.test(js),'duos and trios load one model per part');
assert.ok(css.includes('img.dv-paper')&&css.includes('.dv-n3 .dv-p2'),'layout for paper figures and groups');
for(const k of['elementaire-feu-majeur','elementaire-glace-majeur','elementaire-vent-majeur'])assert.ok(man[k]?.sprite?.idle&&fs.existsSync(path.join(__dirname,'../assets',man[k].sprite.idle)),k+' has an idle sprite');
for(const k of['bebe-feu-glace','bebe-eau-glace-vent'])assert.ok(man[k]?.parts?.every(p=>man[p]?.glb&&fs.existsSync(path.join(__dirname,'../assets',man[p].glb))),k+' parts have models');
console.log('PASS: the high-rarity ceremony shows paper figures and baby-elemental duos / trios.');
