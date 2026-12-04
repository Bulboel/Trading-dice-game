"""v493 — Outils communs pour retravailler l’Histoire d’après les récits officiels (docs/recits).
Chaque chapitre a son module chNN.py qui réécrit des sections entières de parties existantes :
relancer scripts/story-rework.py donne toujours le même résultat."""
import json, copy, subprocess
# Texte d’origine, avant la reprise v493 : le script repart toujours de cette version.
BASE = 'b4b8a32'
P = 'assets/story-data-v193.js'
VO = 'Voix off'
K, E, B, G, J = 'Kala', 'Ébérien', 'Bolduc', 'Grimgors', 'Jhimm'

class Story:
    def __init__(self, base=BASE):
        src = subprocess.run(['git', 'show', f'{base}:{P}'], capture_output=True, check=True).stdout.decode('utf-8')
        self.head, rest = src.split('\n', 1)
        self.pre = 'window.HACKENIA_STORY='
        self.data = json.loads(rest[len(self.pre):].rstrip('\n')[:-1])
        self.by = {p['id']: p for p in self.data}
        self.tpl = {}
        for p in self.data:
            for k in ('intro', 'victory', 'lose', 'silence'):
                for b in p.get(k) or []:
                    for c in b.get('cast', []):
                        if c.get('n') and not c.get('art') and c['n'] not in self.tpl and c.get('img'):
                            self.tpl[c['n']] = {x: c[x] for x in ('img', 'sz', 'pos') if x in c}
    def emo(self, name, file):
        self.tpl[name] = {'img': f'url("assets/story/emo/{file}.webp")', 'sz': 'contain', 'pos': 'center bottom'}
    def place(self, pid, sec, idx, label=None):
        b = self.by[pid][sec][idx]
        return (label or b['l'], [c for c in b['c'] if c not in ('narration', 'flashback')] , b['bg'])
    def beat(self, place, speaker, text, *cast, art=None):
        l, c, bg = place
        out = {'s': speaker, 't': text, 'l': l, 'c': list(c) + (['narration'] if speaker == VO else []), 'bg': bg, 'cast': []}
        if art:
            out['cast'].append({'art': art, 'alt': art.split('/')[-1]})
        for item in cast:
            name, mood = item if isinstance(item, tuple) else (item, 'neutral')
            assert name in self.tpl, name
            e = dict(self.tpl[name]); e['n'] = name
            e['k'] = ['is-speaking'] if name == speaker else (['is-listener'] if speaker != VO else [])
            e['e'] = 'neutral'; e['mm'] = mood
            out['cast'].append(e)
        return out
    def set(self, pid, sec, lines):
        assert pid in self.by, pid
        assert len(lines) >= 1
        old = self.by[pid].get(sec) or []
        lines = [copy.deepcopy(l) for l in lines]
        # Le bouton de fin (next, choix) reste sur la dernière réplique de la section
        if old:
            for k, v in old[-1].items():
                if k not in ('s', 't', 'l', 'c', 'bg', 'cast', 'e', 'm') and k not in lines[-1]:
                    lines[-1][k] = v
            for l in lines[:-1]:
                if l is not lines[-1] and l.get('choices') and not old[-1] is l:
                    pass
        self.by[pid][sec] = lines
    def save(self):
        open(P, 'w', encoding='utf-8').write(self.head + '\n' + self.pre + json.dumps(self.data, ensure_ascii=False, separators=(',', ':')) + ';\n')
