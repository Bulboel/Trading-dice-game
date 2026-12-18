// v556 — Histoire : le bouton « Passer au duel » est proposé dès la première lecture d'une partie qui a un duel.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const story=read('assets/story-v193.js'),news=read('assets/news-v200.js'),portal=read('assets/portal-v159.js');
const start=story.slice(story.indexOf('function start(id)'),story.indexOf('function triedSet'));
assert.ok(/const tried=!!part\.duel;/.test(start),'skip offered whenever the part has a duel');
assert.ok(!/prog\(\)\.done\[part\.id\]\|\|triedSet/.test(start),'skip no longer needs a previous attempt');
assert.ok(/tried\?\(\)=>chooseDeck\(x=>duel\(part,x\),part\):null/.test(start),'skip opens the deck choice then the duel');
assert.ok(story.includes('sk.hidden=!skipHandler'),'skip button hidden for parts without a duel');
assert.ok(news.includes("{id:'v556',d:'2026-12-18',label:'v555 – v556'"),'announcement merged with v555');
assert.ok(/data-build="(\d+)"/.test(portal)&&+portal.match(/data-build="(\d+)"/)[1]>=556,'version label');
console.log('v556 ok');
