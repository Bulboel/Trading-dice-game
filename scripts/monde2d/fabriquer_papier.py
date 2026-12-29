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
def sans_blanc(a, tours=70):
    """pèle le contour blanc de la planche d'origine (et les taches blanches entre le corps et le bâton) : seuls les pixels presque blancs reliés au vide sont retirés"""
    a = a.copy(); blanc = (a[..., :3].min(-1) > .74) & ((a[..., :3].max(-1) - a[..., :3].min(-1)) < .15)
    for _ in range(tours):
        m = a[..., 3] > .5; p = np.pad(~m, 1, constant_values=True); vide = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        t = m & blanc & vide
        if not t.any(): break
        a[t, 3] = 0
    return a
PERSOS = {'eberien': {'marche': {'bas': 'eberien-face.png', 'haut': 'eberien-dos.png', 'droite': 'eberien-profil.png'}}}   # la course d'Éberien viendra avec persos.py
for pid, allures in PERSOS.items():
    for allure, src in allures.items():
        if not all(os.path.exists(os.path.join(S, v)) for v in src.values()): print('  (pas d\'images pour', pid, allure, ')'); continue
        fr, dirs, N = feuille_dessin(pid, {'images': 4, 'source': src})
        fr = {k_: sans_blanc(v) for k_, v in fr.items()}; KE = 6
        h = 50*KE; hh, ww = next(iter(fr.values())).shape[:2]; w = max(1, round(ww*h/hh)); bd = 2; cw, ch = w+2*(bd+3), h+2*(bd+3)
        sh = np.zeros((ch*4, cw*N, 4), np.float32)
        for ri, d in enumerate(dirs):
            for i in range(N): sh[ri*ch:(ri+1)*ch, i*cw:(i+1)*cw] = papier(fr[(d, i)], w, h, bd, 2, True)
        sh[..., :3] = np.clip(sh[..., :3] ** 0.7 * 1.05, 0, 1)   # un peu plus clair
        nom = 'perso-%s.webp' % pid if allure == 'marche' else 'perso-%s-course.webp' % pid
        ecrire(sh, os.path.join(OUT, nom), 'WEBP'); p = meta['persos'].setdefault(pid, {})
        p.update({'bw': cw, 'bh': ch, 'n': N, 'bord': bd+3, 'k': KE})
# --- Bois Tendre : sol de forêt (adouci), terre du chemin (centre sans ornières), sous-bois et petite ferme
def sans_rose(a):
    """retire le rose du fond qui reste visible à travers un grillage, et le liseré rose des bords"""
    m = a[..., 3] > .5; rose = m & ((a[..., 0]-a[..., 1]) > .22) & ((a[..., 2]-a[..., 1]) > .22) & (a[..., 0] > .55)
    a = a.copy(); a[..., 3] = (m & ~rose).astype(np.float32)
    bord = a[..., 3] > .5; bord &= ~eroder(bord, 3); r2 = bord & ((a[..., 0]-a[..., 1]) > .08) & ((a[..., 2]-a[..., 1]) > .08)
    a[..., 2] = np.where(r2, np.minimum(a[..., 2], a[..., 1]+.02), a[..., 2]); return a
def tore(a, demi):   # flou moyenneur qui boucle sur les bords (la tuile reste raccordée)
    n = 2*demi+1; o = a.copy()
    for ax in (0, 1):
        s = sum(np.roll(o, k, ax) for k in range(-demi, demi+1)); o = s / n
    return o
