# Chapitre 5 : décors (fabriquer_ch5.py), personnages debout et portraits de dialogue tirés de assets/story/emo/ (chibis déjà détourés).
# SANS Blender : python3 -I scripts/monde2d/lancer_ch5.py   (relancer après toute fusion : sprites.json est écrit sur UNE ligne)
# Ajoute à sprites.json les pièces (kz-*, animaux, pnj5-*) et sol 'herbe_maudite' ; écrit emotions/<id>-<pose>.webp + <id>-liste.json.
import sys, os, json, ast, types
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
bpy = types.ModuleType('bpy'); sys.modules['bpy'] = bpy
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import outils
def lire(chemin):
    a = np.asarray(Image.open(chemin).convert('RGBA'), dtype=np.float32) / 255; return a.copy()
def ecrire(a, chemin, fmt='PNG'):
    Image.fromarray((np.clip(a, 0, 1)*255 + .5).astype(np.uint8), 'RGBA').save(chemin, fmt, quality=88, method=6) if fmt == 'WEBP' else Image.fromarray((np.clip(a, 0, 1)*255 + .5).astype(np.uint8), 'RGBA').save(chemin, fmt)
outils.lire, outils.ecrire = lire, ecrire
from outils import *
racine = outils.racine
src = open(os.path.join(ICI, 'fabriquer_papier.py'), encoding='utf-8').read(); arbre = ast.parse(src)
R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources'); OUT = os.path.join(R, 'papier'); EMO = os.path.join(R, 'emotions'); K = 4; BORD = 8
REF = os.environ.get('REFS', '/mnt/project-files/monde2d/references/')
meta = json.load(open(os.path.join(R, 'sprites.json')))
g = globals()
for n in arbre.body:
    if isinstance(n, ast.FunctionDef) and n.name in ('finir', 'cle_magenta', 'cle_vert', 'plus_gros', 'decoupe', 'coloriser'):
        exec(compile(ast.Module([n], []), 'fabriquer_papier.py', 'exec'), g)


def nettoyer(im, part=.2):
    """Retire les petits bouts détachés (étoiles, miettes) : on garde les morceaux d'au moins `part` du plus grand."""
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
EMOD = os.path.join(racine, 'assets', 'story', 'emo')
def emo(nom): return Image.open(os.path.join(EMOD, nom + '.webp')).convert('RGBA')
def portraits(id_, poses, hauteur):
    """poses : {nom de pose: fichier de assets/story/emo sans extension}"""
    for p, f in poses.items(): rogner_h(emo(f), hauteur).save(f'{EMO}/{id_}-{p}.webp', 'WEBP', quality=88, method=6)
    json.dump(list(poses), open(f'{EMO}/{id_}-liste.json', 'w'), ensure_ascii=False)
def piece(im, id_, hauteur):
    """Une pose debout -> pièce de décor (hauteur en unités du monde ; les héros font 50) avec le liseré blanc du papier découpé."""
    im = nettoyer(im); a = np.asarray(im.convert('RGBA'), dtype=np.float32)/255; a, _ = rogner(a, .3); a[..., 3] = a[..., 3] > .45
    h = hauteur*K; w = max(1, round(h*a.shape[1]/a.shape[0])); r = reduire(a, w, h); m = r[..., 3] > .5
    ring = dilater(m, 3) & ~m; r[..., :3] = np.where(ring[..., None], 1., r[..., :3]); r[..., 3] = (m | ring)
    r = np.pad(r, ((BORD, BORD), (BORD, BORD), (0, 0))); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP')
    meta['pieces'][id_] = {'bw': r.shape[1], 'bh': r.shape[0], 'bord': BORD, 'lueurs': []}

# --- décors des planches (fabriquer_ch5.py)
exec(open(os.path.join(ICI, 'fabriquer_ch5.py'), encoding='utf-8').read(), g)
# --- portraits de dialogue (la pose « tire »/« furieux » etc. : voir REPLI et EMO dans monde2d.js)
portraits('velmarys', {'neutre': 'velmarys-2', 'parle': 'velmarys-1', 'furieux': 'velmarys-4', 'triste': 'velmarys-6', 'surpris': 'velmarys-7'}, 440)
portraits('orven', {'neutre': 'orven-1', 'parle': 'orven-2', 'furieux': 'orven-3'}, 440)
portraits('maebril', {'joyeux': 'maebril-1', 'neutre': 'maebril-2', 'furieux': 'maebril-3', 'triste': 'maebril-4', 'surpris': 'maebril-5'}, 440)
portraits('necromancienne', {'joyeux': 'necromancienne-1', 'neutre': 'necromancienne-2', 'furieux': 'necromancienne-3', 'triste': 'necromancienne-4', 'peur': 'necromancienne-5'}, 440)
portraits('ogre', {'joyeux': 'ogre-1', 'neutre': 'ogre-2', 'furieux': 'ogre-3', 'triste': 'ogre-4', 'peur': 'ogre-5'}, 440)
portraits('licorne-enrage', {'furieux': 'licorne-enrage-1', 'neutre': 'licorne-enrage-2', 'triste': 'licorne-enrage-4', 'peur': 'licorne-enrage-5'}, 380)
portraits('licorne', {'joyeux': 'licorne-1', 'neutre': 'licorne-2', 'parle': 'licorne-3', 'triste': 'licorne-6', 'peur': 'licorne-7'}, 380)
# --- personnages debout posés sur les cartes (hauteur en unités du monde)
piece(emo('velmarys-2'), 'pnj5-velmarys', 50); piece(emo('orven-1'), 'pnj5-orven', 52); piece(emo('necromancienne-2'), 'pnj5-necromancienne', 46)
piece(emo('ogre-2'), 'pnj5-ogre', 66); piece(emo('licorne-2'), 'pnj5-licorne', 44); piece(emo('licorne-enrage-2'), 'pnj5-licorne-enrage', 44)
piece(emo('squelette-1'), 'pnj5-squelette', 44); piece(emo('squelette-3'), 'pnj5-squelette-b', 44)
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w')); print('CHAPITRE 5 OK')
