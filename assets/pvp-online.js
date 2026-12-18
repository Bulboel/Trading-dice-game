/* Hackénia — PVP en ligne (Supabase). Contient : fonctions pures, cœur testable sans DOM, écrans du menu. */
(function(root){
'use strict';
const RARE=['Commun','Peu commun','Rare','Épique','Légendaire','Divin'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- fonctions pures ---------- */
function sanitizeDeck(deck,max){if(!Array.isArray(deck)||deck.length!==10||!deck.every(i=>Number.isInteger(i)&&i>=0&&i<max))throw new Error('Deck invalide');return deck.slice()}
function rarityCounts(ids,rarityOf){const c={};for(const i of ids){const r=rarityOf(i);c[r]=(c[r]||0)+1}return c}
function raritiesMatch(a,b,rarityOf){if(!a.length||!b.length)return false;const x=rarityCounts(a,rarityOf),y=rarityCounts(b,rarityOf);for(const k of new Set([...Object.keys(x),...Object.keys(y)]))if((x[k]||0)!==(y[k]||0))return false;return true}
/* v257 — un dé légendaire ou divin ne s'échange que s'il en reste un exemplaire après l'échange (il faut un double). */
const KEEP_ONE=new Set([5,6]);
function applyTrade(profile,give,get,rarityOf){const next=JSON.parse(JSON.stringify(profile)),inv=next.inventory;
 for(const i of give){if(!(inv[i]>0))throw new Error('Dé manquant dans ta collection');if(rarityOf&&KEEP_ONE.has(rarityOf(i))&&inv[i]<2)throw new Error('Un dé légendaire ou divin ne s’échange que si vous en possédez un double.');inv[i]-=1;if(inv[i]===0)delete inv[i]}
 for(const i of get)inv[i]=(inv[i]||0)+1;
 for(const d of next.decks){const used={};d.dice=d.dice.filter(i=>{used[i]=(used[i]||0)+1;return used[i]<=(inv[i]||0)})}
 return next}

/* ---------- cœur (aucun accès au DOM) ---------- */
function createCore(o){
 const sb=o.sb,game=o.game,cfg=o.cfg||{},pollMs=o.pollMs||cfg.pollMs||2500,monsters=o.maxDice||(game&&game.monsters?game.monsters.length:43);
 const S={user:null,gameId:null,code:'',open:false,beat:0,seat:null,players:[],gameRow:null,applied:0,queue:[],started:false,ended:false,endSent:false,opponent:'',error:'',status:'idle',terrain:'',versionOK:true,lastAct:0,lastCur:null,idleLeft:null,team2:false,camp:null,aiSeats:[],driverSeat:0,needed:2};
 /* v254 — inactivité : 2 minutes sans action pendant son tour = défaite. Le joueur inactif abandonne de lui-même ;
    si son appli est fermée, l'adversaire réclame la victoire 15 s plus tard. */
 const IDLE_MS=o.idleMs||cfg.idleMs||120000,IDLE_GRACE=15000;
 const T={id:null,code:'',role:null,row:null,done:false};
 const subs=new Set(),tsubs=new Set();
 const emit=()=>subs.forEach(f=>{try{f(S)}catch(e){}}),emitT=()=>tsubs.forEach(f=>{try{f(T)}catch(e){}});
 let timer=null,chan=null,chanT=null,timerT=null,pumping=false,q=Promise.resolve();

 async function rpc(name,args){const r=await sb.rpc(name,args);if(r.error)throw new Error(r.error.message||String(r.error));return r.data}
 async function ensureAuth(){if(await root.HackeniaRobot?.())throw new Error('Appareil de test automatique : jeu en ligne désactivé');const s=await sb.auth.getSession();const cur=s&&s.data&&s.data.session;if(cur){S.user=cur.user;return S.user}
  const r=await sb.auth.signInAnonymously();if(r.error)throw new Error(r.error.message);S.user=r.data.user||(r.data.session&&r.data.session.user);return S.user}
 const first=x=>Array.isArray(x)?x[0]:x;

 /* parties */
 async function createGame(p){await ensureAuth();reset();let r;/* v264 — 2 contre 2 : 4 sièges, des IA (pilotées par l'hôte) peuvent compléter la table */
  if(p.team2){const ai=(p.aiSeats||[]).map(Number);r=first(await rpc('create_team_game',{p_name:p.name,p_deck:p.deck,p_terrain:p.terrain,p_ai_seats:ai,p_ai_decks:p.aiDecks||{}}));S.team2=true;S.aiSeats=ai;S.needed=4-ai.length;S.camp=0}
  else r=first(await rpc('create_game',{p_name:p.name,p_deck:p.deck,p_terrain:p.terrain}));S.gameId=r.game_id;S.code=r.game_code;S.seat=0;S.status='waiting';S.terrain=p.terrain;sendTitle(p.title);if(p.open){await rpc('set_table_public',{p_game:S.gameId,p_public:true});S.open=true;S.beat=Date.now()}watch();emit();return r}
 /* v247 — tables ouvertes : visibles de tous, sans code. La table se signale toutes les 45 s tant qu'elle attend. */
 async function listTables(){await ensureAuth();return (await rpc('open_tables',{}))||[]}
 async function listTeamTables(){await ensureAuth();return (await rpc('open_team_tables',{}))||[]}
 async function joinGame(p){await ensureAuth();reset();S.gameId=await rpc('join_game',{p_code:p.code,p_name:p.name,p_deck:p.deck});sendTitle(p.title);S.status='joining';watch();await refreshGame();emit();return S.gameId}
 /* v551 — titre du joueur (identifiant de « Succès et titres ») : un serveur sans 22-titres.sql refuse l'appel, on l'ignore */
 function sendTitle(t){if(typeof t!=='string'||!S.gameId)return;rpc('set_player_title',{p_game:S.gameId,p_title:t}).then(()=>refreshGame?.()).catch(()=>{})}
 function reset(){stopWatch();Object.assign(S,{features:S.features||null,gameId:null,code:'',seat:null,players:[],gameRow:null,applied:0,queue:[],started:false,ended:false,endSent:false,opponent:'',error:'',status:'idle',versionOK:true,lastAct:0,lastCur:null,idleLeft:null,team2:false,camp:null,aiSeats:[],driverSeat:0,needed:2,open:false})}
 function watch(){stopWatch();const id=S.gameId;
  try{chan=sb.channel('hk-game-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'game_events',filter:'game_id=eq.'+id},p=>ingest([p.new])).on('postgres_changes',{event:'*',schema:'public',table:'game_players',filter:'game_id=eq.'+id},()=>refreshGame().catch(()=>{})).on('postgres_changes',{event:'UPDATE',schema:'public',table:'games',filter:'id=eq.'+id},()=>refreshGame().catch(()=>{})).subscribe()}catch(e){chan=null}
  timer=setInterval(tick,pollMs)}
 function stopWatch(){if(timer)clearInterval(timer);timer=null;try{chan&&chan.unsubscribe&&chan.unsubscribe()}catch(e){}chan=null}
 async function tick(){try{if(!S.started){await refreshGame();if(S.open&&!S.started&&Date.now()-S.beat>45000){S.beat=Date.now();rpc('set_table_public',{p_game:S.gameId,p_public:true}).catch(()=>{})}}else{await fetchEvents();await refreshGame();checkEnd();idleCheck()}}catch(e){S.error=e.message;emit()}}
 async function refreshGame(){const g=await sb.from('games').select('*').eq('id',S.gameId).single();if(g.error)throw new Error(g.error.message);
  const p=await sb.from('game_players').select('*').eq('game_id',S.gameId);S.gameRow=g.data;S.players=p.data||[];
  const me=S.players.find(x=>x.user_id===S.user.id),op=S.players.find(x=>x.user_id!==S.user.id);if(me)S.seat=me.seat;
  S.team2=S.gameRow.mode==='2v2';S.aiSeats=(S.gameRow.ai_seats||[]).map(Number);S.needed=S.team2?4-S.aiSeats.length:2;S.camp=S.seat===null?null:(S.team2?S.seat%2:S.seat);
  S.driverSeat=0;/* l'hôte (siège 0) pilote les IA, comme le serveur le vérifie */
  if(S.team2){const foes=S.players.filter(x=>x.seat%2!==S.camp).map(x=>x.name||'Adversaire');if(S.aiSeats.some(a=>a%2!==S.camp))foes.push(S.aiSeats.filter(a=>a%2!==S.camp).length>1?'2 adversaires virtuels':'Adversaire virtuel');S.opponent=foes.join(' & ')}else S.opponent=op?op.name||'Adversaire':'';S.opponentTitle=!S.team2&&op&&typeof op.title==='string'?op.title:'';S.foeTitles=S.team2?S.players.filter(x=>x.seat%2!==S.camp&&typeof x.title==='string'&&x.title).map(x=>({name:x.name||'Adversaire',title:x.title})):[];
  if(!S.started&&S.gameRow.status==='playing'&&S.players.length===S.needed)startMatch();
  if(S.started&&!S.ended&&S.gameRow.status==='finished'){await fetchEvents();if(S.applied>=Number(S.gameRow.last_seq||0))finishFromServer()}emit()}
 function startMatch(){try{const seats=S.team2?[0,1,2,3]:[0,1],decks=seats.map(s=>{const p=S.players.find(x=>x.seat===s);return sanitizeDeck(p?p.deck:(S.gameRow.ai_decks||{})[s],monsters)});
   const run=()=>game.startOnline({freeMove:S.features.includes('free-move')&&!S.team2,seat:S.seat,team2:S.team2,aiSeats:S.aiSeats,driver:S.team2&&S.seat===S.driverSeat,decks,terrain:S.gameRow.terrain,seed:Number(S.gameRow.seed),send:fn=>send(fn),onError:e=>{S.error=e&&e.message||String(e);emit()}});
   game.setFoePowers?.(null);S.started=true;S.status='playing';S.lastAct=Date.now();S.lastCur=null;S.terrain=S.gameRow.terrain;
   /* v480 — fonctions du serveur : « free-move » = déplacement après la pose (les deux joueurs interrogent le même serveur, donc la même règle) */
   const go=()=>(o.enter||(f=>f()))(run);if(S.features)go();else rpc('online_features',{}).then(f=>{S.features=Array.isArray(f)?f.map(String):[]},()=>{S.features=[]}).then(()=>{go();fetchEvents().catch(()=>{})});
   send(rpc=>rpc('play_action',{p_kind:'hello',p_payload:Object.assign({version:cfg.version||''},S.team2?{}:{powers:(()=>{try{return window.HackeniaSkills?.powers?.(window.HackeniaPortal?.profile?.(),true)||{}}catch{return{}}})()})})).catch(()=>{});fetchEvents().catch(()=>{});emit()}
  catch(e){S.error=e.message;S.status='error';emit()}}
 function send(fn){const p=q.then(()=>fn((name,args)=>rpc(name,Object.assign({p_game:S.gameId},args))));q=p.catch(()=>{});return p}
 async function fetchEvents(){const r=await sb.from('game_events').select('*').eq('game_id',S.gameId).gt('seq',S.applied).order('seq',{ascending:true});if(r.error)throw new Error(r.error.message);ingest(r.data||[])}
 function ingest(rows){for(const ev of rows){if(ev.seq>S.applied&&!S.queue.some(x=>x.seq===ev.seq))S.queue.push(ev)}S.queue.sort((a,b)=>a.seq-b.seq);pump()}
 async function waitIdle(ev){const t0=Date.now();for(;;){const st=game.onlineState();if(st.over)return false;if(!st.busy&&st.mode==='i'&&(st.turnSeat??st.cur)===ev.seat)return true;if(Date.now()-t0>(o.idleTimeout||45000))return false;await sleep(o.idleStep||80)}}
 async function pump(){if(pumping)return;pumping=true;try{
   while(S.queue.length){const ev=S.queue[0];
    if(ev.seq<=S.applied){S.queue.shift();continue}
    if(ev.seq!==S.applied+1){await fetchEvents();if(S.queue[0]&&S.queue[0].seq!==S.applied+1)break;continue}
    if(ev.kind==='hello'&&ev.payload?.result==='draw'){game.endOnline(null,'Match nul : les deux camps ont vaincu quatre créatures.');S.ended=true;S.status='draw'}
    const mine=ev.seat===S.seat||(S.team2&&S.seat===S.driverSeat&&S.aiSeats.includes(Number(ev.seat)));/* v264 : les coups des IA pilotées par l'hôte sont déjà joués chez lui */
    if(!mine){
     if(ev.kind==='roll')game.pushRoll((ev.payload.values||[]).map(Number));
     else if(ev.kind==='hello'&&ev.payload?.power){/* v414 — pouvoir utilisé par l'adversaire (Impact) */const ok=await waitIdle(ev);if(ok&&!game.applyRemotePower?.(ev)){S.error='Désynchronisation : pouvoir de l’adversaire refusé par le moteur.';S.status='desync';emit();break}}
     else if(ev.kind==='hello'){if(String(ev.payload.version||'')!==String(cfg.version||'')){S.versionOK=false;S.error='Ton adversaire n’a pas la même version du jeu : recharge la page des deux côtés.'}else if(ev.payload.powers&&!S.team2)game.setFoePowers?.(ev.payload.powers)}
     else if(ev.kind==='resign'){const mate=S.team2&&ev.seat%2===S.camp;game.endOnline(mate?1-S.camp:S.camp,mate?'Ton allié a abandonné : la partie est perdue.':(ev.payload?.reason==='idle'?'Ton adversaire est resté 2 minutes sans jouer : victoire !':'L’adversaire abandonne : victoire !'));S.ended=true}
     else if(ev.kind==='win'&&ev.payload?.reason==='idle'&&!game.onlineState().over){game.endOnline(S.team2?ev.seat%2:ev.seat,'Temps écoulé : 2 minutes sans jouer, la partie est perdue.');S.ended=true}
     else if(ev.kind==='end'){/* v480 — fin de tour après la pose : on attend seulement que l’animation se termine */const t0=Date.now();for(;;){const st=game.onlineState();if(st.over||Date.now()-t0>(o.idleTimeout||45000))break;if(!st.busy&&((st.turnSeat??st.cur)!==ev.seat||st.mode==='i'))break;await sleep(o.idleStep||80)}game.applyRemote(ev)}
     else if(ev.kind==='place'||ev.kind==='move'){const ok=await waitIdle(ev);if(!ok&&!game.onlineState().over){S.error='Désynchronisation : impossible de rejouer l’action de l’adversaire.';S.status='desync';emit();break}
       if(ok&&!game.applyRemote(ev)){S.error='Désynchronisation : action de l’adversaire refusée par le moteur.';S.status='desync';emit();break}}
    }
    S.applied=ev.seq;S.lastAct=Date.now();S.queue.shift();emit()}
  }finally{pumping=false}}
 function checkEnd(){const st=game.onlineState();if(!st.over||S.endSent)return;S.endSent=true;S.ended=true;
  if(st.result?.outcome==='draw'||st.kills.every(n=>n>=st.kw)){S.status='draw';if(S.seat===0)send(rpc=>rpc('finish_draw',{})).catch(e=>{S.error='Match nul reconnu. Enregistrement serveur indisponible : '+e.message;emit()});emit();return}
  const w=st.result?.winner??[0,1].find(s=>st.scores[s]>=st.win||st.kills[s]>=st.kw);if(w===S.camp)send(rpc=>rpc('play_action',{p_kind:'win',p_payload:{}})).catch(()=>{});emit()}
 function finishFromServer(){S.ended=true;const w=S.gameRow.winner;if(w===null){S.status='draw';game.endOnline(null,'Match nul : les deux camps ont vaincu quatre créatures.')}else if(w===S.camp)game.endOnline(S.camp,'L’adversaire a quitté la partie : victoire !');else if(w!==null&&w!==undefined&&!game.onlineState().over)game.endOnline(w,'Défaite par abandon.');emit()}
 function idleCheck(now=Date.now()){if(!S.started||S.ended||S.status==='desync')return;const st=game.onlineState();if(st.over){S.idleLeft=null;return}
  const ts=st.turnSeat??st.cur;if(ts!==S.lastCur||st.busy){S.lastCur=ts;S.lastAct=now}const idle=now-S.lastAct;
  /* v264 : au tour d'une IA, c'est l'hôte qui doit jouer ; au tour d'un allié, on ne réclame rien (il abandonne de lui-même, ou les adversaires réclament) */
  const owner=S.aiSeats.includes(ts)?S.driverSeat:ts,ownerCamp=S.team2?owner%2:owner,camp=S.camp??S.seat;
  if(owner===S.seat){S.idleLeft=Math.max(0,Math.ceil((IDLE_MS-idle)/1000));if(idle>=IDLE_MS){S.ended=true;send(rpc=>rpc('play_action',{p_kind:'resign',p_payload:{reason:'idle'}})).catch(()=>{});game.endOnline(1-camp,'Temps écoulé : 2 minutes sans jouer, la partie est perdue.');emit()}}
  else{S.idleLeft=null;if(ownerCamp!==camp&&idle>=IDLE_MS+IDLE_GRACE){S.ended=true;send(rpc=>rpc('play_action',{p_kind:'win',p_payload:{reason:'idle'}})).catch(()=>{});game.endOnline(camp,'Ton adversaire est resté 2 minutes sans jouer : victoire !');emit()}}}
 async function resign(){if(!S.gameId||S.ended)return;S.ended=true;try{await send(rpc=>rpc('play_action',{p_kind:'resign',p_payload:{}}))}catch(e){}game.endOnline(1-(S.camp??S.seat),'Tu as abandonné la partie.');emit()}
 function leave(){stopWatch();const was=S.started;if(S.open&&!was&&S.gameId)rpc('set_table_public',{p_game:S.gameId,p_public:false}).catch(()=>{});reset();try{was&&game.leaveOnline()}catch(e){}emit()}

 /* échanges */
 async function tradeCreate(p){await ensureAuth();tradeReset();const r=first(await rpc('create_trade',{p_name:p.name,p_inventory:p.inventory}));T.id=r.trade_id;T.code=r.trade_code;T.role='host';await tradeRefresh();tradeWatch();return r}
 async function tradeJoin(p){await ensureAuth();tradeReset();T.id=await rpc('join_trade',{p_code:p.code,p_name:p.name,p_inventory:p.inventory});await tradeRefresh();tradeWatch();return T.id}
 function tradeReset(){if(timerT)clearInterval(timerT);timerT=null;try{chanT&&chanT.unsubscribe&&chanT.unsubscribe()}catch(e){}chanT=null;Object.assign(T,{id:null,code:'',role:null,row:null,done:false})}
 function tradeWatch(){try{chanT=sb.channel('hk-trade-'+T.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'trades',filter:'id=eq.'+T.id},()=>tradeRefresh().catch(()=>{})).subscribe()}catch(e){chanT=null}
  timerT=setInterval(()=>tradeRefresh().catch(()=>{}),pollMs)}
 async function tradeRefresh(){const r=await sb.from('trades').select('*').eq('id',T.id).single();if(r.error)throw new Error(r.error.message);T.row=r.data;T.code=r.data.code;T.role=r.data.host_id===S.user.id?'host':'guest';emitT()}
 async function setOffer(ids){await rpc('set_offer',{p_trade:T.id,p_offer:ids});await tradeRefresh()}
 async function confirm(flag){const st=await rpc('confirm_trade',{p_trade:T.id,p_confirm:!!flag});await tradeRefresh();return st}
 async function tradeCancel(){await rpc('cancel_trade',{p_trade:T.id});await tradeRefresh()}
 const mySide=()=>T.role==='host'?'host':'guest',otherSide=()=>T.role==='host'?'guest':'host';

 return{S,T,rpc,ensureAuth,createGame,joinGame,listTables,listTeamTables,resign,leave,idleCheck,stop:stopWatch,onChange:f=>{subs.add(f);return()=>subs.delete(f)},onTrade:f=>{tsubs.add(f);return()=>tsubs.delete(f)},
  tradeCreate,tradeJoin,setOffer,confirm,tradeCancel,tradeStop:tradeReset,mySide,otherSide,_pump:pump,_tick:tick}
}

/* ---------- écrans du menu (navigateur uniquement) ---------- */
/* v264 — 2 contre 2 en ligne : sièges 0 et 2 (équipe A) contre 1 et 3 (équipe B). Les sièges sans joueur sont confiés à des IA, pilotées par l'hôte. */
const TEAM_MODES=[['4','4 joueurs','Une table de 4 humains : 2 contre 2.',[]],['AB','Toi + un ami contre 2 adversaires','Ton équipe : toi et un joueur ; en face, deux adversaires virtuels.',[1,3]],['IA','Toi + un allié virtuel contre un joueur + un adversaire virtuel','Chaque équipe a un joueur et un équipier virtuel.',[2,3]],['C','3 joueurs + 1 adversaire virtuel','Toi + un ami contre un joueur et un adversaire virtuel.',[3]],['D','3 joueurs + 1 allié virtuel','Toi + un allié virtuel contre deux joueurs.',[2]]];
let core=null,U={t2:'AB',view:'home',err:'',busy:false,name:'',deck:'',terrain:'terre',code:'',tcode:'',offer:[]},host=null,bridge=null,hud=null;
const TERRAINS=[['terre','🌲','Le Bois tendre'],['feu','🌋','Les Terres embrasées'],['glace','🏔️','La Route vers Forfalla'],['vent','🍃','Les vents de Hacko'],['eau','🌊','Le lac rose'],['foudre','⚡','Île céleste'],['ville','🏰','La ville de Dassom'],['grotte','🕯️','La grotte souterraine'],['colisee','🏟️','Le Colisée'],['taverne','🍺','La taverne du Griffon Doré'],['automne','🍁','La forêt d’automne'],['brumes','🧚','Le quartier des brumes féeriques'],['paradis','🌈','Le Paradis perdu'],['desert','🏜️','Le désert d’Alisk'],['marais','🐸','Les marais de Filandrin'],['mirrhol','🌫️','La brume de Mirrhol'],['vox','📚','L’Académie de Vox'],['forfalla','🏰','Les rues de Forfalla'],['egouts','🐀','Les égouts de Forfalla'],['noel','🎄','La nuit des Lumières']];
const LIB=['assets/vendor/supabase/supabase.js'];  // dernière version 2.x (compatible avec les clés « publishable ») ; à figer après le premier essai réussi
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('script inaccessible'));document.head.append(s)})}
async function ensureCore(){if(core)return core;const c=root.HACKENIA_PVP_CONFIG;if(!c||!c.url||!c.key)throw new Error('Configuration du mode en ligne manquante.');
 if(!root.supabase){let ok=false;for(const u of LIB){try{await loadScript(u);ok=!!root.supabase;if(ok)break}catch(e){}}if(!ok)throw new Error('Connexion au service en ligne impossible : vérifie ta connexion internet.')}
 const sb=root.__hackeniaSupabase||(root.__hackeniaSupabase=root.supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true}}));// v204 : client partagé avec la sauvegarde en ligne
 core=createCore({sb,game:root.hackeniaGame,cfg:c,enter:f=>bridge.enterMatch(f)});core.onChange(updateHud);setInterval(updateHud,1000);core.onTrade(()=>{if(U.view==='trade')draw()});core.onChange(()=>{if(U.view==='wait')draw()});return core}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function myTitle(){try{const P=root.HackeniaPortal?.profile?.(),T=root.HackeniaTitles;return P&&T&&T.current(P)?String(P.title):''}catch(e){return ''}}
