/* v541 — Décors 3D des terrains (arbres, nuages, cristaux, mobilier, sous-bois…).
   Les objets viennent de collections Meshy, découpées et allégées par scripts/build-decor.py :
   un fichier par collection (assets/models-web/decor-<pack>.glb), un objet par nœud, une seule matière par fichier.

   addDecor(parent, pack, items, options) pose une liste d'objets :
     item = [nom, x, y, z, hauteur, rotation Y (radians, aléatoire si absente), { tint, tilt, w }]
       hauteur : hauteur voulue en unités du décor (l'objet garde ses proportions ; w : largeur voulue à la place)
       tint    : couleur multipliée (ex. nuages pastel)
       tilt    : [rx, rz] petite inclinaison
   Par défaut tous les objets sont fusionnés en un seul maillage (un seul appel de dessin par collection et par appel),
   comme le fait bake-static.js pour les décors procéduraux. merge:false rend un objet 3D par élément (pour les animer).
   Retourne une promesse : le groupe ajouté, ou null si le chargement échoue. Le rendu logiciel (Canvas 2D) n'utilise pas ces
   modèles : dans ce cas la promesse est rejetée tout de suite, et le terrain garde son décor dessiné. */
import * as THREE from 'three';

const URL_BASE = new URL('./models-web/', import.meta.url).href, VERSION = '20270102-v573';
const packs = new Map();
let loader = null;
function getLoader() {
  return loader ??= import('./vendor/three/examples/jsm/loaders/GLTFLoader.js').then(m => new m.GLTFLoader());
}

/* Les fichiers sont compressés (positions quantifiées) : la vraie taille et la vraie position de chaque objet sont portées par son nœud.
   On remet donc la géométrie en coordonnées réelles (base au sol, en flottants) avant de s'en servir. */
function realGeometry(o) {
  const src = o.geometry, geo = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const a = src.attributes[name];
    if (!a) continue;
    const n = a.count, size = a.itemSize, arr = new Float32Array(n * size), get = [a.getX, a.getY, a.getZ, a.getW];
    for (let i = 0; i < n; i++) for (let c = 0; c < size; c++) arr[i * size + c] = get[c].call(a, i);
    geo.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  geo.setIndex(src.index);
  geo.applyMatrix4(o.matrixWorld);
  geo.computeBoundingBox();
  return geo;
}

export function loadPack(name) {
  if (!packs.has(name)) packs.set(name, getLoader().then(l => l.loadAsync(URL_BASE + 'decor-' + name + '.glb?v=' + VERSION)).then(g => {
    const parts = new Map();
    let material = null;
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      parts.set(o.name, realGeometry(o));
      material ??= o.material;
    });
    if (material) { material.side = THREE.DoubleSide; material.roughness = .9; material.metalness = 0; if (material.map) material.map.anisotropy = 4; }
    return { parts, material };
  }).catch(e => { packs.delete(name); throw e; }));
  return packs.get(name);
}

const tmpM = new THREE.Matrix4(), tmpN = new THREE.Matrix3(), tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
let seed = 7919;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

function matrixFor(geo, item, k = 1, size = 1) {
  const [, x, y, z, h, ry, o = {}] = item, bb = geo.boundingBox;
  const s = o.w ? o.w / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z, 1e-6) : h * size / Math.max(bb.max.y, 1e-6);
  tmpE.set(o.tilt?.[0] || 0, ry ?? rnd() * Math.PI * 2, o.tilt?.[1] || 0, 'YXZ');
  tmpQ.setFromEuler(tmpE);
  tmpS.setScalar(s);
  tmpM.compose(tmpP.set(x, y, z), tmpQ, tmpS);
  if (k !== 1) { const e = tmpM.elements; e[2] *= k; e[6] *= k; e[10] *= k; }  // annule l'étirement en z du parent
  return tmpM;
}

function merged(list, parts, colors, k, size) {
  let nv = 0, ni = 0;
  for (const it of list) { const g = parts.get(it[0]); nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = colors ? new Float32Array(nv * 3) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0, i = 0;
  const c = new THREE.Color();
  for (const it of list) {
    const g = parts.get(it[0]), m = matrixFor(g, it, k, size), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, I = g.index;
    tmpN.getNormalMatrix(m);
    if (col) c.set(it[6]?.tint ?? 0xffffff);
    for (let k = 0; k < P.count; k++) {
      tmpV.fromBufferAttribute(P, k).applyMatrix4(m); pos.set([tmpV.x, tmpV.y, tmpV.z], (v + k) * 3);
      tmpV.fromBufferAttribute(N, k).applyMatrix3(tmpN).normalize(); nor.set([tmpV.x, tmpV.y, tmpV.z], (v + k) * 3);
      uv[(v + k) * 2] = U.getX(k); uv[(v + k) * 2 + 1] = U.getY(k);
      if (col) { col[(v + k) * 3] = c.r; col[(v + k) * 3 + 1] = c.g; col[(v + k) * 3 + 2] = c.b; }
    }
    for (let k = 0; k < I.count; k++) idx[i + k] = I.getX(k) + v;
    v += P.count; i += I.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  return geo;
}

/* Neige posée : les faces tournées vers le ciel blanchissent (amount 0–1). */
function snowy(m, amount) {
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying float vSnowUp;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvSnowUp = normalize(mat3(modelMatrix) * objectNormal).y;');
    sh.fragmentShader = 'varying float vSnowUp;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93,.97,1.), smoothstep(.28,.62,vSnowUp) * ' + amount.toFixed(2) + ');');
  };
  m.customProgramCacheKey = () => 'hk-snow-' + amount.toFixed(2);
}

