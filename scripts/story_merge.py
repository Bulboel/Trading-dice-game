"""v473 — Regroupe des parties d'Histoire trop courtes, sans toucher au texte.
Chaque groupe devient une seule partie : les scènes avant le duel s'ajoutent à son introduction, celles d'après à sa victoire.
L'identifiant gardé est celui du duel (cartes, boss, tests) ou, sans duel, celui de la dernière partie du groupe ;
les titres sont renumérotés « Partie N : … » dans l'ordre du chapitre."""
import re
def merge(parts, groups, titles=None, first=False):
    """first=True : une partie regroupée garde le titre d’origine de sa première scène."""
    by = {p['id']: p for p in parts}
    out = []
    for gi, ids in enumerate(groups):
        g = [by[i] for i in ids]
        duel = [p for p in g if p.get('duel')]
        assert len(duel) <= 1, ids
        if duel:
            d = dict(duel[0]); k = g.index(duel[0])
            before = [b for p in g[:k] for b in p['intro'] + (p.get('victory') or [])]
            after = [b for p in g[k + 1:] for b in p['intro'] + (p.get('victory') or [])]
            d['intro'] = before + d['intro']; d['victory'] = (d.get('victory') or []) + after
            m = d
        else:
            m = dict(g[-1]); m['intro'] = [b for p in g for b in p['intro'] + (p.get('victory') or [])]; m.pop('victory', None)
        name = (titles or {}).get(gi) or re.sub(r'^Partie \d+ : ', '', (g[0] if first else m)['title'])
        m['title'] = f'Partie {gi + 1} : {name}'
        out.append(m)
    assert sum(len(x) for x in groups) == len(parts), 'chaque partie doit appartenir à un groupe'
    return out
