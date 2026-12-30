#!/usr/bin/env python3
"""v603 — finitions de la porte nord de Dassom (à lancer une fois, après agrandir_dassom.py) :
remparts collés aux tours et à la porte, chemin pavé qui passe sous l'arche jusqu'à la forêt,
trappe de la cave, tonneau et banc adossés aux maisons (rien au milieu de la rue)."""
import json, os
R = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d')
P = os.path.join(R, 'cartes', 'dassom.json'); c = json.load(open(P)); GX, GB, T = 205, 330, c['T']
if any(o[0] == 'rempart-mur' and o[1] in (112, 300) for o in c['objets']): raise SystemExit('déjà fait')
# 1. murs qui ferment les trous entre la porte et les murs
c['objets'] = [['rempart-mur', 112, GB, {'t': 'rempart'}], ['rempart-mur', 300, GB, {'f': 1, 't': 'rempart'}]] + c['objets']
# 2. chemin sous l'arche et dans la forêt : cases pavées x 160..260, de la lisière au rempart ; plus d'arbre dessus
c['objets'] = [o for o in c['objets'] if not (o[0] in ('arbre-rond', 'sapin') and 140 < o[1] < 270 and o[2] < GB)]
rows = [list(r) for r in c['grille']]
for r in range(120 // T, GB // T + 1):
    for col in range(8, 13): rows[r][col] = 'p'
c['grille'] = [''.join(r) for r in rows]
# 3. trappe, tonneau et banc adossés (maison rouge, taverne)
H = os.path.join(R, 'histoire.json'); h = json.load(open(H))
for o in c['objets']:
    if o[0] == 'echelle-trou': o[1], o[2] = 150, 590
    if o[0] == 'tonneau' and o[1] == 226: o[1], o[2] = 176, 578
    if o[0] == 'banc' and o[1] == 262: o[1], o[2] = 312, 590
for l in h['liens']:
    if l['vers'] == 'cave-griffon': l['r'] = [134, 580, 166, 590]
json.dump(c, open(P, 'w'), separators=(',', ':')); json.dump(h, open(H, 'w'), ensure_ascii=False, indent=2)
