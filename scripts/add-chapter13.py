#!/usr/bin/env python3
"""v466 — Chapitre XIII « L’Hydrelithe majeure de terre », raconté par Grimgors (son journal), d’après le récit du joueur. Parties c13p1 à c13p9, 1 duel."""
import json
P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
data = [p for p in data if p['chapter'] != 13]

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



JG = 'Journal de Grimgors'
K, E, B, G, J = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm'
def beat(place, speaker, text, *cast, art=None):
    l, c, b = place
    out = {'s': speaker, 't': text, 'l': l, 'c': c, 'bg': b, 'cast': []}
    if art:
        out['cast'].append({'art': art, 'alt': art.split('/')[-1]})
    for name, mood in cast:
        e = dict(TPL[name]); e['n'] = name; e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != JG else [])
        e['e'] = 'neutral'; e['mm'] = mood
        if name == J: e['v'] = 'jhimm-brun'
        out['cast'].append(e)
    return out
def gb(place, speaker, text, *cast, art=None, me=True):
    """Réplique du récit de Grimgors : quand il raconte, il est à l’image avec l’humeur de la scène."""
    if me and speaker == JG and not art and G not in [n for n, _ in cast]:
        cast = ((G, 'neutral'),) + cast  # me=False : rêves et visions, où Grimgors n’est pas
    out = beat(place, speaker, text, *cast, art=art)
    if speaker == JG:
        for c in out['cast']:
            if c.get('n') == G: c['k'] = ['is-speaking']
    return out
def emo(n): return {'img': f'url("assets/story/emo/{n}.webp")', 'sz': 'contain', 'pos': 'center bottom'}
KA = 'Kayla'; HI = 'Hilam'; SO = 'Soryan'; ZA = 'Zackarie'; CA = 'Caleïzis'; OR = 'Orcus'; EG = 'Égide'; NA = 'Les Nahakins'; MK = 'Makala'; NK = 'Nekram'; CC = 'Les créatures chevelues'; NJ = 'Les nouveaux jumeaux endormis'; MX = 'Max'
TPL[CA] = emo('caleizis-2'); TPL[OR] = emo('orcus-1'); TPL[EG] = emo('heaum-2'); TPL[MX] = emo('max-1')
TPL[NA] = dict(TPL['Le Nahakin']); TPL[MK] = emo('makala-1'); TPL[NK] = emo('nekram-1'); TPL[CC] = emo('creature-chevelue-1')
for n in (KA, HI, SO, ZA, NJ): assert n in TPL, n
WALL = ('Les remparts de Dassom', ['dassom-gate'], bg('assets/story/dassom-gate-background.webp', 'rgba(30, 30, 50, 0.12), rgba(10, 10, 20, 0.5)'))
VOID = ('Le néant', ['night'], bg('assets/story/kala-destiny-background.webp', 'rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.9)'))
BATTLE = ('Le front de terre', ['dassom-gate'], bg('assets/story/dassom-ramparts-battle-background.webp', 'rgba(60, 30, 10, 0.1), rgba(20, 10, 4, 0.45)'))
DREAM = ('Le rêve de Kala', ['night'], bg('assets/story/dassom-ville.webp', 'rgba(60, 40, 90, 0.35), rgba(14, 8, 30, 0.7)'))
PLAIN = ('Une plaine, en rêve', ['forest'], bg('assets/story/forest-background.webp', 'rgba(200, 180, 255, 0.12), rgba(30, 20, 50, 0.45)'))
PALACE = ('Le palais des sages', ['dassom-council'], bg('assets/story/dassom-council-background.webp', 'rgba(20, 24, 40, 0.1), rgba(10, 12, 24, 0.45)'))
TWINS = ('La chambre des nouveaux jumeaux', ['dassom-council'], bg('assets/story/dassom-guest-bedroom.webp', 'rgba(60, 70, 120, 0.18), rgba(10, 12, 30, 0.5)'))
HALL = ('La salle des Nahakins', ['dassom-council'], bg('assets/story/nahakin-hall-background.webp', 'rgba(40, 20, 70, 0.06), rgba(14, 10, 30, 0.4)'))