function titleText(id){const d=(root.HackeniaTitles?.FEATS||[]).find(x=>x.id===id);return d?d.title:''}
function myName(){if(!U.name){try{U.name=localStorage.getItem('hackenia-pvp-name')||''}catch(e){}if(!U.name)U.name='Joueur'+String(Math.floor(100+Math.random()*900))}return U.name}
function saveName(v){U.name=(v||'').trim().slice(0,24)||U.name;try{localStorage.setItem('hackenia-pvp-name',U.name)}catch(e){}}
function legalDecks(){const p=bridge.getProfile();return p.decks.filter(d=>bridge.legal(d.dice))}
function draw(){if(!host)return;const f=U.view==='wait'?waitView:U.view==='trade'?tradeView:homeView;host.innerHTML=f()}
function homeView(){const decks=legalDecks();if(!U.deck||!decks.some(d=>d.id===U.deck))U.deck=decks[0]?decks[0].id:'';
 const dOpts=decks.map(d=>'<option value="'+esc(d.id)+'"'+(U.deck===d.id?' selected':'')+'>'+esc(d.name)+' · 10 dés</option>').join(''),tOpts=TERRAINS.filter(t=>(root.HackeniaEvents?.terrainOpen?.(t[0])??t[0]!=='noel')&&(root.HackeniaTerrainUnlocked?.(t[0])??true)).map(t=>'<option value="'+t[0]+'"'+(U.terrain===t[0]?' selected':'')+'>'+t[2]+'</option>').join('');
 return '<div class="portal-title"><div><h2>PVP en ligne</h2></div></div>'+/* v526 — sous-titre et mention superflus retirés */
 (U.err?'<p class="pvp-error" role="alert">'+esc(U.err)+'</p>':'')+
 '<section class="pvp-card"><label for="pvp-name">Ton pseudo</label><input id="pvp-name" maxlength="24" value="'+esc(myName())+'"></section>'+
 '<section class="pvp-card"><h3>🎲 Ta partie</h3>'+(decks.length?'<label for="pvp-deck">Ton deck</label><select id="pvp-deck">'+dOpts+'</select><label for="pvp-terrain">Terrain (choisi par celui qui crée la partie)</label><select id="pvp-terrain">'+tOpts+'</select>':'<p class="pvp-error">Tu n’as aucun deck complet de 10 dés. Crée-en un dans « Mes decks ».</p>')+'</section>'+
 (decks.length?'<div class="pvp-modes" role="group" aria-label="Mode de jeu en ligne"><button type="button" data-pvp="mode-1v1" class="'+(pvpMode()==='1v1'?'on':'')+'" aria-pressed="'+(pvpMode()==='1v1')+'">⚔️ Duel<small>1 contre 1</small></button><button type="button" data-pvp="mode-2v2" class="'+(pvpMode()==='2v2'?'on':'')+'" aria-pressed="'+(pvpMode()==='2v2')+'">👥 2 contre 2<small>par équipes</small></button></div>':'')+
 (decks.length&&pvpMode()==='1v1'?'<section class="pvp-card"><h3>⚔️ Duel</h3><div class="deck-actions"><button class="portal-primary" data-pvp="create-open"'+(U.busy?' disabled':'')+'>Ouvrir une table</button><button data-pvp="create"'+(U.busy?' disabled':'')+'>Partie privée (avec code)</button></div><p class="portal-muted">Table ouverte : n’importe quel joueur en ligne peut te rejoindre, sans code.</p><h4 class="pvp-tables-title">Tables ouvertes <button class="pvp-refresh" data-pvp="tables" aria-label="Actualiser les tables ouvertes">↻</button></h4><div id="pvp-tables" aria-live="polite">'+tablesHtml()+'</div>'+codeRow()+'</section>':'')+
 (decks.length&&pvpMode()==='2v2'?teamCard():'')+
 '<section class="pvp-card"><h3>🔁 Échanges de dés</h3><p class="portal-muted">Échange uniquement (pas de don), contre des dés de même rareté. Les deux joueurs doivent confirmer.</p><div class="deck-actions"><button data-pvp="trade-create"'+(U.busy?' disabled':'')+'>Créer une salle d’échange</button></div><label for="pvp-tcode">Rejoindre avec un code</label><div class="pvp-row"><input id="pvp-tcode" maxlength="6" autocapitalize="characters" placeholder="XYZ789" value="'+esc(U.tcode)+'"><button data-pvp="trade-join"'+(U.busy?' disabled':'')+'>Rejoindre</button></div></section>'}
