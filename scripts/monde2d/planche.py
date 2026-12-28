# Assemble des PNG en une planche : blender -b -P planche.py -- sortie.png colonnes img1 img2 ...
import bpy, sys, numpy as np
a = sys.argv[sys.argv.index('--')+1:]; out, cols, files = a[0], int(a[1]), a[2:]
ims = []
for f in files:
    im = bpy.data.images.load(f); w, h = im.size
    px = np.array(im.pixels[:]).reshape(h, w, 4)
    import os; z = int(os.environ.get("ZOOM", "1"))
    if z > 1: px = px.repeat(z, 0).repeat(z, 1); w, h = w*z, h*z
    bg = np.ones_like(px)*.5; bg[...,3]=1; al = px[...,3:4]; px = px*al + bg*(1-al); px[...,3]=1
    ims.append((px, w, h))
cw = max(i[1] for i in ims); ch = max(i[2] for i in ims); rows = (len(ims)+cols-1)//cols
canvas = np.ones((rows*ch, cols*cw, 4), dtype=np.float32); canvas[...,:3] = .5
for k, (px, w, h) in enumerate(ims):
    r, c = divmod(k, cols); y = (rows-1-r)*ch
    canvas[y:y+h, c*cw:c*cw+w] = px
o = bpy.data.images.new('o', cols*cw, rows*ch, alpha=True); o.pixels = canvas.ravel(); o.filepath_raw = out; o.file_format = 'PNG'; o.save()
