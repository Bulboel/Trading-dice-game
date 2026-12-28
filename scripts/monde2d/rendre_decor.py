# Rend les décors bruts (fond transparent, grande taille) : blender -b -P rendre_decor.py -- decor.json dossier_sortie [id ...]
import bpy, sys, os, json, math
sys.path.insert(0, os.path.dirname(__file__))
from commun import *
a = args(); spec = json.load(open(a[0])); out = a[1]; ids = a[2:]
racine = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
os.makedirs(out, exist_ok=True)
LONG = 1400
for p in spec['pieces']:
    if ids and p['id'] not in ids: continue
    vide(); importer(os.path.join(racine, spec['dossier'], p['glb'] + '.glb')); lumiere()
    if p.get('objet'):
        for o in meshes():
            if o.name != p['objet']: bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.view_layer.update()
    mn, mx = boite()
    ctr = (mn + mx) / 2
    for nom, v in spec['vues'].items():
        az, el = math.radians(v['az']), math.radians(v['el'])
        d = Vector((math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el)))
        droite = Vector((math.cos(az), math.sin(az), 0)); haut = d.cross(droite) * -1
        haut = Vector((-math.sin(az)*math.sin(el), math.cos(az)*math.sin(el), math.cos(el)))
        us, vs = [], []
        for x in (mn.x, mx.x):
            for y in (mn.y, mx.y):
                for z in (mn.z, mx.z):
                    q = Vector((x, y, z)) - ctr; us.append(q.dot(droite)); vs.append(q.dot(haut))
        w, h = max(us)-min(us), max(vs)-min(vs); cu, cv = (max(us)+min(us))/2, (max(vs)+min(vs))/2
        echelle = max(w, h) * 1.06
        for c in [o for o in bpy.data.objects if o.type == 'CAMERA']: bpy.data.objects.remove(c, do_unlink=True)
        cam = camera(ctr + droite*cu + haut*cv, echelle, v['az'], v['el'])
        k = LONG / echelle
        rendre(os.path.join(out, f"{p['id']}_{nom}.png"), int(echelle*k), int(echelle*k))
    print('OK', p['id'], round(w, 2), round(h, 2))
