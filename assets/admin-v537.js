/* v537 — Espace administrateur, entièrement repensé (ouvrir le jeu avec #admin).
   Un seul écran à onglets : Tableau de bord (à traiter, statistiques), Joueurs (recherche, tri, filtres, fiche détaillée et actions),
   Avis, Dés proposés, Contes de la Taverne, Outils.
   Sécurité : toutes les données passent par des fonctions du serveur qui vérifient is_hackenia_admin() (online/sql/03, 07, 15, 18, 20).
   Ouvrir cette page ne suffit pas : sans le compte administrateur (email + mot de passe), le serveur refuse tout.
   Les actions importantes demandent une confirmation en deux temps dans la page (confirm() peut être bloqué dans l'application Android). */
(function(root){'use strict';
if(typeof document==='undefined')return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const I=(n,c)=>root.HackeniaIcon?.(n,c)||'';
const nf=n=>(+n||0).toLocaleString('fr-FR'),pct=(a,b)=>b?Math.round(a*100/b)+' %':'—';
const client=()=>root.HackeniaSubmit.adminClient();
const host=()=>document.getElementById('portal-content');
const A={tab:'home',stats:null,players:null,playersLegacy:false,fb:null,q:'',sort:'recent',filter:'real',limit:50,open:null,fbFilter:'new',email:''};
const TABS=[['home','chart','Tableau de bord'],['players','users','Joueurs'],['feedback','chat','Avis'],['dice','die','Dés proposés'],['tales','scroll','Contes'],['errors','bug','Erreurs'],['tools','gear','Outils']];
const HIDE={moi:'Moi',test:'Test',robot:'Robot',vide:'Compte vide',autre:'Autre'};
const KINDS={avis:['chat','Avis'],idee:['bulb','Idée'],bug:['bug','Bug'],autre:['mail','Autre']};
const FUNNEL={profil:'Profil créé (jeu lancé)',heros:'Héros créé',boutique:'Premiers dés achetés',parcours:'Parcours débutant terminé',partie1:'1re partie jouée',victoire1:'1re victoire',parties5:'5 parties jouées',parties20:'20 parties jouées',parties100:'100 parties jouées',histoire1:'Histoire : 1re partie finie',histoire10:'Histoire : 10 parties finies',histoire50:'Histoire : 50 parties finies'};
function ago(d){if(!d)return '—';const s=(Date.now()-new Date(d))/1000;if(s<90)return 'à l’instant';if(s<3600)return 'il y a '+Math.round(s/60)+' min';if(s<86400)return 'il y a '+Math.round(s/3600)+' h';if(s<86400*30)return 'il y a '+Math.round(s/86400)+' j';return new Date(d).toLocaleDateString('fr-FR')}
const date=d=>d?new Date(d).toLocaleString('fr-FR',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
async function rpc(name,args){const {data,error}=await client().rpc(name,args);if(error)throw new Error(error.message||String(error));return data}
const missing=e=>/function|relation|schema cache/i.test(String(e?.message||e));
const help=(e,file)=>esc(e?.message||e)+(missing(e)?` — exécutez <code>${file}</code> dans Supabase (SQL Editor).`:'');
/* Confirmation en deux temps : premier appui = demande, second appui (dans les 5 s) = action. */
function arm(btn,ask,fn){btn.addEventListener('click',async()=>{if(btn.disabled)return;if(btn.dataset.armed!=='1'){btn.dataset.armed='1';btn.dataset.label=btn.innerHTML;btn.classList.add('armed');btn.innerHTML=esc(ask);
  setTimeout(()=>{if(btn.isConnected&&btn.dataset.armed==='1'){btn.dataset.armed='';btn.classList.remove('armed');btn.innerHTML=btn.dataset.label}},5000);return}
 btn.dataset.armed='';btn.classList.remove('armed');btn.innerHTML=btn.dataset.label;btn.disabled=true;try{await fn()}finally{if(btn.isConnected)btn.disabled=false}})}
function msg(el,text,ok=true){if(!el)return;el.className='adm-msg '+(ok?'ok':'ko');el.innerHTML=text}

/* ——— Connexion ——— */
async function render(tab){const h=host();if(!h)return;if(tab)A.tab=tab;h.innerHTML='<p class="adm-loading">Chargement de l’administration…</p>';
 try{await root.HackeniaOnline.getClient()}catch(e){h.innerHTML=`<div class="adm-card adm-center">${I('offline','adm-big')}<h2>Service en ligne inaccessible</h2><p>${esc(e?.message||e)}</p></div>`;return}
 const sb=client(),{data:{session}}=await sb.auth.getSession();
 if(!session||session.user.is_anonymous){login(h);return}
 let ok=false;try{ok=!!(await rpc('is_hackenia_admin'))}catch{}
 if(!ok){h.innerHTML=`<div class="adm-card adm-center">${I('lock','adm-big')}<h2>Accès refusé</h2><p>Ce compte n’est pas administrateur.</p><button type="button" class="adm-btn" data-adm="logout">${I('logout')}<span>Se déconnecter</span></button></div>`;
  h.querySelector('[data-adm=logout]').onclick=async()=>{await sb.auth.signOut();render()};return}
 A.email=session.user.email||'';shell(h)}
let loginMsg='';
function login(h){h.innerHTML=`<form class="adm-card adm-login">${I('shield','adm-big')}<h2>Administration</h2><p class="adm-muted">Réservé à l’administrateur du jeu.</p>
 <label>Email<input name="email" type="email" autocomplete="username" required></label><label>Mot de passe<input name="password" type="password" autocomplete="current-password" required></label>
 <button class="adm-btn primary">${I('lock')}<span>Se connecter</span></button><p class="adm-msg ko">${esc(loginMsg)}</p></form>`;
 h.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.target),b=e.target.querySelector('button');b.disabled=true;
  const {error}=await client().auth.signInWithPassword({email:fd.get('email'),password:fd.get('password')});loginMsg=error?'Connexion refusée : '+error.message:'';render()})}

