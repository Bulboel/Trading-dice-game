# Chapitre II, partie 7 : roche vert-gris des cavernes profondes, déduite de la roche de la grotte (même relief, autre teinte)
# python3 scripts/monde2d/caverne_roche.py
import json, os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d'); P = os.path.join(R, 'papier')
meta = json.load(open(os.path.join(R, 'sprites.json')))
def teinter(src, dst, cible, gain=1.0):
    a = np.asarray(Image.open(os.path.join(P, src)).convert('RGBA'), np.float32) / 255
    lum = a[..., :3].mean(-1, keepdims=True); o = a.copy(); o[..., :3] = np.clip(lum * np.array(cible, np.float32) * gain, 0, 1)
    Image.fromarray((o * 255).astype(np.uint8), 'RGBA').save(os.path.join(P, dst), 'WEBP', quality=88)
teinter('roche-dessus-grotte.webp', 'roche-dessus-caverne.webp', (.58, .66, .50), 1.5)   # le dessus de la grotte est déjà sombre : on compense
teinter('roche-face-grotte.webp', 'roche-face-caverne.webp', (.76, .84, .66), 1.5)
teinter('plancher-grotte.webp', 'plancher-caverne.webp', (.80, .90, .72), 1.0)
meta['sol'].update(dessus_caverne='papier/roche-dessus-caverne.webp', face_caverne='papier/roche-face-caverne.webp', plancher_caverne='papier/plancher-caverne.webp')
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w'), indent=1); print('CAVERNE OK')
