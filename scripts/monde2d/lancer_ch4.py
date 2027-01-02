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
    if isinstance(n, ast.FunctionDef) and n.name in ('finir', 'cle_magenta', 'plus_gros', 'decoupe'):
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

sys.path.insert(0, ICI); import detourer_pnj
def piece(im, id_, hauteur=None, largeur=None, **kw):
    """Un personnage ou un animal debout -> pièce de décor, détourée et bordée comme les héros (scripts/monde2d/detourer_pnj.py)."""
    if not isinstance(im, Image.Image): im = Image.fromarray((np.clip(im, 0, 1)*255 + .5).astype('uint8'), 'RGBA')
    r, m = detourer_pnj.sprite_pnj(im, hauteur, largeur=largeur, **kw); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP'); meta['pieces'][id_] = m

def pose_de(fichier, n, i): return poses_auto(fichier, n)[i]

# --- portraits de dialogue (poses dans l'ordre de la planche, de gauche à droite)
portraits('sans-chiffres-chibi-emotions-blanc.png', 'sanschiffres', ['neutre', 'furieux', 'etourdi'], 470)
portraits('pelerin-chibi-emotions-blanc.png', 'pelerin', ['neutre', 'reflechit', 'estompe'], 470)
portraits('bulbalina-chibi-emotions-blanc.png', 'bulbalina', ['joyeux', 'reflechit', 'neutre'], 470)
portraits('canours-chibi-emotions-blanc.png', 'canours', ['joyeux', 'neutre', 'furieux', 'triste', 'peur', 'etourdi'], 300)
portraits('canourson-chibi-emotions-blanc.png', 'canourson', ['joyeux', 'neutre', 'furieux', 'triste', 'peur', 'etourdi'], 220)
portraits('maestro-chibi-emotions-blanc.png', 'maestro', ['joyeux', 'neutre', 'furieux', 'triste', 'peur', 'etourdi'], 220)
Image.open(REF + 'canarduc-chibi-blanc.png'); rogner_h(detourer(Image.open(REF + 'canarduc-chibi-blanc.png')), 330).save(f'{EMO}/canarduc-neutre.webp', 'WEBP', quality=88, method=6); json.dump(['neutre'], open(f'{EMO}/canarduc-liste.json', 'w'))
# --- pièces debout posées sur les cartes (hauteurs en unités du monde ; les héros font 50)
piece(pose_de('sans-chiffres-chibi-emotions-blanc.png', 3, 0), 'pnj-sanschiffres', 44)
piece(pose_de('sans-chiffres-chibi-emotions-blanc.png', 3, 2), 'pnj-sanschiffres-ko', 30)
piece(pose_de('pelerin-chibi-emotions-blanc.png', 3, 0), 'pnj-pelerin', 50)
piece(pose_de('bulbalina-chibi-emotions-blanc.png', 3, 2), 'pnj-bulbalina', 48)
piece(pose_de('canours-chibi-emotions-blanc.png', 6, 1), 'pnj-canours', 46)
piece(pose_de('canourson-chibi-emotions-blanc.png', 6, 1), 'pnj-canourson', 24)
piece(pose_de('maestro-chibi-emotions-blanc.png', 6, 0), 'pnj-maestro', 18)
piece(detourer(Image.open(REF + 'canarduc-chibi-blanc.png')), 'pnj-canarduc', 34)
piece(Image.open(os.path.join(racine, 'assets/story/maebril-story-chibi.webp')).convert('RGBA'), 'pnj-maebril', 42)
piece(Image.open(os.path.join(racine, 'assets/story/emo/soldat-de-lunargent-1.webp')).convert('RGBA'), 'pnj-soldat', 46)   # soldat de garde (chibi du soldat de Lunargent)   # image déjà détourée

for k_, h_ in [(1, 26), (3, 28), (4, 30)]: piece(Image.open(os.path.join(racine, 'assets/story/emo/faux-enfants-%d.webp' % k_)).convert('RGBA'), 'pnj-faux-enfant-%d' % k_, h_)   # les fiélons morphes du bois (chibis du dépôt)
piece(Image.open(os.path.join(racine, 'assets/story/emo/ogre-1.webp')).convert('RGBA'), 'pnj-ogre', 66)
# --- les 7 images de Jo pour le chapitre 4 (fonds d'une image, sol des collines noires, planches à fond magenta)
def fond4(fichier, id_):
    im = lire(os.path.join(S, fichier)); r = reduire(im, 1152, 648); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP'); meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
