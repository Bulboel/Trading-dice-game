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
rect(3, 3, 28, 22, '.');
[[8, 65, 4.5, 3.2], [25.5, 54, 4.5, 3.4], [14.5, 42, 4.6, 3.4], [4.5, 43, 3, 3.6], [24, 30, 4.6, 3.6], [11, 29, 3.6, 3]].forEach(a => ell(...a, '.'));
// chemin de terre, 3 cases de large, qui serpente du sud (entrée) jusqu'à la cabane
const v = (c, r0, r1) => rect(c - 1, r0, c + 1, r1, 't'), h = (r, c0, c1) => rect(c0, r - 1, c1, r + 1, 't');
v(15, 60, 71); h(60, 15, 22); v(22, 48, 60); h(48, 9, 22); v(9, 36, 48); h(36, 9, 17); v(17, 9, 36);
const rows = g.map(r => r.join(''));
const cell = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)];
const objets = []; const oAbs = (id, x, y, opt) => objets.push(opt ? [id, Math.round(x), Math.round(y), opt] : [id, Math.round(x), Math.round(y)]); const o = (id, x, y, opt) => oAbs(id, x, y + DY, opt);
// --- ferme modeste : cabane au toit de chaume (porte fermée pour l'instant), petit potager clôturé, un peu de foin, abreuvoir, brouette
o('cabane', 340, 168);
o('potager', 150, 262); o('epouvantail', 150, 244); [108, 150, 192].forEach(x => o('cloture', x, 290)); o('cloture', 86, 268, { f: 1 }); o('cloture', 214, 268);
o('brouette', 232, 222); o('foin-tas', 520, 196); o('foin-botte', 566, 226); o('abreuvoir', 506, 292);
[470, 512, 554].forEach(x => o('cloture', x, 330)); o('buisson', 442, 190); o('fleurs-jaunes', 296, 176); o('fleurs-rouges', 388, 178);
o('panneau', 300, 236);                                  // panneau le long du chemin, à l'entrée de la ferme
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
bord.forEach(([id, x, y]) => { const c = cell(x, y + DY); if (c === 't') return; o(id, x, y, ['tronc', 'souche', 'rocher-gros', 'rocher-petit', 'mures'].includes(id) ? undefined : { n: 1 }); });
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
// petits éléments de sous-bois dans les clairières (jamais au bord du chemin)
for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) if (g[r][c] === '.' && [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]].every(([a, b]) => g[r + b][c + a] === '.') && R() < (r < 23 ? .05 : .09) && r > 1 && !objets.some(q => Math.hypot(q[1] - (c * T + 10), q[2] - (r * T + 16)) < (q[0] === 'cabane' ? 90 : 34))) {
  const id = ['herbe-haute', 'fougere', 'mures', 'buisson', 'champignons-rouges', 'fleurs-jaunes', 'fleurs-rouges'][(R() * 7) | 0]; oAbs(id, c * T + 10 + (R() - .5) * 10, r * T + 16, { n: 1 }) }
const carte = {
  nom: 'Le Bois Tendre', titre: 'Chapitre 1 : le Bois Tendre', sol: 'foret', T, largeur: W, hauteur: H, grille: rows,
  spawn: [310, H - 22], porte: null, bumper: null, lim: [12, 44, W - 12, H - 2], solidesSup: [], objets,
  quete: 'Suis le chemin de terre jusqu’à la ferme du vieux fermier.', porteFermee: [340, 168 + DY],
  sorties: [{ r: [270, H - 8, 350, H], vers: 'dassom', depart: [360, 1118] }],
};
const sortie = path.join(__dirname, '..', '..', 'assets', 'monde2d', 'cartes', 'bois-tendre.json');
fs.writeFileSync(sortie, JSON.stringify(carte)); console.log('BOIS OK', objets.length, 'objets', rows.length + 'x' + COLS);
