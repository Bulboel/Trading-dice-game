# Lexique des assets 3D du monde de Hackénia

Ce fichier est la référence unique des modèles 3D : ce que l'on possède, à quoi chacun sert, et comment les marier sans qu'ils jurent.
Partie manuelle : `scripts/lexique-3d-notes.md`. Partie automatique (poids, triangles, nœuds) : `python3 scripts/lexique-3d.py` régénère ce fichier.

## Règles d'harmonie
- Les modèles bruts sont des sculptures très lourdes (1 à 2,5 millions de triangles, textures 4k–8k). Tous passent par `scripts/optimize-monde3d.sh` : 10 000 à 30 000 triangles, textures WebP 1024 px, quelques centaines de Ko.
- Chaque modèle est normalisé dans un cube d'environ 1,9 unité : l'échelle réelle se règle à l'appel (`put(fichier, hauteur, …)`), jamais dans le fichier.
- Deux modèles de la même famille (par exemple deux murs de mine) ne se posent côte à côte que s'ils sont de la même **famille de matière** ci-dessous. Sinon on les sépare par une pièce, ou on les teinte à l'exécution pour rapprocher la dominante.
- Gris froid moussu = pierre de la mine et des entrées ; terracotta chaud = roche des collines de Berdésa ; brun boueux = terre des antres ; pierre claire + eau turquoise = sources.

## Lot 1 — « Modèles 3D 1 » (9 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `entree-mine.glb` | Entrée mine | Entrée de la mine : masse rocheuse mousseuse, galerie étayée de bois, rails | Gris froid moussu | ≈ 12 m de large, 9 m de haut | Remplace l'arche + la falaise du terrain. Le tunnel s'ouvre sur un côté : orientation à régler. |
| `couloir-pierre.glb` | Couloir en pierre standard | Tronçon de couloir (bloc de roche avec passage dallé) | **Terracotta chaud** | ≈ 6 m de long | Ne va pas avec l'entrée de la mine (gris) : à teinter en gris froid pour la mine, ou à réserver aux collines orangées. |
| `roche-standard.glb` | Assets roche standard | Lot d'une quinzaine de rochers gris (à répartir) | Gris froid | rochers de 0,3 à 1,5 m | Un seul fichier : à séparer en pièces pour semer des rochers variés. |
| `emplacement-boss-ver-geant.glb` | Emplacement boss ver géant | Fosse du ver géant : cratère boueux avec mare turquoise | Brun boueux + eau | ≈ 14 m de diamètre | Arène du boss, au fond d'une grotte. |
| `source-elementaire-b.glb` | Autre possibilité source élémentaire | Source de bubulles : jaillissement d'eau stylisé avec grosses bulles, vasque de pierre | Pierre claire + eau turquoise | ≈ 2,2 m | Style dessin animé, plus lisible que la source actuelle. Candidat au remplacement. |
| `barque.glb` | Barque | Barque en bois à rames | Bois peint | ≈ 3 m | Pour le lac rose. |
| `cerf.glb` | Cerf | Animal décoratif (statique, sans animation) | Réaliste | ≈ 1,9 m au garrot-bois | Bois du Tendre. |
| `cheval.glb` | Cheval | Animal décoratif, sellé (statique) | Réaliste | ≈ 1,6 m | Écurie, convoi. |
| `chat.glb` | Chat | Chat roux couché, se lave la patte (statique) | Réaliste, scan | ≈ 0,4 m | Village. |

Style : cerf, cheval et chat sont plus réalistes que les décors cartoon du village. Les garder petits, à distance, et ne pas les mettre au premier plan d'une scène.

## Lot 2 — « Modèles 3D 2 » (3 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `entree-dassom.glb` | Entrée ville de Dassom | Porte fortifiée : deux tours rondes, donjon central, bannière | Pierre grise sombre | ≈ 40 m de large | Façade fine (profondeur ≈ 1/4 de la largeur) : se pose comme un mur d'enceinte. Pierre grise, assortie à l'entrée de la mine ; plus froide que le palais. |
| `herbe-standard.glb` | Herbe standard (remplace nos brins d'herbe) | Touffe d'herbe détaillée avec pierres et feuilles, fond transparent | Vert vif | ≈ 1,2 m de large | 43 700 triangles : à instancier en grand nombre seulement à courte distance, sinon garder l'herbe actuelle. À tester sur téléphone avant adoption. |
| `palais-des-sages.glb` | Le palais des sages | **Zone complète** : palais blanc et bleu sur rocher, escaliers, terrasses, cour | Pierre claire + toits bleus | ≈ 90 m de large | Modèle-zone à parcourir à pied (cour, escaliers). Textures conservées à 2048 px. Teinte chaude et claire, très différente de l'entrée de Dassom (gris sombre) : si les deux se voient ensemble, réchauffer légèrement l'entrée. |

**Modèles-zones :** certains modèles sont des zones entières (le palais des sages, bientôt des quartiers de Dassom), où l'on circule à pied. Ils demandent un plan de collision et un sol de marche propres à chacun, comme une grotte.

## Lot 3 — « Modèles 3D 3 » (4 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `maison-arbre-brumes.glb` | Maison arbre quartier des brumes | Maison-arbre féerique à étages : tronc, plateformes, feuillage doré | Vert doré, féerique | ≈ 9 m de haut | Quartier des brumes féeriques (Dassom). Source de 7 millions de triangles, ramenée à environ 45 000 par décimation brutale (`scripts/decimer-sloppy.mjs`) : les détails fins sont adoucis, à juger en jeu. Lourd à répéter : 4 ou 5 exemplaires au plus dans une zone. |
| `maison-tour.glb` | Maison tour standard | Maison de ville haute et étroite en brique brune, toit d'ardoise, cheminée | Brique brune + ardoise | ≈ 11 m de haut | Quartier noble ou marchand de Dassom. Plus sombre et plus urbaine que les chaumières de Berdésa : ne pas les mélanger dans le même village. |
| `rails-pieces.glb` | Cartoon Railroad Track Pieces | Trois pièces de rail : tronçon droit, courbe, tronçon court | Cartoon, traverses orange vif | ≈ 2 m par pièce | Un seul fichier à séparer en 3 pièces. Les traverses orange vif jurent avec la mine sombre : à teinter en brun bois à l'exécution. |
| `mur-pierre-ruine.glb` | Mur de pierre partiellement détruit | Pan de mur de pierre éboulé (fin) | Pierre vert-gris | ≈ 4 m de long, 1,2 m de haut | Enceintes en ruine, bord de mine. Proche de la pierre de l'entrée de la mine. |

## Lot 4 — « Modèles 3D 4 » (6 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `maison-arbre-myconides.glb` | Maison arbre quartier des myconides | Habitation myconide : masse de racines noueuses couverte de mousse | Brun sombre + mousse | ≈ 8 m | Quartier myconide souterrain. Décimation brutale (5,4 M → 41 000 triangles). |
| `maison-arbre-brumes-b.glb` | Maison arbre, quartier des brumes | Tour-arbre étroite couverte de lierre, balcon et échelle | Vert sombre feuillu | ≈ 10 m | Seconde variante des brumes. Plus sombre que `maison-arbre-brumes.glb` (olive doré) : les mélanger en teintant la première vers le vert, ou les séparer par une placette. Décimation brutale (5,2 M → 38 000 triangles). |
| `paroi-caverne-myconides.glb` | Mur paroi caverne myconides | Panneau de paroi à coulées et stalactites | Rose saumon (grès) | ≈ 6 m de haut, 3 m de large | Caverne myconide. Se pose en panneaux alignés ; ses couleurs ne vont ni avec la mine (grise) ni avec le palais. |
| `paroi-grotte-jumeaux.glb` | Paroi grotte des jumeaux | Panneau de mur en pierre noire gravée de runes bleues lumineuses | Noir + bleu lumineux | ≈ 5 m de long, 2,7 m de haut | Grotte des jumeaux : va avec ses salles bleues (sphère, portail). Les runes brillent : l'éclairage de la grotte les met en valeur. |
| `porche-mine.glb` | Porche mine entre deux salles | Arche de pierre éboulée entre deux salles | Gris froid | ≈ 6 m de large | Passage entre deux salles de la mine ; même pierre que l'entrée de la mine. |
| `poule.glb` | Poule | Poule cartoon (statique, sans animation) | Cartoon coloré | ≈ 0,6 m | Village de Berdésa. Style cartoon, plus proche des décors que le cerf et le cheval. |

## Lot 5 — « Modèles 3D 5 » (5 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `maison-fee-pachie.glb` | Maison féé Pachié | Château-fleur de fée : tour de lotus rose, tourelles, escalier de bois, cascade | Rose vif + bois + vert | ≈ 14 m de haut | Maison de Pachié, seul bâtiment très coloré : à isoler visuellement du reste. 54 000 triangles. |
| `salle1-grotte-jumeaux.glb` | Première salle grotte des jumeaux | **Zone complète** : salle sombre en pierre noir-violet, estrade avec cristal bleu-violet au centre, torches, murs sur trois côtés | Noir violacé + bleu | ≈ 40 m de côté | Première salle de la grotte (T2/T3). Décimation brutale (4 M → 56 000 triangles) : à vérifier qu'aucun trou n'apparaît dans le sol. Va avec `paroi-grotte-jumeaux.glb`. |
| `sol-grotte-jumeaux.glb` | Sol grotte des jumeaux | Dalle de sol : grandes dalles de pierre | **Gris clair, presque blanc** | ≈ 10 m de côté | Beaucoup trop clair pour la grotte sombre : à teinter fortement en gris-bleu sombre. |
| `sol-mine.glb` | Sol mine | Dalle de sol : pavés de pierre sombres, quelques pavés manquants, pointes dessous | Gris sombre | ≈ 8 m de côté | Pavés non jointifs : à poser sur un sol de roche sombre pour cacher les trous. |
| `paroi-roche-mine.glb` | Paroi de roche mine | Bloc de paroi rocheuse | **Noir charbon** | ≈ 6 m de large, 4 m de haut | Plus sombre que l'entrée de la mine (gris moussu) : on teinte vers le gris moussu ou on les sépare par la porte. |

**Plusieurs pièces de la même mine :** l'entrée (gris moussu), le porche (gris froid), le sol (gris sombre) et la paroi (noir charbon) vont ensemble si on réchauffe légèrement la paroi et si on garde le sol à l'ombre.

## Lot 6 — « Modèles 3D 6 » (5 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `structures-magiques.glb` | Magic structures 3D | Collection de 8 structures magiques sur socles : portails dorés à cadre bleu, anneau, autels, piliers | Or + bleu lumineux | ≈ 3 m par pièce | Un seul fichier à séparer en 8 pièces. Se marie avec le portail de la grotte et la zone du cristal. |
| `quartier-primes-griffon.glb` | Quartier des primes avec griffon doré | **Zone complète** : quartier des primes de Dassom, château à tours, maisons, ruelles, barques | Brun-bois sombre | ≈ 120 m de côté | Décimation brutale (3,9 M → 88 000 triangles). Des barques isolées flottent autour : à regarder en jeu. Le griffon doré n'est pas lisible à cette échelle. |
| `quartier-noble-dassom.glb` | Quartier noble de Dassom | **Zone complète** : maisons à colombages autour d'une place dallée avec fontaine | Brun-bois sombre, place crème | ≈ 100 m de côté | **À éclaircir en teintes blanches** (demande de l'auteur) : teinte claire à l'exécution sur les murs ; la place est déjà crème. Même famille de bois sombre que le quartier des primes : les deux quartiers sont assortis. |
| `source-bubulle-a.glb` | Source bubulle (à adapter, rétrécir, lueur bleutée) | Disque de pierre à eau bleue luminescente + deux lanternes de pierre | Bleu + pierre sombre | disque ≈ 2 m | Variante rune/disque de la source. À rétrécir et à rehausser d'une lueur bleutée au centre du cercle (consigne de l'auteur) : lueur ajoutée à l'exécution. Les lanternes sont séparables. |
| `stalagmite-bleue.glb` | Stalagmite bleu magie grotte jumeau | Groupe de 5 stalagmites bleu-vert sombre | Bleu-vert sombre | ≈ 1,5 à 3 m | Grotte des jumeaux. Les pièces sont groupées : se pose en bosquet. |

