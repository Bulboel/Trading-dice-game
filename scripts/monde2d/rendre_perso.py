# Rend un personnage qui marche, sous 4 directions : blender -b -P rendre_perso.py -- fichier.glb dossier_sortie nom [images=8] [élévation=24] [taille=384]
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from commun import *
from mathutils import Matrix
a = args(); src, out, nom = a[0], a[1], a[2]
N = int(a[3]) if len(a) > 3 else 8
el = float(a[4]) if len(a) > 4 else 24
T = int(a[5]) if len(a) > 5 else 384
os.makedirs(out, exist_ok=True)
vide(); importer(src); lumiere()
arm = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
act = arm.animation_data.action if arm.animation_data else None
f0, f1 = (act.frame_range if act else (0, 1))
# racine de rotation : on tourne un parent vide plutôt que l'armature (qui porte l'animation)
pivot = bpy.data.objects.new('pivot', None); bpy.context.scene.collection.objects.link(pivot)
arm.parent = pivot
bpy.context.scene.frame_set(int(f0)); bpy.context.view_layer.update()
mn, mx = boite()
ctr = Vector(((mn.x+mx.x)/2, (mn.y+mx.y)/2, (mn.z+mx.z)/2)); haut = mx.z-mn.z
off = Vector((0, -40*math.cos(math.radians(el)), 40*math.sin(math.radians(el))))   # position relative de la caméra
cam = camera(ctr, max(haut, mx.x-mn.x)*1.35, 0, el)
dirs = [('bas', 0), ('droite', 90), ('haut', 180), ('gauche', 270)]   # bas = de face
for nom_d, ang in dirs:
    pivot.rotation_euler = (0, 0, math.radians(ang))
    cam.location = Matrix.Rotation(math.radians(ang), 3, 'Z') @ ctr + off
    for i in range(N):
        fr = f0 + (f1-f0)*i/N
        bpy.context.scene.frame_set(int(fr), subframe=fr-int(fr)); bpy.context.view_layer.update()
        rendre(os.path.join(out, f'{nom}_{nom_d}_{i}.png'), T, T)
print('HAUTEUR', haut, 'FRAMES', f0, f1)
