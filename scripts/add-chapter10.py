#!/usr/bin/env python3
"""v463 — Chapitre X « Les égouts de Forfalla », raconté par Jhimm (son journal), d’après le récit du joueur. Parties c10p1 à c10p9, 2 duels."""
import json
P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
data = [p for p in data if p['chapter'] != 10]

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

JJ = 'Journal de Jhimm'
def beat(place, speaker, text, *cast, art=None):
    l, c, b = place
    out = {'s': speaker, 't': text, 'l': l, 'c': c, 'bg': b, 'cast': []}
    if art:
        out['cast'].append({'art': art, 'alt': art.split('/')[-1]})
    for name, mood in cast:
        e = dict(TPL[name]); e['n'] = name; e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != JJ else [])
        e['e'] = 'neutral'; e['mm'] = mood
        if name == J: e['v'] = 'jhimm-brun'  # cheveux et moustache teints depuis l’arrivée à Forfalla
        out['cast'].append(e)
    return out
def jb(place, speaker, text, *cast, art=None):
    """Réplique du récit de Jhimm : quand il raconte, il est à l’image avec l’humeur de la scène."""
    if speaker == JJ and not art and J not in [n for n, _ in cast]:
        cast = ((J, 'neutral'),) + cast
    out = beat(place, speaker, text, *cast, art=art)
    if speaker == JJ:
        for c in out['cast']:
            if c.get('n') == J: c['k'] = ['is-speaking']
    return out

K, E, B, G, J, V = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm', 'Velmarys'
def emo(n): return {'img': f'url("assets/story/emo/{n}.webp")', 'sz': 'contain', 'pos': 'center bottom'}
GR = 'Griselda'; RA = 'Le rat'; KR = 'Krak'; KE = 'Krek'; LA = 'Lala'; MI = 'Mimie'; FG = 'Un faux garde'
TPL[V] = emo('velmarys-2'); TPL[GR] = emo('griselda-2'); TPL[RA] = emo('rat-a-forfalla-2'); TPL[KR] = emo('krak-1'); TPL[KE] = emo('krek-1')
TPL[LA] = emo('lamie-1'); TPL[MI] = emo('lamie-rousse-2'); TPL[FG] = emo('soldat-de-lunargent-2')
DAWN = ('Forfalla, avant l’aube', ['night'], bg('assets/story/forfalla-background.webp', 'rgba(60, 50, 90, 0.35), rgba(20, 16, 40, 0.6)'))
CITY = ('Forfalla', ['forest'], bg('assets/story/forfalla-background.webp', 'rgba(20, 24, 40, 0.04), rgba(14, 16, 26, 0.38)'))
TEMPLE = ('Un temple de Forfalla', ['night'], bg('assets/story/twins-temple-background.webp', 'rgba(255, 230, 180, 0.08), rgba(30, 24, 16, 0.45)'))
INN = ('L’auberge de Forfalla', ['dassom-tavern'], bg('assets/story/griffon-dore-interior.webp', 'rgba(60, 80, 120, 0.22), rgba(10, 12, 24, 0.5)'))
ROOM = ('La chambre de Grimgors', ['cabin'], bg('assets/story/dassom-guest-bedroom-morning.webp', 'rgba(40, 50, 80, 0.12), rgba(10, 12, 24, 0.45)'))
SLUM = ('Les bas-quartiers', ['night'], bg('assets/story/forfalla-background.webp', 'rgba(30, 20, 30, 0.4), rgba(8, 6, 12, 0.72)'))
SHOP = ('La boutique de Griselda', ['dassom-market'], bg('assets/story/dassom-market-background.webp', 'rgba(120, 150, 190, 0.25), rgba(20, 24, 40, 0.5)'))
EVE = ('Forfalla, en fin d’après-midi', ['forest'], bg('assets/story/forfalla-background.webp', 'rgba(120, 70, 40, 0.25), rgba(30, 16, 20, 0.55)'))
SEW = ('Les égouts de Forfalla', ['night'], bg('assets/story/forfalla-sewers-background.webp', 'rgba(20, 30, 40, 0.08), rgba(6, 10, 14, 0.5)'))

