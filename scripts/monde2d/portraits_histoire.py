"""Portraits de dialogue des personnages de l'histoire qui n'ont pas de planche d'expressions 2D complète.
Sources : /mnt/project-files/monde2d/references/ (images sur fond blanc du fil des décors) et assets/story, assets/characters.
Sortie : assets/monde2d/emotions/<id>-<pose>.webp + <id>-liste.json (utilisés par monde2d.js : DIALOGUE / emotions).
Usage : python3 scripts/monde2d/portraits_histoire.py   (PIL + numpy)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REF = '/mnt/project-files/monde2d/references/'
OUT = os.path.join(RACINE, 'assets/monde2d/emotions/')

def detourer(im):
    """Fond blanc relié aux bords -> transparent (remplissage par tolérance), bord adouci."""
    im = im.convert('RGB'); w, h = im.size; m = im.copy()
    bord = [(x, 0) for x in range(0, w, 3)] + [(x, h - 1) for x in range(0, w, 3)] + [(0, y) for y in range(0, h, 3)] + [(w - 1, y) for y in range(0, h, 3)]
    for pt in bord:
        if sum(m.getpixel(pt)) > 700: ImageDraw.floodfill(m, pt, (255, 0, 255), thresh=34)
    a = np.array(m); fond = (a[..., 0] == 255) & (a[..., 1] == 0) & (a[..., 2] == 255)
    al = Image.fromarray(np.where(fond, 0, 255).astype('uint8'))
    al = al.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = im.convert('RGBA'); out.putalpha(al); return out

def rogner(im, hauteur):
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); im = im.crop(bb)
    return im.resize((max(1, round(im.width * hauteur / im.height)), hauteur), Image.LANCZOS)

def sauver(id, pose, im, hauteur):
    rogner(im, hauteur).save(f'{OUT}{id}-{pose}.webp', 'WEBP', quality=88, method=6)

def liste(id, poses):
    json.dump(poses, open(f'{OUT}{id}-liste.json', 'w'), ensure_ascii=False)

def planche(fichier, id, poses, hauteur):
    im = Image.open(REF + fichier); n = len(poses); cw = im.width / n
    for i, p in enumerate(poses):
        sauver(id, p, detourer(im.crop((round(i * cw), 0, round((i + 1) * cw), im.height))), hauteur)
    liste(id, poses)

def unique(src, id, pose, hauteur, blanc=True):
    im = Image.open(src); im = detourer(im) if blanc else im.convert('RGBA'); sauver(id, pose, im, hauteur); liste(id, [pose])

planche('caleizis-chibi-emotions-blanc.png', 'caleizis', ['parle', 'neutre', 'furieux', 'triste', 'surpris'], 470)
planche('messire-balai-chibi-emotions-blanc.png', 'balai', ['joyeux', 'peur', 'parle', 'surpris'], 560)
unique(REF + 'vieux-fermier-ref-blanc.png', 'fermier', 'neutre', 400)
unique(REF + 'gardienne-du-lac-ref-blanc.png', 'gardienne', 'neutre', 480)
S = os.path.join(RACINE, 'assets/story/'); C = os.path.join(RACINE, 'assets/characters/')
for id, f in [('ven', 'ven-chibi'), ('jordan', 'jordan-chibi'), ('frolgor', 'frolgor-chibi'), ('maebril', 'maebril-story-chibi'), ('georges', 'georges-chibi'), ('soryan', 'soryan-chibi'), ('zackarie', 'zackarie-chibi-v2'), ('sameron', 'sameron-chibi-v2'), ('velmarys', 'velmarys-chibi')]: unique(S + f + '.webp', id, 'neutre', 420, False)
unique(S + 'dede-neutral-chibi-v2.webp', 'dede', 'neutre', 420, False); unique(S + 'dede-happy-chibi-v2.webp', 'dede', 'joyeux', 420, False); liste('dede', ['neutre', 'joyeux'])
for id, f in [('araignee', 'araignee'), ('loup', 'loup'), ('fantome', 'guerrier-fantome')]: unique(C + f + '-512.webp', id, 'neutre', 400, False)
print('ok')
