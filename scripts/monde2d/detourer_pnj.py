#!/usr/bin/env python3
"""Détourage commun des personnages fixes et des animaux du monde 2D (même rendu que les héros).

Pourquoi : les chibis de assets/story/ et les planches de Jo portent déjà un liseré blanc de « sticker ». L'ancienne méthode ajoutait un second
liseré blanc par-dessus, avec un seuil dur (alpha 0/1) et une réduction à 4 pixels par unité : contour épais, crénelé, irrégulier.
Ici : 1) on retire le blanc d'origine, de l'extérieur vers l'intérieur (trous entre les bras, les jambes, les cheveux compris) ;
2) on réduit depuis la source la plus grande, par moyenne de surface ; 3) on pose le liseré des héros (outils.papier : crème, bord doux,
feutre sombre à l'intérieur), à 6 pixels par unité comme eux, avec le même relevé de couleur final.

L'intérieur du personnage n'est jamais retouché (ni lissage « peinture », ni saturation, ni palette) : seul le bord change.
Utilisation :  from detourer_pnj import sprite_pnj
    r, meta = sprite_pnj(image_PIL, hauteur_en_unites)   # -> RGBA float32 (liseré compris) à écrire en WEBP ; meta : {'bw','bh','bord','k','lueurs','perso'} à mettre dans sprites.json (pieces)
    options : trous=False pour garder les petits blancs près du bord ; peler=0 si la source n'a PAS de blanc d'origine (planches magenta, chevaux, harpe) ou si le personnage est blanc ou clair (licornes, Bosco, fantômes) ; largeur=... au lieu de hauteur.
    Ne garde que la plus grande forme (nettoyer_alpha(part=.3)) : pour une forme détachée voulue, passer part plus petit.
En ligne de commande : python3 -I scripts/monde2d/detourer_pnj.py source.png sortie.webp hauteur [peler]"""
import sys, os, types
import numpy as np
from PIL import Image
if 'bpy' not in sys.modules: sys.modules['bpy'] = types.ModuleType('bpy')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outils
from outils import dilater, eroder, papier

K_PNJ, BORD_PNJ = 6, 2      # comme les héros (persos.py : k 6, bd 2)

def fond_blanc_en_transparent(a):
    """Image sans transparence (fond blanc) : le fond relié aux bords devient transparent."""
    if (a[..., 3] < .98).mean() > .02: return a
    blanc = (a[..., :3].min(-1) > .93) & ((a[..., :3].max(-1) - a[..., :3].min(-1)) < .08)
    dehors = np.zeros(blanc.shape, bool); dehors[0], dehors[-1], dehors[:, 0], dehors[:, -1] = blanc[0], blanc[-1], blanc[:, 0], blanc[:, -1]
    while True:
        n = dilater(dehors, 1) & blanc
        if (n == dehors).all(): break
        dehors = n
    a = a.copy(); a[dehors, 3] = 0; return a

def peler_blanc(a, passes):
    """Retire le liseré blanc d'origine : pixels blancs ou presque, en contact avec le transparent, couche par couche (au plus `passes`)."""
    a = a.copy(); rgb = a[..., :3]
    blancheur = (rgb.min(-1) > .88) & ((rgb.max(-1) - rgb.min(-1)) < .10)   # blanc franc seulement : jamais une peau claire ni une fourrure crème
    for _ in range(passes):
        plein = a[..., 3] > .5; bord = plein & dilater(~plein, 1) & blancheur
        if not bord.any(): break
        a[bord, 3] = 0
    return a

