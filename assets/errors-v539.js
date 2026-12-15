/* v539 — Relevé des erreurs du jeu. Quand une erreur JavaScript survient chez un joueur (bug, écran bloqué…), elle est
   regroupée (même message au même endroit = une seule ligne, avec un compteur) puis envoyée discrètement quelques secondes
   plus tard au serveur (online/sql/21-erreurs.sql), où l'administrateur la voit dans l'onglet « Erreurs ».
   Rien de personnel : message, fichier et ligne, début de la pile d'appels, version, Android ou web, langue, écran du jeu.
   Au plus 8 erreurs différentes par session ; jamais pour les robots de test (voir HackeniaRobot dans cloud-v204.js). */
(function(root){'use strict';
const MAX=8,DELAY=5000;
const IGNORE=/^(Script error\.?|ResizeObserver loop|Non-Error promise rejection captured|Load failed|Failed to fetch|NetworkError|AbortError|The (operation|play\(\) request) was (aborted|interrupted)|.*The user aborted a request)/i;
const short=u=>String(u||'').split(/[?#]/)[0].split('/').pop();
function normalize(message,file,line,stack){let msg=String(message||'').replace(/^Uncaught\s+/,'').trim();if(!msg||IGNORE.test(msg))return null;
 const f=String(file||'');if(/^(chrome|moz|safari)-extension:|^webkit-masked-url:/.test(f))return null;
 const src=f?short(f)+(line?':'+line:''):'';
 const st=String(stack||'').split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith(msg)).slice(0,8).map(s=>s.replace(/(https?:\/\/[^\s)]*\/)([^/\s)?]+)(\?[^\s):]*)?/g,'$2')).join('\n');
 return {message:msg.slice(0,300),source:src.slice(0,200),stack:st.slice(0,1500)}}
const seen=new Map();let timer=0,sending=false;
function context(){const d=root.document,b=d?.getElementById?.('portal-build'),C=root.Capacitor,body=d?.body;
 return {version:b?.dataset?.version||'',platform:C?.isNativePlatform?.()?'android':'web',lang:root.HackeniaI18n?.lang==='en'?'en':'fr',
  screen:(root.location?.hash==='#partie'&&!body?.classList?.contains('portal-open'))?'partie':(body?.dataset?.portalView||'')}}
function record(e){if(!e)return;const k=e.message+'|'+e.source,o=seen.get(k);if(o){o.hits++;if(o.sent)o.again=true}else{if(seen.size>=MAX)return;seen.set(k,{...e,...context(),hits:1,sent:false})}
 clearTimeout(timer);timer=setTimeout(flush,DELAY)}
async function flush(){if(sending)return;const list=[...seen.values()].filter(o=>!o.sent||o.again);if(!list.length)return;
 if(root.navigator&&root.navigator.onLine===false){timer=setTimeout(flush,30000);return}
 sending=true;try{if(await root.HackeniaRobot?.())return;const on=root.HackeniaOnline;if(!on?.session)return;const {sb}=await on.session();
  for(const o of list){const hits=o.sent?o.hits-o.sentHits:o.hits;o.sent=true;o.again=false;o.sentHits=o.hits;
   try{await sb.rpc('report_error',{p:{message:o.message,source:o.source,stack:o.stack,version:o.version,platform:o.platform,lang:o.lang,screen:o.screen,hits}})}catch{}}}
 catch{}finally{sending=false}}
const api={normalize,record,flush,_seen:seen};root.HackeniaErrors=api;if(typeof module!=='undefined')module.exports=api;
if(typeof root.addEventListener!=='function')return;
root.addEventListener('error',ev=>{if(ev.target&&ev.target!==root&&!(ev instanceof ErrorEvent))return;/* image ou son introuvable : pas un bug */
 try{record(normalize(ev.message||ev.error?.message,ev.filename,ev.lineno,ev.error?.stack))}catch{}});
root.addEventListener('unhandledrejection',ev=>{try{const r=ev.reason,m=r?.message||(typeof r==='string'?r:''),st=r?.stack||'',top=/\((https?:[^)]+?):(\d+):\d+\)|at (https?:\S+?):(\d+):\d+/.exec(st);
 record(normalize(m,top?(top[1]||top[3]):'',top?(top[2]||top[4]):'',st))}catch{}});
root.addEventListener('visibilitychange',()=>{if(root.document?.hidden&&seen.size){clearTimeout(timer);flush()}});
})(typeof window!=='undefined'?window:globalThis);
