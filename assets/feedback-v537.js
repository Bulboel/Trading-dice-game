/* v537 — « Ton avis » : le joueur envoie un message court (avis, idée, bug) à l'équipe, depuis le dé doré du menu principal.
   Le message part avec quelques repères pour comprendre le contexte (version, Android ou web, langue, nombre de parties,
   chapitre atteint), jamais avec le nom du joueur. Serveur : send_feedback() dans online/sql/20-stats-avis.sql.
   Une invitation discrète s'affiche une fois après 5 parties (puis une dernière fois après 25 si le joueur a dit « Plus tard »).
   Espace administrateur (#admin) : tableau de bord des statistiques (admin_stats, calculé depuis les sauvegardes en ligne
   existantes, sans aucune collecte en plus) et lecture des avis (admin_list_feedback, admin_set_feedback). */
(function(root){'use strict';
const DRAFT='hackenia-feedback-draft',ASKED='hackenia-feedback-asked';
const KINDS=[['avis','💬','Avis'],['idee','💡','Idée'],['bug','🐞','Bug'],['autre','✉️','Autre']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const store={get(k){try{return root.localStorage.getItem(k)}catch{return null}},set(k,v){try{v==null?root.localStorage.removeItem(k):root.localStorage.setItem(k,v)}catch{}}};
function played(p){const s=p?.matchStats||{};return (+s.wins||0)+(+s.losses||0)+(+s.draws||0)}
function storyInfo(p){const done=p?.story?.done||{};let parts=0,chapter=0;for(const [k,v] of Object.entries(done)){if(v!==true)continue;parts++;const m=/^c(\d+)p/.exec(k);if(m)chapter=Math.max(chapter,+m[1])}return {parts,chapter}}
/* Repères envoyés avec le message : uniquement des nombres et des réglages techniques. */
function context(){const p=root.HackeniaPortal?.profile?.()||{},st=storyInfo(p),C=root.Capacitor,b=root.document?.getElementById('portal-build');
 return {version:b?.dataset?.version||'',platform:C?.isNativePlatform?.()?(C.getPlatform?.()||'app'):'web',lang:root.HackeniaI18n?.lang||'fr',view:root.document?.body?.dataset?.portalView||'',
  played:played(p),wins:+(p.matchStats?.wins)||0,parts:st.parts,chapter:st.chapter,dice:Object.values(p.inventory||{}).filter(n=>n>0).length}}
async function send({kind,mood,message}){const text=String(message||'').trim();if(text.length<3)throw new Error('Votre message est trop court.');
 if(!root.HackeniaOnline?.session)throw new Error('Service en ligne indisponible.');
 const {sb}=await root.HackeniaOnline.session(),{data,error}=await sb.rpc('send_feedback',{p_kind:kind||'avis',p_mood:mood||null,p_message:text.slice(0,1000),p_context:context()});
 if(error)throw new Error(error.message||String(error));return data}
const api={open,send,context,KINDS,renderStats,renderFeedback,_test:{storyInfo,played,maybeInvite}};
root.HackeniaFeedback=api;if(typeof module!=='undefined')module.exports=api;
if(typeof document==='undefined')return;

/* ——— Fenêtre « Ton avis » ——— */
function readDraft(){try{return JSON.parse(store.get(DRAFT)||'{}')||{}}catch{return {}}}
function open(){document.getElementById('feedback-dialog')?.remove();const dr=readDraft();let kind=KINDS.some(k=>k[0]===dr.kind)?dr.kind:'avis',mood=+dr.mood||0;
 const d=document.createElement('dialog');d.id='feedback-dialog';d.setAttribute('aria-labelledby','fb-title');
 d.innerHTML=`<header><span class="fb-ico" aria-hidden="true">💬</span><h2 id="fb-title">Ton avis compte !</h2><button type="button" data-fb="close" aria-label="Fermer">✕</button></header>
 <form class="fb-body"><p class="fb-intro">Une idée, un bug, un coup de cœur ou un coup de gueule ? Je lis tous les messages : ils m’aident à améliorer Hackénia.</p>
 <div class="fb-kinds" role="radiogroup" aria-label="Type de message">${KINDS.map(([k,i,n])=>`<button type="button" role="radio" data-kind="${k}" aria-checked="${k===kind}"><span aria-hidden="true">${i}</span>${n}</button>`).join('')}</div>
 <div class="fb-mood" role="radiogroup" aria-label="Ta note du jeu"${kind==='avis'?'':' hidden'}><span>Ta note :</span>${[1,2,3,4,5].map(n=>`<button type="button" role="radio" data-mood="${n}" aria-checked="${n===mood}" aria-label="${n} sur 5">★</button>`).join('')}</div>
 <label class="fb-text"><span class="fb-label">Ton message</span><textarea name="message" rows="5" maxlength="1000" required placeholder="Écris ici…">${esc(dr.message||'')}</textarea><small class="fb-count"></small></label>
 <p class="fb-note">Envoyé avec la version du jeu et ton avancée (parties jouées, chapitre), sans ton nom. N’écris pas d’informations personnelles. Pour recevoir une réponse, écris plutôt à <a href="mailto:contact.hackenia.tdg@gmail.com">contact.hackenia.tdg@gmail.com</a>.</p>
 <p class="fb-msg" role="status"></p><div class="fb-actions"><button type="button" data-fb="close">Annuler</button><button type="submit" class="portal-primary">Envoyer</button></div></form>`;
 const ta=d.querySelector('textarea'),count=d.querySelector('.fb-count'),msg=d.querySelector('.fb-msg'),moodBox=d.querySelector('.fb-mood'),submit=d.querySelector('[type=submit]');
 const save=()=>store.set(DRAFT,JSON.stringify({kind,mood,message:ta.value}));const upd=()=>{count.textContent=ta.value.length+' / 1000'};upd();
 ta.addEventListener('input',()=>{upd();save()});
 d.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-fb="close"]')||t===d){d.close();return}
  const k=t.closest('[data-kind]');if(k){kind=k.dataset.kind;d.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-checked',String(b===k)));moodBox.hidden=kind!=='avis';save();return}
  const m=t.closest('[data-mood]');if(m){mood=+m.dataset.mood;d.querySelectorAll('[data-mood]').forEach(b=>b.setAttribute('aria-checked',String(+b.dataset.mood<=mood)));save()}});
 d.querySelectorAll('[data-mood]').forEach(b=>b.setAttribute('aria-checked',String(+b.dataset.mood<=mood)));
 d.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();if(submit.disabled)return;msg.className='fb-msg';
  if(ta.value.trim().length<3){msg.textContent='Écris au moins quelques mots.';ta.focus();return}
  if(root.navigator&&root.navigator.onLine===false){msg.classList.add('ko');msg.textContent='Pas de connexion : ton message est gardé, réessaie dès que tu as du réseau.';return}
  submit.disabled=true;msg.textContent='Envoi…';
  try{await send({kind,mood:kind==='avis'?mood:0,message:ta.value});store.set(DRAFT,null);store.set(ASKED,'sent');
   d.querySelector('.fb-body').innerHTML='<p class="fb-thanks">💛 Merci ! Ton message est bien arrivé.</p><div class="fb-actions"><button type="button" class="portal-primary" data-fb="close">Fermer</button></div>';root.HackeniaI18n?.apply?.(d)}
  catch(err){msg.classList.add('ko');msg.textContent='Envoi impossible : '+(err?.message||err)+' Ton message est gardé.';submit.disabled=false}});
 d.addEventListener('close',()=>d.remove());document.body.append(d);root.HackeniaI18n?.apply?.(d);d.showModal();if(!ta.value)setTimeout(()=>ta.focus(),60)}

