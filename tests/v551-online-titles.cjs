// v551 — Titres visibles en ligne : faux serveur qui imite le SQL 22 (colonne title, set_player_title), puis serveur ancien sans titres.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const {createCore,applyTrade,raritiesMatch}=require('../assets/pvp-online.js');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/g).map(s=>s.replace(/<\/?script>/g,'')).sort((a,b)=>b.length-a.length)[0].replace(/init\(\);\s*$/,'');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=15000)=>{const t=Date.now();while(!f()){if(Date.now()-t>ms)throw new Error('délai dépassé : '+f);await sleep(5)}};

/* ---- faux serveur ---- */
function server(){const games=[],players=[],events=[],trades=[],inv={};let n=0;const id=()=>'id'+(++n);
 const fn={
  create_game(u,a){const g={id:id(),code:('G'+n+'AAAAA').slice(0,6),status:'waiting',seed:Math.floor(Math.random()*2e9),terrain:a.p_terrain,turn_seat:0,last_seq:0,winner:null};games.push(g);players.push({game_id:g.id,seat:0,user_id:u,name:a.p_name,deck:a.p_deck});return[{game_id:g.id,game_code:g.code}]},
  join_game(u,a){const g=games.find(x=>x.code===a.p_code.toUpperCase());if(!g)throw Error('code inconnu');if(players.some(p=>p.game_id===g.id&&p.user_id===u))return g.id;if(g.status!=='waiting')throw Error('partie déjà commencée');players.push({game_id:g.id,seat:1,user_id:u,name:a.p_name,deck:a.p_deck});g.status='playing';return g.id},
  play_action(u,a){const p=players.find(x=>x.game_id===a.p_game&&x.user_id===u);if(!p)throw Error('tu ne fais pas partie de cette partie');const g=games.find(x=>x.id===a.p_game);if(g.status!=='playing')throw Error('partie non active');
   if(!['hello','roll','place','move','skip','end','resign','win'].includes(a.p_kind))throw Error('action inconnue');
   if(['roll','place','move','skip','end'].includes(a.p_kind)&&g.turn_seat!==p.seat)throw Error('ce n\'est pas ton tour');
   g.last_seq++;events.push({game_id:g.id,seq:g.last_seq,seat:p.seat,kind:a.p_kind,payload:a.p_payload||{}});
   if(['skip','end'].includes(a.p_kind)||a.p_kind==='place'&&!(a.p_payload&&a.p_payload.stay===true))g.turn_seat=1-g.turn_seat;if(['resign','win'].includes(a.p_kind)){g.status='finished';g.winner=a.p_kind==='resign'?1-p.seat:p.seat}return g.last_seq},
  online_features(){return['free-move','titles']},
  set_player_title(u,a){if(this.noTitles)throw Error('Could not find the function public.set_player_title');const v=(a.p_title||'').trim().toLowerCase()||null;if(v&&!/^[a-z]{2,24}$/.test(v))throw Error('Titre invalide');players.filter(p=>p.game_id===a.p_game&&p.user_id===u).forEach(p=>p.title=v)},
  roll_dice(u,a){if(a.p_n<1||a.p_n>4)throw Error('nombre de dés invalide');const v=[...Array(a.p_n)].map(()=>1+Math.floor(Math.random()*6));fn.play_action(u,{p_game:a.p_game,p_kind:'roll',p_payload:{values:v}});return v},
  finish_draw(u,a){const p=players.find(x=>x.game_id===a.p_game&&x.user_id===u);if(!p)throw Error('non participant');const g=games.find(x=>x.id===a.p_game);if(g.status==='finished')return g.last_seq;g.last_seq++;events.push({game_id:g.id,seq:g.last_seq,seat:p.seat,kind:'hello',payload:{result:'draw',version:'182'}});g.status='finished';g.winner=null;return g.last_seq},
  /* échanges */
  create_trade(u,a){inv[u]=a.p_inventory;const t={id:id(),code:('T'+n+'AAAAA').slice(0,6),status:'open',host_id:u,guest_id:null,host_name:a.p_name,guest_name:null,host_offer:[],guest_offer:[],host_ok:false,guest_ok:false};trades.push(t);return[{trade_id:t.id,trade_code:t.code}]},
  join_trade(u,a){const t=trades.find(x=>x.code===a.p_code.toUpperCase());if(!t)throw Error('code inconnu');inv[u]=a.p_inventory;t.guest_id=u;t.guest_name=a.p_name;return t.id},
  set_offer(u,a){const t=trades.find(x=>x.id===a.p_trade),s=t.host_id===u?'host':'guest';if(a.p_offer.length>5)throw Error('maximum 5 dés par échange');const c={};a.p_offer.forEach(i=>c[i]=(c[i]||0)+1);for(const i in c)if((inv[u][i]||0)<c[i])throw Error('tu ne possèdes pas ces dés');t[s+'_offer']=a.p_offer;t.host_ok=t.guest_ok=false},
  confirm_trade(u,a){const t=trades.find(x=>x.id===a.p_trade),s=t.host_id===u?'host':'guest';t[s+'_ok']=a.p_confirm;if(t.host_ok&&t.guest_ok){const r=i=>1+i%3;if(!raritiesMatch(t.host_offer,t.guest_offer,r))throw Error('raretés différentes');t.status='done';return'done'}return'open'},
  cancel_trade(u,a){trades.find(x=>x.id===a.p_trade).status='cancelled'}};
 const tables={games,game_players:players,game_events:events,trades};
 const table=name=>({select(){const f=[];let ord=null;const b={eq(c,v){f.push(r=>r[c]===v);return b},gt(c,v){f.push(r=>r[c]>v);return b},order(c,o){ord=[c,o&&o.ascending===false?-1:1];return b},
   single(){return run().then(x=>x.data[0]?{data:x.data[0],error:null}:{data:null,error:{message:'introuvable'}})},then(a,r){return run().then(a,r)}};
   function run(){let o=tables[name].filter(r=>f.every(g=>g(r)));if(ord)o=o.sort((a,b)=>(a[ord[0]]>b[ord[0]]?1:-1)*ord[1]);return Promise.resolve({data:JSON.parse(JSON.stringify(o)),error:null})}return b}});
 return{fn,games,events,players,client(uid){return{auth:{getSession:async()=>({data:{session:null}}),signInAnonymously:async()=>({data:{user:{id:uid}},error:null})},
  rpc:async(name,a)=>{try{return{data:fn[name](uid,a),error:null}}catch(e){return{data:null,error:{message:e.message}}}},from:table,channel(){const c={on(){return c},subscribe(){return c},unsubscribe(){}};return c}}}}}

