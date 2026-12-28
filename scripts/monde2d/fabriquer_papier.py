# Fabrique les images du monde 2D (style papier) à partir des images de Jo (Meshy) : blender -b -P fabriquer_papier.py
# Taverne (fond vert), planche d'objets et maisons (fond magenta), sol pavé à répéter, Éberien qui marche.
import bpy, os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from outils import *
R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources'); OUT = os.path.join(R, 'papier')
os.makedirs(OUT, exist_ok=True); K = 4; BORD = 8
_ancien = json.load(open(os.path.join(R, 'sprites.json'))) if os.path.exists(os.path.join(R, 'sprites.json')) else {}
meta = {'k': K, 'pieces': {}, 'persos': {k: v for k, v in _ancien.get('persos', {}).items() if k != 'eberien'}}   # les autres personnages sont gérés par persos.py

def finir(a, id_, largeur, pts=(), origine=(0, 0)):
    """Rogne, met à l'échelle (largeur en unités du monde), garde le liseré blanc d'origine. pts = lueurs (x, y, rayon) en pixels de l'image source."""
    a, (bx0, by0, bx1, by1) = rogner(a, .5); cw, ch = bx1-bx0, by1-by0
    w = largeur*K; h = max(1, round(w*ch/cw)); r = reduire(a, w, h); r[..., 3] = (r[..., 3] > .5)
    r = np.pad(r, ((BORD, BORD), (BORD, BORD), (0, 0))); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP')
    meta['pieces'][id_] = {'bw': r.shape[1], 'bh': r.shape[0], 'bord': BORD,
        'lueurs': [[round((x-origine[0]-bx0)/cw, 4), round((y-origine[1]-by0)/ch, 4), round(rr*largeur/cw, 2)] for x, y, rr in pts]}
def cle_magenta(a, flood=False):
    d = np.sqrt((1-a[..., 0])**2 + a[..., 1]**2 + (1-a[..., 2])**2)
    if flood:   # le violet des toits est proche du fond : on ne retire que le magenta relié aux bords (ou franchement magenta)
        cand = d < 0.5; libre = np.zeros_like(cand); libre[0, :] = cand[0, :]; libre[-1, :] = cand[-1, :]; libre[:, 0] = cand[:, 0]; libre[:, -1] = cand[:, -1]
        for _ in range(1500):
            p = np.pad(libre, 1); n = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | libre) & cand
            if (n == libre).all(): break
            libre = n
        m = ~(libre | (d < 0.2))
    else: m = d > 0.36
    m = eroder(dilater(eroder(m, 1), 1), 1); o = a.copy(); o[..., 3] = m; return o
def cle_vert(a):
    d = np.sqrt(a[..., 0]**2 + (1-a[..., 1])**2 + a[..., 2]**2); cand = d < 0.5
    libre = np.zeros_like(cand); libre[0, :] = cand[0, :]; libre[-1, :] = cand[-1, :]; libre[:, 0] = cand[:, 0]; libre[:, -1] = cand[:, -1]
    for _ in range(1500):
        p = np.pad(libre, 1); n = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | libre) & cand
        if (n == libre).all(): break
        libre = n
    libre |= (d < 0.3); m = eroder(~libre, 1); o = a.copy()
    vert = o[..., 1] > np.maximum(o[..., 0], o[..., 2]) + .25; edge = (~eroder(m, 2)) & m
    o[..., 1] = np.where(edge & vert, np.maximum(o[..., 0], o[..., 2]), o[..., 1]); o[..., 3] = m; return o

# --- taverne
LANT, FEN = 9, 15
finir(cle_vert(lire(os.path.join(S, 'meshy-taverne-papier-vert.png'))), 'taverne', 210,
      [(387, 742, LANT), (630, 742, LANT), (128, 712, LANT), (918, 795, LANT), (275, 745, FEN), (752, 790, FEN), (238, 412, 12), (326, 402, 12), (696, 342, 11), (742, 540, 11), (805, 540, 11)])
# --- objets
pl = cle_magenta(lire(os.path.join(S, 'meshy-decor-papier-magenta.png')))
BOITES = {'puits': (0, 390, 0, 540, 60, []), 'etal-fruits': (400, 900, 0, 540, 66, []), 'lampadaire': (910, 1150, 0, 545, 30, [(1095, 185, 16)]),
          'arbre': (1150, 1536, 0, 548, 70, []), 'banc': (0, 440, 548, 864, 44, []), 'jardiniere': (445, 870, 548, 864, 54, []),
          'tonneau': (880, 1140, 555, 864, 22, []), 'caisse': (1160, 1536, 570, 864, 26, [])}
for id_, (x0, x1, y0, y1, w, pts) in BOITES.items(): finir(pl[y0:y1, x0:x1].copy(), id_, w, pts, (x0, y0))
# --- maisons
mh = cle_magenta(lire(os.path.join(S, 'meshy-maisons-papier-magenta.png')), True)
MAISONS = {'maison-rouge': (0, 506, [(168, 285, 10), (322, 372, 16), (153, 448, 12), (172, 643, 16), (421, 612, 9)]),
           'maison-turquoise': (506, 1016, [(609, 338, 10), (760, 345, 16), (917, 312, 11), (960, 318, 9), (917, 476, 11), (960, 470, 9), (875, 470, 9), (842, 650, 16), (572, 603, 9)]),
           'maison-violette': (1016, 1536, [(1402, 300, 10), (1232, 365, 16), (1098, 468, 11), (1364, 650, 16), (1276, 650, 9)])}
