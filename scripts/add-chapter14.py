#!/usr/bin/env python3
"""v472 — Chapitre XIV « En route vers Vox ». v477 : la suite, racontée par Kala (son journal), d’après le récit du joueur.
Parties c14p1 à c14p3 en voix off (ce que Kala n’a pas vu), puis c14p4 à c14p12 dans le journal de Kala. Pas de duel."""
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

JK = 'Journal de Kala'
def kb(place, speaker, text, *cast, art=None, me=True):
    """Réplique du journal de Kala : quand elle raconte, elle est à l’image (me=False : scènes qu’elle n’a pas vues, rêves des autres)."""
    if me and speaker == JK and not art and K not in [n for n, _ in cast]:
        cast = ((K, 'neutral'),) + cast
    out = beat(place, speaker, text, *cast, art=art)
    out['c'] = [c for c in out['c'] if c != 'narration']
    for c in out['cast']:
        if speaker == JK:
            c['k'] = ['is-speaking'] if c.get('n') == K and me else []
    return out
OPENING = ('Le palais des sages', ['dassom-council'], bg('assets/story/dassom-council-background.webp', 'rgba(20, 24, 40, 0.1), rgba(10, 12, 24, 0.45)'))

parts = []
parts.append({'id': 'c14p1', 'chapter': 14, 'title': 'Partie 1 : L’alarme du trésor', 'intro': [
    kb(OPENING, JK, 'Il ne nous restait qu’une question avant de partir pour Vox, où un parténios de plus de deux mille ans pourrait nous éclairer sur Caleïzis et son mystérieux jumeau : les nouveaux jumeaux seraient-ils plus en sécurité à Dassom, ou avec nous ?', (K, 'thinking'), (B, 'thinking'), (G, 'neutral')),
    kb(OPENING, JK, 'Nous nous apprêtions à consulter Hilam… mais rien ne s’est déroulé comme prévu.', (K, 'surprised'), (J, 'thinking')),
    beat(HALLWAY, VO, 'Alors que les aventuriers regagnent leurs quartiers, une alarme retentit dans tout le palais.', (K, 'surprised'), (G, 'surprised'), (B, 'scared')),
    beat(HALLWAY, VO, 'Sans réfléchir, ils foncent vers la chambre où les nouveaux jumeaux se reposent toujours. Messire Balai et Max sont restés à proximité.', (G, 'fight'), (K, 'fight'), (E, 'fight')),
    beat(TWINS, G, 'Que se passe-t-il ?', (G, 'angry'), (MX, 'surprised'), (MB, 'surprised')),
    beat(TWINS, VO, 'Mais Max et Messire Balai semblent tout aussi surpris. Les nouveaux jumeaux, eux, dorment encore paisiblement.', (MX, 'scared'), (MB, 'scared'), (NJ, 'neutral')),
    beat(TWINS, J, 'Les Nahakins… Ils sont seuls dans leur salle. Ébérien, viens avec moi !', (J, 'thinking'), (E, 'thinking')),
    beat(TWINS, VO, 'Jhimm et Ébérien font demi-tour pour s’assurer que les Nahakins vont bien.', (J, 'fight'), (E, 'fight')),
    beat(TWINS, VO, 'Pendant ce temps, Zackarie arrive dans la chambre des parténios et des nouveaux jumeaux, accompagnée de deux soldats.', (ZA, 'neutral'), (K, 'neutral'), (G, 'neutral')),
    beat(TWINS, ZA, 'Tout le monde va bien ici ?', (ZA, 'thinking'), (B, 'neutral')),
    beat(TWINS, ZA, 'Cette alarme retentit quand quelqu’un tente d’entrer dans la salle du trésor.', (ZA, 'angry'), (K, 'surprised')),
    beat(TWINS, VO, 'Sans attendre, Zackarie repart en direction de la salle du trésor avec ses soldats.', (ZA, 'fight'), (G, 'thinking')),
]})
parts.append({'id': 'c14p2', 'chapter': 14, 'title': 'Partie 2 : La porte entrouverte', 'intro': [
    beat(DOOR, VO, 'De leur côté, Jhimm et Ébérien arrivent devant la porte qui mène à la salle des Nahakins. Elle est entrouverte.', (J, 'thinking'), (E, 'scared')),
    beat(DOOR, E, 'Makala ? Nekram ? Vous êtes là ?', (E, 'scared'), (J, 'thinking')),
    beat(DOOR, VO, 'Personne ne répond.', (J, 'scared'), (E, 'scared')),
    beat(HALL, VO, 'Lorsqu’ils entrent, les Nahakins gisent à terre. Ils ne respirent plus.', (J, 'sad'), (E, 'sad')),
    beat(HALL, J, 'Ébérien… Le parchemin de communication avec les morts. Tu l’as toujours ?', (J, 'thinking'), (E, 'sad')),
    beat(HALL, VO, 'Le parchemin que Caleïzis lui avait offert en rêve, et qu’il n’avait jamais osé utiliser.', art='assets/story/cards/p120.webp'),
    beat(HALL, E, 'Mieux que ça : je l’ai appris. Je connais le sort par cœur.', (E, 'thinking'), (J, 'surprised')),
    beat(TWINS, VO, 'Dans la chambre des nouveaux jumeaux, Hilam arrive à son tour, accompagné de deux autres gardes.', (HI, 'neutral'), (K, 'neutral'), (G, 'neutral')),
    beat(TWINS, HI, 'Vous n’êtes pas blessés ? Et les enfants ?', (HI, 'thinking'), (K, 'neutral'), (NJ, 'neutral')),
    beat(TWINS, K, 'Tout le monde va bien ici. Zackarie est partie vers la salle du trésor.', (K, 'thinking'), (HI, 'neutral')),
    beat(TWINS, VO, 'Rassuré, Hilam repart aussitôt rejoindre Zackarie.', (HI, 'fight'), (B, 'thinking')),
]})
parts.append({'id': 'c14p3', 'chapter': 14, 'title': 'Partie 3 : Parler aux morts', 'intro': [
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

# ——— v477 : la suite, dans le journal de Kala ———
KA = 'Kayla'; SO = 'Soryan'; CA = 'Caleïzis'; OR = 'Orcus'; PA = 'La fée Pachié'; DR = 'Drahul'; MA = 'Maebril'; NA = 'Naïa'; TR = 'Le transporteur'
TPL[CA] = emo('caleizis-2'); TPL[OR] = emo('orcus-1'); TPL[DR] = emo('drahul-1'); TPL[NA] = emo('naia-1'); TPL[TR] = emo('transporteur-1')
for n in (KA, SO, PA, MA): assert n in TPL, n
VOID = ('Un plan obscur', ['night'], bg('assets/story/kala-destiny-background.webp', 'rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.9)'))
ROOMS = ('Les quartiers des aventuriers', ['dassom-council'], bg('assets/story/dassom-guest-bedroom-morning.webp', 'rgba(40, 30, 60, 0.25), rgba(12, 10, 24, 0.55)'))
TREASURY = ('Le palais des sages', ['dassom-council'], bg('assets/story/dassom-council-background.webp', 'rgba(20, 24, 40, 0.1), rgba(10, 12, 24, 0.45)'))
STREETS = ('Les rues de Dassom', ['dassom-market'], bg('assets/story/dassom-market-background.webp', 'rgba(30, 20, 10, 0.1), rgba(10, 8, 4, 0.4)'))
STABLES = ('Les écuries de Dassom', ['dassom-market'], bg('assets/story/dassom-market-background.webp', 'rgba(40, 30, 10, 0.12), rgba(12, 10, 4, 0.42)'))
DINNER = ('Une taverne de Dassom', ['tavern'], bg('assets/story/griffon-dore-interior.webp', 'rgba(255, 170, 80, 0.12), rgba(30, 14, 4, 0.45)'))
MORNING = ('Le réfectoire du palais', ['dassom-council'], bg('assets/story/dassom-guest-bedroom-morning.webp', 'rgba(255, 230, 180, 0.08), rgba(20, 16, 10, 0.3)'))
DREAM = ('Le rêve de Kala', ['night'], bg('assets/story/dassom-ville.webp', 'rgba(60, 40, 90, 0.35), rgba(14, 8, 30, 0.7)'))
HILAM = ('La chambre de Hilam', ['dassom-council'], bg('assets/story/dassom-guest-bedroom.webp', 'rgba(90, 60, 20, 0.2), rgba(20, 12, 6, 0.55)'))
OUTSKIRTS = ('Les alentours de Vox', ['forest'], bg('assets/story/mirrhol-misty-road-background.webp', 'rgba(120, 150, 170, 0.18), rgba(10, 16, 24, 0.4)'))
VOX = ('Les rues de Vox', ['dassom-market'], bg('assets/story/vox-streets-background.webp', 'rgba(255, 255, 255, 0), rgba(10, 14, 30, 0.18)'))
INN = ('L’auberge de Vox', ['tavern'], bg('assets/story/vox-inn-background.webp', 'rgba(255, 200, 140, 0.04), rgba(20, 12, 8, 0.25)'))
ACADEMY = ('L’Académie de Vox', ['dassom-council'], bg('assets/story/vox-academy-background.webp', 'rgba(255, 255, 255, 0), rgba(10, 14, 30, 0.2)'))
TOWER = ('La tour de Rhydra', ['dassom-council'], bg('assets/story/vox-rhydra-tower-background.webp', 'rgba(255, 255, 255, 0), rgba(10, 14, 30, 0.2)'))

parts.append({'id': 'c14p4', 'chapter': 14, 'title': 'Partie 4 : La dernière question', 'intro': [
    kb(TWINS, JK, 'Évidemment, je ne pouvais pas savoir ce qui se passait du côté de Jhimm et d’Ébérien. Ils nous l’ont raconté plus tard… J’aurais aimé que nous puissions communiquer à distance. Nous avons encore quelques lacunes dans ce domaine.', (K, 'thinking'), (B, 'neutral'), (G, 'neutral')),
    kb(SPELL, JK, 'Dans la salle des Nahakins, Jhimm avait eu une idée : la magie d’oubli qui entoure le jumeau de Caleïzis agit-elle aussi sur les morts ?', (J, 'thinking'), (E, 'neutral'), (NK, 'neutral'), me=False),
    beat(SPELL, J, 'Laisse-moi poser la dernière. Je vais la tourner de façon à contourner l’oubli.', (J, 'thinking'), (E, 'surprised')),
    kb(SPELL, JK, 'Jhimm a choisi ses mots avec le plus grand soin… mais la question est restée sans réponse. Le Nahakin s’est tu pour de bon.', (J, 'sad'), (NK, 'neutral'), me=False),
    kb(SPELL, JK, 'C’est alors qu’une main a surgi du parchemin qu’Ébérien tenait encore ouvert. Elle l’a agrippé et l’a entraîné avec elle.', (E, 'scared'), (J, 'surprised'), me=False),
    kb(VOID, JK, 'Ébérien s’est retrouvé dans un endroit obscur. Devant lui se tenait Caleïzis.', (E, 'scared'), (CA, 'haughty'), me=False),
    beat(VOID, CA, 'Tu pensais vraiment qu’un halfelin allait détecter ma magie ?', (CA, 'haughty'), (E, 'scared')),
]})
parts.append({'id': 'c14p5', 'chapter': 14, 'title': 'Partie 5 : Le parchemin piège', 'intro': [
    kb(TWINS, JK, 'Jhimm est revenu en courant nous prévenir. Ébérien avait disparu, emporté par le parchemin.', (J, 'scared'), (K, 'surprised'), (B, 'scared')),
    beat(TWINS, G, 'Ce parchemin… C’est Caleïzis elle-même qui le lui avait donné. C’était un piège.', (G, 'angry'), (J, 'thinking')),
    kb(TWINS, JK, 'Jhimm a réussi à localiser Ébérien grâce à une dague rangée dans son sac sans fond : notre compagnon se trouvait dans un autre plan.', (J, 'thinking'), (K, 'thinking')),
    kb(TWINS, JK, 'Nous avons tenté plusieurs expériences sur le parchemin. Grimgors y a posé Drahul, son caillou.', (G, 'neutral'), (DR, 'surprised')),
    kb(TWINS, JK, 'Bolduc a découvert que sa poudre féerique pouvait le traverser. Il a donc essayé d’y envoyer Messire Balai.', (B, 'thinking'), (MB, 'scared')),
    beat(TWINS, MB, 'Il y a quelque chose de mauvais, de l’autre côté… Je ne sais pas quoi.', (MB, 'scared'), (B, 'scared')),
    kb(TREASURY, JK, 'Pendant nos recherches, nous avons appris que plusieurs artefacts avaient disparu de la salle du trésor.', (HI, 'thinking'), (ZA, 'angry')),
    beat(TREASURY, HI, 'Caleïzis commence à ouvrir des portails… Fée Pachié, j’ai besoin de vous : il faut renforcer les protections du palais.', (HI, 'thinking'), (PA, 'proud')),
]})
parts.append({'id': 'c14p6', 'chapter': 14, 'title': 'Partie 6 : Le retour d’Ébérien', 'intro': [
    kb(TWINS, JK, 'Après environ une heure, le parchemin s’est mis à vibrer. Une ouverture est apparue.', (K, 'surprised'), (G, 'fight')),
    kb(TWINS, JK, 'Grimgors y a immédiatement passé le bras. Ébérien s’y est agrippé, et Grimgors l’a ramené parmi nous. Le parchemin a disparu.', (G, 'fight'), (E, 'scared')),
    beat(TWINS, E, 'Caleïzis a glissé quelque chose dans ma poche… Une petite besace. Elle contient un jeu de cartes merveilleuses.', (E, 'thinking'), (K, 'surprised'), (J, 'surprised')),
    kb(TWINS, JK, 'Nous connaissions la réputation des cartes merveilleuses : leurs effets peuvent être aussi extraordinaires que catastrophiques. Nous soupçonnions même Caleïzis d’avoir obtenu certains de ses pouvoirs grâce à elles.', (K, 'thinking'), (G, 'thinking')),
    beat(TWINS, E, 'Je n’ai aucune intention d’en tirer une.', (E, 'neutral'), (B, 'thinking')),
    kb(STREETS, JK, 'Les cartes merveilleuses posaient pourtant un problème : elles attiraient l’attention. Quand nos compagnons ont traversé la ville avec elles, des passants se sont approchés pour demander si elles étaient à vendre !', (E, 'scared'), (J, 'surprised')),
    kb(TREASURY, JK, 'De retour au palais, nous avons voulu les confier à Hilam… mais il était incapable de les voir. Elles traversaient même sa main !', (HI, 'surprised'), (E, 'thinking')),
    kb(TREASURY, JK, 'Ceux qui devaient les protéger ne pouvaient donc pas les percevoir. Nous avons décidé de les garder dans notre sac sans fond.', (K, 'thinking'), (HI, 'thinking')),
]})
parts.append({'id': 'c14p7', 'chapter': 14, 'title': 'Partie 7 : Un dîner aux chandelles', 'intro': [
    kb(STABLES, JK, 'Pendant ce temps, Bolduc et moi étions allés voir si nos chevaux, laissés derrière nous lors de notre précédent voyage en transporteur, étaient revenus. Ce n’était pas le cas.', (K, 'sad'), (B, 'sad')),
    beat(STABLES, MA, 'Je peux faire organiser leur arrivée directement à Vox.', (MA, 'happy'), (K, 'happy')),
    kb(DINNER, JK, 'Le soir, nous sommes sortis dîner avec Zackarie, notamment pour vérifier que les cartes merveilleuses, rangées dans le sac sans fond, n’attiraient plus les passants. L’expérience a été concluante.', (ZA, 'neutral'), (B, 'happy')),
    beat(DINNER, G, 'Pourrait-on avoir des bougies ? Pour une ambiance plus… romantique.', (G, 'proud'), (B, 'thinking')),
    beat(DINNER, B, 'Des bougies ? C’est ton anniversaire ?', (B, 'thinking'), (G, 'angry')),
    kb(DINNER, JK, 'Bolduc a interrogé Zackarie sur Dassom et sur son passé. Nous avons appris qu’elle était orpheline et n’avait pas toujours vécu ici.', (ZA, 'sad'), (B, 'thinking')),
    kb(DINNER, JK, 'Lorsqu’il a abordé Caleïzis, elle a semblé avoir un blanc. Il a préféré revenir à son sujet de prédilection : le fromage.', (ZA, 'thinking'), (B, 'happy')),
    kb(ROOMS, JK, 'Avant de nous coucher, Zackarie a proposé à Bolduc de discuter encore un peu. Malgré l’appel pressant de son lit, il a accepté.', (ZA, 'neutral'), (B, 'neutral')),
    beat(ROOMS, ZA, 'Pour tes recherches culinaires, tu devrais te rendre à l’Académie de Vox.', (ZA, 'happy'), (B, 'happy')),
]})
parts.append({'id': 'c14p8', 'chapter': 14, 'title': 'Partie 8 : Le récit des rêves', 'intro': [
    kb(MORNING, JK, 'Après une nuit presque sereine, Jhimm et Ébérien ont été convoqués par Soryan, qui leur a enseigné quelques techniques pour mieux maîtriser leurs pouvoirs élémentaires.', (SO, 'neutral'), (J, 'thinking'), (E, 'thinking'), me=False),
    kb(MORNING, JK, 'Nous nous sommes ensuite retrouvés au petit-déjeuner pour raconter nos rêves.', (B, 'happy'), (G, 'neutral'), (J, 'neutral')),
    beat(MORNING, B, 'Floréa m’est apparue. Pour rendre la mémoire aux habitants de Dassom, il faudra fermer les portails dimensionnels.', (B, 'thinking'), (K, 'surprised')),
    kb(DREAM, JK, 'Dans mon rêve, Kayla m’a permis de lui poser une question. Je lui ai demandé si nous pouvions éviter de combattre Caleïzis en soulageant sa douleur.', (K, 'thinking'), (KA, 'neutral')),
    beat(DREAM, KA, 'Il existe une chance de la faire renoncer à son projet de « réinitialiser » le monde. Mais le chemin sera très dangereux, et ta bonne foi ne suffira pas.', (KA, 'thinking'), (K, 'surprised')),
    beat(DREAM, KA, 'Je la comprends en partie. Elle a beaucoup souffert… et les sages de son époque ont contribué à son malheur.', (KA, 'sad'), (K, 'sad')),
    beat(MORNING, J, 'Et si Kayla avait connu une ascension divine ? Cela pourrait avoir un lien avec la prophétie des Nahakins.', (J, 'thinking'), (K, 'thinking')),
]})
parts.append({'id': 'c14p9', 'chapter': 14, 'title': 'Partie 9 : Ceux qui ne donnent pas leur nom', 'intro': [
    beat(MORNING, G, 'Orcus m’a proposé un de ses jeux. J’ai refusé. Je l’affronterai quand il reviendra avec ses mystérieux amis communs.', (G, 'angry'), (OR, 'haughty')),
    beat(MORNING, E, 'Je dois poursuivre ma route. Les réponses viendront d’elles-mêmes.', (E, 'neutral'), (K, 'thinking')),
    kb(MORNING, JK, 'Ébérien n’en a pas dit plus. Jhimm, lui, avait rencontré Lumérion et lui avait demandé de qui nous devions nous méfier.', (E, 'neutral'), (J, 'thinking')),
    beat(MORNING, J, 'De ceux qui ne donnent pas leur nom. Et il m’a rappelé qu’un ange ne peut pas mentir… mais qu’il peut choisir de ne pas répondre.', (J, 'thinking'), (G, 'thinking')),
    kb(MORNING, JK, 'Ceux qui ne donnent pas leur nom… Nous avons aussitôt pensé au sage Bemos. Quant à Orcus et à Caleïzis, Lumérion jugeait évident qu’il fallait s’en méfier.', (K, 'thinking'), (B, 'thinking')),
    kb(MORNING, JK, 'Une voix m’a ensuite contactée pour demander des nouvelles de Velmarys. C’était son noble.', (K, 'surprised')),
    kb(MORNING, JK, 'Après avoir pris quelques précautions, je lui ai annoncé sa mort. Velmarys avait souhaité ne pas être ramené à la vie, mais sa vengeance était accomplie.', (K, 'sad')),
    kb(MORNING, JK, 'Il m’a alors demandé si cette vengeance concernait Yoris.', (K, 'thinking')),
]})
parts.append({'id': 'c14p10', 'chapter': 14, 'title': 'Partie 10 : Sous une bonne étoile', 'intro': [
    kb(HILAM, JK, 'Nous sommes ensuite allés voir Hilam. Sa chambre sentait fortement l’alcool, et il semblait avoir passé une bien mauvaise nuit.', (HI, 'sad'), (B, 'surprised')),
    kb(HILAM, JK, 'Bolduc a ouvert les rideaux et une fenêtre pendant que nous parlions du voyage.', (B, 'happy'), (HI, 'sad')),
    beat(HILAM, HI, 'J’ai trouvé un transporteur. Gardez ce morceau de miroir : il nous permettra de communiquer.', (HI, 'thinking'), (J, 'neutral')),
    kb(HILAM, JK, 'Encouragée par Bolduc et Ébérien, je lui ai raconté que Kayla m’était apparue en rêve.', (K, 'thinking'), (B, 'happy'), (E, 'happy')),
    beat(HILAM, HI, 'Kayla ? Une ascension divine… Ce serait possible. Kala, tu es sous une bonne étoile.', (HI, 'surprised'), (K, 'happy')),
    kb(TREASURY, JK, 'Nous avons retrouvé notre transporteur. L’homme était visiblement terrifié.', (TR, 'scared'), (G, 'neutral')),
    beat(TREASURY, G, 'Pourquoi trembles-tu ainsi ?', (G, 'thinking'), (TR, 'scared')),
    beat(TREASURY, TR, 'Chaque transport est un danger pour celui qui l’effectue…', (TR, 'scared'), (G, 'sad')),
]})
parts.append({'id': 'c14p11', 'chapter': 14, 'title': 'Partie 11 : Naïa', 'intro': [
    kb(OUTSKIRTS, JK, 'Ses craintes étaient malheureusement justifiées : il est mort dès notre arrivée, dans les alentours de Vox.', (TR, 'ko'), (K, 'sad')),
    kb(OUTSKIRTS, JK, 'Nous avons été accueillis par Naïa, qui n’a pas semblé particulièrement étonnée par ce décès. Pendant que nous discutions, Grimgors a pris le temps d’enterrer dignement le transporteur.', (NA, 'neutral'), (G, 'sad')),
    beat(OUTSKIRTS, NA, 'J’étudie depuis des années le « nettoyage » qui touche ta ville d’origine, Ébérien. C’est une opération divine, et elle continue de s’étendre.', (NA, 'neutral'), (E, 'sad')),
    beat(OUTSKIRTS, NA, 'Certaines personnes retrouvent des souvenirs… juste avant de disparaître.', (NA, 'sad'), (E, 'scared')),
    beat(OUTSKIRTS, E, 'Nous en reparlerons plus tard.', (E, 'sad'), (NA, 'neutral')),
    kb(VOX, JK, 'Naïa nous a ensuite guidés jusqu’à la ville. En chemin, lorsque Jhimm a évoqué les parténios, Naïa a semblé attendre de voir si nous allions oublier notre conversation. Constatant que nous nous en souvenions toujours, elle nous a enfin révélé un nom.', (J, 'thinking'), (NA, 'neutral')),
    beat(VOX, NA, 'Le parténios que vous cherchez s’appelle Rhydra. Elle se trouve à l’Académie de Vox.', (NA, 'happy'), (K, 'surprised')),
    kb(VOX, JK, 'Nous avons aussi appris que Naïa appartenait à la guilde de Maebril. Ébérien lui a expliqué que les Nahakins avaient été assassinés peu après nous avoir livré leurs révélations : mieux valait ne pas perdre de temps.', (NA, 'scared'), (E, 'thinking')),
    kb(INN, JK, 'Après un rapide passage à l’auberge, nous avons pris la direction de l’Académie.', (B, 'neutral'), (G, 'neutral'), (J, 'neutral')),
]})
GA = 'Garor'; RH = 'Rhydra'
TPL[GA] = emo('garor-2'); TPL[RH] = emo('rhydra-2')
parts.append({'id': 'c14p12', 'chapter': 14, 'title': 'Partie 12 : Rhydra', 'intro': [
    kb(ACADEMY, JK, 'À l’Académie, nous avons rencontré Garor, le sage de Vox et directeur de l’établissement, qu’Ébérien connaissait bien.', (GA, 'happy'), (E, 'happy')),
    beat(ACADEMY, GA, 'Ébérien ! Quelle joie de te revoir. Suivez-moi : celle que vous cherchez vit tout en haut.', (GA, 'happy'), (E, 'happy'), (B, 'neutral')),
    kb(ACADEMY, JK, 'Il nous a conduits auprès de Rhydra… après plusieurs centaines de marches.', (GA, 'neutral'), (B, 'sad'), (G, 'neutral')),
    beat(TOWER, RH, 'Je savais que je vous attendais. Je connais vos visages… mais j’ignore pourquoi.', (RH, 'thinking'), (K, 'surprised'), (J, 'thinking')),
    kb(TOWER, JK, 'Rhydra avait eu des visions assez abstraites de chacun de nous : Grimgors dans quelque chose de très obscur, Jhimm en double, Bolduc en charmante compagnie… et moi avec Kayla.', (RH, 'thinking'), (G, 'surprised'), (J, 'surprised'), (B, 'happy')),
    beat(TOWER, RH, 'Toi, Ébérien, tu devras revenir me voir. Je dois comprendre pourquoi je ne vois pas tes rêves.', (RH, 'neutral'), (E, 'thinking')),
    kb(TOWER, JK, 'Interrogée sur Caleïzis, Rhydra nous a expliqué que celle-ci était déjà seule, et considérée comme une menace, plusieurs milliers d’années avant sa propre époque.', (RH, 'sad'), (K, 'thinking'), (G, 'thinking')),
    beat(TOWER, RH, 'J’ignore ce qu’il est advenu de son jumeau. Mais je viendrai avec vous à Filandrin : nous y trouverons peut-être quelque chose… sans que je sache quoi.', (RH, 'happy'), (J, 'thinking'), (E, 'thinking')),
    beat(TOWER, RH, 'Il faut que vous sachiez une chose : je souffre d’absences. Et j’ai une théorie sur la raison pour laquelle les parténios n’ont pas réussi à réveiller leurs jumeaux… mais je préfère en être certaine avant de vous en parler.', (RH, 'thinking'), (K, 'thinking'), (B, 'thinking')),
    kb(INN, JK, 'Rhydra devait prendre deux heures pour se préparer avec Naïa avant notre départ pour Filandrin. Nous avons convenu de nous retrouver à l’auberge, ce qui nous laissait le temps de rencontrer le sage de Vox… ou de faire quelques achats.', (K, 'happy'), (B, 'happy'), (G, 'neutral')),
]})
at = next((i for i, p in enumerate(data) if p['chapter'] > 14), len(data))
data[at:at] = parts
open(P, 'w', encoding='utf-8').write(head + '\n' + PRE + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';' + ('\n' if rest.endswith('\n') else ''))
print('chapitre XIV :', len(parts), 'parties,', sum(len(p.get('intro', [])) + len(p.get('victory', [])) for p in parts), 'répliques')