/* ——— Invitation unique après quelques parties (jamais pendant une partie, un tutoriel ou une autre fenêtre) ——— */
function maybeInvite(p=root.HackeniaPortal?.profile?.(),doc=document){const asked=store.get(ASKED);if(asked==='sent'||asked==='25'||!p||['tuto','hero','shop','play'].includes(p.onb))return false;
 const n=played(p),step=asked==='5'?25:5;if(n<step)return false;
 if(!doc.body.classList.contains('portal-open')||doc.body.dataset.portalView!=='home'||doc.querySelector('dialog[open]')||root.HackeniaTutorial?.active)return false;
 store.set(ASKED,String(step));const d=doc.createElement('dialog');d.id='feedback-invite';d.setAttribute('aria-labelledby','fbi-title');
 d.innerHTML=`<h2 id="fbi-title">Tu t’amuses bien ?</h2><p>Tu as déjà joué ${n} parties ! Dis-moi en deux mots ce que tu aimes, ou ce qui te manque : ça m’aide énormément à faire grandir Hackénia.</p><div class="fb-actions"><button type="button" data-fbi="later">Plus tard</button><button type="button" class="portal-primary" data-fbi="go">Donner mon avis</button></div>`;
 d.addEventListener('click',e=>{const b=e.target.closest('[data-fbi]');if(!b&&e.target!==d)return;d.close();if(b?.dataset.fbi==='go')setTimeout(open,50)});
 d.addEventListener('close',()=>d.remove());doc.body.append(d);root.HackeniaI18n?.apply?.(d);d.showModal();return true}
setTimeout(()=>setInterval(()=>{try{maybeInvite()}catch{}},6000),60000);// jamais dans la première minute de la session

