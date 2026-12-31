# Chapitre 5 : Kierzan (village des fromagers), animaux de la ferme et hibou blessé, bête de Kierzan, sol de la route maudite,
# personnages debout (Velmarys, Orven, ogre, nécromancienne, licornes, squelette) et portraits de dialogue tirés de assets/story/emo/.
# Exécuté par lancer_ch5.py (variables partagées : np, lire, ecrire, reduire, decoupe, finir, meta, S, OUT, R...).
# Kierzan RAVAGÉ : planche attendue (kierzan-ravage) ; le jour où elle est dans sources/meshy-kierzan-ravage-magenta.png, ajouter ses découpes ici (voir le bloc en bas).
decoupe('meshy-kierzan-intact-magenta.png', {'maison-kz-guilde': (25, 335, 25, 360, 104), 'maison-kz-pressoir': (360, 660, 35, 350, 84), 'maison-kz-cave': (680, 1005, 80, 360, 92), 'maison-kz-chaumiere': (20, 330, 380, 680, 92),
    'kz-portail': (355, 665, 420, 645, 66), 'kz-etagere': (720, 995, 400, 695, 36), 'kz-fromages': (30, 315, 730, 955, 30), 'kz-chariot': (355, 665, 720, 940, 46), 'kz-muret': (685, 1000, 785, 910, 56)})
decoupe('meshy-animaux-ferme-hibou-magenta.png', {'vache-face': (30, 250, 55, 480, 30), 'vache-profil': (290, 775, 85, 465, 54), 'veau': (770, 1015, 85, 475, 26), 'poule': (10, 230, 555, 870, 15),
    'seau-tabouret': (225, 400, 515, 925, 17), 'mangeoire': (405, 645, 625, 890, 38), 'hibou-blesse': (650, 835, 510, 915, 15), 'fourche-poteau': (820, 1015, 495, 945, 20)})
decoupe('meshy-bete-kierzan-magenta.png', {'kz-bete': (30, 1000, 5, 1015, 96)})
# sol de la route maudite et des bois d'Orven : herbe sombre (la même que les collines noires du chapitre 4)
_t = lire(os.path.join(S, 'meshy-sol-collines-noires.png')); _r = reduire(_t, 256, 256); _r[..., 3] = 1; ecrire(_r, os.path.join(OUT, 'herbe-maudite.webp'), 'WEBP'); meta['sol']['herbe_maudite'] = 'papier/herbe-maudite.webp'

# Kierzan RAVAGÉ (planche de Jo, 9 objets) : les ruines remplacent les pièces intactes dans carte_chapitre5.cjs (RUINE)
def _defrange(o):
    """Pixels teintés de magenta par le fond : on les ramène au gris (R et B ne dépassent pas V)."""
    r, v, b = o[..., 0], o[..., 1], o[..., 2]; rose = (b > v + .04) & (r > v + .04)
    o[..., 0] = np.where(rose, v + .015, r); o[..., 2] = np.where(rose, v + .015, b); return rose
def cle_fin(a):
    """Planche du village ravagé : bords fins (sans ouverture morphologique : cordes et piquets gardés) et reflet rose retiré."""
    d = np.sqrt((1-a[..., 0])**2 + a[..., 1]**2 + (1-a[..., 2])**2); o = a.copy(); o[..., 3] = d > .40; _defrange(o); return o
def cle_fumee(a):
    """Fumées translucides : en plus, on retire le bord encore rose."""
    o = cle_magenta(a); a0 = o[..., 3] > .5; r, b, v = o[..., 0], o[..., 2], o[..., 1]; _defrange(o)
    bord = a0 & ~eroder(a0, 2); o[..., 3] = np.where(bord & (np.minimum(r, b) > v), 0, o[..., 3]); return o
decoupe('meshy-kierzan-ravage-magenta.png', {'kz-ruine-grande': (10, 365, 20, 390, 104), 'kz-ruine-petite': (395, 660, 115, 360, 84), 'kz-portail-casse': (700, 1005, 145, 385, 66),
    'kz-muret-brise': (10, 330, 485, 630, 56), 'kz-gravats': (350, 640, 440, 655, 50), 'kz-tente-a': (650, 830, 470, 650, 70), 'kz-tente-b': (830, 1010, 470, 650, 70),
    'kz-charrette-cassee': (350, 665, 735, 975, 46)}, cle=cle_fin)
decoupe('meshy-kierzan-ravage-magenta.png', {'kz-braise': (15, 320, 675, 975, 40), 'kz-fumee': (790, 975, 680, 1005, 36)}, cle=cle_fumee)
