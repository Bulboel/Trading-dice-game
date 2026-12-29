#!/usr/bin/env python3
"""v603 — Dassom : la porte de la ville est AU NORD (le texte dit « Porte nord » et « le chemin commence au nord, par le Bois Tendre »).
Ajoute un rempart nord avec sa porte, dans la colonne libre entre la maison rouge et le palais, ferme l'ancienne porte du sud.
À relancer après toute régénération de cartes/dassom.json (carte_dassom.cjs, carte_chapitre3.cjs)."""
import json, os
P = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d', 'cartes', 'dassom.json')
c = json.load(open(P)); W, H, T = c['largeur'], c['hauteur'], c['T']
GX, GY = 235, 172                                   # centre de la porte, pied du rempart
c['objets'] = [o for o in c['objets'] if not (o[0].startswith('rempart') and o[2] < 300)]
c['objets'] = [o for o in c['objets'] if not (o[2] < GY + 30 and o[0] in ('arbre-rond', 'sapin') and 100 < o[1] < W - 60)]   # lisière nord remplacée par le rempart
opt = lambda *a: list(a)
c['objets'] += [opt('rempart-porte', GX, GY, {'a': 1, 't': 'rempart'})]
for i, x in enumerate([GX - 146, GX - 229]): c['objets'].append(opt('rempart-mur', x, GY, {'t': 'rempart'} if i % 2 else {'f': 1, 't': 'rempart'}))
for i, x in enumerate([GX + 146, GX + 229, GX + 312, GX + 395]): c['objets'].append(opt('rempart-mur', x, GY, {'f': 1, 't': 'rempart'} if i % 2 else {'t': 'rempart'}))
c['objets'].append(opt('rempart-tour', 34, GY, {'a': 1, 't': 'rempart'})); c['objets'].append(opt('rempart-tour', W - 34, GY, {'a': 1, 'f': 1, 't': 'rempart'}))
# couloir pavé entre la maison rouge et le palais, de la porte à la place
rows = [list(r) for r in c['grille']]
for r in range(int(GY // T), int(300 // T) + 1):
    for col in (int((GX - 20) // T), int(GX // T)): rows[r][col] = 'p'
c['grille'] = [''.join(r) for r in rows]
c['objets'] = [o for o in c['objets'] if not (o[0] in ('haie-h', 'jardiniere', 'fleurs-rouges', 'fleurs-jaunes', 'buisson') and GX - 28 < o[1] < GX + 28 and GY < o[2] < 300)]
c['lim'][1] = GY - 12
c['spawn'] = [GX, GY + 40]
# ancienne porte du sud : fermée (aucun texte ne s'en sert)
c['solidesSup'] = [[0, H - 18, W, H]]
c['sorties'] = [s for s in c['sorties'] if s['vers'] != 'bois-tendre'] + [{'r': [GX - 26, GY - 14, GX + 26, GY - 6], 'vers': 'bois-tendre', 'depart': [340, 1400]}]
json.dump(c, open(P, 'w'), separators=(',', ':'))
print('porte nord OK', GX, GY)
