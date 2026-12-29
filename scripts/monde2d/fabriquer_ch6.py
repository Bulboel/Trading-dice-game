# Chapitre 6 : le domaine d'Erevan (statue d'Égide, salle d'armes, champignons de métal, meule de fromage, champ de bataille).
# Exécuté par lancer_ch6_7.py (variables partagées : np, lire, ecrire, reduire, decoupe, finir, meta, S, OUT...). Sources : assets/monde2d/sources/ch6-*.png
import numpy as np
from PIL import Image, ImageFilter
def fond16(fichier, id_):   # intérieur d'une image 16:9 (salle d'armes, tour de Kala…) : carte de 384 x 216, comme les salles des chapitres précédents
    im = lire(os.path.join(S, fichier)); r = reduire(im, 1152, 648); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP'); meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
def piece_tournee(fichier, id_, boite, largeur, quarts=1):   # une pièce détourée puis tournée (pont de lumière couché -> debout)
    im = cle_magenta(lire(os.path.join(S, fichier))); x0, x1, y0, y1 = boite
    finir(np.rot90(plus_gros(im[y0:y1, x0:x1].copy()), quarts).copy(), id_, largeur, [], (0, 0))
def teinter_tuile(src, dst, cible, gain=1.0, taille=None):   # même relief, autre teinte (d'après caverne_roche.py)
    a = lire(os.path.join(OUT, src)); lum = a[..., :3].mean(-1, keepdims=True); o = a.copy(); o[..., :3] = np.clip(lum * np.array(cible, np.float32) * gain, 0, 1)
    ecrire(o, os.path.join(OUT, dst), 'WEBP')
def tuile6(fichier, nom, taille=256, gain=1.0):
    t = lire(os.path.join(S, fichier)); r = reduire(t, taille, taille); r[..., 3] = 1; r[..., :3] = np.clip(r[..., :3] * gain, 0, 1); ecrire(r, os.path.join(OUT, nom + '.webp'), 'WEBP'); return r
# --- fonds des salles (une image) : la salle d'armes d'Égide
fond16('ch6-salle-armes.png', 'ch6-salle-armes')
# --- pièces : la statue d'Égide (planche carrée, fond magenta)
decoupe('ch6-statue-egide.png', {'egide-pied': (10, 325, 0, 325, 170), 'stele-egide': (354, 409, 78, 280, 19), 'stele-egide-ouverte': (699, 754, 78, 280, 19),
    'escalier-egide': (30, 335, 350, 655, 92), 'torche-egide': (405, 480, 315, 650, 11), 'gantelet-egide': (670, 990, 360, 645, 86),
    'chevalier-egide': (90, 245, 660, 980, 27), 'dalle-egide': (390, 630, 680, 1000, 58), 'socle-egide': (725, 965, 705, 990, 50)})
# --- les champignons de métal (planche 16:9)
decoupe('ch6-champignons-metal.png', {'champi-metal-trio': (50, 355, 55, 475, 58), 'champi-metal-lampe': (430, 625, 25, 470, 26), 'champi-metal-geant': (650, 1190, 40, 475, 118),
    'fougere-rouille': (1180, 1515, 25, 480, 42), 'cristaux-metal': (30, 315, 480, 825, 44), 'cercle-champis-metal': (350, 700, 535, 805, 84), 'engrenage-rouille': (725, 1090, 535, 795, 56), 'muret-metal': (1110, 1515, 595, 770, 72)})
# --- la meule de fromage et l'arène des meules
decoupe('ch6-meule-arene.png', {'meule-maison': (30, 340, 55, 350, 124), 'meule-roulante': (380, 630, 90, 310, 46), 'rack-meules': (675, 1005, 80, 335, 82), 'barriere-fromage': (30, 345, 425, 615, 70),
    'echelle-fromage': (430, 600, 375, 655, 34), 'rampe-fromage': (685, 990, 375, 665, 110), 'ver-blanc': (50, 305, 730, 940, 40), 'vers-blancs': (385, 605, 730, 945, 44), 'cuillere-fromage': (710, 945, 670, 965, 40)})
