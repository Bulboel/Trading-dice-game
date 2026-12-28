# Transforme les rendus 3D bruts en images « dessinées » : pixel art (A) et découpe de papier (B).
# blender -b -P stylise.py -- dossier_brut dossier_perso sortie_assets
import bpy, sys, os, json, math
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from commun import args

brut, persos, sortie = args()[:3]
racine = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CFG = json.load(open(os.path.join(os.path.dirname(__file__), 'tailles.json')))
K = CFG['k_papier']                                   # facteur de résolution du style papier
os.makedirs(os.path.join(sortie, 'a'), exist_ok=True); os.makedirs(os.path.join(sortie, 'b'), exist_ok=True)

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

# ---------- couleur : OKLab ----------
def vers_oklab(c):
    c = np.clip(c, 0, 1); l = np.where(c <= 0.04045, c/12.92, ((c+0.055)/1.055)**2.4)
    r, g, b = l[..., 0], l[..., 1], l[..., 2]
    L = np.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b); M = np.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b); S = np.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b)
    return np.stack([0.2104542553*L+0.7936177850*M-0.0040720468*S, 1.9779984951*L-2.4285922050*M+0.4505937099*S, 0.0259040371*L+0.7827717662*M-0.8086757660*S], -1)
def depuis_oklab(o):
    L, a, b = o[..., 0], o[..., 1], o[..., 2]
    l = (L+0.3963377774*a+0.2158037573*b)**3; m = (L-0.1055613458*a-0.0638541728*b)**3; s = (L-0.0894841775*a-1.2914855480*b)**3
    r = 4.0767416621*l-3.3077115913*m+0.2309699292*s; g = -1.2684380046*l+2.6097574011*m-0.3413193965*s; bb = -0.0041960863*l-0.7034186147*m+1.7076147010*s
    lin = np.clip(np.stack([r, g, bb], -1), 0, 1); return np.where(lin <= 0.0031308, lin*12.92, 1.055*lin**(1/2.4)-0.055)