/* ——— Cadre à onglets ——— */
function badges(){const S=A.stats||{};return {feedback:S.feedback_new||0,dice:S.submissions_pending||0,errors:A.errs?A.errs.length:0}}
function shell(h){const b=badges();
 h.innerHTML=`<section class="adm"><header class="adm-head"><div class="adm-brand">${I('shield')}<div><h2>Administration</h2><p>${esc(A.email)}</p></div></div>
 <div class="adm-head-actions"><button type="button" class="adm-btn ghost" data-adm="refresh" title="Actualiser">${I('refresh')}<span>Actualiser</span></button><button type="button" class="adm-btn ghost" data-adm="logout" title="Se déconnecter">${I('logout')}<span>Déconnexion</span></button></div></header>
 <nav class="adm-nav" role="tablist" aria-label="Sections">${TABS.map(([k,i,n])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${A.tab===k}">${I(i)}<span>${n}</span>${b[k]?`<b class="adm-badge">${b[k]}</b>`:''}</button>`).join('')}</nav>
 <div class="adm-body" id="adm-body"></div></section>`;
 h.querySelector('[data-adm=logout]').onclick=async()=>{await client().auth.signOut();Object.assign(A,{stats:null,players:null,fb:null});render()};
 h.querySelector('[data-adm=refresh]').onclick=()=>{Object.assign(A,{stats:null,players:null,fb:null});show(A.tab,true)};
 h.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>show(t.dataset.tab));
 show(A.tab);if(!A.stats)loadStats().then(updateBadges).catch(()=>{})}
function updateBadges(){const b=badges();document.querySelectorAll('.adm-nav [data-tab]').forEach(t=>{t.querySelector('.adm-badge')?.remove();const n=b[t.dataset.tab];if(n)t.insertAdjacentHTML('beforeend',`<b class="adm-badge">${n}</b>`)})}
function body(){return document.getElementById('adm-body')}
async function show(tab,force){A.tab=tab;document.querySelectorAll('.adm-nav [data-tab]').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.tab===tab)));
 const el=body();if(!el)return;el.innerHTML='<p class="adm-loading">Chargement…</p>';
 try{if(tab==='home')await home(el);else if(tab==='players')await players(el);else if(tab==='feedback')await feedback(el);
  else if(tab==='dice')await root.HackeniaSubmit.renderSubmissions(el,true);else if(tab==='tales')await root.HackeniaTales?.renderAdmin(el);else if(tab==='errors')await errors(el);else tools(el)}
 catch(e){el.innerHTML=`<div class="adm-card">${I('warning')} ${help(e,'online/sql/20-administration.sql')}</div>`}}
async function loadStats(){A.stats=await rpc('admin_stats',{p_days:30});return A.stats}

/* ——— Tableau de bord ——— */
async function home(el){const S=A.stats||await loadStats();updateBadges();if(!A.errs)loadErrors().then(updateBadges).catch(()=>{});const F=S.funnel||[],base=F[0]?.n||0,max=Math.max(1,...(S.daily||[]).map(d=>d.new));
 const todo=(icon,n,label,tab,none)=>`<button type="button" class="adm-todo${n?' hot':''}" data-go="${tab}">${I(icon)}<b>${nf(n)}</b><span>${n?label:none}</span></button>`;
 const tile=(label,v,sub)=>`<div class="adm-tile"><b>${nf(v)}</b><span>${label}</span>${sub?`<small>${sub}</small>`:''}</div>`;
 const bar=(name,n,extra='')=>`<li><span class="adm-fn">${esc(name)}</span><span class="adm-bar"><i style="width:${base&&n?Math.max(1,n*100/base):0}%"></i></span><span class="adm-num">${nf(n)} · ${pct(n,base)}${extra}</span></li>`;
 el.innerHTML=`<div class="adm-todos">${todo('chat',S.feedback_new,'avis à lire','feedback','Aucun avis à lire')}${todo('die',S.submissions_pending,'dés à valider','dice','Aucun dé à valider')}${todo('eyeoff',S.hidden,'comptes masqués','players','Aucun compte masqué')}</div>
 <div class="adm-tiles">${tile('joueurs',S.players,'hors comptes masqués')}${tile('nouveaux sur 7 jours',S.new?.week,nf(S.new?.day)+' en 24 h · '+nf(S.new?.month)+' sur 30 j')}${tile('actifs sur 7 jours',S.active?.week,nf(S.active?.day)+' en 24 h · '+nf(S.active?.month)+' sur 30 j')}</div>
 <section class="adm-card"><h3>${I('refresh')} Reviennent-ils ?</h3><p class="adm-muted">Parmi les joueurs arrivés depuis au moins N jours, part de ceux qui ont encore joué N jours (ou plus) après leur arrivée. Repères : 30 % après 1 jour, 10 % après 7 jours.</p>
 <div class="adm-ret">${(S.retention||[]).map(r=>{const v=r.eligible?r.kept/r.eligible:0,good=r.days===1?.3:r.days===7?.1:.04;return `<div class="${r.eligible?(v>=good?'good':'low'):''}"><b>${pct(r.kept,r.eligible)}</b><span>après ${r.days} jour${r.days>1?'s':''}</span><small>${nf(r.kept)} / ${nf(r.eligible)}</small></div>`}).join('')}</div></section>
 <section class="adm-card"><h3>${I('target')} Où les joueurs s’arrêtent</h3><p class="adm-muted">Joueurs ayant atteint chaque étape. En rouge : la perte depuis l’étape précédente — la plus grosse est la priorité.</p>
 <ol class="adm-funnel">${(()=>{const worst=F.slice(1).reduce((w,f,i)=>{const p=F[i].n,d=p?(p-f.n)/p:0;return d>w.d?{d,k:f.key}:w},{d:0,k:''}).k;return F.map((f,i)=>{const p=i?F[i-1].n:f.n,d=i&&p?Math.round((p-f.n)*100/p):0;return bar(FUNNEL[f.key]||f.key,f.n,i&&d>0?` <em class="${f.key===worst?'worst':''}">−${d} %</em>`:'')}).join('')})()}</ol></section>
 <section class="adm-card"><h3>${I('book')} Avancée dans l’Histoire</h3><p class="adm-muted">Joueurs ayant fini au moins une partie de chaque chapitre.</p><ol class="adm-funnel">${(S.chapters||[]).map(c=>bar('Chapitre '+c.chapter,c.n)).join('')}</ol></section>
 <section class="adm-card"><h3>${I('users')} Nouveaux joueurs par jour</h3><div class="adm-daily" role="img" aria-label="Nouveaux joueurs par jour sur 30 jours">${(S.daily||[]).map(d=>`<span title="${esc(new Date(d.date+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))} : ${nf(d.new)}"><i style="height:${d.new*100/max}%"></i></span>`).join('')}</div>
 <p class="adm-axis"><span>${esc(S.daily?.[0]?new Date(S.daily[0].date+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'')}</span><span>aujourd’hui</span></p></section>
 <p class="adm-muted">Calculé à partir des sauvegardes en ligne (« actif » : la progression a changé), sans les comptes masqués ni les robots de test de Google Play. Données du ${esc(date(S.generated_at))}.</p>`;
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='players')A.filter='hidden';show(b.dataset.go)})}

/* ——— Joueurs ——— */
const me=()=>root.HackeniaCloud?.state?.uid||null;
async function loadPlayers(){try{A.players=await rpc('admin_players');A.playersLegacy=false}
 catch(e){if(!missing(e))throw e;const rows=await rpc('admin_list_players');A.players=(rows||[]).map(r=>({...r,sage_source:r.source,created_at:null,played:null,parts:r.summary?.story||0,chapter:0,hidden:null,pending_gold:0,feedback:0}));A.playersLegacy=true}
 return A.players}
const nameOf=r=>r.summary?.hero||r.summary?.pseudo||'';
const empty=r=>!nameOf(r)&&!(r.played>0)&&!(r.parts>0)&&!r.feedback&&!r.sage;
const SORTS={recent:['Dernière activité',(a,b)=>new Date(b.updated_at)-new Date(a.updated_at)],new:['Arrivée récente',(a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)],
 story:['Histoire',(a,b)=>(b.parts||0)-(a.parts||0)],played:['Parties jouées',(a,b)=>(b.played||0)-(a.played||0)],level:['Niveau',(a,b)=>(b.summary?.level||1)-(a.summary?.level||1)],
 gold:['Bubulles',(a,b)=>(b.summary?.gold||0)-(a.summary?.gold||0)],dice:['Collection',(a,b)=>(b.summary?.kinds||0)-(a.summary?.kinds||0)]};
const FILTERS={real:'Joueurs',active:'Actifs 7 j',fresh:'Nouveaux 7 j',sage:'Pack Sage',empty:'Comptes vides',hidden:'Masqués'};
function filtered(){const q=A.q.trim().toLowerCase(),wk=Date.now()-7*864e5;let L=A.players||[];
 L=L.filter(r=>{switch(A.filter){case 'hidden':return !!r.hidden;case 'empty':return !r.hidden&&empty(r);case 'sage':return !r.hidden&&r.sage;
  case 'active':return !r.hidden&&new Date(r.updated_at)>wk;case 'fresh':return !r.hidden&&r.created_at&&new Date(r.created_at)>wk;default:return !r.hidden&&!empty(r)}});
 if(q)L=L.filter(r=>(r.user_id+' '+nameOf(r)+' '+(r.summary?.pseudo||'')).toLowerCase().includes(q));
 return [...L].sort(SORTS[A.sort]?.[1]||SORTS.recent[1])}
async function players(el){if(!A.players)await loadPlayers();const all=A.players,count=k=>{const f=A.filter;A.filter=k;const q=A.q;A.q='';const n=filtered().length;A.filter=f;A.q=q;return n};
 el.innerHTML=`${A.playersLegacy?`<div class="adm-card adm-warn">${I('warning')} Liste simplifiée : exécutez <code>online/sql/20-administration.sql</code> dans Supabase pour les dates d’arrivée, la progression, le masquage et les filtres.</div>`:''}
 <div class="adm-toolbar"><label class="adm-search">${I('search')}<input type="search" id="adm-q" value="${esc(A.q)}" placeholder="Nom du héros, pseudo, identifiant…" aria-label="Rechercher un joueur"></label>
 <label class="adm-sort">Trier par <select id="adm-sort">${Object.entries(SORTS).map(([k,[n]])=>`<option value="${k}" ${A.sort===k?'selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="adm-chips" role="group" aria-label="Filtrer">${Object.entries(FILTERS).map(([k,n])=>`<button type="button" data-filter="${k}" aria-pressed="${A.filter===k}">${n} <small>${nf(count(k))}</small></button>`).join('')}</div>
 <div id="adm-plist"></div>`;
 const q=el.querySelector('#adm-q');q.oninput=()=>{A.q=q.value;A.limit=50;list(el)};
 el.querySelector('#adm-sort').onchange=e=>{A.sort=e.target.value;list(el)};
 el.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{A.filter=b.dataset.filter;A.limit=50;el.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));list(el)});
 list(el);void all}
