# Vide les « trous » cyan restés dans le feuillage de l'arbre lumineux et au centre de l'anneau de champignons
# (fond cyan enfermé que la clé de fabriquer_ch2.py n'atteint pas). À lancer après fabriquer_ch2.py : python3 scripts/monde2d/trous_cyan.py
import os, numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d', 'papier')
for nom in ('arbre-lumieres', 'anneau-champis', 'arbre-cristal'):
    f = os.path.join(D, nom + '.webp'); im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32) / 255
    r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
    cyan = (a > .5) & (r < .45) & (g > .7) & (b > .7) & (g - r > .35)
    trou = cyan   # aucun autre cyan franc dans ces deux images : on vide tout
    def dil(m, k):
        for _ in range(k): p = np.pad(m, 1); m = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | m
        return m
    bord = dil(trou, 3) & (a > .5) & (g - r > .12) & (b - r > .12) & (g > .45)   # frange teintée de cyan autour du trou
    out = im.copy(); out[..., 3] = np.where(trou | bord, 0, a)
    Image.fromarray((out * 255).astype(np.uint8), 'RGBA').save(f, 'WEBP', quality=90, method=6)
    print(nom, int(trou.sum()), 'px vidés,', int(bord.sum()), 'de frange')

# fragments d'objets voisins restés dans la découpe : on ne garde que le plus gros morceau (rattaché à 6 px près)
from collections import deque
for nom in ('hobbit-rose', 'hobbit-vert', 'tour-guilde'):
    f = os.path.join(D, nom + '.webp'); im = np.asarray(Image.open(f).convert('RGBA')).copy(); m = im[..., 3] > 20
    g = m
    for _ in range(6): p = np.pad(g, 1); g = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | g
    lab = np.zeros(g.shape, np.int32); n = 0; tailles = {}
    for y, x in zip(*np.nonzero(g)):
        if lab[y, x]: continue
        n += 1; q = deque([(y, x)]); lab[y, x] = n; c = 0
        while q:
            cy, cx = q.popleft(); c += 1
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < g.shape[0] and 0 <= nx < g.shape[1] and g[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; q.append((ny, nx))
        tailles[n] = c
    gros = max(tailles, key=tailles.get); im[(lab != gros), 3] = 0
    Image.fromarray(im, 'RGBA').save(f, 'WEBP', quality=90, method=6); print(nom, 'morceaux :', len(tailles), '→ 1')
