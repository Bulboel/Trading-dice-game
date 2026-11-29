#!/usr/bin/env python3
"""v464 — Chapitre XI « La fusion des parténios », raconté par Bolduc (son journal), d’après le récit du joueur. Parties c11p1 à c11p9, 2 duels.
Dans le temple d’Égide, les esprits changent de corps : chaque héros est montré avec le corps qu’il occupe (champ « v »)."""
import json
P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
data = [p for p in data if p['chapter'] != 11]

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


JB = 'Journal de Bolduc'
K, E, B, G, J = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm'
# Corps occupé par chaque esprit dans le temple d’Égide (Bolduc → Jhimm, Jhimm → Grimgors, Grimgors → Kala, Kala → Ébérien, Ébérien → Bolduc)
BODY = {J: 'jhimm-brun'}
SWAP = {B: 'jhimm-brun', J: 'grimgors', G: 'kala', K: 'eberien', E: 'bolduc'}
TIGRE = {J: 'jhimm-brun', B: 'bolduc-tigre'}  # Bolduc garde sa forme de tigre jusqu’au combat des lamies
CUR = TIGRE
def sw(m):
    """Change l’affichage des corps pour les répliques suivantes (la liste est évaluée dans l’ordre)."""
    global CUR
    CUR = m
    return None
def beat(place, speaker, text, *cast, art=None):
    l, c, b = place
    out = {'s': speaker, 't': text, 'l': l, 'c': c, 'bg': b, 'cast': []}
    if art:
        out['cast'].append({'art': art, 'alt': art.split('/')[-1]})
    for name, mood in cast:
        e = dict(TPL[name]); e['n'] = name; e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != JB else [])
        e['e'] = 'neutral'; e['mm'] = mood
        if name in CUR: e['v'] = CUR[name]
        out['cast'].append(e)
    return out
def bb(place, speaker, text, *cast, art=None):
    """Réplique du récit de Bolduc : quand il raconte, il est à l’image avec l’humeur de la scène."""
    if speaker == JB and not art and B not in [n for n, _ in cast]:
        cast = ((B, 'happy'),) + cast
    out = beat(place, speaker, text, *cast, art=art)
    if speaker == JB:
        for c in out['cast']:
            if c.get('n') == B: c['k'] = ['is-speaking']
    return out
def emo(n): return {'img': f'url("assets/story/emo/{n}.webp")', 'sz': 'contain', 'pos': 'center bottom'}
KR = 'Krak'; KE = 'Krek'; LA = 'Les lamies'; MB = 'Messire Balai'; EG = 'Égide'; LO = 'Les loups'
TPL[KR] = emo('krak-1'); TPL[KE] = emo('krek-1'); TPL[LA] = emo('lamie-3'); TPL[MB] = emo('messire-balai-1'); TPL[EG] = emo('heaum-2')
TPL[LO] = emo('loup-de-bolduc-2'); MX = 'L’homme du temple'; TPL[MX] = emo('max-1')
SEW = ('Les égouts de Forfalla', ['night'], bg('assets/story/forfalla-sewers-background.webp', 'rgba(20, 30, 40, 0.08), rgba(6, 10, 14, 0.5)'))
FLOOD = ('Le couloir inondé', ['night'], bg('assets/story/forfalla-sewers-background.webp', 'rgba(20, 50, 70, 0.3), rgba(4, 10, 16, 0.65)'))
DEEP = ('Les profondeurs des égouts', ['night'], bg('assets/story/forfalla-sewers-background.webp', 'rgba(10, 20, 30, 0.35), rgba(2, 6, 10, 0.72)'))
TEMPLE = ('Le temple d’Égide', ['night'], bg('assets/story/egide-temple-background.webp', 'rgba(255, 230, 180, 0.04), rgba(30, 24, 16, 0.4)'))
DARK = ('Le temple d’Égide', ['night'], bg('assets/story/egide-temple-background.webp', 'rgba(60, 10, 60, 0.35), rgba(16, 4, 20, 0.7)'))

