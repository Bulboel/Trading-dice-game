# Découpe les planches d'expressions d'Éberien en portraits de dialogue, TOUS À LA MÊME ÉCHELLE.
# blender -b -P emotions.py
import bpy, os, sys, json
import numpy as np
sys.argv = [sys.argv[0], '--', 'x', 'y', 'z']
src = open(os.path.join(os.path.dirname(__file__), 'stylise.py'), encoding='utf8').read()
exec(src[:src.index('# ---------- construction')])           # outils d'image (lire, ecrire, reduire, dilater…)
exec(src[src.index('def detourer'):src.index('def feuille_dessin')])
R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources')
os.makedirs(os.path.join(R, 'emotions'), exist_ok=True)
ECH = 0.62          # échelle commune des planches 1536 px (un mage debout ≈ 420 px de haut)
ECH_FURIEUX = ECH * 0.46   # la pose « furieux » est fournie ~2,2 fois plus grande : on la ramène à la même taille
noms = []
def sortir(nom, a, ech=ECH):
    a, _ = rogner(a, .5); w = max(1, round(a.shape[1]*ech)); h = max(1, round(a.shape[0]*ech))
    r = reduire(a, w, h); r[..., 3] = np.clip((r[..., 3]-.15)/.7, 0, 1)
    ecrire(np.pad(r, ((3, 3), (3, 3), (0, 0))), os.path.join(R, 'emotions', f'eberien-{nom}.webp'), 'WEBP'); noms.append(nom)
def fermer(a, r=5):
    m = a[..., 3] > .5; m = dilater(eroder(m, 1), 1); m = eroder(dilater(m, r), r); a = a.copy(); a[..., 3] = m; return a
# planche 1 : déjà détourée
a = fermer(lire(os.path.join(S, 'eberien-emotions-1.png')))
for nom, (x0, x1) in zip(['joyeux', 'fier', 'colere', 'degout'], [(20, 402), (402, 775), (775, 1140), (1140, 1530)]):
    sortir(nom, a[:, x0:x1].copy())
# planche 2 : fond noir
b = detourer(lire(os.path.join(S, 'eberien-emotions-2.png')), np.ones((864, 1536, 4), np.float32))
sortir('triste', b[:, 15:335].copy()); sortir('peur', b[:, 335:705].copy())
c3 = b[:, 705:1090].copy(); c3[480:, 305:] = 0; sortir('etourdi', c3)
c4 = np.zeros_like(b[:, 1010:1520]); c4[480:] = b[480:, 1010:1520]; c4[480:690, :50] = 0; sortir('endormi', c4)
# planche 3 : fond vert vif -> transparent, sans liseré vert
v = lire(os.path.join(S, 'eberien-emotions-3-vert.png'))
g = v[..., 1] - np.maximum(v[..., 0], v[..., 2])
v[..., 3] = np.clip(1 - (g - 0.12) / 0.25, 0, 1)
v[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2]))          # retire la teinte verte qui reste sur les bords
m = v[..., 3] > .5; m = dilater(eroder(m, 1), 1); m = eroder(dilater(m, 3), 3); v[..., 3] = np.where(m, v[..., 3], 0)
occ = (v[..., 3] > .5).sum(0); coupes = [0]
for c in (384, 768, 1152):
    f = slice(c-45, c+45); coupes.append(c-45 + int(np.argmin(occ[f])))
coupes.append(1536)
for nom, x0, x1 in zip(['neutre', 'parle', 'reflechit', 'surpris'], coupes[:-1], coupes[1:]): sortir(nom, v[:, x0:x1].copy())
# pose « furieux » : image seule déjà détourée
f = lire(os.path.join(S, 'eberien-furieux-decoupe.png')); f = fermer(f, 3); sortir('furieux', f, ECH_FURIEUX)
json.dump(noms, open(os.path.join(R, 'emotions', 'liste.json'), 'w'))
print('EMOTIONS', noms, coupes)
