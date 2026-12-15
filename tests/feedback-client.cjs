// v537 — « Ton avis » côté jeu (assets/feedback-v537.js) : repères envoyés (jamais le nom), message trop court refusé,
// et aucune fenêtre qui s'ouvre d'elle-même (le joueur choisit de donner son avis depuis le menu principal).
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','assets/feedback-v537.js'),'utf8');
const store=new Map();let profile={},calls=[];
const w={localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 HackeniaPortal:{profile:()=>profile},HackeniaI18n:{lang:'en'},Capacitor:{isNativePlatform:()=>true,getPlatform:()=>'android'},
 HackeniaOnline:{session:async()=>({sb:{rpc:async(n,a)=>{calls.push([n,a]);return {data:7}}}})}};
vm.runInContext(src,vm.createContext({window:w,console,JSON,Object,String,Math,Promise,Error}));
const F=w.HackeniaFeedback;
(async()=>{
 profile={hero:{name:'Secret'},matchStats:{wins:3,losses:'2',draws:1},story:{done:{c1p1:true,c2p3:true,c4p1:false,bonus:true}},inventory:{1:2,2:0,3:1}};
 assert.deepEqual(F._test.storyInfo(profile),{parts:3,chapter:2});
 const c=F.context();assert.deepEqual({...c},{version:'',platform:'android',lang:'en',view:'',played:6,wins:3,parts:3,chapter:2,dice:2});
 assert.ok(!JSON.stringify(c).includes('Secret'),'jamais le nom du héros');
 await assert.rejects(F.send({kind:'bug',message:'  a '}),/trop court/);
 assert.equal(await F.send({kind:'idee',mood:0,message:'  Plus de terrains !  '}),7);
 assert.deepEqual(calls[0][0],'send_feedback');assert.equal(calls[0][1].p_message,'Plus de terrains !');assert.equal(calls[0][1].p_kind,'idee');assert.equal(calls[0][1].p_mood,null);
 await F.send({message:'x'.repeat(1500)});assert.equal(calls[1][1].p_message.length,1000);assert.equal(calls[1][1].p_kind,'avis');
 assert.equal(F.maybeInvite,undefined,'aucune fenêtre automatique');assert.ok(!/setInterval|showModal\(\);return true/.test(src),'jamais de fenêtre qui s’ouvre toute seule');
 console.log('PASS: « Ton avis » (repères sans nom, message nettoyé et limité, aucune fenêtre automatique).');
})().catch(e=>{console.error(e);process.exit(1)});
