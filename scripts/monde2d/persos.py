# Personnages « compagnons » (même format pour tous) : planches de marche et de course (4 images par ligne, fond magenta)
# + portraits d'expressions de dialogue.  blender -b -P persos.py
# Pour ajouter un personnage : déposer ses planches dans sources/ et décrire-le dans PERSOS.
import bpy, os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from outils import *

R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources'); OUT = os.path.join(R, 'papier')
K = 6; HAUT = 50   # hauteur du personnage en unités du monde (comme Éberien) ; 1 unité = K pixels
N = 4
HAUTS = {'bolduc': 36, 'jordan': 24}   # Bolduc est un nain (bâton compris, environ les deux tiers d'Éberien)

# vue -> (fichier de marche, fichier de course, retourner la course ?). Arc : toujours dans la main gauche du personnage,
# donc à droite de l'image de face, à gauche de l'image de dos (la course de dos est fournie avec l'arc de l'autre côté : on la retourne).
PERSOS = {
    'kala': {'bas': ('kala-marche-face.png', 'kala-course-face.png', False),
             'haut': ('kala-marche-dos.png', 'kala-course-dos.png', True),
             'droite': ('kala-marche-profil.png', 'kala-course-profil.png', False)},
    # Jhimm (paladin) : marteau toujours dans la main droite de l'image, bouclier dans le dos.
    'jhimm': {'bas': ('jhimm-marche-face.png', 'jhimm-course-face.png', False),
              'haut': ('jhimm-marche-dos.png', 'jhimm-course-dos.png', False),
              'droite': ('jhimm-marche-profil.png', 'jhimm-course-profil.png', False)},
    # Kayla (robe verte et or) : sur la course de face le visage change à chaque image (bouche, colère, yeux fermés) ; on ne garde que les images 1 et 2, au visage compatible
    'kayla': {'bas': ('kayla-marche-face.png', 'kayla-course-face.png', False),
              'haut': ('kayla-marche-dos.png', 'kayla-course-dos.png', False),
              'droite': ('kayla-marche-profil.png', 'kayla-course-profil.png', False)},
    # Hilam (cheveux bruns, cape bleue, dague)
    'hilam': {'bas': ('hilam-marche-face.png', 'hilam-course-face.png', False),
              'haut': ('hilam-marche-dos.png', 'hilam-course-dos.png', False),
              'droite': ('hilam-marche-profil.png', 'hilam-course-profil.png', False)},
    'bolduc': {'bas': ('bolduc-marche-face.png', 'bolduc-course-face.png', False),
               'haut': ('bolduc-marche-dos.png', 'bolduc-course-dos.png', False),
               'droite': ('bolduc-marche-profil.png', 'bolduc-course-profil.png', False)},
    # Jordan, le petit cheval du fermier : seul le profil existe (marche), il sert pour toutes les directions en attendant la face et le dos
    'jordan': {'bas': ('jordan-marche-face.png', 'jordan-marche-face.png', False), 'haut': ('jordan-marche-dos.png', 'jordan-marche-dos.png', False), 'droite': ('jordan-marche-profil.png', 'jordan-marche-profil.png', False)},
    'grimgors': {'bas': ('grimgors-marche-face.png', 'grimgors-course-face.png', False),
                 'haut': ('grimgors-marche-dos.png', 'grimgors-course-dos.png', False),
                 'droite': ('grimgors-marche-profil.png', 'grimgors-course-profil.png', False)},   # profils provisoires (jambes presque identiques)
}
# images défectueuses de la source, remplacées par une autre image de la même planche : (perso, allure, vue) -> {position: image de remplacement}
REMPLACE = {('jhimm', 'course', 'droite'): {2: 0},   # le marteau changeait de main
            ('jhimm', 'marche', 'haut'): {2: 0},
            ('kayla', 'course', 'bas'): {2: 0, 3: 1},        # un seul visage
            ('hilam', 'marche', 'haut'): {1: 3}}              # la dague disparaissait à l'image 2      # le bouclier disparaissait
