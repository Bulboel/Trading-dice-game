#!/usr/bin/env python3
"""v515 — Cartes de zones des avatars de classe (peau, yeux, cheveux, tenue 1-3) pour la personnalisation des couleurs.

Chaque avatar n'a qu'un maillage et une texture où tout est peint ensemble. Pour chaque texel de la texture, on retrouve
le triangle qui le porte (rastérisation dans l'espace UV), donc l'os qui le déplace (tête ou corps) et sa position ;
la couleur sépare ensuite la peau, les cheveux, les yeux et les grandes familles de couleurs des vêtements.

Sortie : assets/avatars/mask-<classe>-<h|f>.png (512 px, canal rouge = zone × 40) et, dans assets/manifest.json,
l'entrée avatar-<classe>-<h|f> reçoit « zones » (couleur et luminosité de référence de chaque zone : le jeu teinte
en gardant les ombres et les détails peints).
Usage : python3 scripts/build-avatar-masks.py [--debug dossier]
"""
import io, json, struct, sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC = 'assets/Models/Characters/'
AVATARS = {'paladin-h': 'Paladin homme animation.glb', 'paladin-f': 'paladin femme animation.glb',
           'clerc-h': 'Clerc homme animation.glb', 'clerc-f': 'clerc femme animation.glb',
           'magicien-h': 'magicien homme animation.glb', 'magicien-f': 'magicienne animation.glb'}
# Réglages par avatar (ajustés à l'œil sur les rendus) : distance de couleur de la peau, nombre de familles de couleurs de la tenue.
TUNE = {}
N = 1024
ZONES = ['', 'skin', 'eye', 'hair', 'cloth1', 'cloth2', 'cloth3']
HEAD_BONES = {'Head', 'head_end', 'headfront'}


def load(path):
    d = open(path, 'rb').read()
    l = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + l])
    b = d[20 + l + 8:]

    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
        n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        stride = bv.get('byteStride', 0)
        size = np.dtype(dt).itemsize * n
        if stride and stride != size:
            raw = np.frombuffer(b, dtype=np.uint8, count=stride * a['count'], offset=off).reshape(a['count'], stride)[:, :size]
            arr = np.frombuffer(raw.tobytes(), dtype=dt).reshape(a['count'], n)
        else:
            arr = np.frombuffer(b, dtype=dt, count=a['count'] * n, offset=off).reshape(a['count'], n)
        if a.get('normalized') and dt != np.float32:
            arr = arr.astype(np.float32) / np.iinfo(dt).max
        return arr

    p = j['meshes'][0]['primitives'][0]
    pos = acc(p['attributes']['POSITION']).astype(np.float64)
    uv = acc(p['attributes']['TEXCOORD_0']).astype(np.float64)
    nor = acc(p['attributes']['NORMAL']).astype(np.float64)
    jo = acc(p['attributes']['JOINTS_0']).astype(int)
    we = acc(p['attributes']['WEIGHTS_0']).astype(np.float64)
    idx = acc(p['indices']).reshape(-1, 3).astype(int)
    skin = j['skins'][0]
    names = [j['nodes'][i].get('name', '') for i in skin['joints']]
    ibm = acc(skin['inverseBindMatrices']).reshape(-1, 4, 4)
    jpos = {}
    for k, nm in enumerate(names):
        m = ibm[k].T  # glTF : colonne majeure
        jpos[nm] = np.linalg.inv(m)[:3, 3]
    mat = j['materials'][0]
    bi = mat['pbrMetallicRoughness']['baseColorTexture']['index']
    img = j['images'][j['textures'][bi]['source']]
    bv = j['bufferViews'][img['bufferView']]
    o = bv.get('byteOffset', 0)
    tex = Image.open(io.BytesIO(b[o:o + bv['byteLength']])).convert('RGB')
    return pos, uv, nor, jo, we, idx, names, jpos, tex


