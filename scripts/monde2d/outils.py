# Outils d image communs (Blender 5.x + numpy) : lecture/écriture, réduction, détourage, papier découpé.
import bpy, sys, os, json, math
import numpy as np
racine = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
# ---------- entrées / sorties ----------
def lire(chemin):
    im = bpy.data.images.load(chemin); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'
    w, h = im.size; a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1].copy()
    bpy.data.images.remove(im); return a
def ecrire(a, chemin, fmt='PNG'):
    h, w = a.shape[:2]
    im = bpy.data.images.new('o', w, h, alpha=True); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'
    im.pixels = np.clip(a, 0, 1)[::-1].ravel().astype(np.float32)
    im.filepath_raw = chemin; im.file_format = fmt
    if fmt == 'WEBP': bpy.context.scene.render.image_settings.quality = 88
    im.save(); bpy.data.images.remove(im)

# ---------- outils d'image ----------
def rogner(a, seuil=0.04):
    m = a[..., 3] > seuil; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
    return a[ys[0]:ys[-1]+1, xs[0]:xs[-1]+1], (xs[0], ys[0], xs[-1]+1, ys[-1]+1)
def mat_aire(n_in, n_out):
    M = np.zeros((n_out, n_in), np.float32)
    for i in range(n_out):
        a, b = i*n_in/n_out, (i+1)*n_in/n_out
        for j in range(int(math.floor(a)), min(n_in, int(math.ceil(b)))):
            M[i, j] = max(0, min(b, j+1)-max(a, j))
    return M / M.sum(1, keepdims=True)
def reduire(a, w, h):
    """Réduction par moyenne de surface, sur couleurs prémultipliées (pas de halo)."""
    p = a.copy(); p[..., :3] *= p[..., 3:4]
    My, Mx = mat_aire(a.shape[0], h), mat_aire(a.shape[1], w)
    q = np.einsum('yi,ixc->yxc', My, p); q = np.einsum('xj,yjc->yxc', Mx, q)
    al = q[..., 3:4]; q[..., :3] = np.where(al > 1e-4, q[..., :3]/np.maximum(al, 1e-4), 0)
    return q
def flou_boite(x, r):
    if r <= 0: return x
    pad = [(r, r), (r, r)] + [(0, 0)]*(x.ndim-2); p = np.pad(x, pad, mode='edge')
    S = np.cumsum(np.cumsum(p, 0), 1); S = np.pad(S, [(1, 0), (1, 0)] + [(0, 0)]*(x.ndim-2))
    n = 2*r+1; H, W = x.shape[:2]
    return (S[n:n+H, n:n+W] - S[:H, n:n+W] - S[n:n+H, :W] + S[:H, :W]) / (n*n)
def luma(c): return c[..., 0]*0.2126 + c[..., 1]*0.7152 + c[..., 2]*0.0722
def sature(c, k):
    l = luma(c)[..., None]; return np.clip(l + (c-l)*k, 0, 1)
def courbe(c, gam, ctr):
    c = np.clip(c, 0, 1) ** gam; return np.clip((c-0.5)*ctr+0.5, 0, 1)
def kuwahara(c, r):
    """Lissage « peinture » : garde les contours, aplatit les textures."""
    H, W = c.shape[:2]; l = luma(c)
    pad = r; cp = np.pad(c, ((pad, pad), (pad, pad), (0, 0)), mode='edge'); lp = np.pad(l, pad, mode='edge')
    def quad(dy, dx):
        # fenêtre (r+1)x(r+1) dont un coin est le pixel
        ys = slice(pad+dy*0, None)
        def box(x):
            S = np.cumsum(np.cumsum(x, 0), 1); S = np.pad(S, [(1, 0), (1, 0)] + [(0, 0)]*(x.ndim-2))
            n = r+1; out = np.zeros((H, W) + x.shape[2:], np.float32)
            y0 = pad + (0 if dy > 0 else -r); x0 = pad + (0 if dx > 0 else -r)
            Y = np.arange(H)+y0; X = np.arange(W)+x0
            Sy = lambda yy, xx: S[yy][:, xx]
            return (Sy(Y+n, X+n) - Sy(Y, X+n) - Sy(Y+n, X) + Sy(Y, X)) / (n*n)
        m = box(cp); m2 = box(lp*lp); ml = box(lp)
        return m, m2 - ml*ml
    res = None; best = None
    for dy, dx in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        m, v = quad(dy, dx)
        if res is None: res, best = m, v
        else:
            s = v < best; res = np.where(s[..., None], m, res); best = np.where(s, v, best)
    return res