# portraits : perso -> [(fichier, fond magenta ?, noms des poses, échelle)]
EMOS = {'kala': [('kala-emotions-1.png', True, ['parle', 'reflechit', 'surpris', 'furieux'], .63),
                 ('kala-emotions-2-decoupe.png', False, ['joyeux', 'neutre', 'tire', 'triste', 'peur'], .61)],
        'grimgors': [('grimgors-emotions-1.png', True, ['parle', 'reflechit', 'surpris', 'furieux'], .63),
                     ('grimgors-emotions-2-decoupe.png', False, ['joyeux', 'neutre', 'tire', 'triste', 'peur'], .6)],
        'kayla': [('kayla-emotions.png', False, ['neutre', 'joyeux', 'reflechit', 'surpris', 'sort', 'bouclier', 'triste', 'epuisee'], 1.0)],
        'bolduc': [('bolduc-emotions.png', False, ['joyeux', 'neutre', 'furieux', 'triste', 'peur'], 1.0)],
        'pennedra': [('pennedra-emotions.png', 'grille', ['neutre', 'parle', 'reflechit', 'surpris', 'joyeux', 'triste', 'furieux', 'peur', 'clin'], 1.25)],
        'bolduc-cheval': [('bolduc-cheval-9.png', 'grille', ['neutre', 'parle', 'reflechit', 'surpris', 'rit', 'triste', 'furieux', 'peur', 'clin'], .75), ('bolduc-cheval-emotions.png', 'grille', ['x1', 'x2', 'x3', 'x4', 'x5', 'quemande'], .75)],
        'hilam': [('hilam-emotions.png', 'grille', ['neutre', 'parle', 'reflechit', 'surpris', 'joyeux', 'triste', 'furieux', 'peur', 'clin'], 1.25)],
        'jhimm': [('jhimm-emotions-1.png', True, ['parle', 'reflechit', 'surpris', 'furieux'], .63),
                  ('jhimm-emotions-2-decoupe.png', False, ['joyeux', 'neutre', 'tire', 'triste', 'peur'], .6)]}

def sans_rose(o):
    """retire le liseré rose, mais seulement sur le bord du détourage et sur les pixels vraiment rosés (le bleu, le violet et le rouge des costumes ne bougent pas)"""
    m = o[..., 3] > .5; bord = m & ~eroder(m, 4)
    rose = bord & ((o[..., 0] > o[..., 1] + .05) & (o[..., 2] > o[..., 1] + .05) & (o[..., 0] > o[..., 2] - .12))
    o[..., 2] = np.where(rose, np.minimum(o[..., 2], o[..., 1] + .02), o[..., 2]); return o

def cle_magenta(a):
    d = np.sqrt((1-a[..., 0])**2 + a[..., 1]**2 + (1-a[..., 2])**2)
    m = d > 0.40; m &= ~(((a[..., 0]-a[..., 1]) > .25) & ((a[..., 2]-a[..., 1]) > .25))   # traces roses résiduelles
    m = eroder(dilater(eroder(m, 1), 1), 1)
    o = a.copy(); o[..., 3] = m
    return sans_rose(o)

def decouper(a, n=N):
    """coupe une planche en n images aux colonnes les plus vides ; renvoie la liste des images (non rognées en hauteur)."""
    w = a.shape[1]; occ = (a[..., 3] > .5).sum(0); coupes = [0]
    for i in range(1, n):
        c = w*i//n; f = slice(c-60, c+60); coupes.append(c-60 + int(np.argmin(occ[f])))
    coupes.append(w)
    return [a[:, x0:x1].copy() for x0, x1 in zip(coupes[:-1], coupes[1:])]

def sans_oreille(fr):
    """efface la troisième oreille (touffe de crinière) qui dépasse au milieu, au-dessus de la tête, sur la face de Jordan"""
    out = []
    for f in fr:
        f = f.copy(); ys, xs = np.nonzero(f[..., 3] > .5); top = ys.min(); cx = int(xs[ys < top + 8].mean())
        f[top:top+36, max(0, cx-42):cx+42, 3] = 0; out.append(f)
    return out
def charger_planche(fichier, retourner=False, remplace=None):
    fr = decouper(cle_magenta(lire(os.path.join(S, fichier))))
    if fichier == 'jordan-marche-face.png': fr = sans_oreille(fr)
    for i, j in (remplace or {}).items(): fr[i] = fr[j].copy()
    if retourner: fr = [f[:, ::-1].copy() for f in fr]
    return fr

def cadre(f):
    ys, xs = np.nonzero(f[..., 3] > .5); return ys.min(), ys.max()+1, xs.min(), xs.max()+1, xs.mean()

# profils refaits dont les couleurs (armure plus dorée, bleu plus vif) sont ramenées vers celles des autres planches : (perso, vue) -> vue de référence
HARMONISE = {('grimgors', 'droite'): 'bas'}
def pixels_classes(frames):
    px = np.concatenate([f[f[..., 3] > .5][:, :3] for f in frames]); r, g, b = px[:, 0], px[:, 1], px[:, 2]
    bleu = (b > r + .12) & (b > g); peau = (g > r + .06) & (g > b + .1) & ~bleu
    return px, [bleu, peau, ~(bleu | peau)]
