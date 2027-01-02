# Monde 2D « papier découpé » (essai)

Le quartier des primes de Dassom vu du dessus (carte à grille, chemins pavés, herbe, plan d'eau, haies, remparts au sud), la taverne du Griffon Doré et son intérieur, en 2D façon livre animé. Éberien est suivi par Kala (archère), Jhimm (paladin) et Grimgors (demi-orc). Tout le décor vient des images de Jo (Meshy) ; le code n'ajoute que la vie (ombres douces, lueurs qui vacillent, balancement, relief). Aucun décor n'est dérivé des modèles 3D.

## Essayer

- Sur le PC : double-clic sur `lancer-monde2d.cmd` (à la racine ; Node requis). Ça lance `scripts/monde2d/serveur.cjs` et ouvre http://localhost:8765/.
- Dans le jeu, console du navigateur : `openMonde2D()`.
- Commandes : flèches / ZQSD, ou doigt glissé (joystick flottant). Entrer dans la porte de la taverne, sortir par la flèche en bas.

## Dossiers

- `assets/monde2d/sources/` : images d'origine de Jo (fonds magenta/vert/noir). On n'y touche pas.
- `assets/monde2d/papier/` : décors découpés (WebP) — générés.
- `assets/monde2d/emotions/` : 13 poses d'Éberien pour les dialogues (même échelle) — générées.
- `assets/monde2d/sprites.json` : tailles et points de lueur — généré.
- `assets/monde2d/monde2d.js` : le moteur. Plan de la rue = tableau `DECOR` en haut du fichier.

## Cartes

`assets/monde2d/cartes/dassom.json` est généré par `node scripts/monde2d/carte_dassom.cjs` : une **grille** de cases de 20 unités (`.` herbe, `p` chemin, `P` place, `e` eau) et une liste d'objets `[id, x, y, options]`. Pour un autre lieu : copier ce script, changer les rectangles et les objets, et faire charger le JSON au moteur. Les bordures, bosquets et jardins devant les maisons sont posés par le script.

## Personnages

`scripts/monde2d/persos.py` découpe les planches (4 images par ligne, fond magenta ; marche et course de face, profil, dos ; 9 poses de dialogue) : voir le dictionnaire `PERSOS`. Kala, Jhimm et Grimgors sont faits (Grimgors : profils de marche et course provisoires) (Jhimm : deux images défectueuses de la source sont remplacées via `REMPLACE`) ; la course d'Éberien s'ajoutera au même endroit. Course : Maj au clavier, ou joystick poussé à fond, dès que le héros a une planche de course.

## Scripts (Blender en ligne de commande, sans PIL)

```
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P scripts/monde2d/fabriquer_papier.py
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P scripts/monde2d/emotions.py
```

`outils.py` : fonctions communes (détourage, réduction, lissage peinture, liseré blanc).

## Remplacer ou ajouter un décor

1. Déposer l'image dans `sources/` (fond magenta #FF00FF, ou vert #00FF00 pour ce qui est magenta).
2. Ajouter une ligne dans `fabriquer_papier.py` (zone de l'image, largeur en unités du monde, points de lueur éventuels).
3. Relancer le script, puis placer le décor dans `DECOR`.

Le pavé est une tuile qui se répète (raccord vérifié par le script). Le pan de mur des remparts est rogné sur les côtés pour se juxtaposer sans ligne blanche.

## Pas encore là

- Course d'Éberien (le moteur est prêt, il manque les images) ; autres héros ; pont (image reçue, pas encore posé) ; arbres variés (pin, cerisier), haies, clôtures, fleurs au sol, enseignes.
- Pas testé sur un vrai téléphone, ni avec les vraies données de l'histoire (seulement le mode démo).

## Plusieurs lieux

Chaque lieu est une carte JSON dans `assets/monde2d/cartes/` (`dassom.json`, `bois-tendre.json`), générée par un script `scripts/monde2d/carte_*.cjs`. Le champ `sorties` relie les lieux (rectangle, lieu d'arrivée, point de départ) : la porte de la ville de Dassom mène au Bois Tendre, et le bas du Bois Tendre ramène à Dassom. `?lieu=bois-tendre` dans l'adresse de `monde2d.html` ouvre directement un lieu. Sol de forêt : cases `f` (forêt dense, infranchissable), `.` clairière, `t` chemin de terre. Les images « RANGE » dans `sources/` sont des images reçues que l'on garde pour plus tard.

## Kayla et Hilam
Planches de marche et de course (profil, face, dos) et portraits intégrés par `persos.py` (`perso-kayla*.webp`, `perso-hilam*.webp`, `emotions/kayla-*`, `emotions/hilam-*`). Ils ne suivent pas encore Éberien (non ajoutés à `COMPAGNONS`) : ils sont prêts pour les scènes où ils apparaissent. Kayla : la course de face n'utilise que les images 1 et 2 (même visage). Hilam : la marche de dos remplace l'image 2 (dague absente) par l'image 4. Portraits de Kayla (8) : neutre, joyeux, reflechit, surpris, sort, bouclier, triste, epuisee. Hilam (9) : neutre, parle, reflechit, surpris, joyeux, triste, furieux, peur, clin.

## Bolduc, Berdésa, mine, grotte, temple, rituel
- Bolduc (nain druide, 36 unités de haut, bâton compris) : `HAUTS` dans `persos.py`. Le groupe affiché dépend du lieu (`groupe` dans la carte, trois compagnons au plus ; Kala, Jhimm et Grimgors par défaut).
- Berdésa (`carte_berdesa.cjs`) : village de bois, lac (cases `e`), sol rocheux de la mine (cases `m`), entrée de la mine qui mène à `mine`. Sentiers du Bois Tendre : à gauche vers Berdésa, à droite vers la grotte.
- Intérieurs d'une seule image (`carte_interieurs.cjs`, champ `fond`) : `mine`, `grotte`, `temple`, `rituel`, chargés seuls, sol de marche et collisions en rectangles. Chaîne : grotte → temple → rituel. L'intérieur de la mine n'a pas de sortie vers la suite.
- Pièces : mine (18), lac (9, détourage cyan), grotte (9, stalagmites teintées bleu-gris). Sols : `sol-mine` et `sol-grotte` adoucis, `sable-rose` presque beige, `eau-rose`.

## Lot « version jouable d'une traite »
- Nouvelles planches : Pennedra (9 expressions), Bolduc-cheval (9 + « quémande » de l'ancienne planche), Jordan (profil, face — troisième oreille effacée —, dos), cabane du fermier et clôtures en papier (`cabane-simple`, `cloture-h/v/angle`, `portillon`).
- Intérieur de la cabane : encore en pixel art, adouci (aplats peints) ; à remplacer par `provisoire-pixel-cabane-interieur.png` → version papier (même id `cabane-fermier`).
- Héros plus nets : planches rendues à K=6 (×1,5) avec bord lissé ; taille propre à chaque planche (`k` dans `meta.persos`). Seuls les héros du lieu sont chargés (`carte.groupe`). Les compagnons arrivent à l'arrêt, tournés vers le fond.
- Cabane ouverte : la porte mène à `cabane-fermier`. Berdésa resserrée : maisons, puits, étal, jardin clôturé, chemins ondulés.
- Mesure : ~1,4 ms de calcul JS par image (254 appels de dessin) ; les 1 image/s du navigateur de test venaient du panneau, pas du jeu.

## Branchement sur la vraie histoire (v600)
- `assets/monde2d/histoire.js` : lit `window.HackeniaStory` (textes, duels, progression `profile.story.done`) sans rien copier, et donne au moteur les étapes, le groupe, les personnages présents, les dialogues, la flèche vers la prochaine sortie. `HackeniaMonde2D.enter()` / `.post(id, 'victory'|'lose')` jouent le même rôle que `HackeniaMonde3D`.
- `assets/monde2d/histoire.json` : où se joue chaque partie, **par identifiant de lieu** (`lieu` = `cartes/<lieu>.json`, `x`, `y` = bumper, `groupe`, `presents`). Un nouveau lieu (mine, grotte, myconides, lac rose) : ajouter une ligne, rien dans le moteur. `a_venir: true` = carte pas encore dessinée, la partie reste en 3D ; `ecartes` = passages ignorés par la flèche (ex. `mine>grotte`).
- Les cartes ne sont que des données : l'autre fil peut les améliorer sans toucher au branchement (si un bumper tombe dans un obstacle, `tests/v600-monde2d-histoire.cjs` vérifie au moins la zone de marche).
- Sauvegarde : la progression reste `profile.story.done` (une sauvegarde existante continue sans perte). La position est gardée à part dans `localStorage['hackenia-monde2d-pos']` ; sans position, on démarre dans le lieu de la prochaine partie.
- Après un duel lancé depuis la 2D (`window.__m2Duel`), `story-v193.js` pose `window.__m2Post` et rouvre l'Histoire : la 2D reprend devant le bumper et joue la scène de victoire ou de défaite.
- Boutons de l'écran Histoire : « Explorer le monde » (2D là où la prochaine partie existe en 2D, sinon 3D) et « Monde 3D » (force l'ancien monde). Chapitres I, II et III : en 2D (chapitre II : palais, brumes féeriques, cavernes ; chapitre III : voir plus bas). 
- Portraits : `scripts/monde2d/portraits_histoire.py` fabrique `emotions/<id>-<pose>.webp` + `<id>-liste.json` pour Caleïzis (5 poses), Messire Balai (4), le vieux fermier, la gardienne du lac (références du fil des décors), puis, en une seule pose provisoire, Ven, Jordan, Frolgor, Dédé (chibis de `assets/story/`), l'araignée, le loup et le guerrier fantôme (médaillons de `assets/characters/`). Pour remplacer un portrait : déposer les nouvelles poses dans `emotions/` et mettre à jour la liste. Sans portrait : Violette, la voix de la torche, Charles, Alfred, les liens élémentaires (texte seul).
- Humeurs : `humeurs.json` donne la pose des répliques que l'histoire n'indique pas (clé `<partie>.<i|v|l><n°>`), sans toucher aux textes ; l'humeur de l'histoire reste prioritaire. Contrôlé par `tests/v600-monde2d-histoire.cjs`.
- Lac rose : `scripts/monde2d/carte_lac_rose.cjs` (cases `s` sable beige, `r` eau rose). On y arrive par le côté droit du temple (champ `liens` de histoire.json, sans toucher aux cartes) ; retour par le bas.

## Cartes à explorer (mine, grotte, myconides)
- Champs de carte ajoutés (moteur) : `roche` ('mine' | 'grotte' | 'myco') = roche de grotte avec dessus sombre, face de paroi sous chaque bord nord, plancher clair ; `chemins` = chemins de terre tracés en courbes (liste de {pts, l}) au lieu des cases 't'.
- Lieux : `mine-galeries` (8 salles, rails, raccourci, tunnel → `mine` = salle finale en image), `grotte-galeries` (cavernes bleu-gris → `grotte` en image → temple → rituel), `myconides` (village de 5 maisons-champignons, entrée par `escalier`, écran de descente).
- Les trésors sont du décor pour l'instant (pas de ramassage) ; l'intégration histoire pourra les relier.
- Temporaire : la sortie basse de `escalier` renvoie au temple, à raccorder selon l'histoire.

## Chapitre 2 (palais, brumes féeriques)
- `palais-abords` : une seule grande image (façade reçue + place prolongée + escalier qui descend, `fond-palais-abords`), objets posés dessus. Sorties : est → Dassom, sud → `escalier` (puis myconides). La grande porte (rect [150,128,235,138]) est à brancher sur la salle du palais.
- `brumes` : sol `herbe: 'lavande'` (prairie fournie, répétée), sentiers `terre: 'creme'`, maison de Pachié (porte à brancher), tour de la guilde → `guilde`, arbre aux lumières → `reine-fees`. Sorties de Dassom : ouest → brumes, est → palais.
- Nouveaux champs de carte : `herbe` et `terre` (clés de `meta.sol`) pour changer l'herbe et le sentier d'une carte forêt.
- Chemins : toujours droits et orthogonaux (le héros marche en ligne droite).
- Roche : `tunnel-roche-grotte` / `-myco` et escaliers de roche teintés par lieu (une famille de teintes par lieu).
- Pièces : maison-pachie, tour-guilde, hobbit-vert, hobbit-rose, fontaine-feerique, arbre-lumieres, arbre-cristal, champi-bleus-feerie, champi-violet, bouquet-feerique, lanterne-liane, brume-nuage, anneau-champis, pas-japonais.
- Captures de contrôle : dossier `captures-monde2d/`. Outil de marche pour les tests : `assets/monde2d/_walker.js` (à retirer avant la mise en ligne).

## Chapitre III (v601)
Images de Jo dans `sources/` : `meshy-bureau-jumeaux`, `meshy-chevet-jumeaux`, `meshy-hors-temps` (fonds d'une image) ; `meshy-primes-oisillons-magenta`, `meshy-colisee-magenta`, `meshy-labyrinthe-magenta`, `meshy-toit-magenta`, `meshy-spectres-magenta` (planches, fond magenta) ; sols et parois : `meshy-sol-labyrinthe`, `meshy-verre-violet`, `meshy-miroirs-paroi`, `meshy-sable-colisee`, `meshy-tribunes`, `meshy-toit-sol`.
- Fabrication : `python3 -I scripts/monde2d/lancer_ch3.py` (PIL + numpy, **sans Blender** ; le même code `fabriquer_ch3.py` est aussi lancé par `fabriquer_papier.py`). Il ajoute les pièces, les sols (`dessus_/face_/plancher_` de `labyrinthe`, `colisee`, `toit`) et les fonds à `sprites.json` sans toucher au reste.
- Cartes : `node scripts/monde2d/carte_chapitre3.cjs` (après `carte_dassom.cjs` : il ajoute à Dassom le tableau de primes, le nid et le sentier ouest vers le Colisée). Cartes à grille de roche (`roche`, `faceW` = largeur de la face de paroi) : `labyrinthe` (couloirs et murs de 3 cases), `colisee` (tribunes au nord), `toit`. Intérieurs d'une image : `bureau`, `chevet`, `hors-temps`.
- Parcours : Dassom → (sentier ouest) Colisée → (cercle de six cristaux) zone hors du temps → labyrinthe → (porte de pierre) Colisée → Dassom → palais ; palais : salon → petite porte de gauche = bureau (puis chevet), petite porte de droite = toit (`liens` dans `histoire.json`).
- Doubles d'argile : `presents` avec `"argile": true` (mêmes sprites que les héros, teinte de terre). Spectres : objets avec `al` (opacité) et `fl` (flottement), ex. `spectre-jumeau`, `spectre-soldat`.
- Test : `node tests/v601-monde2d-chapitre3.cjs` (Playwright ; `CAPTURES=dossier` enregistre une capture par partie et le premier dialogue).
- Pas fait : l'enseigne du colibri (`enseigne-colibri`, fabriquée mais non posée), le tableau de primes doré (`tableau-primes-or`, pour l'animation de la partie 1), les humeurs par réplique du chapitre III.

## Monde 3D rangé (v601)
- Les joueurs n'ont plus que la 2D dans l'Histoire : plus de bouton « Monde 3D », plus de retour automatique en 3D ; une ancienne préférence `hackenia-story-view = monde3d` devient `monde`.
- Une partie sans lieu en 2D (chapitre IV et suivants) s'affiche dans l'écran Histoire classique (carte ou liste), avec le message « Le monde en 2D de ce chapitre arrive bientôt. » (`classique()` dans `assets/story-v193.js`).
- Le dépôt garde tout le code et les modèles 3D (`assets/monde3d/`, `README-monde3d-assets.md`), mais ils ne sont plus chargés par le jeu, ni mis en cache hors ligne (`scripts/build-offline.py`), ni dans l'application Android (`scripts/build-www.mjs`).
- La 3D telle qu'elle était à la v600 est conservée sur la branche `archive/monde3d-v600` (rien n'y a été supprimé).
- Pour la ressortir un jour : rétablir `import('./monde3d/monde.js')` et les boutons dans `story-v193.js` / `story-map-v337.js` (voir la branche d'archive), et retirer `monde3d` des exclusions de `build-offline.py` et `build-www.mjs`.

## Chapitre IV (v602)
- Cartes : `node scripts/monde2d/carte_chapitre4.cjs` (APRÈS carte_dassom.cjs et carte_chapitre3.cjs ; il remplace la sortie sud de Dassom par `route` et pose la trappe de la cave près de la taverne). Lieux : `route` (route hors de Dassom, sud→nord, sentier ouest vers le Bois Tendre de la ferme, sentier est vers `bois-ecarte`), `bois-ecarte` → `grotte-montagnes` (roche `grotte`) → `ruisseau` (pont) → `collines-noires` (sol sombre `herbe: 'collines'`, ferme, menhirs). Intérieurs d'une image : `ecuries` (porte de la maison violette du sud-ouest de Dassom, `liens`), `cave-griffon` (trappe à gauche de la taverne ; la table du fond mène au cauchemar), `cauchemar` (plate-forme où se joue la partie 6).
- Images de Jo : `sources/meshy-ecuries`, `meshy-cave-griffon`, `meshy-cauchemar`, `meshy-sol-collines-noires`, planches magenta `meshy-objets-route-magenta` (corps-cape, voyageurs-allonges, homme-ligote, pelle-terre, feu-camp, couchages, sac-voyage, roue-chariot, marmite-tripode), `meshy-chevaux-magenta` (cheval-pimprenelle/figar/erve), `meshy-harpe-magenta` (pnj-harpe, -arbre, -joue, -inquiete). Fabrication : `python3 -I scripts/monde2d/lancer_ch4.py` (PIL, sans Blender) ; il fait aussi les personnages secondaires à partir des chibis sur fond blanc de `/mnt/project-files/monde2d/references/` : pièces `pnj-*` (Sans-chiffres, pèlerin, Bulbalina, Canours, canourson, Maestro, Canarduc, Maebril) et portraits `emotions/<id>-<pose>.webp` (sanschiffres, pelerin, bulbalina, canours, canourson, maestro, harpe, canarduc).
- Personnages posés comme des pièces : `presents` de histoire.json accepte `{"piece": "pnj-maebril", "dx", "dy", "f": 1}` (miroir) en plus de `{"id": "jordan"}` ; ils n'existent que pendant leur partie.
- Parties 1 à 13 placées (partie 1 : toit ; 2 : écuries ; 3 : devant la taverne ; 4, 5, 7 : route ; 6 : cauchemar ; 8, 9 : bois à l'écart ; 10 : grotte ; 11, 12 : ruisseau ; 13 : site druidique des collines noires). Humeurs des répliques : humeurs.json (c4…).
- Tests : `node tests/v602-monde2d-chapitre4.cjs` (jeu en ordre, victoires simulées) et `tests/v602-monde2d-chapitre4-rejouer.cjs` (profil qui a TOUT fini : chaque partie doit pouvoir être relancée). Captures d'un lieu seul : `node scripts/monde2d/capturer_lieu.cjs <lieu> <x> <y> sortie.png`.
- Pas fait : le Bol (4e cheval, cheval brun), sol de forêt et arbres encore verts autour des collines noires, vrai téléphone, vrai duel.
## v602 — revisiter un chapitre en 2D
- Écran Histoire classique : barre « 🌍 Explorer le monde en 2D » avec un bouton par chapitre déjà atteint qui a un lieu en 2D (`chapitres()` dans `histoire.js`, `barreMonde()` dans `story-v193.js`). Marche aussi à 137/137 ; le message « arrive bientôt » n'apparaît que si la vraie suite n'a pas de lieu 2D.
- Mode revisite : `revisiter(c)` mémorise le chapitre (`hackenia-monde2d-chap`) ; `prochaine()` renvoie alors la première partie du chapitre pas encore revue (session, `hackenia-monde2d-revu`) : la flèche et la quête guident dans l'ordre. Les bumpers de parties faites restent dorés (« Revoir la partie »). Rien n'est écrit dans la progression : `complete()` ne paie qu'une fois.
- Test : `tests/v602-revisite-monde2d.cjs` (profils 137/137 et chapitre IV, téléphone, vrai menu).

## v603 — le monde suit exactement l'histoire (chapitres I à IV)
- **Tableau de fidélité** : `/mnt/project-files/monde2d-histoire/fidelite-histoire.md` (partie par partie : lieu, personnages, ordre). Test : `tests/v603-fidelite-monde2d.cjs` (objectifs ≤ 80 caractères, lieu ouvert à sa partie, chemin d'une partie à la suivante).
- `histoire.json` : `noms` (nom du lieu sur les panneaux), `ouvre` (`lieu: [partie d'ouverture, partie de fermeture?]` : un lieu n'existe qu'à partir de sa partie), `objectif` (une phrase, mots de l'histoire), `apres` (où le héros est replacé après la partie).
- Moteur : un **panneau de papier à chaque sortie ouverte** (taille fixe à l'écran, nom du lieu, pointe vers le passage) ; sorties fermées = le héros est arrêté (« Ce chemin ne mène pas à ton objectif… ») ; flèche d'objectif au bord de l'écran. Les étiquettes se rangent seules pour ne jamais recouvrir un personnage, le bouton « Lancer la partie » ou la flèche (`tests/v603-etiquettes-monde2d.cjs`, 46 parties).
- **Dassom** : agrandie vers le haut par `scripts/monde2d/agrandir_dassom.py` puis `dassom_finitions.py` (à lancer une seule fois sur l'ancienne carte). Porte nord entière sous la bannière, rue droite, remparts sans trou, chemin sous l'arche ; le chapitre I part de cette porte (`tests/v603-porte-nord-dassom.cjs`), le chapitre IV y sort vers la route. Lac rose : camp dans le bosquet à l'est (`carte_lac_rose.cjs`).
- **Personnages fixes** des chapitres I à III : `scripts/monde2d/pnj_ch1_3.py` (chibis de `assets/story/`, détourage commun `detourer_pnj.py`) ; posés par `presents: [{piece:'pnj-…', dx, dy}]` dans `histoire.json`.
- Marche à pied de bout en bout : voir `tests/v603-*.cjs` ; chaque chapitre a été joué à pied (touches simulées) sur un profil neuf puis sur un profil 137/137.
## Chapitres 6 et 7 : le domaine d'Erevan (thread « Construire les chapitres 6 et 7 en 2D »)
- Tableau d'après la narration (lieu, moment, présents, arrivée, départ) : `/mnt/project-files/monde2d/chapitres-6-7-tableau.md`. Les cartes suivent ce tableau, pas l'inverse.
- Héros : **Bolduc** (le chapitre 6 est son journal ; Ébérien est parti). `heros` dans histoire.json (parties ch6) → `HIS.heros(lieu)` → moteur ; Ébérien reste le héros par défaut. Compagnons : Kala, Jhimm, Grimgors ; Bosco, Orven, le maître d'armes, Erevan, le perroquet, la licorne n'ont que des portraits (`portraits_ch6_7.py`, tirés de assets/story/emo).
- Images : `python3 scripts/monde2d/lancer_ch6_7.py ch6` (fabriquer_ch6.py : pièces d'Égide, champignons de métal, fromage, champ de bataille, trois familles de roche `domaine`, `fromage`, `champ`, gouffre rougeoyant `gouffre_champ`). Sources : `sources/ch6-*.png`, `ch7-*.png`. **Après une fusion avec d'autres branches, relancer ce script si sprites.json est en conflit.**
- Cartes : `node scripts/monde2d/carte_chapitre6.cjs` (carteRoche + `COUPES` : bande de couloir vide retirée ; `dep()` donne les arrivées dans une carte coupée). ch6-bois → ch6-domaine → ch6-pied → ch6-jambe → ch6-salle-armes → ch6-champignons → ch6-fromage → ch6-arene → ch6-champ (→ chapitre 7).
- Panneaux : `carte.panneaux` = [{x, y, t}] (t = destination), plaque écrite au-dessus du panneau (`panneauxEcrits` dans monde2d.js, taille fixe à l'écran). À remplacer par le panneau commun du fil d'intégration.
- Les trois « téléportations » du texte (bois → domaine, salle d'armes → champignons, arène → champ de bataille) sont des passages à pied (panneau « Lueur d'Erevan »).
- Tests : `tests/v603-monde2d-chapitres-6-7.cjs` (parcours à pied des parties, profil neuf, `CHAPITRES=6`), `tests/v603-revisite-monde2d-6-7.cjs` (profil 137/137), `tests/v600-acces-monde2d.cjs` (accès à pied de chaque sortie et bumper).
- Reste à relier : la sortie sud de ch6-bois (« Route de Mirrhol ») vers la carte du chapitre 5.

### Chapitre 7 (bois d'Erevan, tour de Kala, épreuves de Bosco et de Grimgors)
- Cartes : `scripts/monde2d/carte_chapitre7.cjs` (ch7-bois, ch7-tour, ch7-destinee, ch7-dragons, ch7-flammes, ch7-grimgors) ; images : `fabriquer_ch7.py` (`python3 scripts/monde2d/lancer_ch6_7.py ch7`). Les parties c7p2 à c7p9 sont dans histoire.json (c7pN = partie N−1 ; c7p9 : Ébérien revient au champ de bataille).
- histoire.json : `objectif` par partie (texte de la consigne), `presents` accepte `{piece, dx, dy, f}` (pièce posée, ex. Orven, licorne, perroquet) qui disparaît quand la partie est jouée (`pour`). `noms` et `ouvre` : voir le panneau commun.
- Les parties du chapitre 6 et 7 se testent avec `node tests/v603-monde2d-chapitres-6-7.cjs` (CHAPITRES=6 pour le seul chapitre 6) et `tests/v603-revisite-monde2d-6-7.cjs` (profil 137/137).
## Chapitres 8 et 9 (fil « chapitres 8 et 9 »)
- Cartes : `node scripts/monde2d/carte_chapitre8.cjs` puis `carte_chapitre9.cjs` (aides communes : `aide_cartes.cjs`). Images : `python3 scripts/monde2d/lancer_ch8_9.py` (PIL, sans Blender, 3 à 4 minutes, idempotent : ne réécrit pas un fichier existant).
- Options de carte ajoutées au moteur : `bord` (couleur du bord des chemins), `particules` (`neige` ou `poussiere`), `voile {c, mode}` (ambiance : soir `multiply`, brume…).
- `presents` d'une partie peut contenir `piece` (pièce fixe sans animation : PNJ immobiles comme `pnj-matrick`, `ne-esprit-*`).
- histoire.json : `objectif` (aller au lieu) et `ici` (une fois dans le lieu), `apres`, `noms`, `ouvre`, `ecartes` (« ch8-reve>ch8-campement » : pas de panneau dans le rêve).
- Salles à image fixe : seule la bande centrale (~100 unités de large autour de x=192) est visible sur téléphone ; y placer bumpers et PNJ entre x 150 et 235, et à plus de 30 unités les uns des autres (sinon « Lancer la partie » prend le mauvais).
- Jhimm brun (chapitres 9 à 12) : `jhimm-brun-*` sont pour l'instant des copies de Jhimm blond (`papier/perso-jhimm-brun*.webp`, `emotions/jhimm-brun-*`). Remplacer ces fichiers par les vraies images suffit.
- Test : `CHAPITRES=8|9 PROFIL=neuf|fini [CAPTURES=dossier] node tests/v603-monde2d-chapitres-8-9.cjs` (marche à pied avec les flèches simulées, A* sur grille de 8).

## v604 — chapitres V à IX
- Branches réunies : chapitre 5 (`d32kh8`), 6-7 (`fk3c5z`), 8-9 (`cv70cd`). Pour les fichiers communs, `histoire.json` et `sprites.json` se fusionnent clé par clé (en cas de conflit, la version la plus récente du fil du chapitre l'emporte), le moteur est repris à la main.
- `ouvre.ch6-bois = ['c5p10']` : le bois s'ouvre dès la fin du chapitre V.
- Tests : `tests/v603-monde2d-chapitre5.cjs`, `…-chapitres-6-7.cjs`, `…-chapitres-8-9.cjs` (à pied), `tests/v603-etiquettes-monde2d.cjs` (81 parties), `tests/v603-fidelite-monde2d.cjs`.
## Chapitres 10 à 12 (fil « chapitres 10 à 12 », branche claude/project-thread-d25log)
- Tableau d'après la narration : `/mnt/project-files/monde2d-histoire/tableau-chapitres-10-12.md`. 24 parties (c10p2–p9, c11p1–p9 sans p6, c12p1–p9 sans p6 : les ids ont un cran de décalage).
- Lancer dans l'ordre : `python3 scripts/monde2d/lancer_ch10_12.py` (images : égouts, temples, seuil, personnages détourés par `detourer_pnj.py`), `node scripts/monde2d/carte_chapitres10_12.cjs` (14 cartes), `python3 scripts/monde2d/histoire_ch10_12.py` (parties, `noms`, `ouvre`, `liens` dans histoire.json). Captures : `node scripts/monde2d/capturer_ch10_12.cjs <dossier> <lieu…>`.
- Égouts : `roche:'egout'` et `eauSol:'egout'` (eau verte), `bergeEau` (bord de l'eau). Forfalla hors les murs = carte de neige.
- Les cartes de Forfalla (fil 8-9) ne sont pas modifiées : les passages ajoutés passent par `liens` (chapelle → temple, route de Forfalla → hors les murs, conseil → seuil de guérison).
- Parties en plusieurs lieux : `suite` branché (c10p2, p4, p7, p8, c11p8, c12p2, c12p4) ; en rejouant une partie finie, un seul bumper (lieu de départ), toutes les répliques. Humeurs : 10 répliques ajoutées dans humeurs.json (journal laissé neutre).
- Pièges : (1) le bumper `y+10` ne doit pas toucher un rectangle de sortie ; (2) deux parties du même lieu à moins de 30 en x et 24 en y se confondent en revisite (le moteur prend la première) : les écarter ; (3) au retour d'un duel le héros reprend à `y+34`, ou à côté, hors des rectangles de sortie : laisser de la place dans `lim` ; (4) en `suite`, `depuis` = numéro de la première réplique du lieu.
- Bas-quartiers : carte `forfalla-bas-quartiers` (pavés `paves_taudis` de la planche Slum Cobblestone, lien depuis le bord est de Forfalla). Chambre des nouveaux jumeaux = la carte `chevet` du chapitre 3 (lien du seuil de guérison). Chambre de Grimgors : image à demander.
- Sans image : homme du temple et Mela (places réservées, ignorées tant que la pièce manque), Jhimm brun (copie du blond), image d'Égide.
- Test : `CHAPITRES=10,11,12 PROFIL=neuf|fini [CAPTURES=dossier] node tests/v604-monde2d-chapitres-10-12.cjs` (en profil fini, lancer un chapitre à la fois).
## Chapitres 13 à 15 (fil « Construire les chapitres 13 à 15 en 2D »)
- Tableau partie par partie : `/mnt/project-files/monde2d-histoire/chapitres-13-15-tableau.md` (textes extraits : `textes-chapitres-13-15.txt`).
- Données : `assets/monde2d/histoire-ch13.json` et `humeurs-ch13.json`, **lus en plus** de `histoire.json` / `humeurs.json` (liste `SUPP_HISTOIRE` et `SUPP_HUMEURS` en haut de `histoire.js`) ; générés par `node scripts/monde2d/histoire_chapitre13.cjs`. Pour les fondre dans `histoire.json`, copier les clés `parties`, `noms`, `ouvre`, `liens` et retirer la liste.
- Cartes : `node scripts/monde2d/carte_chapitre13.cjs` (front de terre, plaine en rêve, néant, salle des Nahakins, chambre de Hilam, hall de l'Académie, auberge de Vox, tour de Rhydra, alentours de Vox). Images et personnages : `python3 -I scripts/monde2d/lancer_ch13.py` (pièces `pnj13-*`, portraits `nekram`, `makala`, `max`, `naia`, `garor`, `rhydra`, `transporteur`, `egide`, `orcus`).
- Nouveautés du moteur : `reve: true` sur un temps de `suite` = aucun panneau de sortie (rêves et visions), `nom` = nom du lieu affiché pour ce temps.
- Images de Jo (31 déc.) : `python3 -I scripts/monde2d/lancer_ch14_15.py` fabrique les fonds (néant, auberge de Vox, tour de Rhydra, boutique de Vox), les pavés de Vox (désaturés), les bâtiments de Vox (`vox-*`) et les Hydrelithes (`pnj13-hydre-*`, détourage commun). Sources : `assets/monde2d/sources/chapitre13|14|15/`, originaux dans `/mnt/project-files/monde2d/chapitre13|14|15/`. À relancer après une fusion (sprites.json est sur une ligne), après `lancer_ch13.py`.
- Cartes de Vox : `ch14-rues-vox` (avenue pavée droite vers l'Académie, taverne et grande boutique face à face, place de la fontaine) et `ch15-boutique-vox`. 14.11, 14.12 et 15.1 sont jouables (`a_venir` retiré). Le hall de l'Académie mène à la tour par ses marches ; 14.10 se termine par un `apres` vers les alentours de Vox (le voyage).
- PIÈGE moteur : les personnages posés (`piece`) ne sont chargés qu'à l'ouverture de la carte. Deux parties qui se suivent dans le MÊME lieu (13.4 puis 13.5) doivent donc passer par un `apres` (rechargement) pour que les présents de la seconde apparaissent.
- Test : `tests/v603-monde2d-chapitres-13-15.cjs` (accès à pied, 21 parties jouées ; `MODE=tout` : profil qui a tout fini, chapitre 13 rejoué en revisite).

## v605 — chapitres X à XV
- Branches réunies : chapitres 10-12 (`d25log`) et 13-15 (`comxm6`). `histoire-ch13.json` / `humeurs-ch13.json` s'ajoutent à `histoire.json` au chargement (voir `lireHistoire` dans `histoire.js`).
- Le passage du conseil de Dassom vers le seuil de guérison (chapitre XII) et vers la salle des Nahakins (chapitre XIII) est le MÊME rectangle : une sortie, deux destinations selon le chapitre.
- La tolérance de 2 px aux sorties ne vaut que pour un passage posé juste hors de la zone de marche.
- Les nouveaux jumeaux ont la même chambre (`chevet`) aux chapitres XII et XIV.
- Tests : `tests/v604-monde2d-chapitres-10-12.cjs`, `tests/v603-monde2d-chapitres-13-15.cjs` (à pied).

### Choix du personnage (v604)
Bouton « 👥 Équipe » dans le monde 2D : on choisit qui marche sur la carte (héros du chapitre ou l'un des compagnons du lieu) et si les autres suivent (« Tous derrière moi ») ou non (« Seul »). Réglages gardés dans `hackenia-monde2d-perso` et `hackenia-monde2d-suite`.

Marche plus rapide (150 / course 240) ; les bumpers jaunes des parties déjà jouées ne s'affichent que dans le chapitre en cours.
Chapitre I : départ à l'entrée du Bois Tendre (Kayla et Hilam y attendent). Partie neuve ou ancienne préférence « carte » : entrée directe dans le monde 2D (une seule fois, `hackenia-story-view-2d`).

### v611 : contrôle avant la 1.0
- Bouton facultatif « Aller à la suite » (`secours` de histoire.js, suite à 4 cartes ou plus) ; `degager()` sort le héros d'un obstacle posé après coup ; dessin limité à ~3,2 millions de pixels ; tests paramétrables `VW`/`VH` ; `scripts/monde2d/verifier_passages_doubles.cjs` (rectangles de passage identiques) ; test v600 à jour (`MANQUES` : images encore attendues, ex. Mela, homme du temple). Branches Android, PC et fil des parties réunies.

### v610 : images de Jo et moteur
- Réunion des chapitres 4 (gobelins, fermière, Bol), 5 (Kierzan ravagé) et 13-15 (Hydrelithes, Vox, 14.11, 14.12, 15.1). `histoire.js` : `piecesLieu(lieu)` et `actif(id)` ; le moteur charge les personnages posés de toutes les parties d'un lieu et ne montre que ceux de la partie en cours (ils ne bloquent pas la marche). L'écran d'attente de `story-v193.js` est retiré dès que le monde s'affiche. Contrôle `tests/v609-parties-presentes.cjs` (138 parties) : à lancer avant chaque réunion de branches.

### v609 : chapitre IV rétabli
- `histoire.json` avait perdu les parties c4p1, 3-5, 7-13 (et leurs `noms`/`ouvre`) à la fusion v604 ; elles sont remises depuis la v603.

### v608 : chargement animé et lampes rangées
- Écran « Chargement du monde » : anneau arc-en-ciel, dé, barre d'avancement (animations transform/opacity, un temps de peinture avant le gros calcul du sol). `scripts/monde2d/verifier_passages.cjs` contrôle lampes et torches des passages étroits.

### v607 : fins de chapitre
- Fin du chapitre VII : après la partie 9, le groupe est conduit au campement (`apres` de c7p9), à côté du feu où se joue la partie 1 du chapitre VIII (bumper déplacé près du feu).
- Si la suite de l'histoire est dans un autre lieu sans chemin dessiné, un bouton « Continuer l'histoire » (`secours` de histoire.js) y conduit, sans quitter le monde 2D.
- Écran Histoire classique : les chapitres en chiffres romains jusqu'à XV, et le chapitre en cours se revisite quand sa suite n'est pas encore en 2D.
