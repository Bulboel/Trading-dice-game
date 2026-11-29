#!/usr/bin/env python3
"""v461 — Chapitre IX « En route vers Forfalla », raconté par Kala (son journal), d’après le récit du joueur. Parties c9p1 à c9p8, 1 duel."""
import json
P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
data = [p for p in data if not p['id'].startswith('c9')]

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
FARM = ('La ferme des collines', ['cabin'], bg('assets/story/cabin-background.webp', 'rgba(20, 14, 8, 0.1), rgba(12, 8, 4, 0.45)'))
ROAD = ('La route de Mirrhol', ['forest'], bg('assets/story/mirrhol-road-background.webp', 'rgba(14, 12, 18, 0.12), rgba(10, 8, 14, 0.5)'))
KERZ = ('Kierzan', ['night'], bg('assets/story/berdesa-village-background.webp', 'rgba(70, 14, 4, 0.38), rgba(20, 4, 2, 0.72)'))
JOURNAL = 'Journal de Kala'

def beat(place, speaker, text, *cast, art=None):
    l, c, b = place
    out = {'s': speaker, 't': text, 'l': l, 'c': c, 'bg': b, 'cast': []}
    if art:
        out['cast'].append({'art': art, 'alt': art.split('/')[-1]})
    if speaker == JOURNAL and not art:
        # Le journal : Kala prend des notes (illustration dédiée), les autres gardent leur humeur de la scène
        out['cast'].append({'n': 'Kala', 'p': 'assets/story/kala-journal-chibi.webp', 'k': ['story-journal'], 'e': 'neutral'})
    for name, mood in cast:
        if speaker == JOURNAL and name == 'Kala':
            continue
        e = dict(TPL[name]); e['n'] = name; e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != JOURNAL else [])
        e['e'] = 'neutral'; e['mm'] = mood
        if name == 'Jhimm' and BRUN: e['v'] = 'jhimm-brun'  # cheveux teints (à partir de la taverne de Forfalla)
        out['cast'].append(e)
    return out
BRUN = False