meta['fonds']['taverne'] = {'image': 'papier/taverne-interieur.webp', 'w': 1536, 'h': 864, 'k': 4}   # la grande salle du Griffon Doré (déjà dans le dépôt)
fond4('meshy-ecuries.png', 'ecuries'); fond4('meshy-cave-griffon.png', 'cave-griffon'); fond4('meshy-cauchemar.png', 'cauchemar')
t = lire(os.path.join(S, 'meshy-sol-collines-noires.png')); r = reduire(t, 256, 256); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'sol-collines-noires.webp'), 'WEBP'); meta['sol']['collines'] = 'papier/sol-collines-noires.webp'
# objets de la route : grille 3 x 3 (largeurs en unités du monde ; les héros font 50 de haut)
C = [(0, 341), (341, 682), (682, 1024)]; cases = [(C[c], C[r]) for r in range(3) for c in range(3)]
noms = [('corps-cape', 44), ('voyageurs-allonges', 50), ('homme-ligote', 28), ('pelle-terre', 22), ('feu-camp', 42), ('couchages', 34), ('sac-voyage', 22), ('roue-chariot', 24), ('marmite-tripode', 28)]
im = cle_magenta(lire(os.path.join(S, 'meshy-objets-route-magenta.png')))
for ((x0, x1), (y0, y1)), (n_, w_) in zip(cases, noms): finir(plus_gros(im[y0:y1, x0:x1].copy()), n_, w_, [], (x0, y0))
meta['pieces']['feu-camp']['lueurs'] = [[.5, .66, 9]]
# chevaux (4 colonnes x 3 lignes : face, profil debout, profil au pas, tête) : on garde le profil debout, tourné vers la droite
im = cle_magenta(lire(os.path.join(S, 'meshy-chevaux-magenta.png')), True)
for i_, n_ in enumerate(['pimprenelle', 'figar', 'erve']):
    a_ = plus_gros(im[i_*288:(i_+1)*288, 384:768].copy())
    if n_ == 'figar':   # entre la queue et la patte arrière : poche de fond (blanc cassé et franges magenta) restée enfermée, on la retire
        r_, g_, b_ = a_[..., 0], a_[..., 1], a_[..., 2]; cl = (np.minimum(np.minimum(r_, g_), b_) > .72) & ((np.maximum(np.maximum(r_, g_), b_) - np.minimum(np.minimum(r_, g_), b_)) < .2); mg = (r_ > .45) & (b_ > .35) & (g_ < .45 * np.minimum(r_, b_)); cx = np.zeros_like(cl); cx[:, :int(a_.shape[1]*.55)] = True; a_[(cl | mg) & cx, 3] = 0
    piece(a_, 'cheval-' + n_, largeur=30, peler=0)
# harpe de Bulbalina : 4 poses (au repos, timide derrière un arbre, joue, inquiète), pièces et portraits
hm = cle_magenta(lire(os.path.join(S, 'meshy-harpe-magenta.png')))
bornes = [(0, 400), (400, 770), (770, 1150), (1150, 1536)]
for (x0, x1), n_, h_ in zip(bornes, ['harpe', 'harpe-arbre', 'harpe-joue', 'harpe-inquiete'], [24, 30, 26, 24]):
    a = plus_gros(hm[:, x0:x1].copy()); a, _ = rogner(a, .3); piece(a, 'pnj-' + n_, h_, peler=0)
    if n_ != 'harpe-arbre' or True:
        pose = {'harpe': 'neutre', 'harpe-arbre': 'timide', 'harpe-joue': 'joyeux', 'harpe-inquiete': 'peur'}[n_]; pa = Image.fromarray((np.clip(a, 0, 1)*255).astype('uint8'), 'RGBA'); rogner_h(pa, 220).save(f'{EMO}/harpe-{pose}.webp', 'WEBP', quality=88, method=6)
json.dump(['neutre', 'timide', 'joyeux', 'peur'], open(f'{EMO}/harpe-liste.json', 'w'))

# collines noires : mêmes arbres, assombris et verts-bleutés ; chemin de terre assombri (une seule famille de teintes avec le sol de Jo)
def assombrir(src, dst, mul, mix=.0):
    a = np.array(Image.open(src).convert('RGBA')).astype('float32'); g = a[..., :3].mean(axis=2, keepdims=True)
    rgb = (a[..., :3]*(1-mix) + g*mix) * np.array(mul, dtype='float32')
    a[..., :3] = np.clip(rgb, 0, 255); Image.fromarray(a.astype('uint8'), 'RGBA').save(dst, 'WEBP', quality=92)
for n_ in ['sapin', 'arbre-rond']:
    assombrir(os.path.join(OUT, n_ + '.webp'), os.path.join(OUT, n_ + '-sombre.webp'), (.50, .60, .58), .25)
    meta['pieces'][n_ + '-sombre'] = dict(meta['pieces'][n_])
t_ = os.path.join(R, meta['sol']['terre']) if not os.path.isabs(meta['sol']['terre']) else meta['sol']['terre']
assombrir(t_, os.path.join(OUT, 'sol-terre-sombre.webp'), (.50, .48, .50), .2); meta['sol']['terre-sombre'] = 'papier/sol-terre-sombre.webp'

# --- images de Jo (31 déc.) : gobelins de garde, Bol (4e cheval) et la fermière (originaux : /mnt/project-files/monde2d/chapitre4/)
ORI = os.environ.get('ORI4', '/mnt/project-files/monde2d/chapitre4/')
gb = cle_magenta(lire(ORI + 'gobelins.png'))          # 3 colonnes x 2 lignes : lance-casque, lance de profil, massue ; massue de profil, torche, torche de profil
for n_, (c_, l_) in zip([1, 2, 3], [(0, 0), (2, 0), (1, 1)]): piece(plus_gros(gb[l_*432:(l_+1)*432, c_*512:(c_+1)*512].copy()), 'pnj-gobelin-%d' % n_, 34)
bol = cle_magenta(lire(ORI + 'bol-cheval.png'))        # 4 colonnes : de face, au trot, deux têtes (la dernière, qui pince, touche le bord : non utilisée)
piece(plus_gros(bol[:, 0:384].copy()), 'cheval-bol', largeur=20)
fm = cle_magenta(lire(ORI + 'fermiere.png')); poses_f = ['neutre', 'joyeux', 'peur', 'triste', 'surpris', 'content']
for i_, pose in enumerate(poses_f):
    a = plus_gros(fm[:, i_*256:(i_+1)*256].copy()); a, _ = rogner(a, .3)
    if i_ == 0: piece(a, 'pnj-fermiere', 44)
    rogner_h(Image.fromarray((np.clip(a, 0, 1)*255).astype('uint8'), 'RGBA'), 330).save(f'{EMO}/fermiere-{pose}.webp', 'WEBP', quality=88, method=6)
json.dump(poses_f, open(f'{EMO}/fermiere-liste.json', 'w'))
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w')); print('CHAPITRE 4 OK')
