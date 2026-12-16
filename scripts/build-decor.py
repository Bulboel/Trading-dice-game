"""v541 — Packs de décor 3D des terrains (assets/models-web/decor-*.glb).

Sources : les collections Meshy fournies (un seul maillage par collection, objets posés côte à côte),
gardées hors du dépôt (trop lourdes : 35 à 145 Mo chacune). Le script :
  1. découpe chaque collection en objets (morceaux connexes, petits fragments rattachés à l'objet voisin) ;
  2. donne un nom à chaque objet utilisé (table NAMES ci-dessous ; l'ordre est stable : rangées de haut en bas, puis de gauche à droite) ;
  3. simplifie chaque objet (meshoptimizer, en respectant les coutures de texture) ;
  4. pose chaque objet debout, origine au centre de sa base ;
  5. écrit un GLB par collection : un nœud par objet, une seule matière, texture de couleur WebP (et lumineuse s'il y en a une).
     Pas de carte de relief : sur téléphone elle est coupée de toute façon, et la couleur Meshy contient déjà le modelé.
  6. compresse la géométrie (EXT_meshopt_compression, comme les autres modèles).

Usage : pip install numpy scipy pillow meshoptimizer
        python3 scripts/build-decor.py <dossier des collections Meshy> [gltf-transform]
        (seules les collections présentes dans le dossier sont reconstruites)
"""
import ctypes, io, json, pathlib, struct, subprocess, sys, tempfile
import numpy as np, meshoptimizer as mo
from meshoptimizer._loader import lib as _ml
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'models-web'
_P = ctypes.c_void_p
_ml.meshopt_simplifyWithAttributes.argtypes = [_P, _P, ctypes.c_size_t, _P, ctypes.c_size_t, ctypes.c_size_t, _P, ctypes.c_size_t, _P, ctypes.c_size_t, _P, ctypes.c_size_t, ctypes.c_float, ctypes.c_uint, _P]
_ml.meshopt_simplifyWithAttributes.restype = ctypes.c_size_t

def names(s):
    return {int(k): v for k, v in (x.split(':') for x in s.split())}