function list(el){const box=el.querySelector('#adm-plist'),L=filtered(),mine=me(),wk=Date.now()-2*864e5;
 box.innerHTML=`<p class="adm-muted">${nf(L.length)} joueur${L.length>1?'s':''}${A.filter==='empty'?' · comptes sans héros, sans partie ni histoire (souvent des robots de test ou des téléchargements jamais lancés)':''}</p>
 <ul class="adm-players">${L.slice(0,A.limit).map(r=>{const s=r.summary||{},n=nameOf(r);return `<li class="adm-player${A.open===r.user_id?' open':''}" data-id="${esc(r.user_id)}">
  <button type="button" class="adm-prow" aria-expanded="${A.open===r.user_id}"><span class="adm-avatar">${n?esc(n[0].toUpperCase()):I('user')}</span>
  <span class="adm-pmain"><b>${n?esc(n):'<i>Sans nom</i>'}</b>${r.user_id===mine?'<em class="adm-tag me">Ce téléphone</em>':''}${r.sage?'<em class="adm-tag sage">Pack Sage</em>':''}${r.hidden?`<em class="adm-tag hid">${HIDE[r.hidden]||r.hidden}</em>`:''}${r.created_at&&new Date(r.created_at)>wk?'<em class="adm-tag new">Nouveau</em>':''}
  <small>niv. ${s.level||1} · ${r.played!=null?nf(r.played)+' parties · ':''}${r.parts?'histoire '+nf(r.parts)+(r.chapter?' (chap. '+r.chapter+')':''):'pas d’histoire'} · ${nf(s.kinds)} dés</small></span>
  <span class="adm-pago">${esc(ago(r.updated_at))}</span></button>${A.open===r.user_id?detail(r):''}</li>`}).join('')}</ul>
 ${L.length>A.limit?`<button type="button" class="adm-btn ghost adm-more">Afficher plus (${nf(L.length-A.limit)} restants)</button>`:''}${L.length?'':'<p class="adm-empty">Aucun joueur ici.</p>'}`;
 box.querySelector('.adm-more')?.addEventListener('click',()=>{A.limit+=100;list(el)});
 box.querySelectorAll('.adm-prow').forEach(b=>b.onclick=()=>{const id=b.closest('[data-id]').dataset.id;A.open=A.open===id?null:id;list(el)});
 const open=box.querySelector('.adm-player.open');if(open)wire(open,el)}
