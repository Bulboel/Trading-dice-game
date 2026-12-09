"""v519 — Dés des testeurs : Eon (vent) et Clent Kart (feu).

Sources Meshy/Mixamo : un dossier par personnage, chaque fichier « …_<Animation>.glb » contient le modèle complet et une
seule animation. On publie :
  assets/models-web/<clé>.glb                  personnage + animation d’attente (textures 1024 px WebP, meshopt)
  assets/characters/<clé>-<nom>.glb            clips seuls (même squelette), joués à la demande

Eon n’a pas d’animation d’attente : on en fabrique une (pose « sac à main » qui ondule doucement d’une image à l’autre).

Usage : python3 scripts/build-tester-dice.py <dossier Eon> <dossier Clent> [gltf-transform …]"""
import array, json, pathlib, struct, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import importlib
ba = importlib.import_module('build-avatars')

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB, CLIPS = ROOT / 'assets/models-web', ROOT / 'assets/characters'

# clé → (nom des clips publiés → animation source)
CHARS = {
 'eon': {'idle': 'Handbag_Walk', 'clips': {'handbag': 'Handbag_Walk', 'carpet': 'Red_Carpet_Walk', 'kick': ('Rising_Flying_Kick', 'inplace'),
                                          'run': 'Running', 'walk': 'Walking'}, 'pose': (0.95, 0.25)},
 'clent-kart': {'idle': 'Idle_03', 'clips': {'rope': ('Rope_Hang_Backflip_to_Crouch', 'land'), 'backflip': 'Backflip', 'wallflip': ('Wall_Flip', 'inplace'),
                                             'breakdance': ('Breakdance_1990', 'lift'), 'fist': 'Victory_Fist_Pump', 'run': 'Running', 'walk': 'Walking'}},
}


def floats(doc, binary, i):
    a = doc['accessors'][i]; v = doc['bufferViews'][a['bufferView']]; st = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return array.array('f', binary[st:st + 4 * w * a['count']]), w


def root_fix(src, dst, mode):
    """Déplacement du bassin : « inplace » retire la dérive (le personnage revient à son point de départ à la fin du clip),
    « land » fait arriver le personnage sur sa case (il part de l'arrière, élan raccourci de moitié),
    « lift » remonte le bassin (l'export du breakdance a la tête sous le sol)."""
    doc, binary = ba.read(src); binary = bytearray(binary)
    hips = next(i for i, n in enumerate(doc['nodes']) if n.get('name', '').endswith('Hips'))
    anim = doc['animations'][0]
    for ch in anim['channels']:
        if ch['target']['node'] != hips or ch['target']['path'] != 'translation': continue
        s = anim['samplers'][ch['sampler']]; t, _ = floats(doc, binary, s['input']); v, _ = floats(doc, binary, s['output'])
        T = t[-1] or 1; x0, z0, x1, z1 = v[0], v[2], v[-3], v[-1]
        for k in range(len(t)):
            f = t[k] / T
            if mode == 'inplace': v[3 * k] -= (x1 - x0) * f; v[3 * k + 2] -= (z1 - z0) * f
            elif mode == 'land': v[3 * k] -= (x1 - x0) * f; v[3 * k + 2] = (v[3 * k + 2] - z1) * .5
            else: v[3 * k + 1] += 1.11
        a = doc['accessors'][s['output']]; a.pop('min', None); a.pop('max', None)
        st = doc['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0); binary[st:st + len(v) * 4] = v.tobytes()
        a['min'] = [min(v[c::3]) for c in range(3)]; a['max'] = [max(v[c::3]) for c in range(3)]
    ba.write(dst, doc, binary)


def pose_idle(src, dst, start, span, period=3.2):
    """Attente fabriquée : on va et vient lentement entre deux instants proches de l’animation (le bassin reste sur place)."""
    doc, binary = ba.read(src)
    anim = doc['animations'][0]; out = bytearray(binary); out.extend(b'\0' * (-len(out) % 4))
    times = array.array('f', [0, period / 2, period])
    def add(data, typ, count, mn=None, mx=None):
        out.extend(b'\0' * (-len(out) % 4)); doc['bufferViews'].append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(data) * 4})
        out.extend(data.tobytes()); acc = {'bufferView': len(doc['bufferViews']) - 1, 'componentType': 5126, 'count': count, 'type': typ}
        if mn is not None: acc['min'], acc['max'] = mn, mx
        doc['accessors'].append(acc); return len(doc['accessors']) - 1
    tin = add(times, 'SCALAR', 3, [0.0], [period])
    def sample(t, v, w, x):
        k = max(0, min(len(t) - 2, next((i for i in range(len(t) - 1) if t[i + 1] >= x), len(t) - 2)))
        f = 0 if t[k + 1] == t[k] else min(1, max(0, (x - t[k]) / (t[k + 1] - t[k])))
        return [v[k * w + c] * (1 - f) + v[(k + 1) * w + c] * f for c in range(w)]
    hips = next(i for i, n in enumerate(doc['nodes']) if n.get('name', '').endswith('Hips'))
    samplers = []
    for ch in anim['channels']:
        s = anim['samplers'][ch['sampler']]; t, _ = floats(doc, binary, s['input']); v, w = floats(doc, binary, s['output'])
        a, b = sample(t, v, w, start), sample(t, v, w, start + span)
        if w == 4:  # quaternions : même hémisphère, puis normalisation
            if sum(p * q for p, q in zip(a, b)) < 0: b = [-q for q in b]
            n = sum(q * q for q in b) ** .5; b = [q / n for q in b]
        if ch['target']['node'] == hips and ch['target']['path'] == 'translation': b = [a[0], b[1], a[2]]
        vals = array.array('f', a + b + a)
        samplers.append({'input': tin, 'interpolation': 'LINEAR', 'output': add(vals, {3: 'VEC3', 4: 'VEC4'}[w], 3)})
    doc['animations'] = [{'name': 'Idle_Pose', 'channels': [{'sampler': i, 'target': ch['target']} for i, ch in enumerate(anim['channels'])],
                          'samplers': samplers}]
    doc['buffers'][0]['byteLength'] = len(out)
    ba.write(dst, doc, out)


def main():
    dirs = [pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])]
    if len(sys.argv) > 3: ba.TOOL = sys.argv[3:]
    for (key, cfg), d in zip(CHARS.items(), dirs):
        src = {p.stem.split('mixamo_', 1)[1]: p for p in d.glob('*.glb')}
        with tempfile.TemporaryDirectory() as t:
            one = pathlib.Path(t) / 'one.glb'
            if 'pose' in cfg: pose_idle(src[cfg['idle']], one, *cfg['pose'])
            else: ba.keep_animation(src[cfg['idle']], 0, one)
            ba.web(one, WEB / f'{key}.glb')
        for name, anim in cfg['clips'].items():
            anim, mode = anim if isinstance(anim, tuple) else (anim, None)
            with tempfile.TemporaryDirectory() as t:
                raw = pathlib.Path(t) / 'clip.glb'; fixed = pathlib.Path(t) / 'fixed.glb'
                if mode: root_fix(src[anim], fixed, mode)
                ba.clip_only(fixed if mode else src[anim], 0, raw)
                ba.run('meshopt', raw, CLIPS / f'{key}-{name}.glb', '--level', 'medium')
        print(key, f"{(WEB / f'{key}.glb').stat().st_size / 1e6:.2f} Mo")


if __name__ == '__main__':
    main()