function pvpMode(){if(!U.mode){try{U.mode=localStorage.getItem('hackenia-pvp-mode')}catch(e){}if(U.mode!=='2v2')U.mode='1v1'}return U.mode}
function setPvpMode(m){U.mode=m==='2v2'?'2v2':'1v1';try{localStorage.setItem('hackenia-pvp-mode',U.mode)}catch(e){}}
function codeRow(){return '<label for="pvp-code">Rejoindre avec un code</label><div class="pvp-row"><input id="pvp-code" maxlength="6" autocapitalize="characters" placeholder="ABC123" value="'+esc(U.code)+'"><button data-pvp="join"'+(U.busy?' disabled':'')+'>Rejoindre</button></div>'}
function teamCard(){const m=TEAM_MODES.find(x=>x[0]===U.t2)||TEAM_MODES[1],opts=TEAM_MODES.map(x=>'<option value="'+x[0]+'"'+(U.t2===x[0]?' selected':'')+'>'+esc(x[1])+'</option>').join('');
 return '<section class="pvp-card pvp-team"><h3>👥 2 contre 2</h3><p class="portal-muted">Deux équipes de deux, jouées à tour de rôle (toi → adversaire → ton allié → adversaire). Victoire : 3 passages ou 6 combats pour l’équipe. Utilise le deck et le terrain choisis plus haut.</p><label for="pvp-team-mode">Composition de la table</label><select id="pvp-team-mode">'+opts+'</select><p class="portal-muted" id="pvp-team-hint">'+esc(m[2])+(m[3].length?' Les équipiers virtuels sont pilotés par ton appareil.':'')+'</p><div class="deck-actions"><button class="portal-primary" data-pvp="create-team-open"'+(U.busy?' disabled':'')+'>Ouvrir une table 2v2</button><button data-pvp="create-team"'+(U.busy?' disabled':'')+'>Table privée (avec code)</button></div><h4 class="pvp-tables-title">Tables 2v2 ouvertes <button class="pvp-refresh" data-pvp="tables" aria-label="Actualiser les tables ouvertes">↻</button></h4><div id="pvp-team-tables" aria-live="polite">'+teamTablesHtml()+'</div>'+codeRow()+'</section>'}
