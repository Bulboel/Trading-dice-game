"""v522 — Dé de jet « Boule de feu » : textures générées (bruit procédural), légères et en boucle parfaite.
Sorties dans assets/roll/ :
  fireball.webp        face : charbon incandescent, braises sombres (fond fixe)
  fireball-veins.webp  filaments de feu (fond noir, mélangés en « screen »), deux fois plus haut que large et
                       raccordé en hauteur : il glisse vers le haut sans couture
  fireball-aura.webp   couronne de flammes et volutes de fumée autour du dé, 8 images côte à côte (jouées en boucle)
Usage : python3 scripts/make-fireball-dice.py"""
from pathlib import Path
import numpy as np
from PIL import Image
OUT = Path(__file__).resolve().parents[1] / 'assets' / 'roll'
rng = np.random.default_rng(522)


def tile_noise(h, w, cells_y, cells_x, seed):
    """Bruit lissé raccordé dans les deux sens (grille périodique, interpolation cosinus)."""
    r = np.random.default_rng(seed).random((cells_y, cells_x))
    y = np.arange(h) / h * cells_y; x = np.arange(w) / w * cells_x
    y0 = np.floor(y).astype(int); x0 = np.floor(x).astype(int); fy = (1 - np.cos((y - y0) * np.pi)) / 2; fx = (1 - np.cos((x - x0) * np.pi)) / 2
    a = r[y0 % cells_y][:, x0 % cells_x]; b = r[y0 % cells_y][:, (x0 + 1) % cells_x]
    c = r[(y0 + 1) % cells_y][:, x0 % cells_x]; d = r[(y0 + 1) % cells_y][:, (x0 + 1) % cells_x]
    fx = fx[None, :]; fy = fy[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(h, w, base, octaves, seed, ratio=1):
    out = np.zeros((h, w)); amp = 1; tot = 0
    for o in range(octaves):
        cy, cx = base * 2 ** o * ratio, base * 2 ** o
        out += tile_noise(h, w, int(cy), int(cx), seed + o) * amp; tot += amp; amp *= .5
    return out / tot


def fire_ramp(v):
    """0 → noir, rouge sombre, orange, jaune, blanc."""
    stops = [(0, (0, 0, 0)), (.25, (70, 6, 0)), (.5, (200, 40, 0)), (.72, (255, 130, 10)), (.88, (255, 215, 80)), (1, (255, 252, 230))]
    v = np.clip(v, 0, 1); out = np.zeros(v.shape + (3,))
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (v >= a) & (v <= b); t = ((v - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - t) + np.array(cb) * t
    return out


def save(arr, name, alpha=None, q=82):
    a = np.clip(arr, 0, 255).astype(np.uint8)
    im = Image.fromarray(a, 'RGB') if alpha is None else Image.fromarray(np.dstack([a, np.clip(alpha * 255, 0, 255).astype(np.uint8)]), 'RGBA')
    im.save(OUT / name, quality=q, method=6); print(name, (OUT / name).stat().st_size, 'octets')


# 1) face : charbon et braises, plus sombre au centre pour garder les points lisibles
S = 160
n = fbm(S, S, 4, 5, 1); m = fbm(S, S, 8, 3, 9)
yy, xx = np.mgrid[0:S, 0:S] / S
edge = np.maximum(abs(xx - .5), abs(yy - .5)) * 2  # 0 au centre, 1 au bord
heat = (n * .75 + m * .25) ** 1.6 * (.35 + .65 * edge ** 1.5)
face = fire_ramp(heat * 1.05) * .9 + np.array([22, 6, 3])
save(face, 'fireball.webp')

# 2) filaments de feu (bruit « en arête » : lignes fines brillantes), raccordés en hauteur
W, H = 128, 256
r1 = 1 - abs(fbm(H, W, 3, 4, 21, ratio=2) * 2 - 1); r2 = 1 - abs(fbm(H, W, 5, 3, 37, ratio=2) * 2 - 1)
veins = np.clip((r1 ** 9) * 1.25 + (r2 ** 14) * .7, 0, 1)
save(fire_ramp(veins * .95 + veins ** 3 * .3), 'fireball-veins.webp')

# 3) couronne de flammes + fumée : 8 images de 96 × 128 ; le dé occupe le carré central bas (40 % de la largeur)
FW, FH, N = 96, 128, 8
yy, xx = np.mgrid[0:FH, 0:FW].astype(float)
cx, cy, half = FW / 2, FH * .64, FW * .21
dx = np.maximum(abs(xx - cx) - half, 0); dyt = np.maximum(cy - half - yy, 0); dyb = np.maximum(yy - (cy + half), 0)
out_d = np.hypot(dx, np.maximum(dyt, dyb)) / FW  # distance au carré du dé (0 dedans)
above = np.clip((cy + half - yy) / FH * 1.6, 0, 1)  # les flammes montent
period = 4 * FH
big = fbm(period, FW, 5, 4, 51, ratio=3); fine = fbm(period, FW, 6, 3, 77, ratio=4); smoke_n = fbm(period, FW, 2, 4, 91, ratio=4)
frames = []
top = cy - half
for k in range(N):
    off = int(round(k / N * period)); rows = (np.arange(FH) + off) % period
    b = big[rows]; f = fine[rows]; sm = smoke_n[(np.arange(FH) + off // 2) % period]
    # langues de feu : le bruit défile vers le haut, déformé de côté (domaine tordu) pour des flammes qui lèchent
    warp = (f - .5) * 16 * np.clip((top + 8 - yy) / FH * 2, 0, 1)
    ddx = np.maximum(abs(xx + warp - cx) - half * .95, 0) / (FW * .22)
    h = np.clip((top + 4 - yy) / (top + 4), 0, 1)  # 0 au sommet du dé, 1 en haut de l’image
    col_n = b ** 1.2 * 1.25 + f * .45
    raw = (col_n - h * 1.55 + .1 - ddx ** 1.6 * 1.3) * 2.4
    tongue_top = np.clip(raw, 0, 1) * np.clip((cy + half - yy) / half, 0, 1)
    heat = np.clip(raw * .55, 0, 1) * (1 - h * .55)  # plus chaud à la base, pointes rouges
    low = np.clip((yy - (cy - half * .2)) / (half * 1.2), 0, 1)  # moins de flammes vers le bas du dé
    side = np.clip(1 - out_d / (.06 + .08 * b), 0, 1) ** 1.4 * (out_d > 0) * (1 - np.clip(dyb / FW * 10, 0, 1)) * (1 - .75 * low)
    tongues = np.clip(np.maximum(tongue_top, side * (.55 + .6 * f)), 0, 1)
    heat = np.maximum(heat, side * .3)
    tongues *= (out_d > 0) | (yy < top)  # rien sur la face avant du dé (le cube la recouvre)
    col = fire_ramp(.3 + heat * .75)
    a = (np.clip(tongues * 1.2, 0, 1) ** 1.1) * np.clip(yy / (FH * .12), 0, 1)
    # fumée : volutes grises et violettes au-dessus des flammes
    zone = np.clip((top - yy) / (top * .9), 0, 1) ** .7 * np.clip(1 - abs(xx + warp * 1.5 - cx) / (FW * .46), 0, 1)
    edge_fade = np.clip(yy / (FH * .3), 0, 1) * np.clip(np.minimum(xx, FW - 1 - xx) / (FW * .18), 0, 1)  # fondu vers les bords de l’image
    sa = np.clip((sm - .38) * 2.4, 0, 1) * zone * .7 * (1 - a) * edge_fade ** 1.5
    smoke_col = np.where((xx + warp > cx)[..., None], np.array([130, 85, 170]), np.array([165, 162, 172]))
    rgb = (col * a[..., None] + smoke_col * sa[..., None]) / np.maximum(a + sa, 1e-3)[..., None]
    frames.append((rgb, np.clip(a + sa, 0, 1)))
sheet = np.concatenate([f[0] for f in frames], axis=1); alpha = np.concatenate([f[1] for f in frames], axis=1)
save(sheet, 'fireball-aura.webp', alpha, q=80)
