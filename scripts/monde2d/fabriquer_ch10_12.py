# Chapitres 10 à 12 : égouts de Forfalla (pierre grise verdie de mousse), temple de Forfalla, temple d'Égide, seuil de guérison, porte de brindilles, personnages.
# Exécuté par lancer_ch10_12.py (variables partagées : np, lire, ecrire, reduire, decoupe, finir, plus_gros, meta, S, OUT, K...).
from PIL import Image
def tuile(fichier, nom, taille, cle, f=None):
    t = lire(os.path.join(S, fichier)); r = reduire(t, taille, taille); r[..., 3] = 1
    if f: r = f(r)
    ecrire(r, os.path.join(OUT, nom + '.webp'), 'WEBP'); meta['sol'][cle] = 'papier/%s.webp' % nom; return r
def fond16(fichier, id_):
    im = lire(os.path.join(S, fichier)); r = reduire(im, 1152, 648); r[..., 3] = 1
    ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP'); meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
def piece(img, id_, box, w, pts=(), vide=()):
    x0, x1, y0, y1 = box; c = img[y0:y1, x0:x1].copy()
    for a, b, c0, c1 in vide: c[max(0, c0-y0):max(0, c1-y0), max(0, a-x0):max(0, b-x0), 3] = 0
    finir(plus_gros(c), id_, w, pts, (x0, y0))

# ------------------------------------------------------------------ égouts : sol, parois, eau, pièces de la planche
dessus = lire(os.path.join(S, 'ch10-dessus-egout.png')); dessus = reduire(dessus, 256, 256); dessus[..., 3] = 1
def eclaircir(a, g):   # le plancher est nettement plus clair que le dessus des murs : on lit tout de suite où l'on marche
    o = a.copy(); o[..., :3] = np.clip(a[..., :3]*np.array([1.0, 1.0, 1.02], np.float32)*g + .02, 0, 1); return o
d_ = dessus.copy(); d_[..., :3] = np.clip((d_[..., :3]-.5)*.9 + .5, 0, 1)*.78
ecrire(d_, os.path.join(OUT, 'roche-dessus-egout.webp'), 'WEBP'); meta['sol']['dessus_egout'] = 'papier/roche-dessus-egout.webp'
p_ = eclaircir(dessus, 1.9); p_[..., :3] = np.clip(p_[..., :3]*np.array([1.0, 1.04, 1.0], np.float32), 0, 1)
ecrire(p_, os.path.join(OUT, 'plancher-egout.webp'), 'WEBP'); meta['sol']['plancher_egout'] = 'papier/plancher-egout.webp'
# face des parois : la bande de briques (rognée du blanc), doublée en miroir pour que le raccord horizontal soit invisible
fp = lire(os.path.join(S, 'ch10-face-paroi-egout.png')); nonblanc = np.nonzero(((1 - fp[..., :3]).sum(-1) > .12).mean(1) > .5)[0]; fp = fp[nonblanc.min()+2:nonblanc.max()-1]
fp2 = np.concatenate([fp, fp[:, ::-1]], 1); fp2 = reduire(fp2, 1024, round(1024*fp2.shape[0]/fp2.shape[1])); fp2[..., 3] = 1; fp2[..., :3] = np.clip(fp2[..., :3]*.92, 0, 1)
ecrire(fp2, os.path.join(OUT, 'roche-face-egout.webp'), 'WEBP'); meta['sol']['face_egout'] = 'papier/roche-face-egout.webp'
# eau d'égout (papier vert) : le moteur la lit par carte.eauSol
def eau_adoucie(r):
    m = r[..., :3].mean((0, 1)); return np.concatenate([np.clip(r[..., :3]*.8 + m*.2, 0, 1), r[..., 3:]], -1)
tuile('ch10-eau-egout.png', 'eau-egout', 256, 'eau_egout', eau_adoucie)

pl = cle_magenta(lire(os.path.join(S, 'ch10-planche-egouts.png')))
piece(pl, 'eg-grille', (630, 900, 95, 330), 34); piece(pl, 'eg-tuyau', (905, 1225, 25, 380), 42, [(1055, 330, 8)])
piece(pl, 'eg-levier', (25, 290, 410, 770), 40, [(105, 500, 6), (210, 600, 6)])
piece(pl, 'eg-echelle', (335, 490, 380, 810), 20)
piece(pl, 'eg-statue-g', (505, 680, 372, 835), 26, (), [(675, 700, 360, 840)]); piece(pl, 'eg-statue-d', (685, 855, 375, 835), 25)
piece(pl, 'eg-porte-egide', (862, 1200, 380, 830), 64, [(1030, 600, 22)])
piece(pl, 'eg-pointes', (1180, 1500, 490, 795), 36)
piece(pl, 'eg-caniveau', (440, 610, 35, 355), 18)
meta['pieces']['eg-porte-egide']['lueurs'] = [[.5, .48, 5.5], [.5, .12, 3.4]]   # les runes dorées de la porte d'Égide

