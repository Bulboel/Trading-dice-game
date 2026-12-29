# Chapitre 4 : personnages secondaires (pièces posées sur les cartes) et portraits de dialogue, à partir des chibis sur fond blanc
# de /mnt/project-files/monde2d/references/. SANS Blender : python3 -I scripts/monde2d/lancer_ch4.py
# Ajoute à sprites.json les pièces `pnj-*` (un personnage debout, liseré blanc de papier découpé) et écrit emotions/<id>-<pose>.webp + <id>-liste.json.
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
    if isinstance(n, ast.FunctionDef) and n.name in ('finir',):
        exec(compile(ast.Module([n], []), 'fabriquer_papier.py', 'exec'), g)

def detourer(im):
    """Fond blanc relié aux bords -> transparent, bord adouci (même méthode que portraits_histoire.py)."""
    im = im.convert('RGB'); w, h = im.size; m = im.copy()
    bord = [(x, 0) for x in range(0, w, 3)] + [(x, h - 1) for x in range(0, w, 3)] + [(0, y) for y in range(0, h, 3)] + [(w - 1, y) for y in range(0, h, 3)]
    for pt in bord:
        if sum(m.getpixel(pt)) > 700: ImageDraw.floodfill(m, pt, (255, 0, 255), thresh=34)
    a = np.array(m); fond = (a[..., 0] == 255) & (a[..., 1] == 0) & (a[..., 2] == 255)
    al = Image.fromarray(np.where(fond, 0, 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = im.convert('RGBA'); out.putalpha(al); return out

def poses_auto(fichier, n, ecart=14):
    """Découpe une planche en n poses selon les colonnes vides (détourage du fond blanc d'abord)."""
    im = detourer(Image.open(REF + fichier)); al = np.array(im.getchannel('A')) > 40; col = al.any(0)
    segs = []; x = 0; W_ = len(col)
    while x < W_:
        if col[x]:
            x0 = x
            while x < W_ and (col[x:x + ecart].any()): x += 1
            segs.append((x0, x))
        x += 1
    # fusion des petits morceaux (bulles, étoiles) avec leur voisin le plus proche
    while len(segs) > n:
        k = min(range(len(segs)), key=lambda i: segs[i][1] - segs[i][0]); a, b = segs[k]
        v = k - 1 if k > 0 and (k == len(segs) - 1 or segs[k][0] - segs[k - 1][1] < segs[k + 1][0] - segs[k][1]) else k + 1
        lo, hi = min(segs[v][0], a), max(segs[v][1], b); segs[v] = (lo, hi); del segs[k]
    if len(segs) != n:   # poses qui se touchent : frontières égales, ajustées au creux le plus vide de la planche (±12 % d'une case)
        cnt = al.sum(0); cw = len(col)/n; cuts = [0]
        for i in range(1, n):
            c0 = round(i*cw); r = int(cw*.12); lo, hi = max(1, c0 - r), min(len(col) - 1, c0 + r); cuts.append(lo + int(np.argmin(cnt[lo:hi])))
        cuts.append(len(col)); segs = list(zip(cuts[:-1], cuts[1:]))
    return [im.crop((a, 0, b, im.height)) for a, b in segs]

def nettoyer(im, part=.2):
    """Retire les petits bouts détachés (étoiles, miettes des poses voisines) : on garde les morceaux d'au moins `part` du plus grand."""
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
    im = nettoyer(im)
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); im = im.crop(bb); return im.resize((max(1, round(im.width*h/im.height)), h), Image.LANCZOS)

def portraits(fichier, id_, poses, hauteur):
    for p, im in zip(poses, poses_auto(fichier, len(poses))): rogner_h(im, hauteur).save(f'{EMO}/{id_}-{p}.webp', 'WEBP', quality=88, method=6)
    json.dump(poses, open(f'{EMO}/{id_}-liste.json', 'w'), ensure_ascii=False)

def piece(im, id_, hauteur):
    im = nettoyer(im)
    """Une pose debout -> pièce de décor (hauteur en unités du monde) avec le liseré blanc du papier découpé."""
    a = np.asarray(im.convert('RGBA'), dtype=np.float32)/255; a, _ = rogner(a, .3); a[..., 3] = a[..., 3] > .45
    h = hauteur*K; w = max(1, round(h*a.shape[1]/a.shape[0])); r = reduire(a, w, h); m = r[..., 3] > .5
    ring = dilater(m, 3) & ~m; r[..., :3] = np.where(ring[..., None], 1., r[..., :3]); r[..., 3] = (m | ring)
    r = np.pad(r, ((BORD, BORD), (BORD, BORD), (0, 0))); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP')
    meta['pieces'][id_] = {'bw': r.shape[1], 'bh': r.shape[0], 'bord': BORD, 'lueurs': []}

def pose_de(fichier, n, i): return poses_auto(fichier, n)[i]

# --- portraits de dialogue (poses dans l'ordre de la planche, de gauche à droite)
portraits('sans-chiffres-chibi-emotions-blanc.png', 'sanschiffres', ['neutre', 'furieux', 'etourdi'], 470)
portraits('pelerin-chibi-emotions-blanc.png', 'pelerin', ['neutre', 'reflechit', 'estompe'], 470)
portraits('bulbalina-chibi-emotions-blanc.png', 'bulbalina', ['joyeux', 'reflechit', 'neutre'], 470)
portraits('canours-chibi-emotions-blanc.png', 'canours', ['joyeux', 'neutre', 'furieux', 'triste', 'peur', 'etourdi'], 300)
portraits('canourson-chibi-emotions-blanc.png', 'canourson', ['joyeux', 'neutre', 'furieux', 'triste', 'peur', 'etourdi'], 220)
portraits('maestro-chibi-emotions-blanc.png', 'maestro', ['joyeux', 'neutre', 'furieux', 'triste', 'peur', 'etourdi'], 220)
portraits('harpe-bulbalina-chibi-emotions-blanc.png', 'harpe', ['joyeux', 'neutre', 'furieux', 'triste', 'peur', 'etourdi'], 220)
Image.open(REF + 'canarduc-chibi-blanc.png'); rogner_h(detourer(Image.open(REF + 'canarduc-chibi-blanc.png')), 330).save(f'{EMO}/canarduc-neutre.webp', 'WEBP', quality=88, method=6); json.dump(['neutre'], open(f'{EMO}/canarduc-liste.json', 'w'))
# --- pièces debout posées sur les cartes (hauteurs en unités du monde ; les héros font 50)
piece(pose_de('sans-chiffres-chibi-emotions-blanc.png', 3, 0), 'pnj-sanschiffres', 44)
piece(pose_de('sans-chiffres-chibi-emotions-blanc.png', 3, 2), 'pnj-sanschiffres-ko', 30)
piece(pose_de('pelerin-chibi-emotions-blanc.png', 3, 0), 'pnj-pelerin', 50)
piece(pose_de('bulbalina-chibi-emotions-blanc.png', 3, 2), 'pnj-bulbalina', 48)
piece(pose_de('canours-chibi-emotions-blanc.png', 6, 1), 'pnj-canours', 46)
piece(pose_de('canourson-chibi-emotions-blanc.png', 6, 1), 'pnj-canourson', 24)
piece(pose_de('maestro-chibi-emotions-blanc.png', 6, 0), 'pnj-maestro', 18)
piece(pose_de('harpe-bulbalina-chibi-emotions-blanc.png', 6, 0), 'pnj-harpe', 22)
piece(detourer(Image.open(REF + 'canarduc-chibi-blanc.png')), 'pnj-canarduc', 34)
piece(Image.open(os.path.join(racine, 'assets/story/maebril-story-chibi.webp')).convert('RGBA'), 'pnj-maebril', 42)   # image déjà détourée
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w')); print('CHAPITRE 4 (personnages) OK')