# --- le champ de bataille d'Erevan
decoupe('ch6-planche-champ-bataille.png', {'epees-plantees': (10, 305, 10, 360, 48), 'lances-plantees': (315, 575, 10, 350, 44), 'hache-souche': (570, 850, 45, 365, 48), 'banniere-rouge': (830, 1015, 5, 375, 25), 'banniere-violette': (1015, 1185, 5, 375, 22),
    'boucliers-brises': (1155, 1525, 150, 365, 72), 'statue-archere': (10, 352, 365, 855, 120), 'oeil-geant': (320, 615, 365, 705, 70), 'drone-pentagone': (1125, 1400, 365, 645, 44), 'tambour-brise': (630, 1000, 580, 815, 62), 'charrette-brisee': (1055, 1515, 505, 835, 86)})
piece_tournee('ch6-planche-champ-bataille.png', 'pont-lumiere', (630, 1100, 435, 600), 36, 1)   # couché dans l'image : on le met debout pour franchir un gouffre vers le nord
# --- sols et parois : trois familles de roche (domaine sombre bleu-vert, fromage, champ de bataille pourpre)
_t = lire(os.path.join(S, 'ch6-sol-sombre-domaine.png')); _t = reduire(_t, 256, 256); _m = _t[..., :3].mean((0, 1)); _t[..., :3] = np.clip((_m + (_t[..., :3] - _m) * .55) * 1.5, 0, 1); _t[..., 3] = 1   # relief adouci : plus de « tapis » ondulé
ecrire(_t, os.path.join(OUT, 'plancher-domaine.webp'), 'WEBP')
teinter_tuile('plancher-domaine.webp', 'roche-dessus-domaine.webp', (.5, .62, .66), .62)   # le dessus des parois : le même sol, plus sombre
teinter_tuile('roche-face-grotte.webp', 'roche-face-domaine.webp', (.26, .40, .46), 1.15)
tuile6('ch6-sol-champ-bataille.png', 'plancher-champ', 256, 1.18)
teinter_tuile('roche-dessus-grotte.webp', 'roche-dessus-champ.webp', (.56, .36, .48), 1.7)
teinter_tuile('roche-face-grotte.webp', 'roche-face-champ.webp', (.46, .30, .40), 1.05)
t = tuile6('ch6-dessus-fromage.png', 'plancher-fromage', 256, 1.0)
o = t.copy(); o[..., :3] = np.clip(t[..., :3] * np.array([.62, .42, .20], np.float32), 0, 1); ecrire(o, os.path.join(OUT, 'roche-dessus-fromage.webp'), 'WEBP')   # le dessus des parois : fromage plus orangé, pour ressortir du sol
f = lire(os.path.join(S, 'ch6-face-paroi-fromage.png'))[34:830]; f = reduire(f, 768, 400); f[..., 3] = 1; ecrire(f, os.path.join(OUT, 'roche-face-fromage.webp'), 'WEBP')
for r, bg in (('domaine', [30, 44, 50]), ('champ', [70, 40, 58]), ('fromage', [214, 150, 50])):
    meta['sol']['dessus_' + r] = 'papier/roche-dessus-%s.webp' % r; meta['sol']['face_' + r] = 'papier/roche-face-%s.webp' % r; meta['sol']['plancher_' + r] = 'papier/plancher-%s.webp' % r; meta['sol']['berge_' + r] = bg
# --- le gouffre du champ de bataille : le sol fissuré rougeoyant, assombri (cases 'e' de la carte, carte.eauSol = 'gouffre_champ')
_c = lire(os.path.join(S, 'ch6-sol-champ-bataille.png')); _c = reduire(_c, 256, 256); _lueur = np.clip(_c[..., 0] - np.maximum(_c[..., 1], _c[..., 2]) * 1.0, 0, 1)[..., None]
_g = np.concatenate([np.clip(_c[..., :3] * np.array([.26, .12, .24], np.float32) + _lueur * np.array([1., .22, .08], np.float32) * .95, 0, 1), np.ones_like(_lueur)], -1); ecrire(_g, os.path.join(OUT, 'gouffre-champ.webp'), 'WEBP'); meta['sol']['gouffre_champ'] = 'papier/gouffre-champ.webp'
# --- personnages posés (Orven et la licorne, présents à la partie 1) : détourage commun des personnages fixes (detourer_pnj.py), même rendu que les héros
import detourer_pnj
def pnj(chemin, id_, hauteur, peler=None):
    r, m = detourer_pnj.sprite_pnj(Image.open(os.path.join(racine, chemin)), hauteur, peler=peler); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP'); meta['pieces'][id_] = m
pnj('assets/story/emo/orven-1.webp', 'pnj-orven', 56); pnj('assets/story/emo/licorne-2.webp', 'pnj-licorne', 44, peler=0)
