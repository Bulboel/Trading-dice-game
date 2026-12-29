# Chapitre 3 : bureau et chevet des jumeaux, zone hors du temps (fonds d'une image), primes et oisillons, Colisée (sable, tribunes, pièces),
# labyrinthe des miroirs (verre violet, parois à miroirs, sol, planche), toit du palais (sol, planche), spectres.
# Exécuté depuis fabriquer_papier.py ou lancer_ch3.py (variables partagées : np, lire, ecrire, reduire, decoupe, finir, meta, S, OUT...).
def fond3(fichier, id_):
    im = lire(os.path.join(S, fichier)); r = reduire(im, 1152, 648); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP'); meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
fond3('meshy-bureau-jumeaux.png', 'bureau'); fond3('meshy-chevet-jumeaux.png', 'chevet'); fond3('meshy-hors-temps.png', 'hors-temps')
# --- pièces des planches (fond magenta)
decoupe('meshy-primes-oisillons-magenta.png', {'tableau-primes': (35, 490, 25, 500, 34), 'tableau-primes-or': (530, 955, 25, 500, 34), 'nid-oisillons': (30, 500, 515, 985, 30), 'enseigne-colibri': (560, 960, 520, 980, 24)})
decoupe('meshy-colisee-magenta.png', {'porte-colisee': (30, 420, 10, 325, 84), 'tonneau-poudre': (475, 655, 30, 320, 18), 'tonneaux-pile': (710, 980, 30, 330, 32), 'cristal-c-rouge': (40, 118, 355, 488, 11),
    'cristal-c-bleu': (135, 215, 355, 488, 11), 'cristal-c-vert': (230, 312, 355, 488, 11), 'cristal-c-jaune': (40, 118, 488, 620, 11), 'cristal-c-blanc': (135, 215, 488, 620, 11), 'cristal-c-violet': (230, 312, 488, 620, 11),
    'loge-honneur': (350, 665, 345, 640, 62), 'armes-colisee': (695, 1000, 335, 650, 46), 'etendard-de': (45, 160, 620, 995, 20), 'barriere-colisee': (200, 525, 720, 970, 40), 'colonne-colisee': (565, 690, 640, 995, 16), 'canards-colisee': (695, 1010, 665, 980, 44)})
decoupe('meshy-labyrinthe-magenta.png', {'porte-soleil': (30, 245, 10, 345, 34), 'porte-lune': (280, 490, 10, 345, 34), 'porte-etoile': (525, 735, 10, 345, 34), 'porte-goutte': (770, 985, 10, 345, 34),
    'dalle-cercle': (25, 185, 380, 550, 24), 'dalle-triangle': (215, 385, 380, 550, 24), 'dalle-carre': (415, 580, 380, 550, 24), 'pont-verre': (620, 1000, 370, 560, 120), 'abime': (25, 260, 585, 825, 46),
    'balance': (285, 525, 575, 850, 54), 'miroir-pied': (545, 690, 565, 975, 20), 'porte-pierre': (725, 1005, 585, 975, 46), 'cordes-a': (35, 210, 860, 985, 14), 'cordes-b': (250, 415, 860, 985, 14)})
decoupe('meshy-toit-magenta.png', {'bassin-or': (20, 405, 30, 360, 112), 'statue-robe': (435, 500, 20, 220, 22), 'balustrade-h': (650, 1005, 105, 260, 60), 'balustrade-v': (105, 175, 390, 685, 14), 'balustrade-angle': (335, 665, 470, 670, 58),
    'banniere-toit': (790, 940, 280, 680, 26), 'cheminee-toit': (70, 210, 700, 990, 22), 'marches-toit': (335, 615, 755, 945, 40), 'porte-escalier-toit': (745, 960, 710, 980, 46)})
# --- spectres : fond magenta sur des tissus translucides : on retrouve la transparence (le vert ne vient que du spectre) et on retire le rose
def spectre(box, id_, w):
    x0, x1, y0, y1 = box; a = lire(os.path.join(S, 'meshy-spectres-magenta.png'))[y0:y1, x0:x1].copy(); M = np.array([1., 0., 1.], np.float32)
    al = np.clip((a[..., 1] - .08) / .82, 0, 1); al = np.where(al < .1, 0, al); c = (a[..., :3] - (1-al[..., None])*M) / np.maximum(al[..., None], .05); c = np.clip(c, 0, 1)
    o = np.concatenate([c, al[..., None]], -1).astype(np.float32); o[..., :3] = np.clip(o[..., :3]*.5 + np.array([.86, .93, 1.], np.float32)*.5, 0, 1)   # teinte pâle commune
    mm = o[..., 3] > .08; pm = dilater(mm[::2, ::2], 1); ys, xs = np.nonzero(pm); k = np.argmin((ys-ys.mean())**2 + (xs-xs.mean())**2); lib = np.zeros_like(pm); lib[ys[k], xs[k]] = True
    for _ in range(900):
        q = np.pad(lib, 1); n_ = (q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:] | lib) & pm
        if (n_ == lib).all(): break
        lib = n_
    gros = np.kron(lib, np.ones((2, 2), bool)); gros = np.pad(gros, ((0, max(0, mm.shape[0]-gros.shape[0])), (0, max(0, mm.shape[1]-gros.shape[1]))))[:mm.shape[0], :mm.shape[1]]; o[..., 3] = np.where(gros, o[..., 3], 0)   # on garde seulement le spectre du centre (le reste vient des voisins)
    finir(o, id_, w, [], (x0, y0))
    p = os.path.join(OUT, id_ + '.webp'); im = lire(p); ecrire(im, p, 'WEBP')
