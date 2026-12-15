// v539 — relevé des erreurs (assets/errors-v539.js) : filtre du bruit, regroupement, limite par session, envoi différé, jamais pour un robot.
const assert=require('assert'),path=require('path'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../assets/errors-v539.js'),'utf8');
function load(extra={}){const calls=[],timers=[];const win={setTimeout:(f)=>{timers.push(f);return timers.length},clearTimeout(){},navigator:{onLine:true},location:{hash:''},
 document:{getElementById:()=>({dataset:{version:'0.6.78'}}),body:{dataset:{portalView:'shop'},classList:{contains:()=>true}}},HackeniaI18n:{lang:'fr'},
 HackeniaOnline:{session:async()=>({sb:{rpc:async(n,a)=>{calls.push([n,a]);return {data:true}}}})},...extra};
 win.window=win;const ctx=vm.createContext({window:win,globalThis:win,setTimeout:win.setTimeout,clearTimeout:win.clearTimeout});vm.runInContext(src,ctx);return {E:win.HackeniaErrors,calls,timers}}
(async()=>{
 const {E,calls,timers}=load();const N=E.normalize;
 assert.equal(N('Script error.','',0,''),null);assert.equal(N('ResizeObserver loop completed with undelivered notifications.'),null);
 assert.equal(N('Uncaught TypeError: x','chrome-extension://abc/x.js',3),null,'extensions ignorées');assert.equal(N('','a.js',1),null);
 const e=N('Uncaught TypeError: a is null','https://x.app/assets/portal-v159.js?v=1',12,'TypeError: a is null\n    at f (https://x.app/assets/portal-v159.js?v=20270102:12:5)\n    at g (https://x.app/assets/b.js:3:1)');
 assert.equal(e.message,'TypeError: a is null');assert.equal(e.source,'portal-v159.js:12');assert.equal(e.stack,'at f (portal-v159.js:12:5)\nat g (b.js:3:1)');
 E.record(e);E.record({...e});E.record({...e});for(let k=0;k<20;k++)E.record(N('Err '+k,'a.js',k));
 assert.equal(E._seen.size,8,'au plus 8 erreurs différentes');
 await E.flush();assert.equal(calls.length,8);const c0=calls[0];assert.equal(c0[0],'report_error');assert.equal(c0[1].p.hits,3);assert.equal(c0[1].p.version,'0.6.78');assert.equal(c0[1].p.screen,'shop');assert.equal(c0[1].p.platform,'web');
 E.record({...e});await E.flush();assert.equal(calls.length,9,'une erreur qui revient est renvoyée');assert.equal(calls[8][1].p.hits,1,'seulement les nouvelles occurrences');
 await E.flush();assert.equal(calls.length,9,'rien de neuf, rien envoyé');
 const R=load({HackeniaRobot:async()=>true});R.E.record(e);await R.E.flush();assert.equal(R.calls.length,0,'robot de test : rien envoyé');
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(html.indexOf('errors-v539.js')<html.indexOf('i18n-v316.js'),'chargé en premier pour tout attraper');
 console.log('PASS: relevé des erreurs — bruit ignoré, regroupement avec compteur, 8 erreurs max par session, envoi différé du seul nouveau, rien pour les robots.')
})().catch(e=>{console.error(e);process.exit(1)});
