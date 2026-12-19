#!/usr/bin/env python3
"""v572 — Chapitre XV « Retrouvailles et Marais de Filandrin », partie 1 « Emplettes et recettes » (voix off du MJ). Pas de duel."""
import json
P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
data = [p for p in data if p['chapter'] != 15]
TPL = {}
for p in data:
    for k in ('intro', 'victory', 'lose', 'silence'):
        for b in p.get(k) or []:
            for c in b.get('cast', []):
                if c.get('n') and not c.get('art') and c['n'] not in TPL and c.get('img'):
                    TPL[c['n']] = {x: c[x] for x in ('img', 'sz', 'pos') if x in c}
for n in ('Kala', 'Ébérien', 'Grimgors'):
    assert n in TPL, n
VO = 'Voix off'; K, E, G = 'Kala', 'Ébérien', 'Grimgors'; V = 'Le vendeur'
def bg(img, tint): return f'linear-gradient({tint}), url("{img}")'
def beat(place, speaker, text, *cast):
    l, c, b = place
    out = {'s': speaker, 't': text, 'l': l, 'c': c + (['narration'] if speaker == VO else []), 'bg': b, 'cast': []}
    for name, mood in cast:
        e = dict(TPL[name]); e['n'] = name; e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != VO else [])
        e['e'] = 'neutral'; e['mm'] = mood
        out['cast'].append(e)
    return out
VOX = ('Les rues de Vox', ['dassom-market'], bg('assets/story/vox-streets-background.webp', 'rgba(255, 255, 255, 0), rgba(10, 14, 30, 0.18)'))
SHOP = ('La grande boutique de Vox', ['dassom-market'], bg('assets/story/vox-streets-background.webp', 'rgba(255, 215, 140, 0.22), rgba(40, 24, 10, 0.4)'))
parts = [{'id': 'c15p1', 'chapter': 15, 'title': 'Partie 1 : Emplettes et recettes', 'intro': [
    beat(VOX, VO, 'Rhydra et Naïa ont besoin de deux heures pour se préparer. Les aventuriers en profitent pour se séparer en deux groupes, avant de les retrouver à l’auberge de Vox.', (K, 'neutral'), (E, 'neutral'), (G, 'neutral')),
    beat(VOX, VO, 'Bolduc et Jhimm partent vers les cuisines de l’Académie, tandis que Grimgors, Ébérien et Kala se rendent au quartier marchand de la ville.', (G, 'happy'), (E, 'neutral'), (K, 'happy')),
    beat(VOX, VO, 'Au cœur du quartier, une grande boutique attire tous les regards : une devanture élégante, baignée d’une lueur magique.', (G, 'thinking'), (K, 'surprised')),
    beat(VOX, VO, 'Derrière une immense baie vitrée, des armes et des tenues lévitent doucement, comme suspendues par des fils invisibles.', (K, 'surprised'), (E, 'surprised'), (G, 'surprised')),
    beat(SHOP, VO, 'Les trois compagnons poussent la porte. Un haut elfe magicien, tiré à quatre épingles, les accueille avec un sourire plein de grandeur.', (G, 'neutral'), (K, 'neutral'), (E, 'neutral')),
    beat(SHOP, V, 'Bienvenue, chers voyageurs, dans la plus belle boutique de Vox ! Ici, tout est enchanté, choisi avec soin, d’une qualité irréprochable.', (G, 'neutral'), (K, 'neutral')),
    beat(SHOP, V, 'J’ai de multiples merveilles à vous proposer, mais…', (E, 'neutral'), (G, 'neutral')),
    beat(SHOP, VO, 'Le vendeur marque une pause et observe les aventuriers de la tête aux pieds.', (G, 'neutral'), (K, 'neutral'), (E, 'neutral')),
    beat(SHOP, V, '… à un certain prix.', (E, 'neutral'), (G, 'neutral')),
    beat(SHOP, G, 'Une si belle boutique, ça donne envie.', (G, 'happy'), (K, 'neutral')),
    beat(SHOP, V, 'Vous avez l’œil, cher ami ! Je dis toujours que le beau attire le beau.', (G, 'happy'), (E, 'neutral')),
    beat(SHOP, VO, 'Grimgors ne s’arrête pas là. À moitié sincère, il enchaîne compliment sur compliment, à la limite de la lourdeur.', (G, 'happy'), (K, 'thinking'), (E, 'neutral')),
    beat(SHOP, G, 'Et ces vitrines… on dirait que les armes flottent juste pour vous faire plaisir. Un vrai génie !', (G, 'happy'), (K, 'thinking')),
    beat(SHOP, G, 'Une telle élégance… vous devez avoir le meilleur tailleur de tout Hacko. Ou alors c’est vous, le meilleur tailleur de tout Hacko.', (G, 'happy'), (E, 'neutral')),
    beat(SHOP, VO, 'Le vendeur prend chaque mot au premier degré, et gonfle de fierté sans se douter que ces compliments ne sont sincères qu’à moitié.', (G, 'happy'), (K, 'neutral'), (E, 'neutral')),
    beat(SHOP, VO, 'C’est alors qu’il croise le regard d’Ébérien. Son sourire se fige.', (E, 'surprised'), (K, 'neutral')),
    beat(SHOP, V, 'Attends… Ébérien ? C’est bien toi ? Nous étions dans la même classe, à l’Académie !', (E, 'surprised'), (G, 'surprised'), (K, 'surprised')),
]}]
at = next((i for i, p in enumerate(data) if p['chapter'] > 15), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre XV :', len(parts), 'partie,', len(parts[0]['intro']), 'répliques')
