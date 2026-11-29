#!/usr/bin/env python3
"""v472 — Chapitre XIV « Invasion et enlèvement », raconté par le MJ (voix off), d’après le récit du joueur. Parties c14p1 à c14p5 (la suite viendra)."""
import json
P = 'assets/story-data-v193.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
PRE = 'window.HACKENIA_STORY='
data = json.loads(rest[len(PRE):].rstrip('\n')[:-1])
data = [p for p in data if p['chapter'] != 14]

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




VO = 'Voix off'
K, E, B, G, J = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm'
def beat(place, speaker, text, *cast, art=None):
    l, c, b = place
    out = {'s': speaker, 't': text, 'l': l, 'c': c + (['narration'] if speaker == VO else []), 'bg': b, 'cast': []}
    if art:
        out['cast'].append({'art': art, 'alt': art.split('/')[-1]})
    for name, mood in cast:
        e = dict(TPL[name]); e['n'] = name; e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != VO else [])
        e['e'] = 'neutral'; e['mm'] = mood
        if name == J: e['v'] = 'jhimm-brun'
        out['cast'].append(e)
    return out
def emo(n): return {'img': f'url("assets/story/emo/{n}.webp")', 'sz': 'contain', 'pos': 'center bottom'}
HI = 'Hilam'; ZA = 'Zackarie'; NJ = 'Les nouveaux jumeaux endormis'; MX = 'Max'; MB = 'Messire Balai'; NK = 'Nekram'
TPL[MX] = emo('max-1'); TPL[MB] = emo('messire-balai-1'); TPL[NK] = emo('nekram-1')
for n in (HI, ZA, NJ): assert n in TPL, n
HALLWAY = ('Le palais des sages', ['dassom-council'], bg('assets/story/dassom-council-background.webp', 'rgba(120, 20, 20, 0.22), rgba(20, 6, 6, 0.55)'))
TWINS = ('La chambre des nouveaux jumeaux', ['dassom-council'], bg('assets/story/dassom-guest-bedroom.webp', 'rgba(120, 30, 30, 0.2), rgba(20, 8, 10, 0.55)'))
DOOR = ('Devant la salle des Nahakins', ['night'], bg('assets/story/nahakin-hall-background.webp', 'rgba(10, 10, 20, 0.55), rgba(4, 4, 10, 0.8)'))
HALL = ('La salle des Nahakins', ['night'], bg('assets/story/nahakin-hall-background.webp', 'rgba(20, 10, 40, 0.4), rgba(6, 4, 14, 0.72)'))
SPELL = ('La salle des Nahakins', ['night'], bg('assets/story/nahakin-hall-background.webp', 'rgba(40, 120, 120, 0.3), rgba(4, 16, 20, 0.7)'))

