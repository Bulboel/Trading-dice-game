# Équilibrage des dés (v480)

Simulations IA (niveau difficile) contre IA, decks aléatoires légaux (limites du portail), 8 terrains en alternance.
Script : `node scripts/balance-dice.cjs [parties] [graine]`. Mesure : taux de victoire des decks qui contiennent le dé.

## Par rareté

| Rareté | Avant (2 268 parties) | Après v480 (1 523 parties) |
|---|---|---|
| Commun | 48,0 % | 47,5 % |
| Peu commun | 48,3 % | 48,6 % |
| Énergie | 48,4 % | 47,3 % |
| Rare | 51,6 % | 51,6 % |
| Légendaire | 54,3 % | 54,9 % |
| Divin | 53,7 % (2 × 5+) | 54,1 % (2 × 4+) |

Premier joueur : 49,3 % puis 50,5 % de victoires — pas d'avantage à commencer.

- Divins passés à 2 × 4+ : au niveau des légendaires (l'écart restant, ±1,3 %, est dans le bruit). Un deck n'a qu'un divin sur 10 dés, ce qui dilue son effet.
- Canours et Ver géant à 4+ : 49 % et 48 %, dans la norme des rares.

## Dés à surveiller (écart à plus de 2 erreurs types, simulation « avant »)

Forts : Idole d'or d'Orcus (65 %), Soryan (63 %), Bolduc légendaire (62 %), Gliska (61 %), Caleizis d'or et Maebril d'or (58 %), Max & Alastor (57 %), La nécromancienne (56 %).
Faibles : Jhimm d'argent (42 %), Sentier de glace (42 %), Araignée de foudre, Éclat de feu, Myconide, Piège à braises (43 %), Bébémentaire de vent (44 %).

Ces dés ont les mêmes dalles et le même lancer que leurs voisins : l'écart vient de la forme et de l'élément, et une partie relève du hasard (environ 8 dés sur 158 sortent à ce seuil par pur hasard).
