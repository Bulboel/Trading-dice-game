#!/usr/bin/env python3
"""v493 — Histoire retravaillée d’après les récits officiels (docs/recits), chapitre par chapitre.
Usage : python3 scripts/story-rework.py [numéros de chapitres]  (tous par défaut). Idempotent : le script repart
toujours du texte d’origine versionné (commit BASE de scripts/story/common.py)."""
import sys, os, importlib, subprocess, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'story'))
from common import Story
s = Story()
chs = [int(x) for x in sys.argv[1:]] or [int(f[2:4]) for f in sorted(os.listdir(os.path.join(os.path.dirname(__file__), 'story'))) if f.startswith('ch') and f.endswith('.py')]
for n in chs:
    importlib.import_module(f'ch{n:02d}').apply(s)
# Orthographe canonique dans les répliques et les noms affichés
for p in s.data:
    for k in ('intro', 'victory', 'lose', 'silence', 'optional'):
        v = p.get(k)
        for b in (v if isinstance(v, list) else []):
            if not isinstance(b, dict): continue
            if b.get('s') == 'Caleizis': b['s'] = 'Caleïzis'
            if isinstance(b.get('t'), str): b['t'] = b['t'].replace('Caleizis', 'Caleïzis')
            for c in b.get('cast') or []:
                if c.get('n') == 'Caleizis': c['n'] = 'Caleïzis'
s.save()
print('chapitres retravaillés :', chs)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'tag-story-emotions.py')], check=True)