def rgb2hsv(c):
    c = c.astype(np.float64)
    mx = c.max(-1); mn = c.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    r, g, bb = c[..., 0], c[..., 1], c[..., 2]
    i = m & (mx == r); h[i] = ((g - bb)[i] / d[i]) % 6
    i = m & (mx == g) & ~(mx == r); h[i] = (bb - r)[i] / d[i] + 2
    i = m & (mx == bb) & ~(mx == r) & ~(mx == g); h[i] = (r - g)[i] / d[i] + 4
    return h * 60, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx


def lab(c):
    c = c.astype(np.float64)
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]])
    xyz = c @ M.T / np.array([.9505, 1., 1.089])
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def kmeans(x, k, it=30, seed=1):
    rng = np.random.default_rng(seed)
    c = x[rng.choice(len(x), k, replace=False)]
    for _ in range(it):
        lab_ = np.argmin(((x[:, None] - c[None]) ** 2).sum(-1), 1)
        for q in range(k):
            if (lab_ == q).any():
                c[q] = x[lab_ == q].mean(0)
    return lab_, c


def raster(uv, idx, attrs):
    """Pour chaque texel : indice du triangle et barycentriques (UV en espace image, v vers le bas)."""
    tri = np.full((N, N), -1, int)
    P = np.stack([uv[:, 0] * N, uv[:, 1] * N], -1)
    for t, (a, b, c) in enumerate(idx):
        A, B, C = P[a], P[b], P[c]
        x0, x1 = int(max(0, np.floor(min(A[0], B[0], C[0])))), int(min(N - 1, np.ceil(max(A[0], B[0], C[0]))))
        y0, y1 = int(max(0, np.floor(min(A[1], B[1], C[1])))), int(min(N - 1, np.ceil(max(A[1], B[1], C[1]))))
        if x1 < x0 or y1 < y0:
            continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1])
        if abs(den) < 1e-12:
            continue
        w0 = ((B[1] - C[1]) * (xs - C[0]) + (C[0] - B[0]) * (ys - C[1])) / den
        w1 = ((C[1] - A[1]) * (xs - C[0]) + (A[0] - C[0]) * (ys - C[1])) / den
        w2 = 1 - w0 - w1
        ins = (w0 >= -.02) & (w1 >= -.02) & (w2 >= -.02)
        yy, xx = np.nonzero(ins)
        tri[yy + y0, xx + x0] = t
    return tri


