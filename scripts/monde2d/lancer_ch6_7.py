# Fabrique les images des chapitres 6 et 7 SANS Blender (PIL + numpy) : python3 scripts/monde2d/lancer_ch6_7.py [ch6] [ch7]
# Reprend sprites.json tel qu'il est et y ajoute les pièces, sols et fonds (fabriquer_ch6.py, fabriquer_ch7.py : le même code que sous Blender).
import sys, os, json, ast, types
from PIL import Image
import numpy as np
bpy = types.ModuleType('bpy'); sys.modules['bpy'] = bpy
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import outils
def lire(chemin):
    a = np.asarray(Image.open(chemin).convert('RGBA'), dtype=np.float32) / 255; return a.copy()
def ecrire(a, chemin, fmt='PNG'):
    Image.fromarray((np.clip(a, 0, 1)*255 + .5).astype(np.uint8), 'RGBA').save(chemin, fmt, quality=88, method=6) if fmt == 'WEBP' else Image.fromarray((np.clip(a, 0, 1)*255 + .5).astype(np.uint8), 'RGBA').save(chemin, fmt)
outils.lire, outils.ecrire = lire, ecrire
from outils import *
racine = outils.racine
src = open(os.path.join(ICI, 'fabriquer_papier.py'), encoding='utf-8').read(); arbre = ast.parse(src)
R = os.path.join(racine, 'assets', 'monde2d'); S = os.path.join(R, 'sources'); OUT = os.path.join(R, 'papier'); K = 4; BORD = 8
meta = json.load(open(os.path.join(R, 'sprites.json')))
g = globals()
for n in arbre.body:   # on reprend seulement les fonctions (finir, cle_magenta, plus_gros, decoupe…) du script Blender
    if isinstance(n, ast.FunctionDef) and n.name in ('finir', 'cle_magenta', 'cle_vert', 'plus_gros', 'decoupe', 'coloriser'):
        exec(compile(ast.Module([n], []), 'fabriquer_papier.py', 'exec'), g)
for ch in (sys.argv[1:] or ['ch6', 'ch7']):
    exec(open(os.path.join(ICI, 'fabriquer_%s.py' % ch), encoding='utf-8').read(), g); print(ch.upper(), 'OK')
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w'))
