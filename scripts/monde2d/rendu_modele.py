# Rendu d'essai d'un modèle glb : blender -b -P rendu_modele.py -- fichier.glb sortie.png [azimut] [élévation] [taille]
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]
src, out = a[0], a[1]
az = float(a[2]) if len(a) > 2 else 35
el = float(a[3]) if len(a) > 3 else 30
size = int(a[4]) if len(a) > 4 else 640
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
mn = Vector((1e9,)*3); mx = Vector((-1e9,)*3)
for o in objs:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        for i in range(3): mn[i] = min(mn[i], w[i]); mx[i] = max(mx[i], w[i])
ctr = (mn+mx)/2; r = (mx-mn).length/2
print('BBOX', tuple(round(v,2) for v in mn), tuple(round(v,2) for v in mx), 'tris', sum(len(o.data.polygons) for o in objs))
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = r*2.1
co = bpy.data.objects.new('c', cam); bpy.context.scene.collection.objects.link(co)
d = Vector((math.sin(math.radians(az))*math.cos(math.radians(el)), -math.cos(math.radians(az))*math.cos(math.radians(el)), math.sin(math.radians(el))))
co.location = ctr + d*r*4; co.rotation_euler = (-d).to_track_quat('-Z','Y').to_euler()
bpy.context.scene.camera = co
sun = bpy.data.lights.new('s','SUN'); sun.energy = 3; so = bpy.data.objects.new('s', sun); so.rotation_euler = (math.radians(50),0,math.radians(30)); bpy.context.scene.collection.objects.link(so)
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.8,0.85,0.9,1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.2
bpy.context.scene.world = w
s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = size; s.render.filepath = out
for e in ('BLENDER_EEVEE','BLENDER_EEVEE_NEXT'):
    try: s.render.engine = e; break
    except TypeError: pass
bpy.ops.render.render(write_still=True)