parts = []
parts.append({'id': 'c13p1', 'chapter': 13, 'title': 'Partie 1 : Deux voix dans le noir', 'intro': [
    gb(PALACE, JG, 'Nous venions de terminer les plans de défense de la ville avec les jumeaux. Avec Soryan, nous nous sommes dirigés vers la partie du mur que nous devions défendre.', (SO, 'neutral'), (K, 'neutral')),
    gb(VOID, JG, 'Avant même que le combat ne commence, Kala a été prise d’une étrange vision. Elle s’est retrouvée dans un néant noir… et elle a entendu deux voix de femme.', (K, 'scared'), me=False),
    gb(VOID, 'Une voix menaçante', 'Veux-tu vraiment perdre tous tes compagnons, Kala ?', (K, 'scared')),
    gb(VOID, 'Une voix protectrice', 'Laisse-la tranquille !', (K, 'surprised')),
    gb(WALL, JG, 'Puis une lumière vive, et Kala est revenue parmi nous. Elle pense que la voix menaçante était celle de Caleïzis, et que celle qui l’a défendue était Kayla.', (K, 'thinking'), (E, 'thinking')),
    gb(WALL, JG, 'Je n’aime pas savoir que cette sorcière peut s’introduire dans la tête de l’un des nôtres.', (G, 'angry'), (K, 'sad')),
]})
parts.append({'id': 'c13p2', 'chapter': 13, 'title': 'Partie 2 : La terre gronde', 'intro': [
    gb(WALL, JG, 'Certains d’entre nous sont montés sur les remparts, d’autres sont restés devant le mur. Pas un ennemi en vue.', (B, 'thinking'), (J, 'neutral'), (SO, 'neutral')),
    gb(WALL, JG, 'Nous avons attendu un moment. Puis la terre s’est mise à gronder, et des Hydrelithes sont sortis du sol. Nous en reconnaissions certains, d’autres non.', art='assets/story/cards/p17.webp'),
    gb(BATTLE, JG, 'Et puis le vrai monstre : une créature gigantesque, capable de nous frapper de loin avec un tentacule redoutable.', art='assets/story/cards/p105.webp'),
    gb(BATTLE, B, 'Il est peut-être immense… mais il ne nous fait pas peur ! À la charge !', (B, 'fight'), (G, 'fight')),
    gb(BATTLE, JG, 'Immense, oui. Mais avec Bolduc, ça ne nous a pas empêchés de le charger.', (G, 'fight'), (B, 'fight')),
]})
parts.append({'id': 'c13p3', 'chapter': 13, 'title': 'Partie 3 : Deux boules de feu', 'intro': [
    gb(BATTLE, JG, 'Soryan a combattu à nos côtés, et sa boule de feu a fait pâlir la première qu’Ébérien avait lancée.', (SO, 'fight'), (E, 'surprised')),
    gb(BATTLE, E, 'Ah oui ? Regardez donc celle-ci !', (E, 'fight'), (SO, 'neutral')),
    gb(BATTLE, JG, 'Mon ami ne s’est pas laissé faire : la suivante égalait presque celle de Soryan. Il progresse, et j’en suis fier.', (G, 'proud'), (E, 'happy')),
    gb(BATTLE, JG, 'Surtout, je commence à avoir moins peur de prendre un trait de feu dans le dos.', (G, 'happy'), (E, 'blasé')),
]})
parts.append({'id': 'c13p4', 'chapter': 13, 'title': 'Partie 4 : Dettes et menaces', 'intro': [
    gb(BATTLE, JG, 'Au cœur de la bataille, Égide est apparu pour Jhimm. Il venait rembourser sa dette envers lui.', (EG, 'fight'), (J, 'surprised')),
    gb(BATTLE, EG, 'Je t’ai fait défaut trop longtemps, Jhimm. Aujourd’hui, je combats à tes côtés.', (EG, 'fight'), (J, 'happy')),
    gb(BATTLE, JG, 'Caleïzis, elle aussi, s’est montrée, et s’est mise à incanter. Et le monstre a invoqué une vague de petites créatures chevelues.', (CA, 'haughty'), (CC, 'angry'), (K, 'angry')),
    gb(BATTLE, JG, 'C’est alors que j’ai eu une vision d’Orcus, qui se moquait de moi.', (OR, 'haughty'), (G, 'angry')),
    gb(BATTLE, G, 'Le jour où je t’invoquerai, Orcus, ce sera pour te tuer.', (G, 'fight'), (OR, 'haughty')),
    gb(BATTLE, JG, 'Avec Ximir et mes compagnons à mes côtés, je ne crains pas ses menaces.', (G, 'proud'), (J, 'fight'), (K, 'fight')),
]})
parts.append({'id': 'c13p5', 'chapter': 13, 'title': 'Partie 5 : L’Hydrelithe majeure de terre', 'intro': [
    gb(BATTLE, JG, 'Le combat a fait rage contre l’Hydrelithe majeure de terre. Il fallait tenir, coûte que coûte.', (G, 'fight'), (B, 'fight'), (SO, 'fight')),
    gb(BATTLE, CA, 'Vous ne protégerez pas éternellement ces enfants…', (CA, 'fight'), (K, 'angry')),
    gb(BATTLE, K, 'Tous ensemble ! Visez le cœur de la bête !', (K, 'fight'), (E, 'fight'), (J, 'fight')),
    gb(BATTLE, SO, 'Elle est trop grosse pour être contournée longtemps. Frappez-la sans relâche, jusqu’à ce qu’elle s’effondre !', (SO, 'fight'), (G, 'fight')),
], 'victory': [
    gb(BATTLE, JG, 'Le combat s’est terminé dans la douleur. Beaucoup de nos alliés, qui défendaient le mur à nos côtés, sont tombés.', (G, 'sad'), (J, 'sad')),
    gb(BATTLE, JG, 'Et quand le monstre a explosé, Kayla s’est dressée devant nous, toute sa magie déployée.', (KA, 'proud'), (K, 'scared')),
    gb(BATTLE, JG, 'Kayla s’est sacrifiée pour nous protéger.', art='assets/story/cards/p107.webp'),
    gb(BATTLE, JG, 'Nous lui devons la vie.', (KA, 'ko'), (G, 'sad'), (K, 'sad'), (E, 'sad')),
], 'lose': [
    gb(BATTLE, JG, 'Le tentacule nous repousse encore. Serrons les rangs, et chargeons à nouveau.', (G, 'angry'), (B, 'sad')),
], 'duel': {'foe': 'L’Hydrelithe majeure de terre', 'terrain': 'terre', 'level': 'difficile', 'boss': 'hydrelithe', 'dice': [90, 67, 67, 67, 70, 71, 73, 330, 330, 330],
            'cards': ['L’Hydrelithe majeure de terre', 'L’Hydrelithe majeure de terre', 'Les Hydrelithes', 'Les créatures chevelues', 'Les Hydrelithes']}})