parts = []
parts.append({'id': 'c11p1', 'chapter': 11, 'title': 'Partie 1 : Toujours à gauche', 'intro': [
    bb(SEW, JB, 'Pas le temps de nous reposer après ce premier combat contre les lamies : Krek et Krak activent déjà les vannes pour libérer l’accès aux égouts.', (KE, 'happy'), (KR, 'happy')),
    bb(SEW, JB, 'Moi, je reste dans la peau d’un tigre, au cas où ! On n’est jamais trop prudent, surtout avec des dames à queue de serpent dans le coin.', (B, 'proud'), (G, 'blasé')),
    bb(SEW, JB, 'Jhimm, lui, ne va pas bien. Il a l’air faible, et il entend une voix dans sa tête. Toujours un peu perchés, les croyants !', (J, 'sad'), (E, 'thinking')),
    bb(SEW, KE, 'Règle numéro un des égouts : on ne va jamais tout droit. On prend toujours à gauche. Toujours !', (KE, 'haughty'), (KR, 'happy')),
    bb(SEW, JB, 'Toujours à gauche. Je le note, en cas de problème !', (B, 'thinking')),
    bb(SEW, KR, 'C’est bizarre… il manque des copines. D’habitude, elles sont une quinzaine à traîner par ici.', (KR, 'thinking'), (B, 'scared')),
    bb(SEW, JB, 'Une quinzaine de lamies, quelque part dans ces tunnels… Restons sur nos gardes.', (B, 'scared'), (K, 'thinking')),
]})
parts.append({'id': 'c11p2', 'chapter': 11, 'title': 'Partie 2 : L’eau qui monte', 'intro': [
    bb(FLOOD, JB, 'Oh, croûte ! Les portes du couloir se referment derrière nous, et l’eau se met à monter !', (B, 'scared'), (K, 'scared')),
    bb(FLOOD, E, 'Ce n’est pas un mécanisme ordinaire. C’est de la magie.', (E, 'thinking'), (G, 'fight')),
    bb(FLOOD, JB, 'Grimgors met toute sa force à essayer de briser la porte… et bizarrement, elle lui résiste ! Ce qui me surprend le plus, c’est qu’Ébérien ne nous balance pas une boule de feu.', (G, 'angry'), (E, 'neutral')),
    bb(FLOOD, JB, 'Moi, je trouve que ça sent la lamie. J’essaie de le leur faire comprendre en léchant Grimgors… peine perdue !', (B, 'happy'), (G, 'angry')),
    bb(FLOOD, G, 'Bolduc ! Arrête de me lécher et aide-nous plutôt !', (G, 'angry'), (B, 'happy')),
    bb(FLOOD, JB, 'L’eau nous arrive à mi-corps. Moi, je dois presque nager ! Il faut actionner un mécanisme pour continuer notre chemin.', (B, 'sad'), (KR, 'scared'), (KE, 'scared')),
]})
parts.append({'id': 'c11p3', 'chapter': 11, 'title': 'Partie 3 : Les sept lamies', 'intro': [
    bb(SEW, JB, 'Dans la pièce suivante, sept lamies nous attendent. Certaines doivent être des illusions… mais lesquelles ?', (LA, 'fight'), (K, 'fight')),
    bb(SEW, JB, 'Ébérien envoie un coup de tonnerre sur quatre lamies… et sur moi ! Heureusement que j’étais en tigre pour encaisser !', (E, 'fight'), (B, 'scared')),
    sw(BODY),
    bb(SEW, JB, 'Les coups de ces dames finissent par me faire reprendre ma forme de nain. Et oh, croûte de fromage : une lamie se jette sur Krak !', (LA, 'fight'), (KR, 'scared')),
    bb(SEW, JB, 'Les deux égoutiers tentent de fuir… mais Krek, lui, n’en réchappe pas.', (KE, 'ko'), (KR, 'scared'), (B, 'sad')),
], 'victory': [
    bb(SEW, JB, 'En plein combat, Kala m’a pris pour une lamie et m’a inclus dans son motif hypnotique… J’ai eu comme une absence !', (K, 'fight'), (B, 'surprised')),
    bb(SEW, JB, 'C’est Messire Balai qui m’a sorti de ma transe, en se frottant contre moi. Beurk ! J’aurais préféré Kala, ou une copine.', (MB, 'happy'), (B, 'angry')),
    bb(SEW, JB, 'Grimgors a terminé le combat en séparant les vraies lamies des illusions, une par une.', (G, 'proud'), (LA, 'ko')),
], 'lose': [
    bb(SEW, JB, 'Trop de lamies, trop d’illusions… Reprenons notre souffle et visons les vraies, cette fois.', (B, 'sad'), (G, 'angry')),
], 'duel': {'foe': 'Les sept lamies', 'terrain': 'eau', 'level': 'difficile', 'dice': [290, 290, 290, 290, 102, 290, 290, 102, 290, 290],
            'cards': ['Les lamies', 'Les lamies', 'Les lamies', 'Les lamies', 'Les lamies']}})
