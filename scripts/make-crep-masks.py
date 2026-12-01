"""v485 — Masques de détourage des miniatures Crépitantes : personnage + cadre, sans le décor intérieur (comme Velmarys).
Le personnage est détouré par rembg (modèle birefnet-general-lite), le cadre est l'anneau extérieur du médaillon.
Sortie : scripts/crep-masks/<clé>.png (512 px, niveaux de gris), lus par make-crepitant-portraits.py.
Usage : U2NET_HOME=<dossier des modèles> python3 scripts/make-crep-masks.py [clés…]  (pip install rembg)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from rembg import new_session, remove
ROOT=Path(__file__).resolve().parents[1]; CH=ROOT/'assets'/'characters'; OUT=ROOT/'scripts'/'crep-masks'; OUT.mkdir(exist_ok=True)
def ring(alpha):
    """Anneau du cadre : bande extérieure du disque opaque (environ 9 % du rayon)."""
    a=alpha>128
    if a.mean()<.5:return np.zeros_like(a)  # pas de médaillon (tête seule…) : pas d'anneau
    d=ndi.distance_transform_edt(a);R=d.max()
    return a&(d<R*.09)
def mask_for(key,sess):
    im=Image.open(CH/f'{key}-512.webp').convert('RGBA');al=np.asarray(im)[...,3]
    m=np.asarray(remove(im.convert('RGB'),session=sess,only_mask=True)).astype(np.float32)/255
    r=ndi.gaussian_filter(ring(al).astype(np.float32),.8)
    out=np.maximum(m,r)*(al/255.)
    return Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8),'L')
if __name__=='__main__':
    keys=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/list-shiny-portraits.cjs')]))
    if len(sys.argv)>1:keys=[k for k in keys if k in sys.argv[1:]]
    s=new_session('birefnet-general-lite');n=0
    for k in keys:
        if not (CH/f'{k}-512.webp').exists():continue
        mask_for(k,s).save(OUT/f'{k}.png',optimize=True);n+=1
    print('masques :',n)