K, E, B, G, J, MA, V, BU, SC = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm', 'Maebril', 'Velmarys', 'Bulbalina', 'Sans-chiffre'
K, E, B, G, J, V, Y, DH = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm', 'Velmarys', 'Yoris', 'Drahul'
def emo(n): return {'img': f'url("assets/story/emo/{n}.webp")', 'sz': 'contain', 'pos': 'center bottom'}
CR = 'L’élémentaire de vent'; TPL[CR] = emo('elementaire-de-vent-majeur-2')
GA = 'Un garde de Lunargent'; TPL[GA] = emo('soldat-de-lunargent-2')
PE = 'Les petits élémentaires'; TPL[PE] = {'img': 'url("assets/characters/cutouts/bebementaire-vent.webp")', 'sz': 'contain', 'pos': 'center bottom'}
TPL[DH] = emo('drahul-1'); TPL['Griselda'] = emo('griselda-2'); TPL[V] = emo('velmarys-2')
CAVE = ('La grotte des ombres', ['night'], bg('assets/story/humid-cavern-background.webp', 'rgba(60, 70, 90, 0.3), rgba(8, 10, 16, 0.7)'))
CLEAR = ('La route de Mirrhol', ['forest'], bg('assets/story/mirrhol-misty-road-background.webp', 'rgba(255, 240, 220, 0.05), rgba(30, 24, 20, 0.3)'))
MIRR = ('L’auberge de Mirrhol', ['dassom-tavern'], bg('assets/story/griffon-dore-interior.webp', 'rgba(20, 14, 8, 0.1), rgba(10, 6, 2, 0.4)'))
SNOW = ('Vers Forfalla', ['forest'], bg('assets/story/snowy-road-background.webp', 'rgba(20, 30, 50, 0.04), rgba(20, 30, 50, 0.35)'))
CITY = ('Forfalla', ['forest'], bg('assets/story/forfalla-background.webp', 'rgba(20, 24, 40, 0.04), rgba(14, 16, 26, 0.38)'))
SHOP = ('La boutique de Griselda', ['dassom-market'], bg('assets/story/dassom-market-background.webp', 'rgba(120, 150, 190, 0.25), rgba(20, 24, 40, 0.5)'))
TAV = ('Une taverne de Forfalla', ['dassom-tavern'], bg('assets/story/griffon-dore-interior.webp', 'rgba(60, 80, 120, 0.22), rgba(10, 12, 24, 0.5)'))
NIGHT = ('Forfalla, la nuit', ['night'], bg('assets/story/forfalla-background.webp', 'rgba(10, 14, 40, 0.5), rgba(4, 6, 18, 0.78)'))
MED = 'assets/story/medallion-opening.webp'
parts = []
parts.append({'id': 'c9p1', 'chapter': 9, 'title': 'Partie 1 : Le souffle qui fuit', 'intro': [
    beat(CAVE, JOURNAL, 'Le combat contre le gardien de la grotte n’était pas fini : l’élémentaire de vent faisait encore venir ses ombres, et Grimgors refusait de lâcher prise.', (CR, 'angry'), (G, 'fight')),
    beat(CAVE, CR, 'Vous ne m’arracherez pas à lui. Jamais !', (CR, 'fight'), (J, 'scared')),
    beat(CAVE, JOURNAL, 'Le combat a été long et brutal. Je me souviens d’avoir vu le sol se rapprocher…', (CR, 'fight'), (K, 'scared')),
], 'victory': [
    beat(CAVE, JOURNAL, '… je me suis écroulée. Jhimm et Grimgors sont tombés, eux aussi.', (J, 'ko'), (G, 'sad')),
    beat(CAVE, JOURNAL, 'On a gagné, c’est ce qu’on s’est dit. Mais ce n’était plus vraiment l’élémentaire qui se battait : un Hydrelithe l’avait absorbé.', art='assets/story/cards/p60.webp'),
    beat(CAVE, JOURNAL, 'Et cet Hydrelithe absorbeur a fui avant qu’on puisse appeler ça une victoire. Il est encore en vie, quelque part.', (E, 'thinking'), (K, 'sad')),
    beat(CAVE, E, 'Un Hydrelithe supérieur… capable d’absorber ce qu’il touche pour en prendre la forme. Il faudra prévenir les jumeaux.', (E, 'thinking'), (G, 'angry')),
], 'lose': [
    beat(CAVE, JOURNAL, 'Les ombres nous ont repoussés contre la paroi. Relevons-nous : il ne doit pas s’échapper.', (K, 'fight'), (G, 'angry')),
], 'duel': {'foe': 'L’élémentaire absorbé', 'terrain': 'vent', 'level': 'difficile', 'dice': [322, 248, 248, 255, 246, 249, 250, 251, 252, 247],
            'cards': ['L’élémentaire absorbé', 'Les ombres de la brume', 'L’Hydrelithe absorbeur', 'Les ombres de la brume', 'L’élémentaire absorbé']}})