spectre((225, 490, 10, 590), 'spectre-jumeau', 30); spectre((515, 790, 30, 590), 'spectre-jumelle', 30)
spectre((55, 295, 450, 1000), 'spectre-soldat', 24); spectre((400, 625, 500, 1000), 'spectre-soldat-b', 24); spectre((760, 990, 470, 1005), 'spectre-soldat-c', 24)
def tuile(fichier, nom, taille, cle):
    t = lire(os.path.join(S, fichier)); r = reduire(t, taille, taille); r[..., 3] = 1; ecrire(r, os.path.join(OUT, nom + '.webp'), 'WEBP'); meta['sol'][cle] = 'papier/%s.webp' % nom; return r
def raccord_h(face, F):
    Wf = face.shape[1]; wf = np.linspace(0, 1, F)[None, :, None]; fc = face[:, :Wf-F].copy(); fc[:, :F] = face[:, Wf-F:]*(1-wf) + face[:, :F]*wf; return fc
# --- labyrinthe des miroirs : sol bleu glace et argent, dessus de paroi en verre violet, face de paroi à miroirs
tuile('meshy-sol-labyrinthe.png', 'plancher-labyrinthe', 256, 'plancher_labyrinthe')
v = lire(os.path.join(S, 'meshy-verre-violet.png')); v = reduire(v, 256, 256); v[..., 3] = 1; v[..., :3] = np.clip(v[..., :3]*1.25, 0, 1)
ecrire(v, os.path.join(OUT, 'roche-dessus-labyrinthe.webp'), 'WEBP'); meta['sol']['dessus_labyrinthe'] = 'papier/roche-dessus-labyrinthe.webp'
m = lire(os.path.join(S, 'meshy-miroirs-paroi.png'))[50:815]; m = raccord_h(m, 60); m = reduire(m, 640, 330); m[..., 3] = 1
ecrire(m, os.path.join(OUT, 'roche-face-labyrinthe.webp'), 'WEBP'); meta['sol']['face_labyrinthe'] = 'papier/roche-face-labyrinthe.webp'
# --- Colisée : sable, tribunes (face), pierre ocre (dessus)
# sable : l'image d'origine a de longues stries (sable ratissé) qui font « parquet » une fois répétées ; on garde le grain et les cailloux, on adoucit fortement les stries
from PIL import Image, ImageFilter
_sa = lire(os.path.join(S, 'meshy-sable-colisee.png'))[..., :3]; _h, _w = _sa.shape[:2]
def _flou(a, r):
    big = np.tile(a, (3, 3, 1)); im = Image.fromarray((np.clip(big, 0, 1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)); return np.asarray(im, dtype='float32')[_h:2*_h, _w:2*_w]/255.
_bas = _flou(_sa, 46); _moy = _flou(_sa, 90); _fin = _sa - _flou(_sa, 4)
_sable = np.clip(_moy*.5 + _sa.mean((0, 1))*.5 + _fin*1.1 + np.array([.05, .05, .03]), 0, 1)
_t = np.concatenate([_sable, np.ones((_h, _w, 1), 'float32')], 2); r = reduire(_t, 256, 256); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'plancher-colisee.webp'), 'WEBP'); meta['sol']['plancher_colisee'] = 'papier/plancher-colisee.webp'
tr = lire(os.path.join(S, 'meshy-tribunes.png'))
f = raccord_h(tr[18:864], 70); f = reduire(f, 768, 420); f[..., 3] = 1; ecrire(f, os.path.join(OUT, 'roche-face-colisee.webp'), 'WEBP'); meta['sol']['face_colisee'] = 'papier/roche-face-colisee.webp'
pierre = reduire(tr[748:858, 40:1500], 512, 56); r = np.concatenate([pierre, pierre[::-1]], 0); r = np.concatenate([r, r[::-1]], 0); r = np.concatenate([r, r], 1)[:, :256]
r = reduire(np.concatenate([r, r, r, r], 0)[:256*1], 256, 256) if False else np.concatenate([pierre[:, :256], pierre[::-1, :256]]*2, 0)
r = reduire(np.concatenate([np.concatenate([pierre[:, :256], pierre[::-1, :256]], 0)]*2, 0), 256, 256); r[..., 3] = 1; r[..., :3] = np.clip(r[..., :3]*.82, 0, 1)
ecrire(r, os.path.join(OUT, 'roche-dessus-colisee.webp'), 'WEBP'); meta['sol']['dessus_colisee'] = 'papier/roche-dessus-colisee.webp'
# --- toit du palais : dalles crème et or, bleu ardoise pour le dessus, parapet de pierre crème (face)
t = tuile('meshy-toit-sol.png', 'plancher-toit', 256, 'plancher_toit')
bleu = t.copy(); lum = bleu[..., :3].mean(-1, keepdims=True); bleu[..., :3] = np.clip(lum*np.array([.46, .58, 1.0], np.float32)*.82 + .04, 0, 1); ecrire(bleu, os.path.join(OUT, 'roche-dessus-toit.webp'), 'WEBP'); meta['sol']['dessus_toit'] = 'papier/roche-dessus-toit.webp'
fa = reduire(lire(os.path.join(S, 'meshy-toit-sol.png'))[0:500, :], 512, 214); fa[..., 3] = 1
yy = np.linspace(0, 1, 214)[:, None, None]; fa[..., :3] = np.clip(fa[..., :3]*(1.02 - .22*yy), 0, 1)
fa[:10, :, :3] = np.array([.98, .86, .5], np.float32); fa[10:14, :, :3] *= .8; fa[-6:, :, :3] *= .72
ecrire(fa, os.path.join(OUT, 'roche-face-toit.webp'), 'WEBP'); meta['sol']['face_toit'] = 'papier/roche-face-toit.webp'
