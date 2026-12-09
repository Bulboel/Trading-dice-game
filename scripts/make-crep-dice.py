"""v523 — Dés de jet Crépitants (classique « voie lactée » et émeraude) : textures générées, légères et en boucle.
Sorties dans assets/roll/ (X = crep ou crep2) :
  X.webp        face : nébuleuse sombre et poussière d'étoiles, plus sombre au centre pour garder les points lisibles
  X-stars.webp  étoiles et filaments de nébuleuse (fond noir, mélangés en « screen »), deux fois plus haut que large
                et raccordé en hauteur : il glisse lentement sans couture
  X-aura.webp   aura crépitante autour du dé (halo tournant, arcs électriques, étincelles en orbite),
                12 images côte à côte (jouées en boucle)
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

    # 3) aura crépitante : 12 images de 128 × 128, le dé au centre (42 % de la largeur)
    F, N, SS = 128, 12, 4  # SS : sur-échantillonnage pour les arcs
    half = F * .21; c = F / 2
    yy, xx = np.mgrid[0:F, 0:F].astype(float)
    dx = np.maximum(abs(xx - c) - half, 0); dy = np.maximum(abs(yy - c) - half, 0)
    out_d = np.hypot(dx, dy) / F  # distance au dé (0 dedans)
    ang = (np.arctan2(yy - c, xx - c) / (2 * np.pi)) % 1
    A, R = 256, 64
    swirl = fbm(R, A, 2, 4, seed + 120, ratio=1)  # bruit périodique en angle
    rr = np.clip(out_d / .5 * R, 0, R - 1).astype(int)
    rng = np.random.default_rng(seed + 200)
    orbit = [(rng.random(), .3 + rng.random() * .14, .6 + rng.random() * .8, rng.choice([1, 2])) for _ in range(9)]
    frames = []
    for k in range(N):
        t = k / N
        # halo : deux couches de bruit qui tournent en sens opposés (spirale), en boucle parfaite sur 12 images
        a1 = ((ang + t / 3 + rr / R * .35) % 1 * A).astype(int) % A; a2 = ((ang - t / 3 - rr / R * .25) % 1 * A).astype(int) % A
        sw = swirl[rr, a1] * .6 + swirl[rr, (a2 + A // 2) % A] * .4
        rd = .4 * out_d + .6 * np.maximum(np.hypot(xx - c, yy - c) - half * 1.15, 0) / F  # halo plus rond que le dé
        halo = np.clip(1 - rd / (.16 + .3 * sw), 0, 1) ** 1.3 * (out_d > 0)
        halo *= .45 + .55 * np.clip((sw - .3) * 2.6, 0, 1)
        halo_a = np.clip(halo * 1.05, 0, .92)
        # arcs électriques : tracés en sur-échantillonnage puis flous (lueur) + net (cœur)
        im = Image.new('L', (F * SS, F * SS)); dr = ImageDraw.Draw(im)
        core = Image.new('L', (F * SS, F * SS)); dc = ImageDraw.Draw(core)
        r = np.random.default_rng(seed * 31 + k)
        for _ in range(int(r.integers(2, 5))):
            side = r.integers(4); u = r.uniform(-1, 1) * half
            px, py = [(c + u, c - half), (c + half, c + u), (c + u, c + half), (c - half, c + u)][side]
            dirx, diry = [(0, -1), (1, 0), (0, 1), (-1, 0)][side]
            pts = [(px, py)]; th = math.atan2(diry, dirx)
            for _ in range(int(r.integers(5, 11))):
                th += r.normal(0, .7); L = r.uniform(2.5, 6)
                px += math.cos(th) * L; py += math.sin(th) * L
                th = th * .7 + math.atan2(diry, dirx) * .3
                pts.append((px, py))
                if r.random() < .22:  # petite branche
                    bx, by, bt = px, py, th + r.choice([-1, 1]) * r.uniform(.6, 1.2); bp = [(bx, by)]
                    for _ in range(3):
                        bt += r.normal(0, .5); bx += math.cos(bt) * 3.5; by += math.sin(bt) * 3.5; bp.append((bx, by))
                    dr.line([(x * SS, y * SS) for x, y in bp], fill=160, width=3 * SS)
                    dc.line([(x * SS, y * SS) for x, y in bp], fill=200, width=int(SS * .9))
            P = [(x * SS, y * SS) for x, y in pts]
            dr.line(P, fill=255, width=5 * SS, joint='curve'); dc.line(P, fill=255, width=int(SS * 1.3), joint='curve')
        glow = np.asarray(im.filter(ImageFilter.GaussianBlur(3 * SS)).resize((F, F), Image.LANCZOS), float) / 255
        arc = np.asarray(core.filter(ImageFilter.GaussianBlur(SS * .5)).resize((F, F), Image.LANCZOS), float) / 255
        glow = np.clip(glow * 2.2, 0, 1); arc = np.clip(arc * 1.6, 0, 1)
        # étincelles en orbite (positions en boucle sur 12 images)
        sp = np.zeros((F, F))
        for ph, rad, spd, dirn in orbit:
            a = 2 * math.pi * (ph + dirn * t * round(spd + .5)) * (1 if dirn == 1 else -1)
            sx, sy = c + math.cos(a) * rad * F, c + math.sin(a) * rad * F * .82
            tw = .55 + .45 * math.sin(2 * math.pi * (t * 2 + ph))
            d2 = (xx - sx) ** 2 + (yy - sy) ** 2
            sp = np.maximum(sp, tw * (np.exp(-d2 / 1.2) + .35 * np.exp(-d2 / 10)))
            sp = np.maximum(sp, tw * .7 * (np.exp(-np.abs(xx - sx) / .6) * np.exp(-np.abs(yy - sy) / 3.2) + np.exp(-np.abs(yy - sy) / .6) * np.exp(-np.abs(xx - sx) / 3.2)))
        sp = np.clip(sp, 0, 1)
        inside = out_d <= 0  # rien sur la face avant du dé : le cube la recouvre
        glow[inside] *= .0; arc[inside] *= 0
        layers = [(np.array(halo_c), halo_a), (np.array(glow_c), glow * .85), (np.array(spark_c), sp), (np.array(core_c), arc)]
        rgb = np.zeros((F, F, 3)); al = np.zeros((F, F))
        for col, a in layers:  # composition « par-dessus »
            rgb = rgb * (1 - a[..., None]) + col * a[..., None]; al = al + a * (1 - al)
        rgb = rgb / np.maximum(al, 1e-3)[..., None] * np.minimum(al * 0 + 1, 1)[..., None]
        # fondu aux bords de l'image
        fade = np.clip(np.minimum.reduce([xx, yy, F - 1 - xx, F - 1 - yy]) / (F * .12), 0, 1)
        frames.append((rgb, np.clip(al * fade, 0, 1)))
    save(np.concatenate([f[0] for f in frames], axis=1), f'{name}-aura.webp', np.concatenate([f[1] for f in frames], axis=1), q=80)
