/* v550 — Succès et titres : des exploits de partie (passages, parties sans perte, séries…) débloquent chacun un titre.
   Le titre choisi s'affiche sous la pastille de niveau de l'accueil. Les compteurs vivent dans le profil (profile.feats),
   le titre porté dans profile.title. Tout se met à jour à la fin de chaque partie (« hackenia-match-end »). */
(function(root){'use strict';
const FEATS=[
 {id:'passeur',title:'Passeur de frontières',goal:'Gagnez une partie par passages.',stat:'passWins',target:1},
 {id:'intouchable',title:'Intouchable',goal:'Gagnez une partie sans perdre un seul combat.',stat:'flawless',target:1},
 {id:'eclair',title:'Éclair de Dassom',goal:'Gagnez une partie en dix tours ou moins.',stat:'fast',target:1},
 {id:'invocateur',title:'Grand invocateur',goal:'Invoquez dix créatures dans une même partie.',stat:'bigSummon',target:1},
 {id:'fleau',title:'Fléau des monstres',goal:'Remportez trois combats avec la même créature dans une partie.',stat:'champion',target:1},
 {id:'indomptable',title:'Indomptable',goal:'Gagnez alors que l’adversaire n’était plus qu’à un pas de la victoire.',stat:'comeback',target:1},
 {id:'fantome',title:'Fantôme des lignes',goal:'Gagnez dix parties par passages.',stat:'passWins',target:10},
 {id:'lame',title:'Lame d’Hackénia',goal:'Gagnez dix parties par combats.',stat:'killWins',target:10},
 {id:'miracles',title:'Faiseur de miracles',goal:'Obtenez dix dés magiques (tous les dés identiques au lancer).',stat:'magic',target:10},
 {id:'rouleau',title:'Rouleau compresseur',goal:'Écrasez vingt-cinq créatures adverses.',stat:'crush',target:25},
 {id:'inarretable',title:'Inarrêtable',goal:'Gagnez cinq parties d’affilée (Jouer, Partie rapide ou en ligne).',stat:'bestStreak',target:5},
 {id:'duelliste',title:'Duelliste',goal:'Gagnez dix parties en ligne.',stat:'onlineWins',target:10},
 {id:'divin',title:'Défieur des dieux',goal:'Battez un adversaire divin en mode Jouer.',stat:'divineWins',target:1},
 {id:'assidu',title:'Assidu',goal:'Accomplissez les trois objectifs du jour lors de sept journées.',stat:'bonusDays',target:7},
 {id:'habitue',title:'Habitué de la taverne',goal:'Jouez cent parties.',stat:'played',target:100},
 {id:'veteran',title:'Vétéran',goal:'Atteignez le niveau 25.',stat:'level',target:25},
 {id:'maitre',title:'Maître des dés',goal:'Atteignez le niveau 50.',stat:'level',target:50}
];
const KEYS=['passWins','killWins','flawless','fast','bigSummon','champion','comeback','magic','crush','streak','bestStreak','onlineWins','divineWins','bonusDays','played'];
const MODES=['quick','play','online','story'],STREAK_MODES=['quick','play','online'];
const int=n=>Number.isSafeInteger(n)&&n>=0?n:0;
function feats(profile){const f=profile?.feats||{},o={};for(const k of KEYS)o[k]=int(f[k]);o.got=f.got&&typeof f.got==='object'?{...f.got}:{};o.bonusDay=typeof f.bonusDay==='string'?f.bonusDay:'';return o}
function levelOf(profile){try{return root.HackeniaProgress?.levelOf?.(profile?.xp||0)?.level||1}catch{return 1}}
function value(profile,d){return d.stat==='level'?levelOf(profile):feats(profile)[d.stat]}
function progress(profile,d){return Math.min(d.target,value(profile,d))}
function done(profile,d){return !!feats(profile).got[d.id]||value(profile,d)>=d.target}
function current(profile){const d=FEATS.find(x=>x.id===profile?.title);return d&&done(profile,d)?d.title:''}
// Compteurs d'une partie terminée (détail de « hackenia-match-end »). Pur : renvoie un nouveau profil et les succès débloqués.
function record(profile,d,{bonusToday=false,day=''}={}){
 if(!d||!MODES.includes(d.mode)||d.outcome==='local')return{profile,unlocked:[]};
 const f=feats(profile),me=d.me??0,foe=1-me,won=d.outcome==='win',L=d.log,at=(k,s)=>int(L?.[k]?.[s]),sc=d.scores||[],kl=d.kills||[];
 f.played++;
 if(won){if((sc[me]|0)>=(d.win|0)&&d.win)f.passWins++;else if((kl[me]|0)>=(d.kw|0)&&d.kw)f.killWins++;
  if(L&&at('lost',me)===0)f.flawless++;if((d.turn|0)>0&&(d.turn|0)<=10)f.fast++;
  if(((d.win|0)>1&&(sc[foe]|0)>=(d.win|0)-1)||((d.kw|0)>1&&(kl[foe]|0)>=(d.kw|0)-1))f.comeback++;
  if(d.mode==='online')f.onlineWins++;if(d.mode==='play'&&d.difficulty==='divin')f.divineWins++}
 if(STREAK_MODES.includes(d.mode)){f.streak=won?f.streak+1:0;f.bestStreak=Math.max(f.bestStreak,f.streak)}
 if(L){if(at('sum',me)>=10)f.bigSummon++;f.magic+=at('magic',me);f.crush+=at('crush',me);if(Math.max(0,...Object.values(L.champ?.[me]||{}).map(int))>=3)f.champion++}
 if(bonusToday&&day&&f.bonusDay!==day){f.bonusDay=day;f.bonusDays++}
 const next={...profile,feats:f},unlocked=[];
 for(const x of FEATS)if(!f.got[x.id]&&value(next,x)>=x.target){f.got[x.id]=Date.now();unlocked.push(x)}
 return{profile:next,unlocked}}
function wear(profile,id){const d=FEATS.find(x=>x.id===id);if(id&&(!d||!done(profile,d)))return profile;const next={...profile};if(!id||profile.title===id)delete next.title;else next.title=id;return next}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(profile){const worn=profile?.title;
 const card=d=>{const n=progress(profile,d),ok=done(profile,d),on=ok&&worn===d.id;
  return `<article class="feat-card${ok?' complete':''}${on?' worn':''}"><span class="feat-seal" aria-hidden="true">${ok?'✦':'◇'}</span><div class="feat-copy"><strong>${esc(d.title)}</strong><p>${esc(d.goal)}</p>${ok?'':`<i class="feat-bar" aria-hidden="true"><b style="width:${Math.round(n/d.target*100)}%"></b></i>`}</div><div class="feat-side">${ok?`<button type="button" class="feat-wear" data-title-wear="${esc(d.id)}" aria-pressed="${on}">${on?'Titre porté':'Porter ce titre'}</button>`:`<span class="feat-count">${n} / ${d.target}</span>`}</div></article>`};
 const got=FEATS.filter(d=>done(profile,d)),todo=FEATS.filter(d=>!done(profile,d)).sort((a,b)=>progress(profile,b)/b.target-progress(profile,a)/a.target);
 const now=current(profile);
 return `<p class="challenge-hint feat-hint">Chaque succès débloque un titre, affiché sous votre niveau sur l’accueil.${now?` <span>Titre porté :</span> <b>${esc(now)}</b>`:''}</p><div class="feat-list">${got.concat(todo).map(card).join('')}</div>`}
let lastUnlocked=null;
function onEnd(e){const d=e.detail,P=root.HackeniaPortal;if(!d||!P?.profile||!P.commit)return;if(document.body.classList.contains('tutorial-mode'))return;
 let bonusToday=false,day='';try{const Pr=root.HackeniaProgress,prof=P.profile();if(Pr){bonusToday=!!Pr.view(prof).bonus;day=Pr.dayKey?.(new Date())||new Date().toDateString()}}catch{}
 const base=P.profile(),r=record(base,d,{bonusToday,day});if(r.profile===base)return;if(!P.commit(r.profile))return;
 if(r.unlocked.length){lastUnlocked={at:Date.now(),list:r.unlocked};r.unlocked.forEach((x,i)=>setTimeout(()=>P.toast?.('🏅 Succès « '+x.title+' » : nouveau titre débloqué !'),2600+i*1900))}}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('hackenia-match-end',onEnd);
const api={FEATS,feats,progress,done,current,record,wear,render,get lastUnlocked(){return lastUnlocked}};
root.HackeniaTitles=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
