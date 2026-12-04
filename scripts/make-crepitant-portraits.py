"""v269 — Miniatures des dés Crépitants : la miniature d'origine devient un morceau de voie lactée (nébuleuses violettes, roses et cyan,
bande lumineuse, étoiles scintillantes), détails du personnage conservés par la luminosité. Sortie : assets/characters/<clé>-crep-128|512.webp
(même découpe et même transparence que l'originale). Même palette que le shader des modèles 3D (assets/variant-look.js).
Usage : python3 scripts/make-crepitant-portraits.py [clés…] (v338 : génère aussi les versions émeraude <clé>-crep2-128|512.webp)"""
import json, subprocess, zlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
ROOT=Path(__file__).resolve().parents[1]; CH=ROOT/'assets'/'characters'
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def field(rng,h,w,scale):
    g=rng.random((h//scale+3,w//scale+3)).astype(np.float32)
    return ndi.zoom(g,(h/(g.shape[0]-2),w/(g.shape[1]-2)),order=3)[:h,:w]
A=lambda *v:np.array(v,np.float32)
# v338 : v1 = noir / violet / blanc (moins de rose) ; v2 « émeraude » = noir / vert, éclats dorés. Mêmes palettes que assets/variant-look.js.
# v340 : teintes vives (la galaxie prime sur les détails), v1 noir / violet vif / blanc, v2 noir / émeraude vif / or
PALETTES={'v1':dict(deep=A(.02,.0,.07),mid=A(.40,.08,.92),acc=A(.66,.36,1.),hi=A(.96,.93,1.),band=A(.55,.40,1.),s1=A(1,1,1),s2=A(.86,.80,1.),ht=.68,hw=.45,lit=A(.70,.62,1.)),
          'v2':dict(deep=A(.0,.035,.012),mid=A(.0,.62,.24),acc=A(.12,.95,.46),hi=A(1.,.80,.22),band=A(.10,.80,.38),s1=A(1.,.93,.62),s2=A(.88,1.,.90),ht=.66,hw=.55,lit=A(.55,.95,.62))}
def galaxy(key,size=512,pal='v1'):
    im=Image.open(CH/f'{key}-512.webp').convert('RGBA').resize((size,size),Image.Resampling.LANCZOS);a=np.asarray(im).astype(np.float32)/255;rgb=a[...,:3];alpha=a[...,3]
    h=w=size;rng=np.random.default_rng(zlib.crc32(key.encode()))
    L=(rgb*np.array([.299,.587,.114],np.float32)).sum(-1)
    n1=sum(field(rng,h,w,s)*k for s,k in((h//4,.5),(h//8,.25),(h//16,.15),(h//32,.1)));n2=sum(field(rng,h,w,s)*k for s,k in((h//6,.5),(h//12,.25),(h//24,.15),(h//48,.1)))
    n1=(n1-n1.min())/(n1.max()-n1.min());n2=(n2-n2.min())/(n2.max()-n2.min())
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);u=xx/w;v=yy/h
    band=np.exp(-((u*.9+v*.55-.95)*2.6+(n1-.5)*.9)**2)[...,None]
    P=PALETTES[pal]
    def mix(c0,c1,t):return c0*(1-t[...,None])+c1*t[...,None]
    gal=mix(P['deep'],P['mid'],smooth(.42,.8,n1));gal=mix(gal,P['acc'],smooth(.62,.9,n2)*.55);gal=mix(gal,P['hi'],smooth(P['ht'],.95,n1*n2*2)*P['hw'])
    gal=gal+band*P['band']*(.2+.8*n2[...,None])
    Lb=np.clip((L-.04)/.9,0,1)**.78
    out=gal*(.5+1.1*Lb[...,None])+(Lb**1.3)[...,None]*P['lit']*.32   # v340 : la galaxie domine, le personnage reste devinable
    # v340 : une multitude de tailles d'étoiles (poussière fine, petites, moyennes, et de rares grosses étoiles à croix)
    n=int(h*w/380);xs=rng.integers(0,w,n);ys=rng.integers(0,h,n);b=rng.random(n);col=np.where(rng.random((n,1))<.5,P['s1'],P['s2'])
    layers={.5:np.zeros((h,w,3),np.float32),.9:np.zeros((h,w,3),np.float32),1.5:np.zeros((h,w,3),np.float32),2.4:np.zeros((h,w,3),np.float32)}
    cross=np.zeros((h,w,3),np.float32)
    for x,y,bb,c in zip(xs,ys,b,col):
        if alpha[y,x]<.5:continue
        sig=.5 if bb<.55 else .9 if bb<.82 else 1.5 if bb<.95 else 2.4
        layers[sig][y,x]+=c*(1.+bb)
        if bb>.975:
            r=int(4+bb*4)
            for d in range(1,r+1):
                f=(1-d/(r+1))
                for dx,dy in((d,0),(-d,0),(0,d),(0,-d)):
                    X,Y=x+dx,y+dy
                    if 0<=X<w and 0<=Y<h:cross[Y,X]+=c*f*.9
    stars=sum(ndi.gaussian_filter(L_,(sg,sg,0))*(2*3.14159*sg*sg)*(.8 if sg<1 else 1.) for sg,L_ in layers.items())
    glow=ndi.gaussian_filter(stars,(3,3,0))*.7+ndi.gaussian_filter(cross,(.7,.7,0))*1.4
    out=out+stars+glow
    out=np.clip(out/(1+out*.12),0,1)  # douce compression des hautes lumières
    res=np.dstack([out,alpha]);return Image.fromarray((res*255).astype(np.uint8),'RGBA')
# v484 — nacre pailletée (comme le shader 3D) : surface nacrée irisée, reflets doux, paillettes fines et quelques éclats en étoile.
# v484 (suite) : mélange galaxie / nacre — teintes vives et profondeurs sombres (deep), comme le shader 3D.
PEARLS={'v1':dict(ramp=True,sat=1.6,white=0.,a=A(.42,.32,.88),b=A(.26,.34,.18),d=A(.05,.38,.66),g1=A(1,1,1),g2=A(.86,.92,1.),star=A(1.,.97,1.),deep=A(.05,.01,.16)),
        'v2':dict(a=A(.10,.62,.30),b=A(.10,.30,.16),d=A(.35,.50,.62),g1=A(1.,.95,.70),g2=A(.80,1.,.86),star=A(1.,.93,.62),deep=A(0.,.07,.04))}
# v487 — dégradé : noir → bleu nuit → violet → bleu roi → azur → bleu ciel → blanc (bleus saturés, peu de clair)
RAMP=[(0.,A(0.,0.,.015)),(.16,A(.0,.02,.16)),(.30,A(.06,.04,.40)),(.44,A(.22,.06,.80)),(.56,A(.05,.12,.90)),(.68,A(.0,.36,1.)),(.80,A(.12,.62,1.)),(.90,A(.50,.84,1.)),(1.,A(1.,1.,1.))]
def spiral(h,w,cx,cy,R,ang,tilt,rng,arms=2,k=1.7):
    """v487 — galaxie spirale : bulbe lumineux, deux bras qui s'enroulent (~1 tour), amas lumineux et bandes de poussière sombres."""
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    dx,dy=(xx-cx)/(R*w),(yy-cy)/(R*w);ca,sa=np.cos(ang),np.sin(ang);x2=dx*ca+dy*sa;y2=(-dx*sa+dy*ca)/tilt
    r=np.sqrt(x2*x2+y2*y2)+1e-5;th=np.arctan2(y2,x2)
    nz=sum(field(rng,h,w,s)*q for s,q in((h//12,.4),(h//28,.35),(h//64,.25)));nz=(nz-nz.min())/(nz.max()-nz.min())
    ph=arms*(th+k*np.log(r))+(nz-.5)*1.6
    arm=(np.cos(ph)*.5+.5)**2.2
    disk=np.exp(-r*2.1)*smooth(1.1,.4,r)
    lanes=1-.6*smooth(.55,.9,np.cos(ph+.9)*.5+.5)*smooth(.05,.3,r)*np.exp(-r*2)
    bulge=np.exp(-(r/.12)**2)*1.2+np.exp(-(r/.3)**2)*.35
    clump=smooth(.62,.95,nz)*arm*disk*1.6
    return np.clip((arm*disk*1.5*(.35+.9*nz)+clump+bulge+disk*.18)*lanes,0,3)
def galaxies(key,h,w,alpha=None):
    """Une grande galaxie par miniature (position, inclinaison, sens propres à chaque personnage), parfois une petite en plus."""
    r_=np.random.default_rng(zlib.crc32((key+'gx').encode()))
    cx,cy=r_.uniform(.35,.65)*w,r_.uniform(.35,.6)*h
    if alpha is not None and alpha.sum()>0:  # centrée sur le personnage détouré (centre de masse), légèrement décalée
        yy,xx=np.mgrid[0:h,0:w];m=alpha**2;cx=(xx*m).sum()/m.sum()+r_.uniform(-.08,.08)*w;cy=(yy*m).sum()/m.sum()+r_.uniform(-.1,.04)*h
    g=spiral(h,w,cx,cy,r_.uniform(.55,.75),r_.uniform(0,6.28),r_.uniform(.45,.8),r_,k=r_.choice([1.7,-1.7]))
    if r_.random()<.6:g=g+spiral(h,w,r_.uniform(.15,.85)*w,r_.uniform(.15,.85)*h,r_.uniform(.16,.24),r_.uniform(0,6.28),r_.uniform(.5,.9),r_,k=r_.choice([1.7,-1.7]))*.8
    return g
def ramp(val):
    out=np.zeros(val.shape+(3,),np.float32)+RAMP[0][1]
    for (p0,c0),(p1,c1) in zip(RAMP,RAMP[1:]):
        t=smooth(p0,p1,val)[...,None];out=out*(1-t)+c1*t if False else np.where((val>=p0)[...,None],c0*(1-t)+c1*t,out)
    return out
def pearl(key,size=512,pal='v1'):
    im=Image.open(CH/f'{key}-512.webp').convert('RGBA').resize((size,size),Image.Resampling.LANCZOS);a=np.asarray(im).astype(np.float32)/255;rgb=a[...,:3];alpha=a[...,3]
    h=w=size;rng=np.random.default_rng(zlib.crc32((key+pal).encode()));P=PEARLS[pal]
    # v485 — détourage : seuls le personnage et le cadre gardent l'effet, le décor intérieur devient transparent (masques de make-crep-masks.py)
    mk=ROOT/'scripts'/'crep-masks'/f'{key}.png'
    if mk.exists():alpha=np.minimum(alpha,np.clip((np.asarray(Image.open(mk).convert('L').resize((size,size),Image.Resampling.LANCZOS)).astype(np.float32)/255-.08)/.8,0,1))
    L=(rgb*np.array([.299,.587,.114],np.float32)).sum(-1)
    n1=sum(field(rng,h,w,s)*k for s,k in((h//4,.5),(h//8,.25),(h//16,.15),(h//32,.1)));n2=sum(field(rng,h,w,s)*k for s,k in((h//6,.5),(h//12,.25),(h//24,.15),(h//48,.1)))
    n1=(n1-n1.min())/(n1.max()-n1.min());n2=(n2-n2.min())/(n2.max()-n2.min())
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);u=xx/w;v=yy/h
    t=n1*1.6+n2*.5+v*.25
    pal_=P['a']+P['b']*np.cos(6.28318*(t[...,None]+P['d']))
    # v485 — saturation renforcée (v1 moins pastel : violets, magentas et bleus francs)
    g_=pal_.mean(-1,keepdims=True);pal_=g_+(pal_-g_)*P.get('sat',1.)
    wh=P.get('white',.1);pr=np.array([.96,.95,1.],np.float32)*wh+np.clip(pal_,0,1)*(1-wh)
    dk=smooth(.34,.66,n1*.85+n2*.35)[...,None]
    pr=P['deep']*(1-dk)+pr*dk
    ca=np.sin(u*14+np.sin(v*12)*1.6)*np.sin(v*16-np.sin(u*10)*1.4);caus=(smooth(.6,1,ca)*.25+smooth(.88,1,ca)*.35)[...,None]
    Lb=np.clip(L/.85,0,1)**.85
    out=pr*(.45+.8*Lb[...,None])+caus*P['a']*dk+(Lb**1.3)[...,None]*np.clip(pal_,0,1)*.18*(1-dk)
    if P.get('ramp'):
        # v486 — dégradé contrasté noir → violet → bleu → bleu ciel → blanc (sans rose), le relief du personnage module la position dans le dégradé
        gx=galaxies(key,h,w,alpha)
        base=np.clip((n1*.75+n2*.35-.18)/.82,0,1)**1.6
        val=np.clip(base*.3+np.clip(gx,0,1)*.36+Lb*.62-.1,0,1)  # v489 — le relief du personnage pèse plus : il reste reconnaissable
        out=ramp(val)+caus*np.array([.4,.7,1.],np.float32)*smooth(.5,.8,val)[...,None]*.5
        glow=gx[...,None]*np.array([.35,.62,1.],np.float32)*.72;out=out+glow/(1+glow)
    # v489 — traits du personnage : les contours sombres et les reflets de l'illustration d'origine sont reportés sur la galaxie
    Lg=ndi.gaussian_filter(L,2.2);ink=np.clip((Lg-L)*5.5,0,1)**.8;hi=np.clip((L-Lg)*4,0,1)
    Lw=ndi.gaussian_filter(L,9);form=np.clip((L-Lw)*2.2,-.5,.5)
    out=out*(1+form[...,None]*.9)*(1-.78*ink[...,None])+hi[...,None]*np.clip(P['g2'],0,1)*.45
    # paillettes : poussière fine (1 px), paillettes moyennes, quelques éclats en croix
    n=int(h*w/40);xs=rng.integers(0,w,n);ys=rng.integers(0,h,n);br=rng.random(n)**3;col=np.where(rng.random((n,1))<.5,P['g1'],P['g2'])
    fine=np.zeros((h,w,3),np.float32);mid=np.zeros((h,w,3),np.float32);cross=np.zeros((h,w,3),np.float32)
    for x,y,bb,c in zip(xs,ys,br,col):
        if alpha[y,x]<.5:continue
        (fine if bb<.6 else mid)[y,x]+=c*(.5+1.2*bb)
        if bb>.985:
            r=int(5+bb*5)
            for dd in range(1,r+1):
                f=(1-dd/(r+1))**1.5
                for dx,dy in((dd,0),(-dd,0),(0,dd),(0,-dd)):
                    X,Y=x+dx,y+dy
                    if 0<=X<w and 0<=Y<h:cross[Y,X]+=P['star']*f
    glit=ndi.gaussian_filter(fine,(.45,.45,0))*2.2+ndi.gaussian_filter(mid,(.9,.9,0))*4.+ndi.gaussian_filter(mid,(2.5,2.5,0))*1.5+ndi.gaussian_filter(cross,(.6,.6,0))*1.6
    out=out+glit*.9
    out=np.clip(out/(1+np.maximum(out-1,0)*.6),0,1)
    res=np.dstack([out,alpha]);return Image.fromarray((res*255).astype(np.uint8),'RGBA')
if __name__=='__main__':
    keys=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/list-shiny-portraits.cjs')]))
    import sys
    if len(sys.argv)>1:keys=[k for k in keys if k in sys.argv[1:]]  # v345 : seulement les clés données (ex. loup larve guerrier-fantome)
    n=0
    for k in keys:
        if not (CH/f'{k}-512.webp').exists():print('absent',k);continue
        for pal,suf in(('v1','crep'),('v2','crep2')):
            big=pearl(k,512,pal);big.save(CH/f'{k}-{suf}-512.webp',quality=88,method=6)
            small=big.resize((128,128),Image.Resampling.LANCZOS);small.save(CH/f'{k}-{suf}-128.webp',quality=88,method=6)
        n+=1
    print('miniatures Crépitantes :',n)
