#!/usr/bin/env python3
"""v464 — Chapitre XII « La fin d’une histoire », raconté par Ébérien (son journal), d’après le récit du joueur. Parties c12p1 à c12p9, 1 duel."""
import json
P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
data = [p for p in data if p['chapter'] != 12]

# Gabarits d'illustration repris des chapitres précédents (repli quand une humeur n'a pas de pose dédiée)
TPL = {}
for p in data:
    for k in ('intro', 'victory', 'lose', 'silence'):
        for b in p.get(k) or []:
            for c in b.get('cast', []):
                if c.get('n') and not c.get('art') and c['n'] not in TPL and c.get('img'):
                    TPL[c['n']] = {x: c[x] for x in ('img', 'sz', 'pos') if x in c}
TPL['Bulbalina'] = {'img': 'url("assets/story/emo/bulbalina-3.webp")', 'sz': 'contain', 'pos': 'center bottom'}
TPL['Sans-chiffre'] = {'img': 'url("assets/story/emo/sans-chiffre-1.webp")', 'sz': 'contain', 'pos': 'center bottom'}
for n in ('Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm'):
    assert n in TPL, n

def bg(img, tint):
    return f'linear-gradient({tint}), url("{img}")'


JE = 'Journal d’Ébérien'
K, E, B, G, J = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm'
def beat(place, speaker, text, *cast, art=None):
    l, c, b = place
    out = {'s': speaker, 't': text, 'l': l, 'c': c, 'bg': b, 'cast': []}
    if art:
        out['cast'].append({'art': art, 'alt': art.split('/')[-1]})
    for name, mood in cast:
        e = dict(TPL[name]); e['n'] = name; e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != JE else [])
        e['e'] = 'neutral'; e['mm'] = mood
        if name == J and BRUN: e['v'] = 'jhimm-brun'  # cheveux teints tant qu’il est à Forfalla
        out['cast'].append(e)
    return out
def eb(place, speaker, text, *cast, art=None):
    """Réplique du récit d’Ébérien : quand il raconte, il est à l’image avec l’humeur de la scène."""
    if speaker == JE and not art and E not in [n for n, _ in cast]:
        cast = ((E, 'neutral'),) + cast
    out = beat(place, speaker, text, *cast, art=art)
    if speaker == JE:
        for c in out['cast']:
            if c.get('n') == E: c['k'] = ['is-speaking']
    return out
def emo(n): return {'img': f'url("assets/story/emo/{n}.webp")', 'sz': 'contain', 'pos': 'center bottom'}
Y = 'Yoris'; V = 'Velmarys'; NE = 'Les nécromanciens'; KR = 'Krak'; MB = 'Messire Balai'; MX = 'Max'; KA = 'Kayla'; HI = 'Hilam'; SO = 'Soryan'; ZA = 'Zackarie'; SA = 'Sameron'; MA = 'Maebril'
TPL[Y] = emo('yoris-1'); TPL[V] = emo('velmarys-2'); TPL[NE] = emo('necromancienne-2'); TPL[KR] = emo('krak-1'); TPL[MB] = emo('messire-balai-1'); TPL[MX] = emo('max-1')
for n in (KA, HI, SO, ZA, SA): assert n in TPL, n
SEW = ('Les égouts de Forfalla', ['night'], bg('assets/story/forfalla-sewers-background.webp', 'rgba(20, 30, 40, 0.08), rgba(6, 10, 14, 0.5)'))
TEMPLE = ('Le temple d’Égide', ['night'], bg('assets/story/egide-temple-background.webp', 'rgba(255, 230, 180, 0.04), rgba(30, 24, 16, 0.4)'))
EXIT = ('La sortie des égouts', ['night'], bg('assets/story/forfalla-background.webp', 'rgba(30, 20, 40, 0.35), rgba(8, 6, 16, 0.7)'))
COUNCIL = ('La salle du conseil', ['dassom-council'], bg('assets/story/dassom-council-background.webp', 'rgba(20, 24, 40, 0.06), rgba(10, 12, 24, 0.4)'))
HEAL = ('Le seuil de guérison', ['dassom-council'], bg('assets/story/dassom-council-background.webp', 'rgba(120, 200, 160, 0.18), rgba(10, 30, 24, 0.45)'))
TWINS = ('La chambre des nouveaux jumeaux', ['dassom-council'], bg('assets/story/dassom-guest-bedroom.webp', 'rgba(60, 70, 120, 0.18), rgba(10, 12, 30, 0.5)'))