parts = []
parts.append({'id': 'c10p1', 'chapter': 10, 'title': 'Partie 1 : Avant l’aube', 'intro': [
    jb(DAWN, JJ, 'Comme à mon habitude, je me suis levé avant l’aube pour accomplir mes prières. Velmarys était déjà debout, et il est venu me parler.', (J, 'neutral'), (V, 'neutral')),
    jb(DAWN, JJ, 'La conversation, d’abord légère, a vite pris un ton plus grave.', (J, 'thinking'), (V, 'sad')),
    jb(DAWN, V, 'Si je tombe au combat, Jhimm… ne me ramène pas. Jamais. Ce sera mon destin, et c’est mon choix.', (V, 'sad'), (J, 'surprised')),
    jb(DAWN, J, 'Je respecterai ta volonté, Velmarys. La mort n’est qu’une nuit avant une nouvelle aube pour les âmes.', (J, 'sad'), (V, 'neutral')),
    jb(DAWN, JJ, 'Il a hoché la tête, comme soulagé d’un poids. Je ne l’ai jamais vu aussi sérieux.', (V, 'neutral'), (J, 'thinking')),
]})
parts.append({'id': 'c10p2', 'chapter': 10, 'title': 'Partie 2 : La prêtresse Mela', 'intro': [
    jb(DAWN, JJ, 'Ébérien, lui aussi déjà sur pied, m’a accompagné jusqu’à un temple de la ville, ouvert à tous les fidèles de passage qui veulent s’y recueillir.', (E, 'neutral'), (J, 'neutral')),
    jb(DAWN, E, 'Tu devrais cesser de te séparer du groupe, Jhimm. Dans notre situation, les habitudes les plus innocentes peuvent devenir mortelles.', (E, 'thinking'), (J, 'sad')),
    jb(DAWN, JJ, 'Il avait raison. C’est bien la peine de me teindre les cheveux et la moustache pour aller ensuite m’isoler seul en ville…', (J, 'sad')),
    jb(TEMPLE, JJ, 'Après mes prières à Lumérion, j’ai profité d’être au temple pour chercher quelqu’un capable d’identifier — et peut-être de lever — la malédiction qui semble peser sur moi.', (J, 'thinking')),
    jb(TEMPLE, 'Mela', 'Je ne détecte rien, messire… Mais ce que vous me décrivez m’inquiète. Revenez ce soir : je trouverai quelqu’un de plus expérimenté, et de plus puissant que moi.', (J, 'thinking')),
    jb(TEMPLE, JJ, 'La prêtresse Mela m’a longuement examiné, sans rien trouver. Il faudra revenir le soir même.', (J, 'neutral'), (E, 'neutral')),
]})
parts.append({'id': 'c10p3', 'chapter': 10, 'title': 'Partie 3 : L’urgence', 'intro': [
    jb(CITY, E, 'Il faut accélérer, Jhimm. Plus le temps passe, plus nos ennemis ont de chances d’atteindre leur but.', (E, 'angry'), (J, 'neutral')),
    jb(INN, JJ, 'Nous avons retrouvé les autres à l’auberge pour un petit-déjeuner copieux.', (B, 'happy'), (K, 'happy'), (G, 'neutral')),
    jb(ROOM, JJ, 'Puis nous nous sommes réunis dans la chambre de Grimgors. Bolduc, fidèle à lui-même, est venu avec une assiette pleine… même après ce festin.', (B, 'happy'), (G, 'blasé'), (K, 'happy')),
    jb(ROOM, E, 'Nous n’avons plus le temps de fouiller les librairies et les bibliothèques. Allons droit aux souterrains de la ville.', (E, 'thinking'), (G, 'neutral'), (K, 'neutral')),
    jb(ROOM, JJ, 'Tous ont été d’accord. Et pour multiplier les pistes, nous nous sommes séparés.', (G, 'proud'), (K, 'neutral'), (B, 'happy')),
    jb(ROOM, JJ, 'Velmarys irait seul voir Yoris et Gliska, pour ne pas éveiller les soupçons. Ébérien accompagnerait Bolduc auprès des rats des bas-quartiers. Kala et Grimgors retourneraient voir Griselda. Et moi, je resterais à l’auberge, pour éviter d’être vu.', (V, 'neutral'), (E, 'neutral'), (B, 'happy'), (K, 'neutral')),
]})
parts.append({'id': 'c10p4', 'chapter': 10, 'title': 'Partie 4 : Rats et confidences', 'intro': [
    jb(INN, JJ, 'Quelque temps plus tard, tous m’ont rejoint… à l’exception de Velmarys.', (K, 'neutral'), (B, 'happy'), (E, 'neutral')),
    jb(SLUM, JJ, 'Bolduc, avec l’aide patiente d’Ébérien, avait réussi à parler à un rat, près d’une auberge particulièrement mal famée.', art='assets/story/cards/p106.webp'),
    jb(SLUM, RA, 'Couic ! Par ici… et par là… Mais attention aux hommes en armes. Couic.', (RA, 'neutral'), (B, 'happy'), (E, 'thinking')),
    jb(SLUM, JJ, 'La créature les a guidés jusqu’à plusieurs entrées des égouts. Toutes étaient condamnées, ou étroitement surveillées.', (B, 'sad'), (E, 'thinking')),
    jb(SHOP, JJ, 'De leur côté, Kala et Grimgors ont fait preuve d’un tact impressionnant — et coûteux — pour gagner la confiance de Griselda.', (GR, 'happy'), (K, 'neutral'), (G, 'blasé')),
    jb(SHOP, GR, 'Si vous voulez circuler là-dessous sans finir dévorés, engagez donc un égoutier. Personne ne connaît mieux les souterrains.', (GR, 'thinking'), (K, 'thinking'), (G, 'neutral')),
]})
parts.append({'id': 'c10p5', 'chapter': 10, 'title': 'Partie 5 : Les égoutiers', 'intro': [
    jb(INN, K, 'Velmarys n’est toujours pas revenu… Ce n’est pas normal.', (K, 'scared'), (J, 'thinking')),
    jb(INN, JJ, 'L’inquiétude de Kala a gagné tout le monde. Nous sommes partis chercher à la fois notre compagnon… et les fameux égoutiers.', (K, 'sad'), (G, 'neutral'), (E, 'neutral')),
    jb(CITY, JJ, 'Bolduc a fini par détecter la broche de Velmarys : elle était dans la cathédrale.', art='assets/story/cards/p135.webp'),
    jb(CITY, JJ, 'Les égoutiers, eux, étaient impossibles à manquer : l’odeur et le vacarme suffisaient à les repérer de loin.', art='assets/story/cards/p108.webp'),
    jb(CITY, KR, 'Hé hé ! Des clients ! Vous voulez descendre ? Ça va vous coûter cher, mes jolis !', (KR, 'happy'), (KE, 'happy'), (B, 'surprised')),
    jb(CITY, JJ, 'La majeure partie de leurs revenus semble passer dans l’alcool… voire être de l’alcool. Mais ils bénéficient d’une forme de protection contre les créatures des égouts.', (KE, 'haughty'), (J, 'thinking')),
    jb(CITY, KE, 'Mille pièces d’or. Pas une de moins. On descend ce soir.', (KE, 'haughty'), (KR, 'happy'), (G, 'angry')),
    jb(CITY, JJ, 'Après une longue négociation, nous avons accepté de payer cette somme absurde. Mais les ennuis ne faisaient que commencer.', (B, 'sad'), (K, 'sad'), (G, 'angry')),
]})
parts.append({'id': 'c10p6', 'chapter': 10, 'title': 'Partie 6 : Les faux gardes', 'intro': [
    jb(CITY, JJ, 'Sur le chemin de l’auberge, quatre soldats nous ont interceptés.', (FG, 'neutral'), (K, 'surprised'), (G, 'thinking')),
    jb(CITY, FG, 'Le sage Gliska exige votre présence. Suivez-nous.', (FG, 'neutral'), (E, 'thinking')),
    jb(CITY, JJ, 'Nous avons accepté de les suivre… jusqu’à ce que l’un d’eux arrache soudain le sac sans fond d’Ébérien avant de prendre la fuite.', (FG, 'happy'), (E, 'surprised')),
    jb(CITY, J, 'Grossière erreur. Rattrapons-le… mais sans les tuer !', (J, 'fight'), (G, 'fight'), (K, 'fight')),
], 'victory': [
    jb(CITY, JJ, 'Nous avions récupéré le sac quand les quatre hommes se sont mis à s’étouffer sous nos yeux, comme étranglés par une force invisible.', (FG, 'scared'), (K, 'surprised')),
    jb(CITY, J, 'Ils sont attaqués, eux aussi ! L’air… c’est l’air qu’on leur vole !', (J, 'fight'), (FG, 'scared')),
    jb(CITY, JJ, 'Après plusieurs tentatives infructueuses, mon affinité avec l’air a fini par dissiper le phénomène.', (J, 'fight'), (FG, 'sad')),
    jb(CITY, E, 'Là-haut ! C’est lui, le responsable !', (E, 'fight'), (G, 'fight')),
    jb(CITY, JJ, 'Grimgors s’est lancé à sa poursuite, sans parvenir à le rattraper.', (G, 'angry'), (E, 'sad')),
], 'lose': [
    jb(CITY, JJ, 'Les voleurs se sont faufilés dans la foule. Il faut les arrêter, sans leur faire de mal.', (J, 'angry'), (G, 'angry')),
], 'duel': {'foe': 'Les faux gardes', 'terrain': 'ville', 'level': 'moyen', 'dice': [283, 283, 279, 283, 279, 283, 283, 279, 283, 283],
            'cards': ['Les faux gardes', 'Les faux gardes', 'Les faux gardes', 'Les faux gardes', 'Les faux gardes']}})
