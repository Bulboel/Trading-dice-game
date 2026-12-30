# Chapitre 7 : les bois d'Erevan (nid des licornes, tour de Kala, épreuves de Bosco et de Grimgors).
# Exécuté par lancer_ch6_7.py ch7 (mêmes variables partagées que fabriquer_ch6.py). Sources : assets/monde2d/sources/ch7-*.png
def fond16(fichier, id_):
    im = lire(os.path.join(S, fichier)); r = reduire(im, 1152, 648); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP'); meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
meta['fonds'] = {k: v for k, v in meta['fonds'].items() if k not in ('ch7-tour-kala', 'ch7-salle-destinee', 'ch7-salle-dragons', 'ch7-salle-flammes')}
for f, i in [('ch7-tour-kala.png', 'ch7-tour'), ('ch7-salle-destinee.png', 'ch7-destinee'), ('ch7-salle-dragons.png', 'ch7-dragons'), ('ch7-salle-flammes.png', 'ch7-flammes')]: fond16(f, i)
decoupe('ch7-nid-licornes-creatures.png', {'nid-licornes': (0, 490, 40, 420, 62), 'licorne-bebe': (520, 780, 10, 390, 38), 'licorne-endormie': (790, 1140, 160, 390, 44),
  'dragonnet-rouge': (1110, 1480, 20, 400, 40), 'dragonnet-bleu': (0, 420, 440, 810, 40), 'flammeches': (410, 810, 450, 850, 36), 'demon-portail': (830, 1240, 400, 840, 52), 'boule-cristal': (1260, 1520, 410, 850, 26)})
import detourer_pnj   # détourage commun des personnages fixes
def pnj7(chemin, id_, hauteur, peler=None):
    r, m = detourer_pnj.sprite_pnj(Image.open(os.path.join(racine, chemin)), hauteur, peler=peler); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP'); meta['pieces'][id_] = m
pnj7('assets/story/emo/perroquet-3.webp', 'pnj-perroquet', 30); pnj7('assets/story/emo/erevan-1.webp', 'pnj-erevan', 58)
