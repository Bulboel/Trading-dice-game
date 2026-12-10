/* v297 → v300 — Héros du joueur : personnage hors deck présent au début de chaque partie solo dans la zone à protéger.
   v512 — seuls les avatars de classe restent (le modèle neutre personnalisable est retiré) ; pas de choix d’animation. */
(()=>{'use strict';
const ELS=[['foudre','Foudre','ϟ','#a799df'],['vent','Vent','〰','#9cc995'],['terre','Terre','❧','#b29b86'],['glace','Glace','❄','#9dcfdf'],['eau','Eau','◈','#7eaeed'],['feu','Feu','✹','#eaa078']];
/* v510 — avatars par classe : personnages complets déjà habillés, chacun avec ses propres animations (homme / femme). */
/* v512 — le barde est retiré en attendant son nouveau modèle. */
const CLASSES=[['clerc','Clerc','Clerc','✨'],['magicien','Magicien','Magicienne','🔮'],['paladin','Paladin','Paladin','🛡️']],CLS_DEF='paladin';
/* v515 — couleurs de l'avatar : peau, yeux, cheveux et trois teintes de tenue (masque de zones par modèle). */
const SKIN=['#f6d2b8','#e8b08c','#c68a5e','#9a643c','#6a4129','#3e2516'],CLOTH=['#8e2b2b','#2b4f8e','#2f7a4a','#6a3d8e','#d0a040','#e8e2d2','#2a2a2a'];
const ZONES=[['skin','Peau',SKIN],['eye','Yeux',['#3a8fd0','#2f9e6a','#7a5230','#5a5a5a','#9a5ad0','#d0a030']],['hair','Cheveux',['#1e1a18','#4a2c1a','#8a5a2e','#d8b26a','#b8402c','#e8e4dc']],['cloth1','Tenue 1',CLOTH],['cloth2','Tenue 2',CLOTH],['cloth3','Tenue 3',CLOTH]];
const okHex=v=>/^#[0-9a-f]{6}$/i.test(v||'');
const cleanColors=c=>{const o={};for(const [k] of ZONES)if(okHex(c?.[k]))o[k]=c[k].toLowerCase();return o};
const clsOf=h=>CLASSES.some(c=>c[0]===h?.cls)?h.cls:CLS_DEF;
const g=()=>window.hackeniaGame,P=()=>window.HackeniaPortal,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let dlg=null,stage=null;
const later=()=>{try{sessionStorage.setItem('hackenia-hero-later','1')}catch{}};
const skipped=()=>{try{return sessionStorage.getItem('hackenia-hero-later')==='1'}catch{return false}};
function open(edit){const prof=P()?.profile?.();if(dlg||!prof)return;const cur=prof.hero||null;edit=!!edit&&!!cur;if(!edit&&cur)return;const required=!edit&&prof.onb==='hero',elLocked=edit&&!!cur?.elUsed;/* v528 — un premier changement d’élément est offert *//* nouveau joueur : la création du héros est la première étape */
 const st={name:cur?.name||'',cls:clsOf(cur),sx:cur?.sx==='f'?'f':'h',el:cur?.el||'terre',colors:cleanColors(cur?.colors)};
 dlg=document.createElement('dialog');dlg.id='hero-dialog';dlg.setAttribute('aria-labelledby','hero-title');
 dlg.innerHTML=`<h2 id="hero-title">${edit?'Votre héros':required?'Créez votre avatar':'Créez votre héros'}</h2>
 <p class="hero-intro">Votre héros vous accompagne dans chaque partie contre un adversaire du jeu : il se tient dans votre camp, en plus de votre deck, et se renforce avec vos niveaux.</p>
 <div class="hero-stage" aria-label="Aperçu 3D du héros"><span class="hero-loading">Chargement du héros…</span></div>
 <fieldset class="hero-classes"><legend>Avatar</legend><div class="hero-cls">${CLASSES.map(([k,h,f,i])=>`<button type="button" class="hero-piece" data-cls="${k}"><b aria-hidden="true">${i}</b> <span data-h="${h}" data-f="${f}">${h}</span></button>`).join('')}</div><div class="hero-sx"><button type="button" class="hero-piece" data-sx="h">Homme</button><button type="button" class="hero-piece" data-sx="f">Femme</button></div></fieldset>
 <fieldset class="hero-colors"><legend>Couleurs <em>(touchez une pastille ou ouvrez la palette)</em></legend>${ZONES.map(([k,n,pal])=>`<div class="hero-col" data-zone="${k}"><span class="hc-name">${n}</span><span class="hc-sw">${pal.map(c=>`<button type="button" class="hc-dot" data-col="${c}" style="--c:${c}" aria-label="${n} ${c}"></button>`).join('')}<label class="hc-pick" title="Autre couleur"><input type="color" aria-label="${n} : autre couleur" value="${st.colors[k]||pal[0]}"></label><button type="button" class="hc-reset" data-reset title="Couleur d’origine" aria-label="${n} : couleur d’origine">↺</button></span></div>`).join('')}</fieldset>
 <label class="hero-name">Nom<input id="hero-name" maxlength="18" autocomplete="off" placeholder="Votre héros" value="${esc(st.name)}"></label>
 <fieldset><legend>Élément ${elLocked?'<em>(définitif)</em>':edit?'<em>(un changement gratuit)</em>':'<em>(un changement gratuit possible ensuite)</em>'}</legend><div class="hero-els">${ELS.map(([k,n,s,c])=>`<button type="button" class="hero-el" data-el="${k}" style="--c:${c}" ${elLocked?'disabled':''}><b>${s}</b> ${n}</button>`).join('')}</div></fieldset>
 <div class="hero-actions">${required?'':`<button type="button" data-later>${edit?'Annuler':'Plus tard'}</button>`}<button type="button" class="hero-go" data-go>${edit?'Enregistrer':'Créer mon héros'}</button></div>`;
 document.body.append(dlg);
 const sync=()=>{dlg.querySelectorAll('.hero-col').forEach(r=>{const v=st.colors[r.dataset.zone]||'';r.classList.toggle('custom',!!v);r.querySelectorAll('.hc-dot').forEach(d=>d.setAttribute('aria-pressed',String(d.dataset.col===v)));const i=r.querySelector('input');if(v&&i.value!==v)i.value=v;r.querySelector('.hc-pick').classList.toggle('on',!!v&&![...r.querySelectorAll('.hc-dot')].some(d=>d.dataset.col===v));r.querySelector('.hc-pick').style.setProperty('--c',v||'transparent')});dlg.querySelectorAll('[data-cls]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.cls===st.cls));const t=b.querySelector('[data-h]');if(t)t.textContent=st.sx==='f'?t.dataset.f:t.dataset.h});dlg.querySelectorAll('[data-sx]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sx===st.sx)));dlg.querySelectorAll('.hero-el').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.el===st.el)))};
 let t=0;
 sync();
 dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  const row=b.closest('.hero-col');if(row){if(b.dataset.col)st.colors[row.dataset.zone]=b.dataset.col;else if('reset' in b.dataset)delete st.colors[row.dataset.zone];sync();recolor();return}
  if('cls' in b.dataset){if(st.cls!==b.dataset.cls){st.cls=b.dataset.cls;sync();build()}}
  else if('sx' in b.dataset){if(st.sx!==b.dataset.sx){st.sx=b.dataset.sx;sync();build()}}
  else if(b.dataset.el&&!b.disabled){st.el=b.dataset.el;sync()}
  else if('later' in b.dataset){if(!edit)later();dlg.close()}
  else if('go' in b.dataset){const name=(dlg.querySelector('#hero-name').value||'').trim()||'Héros',pr=structuredClone(P().profile());
   let avatar=pr.hero?.avatar||'';try{avatar=stage?.snapshot({frame:'knees',size:320})||avatar}catch{}
   const elUsed=!!(cur?.elUsed||(edit&&cur&&st.el!==cur.el));pr.hero={name:name.slice(0,18),cls:st.cls,sx:st.sx,el:st.el,avatar,avatarV:4,at:pr.hero?.at||Date.now()};if(elUsed)pr.hero.elUsed=1;const cc=cleanColors(st.colors);if(Object.keys(cc).length)pr.hero.colors=cc;
   const wasOnb=prof.onb==='hero';if(wasOnb)delete pr.onb;if(P().commit(pr)){dlg.close();if(wasOnb){P().onbNext('shop');return}window.HackeniaPortalToast?.(edit?'Votre héros a été mis à jour.':'Votre héros « '+name+' » est prêt : il vous attend dans chaque partie contre un adversaire du jeu !')}}});
 dlg.addEventListener('close',()=>{document.body.classList.remove('hk-busy-3d');clearTimeout(t);stage?.dispose();stage=null;dlg.remove();dlg=null;refreshAvatar()});dlg.addEventListener('cancel',e=>{if(required){e.preventDefault();return}if(!edit)later()});
 dlg.showModal();document.body.classList.add('hk-busy-3d')/* v428 — fond du menu en pause pendant la création du héros (fluidité) */;
 dlg.addEventListener('input',e=>{const row=e.target.closest('.hero-col');if(!row||e.target.type!=='color')return;st.colors[row.dataset.zone]=e.target.value;sync();recolor()});
 let raf=0,zones=null,zmask=null;function recolor(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(stage&&zones&&zmask)stage.setLook({kind:'avatar',mask:'assets/'+zmask,ref:zones,colors:{...st.colors}})})}
 let gen=0;async function build(){const my=++gen;try{const game=g();game.loadModelViewer?.();const info=await game.heroModelInfo(st);if(!info||!dlg||my!==gen)return;zones=info.zones||null;zmask=info.zonesMask||null;const mod=await import('./character-stage.js?v=20270102-v530');const host=dlg?.querySelector('.hero-stage');if(!host||my!==gen)return;
  /* v510 — changement de classe ou de sexe : on remplace l'aperçu */stage?.dispose();stage=null;host.querySelectorAll('canvas,.hero-stage-3d').forEach(n=>n.remove());if(!host.querySelector('.hero-loading'))host.insertAdjacentHTML('afterbegin','<span class="hero-loading">Chargement du héros…</span>');
  const s=await mod.createCharacterStage(host,{...info,heroParts:null},()=>!!dlg&&dlg.open&&my===gen);if(!dlg||my!==gen){s.dispose();return}stage=s;window.__heroStage=s;host.querySelector('.hero-loading')?.remove();s.zoom('in');s.playClip('assets/'+info.idleClip).catch(()=>s.setPose('idle'))}catch(err){const h=dlg?.querySelector('.hero-loading');if(h&&my===gen)h.textContent='Aperçu 3D indisponible sur cet appareil.'}}
 build()}
