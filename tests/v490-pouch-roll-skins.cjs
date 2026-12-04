// v490 — nouvelles boubourses et dés de jet, gagnés par des défis.
const fs=require('fs'),assert=require('assert'),path=require('path'),vm=require('vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ch=read('assets/challenges-v180.js'),set=read('assets/settings-v171.js'),portal=read('assets/portal-v159.js'),css=read('assets/fixes-v254.css');
const POUCH=['dragon','givre','braise','aurore','royal','runes','amour','jordan','caleizis'],ROLL=['lava','frost','marble','aurora','opal','rune','love'];
const cctx={HackeniaSettings:{get:()=>({})},structuredClone};cctx.window=cctx;vm.createContext(cctx);vm.runInContext(ch,cctx);
const defs=cctx.HackeniaChallenges.definitions;
for(const p of POUCH){const d=defs.filter(x=>x.pouch===p);assert.equal(d.length,1,'un défi pour la boubourse '+p);
 assert.ok(set.includes(p+":['#"),'palette '+p);assert.ok(new RegExp(p+":'[^']+'").test(set.slice(set.indexOf('const tint='))),'teinte '+p);assert.ok(set.includes(' '+p+':{defs:'),'décor '+p);assert.ok(portal.includes(p+":'"),'nom '+p)}
for(const r of ROLL){assert.equal(defs.filter(x=>x.roll===r).length,1,'un défi pour le dé '+r);assert.ok(ch.includes("['"+r+"','#"),'couleurs '+r);assert.ok(set.includes("'"+r+"'"),'réglage '+r);assert.ok(css.includes('[data-roll-skin="'+r+'"] .roll-plane'),'faces '+r);assert.ok(portal.includes(r+":'"),'nom '+r)}
const ids=defs.map(d=>d.id);assert.equal(new Set(ids).size,ids.length,'identifiants uniques');
for(const f of['kala-velmarys-card','jordan-card','caleizis-card'])assert.ok(fs.existsSync(path.join(__dirname,'../assets/pouch/'+f+'.webp')),f);
console.log('v490 skins OK');