parts.append({'id': 'c9p2', 'chapter': 9, 'title': 'Partie 2 : Une vraie nuit', 'intro': [
    beat(CLEAR, JOURNAL, 'En sortant de la grotte, la brume avait changé. Moins oppressante, plus ordinaire.', (K, 'neutral'), (B, 'neutral')),
    beat(CLEAR, E, 'Plus de magie dans l’air. La malédiction de la route est levée… ou du moins, endormie.', (E, 'happy'), (J, 'neutral')),
    beat(CLEAR, JOURNAL, 'Nous avons décidé de rentrer au village. Et cette nuit-là, nous avons dormi. Vraiment dormi, sans que des images viennent nous chercher dans le noir.', (K, 'happy'), (G, 'happy')),
    beat(MIRR, JOURNAL, 'Le lendemain, le médaillon de Maebril s’est mis à vibrer : c’était Bosco.', (K, 'surprised'), art=MED),
    beat(MIRR, 'Bosco', 'J’ai relié la prophétie de Bulbalina aux Hydrelithes ! Les pièces bougent, elles se mettent en place… Et méfiez-vous : la guilde des Sans-chiffres ne vous a pas oubliés.', art=MED),
    beat(MIRR, JOURNAL, 'Comme si on avait besoin de ça en plus.', (K, 'sad'), (G, 'angry')),
]})
parts.append({'id': 'c9p3', 'chapter': 9, 'title': 'Partie 3 : Le cadeau de Matrick', 'intro': [
    beat(MIRR, JOURNAL, 'Avant notre départ, Matrick est venu nous trouver à l’auberge, pour nous remercier d’avoir libéré la route.', (K, 'happy'), (J, 'happy')),
    beat(MIRR, 'Matrick', 'Choisissez : un anneau qui permet de voir l’invisible, ou une cape pour se fondre dans une ville.', (K, 'thinking'), (B, 'surprised')),
    beat(MIRR, G, 'Avec tout ce qui nous suit sans se montrer… l’anneau.', (G, 'neutral'), (E, 'thinking')),
    beat(MIRR, JOURNAL, 'Nous avons pris l’anneau. Puis nous avons pris la route vers Forfalla.', (K, 'neutral'), (G, 'neutral')),
]})
parts.append({'id': 'c9p4', 'chapter': 9, 'title': 'Partie 4 : Les lumières de la neige', 'intro': [
    beat(SNOW, JOURNAL, 'Le froid était partout. En chemin, nous avons croisé de petits élémentaires : des lumières colorées qui jouaient entre elles.', art='assets/story/cards/p142.webp'),
    beat(SNOW, E, 'Pas dangereux. Ils sont curieux, c’est tout.', (E, 'happy')),
    beat(SNOW, JOURNAL, 'Ils ont fusionné avec nos armes et nos bottes. Et j’ai senti quelque chose de différent, après : plus forte, plus résistante.', (K, 'happy'), (G, 'surprised')),
    beat(SNOW, JOURNAL, 'Un peu plus loin, d’autres lumières, mais celles-là se disputaient. Elles cherchaient Makil, disparu… sans doute les frères que l’élémentaire de la grotte avait appelés.', art='assets/story/cards/p86.webp'),
    beat(SNOW, JOURNAL, 'Nous avons échangé avec elles sans hostilité. Il n’y avait pas grand-chose d’autre à faire.', (K, 'sad'), (E, 'sad')),
]})
parts.append({'id': 'c9p5', 'chapter': 9, 'title': 'Partie 5 : Forfalla en vue', 'intro': [
    beat(SNOW, JOURNAL, 'Quand Forfalla est apparue à l’horizon, nous en avons profité pour prévenir les jumeaux.', (K, 'neutral'), (J, 'neutral')),
    beat(SNOW, J, '« Nous avons combattu un Hydrelithe qui avait pris possession d’un élémentaire. Il nous a échappé. »', (J, 'neutral'), (E, 'neutral')),
    beat(SNOW, 'Les jumeaux', '« Prévenez-nous si vous avez besoin d’un portail. Ça n’annonce rien de bon. Forfalla, bientôt fini ? »', (K, 'thinking'), (G, 'neutral')),
    beat(CITY, JOURNAL, 'En approchant, j’ai remarqué les camps militaires. Lunargent, partout. Bien trop présents pour être anodins.', art='assets/story/cards/p146.webp'),
    beat(CITY, JOURNAL, 'Forfalla est étrangement ouverte, sans murailles. Mais dès les premières rues, des gardes nous ont barré le passage.', art='assets/story/cards/p143.webp'),
    beat(CITY, GA, 'Halte. Que venez-vous faire à Forfalla ?', (GA, 'neutral'), (B, 'scared')),
    beat(CITY, B, 'Des achats ! Uniquement des achats. Et peut-être un peu de fromage.', (B, 'happy'), (GA, 'neutral')),
    beat(CITY, JOURNAL, 'Ils ont pris nos noms, nous ont regardés longuement, ont murmuré entre eux. Grimgors m’a glissé que Drahul, à sa ceinture, n’était pas serein.', (DH, 'scared'), (G, 'thinking'), (GA, 'neutral')),
]})
parts.append({'id': 'c9p6', 'chapter': 9, 'title': 'Partie 6 : Le temple sous la cathédrale', 'intro': [
    beat(SHOP, JOURNAL, 'Nous avons acheté des tenues chaudes chez Griselda, juste à côté de l’auberge : vingt pièces d’or chacune. La méfiance des commerçants était presque palpable.', ('Griselda', 'haughty'), (K, 'neutral'), (B, 'sad')),
    beat(SHOP, 'Griselda', 'Le temple d’Égide ? Il est enfoui sous la cathédrale. Une barrière magique le protège : personne n’a jamais réussi à la franchir.', ('Griselda', 'neutral'), (J, 'surprised'), (E, 'thinking')),
    beat(SHOP, JOURNAL, 'La cathédrale de Forfalla : le lieu de vie des érudits de la ville… et de Gliska.', art='assets/story/cards/p135.webp'),
    beat(SHOP, 'Griselda', 'Yoris et le sage Gliska s’y sont intéressés, eux aussi, ces derniers temps.', ('Griselda', 'neutral'), (K, 'angry'), (G, 'angry')),
    beat(SHOP, JOURNAL, 'Yoris et Gliska. Encore eux.', (K, 'angry')),
]})
BRUN = True
parts.append({'id': 'c9p7', 'chapter': 9, 'title': 'Partie 7 : La taverne de Forfalla', 'intro': [
    beat(TAV, JOURNAL, 'À la taverne, Jhimm est redescendu de sa chambre les cheveux et la moustache teints en brun.', (J, 'neutral'), (B, 'surprised')),
    beat(TAV, J, 'Certains temples de Lunargent et moi… nous avons quelques tensions. Mieux vaut qu’on ne me reconnaisse pas.', (J, 'neutral'), (K, 'thinking')),
    beat(TAV, G, 'Une tournée pour nos braves soldats !', (G, 'happy'), (GA, 'happy')),
    beat(TAV, JOURNAL, 'Une trentaine de minutes plus tard, Velmarys est arrivé. Il avait croisé des élémentaires, lui aussi. Jhimm s’est écarté discrètement.', (V, 'neutral'), (K, 'happy'), (J, 'neutral')),
    beat(TAV, B, 'Et pour entrer dans ce temple sous la cathédrale, il n’y aurait pas un passage ?', (B, 'thinking'), (GA, 'neutral')),
    beat(TAV, GA, 'Des tunnels, il y en a. Mais très dangereux. Personne n’y descend.', (GA, 'scared'), (B, 'surprised')),
    beat(TAV, JOURNAL, 'Le plan pour demain : le temple d’Égide pour la blessure de Jhimm, puis la librairie pour trouver un plan de la ville et repérer les égouts. Et prévenir les jumeaux qu’un portail pourrait être nécessaire.', (K, 'thinking'), (E, 'neutral'), (G, 'neutral')),
]})
parts.append({'id': 'c9p8', 'chapter': 9, 'title': 'Partie 8 : Ce que veut Velmarys', 'intro': [
    beat(NIGHT, JOURNAL, 'Avant la nuit, Velmarys m’a prise à part.', (V, 'neutral'), (K, 'neutral')),
    beat(NIGHT, V, 'Yoris est ici, Kala. Je veux le tuer. Il le mérite, et tu le sais.', (V, 'angry'), (K, 'sad')),
    beat(NIGHT, JOURNAL, 'Je comprends sa colère. Je la ressens aussi. Moi aussi, j’ai envie de me venger.', (K, 'angry'), (V, 'angry')),
    beat(NIGHT, K, 'Pas maintenant, Velmarys. Il y a des priorités. On le fera… mais pas en mettant les autres en danger.', (K, 'neutral'), (V, 'sad')),
    beat(NIGHT, JOURNAL, 'Il n’a rien répondu. Ce soir, Forfalla dort sous la garde de Lunargent… et nous, nous attendons demain.', art='assets/story/night-kala-courage.webp'),
]})
# v473 — parties regroupées par grands moments du récit (texte inchangé)
import sys; sys.path.insert(0, 'scripts'); from story_merge import merge
parts = merge(parts, [['c9p1', 'c9p2'], ['c9p3', 'c9p4', 'c9p5'], ['c9p6', 'c9p7', 'c9p8']], {0: 'Le souffle qui fuit', 1: 'Forfalla en vue', 2: 'La taverne de Forfalla'})
at = next((i for i, p in enumerate(data) if p['chapter'] > 9), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre IX :', len(parts), 'parties,', sum(len(p.get('intro', [])) + len(p.get('victory', [])) for p in parts), 'répliques')