function teamTablesHtml(){if(U.teamTablesErr)return '<p class="portal-muted">Les tables 2v2 ne sont pas encore disponibles sur le serveur.</p>';const L=U.teamTables;if(!L)return '<p class="portal-muted">Recherche des tables…</p>';if(!L.length)return '<p class="portal-muted">Aucune table 2v2 ouverte pour l’instant.</p>';
 return '<ul class="pvp-tables">'+L.map(t=>{const T=TERRAINS.find(x=>x[0]===t.terrain);return '<li><span class="pvp-table-host">'+esc(t.host_name||'Joueur')+' <small>('+t.humans+'/'+t.humans_needed+' joueurs'+(t.ai_count?' + '+t.ai_count+' virtuel'+(t.ai_count>1?'s':''):'')+')</small></span><span class="pvp-table-terrain">'+(T?esc(T[2]):'')+'</span><button data-pvp="join-table" data-code="'+esc(t.game_code)+'"'+(U.busy?' disabled':'')+'>Rejoindre</button></li>'}).join('')+'</ul>'}
// v247 — liste des tables ouvertes (mise à jour sans redessiner le formulaire, pour ne pas perdre la saisie en cours)
function tablesHtml(){if(U.tablesErr)return '<p class="portal-muted">Les tables ouvertes ne sont pas encore disponibles sur le serveur.</p>';const L=U.tables;if(!L)return '<p class="portal-muted">Recherche des tables…</p>';if(!L.length)return '<p class="portal-muted">Aucune table ouverte pour l’instant. Ouvre la tienne !</p>';
 return '<ul class="pvp-tables">'+L.map(t=>{const T=TERRAINS.find(x=>x[0]===t.terrain);return '<li><span class="pvp-table-host">'+esc(t.host_name||'Joueur')+'</span><span class="pvp-table-terrain">'+(T?(root.HackeniaElementIcon?.(['ville','grotte'].includes(T[0])?'':T[0],'el-ico')||'')+' '+esc(T[2]):'')+'</span><button data-pvp="join-table" data-code="'+esc(t.game_code)+'"'+(U.busy?' disabled':'')+'>Rejoindre</button></li>'}).join('')+'</ul>'}
