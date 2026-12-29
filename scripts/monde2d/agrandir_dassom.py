#!/usr/bin/env python3
"""v603 — Dassom agrandie vers le haut (DY = 280) pour une vraie sortie de grande ville : rempart nord, porte ENTIÈRE sous le bandeau,
large rue droite (x 160 à 250) de la porte jusqu'à la place, maison rouge écartée, rien au milieu, Kayla et Hilam de chaque côté.
Transformation à faire UNE SEULE FOIS sur la carte d'avant (le résultat est cartes/dassom.json, qui fait foi) : elle décale aussi tout ce qui
pointe vers Dassom (arrivées des autres cartes, parties et passages de histoire.json)."""
import json, glob, os, sys
R = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d')
DY, GX, GB = 280, 205, 330     # décalage, centre de la porte, pied du rempart
P = os.path.join(R, 'cartes', 'dassom.json'); c = json.load(open(P)); T = c['T']
assert c['hauteur'] == 1160, 'déjà agrandie'
# 1. on retire mon ancienne porte (rempart nord et couloir) et la lisière nord d'arbres
c['objets'] = [o for o in c['objets'] if not (o[0].startswith('rempart') and o[2] < 300)]
rows = [list(r) for r in c['grille']]
for r in range(8, 16):
    for col in (10, 11, 12): rows[r][col] = '.'
c['objets'] = [o for o in c['objets'] if not (o[2] < 215 and o[0] in ('arbre-rond', 'sapin') and 90 < o[1] < 630)]
# 2. décalage vers le bas de tout le contenu
n = DY // T
c['grille'] = ['.' * len(rows[0]) for _ in range(n)] + [''.join(r) for r in rows]
c['hauteur'] += DY
for o in c['objets']: o[2] += DY
c['solidesSup'] = [[a, b + DY, cc, d + DY] for a, b, cc, d in c['solidesSup']]
for k in ('porte', 'bumper'):
    if c.get(k): c[k][1] += DY
for s in c['sorties']: s['r'][1] += DY; s['r'][3] += DY
# 3. maison rouge et son jardin écartés vers l'ouest, lampadaire et haie ôtés de la rue
for o in c['objets']:
    if 200 + DY < o[2] < 340 + DY and o[1] < 235 and o[0] not in ('lampadaire',): o[1] -= 54
c['objets'] = [o for o in c['objets'] if not (o[0] in ('lampadaire', 'haie-h', 'jardiniere', 'fleurs-rouges', 'fleurs-jaunes', 'buisson') and 150 < o[1] < 262 and 200 + DY < o[2] < 340 + DY)]
c['objets'] = [o for o in c['objets'] if not (o[0] == 'lampadaire' and abs(o[1] - 236) < 4)]
# 4. rempart nord + porte, tours aux angles, forêt derrière le mur (décor hors de la zone de marche)
W = c['largeur']; add = c['objets'].append
add(['rempart-porte', GX, GB, {'a': 1, 't': 'rempart'}])
for i, x in enumerate([GX - 146, GX - 229]): add(['rempart-mur', x, GB, {'t': 'rempart'} if i % 2 else {'f': 1, 't': 'rempart'}])
for i, x in enumerate([GX + 146, GX + 229, GX + 312, GX + 395]): add(['rempart-mur', x, GB, {'f': 1, 't': 'rempart'} if i % 2 else {'t': 'rempart'}])
add(['rempart-tour', 34, GB, {'a': 1, 't': 'rempart'}]); add(['rempart-tour', W - 34, GB, {'a': 1, 'f': 1, 't': 'rempart'}])
import random; rnd = random.Random(7)
for y in range(40, GB - 100, 34):
    for x in range(14 + (y // 34 % 2) * 17, W, 34):
        if rnd.random() < .9: add([rnd.choice(['arbre-rond', 'sapin']), x + rnd.randint(-5, 5), y + rnd.randint(-4, 4), {'t': 'arbre', 'b': 1, 'a': 1, 'f': rnd.randint(0, 1)}])
# 5. large rue droite de la porte à la place : cases pavées x 160..260, du rempart à la place
rows = [list(r) for r in c['grille']]
for r in range(GB // T, (300 + DY) // T + 1):
    for col in range(8, 13): rows[r][col] = 'p'
c['grille'] = [''.join(r) for r in rows]
c['hauteur'] = len(rows) * T
c['lim'] = [44, GB - 12, W - 44, c['hauteur'] - 2]
c['spawn'] = [GX, GB + 44]
c['sorties'] = [s for s in c['sorties'] if s['vers'] != 'bois-tendre'] + [{'r': [GX - 26, GB - 14, GX + 26, GB - 6], 'vers': 'bois-tendre', 'depart': [340, 1400]}]
json.dump(c, open(P, 'w'), separators=(',', ':'))
# 6. tout ce qui pointe vers Dassom suit le décalage
for f in glob.glob(os.path.join(R, 'cartes', '*.json')):
    if f == P: continue
    m = json.load(open(f)); ch = False
    for s in m['sorties']:
        if s['vers'] == 'dassom':
            s['depart'][1] += DY; ch = True
            if m.get('nom') and 'bois' in os.path.basename(f) or os.path.basename(f) in ('bois-tendre.json', 'route.json'): s['depart'] = [GX, GB + 44]
    if ch: json.dump(m, open(f, 'w'), separators=(',', ':'))
H = os.path.join(R, 'histoire.json'); h = json.load(open(H))
for k, v in h['parties'].items():
    if v['lieu'] == 'dassom': v['y'] += DY
for l in h['liens']:
    if l['de'] == 'dassom': l['r'][1] += DY; l['r'][3] += DY
    if l['de'] == 'dassom' and l['vers'] == 'route': l['r'] = [GX - 26, GB - 14, GX + 26, GB - 6]   # la route du nord part de la même porte
    if l['vers'] == 'dassom': l['depart'][1] += DY
h['parties']['c1p1'].update(x=GX, y=GB + 100); h['parties']['c1p1']['presents'] = [{'id': 'kayla', 'dx': -38, 'dy': 6}, {'id': 'hilam', 'dx': 38, 'dy': 6}]
json.dump(h, open(H, 'w'), ensure_ascii=False, indent=2)
print('Dassom agrandie de', DY, '→', c['largeur'], 'x', c['hauteur'])