# Collection → (fichier publié, triangles par objet, taille de texture, noms des objets gardés, objets à coucher au sol)
PACKS = {
 'Tree_of_Rarities': ('decor-arbres', 3800, 2048, names('0:arbre-vert 1:sapin-vert 2:saule-bleu 3:arbre-violet 4:arbre-orange 5:arbre-givre 6:arbre-arc-en-ciel'), set()),
 'Conifer_Collection': ('decor-coniferes', 3000, 2048, names('1:sapin-a 3:sapin-b 5:sapin-c 6:sapin-fin 9:sapin-d 10:sapin-large 11:sapin-e 14:sapin-f 16:sapin-neige 21:arbre-mort 22:sapin-g'), set()),
 'Cloudscape_Collection': ('decor-nuages', 1400, 1024, names(' '.join(f'{i}:nuage-{i:02d}' for i in range(12))), set()),
 'Crystal_Lattice': ('decor-cristaux', 900, 1024, names('0:stalactite-a 4:stalactite-b 5:stalactite-c 6:stalactite-d 7:cristal-a 8:cristal-b 9:cristal-c 10:cristal-pointe 11:stalactite-e 14:cristal-d 15:cristal-blanc 17:cristal-e 18:stalactite-f 22:stalactite-g 26:cristal-f 29:cristal-g'), set()),
 'Forest_Floor_Treasures': ('decor-sous-bois', 1500, 2048, names('0:tas-feuilles 1:bois-fagot 2:racine 3:rochers-a 4:galets-a 5:feuilles-vertes 6:souche-couchee 7:branche 8:fougere 9:dalles 10:tapis-feuilles 11:couronne-lierre 12:rochers-b 13:liane 14:champignon-orange 15:os-pierres 16:champignons-blancs 17:crane-pierres 18:os 19:herbe-pierres 20:champignons-rouges'), set()),
 'Medieval_Village_Asset_Pack': ('decor-village', 900, 2048, names('0:etagere 1:caisse-a 2:lit 3:coffre-fer 4:caisse-b 6:tonneau 7:commode 8:baquet 10:pierres-taillees 11:table-nappe 12:caisse-c 13:table 14:sac-a 15:tableau-avis 16:sac-b 17:panier 18:jarre-rouge 19:chaise 20:banniere 21:potence-lanterne 22:pilier-a 23:lanterne-a 24:pilier-b 25:lanterne-b 26:arche 27:marches 28:lanterne-suspendue 29:torche 30:bois-feu 31:chandelier 33:barriere-bois 34:brasero 35:four 36:cage 37:puits 38:fontaine 40:porte-pierre 41:plante-pot-a 42:plante-pot-b 43:rochers-gris 44:buis-pot 45:rochers-gris-b 46:jardiniere 47:nichoir 48:balustrade 49:niche 50:vasque 51:souche 52:grille-a 53:amanite 54:grille-b 55:buisson 56:arbuste 57:rocher 58:bloc 61:cristal-bleu 63:cristal-violet 64:cloche 65:cristal-rouge 67:cristal-vert 68:statue 74:pomme 75:pain 77:pot-noir 78:jarre 79:bol-soupe 80:coffre 84:pieces-or 86:livres 87:livre-ouvert 88:parchemin'), set()),
 # v543 — deuxième envoi : eau stylisée, marais, cristaux, diamants, arbres enneigés et grands monuments (un fichier par monument : une texture chacun)
 'Origami_Water_Assets': ('decor-eau', 1600, 2048, names('1:mare-galets 4:remous-a 5:cascade-a 6:remous-b 9:cascade-b 10:ruisseau-ilot 11:jet-eau 16:cascade-rochers 19:ruisseau-a 23:mare-rochers 24:ruisseau-b 27:ruisseau-c 31:mare-nenuphars 32:ruisseau-d 36:jet-eau-b 37:rocher-eau 38:dalle-eau 39:mare-plate 43:vasque-eau 48:cascade-c 49:berge-sable 50:source'), set()),
 'small_round_village': ('decor-marais', 900, 1024, names('0:roseaux-dalle 1:roseaux-pierre 2:roseaux-a 3:pierre-a 4:pierre-b 5:pierres-double 7:roseaux-b 8:pierre-c 9:pierre-d 13:pierre-e 17:pierres-gue 20:pierres-pas 21:mare-ronde'), set()),
 'Cristaux.glb': ('decor-cristaux-bleus', 900, 1024, names(' '.join(f'{i}:cb-{i:02d}' for i in range(21))), set()),
 'Floating_Diamonds': ('decor-diamants', 300, 512, names('0:diamant-violet-a 1:diamant-violet-b 2:diamant-cyan-a 3:diamant-gris-a 4:diamant-cyan-b 5:diamant-gris-b 6:diamant-violet-c 7:diamant-gris-c 8:diamant-violet-d 9:diamant-gris-d 10:diamant-gris-e'), set()),
 'Snowbound_Trees': ('decor-arbres-neige', 3000, 1024, names('0:sapin-neige-b 1:pin-neige 2:bouleau-nu'), set()),
 'arbre*enneig': ('decor-sapin-enneige', 4000, 1024, names('0:sapin-enneige'), set()),
 'Golden_Pyramid_Portal': ('decor-pyramide', 3000, 2048, names('0:pyramide'), set()),
 'Azure_Rift_Gateway': ('decor-portail-azur', 3500, 1024, names('0:portail-azur'), set()),
 'Medieval_Notice_Board': ('decor-tableau-avis', 3000, 1024, names('0:tableau-avis'), set()),
 'Ruined_Ice_Archway': ('decor-arche-glace', 5000, 1024, names('0:arche-glace'), set()),
 # v543 — 2e envoi. Clés avec « * » : les noms d'origine contiennent des accents ou des espaces. « .glb » à la fin : nom exact.
 'Cristaux*magestueux': ('decor-cristal-geant', 4000, 1024, names('0:cristal-geant'), set()),
 'Feu*de*camp': ('decor-feu-camp', 2500, 1024, names('0:feu-camp 1:pierre-brune-a 2:pierre-brune-b'), set()),
 'Fontaine*magestueuse': ('decor-fontaine-majestueuse', 6000, 1024, names('0:fontaine-majestueuse'), set()),
 'Fontaine*sans*eau': ('decor-fontaine-seche', 4000, 1024, names('0:fontaine-seche'), set()),
 'Fontaine.glb': ('decor-fontaine-fleurie', 6000, 1024, names('0:fontaine-fleurie'), set()),
 'Golden_Bundles_Of_Straw': ('decor-paille', 2500, 1024, names('0:bottes-paille 1:gerbes-paille'), set()),
 'Rustic_Wooden_Bridge': ('decor-pont', 5000, 1024, names('0:pont'), set()),
 'Roche*enneig': ('decor-roche-neige', 3000, 1024, names('0:roche-neige'), set()),
 'Volcan.glb': ('decor-volcan', 3500, 1024, names('0:fumee 1:volcan-lave'), set()),
 'Volcan-b': ('decor-volcan-noir', 3500, 1024, names('0:volcan-noir'), set()),
 'colonne*verdur': ('decor-colonne-lierre', 4000, 1024, names('0:colonne-lierre'), set()),
 'mur*de*glace': ('decor-mur-glace', 2500, 1024, names('0:mur-glace'), set()),
 'sol*mar': ('decor-sol-marais', 3000, 1024, names('0:sol-marais'), set()),
 # v543 — 3e envoi
 'Autre*possibilit': ('decor-sol-lave-dalles', 3000, 1024, names('0:sol-lave-dalles'), set()),
 'Base*sol*volcanique': ('decor-sol-volcanique', 3000, 1024, names('0:sol-volcanique'), set()),
 'pillier*verdur': ('decor-pilier-lierre', 4000, 1024, names('0:pilier-lierre'), set()),
 'coul.glb': ('decor-coulee-lave', 5000, 1024, names('0:coulee-lave'), set()),
 'petite*tour': ('decor-tour', 6000, 1024, names('0:tour'), set()),
 'piedestal*desert': ('decor-obelisque', 3000, 1024, names('0:obelisque'), set()),
 'pierre*volcanique': ('decor-pierres-volcaniques', 2500, 1024, names('0:roche-volcanique 1:pierres-volcaniques'), set()),
 'rempart': ('decor-rempart', 4000, 1024, names('0:rempart'), set()),
 'ruine*verdur': ('decor-ruine-moussue', 3000, 1024, names('0:ruine-moussue'), set()),
 'sol*fusion': ('decor-sol-fusion', 3000, 1024, names('0:sol-fusion'), set()),
 'buche*empil': ('decor-tas-buches', 6000, 1024, names('0:tas-buches'), set()),
 'buche*bois': ('decor-buches', 1500, 1024, names('0:buche-a 2:buche-b'), set()),
 'sac*tissu': ('decor-tas-sacs', 5000, 1024, names('0:tas-sacs'), set()),
 'sac*neutre': ('decor-sacs', 1500, 1024, names('0:sac-a 1:sac-b 2:sac-c 3:sac-d'), set()),
 'Nature_Relics_Pack': ('decor-reliques', 800, 2048, names('0:pierre-grise 1:galets 2:mousse-boule 3:galet-blanc 4:champignon-brun 5:amanite-a 6:champignon-violet 7:champignons-roses 8:branche-a 9:branches 10:gland 11:pomme-pin 12:souche-mousse 13:buche 14:herbe-haute 15:crosse-fougere 16:mousse-a 17:fleurs-blanches-a 18:iris 19:mousse-b 20:os-a 21:fleurs-blanches-b 22:violette 24:pierres-turquoise 25:obsidienne 26:eclats-verts 27:pierre-lisse 28:pierres-violettes 30:crane 31:racine-spirale 32:galets-violets 33:rocher-plat 34:champignons-bruns 35:champignon-rouge 36:champignons-violets 37:amanite-b 38:champignon-oreille 39:champignon-plat 49:trilobite 51:ammonite 53:mousse-c 54:mousse-d 56:fleur-turquoise 57:fleur-violette 58:pousse 59:fleur-mauve 60:fleur-rouge 61:fleur-rose 62:branche-b'), set()),
}

