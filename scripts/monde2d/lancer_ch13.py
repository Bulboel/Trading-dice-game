# Chapitres 13 à 15 : fonds d'une image, personnages (pièces `pnj13-*` posées sur les cartes) et portraits de dialogue.
# SANS Blender : python3 -I scripts/monde2d/lancer_ch13.py   (à relancer après toute fusion : sprites.json est écrit sur UNE ligne)
# Images de Jo : assets/monde2d/sources/chapitre13/ (salle des Nahakins, chambre de Hilam, hall de l'Académie de Vox).
# Images déjà dans le dépôt (histoire d'origine) : assets/story/*.webp (néant, auberge de Vox, tour de Rhydra : provisoires, à remplacer par des images de Jo) et assets/story/emo/ (chibis détourés).
import sys, os, json, ast, types
from PIL import Image
import numpy as np
bpy = types.ModuleType('bpy'); sys.modules['bpy'] = bpy
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import outils
def lire(chemin):
    a = np.asarray(Image.open(chemin).convert('RGBA'), dtype=np.float32) / 255; return a.copy()
def ecrire(a, chemin, fmt='PNG'):
    im = Image.fromarray((np.clip(a, 0, 1)*255 + .5).astype(np.uint8), 'RGBA'); im.save(chemin, fmt, quality=88, method=6) if fmt == 'WEBP' else im.save(chemin, fmt)
outils.lire, outils.ecrire = lire, ecrire
from outils import *
racine = outils.racine
R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources'); OUT = os.path.join(R, 'papier'); EMO = os.path.join(R, 'emotions'); STORY = os.path.join(racine, 'assets', 'story'); K = 4; BORD = 8
meta = json.load(open(os.path.join(R, 'sprites.json')))

# ---------------------------------------------------------------- fonds d'une image (1152 x 648)
def fond(chemin, id_):
    im = lire(chemin); r = reduire(im, 1152, 648); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP')
    meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
fond(os.path.join(S, 'chapitre13', 'salle-nahakins.png'), 'ch13-nahakins')
fond(os.path.join(S, 'chapitre13', 'chambre-hilam.png'), 'ch14-chambre-hilam')
fond(os.path.join(S, 'chapitre13', 'hall-academie-vox.png'), 'ch14-hall-academie')
fond(os.path.join(STORY, 'kala-destiny-background.webp'), 'ch13-neant')            # le néant des visions (image d'origine de l'histoire)
fond(os.path.join(STORY, 'vox-inn-background.webp'), 'ch14-auberge-vox')           # PROVISOIRE : image d'origine de l'histoire
fond(os.path.join(STORY, 'vox-rhydra-tower-background.webp'), 'ch14-tour-rhydra')  # PROVISOIRE : en attendant l'image de Jo

# ---------------------------------------------------------------- personnages : pièces debout et portraits
def nettoyer(im, part=.2):
    al = np.array(im.getchannel('A')) > 40; pm = dilater(al[::3, ::3], 3); lab = np.zeros(pm.shape, int); n = 0; aires = [0]
    for y, x in zip(*np.nonzero(pm)):
        if lab[y, x]: continue
        n += 1; pile = [(y, x)]; lab[y, x] = n; a = 0
        while pile:
            cy, cx = pile.pop(); a += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < pm.shape[0] and 0 <= nx < pm.shape[1] and pm[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; pile.append((ny, nx))
        aires.append(a)
    gardes = [i for i in range(1, n + 1) if aires[i] >= part*max(aires)]; keep = np.isin(lab, gardes)
    keep = np.kron(keep, np.ones((3, 3), bool))[:al.shape[0], :al.shape[1]]; keep = np.pad(keep, ((0, al.shape[0] - keep.shape[0]), (0, al.shape[1] - keep.shape[1])))
    a = np.array(im); a[..., 3] = np.where(keep, a[..., 3], 0); return Image.fromarray(a)
def rogner_h(im, h):
    im = nettoyer(im); bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); im = im.crop(bb); return im.resize((max(1, round(im.width*h/im.height)), h), Image.LANCZOS)
