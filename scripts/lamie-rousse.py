#!/usr/bin/env python3
"""Chapitre X — Mimie, la sœur de Lala : même planche de lamie, mais rousse. Variantes lamie-rousse-* des poses d'émotion.
Les grandes masses de cheveux sombres (tresses) passent en roux cuivré ; les traits fins (contours, yeux) ne bougent pas."""
import numpy as np
from PIL import Image
from scipy import ndimage
for i in range(1,7):
    im=Image.open(f'assets/story/emo/lamie-{i}.webp').convert('RGBA');a=np.array(im).astype(float)/255
    r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3];v=a[...,:3].max(-1);s=(v-a[...,:3].min(-1))/(v+1e-6)
    H=a.shape[0];y=np.arange(H)[:,None];ys=np.nonzero((al>.1).any(1))[0];top,bot=ys[0],ys[-1]
    lim=.75 if i==6 else .72  # K.-O. : couchée, les cheveux descendent bas
    dark=(al>.3)&(v<0.3)&(r>=b-0.02)&(y<top+(bot-top)*lim)
    core=ndimage.binary_opening(dark,iterations=1)
    lab,n=ndimage.label(core,np.ones((3,3)));sz=ndimage.sum(core,lab,range(1,n+1))
    core=np.isin(lab,[k+1 for k,z in enumerate(sz) if z>=250])
    m=ndimage.binary_dilation(core,iterations=2)&dark
    # mèches plus claires (reflets brun moyen) au contact
    m|=ndimage.binary_dilation(m,iterations=1)&(al>.3)&(v<0.4)&(s<0.7)&(y<top+(bot-top)*lim)
    l=v[m];k=np.clip(l*2.2+0.12,0,1)
    a[...,0][m]=k*0.95;a[...,1][m]=k*0.42;a[...,2][m]=k*0.18
    Image.fromarray((a*255).clip(0,255).astype('uint8')).save(f'assets/story/emo/lamie-rousse-{i}.webp','WEBP',quality=80,method=4)
print('ok')
