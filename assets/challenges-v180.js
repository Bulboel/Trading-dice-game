/* Achievement progress belongs to the exported profile, never to a separate save. */
(function(root){'use strict';
const definitions=[
 {id:'wood',title:'Le Bois tendre',goal:'Gagnez un match dans le Bois tendre.',kind:'terrain',terrain:'terre',target:1,reward:'Dés à lancer verts',roll:'emerald'},
 {id:'fire',title:'Les Terres embrasées',goal:'Gagnez un match dans les Terres embrasées.',kind:'terrain',terrain:'feu',target:1,reward:'Dés à lancer rouges',roll:'ruby'},
 {id:'ice',title:'La Route vers Forfalla',goal:'Gagnez un match sur la Route vers Forfalla.',kind:'terrain',terrain:'glace',target:1,reward:'Dés à lancer bleu ciel',roll:'sky'},
 {id:'five',title:'Premières conquêtes',goal:'Gagnez cinq matchs.',kind:'wins',target:5,reward:'Nouveau skin de boubourse',pouch:'bronze'},
 {id:'ten',title:'Aventurier confirmé',goal:'Gagnez dix matchs.',kind:'wins',target:10,reward:'Nouveau skin de boubourse',pouch:'argent'},
 {id:'fifty',title:'Légende d’Hackénia',goal:'Gagnez cinquante matchs.',kind:'wins',target:50,reward:'Nouveau skin de boubourse',pouch:'dore'},
 {id:'balai',title:'Un grand coup de balai',goal:'Battez cinq monstres avec Messire Balai.',kind:'balai',target:5,reward:'Boubourse Messire Balai et tissu en soie',pouch:'balai'},
 {id:'worm',title:'L’immondice terrassée',goal:'Vainquez le ver géant en réduisant ses points de vie à zéro.',kind:'worm',target:1,reward:'Boubourse en peau de ver géant',pouch:'ver'},/* v356 */
 {id:'lune',title:'Embêter la lune',goal:'Défi caché : taquinez la lune du menu dix fois (sur téléphone, attrapez deux comètes).',kind:'moon',target:10,reward:'Boubourse lunaire',pouch:'lune',hidden:true},/* v399 — défi caché */
 {id:'wormpass',title:'Les sans-chiffres',goal:'Remportez le combat contre le ver géant en passant deux fois dans le camp ennemi.',kind:'wormpass',target:1,reward:'Objet porté : la dague sans-chiffres'},/* v368 */
 {id:'chapter1',title:'Les jumeaux de Dassom',goal:'Finissez le chapitre 1 de l’histoire (toutes les parties principales).',kind:'story',chapter:1,target:11,reward:'Bubulles et l’histoire continue au chapitre 2',gold:50},
 {id:'chapter3',title:'Le tournoi des apprenti(e)s',goal:'Finissez le chapitre III de l’histoire : remportez le grand tournoi et recevez la bague de l’apprenti(e).',kind:'story',chapter:3,target:10,reward:'Bague de l’Apprenti(e) (objet porté) : un dé de jet bonus au début de chaque duel',item:'bague-chanceuse'},
 {id:'chapters10',title:'Dix chapitres d’aventure',goal:'Terminez dix chapitres de l’histoire (toutes leurs parties principales).',kind:'chapters',target:10,reward:'Un dé Crépitant au choix parmi ceux qui vous manquent',crep:1},/* v488 */
 // v253 — nouveaux défis : terrains manquants, saisons, IA divine, grands paliers (certains rapportent des Bubulles)
 {id:'wind',title:'Les vents de Hacko',goal:'Gagnez un match dans les vents de Hacko.',kind:'terrain',terrain:'vent',target:1,reward:'Dés à lancer jade',roll:'jade'},
 {id:'lake',title:'Le lac rose',goal:'Gagnez un match au lac rose.',kind:'terrain',terrain:'eau',target:1,reward:'Dés à lancer rose et effet de dé bonus « Goutte d’eau »',roll:'rose'},
 {id:'icesnow',title:'Les flocons de Forfalla',goal:'Remportez trois parties sur le terrain « La Route vers Forfalla ».',kind:'terrain',terrain:'glace',target:3,reward:'Effet de dé bonus « Flocon de neige »'},/* v428 */
 {id:'lakedrop',title:'Les gouttes du lac rose',goal:'Remportez trois parties sur le terrain « Le lac rose ».',kind:'terrain',terrain:'eau',target:3,reward:'Effet de dé bonus « Goutte rose »'},/* v426, v427 : la goutte rose */
 {id:'sky',title:'L’île céleste',goal:'Gagnez un match sur l’île céleste.',kind:'terrain',terrain:'foudre',target:1,reward:'Dés à lancer améthyste',roll:'amethyst'},
 {id:'autumn',title:'Feuilles d’or',goal:'Gagnez trois matchs dans la forêt d’automne.',kind:'terrain',terrain:'automne',target:3,reward:'Dés à lancer ambre et 100 Bubulles',roll:'amber',gold:100},
{id:'mists',title:'Danse des brumes',goal:'Gagnez trois matchs dans le quartier des brumes féeriques.',kind:'terrain',terrain:'brumes',target:3,reward:'150 Bubulles',gold:150},
{id:'arena',title:'Héros de l’arène',goal:'Gagnez trois matchs au Colisée, sous les acclamations de la foule.',kind:'terrain',terrain:'colisee',target:3,reward:'150 Bubulles',gold:150},
 {id:'dassom',title:'Citoyen de Dassom',goal:'Gagnez trois matchs dans la ville de Dassom.',kind:'terrain',terrain:'ville',target:3,reward:'150 Bubulles',gold:150},
 {id:'deep',title:'Mineur de fond',goal:'Gagnez trois matchs dans la grotte souterraine.',kind:'terrain',terrain:'grotte',target:3,reward:'150 Bubulles',gold:150},
 {id:'divine',title:'Défier les dieux',goal:'Battez l’adversaire Divin dans « Jouer ».',kind:'divine',target:1,reward:'300 Bubulles',gold:300},
 {id:'pure',title:'Fidèle à son élément',goal:'Gagnez un duel en difficulté divine sur chaque terrain élémentaire de base : eau, feu, terre, vent, foudre et glace (terrains d’événement, multi-éléments ou neutres exclus).',kind:'divineTerrain',target:6,reward:'Fiole de verre tèbre sacrée (objet porté) : un dé de jet supplémentaire si votre deck ne compte qu’un seul élément',item:'fiole-de-verre-tebre'},
 {id:'fullset',title:'Gardien de la collection',goal:'Complétez toute la collection de dés (hors Crépitants).',kind:'fullset',get target(){return fullSetIds().length||999},reward:'Boubourse et dés de jet « Galaxie bleue »',pouch:'galaxie',roll:'galaxy'},/* v402 */
 {id:'collector',title:'Collectionneur',goal:'Possédez 50 dés différents.',kind:'collect',target:50,reward:'Le sac sans fond (objet porté) : un dé rare supplémentaire au début de chaque duel',item:'sac-sans-fond'},
 {id:'hundred',title:'Héros d’Hackénia',goal:'Gagnez cent matchs.',kind:'wins',target:100,reward:'1 000 Bubulles',gold:1000},
 // Événement de Noël : la nuit des Lumières (du 1er décembre au 6 janvier)
 {id:'noel1',title:'Premier flocon',goal:'Gagnez un match sur la nuit des Lumières.',kind:'terrain',terrain:'noel',target:1,reward:'Dés à lancer sucre d’orge et 100 Bubulles',roll:'candy',gold:100,event:'noel'},
 {id:'noel5',title:'L’esprit des Lumières',goal:'Gagnez cinq matchs sur la nuit des Lumières.',kind:'terrain',terrain:'noel',target:5,reward:'Grelot des neiges (objet porté) : une relance automatique par duel',item:'grelot-des-neiges',event:'noel'},
 {id:'noel12',title:'Gardien de l’hiver',goal:'Gagnez douze matchs sur la nuit des Lumières.',kind:'terrain',terrain:'noel',target:12,reward:'500 Bubulles',gold:500,event:'noel'}
];
// Parties principales d'un chapitre (les parties bonus ne comptent pas). Le nombre suit les données de l'histoire quand elles sont chargées.
function chapterParts(n){const parts=(root.HACKENIA_STORY||[]).filter(p=>p.chapter===n&&!p.optional).map(p=>p.id);return parts.length?parts:null}
for(const d of definitions)if(d.kind==='story')Object.defineProperty(d,'target',{enumerable:true,get(){return chapterParts(d.chapter)?.length||11}});
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const TERRAINS=['terre','feu','glace','vent','eau','foudre','ville','grotte','automne','noel','brumes','colisee','taverne'];/* v368 — brumes et colisée manquaient : leurs défis ne progressaient pas */
function stats(profile){const s=profile.challengeStats||{};const BASE=['eau','feu','terre','vent','foudre','glace'];return{wins:count(s.wins),balai:count(s.balai),worm:count(s.worm),wormpass:count(s.wormpass),moon:count(s.moon),divine:count(s.divine),divineTerrain:Object.fromEntries(BASE.map(el=>[el,count(s.divineTerrain?.[el])])),terrain:Object.fromEntries(TERRAINS.map(el=>[el,count(s.terrain?.[el])]))}}
/* v402 — toute la collection : mêmes dés que l’écran Collection (ni réservés ni Crépitants) */
function fullSetIds(){const defs=root.hackeniaGame?.monsters||[];return defs.map((d,i)=>!d.reserved&&!d.shiny?i:-1).filter(i=>i>=0)}
/* v488 — chapitres d’histoire entièrement terminés */
function chaptersDone(profile){const done=profile?.story?.done||{},chs=[...new Set((root.HACKENIA_STORY||[]).map(p=>p.chapter||1))];return chs.filter(n=>{const ids=chapterParts(n);return ids&&ids.every(id=>done[id])}).length}
function progress(profile,d){if(d.kind==='chapters')return Math.min(d.target,chaptersDone(profile));if(d.kind==='fullset'){const inv=profile?.inventory||{};return Math.min(d.target,fullSetIds().filter(i=>inv[i]>0).length)}if(d.kind==='collect'){const n=Object.values(profile?.inventory||{}).filter(q=>q>0).length;return Math.min(d.target,n)}if(d.kind==='story'){const done=profile?.story?.done||{},ids=chapterParts(d.chapter);return Math.min(d.target,ids?ids.filter(id=>done[id]).length:Object.keys(done).filter(id=>new RegExp('^c'+d.chapter+'p\\d+(bis)?$').test(id)&&done[id]).length)}const s=stats(profile);if(d.kind==='divineTerrain')return Math.min(d.target,Object.values(s.divineTerrain).filter(n=>n>0).length);return Math.min(d.target,d.kind==='terrain'?s.terrain[d.terrain]||0:s[d.kind]||0)}
function unlocked(profile){return definitions.filter(d=>progress(profile,d)>=d.target)}
function advance(profile,{won=false,terrain=null,balai=false,worm=false,wormpass=false,mode='quick',difficulty=null}={}){if(!['quick','play','story','online'].includes(mode)||(!won&&!balai&&!worm&&!wormpass))return profile;const next=structuredClone(profile),s=stats(profile);if(won){s.wins++;if(Object.hasOwn(s.terrain,terrain))s.terrain[terrain]++;if(mode==='play'&&difficulty==='divin'){s.divine++;if(Object.hasOwn(s.divineTerrain,terrain))s.divineTerrain[terrain]++}}if(balai)s.balai++;if(worm)s.worm++;if(wormpass)s.wormpass++;next.challengeStats=s;return payGold(next)}
// v253 — Bubulles des défis : versées une seule fois par défi accompli (liste profile.challengeGold).
function payGold(profile){const paid=new Set(Array.isArray(profile.challengeGold)?profile.challengeGold:[]),due=unlocked(profile).filter(d=>(d.gold||d.crep)&&!paid.has(d.id));if(!due.length)return profile;const next=structuredClone(profile);for(const d of due){if(d.gold)next.gold=(next.gold||0)+d.gold;if(d.crep)next.crepChoices=(Math.max(0,Math.floor(next.crepChoices)||0))+d.crep;paid.add(d.id)}next.challengeGold=[...paid];return next}
/* v399 — petits secrets du menu (lune, comète) : ajoute des points au compteur, hors partie */
function poke(profile,kind,amount=1){if(kind!=='moon')return profile;const next=structuredClone(profile),s=stats(profile);s.moon=Math.min(999,s.moon+Math.max(0,amount|0));next.challengeStats=s;return payGold(next)}
const api={definitions,stats,progress,unlocked,advance,payGold,poke,TERRAINS};root.HackeniaChallenges=api;if(typeof module!=='undefined')module.exports=api;
const dice=root.HackeniaRoll;if(dice){for(const [name,face,light,shade,ink='#fff8dc',edge='#e2c987']of[['emerald','#296947','#68ad6c','#153d2d'],['ruby','#9c2c37','#e56b61','#4b1726'],['sky','#75c6e9','#d1f4ff','#367fba'],['jade','#3f9a78','#8fe0b8','#1d5a44'],['rose','#e58aa8','#ffd0de','#a84a6a'],['amethyst','#7a52c8','#c8a8ff','#3e2478'],['amber','#d9822b','#ffc46e','#8a4510'],['candy','#f4f1ec','#ffffff','#d7cfc4','#c21f2c','#c21f2c'],['galaxy','#0d1a4f','#3f63e0','#050a26','#ffffff','#9fc0ff']])dice.registerSkin(name,{face,light,shade,edge,ink});dice.setSkin(root.HackeniaSettings.get().rollSkin)}
})(typeof window==='undefined'?globalThis:window);
