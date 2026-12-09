"""v524 — Dé de jet « Boule de feu » (refait) : textures pensées pour la taille réelle du dé en partie (≈ 42 px).
Sorties dans assets/roll/ :
  fireball.webp        face : braise sombre et lisse, fines fissures seulement près des bords (le centre reste net pour les points)
  fireball-veins.webp  les mêmes fissures, seules, sur fond noir (mélangées en « screen ») : elles « respirent » en opacité
  fireball-aura.webp   flammes fines au-dessus du dé + halo + braises qui montent, 16 images de 128 × 128 côte à côte
                       (calculées en ×2 puis réduites : bords lisses)
Usage : python3 scripts/make-fireball-dice.py"""
import math
from pathlib import Path
import numpy as np
from PIL import Image
OUT = Path(__file__).resolve().parents[1] / 'assets' / 'roll'


def tile_noise(h, w, cells_y, cells_x, seed):
    r = np.random.default_rng(seed).random((cells_y, cells_x))
    y = np.arange(h) / h * cells_y; x = np.arange(w) / w * cells_x
    y0 = np.floor(y).astype(int); x0 = np.floor(x).astype(int); fy = (1 - np.cos((y - y0) * np.pi)) / 2; fx = (1 - np.cos((x - x0) * np.pi)) / 2
    a = r[y0 % cells_y][:, x0 % cells_x]; b = r[y0 % cells_y][:, (x0 + 1) % cells_x]
    c = r[(y0 + 1) % cells_y][:, x0 % cells_x]; d = r[(y0 + 1) % cells_y][:, (x0 + 1) % cells_x]
    fx = fx[None, :]; fy = fy[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(h, w, cy, cx, octaves, seed):
    out = np.zeros((h, w)); amp = 1; tot = 0
    for o in range(octaves):
        out += tile_noise(h, w, cy * 2 ** o, cx * 2 ** o, seed + o) * amp; tot += amp; amp *= .5
    return out / tot


def ramp(v, stops):
    v = np.clip(v, 0, 1); out = np.zeros(v.shape + (3,))
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (v >= a) & (v <= b); t = ((v - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - t) + np.array(cb) * t
    return out


FIRE = [(0, (90, 8, 0)), (.3, (190, 40, 0)), (.55, (255, 110, 10)), (.78, (255, 190, 60)), (1, (255, 246, 210))]


def save(arr, name):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB').save(OUT / name, quality=84, method=6); print(name, (OUT / name).stat().st_size, 'octets')


# 1) face + fissures
S = 128
yy, xx = np.mgrid[0:S, 0:S] / S
edge = np.maximum(abs(xx - .5), abs(yy - .5)) * 2
soft = fbm(S, S, 2, 2, 3, 1)
base = ramp(.18 + soft * .22 + edge ** 3 * .25, [(0, (20, 4, 2)), (.3, (52, 10, 3)), (.55, (110, 26, 4)), (1, (200, 70, 10))])
ridge = 1 - abs(fbm(S, S, 5, 5, 3, 11) * 2 - 1)
cracks = np.clip((ridge ** 18) * 1.4, 0, 1) * np.clip((edge - .45) / .4, 0, 1) ** 1.5
save(base * (1 - cracks[..., None] * .8) + ramp(.55 + cracks * .4, FIRE) * cracks[..., None] * .8, 'fireball.webp')
save(ramp(.5 + cracks * .5, FIRE) * np.clip(cracks * 1.3, 0, 1)[..., None], 'fireball-veins.webp')

# 2) flammes : 16 images de 128 × 128, calculées en 256 × 256
N, F, K = 16, 128, 2
G = F * K
yy, xx = np.mgrid[0:G, 0:G].astype(float)
half = G * .21; cx = G / 2; cy = G - 14 * K - half; top = cy - half
u = (xx - cx) / half                      # -1..1 sur la largeur du dé
v = (top - yy) / (2 * half)               # hauteur au-dessus du dé, en largeurs de dé (0 = arête du haut)
P = 2 * G                                 # période verticale du bruit (boucle parfaite)
n_big = fbm(P, G, 4, 12, 3, 31)            # langues de feu
n_sway = fbm(P, G, 2, 2, 2, 47)
n_fine = fbm(P, G, 6, 10, 2, 59)
rng = np.random.default_rng(524)
embers = [(rng.uniform(-1.1, 1.1), rng.random(), rng.uniform(.8, 1.6)) for _ in range(9)]
dxo = np.maximum(np.abs(xx - cx) - half, 0); dyo = np.maximum(np.abs(yy - cy) - half, 0)
dist = np.hypot(dxo, dyo) / (2 * half)
inside = (np.abs(u) <= 1) & (v < 0)       # le cube recouvre ce carré
frames = []
for k in range(N):
    t = k / N
    off = int(round(t * P)); rows = (np.arange(G) + off) % P; rows2 = (np.arange(G) + off // 2) % P
    b = n_big[rows]; sw = n_sway[rows2]; fi = n_fine[rows]
    hv = np.clip(v, 0, None)
    uu = u + (sw - .5) * 1.1 * hv + (fi - .5) * .25 * hv   # ondulation qui grandit avec la hauteur
    Hmax = .4 + 1.5 * (b - .3).clip(0)
    width = np.clip(1.08 - np.abs(uu) ** 2 * .9, 0, 1)
    inten = np.clip(1 - hv / (Hmax * width + 1e-3), 0, 1) * (np.abs(uu) < 1.12)
    inten *= np.clip((v + .04) / .08, 0, 1)
    inten = inten ** .9
    du = np.abs(u) - 1                                      # léchage sur les côtés (moitié haute)
    side = np.clip(1 - du / (.1 + .14 * b), 0, 1) * (du > 0) * np.clip((v + .5) / .5, 0, 1) * (v < .02) * .8
    inten = np.maximum(inten, side * (.5 + .5 * fi))
    inten[inside] = 0
    col = ramp(inten * .95 + .05, FIRE)
    al = np.clip(inten * 1.8, 0, 1)
    halo = np.exp(-dist / .14) * (dist > 0) * (.32 + .06 * math.sin(2 * math.pi * t * 2))
    emb = np.zeros((G, G))
    for ex, ph, sz in embers:
        p = (ph + t) % 1
        ey = top - p * 2.9 * half; exx = cx + (ex + .18 * math.sin(2 * math.pi * (p * 1.5 + ph))) * half
        emb = np.maximum(emb, np.exp(-((xx - exx) ** 2 + (yy - ey) ** 2) / (sz * K) ** 2) * (1 - p) ** .7 * min(1, p * 8))
    rgb = np.array([255, 90, 10.]) * np.ones((G, G, 3)); A = halo
    rgb = rgb * (1 - al[..., None]) + col * al[..., None]; A = al + A * (1 - al)
    rgb = rgb * (1 - emb[..., None]) + np.array([255, 214, 120.]) * emb[..., None]; A = emb + A * (1 - emb)
    A[inside] = 0
    A *= np.clip(yy / (G * .1), 0, 1)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(A * 255, 0, 255)]).astype(np.uint8), 'RGBA').resize((F, F), Image.LANCZOS)
    frames.append(np.asarray(im))
Image.fromarray(np.concatenate(frames, axis=1), 'RGBA').save(OUT / 'fireball-aura.webp', quality=82, method=6); print('fireball-aura.webp', (OUT / 'fireball-aura.webp').stat().st_size, 'octets')