function testerDice(){return (root.hackeniaGame?.monsters||[]).map((d,i)=>[i,d]).filter(([,d])=>d.tester)}
function detail(r){const s=r.summary||{},fact=(k,v)=>`<div><dt>${k}</dt><dd>${v}</dd></div>`,T=testerDice();
 return `<div class="adm-detail"><dl class="adm-facts">${fact('Arrivée',r.created_at?esc(date(r.created_at)):'—')}${fact('Dernière activité',esc(date(r.updated_at)))}${fact('Niveau',nf(s.level||1))}${fact('Bubulles',nf(s.gold)+(r.pending_gold?` <small>(+${nf(r.pending_gold)} en attente)</small>`:''))}
 ${fact('Dés',nf(s.dice)+' <small>('+nf(s.kinds)+' différents)</small>')}${fact('Decks',nf(s.decks))}${r.played!=null?fact('Parties',nf(r.played)+(r.wins!=null?' <small>('+nf(r.wins)+' victoires)</small>':'')):''}${fact('Histoire',nf(r.parts)+' parties'+(r.chapter?' · chapitre '+r.chapter:''))}
 ${fact('Pack Sage',r.sage?'Oui <small>('+esc(r.sage_source==='purchase'?'acheté':r.sage_source==='bubulles'?'Bubulles':'offert')+')</small>':'Non')}${r.feedback?fact('Avis envoyés',nf(r.feedback)):''}${s.pseudo&&s.pseudo!==s.hero?fact('Pseudo en partie',esc(s.pseudo)):''}</dl>
 <p class="adm-id"><code>${esc(r.user_id)}</code> <button type="button" class="adm-btn mini ghost" data-act="copy">${I('copy')}<span>Copier</span></button></p>
 <div class="adm-actions"><div class="adm-act"><span>Offrir des Bubulles</span><select data-gold>${[100,500,1000,5000,10000].map(n=>`<option value="${n}">${nf(n)}</option>`).join('')}</select><button type="button" class="adm-btn" data-act="gold">${I('gift')}<span>Offrir</span></button></div>
 ${T.length?`<div class="adm-act"><span>Offrir un dé testeur</span><select data-die>${T.map(([i,d])=>`<option value="${i}">${esc(d.cn)}</option>`).join('')}</select><button type="button" class="adm-btn" data-act="die">${I('die')}<span>Offrir</span></button></div>`:''}
 <div class="adm-act"><span>Pack Sage</span><button type="button" class="adm-btn" data-act="sage">${I('ring')}<span>${r.sage?'Retirer':'Attribuer'}</span></button></div>
 ${A.playersLegacy?'':`<div class="adm-act"><span>${r.hidden?'Compte masqué ('+esc(HIDE[r.hidden]||r.hidden)+')':'Masquer de la liste et des statistiques'}</span>${r.hidden?`<button type="button" class="adm-btn" data-act="unhide">${I('eye')}<span>Réafficher</span></button>`:`<select data-reason>${Object.entries(HIDE).filter(([k])=>k!=='vide').map(([k,n])=>`<option value="${k}" ${r.user_id===me()&&k==='moi'?'selected':''}>${n}</option>`).join('')}</select><button type="button" class="adm-btn" data-act="hide">${I('eyeoff')}<span>Masquer</span></button>`}</div>`}</div>
 <p class="adm-msg" role="status"></p></div>`}
