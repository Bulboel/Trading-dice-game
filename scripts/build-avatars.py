"""v510 — Avatars par classe et objets portés en 3D.

Avatars : chaque source « <Classe> <sexe> animation.glb » (assets/Models/Characters/) contient le personnage et 7 animations
dans cet ordre : marche, attaque, attente courte, attente longue, marche stylée, victoire, geste d'humeur.
On publie :
  assets/models-web/avatar-<classe>-<h|f>.glb      personnage seul + attente courte (textures 1024 px WebP, meshopt)
  assets/characters/avatar-<classe>-<h|f>-<type><n>.glb   clips seuls (même squelette), joués à la demande
Objets portés : assets/models-web/<id>.glb (textures 1024 px WebP, meshopt).

Usage : python3 scripts/build-avatars.py [chemin vers gltf-transform]   (par défaut : npx @gltf-transform/cli@4.5.1)"""
import copy, json, pathlib, struct, subprocess, sys, tempfile
ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'assets/Models/Characters'
WEB = ROOT / 'assets/models-web'
CLIPS = ROOT / 'assets/characters'
TOOL = sys.argv[1:] or ['npx', '--yes', '@gltf-transform/cli@4.5.1']

AVATARS = {  # (classe, sexe) → fichier source
 ('barde', 'h'): 'Barde homme animation.glb', ('barde', 'f'): 'Barde femme animation.glb',
 ('clerc', 'h'): 'Clerc homme animation.glb', ('clerc', 'f'): 'clerc femme animation.glb',
 ('magicien', 'h'): 'magicien homme animation.glb', ('magicien', 'f'): 'magicienne animation.glb',
 ('paladin', 'h'): 'Paladin homme animation.glb', ('paladin', 'f'): 'paladin femme animation.glb',
}
# type de clip → indices des animations dans la source (ordre ci-dessus)
SLOTS = {'idle': [2, 3], 'walk': [0, 4], 'spell': [1], 'victory': [5, 6]}
ITEMS = {'Bague du sage.glb': 'bague-de-sage.glb', 'Dague sans chiffres.glb': 'dague-sans-chiffres.glb',
         'Echarpe de Kayla.glb': 'echarpe-de-kayla.glb', 'Feuille dor.glb': 'feuille-d-or.glb',
         'Medaille du colibri.glb': 'medaille-du-colibri.glb', 'Sac sans fond.glb': 'sac-sans-fond.glb'}


def read(path):
    data = path.read_bytes(); n = struct.unpack_from('<I', data, 12)[0]
    return json.loads(data[20:20 + n]), data[28 + n:]


def write(path, doc, binary):
    head = json.dumps(doc, separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4)
    binary = bytes(binary) + b'\0' * (-len(binary) % 4)
    path.write_bytes(struct.pack('<III', 0x46546c67, 2, 28 + len(head) + len(binary)) + struct.pack('<II', len(head), 0x4e4f534a) + head
                     + struct.pack('<II', len(binary), 0x004e4942) + binary)


def keep_animation(src, index, dst):
    """Copie du modèle complet avec une seule animation (les données inutiles sont retirées ensuite par « prune »)."""
    doc, binary = read(src)
    doc['animations'] = [doc['animations'][index]]
    write(dst, doc, binary)


def clip_only(src, index, dst):
    """Clip seul : squelette (nœuds) + une animation, sans maillage ni texture (comme build-character-assets.py)."""
    doc, binary = read(src)
    anim = copy.deepcopy(doc['animations'][index])
    idx = sorted({s[k] for s in anim['samplers'] for k in ('input', 'output')})
    accs = [copy.deepcopy(doc['accessors'][i]) for i in idx]
    views = sorted({a['bufferView'] for a in accs}); buf = bytearray(); nv = []
    for i in views:
        v = doc['bufferViews'][i]; st = v.get('byteOffset', 0)
        buf.extend(b'\0' * (-len(buf) % 4)); nv.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': v['byteLength']})
        buf.extend(binary[st:st + v['byteLength']])
    for a in accs: a['bufferView'] = views.index(a['bufferView'])
    for s in anim['samplers']:
        for k in ('input', 'output'): s[k] = idx.index(s[k])
    nodes = [{k: v for k, v in n.items() if k in ('name', 'children', 'translation', 'rotation', 'scale', 'matrix')} for n in doc['nodes']]
    out = {'asset': {'version': '2.0'}, 'scene': doc.get('scene', 0), 'scenes': doc['scenes'], 'nodes': nodes, 'animations': [anim],
           'accessors': accs, 'bufferViews': nv, 'buffers': [{'byteLength': len(buf)}]}
    write(dst, out, buf)


def run(*args):
    subprocess.run([*TOOL, *map(str, args)], check=True, capture_output=True)


def web(src, dst, quality=86):
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t)
        run('prune', src, t / 'a.glb')
        run('resize', t / 'a.glb', t / 'b.glb', '--width', 1024, '--height', 1024)
        run('webp', t / 'b.glb', t / 'c.glb', '--quality', quality)
        run('meshopt', t / 'c.glb', dst, '--level', 'medium')


def main():
    for (cls, sex), name in AVATARS.items():
        src = SRC / name; key = f'avatar-{cls}-{sex}'
        with tempfile.TemporaryDirectory() as t:
            one = pathlib.Path(t) / 'one.glb'
            keep_animation(src, SLOTS['idle'][0], one)
            web(one, WEB / f'{key}.glb')
        for kind, idxs in SLOTS.items():
            for n, i in enumerate(idxs, 1):
                with tempfile.TemporaryDirectory() as t:
                    raw = pathlib.Path(t) / 'clip.glb'; clip_only(src, i, raw)
                    run('meshopt', raw, CLIPS / f'{key}-{kind}{n}.glb', '--level', 'medium')
        print(key, f"{(WEB / f'{key}.glb').stat().st_size / 1e6:.2f} Mo")
    for name, out in ITEMS.items():
        web(SRC / name, WEB / out)
        print(out, f'{(WEB / out).stat().st_size / 1e6:.2f} Mo')


if __name__ == '__main__':
    main()
