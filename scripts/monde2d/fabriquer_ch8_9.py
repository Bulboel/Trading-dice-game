# Chapitres 8 et 9 : pièces des planches (fond magenta), sols à répéter, fonds d'une image (auberge, boutique, rêve).
# Exécuté par lancer_ch8_9.py (variables partagées : np, lire, ecrire, reduire, decoupe, finir, meta, S, OUT, K...).
from PIL import Image, ImageFilter
def tuile(fichier, nom, taille, cle, f=None):
    t = lire(os.path.join(S, fichier)); r = reduire(t, taille, taille); r[..., 3] = 1
    if f: r = f(r)
    ecrire(r, os.path.join(OUT, nom + '.webp'), 'WEBP'); meta['sol'][cle] = 'papier/%s.webp' % nom; return r
def fond16(fichier, id_, f=None):
    im = lire(os.path.join(S, fichier)); r = reduire(im, 1152, 648); r[..., 3] = 1
    if f: r = f(r)
    ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP'); meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
def teinte(mul, add=(0, 0, 0)):
    return lambda r: np.concatenate([np.clip(r[..., :3]*np.array(mul, np.float32) + np.array(add, np.float32), 0, 1), r[..., 3:]], -1)

# ------------------------------------------------------------------ chapitre 8 : neige
decoupe('ch8-planche-neige.png', {
    'ne-sapin': (10, 275, 10, 418, 50), 'ne-sapin-petit': (280, 485, 95, 420, 40), 'ne-buisson': (490, 725, 178, 412, 30), 'ne-rocher': (735, 1010, 172, 415, 48),
    'ne-panneau': (25, 195, 428, 720, 26), 'ne-congere': (480, 775, 520, 692, 56), 'ne-glace': (190, 480, 498, 690, 54), 'ne-arbre-mort': (205, 480, 688, 1005, 50), 'ne-bois': (520, 825, 785, 1008, 42),
    'ne-esprit-rouge': (775, 892, 436, 572, 18), 'ne-esprit-bleu': (893, 1008, 436, 572, 18), 'ne-esprit-vert': (775, 892, 573, 702, 18), 'ne-esprit-jaune': (893, 1008, 574, 706, 18)})
# les esprits brillent un peu (lueurs douces de leur couleur)
for id_, c in (('rouge', 1), ('bleu', 1), ('vert', 1), ('jaune', 1)): meta['pieces']['ne-esprit-' + id_]['lueurs'] = [[.5, .45, 5.5]]
neige = tuile('ch8-sol-neige.png', 'neige', 256, 'neige')
# neige tassée du chemin : plus bleutée et un peu plus sombre, pour qu'on voie bien la route
def chemin_neige(r):   # neige tassée : plus grise et un peu chaude, vagues aplaties, pour qu'on lise un chemin (et non un cours d'eau)
    m = r[..., :3].mean((0, 1)); c = (r[..., :3]*.4 + m*.6)*np.array([.97, .93, .86], np.float32)*.93
    return np.concatenate([np.clip(c, 0, 1), r[..., 3:]], -1)
tuile('ch8-sol-neige.png', 'neige-chemin', 256, 'neige_chemin', chemin_neige)

# ------------------------------------------------------------------ chapitre 8 : Mirrhol (pierre bleu-gris, bois sombre, fenêtres chaudes)
decoupe('ch8-village-mirrhol.png', {
    'mi-auberge': (10, 458, 15, 455, 170), 'mi-cartographe': (462, 812, 42, 455, 118), 'mi-maison-a': (816, 1172, 75, 458, 128), 'mi-tour': (1228, 1465, 12, 480, 84),
    'mi-maison-b': (22, 414, 478, 830, 124), 'mi-puits': (455, 706, 458, 838, 54), 'mi-lanterne': (808, 988, 488, 835, 30)})
vil = cle_magenta(lire(os.path.join(S, 'ch8-village-mirrhol.png')))

