#!/usr/bin/env python3
"""v480 — Version compacte des données de l'Histoire pour le jeu : assets/story-data.min.js.
La source reste assets/story-data-v193.js (lisible, écrite par les scripts add-chapterN.py) ; ici, les textes répétés
(décors, illustrations, lieux, noms…) sont rangés une seule fois dans une table et remplacés par leur numéro.
Le fichier se déplie au chargement en exactement les mêmes données (window.HACKENIA_STORY). Relancé par build-offline.py."""
import json,collections,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
SRC=ROOT/'assets/story-data-v193.js';OUT=ROOT/'assets/story-data.min.js'
s=SRC.read_text(encoding='utf-8');data=json.loads(s[s.find('['):s.rfind(']')+1])
BEAT=('bg','l','s');CAST=('img','sz','pos','n','e','mm','alt','art')
cnt=collections.Counter()
def beats(p):
    for k in ('intro','victory','lose','silence'):
        for b in p.get(k) or []:yield b
for p in data:
    for b in beats(p):
        for f in BEAT:
            if isinstance(b.get(f),str):cnt[b[f]]+=1
        for c in b.get('cast',[]):
            for f in CAST:
                if isinstance(c.get(f),str):cnt[c[f]]+=1
D=[v for v,n in cnt.most_common() if n>1 and len(v)>2];I={v:i for i,v in enumerate(D)}
for p in data:
    for b in beats(p):
        for f in BEAT:
            if b.get(f) in I:b[f]=I[b[f]]
        for c in b.get('cast',[]):
            for f in CAST:
                if c.get(f) in I:c[f]=I[c[f]]
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
out=('/* Généré par scripts/build-story-min.py depuis story-data-v193.js — ne pas modifier à la main. */\n'
 'window.HACKENIA_STORY=(function(D,P){var B=%s,C=%s,u=function(o,F){for(var i=0;i<F.length;i++){var v=o[F[i]];if(typeof v==="number")o[F[i]]=D[v]}};'
 'P.forEach(function(p){["intro","victory","lose","silence"].forEach(function(k){(p[k]||[]).forEach(function(b){u(b,B);(b.cast||[]).forEach(function(c){u(c,C)})})})});return P})(%s,%s);\n')%(J(list(BEAT)),J(list(CAST)),J(D),J(data))
OUT.write_text(out,encoding='utf-8')
print('story-data.min.js :',len(out.encode())//1024,'Ko (source',len(s.encode())//1024,'Ko)')
