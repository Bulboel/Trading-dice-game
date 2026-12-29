# Redessine le grand escalier du bas des abords du palais (fond-palais-abords.webp) : vraies marches de pierre en papier découpé
# (contremarches, tapis bleu et or, murets sculptés, bornes), au lieu du dégradé gris de fabriquer_ch2.py.
# À lancer APRÈS fabriquer_ch2.py : python3 scripts/monde2d/palais_escalier.py
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
F = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d', 'papier', 'fond-palais-abords.webp')
src = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d', 'sources', 'palais', 'fond-palais-abords-avant-escalier.png')
im = Image.open(F).convert('RGB'); PW, PH = im.size
if PH != 2240: raise SystemExit('déjà raccourci ou image inattendue : relancer fabriquer_ch2.py d\'abord')
# la place d'origine sans l'escalier : on repeint d'abord la zone avec les dalles juste au-dessus
x0, x1, y0 = 560, 976, 1880            # cadre extérieur (muret compris)
dalle = im.crop((x0 - 20, 1470, x1 + 20, 1470 + (PH - y0)))
im.paste(dalle, (x0 - 20, y0))
im = im.convert('RGBA')
# ombre portée du cadre sur la place
ombre = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ombre); d.rounded_rectangle([x0 + 8, y0 + 10, x1 + 8, PH + 40], 22, fill=(40, 40, 50, 120))
im = Image.alpha_composite(im, ombre.filter(ImageFilter.GaussianBlur(10)))
d = ImageDraw.Draw(im)
CR, CR2, GR = (226, 221, 205), (196, 190, 172), (164, 160, 150)
# muret de pierre en cadre, bords clairs
d.rounded_rectangle([x0, y0, x1, PH + 30], 20, fill=CR, outline=(246, 243, 232), width=4)
# fosse de l'escalier
ix0, ix1, iy0 = x0 + 70, x1 - 70, y0 + 52
d.rectangle([ix0, iy0, ix1, PH], fill=(120, 116, 108))
n = 6; h = (PH - iy0) / n
rng = np.random.RandomState(4)
for k in range(n):
    ya = int(iy0 + k * h); yt = int(ya + h * .56); yb = int(ya + h)
    f = 1 - .05 * k
    tread = tuple(int(c * f) for c in (238, 232, 214)); riser = tuple(int(c * f) for c in (196, 186, 160))
    d.rectangle([ix0, ya, ix1, yt], fill=tread); d.rectangle([ix0, yt, ix1, yb], fill=riser)
    d.line([ix0, ya, ix1, ya], fill=tuple(min(255, int(c * f + 14)) for c in (240, 236, 224)), width=3)   # arête éclairée
    d.line([ix0, yt, ix1, yt], fill=tuple(int(c * f) for c in (150, 140, 118)), width=3)
    for j in range(8):   # ombre qui s'étire sous l'arête de la marche
        d.line([ix0, yt + 3 + j * 3, ix1, yt + 3 + j * 3], fill=(120, 108, 90, 0) if False else tuple(int(c * f * (.95 - .03 * j)) for c in (196, 186, 160)), width=3)
    for xs in range(ix0 + 40, ix1, 90):   # fissures de pierre
        d.line([xs, ya + 8, xs + 14, yt - 6], fill=tuple(int(c * f) for c in (200, 194, 176)), width=2)
# tapis bleu bordé d'or, qui plonge avec les marches
cx0, cx1 = (x0 + x1) // 2 - 62, (x0 + x1) // 2 + 62
for k in range(n):
    ya = int(iy0 + k * h); yt = int(ya + h * .56); yb = int(ya + h); f = 1 - .05 * k
    for (a, b, base) in ((ya, yt, (44, 86, 160)), (yt, yb, (30, 60, 118))):
        d.rectangle([cx0, a, cx1, b], fill=tuple(int(c * f) for c in base))
    d.rectangle([cx0, ya, cx0 + 8, yb], fill=tuple(int(c * f) for c in (222, 178, 60))); d.rectangle([cx1 - 8, ya, cx1, yb], fill=tuple(int(c * f) for c in (222, 178, 60)))
# fondu vers le bas : on descend dans l'ombre
nuit = Image.new('RGBA', im.size, (0, 0, 0, 0)); dn = ImageDraw.Draw(nuit)
for y in range(iy0, PH):
    t = (y - iy0) / (PH - iy0); dn.line([ix0, y, ix1, y], fill=(20, 24, 40, int(95 * t ** 1.8)))
im = Image.alpha_composite(im, nuit); d = ImageDraw.Draw(im)
# murets latéraux : panneau en creux et chapeau de pierre
for xa, xb in ((x0 + 8, ix0 - 8), (ix1 + 8, x1 - 8)):
    d.rounded_rectangle([xa + 6, iy0 + 18, xb - 6, PH - 20], 10, fill=CR2, outline=(150, 146, 132), width=3)
    d.rounded_rectangle([xa + 16, iy0 + 40, xb - 16, PH - 44], 8, outline=(240, 236, 224), width=3)
    d.ellipse([(xa + xb) // 2 - 7, iy0 + 120, (xa + xb) // 2 + 7, iy0 + 134], fill=(222, 178, 60))
# bornes d'angle en haut (pierre et fleur de lys dorée)
for bx in (x0 - 8, x1 - 46):
    d.rounded_rectangle([bx, y0 - 34, bx + 54, y0 + 40], 8, fill=(238, 233, 218), outline=(150, 146, 132), width=3)
    d.rectangle([bx + 8, y0 - 24, bx + 46, y0 - 14], fill=(246, 243, 232))
    d.polygon([(bx + 27, y0 - 12), (bx + 15, y0 + 14), (bx + 27, y0 + 6), (bx + 39, y0 + 14)], fill=(222, 178, 60))
im = im.convert('RGB')
# place raccourcie : on retire 7 bandes de dalles au milieu (de 1042 à 1666) pour rapprocher l'escalier de la façade
im = Image.fromarray(np.concatenate([np.asarray(im)[:1042], np.asarray(im)[1666:]]))
im.save(F, 'WEBP', quality=88)
import json
SP = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d', 'sprites.json'); j = json.load(open(SP)); j['fonds']['palais-abords']['h'] = im.size[1]; json.dump(j, open(SP, 'w'), ensure_ascii=False)
print('escalier du palais redessiné')