def harmoniser(frames, ref):
    """chaque famille de couleurs (bleu, peau verte, le reste) prend la moyenne de la même famille sur la planche de référence"""
    px_r, cl_r = pixels_classes(ref); px_n, cl_n = pixels_classes(frames); gains = []
    for mr, mn in zip(cl_r, cl_n): gains.append(np.clip(px_r[mr].mean(0) / np.maximum(px_n[mn].mean(0), 1e-3), .7, 1.3) if mr.sum() > 50 and mn.sum() > 50 else np.ones(3))
    out = []
    for f in frames:
        f = f.copy(); r, g, b = f[..., 0], f[..., 1], f[..., 2]
        bleu = (b > r + .12) & (b > g); peau = (g > r + .06) & (g > b + .1) & ~bleu
        for gn, m in zip(gains, [bleu, peau, ~(bleu | peau)]): f[..., :3] = np.where(m[..., None], np.clip(f[..., :3] * gn, 0, 1), f[..., :3])
        out.append(f)
    return out

meta_p = {}
for pid, vues in PERSOS.items():
    brut = {}   # (allure, vue) -> frames
    for vue, (fm, fc, flip) in vues.items():
        brut[('marche', vue)] = charger_planche(fm, False, REMPLACE.get((pid, 'marche', vue))); brut[('course', vue)] = charger_planche(fc, flip, REMPLACE.get((pid, 'course', vue)))
    for (p_, vue), ref in HARMONISE.items():
        if p_ == pid:
            for allure in ('marche', 'course'): brut[(allure, vue)] = harmoniser(brut[(allure, vue)], brut[('marche', ref)])
    # échelle de chaque vue : celle qui met le personnage qui marche à HAUT unités ; la course de la même vue garde ce facteur
    ech = {}
    for vue in vues:
        hs = [cadre(f)[1]-cadre(f)[0] for f in brut[('marche', vue)]]; ech[vue] = HAUTS.get(pid, HAUT)*K / float(np.median(hs))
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
        demi = max(max(cx, r.shape[1]-cx) for r, cx in morceaux.values()); CW = int(2*demi)+2; bd = 2; p = bd+3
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
                feuille[ri*cell_h:(ri+1)*cell_h, i*cell_w:(i+1)*cell_w] = papier(cellule, CW, ch, bd, 2, True)
        feuille[..., :3] = np.clip(feuille[..., :3] ** 0.72 * 1.05, 0, 1)
        nom = f'perso-{pid}.webp' if allure == 'marche' else f'perso-{pid}-course.webp'
        ecrire(feuille, os.path.join(OUT, nom), 'WEBP')
        info = {'bw': cell_w, 'bh': cell_h, 'n': N, 'bord': p, 'k': K}
        if allure == 'marche': meta_p[pid].update(info)
        else: meta_p[pid]['course'] = dict(info, img='papier/' + nom)
        print(pid, allure, cell_w, cell_h, 'échelles', {v: round(e, 3) for v, e in ech.items()})

# ---------- portraits de dialogue (mêmes échelles que ceux d'Éberien : un personnage debout ≈ 420 px)
ED = os.path.join(R, 'emotions'); os.makedirs(ED, exist_ok=True)
def sortir(pid, nom, a, ech):
    a, _ = rogner(a, .5); w = max(1, round(a.shape[1]*ech)); h = max(1, round(a.shape[0]*ech))
    r = reduire(a, w, h); r[..., 3] = np.clip((r[..., 3]-.15)/.7, 0, 1)
    ecrire(np.pad(r, ((3, 3), (3, 3), (0, 0))), os.path.join(ED, f'{pid}-{nom}.webp'), 'WEBP')
noms = {}
for pid, planches in EMOS.items():
    noms[pid] = []
    for fichier, magenta, liste, ech in planches:
        if magenta == 'grille':
            a = cle_magenta(lire(os.path.join(S, fichier))); occ = (a[..., 3] > .5).sum(1); h = a.shape[0]; cp = [0]; nl = (len(liste)+2)//3
            for i in range(1, nl): c = h*i//nl; cp.append(c-50 + int(np.argmin(occ[c-50:c+50])))
            cp.append(h); frs = []
            for y0, y1 in zip(cp[:-1], cp[1:]): frs += decouper(a[y0:y1], 3)
            for nom, fr in zip(liste, frs): sortir(pid, nom, fr, ech); noms[pid].append(nom)
            continue
        if magenta: a = cle_magenta(lire(os.path.join(S, fichier)))
        else:
            a = lire(os.path.join(S, fichier)); a[..., 3] = (a[..., 3] > .5)
            a = sans_rose(a)
        for nom, fr in zip(liste, decouper(a, len(liste))): sortir(pid, nom, fr, ech); noms[pid].append(nom)
    json.dump(noms[pid], open(os.path.join(ED, f'{pid}-liste.json'), 'w'))

# ---------- sprites.json : on ne touche qu'aux personnages gérés ici
chemin = os.path.join(R, 'sprites.json'); meta = json.load(open(chemin))
meta.setdefault('persos', {}).update(meta_p); json.dump(meta, open(chemin, 'w'), indent=1)
print('PERSOS OK', list(meta_p), noms)