/* v543 — Eau et lave qui bougent sur les modèles figés : les texels bleus (eau) se couvrent de reflets mouvants,
   les texels orange vif (lave) ondulent et rougeoient. Une seule horloge partagée, avancée par le terrain (tickFlow). */
export const flowClock = { value: 0 };
export function tickFlow(t) { flowClock.value = t; }
function flowing(m, kind) {
  const lava = kind === 'lave';
  m.onBeforeCompile = sh => {
    sh.uniforms.uFlowT = flowClock;
    sh.vertexShader = 'varying vec3 vFlowPos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvFlowPos = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = 'uniform float uFlowT;\nvarying vec3 vFlowPos;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + (lava
        ? 'float flowMask = smoothstep(.18,.42, diffuseColor.r - diffuseColor.b) * smoothstep(.45,.7, diffuseColor.r);\nvec2 fp = vFlowPos.xz * 2.2 + vec2(0., vFlowPos.y * 1.6);\nfloat flowW = sin(fp.x * 3. + uFlowT * .9 + sin(fp.y * 2.4 - uFlowT * .7) * 1.6) * sin(fp.y * 3.4 - uFlowT * 1.1 + sin(fp.x * 1.9) * 1.3);\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (1. + flowW * .35) + vec3(.25,.08,0.) * smoothstep(.3,1.,flowW), flowMask);'
        : 'float flowMask = smoothstep(.03,.16, diffuseColor.b - max(diffuseColor.r, diffuseColor.g * .8));\nvec2 fp = vFlowPos.xz * 3.2 + vec2(0., vFlowPos.y * 2.5);\nfloat flowA = sin(fp.x * 2.3 + uFlowT * 1.6 + sin(fp.y * 1.7 - uFlowT * 1.2) * 1.5), flowB = sin(fp.y * 2.9 - uFlowT * 1.9 + sin(fp.x * 1.4 + uFlowT * .8) * 1.3);\ndiffuseColor.rgb += flowMask * (smoothstep(.45,1., flowA * flowB) * vec3(.42,.5,.55) + flowA * .035);'))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + (lava ? '\ntotalEmissiveRadiance += flowMask * diffuseColor.rgb * (.55 + .35 * flowW);' : ''));
  };
  m.customProgramCacheKey = () => 'hk-flow-' + kind;
}

/* items : [nom, x, y, z, hauteur, rotation, {w: largeur, tint, tilt}] ; la base de l'objet est posée en y.
   options : size (multiplie toutes les hauteurs du lot), snow (neige posée, 0–1), flow ('eau' ou 'lave' : surface qui bouge), shadow (projette une ombre, vrai par défaut), receive (reçoit les ombres), merge, material(m) pour régler une copie
   de la matière (couleur, lueur…), software (rendu Canvas : refus immédiat), name. */
export function addDecor(parent, pack, items, opts = {}) {
  if (opts.software) return Promise.reject(new Error('rendu logiciel'));
  const group = new THREE.Group();
  group.name = opts.name || 'decor-' + pack;
  group.userData.noBake = true;
  return loadPack(pack).then(({ parts, material }) => {
    parent.updateWorldMatrix(true, false);
    const ws = parent.getWorldScale(new THREE.Vector3()), k = ws.z ? ws.x / ws.z : 1;
    const list = items.filter(it => parts.has(it[0]));
    if (list.length !== items.length) console.warn('decor : objets absents', pack, items.filter(it => !parts.has(it[0])).map(it => it[0]));
    const tinted = list.some(it => it[6]?.tint != null);
    let mat = material;
    if (tinted || opts.material || opts.snow || opts.flow) {
      mat = material.clone();
      if (tinted && opts.merge !== false) mat.vertexColors = true;
      opts.material?.(mat);
      if (opts.snow) snowy(mat, opts.snow);
      else if (opts.flow) flowing(mat, opts.flow);
    }
    if (opts.merge === false) {
      group.userData.items = list.map(it => {
        const g = parts.get(it[0]);
        let m = mat;
        if (it[6]?.tint != null) { m = material.clone(); opts.material?.(m); m.color.multiply(new THREE.Color(it[6].tint)); if (opts.flow) flowing(m, opts.flow); }
        const mesh = new THREE.Mesh(g, m), holder = new THREE.Group();
        matrixFor(g, it, 1, opts.size ?? 1).decompose(mesh.position, mesh.quaternion, mesh.scale);
        holder.position.copy(mesh.position); mesh.position.set(0, 0, 0); holder.scale.z = k;  // holder : annule l'étirement du parent
        mesh.castShadow = opts.shadow !== false; mesh.receiveShadow = opts.receive !== false;
        holder.add(mesh); group.add(holder);
        return mesh;
      });
    } else if (list.length) {
      const mesh = new THREE.Mesh(merged(list, parts, tinted, k, opts.size ?? 1), mat);
      mesh.castShadow = opts.shadow !== false; mesh.receiveShadow = opts.receive !== false;
      group.add(mesh);
    }
    parent.add(group);
    return group;
  });
}

/* Le décor dessiné d'origine reste la solution de secours : build() pose les modèles, fallback() redessine l'ancien décor
   si le rendu est logiciel ou si le fichier ne peut pas être lu. */
export function decorOr(build, fallback) {
  let done = false;
  const run = () => { if (!done) { done = true; try { fallback(); } catch (e) { console.warn('decor fallback', e); } } };
  try {
    Promise.resolve(build()).catch(e => { console.warn('decor', e?.message || e); run(); });
  } catch (e) { run(); }
}