BRUN = True
parts = []
parts.append({'id': 'c12p1', 'chapter': 12, 'title': 'Partie 1 : Trois appels', 'intro': [
    eb(TEMPLE, JE, 'À la sortie de notre combat très éprouvant sous la cathédrale de Forfalla, le médaillon s’est mis à briller : Maebril nous appelait.', art='assets/story/medallion-opening.webp'),
    eb(TEMPLE, JE, 'De façon très surprenante, mais non moins plaisante, iel ne s’est pas présenté tout nu devant nous. Iel m’a parlé directement.', art='assets/story/medallion-maebril.webp'),
    eb(TEMPLE, MA, 'Dassom est encerclée par des Hydrelithes. Rentrez au plus vite : la ville a besoin de vous pour la défendre !', (E, 'surprised'), (K, 'scared')),
    eb(TEMPLE, JE, 'Pendant ce temps, Dame Kala recevait par le miroir un message des jumeaux annonçant la même attaque… et par le cristal, un message de Velmarys.', (K, 'thinking'), (G, 'neutral')),
    eb(TEMPLE, V, 'Le groupe de Yoris est parti. Et celui de Gliska se dirige vers vous.', (V, 'neutral'), (K, 'surprised')),
    eb(TEMPLE, K, 'Velmarys, suis Yoris. Discrètement. Ne te montre pas.', (K, 'fight'), (V, 'neutral')),
    eb(TEMPLE, JE, 'Et nous sommes repartis vers la sortie des égouts, sans perdre une seconde.', (B, 'neutral'), (J, 'neutral'), (KR, 'scared')),
]})
parts.append({'id': 'c12p2', 'chapter': 12, 'title': 'Partie 2 : La porte de brindilles', 'intro': [
    eb(SEW, JE, 'Dès le début du chemin du retour, nous sommes tombés sur deux statues de gladiateurs. Nous avons choisi de courir vers la sortie plutôt que de perdre du temps dans un combat.', (G, 'fight'), (K, 'scared'), (B, 'scared')),
    eb(EXIT, Y, 'Sortez de là, les rats ! Je sais que vous êtes là-dessous.', (Y, 'proud'), (K, 'angry')),
    eb(EXIT, JE, 'La voix de Yoris. Décidés à ne pas combattre sur deux fronts, nous avons choisi de foncer sur eux.', (E, 'fight'), (J, 'fight')),
    eb(EXIT, JE, 'Sire Grimgors s’est jeté de toutes ses forces sur la porte, qui a volé au loin comme si elle n’était faite que de brindilles.', (G, 'fight'), (B, 'surprised')),
    eb(EXIT, JE, 'Sachant ce qui nous attendait dehors, et sur la suggestion de mes acolytes, je leur ai envoyé directement une boule de feu.', (E, 'fight'), (Y, 'angry')),
]})
parts.append({'id': 'c12p3', 'chapter': 12, 'title': 'Partie 3 : Yoris', 'intro': [
    eb(EXIT, JE, 'Yoris nous attendait, entouré de ses deux nécromanciens.', art='assets/story/cards/p83.webp'),
    eb(EXIT, Y, 'Tiens, tiens… Kala. Tu n’as jamais su rester à ta place, même sous mes ordres.', (Y, 'proud'), (K, 'angry')),
    eb(EXIT, K, 'Tu n’es plus mon commandant, Yoris. Et ce soir, tu vas payer.', (K, 'angry'), (Y, 'proud')),
    eb(EXIT, JE, 'Après quelques piques à l’intention de Dame Kala, un combat intense a commencé contre Yoris et ses deux acolytes nécromanciens.', (Y, 'fight'), (NE, 'fight'), (G, 'fight')),
    eb(EXIT, JE, 'Velmarys nous a rejoints au cours de l’affrontement. Nous étions déjà éprouvés par le combat contre le parténios : celui-ci s’annonçait particulièrement difficile.', (V, 'fight'), (K, 'fight'), (J, 'scared')),
], 'victory': [
    eb(EXIT, JE, 'Nous avons vaincu. Mais Yoris n’était pas chef militaire pour rien : il a emporté Velmarys dans la tombe avec lui.', (V, 'ko'), (K, 'sad')),
    eb(EXIT, J, 'Il me l’avait demandé, à l’aube, à Forfalla. S’il tombait, il ne voulait pas que je le ramène. C’était son choix.', (J, 'sad'), (K, 'sad')),
    eb(EXIT, JE, 'Dame Kala a respecté ce choix. Elle n’a rien dit. Elle a seulement serré dans sa main la petite médaille qu’il lui avait confiée.', art='assets/story/cards/p94.webp'),
    eb(EXIT, JE, 'Nous avons récupéré l’équipement de Yoris, d’apparence démoniaque, puis franchi le portail envoyé par les jumeaux, avec Krak — qui n’avait, semble-t-il, aucune attache à Forfalla — et la dépouille de Velmarys.', (KR, 'sad'), (G, 'sad'), (B, 'sad')),
], 'lose': [
    eb(EXIT, JE, 'Yoris et ses nécromanciens nous repoussent. Reprenons nos forces, et frappons ensemble.', (E, 'sad'), (K, 'angry')),
], 'duel': {'foe': 'Yoris et ses nécromanciens', 'terrain': 'ville', 'level': 'difficile', 'dice': [69, 321, 321, 249, 250, 252, 246, 247, 251, 248],
            'cards': ['Yoris', 'Yoris', 'Les nécromanciens', 'Les nécromanciens', 'Yoris']}})
