#!/usr/bin/env python3
"""Détoure une planche d'émotions livrée sur fond blanc (ou blanc semi-transparent) : le fond est rempli depuis les bords
(pixels clairs et peu saturés reliés au bord) ; le contour brun foncé des personnages arrête le remplissage, donc les fourrures
et robes claires à l'intérieur restent intactes. Usage : python3 scripts/unmat-white.py entrée.png sortie.png"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
im=Image.open(sys.argv[1]).convert('RGBA');a=np.array(im).astype(float)
rgb=a[...,:3]/255;v=rgb.max(-1);s=(v-rgb.min(-1))/(v+1e-6)
cand=(v>0.72)&(s<0.14)
lab,_=ndimage.label(cand)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(edge))
alpha=np.where(bg,0.0,255.0)
inner=~bg&ndimage.binary_dilation(bg,iterations=1)
alpha[inner]=np.clip((1-v[inner])*255*2.2,90,255)
a[...,3]=alpha
Image.fromarray(a.astype('uint8')).save(sys.argv[2])
print(sys.argv[2],'fond retiré :',round(bg.mean()*100),'%')