def dilater(m, r):
    out = m.copy()
    for _ in range(r):
        p = np.pad(out, 1); out = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        p = np.pad(out, 1); out = out | (p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:])  # coins
    return out
def eroder(m, r): return ~dilater(~m, r)

def grade_b(a):
    c = a[..., :3]; c = sature(c, 1.38); c = courbe(c, 0.86, 1.14)
    return np.concatenate([c, a[..., 3:]], -1)


def detourer(a, b):
    """Fond noir uni -> transparent : on propage le fond depuis les bords (les traits noirs du dessin, eux, restent)."""
    bg = (a[..., :3].max(-1) < 0.17)
    libre = np.zeros_like(bg); libre[0, :] = bg[0, :]; libre[-1, :] = bg[-1, :]; libre[:, 0] = bg[:, 0]; libre[:, -1] = bg[:, -1]
    for _ in range(900):
        p = np.pad(libre, 1); n = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | libre) & bg
        if (n == libre).all(): break
        libre = n
    m = (~libre) & (b[..., 3] > 0.4)            # fond noir propagé ET détourage fourni : les poches (entre bras et bâton) s'ouvrent
    m = dilater(eroder(m, 1), 1)                          # une ouverture fine retire les traces grises isolées
    m = eroder(dilater(m, 7), 7)                          # une fermeture rebouche les traits sombres que le détourage avait percés
    o = a.copy(); o[..., 3] = m.astype(np.float32); o[~m, :3] = 0; return o
def feuille_dessin(nom, pc, dossier=None):
    """Personnage dessiné à la main : 3 planches (face, profil, dos) de N images sur fond noir."""
    N = pc['images']; brut_f = {}
    for d, fichier in pc['source'].items():
        fp = os.path.join(racine, 'assets', 'monde2d', 'sources', fichier)
        a = detourer(lire(fp), lire(fp.replace('.png', '-decoupe.png'))); cw = a.shape[1]//N
        for i in range(N): brut_f[(d, i)] = a[:, i*cw:(i+1)*cw]
    for i in range(N): brut_f[('gauche', i)] = brut_f[('droite', i)][:, ::-1].copy()
    info = {}
    for k, f in brut_f.items():
        r, bb = rogner(f, .5); ys, xs = np.nonzero(r[..., 3] > .5)
        info[k] = (r, xs.mean())
    ref = max(v[0].shape[0] for v in info.values())
    demi = max(max(cx, v[0].shape[1]-cx) for v in info.values() for cx in [v[1]]); CWd = int(2*demi)+2
    out = {}
    for k, (r, cx) in info.items():
        c = np.zeros((ref, CWd, 4), np.float32); x0 = int(round(CWd/2-cx)); c[ref-r.shape[0]:, x0:x0+r.shape[1]] = r[:, :min(r.shape[1], CWd-x0)]
        out[k] = c
    return out, ['bas', 'gauche', 'haut', 'droite'], N

def papier(a, w, h, bord, pro=3, doux=False):
    r = reduire(a, w, h); r[..., 3] = (r[..., 3] > .45).astype(np.float32)
    p = bord + 3; r = np.pad(r, ((p, p), (p, p), (0, 0)))
    # étale les couleurs sous le bord pour que le lissage ne mélange pas du noir
    c = grade_b(r)[..., :3]
    c = kuwahara(c, pro); c = sature(c, 1.06)
    m = r[..., 3] > .5; pm = dilater(m, bord)
    H, W = m.shape; out = np.zeros((H, W, 4), np.float32)
    crème = np.array([1.0, 0.972, 0.90], np.float32)
    out[pm, :3] = crème; out[m, :3] = c[m]
    # arête de papier : fin liseré ombré au bord extérieur, léger grain
    ext = pm & ~eroder(pm, 2); out[ext, :3] = out[ext, :3] * np.array([0.80, 0.74, 0.66], np.float32)
    rng = np.random.default_rng(7); g = (rng.random((H, W)) - .5) * 0.035
    out[pm, :3] = np.clip(out[pm, :3] + g[pm][:, None], 0, 1); out[pm, 3] = 1
    if doux:   # bord lissé : 1 pixel de dégradé au lieu d'un escalier
        f = pm.astype(np.float32); s = sum(np.roll(np.roll(f, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)) / 9
        out[..., 3] = np.where(pm, 1.0, np.clip(s*1.6, 0, 1)); fond = ~pm & (out[..., 3] > 0); out[fond, :3] = crème*0.8
    # à l'intérieur de la couleur, on garde un petit contour de couleur sombre (dessin au feutre)
    ligne = m & ~eroder(m, 2); out[ligne, :3] = out[ligne, :3] * 0.38
    return out
