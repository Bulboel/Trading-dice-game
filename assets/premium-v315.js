/* v315 — Pack Sage : bague de sage, ouverture des boubourses par 100, recyclage automatique des doublons (favoris protégés),
   1 000 Bubulles, jeu sans publicité. L'état est dans le profil (profile.premium) ; l'attribution peut aussi venir de l'administrateur
   (table premium_grants, voir online/sql/07-premium.sql). Le paiement réel passe par un fournisseur branchable (HackeniaPremium.billing). */
(function(root){'use strict';
const GOLD=1000,PRICE_GOLD=7500,RING='bague-de-sage';/* prix en Bubulles (1 000 sont rendues à l’activation) ; l’achat en argent réel n’apparaît que si un fournisseur de paiement est branché (billing) */
const BENEFITS=['Bague de sage (objet porté) : tous vos dés bonus dès le début de chaque duel contre un adversaire du jeu','Ouverture des boubourses par 100 (900 Bubulles)','Recyclage automatique des doublons : trois exemplaires gardés au minimum, favoris ♥ épargnés','1 000 Bubulles rendues dès l’activation','Jeu sans publicité'];
/* Un pack venu du serveur (attribution ou achat) n'est actif que si le serveur l'a confirmé récemment : modifier ou importer un fichier de sauvegarde ne suffit donc pas.
   Seul le pack acquis avec des Bubulles dans le jeu est valable sans serveur (il ne coûte que des Bubulles, déjà modifiables localement). */
const OK_KEY='hackenia-premium-ok',GRACE=14*864e5;let okMem=0;
const lsGet=()=>{try{return +root.localStorage.getItem(OK_KEY)||0}catch{return okMem}};
const confirm=(ts=Date.now())=>{okMem=ts;try{root.localStorage.setItem(OK_KEY,String(ts))}catch{}},unconfirm=()=>{okMem=0;try{root.localStorage.removeItem(OK_KEY)}catch{}};
const confirmed=()=>{const t=Math.max(okMem,lsGet());return t>0&&Date.now()-t<GRACE};
/* v448 — plus de Pack Sage automatique : seuls l’achat en Bubulles et l’attribution par l’administrateur (confirmée par le serveur) comptent */const active=p=>!!p?.premium?.sage&&(p.premium.source==='bubulles'||confirmed()),adsFree=p=>!!p?.premium?.noAds&&active(p);
/* Active le pack sur un profil (renvoie un nouveau profil). Les 1 000 Bubulles ne sont versées qu'une fois. */
function activate(profile,source='purchase'){const next=structuredClone(profile),prem=next.premium||{};const first=!prem.goldPaid;
 next.premium={...prem,sage:true,noAds:true,goldPaid:true,source:prem.source||source,since:prem.since||new Date().toISOString()};
 if(first)next.gold=(Number.isSafeInteger(next.gold)?next.gold:0)+GOLD;
 if(!next.equipped)next.equipped=RING;return next}
const toggleFavorite=(profile,id)=>{const next=structuredClone(profile);next.favorites={...(next.favorites||{})};if(next.favorites[id])delete next.favorites[id];else next.favorites[id]=1;return next};
const isFavorite=(profile,id)=>!!profile?.favorites?.[id];
const api={PRICE_GOLD,GOLD,confirm,unconfirm,confirmed,RING,BENEFITS,active,adsFree,activate,toggleFavorite,isFavorite,billing:null};root.HackeniaPremium=api;if(typeof module!=='undefined')module.exports=api;
/* ——— Espace administrateur : liste des joueurs et attribution du pack ——— */
if(typeof document==='undefined')return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let rows=null,q='';
/* v449 — Bubulles offertes : 100 à chaque appui, autant de fois que voulu (online/sql/15-bubulles.sql). Le joueur les reçoit à sa prochaine connexion. */
const sent={},goldMsg=g=>'✓ '+g.n.toLocaleString('fr-FR')+' Bubulles envoyées pendant cette visite'+(g.pending!=null?' · en attente chez le joueur : '+g.pending.toLocaleString('fr-FR'):'')+'. Il les recevra à sa prochaine ouverture du jeu.';
async function renderPlayers(host){host=host||document.getElementById('portal-content');host.innerHTML='<p class="sb-hint">Chargement des joueurs…</p>';
 try{const sb=root.HackeniaSubmit.adminClient(),{data,error}=await sb.rpc('admin_list_players');if(error)throw error;rows=data||[]}catch(e){host.innerHTML='<div class="sb-card"><p>Impossible de charger les joueurs ('+esc(e?.message||e)+'). Le fichier online/sql/07-premium.sql a-t-il été exécuté ?</p><button type="button" data-a="back">Retour</button></div>';host.querySelector('[data-a=back]').onclick=()=>root.HackeniaSubmit.renderAdmin(host);return}
 draw(host)}
function draw(host){const list=rows.filter(r=>!q||(r.user_id+JSON.stringify(r.summary||{})).toLowerCase().includes(q.toLowerCase()));
 host.innerHTML=`<div class="portal-title"><div><h2>Joueurs</h2><p>${rows.length} joueur${rows.length>1?'s':''} · ${rows.filter(r=>r.sage).length} avec le Pack Sage.</p></div><div class="sb-actions"><button type="button" data-a="back">← Validation</button></div></div>
 <label class="search">Rechercher<input id="pl-q" type="search" value="${esc(q)}" placeholder="Nom du héros, pseudo, identifiant…"></label>
 <div class="sb-admin-list">${list.map(r=>{const s=r.summary||{};return `<article class="sb-card" data-id="${esc(r.user_id)}"><div>${s.hero||s.pseudo?`<b class="sb-player-name">${esc(s.hero||s.pseudo)}</b>${s.hero&&s.pseudo&&s.pseudo!==s.hero?' <small>('+esc(s.pseudo)+')</small>':''} · `:'<i>Nom inconnu (ancienne sauvegarde)</i> · '}<small>${esc(String(r.user_id).slice(0,8))}</small> · niveau ${s.level||1} · ${s.kinds||0} dés différents · ${s.gold||0} Bubulles<br><small>Dernière sauvegarde : ${r.updated_at?new Date(r.updated_at).toLocaleString('fr-FR'):'—'}${r.sage?' · Pack Sage actif ('+esc(r.source||'admin')+')':''}</small></div><div class="sb-actions pl-actions"><button type="button" data-a="gold">🫧 +100 Bubulles</button><button type="button" data-a="grant" data-on="${r.sage?0:1}">${r.sage?'Retirer le Pack Sage':'Attribuer le Pack Sage'}</button>${testerDice().length?`<span class="pl-die"><select data-a="die-pick" aria-label="Dé testeur à offrir">${testerDice().map(([i,d])=>`<option value="${i}">${esc(d.cn)}</option>`).join('')}</select><button type="button" data-a="die">🎲 Offrir ce dé</button></span>`:''}</div>${sent[r.user_id]?`<p class="pl-status sb-hint">${goldMsg(sent[r.user_id])}</p>`:''}</article>`}).join('')||'<p class="sb-hint">Aucun joueur.</p>'}</div>`;
 host.querySelector('[data-a=back]').onclick=()=>root.HackeniaSubmit.renderAdmin(host);wireDice(host);
 const qi=host.querySelector('#pl-q');qi.oninput=()=>{q=qi.value;const pos=qi.selectionStart;draw(host);const n=host.querySelector('#pl-q');n.focus();n.setSelectionRange(pos,pos)};
 /* v339 — confirmation en deux temps dans la page (confirm() peut être bloqué dans l'application Android) et résultat toujours affiché */
 host.querySelectorAll('[data-a=gold]').forEach(b=>b.onclick=async()=>{const card=b.closest('[data-id]'),id=card.dataset.id;
  let msg=card.querySelector('.pl-status');if(!msg){msg=document.createElement('p');msg.className='pl-status sb-hint';card.append(msg)}
  b.disabled=true;msg.textContent='Envoi de 100 Bubulles…';
  try{const {data,error}=await root.HackeniaSubmit.adminClient().rpc('admin_give_gold',{p_user:id,p_amount:100});if(error)throw error;
   const g=sent[id]||(sent[id]={n:0,pending:null});g.n+=100;g.pending=Number.isSafeInteger(data)?data:null;msg.textContent=goldMsg(g)}
  catch(e){msg.textContent='Erreur : '+(e?.message||e)+(/function|relation/.test(String(e?.message||e))?' — le fichier online/sql/15-bubulles.sql a-t-il été exécuté ?':'')}
  finally{b.disabled=false}});
 host.querySelectorAll('[data-a=grant]').forEach(b=>b.onclick=async()=>{const card=b.closest('[data-id]'),id=card.dataset.id,on=b.dataset.on==='1';
  let msg=card.querySelector('.pl-status');if(!msg){msg=document.createElement('p');msg.className='pl-status sb-hint';card.append(msg)}
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent=on?'Confirmer l’attribution ?':'Confirmer le retrait ?';msg.textContent='Touchez à nouveau pour confirmer.';setTimeout(()=>{if(b.isConnected&&b.dataset.armed==='1'){b.dataset.armed='';b.textContent=on?'Attribuer le Pack Sage':'Retirer le Pack Sage';msg.textContent=''}},6000);return}
  b.dataset.armed='';b.disabled=true;msg.textContent='Envoi au serveur…';
  try{const {error}=await root.HackeniaSubmit.adminClient().rpc('admin_set_premium',{p_user:id,p_on:on});if(error)throw error}
  catch(e){b.disabled=false;b.textContent=on?'Attribuer le Pack Sage':'Retirer le Pack Sage';msg.textContent='Erreur : '+(e?.message||e)+(String(e?.message||e).includes('function')?' — le fichier online/sql/07-premium.sql a-t-il été exécuté ?':'');return}
  const r=rows.find(x=>x.user_id===id);if(r){r.sage=on;r.source=on?'admin':null}draw(host);
  const card2=host.querySelector(`[data-id="${CSS.escape(id)}"]`);if(card2){const m=document.createElement('p');m.className='pl-status sb-hint';m.textContent=on?'✓ Pack Sage attribué. Il s’activera chez le joueur à sa prochaine connexion.':'✓ Pack Sage retiré.';card2.append(m)}})}
/* v519 — dés des testeurs offerts par l'administrateur (online/sql/18-des-testeurs.sql) : le joueur les reçoit à sa prochaine ouverture du jeu */
function testerDice(){return (root.hackeniaGame?.monsters||[]).map((d,i)=>[i,d]).filter(([,d])=>d.tester)}
function wireDice(host){host.querySelectorAll('[data-a=die]').forEach(b=>b.onclick=async()=>{const card=b.closest('[data-id]'),id=card.dataset.id,sel=card.querySelector('[data-a=die-pick]'),die=+sel.value,name=sel.selectedOptions[0]?.textContent||'';
  let msg=card.querySelector('.pl-status');if(!msg){msg=document.createElement('p');msg.className='pl-status sb-hint';card.append(msg)}
  if(b.dataset.armed!==String(die)){b.dataset.armed=String(die);b.textContent='Confirmer : offrir '+name+' ?';msg.textContent='Touchez à nouveau pour confirmer.';setTimeout(()=>{if(b.isConnected&&b.dataset.armed===String(die)){b.dataset.armed='';b.textContent='🎲 Offrir ce dé';msg.textContent=''}},6000);return}
  b.dataset.armed='';b.disabled=true;b.textContent='🎲 Offrir ce dé';msg.textContent='Envoi au serveur…';
  try{const {data,error}=await root.HackeniaSubmit.adminClient().rpc('admin_give_die',{p_user:id,p_die:die});if(error)throw error;msg.textContent='✓ '+name+' offert'+(Number.isSafeInteger(data)?' · dés en attente chez le joueur : '+data:'')+'. Il le recevra à sa prochaine ouverture du jeu.'}
  catch(e){msg.textContent='Erreur : '+(e?.message||e)+(/function|relation/.test(String(e?.message||e))?' — le fichier online/sql/18-des-testeurs.sql a-t-il été exécuté ?':'')}
  finally{b.disabled=false}})}
api.renderPlayers=renderPlayers;
})(typeof window==='undefined'?globalThis:window);