for id_, pts in {'mi-lanterne': [[.5, .5, 4]]}.items(): meta['pieces'][id_]['lueurs'] = pts
meta['pieces']['mi-lanterne']['lueurs'] = [[.78, .74, 3.6]]

# ------------------------------------------------------------------ chapitre 8 : pierre d'Aliam (pierre grise, runes violettes, brume)
al = cle_magenta(lire(os.path.join(S, 'ch8-pierre-aliam.png')))
def piece(img, id_, box, w, pts=(), vide=()):
    x0, x1, y0, y1 = box; c = img[y0:y1, x0:x1].copy()
    for a, b, c0, c1 in vide: c[max(0, c0-y0):max(0, c1-y0), max(0, a-x0):max(0, b-x0), 3] = 0    # zones des pièces voisines qui dépassent dans la case
    finir(plus_gros(c), id_, w, pts, (x0, y0))
piece(vil, 'mi-portail-g', (1035, 1278, 518, 815), 75); piece(vil, 'mi-portail-d', (1278, 1522, 518, 815), 75)   # la porte du village, coupée au milieu des deux battants : ouverte
piece(al, 'al-dolmen', (5, 350, 50, 540), 132); piece(al, 'al-menhir', (350, 522, 72, 540), 50, [(435, 300, 120)]); piece(al, 'al-menhir-petit', (533, 672, 245, 540), 34, [(603, 430, 70)])
piece(al, 'al-grotte', (683, 1010, 100, 545), 108); piece(al, 'al-cairn', (5, 228, 626, 968), 40); piece(al, 'al-ombres', (198, 478, 560, 970), 92)
piece(al, 'al-dalle', (505, 756, 697, 956), 64, [(612, 820, 120)]); piece(al, 'al-brume', (752, 1012, 606, 975), 58)
meta['pieces']['al-ombres']['lueurs'] = [[.19, .4, 2.2], [.47, .18, 2.4], [.76, .5, 2.0]]   # les yeux blancs des ombres

# ------------------------------------------------------------------ chapitre 8 : auberge (fond d'une image) et rêve d'Orcus (le cauchemar du chapitre 4, passé au violet)
fond16('ch8-auberge-interieur.png', 'auberge')
def violet(r):
    R_, G_, B_ = r[..., 0], r[..., 1], r[..., 2]
    o = np.stack([np.clip(.42*R_ + .12*G_ + .35*B_, 0, 1), np.clip(.10*G_ + .06*R_, 0, 1), np.clip(1.05*R_ + .25*B_ + .2*G_, 0, 1), r[..., 3]], -1); return o
fond16('ch8-reve-cauchemar.png', 'reve-orcus', violet)

# ------------------------------------------------------------------ chapitre 9 : Forfalla (pierre blanche, ardoise bleue, argent)
decoupe('ch9-forfalla-batiments.png', {
    'fo-cathedrale': (10, 400, 5, 475, 210), 'fo-auberge': (410, 768, 30, 470, 150), 'fo-boutique': (778, 1125, 25, 462, 142), 'fo-taverne': (1132, 1528, 18, 470, 156),
    'fo-hotel-a': (105, 305, 470, 860, 88), 'fo-hotel-b': (298, 497, 470, 858, 88), 'fo-poste': (578, 975, 440, 856, 150), 'fo-chapelle': (1060, 1396, 462, 862, 118)})
cp = cle_magenta(lire(os.path.join(S, 'ch9-forfalla-camp-lunargent.png')))
for id_, box, w, vide in (('fo-tente-a', (28, 342, 28, 380), 84, ()), ('fo-tente-b', (342, 640, 28, 380), 80, ()), ('fo-banniere', (625, 760, 8, 392), 36, ()), ('fo-ratelier', (768, 1012, 62, 385), 60, ()),
        ('fo-panneau', (36, 328, 382, 690), 62, ()), ('fo-lampadaire', (388, 545, 355, 705), 30, ()), ('fo-etal', (572, 1000, 402, 725), 82, ()),
        ('fo-fontaine', (22, 292, 678, 995), 70, ()), ('fo-statue', (312, 456, 700, 1012), 36, ()), ('fo-banc', (484, 750, 756, 905), 50, [(600, 760, 858, 910)]), ('fo-sacs', (606, 1012, 840, 1004), 74, [(600, 746, 830, 864)])):
    piece(cp, id_, box, w, (), vide)
