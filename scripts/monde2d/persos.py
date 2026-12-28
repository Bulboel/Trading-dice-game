# Personnages « compagnons » (même format pour tous) : planches de marche et de course (4 images par ligne, fond magenta)
# + portraits d'expressions de dialogue.  blender -b -P persos.py
# Pour ajouter un personnage : déposer ses planches dans sources/ et décrire-le dans PERSOS.
import bpy, os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from outils import *

R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources'); OUT = os.path.join(R, 'papier')
K = 4; HAUT = 50   # hauteur du personnage en unités du monde (comme Éberien) ; 1 unité = K pixels
N = 4

# vue -> (fichier de marche, fichier de course, retourner la course ?). Arc : toujours dans la main gauche du personnage,
# donc à droite de l'image de face, à gauche de l'image de dos (la course de dos est fournie avec l'arc de l'autre côté : on la retourne).
PERSOS = {
    'kala': {'bas': ('kala-marche-face.png', 'kala-course-face.png', False),
             'haut': ('kala-marche-dos.png', 'kala-course-dos.png', True),
             'droite': ('kala-marche-profil.png', 'kala-course-profil.png', False)},
}

def cle_magenta(a):
    d = np.sqrt((1-a[..., 0])**2 + a[..., 1]**2 + (1-a[..., 2])**2)
    m = d > 0.40; m = eroder(dilater(eroder(m, 1), 1), 1)
    o = a.copy(); o[..., 3] = m
    o[..., 2] = np.minimum(o[..., 2], o[..., 1] * 1.0 + 0.02)    # retire la teinte magenta qui reste sur les mèches et les bords
    return o

def decouper(a, n=N):
    """coupe une planche en n images aux colonnes les plus vides ; renvoie la liste des images (non rognées en hauteur)."""
    w = a.shape[1]; occ = (a[..., 3] > .5).sum(0); coupes = [0]
    for i in range(1, n):
        c = w*i//n; f = slice(c-60, c+60); coupes.append(c-60 + int(np.argmin(occ[f])))
    coupes.append(w)
    return [a[:, x0:x1].copy() for x0, x1 in zip(coupes[:-1], coupes[1:])]

def charger_planche(fichier, retourner=False):
    fr = decouper(cle_magenta(lire(os.path.join(S, fichier))))
    if retourner: fr = [f[:, ::-1].copy() for f in fr]
    return fr

def cadre(f):
    ys, xs = np.nonzero(f[..., 3] > .5); return ys.min(), ys.max()+1, xs.min(), xs.max()+1, xs.mean()

meta_p = {}
for pid, vues in PERSOS.items():
    brut = {}   # (allure, vue) -> frames
    for vue, (fm, fc, flip) in vues.items():
        brut[('marche', vue)] = charger_planche(fm); brut[('course', vue)] = charger_planche(fc, flip)
    # échelle de chaque vue : celle qui met le personnage qui marche à HAUT unités ; la course de la même vue garde ce facteur
    ech = {}
    for vue in vues:
        hs = [cadre(f)[1]-cadre(f)[0] for f in brut[('marche', vue)]]; ech[vue] = HAUT*K / float(np.median(hs))
    meta_p[pid] = {}
    for allure in ('marche', 'course'):
        # cellule commune à toutes les vues de cette allure
        morceaux = {}; cw = ch = 0
        for vue in vues:
            fr = brut[(allure, vue)]; y0 = min(cadre(f)[0] for f in fr); y1 = max(cadre(f)[1] for f in fr)
            for i, f in enumerate(fr):
                _, _, x0, x1, mx = cadre(f); c = f[y0:y1, x0:x1]
                w = max(1, round(c.shape[1]*ech[vue])); h = max(1, round(c.shape[0]*ech[vue]))
                r = reduire(c, w, h); r[..., 3] = (r[..., 3] > .5).astype(np.float32)
                morceaux[(vue, i)] = (r, (mx-x0)*ech[vue]); cw = max(cw, w); ch = max(ch, h)
        demi = max(max(cx, r.shape[1]-cx) for r, cx in morceaux.values()); CW = int(2*demi)+2; bd = 3; p = bd+3
        cell_w, cell_h = CW+2*p, ch+2*p
        feuille = np.zeros((cell_h*4, cell_w*N, 4), np.float32)
        lignes = ['bas', 'gauche', 'haut', 'droite']
        for ri, vue in enumerate(lignes):
            src = 'droite' if vue == 'gauche' else vue
            for i in range(N):
                r, cx = morceaux[(src, i)]
                if vue == 'gauche': r = r[:, ::-1].copy(); cx = r.shape[1]-cx
                cellule = np.zeros((ch, CW, 4), np.float32); x0 = int(round(CW/2-cx)); x0 = max(0, min(x0, CW-r.shape[1]))
                cellule[ch-r.shape[0]:, x0:x0+r.shape[1]] = r      # pieds en bas ; en course, les images en vol restent en l'air
                feuille[ri*cell_h:(ri+1)*cell_h, i*cell_w:(i+1)*cell_w] = papier(cellule, CW, ch, bd, 2)
        feuille[..., :3] = np.clip(feuille[..., :3] ** 0.9, 0, 1)
        nom = f'perso-{pid}.webp' if allure == 'marche' else f'perso-{pid}-course.webp'
        ecrire(feuille, os.path.join(OUT, nom), 'WEBP')
        info = {'bw': cell_w, 'bh': cell_h, 'n': N, 'bord': p}
        if allure == 'marche': meta_p[pid].update(info)
        else: meta_p[pid]['course'] = dict(info, img='papier/' + nom)
        print(pid, allure, cell_w, cell_h, 'échelles', {v: round(e, 3) for v, e in ech.items()})

# ---------- portraits de dialogue de Kala (mêmes échelles que ceux d'Éberien : un personnage debout ≈ 420 px)
ED = os.path.join(R, 'emotions'); os.makedirs(ED, exist_ok=True)
noms = []
def sortir(nom, a, ech):
    a, _ = rogner(a, .5); w = max(1, round(a.shape[1]*ech)); h = max(1, round(a.shape[0]*ech))
    r = reduire(a, w, h); r[..., 3] = np.clip((r[..., 3]-.15)/.7, 0, 1)
    ecrire(np.pad(r, ((3, 3), (3, 3), (0, 0))), os.path.join(ED, f'kala-{nom}.webp'), 'WEBP'); noms.append(nom)
a1 = cle_magenta(lire(os.path.join(S, 'kala-emotions-1.png')))
for nom, f in zip(['parle', 'reflechit', 'surpris', 'furieux'], decouper(a1, 4)): sortir(nom, f, .63)
a2 = lire(os.path.join(S, 'kala-emotions-2-decoupe.png')); a2[..., 3] = (a2[..., 3] > .5)
a2[..., 2] = np.minimum(a2[..., 2], a2[..., 1] + 0.02)   # mèches : retire le liseré magenta résiduel
for nom, f in zip(['joyeux', 'neutre', 'tire', 'triste', 'peur'], decouper(a2, 5)): sortir(nom, f, .61)
json.dump(noms, open(os.path.join(ED, 'kala-liste.json'), 'w'))

# ---------- sprites.json : on ne touche qu'aux personnages gérés ici
chemin = os.path.join(R, 'sprites.json'); meta = json.load(open(chemin))
meta.setdefault('persos', {}).update(meta_p); json.dump(meta, open(chemin, 'w'), indent=1)
print('PERSOS OK', list(meta_p), noms)
