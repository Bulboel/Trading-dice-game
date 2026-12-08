#!/usr/bin/env python3
"""v506 — Plus de duels de dés dans les chapitres VIII à XIV (environ un toutes les 3 ou 4 parties).
Deux sortes d'ajouts, sans changer le récit :
- les combats déjà racontés dans le texte deviennent des duels (le levier mimique, les Hydrelithes du rempart) ;
- les parties de dés amicales, comme celles de Hilam ou de Zackarie (Bosco, les lumières de la neige,
  les soldats de Lunargent, Hilam avant le front, un marchand trop curieux, Soryan, Garor).
Le texte qui suit le combat passe dans la victoire. Le script est idempotent."""
import json

P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
part = {p['id']: p for p in data}

# Gabarit d'illustration d'un personnage : sa pose dans la partie elle-même, sinon la plus proche avant elle
ORDER = [p['id'] for p in data]


def tpl(name, pid):
    i = ORDER.index(pid)
    for p in [data[i]] + data[:i][::-1]:
        for k in ('intro', 'victory', 'lose', 'silence'):
            for b in p.get(k) or []:
                for c in b.get('cast', []):
                    if c.get('n') == name and not c.get('art') and c.get('img'):
                        return {x: c[x] for x in ('img', 'sz', 'pos') if x in c}
    raise KeyError(name)


def beat(pid, ref, speaker, text, *cast):
    """Nouvelle réplique, dans le même lieu et le même décor que la réplique `ref`."""
    out = {'s': speaker, 't': text, 'l': ref['l'], 'c': list(ref['c']), 'bg': ref['bg'], 'cast': []}
    if speaker.startswith('Journal') or speaker == 'Voix off':
        if 'narration' not in out['c'] and speaker == 'Voix off':
            out['c'].append('narration')
    for name, mood in cast:
        e = tpl(name, pid); e['n'] = name
        e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if not speaker.startswith('Journal') else [])
        e['e'] = 'neutral'; e['mm'] = mood
        out['cast'].append(e)
    return out


def add(pid, split, duel, before=(), after=(), lose=()):
    """`split` : indice de la première réplique d'intro qui vient après le combat (elle passe dans la victoire).
    `before` : répliques ajoutées juste avant le duel, `after` : en tête de la victoire, `lose` : en cas de défaite.
    Chaque réplique est (speaker, texte, [(perso, humeur)…]) ; elle reprend le décor de la réplique qui précède le duel."""
    p = part[pid]
    if p.get('duel'):
        return
    intro = p['intro']
    ref = intro[split - 1]
    keep, moved = intro[:split], intro[split:]
    p['intro'] = keep + [beat(pid, ref, s, t, *c) for s, t, c in before]
    p['duel'] = duel
    p['victory'] = [beat(pid, ref, s, t, *c) for s, t, c in after] + moved
    p['lose'] = [beat(pid, ref, s, t, *c) for s, t, c in lose]


GJ, KJ, BJ, EJ = 'Journal de Grimgors', 'Journal de Kala', 'Journal de Bolduc', 'Journal d’Ébérien'

# VIII, partie 3 — sur la route enneigée, une dernière partie avec Bosco avant son départ
add('c8p3', 3,
    {'foe': 'Bosco', 'terrain': 'glace', 'level': 'moyen', 'dice': [29, 76, 77, 79, 78, 80, 57, 3, 46, 52],
     'cards': ['Bosco', 'Bosco', 'Bosco', 'Bosco', 'Bosco']},
    before=[('Bosco', 'Une petite partie de dés avant d’aller plus loin ? Le perdant paie la prochaine tournée de neige aux fruits !', [('Bosco', 'happy'), ('Bolduc', 'happy')]),
            (GJ, 'Bolduc a sorti ses dés avant même que Bosco ait fini sa phrase.', [])],
    after=[(GJ, 'Bosco a perdu, et il a payé sa tournée de neige aux fruits avec le sourire. Il réclamait déjà une revanche.', [])],
    lose=[('Bosco', 'Hé hé ! La neige aux fruits est pour vous, les amis ! Une revanche ?', [('Bosco', 'happy'), ('Bolduc', 'sad')])])

# IX, partie 4 — les petites lumières de la neige veulent jouer
add('c9p4', 2,
    {'foe': 'Les lumières de la neige', 'terrain': 'glace', 'level': 'moyen', 'dice': [72, 74, 75, 81, 82, 83, 83, 46, 52, 61],
     'cards': ['Les lumières de la neige'] * 5},
    before=[(KJ, 'Elles tournaient autour de nous comme des enfants qui réclament une partie. Bolduc a sorti ses dés : elles ne demandaient que ça.', [])],
    after=[(KJ, 'La partie terminée, les petites lumières riaient encore en tourbillonnant autour de nous.', [])],
    lose=[(KJ, 'Les lumières ont filé en riant, ravies de leur victoire. Bolduc réclame déjà une revanche.', [])])

# IX, partie 7 — une partie de dés avec les soldats de Lunargent, à la taverne
add('c9p7', 3,
    {'foe': 'Les soldats de Lunargent', 'terrain': 'taverne', 'level': 'moyen', 'dice': [283, 283, 283, 283, 283, 283, 46, 46, 52, 52],
     'cards': ['Les soldats de Lunargent'] * 5},
    before=[('Un garde de Lunargent', 'Merci pour la tournée, l’ami ! Vous jouez aux dés, les voyageurs ? Une petite partie, pour la soif ?', [('Un garde de Lunargent', 'happy'), ('Grimgors', 'happy')])],
    after=[(KJ, 'Les soldats ont perdu leur partie… et un peu de leur méfiance avec. Grimgors en a profité pour les faire parler.', [])],
    lose=[('Un garde de Lunargent', 'Ha ! La chance est du côté de Lunargent, ce soir. On remet ça ?', [('Un garde de Lunargent', 'happy'), ('Grimgors', 'sad')])])

