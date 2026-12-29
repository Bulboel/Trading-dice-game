# Retire le liseré vert (débord du fond vert découpé) sur le bord des tours et de la porte de rempart : le vert est ramené au niveau du rouge/bleu sur les 4 px du bord.
import sys, numpy as np
from PIL import Image, ImageFilter
for n in sys.argv[1:]:
    im = Image.open(n).convert('RGBA'); a = np.array(im).astype(int)
    m = Image.fromarray(((a[..., 3] > 200) * 255).astype('uint8')).filter(ImageFilter.MinFilter(9))
    edge = (a[..., 3] > 0) & ~(np.array(m) > 0)
    cap = np.maximum(a[..., 0], a[..., 2])
    fix = edge & (a[..., 1] > cap)
    a[..., 1] = np.where(fix, cap, a[..., 1])
    Image.fromarray(a.astype('uint8'), 'RGBA').save(n, lossless=True, quality=100, method=6)
    print(n, fix.sum(), 'pixels corrigés')