function wire(li,el){const id=li.dataset.id,r=A.players.find(x=>x.user_id===id),m=li.querySelector('.adm-msg'),$=s=>li.querySelector(s);
 $('[data-act=copy]').onclick=async()=>{try{await navigator.clipboard.writeText(id);msg(m,'Identifiant copié.')}catch{msg(m,'Copie impossible : sélectionnez l’identifiant à la main.',false)}};
 arm($('[data-act=gold]'),'Confirmer ?',async()=>{const n=+$('[data-gold]').value;try{const p=await rpc('admin_give_gold',{p_user:id,p_amount:n});r.pending_gold=Number.isSafeInteger(p)?p:(r.pending_gold||0)+n;msg(m,`✓ ${nf(n)} Bubulles offertes. En attente chez le joueur : ${nf(r.pending_gold)} (reçues à sa prochaine ouverture du jeu).`)}catch(e){msg(m,'Erreur : '+help(e,'online/sql/15-bubulles.sql'),false)}});
 const d=$('[data-act=die]');if(d)arm(d,'Confirmer ?',async()=>{const sel=$('[data-die]'),name=sel.selectedOptions[0]?.textContent||'';try{const p=await rpc('admin_give_die',{p_user:id,p_die:+sel.value});msg(m,`✓ ${esc(name)} offert${Number.isSafeInteger(p)?' · dés en attente : '+p:''}. Il le recevra à sa prochaine ouverture du jeu.`)}catch(e){msg(m,'Erreur : '+help(e,'online/sql/18-des-testeurs.sql'),false)}});
 arm($('[data-act=sage]'),r.sage?'Confirmer le retrait ?':'Confirmer l’attribution ?',async()=>{const on=!r.sage;try{await rpc('admin_set_premium',{p_user:id,p_on:on});r.sage=on;r.sage_source=on?'admin':null;list(el);msg(document.querySelector('.adm-player.open .adm-msg'),on?'✓ Pack Sage attribué : il s’activera à la prochaine ouverture du jeu.':'✓ Pack Sage retiré.')}catch(e){msg(m,'Erreur : '+help(e,'online/sql/07-premium.sql'),false)}});
 const hd=$('[data-act=hide]'),un=$('[data-act=unhide]');
 if(hd)arm(hd,'Confirmer ?',async()=>{const why=$('[data-reason]').value;try{await rpc('admin_hide_player',{p_user:id,p_reason:why});r.hidden=why;A.stats=null;A.open=null;list(el);loadStats().then(updateBadges).catch(()=>{})}catch(e){msg(m,'Erreur : '+help(e,'online/sql/20-administration.sql'),false)}});
 if(un)arm(un,'Confirmer ?',async()=>{try{await rpc('admin_hide_player',{p_user:id,p_reason:null});r.hidden=null;A.stats=null;list(el);loadStats().then(updateBadges).catch(()=>{})}catch(e){msg(m,'Erreur : '+help(e,'online/sql/20-administration.sql'),false)}})}