parts.append({'id': 'c10p7', 'chapter': 10, 'title': 'Partie 7 : L’archimage aux ongles noirs', 'intro': [
    jb(CITY, JJ, 'Le lieu de l’interrogatoire qui a suivi a été… maladroitement choisi. Il aura certainement traumatisé une âme innocente.', (B, 'shy'), (G, 'blasé')),
    jb(CITY, FG, 'On n’est que des voleurs ! Un archimage nous a payés… Un type aux ongles noirs. On ne sait rien d’autre, je le jure !', (FG, 'scared'), (G, 'angry'), (K, 'thinking')),
    jb(CITY, JJ, 'Faute de mieux, nous les avons laissés repartir. Un archimage aux ongles noirs… encore un nom à ajouter à la liste de nos ennemis.', (J, 'thinking'), (E, 'thinking')),
    jb(INN, JJ, 'De retour à l’auberge, quel soulagement : Velmarys y était, sain et sauf.', (V, 'neutral'), (K, 'happy'), (J, 'happy')),
    jb(INN, V, 'Je ne descendrai pas dans les égouts avec vous. J’ai à faire en surface.', (V, 'neutral'), (K, 'sad')),
    jb(INN, JJ, 'Nous avons donc acheté des cristaux de communication, pour pouvoir échanger avec lui à distance.', (K, 'neutral'), (V, 'neutral'), (E, 'neutral')),
]})
parts.append({'id': 'c10p8', 'chapter': 10, 'title': 'Partie 8 : Lala', 'intro': [
    jb(EVE, JJ, 'En fin d’après-midi, nous avons retrouvé nos guides, Krak et Krek. Ils nous ont conduits jusqu’à une entrée des égouts, à l’extérieur de la ville.', (KR, 'happy'), (KE, 'happy'), (J, 'neutral')),
    jb(SEW, KR, 'Restez derrière nous, et ne touchez à rien. Surtout à rien de ce qui bouge.', (KR, 'haughty'), (B, 'scared')),
    jb(SEW, JJ, 'Peu après l’entrée, nous avons croisé une étrange femme : Lala.', art='assets/story/cards/p110.webp'),
    jb(SEW, JJ, 'Débraillée, seule, avançant avec un calme presque surnaturel au milieu de souterrains infestés de monstres… quelque chose n’allait pas chez elle.', (LA, 'proud'), (J, 'thinking'), (E, 'thinking')),
    jb(SEW, LA, 'Bonsoir, les beaux voyageurs… Vous êtes perdus ? Je peux vous montrer le chemin…', (LA, 'haughty'), (G, 'happy')),
    jb(SEW, JJ, 'Grimgors est bizarrement — et immédiatement — tombé sous son charme. Un charme prétendument magique…', (G, 'shy'), (LA, 'proud')),
    jb(SEW, E, 'Grimgors ! Reprends-toi ! Regarde-la mieux que ça !', (E, 'angry'), (G, 'happy')),
]})
parts.append({'id': 'c10p9', 'chapter': 10, 'title': 'Partie 9 : Les lamies', 'intro': [
    jb(SEW, JJ, 'Puis tout a dégénéré. Lala nous a soudain attaqués.', (LA, 'fight'), (G, 'surprised'), (K, 'fight')),
    jb(SEW, JJ, 'Une certaine Mimie l’a rejointe, et elle a actionné un levier : l’eau s’est mise à monter dans tous les égouts.', art='assets/story/cards/p117.webp'),
    jb(SEW, MI, 'Ma sœur ne joue jamais seule… L’eau monte, petits voyageurs. Voyons combien de temps vous tiendrez la tête hors de l’eau !', (MI, 'haughty'), (LA, 'fight'), (B, 'scared')),
    jb(SEW, JJ, 'Kala s’est aussitôt jetée sur Lala. Les deux femmes ont commencé à s’insulter avec une violence presque irréelle.', (K, 'angry'), (LA, 'angry')),
    jb(SEW, JJ, 'Je n’avais encore jamais vu Kala dans un tel état. Quand sa voix change, elle a des réactions… particulières.', (J, 'surprised'), (K, 'angry')),
], 'victory': [
    jb(SEW, JJ, 'Lala et Mimie étaient des lamies. Nous les avons vaincues sans trop de difficulté.', (LA, 'ko'), (MI, 'ko'), (K, 'proud'), (G, 'shy')),
    jb(SEW, KE, 'Des lamies… si près de l’entrée. Ça, c’est pas bon signe, les amis.', (KE, 'scared'), (KR, 'scared')),
    jb(SEW, JJ, 'Cette rencontre laisse présager une chose : les profondeurs des égouts cachent sans doute des horreurs bien pires encore.', (J, 'thinking'), (E, 'thinking'), (K, 'neutral')),
], 'lose': [
    jb(SEW, JJ, 'L’eau monte et les lamies tiennent bon. Reprenons nos esprits, et Grimgors avec.', (J, 'scared'), (G, 'shy')),
], 'duel': {'foe': 'Les lamies', 'terrain': 'eau', 'level': 'difficile', 'dice': [290, 290, 326, 290, 102, 279, 290, 102, 279, 290],
            'cards': ['Lala', 'Mimie', 'Les lamies', 'Les lamies', 'Les lamies']}})
# v475 — au moins 8 parties par chapitre : seules les deux scènes les plus courtes qui s’enchaînent sont regroupées (texte inchangé)
import sys; sys.path.insert(0, 'scripts'); from story_merge import merge
parts = merge(parts, [['c10p1', 'c10p2'], ['c10p3'], ['c10p4'], ['c10p5'], ['c10p6'], ['c10p7'], ['c10p8'], ['c10p9']], {0: 'Avant l’aube, chez la prêtresse Mela'})
at = next((i for i, p in enumerate(data) if p['chapter'] > 10), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre X :', len(parts), 'parties,', sum(len(p.get('intro', [])) + len(p.get('victory', [])) for p in parts), 'répliques')
