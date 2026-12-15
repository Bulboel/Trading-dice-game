// v537 — vérification serveur des achats Google Play (online/functions/play-purchase/core.js), avec un faux Google.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert'),crypto=require('crypto');
(async()=>{
const src=fs.readFileSync(path.join(__dirname,'..','online/functions/play-purchase/core.js'),'utf8');
const tmp=path.join(os.tmpdir(),'hk-core-'+process.pid+'.mjs');fs.writeFileSync(tmp,src);
const C=await import(tmp);fs.unlinkSync(tmp);
const {privateKey,publicKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const sa={client_email:'jeu@exemple.iam.gserviceaccount.com',private_key:privateKey.export({type:'pkcs8',format:'pem'})};
const google={purchases:{},calls:[]};
async function fakeFetch(url,opt={}){google.calls.push([opt.method||'GET',url]);
 const res=(status,body)=>({ok:status<300,status,json:async()=>body});
 if(url==='https://oauth2.googleapis.com/token'){const a=new URLSearchParams(opt.body).get('assertion').split('.');
  const ok=crypto.verify('RSA-SHA256',Buffer.from(a[0]+'.'+a[1]),publicKey,Buffer.from(a[2],'base64url'));
  const claims=JSON.parse(Buffer.from(a[1],'base64url'));assert.equal(claims.iss,sa.client_email);assert.match(claims.scope,/androidpublisher/);
  return ok?res(200,{access_token:'jeton-google'}):res(400,{error:'invalid_grant'})}
 assert.equal(opt.headers.authorization,'Bearer jeton-google','Appels Google authentifiés');
 const m=url.match(/applications\/com\.hackenia\.dicegame\/purchases\/products\/([^/]+)\/tokens\/([^:]+)(?::(consume|acknowledge))?$/);assert(m,'URL Google attendue : '+url);
 const p=google.purchases[decodeURIComponent(m[2])];if(!p)return res(404,{});
 if(m[3]==='consume'){p.consumptionState=1;return res(200,{})}if(m[3]==='acknowledge'){p.acknowledgementState=1;return res(200,{})}return res(200,p)}
const rows={purchases:{},grants:[],sage:new Set()};
const db={async findPurchase(t){return rows.purchases[t]||null},async insertPurchase(r){if(rows.purchases[r.purchase_token])return false;rows.purchases[r.purchase_token]=r;return true},
 async hasGrants(t){return rows.grants.some(g=>g.purchase_token===t)},async insertGrants(list){rows.grants.push(...list)},async grantSage(u){rows.sage.add(u)}};
const deps={db,fetch:fakeFetch,sa};
const buy=(token,o)=>google.purchases[token]={purchaseState:0,consumptionState:0,acknowledgementState:0,orderId:'GPA.'+token,quantity:1,...o};
const fails=async(p,status)=>{try{await p}catch(e){assert.equal(e.status,status,e.message);return}assert.fail('Erreur '+status+' attendue')};

// Pack Sage : vérifié, droit créé, Pack Sage attribué côté serveur, accusé de réception envoyé.
buy('t-sage',{obfuscatedExternalAccountId:'joueur-A'});
let r=await C.verifyPurchase({userId:'joueur-A',productId:'pack_sage',purchaseToken:'t-sage'},deps);
assert.deepEqual([r.ok,r.finished],[true,true]);assert(rows.sage.has('joueur-A'));assert.equal(google.purchases['t-sage'].acknowledgementState,1);
assert.equal(rows.grants.filter(g=>g.purchase_token==='t-sage').length,1);
// Rejouer le même jeton : aucun droit en double.
r=await C.verifyPurchase({userId:'joueur-A',productId:'pack_sage',purchaseToken:'t-sage'},deps);assert.equal(r.already,true);
assert.equal(rows.grants.filter(g=>g.purchase_token==='t-sage').length,1,'Un jeton ne donne qu’une seule fois');
// Le même jeton envoyé par un autre joueur est refusé.
await fails(C.verifyPurchase({userId:'joueur-B',productId:'pack_sage',purchaseToken:'t-sage'},deps),409);
// Achat fait depuis un autre compte de jeu.
buy('t-autre',{obfuscatedExternalAccountId:'joueur-A'});
await fails(C.verifyPurchase({userId:'joueur-B',productId:'soutien_petit',purchaseToken:'t-autre'},deps),403);
// Pack Élémentaire : consommé (rachetable), informations nettoyées.
buy('t-el');
r=await C.verifyPurchase({userId:'joueur-A',productId:'pack_elementaire',purchaseToken:'t-el',meta:{el:'feu',dice:[3,7,'x',-1,12,40,99],pirate:true}},deps);
assert(r.ok);assert.equal(google.purchases['t-el'].consumptionState,1,'Achat répétable consommé');
assert.deepEqual(rows.grants.find(g=>g.purchase_token==='t-el').meta,{el:'feu',dice:[3,7,12,40]});
assert.deepEqual(C.cleanMeta('pack_elementaire',{el:'lave',dice:[1]}),{},'Élément inconnu ignoré');assert.deepEqual(C.cleanMeta('soutien_petit',{el:'feu'}),{});
// Soutien en quantité 3 : trois droits.
buy('t-sout',{quantity:3});await C.verifyPurchase({userId:'joueur-C',productId:'soutien_grand',purchaseToken:'t-sout'},deps);
assert.equal(rows.grants.filter(g=>g.purchase_token==='t-sout').length,3);
// Paiement en attente, annulé, introuvable, produit inconnu, joueur absent.
buy('t-att',{purchaseState:2});r=await C.verifyPurchase({userId:'joueur-A',productId:'soutien_petit',purchaseToken:'t-att'},deps);assert.deepEqual(r,{ok:false,pending:true});
assert(!rows.purchases['t-att'],'Rien n’est enregistré tant que le paiement est en attente');
buy('t-ann',{purchaseState:1});await fails(C.verifyPurchase({userId:'joueur-A',productId:'soutien_petit',purchaseToken:'t-ann'},deps),400);
await fails(C.verifyPurchase({userId:'joueur-A',productId:'soutien_petit',purchaseToken:'t-inconnu'},deps),400);
await fails(C.verifyPurchase({userId:'joueur-A',productId:'pack_or',purchaseToken:'t-sage'},deps),400);
await fails(C.verifyPurchase({userId:null,productId:'pack_sage',purchaseToken:'t-sage'},deps),401);
// Reprise : achat enregistré mais droits jamais écrits (arrêt entre deux écritures) → droits recréés une fois.
buy('t-coupe');rows.purchases['t-coupe']={purchase_token:'t-coupe',user_id:'joueur-A'};
await C.verifyPurchase({userId:'joueur-A',productId:'soutien_petit',purchaseToken:'t-coupe'},deps);await C.verifyPurchase({userId:'joueur-A',productId:'soutien_petit',purchaseToken:'t-coupe'},deps);
assert.equal(rows.grants.filter(g=>g.purchase_token==='t-coupe').length,1);
// Mauvaise clé de compte de service : erreur claire.
await fails(C.verifyPurchase({userId:'joueur-A',productId:'pack_sage',purchaseToken:'t-sage'},{...deps,sa:{}}),500);
console.log('PASS: achats Google Play vérifiés côté serveur (jeton signé, propriétaire, jeton unique, en attente, annulé, consommation, accusé de réception, reprise).');
})().catch(e=>{console.error(e);process.exit(1)});