/* ——— Espace administrateur ——— */
const FUNNEL={profil:'Profil créé (jeu lancé)',heros:'Héros créé',boutique:'Premiers dés achetés',parcours:'Parcours débutant terminé',partie1:'1re partie jouée',victoire1:'1re victoire',parties5:'5 parties jouées',parties20:'20 parties jouées',parties100:'100 parties jouées',histoire1:'Histoire : 1re partie finie',histoire10:'Histoire : 10 parties finies',histoire50:'Histoire : 50 parties finies'};
const pct=(a,b)=>b?Math.round(a*100/b)+' %':'—',nf=n=>(+n||0).toLocaleString('fr-FR');
function adminHead(title,sub){return `<div class="portal-title"><div><h2>${title}</h2><p>${sub}</p></div><div class="sb-actions"><button type="button" data-a="back">← Validation</button></div></div>`}
function bindBack(host){host.querySelector('[data-a="back"]')?.addEventListener('click',()=>root.HackeniaSubmit?.renderAdmin(host))}
function adminError(host,title,e,file){host.innerHTML=adminHead(title,'')+`<div class="sb-card"><p>Impossible de charger (${esc(e?.message||e)}). Le fichier ${file} a-t-il été exécuté dans Supabase ?</p></div>`;bindBack(host)}
function statsHtml(S){const F=S.funnel||[],base=F[0]?.n||0,max=Math.max(1,...(S.daily||[]).map(d=>d.new));
 const tile=(label,v,sub)=>`<div class="st-tile"><b>${nf(v)}</b><span>${label}</span>${sub?`<small>${sub}</small>`:''}</div>`;
 return `<div class="st-tiles">${tile('joueurs au total',S.players)}${tile('nouveaux sur 7 jours',S.new?.week,nf(S.new?.day)+' en 24 h · '+nf(S.new?.month)+' sur 30 j')}${tile('actifs sur 7 jours',S.active?.week,nf(S.active?.day)+' en 24 h · '+nf(S.active?.month)+' sur 30 j')}</div>
 <section class="sb-card st-block"><h3>Reviennent-ils ?</h3><p class="sb-hint">Parmi les joueurs inscrits depuis au moins N jours, part de ceux qui ont encore joué N jours ou plus après leur arrivée.</p>
 <div class="st-ret">${(S.retention||[]).map(r=>`<div><b>${pct(r.kept,r.eligible)}</b><span>après ${r.days} jour${r.days>1?'s':''}</span><small>${nf(r.kept)} / ${nf(r.eligible)}</small></div>`).join('')}</div></section>
 <section class="sb-card st-block"><h3>Où les joueurs s’arrêtent</h3><p class="sb-hint">Nombre de joueurs ayant atteint chaque étape (part de tous les joueurs, et perte par rapport à l’étape précédente).</p>
 <ol class="st-funnel">${F.map((f,i)=>{const prev=i?F[i-1].n:f.n,drop=i&&prev?Math.round((prev-f.n)*100/prev):0;return `<li><span class="st-name">${esc(FUNNEL[f.key]||f.key)}</span><span class="st-bar"><i style="width:${base&&f.n?Math.max(1,f.n*100/base):0}%"></i></span><span class="st-num">${nf(f.n)} · ${pct(f.n,base)}${i&&drop>0?` <em>−${drop} %</em>`:''}</span></li>`}).join('')}</ol></section>
 <section class="sb-card st-block"><h3>Avancée dans l’Histoire</h3><p class="sb-hint">Joueurs ayant fini au moins une partie de chaque chapitre.</p>
 <ol class="st-funnel">${(S.chapters||[]).map(c=>`<li><span class="st-name">Chapitre ${c.chapter}</span><span class="st-bar"><i style="width:${base&&c.n?Math.max(1,c.n*100/base):0}%"></i></span><span class="st-num">${nf(c.n)} · ${pct(c.n,base)}</span></li>`).join('')}</ol></section>
 <section class="sb-card st-block"><h3>Nouveaux joueurs par jour</h3><div class="st-daily" role="img" aria-label="Nouveaux joueurs par jour">${(S.daily||[]).map(d=>`<span title="${esc(new Date(d.date+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))} : ${nf(d.new)}"><i style="height:${d.new*100/max}%"></i></span>`).join('')}</div>
 <p class="sb-hint st-axis"><span>${esc(S.daily?.[0]?new Date(S.daily[0].date+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'')}</span><span>aujourd’hui</span></p></section>
 <p class="sb-hint">Calculé à partir des sauvegardes en ligne : « actif » veut dire que la progression a changé. Les comptes sans sauvegarde en ligne (jamais connectés) ne sont pas comptés. Données du ${esc(new Date(S.generated_at||Date.now()).toLocaleString('fr-FR'))}.</p>`}