parts = []
parts.append({'id': 'c14p1', 'chapter': 14, 'title': 'Partie 1 : L’alarme', 'intro': [
    beat(HALLWAY, VO, 'Alors que les aventuriers regagnent leurs quartiers, une alarme retentit dans tout le palais.', (K, 'surprised'), (G, 'surprised'), (B, 'scared')),
    beat(HALLWAY, VO, 'Sans réfléchir, ils foncent vers la chambre où les nouveaux jumeaux se reposent toujours. Messire Balai et Max sont restés à proximité.', (G, 'fight'), (K, 'fight'), (E, 'fight')),
    beat(TWINS, G, 'Que se passe-t-il ?', (G, 'angry'), (MX, 'surprised'), (MB, 'surprised')),
    beat(TWINS, VO, 'Mais Max et Messire Balai semblent tout aussi surpris. Les nouveaux jumeaux, eux, dorment encore paisiblement.', (MX, 'scared'), (MB, 'scared'), (NJ, 'neutral')),
    beat(TWINS, J, 'Les Nahakins… Ils sont seuls dans leur salle. Ébérien, viens avec moi !', (J, 'thinking'), (E, 'thinking')),
    beat(TWINS, VO, 'Jhimm et Ébérien font demi-tour pour s’assurer que les Nahakins vont bien.', (J, 'fight'), (E, 'fight')),
]})
parts.append({'id': 'c14p2', 'chapter': 14, 'title': 'Partie 2 : La salle du trésor', 'intro': [
    beat(TWINS, VO, 'Pendant ce temps, Zackarie arrive dans la chambre des parténios et des nouveaux jumeaux, accompagnée de deux soldats.', (ZA, 'neutral'), (K, 'neutral'), (G, 'neutral')),
    beat(TWINS, ZA, 'Tout le monde va bien ici ?', (ZA, 'thinking'), (B, 'neutral')),
    beat(TWINS, ZA, 'Cette alarme retentit quand quelqu’un tente d’entrer dans la salle du trésor.', (ZA, 'angry'), (K, 'surprised')),
    beat(TWINS, VO, 'Sans attendre, Zackarie repart en direction de la salle du trésor avec ses soldats.', (ZA, 'fight'), (G, 'thinking')),
]})
parts.append({'id': 'c14p3', 'chapter': 14, 'title': 'Partie 3 : La porte entrouverte', 'intro': [
    beat(DOOR, VO, 'De leur côté, Jhimm et Ébérien arrivent devant la porte qui mène à la salle des Nahakins. Elle est entrouverte.', (J, 'thinking'), (E, 'scared')),
    beat(DOOR, E, 'Makala ? Nekram ? Vous êtes là ?', (E, 'scared'), (J, 'thinking')),
    beat(DOOR, VO, 'Personne ne répond.', (J, 'scared'), (E, 'scared')),
    beat(HALL, VO, 'Lorsqu’ils entrent, les Nahakins gisent à terre. Ils ne respirent plus.', (J, 'sad'), (E, 'sad')),
    beat(HALL, J, 'Ébérien… Le parchemin de communication avec les morts. Tu l’as toujours ?', (J, 'thinking'), (E, 'sad')),
    beat(HALL, VO, 'Le parchemin que Caleïzis lui avait offert en rêve, et qu’il n’avait jamais osé utiliser.', art='assets/story/cards/p120.webp'),
    beat(HALL, E, 'Mieux que ça : je l’ai appris. Je connais le sort par cœur.', (E, 'thinking'), (J, 'surprised')),
]})
parts.append({'id': 'c14p4', 'chapter': 14, 'title': 'Partie 4 : Hilam', 'intro': [
    beat(TWINS, VO, 'Dans la chambre des nouveaux jumeaux, Hilam arrive à son tour, accompagné de deux autres gardes.', (HI, 'neutral'), (K, 'neutral'), (G, 'neutral')),
    beat(TWINS, HI, 'Vous n’êtes pas blessés ? Et les enfants ?', (HI, 'thinking'), (K, 'neutral'), (NJ, 'neutral')),
    beat(TWINS, K, 'Tout le monde va bien ici. Zackarie est partie vers la salle du trésor.', (K, 'thinking'), (HI, 'neutral')),
    beat(TWINS, VO, 'Rassuré, Hilam repart aussitôt rejoindre Zackarie.', (HI, 'fight'), (B, 'thinking')),
]})
parts.append({'id': 'c14p5', 'chapter': 14, 'title': 'Partie 5 : Parler aux morts', 'intro': [
    beat(SPELL, VO, 'Dans la salle des Nahakins, Ébérien lance son sort. Le corps du Nahakin s’anime, prêt à répondre à ses questions.', (E, 'fight'), (NK, 'neutral'), (J, 'scared')),
    beat(SPELL, E, 'Est-ce qu’on peut vous poser une question ?', (E, 'thinking'), (NK, 'neutral')),
    beat(SPELL, VO, 'Ébérien marque une pause… qui est prise pour une véritable première question.', (NK, 'neutral'), (J, 'blasé')),
    beat(SPELL, NK, 'Oui.', (NK, 'neutral'), (E, 'surprised')),
    beat(SPELL, E, 'Qui vous a attaqués ?', (E, 'thinking'), (NK, 'neutral')),
    beat(SPELL, NK, 'Un démon mineur.', (NK, 'neutral'), (J, 'scared')),
    beat(SPELL, E, 'Pourquoi ?', (E, 'thinking'), (NK, 'neutral')),
    beat(SPELL, NK, 'J’ai donné trop d’informations…', (NK, 'neutral'), (E, 'sad')),
    beat(SPELL, E, 'Comment a-t-il fait pour entrer ?', (E, 'thinking'), (NK, 'neutral')),
    beat(SPELL, NK, 'Il est arrivé par un portail.', (NK, 'neutral'), (J, 'thinking')),
    beat(SPELL, VO, 'Un démon mineur, surgi d’un portail au cœur du palais des sages… Il reste une dernière question à poser.', art='assets/story/cards/p87.webp'),
]})
at = next((i for i, p in enumerate(data) if p['chapter'] > 14), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre XIV :', len(parts), 'parties,', sum(len(p.get('intro', [])) + len(p.get('victory', [])) for p in parts), 'répliques')