async function refreshTables(){try{const c=await ensureCore();U.tables=await c.listTables();U.tablesErr=false}catch(e){U.tablesErr=/open_tables|function|schema/i.test(e.message||'');if(!U.tablesErr)U.tables=U.tables||[]}const box=host&&host.querySelector('#pvp-tables');if(box&&U.view==='home')box.innerHTML=tablesHtml();try{const c=await ensureCore();U.teamTables=await c.listTeamTables();U.teamTablesErr=false}catch(e){U.teamTablesErr=/open_team_tables|function|schema/i.test(e.message||'');if(!U.teamTablesErr)U.teamTables=U.teamTables||[]}const tb=host&&host.querySelector('#pvp-team-tables');if(tb&&U.view==='home')tb.innerHTML=teamTablesHtml()}
let tablesTimer=0;function watchTables(){clearInterval(tablesTimer);tablesTimer=setInterval(()=>{if(!host||!host.isConnected||U.view!=='home'){if(!host||!host.isConnected){clearInterval(tablesTimer);tablesTimer=0}return}refreshTables()},8000);refreshTables()}
function seatsHtml(S){const row=S.gameRow;if(!S.team2)return '';const seats=[0,1,2,3].map(n=>{const pl=S.players.find(p=>p.seat===n),ai=S.aiSeats.includes(n),team=n%2===0?'A':'B';return '<li class="'+(pl||ai?'pvp-seat-on':'pvp-seat-off')+'"><b>Équipe '+team+'</b> · '+(pl?esc(pl.name||'Joueur')+(n===S.seat?' (toi)':''):ai?'🤖 Équipier virtuel':'… en attente d’un joueur')+'</li>'}).join('');return '<ul class="pvp-seats">'+seats+'</ul>'}
function waitView(){const S=core.S,t2=S.team2,have=S.players.length,need=S.needed||2;return '<div class="portal-title"><div><h2>'+(t2?'En attente des joueurs ('+have+'/'+need+')':'En attente d’un adversaire')+'</h2></div></div><section class="pvp-card pvp-wait">'+seatsHtml(S)+(S.open?'<p><b>Ta table est ouverte.</b> '+(t2?'La partie démarre dès que tous les sièges sont occupés.':'Le premier joueur qui la rejoint lance la partie.')+'</p><p class="portal-muted">Tu peux aussi donner ce code à '+(t2?'tes amis':'un ami')+' :</p>':'<p>Donne ce code '+(t2?'aux autres joueurs':'à ton adversaire')+' :</p>')+'<div class="pvp-code" aria-live="polite">'+esc(S.code)+'</div><div class="deck-actions"><button data-pvp="copy">Copier le code</button><button data-pvp="cancel-wait">Annuler</button></div>'+(S.error?'<p class="pvp-error">'+esc(S.error)+'</p>':'')+'<p class="portal-muted">La partie démarre automatiquement '+(t2?'quand tout le monde est là':'quand il te rejoint')+'. Garde cette page ouverte.</p></section>'}
function tradeView(){const T=core.T,row=T.row,p=bridge.getProfile(),rar=i=>bridge.rarity(bridge.defs[i]);
 if(!row)return '<p>Connexion à l’échange…</p>';
 const me=core.mySide(),ot=core.otherSide(),mine=row[me+'_offer']||[],theirs=row[ot+'_offer']||[],okMe=row[me+'_ok'],okOt=row[ot+'_ok'],opp=row[ot+'_name']||'En attente…',match=raritiesMatch(mine,theirs,rar),done=row.status==='done',cancelled=row.status==='cancelled';
 const list=(ids,rm)=>ids.length?ids.map((id,k)=>'<li><span class="pvp-chip r'+rar(id)+'">'+RARE[rar(id)-1]+'</span> '+esc(bridge.defs[id].cn||bridge.defs[id].n)+(rm?' <button class="pvp-x" data-pvp="rm" data-k="'+k+'" aria-label="Retirer">✕</button>':'')+'</li>').join(''):'<li class="portal-muted">Aucun dé proposé</li>';
 const counts={};mine.forEach(i=>counts[i]=(counts[i]||0)+1);
 const spare=i=>p.inventory[i]-(counts[i]||0)-(KEEP_ONE.has(rar(i))?1:0);// légendaires et divins : un exemplaire reste toujours dans la collection
 const owned=Object.keys(p.inventory).map(Number).filter(i=>spare(i)>0&&bridge.defs[i]).sort((a,b)=>rar(a)-rar(b)||a-b);
 const cards=owned.map(i=>'<button class="pvp-die r'+rar(i)+'" data-pvp="add" data-id="'+i+'"'+(mine.length>=5||done||cancelled?' disabled':'')+'><b>'+esc(bridge.defs[i].cn||bridge.defs[i].n)+'</b><small>'+RARE[rar(i)-1]+' · ×'+spare(i)+'</small></button>').join('');
 let state=done?'<p class="pvp-ok">✅ Échange réalisé ! Ta collection est à jour.</p>':cancelled?'<p class="pvp-error">Échange annulé.</p>':!row.guest_id?'<p class="portal-muted">En attente du deuxième joueur. Code : <b class="pvp-code-inline">'+esc(T.code)+'</b></p>':(mine.length&&theirs.length?(match?'<p class="pvp-ok">Raretés équivalentes ✔</p>':'<p class="pvp-error">Il faut le même nombre de dés de chaque rareté des deux côtés.</p>'):'<p class="portal-muted">Chacun propose 1 à 5 dés de rareté équivalente (un dé légendaire ou divin ne s’échange que si vous en avez un double).</p>');
 return '<div class="portal-title"><div><h2>Échange de dés</h2></div><span class="portal-muted">Code '+esc(T.code)+'</span></div>'+(U.err?'<p class="pvp-error" role="alert">'+esc(U.err)+'</p>':'')+state+
 '<div class="pvp-cols"><section class="pvp-card"><h3>Ton offre'+(okMe?' ✔':'')+'</h3><ul class="pvp-list">'+list(mine,!done&&!cancelled)+'</ul></section><section class="pvp-card"><h3>'+esc(opp)+(okOt?' ✔':'')+'</h3><ul class="pvp-list">'+list(theirs,false)+'</ul></section></div>'+
 (done||cancelled?'<div class="deck-actions"><button class="portal-primary" data-pvp="trade-home">Retour</button></div>':'<div class="deck-actions"><button class="portal-primary" data-pvp="confirm"'+(!(row.guest_id&&match&&mine.length)?' disabled':'')+'>'+(okMe?'Retirer ma confirmation':'Je confirme l’échange')+'</button><button data-pvp="trade-cancel">Annuler l’échange</button></div><h3>Mes dés</h3><div class="pvp-dice">'+(cards||'<p class="portal-muted">Aucun dé disponible.</p>')+'</div>')}