/* Avatar du héros dans la pastille de niveau (menu et en-têtes). */
const srcOf=html=>{const m=String(html||'').match(/src=["']([^"']+)["']/);return m?m[1]:null};
function avatarSrc(){const pr=P()?.profile?.();if(!pr)return null;const id=pr.avatarDie;if(Number.isInteger(id)&&(pr.inventory?.[id]||0)>0){try{const u=srcOf(g().portrait(id));if(u)return u}catch{}}return pr.hero?.avatar||null}
function refreshAvatar(){const btn=document.getElementById('portal-level'),ring=btn?.querySelector('.pl-ring');if(!ring)return;const a=avatarSrc();let img=ring.querySelector('.pl-avatar');
 if(!a){img?.remove();btn.classList.remove('has-avatar');return}
 if(!img){img=document.createElement('img');img.className='pl-avatar';img.alt='';img.setAttribute('aria-hidden','true');ring.prepend(img)}
 if(img.getAttribute('src')!==a)img.src=a;btn.classList.add('has-avatar')}
/* Choix de l'avatar du menu : le héros ou n'importe quel dé possédé. */
function pickAvatar(){const pr=P()?.profile?.();if(!pr||document.getElementById('avatar-dialog'))return;const owned=Object.keys(pr.inventory||{}).map(Number).filter(i=>pr.inventory[i]>0&&g().monsters[i]&&!g().monsters[i].pure).sort((a,b)=>a-b);
 const d=document.createElement('dialog');d.id='avatar-dialog';d.setAttribute('aria-labelledby','avatar-title');
 d.innerHTML=`<h2 id="avatar-title">Avatar du menu</h2><p class="hero-intro">Choisissez l’image affichée dans votre pastille de niveau.</p><div class="av-grid">${pr.hero?`<button type="button" data-av="hero" aria-pressed="${!Number.isInteger(pr.avatarDie)}"><span class="av-hero">${pr.hero.avatar?`<img src="${pr.hero.avatar}" alt="">`:'★'}</span><small>Mon héros</small></button>`:''}${owned.map(i=>`<button type="button" data-av="${i}" aria-pressed="${pr.avatarDie===i}"><span>${g().portrait(i)}</span><small>${esc(g().monsters[i].cn)}</small></button>`).join('')}</div><div class="hero-actions"><button type="button" data-av-close>Fermer</button></div>`;
 d.addEventListener('click',e=>{if(e.target.closest('[data-av-close]')||e.target===d){d.close();return}const b=e.target.closest('[data-av]');if(!b)return;const n=structuredClone(P().profile());if(b.dataset.av==='hero')delete n.avatarDie;else n.avatarDie=+b.dataset.av;if(P().commit(n)){refreshAvatar();d.close()}});
 d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal()}