# XI, partie 5 — le levier mimique (combat raconté dans le texte)
add('c11p5', 3,
    {'foe': 'Le levier mimique', 'terrain': 'grotte', 'level': 'difficile', 'dice': [279, 279, 279, 254, 254, 290, 290, 47, 53, 62],
     'cards': ['Le levier mimique'] * 5},
    before=[(BJ, 'Et toute la vermine des égouts est accourue au bruit. Gourdin en main, à l’attaque !', [])],
    lose=[(BJ, 'Ce mimique a plus de dents que prévu ! Un bon coup de gourdin de plus, et il est à moi.', [])])

# XII, partie 8 — Hilam teste l'équipement neuf avant le front
add('c12p8', 5,
    {'foe': 'Hilam', 'terrain': 'ville', 'level': 'difficile', 'dice': [26, 32, 72, 45, 51, 60, 124, 295, 291, 8],
     'cards': ['Hilam'] * 5},
    before=[('Hilam', 'Un équipement neuf, ça se teste. Une dernière partie avant le front ? Cette fois, je ne retiendrai pas mes coups.', [('Hilam', 'neutral'), ('Grimgors', 'proud')])],
    after=[('Hilam', 'Parfait. Vous êtes prêts. Dassom compte sur vous.', [('Hilam', 'happy'), ('Grimgors', 'proud')]),
           (EJ, 'L’armure de Sire Grimgors a tenu bon… et son porteur aussi.', [])],
    lose=[('Hilam', 'Encore un peu rouillés ! Reprenons : le front n’attendra pas.', [('Hilam', 'happy'), ('Grimgors', 'sad')])])

# XIII, partie 2 — les Hydrelithes sortent du sol (combat raconté dans le texte)
add('c13p2', 5,
    {'foe': 'Les Hydrelithes du rempart', 'terrain': 'terre', 'level': 'difficile', 'dice': [67, 67, 67, 70, 330, 330, 330, 72, 45, 51],
     'cards': ['Les Hydrelithes', 'Les créatures chevelues', 'Les Hydrelithes', 'Les Hydrelithes', 'Les créatures chevelues']},
    after=[(GJ, 'Les premiers Hydrelithes sont retournés à la terre. Mais le monstre, lui, était toujours debout.', [])],
    lose=[(GJ, 'Les Hydrelithes nous submergent. Reculons d’un pas… puis repartons à la charge !', [])])

# XIV, partie 6 — un marchand trop intéressé par les cartes merveilleuses
add('c14p6', 6,
    {'foe': 'Le marchand insistant', 'terrain': 'ville', 'level': 'moyen', 'dice': [64, 65, 6, 10, 11, 8, 43, 44, 47, 49],
     'cards': ['Le marchand insistant'] * 5},
    before=[(KJ, 'L’un d’eux, plus insistant que les autres, ne voulait plus nous lâcher. Bolduc lui a proposé un marché : une partie de dés, et s’il perdait, il nous laissait tranquilles.', [])],
    after=[(KJ, 'Le marchand a perdu, et il a tenu parole : il est reparti en grommelant.', [])],
    lose=[(KJ, 'Le marchand jubilait… mais Bolduc n’avait jamais promis de lui vendre les cartes merveilleuses. Revanche !', [])])

# XIV, partie 8 — l'entraînement de Soryan
add('c14p8', 1,
    {'foe': 'Soryan', 'terrain': 'feu', 'level': 'difficile', 'dice': [19, 35, 75, 48, 54, 63, 66, 5, 85, 123],
     'cards': ['Soryan'] * 5},
    before=[('Soryan', 'Le feu ne pardonne pas l’hésitation. Montrez-moi ce que vous savez faire… aux dés, pour commencer.', [('Soryan', 'neutral'), ('Jhimm', 'thinking')]),
            ('Jhimm', 'Aux dés ? Je pensais que nous allions parler de magie.', [('Jhimm', 'surprised'), ('Soryan', 'neutral')]),
            ('Soryan', 'Qui sait placer ses dés sait placer ses sorts. Asseyez-vous.', [('Soryan', 'happy'), ('Jhimm', 'thinking')])],
    after=[('Soryan', 'Pas mal. La maîtrise viendra avec la pratique.', [('Soryan', 'happy'), ('Jhimm', 'happy')])],
    lose=[('Soryan', 'Trop lents. Recommencez.', [('Soryan', 'neutral'), ('Jhimm', 'sad')])])

# XIV, partie 12 — deux heures à attendre Rhydra : Garor propose une partie
add('c14p12', 10,
    {'foe': 'Garor', 'terrain': 'ville', 'level': 'moyen', 'dice': [333, 333, 36, 46, 52, 61, 21, 83, 3, 304],
     'cards': ['Garor'] * 5},
    before=[('Garor', 'Deux heures à attendre ? Mes étudiants adorent défier les aventuriers aux dés. Et moi aussi, je l’avoue.', [('Garor', 'happy'), ('Ébérien', 'happy')])],
    after=[(KJ, 'Garor a perdu avec élégance, et nous a raccompagnés jusqu’à l’auberge. Rhydra nous y attendait déjà.', [])],
    lose=[('Garor', 'L’Académie l’emporte ! Mais il vous reste du temps pour une revanche.', [('Garor', 'happy'), ('Ébérien', 'surprised')])])

open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('duels :', sum(1 for p in data if p.get('duel')))
