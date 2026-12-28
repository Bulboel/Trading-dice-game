# Monde 2D « papier découpé » (essai)

Une rue de Dassom (quartier des primes), ses remparts, la taverne du Griffon Doré et son intérieur, en 2D façon livre animé. Tout le décor vient des images de Jo (Meshy) ; le code n'ajoute que la vie (ombres douces, lueurs qui vacillent, balancement, relief). Aucun décor n'est dérivé des modèles 3D.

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

- Course (4 images par direction) ; autres héros ; arbres variés (pin, cerisier), haies, clôtures, fleurs au sol, enseignes.
- Pas testé sur un vrai téléphone, ni avec les vraies données de l'histoire (seulement le mode démo).
