/* v537 — Achats Google Play dans l'application Android (module Capacitor @capgo/native-purchases).
   Le jeu n'accorde jamais un achat tout seul : après le paiement, le jeton d'achat part à la fonction serveur « play-purchase »
   (online/functions/play-purchase), qui le vérifie auprès de Google et crée les droits du joueur ; le jeu les récupère
   ensuite avec claim_purchase_grants() (online/sql/19-achats-play.sql), une seule fois même avec plusieurs appareils.
   Sur le site web, rien n'est proposé : les achats en argent réel n'existent que dans l'application Google Play.
   Le portail applique les droits reçus (HackeniaBilling.onGrants). Voir docs/monetisation.md. */
(function(root){'use strict';
const PRODUCTS={sage:'pack_sage',elementaire:'pack_elementaire',soutienPetit:'soutien_petit',soutienGrand:'soutien_grand'};
const CONSUMABLE=new Set(['pack_elementaire','soutien_petit','soutien_grand']);
const META_KEY='hackenia-billing-meta';
const plugin=()=>{const C=root.Capacitor;return C?.isNativePlatform?.()?C.Plugins?.NativePurchases||null:null};
const prices={};let ready=null,busy=false;
const api={PRODUCTS,onGrants:null,
 available(){return !!plugin()},
 price(id){return prices[id]||''},
 ready(){return !!Object.keys(prices).length},
 init,buy,recover,claim,
 _test:{prices,setPlugin:null}};
function readMeta(){try{return JSON.parse(root.localStorage.getItem(META_KEY)||'{}')||{}}catch{return {}}}
function saveMeta(id,meta){try{const m=readMeta();if(meta)m[id]=meta;else delete m[id];root.localStorage.setItem(META_KEY,JSON.stringify(m))}catch{}}
async function session(){if(!root.HackeniaOnline?.session)throw new Error('Connexion au serveur indisponible');return root.HackeniaOnline.session()}
function emit(name,detail){try{root.dispatchEvent(new CustomEvent(name,{detail}))}catch{}}
async function errorText(error){try{const r=error?.context;if(r&&typeof r.json==='function'){const j=await r.json();if(j?.error)return j.error}}catch{}return error?.message||String(error)}
/* Le serveur vérifie l'achat auprès de Google ; il répond {ok:true} quand les droits sont créés, {pending:true} si le paiement attend encore. */
async function verify(productId,purchaseToken,meta){const {sb}=await session();
 const {data,error}=await sb.functions.invoke('play-purchase',{body:{productId,purchaseToken,meta:meta||readMeta()[productId]||null}});
 if(error)throw new Error(await errorText(error));return data||{}}
/* Droits pas encore livrés (achat vérifié sur cet appareil ou un autre) : marqués livrés par le serveur, puis appliqués par le portail. */
async function claim(){try{const {sb}=await session();const {data,error}=await sb.rpc('claim_purchase_grants');if(error)throw error;
 const list=(data||[]).filter(g=>g&&g.product_id);if(list.length){for(const g of list)if(g.product_id==='pack_elementaire')saveMeta(g.product_id,null);api.onGrants?.(list)}return list}
 catch(e){return []}}
async function loadPrices(){const P=plugin();if(!P)return;try{const {products}=await P.getProducts({productIdentifiers:Object.values(PRODUCTS),productType:'inapp'});
 for(const p of products||[])if(p?.identifier)prices[p.identifier]=p.priceString||''}catch{}}
/* Achats payés mais pas encore livrés (application fermée pendant la vérification, paiement en attente devenu valide…) : renvoyés au serveur. */
async function recover(){const P=plugin();if(!P)return 0;let n=0;try{const {purchases}=await P.getPurchases({productType:'inapp'});
 for(const t of purchases||[]){const token=t?.purchaseToken||t?.transactionId,id=t?.productIdentifier;if(!token||!id||!Object.values(PRODUCTS).includes(id))continue;
  if(String(t.purchaseState)==='2')continue;// paiement en attente : Google le signalera plus tard
  if(t.isAcknowledged&&!CONSUMABLE.has(id))continue;
  try{const r=await verify(id,token);if(r.ok)n++}catch{}}}catch{}
 await claim();return n}
function init(){if(ready)return ready;ready=(async()=>{if(!plugin())return false;await loadPrices();await recover();emit('hackenia-billing-ready',{prices:{...prices}});return true})();return ready}
/* Achat : paiement Google Play, puis vérification par le serveur, puis livraison. Renvoie {ok}, {pending} ou {cancelled}. */
async function buy(productId,meta){const P=plugin();if(!P)throw new Error('Achat possible uniquement dans l’application Google Play');if(busy)return {busy:true};busy=true;
 try{const {uid}=await session();if(meta)saveMeta(productId,meta);
  let t;try{t=await P.purchaseProduct({productIdentifier:productId,productType:'inapp',quantity:1,appAccountToken:uid,isConsumable:CONSUMABLE.has(productId),autoAcknowledgePurchases:false})}
  catch(e){const code=String(e?.code||e?.data?.code||''),m=String(e?.message||e);
   if(code==='USER_CANCELED'||/USER_CANCELED|cancel/i.test(m))return {cancelled:true};
   if(code==='PURCHASE_PENDING'||/pending/i.test(m))return {pending:true};
   if(code==='ITEM_ALREADY_OWNED'){busy=false;await recover();return {ok:true,recovered:true}}// déjà payé mais pas encore livré
   throw e}
  const token=t?.purchaseToken||t?.transactionId;if(!token)throw new Error('Google Play n’a pas renvoyé de jeton d’achat');
  if(String(t.purchaseState)==='2')return {pending:true};
  const r=await verify(productId,token,meta);if(r.pending)return {pending:true};
  const grants=await claim();return {ok:!!r.ok,grants}}
 finally{busy=false}}
api._test.setPlugin=p=>{root.Capacitor={isNativePlatform:()=>!!p,Plugins:{NativePurchases:p}}};
root.HackeniaBilling=api;if(typeof module!=='undefined')module.exports=api;
/* Pack Sage : le bouton d'achat du portail passe par ce module quand l'application peut payer. */
/* Le Pack Sage payé passe par buy() puis claim() : le portail l’active quand le droit arrive. */
if(root.HackeniaPremium&&plugin())root.HackeniaPremium.billing={purchase:async()=>!!(await buy(PRODUCTS.sage)).ok};
})(typeof window!=='undefined'?window:globalThis);