BRUN = False  # retour à Dassom par le portail : Jhimm a retrouvé sa couleur
parts.append({'id': 'c12p4', 'chapter': 12, 'title': 'Partie 4 : Le seuil de guérison', 'intro': [
    eb(COUNCIL, JE, 'Nous sommes arrivés dans la grande salle de réunion de Dassom, où les jumeaux nous attendaient.', art='assets/story/cards/p149.webp'),
    eb(COUNCIL, KA, 'Vous voilà enfin ! Et vous ramenez du monde…', (KA, 'happy'), (HI, 'neutral'), (KR, 'scared')),
    eb(COUNCIL, JE, 'Ils ont pris en charge le parténios que nous avions ramené. Nous leur avons dit que nous étions durement éprouvés : au bord du coma, nous ne servirions à rien.', (MX, 'ko'), (KA, 'thinking')),
    eb(HEAL, JE, 'Plutôt que de nous laisser nous reposer, ils nous ont conduits dans une pièce dotée d’un seuil magique, qui remet d’aplomb quiconque le traverse.', (KA, 'happy'), (B, 'surprised'), (G, 'surprised')),
    eb(HEAL, JE, 'Note à moi-même : faire quelques recherches sur ce sort. Il sera assurément vital lors de nos expéditions futures.', (E, 'thinking')),
    eb(HEAL, JE, 'Complètement remis, nous leur avons expliqué la situation, notamment nos doutes sur le sage Gliska, constamment aux côtés de Yoris. Comment aurait-il pu ignorer son escorte de nécromanciens ?', (K, 'angry'), (HI, 'thinking')),
]})
parts.append({'id': 'c12p5', 'chapter': 12, 'title': 'Partie 5 : Les Hydrelithes fusionnés', 'intro': [
    eb(COUNCIL, HI, 'Dassom est encerclée par trois Hydrelithes, fusionnés avec des élémentaires majeurs : un de feu, un de terre et un de foudre.', (HI, 'angry'), (KA, 'sad')),
    eb(COUNCIL, JE, 'L’Hydrelithe fusionné avec un élémentaire de feu…', art='assets/story/cards/p131.webp'),
    eb(COUNCIL, JE, '… celui de terre, immense…', art='assets/story/cards/p105.webp'),
    eb(COUNCIL, JE, '… et celui de foudre. Trois menaces, trois fronts.', art='assets/story/cards/p132.webp'),
    eb(COUNCIL, JE, 'Nous leur avons raconté notre propre rencontre : l’élémentaire de vent qui, presque vaincu, s’est retrouvé fusionné avec un Hydrelithe avant de s’enfuir.', (E, 'thinking'), (G, 'angry')),
    eb(COUNCIL, KA, 'Et le parténios du temple de Forfalla ? Comment s’est passée votre rencontre ?', (KA, 'thinking'), (K, 'neutral')),
    eb(COUNCIL, JE, 'Nous avons expliqué sa fusion avec Messire Balai, et ses mots : il attendait Sofia… et nous, par la même occasion.', (MB, 'sad'), (KA, 'surprised')),
    eb(COUNCIL, MB, 'Des souvenirs me reviennent… J’ai fait de mauvaises choses, dans ma vie d’avant. Je ne veux pas recommencer. Et je… je faisais de la magie.', (MB, 'sad'), (B, 'surprised')),
    eb(COUNCIL, JE, 'De la magie ? Nous n’en doutions point… Kayla a demandé à tenter de réveiller les nouveaux jumeaux en leur présentant les deux parténios, et des assistants sont partis avec Messire Balai.', (KA, 'happy'), (MB, 'happy')),
]})
parts.append({'id': 'c12p6', 'chapter': 12, 'title': 'Partie 6 : Les trois fronts', 'intro': [
    eb(COUNCIL, HI, 'J’ai établi un plan. Il y a trois fronts : Kayla et moi en prenons chacun un, et le troisième est pour vous.', (HI, 'neutral'), (G, 'proud')),
    eb(COUNCIL, HI, 'Trois sages participeront à la défense : Zackarie, Soryan et Sameron. Répartissez-les comme vous le jugerez nécessaire.', (ZA, 'neutral'), (SO, 'neutral'), (SA, 'neutral')),
    eb(COUNCIL, JE, 'Nous avons passé un certain temps à nous décider, pour choisir finalement un sage avec chaque jumeau, et un avec nous.', (K, 'thinking'), (B, 'thinking'), (E, 'thinking')),
    eb(COUNCIL, JE, 'Nous avons choisi Soryan : un maître tacticien, assurément un atout indéniable pour les combats à venir.', art='assets/story/cards/p79.webp'),
]})
parts.append({'id': 'c12p7', 'chapter': 12, 'title': 'Partie 7 : La prophétie', 'intro': [
    eb(COUNCIL, JE, 'Nous avons ensuite raconté aux jumeaux nos rencontres marquantes : le dieu Erevan, que je n’ai pas eu la chance de rencontrer, et la possible malédiction de Jhimm.', (J, 'sad'), (KA, 'thinking')),
    eb(COUNCIL, JE, 'Puis la vision de Caleïzis discutant avec Orcus, qui mentionnait notre place dans une prophétie, et les noms d’Égide et de Floréa. Et enfin la vision du Céleste, qui m’avait guidé vers le parténios de Forfalla.', art='assets/story/cards/p74.webp'),
    eb(COUNCIL, JE, 'Kayla a proposé de sonder Jhimm. Elle n’a décelé aucun maléfice. Rassurant, au vu du combat à venir !', (KA, 'happy'), (J, 'happy')),
    eb(COUNCIL, KA, 'La prophétie annonce un groupe d’aventuriers, descendants de voyageurs, touchés par des êtres divins… et qui sauveront le monde de Hacko.', (KA, 'thinking'), (HI, 'neutral')),
    eb(COUNCIL, HI, 'Bolduc a été touché par Floréa, et Jhimm par Égide. Vous êtes ce groupe.', (HI, 'proud'), (B, 'surprised'), (J, 'surprised')),
    eb(COUNCIL, JE, 'Floréa, l’incarnation de mère nature, avait béni Messire Bolduc. Et Égide venait de demander pardon à Jhimm.', art='assets/story/cards/p125.webp'),
    eb(COUNCIL, JE, 'Sauver le monde… rien que cela. Je n’ai pas su si je devais m’en réjouir ou m’en inquiéter.', (E, 'thinking'), (K, 'neutral')),
]})
parts.append({'id': 'c12p8', 'chapter': 12, 'title': 'Partie 8 : De quoi tenir le front', 'intro': [
    eb(COUNCIL, JE, 'Nous avons demandé quelques équipements de meilleure facture, pour augmenter nos chances de défendre la ville.', (G, 'neutral'), (KA, 'neutral')),
    eb(COUNCIL, JE, 'Kayla a procuré un peu d’énergie vitale supplémentaire à Messire Jhimm.', (KA, 'happy'), (J, 'happy')),
    eb(COUNCIL, JE, 'Quelques minutes plus tard, Hilam est revenu avec une armure de plates plutôt voyante pour Sire Grimgors. Je pense que nous pouvons définitivement abandonner l’idée d’être discrets à l’avenir…', (G, 'proud'), (HI, 'happy'), (E, 'blasé')),
    eb(COUNCIL, JE, 'Messire Bolduc a reçu cinq petites sacoches explosives, Dame Kala un arc enchanté, et moi un anneau qui me donnera un peu de protection pour le prochain combat.', (B, 'happy'), (K, 'proud'), (E, 'happy')),
    eb(COUNCIL, B, 'Des sacoches qui explosent ! Je sens que je vais bien m’amuser…', (B, 'happy'), (G, 'blasé')),
]})
parts.append({'id': 'c12p9', 'chapter': 12, 'title': 'Partie 9 : La fin d’une histoire', 'intro': [
    eb(TWINS, JE, 'Nous sommes allés voir les nouveaux jumeaux, mis en contact avec les deux parténios dans l’espoir de les voir se réveiller.', art='assets/story/cards/p69.webp'),
    eb(TWINS, JE, 'Rien ne s’est passé. Nous avons supposé qu’il fallait leur laisser du temps.', (MB, 'sad'), (MX, 'neutral'), (KA, 'sad')),
    eb(TWINS, K, 'Et si l’attaque de la ville n’était qu’une diversion ? Pour permettre à Caleïzis d’approcher les nouveaux jumeaux…', (K, 'thinking'), (HI, 'surprised')),
    eb(TWINS, JE, 'Nous avons suggéré de renforcer la sécurité du palais autant que possible.', (HI, 'neutral'), (G, 'neutral')),
    eb(COUNCIL, SO, 'Je suis prêt. Allons sauver Dassom.', (SO, 'neutral'), (G, 'proud'), (K, 'fight')),
    eb(COUNCIL, JE, 'Soryan nous a enfin rejoints. Une histoire s’est terminée ce soir, celle de Velmarys. La nôtre continue… et elle nous attend sur le front.', (E, 'fight'), (K, 'fight'), (B, 'fight'), (G, 'fight'), (J, 'fight')),
]})
# v475 — au moins 8 parties par chapitre : seules les deux scènes les plus courtes qui s’enchaînent sont regroupées (texte inchangé)
import sys; sys.path.insert(0, 'scripts'); from story_merge import merge
parts = merge(parts, [['c12p1'], ['c12p2'], ['c12p3'], ['c12p4'], ['c12p5'], ['c12p6', 'c12p7'], ['c12p8'], ['c12p9']], {5: 'Les trois fronts et la prophétie'})
at = next((i for i, p in enumerate(data) if p['chapter'] > 12), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre XII :', len(parts), 'parties,', sum(len(p.get('intro', [])) + len(p.get('victory', [])) for p in parts), 'répliques')