# Objets assemblés de pièces séparées (pont, fontaine fleurie) : gardés entiers, sans découpe.
WHOLE = {'Fontaine.glb', 'Rustic_Wooden_Bridge', 'buche*empil', 'sac*tissu'}
# Modèles aux coutures de texture très nombreuses (tableau d'avis, feu de camp, volcan noir, mur de glace) : ils restent détaillés
# (20 000 à 26 000 triangles), toute simplification plus forte brouille leur texture. Un seul exemplaire par terrain.

def load(path):
    b = path.read_bytes()
    l = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + l])
    off = 20 + l; bl = struct.unpack('<I', b[off:off + 4])[0]; bin_ = memoryview(b)[off + 8:off + 8 + bl]
    CT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
        o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0) or n * dt.itemsize
        raw = np.frombuffer(bin_, np.uint8, count=st * a['count'], offset=o) if st * a['count'] + o <= len(bin_) else np.frombuffer(bin_, np.uint8, offset=o)
        arr = np.lib.stride_tricks.as_strided(np.frombuffer(bin_, dt, offset=o, count=(st * (a['count'] - 1)) // dt.itemsize + n), shape=(a['count'], n), strides=(st, dt.itemsize)).copy()
        return arr if n > 1 else arr[:, 0]
    p = j['meshes'][0]['primitives'][0]
    d = {k: acc(v) for k, v in p['attributes'].items() if k in ('POSITION', 'NORMAL', 'TEXCOORD_0')}
    d['F'] = acc(p['indices']).astype(np.int64).reshape(-1, 3)
    m = j['materials'][p.get('material', 0)]
    img = lambda ti: bytes(bin_[j['bufferViews'][j['images'][j['textures'][ti]['source']]['bufferView']].get('byteOffset', 0):][:j['bufferViews'][j['images'][j['textures'][ti]['source']]['bufferView']]['byteLength']])
    base = img(m['pbrMetallicRoughness']['baseColorTexture']['index'])
    emis = img(m['emissiveTexture']['index']) if 'emissiveTexture' in m else None
    return d, base, emis

def objects(P, F, minfrac=0.004):
    q = np.round(P / 1e-4).astype(np.int64)
    _, wid = np.unique(q, axis=0, return_inverse=True); wid = wid.ravel()
    Fw = wid[F]; n = wid.max() + 1
    e = np.concatenate([Fw[:, [0, 1]], Fw[:, [1, 2]]])
    nc, lab = connected_components(coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
    fl = lab[Fw[:, 0]]; order = np.argsort(fl, kind='stable'); s = np.searchsorted(fl[order], np.arange(nc + 1))
    comps = []
    for c in range(nc):
        fi = order[s[c]:s[c + 1]]
        if len(fi): v = P[F[fi].ravel()]; comps.append([fi, v.min(0), v.max(0)])
    tot = len(F); comps.sort(key=lambda c: -len(c[0]))
    objs = []
    def inside(c, o, m=0.01):
        inter = np.clip(np.minimum(c[2], o[2] + m) - np.maximum(c[1], o[1] - m), 0, None)
        return np.prod(inter) / np.prod(np.maximum(c[2] - c[1], 1e-6))
    for c in comps:
        if len(c[0]) >= minfrac * tot:
            o = next((o for o in objs if inside(c, o) > 0.6), None)
            if o: o[0] = np.concatenate([o[0], c[0]]); o[1] = np.minimum(o[1], c[1]); o[2] = np.maximum(o[2], c[2])
            else: objs.append([c[0], c[1].copy(), c[2].copy()])
        else:
            ctr = (c[1] + c[2]) / 2
            ds = [np.max(np.maximum(o[1] - ctr, ctr - o[2])) for o in objs]
            if ds and min(ds) < 0.02: o = objs[int(np.argmin(ds))]; o[0] = np.concatenate([o[0], c[0]])
    objs.sort(key=lambda o: (-round(float(o[2][1]) * 4) / 4, float(o[1][0])))
    return objs

def simplify(P, N, UV, F, target, sloppy=False):
    if len(F) <= target: return F
    attrs = np.ascontiguousarray(np.hstack([N, UV]).astype(np.float32)); w = np.array([.5, .5, .5, 1, 1], np.float32)
    idx = np.ascontiguousarray(F.ravel().astype(np.uint32)); pos = np.ascontiguousarray(P.astype(np.float32)); dst = np.zeros(idx.size, np.uint32)
    call = lambda err, opt: _ml.meshopt_simplifyWithAttributes(dst.ctypes.data, idx.ctypes.data, idx.size, pos.ctypes.data, len(pos), 12, attrs.ctypes.data, 20, w.ctypes.data, 5, None, target * 3, err, opt, None)
    k = call(.05, 0)
    if k > target * 3 * 1.4: k = call(.15, 0)  # objets très détaillés (monuments) : on accepte un peu plus d'écart, coutures toujours respectées
    if k > target * 3 * 1.4: k = call(.4, 0)
    if sloppy and k > target * 3 * 1.3: k = call(.2, mo.SIMPLIFY_PRUNE)
    if sloppy and k > target * 3 * 1.3: k = mo.simplify_sloppy(dst, idx, pos, target_index_count=target * 3, target_error=.2)  # feuillages en mille morceaux
    return dst[:k].reshape(-1, 3).astype(np.int64)

def pad4(b, fill=b'\0'): return b + fill * ((4 - len(b) % 4) % 4)

def webp(data, size, q):
    im = Image.open(io.BytesIO(data)).convert('RGB')
    if im.width > size: im = im.resize((size, size), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue()

def write(path, objs, base, emis):
    bin_ = bytearray(); bvs = []; accs = []
    def add(arr, target, typ, ct=5126, mm=False):
        arr = np.ascontiguousarray(arr); o = len(bin_); bin_.extend(pad4(arr.tobytes()))
        bvs.append({'buffer': 0, 'byteOffset': o, 'byteLength': arr.nbytes, 'target': target})
        a = {'bufferView': len(bvs) - 1, 'componentType': ct, 'count': int(arr.shape[0]) if typ != 'SCALAR' else int(arr.size), 'type': typ}
        if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1
    meshes, nodes = [], []
    for name, P, N, UV, F in objs:
        at = {'POSITION': add(P.astype(np.float32), 34962, 'VEC3', mm=True), 'NORMAL': add(N.astype(np.float32), 34962, 'VEC3'), 'TEXCOORD_0': add(UV.astype(np.float32), 34962, 'VEC2')}
        big = len(P) > 65535
        ia = add(F.astype(np.uint32 if big else np.uint16).ravel(), 34963, 'SCALAR', 5125 if big else 5123)
        meshes.append({'name': name, 'primitives': [{'attributes': at, 'indices': ia, 'material': 0}]}); nodes.append({'name': name, 'mesh': len(meshes) - 1})
    images, textures = [], []
    mat = {'name': 'decor', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .9}, 'doubleSided': True}
    for role, data in (('base', base), ('emissive', emis)):
        if data is None: continue
        o = len(bin_); bin_.extend(pad4(data)); bvs.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(data)})
        images.append({'bufferView': len(bvs) - 1, 'mimeType': 'image/webp'}); textures.append({'source': len(images) - 1, 'sampler': 0})
        if role == 'base': mat['pbrMetallicRoughness']['baseColorTexture'] = {'index': len(textures) - 1}
        else: mat['emissiveTexture'] = {'index': len(textures) - 1}; mat['emissiveFactor'] = [1, 1, 1]
    j = {'asset': {'version': '2.0', 'generator': 'hackenia build-decor'}, 'extensionsUsed': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}],
         'nodes': nodes, 'meshes': meshes, 'accessors': accs, 'bufferViews': bvs, 'buffers': [{'byteLength': len(bin_)}], 'materials': [mat],
         'images': images, 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': t['source']}}} for t in textures], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}]}
    js = pad4(json.dumps(j, separators=(',', ':')).encode(), b' ')
    path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(bin_)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bytes(bin_))