## Lot 7 — « Modèles 3D 7 » (3 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `sol-collection.glb` | Sol collection utilisable | Collection de 6 disques de sol : parquet rouille en chevrons (×2), mosaïque blanche, planches de bois, pavés sombres, mosaïque turquoise | Mixte (6 matières) | ≈ 2 m de diamètre chacun | Un seul fichier à séparer en 6 pièces. Ce sont des disques, pas des dalles carrées : à poser comme des tapis ou des places rondes (puits, estrade). Chaque disque a sa place : parquet pour la taverne, mosaïque blanche pour le quartier noble, pavés pour la mine. |
| `stalagmite-glace.glb` | Stalagmite glace | Deux pointes de glace bleu pâle | Glace | ≈ 3 m | Modélisées **pointe vers le bas** (stalactites) : à retourner pour faire des stalagmites. |
| `temple-standard.glb` | Temple standard | Temple en pierre claire à bannières bleues et ornements dorés, grand escalier, toit à étages | Pierre claire + bleu + or | ≈ 25 m de large | Même palette que le palais des sages (pierre claire, bleu, or) : les deux se marient. |

## Lot 8 — « Modèles 3D 8 » (3 modèles)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `paroi-taverne.glb` | Mur paroi taverne | Panneau de mur de taverne : lambris bordeaux, arcatures ogivales, filets dorés | Bordeaux + or | ≈ 4 m de long, 2,3 m de haut | Vide au centre (zone claire) : se pose devant un mur ou une fenêtre. |
| `cheminee-taverne.glb` | Cheminée de taverne | Grande cheminée de pierres avec foyer garni de braises, dalles au sol | Gris pierre + braises orange | ≈ 4 m de haut | Décimation brutale (930 000 → 44 000 triangles) ; le rendu reste net. Les braises peuvent recevoir une lumière orange animée. |
| `taverne-assets.glb` | Taverne assets | Collection de mobilier de taverne : comptoir, tonneaux, escalier, tables, tabourets, étagère, cheminée, nappe | Bois brun chaud | pièces de 0,5 à 3 m | Un seul fichier à séparer en pièces. Se marie avec `paroi-taverne.glb` (bois bordeaux) et la cheminée. |

## Lot 9 — « Modèles 3D 9 » (6 modèles, archive « Modeles 3D 1.rar » du 22/12)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `etal-epices-bazar.glb` | Meshy AI Spice Bazaar Stall | Étal d'épices : comptoir de bois, sacs et bols d'épices, tapis tendu en auvent, lanternes | Bois sombre + rouge, orange, vert | ≈ 3 m de large, 3 m de haut | Quartier marchand de Dassom. Source de 4,6 M de triangles, ramenée à 38 600 (le simplificateur ne descend pas plus bas sans abîmer les sacs). Lourd à répéter : 3 ou 4 étals au plus dans une rue. Le tapis rouge est le seul point vif : il va avec la taverne bordeaux. |
| `pont-traversee-eau.glb` | Pont de traversée pour passer au-dessus de l'eau | Pont de bois voûté à garde-corps de branches, feuilles, lanternes aux extrémités | Bois chaud + feuillage doré | ≈ 6 m de long, 2 m de large | **Pont à parcourir à pied** : le plan de marche (planches) est à poser en collision au branchement, et non la voûte vue de côté. Se marie avec les maisons-arbres des brumes ; trop féerique pour la mine. 3,1 M → 21 700 triangles. |
| `siege-trone-fee-pachie.glb` | Siège trône de fée Pachié dans sa maison | Trône de feuille : dossier en feuille, ailes de fée translucides, coussin vert | Vert + bois noueux | ≈ 1,6 m de haut | Intérieur de `maison-fee-pachie.glb`. Même style et même vert que la table. 20 700 triangles. |
| `table-fee-pachie.glb` | Table dans maison fée Pachié | Table ronde sur pied de racines, fleurs, champignons, cristal rose | Bois noueux + vert + rose | ≈ 1,2 m de haut, 1,6 m de large | Intérieur de la maison de Pachié, avec le trône. 17 800 triangles. |
| `sol-quartier-teintable.glb` | Sol parfait pour quartier noble, brumes, marchand ou primes (teintable) | Dalle carrée de pavés de pierre, jointoyée (sans trou) | Gris-brun sombre, neutre | ≈ 8 m de côté, épaisseur ≈ 0,3 m | Sol de marche des quartiers de Dassom : on le teinte à l'exécution pour chaque quartier (crème pour les nobles, chaud pour les marchands, sombre pour les primes). Dalles jointives : à tuiler sans couture. Garde de vraies arêtes : 378 000 → 22 700 triangles sans effacer les joints. |
| `tour-astronomie-brumes.glb` | Tour d'astronomie pour le quartier des brumes | Tour de pierre étroite à toits d'ardoise, tourelles, coupole avec lunette | Pierre claire + ardoise sombre | ≈ 18 m de haut | Quartier des brumes de Dassom. Plus froide et plus sobre que les maisons-arbres : en faire un repère visuel, pas un voisin direct. 2,4 M → 24 300 triangles. |