def raccorder(ts):   # fond les bords avec le centre de la tuile décalé d'une demi-tuile : raccord parfait
    n = ts.shape[0]; w1 = np.sin(np.pi*(np.arange(n)+.5)/n)**2; w = (w1[:, None]*w1[None, :])[..., None]
    ts[..., :3] = ts[..., :3]*w + np.roll(ts[..., :3], (n//2, n//2), (0, 1))*(1-w); return ts
sf = lire(os.path.join(S, 'meshy-foret-sol.png')); cf = sf[..., :3]
print('RACCORD foret gauche/droite', round(raccord(cf[:, 0], cf[:, -1]), 4), 'haut/bas', round(raccord(cf[0], cf[-1]), 4))
tf = reduire(sf, 512, 512); tf[..., 3] = 1; tf = raccorder(tf); moy = tore(tf[..., :3], 10)
lis = tf[..., :3]*.45 + moy*.55                      # on adoucit : moins de feuilles criardes, les héros restent lisibles
gris = lis.mean(-1, keepdims=True); tf[..., :3] = np.clip((gris + (lis-gris)*.8) * .82, 0, 1)
ecrire(tf, os.path.join(OUT, 'foret.webp'), 'WEBP'); meta['sol']['foret'] = 'papier/foret.webp'
st = lire(os.path.join(S, 'meshy-terre-chemin.png')); ct = st[372:652, 372:652].copy()   # la terre du centre, entre les ornières
tt = reduire(ct, 256, 256); tt[..., 3] = 1; tt = raccorder(tt)
ecrire(tt, os.path.join(OUT, 'terre.webp'), 'WEBP'); meta['sol']['terre'] = 'papier/terre.webp'
sb = sans_rose(cle_magenta(lire(os.path.join(S, 'meshy-sousbois-papier-magenta.png'))))
SOUSBOIS = {'souche': (20, 440, 40, 400, 34), 'tronc': (470, 1050, 55, 360, 56), 'rocher-gros': (1090, 1510, 50, 380, 56), 'rocher-petit': (30, 330, 475, 710, 30),
            'champignons-rouges': (375, 710, 405, 730, 28), 'champignons-bruns': (755, 1060, 430, 745, 28), 'fougere': (1100, 1500, 385, 775, 36),
            'herbe-haute': (30, 420, 740, 1090, 34), 'mures': (440, 985, 770, 1100, 40), 'tas-feuilles': (1010, 1510, 815, 1110, 40)}
for id_, (x0, x1, y0, y1, w) in SOUSBOIS.items(): finir(sb[y0:y1, x0:x1].copy(), id_, w, [], (x0, y0))
fe = sans_rose(cle_magenta(lire(os.path.join(S, 'meshy-ferme-papier-magenta.png'))))
FERME = {'cabane': (25, 335, 20, 345, 112), 'grange': (350, 665, 55, 320, 110), 'foin-tas': (700, 990, 85, 325, 40), 'foin-botte': (35, 295, 400, 645, 30),
         'abreuvoir': (345, 670, 425, 635, 40), 'epouvantail': (720, 995, 335, 690, 28), 'brouette': (25, 350, 720, 970, 34), 'charrette': (325, 690, 715, 965, 56),
         'poulailler': (725, 1000, 705, 985, 36)}
for id_, (x0, x1, y0, y1, w) in FERME.items(): finir(fe[y0:y1, x0:x1].copy(), id_, w, [], (x0, y0))
# --- Berdésa, mine, lac, grotte : planches de pièces, sols adoucis, intérieurs
def cle_cyan(a):
    """retire le fond cyan (0,1,1) ; les roses, les verts et le bois ne sont pas touchés"""
    d = np.sqrt(a[..., 0]**2 + (1-a[..., 1])**2 + (1-a[..., 2])**2); o = a.copy(); m = d > .42
    m = eroder(dilater(eroder(m, 1), 1), 1); o[..., 3] = m
    bord = m & ~eroder(m, 3); frange = bord & (a[..., 0] < .5) & (a[..., 1] > .6) & (a[..., 2] > .6); o[..., 3] = m & ~frange; return o
def teinter(a, mul):
    """teinte bleu-gris en gardant la luminosité"""
    o = a.copy(); lum = a[..., :3].mean(-1, keepdims=True); o[..., :3] = np.clip(lum*np.array(mul, np.float32), 0, 1); return o
mp = cle_magenta(lire(os.path.join(S, 'meshy-mine-lac-papier-magenta.png')))
MINELAC = {'entree-mine': (20, 345, 25, 330, 120), 'wagon-minerai': (380, 655, 45, 330, 56), 'tas-or': (690, 1000, 90, 320, 52), 'rack-outils': (35, 305, 375, 665, 40),
           'panneau-mine': (350, 635, 360, 695, 44), 'ponton-bois': (670, 1000, 400, 700, 56), 'barque': (60, 420, 715, 965, 56), 'filet': (505, 960, 715, 985, 60)}
for id_, (x0, x1, y0, y1, w) in MINELAC.items(): finir(mp[y0:y1, x0:x1].copy(), id_, w, [], (x0, y0))
mn = cle_magenta(lire(os.path.join(S, 'meshy-mine-planche-papier-magenta.png')))
MINE = {'rails-droit': (40, 500, 70, 220, 70), 'rails-courbe': (555, 990, 55, 240, 70), 'portique-mine': (25, 330, 265, 600, 56), 'torche-murale': (370, 495, 240, 510, 18),
        'cristal-bleu': (525, 745, 280, 615, 34), 'cristal-jaune': (785, 1000, 285, 610, 34), 'tonneau-pioches': (15, 290, 610, 960, 34), 'lanterne-mine': (330, 480, 620, 940, 24),
        'tas-pierres': (495, 735, 715, 960, 34), 'caisse-minerai': (745, 1000, 655, 950, 36)}
for id_, (x0, x1, y0, y1, w) in MINE.items(): finir(mn[y0:y1, x0:x1].copy(), id_, w, [], (x0, y0))
lk = cle_cyan(lire(os.path.join(S, 'meshy-rive-lac-papier-cyan.png')))
LAC = {'roseaux': (40, 290, 25, 325, 36), 'nenuphar-fleur': (375, 640, 85, 295, 34), 'nenuphars': (695, 990, 80, 300, 40), 'pierre-plate': (35, 305, 430, 585, 36),
       'bois-flotte': (360, 650, 385, 595, 36), 'ponton-lac': (715, 985, 360, 615, 50), 'barque-rive': (20, 330, 690, 960, 50), 'cerisier-rose': (355, 660, 640, 985, 66), 'fleurs-roses': (695, 990, 670, 990, 44)}
for id_, (x0, x1, y0, y1, w) in LAC.items(): finir(lk[y0:y1, x0:x1].copy(), id_, w, [], (x0, y0))
gr = cle_magenta(lire(os.path.join(S, 'meshy-grotte-planche-papier-magenta.png')))
GROTTE = {'stalagmite': (65, 255, 30, 360, 40, 1), 'stalagmites': (380, 620, 75, 335, 40, 1), 'roche-bleue-grosse': (695, 995, 85, 345, 52, 0), 'roche-bleue-petite': (65, 265, 455, 630, 34, 0),
          'champignons-lumineux': (370, 610, 400, 670, 38, 0), 'cristal-turquoise': (715, 955, 390, 675, 36, 0), 'mare-grotte': (30, 310, 750, 945, 50, 0), 'plateforme-bois': (360, 645, 735, 965, 44, 0), 'corde-poteaux': (710, 985, 750, 940, 40, 0)}
for id_, (x0, x1, y0, y1, w, tint) in GROTTE.items():
    c = gr[y0:y1, x0:x1].copy()
    if tint: c = teinter(c, [.78, .90, 1.12])   # les stalagmites beiges passent au bleu-gris du sol de la grotte
    finir(c, id_, w, [], (x0, y0))
def sol_doux(fichier, sortie, n, melange, sat, lum):
    a = lire(os.path.join(S, fichier)); t = reduire(a, n, n); t[..., 3] = 1; t = raccorder(t); moy = tore(t[..., :3], 12)
    c = t[..., :3]*(1-melange) + moy*melange; g_ = c.mean(-1, keepdims=True); t[..., :3] = np.clip((g_ + (c-g_)*sat) * lum, 0, 1)
    ecrire(t, os.path.join(OUT, sortie), 'WEBP'); return 'papier/' + sortie
meta['sol']['mine'] = sol_doux('meshy-sol-mine.png', 'sol-mine.webp', 256, .5, .9, 1.1)      # grosses pierres plates adoucies et réduites
meta['sol']['grotte'] = sol_doux('meshy-sol-grotte.png', 'sol-grotte.webp', 256, .45, .95, 1.0)
# sable rose : surtout la partie beige, les vagues roses sont presque effacées pour ne pas ressembler à de l'eau
sa = lire(os.path.join(S, 'meshy-sable-rose.png')); ts = reduire(sa, 256, 256); ts[..., 3] = 1; ts = raccorder(ts)
px = ts[..., :3].reshape(-1, 3); beige = px[(px[:, 1] > px[:, 2] + .06) & (px[:, 0] - px[:, 1] < .12)].mean(0)
ts[..., :3] = np.clip(ts[..., :3]*.3 + beige*.7, 0, 1); ecrire(ts, os.path.join(OUT, 'sable-rose.webp'), 'WEBP'); meta['sol']['sable'] = 'papier/sable-rose.webp'
er = lire(os.path.join(S, 'meshy-eau-rose.png')); te = reduire(er, 512, 512); te[..., 3] = 1; te = raccorder(te)
ecrire(te, os.path.join(OUT, 'eau-rose.webp'), 'WEBP'); meta['sol']['eau_rose'] = 'papier/eau-rose.webp'
pn = cle_magenta(lire(os.path.join(S, 'pennedra-emotions.png'))); finir(pn[0:340, 50:300].copy(), 'pennedra', 26, [], (50, 0))
bc = cle_magenta(lire(os.path.join(S, 'bolduc-cheval-emotions.png'))); finir(bc[5:495, 60:470].copy(), 'bolduc-cheval', 40, [], (60, 5))
# cabane simple du fermier et clôtures (version papier de Jo)
ce = cle_magenta(lire(os.path.join(S, 'meshy-cabane-fermier-papier-magenta.png'))); finir(ce.copy(), 'cabane-simple', 104, [], (0, 0))
cl = cle_magenta(lire(os.path.join(S, 'meshy-clotures-papier-magenta.png')))
for id_, (x0, x1, y0, y1, w) in {'cloture-h': (80, 495, 190, 440, 40), 'cloture-v': (710, 790, 90, 510, 7), 'cloture-angle': (80, 495, 595, 910, 40), 'portillon': (605, 930, 615, 905, 30)}.items(): finir(cl[y0:y1, x0:x1].copy(), id_, w, [], (x0, y0))
# intérieurs : une seule image (384 x 216 unités, 3 px par unité), chargée seule comme une grotte
meta['fonds'] = {}
for id_, fich in {'mine': 'meshy-interieur-mine.png', 'grotte': 'meshy-interieur-grotte-jumeaux.png', 'temple': 'meshy-temple-jumeaux.png', 'rituel': 'meshy-salle-rituel.png', 'cabane-fermier': 'provisoire-pixel-cabane-interieur.png'}.items():
    im = lire(os.path.join(S, fich))
    if id_ == 'cabane-fermier':   # intérieur encore en pixel art : on l'adoucit (aplats peints, bords lissés) pour qu'il jure moins avec le papier
        im[..., :3] = sature(kuwahara(im[..., :3], 5), 1.05)
    im = reduire(im, 1152, 648); im[..., 3] = 1
    ecrire(im, os.path.join(OUT, f'fond-{id_}.webp'), 'WEBP'); meta['fonds'][id_] = {'image': f'papier/fond-{id_}.webp', 'w': 1152, 'h': 648, 'k': 3}
# --- cartes à explorer : roche (dessus + face de paroi), sols, trésors, passages, cavernes, plantes lumineuses, maisons-champignons, myconides
def coloriser(a, cible, mix=1.0):
    """garde le relief (luminosité), impose la teinte : toute la roche d'un lieu a la même couleur"""
    o = a.copy(); lum = a[..., :3].mean(-1, keepdims=True); o[..., :3] = np.clip(a[..., :3]*(1-mix) + lum*np.array(cible, np.float32)*mix, 0, 1); return o
TEINTES = {'mine': ((.95, .72, .45), (.52, .40, .27)), 'grotte': ((.62, .72, .90), (.38, .46, .60)), 'myco': ((.52, .78, .50), (.28, .42, .28))}   # (face, dessus) : ocre / bleu-gris / vert sombre
dessus = lire(os.path.join(S, 'meshy-dessus-roche.png')); dessus = reduire(dessus, 256, 256); dessus[..., 3] = 1
face = lire(os.path.join(S, 'meshy-paroi-face.png'))[130:775]   # bandes blanches du haut et du bas rognées
F = 150; Wf = face.shape[1]; wf = np.linspace(0, 1, F)[None, :, None]; fc = face[:, :Wf-F].copy(); fc[:, :F] = face[:, Wf-F:]*(1-wf) + face[:, :F]*wf   # raccord horizontal
face = reduire(fc, 512, 214); face[..., 3] = 1
for k_, (tf, td) in TEINTES.items():
    d_ = coloriser(dessus, td, .9); d_[..., :3] = np.clip((d_[..., :3]-.5)*.85+.5, 0, 1)   # moins de contraste : on lit tout de suite où l'on marche
    ecrire(d_, os.path.join(OUT, f'roche-dessus-{k_}.webp'), 'WEBP'); meta['sol'][f'dessus_{k_}'] = f'papier/roche-dessus-{k_}.webp'
    ecrire(coloriser(face, tf, .85), os.path.join(OUT, f'roche-face-{k_}.webp'), 'WEBP'); meta['sol'][f'face_{k_}'] = f'papier/roche-face-{k_}.webp'
meta['sol']['myco'] = sol_doux('meshy-sol-myconide.png', 'sol-myco.webp', 256, .6, .75, 1.25)   # sol de mousse adouci et éclairci
# planchers des cartes à explorer : nettement plus clairs que la roche des parois, pour lire tout de suite où l'on marche
for k_, (fich, cible, mix, gain) in {'mine': ('sol-mine.webp', (1.0, .84, .62), .6, 1.55), 'grotte': ('sol-grotte.webp', (.78, .88, 1.0), .5, 1.45), 'myco': ('sol-myco.webp', (.8, 1.0, .72), .45, 1.65)}.items():
    t_ = lire(os.path.join(OUT, fich)); t_ = coloriser(t_, cible, mix); t_[..., :3] = np.clip(t_[..., :3]*gain, 0, 1); t_[..., 3] = 1
    ecrire(t_, os.path.join(OUT, f'plancher-{k_}.webp'), 'WEBP'); meta['sol'][f'plancher_{k_}'] = f'papier/plancher-{k_}.webp'
def plus_gros(a):
    """ne garde que la pièce principale (retire les bouts des pièces voisines qui dépassent de la case)"""
    m = a[..., 3] > .5; pm = m[::4, ::4]; pm = dilater(dilater(pm, 1), 1); ys, xs = np.nonzero(m[::4, ::4])
    if len(ys) == 0: return a
    cy, cx = ys.mean(), xs.mean(); k = np.argmin((ys-cy)**2 + (xs-cx)**2); lib = np.zeros_like(pm); lib[ys[k], xs[k]] = True
    for _ in range(400):
        p = np.pad(lib, 1); n = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | lib) & pm
        if (n == lib).all(): break
        lib = n
    gros = np.kron(lib, np.ones((4, 4), bool))[:m.shape[0], :m.shape[1]]; gros = np.pad(gros, ((0, m.shape[0]-gros.shape[0]), (0, m.shape[1]-gros.shape[1])))
    o = a.copy(); o[..., 3] = m & dilater(gros, 6); return o
def decoupe(fichier, table, cle=cle_magenta):
    im = cle(lire(os.path.join(S, fichier)))
    for id_, (x0, x1, y0, y1, w) in table.items(): finir(plus_gros(im[y0:y1, x0:x1].copy()), id_, w, [], (x0, y0))
decoupe('meshy-tresors-magenta.png', {'coffre-ferme': (40, 320, 75, 335, 28), 'coffre-or': (370, 660, 30, 350, 32), 'sac-cuir': (735, 965, 80, 330, 20), 'cristaux-bleus': (35, 335, 365, 655, 32),
    'fiole-etoiles': (410, 595, 375, 645, 13), 'dague-runes': (645, 995, 375, 650, 24), 'pendentif-colibri': (75, 280, 670, 930, 15), 'pieces-cuivre': (360, 630, 725, 945, 22), 'cle-argent': (725, 975, 665, 965, 15)})
decoupe('meshy-cavernes-magenta.png', {'mare-verte': (40, 440, 25, 425, 64), 'campement': (485, 975, 35, 435, 92), 'squelette-allonge': (35, 555, 455, 670, 70), 'squelette-assis': (570, 950, 435, 720, 44),
    'sacoche': (50, 455, 710, 965, 28), 'flaque-acide': (505, 965, 765, 985, 50)})
decoupe('meshy-passages-mine-magenta.png', {'rail-pose': (100, 255, 30, 345, 20), 'rail-buttoir': (410, 615, 45, 340, 26), 'rail-bifurcation': (700, 985, 45, 340, 50), 'gouffre': (30, 310, 365, 660, 54),
    'pont-h': (360, 660, 420, 605, 52), 'pont-v': (770, 910, 360, 655, 26), 'echelle-trou': (30, 315, 685, 955, 42), 'poutres-cassees': (370, 660, 715, 945, 40), 'caisse-croix': (760, 920, 740, 920, 24)})
decoupe('meshy-plantes-lumineuses-magenta.png', {'champignons-verts': (25, 260, 30, 360, 38), 'lampadaire-champi': (290, 455, 25, 370, 24), 'clochettes-bleues': (465, 685, 35, 360, 30), 'fougere-lumineuse': (700, 1010, 25, 370, 46),
    'lianes-lumineuses': (55, 300, 380, 725, 38), 'plante-carnivore': (350, 625, 360, 715, 36), 'spirale-spores': (665, 955, 385, 670, 44), 'potager-myco': (15, 380, 750, 1005, 58),
    'panier-champis': (415, 645, 720, 970, 22), 'puits-champi': (690, 1005, 655, 990, 50)})
decoupe('meshy-maisons-champignons-magenta.png', {'champi-orange': (65, 540, 20, 480, 92), 'champi-haute': (635, 900, 20, 570, 56), 'champi-rouge': (1005, 1470, 25, 485, 92), 'champi-brune': (245, 645, 440, 840, 78), 'champi-bleue': (855, 1270, 485, 820, 78)})
decoupe('meshy-parois-pieces-magenta.png', {'tunnel-roche': (110, 485, 440, 770, 72), 'escalier-roche-haut': (575, 925, 440, 795, 70), 'escalier-roche-bas': (1005, 1425, 460, 795, 80)})
# myconides : deux personnages (grand rouge, petit orange), six poses chacun, fond vert
mc = cle_vert(lire(os.path.join(S, 'myconides-poses-vert.png'))); mc = sans_rose(mc) if False else mc
POSES = ['neutre', 'parle', 'supplie', 'triste', 'intimide', 'serein']
for ri, quoi in enumerate(['rouge', 'orange']):
    for ci, pose in enumerate(POSES):
        cel = mc[ri*432:(ri+1)*432, ci*256:(ci+1)*256].copy()
        if pose == 'neutre': finir(cel, f'myconide-{quoi}', 34 if quoi == 'rouge' else 26, [], (ci*256, ri*432))
        a_, _ = rogner(cel, .5); r_ = reduire(a_, max(1, round(a_.shape[1]*.62)), max(1, round(a_.shape[0]*.62))); r_[..., 3] = np.clip((r_[..., 3]-.15)/.7, 0, 1)
        os.makedirs(os.path.join(R, 'emotions'), exist_ok=True); ecrire(np.pad(r_, ((3, 3), (3, 3), (0, 0))), os.path.join(R, 'emotions', f'myconide-{quoi}-{pose}.webp'), 'WEBP')
    json.dump(POSES, open(os.path.join(R, 'emotions', f'myconide-{quoi}-liste.json'), 'w'))
# grand escalier : écran de transition (descente vers la lueur verte)
es = cle_magenta(lire(os.path.join(S, 'meshy-escalier-long-magenta.png')), True); finir(es, 'escalier-long', 120, [], (0, 0))
# écran de descente : le grand escalier vers la lueur verte, au centre d'un fond sombre
esc = cle_magenta(lire(os.path.join(S, 'meshy-escalier-long-magenta.png')), True); esc, _ = rogner(esc, .5); eh = 648; ew = round(esc.shape[1]*eh/esc.shape[0]); er_ = reduire(esc, ew, eh)
bg = np.zeros((648, 1152, 4), np.float32); yy, xx = np.mgrid[0:648, 0:1152]; v = np.clip(1 - np.hypot((xx-576)/700, (yy-240)/500), 0, 1)[..., None]
bg[..., :3] = np.array([.02, .05, .045], np.float32)*(1-v) + np.array([.07, .20, .16], np.float32)*v; bg[..., 3] = 1
x0 = (1152-ew)//2; a_ = er_[..., 3:4]; bg[:, x0:x0+ew, :3] = bg[:, x0:x0+ew, :3]*(1-a_) + er_[..., :3]*a_
ecrire(bg, os.path.join(OUT, 'fond-escalier.webp'), 'WEBP'); meta['fonds']['escalier'] = {'image': 'papier/fond-escalier.webp', 'w': 1152, 'h': 648, 'k': 3}
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fabriquer_ch2.py'), encoding='utf-8').read())   # chapitre 2 : palais, brumes féeriques
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fabriquer_ch3.py'), encoding='utf-8').read())   # chapitre 3 : bureau, Colisée, labyrinthe des miroirs, toit (sans Blender : python3 scripts/monde2d/lancer_ch3.py)
# --- intérieur de la taverne (une seule image large : sol de marche devant, comptoir/cheminée/escalier derrière)
it = lire(os.path.join(S, 'meshy-taverne-interieur-papier.png')); it[..., 3] = 1
ecrire(it, os.path.join(OUT, 'taverne-interieur.webp'), 'WEBP'); meta['salle'] = {'image': 'papier/taverne-interieur.webp', 'w': it.shape[1], 'h': it.shape[0], 'k': K}
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w'), indent=1); print('PAPIER OK', list(meta['pieces']))