/* ——— Avis ——— */
const FST={new:'Nouveaux',read:'Lus',done:'Traités',all:'Tous'};
async function feedback(el){if(!A.fb)A.fb=await rpc('admin_list_feedback',{p_status:null})||[];const c={new:0,read:0,done:0,all:A.fb.length};A.fb.forEach(r=>c[r.status]++);
 const rows=A.fbFilter==='all'?A.fb:A.fb.filter(r=>r.status===A.fbFilter);
 const ctx=x=>{x=x||{};return [x.version&&'v'+String(x.version).replace(/^v/,''),x.platform==='web'?'web':x.platform?'appli '+x.platform:'',x.lang==='en'?'anglais':'',x.played!=null?x.played+' parties':'',+x.chapter?'chapitre '+x.chapter:'',x.dice!=null?x.dice+' dés':''].filter(Boolean).map(esc).join(' · ')};
 el.innerHTML=`<div class="adm-chips" role="group" aria-label="Filtrer les avis">${Object.entries(FST).map(([k,n])=>`<button type="button" data-f="${k}" aria-pressed="${A.fbFilter===k}">${n} <small>${c[k]}</small></button>`).join('')}</div>
 <ul class="adm-fb">${rows.map(r=>{const K=KINDS[r.kind]||KINDS.avis;return `<li class="adm-card adm-fbi ${esc(r.status)}" data-id="${r.id}"><p class="adm-fbh"><span class="adm-kind k-${esc(r.kind)}">${I(K[0])}${K[1]}</span>${r.mood?`<span class="adm-stars" aria-label="${r.mood} sur 5">${'★'.repeat(r.mood)}<i>${'★'.repeat(5-r.mood)}</i></span>`:''}<span class="adm-muted">${esc(ago(r.created_at))}</span></p>
  <p class="adm-fbt">${esc(r.message).replace(/\n/g,'<br>')}</p><p class="adm-muted">${r.player?`<button type="button" class="adm-link" data-player="${esc(r.user_id)}">${I('user')} ${esc(r.player)}</button> · `:''}${ctx(r.context)}</p>
  <div class="adm-row">${r.status!=='done'?`<button type="button" class="adm-btn primary" data-set="done">${I('check')}<span>Traité</span></button>`:''}${r.status==='new'?`<button type="button" class="adm-btn" data-set="read">${I('eye')}<span>Lu</span></button>`:''}${r.status!=='new'?`<button type="button" class="adm-btn ghost" data-set="new">${I('refresh')}<span>Remettre en nouveau</span></button>`:''}<button type="button" class="adm-btn ghost danger" data-set="delete">${I('trash')}<span>Supprimer</span></button></div></li>`}).join('')}</ul>${rows.length?'':'<p class="adm-empty">Aucun avis ici.</p>'}`;
 el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{A.fbFilter=b.dataset.f;feedback(el)});
 el.querySelectorAll('[data-player]').forEach(b=>b.onclick=()=>{A.q=b.dataset.player;A.filter='all';A.open=b.dataset.player;show('players')});
 el.querySelectorAll('[data-set]').forEach(b=>{const go=async()=>{const li=b.closest('[data-id]'),id=+li.dataset.id,st=b.dataset.set;
   try{await rpc('admin_set_feedback',{p_id:id,p_status:st});if(st==='delete')A.fb=A.fb.filter(r=>r.id!==id);else{const r=A.fb.find(x=>x.id===id);if(r)r.status=st}
    if(A.stats)A.stats.feedback_new=A.fb.filter(r=>r.status==='new').length;updateBadges();feedback(el)}catch(e){li.insertAdjacentHTML('beforeend',`<p class="adm-msg ko">Erreur : ${help(e,'online/sql/20-administration.sql')}</p>`)}};
  if(b.dataset.set==='delete')arm(b,'Supprimer définitivement ?',go);else b.onclick=go})}