def piece(im, id_, hauteur):
    im = nettoyer(im); a = np.asarray(im.convert('RGBA'), dtype=np.float32)/255; a, _ = rogner(a, .3); a[..., 3] = a[..., 3] > .45
    h = hauteur*K; w = max(1, round(h*a.shape[1]/a.shape[0])); r = reduire(a, w, h); m = r[..., 3] > .5
    ring = dilater(m, 3) & ~m; r[..., :3] = np.where(ring[..., None], 1., r[..., :3]); r[..., 3] = (m | ring)
    r = np.pad(r, ((BORD, BORD), (BORD, BORD), (0, 0))); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP')
    meta['pieces'][id_] = {'bw': r.shape[1], 'bh': r.shape[0], 'bord': BORD, 'lueurs': []}
emo = lambda n: Image.open(os.path.join(STORY, 'emo', n + '.webp')).convert('RGBA')
# (identifiant, image, hauteur en unités du monde ; les héros font 50)
for id_, im, h in [('soryan', Image.open(os.path.join(STORY, 'soryan-chibi.webp')).convert('RGBA'), 52), ('zackarie', Image.open(os.path.join(STORY, 'zackarie-chibi-v2.webp')).convert('RGBA'), 50),
                   ('egide', emo('heaum-2'), 66), ('caleizis', emo('caleizis-1'), 52), ('chevelue', emo('creature-chevelue-1'), 22),
                   ('nekram', emo('nekram-1'), 54), ('makala', emo('makala-1'), 46), ('nekram-ko', emo('nekram-7'), 30), ('makala-ko', emo('makala-7'), 24),
                   ('max', emo('max-1'), 50), ('balai', emo('messire-balai-1'), 38), ('naia', emo('naia-1'), 52), ('garor', emo('garor-2'), 52), ('rhydra', emo('rhydra-2'), 50), ('transporteur', emo('transporteur-2'), 50)]:
    piece(im, 'pnj13-' + id_, h)
# portraits de dialogue : (personnage, [(pose, n° de l'image dans assets/story/emo/)])
POSES = {
    'nekram': [('neutre', 1), ('parle', 3), ('reflechit', 4), ('triste', 7), ('surpris', 5), ('joyeux', 6)],
    'makala': [('neutre', 1), ('joyeux', 2), ('reflechit', 3), ('peur', 4), ('sort', 5), ('etourdi', 7)],
    'max': [('neutre', 1), ('reflechit', 2), ('parle', 3), ('peur', 4), ('furieux', 5), ('sort', 6), ('triste', 7)],
    'naia': [('neutre', 1), ('parle', 3), ('reflechit', 4), ('triste', 5)],
    'garor': [('joyeux', 1), ('neutre', 2), ('parle', 3), ('reflechit', 4), ('triste', 5)],
    'rhydra': [('joyeux', 1), ('neutre', 2), ('parle', 3), ('reflechit', 4), ('triste', 5)],
    'transporteur': [('joyeux', 1), ('neutre', 2), ('parle', 3), ('peur', 4), ('triste', 5)],
    'egide': [('neutre', 2), ('joyeux', 1), ('parle', 3), ('triste', 4), ('surpris', 5)],
    'orcus': [('neutre', 1), ('furieux', 2), ('parle', 4)],
}
SRC = {'egide': 'heaum'}
for id_, poses in POSES.items():
    for p, n in poses: rogner_h(emo('%s-%d' % (SRC.get(id_, id_), n)), 470).save(f'{EMO}/{id_}-{p}.webp', 'WEBP', quality=88, method=6)
    json.dump([p for p, _ in poses], open(f'{EMO}/{id_}-liste.json', 'w'), ensure_ascii=False)
# armes plantées, lances et boucliers brisés : images du champ de bataille d'Erevan (branche des chapitres 6-7), reprises telles quelles
for n, (w, h) in {'epees-plantees': (208, 249), 'lances-plantees': (192, 260), 'boucliers-brises': (304, 180)}.items(): meta['pieces'].setdefault(n, {'bw': w, 'bh': h, 'bord': 8, 'lueurs': []})
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w')); print('CHAPITRES 13-15 : images OK')
