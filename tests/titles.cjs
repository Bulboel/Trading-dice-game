const assert=require('assert'),path=require('path');
globalThis.HackeniaProgress={levelOf:xp=>({level:1+Math.floor(xp/100)})};
const T=require(path.join(__dirname,'../assets/titles-v550.js'));
const end=o=>({mode:'quick',outcome:'win',me:0,win:2,kw:4,scores:[2,0],kills:[1,1],turn:14,difficulty:'difficile',log:{sum:[4,3],won:[1,1],lost:[1,1],magic:[0,0],crush:[0,0],champ:[{},{}]},...o});
let p={version:1,gold:0,inventory:{},decks:[]};
// victoire par passages : succès « Passeur de frontières »
let r=T.record(p,end());assert.deepEqual(r.unlocked.map(x=>x.id),['passeur']);p=r.profile;assert.equal(p.feats.passWins,1);assert.equal(p.feats.played,1);
// les modes local et tutoriel ne comptent pas
assert.equal(T.record(p,end({mode:'local'})).profile,p);assert.equal(T.record(p,end({mode:'tutorial'})).profile,p);
// sans perte, rapide, grand invocateur, champion, retour : un seul match peut débloquer plusieurs titres
r=T.record(p,end({scores:[0,1],kills:[4,3],turn:9,log:{sum:[10,5],won:[4,3],lost:[0,3],magic:[2,0],crush:[3,0],champ:[{'Golem':3},{}]}}));
assert.deepEqual(r.unlocked.map(x=>x.id).sort(),['eclair','fleau','indomptable','intouchable','invocateur'].sort());p=r.profile;assert.equal(p.feats.killWins,1);assert.equal(p.feats.magic,2);assert.equal(p.feats.crush,3);
// série : une défaite remet la série à zéro, la meilleure série est gardée
for(let i=0;i<3;i++)p=T.record(p,end()).profile;assert.equal(p.feats.streak,5);assert.equal(p.feats.bestStreak,5);assert.ok(p.feats.got.inarretable);
p=T.record(p,end({outcome:'loss',scores:[0,2]})).profile;assert.equal(p.feats.streak,0);assert.equal(p.feats.bestStreak,5);
// l'Histoire compte les parties mais pas la série
const s0=p.feats.streak;p=T.record(p,end({mode:'story'})).profile;assert.equal(p.feats.streak,s0);
// coffres bonus : une seule journée comptée par jour
p=T.record(p,end(),{bonusToday:true,day:'2026-12-17'}).profile;p=T.record(p,end(),{bonusToday:true,day:'2026-12-17'}).profile;assert.equal(p.feats.bonusDays,1);
// porter un titre : seulement s'il est débloqué ; le reporter le retire
assert.equal(T.wear(p,'maitre'),p);let w=T.wear(p,'intouchable');assert.equal(T.current(w),'Intouchable');w=T.wear(w,'intouchable');assert.equal(T.current(w),'');assert.equal(w.title,undefined);
// titres de niveau
assert.ok(T.done({xp:2500},T.FEATS.find(d=>d.id==='veteran')));assert.ok(!T.done({xp:100},T.FEATS.find(d=>d.id==='veteran')));
// rendu : bouton pour les titres débloqués, compteur sinon
const html=T.render(p);assert.ok(html.includes('data-title-wear="intouchable"'));assert.ok(html.includes('0 / 10'));
console.log('PASS: feats counted per match (passages, flawless, fast, streaks, comeback, daily chests), local/tutorial ignored, titles worn only once unlocked.');
