# Outils communs aux scripts de rendu 2D (Blender 5.x, lancés en ligne de commande, sans interface).
import bpy, math, sys, os
from mathutils import Vector

def args():
    return sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []

def vide():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def importer(chemin):
    bpy.ops.import_scene.gltf(filepath=chemin)
    for o in list(bpy.context.scene.objects):          # supprime les objets d'aide (sphères cachées…)
        if o.type == 'MESH' and o.name.lower().startswith('icosphere'):
            bpy.data.objects.remove(o, do_unlink=True)

def meshes():
    return [o for o in bpy.context.scene.objects if o.type == 'MESH']

def boite(objs=None):
    objs = objs or meshes()
    mn = Vector((1e9,)*3); mx = Vector((-1e9,)*3)
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        e = o.evaluated_get(dg)
        for c in e.bound_box:
            w = o.matrix_world @ Vector(c)
            for i in range(3):
                mn[i] = min(mn[i], w[i]); mx[i] = max(mx[i], w[i])
    return mn, mx

def moteur(s):
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try:
            s.render.engine = e; return
        except TypeError:
            pass

def lumiere(fort=1.0):
    """Éclairage doux et plat : le dessin sera refait ensuite, on ne garde que les volumes."""
    s = bpy.context.scene
    w = bpy.data.worlds.new('w'); w.use_nodes = True
    n = w.node_tree.nodes['Background']; n.inputs[0].default_value = (1, 1, 1, 1); n.inputs[1].default_value = 0.95*fort
    s.world = w
    sun = bpy.data.lights.new('soleil', 'SUN'); sun.energy = 2.6*fort; sun.angle = math.radians(25)
    so = bpy.data.objects.new('soleil', sun); so.rotation_euler = (math.radians(48), math.radians(8), math.radians(-28))
    s.collection.objects.link(so)
    s.view_settings.view_transform = 'Standard'
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    moteur(s)
    try: s.eevee.taa_render_samples = 24
    except Exception: pass

def camera(centre, echelle, az=0, el=30, dist=40):
    """Caméra orthographique. az=0 : on regarde vers +Y depuis -Y (l'avant du modèle)."""
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = echelle
    cam.clip_start = 0.01; cam.clip_end = 400
    co = bpy.data.objects.new('cam', cam); bpy.context.scene.collection.objects.link(co)
    a, e = math.radians(az), math.radians(el)
    d = Vector((math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)))
    co.location = Vector(centre) + d*dist
    co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = co
    return co

def rendre(chemin, w, h):
    s = bpy.context.scene
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.render.filepath = chemin
    bpy.ops.render.render(write_still=True)
