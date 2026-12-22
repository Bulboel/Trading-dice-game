"""Génère la partie automatique de README-monde3d-assets.md : tous les .glb du monde 3D et du jeu
(poids, triangles, nœuds nommés, animations). Les notes de style (partie manuelle) vivent dans scripts/lexique-3d-notes.md.
Usage : python3 scripts/lexique-3d.py"""
import json, struct, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
DIRS = [('assets/monde3d/m', 'Monde 3D (assets/monde3d/m)'), ('assets/models-web', 'Décors et personnages du jeu (assets/models-web)'), ('assets/Models/Characters', 'Personnages sources (assets/Models/Characters, non publiés)')]
def info(p):
    b = p.read_bytes()
    if b[:4] != b'glTF': return None
    l = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + l])
    tri = 0
    for m in j.get('meshes', []):
        for pr in m['primitives']:
            if 'indices' in pr: tri += j['accessors'][pr['indices']]['count'] // 3
    names = [n['name'] for n in j.get('nodes', []) if n.get('name') and not n['name'].startswith(('Armature', 'mixamo', 'Bip', 'Root'))]
    return len(b) // 1024, tri, len(j.get('nodes', [])), len(j.get('animations', [])), names
out = ['<!-- Partie automatique : python3 scripts/lexique-3d.py -->']
for d, title in DIRS:
    rows = []
    for p in sorted((ROOT / d).glob('*.glb')):
        r = info(p)
        if r: rows.append((p.name, *r))
    if not rows: continue
    out += ['', f'### {title} — {len(rows)} fichiers', '', '| Fichier | Ko | Triangles | Animations | Nœuds nommés |', '|---|---:|---:|---:|---|']
    for n, kb, tri, nn, an, names in rows:
        short = ', '.join(names[:14]) + (f' … (+{len(names)-14})' if len(names) > 14 else '')
        out.append(f'| `{n}` | {kb} | {tri} | {an} | {short if nn > 3 else ""} |')
notes = (ROOT / 'scripts/lexique-3d-notes.md').read_text(encoding='utf-8')
(ROOT / 'README-monde3d-assets.md').write_text(notes + '\n\n## Inventaire automatique\n' + '\n'.join(out) + '\n', encoding='utf-8')
print('README-monde3d-assets.md écrit')