def percer_trous(a, profondeur=.018, aire=.02):
    """Poches de blanc franc enfermées près du bord (entre un bras et le corps, entre des mèches, entre des plumes) : le fond blanc de la source y est resté.
    On ne retire que les petits blancs purs dont un pixel est à moins de `profondeur` x hauteur du vide, et dont l'aire est < `aire` du sprite :
    le blanc des yeux, des cols, de la fourrure ou des chemises, plus profond ou plus grand, est gardé."""
    rgb = a[..., :3]; plein = a[..., 3] > .5; blanc = plein & (rgb.min(-1) > .93) & ((rgb.max(-1) - rgb.min(-1)) < .05)
    if not blanc.any(): return a
    H, W = plein.shape; pres = dilater(~plein, max(2, round(profondeur * H)))
    pas = 2; b = blanc[::pas, ::pas]; lab = np.zeros(b.shape, np.int32); n = 0; aires = [0]; touche = [False]
    pr = pres[::pas, ::pas]
    for y, x in zip(*np.nonzero(b)):
        if lab[y, x]: continue
        n += 1; pile = [(y, x)]; lab[y, x] = n; s = 0; t = False
        while pile:
            cy, cx = pile.pop(); s += 1; t = t or pr[cy, cx]
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < b.shape[0] and 0 <= nx < b.shape[1] and b[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; pile.append((ny, nx))
        aires.append(s); touche.append(t)
    total = plein[::pas, ::pas].sum(); out = a.copy()
    for i in range(1, n + 1):
        if touche[i] and aires[i] < aire * total:
            m = np.kron(lab == i, np.ones((pas, pas), bool))[:H, :W]; m = np.pad(m, ((0, H - m.shape[0]), (0, W - m.shape[1]))); out[dilater(m, 1) & blanc | m, 3] = 0
    return out

def ouvrir(a, r=1):
    """Ouverture de l'alpha : supprime les traits et points d'un ou deux pixels (filets du fond, poussières), sans toucher au personnage."""
    m = a[..., 3] > .5; o = dilater(eroder(m, r), r) & m; a = a.copy(); a[..., 3] = np.where(o, a[..., 3], 0); return a

def nettoyer_alpha(a, part=.3):
    """Garde les morceaux d'au moins `part` du plus grand (retire miettes, étoiles, restes de poses voisines)."""
    pm = a[::3, ::3, 3] > .4; pm = dilater(pm, 1); lab = np.zeros(pm.shape, np.int32); n = 0; aires = [0]
    for y, x in zip(*np.nonzero(pm)):
        if lab[y, x]: continue
        n += 1; pile = [(y, x)]; lab[y, x] = n; s = 0
        while pile:
            cy, cx = pile.pop(); s += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < pm.shape[0] and 0 <= nx < pm.shape[1] and pm[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; pile.append((ny, nx))
        aires.append(s)
    garde = np.isin(lab, [i for i in range(1, n + 1) if aires[i] >= part * max(aires)])
    garde = np.kron(garde, np.ones((3, 3), bool))[:a.shape[0], :a.shape[1]]; garde = np.pad(garde, ((0, a.shape[0] - garde.shape[0]), (0, a.shape[1] - garde.shape[1])))
    garde = dilater(garde, 3); a = a.copy(); a[..., 3] *= garde; return a

def rogner(a, seuil=.4):
    m = a[..., 3] > seuil; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]; return a[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]

def liserer(r, bord):
    """Pose le liseré de papier des héros (crème, arête ombrée, bord doux) autour d'un sprite déjà réduit. Les couleurs du sprite ne sont pas modifiées."""
    p = bord + 3; r = np.pad(r, ((p, p), (p, p), (0, 0))); H, W = r.shape[:2]
    al = r[..., 3]; m = al > .5; pm = dilater(m, bord)
    creme = np.array([1.0, .972, .90], np.float32); out = np.zeros((H, W, 4), np.float32)
    out[..., :3] = creme
    ra = np.clip(al, 0, 1)[..., None]; out[..., :3] = creme * (1 - ra) + r[..., :3] * ra      # bord du sprite fondu sur le crème, pas de frange sombre ni claire
    ext = pm & ~eroder(pm, 2); out[ext, :3] = out[ext, :3] * np.array([.80, .74, .66], np.float32)
    g = (np.random.default_rng(7).random((H, W)) - .5) * .035; out[pm, :3] = np.clip(out[pm, :3] + g[pm][:, None], 0, 1)
    f = pm.astype(np.float32); sm = sum(np.roll(np.roll(f, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)) / 9
    out[..., 3] = np.where(pm, 1.0, np.clip(sm * 1.6, 0, 1))
    fond = ~pm & (out[..., 3] > 0); out[fond, :3] = creme * .8
    ligne = m & ~eroder(m, 1); out[ligne, :3] = out[ligne, :3] * .6                     # fin trait de feutre au bord intérieur, plus léger que sur les héros (les chibis ont déjà le leur)
    return out

def sprite_pnj(im, hauteur, k=K_PNJ, bord=BORD_PNJ, largeur=None, peler=None, trous=True):
    """im : image PIL (RGBA ou fond blanc) ; hauteur (ou largeur) en unités du monde. Retourne (tableau RGBA, meta)."""
    a = np.asarray(im.convert('RGBA'), np.float32) / 255
    a = fond_blanc_en_transparent(a); a = ouvrir(a, max(1, round(a.shape[0] / 440 * 1.5))); a = nettoyer_alpha(a); a = rogner(a)
    p = peler if peler is not None else max(3, round(a.shape[0] / 440 * 14))      # épaisseur du blanc d'origine, proportionnelle à la taille de la source
    a = peler_blanc(a, p)
    if trous and p > 0: a = percer_trous(a)
    a = ouvrir(a, 1); a = nettoyer_alpha(a); a = rogner(a)
    h = round(hauteur * k) if hauteur else max(8, round(largeur * k * a.shape[0] / a.shape[1])); w = max(4, round(h * a.shape[1] / a.shape[0]))
    M = 8                                                                       # marge transparente : le liseré dépasse de 2 pixels par pas, il ne doit jamais être rogné par le bord de l'image
    ms = round(M * a.shape[0] / h); a = np.pad(a, ((ms, ms), (ms, ms), (0, 0)))
    r = outils.reduire(a, w + 2 * M, h + 2 * M)                                # réduction par moyenne de surface, couleurs prémultipliées : l'intérieur n'est ni durci ni lissé
    out = liserer(r, bord)
    ys, xs = np.nonzero(out[..., 3] > .01); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    pieds = (bord + 3) + M + h
    out = out[y0:y1, x0:x1]; sous = y1 - pieds                               # pixels de liseré sous les pieds
    return out, {'bw': out.shape[1], 'bh': out.shape[0], 'bord': int(sous), 'k': k, 'lueurs': [], 'perso': 1}

if __name__ == '__main__':
    src, dst, h = sys.argv[1], sys.argv[2], float(sys.argv[3])
    r, m = sprite_pnj(Image.open(src), h, peler=int(sys.argv[4]) if len(sys.argv) > 4 else None); Image.fromarray((np.clip(r, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(dst, 'WEBP', quality=90, method=6); print(m)
