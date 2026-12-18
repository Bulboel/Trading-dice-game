// v555 — défis du terrain triés, mode facile plus doux, victoire d'Histoire enregistrée tout de suite, annonces par date, D20 d'initiative sans erreur.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),portal=read('assets/portal-v159.js'),story=read('assets/story-v193.js'),news=read('assets/news-v200.js'),ini=read('assets/initiative-v357.js');

/* 1. fenêtre « Défis du terrain » : du plus court au plus long */
const list=portal.slice(portal.indexOf('function terrainChallengeList'),portal.indexOf('function terrainChallengeButton'));
assert.ok(/\.filter\(x=>!x\.d\.hidden\|\|x\.done\)\.sort\(\(a,b\)=>a\.target-b\.target\)/.test(list),'terrain challenge list is sorted by target');

/* 2. mode facile : aucun dé rare, adversaire qui avance moins souvent */
assert.ok(html.includes('facile:[[1,6],[2,4]]'),'easy deck: commons and uncommons only');
assert.ok(/facile:\{noise:1500,threat:0,chance:0,skipMove:\.85/.test(html),'easy AI hesitates more');

/* 3. Histoire : la victoire est enregistrée avant la scène de victoire (« Menu » ne la fait plus perdre) */
const after=story.slice(story.indexOf('function after(won)'),story.indexOf("window.addEventListener('hackenia-player-victory'"));
const iC=after.indexOf('complete(part.id)'),iP=after.indexOf('play(part.victory');
assert.ok(iC>0&&iP>iC,'story win is saved before the victory scene plays');
assert.equal((after.match(/complete\(part\.id\)/g)||[]).length,1,'story win is saved once');

/* 4. annonces : une date par version, ordre décroissant, la plus récente en tête */
const items=[...news.matchAll(/\{id:'v(\d+)',(?:d:'(\d{4}-\d{2}-\d{2})',)?(?:label:'[^']*',)?title:'([^']*)'/g)].map(m=>({id:+m[1],d:m[2]||null,title:m[3]}));
/* un même jour ne répète pas un même type de changement (ex. « Un nouveau terrain » puis « Deux nouveaux terrains ») */
for(const day of new Set(items.map(i=>i.d)))assert.ok(items.filter(i=>i.d===day&&/nouveaux? terrains?/i.test(i.title)).length<=1,'one terrain announcement per day: '+day);
assert.ok(news.includes('n.label||n.id'),'merged announcements show their version range');
assert.equal(items[0].id,555,'latest announcement first');
assert.ok(items.length>=25,'announcements parsed: '+items.length);
const dated=items.filter(i=>i.d);
assert.ok(items.filter(i=>!i.d).every(i=>i.id<500),'only very old announcements lack a date');
for(let i=1;i<dated.length;i++)assert.ok(dated[i-1].d>=dated[i].d,'dates never increase down the list: v'+dated[i].id);
for(let i=1;i<items.length;i++)assert.ok(items[i-1].id>items[i].id,'versions in descending order');
assert.ok(news.includes('news-day')&&news.includes('toLocaleDateString'),'announcements are grouped by day');

/* 5. D20 d'initiative : plus de `box` nul quand une mise en scène précédente se termine */
assert.ok(ini.includes('const el=box;')&&ini.includes('requestAnimationFrame(()=>el.classList.add(\'in\'))')&&ini.includes('if(box===el)box=null'),'initiative keeps its own reference');
assert.ok(!/requestAnimationFrame\(\(\)=>box\.classList/.test(ini),'no more shared box in the animation frame');

console.log('v555 corrections ok');
