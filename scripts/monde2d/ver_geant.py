# Chapitre II, partie 7 : le ver géant (image fournie par Jo, fond magenta) -> papier/ver-geant.webp + pièce dans sprites.json
# python3 scripts/monde2d/ver_geant.py
import json, os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d'); K = 4; BORD = 8; LARGEUR = 46
a = np.asarray(Image.open(os.path.join(R, 'sources', 'palais', 'ver-geant.png')).convert('RGB'), np.float32) / 255
d = np.sqrt((1 - a[..., 0]) ** 2 + a[..., 1] ** 2 + (1 - a[..., 2]) ** 2)
cand = d < .5; libre = np.zeros_like(cand); libre[0, :] = cand[0, :]; libre[-1, :] = cand[-1, :]; libre[:, 0] = cand[:, 0]; libre[:, -1] = cand[:, -1]
for _ in range(1500):   # le magenta relié aux bords seulement
    p = np.pad(libre, 1); n = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | libre) & cand
    if (n == libre).all(): break
    libre = n
masque = ~(libre | (d < .2))
ys, xs = np.where(masque); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
rgba = np.dstack([a, masque.astype(np.float32)])[y0:y1, x0:x1]
w = LARGEUR * K; h = max(1, round(w * rgba.shape[0] / rgba.shape[1]))
im = Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS)
arr = np.asarray(im).copy(); arr[..., 3] = np.where(arr[..., 3] > 127, 255, 0)
arr = np.pad(arr, ((BORD, BORD), (BORD, BORD), (0, 0)))
Image.fromarray(arr, 'RGBA').save(os.path.join(R, 'papier', 'ver-geant.webp'), 'WEBP', quality=90)
meta = json.load(open(os.path.join(R, 'sprites.json'))); meta['pieces']['ver-geant'] = {'bw': arr.shape[1], 'bh': arr.shape[0], 'bord': BORD, 'lueurs': []}
# grande mare : la mare de la caverne agrandie, assez large pour que le ver en sorte
mv = Image.open(os.path.join(R, 'papier', 'mare-verte.webp')).convert('RGBA'); mv = mv.resize((round(mv.width * 2.4), round(mv.height * 2.0)), Image.LANCZOS)
mv.save(os.path.join(R, 'papier', 'mare-large.webp'), 'WEBP', quality=90); meta['pieces']['mare-large'] = {'bw': mv.width, 'bh': mv.height, 'bord': BORD, 'lueurs': []}
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w'), indent=1); print('VER OK', arr.shape)
