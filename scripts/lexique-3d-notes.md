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

Aucun de ces lots n'est encore branché dans le jeu : ils attendent la fin des envois.