Rendus d'essai sur écran de téléphone : `/mnt/project-files/modeles-3d-serie-9/planche-telephone.png`. Le brut reste dans l'archive « Modeles 3D 1.rar » ; l'allègement se refait avec `scripts/optimize-monde3d.sh "<source>" <nom> <ratio>` (ratios utilisés : étal 0,004 ; pont 0,007 ; trône et table 0,5 ; sol 0,06 ; tour 0,01).

## Lot 10 — « Modèles 3D 10 » (5 modèles, archives « Modeles 3D 2.rar » et « 2 bis.rar », identiques)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `maison-champignon-myconides-a.glb` | Maison champignon quartier des myconides | Maison-champignon à chapeau brun-violet, taches rose lumineux, fenêtres chaudes, cheminée de pierre | Brun + violet lumineux | ≈ 7 m de haut | Quartier myconide : va avec `maison-arbre-myconides`. 3,5 M → 27 900 triangles, rendu net. |
| `maison-champignon-myconides-b.glb` | Maison champignon quartier myconides | Maison-champignon à chapeau rouge à pois, base de racines et champignons, porte et escalier | Rouge + brun-vert | ≈ 9 m de haut | Seconde variante myconide, plus colorée que la première : les alterner dans le quartier. 1,7 M → 75 700 triangles (décimation brutale `scripts/decimer-sloppy.mjs` à 5 %, car le simplificateur normal ne descendait pas sous 277 000). **Lourde** : 2 ou 3 exemplaires au plus par zone. |
| `maison-simple-brumes.glb` | Maison simple quartier des brumes (aussi déco marchand ou primes) | Petite maison à toit de bardeaux moussu qui retombe en vague, cheminée de pierre, perron | Bois, mousse, pierre | ≈ 6 m de large | Passe-partout : brumes, marchand ou primes. Plus rustique que `maison-tour`. 111 000 → 27 700 triangles. |
| `maison-tour-campagne.glb` | Maison tour de campagne | Maison-tour de pierre claire à colombages orange, lucarnes, oriel, lierre | Pierre claire + orange + ardoise brune | ≈ 12 m de haut | Dassom ou campagne. Plus claire et chaleureuse que `maison-tour` (brique brune). 3,7 M → 42 800 triangles. |
| `lampe-flottante-fee-pachie.glb` | Lampe flottante dans la maison fée Pachié | Lanterne noire à vitres violettes translucides, pendentif de cristal | Noir + violet lumineux | ≈ 1,5 m de haut | Intérieur de Pachié. Se pose en suspension ; une lueur violette ajoutée à l'exécution la mettra en valeur. 1,56 M → 23 400 triangles. |

Rendus d'essai sur écran de téléphone : `/mnt/project-files/modeles-3d-serie-9/planche-telephone-2.png`. Ratios d'allègement : champignon a 0,008 ; champignon b sloppy 0,05 puis 0,9 ; maison simple 0,25 ; tour de campagne 0,006 ; lampe 0,015. Aucun remblai ni rempart dans ce lot : pour fermer Dassom, les murs utiles restent `entree-dassom` (porte fortifiée) et `mur-pierre-ruine` (trop bas, 1,2 m).

## Lot 11 — « Modèles 3D 11 » (7 modèles, archive « Modeles 3D 3 bis.rar »)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `banc-quartier-noble.glb` | Banc quartier des nobles | Banc de bois noueux au dossier en arbre, coussin vert | Bois + vert | ≈ 1,8 m de large | À poser par deux ou trois près d'un buisson (consigne de l'auteur). 2,6 M → 20 800 triangles. |
| `boutique-magique-brumes.glb` | Boutique magique quartier des brumes | Petite boutique de pierre à coupole bleue et or, toit d'ardoise bleue, auvent violet, fiole en enseigne | Pierre + bleu + violet | ≈ 8 m de haut | Quartier des brumes. Colorée : repère visuel, pas à répéter. 29 800 → 25 500 triangles. |
| `champignon-myconides.glb` | Champignon quartier des myconides | Arbre-champignon géant à chapeaux bleu-vert luminescents, cristaux | Bleu-vert luminescent | ≈ 8 m de haut | Décor du quartier myconide. 2,6 M → 74 200 triangles : lourd, 2 ou 3 au plus par zone. |
| `meuble-salon-fee-pachie.glb` | Petit coin salon de la maison fée Pachié | Grand buffet-vitrine de bois sombre à fioles violettes | Bois sombre + violet | ≈ 2,5 m de haut | Intérieur de Pachié. Mince (profondeur ≈ 1/3 de la largeur) : à plaquer contre un mur. 1,9 M → 27 200 triangles. |
| `fiole-poussiere-fee.glb` | Fiole de poussière de fée donnée par les myconides | Grande fiole de verre à poussière d'étoiles bleu-violet, socle et bouchon sculptés | Violet + bleu lumineux | ≈ 0,3 m (objet) | Objet de quête ou décor : à agrandir pour un décor, lueur ajoutée à l'exécution. 2,2 M → 17 300 triangles. |
| `forgeron-marchand.glb` | Forgeron marchand extérieur quartier marchand | Forge en plein air : auvent de toile sur poteaux, foyer de braises, chaudron, établi | Bois + braises orange | ≈ 5 m de large | Quartier marchand de Dassom. 1,0 M → 26 100 triangles. Braises à éclairer en orange animé. |
| `entree-berdesa.glb` | Entrée Berdésa | **Remparts** : porte double en bois ferré entre deux piliers de pierre à braseros, murs de pierre de part et d'autre | Pierre grise + bois sombre | ≈ 12 m de large, 5 m de haut | Entrée du village de Berdésa. Mur fin (profondeur ≈ 1/5 de la largeur) : utilisable aussi comme pan de rempart ou comme porte secondaire pour fermer Dassom et délimiter les zones (porte close, sans passage). Gris, assorti à `entree-dassom`. 570 000 → 22 800 triangles. |

Rendus d'essai sur écran de téléphone : `/mnt/project-files/modeles-3d-serie-9/planche-telephone-3.png`. Ratios d'allègement : banc 0,008 ; boutique 0,6 ; champignon 0,008 ; meuble 0,012 ; fiole 0,008 ; forgeron 0,025 ; entrée 0,04.

## Lot 12 — « Modèles 3D 12 » (1 modèle, archive « Champignon quartier des brumes et myconides.rar »)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `champignon-brumes-myconides.glb` | Champignon quartier des brumes et myconides | Grand champignon à chapeau rose-violet sur un socle de terre, racines, petits champignons colorés et herbes | Rose, violet, terre brune | ≈ 5 m de haut | Commun aux brumes et aux myconides. Source de 4,4 M de triangles dont la texture est éclatée en ilots minuscules : toute décimation normale la déchirait. Allégé par `scripts/decimer-couleurs-sommets.mjs` : 60 000 triangles, **sans texture**, couleurs portées par les sommets (360 Ko). Rendu un peu lissé et facetté de près, correct de loin. Moins lourd que le champignon bleu-vert. |