def kmeans(X, k, it=18, seed=3):
    rng = np.random.default_rng(seed); C = X[rng.choice(len(X), k, replace=False)]
    for _ in range(it):
        d = ((X[:, None, :]-C[None])**2).sum(-1); idx = d.argmin(1)
        for j in range(k):
            s = X[idx == j]
            if len(s): C[j] = s.mean(0)
    return C
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32)+0.5)/16 - 0.5
def quantifier(c, pal_lab, pal_rgb, force=0.012):
    H, W = c.shape[:2]; lab = vers_oklab(c)
    lab[..., 0] += np.tile(BAYER, (H//4+1, W//4+1))[:H, :W] * force
    d = ((lab[:, :, None, :]-pal_lab[None, None])**2).sum(-1); return pal_rgb[d.argmin(-1)]

# ---------- passes de style ----------
def grade_a(a):
    c = a[..., :3]
    c = sature(c, 1.5); c = courbe(c, 0.82, 1.22)
    return np.concatenate([c, a[..., 3:]], -1)
def encre(c, al, force=0.10):
    """Traits intérieurs légers : on assombrit là où l'image est plus sombre que son voisinage."""
    l = luma(c); d = flou_boite(l, 1) - l
    return c * (1 - np.clip((d-0.03)*3.2, 0, force*3.2))[..., None] * al[..., None] + c*(1-al[..., None])
def grade_b(a):
    c = a[..., :3]; c = sature(c, 1.38); c = courbe(c, 0.86, 1.14)
    return np.concatenate([c, a[..., 3:]], -1)

def teinter(r, t):
    # Redonne de la couleur aux pierres et toits gris : on mélange une teinte dans les pixels peu colorés.
    if not t: return r
    col = np.array([int(t[0][i:i+2], 16)/255 for i in (1, 3, 5)], np.float32); f = t[1]
    lab = vers_oklab(r[..., :3]); ch = np.hypot(lab[..., 1], lab[..., 2]); m = np.clip(1-ch/0.09, 0, 1)[..., None]*f
    l = luma(r[..., :3])[..., None]; r[..., :3] = np.clip(r[..., :3]*(1-m) + col*np.clip(l*1.7, .25, 1.15)*m, 0, 1); return r
# ---------- construction ----------
pieces = CFG['pieces']; persos_cfg = CFG['persos']; sol = CFG['sol']
# A : réduction + couleurs vives
A = {}
for pid, pc in pieces.items():
    a = lire(os.path.join(brut, f'{pid}_a.png')); a, _ = rogner(a)
    a[..., :3] = kuwahara(a[..., :3], 3)
    w = pc['l']; h = max(1, round(w*a.shape[0]/a.shape[1]))
    r = reduire(a, w, h); r = grade_a(r); r = teinter(r, pc.get('teinte')); r[..., 3] = (r[..., 3] > 0.45).astype(np.float32)
    r[..., :3] = encre(r[..., :3], r[..., 3]); A[pid] = r
sheets_a = {}; sheets_b = {}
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
def feuille_dessin(nom, pc):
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
def feuille(nom, pc):
    if 'source' in pc: return feuille_dessin(nom, pc)
    """Planche d'animation d'un personnage : lignes = bas, gauche, haut, droite ; colonnes = images."""
    dirs = ['bas', 'gauche', 'haut', 'droite']; N = pc['images']; fr = {}
    for d in dirs:
        for i in range(N): fr[(d, i)] = lire(os.path.join(persos, f'{nom}_{d}_{i}.png'))
    xs0 = min(rogner(f)[1][0] for f in fr.values()); ys0 = min(rogner(f)[1][1] for f in fr.values())
    xs1 = max(rogner(f)[1][2] for f in fr.values()); ys1 = max(rogner(f)[1][3] for f in fr.values())
    # même cadre pour toutes les images, centré sur le milieu du cadre, pieds en bas
    return {k: f[ys0:ys1, xs0:xs1] for k, f in fr.items()}, dirs, N
for nom, pc in persos_cfg.items():
    fr, dirs, N = feuille(nom, pc)
    hh, ww = next(iter(fr.values())).shape[:2]
    sheets_a[nom] = (fr, dirs, N, pc)
# palette : couleurs des décors et des personnages + couleurs de sol choisies à la main
ech = []
for r in A.values():
    m = r[..., 3] > .5; ech.append(r[m][:, :3][::max(1, m.sum()//5000)])
for nom, (fr, dirs, N, pc) in sheets_a.items():
    for k, f in fr.items():
        if k[1] % 2: continue
        h = pc['h']; w = max(1, round(f.shape[1]*h/f.shape[0])); r = grade_a(reduire(f, w, h)); m = r[..., 3] > .5
        ech.append(r[m][:, :3][::max(1, m.sum()//800)])
ech = np.concatenate(ech); lab = vers_oklab(ech)
C = kmeans(lab.astype(np.float32), CFG['couleurs'])
fixes = np.array([[int(h[i:i+2], 16)/255 for i in (1, 3, 5)] for h in CFG['couleurs_fixes']], np.float32)
pal_lab = np.concatenate([C, vers_oklab(fixes)]).astype(np.float32); pal_rgb = depuis_oklab(pal_lab).astype(np.float32)
json.dump({'couleurs': ['#%02x%02x%02x' % tuple(int(round(v*255)) for v in c) for c in pal_rgb]}, open(os.path.join(sortie, 'a', 'palette.json'), 'w'))
SOMBRE = int(np.argmin(vers_oklab(pal_rgb)[:, 0]))
def contour(r, pal_lab, pal_rgb):
    """Quantifie, puis ajoute 1 px de trait sombre autour de la silhouette (teinté par la couleur voisine)."""
    m = r[..., 3] > .5; q = quantifier(r[..., :3], pal_lab, pal_rgb); q[~m] = 0
    H, W = m.shape; bord = dilater(m, 1) & ~m
    pm = np.pad(m, 1); pq = np.pad(q, ((1, 1), (1, 1), (0, 0)))
    # couleur de trait : la couleur voisine assombrie, rapprochée de la palette
    acc = np.zeros((H, W, 3), np.float32); cnt = np.zeros((H, W, 1), np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            mm = pm[1+dy:1+dy+H, 1+dx:1+dx+W]; qq = pq[1+dy:1+dy+H, 1+dx:1+dx+W]
            acc += qq*mm[..., None]; cnt += mm[..., None]
    moy = acc/np.maximum(cnt, 1); lab_t = vers_oklab(moy); lab_t[..., 0] *= 0.30; lab_t[..., 1:] *= 0.9
    tr = quantifier(depuis_oklab(lab_t), pal_lab, pal_rgb, 0)
    sortie_img = np.zeros((H, W, 4), np.float32); sortie_img[..., :3] = q; sortie_img[..., 3] = m
    sortie_img[bord, :3] = tr[bord]; sortie_img[bord, 3] = 1
    return sortie_img
def avec_marge(r, n=1):
    return np.pad(r, ((n, n), (n, n), (0, 0)))
meta = {'pieces': {}, 'persos': {}, 'k': K}
for pid, r in A.items():
    o = contour(avec_marge(r), pal_lab, pal_rgb); ecrire(o, os.path.join(sortie, 'a', pid+'.png'))
    meta['pieces'][pid] = {'aw': o.shape[1], 'ah': o.shape[0]}
for nom, (fr, dirs, N, pc) in sheets_a.items():
    h = pc['h']; hh, ww = next(iter(fr.values())).shape[:2]; w = max(1, round(ww*h/hh))
    cellule = (w+2, h+2); sh = np.zeros((cellule[1]*4, cellule[0]*N, 4), np.float32)
    for ri, d in enumerate(dirs):
        for i in range(N):
            r = grade_a(reduire(fr[(d, i)], w, h)); r[..., 3] = (r[..., 3] > .45)
            r[..., :3] = encre(r[..., :3], r[..., 3], .08)
            sh[ri*cellule[1]:(ri+1)*cellule[1], i*cellule[0]:(i+1)*cellule[0]] = contour(avec_marge(r), pal_lab, pal_rgb)
    ecrire(sh, os.path.join(sortie, 'a', f'perso-{nom}.png'))
    meta['persos'][nom] = {'aw': cellule[0], 'ah': cellule[1], 'n': N}

# B : papier découpé, haute résolution
def papier(a, w, h, bord, pro=3):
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
    # à l'intérieur de la couleur, on garde un petit contour de couleur sombre (dessin au feutre)
    ligne = m & ~eroder(m, 2); out[ligne, :3] = out[ligne, :3] * 0.38
    return out
for pid, pc in pieces.items():
    a = lire(os.path.join(brut, f'{pid}_b.png')); a, _ = rogner(a)
    w = pc['l']*K; h = max(1, round(w*a.shape[0]/a.shape[1]))
    o = papier(a, w, h, bord=max(3, int(K*1.4)))
    ecrire(o, os.path.join(sortie, 'b', pid+'.webp'), 'WEBP')
    meta['pieces'][pid].update({'bw': o.shape[1], 'bh': o.shape[0], 'bord': max(3, int(K*1.4))+3})
for nom, (fr, dirs, N, pc) in sheets_a.items():
    h = pc['h']*K; hh, ww = next(iter(fr.values())).shape[:2]; w = max(1, round(ww*h/hh)); bd = max(3, int(K*1.2))
    cw, ch = w+2*(bd+3), h+2*(bd+3); sh = np.zeros((ch*4, cw*N, 4), np.float32)
    for ri, d in enumerate(dirs):
        for i in range(N):
            o = papier(fr[(d, i)], w, h, bd, 2)
            sh[ri*ch:(ri+1)*ch, i*cw:(i+1)*cw] = o[:ch, :cw]
    ecrire(sh, os.path.join(sortie, 'b', f'perso-{nom}.webp'), 'WEBP')
    meta['persos'][nom].update({'bw': cw, 'bh': ch, 'bord': bd+3})
json.dump(meta, open(os.path.join(sortie, 'sprites.json'), 'w'), indent=1)
print('FINI', len(pal_rgb), 'couleurs')