def build(src_dir, tool):
    for key, (out, tris, tex, keep, lay) in PACKS.items():
        found = sorted(pathlib.Path(src_dir).glob(key if key.endswith('.glb') else f'*{key}*.glb'))
        if not found: continue  # collection absente de ce dossier : les envois sont livrés en plusieurs fois
        src = found[0]
        d, base, emis = load(src)
        P, N, UV, F = d['POSITION'], d['NORMAL'], d['TEXCOORD_0'], d['F']
        res = []
        parts = [(np.arange(len(F)), P[F.ravel()].min(0), P[F.ravel()].max(0))] if key in WHOLE else objects(P, F)
        for i, (fi, mn, mx) in enumerate(parts):
            if i not in keep: continue
            sub = F[fi]; vid, inv = np.unique(sub.ravel(), return_inverse=True); sf = inv.reshape(-1, 3)
            p, n, uv = P[vid], N[vid], UV[vid]
            sf = simplify(p, n, uv, sf, tris, key == 'Conifer_Collection' and keep[i] != 'arbre-mort')
            v2, i2 = np.unique(sf.ravel(), return_inverse=True); sf = i2.reshape(-1, 3); p, n, uv = p[v2], n[v2], uv[v2]
            p = p - np.array([(mn[0] + mx[0]) / 2, mn[1], (mn[2] + mx[2]) / 2])
            res.append((keep[i], p, n, uv, sf))
        if emis is not None and np.asarray(Image.open(io.BytesIO(emis)).convert('L').resize((256, 256))).max() <= 24: emis = None
        target = OUT / f'{out}.glb'
        with tempfile.TemporaryDirectory() as tmp:
            raw = pathlib.Path(tmp) / 'raw.glb'
            write(raw, res, webp(base, tex, 80), webp(emis, 1024, 78) if emis is not None else None)
            subprocess.run([*tool, 'meshopt', str(raw), str(target), '--level', 'medium'], check=True, capture_output=True)
        print(f'{target.name} : {len(res)} objets, {sum(len(r[4]) for r in res)} triangles, {target.stat().st_size / 1e6:.2f} Mo')

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2:] or ['npx', '--yes', '@gltf-transform/cli@4.5.1'])