for id_, (x0, x1, pts) in MAISONS.items(): finir(mh[:, x0:x1].copy(), id_, 120, pts, (x0, 0))
# --- remparts (le pan de mur est rogné sur les côtés : plus de liseré blanc entre deux pans)
rp = cle_magenta(lire(os.path.join(S, 'meshy-remparts-papier-magenta.png')))
finer = None
finir(rp[375:815, 54:498].copy(), 'rempart-mur', 79, [], (54, 375))
finir(rp[20:815, 540:830].copy(), 'rempart-tour', 61, [], (540, 20))
finir(rp[85:815, 840:1490].copy(), 'rempart-porte', 142, [], (840, 85))
# --- sol pavé : vérification du raccord puis réduction
t = lire(os.path.join(S, 'meshy-sol-pave.png')); c = t[..., :3]
raccord = lambda a, b: float(np.abs(a-b).mean())
print('RACCORD gauche/droite', round(raccord(c[:, 0], c[:, -1]), 4), '(voisines :', round(raccord(c[:, 0], c[:, 1]), 4), ')  haut/bas', round(raccord(c[0], c[-1]), 4), '(voisines :', round(raccord(c[0], c[1]), 4), ')')
ts = reduire(t, 768, 768); ts[..., 3] = 1; ecrire(ts, os.path.join(OUT, 'sol-pave.webp'), 'WEBP'); meta['sol'] = {'tuile': 'papier/sol-pave.webp', 'taille': 768}
# --- nature et jardins (haies, arbres, fleurs, clôture, panneau, pont, potager)
na = cle_magenta(lire(os.path.join(S, 'meshy-nature-papier-magenta.png')))
NATURE = {'haie-h': (30, 385, 150, 335, 72), 'haie-v': (425, 565, 40, 355, 26), 'haie-angle': (632, 890, 62, 350, 64), 'arbre-rond': (930, 1235, 15, 378, 64),
          'sapin': (1258, 1516, 15, 380, 50), 'buisson': (40, 270, 415, 600, 30), 'fleurs-rouges': (310, 582, 420, 595, 36), 'fleurs-jaunes': (617, 898, 395, 600, 38),
          'cloture': (935, 1232, 428, 604, 42), 'panneau': (1280, 1500, 396, 625, 24), 'pont': (75, 695, 625, 820, 112), 'potager': (760, 1345, 620, 824, 92)}
for id_, (x0, x1, y0, y1, w) in NATURE.items(): finir(na[y0:y1, x0:x1].copy(), id_, w, [], (x0, y0))
# --- herbe et eau : tuiles qui se répètent (raccord vérifié)
for nom, taille in (('herbe', 512), ('eau', 512)):
    t = lire(os.path.join(S, 'meshy-%s-papier.png' % nom)); c = t[..., :3]
    print('RACCORD', nom, 'gauche/droite', round(raccord(c[:, 0], c[:, -1]), 4), '(voisines', round(raccord(c[:, 0], c[:, 1]), 4), ')  haut/bas', round(raccord(c[0], c[-1]), 4), '(voisines', round(raccord(c[0], c[1]), 4), ')')
    ts = reduire(t, taille, taille); ts[..., 3] = 1
    if nom == 'eau':   # raccord parfait : on fond les bords avec le centre de la tuile décalé d'une demi-tuile
        w1 = np.sin(np.pi*(np.arange(taille)+.5)/taille)**2; w = (w1[:, None]*w1[None, :])[..., None]
        ts[..., :3] = ts[..., :3]*w + np.roll(ts[..., :3], (taille//2, taille//2), (0, 1))*(1-w)
    ecrire(ts, os.path.join(OUT, '%s.webp' % nom), 'WEBP'); meta['sol'][nom] = 'papier/%s.webp' % nom
# --- personnages (même format pour tous : 4 images par ligne, lignes bas / gauche / haut / droite ; marche, et course si les images existent)
PERSOS = {'eberien': {'marche': {'bas': 'eberien-face.png', 'haut': 'eberien-dos.png', 'droite': 'eberien-profil.png'}}}   # la course d'Éberien viendra avec persos.py
for pid, allures in PERSOS.items():
    for allure, src in allures.items():
        if not all(os.path.exists(os.path.join(S, v)) for v in src.values()): print('  (pas d\'images pour', pid, allure, ')'); continue
        fr, dirs, N = feuille_dessin(pid, {'images': 4, 'source': src})
        h = 50*K; hh, ww = next(iter(fr.values())).shape[:2]; w = max(1, round(ww*h/hh)); bd = 3; cw, ch = w+2*(bd+3), h+2*(bd+3)
        sh = np.zeros((ch*4, cw*N, 4), np.float32)
        for ri, d in enumerate(dirs):
            for i in range(N): sh[ri*ch:(ri+1)*ch, i*cw:(i+1)*cw] = papier(fr[(d, i)], w, h, bd, 2)
        sh[..., :3] = np.clip(sh[..., :3] ** 0.7 * 1.05, 0, 1)   # un peu plus clair
        nom = 'perso-%s.webp' % pid if allure == 'marche' else 'perso-%s-course.webp' % pid
        ecrire(sh, os.path.join(OUT, nom), 'WEBP'); p = meta['persos'].setdefault(pid, {})
        p.update({'bw': cw, 'bh': ch, 'n': N, 'bord': bd+3})
# --- intérieur de la taverne (une seule image large : sol de marche devant, comptoir/cheminée/escalier derrière)
it = lire(os.path.join(S, 'meshy-taverne-interieur-papier.png')); it[..., 3] = 1
ecrire(it, os.path.join(OUT, 'taverne-interieur.webp'), 'WEBP'); meta['salle'] = {'image': 'papier/taverne-interieur.webp', 'w': it.shape[1], 'h': it.shape[0], 'k': K}
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w'), indent=1); print('PAPIER OK', list(meta['pieces']))