def build(key, debug=None):
    pos, uv, nor, jo, we, idx, names, jpos, tex = load(SRC + AVATARS[key])
    tune = TUNE.get(key, {})
    col = np.asarray(tex.resize((N, N), Image.BILINEAR)).astype(np.float64) / 255
    tri = raster(uv, idx, None)
    cov = tri >= 0
    # Os de tête : poids cumulé de la tête par sommet, puis par triangle.
    headset = [k for k, n in enumerate(names) if n in HEAD_BONES]
    hw = np.zeros(len(pos))
    for c in range(4):
        hw += np.where(np.isin(jo[:, c], headset), we[:, c], 0)
    thead = hw[idx].mean(1)
    fwd = jpos['headfront'] - jpos['Head']; fwd /= np.linalg.norm(fwd)
    tn = nor[idx].mean(1); tn /= np.linalg.norm(tn, axis=1, keepdims=True) + 1e-9
    tfront = tn @ fwd
    ty = pos[idx].mean(1)[:, 1]
    # Îlots : triangles reliés par leurs sommets (une pièce du modèle = un îlot de la texture).
    par = np.arange(len(pos))
    def find(x):
        while par[x] != x:
            par[x] = par[par[x]]; x = par[x]
        return x
    for t in idx:
        r0 = find(t[0])
        for v in t[1:]:
            r = find(v)
            if r != r0: par[r] = r0
    tisl = np.array([find(t[0]) for t in idx])
    isl = np.full((N, N), -1); isl[cov] = tisl[tri[cov]]
    ihead = {}
    for t, h in zip(tisl, thead):
        ihead[t] = max(ihead.get(t, 0), h)
    head = np.zeros((N, N), bool); head[cov] = thead[tri[cov]] > .5
    touch = np.zeros((N, N), bool); touch[cov] = np.array([ihead[t] > .5 for t in tisl])[tri[cov]]
    front = np.zeros((N, N)); front[cov] = tfront[tri[cov]]
    hsv_h, hsv_s, hsv_v = rgb2hsv(col)
    L = lab(col)
    def by_island(mask, frac):
        """Garde les texels de « mask » situés dans les îlots où ils sont majoritaires (≥ frac)."""
        ids = isl[cov]; m = mask[cov]
        tot = np.bincount(ids - ids.min(), minlength=1); hit = np.bincount(ids - ids.min(), weights=m, minlength=len(tot))
        ok = (hit / np.maximum(tot, 1)) >= frac
        out = np.zeros((N, N), bool); out[cov] = m & ok[ids - ids.min()]
        return out
    # Peau : couleur de référence prise sur le visage, puis seulement dans les pièces surtout couleur chair (pas les galons dorés).
    skinish = cov & head & (front > .3) & (hsv_h > 5) & (hsv_h < 45) & (hsv_s > .12) & (hsv_s < .6) & (hsv_v > .55)
    if skinish.sum() < 50:
        skinish = cov & (hsv_h > 5) & (hsv_h < 45) & (hsv_s > .12) & (hsv_s < .55) & (hsv_v > .6)
    sref = np.median(L[skinish], 0)
    dskin = np.linalg.norm(L - sref, axis=-1)
    # v516 — os dominant de chaque texel : la chair n'existe que sur la tête, le cou et les mains/avant-bras
    # (un pan de robe crème a la couleur de la peau mais bouge avec le bassin ou les jambes).
    dom = jo[np.arange(len(jo)), we.argmax(1)]
    tdom = dom[idx[:, 0]]
    bone = np.full((N, N), -1); bone[cov] = tdom[tri[cov]]
    def bones(names_):
        ok_ = np.isin(bone, [k_ for k_, n_ in enumerate(names) if n_ in names_]); return ok_ & cov
    skinbone = bones({'Head', 'head_end', 'headfront', 'neck', 'LeftHand', 'RightHand', 'LeftForeArm', 'RightForeArm'})
    lowbone = bones({'Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'})
    skin = by_island(cov & (dskin < tune.get('skin', 16)), .3) & by_island(skinbone, .5)
    zone = np.zeros((N, N), np.uint8)
    zone[skin] = 1
    # Cheveux : parmi les familles de couleurs des pièces qui touchent la tête, celle qui reste en haut du modèle
    # (un chapeau ou une capuche a la couleur de la robe, présente jusqu'aux pieds).
    yy = np.zeros((N, N)); yy[cov] = ((ty - ty.min()) / (ty.max() - ty.min()))[tri[cov]]
    hn = cov & touch & ~skin
    hair = np.zeros((N, N), bool)
    if hn.sum() > 30:
        lb2, cc2 = kmeans(L[hn], 4)
        cnt2 = np.bincount(lb2, minlength=4)
        best_q, best_s = None, -1
        for q in np.argsort(-cnt2)[:3]:
            if cc2[q][0] < 12 or cnt2[q] < .12 * cnt2.sum(): continue
            m = cov & ~skin & (np.linalg.norm(L - cc2[q], axis=-1) < tune.get('hair', 24))
            sc = (yy[m] > .55).mean()
            if sc > best_s: best_q, best_s = q, sc
        if best_q is not None:
            near = cov & ~skin & (np.linalg.norm(L - cc2[best_q], axis=-1) < tune.get('hair', 24))
            # mèches longues : pièces surtout couleur cheveux, même sans poids sur la tête
            hair = (near & touch) | (by_island(near, .5) & (yy > .45) & ~lowbone)
            zone[hair] = 3
    # Tenue : familles de couleurs du reste des pièces qui ne touchent pas la tête.
    body = cov & ~skin & ~hair & ~touch
    k = tune.get('k', 3)
    # v516 — familles regroupées par teinte (a, b) plus que par clarté : un violet clair et un violet sombre
    # restent la même tenue (sinon la robe se teinte par taches).
    wl = tune.get('wl', .35)
    F = np.concatenate([L[..., 1:], L[..., :1] * wl], -1)
    lb, cc = kmeans(F[body], k + 3, seed=3)
    # familles de même teinte (écart a,b faible) fusionnées : clair et sombre d'une même étoffe
    grp = list(range(len(cc)))
    def gf(x):
        while grp[x] != x: x = grp[x]
        return x
    chrom = np.hypot(cc[:, 0], cc[:, 1])
    for i in range(len(cc)):
        for j in range(i + 1, len(cc)):
            if np.linalg.norm(cc[i, :2] - cc[j, :2]) < tune.get('merge', 15) and min(chrom[i], chrom[j]) > 8:
                grp[gf(j)] = gf(i)
    roots = sorted({gf(i) for i in range(len(cc))}); rid = {r: n for n, r in enumerate(roots)}
    lb = np.array([rid[gf(v)] for v in range(len(cc))])[lb]
    cc = np.array([np.average(F[body][lb == n], 0) for n in range(len(roots))])
    cnt = np.bincount(lb, minlength=len(cc))
    order = np.argsort(-cnt)[:k]
    # Yeux : peints sur les pièces du visage (tête, face avant, part de chair). Iris bleu : sa teinte suffit ;
    # sinon (iris brun), taches sombres arrondies — les sourcils, allongés, restent aux cheveux.
    chroma = np.hypot(L[..., 1], L[..., 2])
    white = (L[..., 0] > 45) & (chroma < 12)
    ids = isl[cov]; base = ids.min(); ids = ids - base
    tot = np.bincount(ids)
    def frac(m):
        return np.bincount(ids, weights=m[cov], minlength=len(tot)) / np.maximum(tot, 1)
    fr_front = np.bincount(ids, weights=front[cov], minlength=len(tot)) / np.maximum(tot, 1)
    ok = (frac(touch) > .5) & (fr_front > .2) & (frac(skin) > .15)
    facep = np.zeros((N, N), bool); facep[cov] = ok[ids]
    facep &= head & (front > .1)
    blue = facep & (hsv_h > 180) & (hsv_h < 260) & (hsv_s > .3) & (hsv_v > .15)
    # 1) iris bleus peints sur le visage : taches de cette teinte (pas les reflets sur les cheveux)
    lab_, n_ = ndimage.label(blue, np.ones((3, 3)))
    eye = np.zeros((N, N), bool)
    for i, sl in enumerate(ndimage.find_objects(lab_), 1):
        m = lab_[sl] == i; a_ = m.sum(); h_, w_ = m.shape
        if a_ >= 12 and max(h_, w_) / max(1, min(h_, w_)) < 2.6 and a_ / (h_ * w_) > .3:
            eye[sl] |= ndimage.binary_fill_holes(m)
    eye = ndimage.binary_dilation(eye, iterations=1) & facep & ~skin & ~white
    # 2) globes oculaires à part : petites pièces de la tête tournées vers l'avant, avec du blanc et sans chair
    ball = (frac(touch) > .5) & (fr_front > .5) & (frac(white) > .12) & (frac(skin) < .1) & (tot < .003 * N * N) & (tot > 30)
    balls = np.zeros((N, N), bool); balls[cov] = ball[ids]
    eye |= balls & ~white & (L[..., 0] > 8)
    hair &= ~eye; zone[zone == 3] = 0; zone[hair] = 3
    zone[eye] = 2
    # Mèches : dans les pièces presque entièrement « cheveux », les reflets clairs et les ombres en font partie aussi.
    hisl = (frac(hair) > .7) & ((frac(touch) > .5) | (np.bincount(ids, weights=yy[cov], minlength=len(tot)) / np.maximum(tot, 1) > .3))
    hm = np.zeros((N, N), bool); hm[cov] = hisl[ids]
    hm &= ~skin & ~eye & (zone != 1)
    zone[hm] = 3; hair |= hm
    # Visage : la chair ombrée ou rosée (joues, bord des sourcils) suit aussi la peau.
    more = facep & (zone == 0) & (dskin < tune.get('face', 30)) & ~white
    zone[more] = 1; skin |= more
    bmask = cov & (zone == 0)
    dall = np.stack([np.linalg.norm(F[bmask] - c, axis=-1) for c in cc], -1)
    near = np.argmin(dall, 1)
    rank = {q: r for r, q in enumerate(order)}
    z = np.zeros(bmask.sum(), np.uint8)
    for q, r in rank.items():
        z[near == q] = 4 + r  # les familles secondaires (petits détails) gardent leur couleur d'origine
    # reflets et ombres d'une famille (même teinte, autre clarté) : rattachés à elle
    rest = z == 0
    if rest.any():
        dab = np.stack([np.linalg.norm(F[bmask][rest][:, :2] - cc[q][:2], axis=-1) for q in order], -1)
        j = dab.argmin(1); okr = dab[np.arange(len(j)), j] < tune.get('hue', 18)
        zz = np.zeros(rest.sum(), np.uint8); zz[okr] = 4 + j[okr]; z[rest] = zz
    lim = np.where(touch[bmask], 14, 1e9)  # sur la tête (chapeau, capuche), seulement ce qui ressemble vraiment à la tenue
    z[dall[np.arange(len(near)), near] >= lim] = 0
    zone[bmask] = z
    # Taches isolées : chaque texel de tenue prend la zone majoritaire autour de lui (fenêtre 5×5, même pièce).
    sel = cov & ((zone == 0) | (zone >= 4)) & ~touch
    cnts = np.stack([ndimage.uniform_filter(((zone == v) & sel).astype(np.float32), 5) for v in (0, 4, 5, 6)], -1)
    maj = np.array([0, 4, 5, 6], np.uint8)[cnts.argmax(-1)]
    zone[sel] = maj[sel]
    # v518 — touches peintes (reflets lavande, liserés) restées sans zone au milieu d'une étoffe :
    # elles prennent la zone majoritaire de leur pièce (sinon elles ressortent en blanc sur la nouvelle couleur).
    ids2 = isl[cov] - isl[cov].min(); zc = zone[cov]
    best_z = np.zeros(ids2.max() + 1, np.uint8); share = np.zeros(ids2.max() + 1)
    tot2 = np.bincount(ids2)
    for v in (4, 5, 6):
        c_ = np.bincount(ids2, weights=(zc == v), minlength=len(tot2))
        better = c_ > share; best_z[better] = v; share[better] = c_[better]
    clothy = (np.bincount(ids2, weights=(zc >= 4), minlength=len(tot2)) / np.maximum(tot2, 1)) > .6
    fill = (zc == 0) & clothy[ids2] & ~touch[cov]
    zc = zc.copy(); zc[fill] = best_z[ids2][fill]; zone[cov] = zc
    # même pièce, même teinte (reflet ou ombre de l'étoffe) mais rangée dans une autre tenue : elle suit l'étoffe
    Fc = F[cov]; maj = best_z[ids2]
    for v in (4, 5, 6):
        cen = cc[order[v - 4]][:2]
        mv = clothy[ids2] & (maj == v) & (zc >= 4) & (zc != v) & ~touch[cov] & (np.linalg.norm(Fc[:, :2] - cen, axis=-1) < tune.get('same', 26))
        zc[mv] = v
    zone[cov] = zc
    ref = {}
    # Petits trous : on étend chaque zone d'un texel pour couvrir les bords des îlots UV (filtrage bilinéaire).
    img = Image.fromarray(zone * 40)
    grown = np.asarray(img.filter(ImageFilter.MaxFilter(3)))
    zone2 = np.where(zone > 0, zone * 40, grown).astype(np.uint8)
    for zi in range(1, 7):
        m = zone == zi
        if m.sum():
            c = col[m]
            lum = (c @ np.array([.299, .587, .114]))
            ref[ZONES[zi]] = {'rgb': '#%02x%02x%02x' % tuple(int(v * 255) for v in np.median(c, 0)), 'lum': round(float(np.median(lum)), 4), 'area': round(float(m.mean()), 4)}
    # v517 — le nom du masque porte son empreinte : un appareil ne peut pas garder un ancien masque
    # avec les nouvelles couleurs de référence (le cache hors ligne range les images par chemin).
    buf = io.BytesIO(); Image.fromarray(zone2).save(buf, 'PNG', optimize=True)
    import hashlib, glob
    name = 'avatars/mask-%s-%s.png' % (key, hashlib.sha1(buf.getvalue()).hexdigest()[:8])
    for old in glob.glob('assets/avatars/mask-%s*.png' % key):
        if old != 'assets/' + name: os.remove(old)
    open('assets/' + name, 'wb').write(buf.getvalue())
    ref['_mask'] = name
    if debug:
        fm = head & (front > .5) & skin
        ii = isl[fm]; best = np.bincount(ii - ii.min()).argmax() + ii.min()
        ys, xs = np.nonzero(isl == best)
        if len(ys):
            y0, y1, x0, x1 = np.percentile(ys, 2), np.percentile(ys, 98), np.percentile(xs, 2), np.percentile(xs, 98)
            y0, x0 = int(max(0, y0 - 8)), int(max(0, x0 - 8)); y1, x1 = int(min(N, y1 + 8)), int(min(N, x1 + 8))
            ov = (col * 255 * .45 + np.array([[0, 0, 0], [255, 180, 140], [0, 255, 255], [255, 0, 255], [40, 80, 255], [255, 220, 0], [0, 200, 60]], np.uint8)[zone] * .55).astype(np.uint8)
            cr = np.concatenate([(col[y0:y1, x0:x1] * 255).astype(np.uint8), ov[y0:y1, x0:x1]], 1)
            Image.fromarray(cr).resize((cr.shape[1] * 3, cr.shape[0] * 3), Image.NEAREST).save(os.path.join(debug, key + '-face.png'))
        pal = np.array([[0, 0, 0], [255, 180, 140], [0, 255, 255], [255, 0, 255], [40, 80, 255], [255, 220, 0], [0, 200, 60]], np.uint8)
        over = (col * 255 * .45 + pal[zone] * .55).astype(np.uint8)
        Image.fromarray(np.concatenate([(col * 255).astype(np.uint8), over], 1)).save(os.path.join(debug, key + '-zones.png'))
    return ref


def main():
    debug = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
    os.makedirs('assets/avatars', exist_ok=True)
    out = {}
    for k in AVATARS:
        if os.environ.get('ONLY') and k != os.environ['ONLY']: continue
        out[k] = build(k, debug)
        print(k, {z: v['area'] for z, v in out[k].items() if z != '_mask'})
    man = json.load(open('assets/manifest.json'))
    for k, z in out.items():
        man['creatures']['avatar-' + k]['zonesMask'] = z.pop('_mask')
        man['creatures']['avatar-' + k]['zones'] = z
    with open('assets/manifest.json', 'w') as f:
        json.dump(man, f, indent=2, ensure_ascii=False); f.write('\n')


if __name__ == '__main__':
    main()
