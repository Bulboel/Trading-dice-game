#!/usr/bin/env python3
"""Planche de contrôle du détourage des personnages fixes : héros, avant, après, sur herbe claire (haut) et sol sombre (bas), agrandis.
python3 -I scripts/monde2d/planche_detourage.py DOSSIER_AVANT sortie.png id1 id2 ...   (les anciennes images sont à 4 pixels par unité, les nouvelles à leur k)"""
import sys, os, json
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'monde2d')
avant, sortie, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
meta = json.load(open(R + '/sprites.json'))
def monde(chemin, k):
    im = Image.open(chemin).convert('RGBA'); f = 6 / k
    return im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS) if abs(f - 1) > .01 else im   # tout à 6 pixels par unité, comme les héros
kala = meta['persos']['kala']; cw, ch = kala['bw'], kala['bh']
hero = Image.open(R + '/papier/perso-kala.webp').convert('RGBA').crop((cw, 0, 2 * cw, ch))
cols = [('héros', hero)]
for i in ids: cols += [(i + ' avant', monde(os.path.join(avant, i + '.webp'), 4)), (i + ' après', monde(R + '/papier/' + i + '.webp', meta['pieces'][i].get('k', 4)))]
fonds = [(150, 205, 95), (34, 42, 38)]; Z = int(os.environ.get('Z', 3)); cell = max(im.width for _, im in cols) + 12; hm = max(im.height for _, im in cols) + 24
W = cell * len(cols); out = Image.new('RGB', (W * Z, hm * Z * 2), (255, 255, 255))
for fi, c in enumerate(fonds):
    band = Image.new('RGB', (W, hm), c); d = ImageDraw.Draw(band)
    for i, (nom, im) in enumerate(cols):
        band.paste(im, (i * cell + (cell - im.width) // 2, hm - 8 - im.height), im)
        d.text((i * cell + 3, 2), nom[:22], fill=(255, 255, 255) if fi else (30, 30, 30))
    out.paste(band.resize((W * Z, hm * Z), Image.NEAREST), (0, fi * hm * Z))
out.save(sortie); print(out.size)