parts.append({'id': 'c11p4', 'chapter': 11, 'title': 'Partie 4 : Baffes gratuites', 'intro': [
    bb(SEW, JB, 'Jhimm a encore des absences. Et cette fois, il tombe dans les pommes !', (J, 'ko'), (K, 'scared')),
    bb(SEW, JB, 'Nous l’avons giflé à tour de rôle pour le faire revenir parmi nous. Pour une fois que c’est permis…', art='assets/story/cards/p96.webp'),
    bb(SEW, JB, 'Messire Balai semble envoûté, lui aussi. Ébérien l’a remis dans son sac. Rhooo, moi, je n’aime pas tous ces tralalas magiques.', (MB, 'scared'), (E, 'thinking')),
    bb(SEW, JB, 'Grimgors a fait une petite cérémonie pour Krek. Il cache bien son jeu, ce grand sensible !', (G, 'sad'), (KR, 'sad')),
    bb(SEW, G, 'Que Ximir guide ton âme, Krek. Tu nous as menés jusqu’ici sans jamais trembler.', (G, 'sad'), (KR, 'sad'), (B, 'sad')),
    bb(SEW, JB, 'Puis nous avons longuement discuté du cas de Krak. Doit-il continuer avec nous ?', (KR, 'sad'), (K, 'thinking'), (E, 'thinking')),
    bb(SEW, K, 'Il ne peut pas rester seul ici, avec les monstres et l’eau qui monte. Il vient avec nous… mais à quelques pas derrière.', (K, 'neutral'), (KR, 'sad')),
]})
parts.append({'id': 'c11p5', 'chapter': 11, 'title': 'Partie 5 : Le levier qui mord', 'intro': [
    bb(DEEP, JB, 'Nous avons repris notre chemin dans ces égouts sacrément propres ! Mais que font les égoutiers ?!', (B, 'happy'), (KR, 'blasé')),
    bb(DEEP, KR, 'Ce levier-là, puis celui du fond. Et après, on…', (KR, 'neutral'), (G, 'neutral')),
    bb(DEEP, JB, 'Une bouche lui a gobé la main ! Le levier était un mimique !', art='assets/story/cards/p116.webp'),
    bb(DEEP, JB, 'Krak s’est évanoui. Tant mieux : dans cet état, il n’intéressera pas les méchants. Moi, j’ai éclaté le mimique avec mon gourdin. Paf !', (B, 'fight'), (KR, 'ko')),
    bb(DEEP, JB, 'Puis j’ai invoqué une meute de loups pour nous protéger dans ces égouts.', (LO, 'fight'), (B, 'proud')),
    bb(DEEP, JB, 'En expert autoproclamé, j’ai réveillé Krak d’une bonne gifle, et je lui ai confié deux loups pour le protéger, derrière nous.', (B, 'proud'), (KR, 'surprised'), (LO, 'happy')),
]})
parts.append({'id': 'c11p6', 'chapter': 11, 'title': 'Partie 6 : Le pardon d’Égide', 'intro': [
    bb(DEEP, JB, 'Jhimm s’est évanoui à nouveau ! Nouvelle série de gifles… et cette fois, il s’est réveillé en bien meilleure forme.', (J, 'ko'), (B, 'fight')),
    bb(DEEP, J, 'Égide… C’était lui, la voix. Il m’a parlé.', (J, 'surprised'), (E, 'surprised')),
    bb(DEEP, EG, 'Jhimm Lunedor… J’ai maudit ta lignée pour une faute qui n’était pas la tienne. Je te demande de me pardonner.', (EG, 'sad'), (J, 'sad')),
    bb(DEEP, JB, 'Le dieu Égide lui-même, demander pardon ? Je ne comprends pas tout à ces histoires de dieux, mais Jhimm, lui, avait les larmes aux yeux.', (J, 'sad'), (B, 'thinking')),
]})
parts.append({'id': 'c11p7', 'chapter': 11, 'title': 'Partie 7 : Les dalles propres', 'intro': [
    bb(DEEP, JB, 'Oh, croûte ! Un de mes loups vient de se faire transpercer par un piège !', (LO, 'ko'), (B, 'scared')),
    bb(DEEP, B, 'Alors, les dalles sales ou les dalles propres ? Telle est la question !', (B, 'thinking'), (G, 'thinking')),
    bb(DEEP, JB, 'Grimgors a lancé un caillou pour déclencher un piège. Sans effet.', (G, 'neutral'), (E, 'thinking')),
    bb(DEEP, JB, 'Alors nos deux férus de magie, Kala et Ébérien, ont invoqué des mains de mage pour peser sur une dalle propre. Il ne s’est rien passé.', (K, 'thinking'), (E, 'thinking')),
    bb(DEEP, JB, 'Nous avons donc traversé la pièce sur les dalles propres. Sans problème ! Comme quoi, la propreté, ça a du bon.', (B, 'happy'), (K, 'happy'), (G, 'proud')),
]})
parts.append({'id': 'c11p8', 'chapter': 11, 'title': 'Partie 8 : La porte d’Égide', 'intro': [
    bb(DEEP, JB, 'Nous sommes arrivés devant une immense porte magique. Sans doute le fameux temple que nous cherchons !', art='assets/story/cards/p136.webp'),
    bb(DEEP, JB, 'Jhimm s’apprêtait à l’ouvrir. Kala l’a arrêté juste à temps.', (K, 'scared'), (J, 'surprised')),
    bb(DEEP, K, 'Attends ! On entre tous ensemble. Formons une chaîne, avec Krak et les loups.', (K, 'thinking'), (KR, 'scared'), (LO, 'neutral')),
    bb(DEEP, JB, 'Après cette petite pause, les loups avaient disparu. Jhimm a ouvert la porte… presque sans la toucher.', (J, 'neutral'), (B, 'surprised')),
    bb(TEMPLE, JB, 'Nous sommes entrés dans une immense salle à l’effigie d’Égide. Puis… plus rien. Une absence, pour nous tous.', (K, 'surprised'), (G, 'surprised'), (E, 'surprised')),
    sw(SWAP),
    bb(TEMPLE, JB, 'Je me suis réveillé dans le corps de Jhimm ! Quelle étrange sensation, de tout voir de si haut !', (B, 'surprised')),
    bb(TEMPLE, JB, 'Et devant moi, mon propre corps… habité par Ébérien, qui m’a questionné sur toutes les odeurs qu’il sentait. Ce pauvre Ébérien doit avoir les sinus complètement bouchés au quotidien !', (E, 'surprised'), (B, 'happy')),
    bb(TEMPLE, JB, 'Jhimm s’est retrouvé dans le corps de Grimgors, Grimgors dans celui de Kala, et Kala dans celui d’Ébérien. Une belle salade !', (J, 'surprised'), (G, 'angry'), (K, 'surprised')),
]})
parts.append({'id': 'c11p9', 'chapter': 11, 'title': 'Partie 9 : La fusion des parténios', 'intro': [
    bb(TEMPLE, JB, 'Krak n’a pas pu franchir la porte magique. Il nous regardait depuis le seuil.', (KR, 'scared'), (K, 'neutral')),
    bb(TEMPLE, JB, 'Au fond de la salle, il y avait un homme. Un humain, un peu fou et sale, qui venait d’ailleurs : sans doute le parténios !', art='assets/story/cards/p114.webp'),
    bb(TEMPLE, 'L’homme du temple', 'J’attends Sofia… Sofia, une femme magnifique. Elle va venir, elle me l’a promis.', (MX, 'happy'), (E, 'thinking'), (K, 'thinking')),
    bb(TEMPLE, JB, 'Sofia… La nouvelle jumelle ? Et puis l’homme a reconnu Messire Balai.', (MB, 'surprised'), (B, 'thinking')),
    bb(TEMPLE, MX, 'Toi ! Je te connais… Possédez-moi !', (MX, 'haughty'), (MB, 'scared')),
    bb(TEMPLE, JB, 'Messire Balai, lui aussi, est un parténios. Et les deux se sont fondus l’un dans l’autre.', art='assets/story/cards/p115.webp'),
    bb(DARK, JB, 'Messire Balai a disparu. L’homme s’est gorgé d’une masse magique méchante, et il nous a attaqués. Au-dessus de sa tête, un sort de feu a commencé à ouvrir un portail… Oh, oh !', (MX, 'fight'), (G, 'scared'), (B, 'scared')),
], 'victory': [
    bb(DARK, JB, 'Un combat acharné ! Chacun a testé les pouvoirs de son nouveau corps. Grimgors, dans le corps de Kala, a agrandi Jhimm, dans celui de Grimgors, pour décupler sa force !', (G, 'fight'), (J, 'fight')),
    sw({**SWAP, E: 'bolduc-ours'}),
    bb(DARK, JB, 'Ébérien, dans mon corps, a invoqué des loups et s’est transformé en ours. Classique ! Kala, dans le corps d’Ébérien, a dû y aller mollo sur les traits de feu, de peur d’ouvrir le portail en grand.', (E, 'fight'), (LO, 'fight'), (K, 'scared')),
    sw(SWAP),
    bb(DARK, JB, 'Moi, dans le corps de Jhimm, j’ai été un peu frustré. Le contact m’a manqué ! Mais nous avons anéanti l’entité méchante.', (B, 'angry')),
    bb(TEMPLE, JB, 'Nous avons récupéré l’homme, K.-O., et Messire Balai. L’homme nous a confirmé qu’il y avait eu d’autres entités avec lui, dans son corps.', (MX, 'ko'), (MB, 'sad'), (E, 'thinking')),
    sw(BODY),
    bb(TEMPLE, JB, 'Nous sommes sortis du temple dans un éclair… qui nous a remis chacun dans notre corps. Ouf !', (B, 'happy'), (G, 'proud'), (K, 'happy')),
    bb(SEW, JB, 'Et aussitôt, tous nos engins de communication se sont mis à sonner : le miroir des jumeaux, le médaillon de Maebril et le cristal de Velmarys !', art='assets/story/medallion-opening.webp'),
], 'lose': [
    bb(DARK, JB, 'L’entité nous repousse, et le portail grandit. Reprenons nos esprits… enfin, ceux qu’on a sous la main !', (B, 'scared'), (G, 'angry')),
], 'duel': {'foe': 'L’entité du temple', 'terrain': 'foudre', 'level': 'difficile', 'dice': [55, 55, 1, 1, 246, 247, 248, 249, 250, 251],
            'cards': ['L’entité du temple', 'L’entité du temple', 'Le parténios possédé', 'Le parténios possédé', 'L’entité du temple']}})
for p in parts:
    for k in ('intro', 'victory', 'lose'):
        if k in p: p[k] = [b for b in p[k] if b]
# v473 — parties regroupées par grands moments du récit (texte inchangé)
import sys; sys.path.insert(0, 'scripts'); from story_merge import merge
parts = merge(parts, [['c11p1', 'c11p2', 'c11p3'], ['c11p4', 'c11p5', 'c11p6'], ['c11p7', 'c11p8'], ['c11p9']], {0: 'Les sept lamies', 1: 'Le pardon d’Égide', 2: 'La porte d’Égide', 3: 'La fusion des parténios'})
at = next((i for i, p in enumerate(data) if p['chapter'] > 11), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre XI :', len(parts), 'parties,', sum(len(p.get('intro', [])) + len(p.get('victory', [])) for p in parts), 'répliques')