parts.append({'id': 'c13p6', 'chapter': 13, 'title': 'Partie 6 : Le rêve de Kala', 'intro': [
    gb(DREAM, JG, 'Cette nuit-là, Kala a fait un nouveau rêve. Elle a vu Caleïzis, jeune et souriante, en haut de la citadelle de Dassom, embrassant un jeune homme vêtu de beige et de blanc.', (CA, 'happy'), (K, 'surprised'), me=False),
    gb(DREAM, JG, 'Puis la même femme, plus vieille, le visage figé et triste, le regard perdu dans le feu d’une vieille cheminée.', (CA, 'sad'), me=False),
    gb(PLAIN, JG, 'Puis le décor a changé : une plaine, où Kayla serrait Kala dans ses bras.', (KA, 'happy'), (K, 'sad'), me=False),
    gb(PLAIN, KA, 'Je te protégerai toujours.', (KA, 'happy'), (K, 'sad')),
]})
parts.append({'id': 'c13p7', 'chapter': 13, 'title': 'Partie 7 : La porte scellée', 'intro': [
    gb(PALACE, JG, 'En voulant vérifier si les nouveaux jumeaux allaient bien, nous nous sommes retrouvés devant une porte bloquée par magie.', (K, 'thinking'), (J, 'neutral')),
    gb(PALACE, JG, 'Au début, nous pensions que c’était peut-être une protection des jumeaux. Mais Kala a utilisé son sort de clairvoyance pour voir de l’autre côté.', (K, 'thinking'), (E, 'thinking')),
    gb(TWINS, JG, 'Caleïzis était là, en train de parler aux nouveaux jumeaux !', (CA, 'haughty'), (NJ, 'neutral'), me=False),
    gb(PALACE, JG, 'Nous nous sommes empressés d’enfoncer la porte par tous les moyens. Quand nous avons réussi, Caleïzis avait disparu.', (G, 'fight'), (B, 'fight'), (K, 'angry')),
    gb(TWINS, JG, 'Nous ne savons pas exactement ce qu’elle faisait, mais cela n’est pas bon, et ça m’inquiète. Il faudra être prudents, et surveiller les nouveaux jumeaux.', (G, 'thinking'), (NJ, 'neutral')),
    gb(TWINS, JG, 'Nous avons aussi appris que Max est le mari de Sofia, la jumelle.', (MX, 'happy'), (K, 'surprised')),
    gb(TWINS, ZA, 'Les nouveaux jumeaux ne doivent pas rester à Dassom. Pas après ça.', (ZA, 'neutral'), (G, 'thinking')),
]})
parts.append({'id': 'c13p8', 'chapter': 13, 'title': 'Partie 8 : Adieu, Velmarys', 'intro': [
    gb(PALACE, JG, 'Puis nous avons rendu hommage à Velmarys, lors de sa cérémonie.', art='assets/story/cards/p94.webp'),
    gb(PALACE, JG, 'Jhimm et moi avons essayé d’officier. Ce fut un peu laborieux : nous étions submergés par nos émotions, et nous n’avons pas pu retenir nos larmes.', (G, 'sad'), (J, 'sad')),
    gb(PALACE, J, 'Que Lumérion t’accueille dans sa lumière, Velmarys. Ta nuit est finie ; voici ta nouvelle aube.', (J, 'sad'), (K, 'sad')),
    gb(PALACE, JG, 'Je pense que nos prières et nos pensées ont atteint notre camarade, là où il se trouve maintenant.', (G, 'sad'), (K, 'sad'), (B, 'sad'), (E, 'sad')),
]})
parts.append({'id': 'c13p9', 'chapter': 13, 'title': 'Partie 9 : La prophétie des cinq héritiers', 'intro': [
    gb(HALL, JG, 'Nous sommes allés voir les Nahakins, Makala et Nekram, dans leur salle. Ils nous ont révélé la prophétie qui nous concerne.', (MK, 'neutral'), (NK, 'neutral')),
    gb(HALL, NK, '« Lorsque les larmes de l’endormie tomberont, les enfants des voyageurs se lèveront. Cinq héritiers porteront la marque de l’au-delà, mais aucune main ne saura dire d’où vient leur salut. »', (NK, 'fight'), (MK, 'thinking'), (K, 'thinking')),
    gb(HALL, MK, '« Les larmes videront le monde de ses âmes pour donner un nouveau visage à l’humanité. Seule leur union dévoilera enfin une lueur d’espoir. »', (MK, 'thinking'), (NK, 'neutral'), (E, 'thinking')),
    gb(HALL, JG, 'Cinq héritiers marqués par l’au-delà… Je ne peux m’empêcher de penser à nous.', (G, 'thinking'), (B, 'surprised'), (J, 'thinking')),
    gb(HALL, NK, 'Caleïzis a plus de deux mille ans, et elle ne peut pas utiliser la magie de protection. Elle avait un frère jumeau… Il s’appelait…', (NK, 'thinking'), (MK, 'neutral'), (K, 'surprised')),
    gb(HALL, NK, 'Hum. Où en étais-je ? Ah oui : Caleïzis a plus de deux mille ans, et elle ne peut pas utiliser la magie de protection.', (NK, 'neutral'), (MK, 'neutral'), (K, 'thinking')),
    gb(HALL, K, 'Vous parliez de son jumeau, Nekram.', (K, 'thinking'), (NK, 'surprised')),
    gb(HALL, NK, 'Son jumeau ? Caleïzis n’a pas de jumeau, voyons. Je m’en souviendrais.', (NK, 'surprised'), (MK, 'neutral'), (G, 'thinking')),
    gb(HALL, MK, 'Un jumeau ? Je n’ai jamais rien lu de tel. Vous devez faire erreur, dame Kala.', (MK, 'thinking'), (K, 'scared')),
    gb(HALL, JG, 'Ils avaient oublié. Tous les deux, en un instant, comme si les mots s’étaient effacés de leur tête.', (G, 'thinking'), (E, 'surprised'), (K, 'scared')),
    gb(HALL, E, 'Une magie d’oubli. Tout ce qui touche à Caleïzis glisse hors de leur mémoire… mais pas de la nôtre.', (E, 'thinking'), (B, 'surprised'), (J, 'thinking')),
    gb(HALL, JG, 'Nous, nous nous en souvenons. Pourquoi nous ? Je l’ai noté aussitôt dans ce journal, au cas où.', (G, 'thinking'), (K, 'neutral')),
    gb(HALL, JG, 'Pour en apprendre davantage, nous devons maintenant nous rendre à Vox, afin de parler à un parténios vieux de deux mille ans.', (E, 'happy'), (K, 'neutral')),
    gb(HALL, JG, 'Il reste beaucoup de zones d’ombre. Mais nous devons continuer d’avancer.', (G, 'proud'), (K, 'neutral'), (E, 'neutral'), (B, 'neutral'), (J, 'neutral')),
]})
# v473 — parties regroupées par grands moments du récit (texte inchangé)
import sys; sys.path.insert(0, 'scripts'); from story_merge import merge
parts = merge(parts, [['c13p1', 'c13p2'], ['c13p3', 'c13p4', 'c13p5'], ['c13p6', 'c13p7'], ['c13p8', 'c13p9']], {0: 'La terre gronde', 1: 'L’Hydrelithe majeure de terre', 2: 'La porte scellée', 3: 'La prophétie des cinq héritiers'})
at = next((i for i, p in enumerate(data) if p['chapter'] > 13), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre XIII :', len(parts), 'parties,', sum(len(p.get('intro', [])) + len(p.get('victory', [])) for p in parts), 'répliques')