/* ---- moteur (chronomètres accélérés) ---- */
function engine(){const els=new Map(),P=()=>new Proxy(function(){},{get:(t,p)=>p==='children'?[]:p==='length'?0:p===Symbol.toPrimitive?()=>0:P(),set:()=>true,apply:()=>P()});
 const c=vm.createContext({window:{dispatchEvent(){}},Event,document:{getElementById(i){if(!els.has(i))els.set(i,P());return els.get(i)}},fetch:()=>Promise.resolve({ok:false}),
  setTimeout:(f,ms)=>setTimeout(f,Math.min(ms,3)),clearTimeout,setInterval:f=>setInterval(f,1),clearInterval,console,Date,Math});
 vm.runInContext(src,c);vm.runInContext("render=()=>{};landCube=()=>{};showRollDice=()=>{};",c);
 const run=x=>vm.runInContext(x,c);
 return{run,api:run('window.hackeniaGame'),snap:()=>run("JSON.stringify({b,cr:cr.map(c=>({o:c.o,x:c.x,y:c.y,id:c.id,lv:c.lv})),h:pl.map(p=>p.h),q:pl.map(p=>p.q.length),s:pl.map(p=>p.s),cur,kills,bonus,over})")}}

(async()=>{
 for(const old of [false,true]){
  const S=server();S.fn.noTitles=old;const A=engine(),B=engine();
  const cfg={version:'t'},mk=(uid,E)=>createCore({sb:S.client(uid),game:E.api,cfg,pollMs:15,idleStep:4,idleTimeout:12000});
  const cA=mk('ua',A),cB=mk('ub',B);
  const r=await cA.createGame({name:'Alice',title:'intouchable',deck:[0,1,2,3,4,5,6,7,8,9],terrain:'feu'});
  await cB.joinGame({code:r.game_code,name:'Bob',title:'',deck:[10,11,12,13,14,15,16,17,18,19]});
  await until(()=>cA.S.started&&cB.S.started);
  if(!old){await until(()=>cB.S.opponentTitle==='intouchable');assert.equal(cA.S.opponentTitle,'','Bob ne porte aucun titre');assert.equal(S.players.find(p=>p.name==='Alice').title,'intouchable')}
  else{await sleep(120);assert.equal(cB.S.opponentTitle,'','serveur ancien : pas de titre, la partie démarre quand même');assert.ok(!cA.S.error&&!cB.S.error,'aucune erreur affichée')}
  cA.stop();cB.stop()}
 // le serveur refuse un identifiant fantaisiste
 const S=server();assert.throws(()=>S.fn.set_player_title('u',{p_game:'x',p_title:'<b>moi</b>'}),/Titre invalide/);
 console.log('PASS: online titles sent after create/join and shown to the opponent; old servers without titles keep working.');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