async function renderStats(host){host=host||document.getElementById('portal-content');host.innerHTML='<p class="sb-hint">Calcul des statistiques…</p>';let S;
 try{const {data,error}=await root.HackeniaSubmit.adminClient().rpc('admin_stats',{p_days:30});if(error)throw error;S=data||{}}catch(e){adminError(host,'Statistiques',e,'online/sql/20-stats-avis.sql');return}
 host.innerHTML=adminHead('Statistiques',nf(S.players)+' joueurs · '+nf(S.active?.week)+' actifs cette semaine')+`<div class="st-wrap">${statsHtml(S)}</div><p><button type="button" data-a="refresh">↻ Actualiser</button></p>`;
 bindBack(host);host.querySelector('[data-a="refresh"]').onclick=()=>renderStats(host)}
let fbFilter='new',fbRows=[];
const ST={new:'Nouveaux',read:'Lus',done:'Traités'};
async function renderFeedback(host){host=host||document.getElementById('portal-content');host.innerHTML='<p class="sb-hint">Chargement des avis…</p>';
 try{const {data,error}=await root.HackeniaSubmit.adminClient().rpc('admin_list_feedback',{p_status:null});if(error)throw error;fbRows=data||[]}catch(e){adminError(host,'Avis des joueurs',e,'online/sql/20-stats-avis.sql');return}
 drawFeedback(host)}
function drawFeedback(host){const counts={new:0,read:0,done:0};fbRows.forEach(r=>counts[r.status]=(counts[r.status]||0)+1);const rows=fbFilter==='all'?fbRows:fbRows.filter(r=>r.status===fbFilter);
 const ctx=c=>{c=c||{};return [c.version,c.platform==='web'?'web':c.platform?'appli '+c.platform:'',c.lang==='en'?'anglais':'',c.played!=null?c.played+' parties':'',+c.chapter?'chapitre '+c.chapter:'',c.dice!=null?c.dice+' dés':''].filter(Boolean).map(esc).join(' · ')};
 host.innerHTML=adminHead('Avis des joueurs',counts.new+' nouveau'+(counts.new>1?'x':'')+' · '+fbRows.length+' au total')+
 `<div class="sb-tabs">${[...Object.entries(ST),['all','Tous']].map(([k,n])=>`<button type="button" data-filter="${k}" aria-pressed="${fbFilter===k}">${n} (${k==='all'?fbRows.length:counts[k]||0})</button>`).join('')}</div>
 <div class="sb-admin-list">${rows.length?rows.map(r=>{const K=KINDS.find(k=>k[0]===r.kind)||KINDS[0];return `<article class="sb-card fb-item fb-${esc(r.status)}" data-id="${r.id}"><p class="fb-meta"><b>${K[1]} ${K[2]}</b>${r.mood?` <span class="fb-stars" aria-label="${r.mood} sur 5">${'★'.repeat(r.mood)}${'☆'.repeat(5-r.mood)}</span>`:''} · ${esc(new Date(r.created_at).toLocaleString('fr-FR'))}${r.player?' · '+esc(r.player):''}</p>
  <p class="fb-text-admin">${esc(r.message).replace(/\n/g,'<br>')}</p><p class="sb-hint">${ctx(r.context)}</p>
  <div class="sb-actions">${r.status!=='read'?'<button type="button" data-set="read">Marquer lu</button>':''}${r.status!=='done'?'<button type="button" class="portal-primary" data-set="done">✔ Traité</button>':''}${r.status!=='new'?'<button type="button" data-set="new">Remettre en nouveau</button>':''}<button type="button" data-set="delete">Supprimer</button></div></article>`}).join(''):'<p class="sb-hint">Aucun avis ici.</p>'}</div>`;
 bindBack(host);host.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{fbFilter=b.dataset.filter;drawFeedback(host)});
 host.querySelectorAll('[data-set]').forEach(b=>b.onclick=async()=>{const card=b.closest('[data-id]'),id=+card.dataset.id,st=b.dataset.set;if(st==='delete'&&!confirm('Supprimer définitivement cet avis ?'))return;
  b.disabled=true;try{const {error}=await root.HackeniaSubmit.adminClient().rpc('admin_set_feedback',{p_id:id,p_status:st});if(error)throw error;
   if(st==='delete')fbRows=fbRows.filter(r=>r.id!==id);else{const r=fbRows.find(x=>x.id===id);if(r)r.status=st}drawFeedback(host)}catch(e){b.disabled=false;alert('Échec : '+(e?.message||e))}})}
})(typeof window!=='undefined'?window:globalThis);