meta['pieces']['fo-lampadaire']['lueurs'] = [[.78, .27, 3.4]]
# la fontaine et la statue sont « chaudes » : on laisse tel quel. Pavés bleu-gris de Forfalla (rangées droites) :
tuile('ch9-paves-forfalla.png', 'paves-forfalla', 256, 'paves_forfalla')
fond16('ch9-boutique-griselda.png', 'boutique-griselda')

# ------------------------------------------------------------------ personnages sans planche de marche : portraits de dialogue (emotions/) + pièce posée sur la carte (« pnj-… »)
EMO_DIR = os.path.join(R, 'emotions'); HISTOIRE = os.path.join(racine, 'assets', 'story', 'emo')
def sauver_portrait(id_, pose, im, hauteur):
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); im = im.crop(bb)
    im.resize((max(1, round(im.width*hauteur/im.height)), hauteur), Image.LANCZOS).save(os.path.join(EMO_DIR, '%s-%s.webp' % (id_, pose)), 'WEBP', quality=88, method=6)
def liste_portraits(id_, poses): json.dump(poses, open(os.path.join(EMO_DIR, id_ + '-liste.json'), 'w'), ensure_ascii=False)
sys.path.insert(0, ICI); import detourer_pnj
def pnj(id_, im, hauteur, peler=None):   # pièce statique : le personnage debout, détouré et bordé comme les héros (detourer_pnj.py, depuis la plus grande source)
    r, m = detourer_pnj.sprite_pnj(im, hauteur, peler=peler); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP'); meta['pieces'][id_] = m
def depuis_histoire(id_, poses, hauteur, pnj_pose=None, hauteur_pnj=48, peler=None, nom_pnj=None):   # poses = {nom: numéro de l'image assets/story/emo/<fichier>-<n>.webp}
    fichier, table = poses
    for nom, n in table.items(): sauver_portrait(id_, nom, Image.open(os.path.join(HISTOIRE, '%s-%d.webp' % (fichier, n))).convert('RGBA'), hauteur)
    liste_portraits(id_, list(table))
    if pnj_pose: pnj(nom_pnj or 'pnj-' + id_, Image.open(os.path.join(HISTOIRE, '%s-%d.webp' % (fichier, table[pnj_pose]))).convert('RGBA'), hauteur_pnj, peler)
depuis_histoire('bosco', ('bosco', {'neutre': 2, 'triste': 1, 'surpris': 3, 'reflechit': 4}), 380, 'neutre', 30, peler=0)
depuis_histoire('vanessa', ('vanessa', {'neutre': 1, 'joyeux': 2, 'reflechit': 3, 'surpris': 4, 'peur': 5}), 400, 'neutre', 46)
depuis_histoire('griselda', ('griselda', {'neutre': 1, 'fier': 2, 'colere': 3, 'triste': 4, 'peur': 5, 'etourdi': 6}), 380, 'fier', 46)
depuis_histoire('soldat', ('soldat-de-lunargent', {'neutre': 2, 'joyeux': 1, 'tire': 3, 'triste': 4, 'peur': 5, 'etourdi': 6}), 420, 'neutre', 52, nom_pnj='pnj-garde-lunargent')
depuis_histoire('orcus', ('orcus', {'neutre': 1, 'parle': 2, 'furieux': 3, 'surpris': 4, 'fier': 5}), 520, 'neutre', 68)
pnj('pnj-caleizis', Image.open(os.path.join(HISTOIRE, 'caleizis-2.webp')).convert('RGBA'), 52)
depuis_histoire('vent', ('elementaire-de-vent-majeur', {'neutre': 2, 'joyeux': 1, 'colere': 3, 'triste': 4, 'peur': 5}), 470, 'colere', 120, peler=0)
# Velmarys : seule la pose « neutre » existait ; on ajoute les autres poses sous le même identifiant
vel = {'neutre': 2, 'parle': 1, 'tire': 3, 'furieux': 4, 'surpris': 7, 'etourdi': 8}
for nom, n in vel.items():
    if nom != 'neutre': sauver_portrait('velmarys', nom, Image.open(os.path.join(HISTOIRE, 'velmarys-%d.webp' % n)).convert('RGBA'), 420)