# ------------------------------------------------------------------ chapitre 12 : Hydrelithes fusionnés (gardés pour le siège du chapitre 13) et porte de brindilles
hy = cle_magenta(lire(os.path.join(S, 'ch12-hydrelithes-porte.png')))
piece(hy, 'hy-feu', (10, 305, 125, 735), 38); piece(hy, 'hy-terre', (305, 705, 115, 735), 56); piece(hy, 'hy-foudre', (705, 960, 120, 750), 30); piece(hy, 'hy-vent', (960, 1255, 140, 735), 36)
piece(hy, 'hy-porte-brindilles', (1250, 1536, 180, 740), 34)
# l'arche de la sortie des égouts, une fois la porte brisée : même pierre, ouverture sombre (la porte d'origine est remplacée par l'obscurité)
ar = hy[180:740, 1250:1536].copy(); H_, W_ = ar.shape[:2]; yy, xx = np.mgrid[0:H_, 0:W_]
dedans = (((xx-149)/86.)**2 + ((yy-150)/88.)**2 <= 1) & (yy < 150) | ((xx > 67) & (xx < 232) & (yy >= 150) & (yy < 524))
fonce = np.array([.07, .10, .09], np.float32) + .05*(yy/H_)[..., None]
ar[..., :3] = np.where(dedans[..., None] & (ar[..., 3:4] > .5), fonce, ar[..., :3])
finir(plus_gros(ar), 'hy-arche-ouverte', 34, [], (1250, 180))

# ------------------------------------------------------------------ fonds d'une image
fond16('ch10-temple-forfalla.png', 'temple-forfalla'); fond16('ch11-temple-egide.png', 'temple-egide'); fond16('ch12-seuil-guerison.png', 'seuil-guerison')

# ------------------------------------------------------------------ personnages (chibis de assets/story/emo) : portraits de dialogue + pièce posée sur la carte
EMO_DIR = os.path.join(R, 'emotions'); HISTOIRE = os.path.join(racine, 'assets', 'story', 'emo')
def sauver_portrait(id_, pose, im, hauteur):
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); im = im.crop(bb)
    im.resize((max(1, round(im.width*hauteur/im.height)), hauteur), Image.LANCZOS).save(os.path.join(EMO_DIR, '%s-%s.webp' % (id_, pose)), 'WEBP', quality=88, method=6)
import detourer_pnj   # détourage commun (même bord que les héros)
def pnj(id_, im_rgba, hauteur):
    r, m = detourer_pnj.sprite_pnj(im_rgba, hauteur); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP'); meta['pieces'][id_] = m
def perso(id_, fichier, poses, hauteur, pnj_pose, hauteur_pnj):   # poses = {nom français: numéro de assets/story/emo/<fichier>-<n>.webp}
    for nom, n in poses.items(): sauver_portrait(id_, nom, Image.open(os.path.join(HISTOIRE, '%s-%s.webp' % (fichier, n))).convert('RGBA'), hauteur)
    json.dump(list(poses), open(os.path.join(EMO_DIR, id_ + '-liste.json'), 'w'), ensure_ascii=False)
    if hauteur_pnj: pnj('pnj-' + id_, Image.open(os.path.join(HISTOIRE, '%s-%s.webp' % (fichier, poses[pnj_pose]))).convert('RGBA'), hauteur_pnj)
perso('krak', 'krak', {'neutre': 2, 'joyeux': 1, 'fier': 2, 'tire': 3, 'triste': 4, 'peur': 5, 'etourdi': 6}, 400, 'neutre', 42)
perso('krek', 'krek', {'neutre': 2, 'joyeux': 1, 'fier': 2, 'tire': 3, 'triste': 4, 'peur': 5, 'etourdi': 6}, 400, 'neutre', 42)
perso('lala', 'lamie', {'neutre': 2, 'fier': 1, 'joyeux': 1, 'tire': 3, 'triste': 4, 'peur': 5, 'etourdi': 6}, 440, 'fier', 54)
perso('mimie', 'lamie-rousse', {'neutre': 2, 'fier': 1, 'joyeux': 1, 'tire': 3, 'triste': 4, 'peur': 5, 'etourdi': 6}, 440, 'fier', 54)
perso('yoris', 'yoris', {'neutre': 1, 'fier': 1, 'colere': 2, 'tire': 3, 'triste': 4, 'peur': 5}, 450, 'fier', 52)
sauver_portrait('yoris', 'etourdi', Image.open(os.path.join(HISTOIRE, 'yoris-inconscient-1.webp')).convert('RGBA'), 300)
json.dump(['neutre', 'fier', 'colere', 'tire', 'triste', 'peur', 'etourdi'], open(os.path.join(EMO_DIR, 'yoris-liste.json'), 'w'))
perso('necromancienne', 'necromancienne', {'neutre': 2, 'joyeux': 1, 'tire': 3, 'colere': 3, 'triste': 4, 'peur': 5, 'etourdi': 6}, 420, 'neutre', 48)
perso('max', 'max', {'neutre': 1, 'joyeux': 2, 'surpris': 3, 'fier': 4, 'colere': 5, 'tire': 6, 'peur': 7, 'etourdi': 8}, 420, 'neutre', 46)
perso('rat', 'rat-a-forfalla', {'neutre': 2, 'joyeux': 1, 'tire': 3, 'triste': 4, 'peur': 5}, 300, 'neutre', 26)

# les trois sages du chapitre 12 : portraits déjà faits (portraits_histoire.py), ici seulement la pièce posée sur la carte
STORY = os.path.join(racine, 'assets', 'story')
for id_, fich in (('soryan', 'soryan-chibi.webp'), ('zackarie', 'zackarie-chibi-v2.webp'), ('sameron', 'sameron-chibi-v2.webp')):
    pnj('pnj-' + id_, Image.open(os.path.join(STORY, fich)).convert('RGBA'), 48)

# bas-quartiers de Forfalla : pavés sombres et moussus (planche de Jo : Slum Cobblestone) 
tuile('ch10-paves-taudis.png', 'paves-taudis', 256, 'paves_taudis')
# chambre de Grimgors à l'auberge de Forfalla (image de Jo : Meshy_AI_medieval_inn_guest_room)
fond16('ch10-chambre-grimgors.png', 'chambre-grimgors')
