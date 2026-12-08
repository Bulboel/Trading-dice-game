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
 {id:'chapter2',title:'La guilde du Griffon',goal:'Finissez le chapitre II de l’histoire (toutes les parties principales).',kind:'story',chapter:2,target:12,reward:'Médaille du colibri (objet porté) : 10 Bubulles de plus par victoire en mode Jouer ou en Partie rapide',item:'medaille-du-colibri'},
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
 {id:'pure',title:'Fidèle à son élément',goal:'Gagnez un duel en difficulté divine sur chaque terrain élémentaire de base : eau, feu, terre, vent, foudre et glace (terrains d’événement, multi-éléments ou neutres exclus).',kind:'divineTerrain',target:6,reward:'Fiole de verre tèbre sacrée (objet porté) : un dé de jet supplémentaire si tous les dés de votre deck partagent un même élément',item:'fiole-de-verre-tebre'},
 {id:'fullset',title:'Gardien de la collection',goal:'Complétez toute la collection de dés (hors Crépitants).',kind:'fullset',get target(){return fullSetIds().length||999},reward:'Boubourse « Galaxie crépitante » et dés de jet « Galaxie bleue »',pouch:'galaxie',roll:'galaxy'},/* v402 */
 {id:'collector',title:'Collectionneur',goal:'Possédez 50 dés différents.',kind:'collect',target:50,reward:'Le sac sans fond (objet porté) : un dé rare supplémentaire au début de chaque duel',item:'sac-sans-fond'},
 {id:'hundred',title:'Héros d’Hackénia',goal:'Gagnez cent matchs.',kind:'wins',target:100,reward:'1 000 Bubulles',gold:1000},
 // Événement de Noël : la nuit des Lumières (du 1er décembre au 6 janvier)
 /* v490 — nouveaux dés de jet et boubourses à gagner */
 {id:'lavacore',title:'Cœur de lave',goal:'Gagnez cinq matchs dans les Terres embrasées.',kind:'terrain',terrain:'feu',target:5,reward:'Dés à lancer « Cœur de magma » aux fissures incandescentes',roll:'lava'},
 {id:'frostheart',title:'Givre éternel',goal:'Gagnez cinq matchs sur la Route vers Forfalla.',kind:'terrain',terrain:'glace',target:5,reward:'Dés à lancer « Cristal de givre »',roll:'frost'},
 {id:'marbledassom',title:'Les marbres de Dassom',goal:'Gagnez six matchs dans la ville de Dassom.',kind:'terrain',terrain:'ville',target:6,reward:'Dés à lancer « Marbre noir et or »',roll:'marble'},
 {id:'aurorabrumes',title:'Lueurs des brumes',goal:'Gagnez six matchs dans le Quartier des brumes féeriques.',kind:'terrain',terrain:'brumes',target:6,reward:'Dés à lancer « Aurore boréale »',roll:'aurora'},
 {id:'runedeep',title:'Les runes des profondeurs',goal:'Gagnez six matchs dans la Grotte souterraine.',kind:'terrain',terrain:'grotte',target:6,reward:'Dés à lancer « Pierre runique »',roll:'rune'},
 {id:'opalcollect',title:'Œil de collectionneur',goal:'Possédez 80 dés différents.',kind:'collect',target:80,reward:'Dés à lancer « Opale noire » aux reflets changeants',roll:'opal'},
 {id:'dragonhunter',title:'Chasseur de dragons',goal:'Gagnez vingt-cinq matchs.',kind:'wins',target:25,reward:'Boubourse en écailles de dragon',pouch:'dragon'},
 {id:'frostpouch',title:'Cœur de Forfalla',goal:'Gagnez dix matchs sur la Route vers Forfalla.',kind:'terrain',terrain:'glace',target:10,reward:'Boubourse en cristal de givre',pouch:'givre'},
 {id:'emberpouch',title:'Forgé dans les braises',goal:'Gagnez trois duels en difficulté divine.',kind:'divine',target:3,reward:'Boubourse de braises incandescentes',pouch:'braise'},
 {id:'aurorapouch',title:'Sous le ciel d’orage',goal:'Gagnez cinq matchs sur l’Île céleste.',kind:'terrain',terrain:'foudre',target:5,reward:'Boubourse aurore boréale',pouch:'aurore'},
 {id:'royalpouch',title:'Champion du Colisée',goal:'Gagnez six matchs au Colisée.',kind:'terrain',terrain:'colisee',target:6,reward:'Boubourse en velours royal brodé d’or',pouch:'royal'},
 {id:'runepouch',title:'Gardien des récits',goal:'Terminez cinq chapitres de l’histoire.',kind:'chapters',target:5,reward:'Boubourse aux runes anciennes',pouch:'runes'},
 {id:'lovedie',title:'Rendez-vous au lac rose',goal:'Gagnez cinq matchs au lac rose.',kind:'terrain',terrain:'eau',target:5,reward:'Dés à lancer « Cœurs liés » aux points en forme de cœur',roll:'love'},
 {id:'lovepouch',title:'Kala et Velmarys',goal:'Gagnez dix matchs au lac rose.',kind:'terrain',terrain:'eau',target:10,reward:'Boubourse « Kala et Velmarys » : les deux amoureux en chibi (illustration de la Triade d’Hackénia)',pouch:'amour'},
 {id:'jordanpouch',title:'L’étalon des prés',goal:'Gagnez huit matchs dans le Bois tendre.',kind:'terrain',terrain:'terre',target:8,reward:'Boubourse « Jordan, l’étalon » (illustration de la Triade d’Hackénia)',pouch:'jordan'},
 {id:'caleizispouch',title:'Les larmes de Caleïzis',goal:'Gagnez dix matchs dans la Grotte souterraine.',kind:'terrain',terrain:'grotte',target:10,reward:'Boubourse « Caleïzis en larmes » (illustration de la Triade d’Hackénia)',pouch:'caleizis'},
 /* v491 — nouvelles cordelettes de boubourse */
 {id:'cordbraise',title:'Le nœud des braises',goal:'Gagnez dix matchs dans les Terres embrasées.',kind:'terrain',terrain:'feu',target:10,reward:'Cordelette « Braise ardente »',cord:'braise'},
 {id:'cordgivre',title:'Tressée dans le givre',goal:'Gagnez huit matchs sur la Route vers Forfalla.',kind:'terrain',terrain:'glace',target:8,reward:'Cordelette « Givre tressé »',cord:'givre'},
 {id:'cordlierre',title:'Le lierre du Bois tendre',goal:'Gagnez cinq matchs dans le Bois tendre.',kind:'terrain',terrain:'terre',target:5,reward:'Cordelette « Lierre »',cord:'lierre'},
 {id:'cordfoudre',title:'Fil d’orage',goal:'Gagnez huit matchs sur l’Île céleste.',kind:'terrain',terrain:'foudre',target:8,reward:'Cordelette « Fil d’orage »',cord:'foudre'},
 {id:'cordbrise',title:'Brise de Hacko',goal:'Gagnez cinq matchs dans les Vents de Hacko.',kind:'terrain',terrain:'vent',target:5,reward:'Cordelette « Brise de Hacko »',cord:'brise'},
 {id:'cordnuit',title:'Sous la nuit étoilée',goal:'Gagnez soixante-quinze matchs.',kind:'wins',target:75,reward:'Cordelette « Nuit étoilée »',cord:'nuit'},
 {id:'cordpourpre',title:'Trésor de collectionneur',goal:'Possédez 100 dés différents.',kind:'collect',target:100,reward:'Cordelette « Pourpre et or »',cord:'pourpre'},
 /* v492 — nouveaux effets de dé bonus */
 {id:'fxhearts',title:'Un amour de lac rose',goal:'Gagnez quinze matchs au lac rose.',kind:'terrain',terrain:'eau',target:15,reward:'Effet de dé bonus « Cœurs liés » (Kala et Velmarys)',fx:'hearts'},
 {id:'fxphoenix',title:'Né des cendres',goal:'Gagnez quinze matchs dans les Terres embrasées.',kind:'terrain',terrain:'feu',target:15,reward:'Effet de dé bonus « Plume de phénix »',fx:'phoenix'},
 {id:'fxcomet',title:'Poussière d’étoiles',goal:'Battez cinq fois l’IA divine.',kind:'divine',target:5,reward:'Effet de dé bonus « Comète galactique »',fx:'comet'},
 {id:'fxbutterfly',title:'Ailes de brume',goal:'Gagnez dix matchs dans le Quartier des brumes féeriques.',kind:'terrain',terrain:'brumes',target:10,reward:'Effet de dé bonus « Papillon des brumes »',fx:'butterfly'},
 {id:'fxrune',title:'Le cercle des anciens',goal:'Gagnez quinze matchs dans la Grotte souterraine.',kind:'terrain',terrain:'grotte',target:15,reward:'Effet de dé bonus « Cercle runique »',fx:'runecircle'},
 /* v499 — dés de jet, boubourses et effets de dé bonus tirés de l’histoire */
 {id:'rollcarrot',title:'Les carottes de Jordan',goal:'Gagnez douze matchs dans le Bois tendre.',kind:'terrain',terrain:'terre',target:12,reward:'Dés à lancer « Carottes de Jordan » : des carottes à la place des points',roll:'carrot'},
 {id:'rollbalai',title:'Coup de balai magistral',goal:'Battez quinze monstres avec Messire Balai.',kind:'balai',target:15,reward:'Dés à lancer « Messire Balai » : sa tête à la place des points',roll:'balai'},
 {id:'rollcheese',title:'Une tournée de fromage',goal:'Gagnez cinq matchs à la taverne du Griffon Doré.',kind:'terrain',terrain:'taverne',target:5,reward:'Dés à lancer « Fromage de Bolduc » aux trous bien ronds',roll:'cheese'},
 {id:'rolldrahul',title:'Un caillou porte-bonheur',goal:'Gagnez trente matchs.',kind:'wins',target:30,reward:'Dés à lancer « Drahul le caillou » : le petit visage de Drahul à la place des points',roll:'drahul'},
 {id:'pouchbubulle',title:'Bulle de savon',goal:'Possédez 30 dés différents.',kind:'collect',target:30,reward:'Boubourse « Bubulle » : irisée comme une bulle de savon, des bubulles s’en échappent',pouch:'bubulle'},
 {id:'pouchdrahul',title:'Le caillou des profondeurs',goal:'Gagnez douze matchs dans la Grotte souterraine.',kind:'terrain',terrain:'grotte',target:12,reward:'Boubourse « Drahul le caillou » : pierre moussue aux fissures lumineuses',pouch:'drahul'},
 {id:'pouchsac',title:'Un sac sans fond',goal:'Gagnez quarante matchs.',kind:'wins',target:40,reward:'Boubourse « Le sac sans fond » : un tourbillon d’étoiles tourne en son cœur',pouch:'sac'},
 {id:'pouchgalaxieverte',title:'Galaxie émeraude',goal:'Battez dix fois l’IA divine.',kind:'divine',target:10,reward:'Boubourse « Galaxie émeraude » : l’éclat du Crépitant émeraude',pouch:'galaxieverte'},
 {id:'pouchdiamant',title:'Taillé dans le diamant',goal:'Gagnez cent cinquante matchs.',kind:'wins',target:150,reward:'Boubourse « Diamant nacré » : taillée dans le diamant, irisée et scintillante',pouch:'diamant'},
 {id:'cordcarotte',title:'La tresse de Jordan',goal:'Gagnez vingt matchs dans le Bois tendre.',kind:'terrain',terrain:'terre',target:20,reward:'Cordelette « Tresse de Jordan »',cord:'carotte'},
 {id:'cordlacrose',title:'Les rives du lac rose',goal:'Gagnez sept matchs sur le Lac rose.',kind:'terrain',terrain:'eau',target:7,reward:'Cordelette « Rives du lac rose »',cord:'lacrose'},
 {id:'cordetoiles',title:'Fil d’étoiles',goal:'Terminez sept chapitres de l’histoire.',kind:'chapters',target:7,reward:'Cordelette « Fil d’étoiles »',cord:'etoiles'},
 {id:'cordemeraude',title:'Fil d’émeraude',goal:'Battez sept fois l’IA divine.',kind:'divine',target:7,reward:'Cordelette « Fil d’émeraude »',cord:'emeraude'},
 {id:'cordnacre',title:'Nacre irisée',goal:'Gagnez cent vingt matchs.',kind:'wins',target:120,reward:'Cordelette « Nacre irisée »',cord:'nacre'},
 {id:'pouchbolduc',title:'Le festin du nain',goal:'Gagnez dix matchs à la taverne du Griffon Doré.',kind:'terrain',terrain:'taverne',target:10,reward:'Boubourse « Bolduc et son fromage »',pouch:'bolduc'},
 {id:'fxcarrots',title:'Au galop !',goal:'Gagnez quinze matchs dans le Bois tendre.',kind:'terrain',terrain:'terre',target:15,reward:'Effet de dé bonus « Carotte de Jordan »',fx:'carrots'},
 {id:'fxbalai',title:'Messire Balai rebondit',goal:'Battez trente monstres avec Messire Balai.',kind:'balai',target:30,reward:'Effet de dé bonus « Messire Balai »',fx:'balaifx'},
 {id:'fxnotes',title:'La harpe enchantée',goal:'Gagnez quinze matchs dans les Vents de Hacko.',kind:'terrain',terrain:'vent',target:15,reward:'Effet de dé bonus « Notes de la harpe »',fx:'notes'},
 {id:'fxcheese',title:'Et de se restaurer !',goal:'Gagnez quinze matchs à la taverne du Griffon Doré.',kind:'terrain',terrain:'taverne',target:15,reward:'Effet de dé bonus « Comté de Bolduc »',fx:'cheese'},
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
const dice=root.HackeniaRoll;if(dice){for(const [name,face,light,shade,ink='#fff8dc',edge='#e2c987']of[['emerald','#296947','#68ad6c','#153d2d'],['ruby','#9c2c37','#e56b61','#4b1726'],['sky','#75c6e9','#d1f4ff','#367fba'],['jade','#3f9a78','#8fe0b8','#1d5a44'],['rose','#e58aa8','#ffd0de','#a84a6a'],['amethyst','#7a52c8','#c8a8ff','#3e2478'],['amber','#d9822b','#ffc46e','#8a4510'],['candy','#f4f1ec','#ffffff','#d7cfc4','#c21f2c','#c21f2c'],['galaxy','#0d1a4f','#3f63e0','#050a26','#ffffff','#9fc0ff'],['lava','#2a1410','#5a2a1c','#0c0504','#ffb347','#ff6a1a'],['frost','#bfe6ff','#ffffff','#6fa8d6','#1d4f7a','#e8f7ff'],['marble','#17171c','#3a3a44','#050507','#f2cf6b','#d9a93a'],['aurora','#0b2a33','#1f6f6a','#03101a','#9dffd8','#7d8bff'],['opal','#e9e4f5','#ffffff','#b7c7e6','#5a3f8f','#f6d9ff'],['rune','#3a434d','#5b6672','#161c22','#6fe6ff','#8aa1b5'],['love','#ff9fc0','#ffe0ec','#d4567f','#c21f4f','#ffffff'],['carrot','#7fc25a','#c9f0a0','#3f7f2c','#ff8a1f','#e9ffd0'],['balai','#7a56c4','#b49ae6','#3a2070','#ffcf3a','#e7d8ff'],['cheese','#f6c945','#fff0a8','#c98d12','#8a5a08','#fff3c0'],['drahul','#8a9284','#c2c9bb','#4a5244','#7fbf5a','#c9d0c0']])dice.registerSkin(name,{face,light,shade,edge,ink});dice.setSkin(root.HackeniaSettings.get().rollSkin)}
})(typeof window==='undefined'?globalThis:window);
