#!/usr/bin/env python3
"""Chapitre IX — Jhimm se teint les cheveux et la moustache en brun : variantes jhimm-brun-* des poses d'émotion.
Les pixels blonds (jaune doré) du haut du personnage (tête) passent en brun châtain ; l'armure dorée, plus bas, n'est pas touchée."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
SRC={'1':'jhimm-1','2':'jhimm-2','3':'jhimm-3','4':'jhimm-4','5':'jhimm-5','plus-1':'jhimm-plus-1','plus-2':'jhimm-plus-2'}
BOX={'3':(190,196,258,226)}
def hsv(rgb):
    r,g,b=rgb[...,0],rgb[...,1],rgb[...,2];mx=rgb.max(-1);mn=rgb.min(-1);d=mx-mn+1e-9
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))/6
    return h,np.where(mx>0,(mx-mn)/(mx+1e-9),0),mx
for k,src in SRC.items():
    im=Image.open(f'assets/story/emo/{src}.webp').convert('RGBA');a=np.array(im).astype(float)/255
    h,s,v=hsv(a[...,:3]);H=a.shape[0]
    ys=np.nonzero((a[...,3]>.1).any(1))[0];top=ys[0];lim={'3':.47,'4':.45}.get(k,.40)  # tête plus basse : coup de marteau, tête baissée
    y=np.arange(H)[:,None]
    R=a[...,0]+1e-6;gr=a[...,1]/R;br=a[...,2]/R
    m=(a[...,3]>.05)&(br<0.36)&(gr>0.52)&(v>0.28)&(y<top+(ys[-1]-top)*.5)
    m=ndimage.binary_opening(m,iterations=1)
    lab,n=ndimage.label(m,np.ones((3,3)));idx=range(1,n+1);sz=ndimage.sum(m,lab,idx);cy=ndimage.center_of_mass(m,lab,idx)
    # cheveux et moustache : morceaux dont le centre est sur la tête (l'armure dorée commence plus bas)
    m=np.isin(lab,[i+1 for i,z in enumerate(sz) if z>=25 and cy[i][0]<top+(ys[-1]-top)*lim])
    # ombres et reflets pris entre les mèches
    m|=ndimage.binary_closing(m,iterations=2)&(a[...,3]>.05)&(br<0.42)&(gr>0.4)&(y<top+(ys[-1]-top)*lim)
    # reflets pâles (jaune clair) au contact des mèches
    for _ in range(3):
        m|=ndimage.binary_dilation(m,iterations=3)&(a[...,3]>.05)&((gr>0.83)|((br<0.45)&(gr>0.45)))&(y<top+(ys[-1]-top)*lim)
    if k in BOX:  # moustache collée au col doré : zone tracée à la main
        x0,y0,x1,y1=BOX[k];zone=np.zeros_like(m);zone[y0:y1,x0:x1]=True
        m|=ndimage.binary_closing(zone&(a[...,3]>.05)&(br<0.38)&(gr>0.6)&(v>0.45),iterations=1)
    # brun châtain : on garde la luminosité relative (ombres, reflets) en l'assombrissant
    lum=v[m];r=0.42*lum+0.04;g=0.27*lum+0.03;b=0.17*lum+0.02
    a[...,0][m]=r;a[...,1][m]=g;a[...,2][m]=b
    Image.fromarray((a*255).clip(0,255).astype('uint8')).save(f'assets/story/emo/jhimm-brun-{k}.webp','WEBP',quality=80,method=4)
print('ok')
