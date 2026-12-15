/* v537 — « Ton avis » : le joueur envoie un message court (avis, idée, bug) à l'équipe, depuis le dé doré du menu principal.
   Le message part avec quelques repères pour comprendre le contexte (version, Android ou web, langue, nombre de parties,
   chapitre atteint), jamais avec le nom du joueur. Serveur : send_feedback() dans online/sql/20-stats-avis.sql.
   Aucune fenêtre ne s'ouvre d'elle-même : le joueur choisit de donner son avis, depuis le menu principal uniquement.
   Le formulaire est dans le jeu (aucune redirection vers le Play Store). Lecture des avis : espace administrateur (assets/admin-v537.js). */
(function(root){'use strict';
const DRAFT='hackenia-feedback-draft';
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
const api={open,send,context,KINDS,_test:{storyInfo,played}};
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
  try{await send({kind,mood:kind==='avis'?mood:0,message:ta.value});store.set(DRAFT,null);
   d.querySelector('.fb-body').innerHTML='<p class="fb-thanks">💛 Merci ! Ton message est bien arrivé.</p><div class="fb-actions"><button type="button" class="portal-primary" data-fb="close">Fermer</button></div>';root.HackeniaI18n?.apply?.(d)}
  catch(err){msg.classList.add('ko');msg.textContent='Envoi impossible : '+(err?.message||err)+' Ton message est gardé.';submit.disabled=false}});
 d.addEventListener('close',()=>d.remove());document.body.append(d);root.HackeniaI18n?.apply?.(d);d.showModal();if(!ta.value)setTimeout(()=>ta.focus(),60)}

})(typeof window!=='undefined'?window:globalThis);
