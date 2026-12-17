/* v200 — Dé « Annonces » (noir, lumière dorée) : les dernières mises à jour en grandes lignes. Visible sur l'accueil une fois les premiers pas terminés. */
(()=>{'use strict';
const SEEN='hackenia-news-seen-v1';
// Du plus récent au plus ancien. v447 — annonces condensées : l’essentiel seulement.
const NEWS=[
 {id:'v554',title:'Un nouveau terrain',items:['Un nouveau terrain se débloque au fil de l’Histoire : une cité nordique sous la neige, aux fenêtres allumées.']},
 {id:'v553',title:'Deux nouveaux terrains',items:['Deux nouveaux terrains se débloquent au fil de l’Histoire : décors animés, ambiance sonore et deux éléments favorisés chacun.']},
 {id:'v552',title:'Nouveaux noms de titres',items:['Deux titres changent de nom : Voyageur et Terreur des dieux.']},
 {id:'v551',title:'Titres en ligne',items:['En partie en ligne, votre titre s’affiche désormais à côté de votre nom chez votre adversaire.','Le titre se choisit plus facilement, depuis l’accueil ou l’écran Défis.']},
 {id:'v550',title:'Succès et titres',items:['Nouveaux succès à accomplir pendant les parties, chacun débloque un titre.','Le titre choisi s’affiche sous votre niveau sur l’accueil.']},
 {id:'v549',title:'Des adversaires plus vivants',items:['L’adversaire a désormais un style de jeu propre à chaque partie : prudent, réfléchi ou audacieux.','Il tente davantage les passages quand le chemin est libre, et défend mieux son camp.']},
 {id:'v548',title:'Récapitulatif de fin de partie',items:['La carte de fin de partie montre les moments forts du duel et l’avancement des objectifs du jour.','Meilleure lisibilité sur les petits écrans et en anglais.']},
 {id:'v547',title:'Objectifs du jour',items:['Les objectifs du jour s’affichent au centre du menu principal, avec leur progression.','Les trois réussis le même jour donnent un coffre bonus, et un objectif peut être changé une fois par jour.','Nouveaux objectifs au programme.']},
 {id:'v546',title:'Des terrains qui s’entendent',items:['Chaque terrain a maintenant son ambiance sonore pendant les duels. Réglable dans Options › Son.','Caméra plus vivante : un court survol du terrain au début du duel, et pendant les combats la caméra se place de profil pour mieux voir les créatures s’affronter.','Les terrains s’affichent plus légèrement : la partie reste fluide, même sur les petits téléphones.']},
 {id:'v545',title:'De plus beaux terrains',items:['Amélioration du design des terrains : chaque décor forme un tableau soigné, avec un ciel en dégradé.','Le camp adverse reste bien visible : plus de grand décor pour gêner la vue.']},
 {id:'v544',title:'Des décors refaits',items:['Amélioration des décors avec de nouveaux modèles 3D sur une dizaine de terrains.']},
 {id:'v543',title:'Deux nouveaux terrains',items:['Nouveaux terrains : le désert d’Alisk (Feu et Vent +1) et les marais de Filandrin (Eau et Foudre +1).','L’eau et la lave des décors s’animent.']},
 {id:'v542',title:'Le Paradis perdu et des décors en 3D',items:['Nouveau terrain : le Paradis perdu, une île flottante au-dessus des nuages (Terre et Eau +1).','Tous les terrains reçoivent de nouveaux décors en 3D.']},
 {id:'v540',title:'Le jeu parle mieux anglais',items:['Version anglaise plus complète.']},
 {id:'v539',title:'Plus fluide, plus stable',items:['Apparitions des dés plus fluides et menu principal plus économe en batterie.','Les bugs sont signalés automatiquement pour être corrigés plus vite (aucune donnée personnelle).']},
 {id:'v538',title:'Commence comme tu veux',items:['Après la création du héros, tu choisis : jouer, ouvrir tes premiers dés ou apprendre les règles.']},
 {id:'v537',title:'Ton avis compte',items:['Un dé doré « Ton avis » en bas du menu pour m’écrire une idée ou un bug.','Icônes de l’interface redessinées.']},
 {id:'v536',title:'Plein écran sur Android',items:['L’application occupe tout l’écran sur les Android récents et démarre plus vite.']},
 {id:'v535',title:'Les créatures prennent la parole',items:['Plusieurs créatures ont maintenant leur propre voix.']},
 {id:'v534',title:'Déplacer ses créatures, en plus simple',items:['Faites glisser une créature jusqu’à sa case : une flèche, sa silhouette et une loupe montrent où elle arrive.','Une bulle explique pourquoi une créature ne peut pas bouger.']},
 {id:'v530',title:'Après la première partie',items:['Le menu guide vers l’Histoire après les premières parties et prévient quand un terrain s’ouvre.']},
 {id:'v529',title:'Une boutique plus claire',items:['Boutique plus claire : libellés simplifiés et dés assurés expliqués.']},
 {id:'v528',title:'Des premiers pas plus simples',items:['Premiers pas simplifiés : terrains débloqués au fil de l’Histoire et tutoriel mieux expliqué.']},
 {id:'v527',title:'Plus de place pour le plateau',items:['Les infos du terrain tiennent dans un petit cartouche en haut : le plateau s’agrandit.']},
 {id:'v525',title:'Eberien met le feu',items:['Nouveaux dés « Boule de feu » et effet « Trait de feu raté », à gagner avec Eberien.','Dés Crépitants plus élégants.']},
 {id:'v523',title:'Dés Crépitants et défis rangés',items:['Deux nouveaux dés Crépitants à gagner.','Onglet Défis rangé par catégorie.']},
 {id:'v521',title:'Carte de l’Histoire retouchée',items:['Cartes de l’Histoire retouchées et pouvoirs mieux rangés en partie.']},
 {id:'v520',title:'Eon et Clent Kart',items:['Deux dés divins imaginés avec nos testeurs, Eon et Clent Kart, rejoignent la collection.']},
 {id:'v518',title:'Les couleurs de votre héros',items:['Choisissez les couleurs de peau, d’yeux, de cheveux et de tenue de votre héros.']},
 {id:'v514',title:'Une partie plus lisible',items:['Votre héros est appelé par son nom, le D20 est plus lisible et la main se grise une fois le dé posé.']},
 {id:'v511',title:'Des héros de classe',items:['Les héros deviennent des avatars de classe : Clerc, Magicien(ne) ou Paladin.','Objets portés en 3D et nouvel ultime : Inébranlable.']},
 {id:'v508',title:'L’hiver s’installe à Hackénia ❄️',items:['Le menu principal se pare d’une nuit d’hiver enneigée.']},
 {id:'v507',title:'Dix jours de nouveautés, et un grand merci !',items:['🙏 Un immense merci à toutes et à tous pour vos retours : ce sont eux qui font avancer Hackénia chaque jour.','Un merci tout particulier à Eberien, Mritto et Clark pour leurs retours réguliers, chacun avec un point de vue différent : c’est précieux !','Mritto réalise de son côté un site si soigné qu’on pourrait le surnommer « la bible de Pokémon GO » : <a href="https://goeon.fr" target="_blank" rel="noopener">Goeon.fr</a>. Allez y faire un tour !','📖 Histoire : les chapitres VII à XIV sont disponibles.','🎴 Nouveaux dés, nouvelles synergies, Crépitants et récompenses de défis.','⚡ Menus plus rapides et jeu entièrement traduit en anglais.']},
 {id:'v448',title:'Merci à nos testeurs ! 🎁',items:['Merci à toutes et à tous pour vos retours : ils font avancer Hackénia chaque jour.','Pour profiter pleinement de votre première expérience, le Pack Sage vous est offert (bague de sage, boubourses par 100, recyclage automatique, 1 000 Bubulles, sans publicité) : il est ajouté à votre compte par l’équipe dans les prochains jours.','Nous sommes désolés pour les problèmes de fluidité : le jeu a été profondément optimisé, et le mode fluide (Options › Affichage) est activé d’office sur téléphone.']}
];
const latest=NEWS[0].id;
const read=()=>{try{return localStorage.getItem(SEEN)}catch{return null}};
// v528 — Nouveau joueur (aucun profil) : l’historique des nouveautés est considéré comme déjà lu.
try{if(localStorage.getItem(SEEN)===null&&localStorage.getItem('hackenia-dice-profile-v1')===null)localStorage.setItem(SEEN,latest)}catch{}
const markRead=()=>{try{localStorage.setItem(SEEN,latest)}catch{}update()};
let die,dlg;
function update(){if(!die)return;const fresh=read()!==latest;die.classList.toggle('fresh',fresh);die.setAttribute('aria-label',fresh?'Annonces : nouveautés à découvrir':'Annonces');die.querySelector('.news-count').textContent=fresh?'!':'';die.querySelector('.news-count').hidden=!fresh}
function draw(){const seen=read();dlg.querySelector('#news-body').innerHTML='<ol class="news-list">'+NEWS.map((n,i)=>`<li class="news-item${i===0?' latest':''}"><header><span class="news-ver">${n.id}</span><strong>${n.title}</strong>${i===0&&seen!==latest?'<em>Nouveau</em>':''}</header><ul>${n.items.map(t=>`<li>${t}</li>`).join('')}</ul></li>`).join('')+'</ol>'}
function setup(){const nav=document.querySelector('#portal .portal-head');if(!nav){requestAnimationFrame(setup);return}
 die=document.createElement('button');die.id='news-die';die.type='button';
 die.innerHTML='<span class="news-stage" aria-hidden="true"><span class="news-cube"><u class="ncore"></u><u class="ncore y"></u><u class="ncore z"></u>'+[['f',[4]],['k',[0,2,3,5,6,8]],['r',[0,8]],['l',[0,2,6,8]],['t',[0,4,8]],['m',[0,2,4,6,8]]].map(([f,p])=>'<i class="nc-'+f+'">'+Array.from({length:9},(_,k)=>'<b'+(p.includes(k)?' class="on"':'')+'></b>').join('')+'</i>').join('')+'</span></span><span class="news-label">Annonces</span><span class="news-count" hidden></span>';
 nav.append(die);
 dlg=document.createElement('dialog');dlg.id='news-dialog';dlg.setAttribute('aria-labelledby','news-title');
 dlg.innerHTML='<header><h2 id="news-title">Annonces</h2><button type="button" data-news="close" aria-label="Fermer">✕</button></header><p class="news-intro">Les dernières nouveautés d’Hackénia, en quelques mots.</p><p class="news-dev">🛠️ Hackénia est toujours en cours de développement : les changements importants sont toujours annoncés ici.</p><div id="news-body"></div>';document.body.append(dlg);
 die.onclick=()=>{draw();dlg.showModal();markRead()};dlg.addEventListener('click',e=>{if(e.target.closest('[data-news="close"]')||e.target===dlg)dlg.close()});update()}
// v410 — Avertissement « jeu en cours de développement » : affiché une seule fois, dès que le joueur arrive sur le menu.
const DEV='hackenia-dev-notice-v1';
function devNotice(){let done=false;try{done=localStorage.getItem(DEV)==='1'}catch{}if(done)return;
 const timer=setInterval(()=>{const P=window.HackeniaPortal?.profile?.();if(!document.body.classList.contains('portal-open')||document.querySelector('dialog[open]')||document.querySelector('.start-menu-open,#start-menu:not([hidden])')||document.documentElement.classList.contains('start-menu-open')||!P?.onboardingDone)return;clearInterval(timer);
  const d=document.createElement('dialog');d.id='dev-dialog';d.setAttribute('aria-labelledby','dev-title');
  d.innerHTML='<header><h2 id="dev-title">🛠️ Un jeu qui grandit</h2></header><div class="dev-body"><p>Hackénia est toujours en cours de développement : de nouveaux dés, terrains et chapitres arrivent régulièrement, et certaines règles peuvent encore évoluer.</p><p>Les changements importants seront toujours annoncés dans le dé « Annonces » du menu principal.</p><p>Merci pour votre patience et pour vos retours !</p></div><button type="button" class="portal-primary" data-dev="ok">J’ai compris</button>';
  const close=()=>{try{localStorage.setItem(DEV,'1')}catch{}d.close()};d.addEventListener('click',e=>{if(e.target.closest('[data-dev="ok"]'))close()});d.addEventListener('cancel',()=>{try{localStorage.setItem(DEV,'1')}catch{}});d.addEventListener('close',()=>d.remove());
  document.body.append(d);window.HackeniaI18n?.apply?.(d);d.showModal()},1500)}
setup();devNotice();window.HackeniaNews={items:NEWS,latest};
})();