setInterval(()=>{refreshAvatar();if(dlg||skipped()||!document.body.classList.contains('portal-open')||document.body.dataset.portalView!=='home'||document.querySelector('dialog[open],#tuto-hub'))return;
 const sm=document.querySelector('.start-content');if(sm&&sm.offsetParent)return;const p=P()?.profile?.();if(!p||p.hero||!g()?.monsters)return;open()},1500);
window.addEventListener('hackenia-profile-saved',refreshAvatar);
/* Fiche de créature (en partie) : même rendu 3D que le zoom. */
async function mount(stageEl,hero){try{const game=g(),info=await game.heroModelInfo(hero);if(!info||!stageEl.isConnected)return;const host=document.createElement('div');host.className='hero-card-3d';host.style.cssText='position:absolute;inset:0;z-index:2';stageEl.append(host);
 const mod=await import('./character-stage.js?v=20270102-v530');const s=await mod.createCharacterStage(host,{...info,heroParts:null},()=>host.isConnected);const fb=stageEl.querySelector('.sc,.hv-emoji,.hv-portrait');if(fb)fb.style.visibility='hidden';s.zoom('in');s.playClip('assets/'+info.idleClip).catch(()=>s.setPose('idle'));
 const mo=new MutationObserver(()=>{if(!host.isConnected){s.dispose();mo.disconnect()}});mo.observe(document.body,{childList:true,subtree:true})}catch{}}
