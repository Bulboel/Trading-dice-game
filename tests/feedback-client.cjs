// v537 — « Ton avis » côté jeu (assets/feedback-v537.js) : repères envoyés (jamais le nom), message trop court refusé,
// invitation après 5 puis 25 parties, jamais pendant le parcours débutant, une fenêtre ouverte ou ailleurs qu'à l'accueil.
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
 // Invitation
 const shown=[];const doc=(view='home',open=false)=>({body:{classList:{contains:c=>c==='portal-open'},dataset:{portalView:view},append:d=>shown.push(d)},querySelector:()=>open?{}:null,
  createElement:()=>({setAttribute(){},addEventListener(){},showModal(){},set innerHTML(v){this.html=v}})});
 profile={matchStats:{wins:4}};assert.equal(F._test.maybeInvite(profile,doc()),false,'moins de 5 parties');
 profile={onb:'shop',matchStats:{wins:9}};assert.equal(F._test.maybeInvite(profile,doc()),false,'parcours débutant');
 profile={matchStats:{wins:9}};assert.equal(F._test.maybeInvite(profile,doc('shop')),false,'pas à l’accueil');assert.equal(F._test.maybeInvite(profile,doc('home',true)),false,'fenêtre ouverte');
 assert.equal(F._test.maybeInvite(profile,doc()),true);assert.match(shown[0].html,/9 parties/);assert.equal(store.get('hackenia-feedback-asked'),'5');
 assert.equal(F._test.maybeInvite(profile,doc()),false,'une seule fois avant 25 parties');
 profile={onb:'done',matchStats:{wins:30}};assert.equal(F._test.maybeInvite(profile,doc()),true,'deuxième et dernière invitation');assert.equal(F._test.maybeInvite(profile,doc()),false);
 store.set('hackenia-feedback-asked','sent');store.delete('x');assert.equal(F._test.maybeInvite({matchStats:{wins:99}},doc()),false,'déjà envoyé un avis');
 console.log('PASS: « Ton avis » (repères sans nom, message nettoyé et limité, invitation après 5 puis 25 parties, au bon moment).');
})().catch(e=>{console.error(e);process.exit(1)});