async function maybeApplyTrade(){const T=core.T,row=T.row;if(!row||row.status!=='done'||T.done)return;T.done=true;
 try{const me=core.mySide(),ot=core.otherSide(),next=applyTrade(bridge.getProfile(),row[me+'_offer'],row[ot+'_offer'],i=>bridge.rarity(bridge.defs[i]));if(bridge.commit(next))bridge.toast('Échange réussi ✅')}catch(e){U.err='Échange réalisé sur le serveur, mais ta collection locale n’a pas pu être mise à jour : '+e.message}}
async function act(a,el){U.err='';
 try{
  if(a==='mode-1v1'||a==='mode-2v2'){setPvpMode(a==='mode-2v2'?'2v2':'1v1');draw();refreshTables();return}
  if(a==='tables'){await refreshTables();return}
  if(a==='create'||a==='join'||a==='create-open'||a==='join-table'||a==='create-team'||a==='create-team-open'){const deck=bridge.getProfile().decks.find(d=>d.id===U.deck);if(!deck||!bridge.legal(deck.dice))throw new Error('Choisis un deck complet.');
   U.busy=true;draw();const c=await ensureCore();
   if(a==='create-team'||a==='create-team-open'){const m=TEAM_MODES.find(x=>x[0]===U.t2)||TEAM_MODES[1],ai=m[3],aiDecks={};
    for(const seat of ai)aiDecks[seat]=bridge.aiDeck?bridge.aiDeck(seat%2===0?'moyen':'difficile'):null;
    if(ai.length&&ai.some(x=>!aiDecks[x]))throw new Error('Impossible de composer le deck des équipiers virtuels.');
    await c.createGame({name:myName(),title:myTitle(),deck:deck.dice,terrain:U.terrain,open:a==='create-team-open',team2:true,aiSeats:ai,aiDecks});U.view='wait'}
   else if(a==='create'||a==='create-open'){await c.createGame({name:myName(),title:myTitle(),deck:deck.dice,terrain:U.terrain,open:a==='create-open'});U.view='wait'}
   else if(a==='join-table'){await c.joinGame({code:String(el.dataset.code||''),name:myName(),title:myTitle(),deck:deck.dice});U.view='wait'}
   else{const code=U.code.trim().toUpperCase();if(code.length!==6)throw new Error('Le code contient 6 caractères.');await c.joinGame({code,name:myName(),title:myTitle(),deck:deck.dice});U.view='wait'}}
  else if(a==='cancel-wait'){core&&core.leave();U.view='home'}
  else if(a==='copy'){try{await navigator.clipboard.writeText(core.S.code);bridge.toast('Code copié')}catch(e){bridge.toast('Code : '+core.S.code)}}
  else if(a==='trade-create'||a==='trade-join'){U.busy=true;draw();const c=await ensureCore(),inv=bridge.getProfile().inventory;
   if(a==='trade-create')await c.tradeCreate({name:myName(),inventory:inv});else{const code=U.tcode.trim().toUpperCase();if(code.length!==6)throw new Error('Le code contient 6 caractères.');await c.tradeJoin({code,name:myName(),inventory:inv})}
   U.view='trade'}
  else if(a==='trade-home'||a==='trade-cancel'){if(a==='trade-cancel')await core.tradeCancel().catch(()=>{});core.tradeStop();U.view='home'}
  else if(a==='add'){const id=Number(el.dataset.id),T=core.T,mine=(T.row[core.mySide()+'_offer']||[]).concat([id]);await core.setOffer(mine)}
  else if(a==='rm'){const T=core.T,mine=(T.row[core.mySide()+'_offer']||[]).filter((_,k)=>k!==Number(el.dataset.k));await core.setOffer(mine)}
  else if(a==='confirm'){const T=core.T,flag=!T.row[core.mySide()+'_ok'];await core.confirm(flag);await maybeApplyTrade()}
 }catch(e){U.err=e.message||String(e)}
 U.busy=false;draw()}
