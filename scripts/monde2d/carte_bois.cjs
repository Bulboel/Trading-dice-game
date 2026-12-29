// Fabrique la carte du Bois Tendre et de la ferme du vieux fermier : grille de cases de 20 unités + objets.
// node scripts/monde2d/carte_bois.cjs   ->   assets/monde2d/cartes/bois-tendre.json
// Grille : 'f' forêt dense (infranchissable), '.' clairière (herbe), 't' chemin de terre.
const fs = require('fs'), path = require('path');
const DR = 4, DY = DR * 20;   // 4 rangées de forêt en plus en haut : la cabane n'est plus collée au bord de l'écran
const T = 20, COLS = 32, ROWS = 72 + DR, W = COLS * T, H = ROWS * T;
const g = Array.from({ length: ROWS }, () => Array(COLS).fill('f'));
const rect = (c0, r0, c1, r1, ch) => { r0 += DR; r1 += DR; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (g[r]?.[c] !== undefined) g[r][c] = ch };
const ell = (cc, rr, rx, ry, ch) => { rr += DR; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (((c + .5 - cc) / rx) ** 2 + ((r + .5 - rr) / ry) ** 2 < 1) g[r][c] = ch };
let seed = 7; const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
// clairières : la grande, devant la ferme, et quelques petites le long du chemin
rect(5, 3, 26, 17, '.');   // prairie de la ferme, resserrée autour de la cabane
[[8, 65, 4.5, 3.2], [25.5, 54, 4.5, 3.4], [14.5, 42, 4.6, 3.4], [4.5, 43, 3, 3.6], [24, 30, 4.6, 3.6], [11, 29, 3.6, 3]].forEach(a => ell(...a, '.'));
// chemin de terre : courbe lissée (Catmull-Rom) qui serpente du sud jusqu'à la cabane, puis s'élargit en petite place devant la porte
const PTS = [[15.5, 74], [15.5, 65], [17.5, 60.5], [21.5, 58.5], [23, 54], [22, 50], [18.5, 47.5], [13, 47.5], [9.5, 44.5], [9, 40], [11, 36.5], [14.5, 35], [16, 33], [18.3, 29.5], [16.3, 25.5], [18, 21.5], [16.6, 18], [17, 13], [17, 11]];
const cr = (p0, p1, p2, p3, t) => [0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t));
const trace = [];
for (let i = 0; i < PTS.length - 1; i++) for (let t = 0; t < 1; t += .04) {
  const [cx, cy] = cr(PTS[Math.max(i - 1, 0)], PTS[i], PTS[i + 1], PTS[Math.min(i + 2, PTS.length - 1)], t), ccy = cy + DR, rad = 1.6; if (Math.round(t * 25) % 2 === 0) trace.push([cx * 20, ccy * 20]);
  for (let r = Math.floor(ccy - 2); r <= ccy + 2; r++) for (let c = Math.floor(cx - 2); c <= cx + 2; c++) if (g[r]?.[c] !== undefined && Math.hypot(c + .5 - cx, r + .5 - ccy) < rad) g[r][c] = 't';
}
ell(17, 11.4, 4.4, 2.0, 't');
// sentiers vers Berdésa (à gauche) et vers la grotte des jumeaux (à droite) : la cabane est à un croisement
rect(0, 13, 14, 15, 't'); rect(20, 13, 31, 15, 't');
const chemins = [{ pts: trace, l: 50 }, { pts: [[(17 - 3.4) * 20, (11.4 + DR) * 20], [(17 + 3.4) * 20, (11.4 + DR) * 20]], l: 78 }, { pts: [[0, (14 + DR) * 20 + 20], [15 * 20, (14 + DR) * 20 + 20]], l: 46 }, { pts: [[19 * 20, (14 + DR) * 20 + 20], [W, (14 + DR) * 20 + 20]], l: 46 }];
const rows = g.map(r => r.join(''));
const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
const objets = []; const oAbs = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]); const o = (id, x, y, opt) => oAbs(id, x, y + DY, opt);
// --- ferme modeste : à gauche de la cabane le potager entièrement clôturé avec son épouvantail ; à droite le foin, la brouette et l'abreuvoir ensemble
o('cabane-simple', 340, 168);
o('potager', 190, 264); o('epouvantail', 190, 250);
[167, 213].forEach(x => o('cloture-h', x, 226)); o('cloture-h', 167, 296); o('portillon', 214, 296); o('cloture-v', 142, 270); o('cloture-v', 240, 270);
o('foin-tas', 448, 214); o('foin-botte', 492, 232); o('brouette', 414, 240); o('abreuvoir', 462, 266);
o('fleurs-jaunes', 296, 176); o('fleurs-rouges', 388, 178);
o('panneau', 292, 318);
o('panneau', 52, 300); o('panneau', 588, 300);   // panneaux aux deux bouts : ces chemins sont les sorties vers Berdésa et vers la grotte, pas des impasses
                                  // panneau au bord du chemin, hors de la colonne des compagnons
