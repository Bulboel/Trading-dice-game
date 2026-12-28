# Monde 2D de Hackénia (essai)

Autre direction artistique, à côté du monde 3D (qui reste intact) : on se déplace dans une rue de Dassom, en **pixel art** (style « a ») ou en **papier découpé** (style « b »).

## Voir l'essai
- Page seule : `monde2d.html` (`?style=a` ou `?style=b`). Joystick tactile ou flèches/ZQSD ; bouton A/B en bas à droite pour changer de style.
- Depuis le jeu : console, `openMonde2D('a')` ou `openMonde2D('b')` (aucun bouton pour l'instant). L'étape jouée est `c2p5` (Griffon Doré) ; le bumper lance sa scène puis `GS.duel` / `GS.complete`, comme le monde 3D.

## Contenu
- `assets/monde2d/monde2d.js` : le moteur (canvas 2D, collisions, caméra, bumper arc-en-ciel, entrée de la taverne, dialogues avec émotions). Le plan de la rue (`DECOR`, `ROUTES`) est en tête du fichier.
- `assets/monde2d/a/*.png`, `b/*.webp` : décors et héros. **Pour remplacer un décor, il suffit de remplacer l'image du même nom** (et d'ajuster `sprites.json`).
- `assets/monde2d/emotions/eberien-*.webp` : 13 poses de dialogue d'Éberien, toutes à la même échelle (`liste.json`). Une réplique peut porter `e: 'colere'`, ou le champ `cast[].e` de l'histoire (traduit par la table `EMO`).
- `assets/monde2d/sources/` : images fournies par Jo (planches d'Éberien), points de départ des détourages.
- `assets/monde2d/sprites.json`, `a/palette.json` : tailles et palette générées.

## Fabrication des images (Blender 5.3, sans interface)
Les décors viennent des modèles 3D du dépôt (`assets/monde3d/m`), rendus en vue orthographique puis retravaillés :
1. `scripts/monde2d/rendre_decor.py` (liste dans `decor.json`) : rendus bruts transparents, vue 3/4 (a) et vue de face (b).
2. `scripts/monde2d/stylise.py` (tailles dans `tailles.json`) : couleurs avivées, teintes ajoutées aux pierres grises, palette commune (k-means + couleurs fixes), contour sombre, dithering léger pour « a » ; lissage « peinture », liseré blanc de papier et ombre pour « b ».
3. `scripts/monde2d/emotions.py` : portraits d'Éberien (détourage fond noir / fond vert, échelle commune).
Commande type : `blender -b -P scripts/monde2d/stylise.py -- <rendus bruts> <rendus persos> <dossier assets/monde2d (chemin absolu)>`.

## Limites connues de l'essai
- Un seul lieu (rue + salle de la taverne dessinée par le code, sans modèle) ; pas de PNJ ; pas d'effet sonore.
- Pas encore de bouton d'accès dans les menus du jeu.
- Les images de l'essai ne sont pas dans le cache hors-ligne (`sw.js`).