function mount(container,b){bridge=b;host=container;U.view=core&&core.T.id&&core.T.row&&core.T.row.status==='open'?'trade':core&&core.S.gameId&&!core.S.started&&core.S.status==='waiting'?'wait':'home';
 if(!container.__pvp){container.__pvp=true;
  container.addEventListener('click',e=>{const el=e.target.closest('[data-pvp]');if(el)act(el.dataset.pvp,el)});
  container.addEventListener('input',e=>{if(e.target.id==='pvp-code'){U.code=e.target.value.toUpperCase()}else if(e.target.id==='pvp-tcode'){U.tcode=e.target.value.toUpperCase()}else if(e.target.id==='pvp-name'){saveName(e.target.value)}});
  container.addEventListener('change',e=>{if(e.target.id==='pvp-team-mode'){U.t2=e.target.value;draw();return}if(e.target.id==='pvp-deck')U.deck=e.target.value;if(e.target.id==='pvp-terrain')U.terrain=e.target.value})}
 draw();ensureCore().then(()=>{if(core.T.row)maybeApplyTrade()}).catch(()=>{});watchTables()}
/* barre d'état pendant un duel en ligne */
function updateHud(){if(typeof document==='undefined')return;if(!hud){hud=document.createElement('div');hud.id='pvp-hud';hud.hidden=true;document.body.append(hud);
  hud.addEventListener('click',e=>{const a=e.target.closest('[data-hud]');if(!a)return;if(a.dataset.hud==='resign'){if(confirm('Abandonner la partie ? Ton adversaire sera déclaré vainqueur.'))core.resign()}else if(a.dataset.hud==='quit'){core.leave();hud.hidden=true;bridge.toMenu()}})}
 const S=core.S,inMenu=document.body.classList.contains('portal-open');if(inMenu&&S.started&&S.ended)core.leave();/* v254 — retour au menu après la partie : on quitte proprement la session en ligne */
 const on=S.started&&root.hackeniaGame&&root.hackeniaGame.isOnline&&root.hackeniaGame.isOnline();hud.hidden=!on||inMenu;if(hud.hidden)return;core.idleCheck();
 const camp=(S.camp??S.seat)===0?'🟢 Vert':'🟠 Orange';
 /* v479 — bandeau rangé dans la ligne du terrain, sous le plateau : il ne couvre plus les scores ni les boutons */const tt=document.getElementById('terrain-tools');if(tt&&hud.parentNode!==tt)tt.append(hud);hud.title=(S.team2?'2 contre 2':'En ligne')+' · contre '+(S.opponent||'…')+(titleText(S.opponentTitle)?' « '+titleText(S.opponentTitle)+' »':'')+' · tu es '+camp;
 const foeT=titleText(S.opponentTitle)?[titleText(S.opponentTitle)]:(S.foeTitles||[]).map(f=>titleText(f.title)).filter(Boolean);
 hud.innerHTML='<span class="pvp-hud-who"><span class="pvp-hud-line">🌐 '+(S.status==='draw'?'Match nul · ':S.team2?'2v2 · ':'')+'<b>'+esc(S.opponent||'…')+'</b> · '+camp.split(' ')[0]+'</span>'+(foeT.length?'<span class="pvp-foe-title">'+foeT.map(esc).join(' · ')+'</span>':'')+'</span>'+(S.idleLeft!==null&&S.idleLeft<=45&&!S.ended?'<span class="pvp-hud-idle">⏳ '+S.idleLeft+' s pour jouer</span>':'')+(S.error?'<span class="pvp-hud-err">'+esc(S.error)+'</span>':'')+(S.ended||S.status==='desync'?'<button data-hud="quit">Quitter</button>':'<button data-hud="resign">Abandonner</button>')}
root.HackeniaPVP={mount,updateHud,createCore,sanitizeDeck,raritiesMatch,rarityCounts,applyTrade};
if(typeof module!=='undefined'&&module.exports)module.exports={createCore,sanitizeDeck,raritiesMatch,rarityCounts,applyTrade,KEEP_ONE};
})(typeof window!=='undefined'?window:globalThis);
