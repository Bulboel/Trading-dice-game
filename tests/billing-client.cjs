// v537 — achats Google Play côté jeu (assets/billing-v537.js) : rien sur le web ; prix lus chez Google ; achat → vérification serveur → livraison
// une seule fois ; annulation, paiement en attente, achat déjà possédé repris ; achats non livrés rattrapés au lancement.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','assets/billing-v537.js'),'utf8');
function load(){const store=new Map(),events=[];
 const w={localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},dispatchEvent:e=>events.push(e.type),HackeniaPremium:{}};
 const c=vm.createContext({window:w,CustomEvent:class{constructor(t,o){this.type=t;this.detail=o?.detail}},console,JSON,Promise,Set,Object,String,Error});
 vm.runInContext(src,c);return {B:w.HackeniaBilling,w,events,store}}
(async()=>{
 // Site web : aucun achat proposé
 {const {B,w}=load();assert.equal(B.available(),false);assert.equal(w.HackeniaPremium.billing,undefined);assert.equal(await B.init(),false);await assert.rejects(B.buy('pack_sage'),/application/)}
 // Application : serveur simulé
 const {B,w,events,store}=load();
 const server={verified:[],grants:[],claimed:0};
 const sb={functions:{invoke:async(name,{body})=>{assert.equal(name,'play-purchase');server.verified.push(body);
   if(body.purchaseToken==='tok-wait')return {data:{ok:false,pending:true}};
   if(body.purchaseToken==='tok-bad')return {error:{message:'x',context:{json:async()=>({error:'Achat introuvable chez Google'})}}};
   if(!server.grants.some(g=>g.token===body.purchaseToken))server.grants.push({token:body.purchaseToken,product_id:body.productId,meta:body.meta,delivered:false});return {data:{ok:true}}}},
  rpc:async n=>{assert.equal(n,'claim_purchase_grants');server.claimed++;const out=server.grants.filter(g=>!g.delivered);out.forEach(g=>g.delivered=true);return {data:out.map(({product_id,meta})=>({product_id,meta}))}}};
 w.HackeniaOnline={session:async()=>({sb,uid:'user-1'})};
 const received=[];B.onGrants=l=>received.push(...l);
 let next=null,owned=[];const calls=[];
 const plugin={getProducts:async({productIdentifiers})=>({products:productIdentifiers.map(identifier=>({identifier,priceString:identifier==='pack_sage'?'2,99 €':'1,99 €'}))}),
  getPurchases:async()=>({purchases:owned}),
  purchaseProduct:async o=>{calls.push(o);const r=next;next=null;if(r instanceof Error)throw r;return r}};
 B._test.setPlugin(plugin);assert.equal(B.available(),true);
 assert.equal(await B.init(),true);assert.equal(B.price('pack_sage'),'2,99 €');assert.ok(B.ready());assert.ok(events.includes('hackenia-billing-ready'));
 // Achat du Pack Sage : non consommable, jamais acquitté par l'appareil, compte du joueur transmis
 next={purchaseToken:'tok-sage',purchaseState:'1'};
 let r=await B.buy('pack_sage');assert.equal(r.ok,true);
 assert.deepEqual({id:calls[0].productIdentifier,type:calls[0].productType,ack:calls[0].autoAcknowledgePurchases,cons:calls[0].isConsumable,acc:calls[0].appAccountToken},{id:'pack_sage',type:'inapp',ack:false,cons:false,acc:'user-1'});
 assert.deepEqual(received.map(g=>g.product_id),['pack_sage']);
 // Pack Élémentaire : les dés montrés avant l'achat partent avec l'achat, puis le brouillon est effacé
 next={purchaseToken:'tok-el',purchaseState:'1'};const meta={el:'eau',dice:[1,2,3,4]};
 r=await B.buy('pack_elementaire',meta);assert.equal(r.ok,true);assert.equal(calls[1].isConsumable,true);
 assert.deepEqual(server.verified.at(-1).meta,meta);assert.deepEqual(received.at(-1),{product_id:'pack_elementaire',meta});assert.ok(!JSON.parse(store.get('hackenia-billing-meta')).pack_elementaire);
 // Annulation, paiement en attente (appareil ou serveur), erreur serveur lisible
 next=Object.assign(new Error('User canceled'),{code:'USER_CANCELED'});assert.deepEqual(await B.buy('soutien_petit'),{cancelled:true});
 next={purchaseToken:'tok-x',purchaseState:'2'};assert.deepEqual(await B.buy('soutien_petit'),{pending:true});
 next={purchaseToken:'tok-wait',purchaseState:'1'};assert.deepEqual(await B.buy('soutien_petit'),{pending:true});
 next={purchaseToken:'tok-bad',purchaseState:'1'};await assert.rejects(B.buy('soutien_petit'),/introuvable/);
 const n=received.length;
 // Déjà possédé (payé mais pas livré) : rattrapé via les achats Google
 owned=[{productIdentifier:'soutien_grand',purchaseToken:'tok-old',purchaseState:'1',isAcknowledged:false},
  {productIdentifier:'pack_sage',purchaseToken:'tok-sage',purchaseState:'1',isAcknowledged:true},
  {productIdentifier:'soutien_petit',purchaseToken:'tok-wait2',purchaseState:'2'},{productIdentifier:'autre',purchaseToken:'z',purchaseState:'1'}];
 next=Object.assign(new Error('owned'),{code:'ITEM_ALREADY_OWNED'});r=await B.buy('soutien_grand');assert.equal(r.ok,true);
 assert.deepEqual(received.slice(n).map(g=>g.product_id),['soutien_grand']);
 const tokens=server.verified.map(v=>v.purchaseToken);assert.ok(!tokens.includes('tok-wait2')&&!tokens.includes('z'),'ni paiement en attente ni produit inconnu envoyés');
 assert.equal(tokens.filter(t=>t==='tok-sage').length,1,'Pack Sage déjà acquitté : pas renvoyé');
 // Livré une seule fois même si on relance la récupération
 await B.recover();assert.equal(received.filter(g=>g.product_id==='soutien_grand').length,1);
 // Le bouton du Pack Sage passe par ce module
 assert.equal(typeof w.HackeniaPremium.billing,'undefined','branché seulement si l’application peut payer au chargement');
 console.log('PASS: achats Google Play côté jeu (web sans achat, prix, Pack Sage, Pack Élémentaire avec ses dés, annulation, attente, reprise, livraison unique).');
})().catch(e=>{console.error(e);process.exit(1)});