/* v419 — les vignettes générées avant cette version cadraient mal le héros (tête coupée, prise trop tôt) :
   on la refait une fois, en arrière-plan, en idle, cadrée du dessus des genoux jusqu'à la tête. */
let regenBusy=false;
async function regenAvatar(){const pr=P()?.profile?.();if(regenBusy||!pr?.hero||(pr.hero.avatarV|0)>=4)return;/* v512 — refaite une fois : l'ancien modèle neutre et le barde sont remplacés par un avatar de classe *//* v424 — refaite pour tous : vêtements et coiffures étaient mal placés depuis la compression des modèles */if(!document.body.classList.contains('portal-open'))return;regenBusy=true;const hero=pr.hero;let host,s;
 try{const game=g(),info=await game.heroModelInfo(hero);if(!info)return;host=document.createElement('div');host.setAttribute('aria-hidden','true');host.style.cssText='position:fixed;left:-10000px;top:0;width:320px;height:320px;pointer-events:none';document.body.append(host);
  const mod=await import('./character-stage.js?v=20270102-v530');s=await mod.createCharacterStage(host,{...info,heroParts:null},()=>host.isConnected);
  await s.playClip('assets/'+info.idleClip).catch(()=>s.setPose('idle'));await new Promise(r=>setTimeout(r,900));
  const url=s.snapshot({frame:'knees',size:320}),cur=P()?.profile?.();if(url&&cur?.hero&&cur.hero.at===hero.at){const next=structuredClone(cur);next.hero.avatar=url;next.hero.avatarV=4;P().commit(next);refreshAvatar()}}
 catch{}finally{try{s?.dispose()}catch{}host?.remove();regenBusy=false}}
setTimeout(()=>{const go=()=>regenAvatar();(window.requestIdleCallback||setTimeout)(go,{timeout:4000})},5000);
window.HackeniaHeroView={mount};window.HackeniaHero={pickAvatar,open,edit:()=>open(true),refreshAvatar,mount,avatarSrc,regenAvatar};
})();