Rendu d'essai sur écran de téléphone : `/mnt/project-files/modeles-3d-serie-9/rendu-champignon-brumes-myconides.png`.

## Lot 13 — « Modèles 3D 13 » (archive « Nouveaux Modeles 3D.rar »)
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `etagere-potions.glb` | Meuble étagère à potions | Grande étagère de bois brun à portes dorées : fioles, pots, livres, crâne d'oiseau, cristaux | Bois brun + couleurs vives | ≈ 2,5 m de large, 2,4 m de haut | **Pachié** (mur du fond), mais va aussi à la boutique magique des brumes. Mince (profondeur ≈ 1/9 de la hauteur) : à plaquer contre un mur. 4 500 triangles seulement, déjà léger. |
| `plantes-lumineuses-brumes.glb` | Plantes lumineuses quartier des brumes | Tige courbe moussue portant des lanternes-fleurs orange et rose | Vert sombre + orange rosé lumineux | ≈ 2 m de haut | **Pachié** (coin ou plafond) et rues des brumes. Les fleurs peuvent recevoir une lueur chaude à l'exécution. 393 000 → 23 600 triangles. |
| `lanterne-champignon.glb` | Lanterne champignon quartier brume et myconide | Réverbère : tronc vrillé de lierre, lanterne suspendue à chapeau violet à pois | Brun + violet + lueur crème | ≈ 3 m de haut | **Pachié** (une ou deux) et rues des brumes et des myconides. Lumière ponctuelle à poser dans la lanterne. 2,8 M → 22 600 triangles. |
| `portail-caleizis.glb` | Portail pour passer et rencontrer Caleizis | Arche de pierre claire à cristaux violets et or, tourbillon violet, marches | Pierre claire + violet + or | ≈ 6 m de haut | Rencontre avec Caleizis (déjà dans `caleizis.glb`). Même palette violet et or que `structures-magiques`. Le tourbillon peut être animé (rotation de la texture). 1,25 M → 25 000 triangles. |
| `carrefour-pave.glb` | Carrefour pavé | Carrefour en croix de pavés gris-vert, bords arrondis, plat | Pierre gris-vert | ≈ 8 m de côté | **Sol de marche** pour les rues de Dassom : se joint aux rues droites. Même gris que `entree-berdesa` et `entree-dassom`. 245 000 → 24 500 triangles. |
| `coffre-classique.glb` | Coffre classique (donjons, rapporte 10 bubulles) | Coffre de bois brun cerclé de fer, serrure ronde | Bois brun + fer | ≈ 1,2 m de large | Coffre standard des donjons et grottes : 10 bubulles. 32 000 → 22 400 triangles. |
| `beau-coffre.glb` | Beau coffre | Coffre sombre à ornements de bronze et gemmes bleues | Gris-bleu sombre + bronze | ≈ 1,3 m de large | Coffre rare (récompense de boss, salle du trésor). Se distingue du coffre classique. 5,3 M → 26 300 triangles. |
| `etal-fruits-legumes.glb` | Étal plein air fruits et légumes | Étal de branches liées à toit de claies, quatre bacs de tomates, courges, herbes | Bois brut + rouge, vert, crème | ≈ 3 m de large | Quartier marchand de Dassom et marché de village. Plus rustique que `etal-epices-bazar`. 1,8 M → 26 500 triangles. |
| `ressources-marchand.glb` | Ressources marchandes plein air quartier marchand | Tas de paniers de fruits et légumes, sacs, tissus roulés, paille, posés au sol | Brun + couleurs vives | ≈ 4 m de large, plat | À poser devant les étals. Le fichier est un seul maillage : à utiliser en bloc. 4,7 M → 44 000 triangles. |
| `deco-salon-fee-pachie.glb` | Déco salon maison Pachié | Estrade ronde de pierre sous une arche de branches en cœur, feuilles, fleurs, champignons et lucioles | Vert + rose + bois noueux | ≈ 3 m de large, 2 m de haut | **Pachié** : coin salon. Va avec le trône, la table, le buffet et la lampe. 52 000 → 28 000 triangles. |
| `maison-forfalla.glb` | Maison standard de Forfalla | Maison de pierre claire grise à toits ondulés, lucarnes, cheminée, buissons au pied | Pierre pâle + toits blanc-gris | ≈ 9 m de haut | Forfalla, ville des chapitres IX à XII (avec sa cathédrale, sur le temple d'Égide). Pâle, très différente des maisons de Dassom : ne pas les mélanger. 2,9 M → 63 300 triangles. |

Rendus d'essai sur écran de téléphone : `/mnt/project-files/modeles-3d-serie-9/planche-telephone-4.png` et `planche-telephone-5.png` (même dossier). Ratios d'allègement : étagère 1 ; plantes 0,06 ; lanterne 0,008 ; portail 0,02 ; carrefour 0,1 ; coffre classique 0,7 ; beau coffre 0,005 ; étal fruits 0,015 ; ressources 0,007 ; déco salon 0,5 ; maison Forfalla 0,01.

## Lot 14 — « NEW NEW Modèles 3D » (zip 1, 10 fichiers, plus le jardin)
Allégés avec `scripts/optimize-monde3d-qualite.sh` (textures 2048 px, qualité proche de l'original). Les packs sont un seul maillage : à découper en pièces au branchement.
| Fichier publié | Source | Rôle | Matière / famille | Taille réelle visée | Notes |
|---|---|---|---|---|---|
| `lampe-fee-pachie.glb` | Lampe maison fée Pachié | Lampe de table à abat-jour vert à gemmes et pendeloques, pied de bois tressé | Vert + bois + perles | ≈ 0,7 m | **Pachié**. 233 000 → 93 000 triangles. |
| `banc-fee-pachie.glb` | Banc pour maison fée Pachié | Banc-canapé à dossier de grandes feuilles rouges, vertes et orange, assise de cuir | Bois + feuilles d'automne | ≈ 1,6 m de large | **Pachié**. 305 000 → 152 000 triangles. |
| `chaise-palais-des-sages.glb` | Chaise chambre dans le palais des sages | Fauteuil de bois sculpté à dossier ajouré serti de turquoises, assise verte | Bois + vert + argent | ≈ 1,2 m de haut | Chambres du palais des sages (et Pachié). 220 000 → 110 000 triangles. |
| `mur-elegant-palais.glb` | Mur élégant palais des sages | Panneau de marbre blanc veiné, filets et corniche dorés | Marbre blanc + or | ≈ 4 m de large, 3,5 m de haut | Salles et cour du palais des sages ; mince (profondeur ≈ 1/6). 260 000 → 156 000 triangles. |
| `mur-panneau.glb` | Mur | Panneau de mur en pierre grise appareillée, sans ornement | Pierre grise | ≈ 4 m de large, 2 m de haut | **Mur de ville / rempart / muret** : panneau modulaire à aligner (parallèle !). 8 100 triangles, texture 2048. |
| `pack-pierres-desert-alisk.glb` | Utile pour le désert d'Alisk | Environ 100 pièces d'architecture en pierre beige : colonnes, chapiteaux, arcs, fenêtres, **créneaux et merlons**, balustrades, rosaces, obélisque, vasques, bancs | Grès beige | pièces de 0,3 à 2 m | Découpé en 80 pièces (voir plus bas). Sert à bâtir remparts crénelés, arcades et places de Dassom, et au désert d'Alisk. 1,2 M → 233 000 triangles. |
| `pack-reliques-donjon-violet.glb` | Violet Stone Dungeon Relics | Murs de pierre sombre à gemmes violettes, arche, piliers, bannière, autels, puits, tonneaux | Pierre sombre + violet | pièces de 0,5 à 3 m | Donjons et grotte des jumeaux (pierre noir-violet). 2,3 M → 230 000 triangles. |
| `pack-objets-rustiques.glb` | Rustic Woodland Props | Objets de campement : lampadaire de bois à lanterne, feu de camp, barrières, chaise, tonneau, caisses, champignons, plantes | Bois + vert + orange | pièces de 0,3 à 2 m | Bois tendre, village, campement. **Lampadaire à lanterne** (utile partout). 22 360 triangles, déjà léger. |
| `pack-glace-fantasy.glb` | Frozen Fantasy Asset Pack | Sapins enneigés, cristaux de glace, rochers, glaçons, arches et portails de glace | Bleu glacé + blanc | pièces de 1 à 5 m | **Sapins** utilisables comme arbres en bordure d'une zone froide ; cristaux et glaçons pour grottes de glace. 3,1 M → 218 000 triangles. |
| `pack-arsenal-medieval.glb` | Medieval Arsenal Montage | Une quarantaine d'armes et boucliers : épées, haches, masses, boucliers de bois et de fer, rochers lancés | Acier + bois | pièces de 0,5 à 1,5 m | Décor de forge, armurerie, râteliers, récompenses. 655 000 → 229 000 triangles. |
| `pack-jardin-fantaisie.glb` | Whimsical Garden Elements (fichier à part, Jo) | Éléments de jardin : buissons ronds, touffes, fleurs, barrières et palissades de bois, rochers roses, bancs de pierre, haies | Vert + bois + pierre rose | pièces de 0,3 à 2 m | **Verdure et clôtures** pour les places de Dassom, le village et le bois tendre. Découpé en 54 pièces (voir plus bas). 4,0 M → 283 000 triangles (3,8 Mo). |

Archive de départ : « NEW NEW Modeles 3D.rar ». Pas d'arbre feuillu de ville, de pot de fleurs, de lampadaire de ville ni de pavage dans ce lot : buissons et haies (jardin), sapins de glace, lampadaire rustique.

### Packs découpés en pièces (nœuds `piece-NNN`)
`pack-jardin-fantaisie` (54 pièces), `pack-objets-rustiques` (29) et `pack-pierres-desert-alisk` (80) sont découpés : chaque pièce est un nœud `piece-NNN` au maillage propre, centré au sol, avec sa position d'origine en translation (le pack se recompose à l'identique). La texture est partagée. Planches numérotées : `/mnt/project-files/modeles-3d-serie-9/decoupe/<pack>.png`. Script : `scripts/decouper-pack-3d.mjs`. Utilisation : charger le pack une fois, `getObjectByName('piece-064')`, cloner.
- **`pack-pierres-desert-alisk`** : créneaux et merlons 064 (muret crénelé), 052 (tourelle crénelée), 056 et 028 (blocs de mur), 029 et 005 (piliers de pierre, 005 avec toit de tuiles), colonnes 006, 033, 051 et 020 (cassée), chapiteaux 008, 009, 011, arcs 003, 021, 038, 046, fenêtres 012, 023, 034, rosaces 001, 013, 025, bancs 053, 067, vasques 016, 027, 031, 063, 069, 076 (bacs), 037 (puits), obélisque 077, fleur de lys 048, 035, 040, 044 (frises), pyramide de pilier 078, tombe 074, rochers 004, 058, 080.
- **`pack-jardin-fantaisie`** : massifs ronds et vignettes de jardin 001 à 008, 014, 037 ; buissons ronds 013, 032, 034 ; massifs de fleurs 012, 021, 023, 026, 028 ; barrières de bois 009, 011, 025, 039, 044, 048 ; couronnes de lierre 007, 040, 041 ; touffes et plantes 010, 019, 020, 024, 027, 029 à 031, 033, 035, 036, 038, 042, 047, 050.
- **`pack-objets-rustiques`** : souche 001, bûche 002, cercle de pierres de foyer 003, caisse 004, champignons 005, 019, 021, tonneau 006, planches 007, 010, 011, 028, lanterne 008, flamme 012 et 018, bûche enflammée 018, bassin 013, cannes 014 et 015, fagots 009, 016, 017, cristaux violets 023 à 027, rocher 029.

### Buissons (fichiers à part)
| Fichier publié | Source | Rôle | Notes |
|---|---|---|---|
| `buisson-lowpoly.glb` | Meshy lowpoly bush | Buisson rond à grandes feuilles facettées, pot visible dessous | ≈ 1 m. Style cartoon, assorti aux maisons de Berdésa. 1,9 M → 48 000 triangles. |
| `buisson-03.glb` | Meshy Bush 03 | Haie dense de feuilles de lierre, en barre | ≈ 3 m de long. Haie ou bordure de place et de jardin. 6,3 M → 190 000 triangles. |

## Refonte qualité (priorité à l'esthétique)
Jo : « la qualité plutôt que la quantité ». Les modèles vus de près ont été refaits depuis leurs originaux avec `scripts/optimize-monde3d-qualite.sh` (textures WebP 2048 px, erreur de simplification faible, 100 000 à 280 000 triangles). L'ancienne version légère est conservée sous `<nom>-lod.glb` pour le lointain. Mêmes noms, échelle et orientation : les scènes n'ont rien à changer, mais **peu d'exemplaires** par zone (un modèle de 150 000 triangles ne se répète pas vingt fois).

| Modèle refait | Triangles avant → après | Remarque |
|---|---|---|
| `beau-coffre` | 26 000 → 158 000 | gemmes et bois nets |
| `etal-epices-bazar` | 38 600 → 160 000 | bols et sacs ronds, plus de facettes |
| `forgeron-marchand` | 26 000 → 125 000 | l'original est lui-même un peu mou, c'est sa texture |
| `maison-champignon-myconides-b` | 75 700 → 278 000 | **lourd** (6 Mo) : 1 ou 2 exemplaires, avec son `-lod` au loin |
| `maison-forfalla` | 63 000 → 115 000 | |
| `maison-simple-brumes` | 27 700 → 99 800 | |
| `maison-tour-campagne` | 42 800 → 129 600 | |
| `meuble-salon-fee-pachie` | 27 000 → 112 000 | étiquettes des tiroirs lisibles |
| `ressources-marchand` | 44 000 → 140 000 | |
| `etal-fruits-legumes` | 26 500 → 124 000 | |
| `cheminee-taverne` | 44 000 → 130 600 | refaite depuis « ancien 8 » : pierres, braises et bûches nettes (l'ancienne était écrasée) |
| `entree-mine` | 25 000 → 125 500 | refaite depuis « ancien 1 » : roche et poutres plus nettes de près |
| `paroi-taverne` | 14 200 → 13 900 | refaite depuis « ancien 8 » (texture 2048) ; plaque centrale parasite supprimée : arcade ouverte |
| `entree-dassom` | 70 000 → 195 000 | refaite depuis « ancien 2 » : pierre, herses et bannières nettes |
| `temple-standard` | 60 000 → 210 000 | refait depuis « ancien 7 » |
| `palais-des-sages` | 70 000 → 283 000 | refait depuis « ancien 2 », textures 3072 px : le sol dallé n'est plus flou. **Le ciel visible côté sortie vient du modèle lui-même** (l'original est ouvert à cet endroit, face à la sortie) : à fermer dans la scène (remparts, brume, fond de roche), pas dans le fichier |
| `maison-fee-pachie` | 54 000 → 247 000 | refaite depuis « ancien 5 » : vitraux, fleur et escalier nets (4,5 Mo) |
| `salle1-grotte-jumeaux` | 56 000 → 399 000 | refaite depuis « ancien 5 » : zone complète, sol dallé propre sans bosses, murs, torches et cristal nets (4,4 Mo). À charger seule, avec sol de marche et collisions |
| `maison-arbre-brumes` | 45 000 → 244 000 | refaite depuis « ancien 3 » (source 7,3 M) : feuillage, balcons et tourelles nets au lieu de déchiquetés. Maillage soudé par position puis simplifié, textures 2048 |
| `maison-arbre-brumes-b` | 38 000 → 219 000 | refaite depuis « ancien 4 » : lierre et balcon nets |
| `maison-arbre-myconides` | 41 000 → 250 000 | refaite depuis « ancien 4 » : mousse, cabane et racines nettes |
| `maison-tour` | 35 000 → 168 000 | refaite depuis « ancien 3 » : briques et fenêtres nettes |
| `mur-pierre-ruine` | 30 000 → 146 000 | refait depuis « ancien 3 » |

Archives « ancien 1 » et « ancien 8 » comparées aux modèles du dépôt : cerf, cheval, chat, barque, source élémentaire, rochers, couloir de pierre et fosse du ver géant sont bons de près (laissés tels quels). Archives « ancien 2 » et « ancien 7 » : `herbe-standard`, `sol-collection` et `stalagmite-glace` sont corrects de près (laissés tels quels). Archive « ancien 5 » : `sol-grotte-jumeaux`, `sol-mine` et `paroi-roche-mine` sont corrects (laissés tels quels). Archives « ancien 3 » et « ancien 4 » : `rails-pieces` (déjà l'original), `paroi-caverne-myconides`, `paroi-grotte-jumeaux`, `porche-mine` et `poule` sont corrects (laissés tels quels). `taverne-assets` n'a pas été jugé de près.
Jugés bons de près et laissés tels quels : banc, boutique magique, carrefour pavé, coffre classique, déco salon de Pachié, entrée de Berdésa, étagère, fiole, lampe, lanterne champignon, plantes lumineuses, pont, portail de Caleizis, siège, table, sol teintable, tour d'astronomie, champignon des myconides, maison champignon a.

**À remplacer, sans solution depuis l'original :** `champignon-brumes-myconides` (texture éclatée en îlots minuscules : couleurs portées par les sommets, flou de près). Il est encore utilisé par `lieux.js` : on peut le remplacer par `champignon-myconides`.
**Première série, originaux encore absents :** `arbres` et `arbres-loin` (arbres du bois, anguleux de près), seuls modèles à refaire. `quartier-primes-griffon` (mou) : l'original est dans le dossier du projet, mais Jo n'en veut que des morceaux.

## Pièces séparables d'un même fichier
Ces fichiers contiennent plusieurs objets : à découper en pièces avant usage, ce qui se fera au moment de les brancher.
`roche-standard` (≈ 15 rochers), `rails-pieces` (3), `structures-magiques` (8), `sol-collection` (6 disques), `taverne-assets` (≈ 12 pièces), `source-bubulle-a` (disque + 2 lanternes), `stalagmite-bleue` (5), `stalagmite-glace` (2).

## Pistes d'emploi par chapitre
- **Chapitre I — Berdésa / mine :** `entree-mine`, `porche-mine`, `sol-mine`, `paroi-roche-mine`, `rails-pieces`, `mur-pierre-ruine`, `roche-standard`, `couloir-pierre` (teinté), `cheval`, `chat`, `poule`, `cerf`.
- **Chapitre I — grotte des jumeaux et lac rose :** `salle1-grotte-jumeaux`, `paroi-grotte-jumeaux`, `sol-grotte-jumeaux` (teinté), `stalagmite-bleue`, `stalagmite-glace`, `structures-magiques`, `emplacement-boss-ver-geant`, `barque`, `source-elementaire-b`, `source-bubulle-a`.
- **Chapitre II — Dassom :** `entree-dassom`, `quartier-noble-dassom` (éclairci), `quartier-primes-griffon`, `palais-des-sages`, `temple-standard`, `maison-tour`, `maison-arbre-brumes` et `-b`, `maison-fee-pachie` (quartier des brumes), `maison-arbre-myconides` et `paroi-caverne-myconides` (quartier myconide), taverne (`taverne-assets`, `cheminee-taverne`, `paroi-taverne`, `sol-collection`).

Branchés (v589) : brumes (`tour-astronomie-brumes`, `boutique-magique-brumes`, `maison-simple-brumes`, `champignon-brumes-myconides`), myconides (`maison-champignon-myconides-a`/`-b`, un `champignon-myconides`, un `champignon-brumes-myconides`), place des primes (2 × `etal-epices-bazar`, `forgeron-marchand`), quartier noble (2 × `banc-quartier-noble`). Aussi branchés : `entree-berdesa` (battants retirés à l'exécution par `openGate`, passage libre, remplace les barrières du sud du village), `pont-traversee-eau` (ponton du lac rose, sol de marche `BRIDGES` dans monde.js), et l'intérieur de Pachié (`lieux.js` : trône, table, deux buffets, lampe, fiole). Pas encore branché : `sol-quartier-teintable`.

## Bumpers d'étapes (procéduraux, aucun modèle)
`assets/monde3d/bumper.js` remplace les points jaunes numérotés : socle bas, anneau doré, dôme et aura arc-en-ciel (un seul maillage additif, une seule ligne de shader). Trois états : **prochaine** étape (arc-en-ciel vif + fin rayon de lumière visible de loin), **gagnée** (lueur dorée douce), **à venir** (éteint, gris). Réglages dans `CFG` en tête du fichier. Le bouton « Lancer la partie » flotte au-dessus du bumper quand on s'approche.

## Salle d'arrivée de la mine (v587)

- `sol-mine.glb` : seules les 10 / 6 / 4 dalles les plus proches du héros existent (selon le palier de qualité, aucune au plus bas), posées sur un fond de roche sombre. Elles se déplacent avec le héros (`mineFloor`).
- `rails-pieces.glb` : le fichier est un seul maillage ; le tronçon droit est isolé par zone (`mineRails`), posé en instances, et les traverses orange sont teintées en brun bois sur une copie de la texture. La courbe et le tronçon court ne sont pas utilisés.
- `decor-torche-murale.glb` : appliques murales posées contre la paroi la plus proche, flamme bleue animée. Seules les 3 lumières les plus proches éclairent, quel que soit leur nombre.
- Lisibilité : lumière ambiante de la mine 0,55 → 1,2, brouillard 5-40 → 9-58 m, lampe du héros plus forte.

## Niveaux de détail par distance (v592)
Les modèles refaits (100 000 à 280 000 triangles) ne sont montrés qu'**près du héros** ; au-delà, sa version légère prend le relais (bascule avec une marge de 3 m). Les rayons rétrécissent quand le palier de qualité baisse (×1,2 / 1 / 0,75 / 0,55).
- **Zones de Dassom** (`dassom.js`, `lodReg`) : étals, tas de paniers 9 m ; maisons lourdes 16 m ; dalles de sol 7 m ; lanternes, plantes lumineuses, bancs 9 m. La collision est calculée sur la version légère (même emprise).
- **Dalle de sol / lanterne / plantes / banc** : `sol-quartier-teintable-lod`, `lanterne-champignon-lod`, `plantes-lumineuses-brumes-lod`, `banc-quartier-noble-lod` sont des **géométries simplifiées sans texture** (2 700 à 3 600 triangles), générées avec meshoptimizer ; elles empruntent la matière du modèle détaillé (même texture, même éclaircissement). Ne pas les utiliser seules : elles n'ont pas de texture.
- **Autres `-lod`** (étals, maisons, coffre) : les anciennes versions allégées, avec leur propre texture 1 024 px.
- **Quartiers du monde** (`lieux.js`, `maison`) : maison champignon des myconides 10 m, autres maisons et accessoires 11 à 17 m.
- **Beau coffre** (158 000 triangles) : refait à moins de 11 m, `beau-coffre-lod` (26 000) au-delà.
- **Entrée de la mine** (125 000 triangles) : refaite à moins de 26 m, `entree-mine-lod` au-delà ; **étal de fruits de Berdésa** : refait à moins de 14 m (`putLod` dans `monde.js`).
Mesure (téléphone simulé, kilo-triangles à l'arrivée, v590 → v592) : primes 389 → 668, noble 264 → 555, brumes 656 → 787, myconides 654 → 718, bois tendre 559 → 605. Sans les niveaux de détail : primes 1 873, noble 1 056.

## Dernier tour avant fusion (v592)
- **Caverne** : l'entrée du monde est déplacée à la plate-forme plane devant la bouche sud de la grotte (disque de marche de 9 m en [612,424]), anneau de retour sur le chemin, arrivée face à la grotte ; plus de groupe posé sur un éperon de falaise.
- **Porte de Dassom** : la route est refaite avec les dalles du quartier noble (`sol-quartier-teintable`, 6 colonnes × 6 rangées, versions légères au-delà de 7 m). Le sol de terre sombre (plan à -0,3 m) ne sert que de fond sous les joints ; l'exposition de la zone passe à 1,2.
- **Palais des sages** : la « paroi verte isolée » était un morceau de rempart éclairé par les rayons des bumpers (blanc/cyan/rose, additifs). Les rayons s'effacent maintenant à moins de 6 m du joueur et sont pleins à partir de 15 m (`CFG.rayonFondu` dans `bumper.js`). Le ciel visible vers la sortie est normal : le palais est une terrasse au-dessus de la ville ; le modèle d'origine du palais est redemandé à Jo.
- **Quartier des primes** : les deux étals d'épices (3 m de haut) sont collés aux façades (x = ±7,8) pour que leurs tentures ne passent plus devant la caméra.
- **Flèche de quête** : vérifiée depuis les portes, le noble, les primes, le palais, le temple, l'intérieur de la taverne, les brumes, les myconides et l'intérieur de Pachié ; elle mène toujours à la bonne porte ou au bon point.

## Lot 15 — Set d'arbres (bois tendre)

Source : `set arbres.glb` (un seul maillage de 7,7 M triangles), découpé par `scripts/decouper-pack-3d.mjs` en 15 nœuds séparés, un par arbre, chacun avec son maillage recentré au sol (le modèle entier est dans un cube ≈1,9 ; régler la hauteur réelle à l'appel). Ils remplacent `arbres` / `arbres-loin`.

- `set-arbres.glb` (3,9 Mo, textures 2048, ≈387 000 triangles pour les 15, soit ≈32 000 par arbre) : version proche.
- `set-arbres-lod.glb` (0,3 Mo, couleurs portées par les sommets, ≈2 800 triangles par arbre) : version lointaine, mêmes noms de nœuds. Un peu moins détaillée mais de même teinte ; à utiliser au-delà d'une vingtaine de mètres.
- Usage : charger le fichier, `getObjectByName('chene')`, cloner. Ne pas utiliser `gltf-transform optimize` dessus (il fusionne les nœuds).
- Planches : `set-arbres-proche.png` et `set-arbres-lointain.png`.

| nœud | rôle | hauteur (unités) | décalage du tronc dx / dz (en hauteurs) | rayon de tronc (en hauteurs) |
|---|---|---|---|---|
| chene | grand chêne vert | 0,528 | 0,02 / 0,05 | 0,12 |
| erable-orange | érable orange | 0,488 | -0,05 / 0,10 | 0,12 |
| saule | saule pleureur | 0,429 | -0,08 / -0,06 | 0,14 |
| feuillu | feuillu vert | 0,431 | 0,02 / 0,09 | 0,12 |
| cerisier | cerisier rose | 0,448 | 0,00 / 0,06 | 0,10 |
| bouleau | bouleau | 0,424 | -0,05 / 0,11 | 0,10 |
| sapin | sapin | 0,536 | -0,02 / -0,06 | 0,12 |
| palmier | palmier | 0,424 | -0,04 / 0,09 | 0,08 |
| petit-arbre | petit arbre | 0,210 | 0,03 / 0,09 | 0,12 |
| arbre-mort | arbre mort | 0,405 | 0,00 / 0,00 | 0,10 |
| buisson | buisson | 0,155 | 0,04 / -0,06 | emprise 0,48 |
| buisson-fleuri | buisson à fleurs blanches | 0,171 | 0,02 / 0,00 | emprise 0,42 |
| buisson-rochers | buisson et rochers | 0,149 | 0,03 / -0,19 | emprise 0,45 |
| souche | souche | 0,145 | 0,01 / -0,36 | emprise 0,5 |
| tronc-couche | tronc couché | 0,156 | 0,31 / 0,18 | emprise 0,6 (obstacle allongé) |

Les rayons des vrais arbres sont une estimation prudente (tronc mesuré à 12-22 % de la hauteur, puis plafonné) ; la mesure brute allait jusqu'à 0,33 pour le saule à cause des racines. Le décalage dx/dz est celui du centre du tronc par rapport au centre du modèle, à appliquer avant la rotation aléatoire. Pour buissons, souche et tronc, la valeur est une emprise au sol, pas un tronc.

## Lot 16 — Caverne des myconides et arche (zip « encore des nouveaux Modeles 3D »)

Quatre modèles, chacun d'un seul tenant (pas de pack à découper), refaits depuis les originaux avec `optimize-monde3d-qualite.sh` (textures 2048, meshopt). Planche : `lot16-caverne-arche.png`.

| fichier | contenu | triangles | taille | usage prévu |
|---|---|---|---|---|
| `arche-pierre-moussue.glb` | grande arche de pierre en ruine, colonnes corinthiennes, lierre et mousse (1,8 × 1,9 × 1,3 dans le cube normalisé ; ouverture au centre) | 284 000 | 3,6 Mo | escalier/entrée de Dassom, passage vers le quartier myconide |
| `mousse-verte.glb` | grande plaque de sol en monticules de mousse et fougères, épaisseur ≈0,28 | 213 000 | 2,4 Mo | sol de la caverne des myconides (à poser en dalles) |
| `sol-moussu.glb` | dalle plate de sol herbeux et moussu, épaisseur ≈0,12 | 244 000 | 4,2 Mo | sol de marche, remplissage |
| `pilier-roche-volcanique.glb` | pilier de roche noire effilé, haut (0,9 × 1,9 × 0,7) ; teintable ; 8k px réduits à 2048 | 4 900 | 1,7 Mo | piliers de la caverne ; retourné (tête en bas) il fait une stalactite |

Pas de stalactites séparées dans ce zip. Rien n'est branché.

## Assemblage v593 — modèles refaits placés, arbres du set, lieux de Dassom
- **Modèles refaits placés** (les anciens sont devenus les `-lod`) : `entree-dassom` (porte de la cité, `lodReg` à 50 m, aussi en fond du palais), `palais-des-sages`, `temple-standard`, `salle1-grotte-jumeaux`, `maison-fee-pachie`, `maison-arbre-brumes`, `maison-arbre-brumes-b`, `maison-arbre-myconides`. `maison-tour` et `mur-pierre-ruine` ne sont utilisés nulle part (rien à placer).
- **Palais des sages** : l'original est ouvert aussi côté sortie ; le champ `fond` de la zone (`dpalais`) pose derrière la sortie un pan de rempart (`entree-dassom-lod` de 30 m de large) pour qu'on ne voie pas le ciel.
- **Maisons lourdes** : au plus `[3,3,2,1]` maisons-arbres / Pachié détaillées à la fois selon le palier de qualité (les plus proches), les autres passent en version légère (`lodReg(..., lourd)` dans `dassom.js`, drapeau posé par `hp()` du quartier des brumes).
- **Lieux** : `lieux.js` ne garde que les intérieurs de la taverne et de la maison de Pachié. Les anciennes clairières des brumes et des myconides du bois tendre (maisons, lanternes, brumes, chemins `ROADS2`) sont supprimées : ce sont des zones de Dassom (`dbrumes`, `descalier`, caverne des myconides). Le chargement du chapitre II perd environ 25 Mo.
- **Bois tendre — arbres du set** : sept essences (chêne, feuillu, sapin, bouleau, érable orange, cerisier, petit arbre) tirées au sort avec poids et hauteur propres (tableau `TK` : nœud, poids, hauteur moyenne, décalage du tronc, rayon du tronc en hauteurs) ; hauteurs réduites d'un tiers (chêne 6,9 m) pour rester dans la proportion des héros. La forêt est éclaircie (≈310 arbres au lieu de ≈520), la haie du chemin est écartée (troncs à 7,1–8,1 m de l'axe, zone de marche inchangée à 6 m), les troncs restent infranchissables (collision au vrai tronc : 309 arbres × 8 directions, aucune traversée). Quatre niveaux en instances, avec un budget par palier de qualité (`T_RH/T_NH`, `T_RM/T_NM`, `T_RF/T_NF`) : `set-arbres-couleurs` (≈32 000 triangles par arbre, les plus proches seulement), `set-arbres-mid` (≈7 000), `set-arbres-far` (≈3 600), `set-arbres-doux` (≈2 000, version lointaine des arbres : sommets soudés par position avant la simplification, couleurs et normales moyennées, donc des houppiers arrondis et non des éclats ; remplace `set-arbres-loin` pour les arbres, `set-arbres-loin` ne sert plus qu'aux buissons éloignés). Tous sont en couleurs de sommets, éclaircis de 20 %. Le budget de détail n'est dépensé que pour les arbres **dans le champ de la caméra** (test de volume visible avec une marge, rafraîchi dix fois par seconde) : avant, les plus proches de la caméra, parfois derrière elle, prenaient le niveau 32 000 et les arbres bien visibles tombaient au niveau à 900 triangles (éclats pointus). Les arbres hors champ mais à moins de 20 m gardent seulement leur ombre (proxy invisible `set-arbres-doux`) ; les ombres des plus proches utilisent `set-arbres-far`. Poids mesuré au palier 1 (téléphone) : 0,8 à 1,16 M de triangles en forêt, égal ou inférieur à l'ancien réglage. Un arbre trop près de la caméra ou de la ligne caméra-héros rapetisse jusqu'à disparaître : le feuillage ne couvre jamais l'écran ni l'étape. Des buissons du set (`buisson`, `buisson-fleuri`, `buisson-rochers`) habillent les bords des chemins (décor sans collision).
- **Caméra et arches** : en quittant l'entrée de la caverne vers le sud, la caméra passait derrière l'arche de la falaise (écran gris-brun). Les arches posées par `door()` sont enregistrées dans `ARCHES` et la caméra s'arrête devant.
- **`set-arbres-couleurs.glb`** (2,4 Mo, sans texture) : le `set-arbres.glb` du lot 15, dont les couleurs de la texture sont reportées sur les sommets. La version texturée montre de près des rayures arc-en-ciel sur les feuillages : la décimation a mélangé des îlots d'atlas voisins dans un même triangle. Chaque sommet gardant son vrai UV, la couleur échantillonnée y est juste, et le rendu est propre. `set-arbres.glb` reste dans le dépôt (source de ce fichier) mais n'est plus chargé. `set-arbres-mid.glb` et `set-arbres-far.glb` en sont dérivés (`mk-lod`, 28 % puis 12 % des triangles), `set-arbres-loin.glb` vient de `set-arbres-lod.glb` (buissons éloignés). `set-arbres-doux.glb` (0,2 Mo) vient de `set-arbres-couleurs.glb` : sommets soudés par position (précision 0,5 mm), simplification meshopt à 2 000 triangles par modèle (erreur 0,2), couleurs et normales moyennées aux sommets soudés.
- **Falaises du terrain** : la carte peinte est plaquée du dessus, une paroi n'avait donc qu'une couleur étirée (mur brun flou autour de l'arche de la caverne). Le matériau du terrain (`terrain.js`) ajoute sur les pentes raides un bruit de roche et des strates calculés dans l'espace du monde (aucun triangle ni texture en plus ; rien ne change à plat). Les modèles de roche rangés étaient trop lourds ou trop sombres pour habiller la falaise (`paroi-roche-mine` : 40 000 triangles par panneau, noir charbon).
- **Rayon des passages** (`portalMarker`) : le cylindre de lumière était un grand panneau pâle quand on s'approchait de la porte de Dassom. Il s'estompe maintenant vers le haut (carte de transparence en dégradé) et s'efface à moins de 5 m de la caméra.

## Décor de rue v599 — quartiers de Dassom (aucun nouveau modèle)
- Les longues rues pavées des quartiers des primes, marchand et des brumes étaient vides (18 m entre deux rangées de façades). `rueDecor()` (`dassom.js`) les habille avec de la géométrie légère, sans fichier de plus : **lampadaires** de fer (lanterne `lanterne-champignon`, version `-lod` au loin, halo chaud) alignés à ±3,2 m de l'axe tous les 8 m ; **guirlandes** de fanions triangulaires d'un lampadaire à l'autre (une seule géométrie à couleurs de sommets, une palette par quartier : rouge et or aux primes, vif au marché, violet et turquoise aux brumes) ; **jardinières** de pierre à feuillage vert vif et fleurs des mêmes couleurs, au pied des façades (x = ±5,5 m).
- Les emplacements déjà pris (étals, puits, bancs, plantes, forge) sont listés dans `eviter` de chaque appel. Les fanions sont hors du plan de marche (`skipScan`) ; lampadaires et jardinières comptent comme des obstacles.
- Les pièces du pack `pack-jardin-fantaisie` n'ont pas servi pour les jardinières : elles rendaient des touffes ternes et le pack pèse 3,4 Mo.
- **Rues resserrées** : les façades sont à 6,6 m de l'axe (`RUE_X` dans `dassom.js`, 13 m de rue au lieu de 18) ; étals, forge et paniers du marché, plantes et bancs des brumes ont été rapprochés en conséquence (demande de Jo).
- **Grotte des jumeaux** : l'ouverture des portes (`door()` dans `monde.js`) n'est plus un aplat noir mais un dégradé sombre avec une lueur lointaine (bleue pour la grotte, bleu glacé pour le lac rose), qui donne de la profondeur.
- **Boules supprimées** : le `buisson-a` du décor semé du Bois tendre (touffe ronde) est remplacé par une fougère.

## Chapitre III en 3D — premier jet
- Parties branchées sur des lieux de Dassom existants (`SPOTS` de `monde.js`) : `c3p1` devant la taverne du Griffon (quartier des primes), `c3p4` quartier marchand, `c3p9` portes du palais. Les autres parties (bureau des jumeaux, labyrinthe des miroirs, Colisée, toit du palais) attendent leurs modèles.
- `c3p5` : zone `dreve` « Une zone hors du temps » = `salle1-grotte-jumeaux` (40 m) teintée violet clair, de nuit (`night:1` : pas de ciel, brouillard violet sombre `fogC`, lumière d'ambiance forte `ambI`). Sortie « Retour à Dassom » vers la place de la citadelle. Options de zone ajoutées dans `dassom.js` : `tint`, `night`, `fogC/fogN/fogF`, `ambC/ambI`.

### Murs de miroirs (faits dans Blender, chapitre III — labyrinthe)
- `mur-miroir-droit` (4 m, 2 panneaux), `mur-miroir-angle` (2 × 3 m à angle droit + pilier), `mur-miroir-impasse` (3,2 m, un grand miroir). ~1 100 triangles au total, 20–40 Ko chacun, origine au sol au centre, miroir face à +Z (glTF). Cadre violet, filets or, glace bleu pâle émissive. Pas encore placés dans une zone : le labyrinthe (parties 6 et 7) reste à composer.
- **Labyrinthe des miroirs** : zone `dlaby` (`labyCompose` dans `dassom.js`), grille 7×7 de salles de 4 m, labyrinthe parfait (tirage fixe, toutes les salles joignables), 2 pièces `mur-miroir-droit` dos à dos par mur (instances), `mur-miroir-impasse` au fond des culs-de-sac, piliers violets à chapeau or, sol à damier lilas. Collisions par blocs invisibles. Départ au sud-ouest, sortie « Retour à Dassom ». Parties `c3p6` (coin nord-est) et `c3p7`. `mur-miroir-angle` n'est pas utilisé pour l'instant (les piliers font les angles). Note : les miroirs regardent vers −Z dans le glTF.
- **`balance-monumentale`** (fait dans Blender, ~1 350 triangles, 105 Ko) : socle de pierre violette, mât, fléau doré, deux plateaux dorés à chaînes avec une lueur bleu pâle ; 8 m de haut, 11 m de large. Zone `dbalance` (`balanceCompose`) : salle sombre de 40 m, balance au centre, deux halos (bleu et or), enceinte de `mur-miroir-droit`. Partie `c3p7` (« L'obscurité et la balance »).
- **Caméra des salles** (revue v599) : dans un lieu intérieur (taverne, Pachié, caverne), la caméra qui reculait contre un mur restait à 2,6 m au moins du héros, donc derrière le mur (écran noir) quand le héros longeait la paroi opposée à la caméra. Le minimum est maintenant 1,4 m : la caméra reste dans la salle.