// --- sous-bois : des petits groupes adossés aux arbres ou posés au bord des clairières, jamais au milieu du chemin
const SOUS = ['souche', 'tronc', 'rocher-gros', 'rocher-petit', 'champignons-rouges', 'champignons-bruns', 'fougere', 'herbe-haute', 'mures', 'tas-feuilles'];
const bord = [ // [id, x, y]
  ['souche', 100, 1236], ['champignons-rouges', 132, 1244], ['fougere', 70, 1262], ['tronc', 188, 1300], ['herbe-haute', 238, 1330],
  ['rocher-gros', 560, 1060], ['mures', 520, 1090], ['champignons-bruns', 588, 1100], ['fougere', 470, 1040], ['tas-feuilles', 440, 1110],
  ['souche', 290, 868], ['champignons-bruns', 258, 876], ['tronc', 340, 900], ['fougere', 232, 836], ['rocher-petit', 380, 856],
  ['mures', 80, 868], ['herbe-haute', 118, 900], ['rocher-gros', 60, 800], ['champignons-rouges', 100, 830],
  ['rocher-petit', 520, 640], ['tronc', 470, 610], ['tas-feuilles', 560, 670], ['fougere', 420, 600], ['champignons-bruns', 500, 700],
  ['souche', 150, 880], ['fougere', 410, 640], ['herbe-haute', 230, 600], ['rocher-petit', 150, 590],
  ['mures', 80, 190], ['rocher-gros', 70, 130], ['tronc', 560, 140], ['souche', 590, 300], ['champignons-rouges', 604, 330], ['fougere', 40, 330],
  ['herbe-haute', 240, 1040], ['fougere', 200, 1110], ['champignons-rouges', 410, 1180], ['rocher-petit', 260, 1180], ['mures', 380, 1260], ['tas-feuilles', 260, 1400],
];
bord.filter(b => b[2] > 400).forEach(([id, x, y]) => { const c = cell(x, y + DY); if (c !== '.') return; o(id, x, y, ['tronc', 'souche', 'rocher-gros', 'rocher-petit', 'mures'].includes(id) ? undefined : { n: 1 }); });
// --- arbres : rangées serrées sur la forêt, jamais sur le chemin ni dans les clairières ; la couronne ne doit pas mordre sur le chemin
const libre = (x, y) => cell(x, y) === 'f';
for (let y = 56; y < H + 30; y += 22) {
  const row = (y / 22) | 0;
  for (let x = 4 + (row % 2) * 17; x < W + 10; x += 34) {
    const px = x + (R() - .5) * 14, py = y + (R() - .5) * 8;
    if (!libre(px, py) || !libre(px - 16, py - 26) || !libre(px + 16, py - 26) || !libre(px, py - 46) || !libre(px - 18, py) || !libre(px + 18, py)) continue;
    oAbs(R() < .62 ? 'arbre-rond' : 'sapin', px, py, { t: 'arbre', b: 1, a: R() < .3 ? 1 : 0 });
  }
}
// éléments de lisière : seulement au bord des clairières, contre les arbres, jamais près du chemin ni des objets de la ferme
const nb = (c, r, ch) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => g[r + b]?.[c + a] === ch);
const pres = (c, r, ch, d) => { for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) if (g[r + b]?.[c + a] === ch) return true; return false };
for (let r = 2; r < ROWS - 2; r++) for (let c = 1; c < COLS - 1; c++) if (g[r][c] === '.' && nb(c, r, 'f') && !pres(c, r, 't', 2) && R() < .2) {
  const x = c * T + 10, y = r * T + 17;
  if (objets.some(q => q[0] !== 'arbre-rond' && q[0] !== 'sapin' && Math.hypot(q[1] - x, q[2] - y) < (q[0] === 'cabane' ? 110 : 40))) continue;
  const id = ['fougere', 'fougere', 'mures', 'champignons-rouges', 'champignons-bruns', 'rocher-petit', 'herbe-haute'][(R() * 7) | 0];
  oAbs(id, x + (R() - .5) * 8, y, id === 'mures' || id === 'rocher-petit' ? undefined : { n: 1 }) }
const CABANE_SORTIE = [324, 168 + DY - 2, 356, 168 + DY + 10];   // la porte de la cabane est ouverte : on entre en s'y collant
const carte = {
  nom: 'Le Bois Tendre', groupe: ['kala', 'bolduc', 'jhimm'], titre: 'Chapitre 1 : le Bois Tendre', sol: 'foret', T, largeur: W, hauteur: H, grille: rows, chemins,
  spawn: [310, H - 22], porte: null, bumper: null, lim: [12, 44, W - 12, H - 2], solidesSup: [], objets,
  quete: 'Suis le chemin de terre jusqu’à la ferme du vieux fermier.', 
  sorties: [{ r: [270, H - 8, 350, H], vers: 'dassom', depart: [360, 1118] }, { r: CABANE_SORTIE, vers: 'cabane-fermier', depart: [192, 190] }, { r: [0, 350, 20, 392], vers: 'berdesa', depart: [310, 912] }, { r: [620, 350, 640, 392], vers: 'grotte-galeries', depart: [180, 790] }],
};
const sortie = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'bois-tendre.json');
fs.writeFileSync(sortie, JSON.stringify(carte)); console.log('BOIS OK', objets.length, 'objets', rows.length + 'x' + COLS);