liste_portraits('velmarys', list(vel)); pnj('pnj-velmarys', Image.open(os.path.join(racine, 'assets', 'story', 'velmarys-chibi.webp')).convert('RGBA'), 52)
# Matrick (planche de Jo : 3 x 3, fond magenta)
mp = cle_magenta(lire(os.path.join(S, 'ch8-matrick-chibi.png')))
CASES = {'neutre': (30, 330, 0, 335), 'parle': (370, 680, 0, 335), 'reflechit': (715, 1000, 0, 335), 'surpris': (30, 330, 335, 665), 'joyeux': (370, 680, 335, 665), 'triste': (715, 1000, 335, 665),
         'colere': (30, 330, 665, 1000), 'peur': (370, 680, 665, 1000), 'clin': (715, 1000, 665, 1000)}
for nom, (x0, x1, y0, y1) in CASES.items():
    c = plus_gros(mp[y0:y1, x0:x1].copy()); im = Image.fromarray((np.clip(c, 0, 1)*255 + .5).astype(np.uint8), 'RGBA'); sauver_portrait('matrick', nom, im, 430)
    if nom == 'neutre': pnj('pnj-matrick', im, 46, peler=0)
liste_portraits('matrick', list(CASES))

# ------------------------------------------------------------------ Jhimm aux cheveux bruns (Forfalla, du chapitre 9 au début du 12) : en attendant les vraies images de Jo, copies de Jhimm blond.
# POUR REMPLACER : déposer les vraies images à la place de papier/perso-jhimm-brun*.webp et emotions/jhimm-brun-<pose>.webp (le script ne réécrit jamais un fichier déjà là).
import shutil
jb = json.loads(json.dumps(meta['persos']['jhimm']))
if 'course' in jb: jb['course']['img'] = 'papier/perso-jhimm-brun-course.webp'
meta['persos']['jhimm-brun'] = jb
for a, b in (('perso-jhimm.webp', 'perso-jhimm-brun.webp'), ('perso-jhimm-course.webp', 'perso-jhimm-brun-course.webp')):
    if not os.path.exists(os.path.join(OUT, b)): shutil.copy(os.path.join(OUT, a), os.path.join(OUT, b))
for pose in json.load(open(os.path.join(EMO_DIR, 'jhimm-liste.json'))):
    d = os.path.join(EMO_DIR, 'jhimm-brun-%s.webp' % pose)
    if not os.path.exists(d): shutil.copy(os.path.join(EMO_DIR, 'jhimm-%s.webp' % pose), d)
shutil.copy(os.path.join(EMO_DIR, 'jhimm-liste.json'), os.path.join(EMO_DIR, 'jhimm-brun-liste.json'))

# ------------------------------------------------------------------ la grotte des ombres : la roche des grottes (grise-bleue) passée au gris-violet, comme les runes d'Aliam
from PIL import Image as _I
for src, cle, nom in (('roche-dessus-grotte', 'dessus_ombres', 'roche-dessus-ombres'), ('roche-face-grotte', 'face_ombres', 'roche-face-ombres'), ('plancher-grotte', 'plancher_ombres', 'plancher-ombres')):
    t = lire(os.path.join(OUT, src + '.webp')); t[..., :3] = np.clip(t[..., :3]*np.array([1.02, .92, 1.06], np.float32)*.74, 0, 1)
    ecrire(t, os.path.join(OUT, nom + '.webp'), 'WEBP'); meta['sol'][cle] = 'papier/%s.webp' % nom
