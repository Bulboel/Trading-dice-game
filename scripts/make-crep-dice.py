"""v523, revu en v524 (plus de raffinement, plus d'éclairs) — Dés de jet Crépitants (classique « voie lactée » et émeraude) : textures générées, légères et en boucle.
Sorties dans assets/roll/ (X = crep ou crep2) :
  X.webp        face : nébuleuse sombre et poussière d'étoiles, plus sombre au centre pour garder les points lisibles
  X-stars.webp  étoiles et filaments de nébuleuse (fond noir, mélangés en « screen »), deux fois plus haut que large
                et raccordé en hauteur : il glisse lentement sans couture
  X-aura.webp   halo de nébuleuse rond autour du dé, volutes en spirale et poussière d'étoiles (une seule image :
                le CSS la fait tourner lentement, sans à-coups)
Usage : python3 scripts/make-crep-dice.py"""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = Path(__file__).resolve().parents[1] / 'assets' / 'roll'


def tile_noise(h, w, cells_y, cells_x, seed):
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
        out += tile_noise(h, w, int(base * 2 ** o * ratio), int(base * 2 ** o), seed + o) * amp; tot += amp; amp *= .5
    return out / tot


def ramp(v, stops):
    v = np.clip(v, 0, 1); out = np.zeros(v.shape + (3,))
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (v >= a) & (v <= b); t = ((v - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - t) + np.array(cb) * t
    return out


def save(arr, name, alpha=None, q=82):
    a = np.clip(arr, 0, 255).astype(np.uint8)
    im = Image.fromarray(a, 'RGB') if alpha is None else Image.fromarray(np.dstack([a, np.clip(alpha * 255, 0, 255).astype(np.uint8)]), 'RGBA')
    im.save(OUT / name, quality=q, method=6); print(name, (OUT / name).stat().st_size, 'octets')


def stars(h, w, n, seed, big=.12, wrap_y=True):
    """Champ d'étoiles (intensité 0..1), raccordé en hauteur."""
    r = np.random.default_rng(seed); out = np.zeros((h, w)); yy, xx = np.mgrid[0:h, 0:w]
    for _ in range(n):
        x, y = r.random() * w, r.random() * h; s = .5 + r.random() * .9 + (1.6 if r.random() < big else 0); b = .45 + r.random() * .55
        for oy in ((-h, 0, h) if wrap_y else (0,)):
            d2 = (xx - x) ** 2 + (yy - y - oy) ** 2
            out = np.maximum(out, b * np.exp(-d2 / (s * s * .5)))
            if s > 1.8:  # éclat en croix pour les grosses étoiles
                cross = np.exp(-np.abs(xx - x) / .7) * np.exp(-np.abs(yy - y - oy) / (s * 2.2)) + np.exp(-np.abs(yy - y - oy) / .7) * np.exp(-np.abs(xx - x) / (s * 2.2))
                out = np.maximum(out, b * .8 * cross)
    return np.clip(out, 0, 1)


SKINS = {
    # nom : (dégradé de la nébuleuse, couleur des étoiles, cœur des arcs, halo des arcs, étincelles, halo doux)
    'crep': ([(0, (2, 2, 8)), (.35, (14, 8, 38)), (.6, (58, 24, 120)), (.8, (110, 70, 210)), (1, (205, 190, 255))],
             (225, 235, 255), (250, 250, 255), (120, 150, 255), (200, 220, 255), (140, 100, 255)),
    'crep2': ([(0, (1, 5, 3)), (.35, (4, 26, 16)), (.6, (12, 88, 52)), (.8, (40, 180, 105)), (1, (205, 255, 215))],
              (255, 236, 170), (240, 255, 225), (50, 235, 130), (255, 214, 110), (20, 170, 90)),
}

for name, (neb, star_c, core_c, glow_c, spark_c, halo_c) in SKINS.items():
    seed = 523 if name == 'crep' else 1523
    # 1) face
    S = 160
    yy, xx = np.mgrid[0:S, 0:S] / S
    edge = np.maximum(abs(xx - .5), abs(yy - .5)) * 2
    n = fbm(S, S, 3, 5, seed); w = 1 - abs(fbm(S, S, 4, 4, seed + 40) * 2 - 1)
    v = (n ** 1.8 * .9 + w ** 6 * .45) * (.45 + .55 * edge ** 1.3)
    face = ramp(v * 1.1, neb)
    st = stars(S, S, 70, seed + 7, big=.06)[..., None]
    face = face * (1 - st) + np.array(star_c) * st
    save(face, f'{name}.webp')

    # 2) étoiles + filaments qui défilent (raccordés en hauteur)
    W, H = 128, 256
    fil = 1 - abs(fbm(H, W, 3, 4, seed + 60, ratio=2) * 2 - 1)
    wisp = ramp(np.clip(fil ** 7 * 1.1, 0, 1) * .85, [(0, (0, 0, 0))] + neb[2:])
    st = stars(H, W, 55, seed + 90, big=.15)[..., None]
    save(np.clip(wisp * .8 + np.array(star_c) * st * 1.1, 0, 255), f'{name}-stars.webp')

    # 3) halo de nébuleuse : une image de 192 × 192 (calculée en 384), le dé au centre (42 % de la largeur)
    F, K = 192, 2; G = F * K
    yy, xx = np.mgrid[0:G, 0:G].astype(float); c = G / 2; half = G * .21
    r = np.hypot(xx - c, yy - c) / (2 * half)              # rayon en largeurs de dé
    ang = (np.arctan2(yy - c, xx - c) / (2 * np.pi)) % 1
    A, RR = 512, 128
    pol = fbm(RR, A, 3, 4, seed + 120, ratio=1 / 3)         # bruit périodique en angle
    rr = np.clip(r / 1.2 * RR, 0, RR - 1).astype(int)
    aa = ((ang + r * .35) % 1 * A).astype(int) % A          # volutes en spirale
    w = pol[rr, aa]
    ring = np.exp(-((r - .8) / .24) ** 2)                   # anneau doux autour du dé
    neb_a = np.clip(ring * (.25 + 1.1 * np.clip(w - .35, 0, 1)), 0, 1) * .8
    wisp = 1 - abs(pol[rr, (aa * 2) % A] * 2 - 1)
    neb_a = np.clip(neb_a + ring * wisp ** 8 * .6, 0, 1)
    col = ramp(.58 + w * .42, neb)
    r2 = np.random.default_rng(seed + 300); dust = np.zeros((G, G))
    for _ in range(70):                                     # poussière d'étoiles sur l'anneau
        a = r2.random() * 2 * math.pi; rad = (.62 + abs(r2.normal(0, .2))) * 2 * half
        sx, sy = c + math.cos(a) * rad, c + math.sin(a) * rad; s = (.7 + r2.random() * 1.1) * K; bri = .4 + r2.random() * .6
        dust = np.maximum(dust, bri * np.exp(-((xx - sx) ** 2 + (yy - sy) ** 2) / (s * s)))
    for _ in range(5):                                      # quelques étoiles en croix, discrètes
        a = r2.random() * 2 * math.pi; rad = (.72 + r2.random() * .3) * 2 * half
        sx, sy = c + math.cos(a) * rad, c + math.sin(a) * rad
        dust = np.maximum(dust, .9 * (np.exp(-np.abs(xx - sx) / (.5 * K)) * np.exp(-np.abs(yy - sy) / (5 * K)) + np.exp(-np.abs(yy - sy) / (.5 * K)) * np.exp(-np.abs(xx - sx) / (5 * K))))
    dust = np.clip(dust, 0, 1)
    rgb = col * (1 - dust[..., None]) + np.array(spark_c) * dust[..., None]
    al = np.clip(neb_a + dust * (1 - neb_a), 0, 1) * np.clip((1.18 - r) / .2, 0, 1)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8), 'RGBA').resize((F, F), Image.LANCZOS)
    im.save(OUT / f'{name}-aura.webp', quality=82, method=6); print(f'{name}-aura.webp', (OUT / f'{name}-aura.webp').stat().st_size, 'octets')
