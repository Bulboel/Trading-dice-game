# Images de Jo pour les chapitres 13 à 15 (SANS Blender : python3 -I scripts/monde2d/lancer_ch14_15.py ; à relancer après une fusion, sprites.json est sur UNE ligne) :
#   fonds : néant, auberge de Vox, tour de Rhydra (intérieur), boutique de Vox ; sol : pavés de Vox ;
#   bâtiments de Vox (planche magenta) ; Hydrelithes (planche magenta, détourage commun detourer_pnj.py).
import sys, os, json, ast, types
from PIL import Image
import numpy as np
bpy = types.ModuleType('bpy'); sys.modules['bpy'] = bpy
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import outils
def lire(chemin):
    a = np.asarray(Image.open(chemin).convert('RGBA'), dtype=np.float32) / 255; return a.copy()
def ecrire(a, chemin, fmt='PNG'):
    im = Image.fromarray((np.clip(a, 0, 1)*255 + .5).astype(np.uint8), 'RGBA')
    im.save(chemin, fmt, quality=88, method=6) if fmt == 'WEBP' else im.save(chemin, fmt)
outils.lire, outils.ecrire = lire, ecrire
from outils import *
racine = outils.racine
src = open(os.path.join(ICI, 'fabriquer_papier.py'), encoding='utf-8').read(); arbre = ast.parse(src)
R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources'); OUT = os.path.join(R, 'papier'); K = 4; BORD = 8
meta = json.load(open(os.path.join(R, 'sprites.json')))
g = globals()
for n in arbre.body:
    if isinstance(n, ast.FunctionDef) and n.name in ('finir', 'cle_magenta', 'plus_gros', 'decoupe'):
        exec(compile(ast.Module([n], []), 'fabriquer_papier.py', 'exec'), g)
import detourer_pnj

def fond(chemin, id_):
    r = reduire(lire(chemin), 1152, 648); r[..., 3] = 1; ecrire(r, os.path.join(OUT, 'fond-%s.webp' % id_), 'WEBP')
    meta['fonds'][id_] = {'image': 'papier/fond-%s.webp' % id_, 'w': 1152, 'h': 648, 'k': 3}
fond(os.path.join(S, 'chapitre13', 'neant.png'), 'ch13-neant')
fond(os.path.join(S, 'chapitre14', 'auberge-vox.png'), 'ch14-auberge-vox')
fond(os.path.join(S, 'chapitre14', 'tour-rhydra-interieur.png'), 'ch14-tour-rhydra')
fond(os.path.join(S, 'chapitre15', 'boutique-vox.png'), 'ch15-boutique-vox')

# pavés de Vox : sol à répéter (carte : terre 'paves_vox')
t = reduire(lire(os.path.join(S, 'chapitre14', 'paves-vox.png')), 256, 256); t[..., 3] = 1
# les pavés de la planche sont très rouges : on les ramène vers le sable des façades (désaturés, un peu éclaircis)
l = (t[..., 0]*.2126 + t[..., 1]*.7152 + t[..., 2]*.0722)[..., None]; t[..., :3] = np.clip((l + (t[..., :3] - l)*.42)*1.05 + np.array([.05, .035, .0], np.float32), 0, 1)
ecrire(t, os.path.join(OUT, 'paves-vox.webp'), 'WEBP'); meta['sol']['paves_vox'] = 'papier/paves-vox.webp'

def cle_net(a):
    """Clé magenta, puis retrait du reflet rose du fond sur les 4 px du bord (enseigne, tour) : le rose y est ramené au gris, l'intérieur (fleurs) n'est pas touché."""
    o = cle_magenta(a); m = o[..., 3] > .5; bord = m & ~eroder(m, 4)
    r, v, b = o[..., 0], o[..., 1], o[..., 2]; rose = bord & (b > v + .03) & (r > v + .03)
    o[..., 0] = np.where(rose, v + .015, r); o[..., 2] = np.where(rose, v + .015, b); return o
# bâtiments de Vox : (x0, x1, y0, y1, largeur en unités du monde) dans la planche 1536 x 864
decoupe(os.path.join('chapitre14', 'batiments-vox.png'), {
    'vox-academie': (15, 520, 8, 445, 230), 'vox-tour': (535, 712, 10, 450, 80), 'vox-marche': (730, 1150, 135, 432, 160), 'vox-taverne': (1170, 1520, 122, 442, 150),
    'vox-maison-a': (65, 290, 478, 825, 90), 'vox-maison-b': (395, 668, 462, 825, 110), 'vox-boutique': (748, 1060, 498, 815, 140), 'vox-fontaine': (1120, 1512, 482, 800, 84)}, cle=cle_net)

# Hydrelithes : six formes de la planche, détourées comme les personnages (hauteur en unités du monde ; les héros font 50)
pl = cle_magenta(lire(os.path.join(S, 'chapitre13', 'hydrelithes.png')))
for id_, (x0, x1, y0, y1), h in (('pnj13-hydre-petit-a', (45, 275, 150, 380), 22), ('pnj13-hydre-pointe', (345, 595, 90, 385), 38), ('pnj13-hydre-petit-b', (655, 910, 115, 380), 26),
        ('pnj13-hydre-cristal', (10, 355, 395, 835), 52), ('pnj13-hydre-eruption', (410, 765, 395, 835), 56), ('pnj13-hydre-majeure', (845, 1530, 0, 850), 150)):
    im = Image.fromarray((np.clip(plus_gros(pl[y0:y1, x0:x1].copy()), 0, 1)*255 + .5).astype(np.uint8), 'RGBA')
    r, m = detourer_pnj.sprite_pnj(im, h); ecrire(r, os.path.join(OUT, id_ + '.webp'), 'WEBP'); meta['pieces'][id_] = m
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w')); print('CHAPITRES 13-15 : images de Jo OK')
