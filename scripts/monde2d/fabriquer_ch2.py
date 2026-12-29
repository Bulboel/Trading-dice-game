# Chapitre 2 : abords du palais (une grande image : façade + place prolongée + départ d'escalier), brumes féeriques (maisons, tour, décors sur fond cyan),
# prairie lavande (sol), sentier crème, intérieurs de la guilde des mages et de la reine des fées.  Exécuté depuis fabriquer_papier.py (variables partagées).
def cle_cyan(a):
    d = np.sqrt(a[..., 0]**2 + (1-a[..., 1])**2 + (1-a[..., 2])**2); cand = d < 0.45
    libre = np.zeros_like(cand); libre[0, :] = cand[0, :]; libre[-1, :] = cand[-1, :]; libre[:, 0] = cand[:, 0]; libre[:, -1] = cand[:, -1]
    for _ in range(2500):
        p = np.pad(libre, 1); n = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | libre) & cand
        if (n == libre).all(): break
        libre = n
    m = eroder(~libre, 1); o = a.copy(); o[..., 3] = m; return o
decoupe('meshy-batiments-feeriques-cyan.png', {'maison-pachie': (55, 810, 5, 560, 232), 'tour-guilde': (940, 1225, 5, 665, 78), 'hobbit-vert': (405, 855, 545, 860, 92), 'hobbit-rose': (1130, 1520, 475, 855, 84)}, cle_cyan)
decoupe('meshy-decors-feeriques-cyan.png', {'champi-bleus-feerie': (15, 285, 65, 405, 40), 'champi-violet': (315, 615, 40, 410, 52), 'bouquet-feerique': (620, 950, 105, 405, 46), 'lanterne-liane': (965, 1165, 30, 420, 30),
    'brume-nuage': (1190, 1530, 100, 385, 84), 'arbre-lumieres': (5, 380, 410, 815, 108), 'anneau-champis': (360, 685, 505, 800, 70), 'pas-japonais': (680, 895, 465, 805, 34),
    'fontaine-feerique': (905, 1215, 485, 815, 82), 'arbre-cristal': (1200, 1530, 415, 820, 96)}, cle_cyan)
# sol : la prairie lavande (tuile fournie, répétée) et un sentier crème-lavande, jamais de dalles brunes
pl = lire(os.path.join(S, 'meshy-prairie-lavande.png')); pt = reduire(pl, 256, 256); pt[..., 3] = 1; ecrire(pt, os.path.join(OUT, 'prairie-lavande.webp'), 'WEBP'); meta['sol']['lavande'] = 'papier/prairie-lavande.webp'
cr = reduire(pl[200:520, 200:520].copy(), 192, 192); lum = cr[..., :3].mean(axis=2, keepdims=True); cr[..., :3] = np.clip(lum*.35 + np.array([1., .9, .7], np.float32)*.75 + (cr[..., :3]-lum)*.15, 0, 1); cr[..., 3] = 1
ecrire(raccorder(cr), os.path.join(OUT, 'sentier-creme.webp'), 'WEBP'); meta['sol']['creme'] = 'papier/sentier-creme.webp'
# intérieurs d'une seule image
def fond_image(fichier, id_):
    im = lire(os.path.join(S, fichier)); r = reduire(im, 1152, 648); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP'); meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
fond_image('meshy-guilde-interieur.png', 'guilde'); fond_image('meshy-reine-fees-interieur.png', 'reine-fees')
# abords du palais : façade reçue en haut, place dallée gris pâle prolongée vers le sud, grand escalier qui descend au milieu du bord sud
fa = lire(os.path.join(S, 'meshy-palais-facade.png')); PW, PH = 1536, 2240
toile = np.ones((PH, PW, 4), np.float32); toile[:864] = fa
bande = fa[775:864, :, :3].copy()
for k_, y_ in enumerate(range(864, PH, 89)):
    h_ = min(89, PH - y_); b_ = np.roll(bande if k_ % 2 == 0 else bande[::-1], 411*(k_+1), axis=1)[:h_]; toile[y_:y_+h_, :, :3] = b_
# escalier : une fosse sombre à marches grises, bordée de murets de pierre
sx0, sx1, sy0 = 640, 896, 1930
gris = np.array([.74, .74, .72], np.float32)
for y_ in range(sy0, PH):
    t_ = (y_-sy0)/(PH-sy0); marche = int((y_-sy0)/34); dy_ = (y_-sy0) % 34; f_ = (1.22 if dy_ < 5 else .86 - .24*dy_/34.) - .09*marche
    toile[y_, sx0:sx1, :3] = np.clip(gris*f_, 0, 1)
for x_ in (sx0-26, sx1): toile[sy0-6:PH, x_:x_+26, :3] = np.array([.82, .81, .76], np.float32)
toile[sy0-6:sy0, sx0-26:sx1+26, :3] = np.array([.86, .85, .8], np.float32)
toile[sy0:sy0+4, sx0:sx1, :3] = np.array([.9, .9, .88], np.float32)
ombre = np.clip((np.arange(PH-sy0)/(PH-sy0))**1.4, 0, 1)[:, None, None]*.45; toile[sy0:, sx0:sx1, :3] *= (1-ombre)
ecrire(toile, os.path.join(OUT, 'fond-palais-abords.webp'), 'WEBP'); meta['fonds']['palais-abords'] = {'image': 'papier/fond-palais-abords.webp', 'w': PW, 'h': PH, 'k': 4}
# variantes de teinte des pièces de roche : une seule famille de teintes par lieu (arche, escaliers de roche)
for id_ in ('tunnel-roche', 'escalier-roche-haut', 'escalier-roche-bas'):
    src_ = lire(os.path.join(OUT, id_ + '.webp'))
    for k_ in ('grotte', 'myco'):
        v_ = coloriser(src_, TEINTES[k_][0], .9); v_[..., :3] = np.clip(v_[..., :3]*1.35, 0, 1); ecrire(v_, os.path.join(OUT, '%s-%s.webp' % (id_, k_)), 'WEBP'); meta['pieces']['%s-%s' % (id_, k_)] = dict(meta['pieces'][id_])
