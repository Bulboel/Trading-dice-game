#!/usr/bin/env python3
"""v603 — personnages fixes des chapitres I à III (chibis de assets/story/), détourés avec le script commun detourer_pnj.py
(même bord que les héros). Ajoute les pièces `pnj-*` à sprites.json et à papier/. Sans Blender : python3 -I scripts/monde2d/pnj_ch1_3.py"""
import sys, os, json
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import numpy as np, detourer_pnj
R = os.path.join(ICI, '..', '..', 'assets', 'monde2d'); S = os.path.join(ICI, '..', '..', 'assets', 'story')
meta = json.load(open(os.path.join(R, 'sprites.json')))
PNJ = [('pnj-pennedra', 'pennedra-chibi.webp', 50), ('pnj-frolgor', 'frolgor-chibi.webp', 44), ('pnj-ven', 'ven-chibi.webp', 50),
       ('pnj-nahakin', 'nahakin-chibi-v2.webp', 54), ('pnj-sameron', 'sameron-chibi-v2.webp', 50), ('pnj-soryan', 'soryan-chibi.webp', 52),
       ('pnj-zackarie', 'zackarie-chibi-v2.webp', 50)]
for id_, f, h in PNJ:
    im = Image.open(os.path.join(S, f)).convert('RGBA'); r, m = detourer_pnj.sprite_pnj(im, h)
    Image.fromarray((np.clip(r, 0, 1) * 255 + .5).astype('uint8'), 'RGBA').save(os.path.join(R, 'papier', id_ + '.webp'), 'WEBP', quality=88, method=6); meta['pieces'][id_] = m
    print(id_, m)
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w'), separators=(',', ':'))