/* ——— Erreurs (v539) : bugs rencontrés par les joueurs, regroupés ——— */
async function loadErrors(){try{A.errs=await rpc('admin_errors',{p_days:A.errDays||7})||[];A.errMissing=false}catch(e){if(!missing(e))throw e;A.errs=[];A.errMissing=true}return A.errs}
async function errors(el){if(!A.errs)await loadErrors();updateBadges();const E=A.errs,days=A.errDays||7;
 if(A.errMissing){el.innerHTML=`<div class="adm-card"><h3>${I('bug')} Relevé des erreurs</h3><p class="adm-muted">Pas encore activé : exécutez <code>online/sql/21-erreurs.sql</code> dans Supabase (SQL Editor), puis rechargez.</p></div>`;return}
 const scr={partie:'en partie',home:'accueil',shop:'boutique',story:'histoire',collection:'collection',decks:'decks',play:'jouer',quick:'partie rapide',pvp:'PVP',options:'options'};
 el.innerHTML=`<div class="adm-chips" role="group" aria-label="Période">${[1,7,30].map(d=>`<button type="button" data-days="${d}" aria-pressed="${days===d}">${d===1?'24 h':d+' jours'}</button>`).join('')}</div>
 <p class="adm-muted adm-errhelp">Les erreurs survenues chez les joueurs, regroupées : la plus fréquente en haut. « Corrigé » efface la ligne ; si elle revient, le bug n’est pas réglé.</p>
 <ul class="adm-fb adm-errs">${E.map((r,i)=>`<li class="adm-card adm-err" data-i="${i}"><p class="adm-fbh"><span class="adm-kind k-bug">${I('bug')}${nf(r.hits)} fois</span><span class="adm-muted">${nf(r.players)} joueur${r.players>1?'s':''} · ${esc(ago(r.last))}</span></p>
  <p class="adm-errm"><code>${esc(r.message)}</code></p><p class="adm-muted">${[r.source&&'<code>'+esc(r.source)+'</code>',(r.versions||[]).map(v=>'v'+esc(v)).join(', '),(r.platforms||[]).map(v=>v==='android'?'appli Android':'web').join(', '),(r.screens||[]).map(v=>esc(scr[v]||v)).join(', ')].filter(Boolean).join(' · ')}</p>
  ${r.stack?`<details><summary>Détail technique</summary><pre>${esc(r.stack)}</pre></details>`:''}
  <div class="adm-row"><button type="button" class="adm-btn" data-copy>${I('copy')}<span>Copier</span></button><button type="button" class="adm-btn primary" data-fixed>${I('check')}<span>Corrigé</span></button></div></li>`).join('')}</ul>
 ${E.length?`<div class="adm-row"><button type="button" class="adm-btn ghost danger" data-clearall>${I('trash')}<span>Tout effacer</span></button></div>`:`<p class="adm-empty">${I('check')} Aucune erreur sur la période. Tout roule !</p>`}`;
 el.querySelectorAll('[data-days]').forEach(b=>b.onclick=async()=>{A.errDays=+b.dataset.days;A.errs=null;await errors(el)});
 el.querySelectorAll('.adm-err').forEach(li=>{const r=E[+li.dataset.i];
  li.querySelector('[data-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(`${r.message}\n${r.source}\nversions : ${(r.versions||[]).join(', ')}\n${r.stack||''}`);li.querySelector('[data-copy] span').textContent='Copié'}catch{}};
  arm(li.querySelector('[data-fixed]'),'Effacer cette erreur ?',async()=>{try{await rpc('admin_clear_errors',{p_message:r.message,p_source:r.source||''});A.errs=A.errs.filter(x=>x!==r);await errors(el)}catch(e){li.insertAdjacentHTML('beforeend',`<p class="adm-msg ko">Erreur : ${help(e,'online/sql/21-erreurs.sql')}</p>`)}})});
 const all=el.querySelector('[data-clearall]');if(all)arm(all,'Effacer toutes les erreurs ?',async()=>{try{await rpc('admin_clear_errors',{p_message:null,p_source:null});A.errs=[];await errors(el)}catch(e){all.insertAdjacentHTML('afterend',`<p class="adm-msg ko">Erreur : ${help(e,'online/sql/21-erreurs.sql')}</p>`)}})}

/* ——— Outils ——— */
function tools(el){const mine=me();
 el.innerHTML=`<section class="adm-card"><h3>${I('user')} Ce téléphone</h3><p class="adm-muted">Vos propres parties de test faussent les statistiques. Masquez le compte de jeu de cet appareil : il restera visible dans le filtre « Masqués ».</p>
 ${mine?`<p class="adm-id"><code>${esc(mine)}</code></p><button type="button" class="adm-btn" data-tool="me">${I('eyeoff')}<span>C’est moi : masquer ce téléphone</span></button>`:'<p class="adm-muted"><i>Aucun compte de jeu sur cet appareil pour l’instant (la sauvegarde en ligne ne s’est pas encore connectée).</i></p>'}<p class="adm-msg" data-m="me"></p></section>
 <section class="adm-card"><h3>${I('robot')} Comptes vides</h3><p class="adm-muted">Masque d’un coup les comptes arrivés il y a plus d’un jour sans héros, sans partie, sans histoire ni avis : robots de test de Google Play (avant la version 0.6.76) et téléchargements jamais vraiment lancés. Réversible joueur par joueur.</p>
 <button type="button" class="adm-btn" data-tool="empty">${I('broom')}<span>Masquer les comptes vides</span></button><p class="adm-msg" data-m="empty"></p></section>
 <section class="adm-card"><h3>${I('map')} Carte de l’Histoire</h3><p class="adm-muted">Placer les points des parties sur la carte du mode Histoire.</p><button type="button" class="adm-btn" data-tool="map">${I('pin')}<span>Placer les points de l’Histoire</span></button></section>
 <section class="adm-card"><h3>${I('lock')} Sécurité</h3><ul class="adm-list"><li>Seul un compte inscrit dans la table <code>hackenia_admins</code> (dans Supabase) peut lire ou modifier ces données : le serveur vérifie chaque demande.</li>
 <li>Les joueurs n’ont aucun accès : ils peuvent ouvrir cette page, mais sans votre email et votre mot de passe le serveur refuse tout.</li><li>Gardez un mot de passe long et unique pour ce compte.</li></ul></section>`;
 const mb=el.querySelector('[data-tool=me]');if(mb)arm(mb,'Confirmer ?',async()=>{const m=el.querySelector('[data-m=me]');try{await rpc('admin_hide_player',{p_user:mine,p_reason:'moi'});const r=A.players?.find(x=>x.user_id===mine);if(r)r.hidden='moi';A.stats=null;msg(m,'✓ Ce téléphone est masqué de la liste et des statistiques.')}catch(e){msg(m,'Erreur : '+help(e,'online/sql/20-administration.sql'),false)}});
 arm(el.querySelector('[data-tool=empty]'),'Confirmer ?',async()=>{const m=el.querySelector('[data-m=empty]');try{const n=await rpc('admin_hide_empty',{p_days:1});A.players=null;A.stats=null;msg(m,`✓ ${nf(n)} compte${n>1?'s':''} vide${n>1?'s':''} masqué${n>1?'s':''}.`);loadStats().then(updateBadges).catch(()=>{})}catch(e){msg(m,'Erreur : '+help(e,'online/sql/20-administration.sql'),false)}});
 el.querySelector('[data-tool=map]').onclick=()=>{root.HackeniaStoryMap?.setEdit(true);root.HackeniaPortal?.open('story')}}

root.HackeniaAdmin={render,show,_state:A};
})(typeof window!=='undefined'?window:globalThis);
