/* v433 — Packs spéciaux, en plus du Pack Sage.
   Pack Aventurier (une seule fois) : une boubourse qui contient forcément un légendaire (ou mieux) et 500 Bubulles.
   Pack Élémentaire : le joueur choisit un élément ; son héros prend cet élément, et il reçoit un dé de cet élément de chaque rareté
   (commun, peu commun, rare, légendaire), de préférence des dés qu'il ne possède pas encore, plus 500 Bubulles.
   Les prix sont en Bubulles (achat dans le jeu) ; un achat en argent réel pourra se brancher sur billing, comme pour le Pack Sage. */
(function(root){'use strict';
const ADVENTURER={price:1000,gold:500},ELEMENTAL={price:1000,gold:500};
const ELS=['foudre','vent','terre','glace','eau','feu'],RARITIES=[1,2,3,5];
const defs=()=>root.hackeniaGame?.monsters||[];
const owned=(p,i)=>(p.inventory?.[i]||0)>0;
function adventurerOwned(p){return !!p?.packs?.aventurier}
function buyAdventurer(profile,random=Math.random){if(adventurerOwned(profile)||profile.gold<ADVENTURER.price||(profile.pouchQueue?.length||0)>0)return null;
 const next=root.HackeniaPurchases.guaranteedPouch(profile,random);next.gold=next.gold-ADVENTURER.price+ADVENTURER.gold;next.packs={...(next.packs||{}),aventurier:new Date().toISOString()};return next}
/* v537 — les dés du pack sont tirés une fois, affichés avant l'achat, puis donnés tels quels (contenu connu à l'avance, sans hasard au moment de payer). */
function elementCandidates(el){const D=defs();return RARITIES.map(r=>D.map((d,i)=>[d,i]).filter(([d])=>d.el===el&&(d.rarity??d.lv)===r&&!d.reserved&&!d.shiny&&!d.pure&&!d.els&&!d.multi&&!d.card&&!d.cls&&!d.fx).map(([,i])=>i))}
function elementDice(profile,el,random=Math.random){return elementCandidates(el).map(ids=>{
 const fresh=ids.filter(i=>!owned(profile,i)),from=fresh.length?fresh:ids;return from[Math.min(from.length-1,Math.floor(random()*from.length))]}).filter(i=>Number.isInteger(i))}
function validDice(el,dice){const C=elementCandidates(el).filter(c=>c.length);return Array.isArray(dice)&&dice.length===C.length&&dice.every((i,k)=>C[k].includes(i))}
function grantElemental(profile,el,dice){if(!ELS.includes(el))return null;const list=validDice(el,dice)?dice:elementDice(profile,el),next=structuredClone(profile);
 for(const i of list)next.inventory[i]=(next.inventory[i]||0)+1;next.gold+=ELEMENTAL.gold;if(next.hero&&typeof next.hero==='object')next.hero.el=el;
 next.packs={...(next.packs||{}),elementaire:((next.packs||{}).elementaire|0)+1,element:el};return {profile:next,dice:list}}
function buyElemental(profile,el,random=Math.random,dice=null){if(!ELS.includes(el)||profile.gold<ELEMENTAL.price)return null;const paid={...profile,gold:profile.gold-ELEMENTAL.price};
 return grantElemental(paid,el,validDice(el,dice)?dice:elementDice(profile,el,random))}
const api={ADVENTURER,ELEMENTAL,ELS,adventurerOwned,buyAdventurer,elementCandidates,elementDice,validDice,grantElemental,buyElemental};root.HackeniaPacks=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
